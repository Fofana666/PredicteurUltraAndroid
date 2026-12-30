const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {JSDOM,ResourceLoader,VirtualConsole}=require('jsdom');
const root=path.resolve(__dirname,'..');
class Local extends ResourceLoader{
 fetch(url){const u=new URL(url);if(u.origin!=='https://local.test')return null;const file=path.join(root,decodeURIComponent(u.pathname));if(!fs.existsSync(file))return null;return Promise.resolve(fs.readFileSync(file));}
}
async function setup(t){
 const errors=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e.message));
 const dom=new JSDOM(fs.readFileSync(path.join(root,'index.html'),'utf8').replace(/<script src="(?:auth-gate|access-gate)\.js[^"]*" defer><\/script>/g,''),{
  url:'https://local.test/',runScripts:'dangerously',resources:new Local(),pretendToBeVisual:true,virtualConsole:vc,
  beforeParse(w){
   w.RIAccess={allowed:()=>true,type:()=>'admin',whenAllowed:cb=>cb()};w.RIAuth={allowed:()=>true,show(){},whenVerified:cb=>cb()};
   w.fetch=()=>Promise.reject(new TypeError('Test sans cloud'));w.matchMedia=()=>({matches:false,addListener(){},addEventListener(){}});
   w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};
   w.localStorage.setItem('revInfas_progress_v1',JSON.stringify({onb:true,name:'Test Atlas',fil:'IDE',niv:'L3'}));
   const st=w.setTimeout.bind(w),si=w.setInterval.bind(w);
   w.setTimeout=(fn,ms,...a)=>st(()=>{if(!w.closed)fn(...a)},ms,...a);
   w.setInterval=(fn,ms,...a)=>si(()=>{if(!w.closed)fn(...a)},ms,...a);
  }
 });
 t.after(()=>dom.window.close());
 await new Promise(r=>dom.window.addEventListener('load',r));
 assert.equal(dom.window.PORTAIL_READY,true);
 return {w:dom.window,errors};
}
test('l’Atlas reste visible sur l’accueil quand le paiement est activé, sans ouvrir le complet sans Pass',async t=>{
 const {w,errors}=await setup(t);
 w.eval("RIC.cfg=Object.assign(RIC.cfg||{}, {t:Date.now(),paiement:{visible:true,atlas:false}});RIC.session=null;RIC.statut=null;go('home')");
 assert.equal(w.eval('RIATLAS.visible()'),true,'carte autorisée malgré le paiement visible');
 assert.equal(w.eval("layoutOf('home').some(b=>b.id==='home.atlas')"),true,'bloc ajouté à l’accueil');
 const card=w.document.querySelector('section[data-inst="home.atlas"]');
 assert.ok(card,'carte Atlas visible sur l’accueil');
 assert.match(card.textContent,/ATLAS ANATOMIE 3D/i);
 assert.equal(w.eval('RIATLAS.actif()'),false,'sans Pass, les parties complètes restent verrouillées');
 w.eval("RIC.session={user:{id:'test'}};RIC.statut={statut:'actif',premium_fin:new Date(Date.now()+86400000).toISOString()}");
 assert.equal(w.eval('RIATLAS.actif()'),true,'un Pass actif ouvre les parties complètes');
 assert.deepEqual(errors,[]);
});
test('paiement masqué : tout l’Atlas reste offert à tous',async t=>{
 const {w,errors}=await setup(t);
 w.eval("RIC.cfg=Object.assign(RIC.cfg||{}, {t:Date.now(),paiement:{visible:false,atlas:false}});RIC.session=null;RIC.statut=null;go('home')");
 assert.equal(w.eval('RIATLAS.visible()'),true);
 assert.equal(w.eval('RIATLAS.actif()'),true);
 assert.ok(w.document.querySelector('section[data-inst="home.atlas"]'));
 assert.deepEqual(errors,[]);
});