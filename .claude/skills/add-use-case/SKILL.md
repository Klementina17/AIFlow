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
| author | Who wrote it (optional) |
| `status` | Only if the user says one |
| `manager_comment` | Only if the user gives one |

If the **department** or **AI tool** is missing or unclear, ask the user once,
in one short question. For everything else, use the defaults in Step 2.

If the user asks for several sample use cases without details ("add 3 more"),
make up realistic ones yourself. Spread them over different departments,
tools and statuses, so the dashboard stays varied.

## Step 2. Build a correct entry

Read `supabase/seed.sql` first to see the current departments, demo users and use cases.
(The old `src/data/fakeData.js` file was removed: the app now reads everything from Supabase.)

- **title**: short and clear, starts with a verb, at most about 80 characters.
  Example: "Write job ads for open positions".
- **problem**: 1–3 sentences. What took long before, and how AI helps.
- **ai_tool**: exactly one of `ChatGPT`, `Claude`, `Copilot`, `Gemini`, `Other`.
  - "GPT", "OpenAI" -> `ChatGPT`
  - "Microsoft Copilot", "GitHub Copilot" -> `Copilot`
  - "Bard" -> `Gemini`
  - any other tool (Midjourney, DeepL, ...) -> `Other`
- **department**: the name of an existing department in `seed.sql`
  (Sales, Marketing, Finance, HR, IT). If the user names a department that does
  not exist, ask which existing one to use. Do not add a new department.
- **hours_saved_per_week**: a number, 0 or more. Decimals like 1.5 are fine.
  If not given, use `0`. Never negative.
- **status**: `Idea` by default, like a real new use case.
  Use `Testing`, `In use` or `Rejected` only if the user asks for it.
- **manager_comment**: `null` (no comment) unless the user gives one.
- **author**: the email of one of the demo users in `seed.sql`
  (for example `kirila@demo.com`). Use the person the user names, or else a demo
  user from the same department. Do not add new users.
- **created_at** and **updated_at**: today's date and time,
  for example `2026-12-14 10:00:00+00`.

## Step 3. Check for duplicates

Compare the new title and problem with the existing use cases.
If one is very similar, tell the user and ask whether to add it anyway.

## Step 4. Ask for OK

Show the user each new entry as a small table (title, problem, AI tool,
department name, hours, status, author name) and say where it will be saved.

Ask: "Is it OK to add this?" Wait for a clear yes.
If the user wants changes, make them and ask again.

## Step 5. Save it in the right place

Add a new row at the end of the `values` list of the `insert into public.use_cases`
in `supabase/seed.sql`, in the same style as the other rows
(author email, title, problem, AI tool, department name, hours, status, comment,
created_at, updated_at). The seed looks up the user and department ids by email
and name, so never copy a uuid.

Remind the user that the app now reads from Supabase: the new use case only shows
up after they run the new SQL themselves in the Supabase SQL editor
(only the new row, so they do not add the old rows twice).

## Step 6. Run the tests

Run `npm test`.

- `tests/database.test.js` checks that `seed.sql` still has at least 10 use cases
  in at least 3 departments.
- If any test fails, STOP. Show the error in plain words.

## Step 7. Summary

Tell the user, in a few short lines:
- what was added (title, department, tool, hours, status),
- how the dashboard numbers changed (total use cases, and total "In use" hours
  if it changed),
- how to see it: `npm run dev`, then open "My use cases" (if the author is the
  current user), "Review" or "Dashboard".
