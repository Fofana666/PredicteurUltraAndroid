-- NOUVELLE IMPLÉMENTATION, pas une restauration du serveur d'origine.
-- Lot 1 : comptes, deux appareils maximum et réglages publics.
-- Cible : nouveau projet Supabase. Ne pas publier le portail complet sur ce seul lot.
-- Ne crée aucun administrateur, offre ou droit Premium automatiquement.
begin;

create schema if not exists ri_private;
revoke all on schema ri_private from public, anon, authenticated;

create table if not exists public.ri_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  prenom text not null default '' check (length(prenom) <= 80),
  nom text not null default '' check (length(nom) <= 120),
  filiere text not null default '' check (length(filiere) <= 80),
  annee text not null default '' check (length(annee) <= 40),
  programme text check (length(programme) <= 120),
  statut text not null default 'actif' check (statut in ('actif', 'bloque')),
  premium_fin timestamptz,
  quiz_declares bigint not null default 0 check (quiz_declares >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists ri_private.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.ri_devices (
  user_id uuid not null references public.ri_profiles(user_id) on delete cascade,
  appareil text not null check (length(appareil) between 1 and 160),
  nom text not null default '' check (length(nom) <= 80),
  last_seen_at timestamptz not null default now(),
  primary key(user_id, appareil)
);
create table if not exists public.access_rules (
  cle text primary key check (length(cle) between 1 and 300),
  acces text not null check (acces in ('gratuit', 'premium', 'masque')),
  quota_gratuit integer check (quota_gratuit between 0 and 100000)
);
create table if not exists public.app_settings (
  cle text primary key check (length(cle) between 1 and 120),
  valeur jsonb not null check (jsonb_typeof(valeur) = 'object' and octet_length(valeur::text) <= 200000)
);
create table if not exists public.plans (
  id text primary key check (length(id) between 1 and 80),
  nom text not null check (length(nom) between 1 and 120),
  jours integer not null check (jours between 1 and 3660),
  prix_xof integer not null check (prix_xof between 1 and 10000000),
  actif boolean not null default false
);
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  titre text not null check (length(titre) between 1 and 160),
  texte text not null check (length(texte) <= 5000),
  couleur text not null default '#12643f' check (couleur ~ '^#[a-fA-F0-9]{6}$'),
  cible text not null default 'tous' check (length(cible) between 1 and 2000),
  du date not null default current_date,
  au date not null default current_date check (au >= du),
  position text not null default 'haut' check (position in ('haut','bas','bas_bouton'))
);
create table if not exists ri_private.audit (
  id bigint generated always as identity primary key,
  actor uuid not null,
  action text not null,
  target text not null,
  created_at timestamptz not null default now()
);

-- Auth vérifié dans auth.users, jamais dans les métadonnées modifiables par l'élève.
create or replace function ri_private.require_user()
returns uuid language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if not exists (
    select 1 from auth.users u where u.id = uid
      and u.email ~* '^[a-z0-9][a-z0-9._+\-]*@gmail[.]com$'
      and u.email_confirmed_at is not null
      and not coalesce(u.is_anonymous, false)
  ) then
    raise exception 'Compte Gmail confirme requis' using errcode = '42501';
  end if;
  if exists (select 1 from public.ri_profiles p where p.user_id = uid and p.statut = 'bloque') then
    raise exception 'Compte bloque' using errcode = '42501';
  end if;
  return uid;
end;
$$;
create or replace function public.ri_is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from ri_private.admins a join auth.users u on u.id = a.user_id
    where a.user_id = auth.uid()
      and u.email ~* '^[a-z0-9][a-z0-9._+\-]*@gmail[.]com$'
      and u.email_confirmed_at is not null and not coalesce(u.is_anonymous, false)
      and not exists (select 1 from public.ri_profiles p where p.user_id=u.id and p.statut='bloque')
  );
$$;
create or replace function ri_private.require_admin()
returns uuid language plpgsql stable security definer set search_path = '' as $$
declare uid uuid;
begin
  uid := ri_private.require_user();
  if not public.ri_is_admin() then
    raise exception 'Administrateur requis' using errcode = '42501';
  end if;
  return uid;
end;
$$;

create or replace function public.enregistrer_appareil(p_appareil text, p_nom text default '')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare uid uuid := ri_private.require_user();
begin
  if p_appareil is null or length(trim(p_appareil)) not between 1 and 160 then
    raise exception 'Appareil invalide' using errcode = '22023';
  end if;
  insert into public.ri_profiles(user_id) values(uid) on conflict do nothing;
  -- Sérialise les inscriptions d'appareils d'un compte pour éviter le dépassement concurrent.
  perform 1 from public.ri_profiles where user_id=uid for update;
  if not exists(select 1 from public.ri_devices where user_id=uid and appareil=p_appareil)
     and (select count(*) from public.ri_devices where user_id=uid) >= 2 then
    return jsonb_build_object('ok',false,'raison','appareils');
  end if;
  insert into public.ri_devices(user_id,appareil,nom) values(uid,p_appareil,left(coalesce(p_nom,''),80))
    on conflict(user_id,appareil) do update set nom=excluded.nom,last_seen_at=now();
  return jsonb_build_object('ok',true);
end;
$$;
create or replace function public.maj_mon_profil(
  p_prenom text default '', p_nom text default '', p_filiere text default '',
  p_annee text default '', p_programme text default null
)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare uid uuid := ri_private.require_user();
begin
  insert into public.ri_profiles(user_id,prenom,nom,filiere,annee,programme)
    values(uid,trim(coalesce(p_prenom,'')),trim(coalesce(p_nom,'')),
      trim(coalesce(p_filiere,'')),trim(coalesce(p_annee,'')),p_programme)
    on conflict(user_id) do update set prenom=excluded.prenom,nom=excluded.nom,
      filiere=excluded.filiere,annee=excluded.annee,programme=excluded.programme,updated_at=now();
  return jsonb_build_object('ok',true);
end;
$$;
create or replace function public.mon_statut()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare uid uuid := ri_private.require_user(); result jsonb;
begin
  insert into public.ri_profiles(user_id) values(uid) on conflict do nothing;
  select jsonb_build_object('statut',p.statut,'prenom',p.prenom,'nom',p.nom,
    'filiere',p.filiere,'annee',p.annee,'premium_fin',p.premium_fin,
    'role',case when public.ri_is_admin() then 'admin' else 'eleve' end)
    into result from public.ri_profiles p where p.user_id=uid;
  return result;
end;
$$;
create or replace function public.mon_activite(p_quiz integer default 1)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare uid uuid := ri_private.require_user();
begin
  if p_quiz is null or p_quiz not between 0 and 1 then
    raise exception 'Compteur invalide' using errcode='22023';
  end if;
  -- Compteur déclaratif, ne constitue jamais une preuve de paiement ni de réussite.
  insert into public.ri_profiles(user_id,quiz_declares) values(uid,p_quiz)
    on conflict(user_id) do update set quiz_declares=ri_profiles.quiz_declares+p_quiz,updated_at=now();
  return jsonb_build_object('ok',true);
end;
$$;

-- Administration nouvelle : endpoints distincts du tableau de bord tiers.
-- Les noms/arguments ne prétendent pas reproduire un serveur dont le SQL est absent.
create or replace function public.ri_admin_compte(p_user_id uuid, p_statut text, p_premium_fin timestamptz)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare actor uuid := ri_private.require_admin();
begin
  if p_user_id is null or p_statut is null or p_statut not in ('actif','bloque') then
    raise exception 'Compte invalide' using errcode='22023';
  end if;
  if p_user_id=actor and p_statut='bloque' then
    raise exception 'Auto-blocage interdit' using errcode='22023';
  end if;
  if not exists(select 1 from auth.users u where u.id=p_user_id
    and u.email ~* '^[a-z0-9][a-z0-9._+\-]*@gmail[.]com$'
    and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,false)) then
    raise exception 'Destinataire Gmail confirme requis' using errcode='22023';
  end if;
  insert into public.ri_profiles(user_id,statut,premium_fin) values(p_user_id,p_statut,p_premium_fin)
    on conflict(user_id) do update set statut=excluded.statut,premium_fin=excluded.premium_fin,updated_at=now();
  insert into ri_private.audit(actor,action,target) values(actor,'compte',p_user_id::text);
  return jsonb_build_object('ok',true);
end;
$$;
create or replace function public.ri_admin_retirer_appareil(p_user_id uuid, p_appareil text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare actor uuid := ri_private.require_admin(); removed integer;
begin
  delete from public.ri_devices where user_id=p_user_id and appareil=p_appareil;
  get diagnostics removed = row_count;
  insert into ri_private.audit(actor,action,target) values(actor,'retirer_appareil',p_user_id::text);
  return jsonb_build_object('ok',removed > 0);
end;
$$;

-- RLS : aucune écriture directe des élèves sur leurs droits, profils ou appareils.
alter table public.ri_profiles enable row level security;
alter table public.ri_devices enable row level security;
alter table public.access_rules enable row level security;
alter table public.app_settings enable row level security;
alter table public.plans enable row level security;
alter table public.announcements enable row level security;
alter table ri_private.admins enable row level security;
alter table ri_private.audit enable row level security;
revoke all on ri_private.admins,ri_private.audit from public,anon,authenticated;

revoke all on public.ri_profiles,public.ri_devices,public.access_rules,
  public.app_settings,public.plans,public.announcements from public,anon,authenticated;
grant select on public.ri_profiles,public.ri_devices to authenticated;
grant select on public.access_rules,public.app_settings,public.plans,public.announcements to anon,authenticated;
grant insert,update,delete on public.access_rules,public.app_settings,public.plans,public.announcements to authenticated;

drop policy if exists ri_profile_read on public.ri_profiles;
create policy ri_profile_read on public.ri_profiles for select to authenticated
  using(user_id=auth.uid() or public.ri_is_admin());
drop policy if exists ri_device_read on public.ri_devices;
create policy ri_device_read on public.ri_devices for select to authenticated
  using(user_id=auth.uid() or public.ri_is_admin());
drop policy if exists ri_rules_read on public.access_rules;
create policy ri_rules_read on public.access_rules for select to anon,authenticated using(true);
drop policy if exists ri_settings_read on public.app_settings;
create policy ri_settings_read on public.app_settings for select to anon,authenticated
  using(cle in ('public.access','public.paiement'));
drop policy if exists ri_plans_read on public.plans;
create policy ri_plans_read on public.plans for select to anon,authenticated using(actif);
drop policy if exists ri_announcements_read on public.announcements;
-- Les annonces ciblées contiennent des destinataires : pas d'accès public direct.
-- Une vue/RPC de filtrage par destinataire sera nécessaire avant de les utiliser.
create policy ri_announcements_read on public.announcements for select to anon,authenticated
  using(cible='tous' and current_date between du and au);

drop policy if exists ri_rules_admin on public.access_rules;
create policy ri_rules_admin on public.access_rules for all to authenticated
  using(public.ri_is_admin()) with check(public.ri_is_admin());
drop policy if exists ri_settings_admin on public.app_settings;
create policy ri_settings_admin on public.app_settings for all to authenticated
  using(public.ri_is_admin()) with check(public.ri_is_admin());
drop policy if exists ri_plans_admin on public.plans;
create policy ri_plans_admin on public.plans for all to authenticated
  using(public.ri_is_admin()) with check(public.ri_is_admin());
drop policy if exists ri_announcements_admin on public.announcements;
create policy ri_announcements_admin on public.announcements for all to authenticated
  using(public.ri_is_admin()) with check(public.ri_is_admin());

revoke all on function ri_private.require_user(),ri_private.require_admin() from public,anon,authenticated;
revoke all on function public.ri_is_admin(),public.enregistrer_appareil(text,text),
  public.maj_mon_profil(text,text,text,text,text),public.mon_statut(),public.mon_activite(integer),
  public.ri_admin_compte(uuid,text,timestamptz),public.ri_admin_retirer_appareil(uuid,text)
  from public,anon,authenticated;
grant execute on function public.ri_is_admin(),public.enregistrer_appareil(text,text),
  public.maj_mon_profil(text,text,text,text,text),public.mon_statut(),public.mon_activite(integer),
  public.ri_admin_compte(uuid,text,timestamptz),public.ri_admin_retirer_appareil(uuid,text)
  to authenticated;

-- Conserver les réglages existants en cas de réexécution. Aucun numéro marchand
-- ni offre payante inventé ; l'activation du paiement attend son propre lot.
insert into public.app_settings(cle,valeur) values
 ('public.access','{"defaut":"gratuit","version":1}'::jsonb),
 ('public.paiement','{"visible":false,"actif":false,"wave_auto":false}'::jsonb)
 on conflict do nothing;

commit;
