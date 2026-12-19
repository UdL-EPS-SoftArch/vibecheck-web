# VibeCheck Web

Next.js (App Router) frontend for VibeCheck, an event discovery app for international students. It consumes the [`vibecheck-api`](https://github.com/UdL-EPS-SoftArch/vibecheck-api) Spring Data REST backend using HAL+JSON and includes Cucumber + Playwright E2E tests.

[![Open Issues](https://img.shields.io/github/issues-raw/UdL-EPS-SoftArch/vibecheck-web?logo=github)](https://github.com/UdL-EPS-SoftArch/vibecheck-web/issues)
[![CI/CD](https://github.com/UdL-EPS-SoftArch/vibecheck-web/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/UdL-EPS-SoftArch/vibecheck-web/actions)
[![Cucumber Reports](https://img.shields.io/badge/cucumber-reports-brightgreen)](https://UdL-EPS-SoftArch.github.io/vibecheck-web/reports/results.html)

See the [Sprint 2 verification report](docs/sprint-2-review.md) for the tested revisions, results, regression checks and remaining limitations.

## Vision

**For** Erasmus and international students in Lleida
**who** want to discover activities and meet people
**VibeCheck** is an event discovery app
**that** helps students explore public events and view event details
**Unlike** generic event listings, VibeCheck focuses on helping international students find community.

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

In the `vibecheck-web` repository:

```bash
npm ci
npm run dev
```

On Windows, the dev script uses POSIX syntax. Install dependencies with `npm.cmd ci` and start Next.js directly from PowerShell.

```powershell
npx.cmd next dev
```

Open [http://localhost:3000](http://localhost:3000). If the backend is hosted at another URL, configure `API_BASE_URL` or `NEXT_PUBLIC_API_BASE_URL` in `.env.local`.

## Exploring events

Browse ten events per page at `/events`. Previous and Next preserve the search and filters. On the detail page, **Show map** loads a Google Maps view of the event address on demand. **Get directions** opens the destination in a new tab. Addresses are supplied by event creators and may be ambiguous.

Sign in and open **My Events** at `/events/mine` to see **Joined** and **Created**. Joined uses the authenticated participant finder from [API PR #21](https://github.com/UdL-EPS-SoftArch/vibecheck-api/pull/21). The frontend shows ten matches per page, newest IDs first.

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
```

Run the E2E tests with both services running. The backend creates its sample events automatically on first local startup. If Playwright reports that Chromium is missing, install it with `npx playwright install chromium`. Reports are generated in `playwright-report/results.html` and `playwright-report/results.json`.

## Deployment

> **Hosted demo:** the online version does not currently work because the API is not running on Fly.io (we do not pay for hosting). To try the app, run `vibecheck-api` and this frontend locally as described above.

- **Web (Vercel):** the `deploy-vercel` job in `.github/workflows/ci-cd.yml` deploys `main` after the build and E2E jobs pass.
- **API (Fly.io):** `vibecheck-api`, profile `flyio`.

Configuration:

| Where | Name | Purpose |
|---|---|---|
| Vercel project (build time) | `NEXT_PUBLIC_API_BASE_URL` | Public URL of the API. The browser reads it, so it must be set before the build. |
| GitHub secrets | `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | Used by the deploy job. |
| Fly.io secrets | `DEFAULT_PASSWORD` | Password of the seeded `demo` user. Required by the `flyio` profile. |
| Fly.io env | `ALLOWED_ORIGINS` | Comma-separated origins allowed by CORS (the Vercel URLs of the web). |

Live URLs: web https://vibecheck-web-omega.vercel.app, API https://vibecheck-api-udl.fly.dev.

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
