-- Alle angemeldeten Personen dürfen Zettel, Termine und Ratsmitglieder bearbeiten
drop policy "Rat schreibt Zettel" on public.posts;
drop policy "Rat ändert Zettel" on public.posts;
drop policy "Rat löscht Zettel" on public.posts;
create policy "Angemeldete schreiben Zettel" on public.posts for insert to authenticated with check (auth.uid() is not null);
create policy "Angemeldete ändern Zettel" on public.posts for update to authenticated using (auth.uid() is not null) with check (auth.uid() is not null);
create policy "Angemeldete löschen Zettel" on public.posts for delete to authenticated using (auth.uid() is not null);

drop policy "Rat schreibt Termine" on public.events;
drop policy "Rat ändert Termine" on public.events;
drop policy "Rat löscht Termine" on public.events;
create policy "Angemeldete schreiben Termine" on public.events for insert to authenticated with check (auth.uid() is not null);
create policy "Angemeldete ändern Termine" on public.events for update to authenticated using (auth.uid() is not null) with check (auth.uid() is not null);
create policy "Angemeldete löschen Termine" on public.events for delete to authenticated using (auth.uid() is not null);

drop policy "Rat pflegt Mitglieder" on public.council_members;
drop policy "Rat ändert Mitglieder" on public.council_members;
drop policy "Rat entfernt Mitglieder" on public.council_members;
create policy "Angemeldete pflegen Mitglieder" on public.council_members for insert to authenticated with check (auth.uid() is not null);
create policy "Angemeldete ändern Mitglieder" on public.council_members for update to authenticated using (auth.uid() is not null) with check (auth.uid() is not null);
create policy "Angemeldete entfernen Mitglieder" on public.council_members for delete to authenticated using (auth.uid() is not null);