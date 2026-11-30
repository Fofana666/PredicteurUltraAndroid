-- État léger pour la page de vérification ; aucun compte, paiement ou donnée
-- personnelle d'un autre élève n'est retourné.
begin;
create or replace function public.ri_etat_services()
returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 perform ri_private.require_user();
 return jsonb_build_object('version',7,
  'corrections',(select count(*) from public.ri_corrections where actif),
  'socle_pret',(select ready from ri_private.corrections_state where singleton),
  'photos_privees',coalesce((select not public from storage.buckets where id='signalements'),false),
  'paiement_manuel_ouvert',coalesce((select (valeur->>'visible')::boolean and (valeur->>'actif')::boolean from public.app_settings where cle='public.paiement'),false),
  'compositions','serveur-v1');
end;
$$;
revoke all on function public.ri_etat_services() from public,anon,authenticated;
grant execute on function public.ri_etat_services() to authenticated;
commit;
