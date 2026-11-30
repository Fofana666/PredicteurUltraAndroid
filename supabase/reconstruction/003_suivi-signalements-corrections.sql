-- Reconstruction indépendante, lot 3. Dépend des lots 001 et 002.
-- Pas de reprise de données privées. Le socle corrections.json doit être importé
-- avec l'outil fourni avant d'ouvrir les RPC de corrections aux élèves.
begin;

create table if not exists ri_private.ingestion_limits (
  user_id uuid not null references auth.users(id) on delete cascade,
  genre text not null,
  fenetre timestamptz not null,
  n integer not null check(n>0),
  primary key(user_id,genre,fenetre)
);
alter table ri_private.ingestion_limits enable row level security;
revoke all on ri_private.ingestion_limits from public,anon,authenticated;
create or replace function ri_private.consume(p_genre text,p_max integer,p_secondes integer)
returns void language plpgsql security definer set search_path='' as $$
declare uid uuid:=ri_private.require_user(); slot timestamptz; consumed integer;
begin
  slot:=to_timestamp(floor(extract(epoch from now())/p_secondes)*p_secondes);
  insert into ri_private.ingestion_limits(user_id,genre,fenetre,n) values(uid,p_genre,slot,1)
    on conflict(user_id,genre,fenetre) do update set n=ingestion_limits.n+1
      where ingestion_limits.n<p_max returning n into consumed;
  if consumed is null then raise exception 'Limite de demandes atteinte' using errcode='P0001'; end if;
end;
$$;
revoke all on function ri_private.consume(text,integer,integer) from public,anon,authenticated;

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  nom text not null check(length(nom) between 1 and 80),
  appareil text not null check(length(appareil) between 1 and 160),
  props jsonb not null default '{}' check(jsonb_typeof(props)='object' and octet_length(props::text)<=24000),
  created_at timestamptz not null default now(),
  received_at timestamptz not null default now()
);
create index if not exists ri_events_user_date on public.events(user_id,received_at desc);
create table if not exists public.ri_presence (
  user_id uuid not null references public.ri_profiles(user_id) on delete cascade,
  appareil text not null check(length(appareil) between 1 and 160),
  nom text not null default '', fil text, filiere text, niv text,
  last_seen_at timestamptz not null default now(),
  primary key(user_id,appareil)
);
create table if not exists public.ri_installations (
  user_id uuid not null references public.ri_profiles(user_id) on delete cascade,
  appareil text not null check(length(appareil) between 1 and 160),
  mode text not null check(mode in ('icone','navigateur')),
  installe boolean,
  plateforme text not null check(plateforme in ('android','ios','autre')),
  updated_at timestamptz not null default now(),
  primary key(user_id,appareil)
);
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  mat text not null check(length(mat) between 1 and 80),
  qid text not null check(length(qid) between 1 and 120),
  question text not null check(length(question)<=2000),
  message text not null check(length(message) between 1 and 1200),
  appareil text not null check(length(appareil) between 1 and 160),
  eleve text not null default '' check(length(eleve)<=120),
  photo text check(length(photo)<=300),
  statut text not null default 'nouveau' check(statut in ('nouveau','en_cours','traite')),
  note text not null default '' check(length(note)<=2000),
  reponse text check(length(reponse)<=5000),
  type text check(type in ('eclaircissement','corrigee')),
  reponse_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists ri_reports_user_date on public.reports(user_id,created_at desc);

create or replace function ri_private.ingest_event()
returns trigger language plpgsql security definer set search_path='' as $$
declare uid uuid:=ri_private.require_user();
begin
  if new.user_id is not null and new.user_id<>uid then
    raise exception 'Proprietaire invalide' using errcode='42501';
  end if;
  perform ri_private.consume('events-minute',100,60);
  perform ri_private.consume('events-hour',1000,3600);
  new.user_id:=uid;
  new.created_at:=least(greatest(coalesce(new.created_at,now()),now()-interval '30 days'),now());
  new.received_at:=now();
  return new;
end;
$$;
create or replace function ri_private.ingest_report()
returns trigger language plpgsql security definer set search_path='' as $$
declare uid uuid:=ri_private.require_user();
begin
  if new.user_id is not null and new.user_id<>uid then
    raise exception 'Proprietaire invalide' using errcode='42501';
  end if;
  if new.statut is distinct from 'nouveau' or coalesce(new.note,'')<>''
    or new.reponse is not null or new.reponse_at is not null or new.type is not null then
    raise exception 'Champs reserves a administration' using errcode='42501';
  end if;
  perform ri_private.consume('reports-hour',5,3600);
  perform ri_private.consume('reports-day',20,86400);
  new.user_id:=uid; new.created_at:=now(); new.note:='';
  new.photo:=nullif(trim(new.photo),'');
  if new.photo is not null then
    if new.photo !~ ('^'||uid::text||'/[0-9]{4}-[0-9]{2}/[a-z0-9-]{12,80}[.]jpg$') then
      raise exception 'Photo privee invalide' using errcode='42501';
    end if;
    -- Le lot Storage doit être installé pour les photos. Aucune URL externe,
    -- clé d'un autre compte ni référence à un fichier absent n'est acceptée.
    if not exists(select 1 from storage.objects o where o.bucket_id='signalements' and o.name=new.photo) then
      raise exception 'Photo absente du stockage prive' using errcode='22023';
    end if;
  end if;
  return new;
end;
$$;
revoke all on function ri_private.ingest_event(),ri_private.ingest_report() from public,anon,authenticated;
drop trigger if exists ri_ingest_event on public.events;
create trigger ri_ingest_event before insert on public.events for each row execute function ri_private.ingest_event();
drop trigger if exists ri_ingest_report on public.reports;
create trigger ri_ingest_report before insert on public.reports for each row execute function ri_private.ingest_report();

create or replace function public.ri_compte_verifie()
returns boolean language plpgsql stable security definer set search_path='' as $$
begin
  perform ri_private.require_user();
  return true;
end;
$$;
revoke all on function public.ri_compte_verifie() from public,anon,authenticated;
grant execute on function public.ri_compte_verifie() to authenticated;

alter table public.events enable row level security;
alter table public.reports enable row level security;
alter table public.ri_presence enable row level security;
alter table public.ri_installations enable row level security;
revoke all on public.events,public.reports,public.ri_presence,public.ri_installations from public,anon,authenticated;
grant select on public.events,public.reports,public.ri_presence,public.ri_installations to authenticated;
grant insert(nom,appareil,props,created_at,user_id) on public.events to authenticated;
grant insert(user_id,mat,qid,question,message,appareil,eleve,photo,statut,note,created_at) on public.reports to authenticated;
drop policy if exists ri_events_insert on public.events;
create policy ri_events_insert on public.events for insert to authenticated with check(user_id=auth.uid());
drop policy if exists ri_events_admin on public.events;
create policy ri_events_admin on public.events for select to authenticated using(public.ri_is_admin());
drop policy if exists ri_reports_insert on public.reports;
create policy ri_reports_insert on public.reports for insert to authenticated with check(user_id=auth.uid());
drop policy if exists ri_reports_read on public.reports;
create policy ri_reports_read on public.reports for select to authenticated using((user_id=auth.uid() and public.ri_compte_verifie()) or public.ri_is_admin());
drop policy if exists ri_presence_read on public.ri_presence;
create policy ri_presence_read on public.ri_presence for select to authenticated using((user_id=auth.uid() and public.ri_compte_verifie()) or public.ri_is_admin());
drop policy if exists ri_installations_read on public.ri_installations;
create policy ri_installations_read on public.ri_installations for select to authenticated using((user_id=auth.uid() and public.ri_compte_verifie()) or public.ri_is_admin());

create or replace function public.je_suis_la_tout(
 p_appareil text,p_nom text default '',p_fil text default '',p_filiere text default '',p_niv text default ''
)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=ri_private.require_user(); registered jsonb;
begin
  perform ri_private.consume('presence',12,60);
  registered:=public.enregistrer_appareil(p_appareil,'');
  if registered->>'ok'<>'true' then return registered; end if;
  insert into public.ri_presence(user_id,appareil,nom,fil,filiere,niv)
    values(uid,p_appareil,left(coalesce(p_nom,''),120),left(p_fil,80),left(p_filiere,80),left(p_niv,40))
    on conflict(user_id,appareil) do update set nom=excluded.nom,fil=excluded.fil,
      filiere=excluded.filiere,niv=excluded.niv,last_seen_at=now();
  return jsonb_build_object('ok',true);
end;
$$;
create or replace function public.je_suis_la(p_appareil text,p_filiere text default '',p_annee text default '')
returns jsonb language sql security definer set search_path='' as $$
  select public.je_suis_la_tout(p_appareil,'','',p_filiere,p_annee);
$$;
create or replace function public.je_suis_la_nom(p_appareil text,p_nom text default '',p_fil text default '',p_niv text default '')
returns jsonb language sql security definer set search_path='' as $$
  select public.je_suis_la_tout(p_appareil,p_nom,p_fil,p_fil,p_niv);
$$;
create or replace function public.app_installee(p_appareil text,p_mode text,p_installe boolean,p_plateforme text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=ri_private.require_user(); registered jsonb;
begin
  perform ri_private.consume('installations',6,60);
  registered:=public.enregistrer_appareil(p_appareil,'');
  if registered->>'ok'<>'true' then return registered; end if;
  insert into public.ri_installations(user_id,appareil,mode,installe,plateforme)
    values(uid,p_appareil,p_mode,p_installe,p_plateforme)
    on conflict(user_id,appareil) do update set mode=excluded.mode,installe=excluded.installe,
      plateforme=excluded.plateforme,updated_at=now();
  return jsonb_build_object('ok',true);
end;
$$;
create or replace function public.mes_reponses_signalements(p_appareil text default null)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare uid uuid:=ri_private.require_user(); result jsonb;
begin
  -- p_appareil conservé pour compatibilité, jamais utilisé comme autorisation.
  select coalesce(jsonb_agg(to_jsonb(r) order by r.reponse_at desc),'[]'::jsonb) into result
    from (select id,mat,qid,question,message,reponse,type,reponse_at from public.reports
      where user_id=uid and reponse is not null order by reponse_at desc limit 100) r;
  return result;
end;
$$;
create or replace function public.ri_admin_repondre_signalement(p_id uuid,p_reponse text,p_type text default 'eclaircissement')
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=ri_private.require_admin();
begin
  if p_reponse is null or length(trim(p_reponse)) not between 1 and 5000
    or p_type is null or p_type not in ('eclaircissement','corrigee') then
    raise exception 'Reponse invalide' using errcode='22023';
  end if;
  update public.reports set reponse=trim(p_reponse),type=p_type,reponse_at=clock_timestamp(),statut='traite' where id=p_id;
  if not found then raise exception 'Signalement introuvable' using errcode='22023'; end if;
  insert into ri_private.audit(actor,action,target) values(actor,'reponse_signalement',p_id::text);
  return jsonb_build_object('ok',true);
end;
$$;
create or replace function public.ri_admin_statistiques()
returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
  perform ri_private.require_admin();
  return jsonb_build_object(
   'comptes',(select count(*) from public.ri_profiles),
   'presents_5_minutes',(select count(distinct user_id) from public.ri_presence where last_seen_at>now()-interval '5 minutes'),
   'installations_declarees',(select count(*) from public.ri_installations where installe or mode='icone'),
   'evenements_recus_24h',(select count(*) from public.events where received_at>now()-interval '24 hours'),
   'signalements_a_traiter',(select count(*) from public.reports where statut<>'traite'),
   'paiements_a_verifier',(select count(*) from public.ri_payments where statut='a_verifier')
  );
end;
$$;

-- Choix déclarés : une première réponse par compte et question, pas un score
-- certifié. Ni « k » ni « c » fournis par le navigateur n'accordent de droits.
create table if not exists public.ri_choix_declares (
  user_id uuid not null references auth.users(id) on delete cascade,
  qid text not null check(length(qid) between 1 and 120),
  choix text not null check(choix ~ '^([A-H]{1,8}|[VF])$'),
  cle_declaree text not null check(cle_declaree ~ '^([A-H]{1,8}|[VF])$'),
  created_at timestamptz not null default now(),
  primary key(user_id,qid)
);
alter table public.ri_choix_declares enable row level security;
revoke all on public.ri_choix_declares from public,anon,authenticated;
grant select on public.ri_choix_declares to authenticated;
drop policy if exists ri_choix_admin on public.ri_choix_declares;
create policy ri_choix_admin on public.ri_choix_declares for select to authenticated using(public.ri_is_admin());
create or replace function public.noter_choix(p_lot jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=ri_private.require_user(); item jsonb; added integer:=0; n integer;
begin
  if p_lot is null or jsonb_typeof(p_lot)<>'array' then
    raise exception 'Lot de choix invalide' using errcode='22023';
  end if;
  if jsonb_array_length(p_lot) not between 1 and 200 then
    raise exception 'Lot de choix invalide' using errcode='22023';
  end if;
  perform ri_private.consume('choix-minute',5,60);
  perform ri_private.consume('choix-hour',30,3600);
  for item in select value from jsonb_array_elements(p_lot) loop
    if jsonb_typeof(item)<>'object' or item->>'q' is null or item->>'c' is null or item->>'k' is null then
      raise exception 'Choix incomplet' using errcode='22023';
    end if;
    insert into public.ri_choix_declares(user_id,qid,choix,cle_declaree)
      values(uid,item->>'q',item->>'c',item->>'k') on conflict(user_id,qid) do nothing;
    get diagnostics n=row_count; added:=added+n;
  end loop;
  return jsonb_build_object('ok',true,'ajoutes',added);
end;
$$;
revoke all on function public.noter_choix(jsonb) from public,anon,authenticated;
grant execute on function public.noter_choix(jsonb) to authenticated;

-- Corrections : le socle n'est pas remplacé par une liste vide lors d'une
-- installation neuve. API fermée jusqu'à import explicite et transactionnel.
create table if not exists public.ri_corrections (
  id bigint generated by default as identity primary key,
  qid text not null unique check(length(qid) between 1 and 120),
  c jsonb not null check(jsonb_typeof(c)='object' and octet_length(c::text)<=150000),
  actif boolean not null default true,
  t timestamptz not null default clock_timestamp()
);
create table if not exists ri_private.corrections_state (
  singleton boolean primary key default true check(singleton),
  ready boolean not null default false,
  last_change timestamptz not null default clock_timestamp(),
  socle_sha256 text
);
insert into ri_private.corrections_state(singleton) values(true) on conflict do nothing;
alter table public.ri_corrections enable row level security;
alter table ri_private.corrections_state enable row level security;
revoke all on public.ri_corrections,ri_private.corrections_state from public,anon,authenticated;
grant select on public.ri_corrections to authenticated;
drop policy if exists ri_corrections_admin on public.ri_corrections;
create policy ri_corrections_admin on public.ri_corrections for select to authenticated using(public.ri_is_admin());

create or replace function public.corrections_depuis(p_t timestamptz default null)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare state ri_private.corrections_state%rowtype; full_list boolean; result jsonb;
begin
  perform ri_private.require_user();
  select * into state from ri_private.corrections_state where singleton;
  if not state.ready then raise exception 'Socle de corrections non importe' using errcode='55000'; end if;
  full_list:=p_t is null or p_t>state.last_change;
  select jsonb_build_object('t',state.last_change,
    'n',(select count(*) from public.ri_corrections where actif),
    'a',coalesce((select jsonb_agg(jsonb_build_object('id',c.id,'qid',c.qid,'c',c.c,'t',c.t) order by c.id)
      from public.ri_corrections c where c.actif and (full_list or c.t>p_t)),'[]'::jsonb),
    'r',coalesce((select jsonb_agg(qid order by qid) from public.ri_corrections
      where not actif and p_t is not null and (full_list or t>p_t)),'[]'::jsonb)) into result;
  return result;
end;
$$;
create or replace function public.corrections_actives()
returns jsonb language sql stable security definer set search_path='' as $$
  select public.corrections_depuis(null)->'a';
$$;
create or replace function public.ri_admin_publier_correction(p_qid text,p_c jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=ri_private.require_admin(); changed timestamptz; key text; correction_id bigint;
begin
  if p_qid is null or length(p_qid) not between 1 and 120 or p_c is null or jsonb_typeof(p_c)<>'object' then
    raise exception 'Correction invalide' using errcode='22023';
  end if;
  for key in select jsonb_object_keys(p_c) loop
    if key<>all(array['a','acc','am','o','off','q','r','s','t','titre','v','x','xi']) then
      raise exception 'Champ de correction interdit' using errcode='22023';
    end if;
  end loop;
  select greatest(clock_timestamp(),last_change+interval '1 microsecond') into changed
    from ri_private.corrections_state where singleton and ready for update;
  if not found then raise exception 'Socle de corrections non importe' using errcode='55000'; end if;
  insert into public.ri_corrections(qid,c,actif,t) values(p_qid,p_c,true,changed)
    on conflict(qid) do update set c=excluded.c,actif=true,t=excluded.t returning id into correction_id;
  update ri_private.corrections_state set last_change=changed where singleton;
  insert into ri_private.audit(actor,action,target) values(actor,'correction_publiee',p_qid);
  return jsonb_build_object('ok',true,'id',correction_id,'t',changed);
end;
$$;
create or replace function public.ri_admin_annuler_correction(p_qid text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=ri_private.require_admin(); changed timestamptz;
begin
  select greatest(clock_timestamp(),last_change+interval '1 microsecond') into changed
    from ri_private.corrections_state where singleton and ready for update;
  if not found then raise exception 'Socle de corrections non importe' using errcode='55000'; end if;
  update public.ri_corrections set actif=false,t=changed where qid=p_qid;
  if not found then raise exception 'Correction introuvable' using errcode='22023'; end if;
  update ri_private.corrections_state set last_change=changed where singleton;
  insert into ri_private.audit(actor,action,target) values(actor,'correction_annulee',p_qid);
  return jsonb_build_object('ok',true,'t',changed);
end;
$$;

revoke all on function public.je_suis_la_tout(text,text,text,text,text),public.je_suis_la(text,text,text),
 public.je_suis_la_nom(text,text,text,text),public.app_installee(text,text,boolean,text),
 public.mes_reponses_signalements(text),public.ri_admin_repondre_signalement(uuid,text,text),
 public.ri_admin_statistiques(),public.corrections_depuis(timestamptz),public.corrections_actives(),
 public.ri_admin_publier_correction(text,jsonb),public.ri_admin_annuler_correction(text) from public,anon,authenticated;
grant execute on function public.je_suis_la_tout(text,text,text,text,text),public.je_suis_la(text,text,text),
 public.je_suis_la_nom(text,text,text,text),public.app_installee(text,text,boolean,text),
 public.mes_reponses_signalements(text),public.ri_admin_repondre_signalement(uuid,text,text),
 public.ri_admin_statistiques(),public.corrections_depuis(timestamptz),public.corrections_actives(),
 public.ri_admin_publier_correction(text,jsonb),public.ri_admin_annuler_correction(text) to authenticated;
commit;
