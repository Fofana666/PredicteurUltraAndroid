-- Configuration commerciale explicitement confirmée par le propriétaire.
-- À exécuter sur le nouveau serveur déjà installé, après publication du client
-- affichant les deux comptes Wave. Idempotent ; aucun paiement/Premium créé.
-- Durées fixes : trois mois = 90 jours ; un an = 365 jours.
-- Les règles d'accès aux contenus (public.access) restent inchangées.
begin;
insert into public.plans(id,nom,jours,prix_xof,actif) values
 ('pass-3-mois','Abonnement 3 mois',90,5000,true),
 ('pass-annuel','Abonnement annuel',365,10000,true)
on conflict(id) do update set nom=excluded.nom,jours=excluded.jours,
 prix_xof=excluded.prix_xof,actif=excluded.actif;

insert into public.app_settings(cle,valeur) values('public.paiement',jsonb_build_object(
 'visible',true,'actif',true,'wave_auto',false,
 'numeros',jsonb_build_object('mtn','+2250574252584','orange','+2250778443038','wave','+2250574252584'),
 'wave_secondaire','+2250778443038',
 'consigne','Vérifie le numéro et le nom du destinataire dans ton application Mobile Money avant de valider. Un seul versement est nécessaire. Après paiement, déclare ton versement pour contrôle manuel.'))
on conflict(cle) do update set valeur=coalesce(public.app_settings.valeur,'{}'::jsonb)||excluded.valeur;
commit;
