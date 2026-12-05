-- 8. Real keep-alive heartbeat (a WRITE, which Supabase counts as activity).
--    Called by the GitHub Action (twice daily) and the Vercel cron (daily).
create table if not exists public.keepalive (
  id smallint primary key default 1 check (id = 1),
  beats bigint not null default 0,
  last_beat timestamptz not null default now(),
  last_source text
);
alter table public.keepalive enable row level security;

create or replace function public.keepalive_beat(src text default 'unknown')
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare r public.keepalive;
begin
  insert into public.keepalive (id, beats, last_beat, last_source)
  values (1, 1, now(), left(src, 40))
  on conflict (id) do update
    set beats = public.keepalive.beats + 1, last_beat = now(), last_source = left(src, 40)
  returning * into r;
  return jsonb_build_object('beats', r.beats, 'last_beat', r.last_beat, 'source', r.last_source);
end;
$$;
grant execute on function public.keepalive_beat(text) to anon, authenticated;
