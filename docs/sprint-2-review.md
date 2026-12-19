# VibeCheck · Sprint 2 verification report

**Review date** 20 December 2026

**Revisions** [Web 75d2e5d](https://github.com/UdL-EPS-SoftArch/vibecheck-web/commit/75d2e5d) · [API ba506c8](https://github.com/UdL-EPS-SoftArch/vibecheck-api/commit/ba506c8)

The web client and API passed their integration checks together. A separate clean-checkout review confirmed local startup, mobile page width and persistence across two API restarts. The [Fly publication job](https://github.com/UdL-EPS-SoftArch/vibecheck-api/actions/runs/50548535494) failed at authorization. The hosted API and its database still need a separate end-to-end check.

## Verification results

| Check | Result | Scope |
|---|---|---|
| Local API package | 222 tests passed, including 200 Cucumber scenarios | Full local run before merge |
| Local web suite | 75 scenarios and 490 steps passed | Final run against the compatible API |
| [API main workflow](https://github.com/UdL-EPS-SoftArch/vibecheck-api/actions/runs/50548159276) | Passed | Build and report publication |
| [Web main workflow](https://github.com/UdL-EPS-SoftArch/vibecheck-web/actions/runs/50549547549) | Passed | Build, browser tests, Vercel and Pages |
| Fresh local checkouts | Both services started | Java 21, Maven with cached dependencies, Node.js 26.13.1, npm ci, production build and start. Web CI uses Node.js 24. |
| Local H2 persistence | Passed | Ten distinct sample titles after the first restart. Eleven events after the second, including the newly created event with the same ID and title. The test account could still retrieve its profile. |
| Mobile layout | All 12 routes fit both widths | Chromium touch emulation at 390 × 844 and 320 × 844 |

The clean-checkout review used isolated ports 18080 and 13000. The full suites ran separately. The [local setup instructions](../README.md#getting-started) use the default ports 8080 and 3000 expected by the browser tests.

The mobile check covered Home, event list, event detail, registration, login, profile, My Events, event creation, event editing, user detail, user list and admin. It included creating an event and opening its edit form. Document width alone cannot establish that every control is discoverable. Physical devices, Safari and individual dialogs remain outside this check.

## Follow-up to Sprint 1 feedback

The Sprint 1 review awarded 8.7/10 and weighted the four areas below equally. They organize this follow-up. No Sprint 2 score or weighting is assumed.

### 1. Effort and scope

The reviewed revisions contain 33 API feature files and 19 web feature files. [ManageSubcategories.feature](https://github.com/UdL-EPS-SoftArch/vibecheck-api/blob/ba506c8/src/test/resources/features/ManageSubcategories.feature) covers creation, reading, renaming and deletion. [DeleteUser.feature](https://github.com/UdL-EPS-SoftArch/vibecheck-api/blob/ba506c8/src/test/resources/features/DeleteUser.feature) covers deletion and conflicts with existing events or comments.

The community map spans [web #51](https://github.com/UdL-EPS-SoftArch/vibecheck-web/pull/51), [API #25](https://github.com/UdL-EPS-SoftArch/vibecheck-api/pull/25) and [web #52](https://github.com/UdL-EPS-SoftArch/vibecheck-web/pull/52). The original Part A issues A1–A12 were closed at review time. [Web A13](https://github.com/UdL-EPS-SoftArch/vibecheck-web/issues/53) and [API #26](https://github.com/UdL-EPS-SoftArch/vibecheck-api/issues/26) record the map work after delivery.

The [project board](https://github.com/orgs/UdL-EPS-SoftArch/projects/12) could not be verified with the available access. The earlier cohort benchmarks for commit volume and net lines cannot be recalculated from these two repositories alone.

### 2. Quality and security

| Sprint 1 finding | Change and evidence |
|---|---|
| Anonymous access to associated users | WebSecurityConfig requires authentication for event creator, participant and comment author links. Direct creator and author reassignment is blocked. See [AssociationPrivacy](https://github.com/UdL-EPS-SoftArch/vibecheck-api/blob/ba506c8/src/test/resources/features/AssociationPrivacy.feature) and [PrivateUserData](https://github.com/UdL-EPS-SoftArch/vibecheck-api/blob/ba506c8/src/test/resources/features/PrivateUserData.feature). |
| Duplicate categories across scenarios | Category.name has a uniqueness constraint. CreateEventStepDefs checks for an existing category before saving. ManageCategories.feature expects HTTP 204 after deletion. |
| Invalid updates causing server errors | EditEvent.feature covers a missing creator on replacement. EditProfile.feature covers attempts to change the ID and submit a non-text username. |
| Relationship loading | Event participants now load lazily. Lombok exclusions keep relationships out of generated equality and string methods. |
| Location privacy | CommunityOrigin.feature and CommunityMap.feature cover private registration, the fields visible in the directory, withdrawal of consent and suspended accounts. Guests see Lleida without student locations. |

These are targeted regression checks. Further security review may identify cases outside the scenarios.

### 3. Repository conventions and BDD

The API hides internal lookups such as CategoryRepository.findByName, SubcategoryRepository.findByNameAndCategory_Name and CommentRepository.findByEvent_Id. SubcategoryRepository.findByName remains public because clients use it to resolve a subcategory URI. The [event interaction steps](../tests/e2e/steps/event-interactions.steps.ts) exercise that lookup.

The user handler checks link changes and uses AccessDeniedException for unauthorized changes. The [API design notes](https://github.com/UdL-EPS-SoftArch/vibecheck-api/blob/ba506c8/README.md#custom-controller-and-filters) explain the remaining custom controller and filters, including the separate administrative suspension resource.

Three web scenarios initially failed because CI built the API default branch before it included the community fields. The team merged the compatible API and updated the mobile selector and home navigation checks. Future changes that span repositories should verify the API revision used by web CI before merging the client. The [Part A retrospective](part-a-retrospective.md) includes the sequence and the mobile findings.

### 4. Template alignment and repository history

Event timestamps use Instant. The application supports optional PostgreSQL sample data for demonstrations as well as local seeding. The seed history preserves later edits and deletions. The local restart check above covers H2 only.

Some earlier API commits still carry the placeholder author name “Your Name”. The history was preserved. Contributors should verify their Git identity before committing. The [Part B notes](../part-b-ai-notes.md) describe an earlier email visibility rule. PrivateUserData.feature documents current visibility. Ordinary students cannot see another student's email.

## Reproduce the review

1. Follow the [web setup](../README.md#getting-started) and [API setup](https://github.com/UdL-EPS-SoftArch/vibecheck-api/tree/ba506c8) in separate checkouts. Use a fresh local database. Set the same temporary ADMIN_PASSWORD in the API and test terminals before startup to include admin scenarios.
2. Check the initial event count. Create an account and event, then restart the API from the same directory. Check the account, event ID and title, and confirm the sample events did not duplicate.
3. Follow the [community map walkthrough](../README.md#review-the-community-map). Verify guest visibility, sharing, withdrawal and sign-out. Run the [browser suite](../README.md#running-e2e-bdd-tests) against the local services.
4. For hosted acceptance, use two accounts. Have one create an event and the other join and comment. After an authorized service restart, check both accounts, the event, participation, comment and sample count. Track hosting instructions in [web #48](https://github.com/UdL-EPS-SoftArch/vibecheck-web/issues/48).
