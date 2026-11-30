const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'verification.html'),'utf8'),script=fs.readFileSync(path.join(root,'verification.js'),'utf8');
const tick=()=>new Promise(r=>setImmediate(r));
async function setup(t,role='admin'){
 const dom=new JSDOM(html,{url:'https://example.test/app/verification.html',runScripts:'outside-only'});t.after(()=>dom.window.close());
 const w=dom.window,calls=[];let user='owner';
 const data={plans:[{id:'p1',nom:'Offre test',jours:30,prix_xof:500,actif:true}],app_settings:[{valeur:{visible:false,actif:false}}],ri_payments:[{id:'payment-1',plan_nom:'Pass',montant_xof:500,operateur:'wave',statut:'a_verifier',telephone:'00000000',reference:'REF-TEST'}],reports:[{id:'report-1',mat:'m',qid:'q1',question:'Question',message:'<img src=x onerror=alert(1)>'}],ri_compositions:[]};
 w.RI_AUTH_CONFIG={url:'https://new.supabase.co'};w.RIAuth={whenVerified:cb=>cb(),signOut(){user=null;w.dispatchEvent(new w.Event('ri-auth-session'));}};
 w.RICloud={uid:()=>user,current:()=>({email:'owner@gmail.com'}),rpc:async(fn,args,owner)=>{calls.push({fn,args,owner});
  if(fn==='mon_statut')return {statut:'actif',role};if(fn==='ri_etat_services')return {corrections:4790,photos_privees:true};if(fn==='ri_admin_statistiques')return {comptes:2};if(fn==='ri_admin_creer_code')return {code:'A'.repeat(32),expire:'2026-12-01T00:00:00Z'};return {ok:true};},
 request:async(url,opts)=>{calls.push({url,...opts});const table=url.split('/rest/v1/')[1]?.split('?')[0];return opts.method==='GET'?data[table]||[]:null;}};
 w.eval(script);await tick();await tick();
 const form=id=>w.document.getElementById(id),set=(id,name,value)=>{form(id).elements.namedItem(name).value=value;};
 const submit=async id=>{await form(id).onsubmit({preventDefault(){}});await tick();};
 return {w,calls,form,set,submit};
}
test('console propriétaire : les contrôles admin ne sont pas chargés pour un élève',async t=>{
 const x=await setup(t,'eleve');assert.equal(x.form('admin').hidden,true);assert.equal(x.form('no-admin').hidden,false);
 assert.ok(!x.calls.some(c=>c.fn?.startsWith('ri_admin_')));
});
test('signalements affichés comme texte, sans injection HTML',async t=>{
 const x=await setup(t);assert.equal(x.form('admin').hidden,false);assert.match(x.form('reports').textContent,/<img/);assert.equal(x.form('reports').querySelector('img'),null);
});
test('validation paiement exige contrôle opérateur, montant et référence ; refus motivé',async t=>{
 const x=await setup(t);x.set('payment-review','decision','valide');await x.submit('payment-review');assert.match(x.form('status').textContent,/Contrôle opérateur/);
 assert.ok(!x.calls.some(c=>c.fn==='ri_admin_verifier_paiement'));
 x.form('payment-review').elements.namedItem('controle').checked=true;x.set('payment-review','montant','500');x.set('payment-review','reference','REF-REELLE-VERIFIEE');await x.submit('payment-review');
 const call=x.calls.find(c=>c.fn==='ri_admin_verifier_paiement');assert.equal(call.args.p_montant_verifie_xof,500);assert.equal(call.args.p_valider,true);assert.equal(call.owner,'owner');
});
test('aucun numéro marchand inventé : ouverture refusée sans coordonnées',async t=>{
 const x=await setup(t);x.form('payment-settings').elements.namedItem('actif').checked=true;await x.submit('payment-settings');
 assert.match(x.form('status').textContent,/propre numéro/);assert.ok(!x.calls.some(c=>c.url?.includes('on_conflict=cle')));
});
test('code affiché une fois, pas stocké, effacé à la déconnexion',async t=>{
 const x=await setup(t);x.set('code-form','expire','2026-12-01T00:00');await x.submit('code-form');assert.match(x.form('code-output').textContent,/A{32}/);assert.equal(x.w.localStorage.length,0);
 x.form('logout').click();assert.equal(x.form('code-output').textContent,'');assert.equal(x.form('admin').hidden,true);assert.equal(x.form('payments').textContent,'');
});

test('configuration des deux comptes Wave : numéro complet et enregistrement distinct',async t=>{
 const x=await setup(t);x.set('payment-settings','wave','+2250574252584');x.set('payment-settings','wave_secondaire','+22578443038');
 await x.submit('payment-settings');assert.match(x.form('status').textContent,/10 chiffres/);assert.ok(!x.calls.some(c=>c.url?.includes('on_conflict=cle')));
 x.set('payment-settings','wave_secondaire','+2250778443038');x.set('payment-settings','orange','+2250778443038');x.set('payment-settings','mtn','+2250574252584');
 await x.submit('payment-settings');const call=x.calls.find(c=>c.url?.includes('on_conflict=cle'));assert.ok(call);
 assert.equal(call.body[0].valeur.wave_secondaire,'+2250778443038');assert.equal(call.body[0].valeur.numeros.wave,'+2250574252584');assert.equal(call.body[0].valeur.wave_auto,false);
});
