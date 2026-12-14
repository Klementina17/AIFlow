# Plan: my-use-cases-supabase-crud

Spec: `_specs/my-use-cases-supabase-crud.md` · Branch: `claude/feature/my-use-cases-supabase-crud`

## Context
"My use cases" and the new/edit form still read from the fake data, and Save and Delete do nothing. The database is already safe from earlier features:
- **RLS** (Row Level Security: rules inside the database that decide which rows each user may read or change) lets an employee read, create, edit and delete only their own use cases.
- The **guard trigger** (code that runs automatically in the database when a row is saved) forces new use cases to start as `Idea` with no comment, and blocks employees from changing `status` or `manager_comment`.

So this feature is **frontend only**. No SQL changes are needed.

Answers to the spec's open questions (agreed):
- Department dropdown: loaded from the database, pre-selected to the user's own department.
- Delete confirmation: a **styled confirm popup** that matches the dark app design (not the browser's confirm box).
- No extra "Saved!" message. Going back to the updated list is enough.
- The edit page shows status and manager comment as read-only info.

## How each requirement works
1. **Only my own use cases, newest first.** The list asks for rows where `user_id` = the logged-in user, sorted by `created_at`, newest first. The filter is needed because RLS lets managers read everyone's rows, and this page must stay personal.
2. **Create, edit, delete.**
   - Create and edit save only title, problem, AI tool, department and hours. Create also sends the user's id as `user_id`.
   - Delete opens the confirm popup first.
   - Form checks: title and problem are required (spaces alone don't count), and hours must be 0 or more.
   - Busy buttons, and friendly error messages if something fails.
3. **New use cases start as `Idea`.** The form never sends a status. The database sets it.
4. **Status and comment are visible but read-only.** They are shown on the cards and on the edit page. The form has no such fields and never sends them.
5. **Empty page for new users.** The existing "No use cases yet" box with a "New use case" button.
6. **Extra screens.** A loading screen, and an error screen with a "Try again" button.

## Files
New:
- `src/lib/useCasesApi.js`: all database calls for use cases and departments, the form checks and friendly error messages.
- `src/data/options.js`: the fixed lists (AI tools, statuses). `fakeData.js` re-exports them so Review and Dashboard keep working.
- `src/components/ui/ConfirmDialog.jsx`: the confirm popup. It has a dark see-through background, a card in the middle, and Cancel and red Delete buttons. Esc or a click outside closes it. While deleting, it shows "Deleting…", and if the delete fails it shows the error inside the popup.
- `tests/myUseCases.test.jsx`: tests for this feature.

Changed:
- `src/components/ui/Button.jsx`: new `danger` (red) variant for the Delete button in the popup.
- `src/pages/MyUseCases.jsx`: real data, loading/error/empty states, delete with the popup.
- `src/pages/UseCaseFormPage.jsx`: loads the use case in edit mode, shows "not found", and shows status and comment read-only.
- `src/components/UseCaseForm.jsx`: departments from the database, form checks, saving, busy button, error message.
- `src/lib/stats.js`: imports the lists from `options.js`.
- `tests/fakeSupabase.js`: the pretend Supabase learns about `use_cases` (rows, insert, update, delete, and failures on purpose).
- `tests/app.test.jsx`: the edit-form test uses a pretend Supabase row instead of the fake data.
- `CLAUDE.md`: folder structure.

Not touched: Review, Dashboard, SQL files, `seed.sql`.

## Tests (light)
- The list shows the user's rows newest first. A new user sees the empty message.
- The stat cards show the right numbers.
- Create sends the 5 fields + `user_id`, and never status or comment.
- Edit opens filled in, and the update never sends status or comment.
- Empty title, empty problem or negative hours shows an error and does not save.
- Delete: the popup opens. Confirming removes the card and cancelling keeps it.
- A failed load or delete shows a friendly message.
- An unknown id on the edit page shows "not found".

## By hand
Nothing in the Supabase or Netlify dashboards. To check it in the browser:
1. Sign up as a new user. You see the empty page.
2. Create a use case. It is on top with status **Idea**, and the row is in the `use_cases` table with your `user_id`.
3. Edit it, then delete it with the popup.
4. In the Supabase table editor, set a status and comment on that employee's use case. The employee sees them and cannot change them.
5. As an employee, open the edit address of someone else's use case. You see "not found".

Run `npm test` and `npm run build` before finishing.
