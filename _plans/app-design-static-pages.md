# Plan: app-design-static-pages

Spec: `_specs/app-design-static-pages.md` · Branch: `claude/feature/app-design-static-pages`

## Context
The project has no app code yet, only CLAUDE.md, the `/spec` command, the git-commit skill and `.gitignore`. Before connecting Supabase, we want to see and agree on how the whole app looks. So this feature builds the project setup, the layout and every page, using **fake data**. There's **no Supabase** and buttons and forms don't really do anything.

Answers to the spec's questions:
- **App name:** AIFlow
- **Footer link:** https://github.com/Klementina17/AIFlow
- **Style:** white background, blue as the main color, rounded cards with soft shadows
- **Review page:** a table on a laptop, cards on a phone
- **Delete confirmation:** not in this feature

Checked: Node v22.12.0 and npm 10.9.2 are installed. `.gitignore` already ignores `.env`, `node_modules/` and `dist/`.

## Approach

### 0. Save the plan to `_plans/` (done)
This file. Build steps 1–7 only when asked.

### 1. Project setup (written by hand, not with `npm create vite`)
`npm create vite` asks questions when the folder isn't empty, so I'll write the few setup files myself.
- `package.json`
  - Scripts: `dev`, `build`, `preview`, `test` (which runs `vitest run`).
  - Packages the app needs: `react`, `react-dom`, `react-router-dom`.
  - Development-only tools: `vite`, `@vitejs/plugin-react`, `tailwindcss`, `@tailwindcss/vite`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`.
- `vite.config.js`
  - Turns on the React and Tailwind plugins.
  - Adds a `test` section that tells Vitest to use a fake browser (jsdom) and loads `tests/setup.js` first.
- `index.html`, `src/main.jsx`, `src/index.css`
  - `src/index.css` holds the line `@import "tailwindcss";`.
  - Tailwind v4 needs no `tailwind.config.js`, so CLAUDE.md gets updated to match.
- `public/_redirects` contains `/* /index.html 200`.
- `.env.example` contains `VITE_SUPABASE_URL=` and `VITE_SUPABASE_ANON_KEY=`, with no values.
- Run `npm install`.

### 2. Fake data: `src/data/fakeData.js`
- `departments`: Sales, Marketing, Finance, HR, IT (made-up ids).
- `profiles`: 4 people (3 employees and 1 manager), with fields `id`, `full_name`, `department_id` and `role`.
- `useCases`: 12 items, spread over at least 4 departments, all 4 statuses and all 5 AI tools.
  - Fields use the database column names: `id`, `user_id`, `title`, `problem`, `ai_tool`, `department_id`, `hours_saved_per_week`, `status`, `manager_comment`, `created_at`, `updated_at`.
  - Some have decimal hours (for example 1.5), one has 0 hours, some have no comment, and one has a long title.
- `currentUser`: the fake logged-in person shown in the header and used for "My use cases".
- `demoManager`: the placeholder email and password shown on the Login page.
- `AI_TOOLS` and `STATUSES`: the lists of allowed values, so dropdowns and tests share one source.

### 3. Small helper functions: `src/lib/stats.js`
These are plain functions with no screen parts, so they're easy to test.
- `totalHoursInUse(useCases)` adds up the hours, counting only use cases with status `In use`.
- `countByStatus(useCases)` returns all 4 statuses, including those with 0.
- `hoursByDepartment(useCases, departments)` counts only `In use`. Every department appears, even with 0 hours.
- `aiToolUsage(useCases)` counts how often each tool is used, highest first.
- `getDepartmentName` and `getAuthorName` turn an id into a name.

### 4. Shared parts: `src/components/`
- `Layout.jsx`
  - A white header with "AIFlow" in blue, blue links (My use cases, Review, Dashboard) and the fake user's name and role.
  - A Log out button that only goes to `/login`.
  - The page content in the middle (React Router's `<Outlet/>`), then `<Footer/>`.
  - On a phone, the menu wraps onto more lines.
- `AuthLayout.jsx`: a centred card on a light background, with `<Footer/>` and no main menu. Used for Login and Sign up.
- `Footer.jsx`: "View on GitHub", linking to https://github.com/Klementina17/AIFlow and opening in a new tab.
- `StatusBadge.jsx`: a rounded label in a different color for each status.
  - Idea is gray, Testing is amber, In use is green, Rejected is red.
- `UseCaseForm.jsx`
  - Fields: Title*, Problem* (multi-line), AI tool, Department, Hours (at least 0).
  - In edit mode it is filled in with an existing use case.
  - The Save button does nothing yet. Cancel goes back to `/my-use-cases`.
  - There is no status field and no comment field.
- `Card.jsx`: a white box with rounded corners, a soft shadow and padding, reused everywhere.

### 5. Pages: `src/pages/` and their addresses in `src/App.jsx`
`App.jsx` holds only the list of addresses (`<Routes>`). `main.jsx` wraps it in `BrowserRouter`. Because of that split, the tests can show any page with `MemoryRouter`, a test version of the router that doesn't need a real browser.

| Address | Page | Notes |
|---|---|---|
| `/` | goes on to `/login` | |
| `/login` | `Login.jsx` | Email and password fields, a Log in button that only goes to `/my-use-cases`, a blue "Demo manager account" box and a link to Sign up |
| `/signup` | `Signup.jsx` | Full name, department (from fake data), email, password. No role field |
| `/my-use-cases` | `MyUseCases.jsx` | The current user's use cases, newest first. Title, tool, hours, badge, the manager comment if there is one, and Edit and Delete buttons. A "New use case" button. A friendly message if the list is empty |
| `/use-cases/new` | `UseCaseFormPage.jsx` | An empty form |
| `/use-cases/:id/edit` | `UseCaseFormPage.jsx` | The form filled in with that fake use case |
| `/review` | `Review.jsx` | Status and department filters that don't filter yet. A table on wide screens (`md:` and up) and cards on a phone. Each row shows the author, department, tool, hours, badge, a status dropdown, a comment field and a Save button |
| `/dashboard` | `Dashboard.jsx` | 4 cards: total hours "In use", the number of use cases per status, hours by department (a simple table) and the most used AI tools |
| `*` | `NotFound.jsx` | A "Page not found" message with a link home |

Long text: titles and the problem text wrap onto new lines (`break-words`). In lists, the problem text shows only the first 2 lines (`line-clamp-2`).

### 6. Tests: `tests/`
- `tests/setup.js` loads the extra checks from jest-dom.
- `tests/app.test.jsx`
  - The app starts without errors, and the footer links to the GitHub URL.
  - Each address shows its page heading.
  - The Login page shows the demo manager box.
  - The Sign up page has no field with "role" in its label.
  - The AI tool dropdown has exactly ChatGPT, Claude, Copilot, Gemini and Other.
- `tests/stats.test.js`
  - `totalHoursInUse(useCases)` equals the hours of the `In use` items added up by hand.
  - The fake data has at least 10 use cases in at least 3 departments.

### 7. Documentation
In CLAUDE.md:
- Add `src/data/`, `src/lib/stats.js` and `tests/` to the folder structure.
- Remove `tailwind.config.js` from the folder structure.
- Add `npm test` to the commands.

## What you need to do by hand
Nothing. Supabase and Netlify aren't touched in this feature.

## Verification
1. `npm run build` finishes with no errors.
2. `npm test` passes every test.
3. `npm run dev`, then open http://localhost:5173 and click through every page:
   - The footer is on every page.
   - Login shows the demo box.
   - My use cases is sorted newest first and the badges have colors.
   - New and Edit show the form, and Edit is filled in.
   - Make the window narrow: the Review page should switch from a table to cards.
   - On the Dashboard, the total counts only "In use".
   - A made-up address shows "Page not found".
4. Check `git status`: there's no `.env` and no keys. Nothing gets committed until you ask.
