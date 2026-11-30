// Complément SQL : appelé avec la fixture PostgreSQL partagée des lots 1 et 2.
// storage.* ci-dessous est une fixture de politiques SQL, PAS le service Storage.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {genererSocle}=require('../tools/generer-socle-reconstruction.cjs');
module.exports=async({t,db,call,as,reject,A,B,ADMIN,BAD,UNCONFIRMED,ANON})=>{
 const lire=n=>fs.readFileSync(path.join(__dirname,'../supabase/reconstruction',n),'utf8');
 const lot3=lire('003_suivi-signalements-corrections.sql');
 const lot4=lire('004_photos-privees.sql');
 let reportId,cursor;
 await t.test('lots 3/4 installables et réexécutables sur schéma neuf, Storage simulé explicitement',async()=>{
  await db.exec(`create schema storage;
   create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
   create table storage.objects(id uuid primary key default gen_random_uuid(),bucket_id text,name text,unique(bucket_id,name));
   alter table storage.objects enable row level security;
   grant usage on schema storage to authenticated,anon;
   grant select,insert,update,delete on storage.objects to authenticated,anon;`);
  await db.exec(lot3);await db.exec(lot4);await db.exec(lot3);await db.exec(lot4);
  assert.equal((await db.query("select public from storage.buckets where id='signalements'")).rows[0].public,false);
 });
 await t.test('collecte, présence, réponses et corrections refusées sans compte Gmail confirmé',async()=>{
  for(const query of ["select public.je_suis_la_tout('x')","select public.app_installee('x','icone',true,'android')","select public.mes_reponses_signalements('x')",'select public.corrections_actives()',`select public.noter_choix('[{"q":"x","c":"A","k":"A"}]')`]){
   await reject(()=>as('anon',null,query));
   for(const id of [BAD,UNCONFIRMED,ANON])await reject(()=>call(id,query));
  }
 });
 await t.test('événements : identité imposée, date bornée, pas de lecture élève ni de faux scores',async()=>{
  await call(A,`insert into public.events(user_id,nom,appareil,props,created_at) values(null,'connexion','phone-2','{"score":100}',now()+interval '1 year')`);
  const row=(await db.query('select * from public.events')).rows[0];
  assert.equal(row.user_id,A);assert.deepEqual(row.created_at,row.received_at);
  assert.equal((await call(A,'select * from public.events')).length,0);
  assert.equal((await call(ADMIN,'select * from public.events')).length,1);
  await reject(()=>call(A,`insert into public.events(user_id,nom,appareil) values($1,'connexion','phone-2')`,[B]),/Proprietaire/);
  await reject(()=>call(A,`insert into public.events(nom,appareil,props) values('x','x','[]')`),/check constraint/);
 });
 await t.test('présence et installation : deux appareils au maximum et lecture isolée',async()=>{
  assert.equal((await call(A,"select public.je_suis_la_tout('phone-2','Alice','IDE','IDE','L3') as v"))[0].v.ok,true);
  assert.equal((await call(A,"select public.app_installee('phone-2','icone',true,'android') as v"))[0].v.ok,true);
  assert.equal((await call(A,"select public.je_suis_la_tout('phone-3') as v"))[0].v.ok,true);
  assert.equal((await call(A,"select public.je_suis_la_tout('presence-third') as v"))[0].v.ok,false);
  assert.equal((await call(B,'select * from public.ri_presence')).length,0);
  assert.equal((await call(B,'select * from public.ri_installations')).length,0);
  await reject(()=>call(A,"update public.ri_presence set nom='faux'"));
  await reject(()=>call(A,"select public.ri_admin_statistiques()"),/administrateur/i);
  const stats=(await call(ADMIN,'select public.ri_admin_statistiques() as v'))[0].v;
  assert.equal(stats.presents_5_minutes,1);assert.equal(stats.installations_declarees,1);
 });
 await t.test('signalements texte : lecture A/B isolée et aucun champ admin falsifiable',async()=>{
  await call(A,`insert into public.reports(user_id,mat,qid,question,message,appareil,eleve,statut,note) values(null,'pediatrie','q1','Question','Erreur','phone-2','Alice','nouveau','')`);
  const own=await call(A,'select * from public.reports');assert.equal(own.length,1);reportId=own[0].id;
  assert.equal(own[0].user_id,A);
  assert.equal((await call(B,'select * from public.reports')).length,0);
  await reject(()=>call(A,"update public.reports set statut='traite'"));
  await reject(()=>call(A,`insert into public.reports(mat,qid,question,message,appareil,statut) values('m','q','?','msg','p','traite')`),/reserves/);
  await reject(()=>call(A,`insert into public.reports(user_id,mat,qid,question,message,appareil) values($1,'m','q','?','msg','p')`,[B]),/Proprietaire/);
  await reject(()=>call(A,`insert into public.reports(mat,qid,question,message,appareil,reponse) values('m','q','?','msg','p','faux')`));
 });
 await t.test('réponse admin auditée, appareil deviné ne divulgue pas les réponses',async()=>{
  await reject(()=>call(B,"select public.ri_admin_repondre_signalement($1,'faux')",[reportId]),/administrateur/i);
  await call(ADMIN,"select public.ri_admin_repondre_signalement($1,'Merci, voici la précision.')",[reportId]);
  assert.equal((await call(B,"select public.mes_reponses_signalements('phone-2') as v"))[0].v.length,0);
  assert.equal((await call(A,"select public.mes_reponses_signalements('autre-appareil') as v"))[0].v[0].reponse,'Merci, voici la précision.');
  assert.equal((await db.query("select * from ri_private.audit where action='reponse_signalement'")).rows.length,1);
 });
 await t.test('limites serveur par compte : signalements et présence',async()=>{
  for(let i=0;i<5;i++)await call(B,`insert into public.reports(mat,qid,question,message,appareil) values('m','q','?','msg','b')`);
  await reject(()=>call(B,`insert into public.reports(mat,qid,question,message,appareil) values('m','q','?','msg','b')`),/Limite/);
  await db.query("insert into ri_private.ingestion_limits(user_id,genre,fenetre,n) values($1,'presence',to_timestamp(floor(extract(epoch from now())/60)*60),12) on conflict(user_id,genre,fenetre) do update set n=12",[B]);
  await reject(()=>call(B,"select public.je_suis_la_tout('b')"),/Limite/);
 });
 const photo=`${A}/2026-11/12345678-abcd-1234-abcd-123456789012.jpg`;
 await t.test('politiques SQL photos : chemin privé, pas de lecture croisée, substitution ou suppression élève',async()=>{
  await call(A,'insert into storage.objects(bucket_id,name) values($1,$2)',['signalements',photo]);
  assert.equal((await call(A,'select * from storage.objects')).length,1);
  assert.equal((await call(B,'select * from storage.objects')).length,0);
  assert.equal((await as('anon',null,'select * from storage.objects')).length,0);
  assert.equal((await call(ADMIN,'select * from storage.objects')).length,1);
  await reject(()=>call(B,'insert into storage.objects(bucket_id,name) values($1,$2)',['signalements',photo.replace('12345678','87654321')]),/row-level security/);
  assert.equal((await call(A,"update storage.objects set name='substitution.jpg' returning id")).length,0);
  assert.equal((await call(A,'delete from storage.objects returning id')).length,0);
  await call(A,`insert into public.reports(mat,qid,question,message,appareil,photo) values('m','q-photo','?','msg','phone-2',$1)`,[photo]);
  for(const value of ['https://example.com/photo.jpg',photo.replace(A,B),photo.replace('12345678','00000000')]){
   await reject(()=>call(A,`insert into public.reports(mat,qid,question,message,appareil,photo) values('m','q-photo','?','msg','phone-2',$1)`,[value]),/Photo/);
  }
 });
 await t.test('installation Storage refusée en présence d’une autre politique permissive',async()=>{
  await db.exec("create policy fixture_unsafe on storage.objects for select to anon using(true)");
  try{await reject(()=>db.exec(lot4),/Politiques Storage existantes/);await db.exec('rollback');}
  finally{await db.exec('drop policy fixture_unsafe on storage.objects');}
  assert.equal((await as('anon',null,'select * from storage.objects')).length,0);
 });
 await t.test('choix déclarés idempotents, non falsifiables pour un autre compte, sans effet Premium',async()=>{
  const before=(await db.query('select premium_fin from public.ri_profiles where user_id=$1',[A])).rows;
  const query=`select public.noter_choix('[{"q":"q1","c":"A","k":"B"}]') as v`;
  assert.equal((await call(A,query))[0].v.ajoutes,1);
  assert.equal((await call(A,query))[0].v.ajoutes,0);
  assert.equal((await call(B,'select * from public.ri_choix_declares')).length,0);
  await reject(()=>call(A,"update public.ri_choix_declares set cle_declaree='A'"));
  for(const value of ['null','{}','[]','[{"q":"q2","c":"J","k":"A"}]'])await reject(()=>call(A,'select public.noter_choix($1)',[value]),/invalide|constraint/);
  assert.deepEqual((await db.query('select premium_fin from public.ri_profiles where user_id=$1',[A])).rows,before);
 });
 await t.test('serveur corrections fermé tant que le vrai socle public n’est pas importé',async()=>{
  await reject(()=>call(A,'select public.corrections_depuis(null)'),/non importe/);
  await reject(()=>call(ADMIN,"select public.ri_admin_publier_correction('q1','{}')"),/non importe/);
 });
 await t.test('import des 4790 corrections existantes sans perte, génération validée et réimport refusé',async()=>{
  const source=fs.readFileSync(path.join(__dirname,'../corrections.json'),'utf8');
  const data=JSON.parse(source),seed=genererSocle(source);
  assert.throws(()=>genererSocle('{"n":1,"a":[]}'),/invalide/);
  assert.throws(()=>genererSocle(JSON.stringify({...data,a:[data.a[0],data.a[0]],n:2})),/doublon/);
  await db.exec(seed);
  const full=(await call(A,'select public.corrections_depuis(null) as v'))[0].v;
  assert.equal(full.n,4790);assert.equal(full.a.length,data.a.length);assert.deepEqual(full.a[0].c,data.a[0].c);cursor=full.t;
  const delta=(await call(A,'select public.corrections_depuis($1) as v',[data.t]))[0].v;
  assert.equal(delta.a.length,0);assert.equal(delta.n,4790);
  await reject(()=>db.exec(seed),/deja importe/);await db.exec('rollback');
 });
 await t.test('publication et annulation admin : delta sans perte, curseur monotone, tombstones persistants',async()=>{
  await reject(()=>call(A,"select public.ri_admin_publier_correction('test-q','{}')"),/administrateur/i);
  await reject(()=>call(ADMIN,"select public.ri_admin_publier_correction('test-q','{\"user_id\":\"faux\"}')"),/interdit/);
  await call(ADMIN,"select public.ri_admin_publier_correction('test-q','{\"x\":\"Explication\"}')");
  let delta=(await call(A,'select public.corrections_depuis($1) as v',[cursor]))[0].v;
  assert.equal(delta.a.length,1);assert.equal(delta.a[0].qid,'test-q');assert.ok(delta.a[0].id>4790);assert.equal(delta.n,4791);
  const previous=delta.t;
  await call(ADMIN,"select public.ri_admin_annuler_correction('test-q')");
  delta=(await call(A,'select public.corrections_depuis($1) as v',[previous]))[0].v;
  assert.equal(delta.a.length,0);assert.deepEqual(delta.r,['test-q']);assert.equal(delta.n,4790);assert.ok(delta.t>previous);
  assert.deepEqual((await call(A,'select public.corrections_depuis($1) as v',[cursor]))[0].v.r,['test-q']);
  const future=(await call(A,"select public.corrections_depuis(now()+interval '1 year') as v"))[0].v;
  assert.equal(future.a.length,4790);assert.deepEqual(future.r,['test-q']);
  assert.equal((await call(B,'select * from public.ri_corrections')).length,0);
 });
 await t.test('compte bloqué : refus collecte, réponse privée, photo et corrections même avec jeton conservé',async()=>{
  await db.query("update public.ri_profiles set statut='bloque' where user_id=$1",[A]);
  try{
   for(const query of ["select public.mes_reponses_signalements('phone-2')",'select public.corrections_actives()',"select public.je_suis_la_tout('phone-2')",'select * from public.reports','select * from storage.objects',"insert into public.events(nom,appareil) values('x','phone-2')"]){
    await reject(()=>call(A,query),/bloque/);
   }
  }finally{await db.query("update public.ri_profiles set statut='actif' where user_id=$1",[A]);}
 });
 await t.test('réinstallation lots 3/4 préserve socle, signalements, confidentialité et réponses',async()=>{
  await db.exec(lot3);await db.exec(lot4);
  assert.equal((await call(A,'select public.corrections_depuis(null) as v'))[0].v.n,4790);
  assert.equal((await call(A,'select public.mes_reponses_signalements() as v'))[0].v.length,1);
  assert.equal((await db.query('select * from public.reports')).rows.length,7);
 });
};
