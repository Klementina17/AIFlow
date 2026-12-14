# Spec for database-signup-trigger-rls

branch: claude/feature/database-signup-trigger-rls

## Summary
Build the Supabase database for the AI Use-Case Tracker: the three tables (`departments`, `profiles`, `use_cases`), the sign-up trigger that creates a profile for every new user, and the Row Level Security (RLS) rules that decide who can read and change which rows. RLS means the database itself checks every request and only returns or changes rows the logged-in user is allowed to touch.

This feature is **database only**. All SQL is saved as files in `supabase/migrations/` (tables, trigger, functions, RLS policies) and `supabase/seed.sql` (sample data). The user runs the SQL by hand in the Supabase SQL editor. The frontend is **not** connected to Supabase in this feature; that happens in later features (auth, use-case form, manager review, dashboard).

Security lives in the database, not in the frontend. After this feature, an employee must not be able to break the rules even if they call the database directly with the anon key.

## Functional Requirements
- **Tables** (names and columns exactly as in CLAUDE.md; extra columns allowed)
  - `departments`: `id` (uuid primary key), `name` (text, required, unique).
  - `profiles`: `id` (uuid primary key, linked to the Supabase auth user and removed when that user is removed), `full_name` (text), `department_id` (linked to `departments`), `role` (text, only `employee` or `manager`, default `employee`), `created_at` (default now).
  - `use_cases`: `id` (uuid primary key), `user_id` (linked to `profiles`, the author), `title` (required), `problem` (required), `ai_tool` (only `ChatGPT`, `Claude`, `Copilot`, `Gemini`, `Other`), `department_id` (linked to `departments`), `hours_saved_per_week` (number, 0 or more), `status` (only `Idea`, `Testing`, `In use`, `Rejected`, default `Idea`), `manager_comment` (optional), `created_at` (default now), `updated_at` (set automatically on every change).
  - Allowed values (AI tool, status, role, hours ≥ 0, title/problem not empty) are enforced by the database, not only by the form.
- **Sign-up trigger**
  - When a new user is created in Supabase Auth, a trigger automatically creates their row in `profiles`.
  - `full_name` and `department_id` are taken from the extra sign-up data sent with the sign-up request.
  - `role` is **always** set to `employee` by the trigger. Any role sent in the sign-up data is ignored.
- **Updated-at**
  - `use_cases.updated_at` is set to the current time automatically on every update.
- **Helper to check for a manager**
  - A small database function answers "is the current user a manager?" so policies can use it. It must work without causing RLS to loop on the `profiles` table.
- **RLS on every table** (turned on for `departments`, `profiles`, `use_cases`)
  - `departments`: every logged-in user can read. Nobody can create, change or delete from the app.
  - `profiles`:
    - A user can read their own profile.
    - A manager can read all profiles (needed to show author names on the Review page).
    - A user can update their own `full_name` and `department_id`, but can **never** change their own `role` (or anyone else's).
    - No one creates profiles from the app; only the sign-up trigger does.
  - `use_cases`:
    - Employee can read, create, edit and delete **only their own** rows.
    - A new row must have `user_id` equal to the logged-in user.
    - A new row always starts with status `Idea` and no manager comment, whatever the app sends.
    - An employee can **not** change `status` or `manager_comment`, even on their own rows.
    - A manager can read **all** rows and can update `status` and `manager_comment` on any row.
    - A manager can still create, edit and delete their own use cases like an employee.
- **Column protection for `status` and `manager_comment`**
  - Because RLS works per row and not per column, this needs an extra mechanism (for example a trigger that rejects or resets those columns for non-managers, or column-level permissions plus a database function for managers).
  - **Before writing it, Claude must explain the options in plain language and let the user choose** (as required by CLAUDE.md).
- **Seed data** (`supabase/seed.sql`)
  - Departments: at least Sales, Marketing, Finance, HR, IT.
  - At least 10 sample use cases across at least 3 departments, covering all 4 statuses and all 5 AI tools, matching the fake data already in `src/data/fakeData.js` where possible.
  - Seed use cases need real author profiles. The spec allows either creating demo users first (via sign-up in the app or the Supabase dashboard) and then running the seed, or another simple approach agreed in the plan. The order of steps must be written down clearly.
- **Demo manager account**
  - Document the by-hand steps to create the demo manager: sign up normally, then change `role` to `manager` in the Supabase table editor.
- **Documentation**
  - Update CLAUDE.md folder structure if file names change.
  - Write a short, step-by-step "how to run the SQL" guide (which files, in which order) and a "how to test the security rules" checklist.

## Possible Edge Cases
- Sign-up without department or full name in the extra data: the trigger must not crash the sign-up; decide whether to store empty values or reject the sign-up.
- Sign-up data that includes `role: manager`: the profile must still be `employee`.
- An employee sends an update that changes `user_id` on their own use case to another user's id: must be blocked.
- An employee creates a use case with status `In use` or a manager comment: must be stored as `Idea` with no comment (or rejected).
- An employee edits their own use case and includes the same, unchanged status in the request: normal edits must still work.
- A manager edits another person's title or problem: decide whether managers may only change `status`/`manager_comment` on others' rows (recommended) or everything.
- A user tries to update their own profile `role` directly: must fail.
- A manager demotes themselves or another user from the app: not allowed; role is only changed in the Supabase dashboard.
- Department is deleted while use cases or profiles point to it: deleting should be blocked (no app path deletes departments anyway).
- Logged-out (anonymous) requests: must see no use cases, no profiles and no departments (except what sign-up needs — see Open Questions).
- Running the migration twice: should fail clearly or be safe, not leave a half-built database.
- Negative or non-number hours saved: rejected by the database.

## Acceptance Criteria
- All SQL lives in `supabase/migrations/` and `supabase/seed.sql`; running them in order in an empty Supabase project builds the full database with no errors.
- The three tables exist with exactly the table and column names from CLAUDE.md.
- RLS is turned on for all three tables (visible in the Supabase dashboard).
- Signing up a new user creates a `profiles` row with the given full name and department and role `employee`.
- Sending `role: manager` in sign-up data still results in role `employee`.
- As an employee: can read, create, edit and delete own use cases; cannot read another employee's use case; cannot change `status` or `manager_comment` on own use case; cannot change own `role`.
- As a manager: can read all use cases and all profiles; can change `status` and `manager_comment` on any use case.
- A logged-in user can read all departments.
- `updated_at` changes automatically when a use case is edited.
- Seed data gives at least 10 use cases across at least 3 departments.
- No `service_role` key appears anywhere in the repository; `.env` is not committed.
- A written test checklist explains how to verify each rule by hand in the Supabase dashboard or the app.

## Open Questions
All answered during planning:
- **Protecting `status` and `manager_comment`:** a guard trigger (Option A) that refuses forbidden changes with an error.
- **Departments before login:** logged-out visitors can read department names only; nobody can add, change or delete departments from the app.
- **Seed authors:** 4 demo users are created by hand in the Supabase dashboard (`manager@demo.com`, `klementina@demo.com`, `kirila@demo.com`, `damjan@demo.com`); `seed.sql` finds them by email.
- **Manager editing others' use cases:** only `status` and `manager_comment`.
- **Migration files:** three smaller files (tables; functions and triggers; RLS policies).
- **Profiles:** cannot be changed from the app at all (read-only after sign-up); the role is set by hand in the dashboard.
- **Functions with extra rights** use a fixed, empty `search_path` for safety.

## Testing Guidelines
Create a test file(s) in the ./tests folder for the new feature and create meaningful tests for the following cases, without going too heavy:
- The migration SQL turns on RLS for `departments`, `profiles` and `use_cases` (check the SQL text for each table).
- The sign-up trigger sets `role` to `employee` and does not read a role from the sign-up data.
- The `use_cases` table limits `ai_tool` and `status` to the allowed values and defaults `status` to `Idea`.
- The seed file contains at least 10 use cases and at least 3 departments.
- No file in the repository (outside `node_modules` and `.env`) contains the text `service_role`.
- Because real security can only be proved against a live database, also include a short manual test checklist (in the plan or docs) for: employee reading another employee's use case, employee changing own status, employee changing own role, manager changing status and comment — the employee actions must fail and the manager actions must succeed.
