-- Rollen
create type public.app_role as enum ('rat');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select, insert, delete on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create policy "Eigene Rolle oder Rat sieht alle" on public.user_roles
  for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(), 'rat'));
create policy "Rat vergibt Rollen" on public.user_roles
  for insert to authenticated
  with check (public.has_role(auth.uid(), 'rat'));
create policy "Rat entzieht Rollen" on public.user_roles
  for delete to authenticated
  using (public.has_role(auth.uid(), 'rat'));

-- Profile
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  email text,
  created_at timestamptz not null default now()
);
grant select, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create policy "Eigenes Profil oder Rat sieht alle" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.has_role(auth.uid(), 'rat'));
create policy "Eigenes Profil bearbeiten" on public.profiles
  for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Neues Konto: Profil anlegen; das allererste Konto wird automatisch Rat
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, email)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'display_name', ''), nullif(new.raw_user_meta_data->>'full_name', ''), split_part(new.email, '@', 1)),
    new.email
  );
  if not exists (select 1 from public.user_roles where role = 'rat') then
    insert into public.user_roles (user_id, role) values (new.id, 'rat');
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Zettel / Aushänge
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null default '',
  category text not null default 'info' check (category in ('info','aktion','ergebnis','gesucht')),
  color text not null default 'yellow' check (color in ('yellow','pink','blue','green','paper')),
  pinned boolean not null default false,
  created_by uuid,
  created_at timestamptz not null default now()
);
grant select on public.posts to anon;
grant select, insert, update, delete on public.posts to authenticated;
grant all on public.posts to service_role;
alter table public.posts enable row level security;
create policy "Alle lesen Zettel" on public.posts for select to anon, authenticated using (true);
create policy "Rat schreibt Zettel" on public.posts for insert to authenticated with check (public.has_role(auth.uid(), 'rat'));
create policy "Rat ändert Zettel" on public.posts for update to authenticated using (public.has_role(auth.uid(), 'rat')) with check (public.has_role(auth.uid(), 'rat'));
create policy "Rat löscht Zettel" on public.posts for delete to authenticated using (public.has_role(auth.uid(), 'rat'));

-- Termine
create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  starts_at timestamptz not null,
  location text not null default '',
  description text not null default '',
  created_at timestamptz not null default now()
);
grant select on public.events to anon;
grant select, insert, update, delete on public.events to authenticated;
grant all on public.events to service_role;
alter table public.events enable row level security;
create policy "Alle lesen Termine" on public.events for select to anon, authenticated using (true);
create policy "Rat schreibt Termine" on public.events for insert to authenticated with check (public.has_role(auth.uid(), 'rat'));
create policy "Rat ändert Termine" on public.events for update to authenticated using (public.has_role(auth.uid(), 'rat')) with check (public.has_role(auth.uid(), 'rat'));
create policy "Rat löscht Termine" on public.events for delete to authenticated using (public.has_role(auth.uid(), 'rat'));

-- Wer ist im Rat?
create table public.council_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role_title text not null default '',
  class_group text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
grant select on public.council_members to anon;
grant select, insert, update, delete on public.council_members to authenticated;
grant all on public.council_members to service_role;
alter table public.council_members enable row level security;
create policy "Alle sehen den Rat" on public.council_members for select to anon, authenticated using (true);
create policy "Rat pflegt Mitglieder" on public.council_members for insert to authenticated with check (public.has_role(auth.uid(), 'rat'));
create policy "Rat ändert Mitglieder" on public.council_members for update to authenticated using (public.has_role(auth.uid(), 'rat')) with check (public.has_role(auth.uid(), 'rat'));
create policy "Rat entfernt Mitglieder" on public.council_members for delete to authenticated using (public.has_role(auth.uid(), 'rat'));

-- Ideen- & Kummerkasten: alle dürfen einwerfen, nur der Rat liest
create table public.box_messages (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'idee' check (kind in ('idee','kummer')),
  message text not null check (char_length(message) between 3 and 2000),
  sender_name text check (sender_name is null or char_length(sender_name) <= 80),
  done boolean not null default false,
  created_at timestamptz not null default now()
);
grant insert on public.box_messages to anon;
grant select, insert, update, delete on public.box_messages to authenticated;
grant all on public.box_messages to service_role;
alter table public.box_messages enable row level security;
create policy "Alle werfen ein" on public.box_messages for insert to anon, authenticated with check (done = false);
create policy "Rat liest Kasten" on public.box_messages for select to authenticated using (public.has_role(auth.uid(), 'rat'));
create policy "Rat bearbeitet Kasten" on public.box_messages for update to authenticated using (public.has_role(auth.uid(), 'rat')) with check (public.has_role(auth.uid(), 'rat'));
create policy "Rat löscht Kasten" on public.box_messages for delete to authenticated using (public.has_role(auth.uid(), 'rat'));

-- Beispielinhalte
insert into public.posts (title, body, category, color, pinned, created_at) values
  ('Nächste Ratssitzung', 'Donnerstag, 26. November, 7./8. Stunde im Forum. Alle Klassensprecher:innen sind eingeladen – bringt die Anliegen aus euren Klassen mit!', 'info', 'yellow', true, now() - interval '1 day'),
  ('Neue Bänke für den Schulhof', 'Eure Abstimmung hat entschieden: Im Frühjahr kommen vier neue Sitzgruppen auf den hinteren Schulhof. Danke fürs Mitmachen!', 'ergebnis', 'green', false, now() - interval '3 days'),
  ('Helfer:innen für den Adventsbasar gesucht', 'Wir suchen Leute für Waffelstand, Deko und Kasse. Trag dich bis Freitag in die Liste vor dem Lehrerzimmer ein.', 'gesucht', 'pink', false, now() - interval '2 days'),
  ('Aktion: Saubere Pause', 'In der Woche vom 30. November sammeln wir gemeinsam Müll auf dem Schulgelände. Die Klasse mit den meisten Säcken gewinnt einen Kinogutschein.', 'aktion', 'blue', false, now() - interval '5 days'),
  ('Wasserspender in der Mensa', 'Der Wasserspender funktioniert wieder. Die Schulleitung hat unseren Antrag angenommen – bringt eure Flaschen mit.', 'ergebnis', 'paper', false, now() - interval '8 days'),
  ('Handyregeln: Eure Meinung zählt', 'Wir sammeln Vorschläge für neue Handyregeln in den Pausen. Wirf deine Idee in den Ideenkasten unten!', 'info', 'yellow', false, now() - interval '4 days');

insert into public.events (title, starts_at, location, description) values
  ('Ratssitzung', '2026-11-26 12:30:00+01', 'Forum', 'Alle Klassensprecher:innen'),
  ('Aktionswoche „Saubere Pause“', '2026-11-30 09:45:00+01', 'Schulhof', 'Müllsammeln in den großen Pausen'),
  ('Adventsbasar', '2026-12-04 15:00:00+01', 'Aula & Mensa', 'Stände, Waffeln und Musik'),
  ('Treffen mit der Schulleitung', '2026-12-10 13:15:00+01', 'Raum 112', 'Sprecher:innen-Team'),
  ('Letzte Sitzung vor den Ferien', '2026-12-17 12:30:00+01', 'Forum', 'Rückblick und Planung fürs neue Jahr');

insert into public.council_members (name, role_title, class_group, sort_order) values
  ('Lena M.', 'Sprecherin', 'Jahrgang 10', 1),
  ('Yusuf K.', 'Sprecher', 'Jahrgang 9', 2),
  ('Mia S.', 'Protokoll', 'Jahrgang 8', 3),
  ('Jonas B.', 'Kasse', 'Jahrgang 10', 4),
  ('Emma R.', 'Öffentlichkeit', 'Jahrgang 7', 5),
  ('Noah T.', 'Mitglied', 'Jahrgang 6', 6);