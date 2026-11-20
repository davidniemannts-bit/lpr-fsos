create or replace function public.can_edit(_user_id uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select public.is_lpr(_user_id) and public.has_role(_user_id, 'rat'::public.app_role)
$$;

comment on table public.user_roles is 'Rolle rat = darf das Brett und die Protokolle bearbeiten';

drop policy "LPR schreibt Zettel" on public.posts;
drop policy "LPR ändert Zettel" on public.posts;
drop policy "LPR löscht Zettel" on public.posts;
create policy "Redaktion schreibt Zettel" on public.posts for insert to authenticated with check (public.can_edit(auth.uid()));
create policy "Redaktion ändert Zettel" on public.posts for update to authenticated using (public.can_edit(auth.uid())) with check (public.can_edit(auth.uid()));
create policy "Redaktion löscht Zettel" on public.posts for delete to authenticated using (public.can_edit(auth.uid()));

drop policy "LPR schreibt Termine" on public.events;
drop policy "LPR ändert Termine" on public.events;
drop policy "LPR löscht Termine" on public.events;
create policy "Redaktion schreibt Termine" on public.events for insert to authenticated with check (public.can_edit(auth.uid()));
create policy "Redaktion ändert Termine" on public.events for update to authenticated using (public.can_edit(auth.uid())) with check (public.can_edit(auth.uid()));
create policy "Redaktion löscht Termine" on public.events for delete to authenticated using (public.can_edit(auth.uid()));

drop policy "LPR pflegt Mitglieder" on public.council_members;
drop policy "LPR ändert Mitglieder" on public.council_members;
drop policy "LPR entfernt Mitglieder" on public.council_members;
create policy "Redaktion pflegt Mitglieder" on public.council_members for insert to authenticated with check (public.can_edit(auth.uid()));
create policy "Redaktion ändert Mitglieder" on public.council_members for update to authenticated using (public.can_edit(auth.uid())) with check (public.can_edit(auth.uid()));
create policy "Redaktion entfernt Mitglieder" on public.council_members for delete to authenticated using (public.can_edit(auth.uid()));

drop policy "LPR schreibt Protokolle" on public.protocols;
drop policy "LPR ändert Protokolle" on public.protocols;
drop policy "LPR löscht Protokolle" on public.protocols;
create policy "Redaktion schreibt Protokolle" on public.protocols for insert to authenticated with check (public.can_edit(auth.uid()));
create policy "Redaktion ändert Protokolle" on public.protocols for update to authenticated using (public.can_edit(auth.uid())) with check (public.can_edit(auth.uid()));
create policy "Redaktion löscht Protokolle" on public.protocols for delete to authenticated using (public.can_edit(auth.uid()));