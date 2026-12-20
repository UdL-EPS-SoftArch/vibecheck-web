# VibeCheck Web

Next.js (App Router) frontend for VibeCheck, an event discovery app for international students. It consumes the [`vibecheck-api`](https://github.com/UdL-EPS-SoftArch/vibecheck-api) Spring Data REST backend using HAL+JSON and includes Cucumber + Playwright E2E tests.

[![Open Issues](https://img.shields.io/github/issues-raw/UdL-EPS-SoftArch/vibecheck-web?logo=github)](https://github.com/UdL-EPS-SoftArch/vibecheck-web/issues)
[![CI/CD](https://github.com/UdL-EPS-SoftArch/vibecheck-web/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/UdL-EPS-SoftArch/vibecheck-web/actions)
[![Cucumber Reports](https://img.shields.io/badge/cucumber-reports-brightgreen)](https://UdL-EPS-SoftArch.github.io/vibecheck-web/reports/results.html)

See the [Sprint 2 verification report](docs/sprint-2-review.md) for the tested revisions, results, regression checks and remaining limitations.

## Vision

VibeCheck helps Erasmus and international students in Lleida find activities, plan trips and meet other students. Guests can browse events. Signed-in students can organize activities, join events, manage their comments and report inappropriate content. Students decide whether to share their home city on the community map.

## Getting Started

### Prerequisites

- Node.js 20.9 or newer and npm (CI uses Node.js 24)
- Java 21 and Maven (for the backend)

Use separate checkouts of [vibecheck-api](https://github.com/UdL-EPS-SoftArch/vibecheck-api) and this repository. For the community map, use a backend that includes [API #25](https://github.com/UdL-EPS-SoftArch/vibecheck-api/pull/25). Local review needs no hosting account.

### Start the backend

In the `vibecheck-api` repository:

```bash
mvn spring-boot:run
```

The API runs at `http://127.0.0.1:8080`. The local demo account is `demo` / `password`.

By default, the backend uses a file-backed H2 database at `data/vibecheck.mv.db`. It creates the demo user, categories, and ten sample events on first startup. Events created or edited afterward persist across backend restarts, so no manual event-seeding command is needed. The test profile uses a separate in-memory database.

### Start the frontend

Keep the API running. In a second terminal, open `vibecheck-web` and choose the commands for your shell.

**Bash**

```bash
npm ci
npm run dev
```

**Windows PowerShell** — start Next.js directly because the dev script uses POSIX syntax.

```powershell
npm.cmd ci
npx.cmd next dev
```

Open [http://localhost:3000](http://localhost:3000). For a different API host, set `NEXT_PUBLIC_API_BASE_URL` in `.env.local` before starting or building the frontend. The browser needs the public API URL. Keep database credentials and passwords out of public variables.

To check the production build, stop the dev server and run `npm run lint`, `npm run build` and `npm run start` in that order. In PowerShell, use `npm.cmd` in place of `npm`.

## Exploring events

On a fresh local database, select **Sport** and **Sport / Hiking**, then choose **Search events**. The results should include **Sunset Hike to La Seu Vella**. Keyword searches match event titles. Clear the keyword before trying a different subcategory.

Browse ten events per page at `/events`. Previous and Next preserve the search and filters. On the detail page, **Show map** loads a Google Maps view of the event address on demand. **Get directions** opens the destination in a new tab. Addresses are supplied by event creators and may be ambiguous.

Sign in and open **My Events** at `/events/mine` to see **Joined** and **Created**. Joined uses the authenticated participant finder from [API PR #21](https://github.com/UdL-EPS-SoftArch/vibecheck-api/pull/21). The frontend shows ten matches per page, newest IDs first.

### Create and manage an event

1. Sign in, open **New event** and enter a future date, a positive whole number of participants and a non-negative cost with up to two decimal places. Select a subcategory and submit once.
2. Open **My Events → Created** to check the event. Use a second account to join, comment and check **My Events → Joined**. Authors can edit or delete their own comments.
3. If subcategories fail to load, choose **Retry loading subcategories**. The form keeps the draft on the current page. Refreshing or leaving the page can discard unsaved changes.

The form blocks repeated submissions while a save is in progress. If a request fails after submission and the outcome is unclear, check **Created** before trying again.

## Review the community map

1. As a guest, open Home. The map shows Lleida without student locations.
2. Register with a country and home city. Try Bosnia & Herzegovina and Sarajevo. Sharing is off by default. Existing accounts can add these fields in Profile.
3. Enable sharing in Profile, save, then reopen Home. Select Sarajevo, pause the animation and reset the view. Pins group students by city. An unmatched city may have no pin.
4. Turn sharing off, save and reload Home. The account leaves the directory and keeps its saved origin. A city can remain visible if other students share it.

This map uses student-provided home cities. Event directions use the meeting address entered by the organizer.

## Running E2E BDD Tests

Use an isolated local checkout. Tests create and modify data. For the full suite, set the same temporary `ADMIN_PASSWORD` (at least eight characters) in the API and test terminals before starting the API and tests. Use a fresh local database because restarting does not change an existing admin password. Without this variable, the test hook skips `@admin` scenarios. Never use hosted credentials for local tests.

With both the backend (`http://127.0.0.1:8080`) and frontend (`http://localhost:3000`) running:

```bash
npm run test:e2e
# or concise CI output:
npm run test:e2e:ci
# run only the Part A event scenarios:
npm run test:e2e:ci -- --tags @part-a
# check guest and mobile community map behaviour
npm run test:e2e:ci -- --tags @community-map
# check lookup recovery, repeated submission, HTTP 401 and numeric validation
npm run test:e2e:ci -- --tags @event-form-recovery
```

If Playwright reports that Chromium is missing, install it with `npx playwright install chromium`. Reports are generated in `playwright-report/results.html` and `playwright-report/results.json`.

The [Sprint 2 report](docs/sprint-2-review.md) records 75 scenarios at the reviewed revision. The four [event form recovery scenarios](tests/e2e/event-form-recovery.feature) brought the subsequent local run to **79 passing scenarios and 527 passing steps**. That run used isolated ports 13000 and 18080 with the test URLs adjusted in a temporary copy. The commands above use the repository defaults.

## Deployment

The [hosted frontend](https://vibecheck-web-omega.vercel.app/) needs a reachable API for event listings and account actions. If the hosted API is unavailable, follow [Getting Started](#getting-started) to run both services locally.

- **Web (Vercel):** the `deploy-vercel` job in `.github/workflows/ci-cd.yml` deploys `main` after the build and E2E jobs pass.
- **API:** See the [backend deployment instructions](https://github.com/UdL-EPS-SoftArch/vibecheck-api#flyio-and-neon-postgresql) for the Fly.io and PostgreSQL profiles, required secrets and database verification.

Configuration:

| Where | Name | Purpose |
|---|---|---|
| Vercel project (build time) | `NEXT_PUBLIC_API_BASE_URL` | Public URL of the API. The browser reads it, so it must be set before the build. |
| GitHub secrets | `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | Used by the deploy job. |
| Fly.io secrets | `DEFAULT_PASSWORD` | Password of the seeded `demo` user. Required by the `flyio` profile. |
| Fly.io env | `ALLOWED_ORIGINS` | Comma-separated origins allowed by CORS (the Vercel URLs of the web). |

The Fly.io API address is [vibecheck-api-udl.fly.dev](https://vibecheck-api-udl.fly.dev). Check the configured API host when reviewing a deployment.

## AI-Assisted Spec-Driven Development (SDD)

VibeCheck follows **AI-Assisted Spec-Driven Development (SDD)**, starting from the [`react-template`](https://github.com/UdL-EPS-SoftArch/react-template) course template.

The repository keeps the template's agent skills (`skills/`), repository instructions (`AGENTS.md`, `CONVENTIONS.md`), and Aider configuration (`.aider.conf.yml`) to support both:
1. **Full-Capability AI Agents** (OpenCode, Claude Code, Cursor, GitHub Copilot, Windsurf).
2. **Token-Constrained APIs** (Aider paired with Groq free tier - 8K token limits).

For complete stage-by-stage instructions and command workflows, see **[AI_DEVELOPMENT_GUIDE.md](AI_DEVELOPMENT_GUIDE.md)**.

### SDD Agent Skills (`skills/`)
- **`skills/sdd-feature-designer/SKILL.md`**: Draft concise Cucumber E2E `.feature` specs in `tests/e2e/`.
- **`skills/sdd-cucumber-steps/SKILL.md`**: Implement Cucumber + Playwright step definitions in `tests/e2e/steps/*.steps.ts`.
- **`skills/nextjs-hal-api/SKILL.md`**: Create TypeScript HAL entity types (`src/types/`) and Spring Data REST API service classes (`src/api/`).
- **`skills/nextjs-ui-pages/SKILL.md`**: Create Next.js App Router Server/Client pages and `react-hook-form` + shadcn/ui forms (`src/app/`).
- **`skills/sdd-bdd-verifier/SKILL.md`**: Run `npm run test:e2e:ci` and `npm run build` and diagnose test failures.

## AI Use Declaration

AI tools were used as coding assistants; each part's notes say how and how the work was checked.

| Part | Tools | Details |
|---|---|---|
| A: discovery, search, event and community maps, My Events | GitHub Copilot, OpenAI Codex | [Part A retrospective](docs/part-a-retrospective.md) |
| B: accounts, profile, CI, deployment | Claude Code | [Part B AI notes](part-b-ai-notes.md) |
| C: event actions, comments, admin, redesign | Claude Code | [Part C retrospective](docs/part-c-retrospective.md) |

GitHub Copilot (Copilot SDK in VS Code) was used to inspect repository conventions, assist with the Part A event list and detail pages, search and category filtering, the homepage entry point, E2E scenarios, and setup documentation. It also helped run and diagnose lint, TypeScript, and E2E checks. The student is responsible for reviewing the changes and confirming their correctness before submission. The team, not the AI, will decide what to do with backend PR #11.
