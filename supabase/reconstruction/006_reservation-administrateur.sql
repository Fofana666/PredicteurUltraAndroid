-- Réservation explicite d'un Gmail propriétaire, sans créer de compte Auth,
-- mot de passe ou code OTP. Aucune adresse n'est réservée par ce fichier.
-- La réservation se fait uniquement via SQL administrateur, jamais par le client.
begin;
create table if not exists ri_private.admin_reservations (
 email text primary key check(email=lower(trim(email)) and email ~ '^[a-z0-9][a-z0-9._+\-]*@gmail[.]com$'),
 claimed_by uuid unique references auth.users(id) on delete set null,
 created_at timestamptz not null default now()
);
alter table ri_private.admin_reservations enable row level security;
revoke all on ri_private.admin_reservations from public,anon,authenticated;

create or replace function ri_private.reserver_administrateur(p_email text)
returns void language plpgsql security definer set search_path='' as $$
declare mail text:=lower(trim(p_email)); uid uuid;
begin
 if mail is null or mail !~ '^[a-z0-9][a-z0-9._+\-]*@gmail[.]com$' then
  raise exception 'Adresse Gmail exacte requise' using errcode='22023';
 end if;
 insert into ri_private.admin_reservations(email) values(mail) on conflict do nothing;
 select id into uid from auth.users where lower(email)=mail and email_confirmed_at is not null and not coalesce(is_anonymous,false);
 if uid is not null then
  insert into ri_private.admins(user_id) values(uid) on conflict do nothing;
  update ri_private.admin_reservations set claimed_by=uid where email=mail;
 end if;
end;
$$;
create or replace function ri_private.appliquer_reservation_admin()
returns trigger language plpgsql security definer set search_path='' as $$
begin
 -- Le changement d'adresse ne permet pas de conserver un rôle réservé à un Gmail.
 if exists(select 1 from ri_private.admin_reservations where claimed_by=new.id
   and (email is distinct from lower(new.email) or new.email_confirmed_at is null or coalesce(new.is_anonymous,false))) then
  delete from ri_private.admins where user_id=new.id;
  update ri_private.admin_reservations set claimed_by=null where claimed_by=new.id;
 end if;
 if new.email_confirmed_at is not null and not coalesce(new.is_anonymous,false)
   and exists(select 1 from ri_private.admin_reservations where email=lower(new.email)) then
  insert into ri_private.admins(user_id) values(new.id) on conflict do nothing;
  update ri_private.admin_reservations set claimed_by=new.id where email=lower(new.email);
 end if;
 return new;
end;
$$;
revoke all on function ri_private.reserver_administrateur(text),ri_private.appliquer_reservation_admin() from public,anon,authenticated;
drop trigger if exists ri_reservation_admin on auth.users;
create trigger ri_reservation_admin after insert or update of email,email_confirmed_at,is_anonymous on auth.users
 for each row execute function ri_private.appliquer_reservation_admin();
commit;
