/* Essai/abonnement : décision du serveur, jamais un indicateur localStorage.
   Ce verrou d'interface ne privatise pas les fichiers statiques publics. */
(function(){
 'use strict';
 const cloud=window.RICloud,auth=window.RIAuth;
 let permitted=false,owner='',ticket=0,until=0,timer,busy=false,loaded=false,kind='';
 const waiters=new Set(),root=document.createElement('main');root.id='ri-access';
 root.innerHTML='<section class="ria-card"><h1 id="ria-access-title">Vérification de ton accès…</h1><p id="ria-access-status" role="status" aria-live="polite"></p><p id="ria-access-end"></p><button id="ria-access-refresh" type="button">Vérifier mon accès</button><button id="ria-access-out" type="button">Se déconnecter</button><div id="ria-access-payment" hidden><h2>Renouveler mon accès</h2><p>Un seul essai de 7 jours est autorisé par installation. Changer de compte Gmail ne redonne pas un essai sur la même installation. Après expiration, un abonnement validé par Fofana Mohamed est nécessaire. Une déclaration ne débloque pas l’application.</p><form id="ria-access-form"><label>Abonnement<select id="ria-access-plan" required></select></label><label>Moyen de paiement<select id="ria-access-op" required></select></label><p id="ria-access-numbers"></p><p>Vérifie le destinataire dans ton application Mobile Money. Un seul versement est nécessaire.</p><label>Numéro qui a envoyé l’argent<input id="ria-access-phone" type="tel" required maxlength="24"></label><label>Référence de transaction<input id="ria-access-ref" required minlength="4" maxlength="160"></label><button type="submit">J’ai payé : envoyer pour vérification</button></form><p id="ria-access-result" role="status"></p><details><summary>J’ai un code remis par l’administrateur</summary><form id="ria-access-code-form"><label>Code d’activation<input id="ria-access-code" required minlength="32" maxlength="32" autocomplete="one-time-code"></label><button>Activer mon code</button></form></details></div></section>';
 const banner=document.createElement('aside');banner.id='ri-access-banner';banner.hidden=true;
 document.body.prepend(root);document.body.appendChild(banner);
 const $=id=>document.getElementById(id);
 /* Dernière décision du serveur conservée localement : sert uniquement à ouvrir
    l'application hors ligne, dans la limite exacte de la date de fin décidée par
    le serveur. Aucun droit n'est inventé : hors ligne sans décision valide, blocage. */
 const CACHE='ri_access_cache_v1';
 function cacheEcrire(who,state){try{localStorage.setItem(CACHE,JSON.stringify({uid:who,at:Date.now(),acces_fin:state.acces_fin||null,acces_type:state.acces_type,essai_fin:state.essai_fin||null}))}catch(_){}}
 function cacheLire(who){try{const c=JSON.parse(localStorage.getItem(CACHE)||'null');return c&&c.uid===who?c:null}catch(_){return null}}
 const allowed=()=>permitted&&auth.allowed()&&cloud.uid()===owner&&(until===Infinity||performance.now()<until);
 function block(message){permitted=false;document.documentElement.classList.add('ri-access-locked');root.hidden=false;banner.hidden=true;if(message)$('ria-access-status').textContent=message;}
 function reset(){ticket++;clearTimeout(timer);owner='';until=0;loaded=false;kind='';block('Connecte-toi pour vérifier ton accès.');$('ria-access-title').textContent='Vérification de ton accès…';$('ria-access-payment').hidden=true;
  for(const id of ['ria-access-end','ria-access-result','ria-access-numbers'])$(id).textContent='';
  for(const id of ['ria-access-plan','ria-access-op'])$(id).replaceChildren();
  root.querySelectorAll('form').forEach(f=>f.reset());}
 async function payment(who,stamp){
  const [plans,settings]=await Promise.all([
   cloud.request('/rest/v1/plans?select=id,nom,jours,prix_xof&actif=eq.true&order=jours.asc',{method:'GET',owner:who}),
   cloud.request('/rest/v1/app_settings?select=valeur&cle=eq.public.paiement',{method:'GET',owner:who})]);
  if(stamp!==ticket||who!==cloud.uid())return;
  const cfg=settings[0]?.valeur||{};if(cfg.visible!==true||cfg.actif!==true){$('ria-access-result').textContent='Les paiements sont fermés. Contacte Fofana Mohamed.';return;}
  const ops={wave:'Wave',mtn:'MTN Mobile Money',orange:'Orange Money',moov:'Moov Money'};
  function option(select,value,label){const node=document.createElement('option');node.value=value;node.textContent=label;select.appendChild(node);}
  $('ria-access-plan').replaceChildren();plans.forEach(p=>option($('ria-access-plan'),p.id,p.nom+' · '+p.jours+' jours · '+p.prix_xof.toLocaleString('fr-FR')+' F CFA'));
  $('ria-access-op').replaceChildren();Object.entries(ops).filter(([k])=>cfg.numeros?.[k]).forEach(([k,v])=>option($('ria-access-op'),k,v));
  const numbers=()=>{const op=$('ria-access-op').value;$('ria-access-numbers').textContent=(ops[op]||'')+' : '+(cfg.numeros?.[op]||'indisponible')+(op==='wave'&&cfg.wave_secondaire?' ou '+cfg.wave_secondaire:'');};
  $('ria-access-op').onchange=numbers;numbers();loaded=true;
 }
 async function check(){
  const who=cloud.uid();if(!who||busy)return;busy=true;owner=who;const stamp=ticket;
  const started=performance.now();
  try{const state=await cloud.rpc('mon_statut',{},who);if(stamp!==ticket||cloud.uid()!==who)return;
   if(state.protocole_acces!=='essai-7j-v1'||state.protocole_installation!=='installation-v1'||typeof state.acces!=='boolean')throw Error('Contrôle d’abonnement indisponible. Réessaie plus tard.');
   const now=Date.parse(state.maintenant),end=Date.parse(state.acces_fin);
   if(!Number.isFinite(now))throw Error('Date serveur invalide.');
   kind=state.acces_type;
   const admin=state.role==='admin'&&state.acces_type==='admin';
   until=admin?Infinity:started+Math.max(0,end-now);
   if(state.acces===true&&(admin||(Number.isFinite(end)&&end>now&&until>performance.now()))){
    permitted=true;cacheEcrire(who,state);root.hidden=true;document.documentElement.classList.remove('ri-access-locked');
    banner.hidden=state.acces_type!=='essai';banner.textContent='Essai gratuit jusqu’au '+new Date(state.essai_fin).toLocaleString('fr-FR')+' — ensuite, abonnement après validation de ton paiement.';
    for(const cb of waiters)cb();waiters.clear();window.dispatchEvent(new Event('ri-access-change'));
   }else{
    block('Ton essai ou ton abonnement est terminé. Effectue ton paiement puis attends sa validation par l’administrateur.');
    $('ria-access-title').textContent='Accès à renouveler';$('ria-access-end').textContent='Fin de ton essai : '+new Date(state.essai_fin).toLocaleString('fr-FR');
    if(state.acces_type==='essai_deja_utilise'){
     $('ria-access-title').textContent='Essai déjà utilisé sur cette installation';
     $('ria-access-status').textContent='Changer de Gmail ne donne pas une nouvelle semaine gratuite sur cette installation. Un abonnement validé est nécessaire.';
     $('ria-access-end').textContent='Ton compte et le formulaire de paiement restent accessibles.';
    }else if(state.acces_type==='installation_requise'){
     $('ria-access-title').textContent='Installation non reconnue';
     $('ria-access-status').textContent='Autorise le stockage local dans ton navigateur puis réessaie. Sans identifiant persistant, aucun essai gratuit n’est accordé.';
     $('ria-access-end').textContent='Un abonnement validé reste utilisable sans nouvel essai.';
    }
    $('ria-access-payment').hidden=false;if(!loaded)await payment(who,stamp);
   }
  }catch(e){if(stamp===ticket&&cloud.uid()===who){
   const reseau=navigator.onLine===false||e.name==='TypeError';
   const cache=reseau?cacheLire(who):null;
   const fin=cache&&cache.acces_fin?Date.parse(cache.acces_fin):null;
   const adminFrais=!!cache&&cache.acces_type==='admin'&&Date.now()-cache.at<30*864e5;
   if(cache&&(adminFrais||(Number.isFinite(fin)&&fin>Date.now()))){
    owner=who;permitted=true;kind=cache.acces_type;until=adminFrais?started+30*864e5:started+Math.max(0,fin-Date.now());
    root.hidden=true;document.documentElement.classList.remove('ri-access-locked');
    banner.hidden=false;banner.textContent='Mode hors ligne : accès ouvert jusqu’au '+new Date(adminFrais?Date.now()+30*864e5:fin).toLocaleString('fr-FR')+'. Reconnecte-toi à Internet pour synchroniser ta progression.';
    for(const cb of waiters)cb();waiters.clear();window.dispatchEvent(new Event('ri-access-change'));
   }else if(reseau){
    block('Tu es hors ligne. Connecte-toi une première fois avec Internet : l’application fonctionnera ensuite même sans connexion.');
    $('ria-access-title').textContent='Accès hors ligne indisponible';
   }else{block(e.message);$('ria-access-title').textContent='Accès non vérifié';}
  }}
  finally{busy=false;if(cloud.uid()===who&&stamp===ticket){clearTimeout(timer);const delay=allowed()&&until!==Infinity?Math.max(10,Math.min(60000,until-performance.now())):60000;
   timer=setTimeout(()=>{if(permitted&&!allowed())block('Ton accès vient d’expirer. Vérification…');check();},delay);}else if(cloud.uid())check();}
 }
 $('ria-access-refresh').onclick=check;$('ria-access-out').onclick=()=>auth.signOut();
 $('ria-access-form').onsubmit=async e=>{e.preventDefault();const who=cloud.uid(),stamp=ticket,button=e.target.querySelector('button');button.disabled=true;
  try{const result=await cloud.rpc('declarer_paiement',{p_plan:$('ria-access-plan').value,p_operateur:$('ria-access-op').value,p_telephone:$('ria-access-phone').value.trim(),p_reference:$('ria-access-ref').value.trim()},who);
   if(stamp!==ticket||who!==cloud.uid())return;
   if(result?.ok!==true)throw Error('Déclaration refusée ('+(result?.raison||'inconnue')+'). Vérifie les informations.');
   $('ria-access-result').textContent='Déclaration reçue. L’accès reste bloqué jusqu’à la validation réelle de ton paiement par l’administrateur.';await check();
  }catch(err){if(stamp===ticket)$('ria-access-result').textContent=err.message;}finally{button.disabled=false;}};
 $('ria-access-code-form').onsubmit=async e=>{e.preventDefault();const who=cloud.uid(),stamp=ticket,button=e.target.querySelector('button');button.disabled=true;
  try{const result=await cloud.rpc('utiliser_code',{p_code:$('ria-access-code').value.trim(),p_nom:''},who);if(stamp!==ticket||who!==cloud.uid())return;
   if(result?.ok!==true)throw Error('Code refusé ('+(result?.raison||'inconnue')+').');$('ria-access-code').value='';await check();
  }catch(err){if(stamp===ticket)$('ria-access-result').textContent=err.message;}finally{button.disabled=false;}};
 window.RIAccess=Object.freeze({allowed,check,type:()=>kind,whenAllowed(cb){if(allowed())cb();else waiters.add(cb);}});
 window.addEventListener('ri-auth-session',()=>{reset();if(cloud.uid())check();});
 window.addEventListener('pageshow',()=>{if(cloud.uid()){if(!allowed())block('Vérification de ton accès…');check();}});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&cloud.uid()){if(!allowed())block('Vérification de ton accès…');check();}});
 reset();auth.whenVerified(check);
})();
