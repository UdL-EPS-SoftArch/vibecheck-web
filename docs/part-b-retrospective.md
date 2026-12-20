# Part B retrospective (Sprint 2)

Scope: accounts and profile in the web frontend (registration, login and logout, profile, navbar and layout, e2e for these pages, CI and deployment settings), and the removal of the Records demo.

## Delivered
| Task | Result | Where |
|---|---|---|
| B1 CI | e2e job runs `vibecheck-api` from source on port 8080 instead of the template image | `ci-cd.yml` (commit `0e09a27`; the workflow itself was created by another team member in `f22a42a`) |
| B2 Register | `fullName` required, password min 8, 409 and 400 errors shown next to the matching field, redirect to `/login` | `users/register/page.tsx`, commit `16e3c63` |
| B3 Login and logout | 401 shows "Wrong username or password.", 403 shows the suspended message, logout clears the `MYAPP_AUTH` cookie | `login/page.tsx`, commits `16e3c63`, `270c22d` |
| B4 Profile | Edit full name, email and optional new password; username read-only; errors next to fields; session kept after a password change; other users' email hidden | `profile/page.tsx`, `users/[id]/page.tsx`, commits `87c3572`, `78bb8c1` |
| B5 Navbar and layout | "VibeCheck" brand, links per role, touch targets of 44px, page metadata | `navbar.tsx`, commit `7e1557b` |
| B6 E2E profile | Name and email change, disabled username, short password, no edit link on another profile | `tests/e2e/part-b-profile.feature`, commit `c11db0e` |
| B7 Deployment | Web on Vercel (production, deployed by the workflow on `main`). API moved from Fly.io to a Render free web service (Docker, profiles `flyio,postgres`), database on Neon PostgreSQL. Settings are documented by variable name in the README and `.env.example`. | `README.md`, `.env.example`, commit `ce71b0a`; issue #48 |
| B8 Records removal | Records demo removed from the web app; notes updated | commits `8da78a0`, `eed02d8` (PR #6) |

## What went well
- Each form shows the server error next to the field it belongs to, so the user does not have to read a generic message.
- The e2e profile scenarios create their own users through the API, so the shared `demo` user is never changed.
- Removing the Records demo (PR #6) kept the e2e suite independent from an endpoint the API no longer serves.

## What went wrong
- The 403 for a suspended account is not covered by real e2e: the local seed has no admin to suspend a user. The suspended scenario simulates the response instead.
- The deployment notes (B7) refer to an API branch, `alessio-deploy-config`, that was not pushed. The `flyio` profile changes it describes are therefore not in `main` through that branch.
- Changing the password replaces the session cookie with the new credentials. This works, but it means the password is kept in a client-readable cookie for the session, which the team should review.
- The first deployment of the API on Fly.io was stopped when idle and took about 220 seconds to start, so the live site returned 502 or 503 until the API was ready. The API was then moved to Render (see B7).

## Issue tracking
- Issues #42 to #49 (B1 to B8) were created after the work was delivered and are marked "Recorded after delivery". Each one names the commit that contains the work.

## Verification and limits
- Web CI on `main` runs the build and the e2e suite (Playwright and Cucumber) before the Vercel deploy.
- Profile and registration behaviour was checked against the local API with real requests: own PATCH returns 200, short password 400, username change 400, other user's profile 403, duplicate email 409, anonymous GET 401.
- Live site, checked manually by the author on 20 December 2026: events list, registration, login, logout and profile editing.
- Render free web service: it spins down after 15 minutes without traffic. A cron-job.org job calls `GET /` every 10 minutes to keep it awake. One measured cold start was about 76 seconds (Render deploy log).
- The repository default is `ddl-auto=validate`. The Render service sets `SPRING_JPA_HIBERNATE_DDL_AUTO=update` as an environment variable, because validation failed after a new column was added without a migration.

## Next steps
- Add an admin account to the e2e seed so the real 403 for suspended users is tested.
- Push the API deployment branch or merge its settings into `main` so the deployment notes match the code.
- Review whether the session cookie should hold credentials at all.

## AI-use declaration (Part B)
Claude Code (Anthropic) was used as a coding assistant for the Part B work: reading the code, writing the changes on the branches, running the test suites and drafting the pull request text. Claude (chat) was used for planning tasks, writing prompts for Claude Code, diagnosing the deployment and reviewing reports. The author reviewed and decided on each change, and ran the e2e and manual checks listed above. The commit author for Part B commits is the team member who made them.
