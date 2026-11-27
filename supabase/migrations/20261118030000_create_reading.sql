create table if not exists public.reading_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 200),
  author text,
  item_type text not null default 'book' check (item_type in ('book', 'bible', 'article')),
  unit text not null default 'page' check (unit in ('page', 'chapter', 'section')),
  current_position numeric(8,2) not null default 0,
  goal_position numeric(8,2),
  status text not null default 'active' check (status in ('active', 'completed', 'paused')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reading_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id uuid references public.reading_items(id) on delete set null,
  item_title text not null,
  status text not null default 'active' check (status in ('active', 'completed', 'discarded')),
  planned_seconds integer not null check (planned_seconds between 60 and 86400),
  actual_seconds integer not null default 0,
  start_position numeric(8,2) not null default 0,
  end_position numeric(8,2),
  unit text not null default 'page',
  keep_screen_awake boolean not null default true,
  note text,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists reading_sessions_one_active_per_user
  on public.reading_sessions (user_id) where status = 'active';
create index if not exists reading_sessions_user_completed_idx
  on public.reading_sessions (user_id, completed_at desc);

alter table public.reading_items enable row level security;
alter table public.reading_sessions enable row level security;

grant select, insert, update, delete on public.reading_items, public.reading_sessions to authenticated;
revoke all on public.reading_items, public.reading_sessions from anon;

do $$
declare table_name text;
begin
  foreach table_name in array array['reading_items','reading_sessions'] loop
    execute format('drop policy if exists "Owner read" on public.%I', table_name);
    execute format('create policy "Owner read" on public.%I for select to authenticated using ((select auth.uid()) = user_id)', table_name);
    execute format('drop policy if exists "Owner create" on public.%I', table_name);
    execute format('create policy "Owner create" on public.%I for insert to authenticated with check ((select auth.uid()) = user_id)', table_name);
    execute format('drop policy if exists "Owner update" on public.%I', table_name);
    execute format('create policy "Owner update" on public.%I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', table_name);
    execute format('drop policy if exists "Owner delete" on public.%I', table_name);
    execute format('create policy "Owner delete" on public.%I for delete to authenticated using ((select auth.uid()) = user_id)', table_name);
  end loop;
end $$;
