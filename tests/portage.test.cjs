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
test('le tableau de bord des correcteurs est publié : 3 pages, clé publique, marque à jour',()=>{
 for(const f of ['index.html','correcteurs.html','evaluer.html']){
  const s=fs.readFileSync(path.join(root,'tableau-de-bord',f),'utf8');
  assert.ok(s.includes('fsdcxvszvyjquzdjanpo.supabase.co'),'projet correcteurs : '+f);
  assert.ok(/sb_publishable_[A-Za-z0-9_-]+/.test(s),'clé publique uniquement : '+f);
  assert.ok(!/sb_secret_[A-Za-z0-9_-]{10,}/.test(s),'aucune clé secrète : '+f);
  assert.ok(!/eyJ[A-Za-z0-9_-]{40,}/.test(s),'aucun JWT de service : '+f);
  assert.ok(!/Daniel Noufe/.test(s),'marque à jour : '+f);
  assert.ok(s.includes('Révision INFAS'),'titre conservé : '+f);
 }
});
test('« pas encore vues » : compteurs, case à cocher et filtre des sujets déjà tout vus',async t=>{
 const {w,errors}=await setup(t);
 assert.equal(w.eval('typeof window.riNouvCompter'),'function','compteur global défini');
 assert.ok(w.eval('startSujet.toString()').includes('__riNouv'),'sujet tout vu intercepté');
 // startFil porte maintenant un habillage de plus (plan standard) : on vérifie l'effet, pas le texte de la fonction.
 const nouv=w.eval(`(()=>{const mid=MAT.find(m=>(sujets(m.id)[0]||[]).filter(id=>QI[id]&&!isNC(QI[id])).length>3).id,L=sujets(mid)[0].filter(id=>!isNC(QI[id]));
  S.sujNew=true;S.qs[L[0]]={ok:1,n:1,t:Date.now()};window.__riNouv={mid,k:0,t:Date.now()};startFil(mid,L,'Test','suj',0);
  const r={vue:L[0],attendu:L.length-1,ids:FILS.ids.filter(id=>!isNC(QI[id]))};S.sujNew=false;delete S.qs[L[0]];return r})()`);
 assert.ok(!nouv.ids.includes(nouv.vue),'question déjà vue retirée');assert.equal(nouv.ids.length,nouv.attendu,'toutes les autres gardées');
 assert.ok(w.eval("Array.from(document.querySelectorAll('style')).some(s=>s.textContent.includes('.ri-nouv'))"),'styles injectés');
 assert.equal(w.eval('!!S.sujNew'),false,'filtre désactivé par défaut');
 assert.equal(errors.length,0);
});
test('une question désactivée ne s’ouvre jamais, même via une liste d’application',async t=>{
 const {w}=await setup(t);
 assert.equal(w.eval('typeof window.riQuestionCachee'),'function','test de question cachée exposé');
 const src=fs.readFileSync(path.join(root,'engine.js'),'utf8');
 assert.ok(/window\.riQuestionCachee=id=>cache\(\)&&cachee\(QI\[id\]\|\|\{id\}\);[\s\S]{0,400}const _sf=startFil/.test(src),'startFil filtre les questions désactivées (bloc D3 présent)');
});
test('liens de compo : robustesse (essais, cache local, sujet renommé) et intégrité conservées',()=>{
 const src=fs.readFileSync(path.join(root,'engine.js'),'utf8');
 assert.ok(src.includes("'ri_compo_lu_'+code"),'dernière lecture réussie gardée sur le téléphone');
 assert.ok(src.includes('if(k<0&&L[d.k])k=d.k;'),'le lien suit le numéro du sujet renommé');
 assert.ok(src.includes('cp.err.q'),'message de rechargement des questions');
 assert.ok(src.includes('cp.off'),'message questions en cours de correction');
 assert.ok(src.includes('Sujet différent de la composition'),'anti-falsification conservé');
 assert.ok(src.includes('riQuestionCachee(id)'),'les questions désactivées sortent aussi des compo');
 const ouvrir=src.slice(src.indexOf('async function ouvrir(code)'),src.indexOf('window.riCompoOuvrir'));
 assert.ok(ouvrir.includes('if(!owner){RIAuth.show();return}'),'lien compo réservé aux comptes connectés');
 const oc=(ouvrir.match(/RICloud\.uid\(\)!==owner/g)||[]).length;
 assert.ok(oc>=2,'contrôle du propriétaire maintenu ('+oc+' vérifications dans la boucle et le chargement)');
});
