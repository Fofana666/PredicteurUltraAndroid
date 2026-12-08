const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {JSDOM,ResourceLoader,VirtualConsole}=require('jsdom');
const root=path.resolve(__dirname,'..');
const ID='zzz-partiel-l1-2025-soins-vc';
class Local extends ResourceLoader{fetch(url){const u=new URL(url);if(u.origin!=='https://local.test')return null;const file=path.join(root,decodeURIComponent(u.pathname));if(!fs.existsSync(file))return null;return Promise.resolve(fs.readFileSync(file));}}
function paquet(){const s=fs.readFileSync(path.join(root,'apps','xmvkq4zed--'+ID+'.js'),'utf8');
 const m=s.match(/\(window\.__APPSRC=window\.__APPSRC\|\|\{\}\)\["[^"]+"\]="([\s\S]*)";\n?$/);
 return JSON.parse(JSON.parse('"'+m[1]+'"'));}
test('le paquet Soins infirmiers Version C est complet et cohérent',()=>{
 const p=paquet();
 assert.equal(p.app,'xmvkq4zed');assert.equal(p.id,ID);
 assert.equal(p.titre,'Partiel L1 : 2025 · Soins infirmiers (Version C)');
 assert.equal(p.session,'PARTL1');assert.equal(p.annee,2025);
 assert.equal(p.nq,38);assert.equal(p.nsuj,1);
 const a=p.antennes[0];assert.equal(a.name,'SOINS INFIRMIERS (PARTIEL L1 : 2025)');assert.equal(a.slug,'soins-partl1');
 const suj=a.sujets[0];assert.equal(suj.name,'SOINS INFIRMIERS (VERSION C)');assert.equal(suj.slug,'soins-vc');
 assert.equal(suj.matiere,'Soins infirmiers');assert.equal(suj.count,38);
 assert.equal(suj.questions.length,38);
 const ids=new Set(suj.questions.map(q=>q.id));
 assert.equal(ids.size,38,'ids de questions uniques');
 for(const q of suj.questions){
  assert.ok(q.text&&q.text.length>5,'énoncé présent : '+q.num);
  assert.ok(q.options.length>=2&&q.options.length<=6,'options : '+q.num);
  if(q.num!=='16'&&q.num!=='37')assert.ok(q.answerLetters.length>=1,'réponse présente : '+q.num);
  for(const l of q.answerLetters)assert.ok(q.options.some(o=>o.letter===l),'lettre valide : '+q.num);
  assert.ok(q.explanation&&q.explanation.length>30,'explication présente : '+q.num);
  assert.ok(q.sourceDoc.includes('Soins infirmiers'),'source du sujet : '+q.num);
  if(q.type==='QCD'){assert.equal(q.options.length,2);assert.equal(q.options[0].text,'Vrai');assert.equal(q.options[1].text,'Faux');}
 }
 const qcd=suj.questions.filter(q=>q.type==='QCD').map(q=>q.num);
 assert.deepEqual(qcd,['1','2','3','4','5','6','7','8','9','10','11','12','13','14','15','35','37'],'17 questions VRAI/FAUX (1-15, 35 et 37)');
 const multi=suj.questions.filter(q=>q.multi===true).map(q=>q.num);
 assert.deepEqual(multi,['18','21','28','29','32','33','38'],'7 questions à choix multiples (18, 21, 28, 29, 32, 33, 38)');
 const vides=suj.questions.filter(q=>q.answerLetters.length===0).map(q=>q.num);
 assert.deepEqual(vides,['16','37'],'Q16 aucune réponse exacte, Q37 indéterminé');
 assert.ok(p.origines[0].sha256&&p.origines[0].sha256.length===64,'empreinte de la source');
});
test('les corrections correspondent au corrigé du partiel semestre 2',()=>{
 const p=paquet();const qs=p.antennes[0].sujets[0].questions;
 const L=num=>qs[num-1];
 assert.deepEqual(L(1).answerLetters,['B'],'Q1 : FAUX (TOGD = transit œso-gastro-duodénal)');
 assert.deepEqual(L(2).answerLetters,['B'],'Q2 : FAUX (TOGD = rayons X + contraste)');
 assert.deepEqual(L(4).answerLetters,['A'],'Q4 : VRAI (état de choc = urgence)');
 assert.deepEqual(L(7).answerLetters,['B'],'Q7 : FAUX (bradypnée ≠ bradycardie)');
 assert.deepEqual(L(12).answerLetters,['A'],'Q12 : VRAI (pouls = palpation)');
 assert.deepEqual(L(15).answerLetters,['B'],'Q15 : FAUX (endoscopie haute ≠ digestif inférieur)');
 assert.deepEqual(L(16).answerLetters,[],'Q16 : aucune réponse exacte (coup de chaleur)');
 assert.deepEqual(L(17).answerLetters,['B'],'Q17 : ne pas quitter le patient');
 assert.deepEqual(L(18).answerLetters,['A','C'],'Q18 : pâleur et pression artérielle basse');
 assert.deepEqual(L(24).answerLetters,['C'],'Q24 : transport convectif');
 assert.deepEqual(L(26).answerLetters,['B'],'Q26 : « correction » n’est pas un mécanisme');
 assert.deepEqual(L(29).answerLetters,['B','E'],'Q29 : rectum et conduit auditif');
 assert.deepEqual(L(31).answerLetters,['B'],'Q31 : anémie homme < 13 g/dL');
 assert.deepEqual(L(32).answerLetters,['A','B','D','E'],'Q32 : carences, infections, parasitoses, alcoolisme');
 assert.deepEqual(L(35).answerLetters,['B'],'Q35 : FAUX (l’urgence ne supprime pas les vérifications)');
 assert.deepEqual(L(37).answerLetters,[],'Q37 : indéterminé (sigle IRA non développé)');
 assert.deepEqual(L(38).answerLetters,['B','D'],'Q38 : tensiomètre et montre à aiguille');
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
 assert.ok(mat.sujets.some(x=>x[0]==='Soins infirmiers · Partiel L1 · 2025 · Version C'&&x[1]===38),'sujet listé au catalogue');
 assert.equal(mat.q,9435);assert.equal(mat.nsuj,189);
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
 assert.equal(src,38,'paquet chargé et lisible : 38 questions');
 assert.equal(errors.length,0);
});
