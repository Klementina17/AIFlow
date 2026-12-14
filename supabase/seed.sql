-- =====================================================================
-- seed.sql
-- Sample data: 5 departments, names for the 4 demo users,
-- and 13 sample use cases (same as src/data/fakeData.js).
--
-- BEFORE running this file, create these 4 users in the Supabase
-- dashboard (Authentication > Users > Add user):
--   manager@demo.com, klementina@demo.com, kirila@demo.com, damjan@demo.com
--
-- Safe to run more than once: rows that already exist are skipped.
-- No passwords are stored in this file.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. Departments
-- ---------------------------------------------------------------------
insert into public.departments (name) values
  ('Sales'),
  ('Marketing'),
  ('Finance'),
  ('HR'),
  ('IT')
on conflict (name) do nothing;


-- ---------------------------------------------------------------------
-- 2. Stop with a clear message if a demo user is missing.
-- ---------------------------------------------------------------------
do $$
declare
  missing text;
begin
  select string_agg(demo.email, ', ') into missing
  from unnest(array[
    'manager@demo.com',
    'klementina@demo.com',
    'kirila@demo.com',
    'damjan@demo.com'
  ]) as demo (email)
  where not exists (select 1 from auth.users u where u.email = demo.email);

  if missing is not null then
    raise exception 'Create these users first (Authentication > Users > Add user): %', missing;
  end if;
end $$;


-- ---------------------------------------------------------------------
-- 3. Names and departments for the demo users.
--    (Users added in the dashboard have no name or department yet.)
--    The manager ROLE is NOT set here: set it by hand in the
--    Table editor (profiles > role > manager).
-- ---------------------------------------------------------------------
update public.profiles p
set full_name     = v.full_name,
    department_id = d.id
from (values
  ('manager@demo.com',    'Demo Manager', 'IT'),
  ('klementina@demo.com', 'Klementina',   'Marketing'),
  ('kirila@demo.com',     'Kirila',       'Sales'),
  ('damjan@demo.com',     'Damjan',       'Finance')
) as v (email, full_name, department)
join auth.users u on u.email = v.email
join public.departments d on d.name = v.department
where p.id = u.id;


-- ---------------------------------------------------------------------
-- 4. Sample use cases.
--    Skips a use case if the same author already has one with that title.
-- ---------------------------------------------------------------------
insert into public.use_cases (
  user_id, title, problem, ai_tool, department_id,
  hours_saved_per_week, status, manager_comment, created_at, updated_at
)
select
  u.id, v.title, v.problem, v.ai_tool, d.id,
  v.hours, v.status, v.manager_comment,
  v.created_at::timestamptz, v.updated_at::timestamptz
from (values
  ('klementina@demo.com', 'Write first drafts of social media posts',
   'Writing weekly posts for three channels took most of Monday morning.',
   'ChatGPT', 'Marketing', 3, 'In use',
   'Great result, please share your prompts with the team.',
   '2026-11-02 09:00:00+00', '2026-11-10 09:00:00+00'),

  ('klementina@demo.com', 'Summarize customer survey answers and find the most common complaints and ideas across all regions',
   'We get hundreds of free-text survey answers every month. Reading them all by hand is slow, and we often miss patterns that repeat across different regions and product lines.',
   'Claude', 'Marketing', 4.5, 'Testing', null,
   '2026-11-20 10:30:00+00', '2026-11-20 10:30:00+00'),

  ('klementina@demo.com', 'Generate image ideas for campaign mood boards',
   'Finding a starting point for campaign visuals takes long brainstorming meetings.',
   'Gemini', 'Marketing', 0, 'Idea', null,
   '2026-12-05 14:00:00+00', '2026-12-05 14:00:00+00'),

  ('klementina@demo.com', 'Translate newsletters into German',
   'An outside agency translated our newsletter, which was slow and expensive.',
   'Other', 'Marketing', 1.5, 'Rejected',
   'Quality was not good enough for customers. Keep the agency for now.',
   '2026-10-15 08:15:00+00', '2026-10-25 08:15:00+00'),

  ('kirila@demo.com', 'Prepare call notes before client meetings',
   'Collecting background info on a client from emails and the CRM took 30 minutes per meeting.',
   'Copilot', 'Sales', 5, 'In use',
   'Approved for the whole sales team.',
   '2026-10-20 11:00:00+00', '2026-11-01 11:00:00+00'),

  ('kirila@demo.com', 'Draft follow-up emails after demos',
   'Writing a personal follow-up email after every demo was repetitive.',
   'ChatGPT', 'Sales', 2, 'Testing', null,
   '2026-11-25 13:45:00+00', '2026-11-25 13:45:00+00'),

  ('kirila@demo.com', 'Score leads from website forms',
   'Sales reps spend time on leads that never buy.',
   'Other', 'Sales', 0, 'Idea', null,
   '2026-12-08 09:20:00+00', '2026-12-08 09:20:00+00'),

  ('damjan@demo.com', 'Check invoices against purchase orders',
   'Matching invoice lines to purchase orders by hand is slow and error-prone.',
   'Claude', 'Finance', 6, 'In use',
   'Keep a human check on invoices over 10,000 EUR.',
   '2026-09-30 07:50:00+00', '2026-10-12 07:50:00+00'),

  ('damjan@demo.com', 'Write Excel formulas for monthly reports',
   'Building complex formulas for the monthly report often took hours of trial and error.',
   'Copilot', 'Finance', 1.5, 'In use', null,
   '2026-11-12 15:10:00+00', '2026-11-12 15:10:00+00'),

  ('damjan@demo.com', 'Forecast cash flow from past data',
   'Our cash flow forecast is built by hand in a spreadsheet each quarter.',
   'Gemini', 'Finance', 2.5, 'Rejected',
   'Numbers were not reliable enough.',
   '2026-10-05 10:00:00+00', '2026-10-18 10:00:00+00'),

  ('manager@demo.com', 'Answer common IT helpdesk questions',
   'The same password and VPN questions come in every day.',
   'ChatGPT', 'IT', 4, 'Testing',
   'Test with the HR team first.',
   '2026-11-28 08:00:00+00', '2026-11-30 08:00:00+00'),

  ('manager@demo.com', 'Review code for common bugs',
   'Code reviews take a long time and small bugs still slip through.',
   'Claude', 'IT', 3.5, 'In use', null,
   '2026-10-28 16:30:00+00', '2026-11-05 16:30:00+00'),

  ('klementina@demo.com', 'Write code with AI suggestions',
   'Writing repeated code like forms, tests and small helper functions took a big part of every developer''s week. Copilot suggests this code while typing, so developers can focus on the harder parts.',
   'Copilot', 'IT', 5, 'Idea', null,
   '2026-12-14 10:00:00+00', '2026-12-14 10:00:00+00')
) as v (email, title, problem, ai_tool, department, hours, status, manager_comment, created_at, updated_at)
join auth.users u on u.email = v.email
join public.departments d on d.name = v.department
where not exists (
  select 1
  from public.use_cases uc
  where uc.user_id = u.id
    and uc.title = v.title
);
