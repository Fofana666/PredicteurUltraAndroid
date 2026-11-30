-- Essai unique par compte Gmail confirmé : sept jours à partir de confirmation.
-- Aucun paiement déclaré ne vaut validation. Pas de prolongation au rechargement.
-- Les fichiers statiques publics de GitHub Pages ne sont PAS privatisés ici.
begin;
create table if not exists ri_private.essais (
 user_id uuid primary key references auth.users(id) on delete cascade,
 debut_at timestamptz not null,
 fin_at timestamptz not null,
 check(fin_at=debut_at+interval '7 days')
);
alter table ri_private.essais enable row level security;
revoke all on ri_private.essais from public,anon,authenticated;

create or replace function ri_private.initialiser_essai()
returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.email_confirmed_at is not null and not coalesce(new.is_anonymous,false)
  and new.email ~* '^[a-z0-9][a-z0-9._+\-]*@gmail[.]com$' then
  insert into ri_private.essais(user_id,debut_at,fin_at)
   values(new.id,new.email_confirmed_at,new.email_confirmed_at+interval '7 days') on conflict do nothing;
 end if;
 return new;
end; $$;
revoke all on function ri_private.initialiser_essai() from public,anon,authenticated;
drop trigger if exists ri_essai_confirme on auth.users;
create trigger ri_essai_confirme after insert or update of email,email_confirmed_at,is_anonymous on auth.users
 for each row execute function ri_private.initialiser_essai();
insert into ri_private.essais(user_id,debut_at,fin_at)
 select id,email_confirmed_at,email_confirmed_at+interval '7 days' from auth.users
 where email_confirmed_at is not null and not coalesce(is_anonymous,false)
 and email ~* '^[a-z0-9][a-z0-9._+\-]*@gmail[.]com$' on conflict do nothing;

create or replace function public.mon_statut()
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=ri_private.require_user(); result jsonb; trial_end timestamptz; paid_end timestamptz;
 admin boolean; server_now timestamptz:=clock_timestamp();
begin
 insert into public.ri_profiles(user_id) values(uid) on conflict do nothing;
 insert into ri_private.essais(user_id,debut_at,fin_at)
  select id,email_confirmed_at,email_confirmed_at+interval '7 days' from auth.users where id=uid
  on conflict do nothing;
 select fin_at into trial_end from ri_private.essais where user_id=uid;
 select premium_fin into paid_end from public.ri_profiles where user_id=uid;
 admin:=public.ri_is_admin();
 select jsonb_build_object('statut',p.statut,'prenom',p.prenom,'nom',p.nom,
  'filiere',p.filiere,'annee',p.annee,'premium_fin',p.premium_fin,
  'role',case when admin then 'admin' else 'eleve' end,
  'protocole_acces','essai-7j-v1','maintenant',server_now,'essai_fin',trial_end,
  'acces',admin or coalesce(paid_end>server_now,false) or coalesce(trial_end>server_now,false),
  'acces_type',case when admin then 'admin' when paid_end>server_now then 'premium'
   when trial_end>server_now then 'essai' else 'expire' end,
  'acces_fin',case when admin then null else greatest(trial_end,paid_end) end)
 into result from public.ri_profiles p where p.user_id=uid;
 return result;
end; $$;
revoke all on function public.mon_statut() from public,anon,authenticated;
grant execute on function public.mon_statut() to authenticated;

create or replace function ri_private.require_acces()
returns void language plpgsql security definer set search_path='' as $$
begin
 if (public.mon_statut()->>'acces') is distinct from 'true' then
  raise exception 'Essai termine : abonnement valide par administrateur requis' using errcode='42501';
 end if;
end; $$;
revoke all on function ri_private.require_acces() from public,anon,authenticated;

-- Conserve les implémentations métier vérifiées, derrière un contrôle serveur.
do $$
declare sig text;
begin
 foreach sig in array array['corrections_depuis(timestamp with time zone)',
  'compo_lire(text,text)','compo_demarrer(text,text,text)','compo_remettre(uuid,jsonb)'] loop
  if to_regprocedure('ri_private.'||sig) is null then
   execute 'alter function public.'||sig||' set schema ri_private';
  end if;
  execute 'revoke all on function ri_private.'||sig||' from public,anon,authenticated';
 end loop;
end; $$;
create or replace function public.corrections_depuis(p_t timestamptz default null)
returns jsonb language plpgsql security definer set search_path='' as $$
begin perform ri_private.require_acces(); return ri_private.corrections_depuis(p_t); end; $$;
create or replace function public.corrections_actives()
returns jsonb language plpgsql security definer set search_path='' as $$
begin perform ri_private.require_acces(); return ri_private.corrections_depuis(null)->'a'; end; $$;
create or replace function public.compo_lire(p_code text,p_appareil text)
returns jsonb language plpgsql security definer set search_path='' as $$
begin perform ri_private.require_acces(); return ri_private.compo_lire(p_code,p_appareil); end; $$;
create or replace function public.compo_demarrer(p_code text,p_appareil text,p_nom text)
returns jsonb language plpgsql security definer set search_path='' as $$
begin perform ri_private.require_acces(); return ri_private.compo_demarrer(p_code,p_appareil,p_nom); end; $$;
create or replace function public.compo_remettre(p_tentative uuid,p_reponses jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
begin perform ri_private.require_acces(); return ri_private.compo_remettre(p_tentative,p_reponses); end; $$;
revoke all on function public.corrections_depuis(timestamptz),public.corrections_actives(),
 public.compo_lire(text,text),public.compo_demarrer(text,text,text),public.compo_remettre(uuid,jsonb) from public,anon,authenticated;
grant execute on function public.corrections_depuis(timestamptz),public.corrections_actives(),
 public.compo_lire(text,text),public.compo_demarrer(text,text,text),public.compo_remettre(uuid,jsonb) to authenticated;

-- Fini l'accès gratuit par défaut/promotion globale ; les essais sont individuels.
update public.app_settings set valeur=(valeur-'promo'-'questions')||jsonb_build_object(
 'defaut','premium','version',8,'offres',jsonb_build_object('mode','standard'),
 'essai',jsonb_build_object('jours',7,'protocole','essai-7j-v1')) where cle='public.access';
notify pgrst,'reload schema';
commit;
