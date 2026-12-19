# Part A retrospective (Sprint 2)

**Sajra · 19 December 2026**

## Delivered

Visitors can search events by title, combine category and subcategory filters,
and browse ten results per page without losing the search. Event details
include an on-demand map and directions to the meeting point.

Signed-in students can use My Events to find events they created or joined.
Part A also covers reporting events and comments and letting authors edit
or delete their own comments. The interaction tests exercise these features
alongside the team's participation and discussion flows.

## What went well

Using eleven events let us check that filters survive the move to page two.
The My Events scenario follows a student through creating, joining and leaving
events, so it checks whether the lists reflect changes in participation.

## What went wrong and what changed

- The participant finder originally returned HTTP 500. After
  [API PR #21](https://github.com/UdL-EPS-SoftArch/vibecheck-api/pull/21),
  a local curl check returned HTTP 200. Joined now requests the user's events
  once and paginates the returned list instead of checking every participant list.
- The address for Pyrenees Cabin Weekend matched several bus stops. The map
  and directions now use the same coordinates for the meeting point at
  Lleida bus station. Other addresses still use the event's address text.
- Several status messages could appear while a report was being submitted.
  The tests now look for the specific event or comment confirmation.

## Verification

All 20 targeted Part A and event interaction scenarios passed locally
(127 steps). The map marker was also checked in a browser. The frontend
[main workflow](https://github.com/UdL-EPS-SoftArch/vibecheck-web/actions/runs/50504613821)
passed after [PR #15](https://github.com/UdL-EPS-SoftArch/vibecheck-web/pull/15)
merged, including the build, E2E tests and deployment.

## Mobile review of [PR #18](https://github.com/UdL-EPS-SoftArch/vibecheck-web/pull/18)

The redesign changed the event cards, filters, details and My Events layout.
All 20 targeted scenarios (127 steps) passed on desktop and again in Chromium
at 390 × 844. The map pin was visible and the pages fit the viewport.
The signed-in navigation hid Profile until scrolled horizontally. For visitors,
the header and filters pushed the first event card below the initial viewport.

## Community map and integration follow-up

[Web #51](https://github.com/UdL-EPS-SoftArch/vibecheck-web/pull/51) introduced the community map and origin fields. Three scenarios failed when the web workflow ran against the API default branch before [API #25](https://github.com/UdL-EPS-SoftArch/vibecheck-api/pull/25) landed. Local checks had used a different backend revision. For future changes spanning both repositories, merge the compatible API first and run the web checks against that revision before merging the client.

[Web #52](https://github.com/UdL-EPS-SoftArch/vibecheck-web/pull/52) changed home navigation to wait for DOM readiness and checked that a single accessible city selector and the Sarajevo option were present. The local suite passed all 75 scenarios and 490 steps. The [merged web workflow](https://github.com/UdL-EPS-SoftArch/vibecheck-web/actions/runs/50549547549) passed. This checks integration with the API built in CI. Hosted API availability requires a separate check.

### Local review on 20 December 2026

Chromium used touch emulation at 390 × 844 and 320 × 844. The document fit the viewport on Home, registration, login, events, event details, new and edit forms, My Events, profile, user detail, users and admin. The review included creating an event and opening its edit form. The width check does not establish that every control is discoverable or that a physical phone behaves identically.

The fresh local H2 database had ten distinct sample events after restart. A second restart preserved the new event and test account, with eleven events in total.

## Next steps

- After the production database rollout, verify with two accounts that a
  newly created event and its participants survive a backend restart.
  Check that the ten sample events appear only once.
- Make the mobile navigation easier to discover and shorten the filter area.

## AI use

GitHub Copilot assisted with the initial exploration pages, filters and
tests. OpenAI Codex assisted with pagination, maps, My Events, test debugging,
verification and drafting this retrospective.
