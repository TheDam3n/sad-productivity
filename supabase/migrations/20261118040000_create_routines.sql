create table if not exists public.routine_groups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 80),
  time_of_day time,
  position smallint not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  routine_id uuid not null references public.routine_groups(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 120),
  weekdays smallint[] not null default '{0,1,2,3,4,5,6}',
  linked_type text not null default 'simple' check (linked_type in ('simple','reading','workout')),
  position smallint not null default 1,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.habit_checkins (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid not null references public.habits(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  occurrence_date date not null,
  status text not null default 'completed' check (status in ('pending','completed','skipped','rescheduled')),
  completed_at timestamptz,
  rescheduled_to date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (habit_id, occurrence_date)
);

create index if not exists habit_checkins_user_date_idx on public.habit_checkins (user_id, occurrence_date desc);
alter table public.routine_groups enable row level security;
alter table public.habits enable row level security;
alter table public.habit_checkins enable row level security;
grant select, insert, update, delete on public.routine_groups, public.habits, public.habit_checkins to authenticated;
revoke all on public.routine_groups, public.habits, public.habit_checkins from anon;

do $$
declare table_name text;
begin
  foreach table_name in array array['routine_groups','habits','habit_checkins'] loop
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
