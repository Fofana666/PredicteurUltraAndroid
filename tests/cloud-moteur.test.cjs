const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {JSDOM,ResourceLoader,VirtualConsole}=require('jsdom');
const root=path.resolve(__dirname,'..'),A='10000000-0000-4000-8000-000000000001';
class Local extends ResourceLoader{fetch(url){const u=new URL(url);if(u.origin!=='https://local.test')return null;const file=path.join(root,decodeURIComponent(u.pathname));return fs.existsSync(file)?Promise.resolve(fs.readFileSync(file)):null;}}
const tick=()=>new Promise(r=>setTimeout(r,20));
test('véritable moteur : statistiques, signalement, compositions et note serveur via transport authentifié',async t=>{
 const calls=[],errors=[];let fiche,role='eleve';
 const vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e.message));
 let session={access_token:'test-jwt',refresh_token:'test-refresh',expires_at:Date.now()/1000+3600,email:'test@gmail.com',user:{id:A,email:'test@gmail.com'}};
 const html=fs.readFileSync(root+'/index.html','utf8').replace(/<script src="auth-gate\.js[^"]*" defer><\/script>/g,'');
 const dom=new JSDOM(html,{url:'https://local.test/',resources:new Local(),runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){
  w.RIAuth={allowed:()=>true,show(){},lock(){},currentSession:()=>session,getSession:async()=>session,whenVerified:cb=>cb()};
  w.Response=Response;w.AbortController=AbortController;w.scrollTo=()=>{};w.matchMedia=()=>({matches:false,addListener(){},addEventListener(){}});w.HTMLElement.prototype.scrollIntoView=()=>{};
  w.localStorage.setItem('ri-prive-v1:avrjcjdmvwgakfzlfqhq.supabase.co:'+A+':revInfas_progress_v1',JSON.stringify({onb:true,name:'Alice',fil:'IDE',niv:'L3'}));
  w.fetch=async(url,opts={})=>{
   if(url==='corrections.json')return new Response(fs.readFileSync(root+'/corrections.json','utf8'));
   const body=opts.body?JSON.parse(opts.body):null;calls.push({url,headers:opts.headers,body});
   const fn=url.split('/rpc/')[1];let result=[];
   if(fn==='mon_statut')result={statut:'actif',prenom:'Alice',nom:'Test',role,protocole_acces:'essai-7j-v1',protocole_installation:'installation-v1',acces:true,acces_type:'essai',essai_fin:new Date(Date.now()+86400000).toISOString(),acces_fin:new Date(Date.now()+86400000).toISOString(),maintenant:new Date().toISOString()};
   else if(fn==='enregistrer_appareil'||fn==='maj_mon_profil'||fn==='noter_choix')result={ok:true};
   else if(fn==='ri_admin_creer_composition')result={ok:true,id:'composition-test',code:'AABBCCDDEEFF'};
   else if(fn==='compo_lire')result=fiche;
   else if(fn==='compo_demarrer')result={ok:true,tentative:'10000000-0000-4000-8000-000000000099',qids:fiche.qids,maintenant:new Date().toISOString(),debut_at:new Date().toISOString(),fin_autorisee:new Date(Date.now()+600000).toISOString()};
   else if(fn==='compo_remettre')result={ok:true,note:0,bonnes:0,total:fiche.qids.length,calcul:'serveur'};
   else if(fn==='corrections_depuis')result=JSON.parse(fs.readFileSync(root+'/corrections.json','utf8'));
   return new Response(JSON.stringify(result),{status:200});
  };
 }});
 t.after(()=>dom.window.close());await new Promise(r=>dom.window.addEventListener('load',r));const w=dom.window;
 assert.equal(w.PORTAIL_READY,true);
 w.eval("RIC.track('test_connexion',{});RIC.flush(true)");await tick();
 const ev=calls.find(c=>c.url.endsWith('/rest/v1/events'));assert.ok(ev);assert.equal(ev.headers.Authorization,'Bearer test-jwt');
 const subject=w.eval(`(()=>{for(const m of MAT){const L=sujets(m.id);for(let k=0;k<L.length;k++){const ids=L[k].filter(id=>QI[id]&&!isNC(QI[id]));if(ids.length&&ids.length<=500&&ids.every(id=>['qcm','vf'].includes(QI[id].t)))return {mid:m.id,k,qids:ids,sujet_titre:sujTitre(m.id,k)};}}})()`);
 assert.ok(subject);
 const qid=subject.qids[0];w.eval(`RIC.report(${JSON.stringify(qid)})`);
 w.document.querySelector('#rirepT').value='Vérification du signalement de test';await w.document.querySelector('#rirepOk').onclick();
 const report=calls.find(c=>c.url.endsWith('/rest/v1/reports'));assert.ok(report);assert.equal(report.headers.Authorization,'Bearer test-jwt');
 fiche={ok:true,...subject,protocole:'serveur-v1',code:'AABBCCDDEEFF',titre:'Test',mode:'gratuit',chrono_min:10,date_limite:new Date(Date.now()+3600000).toISOString(),maintenant:new Date().toISOString(),recompo:false,essais:0};
 await w.riCompoOuvrir(fiche.code);
 w.document.querySelector('#cpNom').value='Alice';w.document.querySelector('[data-cp="go"]').click();await tick();
 assert.ok(w.eval('FILS&&FILS.compo'));assert.equal(w.riCompo().tentative,'10000000-0000-4000-8000-000000000099');
 // Rend une copie explicitement vide : seule la note de réponse serveur est affichée comme validée.
 w.eval('FILS.expire=true;filFin()');await tick();
 const remise=calls.find(c=>c.url.endsWith('/rpc/compo_remettre'));assert.ok(remise);
 assert.deepEqual(Object.keys(remise.body).sort(),['p_reponses','p_tentative']);assert.equal(remise.headers.Authorization,'Bearer test-jwt');
 assert.equal(w.riCompo().note,0);assert.match(w.document.querySelector('#filBilan').textContent,/Note calculée par le serveur/);
 assert.ok(!calls.some(c=>/\/rpc\/compo_envoyer/.test(c.url)));
 // Un rafraîchissement du même compte ne rouvre pas une composition par-dessus la copie.
 const starts=calls.filter(c=>c.url.includes('/rpc/compo_lire')).length;
 w.dispatchEvent(new w.CustomEvent('ri-auth-session',{detail:{session}}));await tick();
 assert.equal(calls.filter(c=>c.url.includes('/rpc/compo_lire')).length,starts);
 // Création propriétaire à partir d'un vrai sujet et de son barème courant.
 role='admin';await w.eval('RIC.creerComposition()');assert.ok(w.document.querySelector('#ricreercompo'));
 w.document.querySelector('#ccMat').value=subject.mid;w.document.querySelector('#ccMat').onchange();w.document.querySelector('#ccSujet').value=subject.k;w.document.querySelector('#ccSujet').onchange();
 w.document.querySelector('#ccFin').value=new Date(Date.now()+7200000-new Date().getTimezoneOffset()*60000).toISOString().slice(0,16);await w.document.querySelector('#ccValider').onclick();
 const creation=calls.find(c=>c.url.endsWith('/rpc/ri_admin_creer_composition'));assert.ok(creation,w.document.querySelector('#ccMessage').textContent);
 assert.ok(creation.body.p_questions.length>0);assert.ok(creation.body.p_questions.every(q=>typeof q.qid==='string'&&typeof q.cle==='string'));
 assert.match(w.document.querySelector('#ccMessage').textContent,/Composition créée/);
 // Deux destinations Wave, un seul opérateur : jamais deux versements demandés.
 w.eval(`RIC.cfg.paiement={visible:true,actif:true,wave_auto:false,numeros:{wave:'+2250574252584',mtn:'+2250574252584',orange:'+2250778443038'},wave_secondaire:'+2250778443038'};RIC.cfg.plans=[{id:'pass-3-mois',nom:'3 mois',jours:90,prix_xof:5000},{id:'pass-annuel',nom:'1 an',jours:365,prix_xof:10000}];RIC.payer('pass-3-mois')`);
 let pay=w.document.querySelector('#ripayer');assert.ok(pay);assert.match(pay.textContent,/2250574252584/);assert.match(pay.textContent,/2250778443038/);assert.match(pay.textContent,/Un seul versement/);assert.equal(pay.querySelector('#riWave'),null);
 let copied;Object.defineProperty(w.navigator,'clipboard',{value:{writeText:async value=>{copied=value}},configurable:true});
 await pay.querySelector('#riCopySecond').onclick();assert.equal(copied,'+2250778443038');
 pay.querySelector('[data-op="mtn"]').click();assert.equal(pay.querySelector('#riCopySecond'),null);assert.match(pay.textContent,/2250574252584/);
 pay.querySelector('[data-op="orange"]').click();assert.match(pay.textContent,/2250778443038/);assert.equal(pay.querySelector('#riCopySecond'),null);
 pay.querySelector('#riPX').click();
 // Une autre connexion sur ce téléphone ne récupère ni le nom local ni les files de A.
 w.RICloud.store.set('ri_cloud_rq',[{id:'ancienne-demande',row:{message:'Privé Alice'}}]);
 const beforeReports=calls.filter(c=>c.url.endsWith('/rest/v1/reports')).length;
 session={...session,access_token:'bob-jwt',email:'bob@gmail.com',user:{id:'10000000-0000-4000-8000-000000000002',email:'bob@gmail.com'}};
 w.dispatchEvent(new w.CustomEvent('ri-auth-session',{detail:{session}}));await tick();
 assert.equal(w.eval('S.name'),'');assert.equal(w.eval('FILS'),null);assert.equal(w.riCompo(),null);
 assert.equal(w.RICloud.store.get('ri_cloud_rq',[]).length,0);
 assert.equal(w.RICloud.store.get('ri_cloud_rq',[],A)[0].row.message,'Privé Alice');
 assert.equal(calls.filter(c=>c.url.endsWith('/rest/v1/reports')).length,beforeReports);
 assert.deepEqual(errors,[]);
});
