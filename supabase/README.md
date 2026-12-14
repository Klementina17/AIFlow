# Supabase database setup

All SQL for the AI Use-Case Tracker lives in this folder. Run it by hand in the
**Supabase SQL editor** (left menu > SQL Editor > New query), in this order.

| Order | File | What it does |
|---|---|---|
| 1 | `migrations/001_tables.sql` | Creates `departments`, `profiles`, `use_cases` |
| 2 | `migrations/002_functions_triggers.sql` | Sign-up trigger, `updated_at` trigger, `is_manager()`, guard trigger |
| 3 | `migrations/003_rls_policies.sql` | Turns on RLS and adds the security rules |
| 4 | *(by hand)* | Create the 4 demo users |
| 5 | `seed.sql` | Departments, demo user names, 13 sample use cases |
| 6 | *(by hand)* | Make `manager@demo.com` a manager |

Run the migration files **once**, on an empty project. Running them twice gives
"already exists" errors. `seed.sql` is safe to run again.

## Step by step

1. **Run `001_tables.sql`.** Paste the whole file into a new query and click **Run**.
   You should see "Success. No rows returned".
2. **Run `002_functions_triggers.sql`** the same way.
3. **Run `003_rls_policies.sql`** the same way.
4. **Create the demo users.** Go to **Authentication > Users > Add user > Create new user**,
   once for each email below. Tick **Auto Confirm User**.
   - `manager@demo.com` - use the password you will show on the login page
   - `klementina@demo.com`
   - `kirila@demo.com`
   - `damjan@demo.com`

   Each new user automatically gets a row in `profiles` (from the sign-up trigger),
   with role `employee` and no name yet.
5. **Run `seed.sql`.** It adds the departments, gives the demo users names and
   departments, and adds 13 use cases. If a demo user is missing, it stops with a
   message saying which one.
6. **Make the manager.** Go to **Table Editor > profiles**, find the row with name
   "Demo Manager", change `role` from `employee` to `manager`, and save.
7. **Check RLS is on.** In **Table Editor**, none of the 3 tables should show an
   "RLS disabled" / "Unrestricted" warning.

## Testing the security rules

The SQL editor can pretend to be a user. Above the **Run** button there is a
**role** setting (it says `postgres` by default):

- choose **authenticated** and pick a user (by email) to act as that logged-in user,
- choose **anon** to act as a logged-out visitor.

Run each test below as the user shown. Afterwards, set the role back to `postgres`.

### As `kirila@demo.com` (employee)

| # | Run this | Expected |
|---|---|---|
| 1 | `select title, user_id from use_cases;` | Only Kirila's 3 use cases |
| 2 | `update use_cases set status = 'In use' where title = 'Draft follow-up emails after demos';` | **Error:** "Only a manager can change the status or manager comment." |
| 3 | `update use_cases set manager_comment = 'I approve myself' where title = 'Draft follow-up emails after demos';` | **Error** (same message) |
| 4 | `update use_cases set title = 'Hacked' where title = 'Check invoices against purchase orders';` | "0 rows" - Damjan's use case is invisible to Kirila |
| 5 | `update profiles set role = 'manager';` | "0 rows" - nobody can change profiles from the app |
| 6 | `insert into use_cases (user_id, title, problem, ai_tool, department_id, status) select auth.uid(), 'Test idea', 'Test problem', 'Claude', id, 'In use' from departments where name = 'Sales' returning status;` | Works, but `status` comes back as **Idea** |
| 7 | `delete from use_cases where title = 'Test idea';` | Works (own use case) - cleans up test 6 |
| 8 | `select * from profiles;` | Only Kirila's own profile |

### As `manager@demo.com` (manager)

| # | Run this | Expected |
|---|---|---|
| 9 | `select count(*) from use_cases;` | 13 (all use cases) |
| 10 | `select count(*) from profiles;` | 4 (all profiles) |
| 11 | `update use_cases set status = 'Testing', manager_comment = 'Try it for two weeks' where title = 'Score leads from website forms' returning status, manager_comment;` | Works |
| 12 | `update use_cases set title = 'Changed by manager' where title = 'Score leads from website forms';` | **Error:** "Managers can only change the status and comment of other people's use cases." |
| 13 | `delete from use_cases where title = 'Score leads from website forms';` | "0 rows" - managers delete only their own |

To undo test 11 (as `postgres`):
`update use_cases set status = 'Idea', manager_comment = null where title = 'Score leads from website forms';`

### As `anon` (logged out)

| # | Run this | Expected |
|---|---|---|
| 14 | `select name from departments;` | The 5 departments (needed for the sign-up form) |
| 15 | `select * from use_cases;` | 0 rows |
| 16 | `insert into departments (name) values ('Hackers');` | **Error:** "new row violates row-level security policy" |

### `updated_at`

17. As `postgres`, run `select title, updated_at from use_cases where title = 'Score leads from website forms';`
    after test 11. `updated_at` should be today's date and time.

## Notes for the frontend (later features)

- Sign-up must send the extra data `full_name` and `department_id` (as user metadata)
  so the sign-up trigger can fill in the profile. A `role` sent here is ignored.
- Never use the secret "service role" key. The app uses only the anon key.
