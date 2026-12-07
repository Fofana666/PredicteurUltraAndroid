const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {JSDOM,ResourceLoader,VirtualConsole}=require('jsdom');
const root=path.resolve(__dirname,'..');
const ID='zzz-partiel-l1-2025-korhogo-sp-vd';
class Local extends ResourceLoader{fetch(url){const u=new URL(url);if(u.origin!=='https://local.test')return null;const file=path.join(root,decodeURIComponent(u.pathname));if(!fs.existsSync(file))return null;return Promise.resolve(fs.readFileSync(file));}}
function paquet(){const s=fs.readFileSync(path.join(root,'apps','xmvkq4zed--'+ID+'.js'),'utf8');
 const m=s.match(/\(window\.__APPSRC=window\.__APPSRC\|\|\{\}\)\["[^"]+"\]="([\s\S]*)";\n?$/);
 return JSON.parse(JSON.parse('"'+m[1]+'"'));}
test('le paquet Santé publique Version D est complet et cohérent',()=>{
 const p=paquet();
 assert.equal(p.app,'xmvkq4zed');assert.equal(p.id,ID);
 assert.equal(p.titre,'Partiel L1 : 2025 · KORHOGO · Santé publique (Version D)');
 assert.equal(p.session,'PARTL1');assert.equal(p.annee,2025);
 assert.equal(p.nq,50);assert.equal(p.nsuj,1);
 const a=p.antennes[0];assert.equal(a.name,'KORHOGO (PARTIEL L1 : 2025)');assert.equal(a.slug,'korhogo-partl1');
 const suj=a.sujets[0];assert.equal(suj.name,'SANTÉ PUBLIQUE (VERSION D)');assert.equal(suj.slug,'sp-vd');
 assert.equal(suj.matiere,'Santé publique');assert.equal(suj.count,50);
 assert.equal(suj.questions.length,50);
 const ids=new Set(suj.questions.map(q=>q.id));
 assert.equal(ids.size,50,'ids de questions uniques');
 for(const q of suj.questions){
  assert.ok(q.text&&q.text.length>5,'énoncé présent : '+q.num);
  assert.ok(q.options.length>=2&&q.options.length<=6,'options : '+q.num);
  for(const l of q.answerLetters)assert.ok(q.options.some(o=>o.letter===l),'lettre valide : '+q.num);
  assert.ok(q.explanation&&q.explanation.length>30,'explication présente : '+q.num);
  assert.ok(q.sourceDoc.includes('Korhogo'),'source du sujet : '+q.num);
  if(q.type==='QCD'){assert.equal(q.options.length,2);assert.equal(q.options[0].text,'Vrai');assert.equal(q.options[1].text,'Faux');}
 }
 const qcd=suj.questions.filter(q=>q.type==='QCD');
 assert.deepEqual(qcd.map(q=>q.num),['1','2','3','4','5','6','7','8','9','10','11','12','13','14','15'],'15 questions VRAI/FAUX (1 à 15)');
 const multi=suj.questions.filter(q=>q.multi===true).map(q=>q.num);
 assert.deepEqual(multi,['16','17','18','19','33','43','47','49'],'8 questions à choix multiples (16, 17, 18, 19, 33, 43, 47, 49)');
 assert.ok(p.origines[0].sha256&&p.origines[0].sha256.length===64,'empreinte de la source');
});
test('les corrections correspondent au corrigé du 2e semestre 2025',()=>{
 const p=paquet();const qs=p.antennes[0].sujets[0].questions;
 const L=num=>qs[num-1];
 assert.deepEqual(L(1).answerLetters,['B'],'Q1 : FAUX (prévalence ≠ nombre brut)');
 assert.deepEqual(L(2).answerLetters,['A'],'Q2 : VRAI (répulsifs = éloignent)');
 assert.deepEqual(L(4).answerLetters,['B'],'Q4 : FAUX (vaccin antiamaril abordable)');
 assert.deepEqual(L(13).answerLetters,['B'],'Q13 : FAUX (vaccins inactivés)');
 assert.deepEqual(L(15).answerLetters,['A'],'Q15 : VRAI (malnutrition non transmissible)');
 assert.deepEqual(L(16).answerLetters,['B','C'],'Q16 : causeries-débats et réunions');
 assert.deepEqual(L(17).answerLetters,['B','D','E','F'],'Q17 : classification large (radio, TV, films, affiches)');
 assert.deepEqual(L(18).answerLetters,['A','D','E'],'Q18 : interpersonnelle, groupe, masse');
 assert.deepEqual(L(22).answerLetters,['C'],'Q22 : assainissement = conditions du milieu');
 assert.deepEqual(L(24).answerLetters,['B'],'Q24 : 20 secondes (réponse attendue)');
 assert.deepEqual(L(34).answerLetters,['A'],'Q34 : femmes enceintes = cible primaire');
 assert.deepEqual(L(43).answerLetters,['A','C'],'Q43 : centres de santé urbains et ruraux');
 assert.deepEqual(L(47).answerLetters,['B','C'],'Q47 : VPO et VPI du calendrier pédagogique');
 assert.deepEqual(L(49).answerLetters,['A','C','D'],'Q49 : passive, active, syndromique');
 assert.deepEqual(L(50).answerLetters,['A'],'Q50 : diffuser = transmettre pour permettre l’action');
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
 assert.ok(mat.sujets.some(x=>x[0]==='Santé publique · Partiel L1 Korhogo · 2025 · Version D'&&x[1]===50),'sujet listé au catalogue');
 assert.equal(mat.q,9392);assert.equal(mat.nsuj,181);
});
test('dans le navigateur : plusApp expose le paquet et son contenu est lisible',async t=>{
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
 w.eval(fs.readFileSync(path.join(root,'apps','xmvkq4zed--'+ID+'.js'),'utf8'));
 const src=w.eval("window.__APPSRC&&window.__APPSRC['"+ID+"']?JSON.parse(window.__APPSRC['"+ID+"']).nq:0");
 assert.equal(src,50,'paquet chargé et lisible : 50 questions');
 assert.equal(errors.length,0);
});
