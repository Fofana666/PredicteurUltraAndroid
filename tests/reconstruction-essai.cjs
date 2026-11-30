const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
module.exports=async function({t,db,call,reject,as,ADMIN}){
 const migration=fs.readFileSync(path.join(__dirname,'../supabase/reconstruction/008_essai-sept-jours.sql'),'utf8');
 const C='10000000-0000-4000-8000-000000000077';let payment;
 await t.test('essai serveur : migration réexécutable et sept jours depuis confirmation',async()=>{
  await db.exec(migration);await db.exec(migration);
  await db.query("insert into auth.users(id,email,email_confirmed_at,is_anonymous,raw_user_meta_data) values($1,'nouveau@gmail.com',null,false,'{}')",[C]);
  assert.equal((await db.query('select * from ri_private.essais where user_id=$1',[C])).rows.length,0);
  await db.query('update auth.users set email_confirmed_at=now() where id=$1',[C]);
  const state=(await call(C,'select public.mon_statut() as v'))[0].v;
  assert.equal(state.protocole_acces,'essai-7j-v1');assert.equal(state.acces,true);assert.equal(state.acces_type,'essai');assert.equal(state.premium_fin,null);
  assert.ok(Math.abs(Date.parse(state.essai_fin)-Date.parse(state.maintenant)-7*86400000)<5000);
  assert.equal((await call(C,'select public.corrections_depuis(null) as v'))[0].v.a.length,4790);
 });
 await t.test('essai non réinitialisé par reconnexion, métadonnées ou nouvelle confirmation',async()=>{
  const before=(await call(C,'select public.mon_statut() as v'))[0].v.essai_fin;
  await db.query("update auth.users set raw_user_meta_data='{"+'"essai_fin":"2099-01-01","role":"admin"'+"}',email_confirmed_at=now()+interval '1 day' where id=$1",[C]);
  assert.equal((await call(C,'select public.mon_statut() as v'))[0].v.essai_fin,before);
  await reject(()=>call(C,"update ri_private.essais set fin_at=now()+interval '1 year'"));
  await reject(()=>call(C,"update public.ri_profiles set premium_fin=now()+interval '1 year'"));
 });
 await t.test('essai terminé : contenus serveur refusés, paiement accessible mais aucun déblocage par déclaration',async()=>{
  await db.query("update ri_private.essais set debut_at=now()-interval '8 days',fin_at=now()-interval '1 day' where user_id=$1",[C]);
  assert.equal((await call(C,'select public.mon_statut() as v'))[0].v.acces,false);
  for(const q of ["select public.corrections_depuis(null)","select public.corrections_actives()","select public.compo_lire('TEST','phone')","select public.compo_demarrer('TEST','phone','Test')","select public.compo_remettre('10000000-0000-4000-8000-000000000099','{}')"])
   await reject(()=>call(C,q),/Essai termine/i);
  const result=(await call(C,"select public.declarer_paiement('pass-3-mois','wave','+2250101010101','ESSAI-TRANSACTION-TEST') as v"))[0].v;
  assert.equal(result.ok,true);payment=result.id;assert.equal((await call(C,'select public.mon_statut() as v'))[0].v.acces,false);
  await reject(()=>call(C,"select public.ri_admin_verifier_paiement($1,true,5000,'ESSAI-TRANSACTION-TEST')",[payment]));
 });
 await t.test('seule validation administrateur rouvre l’accès ; abonnement expiré reverrouillé',async()=>{
  await call(ADMIN,"select public.ri_admin_verifier_paiement($1,true,5000,'ESSAI-TRANSACTION-TEST')",[payment]);
  let state=(await call(C,'select public.mon_statut() as v'))[0].v;assert.equal(state.acces,true);assert.equal(state.acces_type,'premium');
  assert.equal((await call(C,'select public.corrections_depuis(null) as v'))[0].v.a.length,4790);
  await db.query("update public.ri_profiles set premium_fin=now()-interval '1 second' where user_id=$1",[C]);
  state=(await call(C,'select public.mon_statut() as v'))[0].v;assert.equal(state.acces,false);
  const admin=(await call(ADMIN,'select public.mon_statut() as v'))[0].v;assert.equal(admin.acces,true);assert.equal(admin.acces_type,'admin');
  await reject(()=>as('anon',null,'select public.mon_statut()'));
 });
};
