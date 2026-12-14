---
name: new-dashboard-card
description: Add a new number, card or table to the manager Dashboard. Use when the user asks to show a new stat, count, total or breakdown on the Dashboard (e.g. "add a card with the average hours saved per use case").
---

# Add a new Dashboard card

Use this when the user wants a new number or table on the Dashboard (`src/pages/Dashboard.jsx`).
Follow the steps in order. Keep the code simple and beginner friendly.

## 1. Read first
- Read `CLAUDE.md` (rules, roles, database columns).
- Look at `src/pages/Dashboard.jsx` to see how the existing cards are built.
- Look at `src/lib/stats.js` for the existing helper functions. Reuse one if it already does the math.

## 2. Do the math in a helper function
- Add a small function to `src/lib/stats.js` that takes the use cases list (and departments, if needed) and returns the number or rows.
- Use the real use cases loaded from Supabase. Never use `src/data/fakeData.js`.
- Add a one-line comment that says what the function returns.
- Turn hours into numbers with `Number(...)` before adding them. Supabase can send them as text.

## 3. Follow the project rules
- Hours saved count **only** use cases with status `In use`.
- Use the fixed lists in `src/data/options.js` (statuses, AI tools). Do not type them out again.
- Use the exact column names from `CLAUDE.md` (for example `hours_saved_per_week`, `department_id`).

## 4. Show it in the same design
- For one number: use the existing `StatCard` (`src/components/ui/StatCard.jsx`) with an icon from `lucide-react`.
- For a list or breakdown: use a `Card` with a short title, a grey subtitle, and a simple list or table, like the other Dashboard cards.
- Show hours with `formatHours(...)`.
- Do not add new colors, chart libraries or new design parts.

## 5. Handle empty data
- With no use cases (or none `In use`), show `0`. Never show an error, `NaN` or a blank card.
- Never divide by zero. For example, an average of no use cases is `0`.

## 6. Add a simple test
- In `tests/stats.test.js`, add a few short tests for the new helper:
  - a normal list gives the right result,
  - only `In use` is counted (when hours are involved),
  - an empty list gives `0`.

## 7. Check it
- Run `npm test` and `npm run build`. Both must pass.
- Tell the user, in plain words, what the new card shows and how to check it in the app.
