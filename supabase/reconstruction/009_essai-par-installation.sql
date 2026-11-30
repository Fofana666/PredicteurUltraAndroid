-- Anti-multiplication de l'essai par comptes Gmail sur une même installation.
-- Identifiant navigateur déclaratif : PAS une attestation du téléphone physique.
-- Un autre navigateur/effacement des données/changement d'identifiant contourne
-- cette limite. Les abonnements validés et l'administration restent accessibles.
begin;
create table if not exists ri_private.installation_essais (
 installation_hash text primary key check(installation_hash ~ '^[a-f0-9]{64}$'),
 user_id uuid references auth.users(id) on delete set null,
 fin_at timestamptz not null,
 claimed_at timestamptz not null default now()
);
alter table ri_private.installation_essais enable row level security;
revoke all on ri_private.installation_essais from public,anon,authenticated;

-- Reprendre les identifiants d'installation déjà enregistrés par l'application.
-- En cas de téléphone partagé : le compte confirmé le plus ancien l'emporte.
insert into ri_private.installation_essais(installation_hash,user_id,fin_at)
 select distinct on(d.appareil) encode(sha256(convert_to('ri-essai-v1:'||d.appareil,'UTF8')),'hex'),
 d.user_id,e.fin_at from public.ri_devices d join ri_private.essais e on e.user_id=d.user_id
 where d.appareil ~ '^[a-zA-Z0-9_-]{8,160}$'
 order by d.appareil,e.debut_at,d.user_id on conflict do nothing;

do $$ begin
 if to_regprocedure('ri_private.mon_statut()') is null then
  alter function public.mon_statut() set schema ri_private;
 end if;
end; $$;
revoke all on function ri_private.mon_statut() from public,anon,authenticated;

create or replace function public.mon_statut()
returns jsonb language plpgsql security definer set search_path='' as $$
declare state jsonb:=ri_private.mon_statut(); uid uuid:=auth.uid();
 headers jsonb; installation text; key_hash text; claim ri_private.installation_essais%rowtype;
 deadline timestamptz;
begin
 state:=state||jsonb_build_object('protocole_installation','installation-v1');
 -- Ni un abonnement payé ni l'administration ne dépendent du marqueur d'essai.
 if state->>'acces_type' in ('admin','premium') then return state; end if;
 if state->>'acces' is distinct from 'true' then return state; end if;
 begin headers:=coalesce(nullif(current_setting('request.headers',true),''),'{}')::jsonb;
 exception when others then headers:='{}'::jsonb; end;
 installation:=substring(headers->>'x-client-info' from '^revision-infas/([a-zA-Z0-9_-]{8,160})$');
 if installation is null then
  return state||jsonb_build_object('acces',false,'acces_type','installation_requise','acces_fin',null,
   'essai_installation','identifiant_requis');
 end if;
 key_hash:=encode(sha256(convert_to('ri-essai-v1:'||installation,'UTF8')),'hex');
 -- La clé primaire sérialise deux premières demandes concurrentes pour le même ID.
 insert into ri_private.installation_essais(installation_hash,user_id,fin_at)
 values(key_hash,uid,(state->>'essai_fin')::timestamptz) on conflict do nothing;
 select * into claim from ri_private.installation_essais where installation_hash=key_hash;
 if claim.user_id is distinct from uid then
  return state||jsonb_build_object('acces',false,'acces_type','essai_deja_utilise','acces_fin',null,
   'essai_installation','deja_utilise');
 end if;
 deadline:=least(claim.fin_at,(state->>'essai_fin')::timestamptz);
 return state||jsonb_build_object('acces',deadline>clock_timestamp(),'essai_fin',deadline,
  'acces_fin',deadline,'acces_type',case when deadline>clock_timestamp() then 'essai' else 'expire' end,
  'essai_installation','attribue');
end; $$;
revoke all on function public.mon_statut() from public,anon,authenticated;
grant execute on function public.mon_statut() to authenticated;
notify pgrst,'reload schema';
commit;
