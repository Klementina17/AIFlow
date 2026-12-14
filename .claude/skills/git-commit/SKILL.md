---
name: git-commit
description: Commit finished feature work, push the branch to GitHub, and open a pull request into main. Use when the user says a feature is done and wants to commit, push, or open a PR.
---

# Git commit, push and pull request

Use this when a feature is finished. Follow the steps in order.
If a step says STOP, end there and tell the user why in plain words.

Rules:
- Never push to `main`. Never merge the pull request.
- Never commit `.env` or any secret key.
- Explain things simply, in short sentences.

## Step 1. Check the branch

Run `git branch --show-current`.

- If the branch is `main`, STOP. Tell the user:
  "You are on main. Please run /spec first to create a feature branch."
- Otherwise remember the branch name (for example `claude/feature/login-page`).

## Step 2. Show what changed

Run `git status`. Show the user a short list of new, changed and deleted files.

If nothing changed and nothing is waiting to be pushed, STOP and say there is nothing to commit.

## Step 3. Check for secrets

Look at the list of changed files and at the changes (`git diff` and `git diff --cached`; for new files, read the file).

STOP and warn the user if any of these is about to be committed:
- a file named `.env`, or `.env.local`, `.env.production` and so on
  (`.env.example` is fine **only if** it has variable names and no values)
- the text `service_role` or `SERVICE_ROLE`
- something that looks like a real key, for example a long string starting with
  `eyJ` or `sb_secret_`, or a password written in the code

Also check that `.env` is listed in `.gitignore`. If it is not, warn the user and suggest adding it.

## Step 4. Check that the app builds

If there is a `package.json`, run `npm run build`.

- If it fails, STOP. Show the main error in plain words and say nothing was committed.
- If there is no `package.json` yet, say the build check was skipped.

## Step 5. Write the commit message

Write one short, clear message that says what changed, starting with a verb.
Examples: "Add login page and logout button", "Add manager review filters".

## Step 6. Ask for OK

Show the user:
- the branch name
- the list of files that will be committed
- the commit message

Then ask: "Is it OK to commit and push this?" Wait for a clear yes.
If the user wants changes, make them and ask again.

## Step 7. Commit and push

1. Stage the files you showed the user (`git add <files>`). Do not use `git add -A`.
2. Run `git status` again and check that no `.env` or secret file is staged.
3. Commit with the approved message. End the message with:
   `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
4. Push the branch: `git push -u origin <branch-name>`.
   Never push to `main`.

## Step 8. Open a pull request

Find the spec for this feature in `_specs/` (the file whose `branch:` line matches
the current branch). Use it to write a short PR description:
- 1-2 sentences: what the feature does (from the Summary)
- a short list of the main changes
- "How to test": 2-4 simple steps (from the Acceptance Criteria)
- end with: `🤖 Generated with [Claude Code](https://claude.com/claude-code)`

The PR title is the feature title from the spec.

- If `gh` is installed (`gh --version` works), run
  `gh pr create --base main --head <branch-name> --title "<title>" --body "<description>"`
  and give the user the PR link.
- If `gh` is not installed, give the user this link and the description to paste:
  `https://github.com/<owner>/<repo>/compare/main...<branch-name>?expand=1`
  (get `<owner>/<repo>` from `git remote get-url origin`).
  Tell them to open it and click **Create pull request**.

## Step 9. Next steps for the user

Tell the user:
"Please open the pull request on GitHub, look at the changes, and click
**Merge pull request** yourself. After merging, Netlify will deploy main."

Never merge the pull request yourself.
