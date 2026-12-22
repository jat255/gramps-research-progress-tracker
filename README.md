# Research Progress for Gramps Web

Research Progress is a read-only Gramps Web plugin that shows which ancestors are identified and which vital events still need records or citations. The root sits at the bottom of a rectangular pedigree. Use the list view or focus a branch to inspect a crowded chart. Select a person for the evidence checklist and links back to Gramps.

## Local trial

This plugin targets Plugin API 1.0, introduced as a developer preview in Gramps Web 26.12.0. Use a local Gramps Web test instance with a tree that you can sign in to. The repo's fixtures contain synthetic people and records.

```sh
npm ci
npm test
npm run build
npm run dev
```

Add these settings to the local Gramps Web frontend's `config.js`, alongside any existing settings.

```js
window.grampsjsConfig = {
  pluginsEnabled: true,
  pluginDevUrl: 'http://127.0.0.1:8002/plugin.js',
}
```

Sign in to the local Gramps instance and open Research Progress in Settings → Plugins. The registered route is `/plugin/research-progress/overview`. The chart starts from your Gramps home person, or you can enter a different Gramps ID. The plugin reads through the active Gramps Web session.

The local development loader takes a loopback URL. `npm run build` produces the standalone module and its manifest in `dist/` for a future mirror test. A self-hosted mirror, account roles, and production proxy settings still need validation before deployment. [Gramps Web SDK](https://raw.githubusercontent.com/gramps-project/gramps-web/v26.12.0/plugins/sdk/README.md)

The optional local replica lives in the Git-ignored `.test-data/current/` directory. Use a working copy of `tree/` for a test Gramps instance and mount `media/` read-only. The database and media stay local.

## How the trial scores a person

- **Vitals missing**, **Vitals recorded**, and **Vitals cited** show the lowest state among assessed vital events. The counts track identified pedigree positions and unique ancestors separately.
- A citation counts when the event references it. The checklist shows the source, locator, and media count when visible. Review flags call out unknown marriage status, differing event entries, proxy evidence, and unavailable records.
- The chart follows visible parent links marked Birth. Adoptive, unclassified, and conflicting parent links are surfaced for review. Unreached generations above a missing parent stay blank.
- The checklist uses designated birth and death events when available and reads marriages from families. Without a death or burial event the trial flags the death gap, since a missing death record cannot establish living status. Unknown marriage applicability is flagged for review.

The trial computes scores on demand. Evidence review, research-task persistence, and Map Stories migration are follow-up work.
