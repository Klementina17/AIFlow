# Spec for manager-review-real-data

branch: claude/feature/manager-review-real-data

## Summary
Connect the manager "Review" page (`/review`) to the real `use_cases` table in Supabase. A manager sees **all** use cases from every employee, with the author's name. They can filter the list by status and by department, change the status of a use case, and add or edit a short manager comment. Today the page still reads from the fake data in `src/data/fakeData.js`, the filters do nothing, and the Save button does nothing.

The database is already ready from earlier features:
- RLS (Row Level Security: rules inside the database that decide which rows each user may read or change) lets a manager read all use cases and all profiles (so author names can be shown), and lets a manager update any use case.
- The guard trigger (code that runs automatically in the database when a row is saved) stops a manager from changing anything except `status` and `manager_comment` on other people's use cases, and stops employees from changing `status` or `manager_comment` at all.
- The `/review` route is already behind the manager-only gate in the app.

So this feature is frontend work only. No SQL changes are needed. When saving a review, the frontend must send **only** `status` and `manager_comment`.

Out of scope: the "Dashboard" page still uses fake data; it is connected in a later feature. The sample data in `supabase/seed.sql` is not changed. Managers cannot delete other people's use cases (not in the spec).

## Functional Requirements
- **Access**
  - Only a logged-in manager can open `/review`. An employee who types the address is sent away by the existing manager-only gate (and RLS would hide other people's rows anyway).
- **List of all use cases**
  - Loads all use cases from Supabase, newest first (by `created_at`).
  - Each row (table on laptop, card on phone, as in the current design) shows: title, a short part of the problem text, author name, department, AI tool, hours saved per week, current status, and the review controls.
  - The author name comes from the `profiles` table (`full_name`). If a name is missing, a fallback such as "Unknown" is shown.
  - The department shown is the department of the use case (from the `departments` table).
  - A count of how many use cases are shown is displayed next to the filters (for example "8 use cases").
  - While the data is loading, a short loading state is shown.
  - If loading fails, a friendly error message is shown instead of an empty list.
  - If there are no use cases at all, an empty state is shown (for example "No use cases yet").
- **Filters**
  - A status filter with "All statuses" plus `Idea`, `Testing`, `In use`, `Rejected`.
  - A department filter with "All departments" plus the departments loaded from the database, sorted by name.
  - Both filters work together (for example status "Testing" + department "Sales" shows only Sales use cases in Testing).
  - The list and the count update right away when a filter changes.
  - If no use case matches the filters, a short message is shown (for example "No use cases match these filters") with a way to clear the filters.
- **Change status and comment**
  - Each use case has a status dropdown (starting on its current status), a short comment field (starting on the current manager comment, or empty), and a Save button.
  - Clicking Save updates only `status` and `manager_comment` of that use case in Supabase.
  - The comment is trimmed. An empty comment is saved as "no comment" (cleared).
  - The comment has a sensible maximum length (for example 500 characters), and the field shows it cannot go longer.
  - While saving, that row's Save button shows a loading state and cannot be clicked twice. Other rows stay usable.
  - On success, the status badge on that row shows the new status and a short "Saved" confirmation appears for that row.
  - On failure, a short, friendly error message is shown on that row and the manager's typed values stay in the fields.
  - If the status filter is active and the new status no longer matches it, the use case may disappear from the filtered list after saving (this is expected).
- **General**
  - The fake data import is removed from the Review page. Shared lists such as the statuses stay in the small shared options file.
  - All database access uses the existing Supabase client with the anon key only, and the existing friendly error messages helper.

## Possible Edge Cases
- There are no use cases in the database yet.
- No use case matches the chosen filters.
- An author's profile is missing or has no full name.
- A use case's department is missing or was removed.
- The departments list fails to load (the department filter should still offer "All departments" and the list should still work).
- The manager saves without changing anything (should succeed quietly, no error).
- The manager types a very long comment, or only spaces.
- A very long title or problem text (the table and cards must not break their layout).
- The manager reviews their **own** use case (allowed: they can change status and comment on it too).
- An employee changes their own use case while the manager has the page open; the manager's save must not overwrite the employee's title, problem, tool, department or hours (it does not, because only status and comment are sent).
- Network error or expired session while loading or saving.
- The manager clicks Save twice quickly, or saves two different rows at the same time.
- A user who was a manager is changed back to employee in the Supabase dashboard while the page is open: saving must fail with a friendly message (the database refuses it).

## Acceptance Criteria
- Logged in as the demo manager, `/review` shows every use case from Supabase (from all employees), newest first, with the author's name and department.
- Logged in as an employee, `/review` cannot be opened.
- The status filter and the department filter work alone and together, and the count matches the visible rows.
- Changing a status and clicking Save updates the row in the Supabase `use_cases` table; after a page refresh the new status is still there.
- Adding or editing a comment and clicking Save updates `manager_comment` in Supabase; the employee who owns the use case sees the new status and comment on their "My use cases" page.
- Clearing the comment and saving removes the comment.
- Saving never changes the title, problem, AI tool, department or hours of the use case.
- Loading and saving show loading states, and failures show friendly error messages.
- `npm test` and `npm run build` pass.
- On the live Netlify site, the same review steps work for the demo manager account.

## Open Questions
- Should status and comment be saved together with one Save button per row (as in the current design), or should the status save right away when the dropdown changes? (Proposed: one Save button per row, as in the current design.)
- Should the filters be remembered in the page address (for example `/review?status=Testing`) so a refresh keeps them? (Proposed: no, keep them simple in the page only.)
- What maximum length should the manager comment have? (Proposed: 500 characters, checked in the form only.)
- Should the full problem text be viewable on the Review page (for example by expanding a row), or is the short part enough? (Proposed: the short part is enough for now.)
- Should the department filter use the use case's department or the author's profile department? (Proposed: the use case's department, the same one shown on the row and used by the dashboard.)

## Testing Guidelines
Create a test file(s) in the ./tests folder for the new feature and create meaningful tests for the following cases, without going too heavy:
- The Review page shows all use cases returned by the fake Supabase, newest first, with author names, and the empty state when there are none.
- The status filter, the department filter, and both together show the right rows and the right count; a "no matches" message appears when nothing matches.
- Saving a review sends only `status` and `manager_comment` (trimmed; empty becomes cleared) for the right use case id, and the row shows the new status.
- The Save button is disabled while saving, and a failed save shows a friendly error and keeps the typed values.
- A failed load shows a friendly error message.
- A missing author name shows the fallback text.
- Use the existing `tests/fakeSupabase.js` so tests never touch the real database.
