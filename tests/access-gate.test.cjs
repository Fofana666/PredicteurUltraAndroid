const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'..'),script=fs.readFileSync(path.join(root,'access-gate.js'),'utf8');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const status=(acces=true,type='essai',duration=86400000)=>({protocole_acces:'essai-7j-v1',protocole_installation:'installation-v1',acces,role:type==='admin'?'admin':'eleve',acces_type:type,maintenant:new Date().toISOString(),essai_fin:new Date(Date.now()+duration).toISOString(),acces_fin:type==='admin'?null:new Date(Date.now()+duration).toISOString()});
async function setup(t,handler=()=>status()){
 const dom=new JSDOM('<html class="ri-access-locked"><body><div id="app">Contenu</div></body></html>',{url:'https://local.test/',runScripts:'outside-only'});t.after(()=>dom.window.close());const w=dom.window,calls=[];let owner='A';
 w.RIAuth={allowed:()=>!!owner,whenVerified:cb=>cb(),signOut(){owner='';w.dispatchEvent(new w.Event('ri-auth-session'));}};
 w.RICloud={uid:()=>owner,rpc:async(fn,args,who)=>{calls.push({fn,args,who});return handler(fn,args,who);},request:async(url,opts)=>{calls.push({url,...opts});return url.includes('/plans?')?[{id:'pass',nom:'3 mois',jours:90,prix_xof:5000}]:[{valeur:{visible:true,actif:true,numeros:{wave:'+2250574252584',orange:'+2250778443038'},wave_secondaire:'+2250778443038'}}];}};
 w.eval(script);await wait(5);return {w,calls,$:id=>w.document.getElementById(id),setOwner(x){owner=x;w.dispatchEvent(new w.Event('ri-auth-session'));}};
}
test('essai autorisé serveur : contenu ouvert, date de fin affichée, décision seule en cache pour le hors-ligne',async t=>{
 const x=await setup(t);assert.equal(x.w.RIAccess.allowed(),true);assert.equal(x.w.RIAccess.type(),'essai');assert.ok(!x.w.document.documentElement.classList.contains('ri-access-locked'));
 assert.match(x.$('ri-access-banner').textContent,/Essai gratuit jusqu’au/);
 const cles=Object.keys(x.w.localStorage);assert.deepEqual(cles,['ri_access_cache_v1']);
 const cache=JSON.parse(x.w.localStorage.getItem('ri_access_cache_v1'));
 assert.equal(cache.acces_type,'essai');assert.ok(cache.acces_fin);assert.ok(cache.uid);
 assert.ok(!JSON.stringify(cache).includes('token'));
});
test('hors ligne : la dernière décision du serveur ouvre l’accès jusqu’à sa date de fin',async t=>{
 const x=await setup(t);assert.equal(x.w.RIAccess.allowed(),true);
 Object.defineProperty(x.w.navigator,'onLine',{get:()=>false,configurable:true});
 x.w.RICloud.rpc=async()=>{throw new TypeError('Failed to fetch');};
 await x.w.RIAccess.check();
 assert.equal(x.w.RIAccess.allowed(),true);
 assert.match(x.$('ri-access-banner').textContent,/hors ligne/i);
 const cache=JSON.parse(x.w.localStorage.getItem('ri_access_cache_v1'));cache.acces_fin=new Date(Date.now()-1000).toISOString();
 x.w.localStorage.setItem('ri_access_cache_v1',JSON.stringify(cache));
 await x.w.RIAccess.check();
 assert.equal(x.w.RIAccess.allowed(),false);
 assert.match(x.$('ria-access-status').textContent,/hors ligne/i);
});
test('hors ligne sans décision en cache : aucun accès de complaisance',async t=>{
 const x=await setup(t,()=>{throw new TypeError('Failed to fetch');});
 Object.defineProperty(x.w.navigator,'onLine',{get:()=>false,configurable:true});
 await x.w.RIAccess.check();
 assert.equal(x.w.RIAccess.allowed(),false);
 assert.match(x.$('ria-access-status').textContent,/hors ligne/i);
});
test('essai expiré : contenu bloqué mais tarifs et deux Wave accessibles',async t=>{
 const x=await setup(t,()=>status(false,'expire',-86400000));assert.equal(x.w.RIAccess.allowed(),false);assert.ok(x.w.document.documentElement.classList.contains('ri-access-locked'));
 assert.equal(x.$('ria-access-payment').hidden,false);assert.match(x.$('ria-access-plan').textContent,/5.*000/);assert.match(x.$('ria-access-numbers').textContent,/2250574252584.*2250778443038/);
});
test('déclarer son paiement ne débloque jamais le contenu',async t=>{
 let paid=false;const x=await setup(t,fn=>fn==='declarer_paiement'?{ok:true,id:'payment-test'}:status(paid,paid?'premium':'expire',paid?86400000:-1));
 x.$('ria-access-phone').value='+2250101010101';x.$('ria-access-ref').value='REFERENCE-TEST';
 await x.$('ria-access-form').onsubmit({preventDefault(){},target:x.$('ria-access-form')});
 assert.equal(x.w.RIAccess.allowed(),false);assert.match(x.$('ria-access-result').textContent,/reste bloqué/);
 const call=x.calls.find(c=>c.fn==='declarer_paiement');assert.equal(call.who,'A');assert.equal(call.args.p_plan,'pass');
 paid=true;await x.w.RIAccess.check();assert.equal(x.w.RIAccess.allowed(),true);assert.equal(x.w.RIAccess.type(),'premium');
});
test('expiration en page ouverte : l’horloge du téléphone ne prolonge pas l’essai',async t=>{
 const end=Date.now()+90;const x=await setup(t,()=>({ ...status(),maintenant:new Date().toISOString(),acces:Date.now()<end,acces_fin:new Date(end).toISOString()}));
 assert.equal(x.w.RIAccess.allowed(),true);x.w.Date.now=()=>0;await wait(150);assert.equal(x.w.RIAccess.allowed(),false);assert.ok(x.w.document.documentElement.classList.contains('ri-access-locked'));
});
test('serveur inaccessible ou ancien protocole : refus, aucun repli gratuit',async t=>{
 for(const handler of [()=>{throw Error('Réseau indisponible');},()=>({role:'eleve',premium_fin:null})]){
  const x=await setup(t,handler);assert.equal(x.w.RIAccess.allowed(),false);assert.equal(x.$('ri-access').hidden,false);
 }
});
test('administrateur exempté, déconnexion efface les données du panneau',async t=>{
 const x=await setup(t,()=>status(true,'admin'));assert.equal(x.w.RIAccess.allowed(),true);assert.equal(x.$('ri-access-banner').hidden,true);
 x.w.RIAuth.signOut();assert.equal(x.w.RIAccess.allowed(),false);assert.equal(x.$('ria-access-plan').childElementCount,0);
});
test('réponse privée tardive : ne déverrouille pas le compte suivant',async t=>{
 let release;const x=await setup(t,()=>new Promise(r=>{release=r;}));x.setOwner('');release(status());await wait(10);
 assert.equal(x.w.RIAccess.allowed(),false);assert.ok(x.w.document.documentElement.classList.contains('ri-access-locked'));
});
test('tous les points d’entrée contenus ont le verrou initial et ses scripts',()=>{
 for(const file of ['index.html','plus/index.html','unifiee/index.html']){
  const text=fs.readFileSync(path.join(root,file),'utf8');assert.match(text,/class="ri-auth-locked ri-access-locked"/);assert.match(text,/access-gate[.]js/);assert.match(text,/access-gate[.]css/);assert.match(text,/cloud-client[.]js/);
 }
});

test('deuxième Gmail sur l’installation : message clair et paiement accessible',async t=>{
 const x=await setup(t,()=>({...status(false,'essai_deja_utilise'),essai_installation:'deja_utilise',acces_fin:null}));
 assert.equal(x.w.RIAccess.allowed(),false);assert.match(x.$('ria-access-title').textContent,/déjà utilisé/);assert.match(x.$('ria-access-status').textContent,/Changer de Gmail/);assert.equal(x.$('ria-access-payment').hidden,false);
});
