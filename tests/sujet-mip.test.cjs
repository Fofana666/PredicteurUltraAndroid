const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {JSDOM,ResourceLoader,VirtualConsole}=require('jsdom');
const root=path.resolve(__dirname,'..');
const ID='zzz-eval-1afp1203-mip-b';
class Local extends ResourceLoader{fetch(url){const u=new URL(url);if(u.origin!=='https://local.test')return null;const file=path.join(root,decodeURIComponent(u.pathname));if(!fs.existsSync(file))return null;return Promise.resolve(fs.readFileSync(file));}}
function paquet(){const s=fs.readFileSync(path.join(root,'apps','xmvkq4zed--'+ID+'.js'),'utf8');
 const m=s.match(/\(window\.__APPSRC=window\.__APPSRC\|\|\{\}\)\["[^"]+"\]="([\s\S]*)";\n?$/);
 return JSON.parse(JSON.parse('"'+m[1]+'"'));}
test('le paquet Évaluation 1AFP1203 (MIP, version B) est complet et cohérent',()=>{
 const p=paquet();
 assert.equal(p.app,'xmvkq4zed');assert.equal(p.id,ID);
 assert.equal(p.titre,'Évaluation 1AFP1203 : Maladies infectieuses et parasitaires (Version B)');
 assert.equal(p.nq,50);assert.equal(p.nsuj,1);
 const a=p.antennes[0];assert.equal(a.name,'ÉVALUATION 1AFP1203 (MIP)');assert.equal(a.slug,'mip-1afp1203');
 const suj=a.sujets[0];assert.equal(suj.name,'MALADIES INFECTIEUSES ET PARASITAIRES (VERSION B)');assert.equal(suj.count,50);
 assert.equal(suj.questions.length,50);
 const ids=new Set(suj.questions.map(q=>q.id));
 assert.equal(ids.size,50,'ids de questions uniques');
 for(const q of suj.questions){
  assert.ok(q.text&&q.text.length>5,'énoncé présent : '+q.num);
  assert.ok(q.options.length>=2&&q.options.length<=6,'options : '+q.num);
  assert.ok(q.num==='50'||q.answerLetters.length>=1,'réponse présente (Q50 : aucun choix validable) : '+q.num);
  for(const l of q.answerLetters)assert.ok(q.options.some(o=>o.letter===l),'lettre valide : '+q.num);
  assert.ok(q.explanation&&q.explanation.length>30,'explication présente : '+q.num);
  assert.ok(q.sourceDoc.includes('1AFP1203'),'source du sujet : '+q.num);
  if(q.type==='QCD'){assert.equal(q.options.length,2);assert.equal(q.options[0].text,'Vrai');assert.equal(q.options[1].text,'Faux');}
  if(q.type==='CAS_CLINIQUE'){assert.ok(String(q.caseData).includes('KOFFI')&&String(q.caseData).includes('20 kg'),'cas clinique présent : '+q.num);}
 }
 const qcd=suj.questions.filter(q=>q.type==='QCD');
 assert.equal(qcd.length,14,'14 questions VRAI/FAUX (1 à 14)');
 const cas=suj.questions.filter(q=>q.type==='CAS_CLINIQUE');
 assert.deepEqual(cas.map(q=>q.num),['47','48','49','50'],'cas clinique : questions 47 à 50');
 const multi=suj.questions.filter(q=>q.multi===true).map(q=>q.num);
 assert.deepEqual(multi,['16','18','22','24','26'],'5 questions à choix multiples (16, 18, 22, 24, 26)');
 assert.ok(p.origines[0].sha256&&p.origines[0].sha256.length===64,'empreinte de la source');
});
test('les corrections correspondent au cours',()=>{
 const p=paquet();const qs=p.antennes[0].sujets[0].questions;
 const L=num=>qs[num-1];
 assert.deepEqual(L(1).answerLetters,['A'],'Q1 : VRAI (ictère = signe de gravité)');
 assert.deepEqual(L(2).answerLetters,['B'],'Q2 : FAUX (artésunate, pas artéméther — corrigé)');
 assert.deepEqual(L(3).answerLetters,['B'],'Q3 : FAUX (anophèle nocturne)');
 assert.deepEqual(L(8).answerLetters,['B'],'Q8 : FAUX (varicelle, pas zona)');
 assert.deepEqual(L(9).answerLetters,['B'],'Q9 : FAUX (méningites purulentes multiples — corrigé)');
 assert.deepEqual(L(10).answerLetters,['B'],'Q10 : FAUX (oreillons ~3 ans — corrigé)');
 assert.deepEqual(L(11).answerLetters,['B'],'Q11 : FAUX (typhos au 2e septénaire)');
 assert.deepEqual(L(13).answerLetters,['B'],'Q13 : FAUX (suffisance des 3 signes — corrigé)');
 assert.deepEqual(L(14).answerLetters,['B'],'Q14 : FAUX (zona hors liste MDO)');
 assert.deepEqual(L(15).answerLetters,['B'],'Q15 : cliniques ET biologiques');
 assert.deepEqual(L(16).answerLetters,['A','E'],'Q16 : virus + parasites (agents)');
 assert.deepEqual(L(18).answerLetters,['B','C'],'Q18 : selles de l\'homme + urines');
 assert.deepEqual(L(19).answerLetters,['C'],'Q19 : incubation → invasion → état');
 assert.deepEqual(L(21).answerLetters,['B'],'Q21 : définition complète de l\'incubation');
 assert.deepEqual(L(22).answerLetters,['A','C'],'Q22 : myocardite ET phlébite (corrigé)');
 assert.deepEqual(L(23).answerLetters,['D'],'Q23 : lavage des fruits/légumes crus (individuelle — corrigé)');
 assert.deepEqual(L(24).answerLetters,['B','C'],'Q24 : latrines ET assainissement (collective — corrigé)');
 assert.deepEqual(L(26).answerLetters,['B','F'],'Q26 : vomissements + convulsion (enfant)');
 assert.deepEqual(L(27).answerLetters,['D'],'Q27 : dissociation pouls/température');
 assert.deepEqual(L(28).answerLetters,['C'],'Q28 : bactéries (toxines)');
 assert.deepEqual(L(30).answerLetters,['B'],'Q30 : poliomyélite = virus');
 assert.deepEqual(L(33).answerLetters,['A'],'Q33 : coproculture (certitude)');
 assert.deepEqual(L(34).answerLetters,['C'],'Q34 : porteur chronique (réservoir)');
 assert.deepEqual(L(35).answerLetters,['B'],'Q35 : rubéole (différentiel rougeole)');
 assert.deepEqual(L(37).answerLetters,['B'],'Q37 : trois conditions');
 assert.deepEqual(L(38).answerLetters,['B'],'Q38 : accouchement à domicile = circonstance');
 assert.deepEqual(L(41).answerLetters,['D'],'Q41 : bacille d\'Eberth ; fièvre typhoïde');
 assert.deepEqual(L(42).answerLetters,['D'],'Q42 : Morbillivirus ; rougeole');
 assert.deepEqual(L(45).answerLetters,['D'],'Q45 : fausses membranes à caractères nécrotiques (corrigé)');
 assert.deepEqual(L(46).answerLetters,['A'],'Q46 : varicelle, 14 jours');
 assert.deepEqual(L(47).answerLetters,['B'],'Q47 : réservoir = l\'homme');
 assert.deepEqual(L(48).answerLetters,['C'],'Q48 : mère → fœtus (directe)');
 assert.deepEqual(L(49).answerLetters,['A'],'Q49 : NFS non indispensable');
 assert.deepEqual(L(50).answerLetters,[],'Q50 : aucun choix validable (corrigé 2026)');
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
 assert.ok(mat.sujets.some(x=>x[0]==='Maladies infectieuses et parasitaires · Évaluation 1AFP1203 · Version B'&&x[1]===50),'sujet listé au catalogue');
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
 // Le paquet s'exécute comme le ferait le navigateur (script → __APPSRC) et le JSON est lisible.
 w.eval(fs.readFileSync(path.join(root,'apps','xmvkq4zed--'+ID+'.js'),'utf8'));
 const src=w.eval("window.__APPSRC&&window.__APPSRC['"+ID+"']?JSON.parse(window.__APPSRC['"+ID+"']).nq:0");
 assert.equal(src,50,'paquet chargé et lisible : 50 questions');
 assert.equal(errors.length,0);
});
