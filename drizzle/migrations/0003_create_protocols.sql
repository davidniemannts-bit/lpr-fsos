create table public.protocols (
  id uuid primary key default gen_random_uuid(),
  meeting_date date not null default current_date,
  title text not null default '',
  roles jsonb not null default '{}'::jsonb,
  absent text[] not null default '{}',
  topics jsonb not null default '[]'::jsonb,
  notes text not null default '',
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

grant select, insert, update, delete on public.protocols to authenticated;
grant all on public.protocols to service_role;

alter table public.protocols enable row level security;

create policy "LPR liest Protokolle" on public.protocols for select to authenticated using (public.is_lpr(auth.uid()));
create policy "LPR schreibt Protokolle" on public.protocols for insert to authenticated with check (public.is_lpr(auth.uid()));
create policy "LPR ändert Protokolle" on public.protocols for update to authenticated using (public.is_lpr(auth.uid())) with check (public.is_lpr(auth.uid()));
create policy "LPR löscht Protokolle" on public.protocols for delete to authenticated using (public.is_lpr(auth.uid()));

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger protocols_touch before update on public.protocols
for each row execute function public.touch_updated_at();