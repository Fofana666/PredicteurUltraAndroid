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
  w.localStorage.setItem('revInfas_progress_v1',JSON.stringify({onb:true,name:'Test recherche',fil:'IDE',niv:'L3'}));
  // Aucun timer ne s'exécute après la fermeture du DOM (toasts, debounce, intervalles).
  const st=w.setTimeout.bind(w),si=w.setInterval.bind(w);
  w.setTimeout=(fn,ms,...a)=>st(()=>{if(!w.closed)fn(...a)},ms,...a);
  w.setInterval=(fn,ms,...a)=>si(()=>{if(!w.closed)fn(...a)},ms,...a);}});
 t.after(()=>dom.window.close());
 await new Promise(r=>dom.window.addEventListener('load',r));
 assert.equal(dom.window.PORTAIL_READY,true);
 dom.window.eval("go('recherche')");
 return {w:dom.window,errors};
}
test('l’onglet Recherche existe : menu, écran, blocs et carte sur l’accueil',async t=>{
 const {w,errors}=await setup(t);
 assert.equal(w.eval("menu().map(m=>m.v).join(',')"),'home,matieres,recherche,programme,stats,profile');
 assert.ok(w.eval("!!SCREENS.recherche"));
 assert.ok(w.eval("layoutOf('home').some(b=>b.id==='home.recherche')"));
 w.eval("go('recherche')");
 const sections=[...w.document.querySelectorAll('#app section.blk')].map(s=>s.dataset.inst);
 assert.deepEqual(sections,['recherche.locale','recherche.sites','recherche.ia','recherche.photo']);
 assert.ok(w.document.getElementById('rechQ'),'champ de recherche web');
 const cam=w.document.getElementById('rechCam');
 assert.equal(cam.getAttribute('capture'),'environment','photo depuis la caméra');
 assert.ok(w.document.getElementById('rechGal'),'choix depuis la galerie');
 assert.match(w.document.getElementById('rechCtx').placeholder,/plaie/);
 w.eval("go('home')");
 assert.ok(w.document.querySelector('section[data-inst="home.recherche"]'),'carte visible sur l’accueil');
 w.eval("go('recherche')");
 assert.equal(w.document.querySelectorAll('#app .li').length>10,true,'sites et dictionnaires listés');
 assert.equal(errors.length,0);
});
test('les recherches web s’ouvrent encodées sur les bons sites, sans injection possible',async t=>{
 const {w}=await setup(t);
 const ouv=[];w.open=(u,t2,f)=>{ouv.push(u);return {}};
 w.document.getElementById('rechQ').value='palud<isme> & fièvre';
 w.eval("rechGo('pubmed')");
 w.eval("rechGo('oms')");
 w.eval("rechGo('acad')");
 assert.equal(ouv[0],'https://pubmed.ncbi.nlm.nih.gov/?term='+encodeURIComponent('palud<isme> & fièvre'));
 assert.ok(ouv[1].startsWith('https://www.google.com/search?q=')&&ouv[1].includes(encodeURIComponent('site:who.int')));
 assert.ok(ouv[2].includes(encodeURIComponent('site:dictionnaire.academie-medecine.fr')));
 for(const u of ouv){assert.ok(u.startsWith('https://'),u);assert.ok(!u.includes('<'),'jamais de chevron brut : '+u);assert.ok(!/javascript:/i.test(u))}
 // Les cibles ne contiennent aucune URL non https ni de secret.
 const all=w.eval("JSON.stringify(RECH_SITES.concat(RECH_DICTS).map(t=>t.u('x')))");
 assert.ok(!/http:\/\//.test(all));
 assert.ok(!/(apikey|secret|password|bearer\s)/i.test(w.eval('RECH_SITES.concat(RECH_DICTS).map(t=>t.n+t.d).join("|")')));
});
test('la recherche croisée cours + sites part de la description de la photo',async t=>{
 const {w}=await setup(t);
 w.eval("rechSetImage('data:image/gif;base64,R0lGODlhAQABAAAAACw=')");
 assert.ok(w.document.getElementById('rechPrev').src.startsWith('data:image'));
 assert.equal(w.document.getElementById('rechAct').hidden,false);
 w.document.getElementById('rechCtx').value='plaie au tibia';
 w.eval("rechCtxAdd('conduite à tenir')");
 assert.equal(w.document.getElementById('rechCtx').value,'plaie au tibia conduite à tenir');
 // Sans requête web écrite, la recherche web part de la description de la photo.
 let ouv=[];w.open=u=>{ouv.push(u);return {}};
 // Timers remplacés par des microtâches natives pour un test déterministe (sans passer par jsdom).
 // Les rappels postérieurs à la fermeture du DOM sont ignorés silencieusement.
 w.eval("window.setTimeout=function(f){try{Promise.resolve().then(function(){try{if(!window.closed)f()}catch(e){}})}catch(e){}return 0}");
 w.eval("rechWebAll()");
 await new Promise(r=>setTimeout(r,100));
 assert.equal(ouv.length,4,'PubMed, MSD, Scholar et Académie de médecine');
 assert.ok(ouv.every(u=>u.includes(encodeURIComponent('plaie au tibia conduite à tenir'))),u=>u);
 w.eval("rechClear()");
 assert.equal(w.document.getElementById('rechAct').hidden,true);
 assert.ok(!w.document.getElementById('rechPrev').getAttribute('src'));
});
test('les IA médicales s’ouvrent avec la question encodée, sans injection possible',async t=>{
 const {w}=await setup(t);
 // Le bloc IA est affiché avec ses assistants, bouton multi et avertissement.
 w.eval("go('recherche')");
 const sec=[...w.document.querySelectorAll('#app section.blk')].map(s=>s.dataset.inst);
 assert.ok(sec.includes('recherche.ia'),'bloc IA rendu');
 const txt=w.document.body.textContent;
 assert.ok(txt.includes('Perplexity')&&txt.includes('MediSearch')&&txt.includes('OpenEvidence'),'principales IA listées');
 assert.ok(txt.includes('peuvent se tromper'),'avertissement d’usage affiché');
 // Lien individuel : la question est encodée, jamais injectée.
 let ouv=[];w.open=u=>{ouv.push(u);return {}};
 w.document.getElementById('rechQ').value='<script>alert(1)</script> & palu';
 w.eval("rechIaGo('perplexity')");
 assert.equal(ouv.length,1);
 assert.ok(ouv[0].startsWith('https://www.perplexity.ai/search?q='),ouv[0]);
 assert.ok(ouv[0].includes('%3Cscript%3E')&&!ouv[0].includes('<script>'));
 // Sans requête écrite, le bouton multi part de la description de la photo : 3 IA gratuites.
 ouv=[];
 w.document.getElementById('rechQ').value='';
 w.document.getElementById('rechCtx').value='plaie au tibia avec rougeur';
 w.eval("window.setTimeout=function(f){try{Promise.resolve().then(function(){try{if(!window.closed)f()}catch(e){}})}catch(e){}return 0}");
 w.eval("rechIaAll()");
 await new Promise(r=>setTimeout(r,100));
 assert.equal(ouv.length,3,'Perplexity, MediSearch et Copilot');
 assert.ok(ouv.every(u=>u.includes(encodeURIComponent('plaie au tibia avec rougeur'))),u=>u);
 // Toutes les IA sont en https et ne contiennent aucun secret.
 const all=w.eval("JSON.stringify(RECH_IA.map(t=>t.u('x')))");
 assert.ok(!/http:\/\//.test(all));
 assert.ok(!/(apikey|secret|password|bearer\s)/i.test(w.eval('RECH_IA.map(t=>t.n+t.d).join("|")')));
});
test('la recherche automatique lance cours + 4 sites + 3 IA d’un coup, sans attendre',async t=>{
 const {w}=await setup(t);
 w.eval("go('recherche')");
 // Entrée dans le champ = recherche automatique complète.
 assert.ok((w.document.getElementById('rechQ').getAttribute('onkeydown')||'').includes('rechTout'),'Entrée déclenche la recherche complète');
 // La description de la photo alimente tout : cours + 4 sites + 3 IA gratuites.
 let ouv=[];w.open=u=>{ouv.push(u);return {}};
 w.document.getElementById('rechCtx').value='paludisme grave';
 w.eval("window.setTimeout=function(f){try{Promise.resolve().then(function(){try{if(!window.closed)f()}catch(e){}})}catch(e){}return 0}");
 w.eval("rechTout()");
 await new Promise(r=>setTimeout(r,100));
 assert.equal(w.eval("document.getElementById('gsQ')&&document.getElementById('gsQ').value"),'paludisme grave','recherche dans les cours lancée');
 assert.equal(ouv.length,7,'4 sites + 3 IA gratuites');
 assert.ok(ouv.every(u=>u.startsWith('https://')&&u.includes(encodeURIComponent('paludisme grave'))),u=>u);
 assert.ok(ouv.some(u=>u.includes('pubmed'))&&ouv.some(u=>u.includes('medisearch')),'sites et IA présents ensemble');
 // Aucune requête : message d'invite, rien ne s'ouvre.
 ouv=[];w.document.getElementById('rechQ').value='';w.document.getElementById('rechCtx').value='';
 w.eval("rechTout()");
 assert.equal(ouv.length,0,'rien ne s’ouvre sans requête');
});
test('les rappels de recherche partagent la même barre que la recherche globale',async t=>{
 const {w}=await setup(t);
 w.document.getElementById('rechQ').value='gavage';
 // rechCours ouvre la recherche globale de l'application avec la même requête.
 w.eval("rechCours()");
 assert.equal(w.eval("document.getElementById('gsQ')&&document.getElementById('gsQ').value"),'gavage');
 // Laisse le délai de debounce de la recherche globale s'écouler, puis referme l'overlay.
 await new Promise(r=>setTimeout(r,300));
 w.eval("gsClose()");
});
