-- =====================================================================
-- 002_functions_triggers.sql
-- Database functions and triggers (code that runs automatically
-- inside the database when something happens).
-- Run this file SECOND, after 001_tables.sql.
--
-- Safety note: every function has a fixed "search_path" (set to empty)
-- and writes table names in full (public.profiles, auth.users).
-- This stops anyone from tricking a function into using a fake table
-- with the same name. It matters most for "security definer" functions,
-- which run with the rights of their owner instead of the caller.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. is_manager(): is the logged-in user a manager?
--    Used by the RLS policies in 003_rls_policies.sql.
--    "security definer" lets it read profiles without the profiles
--    RLS rules calling this function again (which would loop forever).
-- ---------------------------------------------------------------------
create function public.is_manager()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'manager'
  );
$$;


-- ---------------------------------------------------------------------
-- 2. Sign-up trigger: create a profile for every new login user.
--    full_name and department_id come from the sign-up form
--    (sent as extra "user metadata" with the sign-up request).
--    role is ALWAYS 'employee'. A role sent by the form is ignored.
-- ---------------------------------------------------------------------
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, department_id, role)
  values (
    new.id,
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(new.raw_user_meta_data ->> 'department_id', '')::uuid,
    'employee'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();


-- ---------------------------------------------------------------------
-- 3. updated_at: set to "now" every time a use case is changed.
-- ---------------------------------------------------------------------
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger use_cases_set_updated_at
  before update on public.use_cases
  for each row
  execute function public.set_updated_at();


-- ---------------------------------------------------------------------
-- 4. Guard trigger for use_cases (Option A).
--    RLS decides WHICH ROWS a user may change. This trigger decides
--    WHICH COLUMNS they may change, and refuses forbidden changes
--    with an error.
-- ---------------------------------------------------------------------
create function public.guard_use_case_changes()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- No logged-in app user = the change comes from the Supabase dashboard
  -- or SQL editor (for example seed.sql). Allow it.
  -- Logged-out app visitors cannot get here: RLS gives them no access
  -- to use_cases at all.
  if auth.uid() is null then
    return new;
  end if;

  -- New use case: always starts as 'Idea' with no manager comment,
  -- whatever the app sent.
  if tg_op = 'INSERT' then
    new.status := 'Idea';
    new.manager_comment := null;
    return new;
  end if;

  -- From here on: an UPDATE of an existing use case.

  -- Nobody can give a use case to another person or change its creation date.
  if new.user_id is distinct from old.user_id
     or new.created_at is distinct from old.created_at then
    raise exception 'You cannot change the author or creation date of a use case.'
      using errcode = '42501';
  end if;

  if public.is_manager() then
    -- A manager reviewing SOMEONE ELSE'S use case may only change
    -- status and manager_comment.
    if old.user_id <> auth.uid()
       and (new.title, new.problem, new.ai_tool, new.department_id, new.hours_saved_per_week)
           is distinct from
           (old.title, old.problem, old.ai_tool, old.department_id, old.hours_saved_per_week) then
      raise exception 'Managers can only change the status and comment of other people''s use cases.'
        using errcode = '42501';
    end if;
  else
    -- An employee may never change status or manager_comment,
    -- not even on their own use case.
    if new.status is distinct from old.status
       or new.manager_comment is distinct from old.manager_comment then
      raise exception 'Only a manager can change the status or manager comment.'
        using errcode = '42501';
    end if;
  end if;

  return new;
end;
$$;

create trigger use_cases_guard
  before insert or update on public.use_cases
  for each row
  execute function public.guard_use_case_changes();
