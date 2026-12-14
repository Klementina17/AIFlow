# Spec for manager-dashboard-real-data

branch: claude/feature/manager-dashboard-real-data

## Summary
Connect the manager "Dashboard" page (`/dashboard`) to the real data in Supabase. Today the page reads from the fake data in `src/data/fakeData.js`. After this feature it shows live numbers from the `use_cases` and `departments` tables:
- total hours saved per week (only use cases with status `In use`),
- number of use cases per status,
- hours saved per week by department (only `In use`),
- most used AI tools.

The math already exists in `src/lib/stats.js` and is already tested, so it is reused as it is. The data loading already exists too (the "load all use cases" and "load departments" calls used by the Review page).

The database is already ready from earlier features:
- RLS (Row Level Security: rules inside the database that decide which rows each user may read) gives a manager all use cases, and gives every logged-in user the departments.
- The `/dashboard` route is already behind the manager-only gate in the app.

So this feature is frontend work only. No SQL changes are needed.

The spec asks that a custom skill is used at least once while building the project. This feature (`feature/dashboard`) is the suggested place to use the `git-commit` skill when the work is done.

Out of scope: charts (optional in the project spec; the current cards and bars stay), date ranges or trends over time, exporting data, and changing the sample data in `supabase/seed.sql`. The login page quote that still uses fake data is not part of this feature unless decided otherwise (see Open Questions).

## Functional Requirements
- **Access**
  - Only a logged-in manager can open `/dashboard`. An employee who types the address is sent away by the existing manager-only gate (and RLS would give them only their own rows anyway).
- **Loading the data**
  - The page loads all use cases and all departments from Supabase when it opens.
  - While the data is loading, a short loading state is shown (no numbers that jump from 0 to the real value).
  - If loading the use cases fails, a friendly error message is shown instead of the numbers.
- **Top row of cards**
  - "Total hours saved per week": the sum of hours saved per week of all use cases with status `In use`. Other statuses are never counted. The card keeps the note that only "In use" is counted.
  - "In use" count, "Testing" count, and "Total use cases" count, all from the real data.
  - Decimal hours are shown nicely (for example 1.5, not 1.5000).
- **Use cases per status**
  - All four statuses (`Idea`, `Testing`, `In use`, `Rejected`) are always listed, even when a count is 0.
- **Hours saved by department**
  - One row per department from the `departments` table, sorted in a clear order (for example most hours first, or by name), counting only `In use`.
  - Departments with 0 hours are still listed.
  - The department used is the use case's own department (the same one shown on the Review page).
- **Most used AI tools**
  - All five tools (`ChatGPT`, `Claude`, `Copilot`, `Gemini`, `Other`) are listed, highest count first, counting use cases of every status.
- **Bars**
  - The bars stay proportional to the biggest value. When every value is 0, all bars are empty and nothing breaks.
- **Empty database**
  - When there are no use cases at all, the page still loads: totals show 0, all statuses show 0, and a short friendly note says there is no data yet.
- **General**
  - The fake data import is removed from the Dashboard page. Shared fixed lists (AI tools, statuses) stay in the small shared options file.
  - All database access uses the existing Supabase client with the anon key only, and the existing friendly error messages helper.
  - The numbers are fresh each time the manager opens the page (for example, after saving a status change on the Review page and then opening the Dashboard, the new numbers show).

## Possible Edge Cases
- There are no use cases in the database yet.
- There are use cases, but none have status `In use` (total is 0, department hours are all 0).
- Hours saved values with decimals (for example 0.5 or 2.25), or 0 hours.
- Hours arrive from the database as text instead of a number (the `numeric` type can do this); the sum must still be correct and never join text together (for example "2" + "3" must give 5, not "23").
- A use case has a department that is missing or was removed (it should not crash the page; it is simply not counted in any department row).
- The departments list fails to load while the use cases load fine (the top cards and the status and tool sections should still work).
- A use case has an AI tool value that is not in the fixed list.
- Many departments or a very long department name (the layout must not break).
- Network error or expired session while loading.
- A user who was a manager is changed back to employee in the Supabase dashboard while logged in (the page must not show other people's data; RLS returns only their own rows or the gate sends them away).

## Acceptance Criteria
- Logged in as the demo manager, `/dashboard` shows numbers that match the real data in Supabase, not the fake data.
- The "Total hours saved per week" equals the sum of `hours_saved_per_week` of only the `In use` use cases in the database.
- The per-status counts add up to the total number of use cases.
- The hours by department add up to the total hours saved per week (when every use case has a valid department).
- The most used AI tools list is ordered from highest to lowest count.
- On the Review page, changing a use case from `Testing` to `In use` and then opening the Dashboard shows the higher total and updated counts.
- Logged in as an employee, `/dashboard` cannot be opened.
- Loading shows a loading state, and a failed load shows a friendly error message.
- An empty database shows zeros and a friendly "no data yet" note without errors.
- `src/pages/Dashboard.jsx` no longer imports from `src/data/fakeData.js`.
- `npm test` and `npm run build` pass.
- On the live Netlify site, the dashboard shows the real numbers for the demo manager account.

## Open Questions
- Should the department rows be sorted by most hours first, or alphabetically by name? (Proposed: most hours first, so the biggest saver is on top.)
- Should "Most used AI tools" count use cases of every status, or only `In use`? (Proposed: every status, because it shows which tools people try most; the card subtitle says so.)
- Should the login page quote also stop using `fakeData.js` in this feature, so the fake data file can be deleted? (Proposed: check if anything else still uses it; if only the quote does, move the quote text to a small data file and delete `fakeData.js` in this feature.)
- Should there be a "Refresh" button on the dashboard, or is reloading when the page opens enough? (Proposed: loading when the page opens is enough.)
- Should totals be calculated in the browser from all rows, or in the database with a special function? (Proposed: in the browser with the existing `stats.js` helpers; the data is small and this keeps the code simple.)

## Testing Guidelines
Create a test file(s) in the ./tests folder for the new feature and create meaningful tests for the following cases, without going too heavy:
- The Dashboard shows the right total hours (only `In use`), status counts, department hours and tool order for use cases returned by the fake Supabase.
- Hours that arrive as text (for example "2.5") are added as numbers, not joined as text.
- A loading state is shown before the data arrives.
- A failed load shows a friendly error message.
- An empty list of use cases shows zeros and the "no data yet" note without crashing.
- A use case with a missing department does not crash the page.
- Use the existing `tests/fakeSupabase.js` so tests never touch the real database.
