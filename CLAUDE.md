# CLAUDE.md

Guidance for Claude Code when working in this repository.

## How to work with me (read this first)

Always follow these two rules:

1. **Explain things simply.** Use plain language, short sentences, and small examples. When you use a technical term (for example RLS, trigger, migration, environment variable), explain what it means in one sentence the first time.
2. **Show me a plan before you write code.** Before you create or change any file, describe:
   - what you are going to do and why,
   - which files you will create or change,
   - anything I need to do by hand (for example in the Supabase or Netlify dashboard).

   Then wait for me to say OK. Do not write code until I approve the plan.

After you finish a task, give a short summary of what changed and how I can check that it works.

## Project description

**AI Use-Case Tracker** is a school project (AI Implementers Academy). It is a web app where employees log the ways they use AI at work, and a manager reviews them. The app shows how many hours per week AI saves the company, by AI tool and by department.

The full spec is in `AI_Use-Case_Tracker_Project_Spec_*.pdf` in the project root. The grade is pass/fail: the live Netlify app must pass every check in the spec's evaluation checklist.

### Roles

| Role | Can do |
|---|---|
| **employee** | Sign up, log in, log out. Create use cases. See, edit and delete **only their own** use cases. See the status and manager comment on their own use cases, but cannot change them. |
| **manager** | Everything an employee can do, plus: see **all** use cases (with author name), filter by status and department, change status, add/edit a manager comment, see the dashboard. |

- Every new sign-up is an `employee`.
- The `manager` role is set **by hand** in the Supabase dashboard. A user can never choose or change their own role.

### Required features

- **Auth:** sign up / log in with email + password (Supabase Auth), log out. Pages behind login redirect to the login page.
- **My use cases (employee):** list of own use cases, newest first (title, AI tool, hours saved per week, status). Create / edit / delete. Form fields:
  - Title (required)
  - Problem it solves (required, multi-line)
  - AI tool (dropdown: ChatGPT, Claude, Copilot, Gemini, Other)
  - Department (dropdown, loaded from the database)
  - Hours saved per week (number, 0 or more)
  - New use cases start with status `Idea`.
- **Review (manager):** all use cases with author name, filters by status and department, change status (`Idea`, `Testing`, `In use`, `Rejected`), add/edit a short comment.
- **Dashboard (manager):** total hours saved per week (only status `In use`), number of use cases per status, hours saved per week by department, most used AI tools. Cards or a simple table are enough; charts are optional.
- **Other:** at least 10 sample use cases across at least 3 departments; a footer link to the GitHub repository; the login page shows the email and password of a demo manager account.

## Tech stack

- **Frontend:** Vite + React (JavaScript)
- **Styling:** Tailwind CSS
- **Routing:** React Router
- **Backend / database / auth:** Supabase (Postgres, Supabase Auth, Row Level Security) via `@supabase/supabase-js`
- **Hosting:** Netlify (auto-deploys from the `main` branch on GitHub)
- **Version control:** Git + GitHub (feature branches and pull requests)

Everything must run on free tiers.

## Folder structure

This is the planned structure. Update this section when it changes.

```
AIFlow/
├── CLAUDE.md                  # This file
├── .env                       # Real keys - NEVER committed (in .gitignore)
├── .env.example               # Variable names only, no values - committed
├── .gitignore
├── index.html
├── package.json
├── vite.config.js             # Vite, Tailwind (v4, no tailwind.config.js needed) and test settings
├── public/
│   └── _redirects             # "/* /index.html 200" - stops 404s on refresh in Netlify
├── src/
│   ├── main.jsx               # App entry point
│   ├── App.jsx                # The list of routes (addresses), which page each shows, and the login gates
│   ├── data/
│   │   ├── demoAccount.js     # Demo manager email + password shown on the Login page
│   │   └── options.js         # Fixed lists: AI tools and statuses
│   ├── lib/
│   │   ├── AuthContext.jsx    # Who is logged in: session, profile (name, role), loading, signOut
│   │   ├── authErrors.js      # Turns Supabase error messages into friendly ones
│   │   ├── stats.js           # Dashboard math (total hours, counts per status/department/tool)
│   │   ├── supabaseClient.js  # Creates the one Supabase client with the anon key
│   │   └── useCasesApi.js     # Database calls for use cases + departments, form checks, friendly errors
│   ├── index.css              # Loads Tailwind, Inter font theme and the dark page colors
│   ├── components/            # App parts: Layout (sidebar), AuthLayout (quote + form), ProtectedRoute
│   │   │                      #   (login gate + manager-only gate, GuestRoute), Footer, Logo,
│   │   │                      #   Avatar, ToolChip, DarkBackground (grid + purple glow), UseCaseForm
│   │   └── ui/                # Dark design building blocks: Button, Input, Select, Textarea, Card,
│   │                          #   Badge (status), PageHeader, StatCard, EmptyState, ConfirmDialog (popup)
│   └── pages/                 # One file per page (Login, Signup, MyUseCases, Review, Dashboard, ...)
├── tests/                     # Automated tests (Vitest), run with `npm test`
│                              #   fakeSupabase.js = pretend Supabase so tests never touch the real database
├── supabase/
│   ├── README.md              # Order to run the SQL, by-hand steps, security test checklist
│   ├── migrations/            # Run in number order in the Supabase SQL editor:
│   │   ├── 001_tables.sql             #   the 3 tables
│   │   ├── 002_functions_triggers.sql #   sign-up trigger, updated_at, is_manager(), guard trigger
│   │   └── 003_rls_policies.sql       #   RLS on + all policies
│   └── seed.sql               # Departments, demo user names, 13 sample use cases
├── .claude/
│   ├── commands/              # Custom slash commands (e.g. /spec)
│   └── skills/<skill-name>/SKILL.md   # Custom skill(s) - required by the spec
├── _specs/                    # Feature specs (created with /spec)
└── _plans/                    # Implementation plans
```

## Database

Three tables in Supabase. **Keep these table and column names exactly** (the class uses the same names). Extra columns are allowed.

### `departments`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | Primary key |
| `name` | text | e.g. Sales, Marketing, Finance, HR, IT |

### `profiles`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | Primary key, references `auth.users` |
| `full_name` | text | Entered at sign-up |
| `department_id` | uuid | References `departments` |
| `role` | text | `employee` or `manager`, default `employee` |
| `created_at` | timestamptz | Default `now()` |

### Sign-up and new profiles

- The sign-up form asks for: **full name**, **department** (dropdown loaded from `departments`), **email** and **password**.
- When a user signs up, a database **trigger** (code that runs automatically inside the database when something happens) creates their row in `profiles`:
  - `full_name` and `department_id` come from the sign-up form.
  - `role` is **always** `employee`. The trigger sets this itself and never reads a role from the sign-up form, so nobody can sign up as a manager.

### `use_cases`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | Primary key |
| `user_id` | uuid | References `profiles` (the author) |
| `title` | text | Required |
| `problem` | text | Required |
| `ai_tool` | text | `ChatGPT`, `Claude`, `Copilot`, `Gemini` or `Other` |
| `department_id` | uuid | References `departments` |
| `hours_saved_per_week` | numeric | 0 or more |
| `status` | text | `Idea`, `Testing`, `In use` or `Rejected`, default `Idea` |
| `manager_comment` | text | Optional, written by the manager |
| `created_at` | timestamptz | Default `now()` |
| `updated_at` | timestamptz | Updated on every change |

All SQL (tables, triggers, functions, RLS policies) is saved in `supabase/migrations/` so the database can be rebuilt from the code. I run the SQL myself in the Supabase SQL editor.

## Commands to run the app locally

```bash
npm install          # Install dependencies (first time, or after package.json changes)
npm run dev          # Start the local dev server (usually http://localhost:5173)
npm run build        # Build the production version into dist/
npm run preview      # Preview the production build locally
npm test             # Run the automated tests once
```

Before running locally, copy `.env.example` to `.env` and fill in:

```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

The same two variables are set in the Netlify site settings for the live site.

## Deployment checklist

- [ ] **Netlify:** environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set in the site settings.
- [ ] **Supabase:** in Authentication settings, Site URL = my Netlify URL.
- [ ] **Supabase:** email confirmation is **OFF**.
- [ ] **Supabase:** free projects pause after about 1 week without activity. Keep the project active until the project is graded.

## Rules you must follow

### Security

- **Security lives in the database, not in the frontend.** Hiding a button is not security. Every rule must be enforced with Row Level Security (RLS), triggers or database functions.
- RLS is turned **on** for every table.
- Employees can read, create, edit and delete **only their own** use cases.
- Employees can **not** change `status` or `manager_comment`, even on their own rows. RLS works per row, not per column, so this needs a trigger or database function. **Explain the options to me before writing one.**
- Managers can read all use cases and update `status` and `manager_comment`.
- Users can **not** change their own `role`. New profiles always get role `employee`.
- All logged-in users can read `departments`.
- After writing security rules, tell me how to test them (e.g. log in as an employee and try to read another employee's use case and change your own status - both must fail).

### Keys and secrets

- **Never use the Supabase `service_role` key.** Not in frontend code, not in the repository, not in Netlify, not in examples. The frontend uses **only** the anon (publishable) key.
- **Never commit `.env`.** It must be listed in `.gitignore`. Commit `.env.example` with variable names and **no values**.
- Never paste real keys, passwords or URLs with secrets into code, comments, commits or docs.
- Before every commit, check that no secret or `.env` file is being staged.

### Git and branches

- `main` must always be deployable. **Never commit directly to `main`.**
- Each feature gets its own branch, for example `feature/auth`, `feature/use-case-form`, `feature/manager-review`, `feature/dashboard`. (The `/spec` command creates branches as `claude/feature/<name>`; that is also fine.)
- Each branch is merged into `main` through a **pull request on GitHub**.
- Commit often, with clear messages that say what changed (e.g. "Add login page and logout button").
- Only commit or push when I ask you to.

### General

- Follow the spec. Do not add big features that are not in the spec without asking me first.
- Keep code simple and readable for a beginner. Prefer clear code over clever code.
- Keep `public/_redirects` with the line `/* /index.html 200` so refreshing a page on Netlify does not give a 404.
- At least one custom skill lives in `.claude/skills/<skill-name>/SKILL.md` and must be used at least once while building the project (for example on `feature/dashboard`).
  Current custom skills:
  - `git-commit`: commit, push and open a pull request when a feature is done.
  - `add-use-case`: add sample use cases to the example data in `supabase/seed.sql`.
  - `new-dashboard-card`: add a new number or table to the manager Dashboard (helper in `stats.js`, same design, empty data shows 0, test, then `npm test` + `npm run build`).
- Update this CLAUDE.md when the project changes (new folders, commands, tables or rules).
