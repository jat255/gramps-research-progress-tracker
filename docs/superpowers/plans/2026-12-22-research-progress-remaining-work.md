# Research Progress Implementation Plan

**Goal** — Finish the read-only Research Progress release, prove the shared Gramps Web plugin distribution process, and define the follow-up work for Map Stories and persistent research workflows.

**Architecture** — Keep the scoring model independent of the host. Use the active Gramps Web session for record access and navigation. Release Research Progress and Map Stories independently through the same documented mirror process.

**Tech stack** — Gramps Web 26.12.0 and Plugin API 1.0 for the local baseline, Lit, esbuild, Node’s test runner, Docker, and headless Chromium. Map Stories uses React, Vite, and MapLibre.

**Original scope** — The “Ancestor research progress” notes describe the first release and follow-up work.

## Original baseline

This table records the state when the plan was written. See Implementation status for the current state.

| Area | Already implemented or verified | Remaining |
| --- | --- | --- |
| Chart and checklist | Rectangular pedigree with five generations by default, branch focus and breadcrumbs, keyboard-accessible list, coverage and unique-person counts, frontier cells, on-demand evidence details, and refresh | Hand-score two branches, close rubric and presentation gaps, and run a research-session acceptance check |
| Data and permissions | Batched reads through the host, visible birth-parent traversal, designated vital events, family marriages, proxy and conflict flags. The actual host loaded the dev plugin for owner and guest. Both opened public person and citation links. Only the owner saw the private ancestor and citation. | Correct the guest root lookup message, verify session and cache isolation, and repeat role tests through the mirror |
| Distribution | Bundle and manifest build locally. Six unit tests pass. | Verify normal install, consent, update, rollback, and deployment proxy behavior |
| Follow-ups | Map Stories already has a standalone reader and existing story data. Research Progress computes scores on demand. | Port Map Stories after the mirror rehearsal. Design claim review, tasks, and finite research milestones after the read-only release |

## Constraints

- Use a disposable working copy of `.test-data/current/` with headless Gramps Web. Keep the source snapshot and live server untouched during development and local validation.
- Use visible records and the host session throughout. Preserve approximate dates, conflicting evidence, and the distinction between record attachment and evidence assessment.
- Keep the first release read-only. Keep the two repositories and release versions independent.
- Use synthetic records for committed regression fixtures. Keep real genealogy samples, credentials, and browser captures containing private data out of the repository.
- Execute Tasks 1–4 for the first release. Tasks 5 and 6 can proceed independently once their stated prerequisites pass.

## Review focus

- A guest enters a hidden or nonexistent root, or starts with a privileged result from an earlier session.
- A person has a missing parent or multiple pedigree positions, and a visible record changes.
- The rubric encounters known living status, unknown applicability, competing entries, or multiple unions.
- A mirror update changes the approved release, or the mirror returns unavailable or altered content.
- A Map Stories guest opens a story with limited media access while a map asset or worker fails.

## First release

### Task 1 — Correct unavailable lookups and verify session isolation

**Files** — `src/api.js`, `src/plugin.js` if session invalidation requires a change, and `test/research.test.js`.

- [x] Add a regression for `loadResearch(apiGet, rootId, depth)` using the host response shape `{error, errorDetail: {status: 404}}`. Assert that a root 404 and an empty root result both return `null`. Assert that a 500, a network failure, and a failed downstream batch still surface as errors.
- [x] Handle only the initial person lookup’s 404 as an absent result. Keep “No visible person matches that Gramps ID.” for both missing and inaccessible roots. Keep the existing generic error for failed reads.
- [x] Repeat the container check with public and restricted fixtures in separate owner and guest sessions. Exercise sign-out and sign-in in the same browser, including while a chart or evidence request is pending. Verify no private name, citation details, link, or contribution to a count remains visible after the change. Fix any invalidation failure at the view boundary.
- [x] Run `npm test` and `npm run build`. Record the headless role matrix for reuse in Task 3.

### Task 2 — Validate and complete the read-only rubric

**Files** — `src/model.js` for `vitalChecklist(person, families, events)` and pedigree rules, `src/api.js` if the rubric needs additional permission-filtered fields, `src/plugin.js` and `src/styles.js` for presentation, and `test/research.test.js`.

- [x] Hand-score the well-researched Taillon line and a sparse branch before comparing them with the plugin. Include a missing parent, proxy or conflicting evidence, multiple unions, a known-living person, and a person with no recorded union. Record expected band, denominator, flags, and next action for each sample. Review the suggested actions with Josh.
- [x] Close discrepancies against the original scope. Confirm which available evidence can establish living status before excluding death. If the session exposes no reliable signal, leave applicability unresolved and show why. Keep marriage unknown for an unclassified union or absent union data. Show established exclusions outside the denominator. Test a marriage shared by both partners, a second union, and date/place gaps or uncertainty.
- [x] Provide status labels for individuals and status counts for grouped chart ranges. Keep the keyboard list and chart in agreement. Show the provenance of proxy events and identify conflicts for review. Check that the visible date and place retain the tree’s uncertainty and that evidence summaries link to the correct records.
- [x] On the working copy, follow one sparse-branch gap from chart to record and choose a concrete next action. Make a local Gramps edit to a repeated ancestor and refresh. Both positions must show the updated checklist, the unique-person count must count the person once, and a missing parent must yield one actionable frontier per unresolved link without invented ancestors.
- [x] Run `npm test` and `npm run build`. Record the branch review and any scoring decisions in the plan without copying private data.

#### Local rubric review

The local Gramps working copy matched these hand scores. The sample descriptions omit names and record IDs.

| Sample | Expected band | Cited / assessed | Review flags | Suggested next action |
| --- | --- | --- | --- | --- |
| Well-documented line | Vitals cited | 3 / 3 | None | No action |
| Two recorded marriages | Needs citation | 2 / 4 | None | Find or attach a birth citation with media |
| Baptism as a birth proxy | Needs citation | 1 / 3 | Proxy event, place missing | Find or attach a citation with media for the baptism |
| Second marriage event missing | Vitals missing | 0 / 3 | Death applicability unknown | Look for a marriage record for the second union |
| First union unclassified | Needs citation | 0 / 3 | Marriage applicability unknown | Find or attach a birth citation with media, then verify the first union’s status |
| Sparse branch with no recorded union | Vitals missing | 0 / 1 | Death and marriage applicability unknown | Look for the child’s birth registration for evidence of the missing parent |
| Confirmed living, birth and marriage uncited | Needs citation | 0 / 2 | Death applicability unknown to the session | Find or attach a birth citation with media |
| Confirmed living, marriage uncited | Needs citation | 1 / 2 | Death applicability unknown to the session | Find or attach a marriage citation with media |
| Confirmed deceased, death cited | Needs citation | 1 / 3 | Birth place missing | Find or attach a birth citation with media |

Josh confirmed the recommended actions for the missing parent, baptism proxy, missing second marriage record, and unclassified union. In the local browser check, a sparse-branch gap opened the correct child record. Editing a temporary ancestor’s birth evidence in the working copy and refreshing updated both pedigree positions. The chart counted four unique ancestors across five identified positions and offered one actionable missing-parent position. The temporary records were removed after verification. The [storage proposal](../../research-storage.md) describes evidence review and task persistence.

### Task 3 — Rehearse mirror installation, consent, and updates

**Files** — `manifest.json`, `scripts/bundle.js` if packaging changes are needed, and `docs/plugin-release.md` for the reusable runbook.

- [ ] Build two versioned releases for the same plugin key. Serve the production bundle and manifest through a disposable self-hosted mirror with the release metadata expected by the tested frontend. Configure `pluginsEnabled` and `pluginMirrors` with the dev loader disabled. Record the exact host version, mirror layout, artifact paths, and publishing commands.
- [ ] Install the first release as owner. Test consent, withdrawal, and allowed record access for guest and each account role Josh actually uses. Exercise person, family, event, citation, and linked evidence navigation with the normal install path. Record any role that Gramps itself prevents from installing or loading a plugin.
- [ ] Publish the second version and exercise upgrade, per-user consent behavior after upgrade, withdrawal or uninstall, and restore of the previous known-good release through a supported path. Verify an altered or unavailable release is rejected without loading its code.
- [ ] Run behind a local proxy with the intended policy. Verify mirror fetches, CORS as applicable, the host’s blob module loading, and private API and media cache behavior. Capture the minimal configuration and recovery steps in the runbook so Map Stories can reuse them.

### Task 4 — Release Research Progress

**Files** — Release runbook and README. The deployment configuration is a separate operational change.

- [ ] Use the branch review and mirror results as release criteria. Document supported frontend and account roles, install and recovery instructions, and the scope of the read-only release.
- [ ] For an authorized rollout, capture the current frontend configuration and release state. Publish only plugin artifacts, configure the approved mirror and proxy, then smoke-test install, consent, navigation, and role visibility on the intended deployment. Restore the original configuration or known-good release if any release criterion fails.

## Follow-up releases

### Task 5 — Port the Map Stories reader

**Prerequisite** — Task 3 has demonstrated install and update. Work in the separate Map Stories repo. Keep the existing reader available through acceptance.

- [ ] Use `src/api/context.ts`, `src/api/client.ts`, and `src/api/session.ts` to identify the session boundary. Add a plugin entry and host-backed adapter while reusing the library, parser, resolver, and reader. Keep the existing story Sources and Notes and read-only behavior. Test access through the active session with no second sign-in.
- [ ] Use a representative story to compare chapter navigation, citation images and crops, restricted evidence, and error states with the existing reader. Add owner and guest host integration coverage using the existing browser fixtures where possible.
- [ ] Verify the MapLibre worker, style, sprites, glyphs, tiles, and bundled offline grid under the target proxy policy. Exercise a blocked or unavailable map source and confirm fallback still renders and map requests carry no Gramps credentials or record data.
- [ ] Run the Map Stories unit, build, and browser suites. Distribute through the proven mirror, verify under the intended accounts, and switch users over only after parity and recovery checks pass.

### Task 6 — Add claim review and persistent research workflows

**Prerequisite** — Task 4 establishes a read-only scoring baseline. Resolve the storage and permissions contract before adding writes.

- [ ] Test what the host exposes for Gramps Tasks and for claim-specific assessments. Bring Josh a concrete storage decision covering visibility, edit rights, sync/export, stable record identity, and handling of edits or deleted source records. Validate the chosen contract on a disposable tree before implementing persistence.
- [ ] Add explicit review of a claim with a conclusion or recorded uncertainty. Preserve evidence and competing accounts. Test that evidence attached to a residence claim does not automatically mark birth evidence reviewed, and that both partners see the same review of a shared marriage where permitted. Keep reviewed status distinct from the cited band.
- [ ] Add persistent actions for visible gaps. Test deduplication across repeated ancestor positions, retries and shared marriages, and outcomes such as searched without finding a record, series unavailable, or deferred. Save scope and rationale. Closing a task must leave the underlying factual evidence state accurate.
- [ ] Add finite family-reconstruction and life-history milestones. Scope a sibling search by records or place and time. Score only selected life-history targets, such as residency at a census date, migration, or probate. Verify unrelated events and family size confer no credit.
- [ ] Revisit editable rubrics, recently resolved gaps, and trends after the stored workflow has been exercised. Decide which views warrant implementation from actual use.

## Execution order

The first release, mirror rehearsal, and research-session review are complete. Finish the remaining verification, then complete Map Stories acceptance and deployment. Validate the storage and sync contract before implementing persistent research workflows.

## Implementation status

Updated after the v0.1.1 rollout. Unchecked items include partially completed work whose full acceptance criteria have not been documented.

| Task | Result |
| --- | --- |
| 1. Lookup and session isolation | Root 404 and request-failure regressions are implemented. Container rehearsals with synthetic records covered owner and guest visibility and sign-out during a pending chart load. A second rehearsal used the Gramps frontend and API, signed the owner out while a private source response was held, then loaded the guest session in the same browser. The restricted person, source, locator and link were absent, and the ancestor count changed from 2 to 1. The guest session was established with tokens obtained from the Gramps login endpoint. The reusable synthetic browser regression runs with `npm run test:browser`; set `CHROME_PATH` if needed. |
| 2. Read-only rubric | The [local rubric review](#local-rubric-review) records the hand scores, two confirmed living samples, one confirmed deceased comparison, and Josh’s approval of the suggested actions. Gramps’ living estimate can be positive with insufficient date evidence, so the checklist keeps death applicability open when the session cannot establish it. Browser checks verified chart status labels and counts, keyboard selection, and event and citation links. A sparse gap opened the correct child record in the working copy. A temporary Gramps edit updated both positions for a shared ancestor, with four unique ancestors across five positions and one missing-parent frontier. |
| 3. Mirror rehearsal | Installed and updated through a local mirror. Consent, withdrawal, rollback, altered and unavailable releases, role controls, record links, and media cache headers were checked. See the [release runbook](../../plugin-release.md). |
| 4. Release | Local release and rollback were rehearsed. Production v0.1.0 and v0.1.1 were published through the same-origin mirror, and deployment notes record public artifact and installed-plugin checks. Josh reported that Tree Owner access, guest privacy, checklist links, and Done → reload → Reopen work in production. The full production consent and proxy/cache smoke-test matrix is not documented here. |
| 5. Map Stories | Implemented in the sibling repository, where plugin work remains uncommitted. The normal local mirror installation opened an existing story and verified chapter navigation, owner and guest media visibility, and offline map fallback. The standalone reader passed its browser and production-policy suites. Complete remaining parity and recovery checks and live deployment before switching users. |
| 6. Persistent research | The [storage proposal and native task probe](../../research-storage.md) document local results. A separate person-level Done attribute is implemented and has been checked in production. Claim-specific review, persistent gap actions, milestones, and storage and sync contract validation remain open. |
