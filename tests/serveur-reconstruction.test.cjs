const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {PGlite}=require('@electric-sql/pglite');
const sql=fs.readFileSync(path.join(__dirname,'../supabase/reconstruction/001_comptes-et-reglages.sql'),'utf8');
const A='10000000-0000-4000-8000-000000000001';
const B='10000000-0000-4000-8000-000000000002';
const ADMIN='10000000-0000-4000-8000-000000000003';
const BAD='10000000-0000-4000-8000-000000000004';
const UNCONFIRMED='10000000-0000-4000-8000-000000000005';
const ANON='10000000-0000-4000-8000-000000000006';

test('serveur reconstruit : SQL réel, rôles, RLS, comptes, paiements et codes',async t=>{
 const db=new PGlite();t.after(()=>db.close());
 await db.exec(`
  create role anon nologin;
  create role authenticated nologin;
  create role supabase_auth_admin nologin;
  create schema auth;
  create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,is_anonymous boolean default false,raw_user_meta_data jsonb);
  create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
  grant usage on schema public,auth to anon,authenticated;
  grant execute on function auth.uid() to anon,authenticated;
 `);
 for(const [id,email,confirmed,anonymous] of [
  [A,'alice@gmail.com',true,false],[B,'bob@gmail.com',true,false],
  [ADMIN,'admin@gmail.com',true,false],[BAD,'outsider@yahoo.com',true,false],
  [UNCONFIRMED,'unconfirmed@gmail.com',false,false],[ANON,'anonymous@gmail.com',true,true]
 ])await db.query('insert into auth.users values($1,$2,$3,$4,$5)',[id,email,confirmed?'2026-11-30T00:00:00Z':null,anonymous,{role:'admin',premium:true}]);
 await db.exec(sql);
 const as=async(role,id,query,params=[])=>{
  await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id||'']);
  await db.exec('set role '+role);
  try{return (await db.query(query,params)).rows;}finally{await db.exec('reset role');}
 };
 const call=async(id,query,params=[])=>as('authenticated',id,query,params);
 const reject=async(action,pattern=/permission denied|requis|bloque/i)=>assert.rejects(action,pattern);

 await t.test('installation réexécutable sans erreur',async()=>{await db.exec(sql);});
 await t.test('aucun administrateur ni offre inventé',async()=>{
  assert.equal((await db.query('select * from ri_private.admins')).rows.length,0);
  assert.equal((await db.query('select * from public.plans')).rows.length,0);
 });
 await t.test('anonyme, non-Gmail, non-confirmé et compte anonyme refusés aux RPC',async()=>{
  await reject(()=>as('anon',null,'select public.mon_statut()'));
  for(const id of [BAD,UNCONFIRMED,ANON])await reject(()=>call(id,'select public.mon_statut()'));
  await reject(()=>call(null,'select public.mon_statut()'));
 });
 await t.test('métadonnées admin falsifiées ne donnent aucun privilège',async()=>{
  assert.equal((await call(A,'select public.ri_is_admin() as value'))[0].value,false);
  await reject(()=>call(A,'select public.ri_admin_compte($1,$2,now())',[A,'actif']));
 });
 await t.test('création et mise à jour du profil limitées au compte courant',async()=>{
  await call(A,'select public.maj_mon_profil($1,$2,$3,$4,$5)',['Alice','Test','IDE','L3',null]);
  await call(B,'select public.maj_mon_profil($1,$2)',['Bob','Test']);
  const rows=await call(A,'select user_id,prenom,premium_fin from public.ri_profiles');
  assert.equal(rows.length,1);assert.equal(rows[0].user_id,A);assert.equal(rows[0].prenom,'Alice');assert.equal(rows[0].premium_fin,null);
  assert.equal((await call(B,'select * from public.ri_profiles where user_id=$1',[A])).length,0);
 });
 await t.test('un élève ne peut ni modifier Premium ni se débloquer ni écrire les réglages',async()=>{
  for(const query of [
   "update public.ri_profiles set premium_fin=now()+interval '1 year'",
   "update public.ri_profiles set statut='actif'",
   "insert into public.ri_profiles(user_id) values('"+ADMIN+"')"
  ])await reject(()=>call(A,query));
  await reject(()=>call(A,'insert into ri_private.admins(user_id) values($1)',[A]));
  await reject(()=>call(A,"insert into public.app_settings values('public.access','{}')"),/row-level security/i);
 });
 await t.test('deux appareils, reconnexion idempotente, troisième refusé',async()=>{
  for(const device of ['phone-1','phone-2','phone-1'])assert.equal((await call(A,'select public.enregistrer_appareil($1,$2) as value',[device,'Android']))[0].value.ok,true);
  assert.deepEqual((await call(A,"select public.enregistrer_appareil('phone-3') as value"))[0].value,{ok:false,raison:'appareils'});
  assert.equal((await call(A,'select * from public.ri_devices')).length,2);
  assert.equal((await call(B,'select * from public.ri_devices')).length,0);
  await reject(()=>call(A,"insert into public.ri_devices(user_id,appareil) values($1,'phone-3')",[A]));
 });
 await t.test('réglages publics lisibles, réglages privés et offres inactives non divulgués',async()=>{
  await db.exec(`insert into public.app_settings values('private.test','{"not_public":true}');
    insert into public.plans values('hidden','Hidden',30,1000,false),('visible','Visible',30,1000,true);`);
  const rows=await as('anon',null,'select cle from public.app_settings order by cle');
  assert.deepEqual(rows.map(r=>r.cle),['public.access','public.paiement']);
  assert.deepEqual((await as('anon',null,'select id from public.plans')).map(r=>r.id),['visible']);
  await reject(()=>as('anon',null,'select * from public.ri_profiles'));
  await reject(()=>call(A,'select * from ri_private.audit'));
 });
 await t.test('annonces ciblées ou expirées ne sont pas exposées publiquement',async()=>{
  await db.exec(`insert into public.announcements(titre,texte,cible,du,au) values
   ('Tous','Bonjour','tous',current_date,current_date),
   ('Cible','Privé','uid:${A}',current_date,current_date),
   ('Ancien','Ancien','tous',current_date-2,current_date-1);`);
  assert.deepEqual((await as('anon',null,'select titre from public.announcements')).map(r=>r.titre),['Tous']);
 });
 await t.test('administrateur autorisé explicitement, actions tracées, aucun auto-blocage',async()=>{
  await db.query('insert into ri_private.admins(user_id) values($1)',[ADMIN]);
  assert.equal((await call(ADMIN,'select public.ri_is_admin() as value'))[0].value,true);
  await call(ADMIN,"insert into public.access_rules values('matiere:chir','premium',5)");
  await call(ADMIN,"select public.ri_admin_compte($1,'actif',now()+interval '30 days')",[A]);
  assert.ok((await call(A,'select public.mon_statut() as value'))[0].value.premium_fin);
  assert.equal((await db.query('select * from ri_private.audit')).rows.length,1);
  await reject(()=>call(ADMIN,"select public.ri_admin_compte($1,'bloque',null)",[ADMIN]),/Auto-blocage/);
  await call(ADMIN,"select public.ri_admin_compte($1,'bloque',null)",[B]);
  await reject(()=>call(B,'select public.mon_statut()'));
  await reject(()=>call(B,"select public.maj_mon_profil('Contourne')"));
 });
 await t.test('suppression réelle d’un appareil par administrateur seulement',async()=>{
  await reject(()=>call(A,"select public.ri_admin_retirer_appareil($1,'phone-1')",[A]));
  assert.equal((await call(ADMIN,"select public.ri_admin_retirer_appareil($1,'phone-1') as value",[A]))[0].value.ok,true);
  assert.equal((await call(ADMIN,"select public.ri_admin_retirer_appareil($1,'phone-1') as value",[A]))[0].value.ok,false);
  assert.equal((await call(A,"select public.enregistrer_appareil('phone-3') as value"))[0].value.ok,true);
 });
 await t.test('limites de champs et compteurs vérifiées côté SQL',async()=>{
  await reject(()=>call(A,'select public.maj_mon_profil($1)',['x'.repeat(81)]),/check constraint/);
  await reject(()=>call(A,'select public.mon_activite(500)'),/Compteur invalide/);
  await reject(()=>call(A,'select public.enregistrer_appareil(null)'),/Appareil invalide/);
  assert.equal((await call(A,'select public.mon_activite(1) as value'))[0].value.ok,true);
 });
 await t.test('réinstallation conserve profils, droits, réglages et administrateurs',async()=>{
  const before=await db.query('select premium_fin from public.ri_profiles where user_id=$1',[A]);
  await db.exec(sql);
  assert.deepEqual((await db.query('select premium_fin from public.ri_profiles where user_id=$1',[A])).rows,before.rows);
  assert.equal((await db.query('select * from ri_private.admins')).rows.length,1);
  assert.equal((await as('anon',null,'select * from public.access_rules')).length,1);
 });
 await t.test('installation du lot paiements et codes',async()=>{
  await db.exec(fs.readFileSync(path.join(__dirname,'../supabase/reconstruction/002_paiements-manuels-et-codes.sql'),'utf8'));
 });
 let paymentId,secondPaymentId,activationCode;
 await t.test('paiement fermé par défaut et refus des élèves à la validation',async()=>{
  assert.deepEqual((await call(A,"select public.declarer_paiement('visible','wave','00000000','ref') as value"))[0].value,{ok:false,raison:'ferme'});
  await reject(()=>call(A,"select public.ri_admin_verifier_paiement(null,true,1000,'FACTURE')"));
  await reject(()=>call(A,"select public.ri_admin_creer_code('visible',now()+interval '1 day')"));
 });
 await t.test('déclaration stockée sans activation Premium, prix et durée pris côté serveur',async()=>{
  await call(ADMIN,"select public.ri_admin_compte($1,'actif',null)",[B]);
  await call(ADMIN,`update public.app_settings set valeur='{"visible":true,"actif":true,"numeros":{"wave":"00000000"}}' where cle='public.paiement'`);
  const result=(await call(B,"select public.declarer_paiement('visible','wave','00000000','ref-eleve') as value"))[0].value;
  assert.equal(result.ok,true);paymentId=result.id;
  const state=(await call(B,'select public.mon_statut() as value'))[0].value;
  assert.equal(state.premium_fin,null);
  const payments=(await call(B,'select public.mes_paiements() as value'))[0].value;
  assert.equal(payments.length,1);assert.equal(payments[0].montant_xof,1000);assert.equal(payments[0].statut,'a_verifier');
  assert.equal((await call(A,'select * from public.ri_payments where id=$1',[paymentId])).length,0);
  await reject(()=>call(B,"update public.ri_payments set statut='valide'"));
  await reject(()=>call(B,"insert into public.ri_payments(user_id) values($1)",[B]));
 });
 await t.test('montant faux refusé, validation admin auditée et idempotente',async()=>{
  await reject(()=>call(ADMIN,'select public.ri_admin_verifier_paiement($1,true,1,$2)',[paymentId,'BANQUE-0001']),/Montant/);
  const result=(await call(ADMIN,'select public.ri_admin_verifier_paiement($1,true,1000,$2) as value',[paymentId,'BANQUE-0001']))[0].value;
  assert.equal(result.ok,true);assert.ok(result.fin);
  const before=(await call(B,'select public.mon_statut() as value'))[0].value.premium_fin;
  const again=(await call(ADMIN,'select public.ri_admin_verifier_paiement($1,true,1000,$2) as value',[paymentId,'BANQUE-0001']))[0].value;
  assert.equal(again.deja,true);
  assert.equal((await call(B,'select public.mon_statut() as value'))[0].value.premium_fin,before);
 });
 await t.test('même transaction bancaire ne peut financer deux accès, aucun gain après erreur',async()=>{
  const r=(await call(B,"select public.declarer_paiement('visible','wave','00000000','autre-ref') as value"))[0].value;
  secondPaymentId=r.id;
  const before=(await call(B,'select public.mon_statut() as value'))[0].value.premium_fin;
  await reject(()=>call(ADMIN,'select public.ri_admin_verifier_paiement($1,true,1000,$2)',[secondPaymentId,'BANQUE-0001']),/unique constraint/);
  assert.equal((await call(B,'select public.mon_statut() as value'))[0].value.premium_fin,before);
  assert.equal((await db.query('select statut from public.ri_payments where id=$1',[secondPaymentId])).rows[0].statut,'a_verifier');
 });
 await t.test('refus motivé n’accorde aucun droit, opérateur absent refusé',async()=>{
  await reject(()=>call(ADMIN,'select public.ri_admin_verifier_paiement($1,false)',[secondPaymentId]),/Motif requis/);
  await call(ADMIN,"select public.ri_admin_verifier_paiement($1,false,null,null,'Versement non reçu')",[secondPaymentId]);
  assert.equal((await call(B,"select public.declarer_paiement('visible','orange','00000000','ref') as value"))[0].value.raison,'operateur');
 });
 await t.test('codes aléatoires stockés hachés et pas dans l’audit',async()=>{
  const r=(await call(ADMIN,"select public.ri_admin_creer_code('visible',now()+interval '1 day') as value"))[0].value;
  activationCode=r.code;assert.match(activationCode,/^[0-9A-F]{32}$/);
  const rows=(await db.query('select * from ri_private.activation_codes')).rows;
  assert.equal(rows.length,1);assert.ok(!JSON.stringify(rows).includes(activationCode));
  assert.ok(!JSON.stringify((await db.query('select * from ri_private.audit')).rows).includes(activationCode));
  await reject(()=>call(A,'select * from ri_private.activation_codes'));
 });
 await t.test('code utilisable une seule fois, sans cumul lors du rejeu',async()=>{
  const r=(await call(A,'select public.utiliser_code($1) as value',[activationCode]))[0].value;assert.equal(r.ok,true);
  const before=(await call(A,'select public.mon_statut() as value'))[0].value.premium_fin;
  assert.equal((await call(A,'select public.utiliser_code($1) as value',[activationCode]))[0].value.raison,'deja_toi');
  assert.equal((await call(B,'select public.utiliser_code($1) as value',[activationCode]))[0].value.raison,'deja');
  assert.equal((await call(A,'select public.mon_statut() as value'))[0].value.premium_fin,before);
 });
 await t.test('code expiré refusé et tentatives limitées côté serveur',async()=>{
  const r=(await call(ADMIN,"select public.ri_admin_creer_code('visible',now()+interval '1 day') as value"))[0].value;
  await db.exec("update ri_private.activation_codes set expires_at=now()-interval '1 day' where used_by is null");
  assert.equal((await call(B,'select public.utiliser_code($1) as value',[r.code]))[0].value.raison,'expire');
  for(let n=0;n<5;n++)await call(B,"select public.utiliser_code('00000000000000000000000000000000')");
  assert.equal((await call(B,'select public.utiliser_code($1) as value',[r.code]))[0].value.raison,'trop');
 });
 await t.test('aucune activation ni donnée perdue lors de la réinstallation du lot 2',async()=>{
  const before=(await db.query('select premium_fin from public.ri_profiles where user_id=$1',[A])).rows;
  await db.exec(fs.readFileSync(path.join(__dirname,'../supabase/reconstruction/002_paiements-manuels-et-codes.sql'),'utf8'));
  assert.deepEqual((await db.query('select premium_fin from public.ri_profiles where user_id=$1',[A])).rows,before);
  assert.equal((await db.query('select * from public.ri_payments')).rows.length,2);
 });

 await require('./reconstruction-lot3.cjs')({t,db,call,as,reject,A,B,ADMIN,BAD,UNCONFIRMED,ANON});
 await require('./reconstruction-compositions.cjs')({t,db,call,as,reject,A,B,ADMIN,BAD,UNCONFIRMED,ANON});

 await t.test('réservation admin : SQL seulement, Gmail confirmé obligatoire, révocation au changement d’adresse',async()=>{
  const migration=fs.readFileSync(path.join(__dirname,'../supabase/reconstruction/006_reservation-administrateur.sql'),'utf8');
  await db.exec(migration);await db.exec(migration);
  await reject(()=>call(A,"select ri_private.reserver_administrateur('alice@gmail.com')"));
  await db.exec("select ri_private.reserver_administrateur('unconfirmed@gmail.com')");
  assert.equal((await call(UNCONFIRMED,'select public.ri_is_admin() as v'))[0].v,false);
  await db.query('update auth.users set email_confirmed_at=now() where id=$1',[UNCONFIRMED]);
  assert.equal((await call(UNCONFIRMED,'select public.ri_is_admin() as v'))[0].v,true);
  await db.query("update auth.users set email='changed@gmail.com' where id=$1",[UNCONFIRMED]);
  assert.equal((await call(UNCONFIRMED,'select public.ri_is_admin() as v'))[0].v,false);
  await db.query("update auth.users set email='unconfirmed@gmail.com',email_confirmed_at=null where id=$1",[UNCONFIRMED]);
  await db.exec("delete from ri_private.admin_reservations where email='unconfirmed@gmail.com'");
 });

 await t.test('état des services authentifié, léger et sans données privées',async()=>{
  await db.exec(fs.readFileSync(path.join(__dirname,'../supabase/reconstruction/007_etat-services.sql'),'utf8'));
  const result=(await call(A,'select public.ri_etat_services() as v'))[0].v;
  assert.equal(result.corrections,4790);assert.equal(result.photos_privees,true);assert.equal(result.compositions,'serveur-v1');
  assert.equal(result.email,undefined);assert.equal(result.users,undefined);
  await reject(()=>as('anon',null,'select public.ri_etat_services()'));
 });

 await t.test('tarifs confirmés : configuration idempotente, deux Wave, aucun droit offert',async()=>{
  const config=fs.readFileSync(path.join(__dirname,'../supabase/configuration/20261130_tarifs-et-mobile-money.sql'),'utf8');
  const before=(await db.query('select user_id,premium_fin from public.ri_profiles order by user_id')).rows;
  await db.exec(config);await db.exec(config);
  const plans=(await db.query("select id,jours,prix_xof from public.plans where id in ('pass-3-mois','pass-annuel') order by jours")).rows;
  assert.deepEqual(plans,[{id:'pass-3-mois',jours:90,prix_xof:5000},{id:'pass-annuel',jours:365,prix_xof:10000}]);
  const cfg=(await db.query("select valeur from public.app_settings where cle='public.paiement'")).rows[0].valeur;
  assert.equal(cfg.visible,true);assert.equal(cfg.actif,true);assert.equal(cfg.wave_auto,false);
  assert.equal(cfg.numeros.mtn,'+2250574252584');assert.equal(cfg.numeros.wave,'+2250574252584');assert.equal(cfg.numeros.orange,'+2250778443038');assert.equal(cfg.wave_secondaire,'+2250778443038');
  assert.deepEqual((await db.query('select user_id,premium_fin from public.ri_profiles order by user_id')).rows,before);
 });

 await require('./reconstruction-essai.cjs')({t,db,call,reject,as,ADMIN});

 await require('./reconstruction-installation.cjs')({t,db,call,reject,as,ADMIN});

 await t.test('aucune RPC privilégiée exécutable anonymement, search_path fixé',async()=>{
  const rows=(await db.query(`select n.nspname,p.proname,p.proconfig,
   has_function_privilege('anon',p.oid,'execute') as anon_execute
   from pg_proc p join pg_namespace n on n.oid=p.pronamespace
   where p.prosecdef and n.nspname in ('public','ri_private')`)).rows;
  assert.ok(rows.length>=14);
  for(const row of rows){assert.equal(row.anon_execute,false,row.proname);assert.ok(row.proconfig.includes('search_path=""'),row.proname);}
 });
 await t.test('la révocation administrative prend effet côté serveur malgré un jeton encore présent',async()=>{
  await db.query("insert into public.ri_profiles(user_id,statut) values($1,'bloque') on conflict(user_id) do update set statut='bloque'",[ADMIN]);
  assert.equal((await call(ADMIN,'select public.ri_is_admin() as value'))[0].value,false);
  await reject(()=>call(ADMIN,"select public.ri_admin_creer_code('visible',now()+interval '1 day')"));
  // RLS masque la ligne au lieu de lever une erreur : aucune mutation autorisée.
  const changed=await call(ADMIN,"update public.app_settings set valeur='{}' where cle='public.access' returning cle");
  assert.equal(changed.length,0);
  const setting=(await db.query("select valeur from public.app_settings where cle='public.access'")).rows[0].valeur;
  assert.equal(setting.defaut,'premium');
 });

});
