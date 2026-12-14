---
name: add-use-case
description: Add one or more sample AI use cases to the project's example data. Use when the user describes a use case in plain words (e.g. "add a use case: HR uses Claude to write job ads, saves 3 hours a week"), or asks for more sample / example / seed use cases.
---

# Add a sample use case

Use this when the user wants to add example use cases to the app's data.
Follow the steps in order. Explain things simply, in short sentences.

Rules:
- Never invent a department, AI tool or status that is not in the lists below.
- Never save anything before the user says OK (Step 4).
- Never put real people's personal data, keys or passwords in the data.

## Step 1. Understand the description

From the user's words, find:

| Field | What to look for |
|---|---|
| `title` | What the AI is used for |
| `problem` | What took a long time before, and how AI helps |
| `ai_tool` | Which AI tool |
| `department_id` | Which department |
| `hours_saved_per_week` | How many hours it saves each week |
| `user_id` | Who wrote it (optional) |
| `status` | Only if the user says one |
| `manager_comment` | Only if the user gives one |

If the **department** or **AI tool** is missing or unclear, ask the user once,
in one short question. For everything else, use the defaults in Step 2.

If the user asks for several sample use cases without details ("add 3 more"),
make up realistic ones yourself. Spread them over different departments,
tools and statuses, so the dashboard stays varied.

## Step 2. Build a correct entry

Read `src/data/fakeData.js` first to see the current lists and ids.

- **title**: short and clear, starts with a verb, at most about 80 characters.
  Example: "Write job ads for open positions".
- **problem**: 1–3 sentences. What took long before, and how AI helps.
- **ai_tool**: exactly one of `ChatGPT`, `Claude`, `Copilot`, `Gemini`, `Other`.
  - "GPT", "OpenAI" -> `ChatGPT`
  - "Microsoft Copilot", "GitHub Copilot" -> `Copilot`
  - "Bard" -> `Gemini`
  - any other tool (Midjourney, DeepL, ...) -> `Other`
- **department_id**: the id of an existing department in `departments`
  (Sales, Marketing, Finance, HR, IT). If the user names a department that does
  not exist, ask which existing one to use. Do not add a new department.
- **hours_saved_per_week**: a number, 0 or more. Decimals like 1.5 are fine.
  If not given, use `0`. Never negative.
- **status**: `Idea` by default, like a real new use case.
  Use `Testing`, `In use` or `Rejected` only if the user asks for it.
- **manager_comment**: `''` (empty) unless the user gives one.
- **user_id**: the person the user names, if they exist in `profiles`.
  Otherwise use an employee from the same department, or else `currentUser`.
- **id**: the next free id (`uc-13`, `uc-14`, ...).
- **created_at** and **updated_at**: today's date and time in ISO format,
  for example `2026-12-14T10:00:00Z`.

## Step 3. Check for duplicates

Compare the new title and problem with the existing use cases.
If one is very similar, tell the user and ask whether to add it anyway.

## Step 4. Ask for OK

Show the user each new entry as a small table (title, problem, AI tool,
department name, hours, status, author name) and say where it will be saved.

Ask: "Is it OK to add this?" Wait for a clear yes.
If the user wants changes, make them and ask again.

## Step 5. Save it in the right place

- **If `supabase/seed.sql` exists:** add an `INSERT INTO use_cases (...)` there.
  Look up the department by name with a subquery, for example
  `(SELECT id FROM departments WHERE name = 'HR')`, instead of copying a uuid.
  Remind the user that they must run the SQL themselves in the Supabase SQL editor.
- **Otherwise:** add the entry at the end of the `useCases` list in
  `src/data/fakeData.js`, in the same style as the other entries.

## Step 6. Run the tests

Run `npm test`.

- `tests/stats.test.js` checks the total "In use" hours as a fixed number.
  If the new use case has status `In use`, that number changes:
  update the expected number **and** the comment above it that adds up the
  hours by hand, then run the tests again.
- If any other test fails, STOP. Show the error in plain words.

## Step 7. Summary

Tell the user, in a few short lines:
- what was added (title, department, tool, hours, status),
- how the dashboard numbers changed (total use cases, and total "In use" hours
  if it changed),
- how to see it: `npm run dev`, then open "My use cases" (if the author is the
  current user), "Review" or "Dashboard".
