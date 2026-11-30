-- À exécuter dans SQL Editor du projet Supabase AVANT de publier le portail.
-- Puis sélectionner ces deux fonctions dans Authentication > Hooks.
-- Ce script ne modifie ni les comptes existants ni leurs accès Premium.
create schema if not exists auth_hooks;
grant usage on schema auth_hooks to supabase_auth_admin;
revoke all on schema auth_hooks from public;

-- Before User Created : interdit la création directe via API d'un autre domaine
-- ainsi que les comptes anonymes (adresse absente).
create or replace function auth_hooks.gmail_before_user_created(event jsonb)
returns jsonb language plpgsql as $$
begin
  if coalesce(event->'user'->>'email', '') !~* '^[a-z0-9][a-z0-9._+\-]*@gmail[.]com$'
     or coalesce((event->'user'->>'is_anonymous')::boolean, false) then
    return jsonb_build_object('error', jsonb_build_object(
      'http_code', 403, 'message', 'Seules les adresses @gmail.com sont autorisées.'));
  end if;
  return '{}'::jsonb;
end;
$$;

-- Custom Access Token : les comptes historiques non Gmail, anonymes ou non
-- confirmés ne doivent pas recevoir de nouveaux jetons / renouvellements.
-- Aucun champ user_metadata (modifiable par le client) n'est utilisé.
create or replace function auth_hooks.gmail_access_token(event jsonb)
returns jsonb language plpgsql stable as $$
declare allowed_user boolean;
begin
  select exists (
    select 1 from auth.users u
    where u.id = (event->>'user_id')::uuid
      and u.email ~* '^[a-z0-9][a-z0-9._+\-]*@gmail[.]com$'
      and u.email_confirmed_at is not null
      and not coalesce(u.is_anonymous, false)
  ) into allowed_user;
  if not allowed_user then
    raise exception 'Un compte Gmail confirmé est obligatoire.';
  end if;
  return jsonb_build_object('claims', event->'claims');
end;
$$;

revoke execute on function auth_hooks.gmail_before_user_created(jsonb) from public, anon, authenticated;
revoke execute on function auth_hooks.gmail_access_token(jsonb) from public, anon, authenticated;
grant execute on function auth_hooks.gmail_before_user_created(jsonb) to supabase_auth_admin;
grant execute on function auth_hooks.gmail_access_token(jsonb) to supabase_auth_admin;
-- supabase_auth_admin est le rôle Auth géré par Supabase et dispose de la lecture auth.users.
