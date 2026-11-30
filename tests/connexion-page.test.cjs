const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {JSDOM} = require('jsdom');
const {gmail, confirmed} = require('../test-connexion/auth-gate.js');
const script = fs.readFileSync(path.join(__dirname, '../test-connexion/auth-gate.js'), 'utf8');
const user = {id:'test-user', email:'eleve@gmail.com', email_confirmed_at:'2026-11-30T00:00:00Z', is_anonymous:false};
const tokens = {access_token:'test-access', refresh_token:'test-refresh', expires_at:Math.floor(Date.now()/1000)+3600, user};
const tick = () => new Promise(resolve => setTimeout(resolve, 0));
async function setup(t, handler, stored) {
  const dom = new JSDOM('<!doctype html><html class="ri-auth-locked"><head></head><body><div id="app">Cours</div></body></html>', {
    url:'https://example.test/', runScripts:'outside-only', pretendToBeVisual:true
  });
  t.after(() => dom.window.close());
  const w = dom.window, calls = [];
  w.RI_AUTH_CONFIG = {url:'https://auth.test',key:'public-test',sessionKey:'ri_cloud_session',timeoutMs:100,resendSeconds:60};
  w.AbortController = AbortController;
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


test('le test utilise ses propres ressources et sa propre clé de session',()=>{
 const config=fs.readFileSync(path.join(__dirname,'../test-connexion/auth-config.js'),'utf8');
 assert.match(config,/ri_test_gmail_session/);
 assert.match(config,/avrjcjdmvwgakfzlfqhq/);
 const html=fs.readFileSync(path.join(__dirname,'../test-connexion/index.html'),'utf8');
 assert.match(html,/<script src="auth-config.js" defer>/);
 assert.match(html,/<script src="auth-gate.js" defer>/);
 assert.ok(!html.includes('engine.js'));
});
