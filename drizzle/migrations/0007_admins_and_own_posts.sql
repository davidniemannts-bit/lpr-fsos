-- Admin-Prüfung
create or replace function public.is_admin(_user_id uuid)
returns boolean language sql stable security definer set search_path = public
as $$ select public.has_role(_user_id, 'admin'::public.app_role) $$;

create unique index if not exists user_roles_user_role_key on public.user_roles (user_id, role);

-- Sperren
create table public.user_bans (
  user_id uuid primary key,
  reason text not null default '',
  banned_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
grant select, insert, delete on public.user_bans to authenticated;
grant all on public.user_bans to service_role;
alter table public.user_bans enable row level security;

create or replace function public.is_banned(_user_id uuid)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_bans where user_id = _user_id) $$;

create policy "Eigene Sperre oder Admin sieht" on public.user_bans for select to authenticated
  using (user_id = auth.uid() or public.is_admin(auth.uid()));
create policy "Admin sperrt" on public.user_bans for insert to authenticated
  with check (public.is_admin(auth.uid()) and not public.is_admin(user_id));
create policy "Admin entsperrt" on public.user_bans for delete to authenticated
  using (public.is_admin(auth.uid()));

create or replace function public.user_bans_guard()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if public.is_admin(new.user_id) then
    raise exception 'Administratoren können nicht gesperrt werden.';
  end if;
  return new;
end;
$$;
create trigger user_bans_guard before insert on public.user_bans
for each row execute function public.user_bans_guard();

-- Einstellungen
create table public.app_settings (
  id boolean primary key default true check (id),
  board_title text not null default 'Schwarzes Brett',
  board_subtitle text not null default 'Lernpartner:innenrat · Friedensschule Osnabrück',
  announcement text not null default '',
  signup_open boolean not null default true,
  posting_open boolean not null default true,
  updated_at timestamptz not null default now()
);
grant select on public.app_settings to anon, authenticated;
grant update on public.app_settings to authenticated;
grant all on public.app_settings to service_role;
alter table public.app_settings enable row level security;
create policy "Alle lesen Einstellungen" on public.app_settings for select to anon, authenticated using (true);
create policy "Admin ändert Einstellungen" on public.app_settings for update to authenticated
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));
insert into public.app_settings (id) values (true) on conflict do nothing;
create trigger app_settings_touch before update on public.app_settings
for each row execute function public.touch_updated_at();

-- Rechte-Funktionen
create or replace function public.can_edit(_user_id uuid)
returns boolean language sql stable security definer set search_path = public
as $$
  select _user_id is not null and not public.is_banned(_user_id) and (
    public.is_admin(_user_id)
    or (public.is_lpr(_user_id) and public.has_role(_user_id, 'rat'::public.app_role))
  )
$$;

create or replace function public.can_post(_user_id uuid)
returns boolean language sql stable security definer set search_path = public
as $$
  select _user_id is not null and not public.is_banned(_user_id) and (
    public.is_admin(_user_id)
    or (public.is_lpr(_user_id) and coalesce((select posting_open from public.app_settings where id), true))
  )
$$;

-- Beiträge gehören ihrem Ersteller
alter table public.posts add column author_name text not null default '';
alter table public.posts add column updated_at timestamptz not null default now();
alter table public.posts alter column created_by set default auth.uid();

create or replace function public.posts_guard()
returns trigger language plpgsql security definer set search_path = public
as $$
declare
  _trusted boolean := auth.uid() is null or public.is_admin(auth.uid());
begin
  if tg_op = 'INSERT' then
    new.created_by := coalesce(auth.uid(), new.created_by);
    new.author_name := coalesce((select display_name from public.profiles where id = new.created_by), '');
    new.created_at := now();
    if new.pinned and not _trusted then
      raise exception 'Nur Admins dürfen Beiträge als wichtig markieren.';
    end if;
  else
    new.created_by := old.created_by;
    new.author_name := old.author_name;
    new.created_at := old.created_at;
    new.updated_at := now();
    if new.pinned is distinct from old.pinned and not _trusted then
      raise exception 'Nur Admins dürfen Beiträge als wichtig markieren.';
    end if;
  end if;
  return new;
end;
$$;
create trigger posts_guard before insert or update on public.posts
for each row execute function public.posts_guard();

drop policy "Redaktion schreibt Zettel" on public.posts;
drop policy "Redaktion ändert Zettel" on public.posts;
drop policy "Redaktion löscht Zettel" on public.posts;
create policy "Angemeldete pinnen eigene Zettel" on public.posts for insert to authenticated
  with check (created_by = auth.uid() and public.can_post(auth.uid()));
create policy "Eigene Zettel oder Admin ändern" on public.posts for update to authenticated
  using (public.is_admin(auth.uid()) or (created_by = auth.uid() and not public.is_banned(auth.uid())))
  with check (public.is_admin(auth.uid()) or (created_by = auth.uid() and not public.is_banned(auth.uid())));
create policy "Eigene Zettel oder Admin löschen" on public.posts for delete to authenticated
  using (public.is_admin(auth.uid()) or (created_by = auth.uid() and not public.is_banned(auth.uid())));

-- Kummerkasten nur für Admins
drop policy "LPR liest Kasten" on public.box_messages;
drop policy "LPR bearbeitet Kasten" on public.box_messages;
drop policy "LPR löscht Kasten" on public.box_messages;
create policy "Admin liest Kasten" on public.box_messages for select to authenticated using (public.is_admin(auth.uid()));
create policy "Admin bearbeitet Kasten" on public.box_messages for update to authenticated
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));
create policy "Admin löscht Kasten" on public.box_messages for delete to authenticated using (public.is_admin(auth.uid()));

-- Rollen: nur Admins vergeben Redaktion; Admin-Rolle ist geschützt
drop policy "Eigene Rolle oder Rat sieht alle" on public.user_roles;
drop policy "Rat vergibt Rollen" on public.user_roles;
drop policy "Rat entzieht Rollen" on public.user_roles;
create policy "Eigene Rollen oder Admin sieht alle" on public.user_roles for select to authenticated
  using (user_id = auth.uid() or public.is_admin(auth.uid()));
create policy "Admin vergibt Redaktion" on public.user_roles for insert to authenticated
  with check (public.is_admin(auth.uid()) and role <> 'admin'::public.app_role and not public.is_banned(user_id));
create policy "Admin entzieht Redaktion" on public.user_roles for delete to authenticated
  using (public.is_admin(auth.uid()) and role <> 'admin'::public.app_role);

create or replace function public.user_roles_protect_admin()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if old.role = 'admin'::public.app_role and auth.uid() is not null then
    raise exception 'Adminrechte können nicht entzogen werden.';
  end if;
  return old;
end;
$$;
create trigger user_roles_protect_admin before delete on public.user_roles
for each row execute function public.user_roles_protect_admin();

-- Admin-Liste: nur Konten mit diesen Benutzernamen können von einem Admin bestätigt werden
comment on table public.editor_invites is 'Feste Admin-Liste (Benutzernamen). Nur Server/Datenbank lesen sie.';
drop trigger if exists profiles_grant_invited_editor on public.profiles;

create or replace function public.confirm_admin(_target uuid)
returns void language plpgsql security definer set search_path = public
as $$
declare
  _uname text;
begin
  if not public.is_admin(auth.uid()) then
    raise exception 'Nur Admins dürfen das.';
  end if;
  select username into _uname from public.profiles where id = _target;
  if _uname is null or not exists (select 1 from public.editor_invites where username = lower(_uname)) then
    raise exception 'Dieses Konto steht nicht auf der Admin-Liste.';
  end if;
  if not exists (select 1 from auth.users where id = _target and email_confirmed_at is not null) then
    raise exception 'Dieses Konto hat seine E-Mail noch nicht bestätigt.';
  end if;
  delete from public.user_bans where user_id = _target;
  insert into public.user_roles (user_id, role) values (_target, 'admin'::public.app_role)
  on conflict do nothing;
end;
$$;
revoke execute on function public.confirm_admin(uuid) from public, anon;
grant execute on function public.confirm_admin(uuid) to authenticated;

create or replace function public.admin_candidates()
returns setof uuid language sql stable security definer set search_path = public
as $$
  select p.id from public.profiles p
  join public.editor_invites i on i.username = lower(p.username)
  where public.is_admin(auth.uid())
$$;
revoke execute on function public.admin_candidates() from public, anon;
grant execute on function public.admin_candidates() to authenticated;

-- Profile
create policy "Admin sieht alle Profile" on public.profiles for select to authenticated using (public.is_admin(auth.uid()));
create policy "Admin ändert Profile" on public.profiles for update to authenticated
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

create or replace function public.profiles_guard()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if auth.uid() is not null then
    new.username := old.username;
    new.email := old.email;
    if not public.is_admin(auth.uid()) then
      new.lpr_confirmed := old.lpr_confirmed;
    end if;
  end if;
  return new;
end;
$$;
create trigger profiles_guard before update on public.profiles
for each row execute function public.profiles_guard();

-- Registrierung: E-Mail speichern, Registrierung kann von Admins geschlossen werden
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
declare
  _username text := lower(nullif(trim(new.raw_user_meta_data->>'username'), ''));
  _by_admin boolean := coalesce((new.raw_app_meta_data->>'created_by_admin')::boolean, false);
begin
  if not _by_admin and not coalesce((select signup_open from public.app_settings where id), true) then
    raise exception 'Die Registrierung ist gerade geschlossen.';
  end if;
  if coalesce((new.raw_user_meta_data->>'lpr_confirmed')::boolean, false) is not true then
    raise exception 'Bitte bestätige, dass du im LPR der Friedensschule Osnabrück bist.';
  end if;
  if _username is null or _username !~ '^[a-z0-9._-]{3,30}$' then
    raise exception 'Ungültiger Benutzername.';
  end if;
  insert into public.profiles (id, display_name, email, username, lpr_confirmed)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data->>'display_name'), ''), _username),
    new.email,
    _username,
    true
  );
  return new;
end;
$$;