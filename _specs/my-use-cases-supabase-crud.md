# Spec for my-use-cases-supabase-crud

branch: claude/feature/my-use-cases-supabase-crud

## Summary
Connect the "My use cases" page and the new/edit use case form to the real `use_cases` table in Supabase. A logged-in user can see their own use cases, create a new one, edit one, and delete one. Today these pages still read from the fake data in `src/data/fakeData.js`, and the Save and Delete buttons do nothing.

The database is already ready from earlier features:
- RLS (Row Level Security: rules inside the database that decide which rows each user may read or change) only lets an employee read, create, edit and delete their own use cases.
- The guard trigger (code that runs automatically in the database when a row is saved) forces new use cases to start as `Idea` with no manager comment, and stops employees from changing `status` or `manager_comment`.

So this feature is frontend work only. No SQL changes are needed. The frontend must never send `status` or `manager_comment` from the employee form.

Out of scope: the manager "Review" page and the "Dashboard" still use fake data. They are connected in later features. The sample data in `supabase/seed.sql` is not changed.

## Functional Requirements
- **My use cases list**
  - Loads the logged-in user's own use cases from Supabase, newest first (by `created_at`).
  - Only the logged-in user's rows are shown, also when the user is a manager (managers see everyone's rows on the Review page, not here).
  - Each card shows: title, AI tool, hours saved per week, status, created date, a short part of the problem text, and the manager comment if there is one.
  - The status and manager comment are shown read-only. There is no way to change them on this page.
  - The three stat cards (number of my use cases, number "In use", hours saved per week from "In use") are calculated from the real data.
  - While the data is loading, a short loading state is shown.
  - If loading fails, a friendly error message is shown instead of an empty list.
  - If the user has no use cases, the existing empty state ("No use cases yet") is shown with the "New use case" button.
- **Create a use case**
  - The "New use case" form saves a new row to Supabase with: title, problem, AI tool, department and hours saved per week. The author (`user_id`) is the logged-in user.
  - The department dropdown is loaded from the `departments` table (not the fake data), sorted by name. It starts on the user's own department from their profile, if they have one.
  - The AI tool dropdown keeps the fixed list: ChatGPT, Claude, Copilot, Gemini, Other.
  - The new use case starts with status `Idea` (set by the database).
  - Checks before saving: title and problem are required (empty or only spaces is not allowed), hours saved per week must be a number of 0 or more.
  - While saving, the Save button shows a loading state and cannot be clicked twice.
  - On success, the user goes back to "My use cases" and the new use case is at the top of the list.
  - On failure, a short, friendly error message is shown above the buttons and the typed values stay in the form.
- **Edit a use case**
  - Opening `/use-cases/:id/edit` loads that use case from Supabase and fills the form with its current values.
  - Saving updates only title, problem, AI tool, department and hours saved per week. It never sends status or manager comment.
  - The current status and manager comment can be shown on the edit page as read-only information.
  - If the use case does not exist, or belongs to someone else (RLS hides it), the page shows "This use case was not found" with a link back to "My use cases".
  - Same loading, validation and error behavior as the create form.
  - On success, the user goes back to "My use cases" and sees the updated values.
- **Delete a use case**
  - The Delete button on a card asks for confirmation first (for example, "Delete this use case? This cannot be undone.").
  - If the user confirms, the row is deleted in Supabase and the card disappears from the list. The stat cards update.
  - If the user cancels, nothing happens.
  - If the delete fails, a friendly error message is shown and the card stays.
- **General**
  - The fake data import is removed from "My use cases", the form page and the form component. Shared lists such as the AI tools and statuses may stay in a small shared file.
  - All database access uses the existing Supabase client with the anon key only.

## Possible Edge Cases
- The user has no use cases yet.
- The user opens the edit address of another user's use case, or an id that does not exist, or an id that is not a valid uuid.
- The user types only spaces in the title or problem.
- Hours saved per week is empty, negative, or not a number. Decimals such as 1.5 should be allowed.
- A very long title or problem text (the card must not break its layout).
- The departments list fails to load or is empty, so the form cannot be submitted.
- The user's profile has no department, so the department dropdown has no default.
- Network error or expired session while loading, saving or deleting.
- The user clicks Save or Delete twice quickly.
- A manager changed the status or comment while the employee is editing. Saving the form must not overwrite the manager's changes (because the form never sends those fields).
- A manager opens "My use cases": they must see only their own use cases on this page.

## Acceptance Criteria
- After logging in, "My use cases" shows only the logged-in user's use cases from Supabase, newest first.
- Creating a use case adds a row in the Supabase `use_cases` table with the right values, the user's id as `user_id`, and status `Idea`. It appears at the top of the list.
- Editing a use case changes the row in Supabase and the list shows the new values. Status and manager comment stay the same.
- Deleting a use case (after confirming) removes the row in Supabase and from the list.
- The department dropdown shows the departments from the database.
- The form cannot be saved with an empty title, empty problem, or negative hours.
- Opening the edit page for another user's use case shows "not found" and does not show their data.
- Loading, saving and deleting show loading states, and failures show friendly error messages.
- The stat cards on "My use cases" match the real data.
- `npm test` and `npm run build` pass.
- On the live Netlify site, the same create, edit and delete steps work.

## Open Questions
- Should the department default to the user's own department from their profile, or to the first department in the list? (Proposed: the user's own department.)
- Should delete use the browser's built-in confirm box, or a small styled confirm dialog that matches the dark design? (Proposed: browser confirm, to keep the code simple.)
- After saving or deleting, should a short success message be shown (for example, "Use case saved")? (Proposed: not needed; going back to the updated list is enough.)
- Should the edit page show the current status and manager comment as read-only info? (Proposed: yes, small and read-only.)

## Testing Guidelines
Create a test file(s) in the ./tests folder for the new feature and create meaningful tests for the following cases, without going too heavy:
- "My use cases" shows the use cases returned by the fake Supabase, newest first, and the empty state when there are none.
- The stat cards show the right numbers for a small set of use cases.
- Creating a use case sends title, problem, AI tool, department, hours and the user's id, and does not send status or manager comment.
- Editing a use case fills the form with the existing values and sends an update without status or manager comment.
- The form shows an error and does not save when the title or problem is empty or the hours are negative.
- Deleting asks for confirmation; confirming removes the card, cancelling keeps it.
- A failed load, save or delete shows a friendly error message.
- The edit page shows "not found" when the use case is not returned.
- Use the existing `tests/fakeSupabase.js` so tests never touch the real database.
