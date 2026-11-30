-- Lot 2 : paiements DECLARES manuellement et codes Premium.
-- Dépend du lot 001. Pas de Wave automatique, de webhook ni de vérification bancaire.
-- Une déclaration élève ne donne JAMAIS de Premium. Seul un administrateur peut
-- valider après avoir réellement vérifié le versement auprès de l'opérateur.
begin;

create table if not exists public.ri_payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.ri_profiles(user_id),
  plan_id text not null references public.plans(id),
  plan_nom text not null,
  jours integer not null check (jours between 1 and 3660),
  montant_xof integer not null check (montant_xof > 0),
  operateur text not null check (operateur in ('wave','orange','mtn','moov')),
  telephone text not null check (telephone ~ '^[0-9+ ]{8,24}$'),
  reference text not null default '' check (length(reference)<=160),
  statut text not null default 'a_verifier' check (statut in ('a_verifier','valide','refuse')),
  motif text not null default '' check (length(motif)<=500),
  transaction_verifiee text check (length(transaction_verifiee) between 4 and 160),
  checked_by uuid references auth.users(id),
  checked_at timestamptz,
  created_at timestamptz not null default now(),
  check (statut <> 'valide' or (transaction_verifiee is not null and checked_by is not null and checked_at is not null))
);
create unique index if not exists ri_verified_transaction_once
  on public.ri_payments(operateur,transaction_verifiee) where statut='valide';
create index if not exists ri_payments_user on public.ri_payments(user_id,created_at desc);
create table if not exists ri_private.activation_codes (
  code_hash text primary key,
  plan_id text not null references public.plans(id),
  plan_nom text not null,
  jours integer not null check(jours between 1 and 3660),
  expires_at timestamptz not null,
  created_by uuid not null references auth.users(id),
  used_by uuid references auth.users(id),
  used_at timestamptz
);
create table if not exists ri_private.code_attempts (
  user_id uuid not null references auth.users(id) on delete cascade,
  heure timestamptz not null,
  essais integer not null default 0,
  primary key(user_id,heure)
);
alter table public.ri_payments enable row level security;
alter table ri_private.activation_codes enable row level security;
alter table ri_private.code_attempts enable row level security;
revoke all on ri_private.activation_codes,ri_private.code_attempts from public,anon,authenticated;
revoke all on public.ri_payments from public,anon,authenticated;
grant select on public.ri_payments to authenticated;
drop policy if exists ri_payment_read on public.ri_payments;
create policy ri_payment_read on public.ri_payments for select to authenticated
  using(user_id=auth.uid() or public.ri_is_admin());

create or replace function public.declarer_paiement(
  p_plan text, p_operateur text, p_telephone text, p_reference text default ''
)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  uid uuid := ri_private.require_user();
  offer public.plans%rowtype;
  cfg jsonb;
  payment_id uuid;
begin
  insert into public.ri_profiles(user_id) values(uid) on conflict do nothing;
  perform 1 from public.ri_profiles where user_id=uid for update;
  select valeur into cfg from public.app_settings where cle='public.paiement';
  if cfg->>'visible' is distinct from 'true' or cfg->>'actif' is distinct from 'true' then
    return jsonb_build_object('ok',false,'raison','ferme');
  end if;
  if p_operateur is null or p_operateur not in ('wave','orange','mtn','moov')
    or coalesce(length(trim(cfg->'numeros'->>p_operateur)),0)=0 then
    return jsonb_build_object('ok',false,'raison','operateur');
  end if;
  select * into offer from public.plans where id=p_plan and actif;
  if not found then return jsonb_build_object('ok',false,'raison','pass'); end if;
  if p_telephone is null or p_telephone !~ '^[0-9+ ]{8,24}$'
    or length(regexp_replace(p_telephone,'[^0-9]','','g')) < 8 then
    return jsonb_build_object('ok',false,'raison','telephone');
  end if;
  if length(coalesce(p_reference,''))>160 then
    return jsonb_build_object('ok',false,'raison','reference');
  end if;
  if (select count(*) from public.ri_payments where user_id=uid and statut='a_verifier')>=3 then
    return jsonb_build_object('ok',false,'raison','trop');
  end if;
  if coalesce(trim(p_reference),'')<>'' and exists(
    select 1 from public.ri_payments where user_id=uid and operateur=p_operateur
      and reference=trim(p_reference) and statut in ('a_verifier','valide')
  ) then return jsonb_build_object('ok',false,'raison','deja'); end if;
  insert into public.ri_payments(user_id,plan_id,plan_nom,jours,montant_xof,operateur,telephone,reference)
    values(uid,offer.id,offer.nom,offer.jours,offer.prix_xof,p_operateur,p_telephone,trim(coalesce(p_reference,'')))
    returning id into payment_id;
  return jsonb_build_object('ok',true,'id',payment_id);
end;
$$;
create or replace function public.mes_paiements()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare uid uuid := ri_private.require_user(); result jsonb;
begin
  select coalesce(jsonb_agg(to_jsonb(p) order by p.created_at desc),'[]'::jsonb) into result
    from (select id,plan_nom,montant_xof,operateur,reference,statut,motif,created_at
      from public.ri_payments where user_id=uid order by created_at desc limit 100) p;
  return result;
end;
$$;

create or replace function public.ri_admin_verifier_paiement(
  p_id uuid, p_valider boolean, p_montant_verifie_xof integer default null,
  p_transaction_verifiee text default null, p_motif text default ''
)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid := ri_private.require_admin(); payment public.ri_payments%rowtype; fin timestamptz; ref text;
begin
  if p_valider is null then raise exception 'Decision requise' using errcode='22023'; end if;
  select * into payment from public.ri_payments where id=p_id for update;
  if not found then raise exception 'Paiement introuvable' using errcode='22023'; end if;
  if payment.statut<>'a_verifier' then
    return jsonb_build_object('ok',payment.statut='valide','deja',true,'statut',payment.statut);
  end if;
  if exists(select 1 from public.ri_profiles where user_id=payment.user_id and statut='bloque') then
    raise exception 'Compte destinataire bloque' using errcode='42501';
  end if;
  if p_valider then
    ref:=upper(trim(p_transaction_verifiee));
    if ref is null or length(ref) not between 4 and 160
      or p_montant_verifie_xof is distinct from payment.montant_xof then
      raise exception 'Montant et reference reellement verifies requis' using errcode='22023';
    end if;
    perform 1 from public.ri_profiles where user_id=payment.user_id for update;
    update public.ri_profiles set premium_fin=greatest(coalesce(premium_fin,now()),now())
      + make_interval(days=>payment.jours),updated_at=now()
      where user_id=payment.user_id returning premium_fin into fin;
    update public.ri_payments set statut='valide',transaction_verifiee=ref,
      checked_by=actor,checked_at=now(),motif='' where id=p_id;
  else
    if coalesce(length(trim(p_motif)),0) not between 1 and 500 then
      raise exception 'Motif requis' using errcode='22023';
    end if;
    update public.ri_payments set statut='refuse',motif=trim(p_motif),checked_by=actor,checked_at=now() where id=p_id;
  end if;
  insert into ri_private.audit(actor,action,target)
    values(actor,case when p_valider then 'paiement_valide' else 'paiement_refuse' end,p_id::text);
  return jsonb_build_object('ok',true,'fin',fin);
end;
$$;

create or replace function public.ri_admin_creer_code(p_plan text, p_expire timestamptz)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid := ri_private.require_admin(); offer public.plans%rowtype; code text;
begin
  if p_expire is null or p_expire<=now() or p_expire>now()+interval '1 year' then
    raise exception 'Expiration invalide' using errcode='22023';
  end if;
  select * into offer from public.plans where id=p_plan and actif;
  if not found then raise exception 'Offre inactive ou absente' using errcode='22023'; end if;
  code:=upper(replace(gen_random_uuid()::text,'-',''));
  insert into ri_private.activation_codes(code_hash,plan_id,plan_nom,jours,expires_at,created_by)
    values(encode(sha256(convert_to(code,'UTF8')),'hex'),offer.id,offer.nom,offer.jours,p_expire,actor);
  insert into ri_private.audit(actor,action,target) values(actor,'code_cree',offer.id);
  -- Code affiché une seule fois. L'audit ne stocke jamais sa valeur.
  return jsonb_build_object('code',code,'expire',p_expire);
end;
$$;
create or replace function public.utiliser_code(p_code text, p_nom text default '')
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid := ri_private.require_user(); normalized text; hash text; item ri_private.activation_codes%rowtype;
  attempts integer; fin timestamptz;
begin
  insert into public.ri_profiles(user_id) values(uid) on conflict do nothing;
  perform 1 from public.ri_profiles where user_id=uid for update;
  insert into ri_private.code_attempts(user_id,heure,essais) values(uid,date_trunc('hour',now()),1)
    on conflict(user_id,heure) do update set essais=code_attempts.essais+1 returning essais into attempts;
  if attempts>5 then return jsonb_build_object('ok',false,'raison','trop'); end if;
  if p_code is null or length(p_code)>80 then return jsonb_build_object('ok',false,'raison','format'); end if;
  normalized:=upper(regexp_replace(trim(p_code),'[ -]','','g'));
  if normalized !~ '^[0-9A-F]{32}$' then return jsonb_build_object('ok',false,'raison','format'); end if;
  hash:=encode(sha256(convert_to(normalized,'UTF8')),'hex');
  select * into item from ri_private.activation_codes where code_hash=hash for update;
  if not found then return jsonb_build_object('ok',false,'raison','inconnu'); end if;
  if item.used_by is not null then
    return jsonb_build_object('ok',false,'raison',case when item.used_by=uid then 'deja_toi' else 'deja' end);
  end if;
  if item.expires_at<=now() then return jsonb_build_object('ok',false,'raison','expire'); end if;
  update ri_private.activation_codes set used_by=uid,used_at=now() where code_hash=hash;
  update public.ri_profiles set premium_fin=greatest(coalesce(premium_fin,now()),now())+make_interval(days=>item.jours),updated_at=now()
    where user_id=uid returning premium_fin into fin;
  return jsonb_build_object('ok',true,'plan',item.plan_nom,'fin',fin);
end;
$$;

revoke all on function public.declarer_paiement(text,text,text,text),public.mes_paiements(),
 public.ri_admin_verifier_paiement(uuid,boolean,integer,text,text),
 public.ri_admin_creer_code(text,timestamptz),public.utiliser_code(text,text) from public,anon,authenticated;
grant execute on function public.declarer_paiement(text,text,text,text),public.mes_paiements(),
 public.ri_admin_verifier_paiement(uuid,boolean,integer,text,text),
 public.ri_admin_creer_code(text,timestamptz),public.utiliser_code(text,text) to authenticated;
commit;
