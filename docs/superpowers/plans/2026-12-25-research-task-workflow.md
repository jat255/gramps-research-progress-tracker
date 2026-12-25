# Research Task Workflow Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans or, if explicitly requested, superpowers:subagent-driven-development. Steps use checkboxes for tracking.

**Scope update:** The entire task workflow is new on this branch. The checkpoint-only gap-action UI and compatibility keys are out of scope. Existing native records remain in Gramps.

**Goal:** Make native Gramps Web tasks discoverable and editable beside the events they belong to and in a compact person-level summary.

**Architecture:** Keep private native Gramps task records as the source of truth. Load a single permission-scoped task collection for the selected person, project it into event rows and the summary, and share task detail, form, and picker components across entry points.

**Tech stack:** Lit, existing Gramps Web session API, Material Design icons, native HTML forms and selects, Node test runner, and Playwright.

**Spec:** [Research task workflow design](../specs/2026-12-25-research-task-workflow-design.md).

## Global constraints

- Use the active host session and respect its object visibility and create/edit permissions. Keep task Sources and managed Notes private.
- Preserve existing task IDs, task links, legacy associations, manually written descriptions, and unrelated Source attributes. Preserve conditional writes and guard against partial writes.
- Use synthetic data in tests and screenshots. Live deployment is a separate operational change.
- Run `npm test` and `npm run build` for local verification. Before pushing or merging, run `npm run test:coverage` and `npm run test:browser:coverage` and fix regressions.
- Preserve claim review and evidence assessment behavior. Task status and search results are independent of evidence status.

## File responsibilities

- `src/api.js` owns the native record contract, discovery, versioned associations, conditional writes, and managed description.
- `src/model.js` owns association resolution against visible person and event data.
- `src/plugin.js` owns person-session state, event and summary entry points, forms, and writes.
- `src/task-controls.js` owns shared task status/priority rendering and picker options. `src/styles.js` owns task layout and interaction styling.
- `test/research-action.test.js`, `test/research-action-cases.js`, and `test/research-panel-cases.js` cover API and component behavior. Extend `test/research-contract.browser.js` and the session browser scenarios for integration and interaction. Update `docs/research-storage.md` with verified host findings.

## Review focus

- Legacy gap tasks stay visible after evidence changes, and sibling events of the same type retain distinct associations.
- Task refreshes and saves use the correct selection and permissions across late responses and session changes.
- Quick changes preserve untouched fields, including a manually maintained native description, and expose conflicts without discarding drafts.
- A completed task remains discoverable and can be reopened when the completed disclosure is expanded.
- Keyboard save, compact picker behavior, and focus recovery work with text-only browser fallbacks.

## Task 1 — Verify the native contract and extend persistence

**Files:** `src/api.js`, `test/research-action.test.js`, `test/research-action-cases.js`, `test/research-contract.browser.js`, `docs/research-storage.md`.

**Interfaces:** Extend `loadResearchAction(apiGet, target)` and `saveResearchAction(app, target, fields, baseline, isActive)` with `notes` and `priority`. Return these alongside existing task fields. Preserve `researchActionTarget(parts, title)` for existing records.

- [ ] Compare a synthetic native task and a synthetic plugin task on the same supported Gramps Web host. Record exact ToDo membership, native Status/Priority attribute serialization, list query and filters, privacy, host refresh behavior, and object visibility. Reproduce a direct link resolving while the list omits a record before attributing a cause. If the original condition cannot be reproduced, document that explicitly and verify the supported native contract.
- [ ] Add regression cases for all four statuses, three priorities plus unset, notes round trip, old records lacking new fields, and conditional writes that fail without losing unrelated attributes. Run `node --test test/research-action.test.js` and confirm new cases detect missing behavior.
- [ ] Persist native **Open**, **In Progress**, **Blocked**, and **Done** and native **High**, **Medium**, **Low**, or unset priority with the verified host representation. Keep free-text Notes and optional Search result as plugin fields. Include a Notes section in the managed native Description when present. Recognize legacy generated descriptions during updates, preserve user-authored description content, and retain existing scope, rationale, and outcome values. Allow an empty search result for every status.
- [ ] Correct a confirmed plugin-side native list incompatibility at its source. Preserve privacy. Confirm an old plugin task and a new one appear in the unfiltered native Tasks view for an authorized user, and verify status and priority changes in both directions. Check that a session without private access sees neither task. Record the tested host version and any host dependency.

## Task 2 — Discover tasks and resolve their attachments

**Files:** `src/api.js`, `src/model.js`, `src/plugin.js`, research action and panel tests.

**Interfaces:** `loadResearchTasks(apiGet)` returns session-visible managed task entries with identity parts, source, title, status, and priority. `resolvePersonResearchTasks(entries, person, visibleEvents, visibleFamilies)` returns person-visible entries with resolved event attachment or a summary group label, retaining stable identity parts.

- [ ] Add tests for pre-existing person tasks, legacy vital and parent-link tasks, multiple events of the same type, shared family events, an event removed from the assessment, and late responses after changing person or permissions. Run `npm test` and verify the new assertions detect the current person-only discovery behavior.
- [ ] Read the paginated ToDo collection through the host and validate plugin identity markers without inferring attachments from titles. Recognize existing person-task and vital keys, including both record and citation variants. Preserve parent-link behavior and expose matching parent-link tasks for the child in the summary. Resolve a family event only through the visible family context. Keep unresolved legacy matches in the summary with their known attachment context.
- [ ] Keep existing identities unchanged. New person-level tasks use the existing person-task identity with a UUID. New event tasks use `['event-task', personHandle, eventHandle, uuid]` so multiple tasks can attach to one concrete event and evidence changes cannot change their identities. Preserve the same draft UUID on retry.
- [ ] Load task data when a person is selected, including for a collapsed summary. Store one guarded collection scoped to the active session and selection. Use it for both projections. Refresh on return from native editing and after writes. Test that failures or late results cannot leak stale tasks into another person or session.

## Task 3 — Render the event rows and person summary

**Files:** `src/plugin.js`, `src/styles.js`, `src/task-controls.js`, research panel and session browser tests.

**Interfaces:** Event and summary rows render entries from Task 2. Both task titles open the same detail view. Shared controls use the field names `status` and `priority`.

- [ ] Add browser assertions for three tasks attached to Death, a subsequent Marriage row, the person-level count, and collapsed initial state. Verify a cited event can still show tasks and offer task creation when permitted.
- [ ] Place a subtle checklist-plus icon in each eligible event row with an event-specific tooltip and accessible name. Event tasks appear below the event details as compact indented title lines under a small semibold checklist label **Research tasks:**. Keep status and priority beside the title. Put the divider after the entire event and its tasks. Use no dividers between tasks.
- [ ] Make the person’s **Research tasks** disclosure collapsed by default. Keep its active count and a vertically aligned **Add task** button visible in the header. Use the same checklist-plus icon on the button plus the text label. Indent the section content, group active rows with one heading per event or **General**, and indent task rows again under the headings. Keep spacing tight. Add a matching compact **Completed** disclosure with count and grouped rows. Keep completed tasks reachable for reopening.
- [ ] Render status and priority as compact pills. Status icons are blue outlined circle for Open, orange progress circle for In Progress, red minus circle for Blocked, and green check circle for Done. Priority icons are red double up chevron for High, gray bullseye for Medium, and green double down chevron for Low. Show **Set priority** when unset. Keep evidence badges separate.
- [ ] Implement caret-free task-row pickers on the pills, with hover styling, visible focus and accessible names that include the task title. Change the chosen field immediately using the guarded native write path. Keep read-only pills for users without edit access. Preserve focus when the row stays visible and return it to the relevant disclosure when a status change moves the task. Cover keyboard selection, conflicts, and reopening a completed task. Show loading, empty, and retry states.

## Task 4 — Build the shared task detail and editor

**Files:** `src/plugin.js`, `src/task-controls.js`, `src/styles.js`, research panel and session browser tests.

**Interfaces:** Use shared Status and Priority select rendering in new, edit, and detail views, with one option/icon definition per field. Forms submit `title`, `scope`, `rationale`, `status`, `priority`, `outcome`, and `notes`; new forms also submit the selected attachment.

- [ ] Add interaction cases for person and event creation defaults, switching attachments before save, creating with Blocked status, clearing priority, edit cancellation, saved Notes, optional search result, direct detail edits, and keyboard submit. Verify a failed save retains draft input.
- [ ] Implement **New task** with **Attach to**, **Task title**, **Search scope**, **Rationale**, **Status**, **Priority (optional)**, **Search result (optional)**, and **Notes (optional)**. Put the person first and nest the visible event options in an **Events** optgroup, using event type and available date/place. Default summary creation to the person and event creation to that event. Allow either change before **Create task**. Require a title. **Cancel** discards the draft.
- [ ] Implement **Edit task** with Status beside Priority and the other text and result fields from creation. Use smaller, semibold labels, separation above controls, and regular-size, regular-weight field values. Preserve the task attachment and identity on edit. Apply changes together on **Save changes**. **Cancel** leaves stored values intact. Use **Evidence found**, **No evidence found**, and **Inconclusive** with an empty **Select a result** placeholder in the approved mockup; preserve pre-existing result values on read and edit.
- [ ] Use one compact labeled select implementation for Status and Priority. In browsers with customizable native selects, render the icons in options and selected content and style hover and selected rows. In Firefox and other fallback browsers, show text options with the selected icon inside the closed field. Use the same right-aligned chevron across all form dropdowns and retain native keyboard and screen-reader behavior. Keep icon-only row controls separately labeled.
- [ ] In task detail, put directly editable Status and Priority side by side under the title, saving immediately. Show Search scope, Rationale, and only show Search result and Notes when populated. Keep **Edit task** and **Open in Gramps** in the footer. Use the task’s native record link. Hide write controls or show read-only values as permissions require.
- [ ] Route Cmd+Enter and Ctrl+Enter through the same form validation and submission path as **Save changes** or **Create task**, including from Notes. Keep plain Enter in multiline inputs, ignore IME composition and repeated or busy submits, and retain input on failure.

## Task 5 — Verify the complete workflow

- [ ] Run `npm test`, `npm run build`, and `npm run test:browser`. Verify the synthetic scenario from both entry points, including direct update, edit, new task creation with explicit status, cancel, and reopening a completed task.
- [ ] Check the compact layout at desktop and narrow widths. Exercise keyboard navigation and focus, and check the named controls with a screen reader in a fallback browser. Confirm icon menus on a supported browser and text options with a selected icon on Firefox.
- [ ] Verify native listing, direct navigation, and interoperable edits using Task 1’s synthetic host setup. Record unresolved host behavior explicitly and keep live deployment out of this work.
- [ ] If publishing changes to a remote or merging, run `npm run test:coverage` and `npm run test:browser:coverage` first and fix regressions. Use only synthetic data for any refreshed screenshots.
