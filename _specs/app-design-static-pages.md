# Spec for app-design-static-pages

branch: claude/feature/app-design-static-pages

## Summary
Set up the project and build the full visual design of the AI Use-Case Tracker, using fake example data only. This includes the Vite + React + Tailwind + React Router setup, a shared layout (header, navigation, footer), and every page the app will have: Login, Sign up, My use cases (list + create/edit form), Review (manager), and Dashboard (manager).

There is **no Supabase** in this feature and **no real functionality**: no login, no saving, no filtering logic, no role checks. Buttons and forms are visual only. The goal is to see and agree on the look and layout of the whole app before connecting it to the database in later features.

## Functional Requirements
- **Project setup**
  - New Vite + React (JavaScript) project in the repository root, matching the folder structure in CLAUDE.md.
  - Tailwind CSS installed and working.
  - React Router installed, with one route per page.
  - `public/_redirects` with the line `/* /index.html 200`.
  - `.env.example` with the two variable names `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` and no values (prepared for later; not used yet).
  - `npm run dev` and `npm run build` both work.
- **Fake data**
  - One file with fake example data that all pages read from: departments (at least Sales, Marketing, Finance, HR, IT), a few people (employees and one manager), and at least 10 use cases spread across at least 3 departments, all 4 statuses and all 5 AI tools.
  - Fake data uses the same field names as the planned database tables (`title`, `problem`, `ai_tool`, `department_id`, `hours_saved_per_week`, `status`, `manager_comment`, `created_at`, etc.), so it is easy to swap for real data later.
- **Layout**
  - Header with the app name and navigation links: My use cases, Review, Dashboard, and a Log out button (visual only).
  - Header shows a fake logged-in user name and role.
  - Footer on every page with a link to the GitHub repository.
  - Login and Sign up pages use a simpler layout without the main navigation (footer still shown).
- **Login page**
  - Email and password fields and a Log in button.
  - A visible box showing the demo manager account email and password (placeholder values for now).
  - Link to the Sign up page.
- **Sign up page**
  - Fields: full name, department (dropdown filled from the fake departments), email, password.
  - Sign up button and a link back to Login.
  - No role field anywhere.
- **My use cases page (employee view)**
  - List of the fake user's own use cases, newest first, showing title, AI tool, hours saved per week and status.
  - Status shown as a colored badge (a different color for Idea, Testing, In use, Rejected).
  - The manager comment is shown (read-only) when there is one.
  - "New use case" button plus Edit and Delete buttons on each item (visual only).
  - Friendly empty state design (message shown when there are no use cases).
- **Use case form page (create / edit)**
  - Fields: Title, Problem it solves (multi-line), AI tool (dropdown: ChatGPT, Claude, Copilot, Gemini, Other), Department (dropdown from fake departments), Hours saved per week (number, minimum 0).
  - Required markers on Title and Problem.
  - Edit mode shows the form pre-filled with one fake use case.
  - Save and Cancel buttons (visual only; Cancel may link back to My use cases).
  - No status or manager comment fields on this form.
- **Review page (manager view)**
  - Table or cards of all fake use cases with author name, department, AI tool, hours saved, status and manager comment.
  - Filter controls for status and department (visual only, they do not filter yet).
  - For each use case: a status dropdown (Idea, Testing, In use, Rejected), a short comment field and a Save button (visual only).
- **Dashboard page (manager view)**
  - Card with total hours saved per week (counting only `In use` use cases).
  - Number of use cases per status.
  - Hours saved per week by department.
  - Most used AI tools (count per tool, highest first).
  - Numbers are calculated from the fake data so they look real. Cards or simple tables are enough; no charts required.
- **General design**
  - Clean, simple, consistent look using Tailwind only.
  - Works on a laptop screen and is readable on a phone (basic responsive layout).

## Possible Edge Cases
- Long titles or long "problem" text should wrap or be shortened, not break the layout.
- Use cases with no manager comment should not show an empty box.
- Hours saved of 0 or with decimals (e.g. 1.5) should display correctly.
- A department with no `In use` use cases should show 0 hours on the dashboard, not disappear or show an error.
- Refreshing any page in the browser should not give a 404 (handled by `_redirects` once deployed).
- Visiting an unknown URL should show a simple "Page not found" page or redirect to a known page.

## Acceptance Criteria
- `npm install`, `npm run dev` and `npm run build` run without errors.
- Every page (Login, Sign up, My use cases, New use case, Edit use case, Review, Dashboard) can be opened through its URL and through the navigation.
- The footer with the GitHub link is visible on every page.
- The Login page shows the demo manager email and password box.
- The Sign up form has full name, department, email and password, and no role field.
- My use cases shows fake use cases newest first with colored status badges.
- The use case form has all five required fields with the correct dropdown options, and no status or comment fields.
- The Review page shows all fake use cases with author names, status/department filters, and status + comment controls.
- The Dashboard shows the four required numbers/tables, calculated from the fake data, with total hours counting only `In use`.
- Fake data contains at least 10 use cases across at least 3 departments.
- No Supabase code, no `.env` file committed, and no keys anywhere in the code.
- `public/_redirects` exists with `/* /index.html 200`.

## Open Questions
- What should the app be called in the header? (Suggested: "AI Use-Case Tracker".) AIFlow
- What is the GitHub repository URL for the footer link? (A placeholder can be used until it is known.) https://github.com/Klementina17/AIFlow
- Any preferred color scheme or brand style, or is a neutral default fine? (Suggested: neutral default.) clean and modern, white background,
  blue as the main color, rounded cards with soft shadows
- Should the Review page use a table or cards? table on laptop, cards on phone
- Should Delete show an "Are you sure?" wait for the real functionality feature


## Testing Guidelines
Create a test file(s) in the ./tests folder for the new feature and create meaningful tests for the following cases, without going too heavy:
- The app renders without crashing and the footer contains the GitHub link.
- Each route (Login, Sign up, My use cases, form, Review, Dashboard) renders its page heading.
- The Login page shows the demo manager credentials box.
- The Sign up form has no role field.
- The use case form's AI tool dropdown contains exactly ChatGPT, Claude, Copilot, Gemini, Other.
- The Dashboard total hours equals the sum of `hours_saved_per_week` for `In use` fake use cases only.
- The fake data has at least 10 use cases across at least 3 departments.
