const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
module.exports=async({t,db,call,as,reject,A,B,ADMIN,BAD,UNCONFIRMED,ANON})=>{
 const sql=fs.readFileSync(path.join(__dirname,'../supabase/reconstruction/005_compositions-et-resultats.sql'),'utf8');
 const questions=[{qid:'q-vf',cle:'V'},{qid:'q-simple',cle:'B'},{qid:'q-multiple',cle:'CA'}];
 let code,id,tentative,second;
 const creer=async(opts={})=>(await call(ADMIN,`select public.ri_admin_creer_composition($1,'pediatrie',0,'Sujet test',$2,30,now()+interval '2 days','gratuit',$3) as v`,[opts.titre||'Composition test',JSON.stringify(opts.questions||questions),opts.max||1]))[0].v;
 await t.test('lot compositions : installation répétable sans comptes ou sujets inventés',async()=>{
  await db.exec(sql);await db.exec(sql);
  assert.equal((await db.query('select * from public.ri_compositions')).rows.length,0);
 });
 await t.test('création admin seulement, barème obligatoire, champs et doublons contrôlés',async()=>{
  await reject(()=>call(A,`select public.ri_admin_creer_composition('Test','m',0,'Sujet',$1,30,now()+interval '1 day')`,[JSON.stringify(questions)]),/administrateur/i);
  for(const qs of [[{qid:'q',cle:'AA'}],[{qid:'q',cle:'J'}],[{qid:'q',cle:1}],[questions[0],questions[0]],[]]){
   await reject(()=>creer({questions:qs}),/repete|invalide|requis|unique/);
  }
  assert.equal((await db.query('select * from public.ri_compositions')).rows.length,0);
  const comp=await creer({max:2});code=comp.code;id=comp.id;
  assert.match(code,/^[A-F0-9]{12}$/);
  assert.equal((await db.query('select * from ri_private.compo_baremes where qid=$1',['q-multiple'])).rows[0].cle,'AC');
  assert.equal((await db.query("select * from ri_private.audit where action='composition_creee'")).rows.length,1);
 });
 await t.test('compositions : ni lecture ni tentative sans Gmail confirmé',async()=>{
  const query="select public.compo_lire($1,'phone-2')";
  await reject(()=>as('anon',null,query,[code]));
  for(const user of [BAD,UNCONFIRMED,ANON])await reject(()=>call(user,query,[code]));
  await reject(()=>as('anon',null,"select public.compo_demarrer($1,'phone-2','Alice')",[code]));
 });
 await t.test('fiche compatible en lecture, pas de barème ni de résultats des autres élèves divulgués',async()=>{
  const data=(await call(A,"select public.compo_lire($1,'phone-2') as v",[code.toLowerCase()]))[0].v;
  assert.equal(data.ok,true);assert.equal(data.recompo,true);assert.equal(data.essais,0);assert.equal(data.protocole,'serveur-v1');
  assert.deepEqual(data.qids,questions.map(q=>q.qid));assert.equal(data.cle,undefined);
  assert.equal((await call(A,'select * from public.ri_compositions')).length,0);
  await reject(()=>call(A,'select * from ri_private.compo_baremes'));
  assert.deepEqual((await call(A,"select public.compo_lire('UNKNOWN','phone-2') as v"))[0].v,{ok:false,raison:'invalide'});
 });
 await t.test('démarrage serveur : reprise de la même tentative, chrono non réinitialisé et appareil limité',async()=>{
  const first=(await call(A,"select public.compo_demarrer($1,'phone-2','Alice') as v",[code]))[0].v;
  assert.equal(first.ok,true);assert.equal(first.reprise,false);tentative=first.tentative;
  const reprise=(await call(A,"select public.compo_demarrer($1,'phone-3','Alice') as v",[code]))[0].v;
  assert.equal(reprise.tentative,tentative);assert.equal(reprise.fin_autorisee,first.fin_autorisee);
  assert.equal(reprise.reprise,true);
  assert.equal((await call(A,"select public.compo_demarrer($1,'third-device','Alice') as v",[code]))[0].v.raison,'appareils');
  const copies=await call(A,'select * from public.ri_compo_copies');assert.equal(copies.length,1);assert.equal(copies[0].note,null);
  assert.equal((await call(B,'select * from public.ri_compo_copies')).length,0);
 });
 await t.test('copie : écriture directe et remise au nom d’un autre compte refusées',async()=>{
  await reject(()=>call(B,"select public.compo_remettre($1,'{}')",[tentative]),/introuvable/);
  await reject(()=>call(A,'update public.ri_compo_copies set bonnes=total,note=20'));
  await reject(()=>call(A,'delete from public.ri_compo_copies'));
  await reject(()=>call(A,'update public.ri_compositions set max_essais=100'));
  await reject(()=>call(A,'select public.ri_admin_resultats_composition($1)',[id]),/administrateur/i);
 });
 await t.test('réponses inattendues, fausses notes et JSON malformé refusés sans résultat enregistré',async()=>{
  for(const payload of [null,[],{'inconnu':'A'},{'note':20},{'q-vf':true},{'q-multiple':'AA'},{'q-simple':'Z'}]){
   await reject(()=>call(A,'select public.compo_remettre($1,$2)',[tentative,JSON.stringify(payload)]),/invalide|inconnue|repete/);
  }
  assert.equal((await call(A,'select note from public.ri_compo_copies'))[0].note,null);
 });
 await t.test('note calculée au serveur, réponses multiples normalisées, aucune attribution Premium',async()=>{
  const before=(await db.query('select premium_fin from public.ri_profiles where user_id=$1',[A])).rows;
  const result=(await call(A,'select public.compo_remettre($1,$2) as v',[tentative,JSON.stringify({'q-vf':'v','q-simple':'A','q-multiple':'CA'})]))[0].v;
  assert.equal(result.ok,true);assert.equal(result.bonnes,2);assert.equal(result.total,3);assert.equal(result.note,13.3);assert.equal(result.calcul,'serveur');
  assert.deepEqual((await db.query('select premium_fin from public.ri_profiles where user_id=$1',[A])).rows,before);
  assert.equal((await call(A,'select reponses from public.ri_compo_copies'))[0].reponses['q-multiple'],'AC');
 });
 await t.test('remise idempotente : de nouvelles réponses ne modifient pas une copie déjà rendue',async()=>{
  const result=(await call(A,'select public.compo_remettre($1,$2) as v',[tentative,JSON.stringify({'q-vf':'V','q-simple':'B','q-multiple':'AC'})]))[0].v;
  assert.equal(result.deja,true);assert.equal(result.note,13.3);assert.equal(result.bonnes,2);
 });
 await t.test('recomposition par compte, pas par appareil ; limite de tentatives et réponses manquantes',async()=>{
  const first=(await call(A,"select public.compo_demarrer($1,'phone-2','Alice') as v",[code]))[0].v;
  assert.notEqual(first.tentative,tentative);second=first.tentative;
  const result=(await call(A,"select public.compo_remettre($1,'{}') as v",[second]))[0].v;
  assert.equal(result.note,0);assert.equal(result.total,3);
  const denied=(await call(A,"select public.compo_demarrer($1,'phone-3','Alice') as v",[code]))[0].v;
  assert.deepEqual(denied,{ok:false,raison:'essais'});
  const fiche=(await call(A,"select public.compo_lire($1,'phone-2') as v",[code]))[0].v;
  assert.equal(fiche.deja,true);assert.equal(fiche.essais,2);assert.equal(fiche.meilleure,13.3);
  const other=(await call(B,"select public.compo_lire($1,'bob-compo') as v",[code]))[0].v;
  assert.equal(other.essais,0);assert.equal(other.meilleure,null);
 });
 await t.test('temps serveur : copie expirée non notée et tentative perdue non recréée',async()=>{
  const comp=await creer();
  const start=(await call(B,"select public.compo_demarrer($1,'bob-compo','Bob') as v",[comp.code]))[0].v;
  await db.query("update public.ri_compo_copies set debut_at=now()-interval '2 hours',fin_autorisee=now()-interval '1 hour' where id=$1",[start.tentative]);
  assert.equal((await call(B,"select public.compo_remettre($1,'{}') as v",[start.tentative]))[0].v.raison,'terminee');
  assert.equal((await call(B,"select public.compo_demarrer($1,'bob-compo','Bob') as v",[comp.code]))[0].v.raison,'essais');
  assert.equal((await call(B,'select note from public.ri_compo_copies'))[0].note,null);
 });
 await t.test('clôture admin : reprise/remise bloquées, copie ancienne conservée et résultat admin privé',async()=>{
  const comp=await creer();
  const start=(await call(B,"select public.compo_demarrer($1,'bob-compo','Bob') as v",[comp.code]))[0].v;
  await reject(()=>call(B,'select public.ri_admin_fermer_composition($1)',[comp.id]),/administrateur/i);
  await call(ADMIN,'select public.ri_admin_fermer_composition($1)',[comp.id]);
  for(const query of ["select public.compo_lire($1,'bob-compo') as v","select public.compo_demarrer($1,'bob-compo','Bob') as v"]){
   assert.equal((await call(B,query,[comp.code]))[0].v.raison,'terminee');
  }
  assert.equal((await call(B,"select public.compo_remettre($1,'{}') as v",[start.tentative]))[0].v.raison,'terminee');
  const results=(await call(ADMIN,'select public.ri_admin_resultats_composition($1) as v',[id]))[0].v;
  assert.equal(results.total,2);assert.equal(results.copies.length,2);assert.equal(results.copies[0].user_id,A);assert.ok(results.copies.some(c=>Number(c.note)===13.3));
  const page=(await call(ADMIN,'select public.ri_admin_resultats_composition($1,1,1) as v',[id]))[0].v;
  assert.equal(page.copies.length,1);assert.equal(page.total,2);
  await reject(()=>call(ADMIN,'select public.ri_admin_resultats_composition($1,0,1000)',[id]),/Pagination/);
  assert.equal((await call(B,'select * from public.ri_compo_copies where compo_id=$1',[id])).length,0);
 });
 await t.test('date limite borne le chrono et interdit une ouverture après échéance',async()=>{
  const comp=await creer();
  await db.query("update public.ri_compositions set date_limite=now()+interval '5 minutes' where id=$1",[comp.id]);
  const start=(await call(B,"select public.compo_demarrer($1,'bob-compo','Bob') as v",[comp.code]))[0].v;
  const deadline=(await db.query('select date_limite::text as t from public.ri_compositions where id=$1',[comp.id])).rows[0].t;
  assert.equal(Date.parse(start.fin_autorisee),Date.parse(deadline));
  await db.query("update public.ri_compositions set date_limite=now()-interval '1 minute' where id=$1",[comp.id]);
  assert.equal((await call(B,"select public.compo_remettre($1,'{}') as v",[start.tentative]))[0].v.raison,'terminee');
 });
 await t.test('compte bloqué ne lit ni ne remet sa copie avec un ancien jeton',async()=>{
  await db.query("update public.ri_profiles set statut='bloque' where user_id=$1",[A]);
  try{
   for(const [query,params] of [['select * from public.ri_compo_copies',[]],["select public.compo_lire($1,'phone-2')",[code]],["select public.compo_remettre($1,'{}')",[tentative]]])await reject(()=>call(A,query,params),/bloque/);
  }finally{await db.query("update public.ri_profiles set statut='actif' where user_id=$1",[A]);}
 });
 await t.test('réinstallation du lot 5 préserve les compositions et résultats',async()=>{
  const before=(await db.query('select count(*) as n from public.ri_compo_copies')).rows;
  await db.exec(sql);
  assert.deepEqual((await db.query('select count(*) as n from public.ri_compo_copies')).rows,before);
  assert.equal((await call(A,'select note from public.ri_compo_copies where id=$1',[tentative]))[0].note,'13.3');
 });
};
