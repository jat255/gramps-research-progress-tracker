# Storage decision for persistent research

The read-only release should establish that the scoring and suggested actions are useful before enabling writes. The first persistent version needs two distinct records because assessing a claim and finishing a research task can have different outcomes.

## Proposed storage

Use a private native Gramps task for a research action. In the tested frontend, Gramps represents the task as a Source with the `ToDo` tag and a `Status` source attribute. If present, its narrative is a To Do Note. The host creates the Source and Note together through its normal object endpoint. This representation makes pending work discoverable from the existing task view and keeps it in the tree for backups and sync.

Use a separate private Gramps Note for a claim-specific assessment. Its versioned payload should identify the tree object, claim type, supporting citation handles, the conclusion or uncertainty, and last assessment time. Link to the actual event or family where the Gramps model supports a structural reference. If supporting evidence disappears or the claim materially changes, mark the assessment for review. Preserve its old conclusion and evidence references so a researcher can understand what changed.

Use tree-local Gramps handles for identity and one logical key per research question. A family-marriage action refers to the shared family and claim. A missing-parent action refers to the visible child and parent relationship slot. A pedigree position is display context. Before relying on a deterministic storage identity, test whether Gramps rejects duplicate adds in the same transaction and whether sync preserves the identity. A client-side lookup alone cannot make concurrent creation idempotent.

## Acceptance before writes

- Validate the contract using synthetic private objects in a disposable tree. Verify what owner, editor, contributor, member, and guest accounts can create, see, and edit. Check that guest backlinks, list results, and counts do not expose private discussion.
- Confirm atomic create and rollback, duplicate-key behavior under concurrent attempts, and edit recovery after a failed response. Confirm that export and Desktop sync retain identities and privacy flags. Preserve unknown metadata versions for manual review.
- Check whether the existing task view renders private Source and Note pairs as intended, including closing and reopening. Preserve the reason and scope for a negative search, unavailable source, or deferred task. Keep completion separate from the vital evidence state.
- Decide how existing manual tasks should appear in Research Progress before enabling automatic association. The first write release should use clearly identified plugin records with explicit user actions.

## Local API probe

On Gramps Web 26.12.0 / API 3.27.0, two concurrent attempts to create the same synthetic private task pair returned HTTP 201 and 400. The stored Source retained one Note link. An owner could read both objects and a guest received HTTP 404 for each. A rejected synthetic pair left no Source behind, though the API returned HTTP 500 for that invalid payload. A future implementation should validate inputs before submission and reread the existing object after a failed or ambiguous write.

The probe covered the native task pair. Desktop sync, export, all editor-role permissions, assessment-note links, and write recovery still need verification before enabling the research workflow.
