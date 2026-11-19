-- Benutzername statt E-Mail und LPR-Bestätigung
alter table public.profiles add column username text;
alter table public.profiles add column lpr_confirmed boolean not null default false;
create unique index profiles_username_key on public.profiles (lower(username));

create or replace function public.is_lpr(_user_id uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.profiles where id = _user_id and lpr_confirmed)
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  _username text := lower(nullif(trim(new.raw_user_meta_data->>'username'), ''));
begin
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
    null,
    _username,
    true
  );
  return new;
end;
$$;

drop policy "Angemeldete schreiben Zettel" on public.posts;
drop policy "Angemeldete ändern Zettel" on public.posts;
drop policy "Angemeldete löschen Zettel" on public.posts;
create policy "LPR schreibt Zettel" on public.posts for insert to authenticated with check (public.is_lpr(auth.uid()));
create policy "LPR ändert Zettel" on public.posts for update to authenticated using (public.is_lpr(auth.uid())) with check (public.is_lpr(auth.uid()));
create policy "LPR löscht Zettel" on public.posts for delete to authenticated using (public.is_lpr(auth.uid()));

drop policy "Angemeldete schreiben Termine" on public.events;
drop policy "Angemeldete ändern Termine" on public.events;
drop policy "Angemeldete löschen Termine" on public.events;
create policy "LPR schreibt Termine" on public.events for insert to authenticated with check (public.is_lpr(auth.uid()));
create policy "LPR ändert Termine" on public.events for update to authenticated using (public.is_lpr(auth.uid())) with check (public.is_lpr(auth.uid()));
create policy "LPR löscht Termine" on public.events for delete to authenticated using (public.is_lpr(auth.uid()));

drop policy "Angemeldete pflegen Mitglieder" on public.council_members;
drop policy "Angemeldete ändern Mitglieder" on public.council_members;
drop policy "Angemeldete entfernen Mitglieder" on public.council_members;
create policy "LPR pflegt Mitglieder" on public.council_members for insert to authenticated with check (public.is_lpr(auth.uid()));
create policy "LPR ändert Mitglieder" on public.council_members for update to authenticated using (public.is_lpr(auth.uid())) with check (public.is_lpr(auth.uid()));
create policy "LPR entfernt Mitglieder" on public.council_members for delete to authenticated using (public.is_lpr(auth.uid()));

drop policy "Rat liest Kasten" on public.box_messages;
drop policy "Rat bearbeitet Kasten" on public.box_messages;
drop policy "Rat löscht Kasten" on public.box_messages;
create policy "LPR liest Kasten" on public.box_messages for select to authenticated using (public.is_lpr(auth.uid()));
create policy "LPR bearbeitet Kasten" on public.box_messages for update to authenticated using (public.is_lpr(auth.uid())) with check (public.is_lpr(auth.uid()));
create policy "LPR löscht Kasten" on public.box_messages for delete to authenticated using (public.is_lpr(auth.uid()));

drop policy "Eigenes Profil oder Rat sieht alle" on public.profiles;
create policy "Eigenes Profil sehen" on public.profiles for select to authenticated using (id = auth.uid());

comment on table public.user_roles is 'DEPRECATED: Rechte laufen jetzt über profiles.lpr_confirmed / is_lpr()';