# Task 6 implementation plan

**Outcome.** Research Progress can record claim conclusions, track work on evidence gaps, and measure progress against explicitly scoped research targets using the active Gramps Web session.

[Roadmap](2026-12-22-research-progress-remaining-work.md#task-6--add-claim-review-and-persistent-research-workflows) · [Storage proposal and prior probe](../../research-storage.md)

## 1. Rehearse and decide the storage contract

Use a disposable tree with synthetic people, a shared marriage, competing birth events, a residence event, a repeated ancestor, a missing parent, and private and public evidence. Record the Web, API, and Desktop versions. Reuse the synthetic browser harness where it fits. Exercise the host task view and inspect API responses under each role's own credentials.

Compare a native task represented by a private Source tagged ToDo with a Status attribute and optional To Do Note, and a separate private versioned Note linked to a claim. Evaluate each proposed link on the actual Gramps record type. Record where the link is stored, which object must be editable, and what the host exposes through lists, backlinks, search, and counts.

| Area | Rehearsal | Evidence to record |
| --- | --- | --- |
| Permissions | As owner, editor, contributor, member, and guest, try create, read, edit, and close or reopen where applicable. Include visible and restricted target records. | Expected and observed rights for the task, Note, target, and backlink. Restricted references and content stay within the intended visibility. |
| Association | Associate assessments with competing birth events and a shared marriage. Open the marriage from either partner. | Exact record and link fields, whether permissions allow the association, and whether both views resolve the same review. |
| Identity | Create the same action from repeated pedigree positions and both marriage partners. Submit concurrent creates and retry after a response is lost. | One logical record, documented duplicate response, and successful recovery by rereading and checking the stored key. |
| Atomicity and conflicts | Reject one part of a linked write. Edit the same record from two sessions. | Stored state after a partial failure and observed stale-edit behavior. Identify the concurrency guarantees that the implementation can rely on. |
| Changes and deletion | Edit a claim, remove a citation, replace a source, and delete a target. | Which handles and links survive, how a stale review is detected, and how authorized users can recover the earlier conclusion. |
| Round trip | Export and import the tree, then exercise a Desktop sync round trip and sync back a Desktop edit. Include the private-record options for each path. | Handle or link remapping, identity after sync, privacy flags, metadata, task status, and host task discoverability. Verify the permission matrix again on the restored tree where applicable. |
| Existing data | Create a manual ToDo task and a Note with an unrecognized payload version. | How both appear in the host and how the plugin can recognize records it can safely manage. |

Add reproducible steps and actual results to [the storage decision](../../research-storage.md). Treat the existing concurrent-create and guest visibility results as prior evidence for the native task pair. Obtain Josh's decision on storage, intended audience, edit rights, sync/export expectations, and recovery semantics before implementing writes. If a candidate fails the contract, document the failed case and rehearse a revised candidate before proceeding.

## 2. Implement claim review

1. Define the versioned payload and stable claim key from the approved contract. Represent an individual claim at the event level where supported. Use a shared family claim key for the marriage view. Keep pedigree position as display context.
2. Add load and save operations in `src/api.js` using the current host session. Invalidate research state on sign-out or tree change. Discard late responses from an earlier session and surface write failures with a retry path.
3. In `src/model.js`, associate reviews with their exact claims and detect when a material change or missing evidence calls for another review. Preserve the prior conclusion and authorized evidence references. Treat unrecognized versions as read-only.
4. In the claim detail UI, display the conclusion or uncertainty and the evidence and competing accounts alongside it. Show an explicit save action where permitted and a review-needed state when the saved basis changes.

**Acceptance.** Reviewing residence leaves birth review unchanged. A review of one competing birth event remains tied to that event. Both partners see the same authorized marriage review after reload. Removing supporting evidence prompts reassessment while retaining the previous conclusion. The cited band continues to follow factual evidence. Switching from owner to guest during a pending read or write reveals no restricted content or success state in the guest session.

## 3. Implement persistent gap actions

1. Offer an explicit create or open action on eligible visible gaps. Derive the logical key from the canonical question and tree-local record identity. Use the visible child and relationship slot for a missing-parent action and the family claim for a shared marriage.
2. Implement the duplicate and retry behavior verified in the rehearsal. After an ambiguous result, reread and confirm identity before reporting success or attempting a retry. Apply the approved conflict behavior to edits.
3. Persist scope, status, rationale, and outcome. Cover searched without finding a record, series unavailable, and deferred. Support closing and reopening through the approved host representation, and test the resulting state in the native task view.
4. Associate plugin-authored tasks using the versioned metadata. Apply the manual-task association policy from the storage decision.

**Acceptance.** Repeated ancestor positions, both partners, concurrent creates, and retries converge on a single task per question. Scope and rationale survive reload and supported round trips. Closing or reopening a task preserves the checklist's factual evidence state. Verify behavior when the gap is resolved through a host edit while its task is open.

## 4. Add scoped milestones

Define milestone completion rules before wiring them into scoring. A sibling search names a record series or states the place and time range searched. A life-history milestone identifies a selected target, such as a specific census residence, a migration, or probate. Use the approved research records to persist scope and progress. Show what qualifies a target for completion and how a negative search is represented.

**Acceptance.** A completed sibling search refers to its saved scope. An unselected life event or another child adds no milestone credit. A selected census target can be assessed independently of migration or probate. Existing trees with no milestones retain their baseline scores. Reopening a research action and editing the underlying evidence update the relevant displays according to their respective completion rules.

## 5. Exercise the workflow and decide follow-up scope

Run the end-to-end workflow as an authorized researcher and as an account with limited access. Record whether users can find and reuse a marriage review, resume a deferred search, and explain why a milestone is complete. Use those observations to decide whether editable rubrics, recently resolved gaps, or trends deserve a separate implementation plan.

For code changes, run `npm test` and `npm run build`. Add focused regression scenarios to the existing model, API, and browser tests for the acceptance cases above. Before pushing or merging, run `npm run test:coverage` and `npm run test:browser:coverage` and resolve regressions. Keep fixtures synthetic. If release work is authorized separately, follow the [release runbook](../../plugin-release.md).
