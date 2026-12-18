create schema if not exists private;

create table if not exists private.code_execution_limits (
  user_id uuid primary key references auth.users(id) on delete cascade,
  window_started_at timestamptz not null default now(),
  request_count integer not null default 0 check (request_count >= 0)
);

revoke all on schema private from public, anon, authenticated;
revoke all on table private.code_execution_limits from public, anon, authenticated;
alter table private.code_execution_limits enable row level security;

create or replace function public.consume_code_execution_quota(p_user_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  allowed boolean;
begin
  insert into private.code_execution_limits (user_id, window_started_at, request_count)
  values (p_user_id, now(), 1)
  on conflict (user_id) do update
  set
    window_started_at = case
      when private.code_execution_limits.window_started_at <= now() - interval '1 minute' then now()
      else private.code_execution_limits.window_started_at
    end,
    request_count = case
      when private.code_execution_limits.window_started_at <= now() - interval '1 minute' then 1
      else private.code_execution_limits.request_count + 1
    end;

  select request_count <= 10
  into allowed
  from private.code_execution_limits
  where user_id = p_user_id;

  return coalesce(allowed, false);
end;
$$;

revoke all on function public.consume_code_execution_quota(uuid) from public, anon, authenticated;
grant execute on function public.consume_code_execution_quota(uuid) to service_role;
