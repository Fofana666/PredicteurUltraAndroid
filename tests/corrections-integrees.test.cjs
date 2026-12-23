const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {JSDOM,ResourceLoader,VirtualConsole}=require('jsdom');
const root=path.resolve(__dirname,'..');
class Local extends ResourceLoader{fetch(url){const u=new URL(url);if(u.origin!=='https://local.test')return null;const file=path.join(root,decodeURIComponent(u.pathname));if(!fs.existsSync(file))return null;return Promise.resolve(fs.readFileSync(file));}}
async function setup(t){
 const errors=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e.message));
 const dom=new JSDOM(fs.readFileSync(path.join(root,'index.html'),'utf8').replace(/<script src="(?:auth-gate|access-gate)\.js[^"]*" defer><\/script>/g,''),{url:'https://local.test/',runScripts:'dangerously',resources:new Local(),pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){
  w.RIAccess={allowed:()=>true,type:()=>'admin',whenAllowed:cb=>cb()};w.RIAuth={allowed:()=>true,show(){},whenVerified:cb=>cb()};
  w.fetch=()=>Promise.reject(new TypeError('Test sans cloud'));w.matchMedia=()=>({matches:false,addListener(){},addEventListener(){}});
  w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};
  w.localStorage.setItem('revInfas_progress_v1',JSON.stringify({onb:true,name:'Test portage',fil:'IDE',niv:'L3'}));
  const st=w.setTimeout.bind(w),si=w.setInterval.bind(w);
  w.setTimeout=(fn,ms,...a)=>st(()=>{if(!w.closed)fn(...a)},ms,...a);
  w.setInterval=(fn,ms,...a)=>si(()=>{if(!w.closed)fn(...a)},ms,...a);}});
 t.after(()=>dom.window.close());
 await new Promise(r=>dom.window.addEventListener('load',r));
 assert.equal(dom.window.PORTAIL_READY,true);
 return {w:dom.window,errors};
}

/* data/x-corr.js (06/12/2026) est plus récent que le socle corrections.json (29/11/2026), aussi présent sur le serveur. */
test('les corrections livrées ne sont pas remplacées par le socle ancien, mais une correction publiée ensuite gagne',async t=>{
 const {w}=await setup(t);
 assert.ok(w.eval('Object.keys(E.content.q).length')>6000,'corrections livrées chargées');
 const socle=JSON.parse(fs.readFileSync(path.join(root,'corrections.json'),'utf8')).a;
 const lire=ids=>JSON.parse(w.eval('JSON.stringify('+JSON.stringify(ids)+'.map(id=>QI[id]&&[QI[id].q,QI[id].o,QI[id].a,QI[id].am,QI[id].x,QI[id].off]))'));
 const livrees=new Set(w.eval('Object.keys(E.content.q)')),ids=socle.map(c=>c.qid).filter(id=>livrees.has(id));
 assert.ok(ids.length>4700);
 const avant=lire(ids);
 w.eval('localStorage.setItem("ri_corr",'+JSON.stringify(JSON.stringify(socle))+');riCorrections.appliquer()');
 assert.deepEqual(lire(ids),avant,'aucun retour en arrière');
 const qid=ids.find(id=>w.eval('!!QI['+JSON.stringify(id)+']'));
 w.eval('localStorage.setItem("ri_corr",'+JSON.stringify(JSON.stringify([{id:999999,qid,c:{x:'Explication publiée par l’administrateur'},t:'2026-12-20T10:00:00+00:00'}]))+');riCorrections.appliquer()');
 assert.equal(w.eval('QI['+JSON.stringify(qid)+'].x'),'Explication publiée par l’administrateur');
});

test('identité et paiement de l’appli conservés après la mise à jour',async t=>{
 const {w}=await setup(t);
 assert.doesNotMatch(w.document.body.textContent.replace(/<script[\s\S]*?<\/script>/g,''),/88 ?48 ?13 ?14|0788481314/);
 assert.match(w.eval('RIC.waAdmin("Bonjour")'),/wa\.me\/2250574252584/);
 w.eval("RIC.cfg.paiement={visible:true,actif:true,wave_auto:false,numeros:{wave:'+2250574252584'}};RIC.cfg.plans=[{id:'p',nom:'3 mois',jours:90,prix_xof:5000}]");
 assert.equal(w.eval('RIC.parCode()'),false,'paiement manuel gardé par défaut');
 assert.equal(w.eval('RIC.planLibre()'),0,'aucune limite de questions gratuites sans réglage');
});
