/* Transport métier authentifié. Aucun jeton lu directement dans localStorage,
   aucun repli anonyme. Les files privées sont séparées par projet ET compte. */
(function(global){
 'use strict';
 const config=global.RI_AUTH_CONFIG;
 const current=()=>global.RIAuth?.currentSession?.()||null;
 const uid=()=>current()?.user?.id||'';
 const project=new URL(config.url).hostname;
 function key(name,owner=uid()){
  if(!owner)throw new Error('Connecte-toi avec ton compte Gmail vérifié.');
  return 'ri-prive-v1:'+project+':'+owner+':'+name;
 }
 const store={
  get(name,fallback,owner=uid()){try{return JSON.parse(localStorage.getItem(key(name,owner)))??fallback}catch(_){return fallback}},
  set(name,value,owner=uid()){localStorage.setItem(key(name,owner),JSON.stringify(value));},
  remove(name,owner=uid()){localStorage.removeItem(key(name,owner));}
 };
 // Identifiant aléatoire de cette installation, partagé entre comptes, pas un ID matériel.
 function installation(){
  try{
   const saved=JSON.parse(localStorage.getItem('ri_device_id')||'null');
   if(typeof saved==='string'&&/^[a-zA-Z0-9_-]{8,160}$/.test(saved))return saved;
   const value='dev-'+global.crypto.randomUUID();
   localStorage.setItem('ri_device_id',JSON.stringify(value));
   return JSON.parse(localStorage.getItem('ri_device_id')||'null')===value?value:'';
  }catch(_){return '';}
 }
 function error(message,status=0,code=''){const e=new Error(message);e.status=status;e.code=code;return e;}
 async function request(path,{method='POST',body,raw=false,headers={},owner=uid()}={}){
  if(!owner)throw error('Connecte-toi avec ton compte Gmail vérifié.',401);
  if(!/^\/(rest\/v1\/|storage\/v1\/)/.test(path)||path.includes('..')||path.includes('\\')||path.includes('#'))throw error('Chemin serveur interdit.');
  if(global.navigator&&global.navigator.onLine===false)throw error('Tu es hors ligne : ce service reprendra à la reconnexion. Ta progression reste enregistrée sur cet appareil.',0,'hors-ligne');
  const session=await global.RIAuth.getSession();
  if(session&&session.offline)throw error('Tu es hors ligne : reconnecte-toi à Internet pour synchroniser ton compte.',0,'hors-ligne');
  if(!session?.access_token||session.user?.id!==owner||uid()!==owner)throw error('Compte changé : demande conservée pour son propriétaire.');
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
  try{
   const response=await fetch(config.url+path,{method,headers:{...headers,apikey:config.key,
    'x-client-info':'revision-infas/'+installation(),
    'Content-Type':raw?'image/jpeg':'application/json',Authorization:'Bearer '+session.access_token},
    body:body===undefined?undefined:raw?body:JSON.stringify(body),signal:controller.signal,cache:'no-store'});
   const text=await response.text();let data=null;try{data=text?JSON.parse(text):null}catch(_){if(response.ok)throw error('Réponse serveur illisible.');}
   if(uid()!==owner)throw error('Compte changé : résultat privé ignoré.');
   if(!response.ok){
    const code=data?.code||'';
    if(response.status===401){global.RIAuth.lock('Ta session a expiré. Reconnecte-toi.');}
    const message=code==='PGRST202'||code==='42P01'||response.status===404
     ?'Service non installé sur le nouveau serveur. Contacte Fofana Mohamed.'
     :response.status===401?'Session expirée. Reconnecte-toi.'
     :/bloque/i.test(data?.message||'')?'Compte bloqué : contacte Fofana Mohamed.'
     :response.status===403?'Accès refusé par le serveur.'
     :response.status===429||/Limite/.test(data?.message||'')?'Limite de demandes atteinte. Réessaie plus tard.'
     :data?.message||'Service indisponible. Réessaie plus tard.';
    throw error(response.status+' '+message,response.status,code);
   }
   return data;
  }finally{clearTimeout(timer);}
 }
 const rpc=(name,args,owner)=>{
  if(!/^[a-z][a-z0-9_]*$/.test(name))throw error('Fonction serveur invalide.');
  return request('/rest/v1/rpc/'+name,{body:args||{},owner});
 };
 async function photo(b64,owner=uid(),existing){
  const bin=atob(b64),bytes=Uint8Array.from(bin,c=>c.charCodeAt(0));
  if(bytes.length>2097152)throw error('Photo trop volumineuse : 2 Mio maximum.');
  const path=existing||owner+'/'+new Date().toISOString().slice(0,7)+'/'+global.crypto.randomUUID()+'.jpg';
  if(!path.startsWith(owner+'/')||!/^[a-f0-9-]+\/[0-9]{4}-[0-9]{2}\/[a-f0-9-]+\.jpg$/.test(path))throw error('Chemin photo invalide.');
  try{await request('/storage/v1/object/signalements/'+path,{body:bytes,raw:true,headers:{'x-upsert':'false'},owner});}
  catch(e){if(e.status!==409)throw e; // réponse perdue après dépôt : objet immuable déjà présent
   // Vérifier que l'objet est effectivement lisible avant de réutiliser la clé.
   await request('/storage/v1/object/sign/signalements/'+path,{body:{expiresIn:60},owner});
  }
  return path;
 }
 function reponses(ids,questions,answers){
  const result={},letters='ABCDEFGH';
  for(const id of ids){const q=questions[id],a=answers[id];if(!q||!['qcm','vf'].includes(q.t))throw error('Type de question incompatible avec cette composition.');
   if(!a||a.pending)continue;
   if(q.t==='vf'){if(a.sel===true||a.sel===1)result[id]='V';else if(a.sel===false||a.sel===0)result[id]='F';}
   else{const indexes=Array.isArray(a.ms)?a.ms:[a.sel];if(indexes.some(i=>!Number.isInteger(i)||i<0||i>7))throw error('Réponse de composition invalide.');result[id]=[...new Set(indexes.map(i=>letters[i]))].sort().join('');}
  }
  return result;
 }
 global.RICloud=Object.freeze({uid,key,store,request,rpc,photo,reponses,current,installation});
})(window);
