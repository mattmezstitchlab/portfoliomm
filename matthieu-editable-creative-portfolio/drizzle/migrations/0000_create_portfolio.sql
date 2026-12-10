create table public.portfolio (
  id int primary key default 1 check (id = 1),
  owner_id uuid references auth.users(id) on delete set null,
  content jsonb,
  updated_at timestamptz not null default now()
);
alter table public.portfolio enable row level security;
grant select on public.portfolio to anon, authenticated;
grant update on public.portfolio to authenticated;
create policy "public read" on public.portfolio for select to anon, authenticated using (true);
create policy "owner update" on public.portfolio for update to authenticated
  using (owner_id is null or owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));
insert into public.portfolio (id) values (1);