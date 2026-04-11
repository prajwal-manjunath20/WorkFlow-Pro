create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users (id) on delete set null,
  name text not null,
  email text not null unique,
  role text not null check (role in ('Admin', 'Employee')),
  active boolean not null default true,
  title text not null default 'Team Member',
  avatar_url text not null default '',
  notification_prefs jsonb not null default '{"assignments": true, "overdue": true, "comments": true}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from public.profiles
    where auth_user_id = auth.uid()
      and role = 'Admin'
      and active = true
  );
$$;

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  deadline timestamptz not null,
  status text not null check (status in ('Active', 'On Hold', 'Completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.project_members (
  project_id uuid not null references public.projects (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  primary key (project_id, user_id)
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  assignee_id uuid references public.profiles (id) on delete set null,
  project_id uuid not null references public.projects (id) on delete cascade,
  priority text not null check (priority in ('Low', 'Medium', 'High', 'Critical')),
  due_date timestamptz not null,
  status text not null check (status in ('To Do', 'In Progress', 'Review', 'Done')),
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.task_comments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks (id) on delete cascade,
  user_id uuid references public.profiles (id) on delete set null,
  user_name text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.task_activity (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks (id) on delete cascade,
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type text not null check (type in ('assignment', 'overdue', 'comment')),
  message text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_projects_deadline
on public.projects (deadline);

create index if not exists idx_tasks_project_id
on public.tasks (project_id);

create index if not exists idx_tasks_assignee_id
on public.tasks (assignee_id);

create index if not exists idx_tasks_due_date
on public.tasks (due_date);

create index if not exists idx_tasks_status_updated_at
on public.tasks (status, updated_at desc);

create index if not exists idx_task_comments_task_id_created_at
on public.task_comments (task_id, created_at desc);

create index if not exists idx_task_activity_task_id_created_at
on public.task_activity (task_id, created_at desc);

create index if not exists idx_notifications_user_id_created_at
on public.notifications (user_id, created_at desc);

create index if not exists idx_notifications_user_id_read
on public.notifications (user_id, read);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at
before update on public.projects
for each row execute function public.set_updated_at();

drop trigger if exists tasks_set_updated_at on public.tasks;
create trigger tasks_set_updated_at
before update on public.tasks
for each row execute function public.set_updated_at();

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (auth_user_id, name, email, role, title)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data ->> 'role', 'Employee'),
    coalesce(new.raw_user_meta_data ->> 'title', 'Team Member')
  )
  on conflict (email) do update
  set auth_user_id = excluded.auth_user_id,
      updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_auth_user();

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.project_members enable row level security;
alter table public.tasks enable row level security;
alter table public.task_comments enable row level security;
alter table public.task_activity enable row level security;
alter table public.notifications enable row level security;

drop policy if exists "profiles_select_authenticated" on public.profiles;
create policy "profiles_select_authenticated"
on public.profiles for select
to authenticated
using (true);

drop policy if exists "profiles_insert_self_or_admin" on public.profiles;
create policy "profiles_insert_self_or_admin"
on public.profiles for insert
to authenticated
with check (
  public.is_admin()
  or auth.uid() = auth_user_id
);

drop policy if exists "profiles_update_self_or_admin_or_claim" on public.profiles;
create policy "profiles_update_self_or_admin_or_claim"
on public.profiles for update
to authenticated
using (
  public.is_admin()
  or auth.uid() = auth_user_id
  or (auth.jwt() ->> 'email') = email
)
with check (
  public.is_admin()
  or auth.uid() = auth_user_id
  or (auth.jwt() ->> 'email') = email
);

drop policy if exists "projects_select_authenticated" on public.projects;
create policy "projects_select_authenticated"
on public.projects for select
to authenticated
using (true);

drop policy if exists "projects_admin_manage" on public.projects;
create policy "projects_admin_manage"
on public.projects for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "project_members_select_authenticated" on public.project_members;
create policy "project_members_select_authenticated"
on public.project_members for select
to authenticated
using (true);

drop policy if exists "project_members_admin_manage" on public.project_members;
create policy "project_members_admin_manage"
on public.project_members for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "tasks_select_authenticated" on public.tasks;
create policy "tasks_select_authenticated"
on public.tasks for select
to authenticated
using (true);

drop policy if exists "tasks_insert_admin" on public.tasks;
create policy "tasks_insert_admin"
on public.tasks for insert
to authenticated
with check (public.is_admin());

drop policy if exists "tasks_update_admin_or_assignee" on public.tasks;
create policy "tasks_update_admin_or_assignee"
on public.tasks for update
to authenticated
using (
  public.is_admin()
  or assignee_id in (select id from public.profiles where auth_user_id = auth.uid())
)
with check (
  public.is_admin()
  or assignee_id in (select id from public.profiles where auth_user_id = auth.uid())
);

drop policy if exists "tasks_delete_admin" on public.tasks;
create policy "tasks_delete_admin"
on public.tasks for delete
to authenticated
using (public.is_admin());

drop policy if exists "task_comments_select_authenticated" on public.task_comments;
create policy "task_comments_select_authenticated"
on public.task_comments for select
to authenticated
using (true);

drop policy if exists "task_comments_insert_authenticated" on public.task_comments;
create policy "task_comments_insert_authenticated"
on public.task_comments for insert
to authenticated
with check (true);

drop policy if exists "task_activity_select_authenticated" on public.task_activity;
create policy "task_activity_select_authenticated"
on public.task_activity for select
to authenticated
using (true);

drop policy if exists "task_activity_insert_authenticated" on public.task_activity;
create policy "task_activity_insert_authenticated"
on public.task_activity for insert
to authenticated
with check (true);

drop policy if exists "notifications_select_authenticated" on public.notifications;
create policy "notifications_select_authenticated"
on public.notifications for select
to authenticated
using (true);

drop policy if exists "notifications_insert_authenticated" on public.notifications;
create policy "notifications_insert_authenticated"
on public.notifications for insert
to authenticated
with check (true);

drop policy if exists "notifications_update_owner_or_admin" on public.notifications;
create policy "notifications_update_owner_or_admin"
on public.notifications for update
to authenticated
using (
  public.is_admin()
  or user_id in (select id from public.profiles where auth_user_id = auth.uid())
)
with check (
  public.is_admin()
  or user_id in (select id from public.profiles where auth_user_id = auth.uid())
);
