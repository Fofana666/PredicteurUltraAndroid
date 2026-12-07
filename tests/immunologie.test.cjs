const {JSDOM,ResourceLoader,VirtualConsole}=require('jsdom');
const fs=require('fs'),path=require('path'),crypto=require('node:crypto'),assert=require('node:assert/strict');const root=path.resolve(__dirname,'..');const {test}=require('node:test');
class Local extends ResourceLoader{fetch(url){const u=new URL(url);if(u.origin!=='https://local.test')return null;const file=path.join(root,decodeURIComponent(u.pathname));if(!fs.existsSync(file))return null;return Promise.resolve(fs.readFileSync(file));}}
const sha1_8=f=>crypto.createHash('sha1').update(fs.readFileSync(path.join(root,f))).digest('hex').slice(0,8);
function lireX(f,cle){const s=fs.readFileSync(path.join(root,f),'utf8');const m=s.match(new RegExp('^\\(window\\.__XDATA=window\\.__XDATA\\|\\|\\{\\}\\)\\["'+cle+'"\\]=(\\{[\\s\\S]*\\});\\s*$'));assert.ok(m,'wrapper __XDATA de '+f);return JSON.parse(m[1]);}

test('immunologie : banque de 244 QCU/QCM corrigés, sans réponse manquante',()=>{
 const d=lireX('data/x-ximmuno.js','ximmuno');
 assert.equal(d.ch.length,7);
 assert.equal(d.q.length,244,'244 questions (161 QCU + 83 QCM)');
 const qcu=d.q.filter(q=>!q.am),qcm=d.q.filter(q=>Array.isArray(q.am));
 assert.equal(qcu.length,161,'161 QCU à réponse unique');
 assert.equal(qcm.length,83,'83 QCM à réponses multiples');
 for(const q of d.q){
  assert.equal(q.t,'qcm');
  assert.ok(q.q&&q.q.length>=5,'énoncé : '+q.q.slice(0,40));
  assert.equal(q.o.length,4,'4 propositions');
  assert.ok(q.o.every(o=>o&&o.length>0));
  assert.ok(q.c>=0&&q.c<7,'chapitre');
  assert.ok(q.x&&q.x.length>30,'explication : '+q.x.slice(0,40));
  assert.ok(q.a>=0&&q.a<4);
  if(q.am){assert.ok(q.am.length>1&&q.am.every(a=>a>=0&&a<4)&&q.am.includes(q.a));}
  else assert.ok(!Array.isArray(q.am));
 }
});

test('immunologie : cours en 7 chapitres et fiche cohérente',()=>{
 const d=lireX('data/x-ximmuno.js','ximmuno'),a=lireX('data/x-ajout-ximmuno.js','ajout-ximmuno');
 assert.equal(a.mat.id,'ximmuno');
 assert.deepEqual(a.mat.ch,d.ch,'chapitres fiche = chapitres données');
 assert.equal(d.course.length,7);
 d.course.forEach((h,i)=>assert.ok(h.length>40,'cours ch'+i));
 assert.ok(d.course[0].includes('Plan du cours'));
 assert.ok(d.course[6].includes('RÉSUMÉ DU COURS'));
 assert.equal(a.mat.fil.join(','),'IDE,SF');
 assert.equal(a.groupes[0].g,'scibio');
 assert.match(a.origine.sha256,/^[0-9a-f]{64}$/);
});

test('immunologie branchée : tags index, groupe scibio, catalogue',()=>{
 const idx=fs.readFileSync(path.join(root,'index.html'),'utf8');
 for(const f of ['data/x-ajout-ximmuno.js','data/x-ximmuno.js']){
  const h=sha1_8(f);
  assert.ok(idx.includes(`src="${f}?v=${h}"`),f+' taggé avec la bonne empreinte');
 }
 const i=idx.indexOf('id="app-edits"'),j=idx.indexOf('</script>',i);
 const edits=JSON.parse(idx.slice(idx.indexOf('>',i)+1,j));
 const g=edits.content.groups.find(g=>g.id==='scibio');
 assert.ok(g,'groupe Sciences biologiques présent');
 assert.ok(g.subs.some(s=>s.mats.includes('ximmuno')),'ximmuno rangé dans scibio');
 const cat=JSON.parse(fs.readFileSync(path.join(root,'catalogue.json'),'utf8'));
 const rub=cat.rubriques.find(r=>r.id==='scibio');
 assert.ok(rub,'rubrique scibio au catalogue');
 const mat=rub.matieres.find(m=>m.id==='ximmuno');
 assert.ok(mat);
 assert.equal(mat.q,244);assert.equal(mat.nsuj,5);
 assert.equal(mat.q,mat.sujets.reduce((t,x)=>t+x[1],0));
});

test('dans le navigateur : la matière s’ouvre, 244 questions et le cours se lisent',async t=>{
 const errors=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e.message));
 const dom=new JSDOM(fs.readFileSync(path.join(root,'index.html'),'utf8').replace(/<script src="(?:auth-gate|access-gate)\.js[^"]*" defer><\/script>/g,''),{url:'https://local.test/',runScripts:'dangerously',resources:new Local(),pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){
  w.RIAccess={allowed:()=>true,type:()=>'admin',whenAllowed:cb=>cb()};w.RIAuth={allowed:()=>true,show(){},whenVerified:cb=>cb()};
  w.fetch=()=>Promise.reject(new TypeError('Test sans cloud'));w.matchMedia=()=>({matches:false,addListener(){},addEventListener(){}});
  w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};w.localStorage.setItem('revInfas_progress_v1',JSON.stringify({onb:true,name:'Test immuno',fil:'IDE',niv:'L1'}));}});
 t.after(()=>dom.window.close());
 await new Promise(r=>dom.window.addEventListener('load',r));
 const w=dom.window;
 assert.equal(w.PORTAIL_READY,true);
 assert.equal(w.eval('(QBM.ximmuno||[]).length'),244);
 assert.ok(w.eval("groups().find(g=>g.id==='scibio').subs.some(s=>s.mats.includes('ximmuno'))"));
 w.eval("go('home')");
 assert.ok(w.document.body.textContent.includes('SCIENCES BIOLOGIQUES'),'rubrique visible à l’accueil');
 for(let c=0;c<7;c++){
  w.eval(`readCourse('ximmuno',${c})`);
  const txt=w.document.querySelector('#crTx')?.textContent||'';
  assert.ok(txt.length>100,'cours ch'+c+' : '+txt.length);
  w.document.querySelector('#crX').click();
 }
 assert.equal(w.eval("sujets('ximmuno').length"),5);
 assert.equal(errors.length,0,errors.join(' | '));
});
