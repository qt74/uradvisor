-- Apply after 0000_plan_advisor_backend.sql through the Supabase SQL editor.
-- The server API publishes after authenticating and checking the administrator role.
create table if not exists public.published_catalog (
  id text primary key check (id = 'main'),
  payload jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.published_catalog enable row level security;
revoke all on public.published_catalog from anon, authenticated;
grant select, insert, update on public.published_catalog to service_role;
