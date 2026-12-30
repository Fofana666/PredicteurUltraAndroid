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
test('paiement activé : tout l’Atlas, parties complètes incluses, reste gratuit',async t=>{
 const {w,errors}=await setup(t);
 w.eval("RIC.cfg=Object.assign(RIC.cfg||{}, {t:Date.now(),paiement:{visible:true,atlas:false}});RIC.session=null;RIC.statut=null;go('home')");
 assert.equal(w.eval('RIATLAS.visible()'),true,'carte autorisée malgré le paiement visible');
 assert.equal(w.eval("layoutOf('home').some(b=>b.id==='home.atlas')"),true,'bloc ajouté à l’accueil');
 const card=w.document.querySelector('section[data-inst="home.atlas"]');
 assert.ok(card,'carte Atlas visible sur l’accueil');
 assert.match(card.textContent,/ATLAS ANATOMIE 3D/i);
 assert.equal(w.eval('RIATLAS.actif()'),true,'sans compte ni Pass, les parties complètes sont ouvertes');
 w.eval("RIC.session={user:{id:'test'}};RIC.statut={statut:'actif',premium_fin:new Date(Date.now()+86400000).toISOString()}");
 assert.equal(w.eval('RIATLAS.actif()'),true,'un Pass actif conserve le même accès complet');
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
test('les parties complètes sont publiées sans chiffrement ni clé serveur',()=>{
 const moteur=fs.readFileSync(path.join(root,'engine.js'),'utf8');
 assert.doesNotMatch(moteur,/atlas_cle|atlas:pass-demande|atlas:pass-code/,'aucun verrou Atlas côté appli');
 const bloc=moteur.match(/const P=\/\*PARTIES\*\/(\{.*?\})\/\*FIN PARTIES\*\//);
 assert.ok(bloc,'liste des parties lisible');
 const P=JSON.parse(bloc[1]),zlib=require('node:zlib'),crypto=require('node:crypto');
 const verifie=x=>{
  const brut=fs.readFileSync(path.join(root,'atlas',x.f));
  assert.equal(brut.length,x.b,'taille compressée '+x.f);
  const js=zlib.gunzipSync(brut);
  assert.equal(js.length,x.t,'taille décompressée '+x.f);
  assert.equal(crypto.createHash('sha256').update(js).digest('hex'),x.s,'empreinte '+x.f);
 };
 const base=fs.readFileSync(path.join(root,'atlas',P.base.f));
 assert.equal(base.length,P.base.t,'taille accueil');
 assert.equal(crypto.createHash('sha256').update(base).digest('hex'),P.base.s,'empreinte accueil');
 for(const x of Object.values(P.c))verifie(x);
 const accueil=fs.readFileSync(path.join(root,'atlas',P.base.f),'utf8');
 assert.doesNotMatch(accueil,/atlas:pass-demande|atlas:pass-code|id="pass"|Avec le Pass/,'aucune fenêtre de paiement dans l’Atlas');
 assert.match(accueil,/actif:\(\)=>true/,'toutes les parties sont actives');
 assert.match(accueil,/refuse:\(\)=>false/,'toutes les fiches sont ouvertes');
 assert.match(accueil,/marque:\(\)=>\{\}/,'aucun cadenas sur les cartes');
});
test('les explications de l’Atlas sont compactes et lisibles sur tout l’écran',async t=>{
 const moteur=fs.readFileSync(path.join(root,'engine.js'),'utf8');
 const P=JSON.parse(moteur.match(/const P=\/\*PARTIES\*\/(\{.*?\})\/\*FIN PARTIES\*\//)[1]);
 const accueil=fs.readFileSync(path.join(root,'atlas',P.base.f),'utf8');
 assert.match(accueil,/font-size:16px;\s*line-height:1\.36;\s*max-height:max\(128px,calc\(42vh - 112px\)\)/,'texte des fiches plus compact et moins haut');
 assert.match(accueil,/Agrandir le texte/,'bouton de lecture agrandie');
 assert.match(accueil,/texte-plein/,'mode plein écran des explications');
 assert.match(accueil,/scrollbar-width:thin/,'défilement visible des longs cours');
 const errors=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e.message));vc.on('error',e=>errors.push(e));
 const dom=new JSDOM(accueil,{url:'https://local.test/atlas/',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,
  beforeParse(w){
   w.matchMedia=()=>({matches:false,addListener(){},addEventListener(){}});
   w.scrollTo=()=>{};
   w.HTMLElement.prototype.scrollIntoView=()=>{};
  }
 });
 t.after(()=>dom.window.close());
 await new Promise(r=>setTimeout(r,250));
 const w=dom.window,d=w.document;
 const view=d.querySelector('#view');
 view.innerHTML='<div id="bas"><div id="carte"><div class="ct"><h3>Partie</h3><button data-x>✕</button></div><p>Explication complète</p></div></div>';
 await new Promise(r=>setTimeout(r,100));
 const agrandir=view.querySelector('.texte-grand-btn');
 assert.ok(agrandir,'bouton ajouté à la fiche');
 assert.equal(agrandir.getAttribute('aria-label'),'Agrandir le texte');
 agrandir.click();
 assert.equal(view.classList.contains('texte-plein'),true,'le texte passe sur tout l’écran');
 assert.equal(agrandir.getAttribute('aria-pressed'),'true');
 agrandir.click();
 assert.equal(view.classList.contains('texte-plein'),false,'retour au modèle 3D');
 const soin=d.querySelector('#soin');
 soin.innerHTML='<div class="carte" id="sCarte"><p class="ask">Soin</p><p>Explication complète du soin</p></div>';
 await new Promise(r=>setTimeout(r,100));
 const flottant=soin.querySelector('.texte-grand-btn.flottante');
 assert.ok(flottant,'bouton ajouté aussi aux soins');
 assert.match(flottant.textContent,/Agrandir/);
 flottant.click();
 assert.equal(soin.classList.contains('texte-plein'),true,'les explications du soin sont agrandies');
 await new Promise(r=>setTimeout(r,350));
 assert.deepEqual(errors,[]);
});
