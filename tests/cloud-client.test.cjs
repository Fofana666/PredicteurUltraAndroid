const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const script=fs.readFileSync(require('node:path').join(__dirname,'../cloud-client.js'),'utf8');
const A='10000000-0000-4000-8000-000000000001',B='10000000-0000-4000-8000-000000000002';
function setup(handler=()=>new Response('{}')){
 let user=A;const calls=[],data=new Map();
 const session=()=>user?{access_token:'token-'+user,user:{id:user}}:null;
 const context={URL,AbortController,Uint8Array,atob,Error,JSON,setTimeout,clearTimeout,
  crypto:require('node:crypto').webcrypto,localStorage:{getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)},
  fetch:async(url,options)=>{calls.push({url,...options});return handler(url,options);},
  RI_AUTH_CONFIG:{url:'https://new.supabase.co',key:'publishable'},
  RIAuth:{currentSession:session,getSession:async()=>session(),lock(){user=null;}}};
 context.window=context;vm.runInNewContext(script,context);
 return {client:context.RICloud,calls,data,as:id=>{user=id;},context};
}
test('transport privé : identité validée et jeton pour chaque RPC, pas de repli anonyme',async()=>{
 const x=setup();await x.client.rpc('mon_statut',{});
 assert.equal(x.calls[0].url,'https://new.supabase.co/rest/v1/rpc/mon_statut');
 assert.equal(x.calls[0].headers.Authorization,'Bearer token-'+A);
 assert.equal(x.calls[0].headers.apikey,'publishable');assert.equal(x.calls[0].cache,'no-store');
 x.as(null);await assert.rejects(()=>x.client.rpc('mon_statut',{}),/Connecte-toi/);assert.equal(x.calls.length,1);
});
test('aucun jeton envoyé à une URL tierce ou un chemin traversant',async()=>{
 const x=setup();for(const path of ['https://evil.test/rest/v1/x','/rest/v1/../auth/v1/user','//evil.test/','/storage/v1/\\evil'])await assert.rejects(()=>x.client.request(path),/interdit/);
 assert.equal(x.calls.length,0);
});
test('files et caches privés séparés par compte et projet, anciennes files non attribuées',()=>{
 const x=setup();x.data.set('ri_cloud_rq','[{"message":"ancien"}]');
 assert.deepEqual(x.client.store.get('ri_cloud_rq',[]),[]);
 x.client.store.set('ri_cloud_rq',[{message:'Alice'}]);x.as(B);assert.deepEqual(x.client.store.get('ri_cloud_rq',[]),[]);
 x.client.store.set('ri_cloud_rq',[{message:'Bob'}]);x.as(A);assert.equal(x.client.store.get('ri_cloud_rq',[])[0].message,'Alice');
 assert.ok([...x.data.keys()].some(k=>k.includes('new.supabase.co:'+A)));
 x.as(null);assert.throws(()=>x.client.store.set('ri_cloud_rq',[]),/Connecte-toi/);
});
test('un changement de compte pendant la requête rejette le résultat privé',async()=>{
 let end;const x=setup(()=>new Promise(resolve=>{end=resolve;}));
 const pending=x.client.rpc('mes_paiements',{});await new Promise(r=>setImmediate(r));
 x.as(B);end(new Response('[{"secret":"Alice"}]'));
 await assert.rejects(()=>pending,/résultat privé ignoré/);
});
test('une file de A ne peut pas être envoyée comme B, même avec un propriétaire explicite',async()=>{
 const x=setup();x.as(B);await assert.rejects(()=>x.client.rpc('mes_paiements',{},A),/Compte changé/);assert.equal(x.calls.length,0);
});
test('401 verrouille la session sans rejeu de la mutation',async()=>{
 const x=setup(()=>new Response('{"message":"expired"}',{status:401}));
 await assert.rejects(()=>x.client.rpc('declarer_paiement',{}),/Session expirée/);
 assert.equal(x.client.uid(),'');assert.equal(x.calls.length,1);
});
test('schéma absent expliqué sans faux succès ; quota et compte bloqué distincts',async()=>{
 for(const [status,data,pattern] of [[404,{code:'PGRST202'},/non installé/],[429,{},/Limite/],[403,{message:'Compte bloque'},/bloqué/]]){
  const x=setup(()=>new Response(JSON.stringify(data),{status}));await assert.rejects(()=>x.client.rpc('mon_statut',{}),pattern);
 }
});
test('photo privée : chemin sous UUID, jeton, JPEG et pas de substitution',async()=>{
 const x=setup();const path=await x.client.photo(btoa('jpeg'),A);
 assert.match(path,new RegExp('^'+A+'/[0-9]{4}-[0-9]{2}/[a-f0-9-]+[.]jpg$'));
 assert.equal(x.calls[0].headers.Authorization,'Bearer token-'+A);assert.equal(x.calls[0].headers['x-upsert'],'false');assert.equal(x.calls[0].headers['Content-Type'],'image/jpeg');
 await assert.rejects(()=>x.client.photo(btoa('jpeg'),A,B+'/2026-11/x.jpg'),/invalide/);
});
test('un dépôt déjà présent doit être vérifié dans le bucket privé, sans réécriture',async()=>{
 const x=setup(url=>new Response('{}',{status:url.includes('/object/sign/')?200:409}));
 const path=A+'/2026-11/12345678-abcd-1234-abcd-123456789012.jpg';
 assert.equal(await x.client.photo(btoa('jpeg'),A,path),path);assert.equal(x.calls.length,2);assert.ok(x.calls[1].url.includes('/object/sign/'));
});
test('copie envoyée : réponses réelles et multiples, jamais un nombre de bonnes réponses',()=>{
 const x=setup();const result=x.client.reponses(['q1','q2','q3','q4'],{q1:{t:'vf'},q2:{t:'qcm'},q3:{t:'qcm'},q4:{t:'vf'}},{q1:{sel:true,ok:false},q2:{ms:[2,0],ok:true},q3:{sel:1,ok:true}});
 assert.equal(JSON.stringify(result),JSON.stringify({q1:'V',q2:'AC',q3:'B'}));assert.equal(result.p_bonnes,undefined);
 assert.throws(()=>x.client.reponses(['q1'],{q1:{t:'open'}},{}),/incompatible/);
});
test('le transport commun est chargé et versionné avant le moteur, y compris dans le cache PWA',()=>{
 const path=require('node:path'),crypto=require('node:crypto');
 const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 const hash=crypto.createHash('sha1').update(fs.readFileSync(path.join(root,'cloud-client.js'))).digest('hex').slice(0,8);
 assert.ok(html.includes('cloud-client.js?v='+hash));assert.ok(sw.includes('cloud-client.js?v='+hash));
 assert.ok(html.indexOf('auth-gate.js')<html.indexOf('cloud-client.js'));assert.ok(html.indexOf('cloud-client.js')<html.indexOf('engine.js'));
});

test('identifiant d’installation persistant et commun aux comptes, transmis avec le jeton',async()=>{
 const x=setup(),id=x.client.installation();assert.match(id,/^dev-[a-f0-9-]{36}$/);
 await x.client.rpc('mon_statut',{});x.as(B);assert.equal(x.client.installation(),id);await x.client.rpc('mon_statut',{});
 assert.equal(x.calls[0].headers['x-client-info'],'revision-infas/'+id);assert.equal(x.calls[1].headers['x-client-info'],x.calls[0].headers['x-client-info']);
 assert.equal(x.calls[1].headers.Authorization,'Bearer token-'+B);
 x.context.localStorage.setItem=()=>{throw Error('stockage refusé');};x.data.delete('ri_device_id');
 assert.equal(x.client.installation(),'');await x.client.rpc('mon_statut',{});assert.equal(x.calls[2].headers['x-client-info'],'revision-infas/');
});
