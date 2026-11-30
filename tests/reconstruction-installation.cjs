const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
module.exports=async function({t,db,call,reject,as,ADMIN}){
 const D='10000000-0000-4000-8000-000000000088',E='10000000-0000-4000-8000-000000000089';
 const headers=async value=>db.query("select set_config('request.headers',$1,false)",[JSON.stringify(value===null?{}:{'x-client-info':'revision-infas/'+value})]);
 const state=async uid=>(await call(uid,'select public.mon_statut() as v'))[0].v;
 await t.test('installation : reprise des anciens identifiants et migration réexécutable',async()=>{
  for(const [id,email] of [[D,'installation1@gmail.com'],[E,'installation2@gmail.com']])await db.query('insert into auth.users(id,email,email_confirmed_at) values($1,$2,now())',[id,email]);
  await state(D);await db.query("insert into public.ri_devices(user_id,appareil) values($1,'dev-repris-001')",[D]);
  const sql=fs.readFileSync(path.join(__dirname,'../supabase/reconstruction/009_essai-par-installation.sql'),'utf8');await db.exec(sql);await db.exec(sql);
  await headers('dev-repris-001');assert.equal((await state(D)).acces,true);assert.equal((await state(E)).acces,false);
 });
 await t.test('même installation : premier Gmail admis, deuxième Gmail refusé sans révéler le premier',async()=>{
  await headers('dev-essai-partage-001');const first=await state(D);assert.equal(first.acces,true);assert.equal(first.protocole_installation,'installation-v1');
  const second=await state(E);assert.equal(second.acces,false);assert.equal(second.acces_type,'essai_deja_utilise');assert.equal(second.acces_fin,null);
  assert.ok(!JSON.stringify(second).includes(D));assert.ok(!JSON.stringify(second).includes('installation1@gmail.com'));
  await reject(()=>call(E,'select public.corrections_depuis(null)'),/Essai termine/i);
  await reject(()=>call(E,'select * from ri_private.installation_essais'));
  await reject(()=>call(E,'delete from ri_private.installation_essais'));
 });
 await t.test('changer Gmail après expiration ne redonne pas une semaine sur la même installation',async()=>{
  await db.query("update ri_private.essais set debut_at=now()-interval '8 days',fin_at=now()-interval '1 day' where user_id=$1",[D]);
  assert.equal((await state(D)).acces,false);assert.equal((await state(E)).acces,false);
  // Limite assumée : un autre identifiant est une autre installation déclarée.
  await headers('dev-autre-installation-002');assert.equal((await state(E)).acces,true);
  await headers('dev-essai-partage-001');assert.equal((await state(E)).acces,false);
 });
 await t.test('identifiant absent ou mal formé : pas d’essai ; abonnement validé reste utilisable',async()=>{
  for(const id of [null,'bad','../../not-an-installation']){await headers(id);assert.equal((await state(E)).acces,false);}
  await headers('dev-essai-partage-001');
  const declared=(await call(E,"select public.declarer_paiement('pass-3-mois','mtn','+2250101010101','INSTALLATION-TEST-ANNULE') as v"))[0].v;
  assert.equal(declared.ok,true);assert.equal((await state(E)).acces,false);
  await call(ADMIN,"select public.ri_admin_verifier_paiement($1,true,5000,'INSTALLATION-TEST-ANNULE')",[declared.id]);
  for(const id of ['dev-essai-partage-001',null]){await headers(id);const paid=await state(E);assert.equal(paid.acces,true);assert.equal(paid.acces_type,'premium');}
  assert.equal((await state(ADMIN)).acces,true);
  await reject(()=>as('anon',null,'select public.mon_statut()'));
 });
 await headers(null);
};
