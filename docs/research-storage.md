# Storage decision for persistent research

The read-only release should establish that the scoring and suggested actions are useful before enabling writes. The first persistent version needs two distinct records because assessing a claim and finishing a research task can have different outcomes.

## Proposed storage

Use a private native Gramps task for a research action. In the tested frontend, Gramps represents the task as a Source with the `ToDo` tag and a `Status` source attribute. If present, its narrative is a To Do Note. The host creates the Source and Note together through its normal object endpoint. This representation makes pending work discoverable from the existing task view and keeps it in the tree for backups and sync.

Use a separate private Gramps Note for a claim-specific assessment. Its versioned payload should identify the tree object, claim type, supporting citation handles, the conclusion or uncertainty, and last assessment time. Link to the actual event or family where the Gramps model supports a structural reference. If supporting evidence disappears or the claim materially changes, mark the assessment for review. Preserve its old conclusion and evidence references so a researcher can understand what changed.

Citation assessments use separate private Notes attached to the same event or family. Their identity includes both the event and citation handles, so the same citation can support one claim and contradict another. An assessment checks the event facts and its own citation and source for changes.

Reviews use a readable private Note and a namespaced private Attribute on the event or family. The Attribute refers to the Note through its native `note_list`. In a disposable Gramps Web 26.12.0 container, an owner could read both objects and a guest could read the event without seeing the private Attribute or Note link. The guest's direct Note request returned 404. An owner XML export and Gramps import preserved the Attribute value, both privacy flags, the readable Note text, and both links. This probe covered an Event and an import into an empty tree.

The Attribute stores review metadata and fingerprints of the readable text and reviewed evidence. The plugin stages a new metadata revision before conditionally updating the Note. A failed Note update leaves the old text and its matching metadata readable. Concurrent revisions remain available until the Note revision changes, and the plugin links new Notes after their creation succeeds. The plugin does not read the unreleased JSON Note format.

The plugin now stores each review in a standalone private Note of type `Progress Tracking Review`. Native styled-text links connect it to the event or family and, for a citation assessment, to its citation. The plugin finds it through backlinks and uses one conditional Note write to update a saved review. The review outcome, evidence fingerprint, and audit fields live in a footer on the standalone Note. The earlier Attribute design above is historical.

In a synthetic Gramps Web 26.12.0 probe, the owner could discover the standalone Note through the Event's `backlinks.note`, while the Event's own Notes and Attributes remained empty. The guest could see neither the backlink nor the Note. XML export and import preserved the Note type, privacy, and both links. A second import into the populated destination reassigned all three handles and rewrote the links to the newly imported objects. The plugin can match a remapped Note by its native links and displays it read-only.

Use tree-local Gramps handles for identity and one logical key per research question. A family-marriage action refers to the shared family and claim. A missing-parent action refers to the visible child and parent relationship slot. A pedigree position is display context. Before relying on a deterministic storage identity, test whether Gramps rejects duplicate adds in the same transaction and whether sync preserves the identity. A client-side lookup alone cannot make concurrent creation idempotent.

## Acceptance before writes

- Validate the contract using synthetic private objects in a disposable tree. Verify what owner, editor, contributor, member, and guest accounts can create, see, and edit. Check that guest backlinks, list results, and counts do not expose private discussion.
- Confirm atomic create and rollback, duplicate-key behavior under concurrent attempts, and edit recovery after a failed response. Confirm that export and Desktop sync retain identities and privacy flags. Preserve unknown metadata versions for manual review.
- Check whether the existing task view renders private Source and Note pairs as intended, including closing and reopening. Preserve the reason and scope for a negative search, unavailable source, or deferred task. Keep completion separate from the vital evidence state.
- Decide how existing manual tasks should appear in Research Progress before enabling automatic association. The first write release should use clearly identified plugin records with explicit user actions.

## Local API probe

On Gramps Web 26.12.0 / API 3.27.0, two concurrent attempts to create the same synthetic private task pair returned HTTP 201 and 400. The stored Source retained one Note link. An owner could read both objects and a guest received HTTP 404 for each. A rejected synthetic pair left no Source behind, though the API returned HTTP 500 for that invalid payload. A future implementation should validate inputs before submission and reread the existing object after a failed or ambiguous write.

The probe covered the native task pair. Desktop sync, export, all editor-role permissions, assessment-note links, and write recovery still need verification before enabling the research workflow.

## Task 6 rehearsal results

### Standalone private assessment Note

The Gramps Web 26.12.0 image ran with networking disabled in a disposable container. The Flask API test client used real login tokens for five synthetic accounts on the same tree. For each role, the probe submitted a private Note with a unique handle to `POST /api/notes/`, read the owner's Note with `GET /api/notes/<handle>`, and attempted `PUT /api/notes/<handle>`. For roles that could read the Note, the update used the returned object with its styled text changed. The guest update used an empty payload after the read returned 404.

| Role | Create private Note | Read owner's private Note | Update owner's private Note |
| --- | --- | --- | --- |
| Owner | 201 | 200 | 200 |
| Editor | 201 | 200 | 200 |
| Contributor | 201 | 200 | 403 |
| Member | 403 | 200 | 403 |
| Guest | 403 | 404 | 403 |

The native privacy flag allows members to read the owner's private assessment Note. Editors can update it. Contributors can create a private Note, so whether they can complete a claim review depends on the write permissions of the target record used to attach it. Josh confirmed that members may read claim conclusions.

### Event and family links

The owner attached the private assessment Note to a visible birth event and family by updating each record's `note_list`. Both updates returned 200. Owner and member reads returned the Note handle in both records. Guest reads returned 200 for the records with empty `note_list` values, and the guest's direct Note read returned 404.

An editor could update both existing targets with the link payload. Contributor, member, and guest attempts returned 403 on both targets. A contributor's ability to create a private Note therefore does not establish the ability to link it to an existing claim. The member Note list returned all three private assessment Notes with a total count of three. The guest Note list returned an empty array with a total count of zero.

### Concurrent assessment edits

Owner and editor loaded the same Note and submitted different text. Both unconditional writes returned 200, and the editor's stale write replaced the owner's text. Repeating the test with the Note's GET ETag in both `If-Match` headers returned 200 to the first writer and 412 to the stale writer. Use conditional Note updates and surface a conflict with the latest saved text. Check conditional updates on event and family records separately before relying on them for linking.

### Native XML export

An owner export from `GET /api/exporters/gramps/file` returned 200. The Gramps XML contained the assessment Note with `priv="1"` and event and family references to its exported handle. Importing the archive into a fresh SQLite tree with the Gramps XML importer preserved the exact assessment Note handle, its private flag, the saved text, and backlinks from both Event and Family. Import into a nonempty SQLite tree kept the unrelated record, the private assessment and task records, and both assessment links. Gramps reassigned imported handles. The plugin can show a remapped assessment as read-only through its structural link. Imported actions are accessible in the native Tasks view. Their old plugin keys contain the original tree's handles, so this import path does not restore automatic association to gaps or person-level task lists.


### Linked write API

The installed API describes `POST /api/transactions/` as a raw transaction replay endpoint for internally consistent Gramps transactions, such as Desktop sync. It requires add, edit, and delete permissions and skips schema validation and reference maintenance. Keep it out of the candidate plugin write path. Rehearse the supported object endpoints with a conditional target update, a stable Note identity, and recovery when one write succeeds but the other fails.

A synthetic competing Event edit succeeded after the client read the target. The client created a private Note (201), then got 412 when it tried to attach it using the old Event ETag. Repeating Note creation with the same handle returned 400. Rereading the Note and using the latest Event and ETag allowed the link to be attached once, preserving the competing edit and the existing Note link. Family updates also accepted a current ETag and rejected a stale ETag with 412. This exercised recovery from a known partial write and the duplicate response a retry could encounter. It did not simulate a lost response at the transport layer.

### Native task permissions and round trip

Submitted a private Source and private To Do Note as a pair to `POST /api/objects/`. The Source used the `ToDo` tag and `Status` attribute. The update test targeted the owner's Source.

| Role | Create task pair | Read owner's task | Update owner's task |
| --- | --- | --- | --- |
| Owner | 201 | 200 | 200 |
| Editor | 201 | 200 | 200 |
| Contributor | 201 | 200 | 403 |
| Member | 403 | 200 | 403 |
| Guest | 403 | 404 | Unavailable |

The guest Source list total was zero on the fixture with only private Sources. Direct access to the task Note returned 404. After export and import into a fresh SQLite tree, the owner's task retained its Source handle, privacy flag, `ToDo` tag, `Done` status, and Note reference. This tested native API storage and XML portability. Host task-view rendering and close/reopen remain to be exercised.

### Shared family and backlinks

A member following either visible partner's family reference reached the same Family and assessment Note handle. A member's Note request with `backlinks=true` returned its Event and Family references. A guest received 404 and no backlink data.

## Approved storage design

- Store claim reviews as private Gramps Notes with a versioned payload, attached to the exact Event or shared Family. Members can read reviews. Require permission to edit the existing target before offering creation. The tested owner and editor roles could attach reviews. Keep the existing assessment visible to members with read permissions.
- Store gap actions as private native task pairs. Recognize plugin-authored actions through versioned metadata and leave manual tasks under native management. Use one canonical key per claim or gap, derived from the record type and handle plus the claim or question identifier. Repeated chart positions resolve the same key.
- For new reviews, derive a stable Note identity from the canonical key. On a duplicate or ambiguous response, reread and verify the stored type, key, and version before reuse. On a stale target update, reload the record and recheck the claim and evidence before restoring the missing link. If the claim changed, ask the editor to review the new basis. Use a conditional write for both links and Note edits. An incomplete link remains recoverable by the original key. Never overwrite different saved conclusions during recovery.
- Use native Gramps XML export into a fresh tree or Desktop Sync for a workflow-preserving round trip. When importing into a nonempty tree, Gramps reassigns handles. Keep those imported records available through their native links and views.

## Implementation status

The plugin writes assessment Notes through conditional object updates. Person-level and event tasks store their identity, search scope, rationale, outcome, and notes as Source attributes, alongside the host’s `ToDo` tag and native `Status` and `Priority` attributes. The plugin also writes a private native To Do Note so the Gramps task Description shows the scope, rationale, and outcome. New tasks create the Source and Note together. Existing tasks without any Notes get a Description the next time they are saved in Progress Tracking. The plugin preserves manually written descriptions and uses conditional writes for existing managed Notes.

The synthetic browser workflow covers residence and citation reviews, a birth citation task, multiple tasks attached to one Death event, and two census tasks for the same person. A disposable Gramps Web 26.12.0 host displayed a Source-only plugin task in the native Tasks view. Changing the row status to Done and back to Open preserved the saved scope and outcome. The native host can surface a saved task after the gap disappears from the chart.

The official [Gramps Web Sync add-on](https://www.grampsweb.org/administration/sync/) version 1.5.10 ran headlessly against a loopback Gramps Web 26.12.0 host with Gramps 6.0.8 and separate SQLite trees. The rehearsal used the add-on's real login, JSON Lines export, diff, and transaction replay. A Web edit reached the Desktop-side assessment with privacy and both backlinks intact. Desktop-side changes to the assessment text and task status reached Web with the expected handles, privacy, and task Note link. Guests still received 404 for both objects. A final sync found zero changes. This exercised the sync engine without the Desktop wizard.

### Research task workflow verification

The workflow uses one session-visible ToDo collection for the selected person. Person tasks carry a person handle and draft UUID. Event tasks also carry the exact event handle. The event handle resolves only through events visible for that person in the current session. A task whose event is unavailable remains in the person summary. Checkpoint-only gap-action keys are outside the new workflow. Their native Sources and Notes remain in Gramps.

The comparison used a fresh loopback Gramps Web 26.12.0 container with synthetic records. A native-format Source and both plugin task types appeared in the unfiltered Tasks view. All used the exact `ToDo` tag. The host stores `Status` values as `Open`, `In Progress`, `Blocked`, and `Done`, and canonical `Priority` values as `1`, `5`, and `9`. Clearing priority removes the attribute. Native list edits set a plugin task to Done and Low. Plugin reads reflected both changes and retained the Notes field. A plugin update to In Progress and Medium was visible after reloading the native list. Guest collection and direct Source reads excluded the private plugin tasks.

The host Tasks view reads `/api/sources/` with the `HasTag` rule for `ToDo`, optional server-side rules, locale, descending Gramps ID sort, and `extend=tag_list`. Status and priority filters run in the host component. An Open-only filter hid an In Progress task while its direct native detail still opened and showed its description. Clearing the filter restored the row. The omission did not reproduce in the unfiltered fixture, so the original report has no confirmed cause. Native edits emit the host database change event to refresh the task list. The plugin reloads the selected person's tasks when its view is reactivated and after plugin writes.
