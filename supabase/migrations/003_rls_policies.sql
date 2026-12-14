-- =====================================================================
-- 003_rls_policies.sql
-- Row Level Security (RLS): the database checks every request and only
-- allows the rows each user may see or change.
-- With RLS on, everything is BLOCKED unless a policy below allows it.
-- Run this file THIRD, after 002_functions_triggers.sql.
--
-- "anon"          = a visitor who is not logged in
-- "authenticated" = a logged-in user
-- auth.uid()      = the id of the logged-in user
-- =====================================================================


-- Turn RLS on for every table.
alter table public.departments enable row level security;
alter table public.profiles    enable row level security;
alter table public.use_cases   enable row level security;


-- ---------------------------------------------------------------------
-- departments
-- Everyone (also logged-out visitors, for the sign-up dropdown) can read.
-- No insert/update/delete policies = nobody can change departments
-- from the app. Change them in the Supabase dashboard if needed.
-- ---------------------------------------------------------------------
create policy "Anyone can read departments"
  on public.departments
  for select
  to anon, authenticated
  using (true);


-- ---------------------------------------------------------------------
-- profiles
-- Read: your own profile; managers can read all (for author names).
-- No insert policy: only the sign-up trigger creates profiles.
-- No update policy: profiles cannot be changed from the app, so nobody
--   can change their own role. The manager role is set by hand in the
--   Supabase dashboard (the dashboard is not limited by RLS).
-- No delete policy: profiles are removed only with their login user.
-- ---------------------------------------------------------------------
create policy "Users read own profile, managers read all"
  on public.profiles
  for select
  to authenticated
  using (id = auth.uid() or public.is_manager());


-- ---------------------------------------------------------------------
-- use_cases
-- Which COLUMNS may change is checked by the guard trigger in
-- 002_functions_triggers.sql. These policies decide which ROWS.
-- ---------------------------------------------------------------------

-- Read: employees see their own; managers see all.
create policy "Read own use cases, managers read all"
  on public.use_cases
  for select
  to authenticated
  using (user_id = auth.uid() or public.is_manager());

-- Create: only as yourself (user_id must be your own id).
create policy "Create own use cases"
  on public.use_cases
  for insert
  to authenticated
  with check (user_id = auth.uid());

-- Edit: your own rows; managers may edit any row
-- (the guard trigger limits managers to status + comment on others' rows).
create policy "Edit own use cases, managers edit all"
  on public.use_cases
  for update
  to authenticated
  using (user_id = auth.uid() or public.is_manager())
  with check (user_id = auth.uid() or public.is_manager());

-- Delete: only your own rows (also for managers).
create policy "Delete own use cases"
  on public.use_cases
  for delete
  to authenticated
  using (user_id = auth.uid());
