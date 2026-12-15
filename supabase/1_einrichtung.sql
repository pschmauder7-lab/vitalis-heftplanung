-- Vitalis Heftplanung – Einrichtung der Datenbank
-- In Supabase: SQL Editor → New query → alles einfügen → Run
-- Das Skript kann gefahrlos mehrfach ausgeführt werden.

-- 1) Tabellen ----------------------------------------------------------
create table if not exists public.docs (
  coll       text        not null,
  id         text        not null,
  data       jsonb       not null default '{}'::jsonb,
  version    integer     not null default 1,
  updated_at timestamptz not null default now(),
  primary key (coll, id)
);

create table if not exists public.members (
  email      text primary key,
  name       text,
  role       text not null default 'member' check (role in ('admin','member')),
  created_at timestamptz not null default now()
);

-- 2) Hilfsfunktionen ---------------------------------------------------
create or replace function public.my_email() returns text
language sql stable as $$ select lower(coalesce(auth.jwt() ->> 'email','')) $$;

create or replace function public.is_member() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.members where email = public.my_email())
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.members where email = public.my_email() and role = 'admin')
$$;

-- Felder tief zusammenführen (wie beim Bearbeiten einzelner Spalten)
create or replace function public.jsonb_deep_merge(a jsonb, b jsonb) returns jsonb
language sql immutable as $$
  select case
    when jsonb_typeof(a) = 'object' and jsonb_typeof(b) = 'object' then
      coalesce((
        select jsonb_object_agg(
          coalesce(ka, kb),
          case when va is null then vb
               when vb is null then va
               else public.jsonb_deep_merge(va, vb) end)
        from jsonb_each(a) as t1(ka, va)
        full join jsonb_each(b) as t2(kb, vb) on ka = kb
      ), '{}'::jsonb)
    else b
  end
$$;

-- Version bei jeder Änderung hochzählen
create or replace function public.docs_touch() returns trigger
language plpgsql as $$
begin
  new.version := coalesce(old.version, 0) + 1;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists docs_touch on public.docs;
create trigger docs_touch before update on public.docs
  for each row execute function public.docs_touch();

-- Teil-Update eines Eintrags
drop function if exists public.doc_update(text,text,jsonb);
create or replace function public.doc_update(p_coll text, p_id text, p_patch jsonb) returns public.docs
language plpgsql security invoker set search_path = public as $$
declare r public.docs;
begin
  update public.docs set data = public.jsonb_deep_merge(data, p_patch)
   where coll = p_coll and id = p_id returning * into r;
  if not found then raise exception 'not_found'; end if;
  return r;
end $$;

-- Erstes Konto wird Admin (nur solange es noch keinen Admin gibt)
create or replace function public.claim_admin(p_name text default null) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if public.my_email() = '' then return false; end if;
  if exists (select 1 from public.members where role = 'admin') then return false; end if;
  insert into public.members(email, name, role) values (public.my_email(), p_name, 'admin')
  on conflict (email) do update set role = 'admin';
  return true;
end $$;

-- Admin kann Passwörter neu setzen (z. B. Team-Passwort oder vergessenes Passwort)
create or replace function public.admin_set_password(p_email text, p_password text) returns boolean
language plpgsql security definer set search_path = public, extensions, auth as $$
begin
  if not public.is_admin() then raise exception 'not_allowed'; end if;
  if length(coalesce(p_password,'')) < 8 then raise exception 'too_short'; end if;
  update auth.users set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf'))
   where lower(email) = lower(p_email);
  return found;
end $$;

-- Namen eintragen, wenn jemand seine Einladung annimmt
create or replace function public.set_my_name(p_name text) returns void
language sql security definer set search_path = public as $$
  update public.members set name = nullif(trim(p_name),'') where email = public.my_email()
$$;

-- 3) Zugriffsregeln ----------------------------------------------------
alter table public.docs    enable row level security;
alter table public.members enable row level security;

drop policy if exists docs_rw on public.docs;
create policy docs_rw on public.docs for all to authenticated
  using (public.is_member()) with check (public.is_member());

drop policy if exists members_read  on public.members;
drop policy if exists members_write on public.members;
create policy members_read  on public.members for select to authenticated using (public.is_member());
create policy members_write on public.members for all    to authenticated
  using (public.is_admin()) with check (public.is_admin());

revoke all on public.docs, public.members from anon;
grant select, insert, update, delete on public.docs, public.members to authenticated;
revoke execute on function public.admin_set_password(text,text) from anon, public;
grant execute on function public.is_member(), public.is_admin(), public.my_email(),
  public.doc_update(text,text,jsonb), public.claim_admin(text),
  public.admin_set_password(text,text), public.set_my_name(text),
  public.jsonb_deep_merge(jsonb,jsonb) to authenticated;

-- 4) Live-Aktualisierung für alle Geräte --------------------------------
alter table public.docs replica identity full;
do $$ begin
  alter publication supabase_realtime add table public.docs;
exception when duplicate_object then null; end $$;

select 'Einrichtung fertig ✔' as status;
