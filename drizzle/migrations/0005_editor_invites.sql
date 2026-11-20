create table public.editor_invites (
  username text primary key
);

grant all on public.editor_invites to service_role;

alter table public.editor_invites enable row level security;

create or replace function public.grant_invited_editor()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if exists (select 1 from public.editor_invites where username = lower(new.username)) then
    insert into public.user_roles (user_id, role) values (new.id, 'rat'::public.app_role)
    on conflict do nothing;
  end if;
  return new;
end;
$$;

revoke execute on function public.grant_invited_editor() from public, anon, authenticated;

create trigger profiles_grant_invited_editor after insert on public.profiles
for each row execute function public.grant_invited_editor();