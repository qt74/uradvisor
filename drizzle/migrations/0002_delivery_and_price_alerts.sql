create table if not exists public.owner_email_requests (id uuid primary key, created_at timestamptz not null default now());
alter table public.owner_email_requests enable row level security;
create or replace function public.claim_owner_email(request_id uuid) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  perform pg_advisory_xact_lock(410921);
  if exists(select 1 from owner_email_requests where id=request_id and created_at > now()-interval '24 hours') then return true; end if;
  if (select count(*) from owner_email_requests where created_at > now()-interval '15 minutes') >= 10 then return false; end if;
  delete from owner_email_requests where created_at < now()-interval '24 hours';
  insert into owner_email_requests(id) values(request_id);
  return true;
end; $$;
revoke all on function public.claim_owner_email(uuid) from public, anon, authenticated;
grant execute on function public.claim_owner_email(uuid) to service_role;
create table if not exists public.price_alert_outbox (id text primary key, payload jsonb not null, email_id text, created_at timestamptz not null default now());
alter table public.price_alert_outbox enable row level security;
revoke all on public.owner_email_requests, public.price_alert_outbox from anon, authenticated;
grant all on public.owner_email_requests, public.price_alert_outbox to service_role;

create table if not exists public.price_job_lock (id integer primary key check(id=1), token uuid, started_at timestamptz);
alter table public.price_job_lock enable row level security;
create or replace function public.claim_price_job(request_id uuid) returns boolean language plpgsql security definer set search_path=public as $$
begin
 perform pg_advisory_xact_lock(410922);
 if exists(select 1 from price_job_lock where id=1 and started_at>now()-interval '15 minutes') then return false; end if;
 insert into price_job_lock(id,token,started_at) values(1,request_id,now()) on conflict(id) do update set token=excluded.token,started_at=excluded.started_at;
 return true;
end; $$;
create or replace function public.release_price_job(request_id uuid) returns void language sql security definer set search_path=public as $$ delete from price_job_lock where token=request_id; $$;
revoke all on public.price_job_lock from anon,authenticated;
revoke all on function public.claim_price_job(uuid), public.release_price_job(uuid) from public,anon,authenticated;
grant execute on function public.claim_price_job(uuid), public.release_price_job(uuid) to service_role;
