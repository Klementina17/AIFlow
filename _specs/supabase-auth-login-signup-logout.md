# Spec for supabase-auth-login-signup-logout

branch: claude/feature/supabase-auth-login-signup-logout

## Summary
Replace the fake login with real accounts from Supabase Auth. Users can sign up with full name, department, email and password, log in with email and password, and log out. Pages behind login send logged-out visitors to the login page.

This is the first feature that connects the frontend to Supabase. The app talks to Supabase with the anon (publishable) key only, which is read from the environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. An environment variable is a setting kept outside the code, for example in `.env` locally and in the Netlify site settings for the live site.

The database (tables, sign-up trigger, RLS) already exists from the previous feature. When someone signs up, the sign-up trigger creates their `profiles` row with role `employee`. This feature only sends the full name and department with the sign-up request. It never sends or sets a role.

Out of scope: the use-case pages (My use cases, form, Review, Dashboard) still show fake data. Loading real use cases comes in later features.

## Functional Requirements
- **Supabase connection**
  - One shared Supabase client is created from `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
  - Only the anon key is used. The `service_role` key is never used anywhere.
  - If one of the two variables is missing, the app shows a clear message (in the console or on screen) instead of failing silently.
- **Sign up page**
  - Fields: full name (required), department (required, dropdown), email (required), password (required, at least 6 characters).
  - The department dropdown is loaded from the `departments` table in Supabase, sorted by name. It is not taken from the fake data.
  - On submit, the app creates the account in Supabase Auth and sends the full name and department id as extra sign-up data. No role is sent.
  - While the request is running, the button shows a loading state and cannot be clicked twice.
  - On success, the user is logged in and taken to "My use cases" (email confirmation is OFF in Supabase).
  - On failure (for example, the email is already used or the password is too short), a short, friendly error message is shown above the button.
- **Login page**
  - Email and password fields, as now.
  - On submit, the app logs in with Supabase Auth.
  - On success, the user is taken to the page they first tried to open, or to "My use cases" if there was none.
  - On wrong email or password, a friendly error such as "Wrong email or password" is shown.
  - Loading state on the button while logging in.
  - The demo manager box still shows the demo manager's email and password (required by the project spec).
- **Logout**
  - The existing "Log out" buttons in the sidebar log the user out of Supabase and take them to the login page.
- **Session and logged-in user**
  - The app remembers the session after a page refresh. Supabase stores it in the browser.
  - The app loads the logged-in user's profile (full name, role, department) from the `profiles` table.
  - The sidebar shows the real user's name and role instead of the fake `currentUser`.
  - While the app is still checking the session, it shows a short loading state instead of flashing the login page.
- **Protected pages**
  - "My use cases", the new and edit form, "Review" and "Dashboard" need a logged-in user. A logged-out visitor is redirected to the login page.
  - "Review" and "Dashboard" are for managers. An employee who opens them is sent to "My use cases", and the sidebar does not show these links to employees. (This is only for a nice user experience. The real security is the RLS in the database.)
  - A logged-in user who opens the login or sign-up page is sent to "My use cases".
  - `/` sends logged-in users to "My use cases" and logged-out users to the login page.

## Possible Edge Cases
- The `.env` file is missing or empty, so the Supabase client cannot be created.
- The departments list fails to load or is empty on the sign-up page. Show a message and do not allow submit.
- The user signs up with an email that is already registered.
- The password is shorter than 6 characters.
- The profile row is not found right after sign-up (the trigger runs, but the profile is read too early). The app should retry once or still work with a fallback name.
- The session expires, or the user logs out in another browser tab.
- The user refreshes a protected page on Netlify (`public/_redirects` must stay in place).
- A manager role was changed in the dashboard while the user is logged in. The new role shows after the next login or refresh.
- Network error during login or sign-up.

## Acceptance Criteria
- A new user can sign up with full name, department, email and password, and lands on "My use cases" already logged in.
- In Supabase, the new user's `profiles` row has the right full name and department and role `employee`.
- The department dropdown on the sign-up page shows the departments from the database.
- A user can log in with the right email and password. Wrong credentials show an error and do not log in.
- Logging in as the demo manager shows the manager's name and role in the sidebar and shows the Review and Dashboard links.
- Logging in as an employee hides the Review and Dashboard links. Opening `/review` or `/dashboard` by typing the address sends them to "My use cases".
- Clicking "Log out" logs out and shows the login page. Pressing the browser Back button afterwards does not show protected pages.
- When logged out, opening `/my-use-cases`, `/use-cases/new`, `/review` or `/dashboard` redirects to the login page.
- After a page refresh, a logged-in user stays logged in.
- The login page still shows the demo manager email and password.
- No `service_role` key and no real key values appear in the repository. `.env` is not committed.
- `npm run build` and `npm test` pass.

## Open Questions
- What password did you set for `manager@demo.com`? The login page must show it, so it will be written in the code (this is allowed because it is a demo account for graders). Should it stay in `src/data/fakeData.js` or move to its own small file?
- Should the sign-up page check the password length in the browser before sending, or only show Supabase's error?
- After sign-up, should the user land on "My use cases" (suggested) or on the login page?

## Testing Guidelines
Create a test file(s) in the ./tests folder for the new feature and create meaningful tests for the following cases, without going too heavy:
- A logged-out visitor who opens a protected page is redirected to the login page (Supabase is replaced with a fake in the test).
- An employee who opens `/review` or `/dashboard` is redirected to "My use cases"; a manager can open them.
- The login form shows an error message when the login fails.
- The sign-up form sends full name and department as extra sign-up data and never sends a role.
- The sign-up form shows the departments that were loaded.
- No file in `src/` contains the text `service_role`.
