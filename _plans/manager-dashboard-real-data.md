# Plan: Manager Dashboard with real data

Spec: `_specs/manager-dashboard-real-data.md`
Branch: `claude/feature/manager-dashboard-real-data`
Built with the custom skill `new-dashboard-card` (one pass per number).

## Decisions on the open questions

1. **Department order: most hours first.** The department that saves the most time is on top. Ties are sorted by name.
2. **AI tools count every status.** The card answers "which tools do people use most?". The hours cards still count only `In use`. The card subtitle says "(all statuses)".
3. **Delete `src/data/fakeData.js`.** Only the Dashboard and the login page used it. Visitors on the login page are not logged in, so RLS does not let them read use cases. The fake "19h" number there is replaced by plain text, and the file is deleted.
4. **No Refresh button.** The Dashboard loads fresh data every time it opens.
5. **Math in the browser.** All use cases are loaded and the helpers in `src/lib/stats.js` add them up. The data is small, and no new SQL is needed.

## Security

Already in place, nothing new:
- `/dashboard` is behind the manager-only gate in the app (employees are sent to "My use cases").
- RLS gives all use cases only to a manager.

## The 4 numbers

| # | Number | Helper in `stats.js` | Change |
|---|---|---|---|
| 1 | Total hours saved per week | `totalHoursInUse` | None (only `In use`; hours turned into numbers) |
| 2 | Use cases per status | `countByStatus` | None (all 4 statuses, even with 0) |
| 3 | Hours per department | `hoursByDepartment` | Sorted most hours first; ties by name |
| 4 | Most used AI tools | `aiToolUsage` | None (all 5 tools, highest first) |

## Page behavior

- Loads use cases and departments separately (if departments fail, the other cards still work).
- Loading state, friendly error state, and a "No use cases yet" note with all zeros.
- Bars never divide by 0.

## Files

- `src/pages/Dashboard.jsx`: real data, loading / error / empty states, tools subtitle.
- `src/lib/stats.js`: department sort.
- `src/components/AuthLayout.jsx`: plain text instead of fake numbers.
- `src/data/fakeData.js`: deleted.
- `tests/stats.test.js`: own small test list; text hours, empty list, sort, missing department.
- `tests/dashboard.test.jsx`: new page tests with the pretend Supabase.
- `tests/fakeSupabase.js`: `setDepartmentsError` switch.
- `.claude/skills/add-use-case/SKILL.md`: sample data goes only to `supabase/seed.sql`.
- `CLAUDE.md`: folder list and skill list updated.

## Manual steps

None. No SQL changes.

## How to check

1. `npm run dev`, log in as the demo manager, open Dashboard.
2. In the Supabase SQL editor: `select sum(hours_saved_per_week) from use_cases where status = 'In use';` matches the total.
3. On Review, change a `Testing` use case to `In use` and save; the Dashboard total and counts go up.
4. As an employee, `/dashboard` sends you to "My use cases".
5. The login page no longer shows "19h".
