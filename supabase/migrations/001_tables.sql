-- =====================================================================
-- 001_tables.sql
-- Creates the 3 tables of the AI Use-Case Tracker.
-- Run this file FIRST, once, in the Supabase SQL editor.
-- =====================================================================


-- ---------------------------------------------------------------------
-- departments: the list of company departments (Sales, IT, ...)
-- ---------------------------------------------------------------------
create table public.departments (
  id   uuid primary key default gen_random_uuid(),
  name text not null unique check (length(trim(name)) > 0)
);


-- ---------------------------------------------------------------------
-- profiles: one row per user, created automatically at sign-up
-- (see the sign-up trigger in 002_functions_triggers.sql).
-- ---------------------------------------------------------------------
create table public.profiles (
  -- Same id as the login user. If the login user is deleted, the profile goes too.
  id            uuid primary key references auth.users (id) on delete cascade,
  full_name     text,
  -- A department that is still used cannot be deleted (no "on delete" = blocked).
  department_id uuid references public.departments (id),
  role          text not null default 'employee'
                check (role in ('employee', 'manager')),
  created_at    timestamptz not null default now()
);


-- ---------------------------------------------------------------------
-- use_cases: the AI use cases that employees log
-- ---------------------------------------------------------------------
create table public.use_cases (
  id                   uuid primary key default gen_random_uuid(),
  -- The author. If the author's profile is deleted, their use cases go too.
  user_id              uuid not null references public.profiles (id) on delete cascade,
  title                text not null check (length(trim(title)) > 0),
  problem              text not null check (length(trim(problem)) > 0),
  ai_tool              text not null
                       check (ai_tool in ('ChatGPT', 'Claude', 'Copilot', 'Gemini', 'Other')),
  department_id        uuid not null references public.departments (id),
  hours_saved_per_week numeric not null default 0
                       check (hours_saved_per_week >= 0),
  status               text not null default 'Idea'
                       check (status in ('Idea', 'Testing', 'In use', 'Rejected')),
  manager_comment      text,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);
