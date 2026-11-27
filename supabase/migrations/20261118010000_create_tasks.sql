create extension if not exists pgcrypto;

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 240),
  project text,
  notes text,
  planned_date date,
  planned_time time,
  due_date date,
  priority text not null default 'Normal' check (priority in ('Urgent', 'Medium', 'Normal')),
  top_priority_position smallint check (top_priority_position between 1 and 3),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists tasks_one_top_priority_per_slot
  on public.tasks (user_id, top_priority_position)
  where top_priority_position is not null and completed_at is null;

create index if not exists tasks_user_planned_date_idx
  on public.tasks (user_id, planned_date);

alter table public.tasks enable row level security;

grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.tasks to authenticated;
revoke all on table public.tasks from anon;

drop policy if exists "Users can read their tasks" on public.tasks;
create policy "Users can read their tasks" on public.tasks
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Users can create their tasks" on public.tasks;
create policy "Users can create their tasks" on public.tasks
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their tasks" on public.tasks;
create policy "Users can update their tasks" on public.tasks
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their tasks" on public.tasks;
create policy "Users can delete their tasks" on public.tasks
  for delete to authenticated using ((select auth.uid()) = user_id);

create or replace function public.set_tasks_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists tasks_set_updated_at on public.tasks;
create trigger tasks_set_updated_at
before update on public.tasks
for each row execute function public.set_tasks_updated_at();
