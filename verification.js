/* Console propriétaire, clé publique + session Gmail, droits vérifiés au serveur. */
(function(){
 'use strict';
 const $=id=>document.getElementById(id),cloud=window.RICloud;
 let owner='',generation=0,paymentConfig={},loading=false;
 const text=(id,value)=>{$(id).textContent=value;};
 const field=(form,name)=>form.elements.namedItem(name);
 function rows(id,list,describe){const root=$(id);root.replaceChildren();if(!list.length){root.textContent='Aucune donnée pour le moment.';return}
  list.forEach(item=>{const node=document.createElement('div');node.className='row';node.textContent=describe(item);root.appendChild(node);});}
 function options(id,list,label){const root=$(id);root.replaceChildren();list.forEach(x=>{const option=document.createElement('option');option.value=x.id;option.textContent=label(x);root.appendChild(option);});}
 const get=(path,who)=>cloud.request('/rest/v1/'+path,{method:'GET',owner:who});
 const rpc=(fn,args,who=owner)=>cloud.rpc(fn,args,who);
 const put=(table,row,key,who)=>cloud.request('/rest/v1/'+table+'?on_conflict='+key,{body:[row],headers:{Prefer:'resolution=merge-duplicates,return=minimal'},owner:who});
 function clear(){generation++;owner='';$('admin').hidden=true;$('no-admin').hidden=true;
  for(const id of ['identity','account','accounts','stats','plans','payments','reports','compositions','results','code-output'])text(id,'');
  for(const id of ['payment-select','code-plan','report-select','results-select'])$(id).replaceChildren();
  document.querySelectorAll('form').forEach(form=>form.reset());}
 async function load(){const who=cloud.uid();if(!who||loading)return;loading=true;const ticket=++generation;owner=who;
  text('status','Lecture du nouveau serveur…');
  try{const account=await rpc('mon_statut',{},who);if(ticket!==generation)return;
   text('identity',cloud.current().user?.email||'Compte Gmail confirmé');
   text('account','Compte '+account.statut+' · '+(account.role==='admin'?'Administrateur':'Élève')+(account.premium_fin?' · Premium jusqu’au '+new Date(account.premium_fin).toLocaleString('fr-FR'):''));
   if(account.essai_fin)text('account',$('account').textContent+' · Essai jusqu’au '+new Date(account.essai_fin).toLocaleString('fr-FR')+' · Accès : '+account.acces_type);
   const corrections=await rpc('ri_etat_services',{},who);if(ticket!==generation)return;
   text('status','Serveur accessible · '+corrections.corrections+' corrections actives · photos '+(corrections.photos_privees?'privées':'à vérifier')+'.');
   const admin=account.role==='admin';$('admin').hidden=!admin;$('no-admin').hidden=admin;if(!admin)return;
   const [stats,plans,settings,payments,reports,compositions]=await Promise.all([
    rpc('ri_admin_statistiques',{},who),get('plans?select=*&order=jours.asc',who),get('app_settings?select=cle,valeur&cle=eq.public.paiement',who),
    get('ri_payments?select=*&order=created_at.desc&limit=50',who),get('reports?select=*&order=created_at.desc&limit=50',who),get('ri_compositions?select=*&order=created_at.desc&limit=50',who)]);
   if(ticket!==generation||cloud.uid()!==who)return;
   const labels={comptes:'Profils créés',presents_5_minutes:'Comptes présents (5 min)',installations_declarees:'Installations déclarées',evenements_recus_24h:'Événements reçus (24 h)',signalements_a_traiter:'Signalements à traiter',paiements_a_verifier:'Paiements à vérifier'};
   rows('stats',Object.entries(stats),([k,v])=>(labels[k]||k)+' : '+v);
   rows('plans',plans,p=>p.id+' · '+p.nom+' · '+p.jours+' jours · '+p.prix_xof+' F CFA · '+(p.actif?'active':'inactive'));
   options('code-plan',plans.filter(p=>p.actif),p=>p.nom+' · '+p.prix_xof+' F CFA');
   paymentConfig=settings[0]?.valeur||{};const f=$('payment-settings');
   ['wave','orange','mtn','moov'].forEach(k=>{field(f,k).value=paymentConfig.numeros?.[k]||''});
   field(f,'wave_secondaire').value=paymentConfig.wave_secondaire||'';
   field(f,'visible').checked=paymentConfig.visible===true;field(f,'actif').checked=paymentConfig.actif===true;
   rows('payments',payments,p=>p.id+'\n'+p.plan_nom+' · '+p.montant_xof+' F CFA · '+p.operateur+' · '+p.statut+'\nTéléphone : '+p.telephone+' · Référence déclarée : '+p.reference);
   options('payment-select',payments.filter(p=>p.statut==='a_verifier'),p=>p.plan_nom+' · '+p.montant_xof+' F · '+p.reference+' · '+p.id);
   rows('reports',reports,r=>r.id+' · '+r.mat+' · '+r.qid+'\n'+r.question+'\n'+r.message+(r.reponse?'\nRéponse : '+r.reponse:''));
   options('report-select',reports,r=>r.qid+' · '+r.message.slice(0,70)+' · '+r.id);
   reports.forEach(r=>{if(!r.photo)return;const button=document.createElement('button');button.type='button';button.className='secondary';button.textContent='Voir la photo : '+r.qid;
    button.onclick=async()=>{try{if(cloud.uid()!==who)return;const data=await cloud.request('/storage/v1/object/sign/signalements/'+r.photo,{body:{expiresIn:60},owner:who});
      if(cloud.uid()!==who)return;const signed=data.signedURL||data.signedUrl;if(!signed)throw Error('Lien photo indisponible');const url=new URL(signed.startsWith('/object/')?'/storage/v1'+signed:signed,new URL('/storage/v1/',window.RI_AUTH_CONFIG.url));
      if(url.origin!==new URL(window.RI_AUTH_CONFIG.url).origin||!url.pathname.startsWith('/storage/v1/'))throw Error('Lien photo invalide');
      const link=document.createElement('a');link.href=url.href;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Ouvrir la photo privée (lien valable 60 s)';button.after(link);}catch(e){text('status',e.message)}};$('reports').appendChild(button);});
   rows('compositions',compositions,c=>c.titre+' · '+(c.fermee?'close':'ouverte')+'\n'+new URL('index.html?compo='+c.code,location.href).href+'\nFin : '+new Date(c.date_limite).toLocaleString('fr-FR'));
   options('results-select',compositions,c=>c.titre+' · '+c.code);
  }catch(e){if(ticket===generation)text('status','Vérification interrompue : '+e.message);}finally{loading=false;if(cloud.uid()&&cloud.uid()!==who)load();}
 }
 function form(id,handler,{refresh=true}={}){const f=$(id);f.onsubmit=async event=>{event.preventDefault();const who=owner;if(!who||cloud.uid()!==who)return;
  const button=f.querySelector('button');button.disabled=true;try{await handler(f,who);if(cloud.uid()!==who)return;if(refresh)await load();text('status','Opération enregistrée sur le serveur.');}
  catch(e){if(cloud.uid()===who)text('status',e.message);}finally{button.disabled=false;}};}
 form('plan-form',(f,who)=>put('plans',{id:field(f,'id').value.trim(),nom:field(f,'nom').value.trim(),jours:+field(f,'jours').value,prix_xof:+field(f,'prix_xof').value,actif:field(f,'actif').checked},'id',who));
 form('payment-settings',(f,who)=>{const numeros={};for(const op of ['wave','orange','mtn','moov']){const n=field(f,op).value.trim();if(n&&!/^[+0-9 ]{8,24}$/.test(n))throw Error('Numéro invalide : '+op);if(n)numeros[op]=n;}
  const waveSecond=field(f,'wave_secondaire').value.trim();
  if(waveSecond&&!/^\+225[0-9]{10}$/.test(waveSecond.replace(/ /g,'')))throw Error('Second numéro Wave : utilise +225 suivi de 10 chiffres.');
  if(waveSecond&&!numeros.wave)throw Error('Renseigne aussi le compte Wave principal.');
  if(field(f,'actif').checked&&!Object.keys(numeros).length)throw Error('Ajoute au moins ton propre numéro opérateur.');
  return put('app_settings',{cle:'public.paiement',valeur:{...paymentConfig,numeros,wave_secondaire:waveSecond,visible:field(f,'visible').checked,actif:field(f,'actif').checked,wave_auto:false}},'cle',who);});
 form('payment-review',(f,who)=>{const validate=field(f,'decision').value==='valide';
  if(validate&&(!field(f,'controle').checked||!field(f,'reference').value.trim()||!field(f,'montant').value))throw Error('Contrôle opérateur, montant reçu et référence vérifiée obligatoires.');
  if(!validate&&!field(f,'motif').value.trim())throw Error('Indique le motif du refus.');
  return rpc('ri_admin_verifier_paiement',{p_id:field(f,'id').value,p_valider:validate,p_montant_verifie_xof:validate?+field(f,'montant').value:null,p_transaction_verifiee:validate?field(f,'reference').value.trim():null,p_motif:field(f,'motif').value.trim()},who);});
 form('code-form',async(f,who)=>{text('code-output','Création…');const data=await rpc('ri_admin_creer_code',{p_plan:field(f,'plan').value,p_expire:new Date(field(f,'expire').value).toISOString()},who);if(cloud.uid()===who)text('code-output',data.code+'\nExpire le '+new Date(data.expire).toLocaleString('fr-FR'));},{refresh:false});
 $('clear-code').onclick=()=>text('code-output','Code masqué. Il ne peut pas être récupéré depuis le serveur.');
 form('report-answer',(f,who)=>rpc('ri_admin_repondre_signalement',{p_id:field(f,'id').value,p_reponse:field(f,'reponse').value.trim(),p_type:field(f,'type').value},who));
 form('correction-form',(f,who)=>rpc('ri_admin_publier_correction',{p_qid:field(f,'qid').value.trim(),p_c:JSON.parse(field(f,'correction').value)},who));
 $('cancel-correction').onclick=async()=>{const who=owner,qid=field($('correction-form'),'qid').value.trim();if(!qid||!confirm('Annuler la correction de '+qid+' pour tous les élèves ?'))return;try{await rpc('ri_admin_annuler_correction',{p_qid:qid},who);text('status','Annulation enregistrée.');}catch(e){if(cloud.uid()===who)text('status',e.message);}};
 $('accounts-button').onclick=async()=>{const who=owner;try{const offset=Math.max(0,Math.floor(+$('accounts-offset').value||0));const list=await get('ri_profiles?select=user_id,prenom,nom,statut,premium_fin,created_at&order=created_at.desc&limit=50&offset='+offset,who);if(cloud.uid()!==who)return;rows('accounts',list,p=>[p.prenom,p.nom].filter(Boolean).join(' ')+' · '+p.user_id+'\n'+p.statut+' · '+(p.premium_fin?'Premium jusqu’au '+new Date(p.premium_fin).toLocaleString('fr-FR'):'Sans échéance Premium'));}catch(e){if(cloud.uid()===who)text('status',e.message);}};
 $('results-button').onclick=async()=>{const who=owner;try{const data=await rpc('ri_admin_resultats_composition',{p_id:$('results-select').value,p_offset:+$('results-offset').value,p_limite:50},who);if(cloud.uid()!==who)return;rows('results',data.copies,c=>c.nom+' · tentative '+c.numero+' · '+(c.note===null?'non remise':c.note+'/20')+'\n'+c.user_id);text('status',data.total+' tentative(s) au total.');}catch(e){if(cloud.uid()===who)text('status',e.message);}};
 $('close-composition').onclick=async()=>{const who=owner;if(!confirm('Clôturer immédiatement cette composition ?'))return;try{await rpc('ri_admin_fermer_composition',{p_id:$('results-select').value},who);await load();}catch(e){if(cloud.uid()===who)text('status',e.message);}};
 $('refresh').onclick=load;$('logout').onclick=()=>window.RIAuth.signOut();
 window.addEventListener('ri-auth-session',()=>{clear();if(cloud.uid())load();});
 window.RIAuth.whenVerified(load);
})();
