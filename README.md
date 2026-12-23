# Progress Tracking for Gramps Web

Progress Tracking is a Gramps Web plugin that shows which ancestors are identified and which vital events still need records or citations. The pedigree overview places the root at the bottom and shows the selected line below the chart. Select a person in the overview or branch detail for the evidence checklist and links back to Gramps. Use **Set as root** in the checklist to rebuild the pedigree around that person.

Editors with access to private records can mark a person as done or reopen their research from the checklist. Completion is shared in the tree as a person attribute named `Research Progress: Completion`. The darker green checkmark appears in every pedigree position occupied by that person. Vital-record scores and review flags still reflect the underlying evidence.

## Screenshots

The screenshots use a synthetic family and records.

![Pedigree overview showing research progress across four generations](docs/screenshots/overview.png)

![Selected ancestor with vital record checklist](docs/screenshots/checklist.png)

To regenerate them, run `npm ci` followed by `npm run screenshots`. The script uses headless Google Chrome on macOS or `chromium` on other systems. Set `CHROME_PATH` to the browser executable if it is installed elsewhere. It runs a temporary local server and writes the PNG files to `docs/screenshots/`.

## Local trial

This plugin targets Plugin API 1.0, introduced as a developer preview in Gramps Web 26.12.0. Use a local Gramps Web test instance with a tree that you can sign in to. The repo's fixtures contain synthetic people and records.

```sh
npm ci
npm test
npm run build
npm run dev
```

With Node 26, run `npm run test:coverage` for the Node test report. Run `npm run test:browser:coverage` for a source-mapped Chromium report in `coverage/browser/index.html`. CI runs both reports and the build on pushes and pull requests, summarizes coverage on the Actions run, and uploads the browser report as an artifact. On same-repository pull requests with write access, CI also updates a single coverage comment. The browser report excludes dependencies and includes untested source files. It requires 100% coverage for bytes, statements, branches, functions, and lines, both overall and per source file. The Node report separately requires 100% lines, branches, and functions. Coverage measures execution, and source maps can make browser figures approximate.

Run `npm run test:browser` to exercise the plugin in headless Chrome with a synthetic host session. It covers session isolation, pedigree and evidence display, research completion, root navigation, and error recovery. Set `CHROME_PATH` if the browser is installed outside the path described above. These browser tests use simulated API responses; they do not replace integration testing against a disposable Gramps Web instance.

Add these settings to the local Gramps Web frontend's `config.js`, alongside any existing settings.

```js
window.grampsjsConfig = {
  pluginsEnabled: true,
  pluginDevUrl: 'http://127.0.0.1:8002/plugin.js',
}
```

Sign in to the local Gramps instance and open Progress Tracking in Settings → Plugins. The registered route is `/plugin/research-progress/overview`. The chart starts from your Gramps home person, or you can choose a different person with the Gramps search picker. The plugin reads through the active Gramps Web session. The URL records the root, generation depth, active line, and selected pedigree position so you can bookmark the view or return to it with Back and Forward. At eight to fifteen generations, the overview groups narrow ranges into clickable status bars. Filter to a grandparent line or open a bar to see its people and unresolved positions.

The local development loader takes a loopback URL. `npm run build` produces the standalone module and its manifest in `dist/`. Installation, consent, upgrade, and rollback passed on a local self-hosted mirror. See the [release runbook](docs/plugin-release.md) for packaging, account behavior, and deployment checks. [Gramps Web SDK](https://raw.githubusercontent.com/gramps-project/gramps-web/v26.12.0/plugins/sdk/README.md)

The optional local replica lives in the Git-ignored `.test-data/current/` directory. Use a working copy of `tree/` for a test Gramps instance and mount `media/` read-only. The database and media stay local.

## How the trial scores a person

- **Vitals missing**, **Needs citation**, and **Vitals cited** show the lowest state among assessed vital events. The counts track identified pedigree positions and unique ancestors separately.
- A vital event counts as cited when at least one citation attached to the event has its own media attachments. The checklist shows the spouse for each visible union, plus the source, locator, and media count for each citation when visible. Review flags call out missing places, unknown marriage status, differing event entries, proxy evidence, and unavailable records.
- The chart follows visible parent links marked Birth. Adoptive, unclassified, and conflicting parent links are surfaced for review. Unreached generations above a missing parent stay blank.
- The checklist uses designated birth and death events when available and reads marriages from families. If Gramps estimates a person is living, a missing death record does not apply. When applicability remains uncertain, the checklist keeps death open for review outside the vital count. It also flags unknown marriage applicability and shows established exclusions separately. When visible alternate entries disagree, the checklist links to them.

The plugin computes scores on demand. A local hand-score review covered a well-documented line, a sparse branch with proxy evidence, uncited vitals, and multiple unions. A synthetic pedigree verified that restoring a citation updates both positions for the same ancestor after refresh and leaves a single missing parent actionable. Evidence review and task persistence are described in the [storage proposal](docs/research-storage.md).
