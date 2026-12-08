const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {JSDOM,ResourceLoader,VirtualConsole}=require('jsdom');
const root=path.resolve(__dirname,'..');
const ID='zzz-partiel-l1-2025-korhogo-techlab';
class Local extends ResourceLoader{fetch(url){const u=new URL(url);if(u.origin!=='https://local.test')return null;const file=path.join(root,decodeURIComponent(u.pathname));if(!fs.existsSync(file))return null;return Promise.resolve(fs.readFileSync(file));}}
function paquet(){const s=fs.readFileSync(path.join(root,'apps','xmvkq4zed--'+ID+'.js'),'utf8');
 const m=s.match(/\(window\.__APPSRC=window\.__APPSRC\|\|\{\}\)\["[^"]+"\]="([\s\S]*)";\n?$/);
 return JSON.parse(JSON.parse('"'+m[1]+'"'));}
test('le paquet Korhogo Techniques de laboratoire est complet et cohérent',()=>{
 const p=paquet();
 assert.equal(p.app,'xmvkq4zed');assert.equal(p.id,ID);
 assert.equal(p.titre,'Partiel L1 : 2025 · KORHOGO · Techniques de laboratoire');
 assert.equal(p.nq,50);assert.equal(p.nsuj,1);
 const a=p.antennes[0];assert.equal(a.name,'KORHOGO (PARTIEL L1 : 2025)');assert.equal(a.slug,'korhogo-partl1');
 const suj=a.sujets[0];assert.equal(suj.name,'TECHNIQUES DE LABORATOIRE');assert.equal(suj.count,50);
 assert.equal(suj.questions.length,50);
 const ids=new Set(suj.questions.map(q=>q.id));
 assert.equal(ids.size,50,'ids de questions uniques');
 for(const q of suj.questions){
  assert.ok(q.text&&q.text.length>5,'énoncé présent : '+q.num);
  assert.ok(q.options.length>=2&&q.options.length<=6,'options : '+q.num);
  assert.ok(q.answerLetters.length>=1,'réponse présente : '+q.num);
  for(const l of q.answerLetters)assert.ok(q.options.some(o=>o.letter===l),'lettre valide : '+q.num);
  assert.ok(q.explanation&&q.explanation.length>30,'explication présente : '+q.num);
  assert.ok(q.sourceDoc.includes('KORHOGO'),'source du sujet : '+q.num);
  if(q.type==='QCD'){assert.equal(q.options.length,2);assert.equal(q.options[0].text,'Vrai');assert.equal(q.options[1].text,'Faux');}
 }
 const qcd=suj.questions.filter(q=>q.type==='QCD');
 assert.equal(qcd.length,20,'20 questions VRAI/FAUX (31 à 50)');
 const multi=suj.questions.filter(q=>q.multi===true);
 assert.equal(multi.length,3,'3 questions à choix multiples (8, 22, 26)');
 assert.ok(p.origines[0].sha256&&p.origines[0].sha256.length===64,'empreinte de la source');
});
test('les corrections du sujet correspondent au cours',()=>{
 const p=paquet();const qs=p.antennes[0].sujets[0].questions;
 const L=num=>qs[num-1];
 assert.deepEqual(L(1).answerLetters,['B'],'Q1 : 3 retournements = la fausse');
 assert.deepEqual(L(4).answerLetters,['A'],'Q4 : 5 heures à température ambiante');
 assert.deepEqual(L(5).answerLetters,['C'],'Q5 : triple emballage obligatoire');
 assert.deepEqual(L(7).answerLetters,['B'],'Q7 : NFS sur tube violet');
 assert.deepEqual(L(8).answerLetters,['A','B','E'],'Q8 : NFS, groupage, VS sur le même tube EDTA');
 assert.deepEqual(L(9).answerLetters,['D'],'Q9 : le groupage est sur un autre tube');
 assert.deepEqual(L(10).answerLetters,['D'],'Q10 : tube rouge = rien (sec)');
 assert.deepEqual(L(13).answerLetters,['C'],'Q13 : Numération Formules Sanguine');
 assert.deepEqual(L(20).answerLetters,['A'],'Q20 : désinfecter puis laisser sécher (la fausse)');
 assert.deepEqual(L(21).answerLetters,['C'],'Q21 : trois phases');
 assert.deepEqual(L(22).answerLetters,['A','B'],'Q22 : missions IDE/SFM');
 assert.deepEqual(L(26).answerLetters,['C','D'],'Q26 : garrot ≤ 1 min + homogénéisation 5/10');
 assert.deepEqual(L(27).answerLetters,['C'],'Q27 : purge = sec à bouchon blanc');
 assert.deepEqual(L(31).answerLetters,['A'],'Q31 : VRAI (5 h / 48 h au frigo)');
 assert.deepEqual(L(32).answerLetters,['B'],'Q32 : FAUX (gris = glycémie)');
 assert.deepEqual(L(35).answerLetters,['A'],'Q35 : VRAI (certaines conditions)');
 assert.deepEqual(L(37).answerLetters,['A'],'Q37 : VRAI (le gris vient après le violet)');
 assert.deepEqual(L(42).answerLetters,['B'],'Q42 : FAUX (tube sec : le sang doit coaguler)');
 assert.deepEqual(L(44).answerLetters,['B'],'Q44 : FAUX (trois phases)');
 assert.deepEqual(L(49).answerLetters,['B'],'Q49 : FAUX (pas tous les tubes)');
 assert.deepEqual(L(50).answerLetters,['B'],'Q50 : FAUX (hémoculture d\'abord)');
});
test('le sujet est branché : index plusapp, __APPF, catalogue et empreintes',()=>{
 const x=fs.readFileSync(path.join(root,'data/x-plusapp.js'),'utf8');
 assert.ok(x.includes('"id":"'+ID+'"'),'paquet indexé dans plusapp');
 const rm=fs.readFileSync(path.join(root,'resource-map.js'),'utf8');
 const m=rm.match(new RegExp('"xmvkq4zed--'+ID+'":"apps/xmvkq4zed--'+ID+'\\.js\\?v=([a-f0-9]{8})"'));
 assert.ok(m,'__APPF contient le paquet');
 const h8=require('node:crypto').createHash('sha1').update(fs.readFileSync(path.join(root,'apps','xmvkq4zed--'+ID+'.js'))).digest('hex').slice(0,8);
 assert.equal(m[1],h8,'empreinte __APPF = sha1-8 réel');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 assert.ok(sw.includes('apps/xmvkq4zed--'+ID+'.js?v='+h8),'paquet précaché hors ligne');
 const cat=JSON.parse(fs.readFileSync(path.join(root,'catalogue.json'),'utf8'));
 const mat=cat.rubriques.find(x=>x.id==='de').matieres.find(x=>x.id==='xmvkq4zed');
 assert.ok(mat.sujets.some(x=>x[0]==='Techniques de laboratoire · Korhogo · 2025'&&x[1]===50),'sujet listé au catalogue');
 assert.equal(mat.q,9435);assert.equal(mat.nsuj,189);
});
test('dans le navigateur : plusApp expose le paquet et le charge depuis __APPF',async t=>{
 const errors=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e.message));
 const dom=new JSDOM(fs.readFileSync(path.join(root,'index.html'),'utf8').replace(/<script src="(?:auth-gate|access-gate)\.js[^"]*" defer><\/script>/g,''),{url:'https://local.test/',runScripts:'dangerously',resources:new Local(),pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){
  w.RIAccess={allowed:()=>true,type:()=>'admin',whenAllowed:cb=>cb()};w.RIAuth={allowed:()=>true,show(){},whenVerified:cb=>cb()};
  w.fetch=()=>Promise.reject(new TypeError('Test sans cloud'));w.matchMedia=()=>({matches:false,addListener(){},addEventListener(){}});
  w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};}});
 t.after(()=>dom.window.close());
 await new Promise(r=>dom.window.addEventListener('load',r));
 const w=dom.window;
 const liste=w.eval("typeof window.plusApp==='function'?window.plusApp('xmvkq4zed').map(p=>p.id).join(','):''");
 assert.ok(liste.includes(ID),'plusApp liste le paquet');
 // Le paquet s'exécute comme le ferait le navigateur (script → __APPSRC) et le JSON est lisible.
 w.eval(fs.readFileSync(path.join(root,'apps','xmvkq4zed--'+ID+'.js'),'utf8'));
 const src=w.eval("window.__APPSRC&&window.__APPSRC['"+ID+"']?JSON.parse(window.__APPSRC['"+ID+"']).nq:0");
 assert.equal(src,50,'paquet chargé et lisible : 50 questions');
 assert.equal(errors.length,0);
});
