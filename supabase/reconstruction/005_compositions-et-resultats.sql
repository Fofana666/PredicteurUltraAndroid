-- Lot 5 : compositions authentifiées, tentatives et calcul des notes au serveur.
-- Dépend de 001 et 003. Le moteur doit utiliser demarrer/remettre, pas envoyer
-- un simple nombre de bonnes réponses. Aucun résultat historique n'est inventé.
begin;
create table if not exists public.ri_compositions (
 id uuid primary key default gen_random_uuid(),
 code text not null unique default upper(substr(replace(gen_random_uuid()::text,'-',''),1,12)) check(code ~ '^[A-F0-9]{12}$'),
 titre text not null check(length(titre) between 1 and 160),
 mid text not null check(length(mid) between 1 and 80),
 k integer not null check(k between 0 and 100000),
 sujet_titre text not null check(length(sujet_titre) between 1 and 300),
 mode text not null default 'gratuit' check(mode in ('gratuit','reponses','normal')),
 chrono_min integer not null check(chrono_min between 1 and 240),
 date_limite timestamptz not null,
 max_essais integer not null default 1 check(max_essais between 1 and 100),
 qids jsonb not null check(jsonb_typeof(qids)='array' and jsonb_array_length(qids) between 1 and 500),
 fermee boolean not null default false,
 created_by uuid not null references auth.users(id),
 created_at timestamptz not null default now()
);
create table if not exists ri_private.compo_baremes (
 compo_id uuid not null references public.ri_compositions(id) on delete cascade,
 qid text not null check(length(qid) between 1 and 120),
 cle text not null check(cle ~ '^([A-H]{1,8}|V)$'),
 primary key(compo_id,qid)
);
create table if not exists public.ri_compo_copies (
 id uuid primary key default gen_random_uuid(),
 compo_id uuid not null references public.ri_compositions(id),
 user_id uuid not null references public.ri_profiles(user_id),
 numero integer not null check(numero between 1 and 100),
 appareil text not null check(length(appareil) between 1 and 160),
 nom text not null check(length(nom) between 2 and 80),
 debut_at timestamptz not null,
 fin_autorisee timestamptz not null,
 remise_at timestamptz,
 reponses jsonb,
 bonnes integer,
 total integer not null check(total between 1 and 500),
 note numeric(4,1),
 unique(compo_id,user_id,numero),
 check(fin_autorisee>=debut_at),
 check((remise_at is null and reponses is null and bonnes is null and note is null) or
       (remise_at is not null and reponses is not null and jsonb_typeof(reponses)='object'
        and bonnes is not null and bonnes between 0 and total and note is not null and note between 0 and 20))
);
create index if not exists ri_compo_copies_user on public.ri_compo_copies(user_id,compo_id);
alter table public.ri_compositions enable row level security;
alter table public.ri_compo_copies enable row level security;
alter table ri_private.compo_baremes enable row level security;
revoke all on public.ri_compositions,public.ri_compo_copies,ri_private.compo_baremes from public,anon,authenticated;
grant select on public.ri_compositions,public.ri_compo_copies to authenticated;
drop policy if exists ri_compositions_admin on public.ri_compositions;
create policy ri_compositions_admin on public.ri_compositions for select to authenticated using(public.ri_is_admin());
drop policy if exists ri_copies_lecture on public.ri_compo_copies;
create policy ri_copies_lecture on public.ri_compo_copies for select to authenticated
 using((user_id=auth.uid() and public.ri_compte_verifie()) or public.ri_is_admin());

-- Normalise une réponse non ordonnée (CA -> AC). Pas de clé correcte fournie
-- par l'élève, ni de conversion hasardeuse d'un nombre/booléen JSON en réponse.
create or replace function ri_private.compo_choix(p_choix text,p_vide boolean default false)
returns text language plpgsql immutable set search_path='' as $$
declare result text; value text:=upper(trim(p_choix));
begin
 if p_vide and value='' then return ''; end if;
 if value is null or value !~ '^([A-H]{1,8}|V)$' then
  raise exception 'Choix de composition invalide' using errcode='22023';
 end if;
 select string_agg(distinct c,'' order by c) into result from unnest(string_to_array(value,null)) c;
 if length(result)<>length(value) then raise exception 'Choix repete' using errcode='22023'; end if;
 return result;
end;
$$;
revoke all on function ri_private.compo_choix(text,boolean) from public,anon,authenticated;

create or replace function public.ri_admin_creer_composition(
 p_titre text,p_mid text,p_k integer,p_sujet_titre text,p_questions jsonb,
 p_chrono_min integer,p_date_limite timestamptz,p_mode text default 'gratuit',p_max_essais integer default 1
)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=ri_private.require_admin(); comp public.ri_compositions%rowtype; item jsonb; ids jsonb;
begin
 if p_questions is null or jsonb_typeof(p_questions)<>'array' then
  raise exception 'Questions invalides' using errcode='22023';
 end if;
 if jsonb_array_length(p_questions) not between 1 and 500 or octet_length(p_questions::text)>150000
    or p_date_limite is null or p_date_limite<=clock_timestamp() then
  raise exception 'Questions ou date limite invalides' using errcode='22023';
 end if;
 for item in select value from jsonb_array_elements(p_questions) loop
  if jsonb_typeof(item)<>'object' or jsonb_typeof(item->'qid') is distinct from 'string'
     or jsonb_typeof(item->'cle') is distinct from 'string' then
   raise exception 'Question et bareme requis' using errcode='22023';
  end if;
 end loop;
 select jsonb_agg(value->'qid') into ids from jsonb_array_elements(p_questions);
 insert into public.ri_compositions(titre,mid,k,sujet_titre,mode,chrono_min,date_limite,max_essais,qids,created_by)
  values(trim(p_titre),p_mid,p_k,trim(p_sujet_titre),p_mode,p_chrono_min,p_date_limite,p_max_essais,ids,actor) returning * into comp;
 for item in select value from jsonb_array_elements(p_questions) loop
  insert into ri_private.compo_baremes(compo_id,qid,cle)
   values(comp.id,item->>'qid',ri_private.compo_choix(item->>'cle'));
 end loop;
 insert into ri_private.audit(actor,action,target) values(actor,'composition_creee',comp.id::text);
 return jsonb_build_object('ok',true,'id',comp.id,'code',comp.code);
end;
$$;
create or replace function public.ri_admin_fermer_composition(p_id uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=ri_private.require_admin();
begin
 update public.ri_compositions set fermee=true where id=p_id;
 if not found then raise exception 'Composition introuvable' using errcode='22023'; end if;
 insert into ri_private.audit(actor,action,target) values(actor,'composition_fermee',p_id::text);
 return jsonb_build_object('ok',true);
end;
$$;
create or replace function public.compo_lire(p_code text,p_appareil text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=ri_private.require_user(); comp public.ri_compositions%rowtype; essais integer; meilleure numeric;
begin
 perform ri_private.consume('compo-lecture',30,60);
 if p_code is null or length(p_code)>20 or p_appareil is null or length(p_appareil) not between 1 and 160 then
  raise exception 'Lien ou appareil invalide' using errcode='22023';
 end if;
 select * into comp from public.ri_compositions where code=upper(trim(p_code));
 if not found then return jsonb_build_object('ok',false,'raison','invalide'); end if;
 if comp.fermee or comp.date_limite<=clock_timestamp() then
  return jsonb_build_object('ok',false,'raison','terminee','titre',comp.titre);
 end if;
 select count(*),max(note) into essais,meilleure from public.ri_compo_copies where compo_id=comp.id and user_id=uid;
 return jsonb_build_object('ok',true,'code',comp.code,'titre',comp.titre,'mid',comp.mid,'k',comp.k,
  'sujet_titre',comp.sujet_titre,'mode',comp.mode,'chrono_min',comp.chrono_min,'date_limite',comp.date_limite,
  'maintenant',clock_timestamp(),'recompo',comp.max_essais>1,'essais',essais,'meilleure',meilleure,
  'deja',essais>=comp.max_essais and not exists(select 1 from public.ri_compo_copies
    where compo_id=comp.id and user_id=uid and remise_at is null and fin_autorisee>clock_timestamp()),
  'max_essais',comp.max_essais,'protocole','serveur-v1','qids',comp.qids);
end;
$$;
create or replace function public.compo_demarrer(p_code text,p_appareil text,p_nom text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=ri_private.require_user(); comp public.ri_compositions%rowtype;
 copy public.ri_compo_copies%rowtype; registered jsonb; tries integer; started timestamptz;
begin
 perform ri_private.consume('compo-demarrage',10,60);
 if p_code is null or length(p_code)>20 then raise exception 'Lien invalide' using errcode='22023'; end if;
 if p_nom is null or length(trim(p_nom)) not between 2 and 80 then
  raise exception 'Nom invalide' using errcode='22023';
 end if;
 registered:=public.enregistrer_appareil(p_appareil,'');
 if registered->>'ok'<>'true' then return registered; end if;
 -- Verrou du profil déjà acquis par enregistrer_appareil, puis de la compo.
 -- Tous les démarrages/remises/fermetures utilisent la même ligne de compo.
 select * into comp from public.ri_compositions where code=upper(trim(p_code)) for update;
 if not found then return jsonb_build_object('ok',false,'raison','invalide'); end if;
 started:=clock_timestamp();
 if comp.fermee or comp.date_limite<=started then return jsonb_build_object('ok',false,'raison','terminee'); end if;
 select * into copy from public.ri_compo_copies where compo_id=comp.id and user_id=uid
  and remise_at is null and fin_autorisee>started order by numero desc limit 1;
 if found then
  return jsonb_build_object('ok',true,'reprise',true,'tentative',copy.id,'fin_autorisee',copy.fin_autorisee,
   'debut_at',copy.debut_at,'qids',comp.qids,'maintenant',started);
 end if;
 select count(*) into tries from public.ri_compo_copies where compo_id=comp.id and user_id=uid;
 if tries>=comp.max_essais then return jsonb_build_object('ok',false,'raison','essais'); end if;
 insert into public.ri_compo_copies(compo_id,user_id,numero,appareil,nom,debut_at,fin_autorisee,total)
  values(comp.id,uid,tries+1,p_appareil,trim(p_nom),started,
   least(comp.date_limite,started+make_interval(mins=>comp.chrono_min)),jsonb_array_length(comp.qids)) returning * into copy;
 return jsonb_build_object('ok',true,'reprise',false,'tentative',copy.id,'fin_autorisee',copy.fin_autorisee,
  'debut_at',copy.debut_at,'qids',comp.qids,'maintenant',started);
end;
$$;
create or replace function public.compo_remettre(p_tentative uuid,p_reponses jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=ri_private.require_user(); comp public.ri_compositions%rowtype;
 copy public.ri_compo_copies%rowtype; comp_id uuid; item record; normalized jsonb:='{}'; correct integer; received timestamptz;
begin
 perform ri_private.consume('compo-remise',15,60);
 select compo_id into comp_id from public.ri_compo_copies where id=p_tentative and user_id=uid;
 if not found then raise exception 'Tentative introuvable' using errcode='42501'; end if;
 select * into comp from public.ri_compositions where id=comp_id for update;
 select * into copy from public.ri_compo_copies where id=p_tentative for update;
 -- Un rejeu ne modifie jamais la copie, même si de nouvelles réponses arrivent.
 if copy.remise_at is not null then
  return jsonb_build_object('ok',true,'deja',true,'bonnes',copy.bonnes,'total',copy.total,'note',copy.note,'remise_at',copy.remise_at,'calcul','serveur');
 end if;
 received:=clock_timestamp();
 if comp.fermee or received>copy.fin_autorisee or received>comp.date_limite then
  return jsonb_build_object('ok',false,'raison','terminee');
 end if;
 if p_reponses is null or jsonb_typeof(p_reponses)<>'object' or octet_length(p_reponses::text)>100000 then
  raise exception 'Reponses invalides' using errcode='22023';
 end if;
 for item in select key,value from jsonb_each(p_reponses) loop
  if jsonb_typeof(item.value)<>'string' or not exists(select 1 from ri_private.compo_baremes
    where compo_id=comp_id and qid=item.key) then
   raise exception 'Reponse inconnue ou invalide' using errcode='22023';
  end if;
  normalized:=normalized||jsonb_build_object(item.key,ri_private.compo_choix(item.value#>>'{}',true));
 end loop;
 select count(*) into correct from ri_private.compo_baremes b where b.compo_id=comp_id and normalized->>b.qid=b.cle;
 update public.ri_compo_copies set reponses=normalized,bonnes=correct,note=round(correct::numeric/total*20,1),remise_at=received
  where id=copy.id returning * into copy;
 return jsonb_build_object('ok',true,'deja',false,'bonnes',copy.bonnes,'total',copy.total,'note',copy.note,'remise_at',copy.remise_at,'calcul','serveur');
end;
$$;
create or replace function public.ri_admin_resultats_composition(p_id uuid,p_offset integer default 0,p_limite integer default 100)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb; total_copies bigint;
begin
 perform ri_private.require_admin();
 if p_offset is null or p_offset<0 or p_offset>10000000 or p_limite is null or p_limite not between 1 and 200 then
  raise exception 'Pagination invalide' using errcode='22023';
 end if;
 if not exists(select 1 from public.ri_compositions where id=p_id) then raise exception 'Composition introuvable' using errcode='22023'; end if;
 select count(*) into total_copies from public.ri_compo_copies where compo_id=p_id;
 select coalesce(jsonb_agg(to_jsonb(c) order by c.debut_at,c.id),'[]'::jsonb) into result
  from (select * from public.ri_compo_copies where compo_id=p_id order by debut_at,id offset p_offset limit p_limite) c;
 return jsonb_build_object('copies',result,'total',total_copies,'offset',p_offset,'limite',p_limite);
end;
$$;
revoke all on function public.ri_admin_creer_composition(text,text,integer,text,jsonb,integer,timestamptz,text,integer),
 public.ri_admin_fermer_composition(uuid),public.compo_lire(text,text),public.compo_demarrer(text,text,text),
 public.compo_remettre(uuid,jsonb),public.ri_admin_resultats_composition(uuid,integer,integer) from public,anon,authenticated;
grant execute on function public.ri_admin_creer_composition(text,text,integer,text,jsonb,integer,timestamptz,text,integer),
 public.ri_admin_fermer_composition(uuid),public.compo_lire(text,text),public.compo_demarrer(text,text,text),
 public.compo_remettre(uuid,jsonb),public.ri_admin_resultats_composition(uuid,integer,integer) to authenticated;
commit;
