-- Lot 4 : politiques du Storage Supabase pour les photos des signalements.
-- Dépend du lot 001 et du schéma storage fourni par Supabase.
-- Ne crée pas un faux service Storage et ne copie aucune ancienne photo.
begin;
-- Les politiques permissives s'additionnent avec OR. Une politique tierce,
-- même destinée à un autre bucket, doit être revue au lieu d'être ignorée.
do $$ begin
 if exists(select 1 from pg_policies where schemaname='storage' and tablename='objects'
   and policyname not in ('ri_signalement_photo_insert','ri_signalement_photo_select','ri_signalement_photo_admin_delete')) then
  raise exception 'Politiques Storage existantes : revue requise avant installation';
 end if;
end $$;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('signalements','signalements',false,2097152,array['image/jpeg'])
on conflict(id) do update set public=false,file_size_limit=2097152,allowed_mime_types=array['image/jpeg'];

create or replace function public.ri_photo_a_moi(p_name text)
returns boolean language plpgsql stable security definer set search_path='' as $$
declare uid uuid:=ri_private.require_user();
begin
  return coalesce(p_name ~ ('^'||uid::text||'/[0-9]{4}-[0-9]{2}/[a-z0-9-]{12,80}[.]jpg$'),false);
end;
$$;
create or replace function public.ri_photo_depot_autorise(p_name text)
returns boolean language plpgsql stable security definer set search_path='' as $$
declare uid uuid:=ri_private.require_user();
begin
  return public.ri_photo_a_moi(p_name) and
    (select count(*) from storage.objects where bucket_id='signalements' and split_part(name,'/',1)=uid::text)<50;
end;
$$;
revoke all on function public.ri_photo_a_moi(text),public.ri_photo_depot_autorise(text) from public,anon,authenticated;
grant execute on function public.ri_photo_a_moi(text),public.ri_photo_depot_autorise(text) to authenticated;

drop policy if exists ri_signalement_photo_insert on storage.objects;
create policy ri_signalement_photo_insert on storage.objects for insert to authenticated
 with check(bucket_id='signalements' and public.ri_photo_depot_autorise(name));
drop policy if exists ri_signalement_photo_select on storage.objects;
create policy ri_signalement_photo_select on storage.objects for select to authenticated
 using(bucket_id='signalements' and (public.ri_photo_a_moi(name) or public.ri_is_admin()));
drop policy if exists ri_signalement_photo_admin_delete on storage.objects;
create policy ri_signalement_photo_admin_delete on storage.objects for delete to authenticated
 using(bucket_id='signalements' and public.ri_is_admin());
-- Pas d'UPDATE/upsert autorisé : une photo jointe ne peut pas être substituée.
-- Ne révoque pas les grants globaux storage.objects : les autres buckets du
-- projet gardent leurs permissions. Vérifier l'absence d'autres politiques
-- permissives visant ce bucket avant installation dans un projet non neuf.
commit;
