const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {JSDOM} = require('jsdom');
const {gmail, confirmed} = require('../auth-gate.js');
const script = fs.readFileSync(path.join(__dirname, '../auth-gate.js'), 'utf8');
const user = {id:'test-user', email:'eleve@gmail.com', email_confirmed_at:'2026-11-30T00:00:00Z', is_anonymous:false};
const tokens = {access_token:'test-access', refresh_token:'test-refresh', expires_at:Math.floor(Date.now()/1000)+3600, user};
const tick = () => new Promise(resolve => setTimeout(resolve, 0));
async function setup(t, handler, stored, config = {}, opts = {}) {
  const dom = new JSDOM('<!doctype html><html class="ri-auth-locked"><head></head><body><div id="app">Cours</div></body></html>', {
    url:'https://example.test/', runScripts:'outside-only', pretendToBeVisual:true
  });
  t.after(() => dom.window.close());
  const w = dom.window, calls = [];
  w.RI_AUTH_CONFIG = {url:'https://auth.test',key:'public-test',sessionKey:'ri_cloud_session',timeoutMs:100,resendSeconds:60,...config};
  w.AbortController = AbortController;
  if (opts.offline) Object.defineProperty(w.navigator,'onLine',{get:()=>false,configurable:true});
  if (stored) w.localStorage.setItem('ri_cloud_session',JSON.stringify(stored));
  w.fetch = async (url, options) => {
    const call = {path:url.replace('https://auth.test/auth/v1/',''), ...options, body:options.body ? JSON.parse(options.body) : null};
    calls.push(call);
    const result = await handler(call);
    return {ok:!result.status || result.status < 400, status:result.status || 200, json:async()=>result.data || {}};
  };
  w.eval(script); await tick();
  const set = (id, value) => { w.document.getElementById('ria-'+id).value=value; };
  const mode = name => w.document.querySelector(`[data-mode="${name}"]`).click();
  const submit = async () => { await w.document.getElementById('ria-form').onsubmit({preventDefault(){}}); await tick(); };
  return {w,calls,set,mode,submit,status:()=>w.document.getElementById('ria-status').textContent};
}

test('seul le domaine gmail.com exact est accepté', () => {
  for (const address of ['a@gmail.com','Eleve.Test+revision@GMAIL.COM','  eleve@gmail.com  ']) assert.ok(gmail(address),address);
  for (const address of ['','@gmail.com','a@yahoo.com','a@gmail.com.evil.test','a@googlemail.com','a@@gmail.com','a b@gmail.com','a@gmail.com\n.evil.test']) assert.ok(!gmail(address),address);
  assert.ok(confirmed(user));
  for (const bad of [null,{...user,email_confirmed_at:null},{...user,is_anonymous:true},{...user,email:'x@outlook.com'}]) assert.ok(!confirmed(bad));
});

test('sans session, accès fermé et aucune requête envoyée', async t => {
  const ui = await setup(t, () => {throw Error('Aucune requête attendue');});
  assert.equal(ui.w.RIAuth.allowed(),false);
  assert.ok(ui.w.document.documentElement.classList.contains('ri-auth-locked'));
  assert.equal(ui.calls.length,0);
  ui.set('email','a@outlook.com'); ui.set('password','secret-password'); await ui.submit();
  assert.equal(ui.calls.length,0); assert.match(ui.status(),/@gmail.com/);
});

test('inscription → code → vérification serveur, sans stockage de mot de passe', async t => {
  const ui = await setup(t, call => {
    if (call.path === 'signup') return {data:{user:{...user,email_confirmed_at:null}}};
    if (call.path === 'verify') {assert.equal(call.body.type,'signup');assert.equal(call.body.token,'123456');return {data:tokens};}
    if (call.path === 'user') return {data:user};
    throw Error('Requête inattendue '+call.path);
  });
  ui.mode('signup'); ui.set('email','eleve@gmail.com'); ui.set('password','mot-de-passe-test'); ui.set('confirm','mot-de-passe-test'); await ui.submit();
  assert.equal(ui.w.RIAuth.allowed(),false);
  assert.equal(ui.w.localStorage.getItem('ri_cloud_session'),null);
  ui.set('code','123456'); await ui.submit();
  assert.equal(ui.w.RIAuth.allowed(),true);
  assert.ok(ui.w.document.getElementById('ri-auth').hidden);
  const saved = ui.w.localStorage.getItem('ri_cloud_session');
  assert.ok(!saved.includes('mot-de-passe-test')); assert.ok(!saved.includes('123456'));
  assert.deepEqual(ui.calls.map(c=>c.path),['signup','verify','user']);
});

test('code invalide : pas de session ni accès', async t => {
  const ui = await setup(t, call => call.path === 'resend' ? {data:{}} : {status:403,data:{code:'otp_expired'}});
  ui.mode('resend');ui.set('email','eleve@gmail.com');await ui.submit();ui.set('code','000000');await ui.submit();
  assert.match(ui.status(),/incorrect ou expiré/);assert.equal(ui.w.RIAuth.allowed(),false);
  assert.equal(ui.w.localStorage.getItem('ri_cloud_session'),null);
  assert.ok(ui.w.document.getElementById('ria-resend').disabled);
});

test('refuse l’inscription auto-confirmée si le serveur est mal configuré', async t => {
  const ui = await setup(t, () => ({data:tokens}));
  ui.mode('signup');ui.set('email','eleve@gmail.com');ui.set('password','mot-de-passe-test');ui.set('confirm','mot-de-passe-test');await ui.submit();
  assert.equal(ui.w.RIAuth.allowed(),false);assert.match(ui.status(),/confirmation des e-mails doit être activée/);
});

test('connexion : le profil serveur doit être Gmail confirmé et non anonyme', async t => {
  for (const bad of [{...user,email:'autre@yahoo.com'},{...user,email_confirmed_at:null},{...user,is_anonymous:true}]) {
    const ui = await setup(t, call => ({data:call.path==='user'?bad:tokens}));
    ui.set('email','eleve@gmail.com');ui.set('password','mot-de-passe-test');await ui.submit();
    assert.equal(ui.w.RIAuth.allowed(),false);assert.equal(ui.w.localStorage.getItem('ri_cloud_session'),null);
  }
});

test('session historique vérifiée via /user et renouvellement du jeton expiré', async t => {
  const ui = await setup(t, call => ({data:call.path==='user'?user:tokens}), {...tokens,expires_at:1});
  await tick(); assert.equal(ui.w.RIAuth.allowed(),true);
  assert.deepEqual(ui.calls.map(c=>c.path),['token?grant_type=refresh_token','user']);
});

test('erreurs réseau et sessions falsifiées ne déverrouillent pas l’interface', async t => {
  const ui = await setup(t, () => {throw new TypeError('Failed to fetch');}, tokens);
  await tick();assert.equal(ui.w.RIAuth.allowed(),false);assert.match(ui.status(),/Internet/);
  assert.equal(ui.w.localStorage.getItem('ri_cloud_session'),null);
});

test('récupération : code serveur puis nouveau mot de passe avant tout accès', async t => {
  const ui = await setup(t, call => ({data: call.path==='user' && call.method==='GET' ? user : call.path==='verify' ? tokens : {}}));
  ui.mode('forgot');ui.set('email','eleve@gmail.com');await ui.submit();
  ui.set('code','123456');await ui.submit();assert.equal(ui.w.RIAuth.allowed(),false);
  ui.set('password','nouveau-secret');ui.set('confirm','nouveau-secret');await ui.submit();
  assert.equal(ui.w.RIAuth.allowed(),true);
  assert.ok(ui.calls.some(c=>c.path==='user'&&c.method==='PUT'&&c.body.password==='nouveau-secret'));
});

test('déconnexion locale immédiate, même si le serveur ne répond pas', async t => {
  const ui = await setup(t, call => call.path==='logout' ? Promise.reject(new TypeError('offline')) : {data:user}, tokens);
  await tick();assert.equal(ui.w.RIAuth.allowed(),true);await ui.w.RIAuth.signOut();
  assert.equal(ui.w.RIAuth.allowed(),false);assert.equal(ui.w.localStorage.getItem('ri_cloud_session'),null);
  assert.ok(ui.w.document.documentElement.classList.contains('ri-auth-locked'));
});

test('tous les points d’entrée ont un verrou sans flash de contenu', () => {
  for (const file of ['index.html','plus/index.html','unifiee/index.html']) {
    const html = fs.readFileSync(path.join(__dirname,'..',file),'utf8');
    assert.match(html,/<html[^>]+class="ri-auth-locked(?: ri-access-locked)?"/);
    assert.match(html,/auth-config\.js/);assert.match(html,/auth-gate\.js/);
    assert.ok(html.indexOf('auth-config.js')<html.indexOf('auth-gate.js'));
  }
  const engine = fs.readFileSync(path.join(__dirname,'../engine.js'),'utf8');
  assert.match(engine,/function boot\(\)\{if\(!window\.RIAuth\)return/);
  assert.match(engine,/function render\(\)\{if\(!window\.RIAuth\|\|!window\.RIAuth.allowed\(\)\)/);
});

test('déconnexion dans un autre onglet : session locale immédiatement verrouillée', async t => {
  const ui = await setup(t, () => ({data:user}), tokens);
  await tick();assert.equal(ui.w.RIAuth.allowed(),true);
  ui.w.dispatchEvent(new ui.w.StorageEvent('storage',{key:'ri_cloud_session',newValue:null}));
  await tick();assert.equal(ui.w.RIAuth.allowed(),false);
});

test('une réponse de connexion tardive ne réouvre pas après un verrouillage', async t => {
  let release;
  const ui = await setup(t, call => call.path==='user' ? {data:user} : new Promise(resolve=>{release=()=>resolve({data:tokens});}));
  ui.set('email','eleve@gmail.com');ui.set('password','mot-de-passe-test');
  const pending = ui.submit();await tick();ui.w.RIAuth.lock();release();await pending;
  assert.equal(ui.w.RIAuth.allowed(),false);
});

test('le serveur limite les tentatives : message lisible et formulaire réutilisable', async t => {
  const ui = await setup(t, () => ({status:429,data:{code:'over_request_rate_limit'}}));
  ui.set('email','eleve@gmail.com');ui.set('password','mot-de-passe-test');await ui.submit();
  assert.equal(ui.w.RIAuth.allowed(),false);assert.match(ui.status(),/Trop de tentatives/);
  assert.equal(ui.w.document.querySelector('button[type=submit]').disabled,false);
});

test('le cache PWA référence les ressources d’authentification actuelles', () => {
  const crypto = require('node:crypto');
  const sw = fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8');
  for (const file of ['auth-config.js','auth-gate.js','auth-gate.css']) {
    const bytes = fs.readFileSync(path.join(__dirname,'..',file));
    const hash = crypto.createHash('sha1').update(bytes).digest('hex').slice(0,8);
    assert.ok(sw.includes(`${file}?v=${hash}`),file);
    if (file.endsWith('.js')) for (const entry of ['index.html','plus/index.html','unifiee/index.html']) {
      assert.ok(fs.readFileSync(path.join(__dirname,'..',entry),'utf8').includes(`${file}?v=${hash}`),entry+' : '+file);
    }
  }
});

test('les services métier partagent le même renouvellement de session vérifiée', async t => {
 const ui=await setup(t,call=>({data:call.path==='user'?user:tokens}),tokens);
 await tick();assert.equal(ui.w.RIAuth.currentSession().user.id,user.id);
 ui.w.RIAuth.currentSession().expires_at=Math.floor(Date.now()/1000)+1;
 const result=await Promise.all([ui.w.RIAuth.getSession(),ui.w.RIAuth.getSession(),ui.w.RIAuth.getSession()]);
 assert.equal(ui.calls.filter(c=>c.path==='token?grant_type=refresh_token').length,1);
 assert.ok(result.every(s=>s.user.id===user.id));
 ui.w.RIAuth.lock();assert.equal(ui.w.RIAuth.currentSession(),null);assert.equal(await ui.w.RIAuth.getSession(),null);
});

test('site public : connexion explicite obligatoire même avec une ancienne session administrateur',async t=>{
 const admin={...user,id:'admin-test',email:'proprietaire@gmail.com',role:'admin'};
 const ui=await setup(t,()=>{throw Error('Aucune restauration implicite attendue');},{...tokens,user:admin},{rememberSession:false});
 assert.equal(ui.w.RIAuth.allowed(),false);assert.equal(ui.calls.length,0);
 assert.equal(ui.w.RIAuth.currentSession(),null);assert.equal(ui.w.localStorage.getItem('ri_cloud_session'),null);
 assert.ok(!ui.w.document.getElementById('ri-auth').hidden);assert.match(ui.status(),/Aucun compte/);
 assert.ok(ui.w.document.getElementById('ria-email'));assert.ok(ui.w.document.getElementById('ria-password'));
 ui.w.dispatchEvent(new ui.w.StorageEvent('storage',{key:'ri_cloud_session',newValue:JSON.stringify(tokens)}));
 await tick();assert.equal(ui.w.RIAuth.allowed(),false);assert.equal(ui.calls.length,0);
});

test('session non mémorisée : mot de passe obligatoire, validation serveur et renouvellement en mémoire',async t=>{
 const ui=await setup(t,call=>({data:call.path==='user'?user:tokens}),null,{rememberSession:false});
 ui.set('email',user.email);ui.set('password','mot-de-passe-test');await ui.submit();
 assert.equal(ui.w.RIAuth.allowed(),true);assert.deepEqual(ui.calls.map(c=>c.path),['token?grant_type=password','user']);
 assert.equal(ui.w.localStorage.getItem('ri_cloud_session'),null);assert.equal(ui.w.sessionStorage.length,0);
 assert.equal(ui.w.document.getElementById('ria-password').value,'');
 ui.w.RIAuth.currentSession().expires_at=Math.floor(Date.now()/1000)+1;
 const renewed=await Promise.all([ui.w.RIAuth.getSession(),ui.w.RIAuth.getSession()]);
 assert.ok(renewed.every(s=>s.user.id===user.id));assert.equal(ui.calls.filter(c=>c.path==='token?grant_type=refresh_token').length,1);
 assert.equal(ui.w.localStorage.getItem('ri_cloud_session'),null);
 ui.w.dispatchEvent(new ui.w.PageTransitionEvent('pageshow',{persisted:true}));
 assert.equal(ui.w.RIAuth.allowed(),false);assert.equal(ui.w.RIAuth.currentSession(),null);
});

test('configuration publique : aucune connexion mémorisée et aucun renvoi vers l’administration',()=>{
 const vm=require('node:vm'),context={window:{}};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../auth-config.js'),'utf8'),context);
 assert.equal(context.window.RI_AUTH_CONFIG.rememberSession,false);
 assert.doesNotMatch(script,/location[.](?:href|replace|assign).*verification[.]html/);
});

test('après une connexion réussie, l’application s’ouvre hors ligne sans aucun jeton stocké',async t=>{
 const ui=await setup(t,call=>{
  if(call.path==='signup')return{data:{user:{...user,email_confirmed_at:null}}};
  if(call.path==='verify')return{data:tokens};
  if(call.path==='user')return{data:user};
  throw Error('Requête inattendue '+call.path);
 },null,{rememberSession:false});
 ui.mode('signup');ui.set('email','eleve@gmail.com');ui.set('password','mot-de-passe-test');ui.set('confirm','mot-de-passe-test');await ui.submit();
 ui.set('code','123456');await ui.submit();
 assert.equal(ui.w.RIAuth.allowed(),true);
 const passe=JSON.parse(ui.w.localStorage.getItem('ri_offline_pass_v1'));
 assert.equal(passe.email,'eleve@gmail.com');assert.equal(passe.uid,'test-user');
 assert.equal(ui.w.localStorage.getItem('ri_cloud_session'),null);
 // Rechargement hors ligne : la passe ouvre l'application, sans requête réseau ni jeton.
 Object.defineProperty(ui.w.navigator,'onLine',{get:()=>false,configurable:true});
 const appels=ui.calls.length;
 ui.w.eval(script);await tick();
 assert.equal(ui.w.RIAuth.allowed(),true);
 assert.ok(ui.w.document.getElementById('ri-auth').hidden);
 assert.equal(ui.w.RIAuth.currentSession().user.email,'eleve@gmail.com');
 assert.equal(ui.w.RIAuth.currentSession().access_token,'');
 assert.equal(ui.w.localStorage.getItem('ri_cloud_session'),null);
 assert.equal(ui.calls.length,appels);
 // Internet revient : reconnexion explicite exigée, la passe est effacée.
 ui.w.dispatchEvent(new ui.w.Event('online'));await tick();
 assert.equal(ui.w.RIAuth.allowed(),false);
 assert.ok(ui.w.document.documentElement.classList.contains('ri-auth-locked'));
 assert.equal(ui.w.localStorage.getItem('ri_offline_pass_v1'),null);
});

test('hors ligne sans passe : l’interface reste verrouillée avec un message clair',async t=>{
 const ui=await setup(t,()=>{throw Error('Aucune requête attendue');},null,{rememberSession:false},{offline:true});
 assert.equal(ui.w.RIAuth.allowed(),false);
 assert.ok(ui.w.document.documentElement.classList.contains('ri-auth-locked'));
 assert.match(ui.status(),/Internet/);assert.equal(ui.calls.length,0);
 assert.equal(ui.w.localStorage.getItem('ri_offline_pass_v1'),null);
});

test('la déconnexion efface la passe hors ligne, même si le serveur est injoignable',async t=>{
 const ui=await setup(t,call=>call.path==='logout'?Promise.reject(new TypeError('offline')):{data:user},tokens);
 await tick();assert.equal(ui.w.RIAuth.allowed(),true);
 assert.ok(ui.w.localStorage.getItem('ri_offline_pass_v1'));
 await ui.w.RIAuth.signOut();
 assert.equal(ui.w.RIAuth.allowed(),false);
 assert.equal(ui.w.localStorage.getItem('ri_offline_pass_v1'),null);
});
