create table if not exists public.workout_templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 80),
  short_name text,
  planned_weekdays smallint[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.workout_exercises (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references public.workout_templates(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  position smallint not null,
  optional boolean not null default false,
  tracking_mode text not null default 'weighted' check (tracking_mode in ('weighted', 'bodyweight', 'per_leg')),
  unit text not null default 'kg',
  target_sets smallint not null default 3 check (target_sets between 1 and 20),
  target_reps smallint not null default 8 check (target_reps between 1 and 500),
  created_at timestamptz not null default now(),
  unique (template_id, position)
);

create table if not exists public.workout_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  template_id uuid references public.workout_templates(id) on delete set null,
  template_name text not null,
  status text not null default 'active' check (status in ('active', 'completed', 'discarded')),
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  duration_seconds integer not null default 0,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists workout_sessions_one_active_per_user
  on public.workout_sessions (user_id) where status = 'active';

create table if not exists public.workout_sets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  session_id uuid not null references public.workout_sessions(id) on delete cascade,
  exercise_id uuid references public.workout_exercises(id) on delete set null,
  exercise_name text not null,
  set_number smallint not null check (set_number between 1 and 50),
  weight numeric(7,2),
  reps smallint not null check (reps between 0 and 1000),
  unit text not null default 'kg',
  logged_at timestamptz not null default now(),
  unique (session_id, exercise_name, set_number)
);

create index if not exists workout_sessions_user_completed_idx on public.workout_sessions (user_id, completed_at desc);
create index if not exists workout_sets_session_idx on public.workout_sets (session_id, logged_at);

alter table public.workout_templates enable row level security;
alter table public.workout_exercises enable row level security;
alter table public.workout_sessions enable row level security;
alter table public.workout_sets enable row level security;

grant select, insert, update, delete on public.workout_templates, public.workout_exercises, public.workout_sessions, public.workout_sets to authenticated;
revoke all on public.workout_templates, public.workout_exercises, public.workout_sessions, public.workout_sets from anon;

do $$
declare table_name text;
begin
  foreach table_name in array array['workout_templates','workout_exercises','workout_sessions','workout_sets'] loop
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
