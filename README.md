# Progress Tracking for Gramps Web

Progress Tracking is a Gramps Web plugin that shows which ancestors are identified and which vital events still need records or citations. The pedigree overview places the root at the bottom and shows the selected line below the chart. Select a person in the overview or branch detail for the evidence checklist and links back to Gramps. The root and generation controls update the chart automatically. Open the help icon in the pedigree card for the color legend. Use **Set as root** in the checklist to rebuild the pedigree around that person.

Editors with access to private records can mark a person as done or reopen their research from the checklist. Completion is shared in the tree as a person attribute named `Research Progress: Completion`. The darker green checkmark appears in every pedigree position occupied by that person. Vital-record scores and review flags still reflect the underlying evidence.

## Review evidence and track research

- Use **Next step** to open the recommended event in Gramps or start a task with the event and a suggested title filled in.
- Expand an event’s citation count to see its sources, locators, and media. Select a review icon to assess a claim or citation, or select an existing assessment badge to reopen it.
- Use the checklist-plus icon to start a task for an event, or **Add task** in **All tasks for this person** to start a general task. Both forms let you change the attachment before saving. **Research details** contains scope, rationale, status, priority, search result, and notes.
- Expand **Research tasks** beneath an event or use the person summary to find the same tasks. Change status or priority in place, or open the title for details and a link to Gramps. Done tasks move to **Completed**, where they can be reopened.

Tasks are private native Gramps records and appear in the Gramps **Tasks** view for users with private-record access. Task status tracks the work. The evidence badge describes citation and media availability, and the assessment badge records your judgment of the evidence. [Storage and host verification](docs/research-storage.md)

## Install the Progress Tracking plugin

Research Progress Tracking uses the Gramps Web Plugin API 1.0. The install steps below were tested on Gramps Web 26.12.0. [Gramps Web Plugin API documentation](https://github.com/gramps-project/gramps-web/blob/v26.12.0/plugins/sdk/README.md#the-plugin)

If Progress Tracking is already installed on your tree, open **Settings → Plugins** and turn on **Load** in your browser.

1. In the Gramps Web frontend's `config.js`, set `pluginsEnabled: true`. Add the Progress Tracking GitHub Pages mirror to `pluginMirrors`.

   ```js
   {name: 'Progress Tracking', url: 'https://jat255.github.io/gramps-research-progress-tracker'}
   ```

   If your Gramps Web site sets a Content Security Policy, allow `https://jat255.github.io` in `connect-src`. See the [published release index](https://jat255.github.io/gramps-research-progress-tracker/index.json).
2. Sign in with an account that has **Tree Owner** permissions. If you're signed in as **Site Administrator**, switch to your Tree Owner account. Open **Settings → Plugins**, find **Progress Tracking**, and click **Install**.
3. Open **Progress Tracking** from the Plugins page. Turn on **Show in menu** if you want a sidebar shortcut for the tree.

After plugin is installed, other users with access to the tree can turn on **Load** in their own settings. Note: in Gramps Web 26.12.0, a **Site Administrator** account can manage the installation, but cannot turn on the plugin with the **Load** setting, so use separate accounts for administration and actual research work.

## Screenshots

The screenshots use [Prince William’s public ancestry](https://www.stirnet.com/genie/support/trees/royals01.php) with simulated records, citations, and research tasks. The light theme is modeled on the Gramps Web host.

![Pedigree overview showing research progress through three ancestral generations](docs/screenshots/overview.png)

![Selected ancestor with vital record checklist](docs/screenshots/checklist.png)

![Expanded research task list with inline status and priority controls](docs/screenshots/research-tasks.png)

![New event research task with the research details expanded](docs/screenshots/research-task-form.png)

To regenerate them, run `npm ci` followed by `npm run screenshots`. The script uses headless Google Chrome on macOS or `chromium` on other systems. Set `CHROME_PATH` to the browser executable if it is installed elsewhere. It runs a temporary local server and writes the PNG files to `docs/screenshots/`.

## Local development

This plugin targets Plugin API 1.0, introduced as a developer preview in Gramps Web 26.12.0. Use a local Gramps Web test instance with a tree that you can sign in to. The repo's fixtures contain synthetic people and records.

```sh
npm ci
npm test
npm run build
npm run dev
```

With Node 26, run `npm run test:coverage` for the Node test report. Run `npm run test:browser:coverage` for a source-mapped Chromium report in `coverage/browser/index.html`. CI runs both reports and the build on pushes and pull requests, summarizes coverage on the Actions run, and uploads the browser report as an artifact. On same-repository pull requests with write access, CI also updates a single coverage comment. The browser report excludes dependencies and includes untested source files. It requires 100% coverage for bytes, statements, branches, functions, and lines, both overall and per source file. The Node report separately requires 100% lines, branches, and functions. Coverage measures execution, and source maps can make browser figures approximate.

Run `npm run test:browser` to exercise the plugin in headless Chrome with a synthetic host session. It covers session isolation, pedigree and evidence display, research completion, claim and citation reviews, the task workflow, root navigation, and error recovery. Set `CHROME_PATH` if the browser is installed outside the path described above. These browser tests use simulated API responses; they do not replace integration testing against a disposable Gramps Web instance.

Add these settings to the local Gramps Web frontend's `config.js`, alongside any existing settings.

```js
window.grampsjsConfig = {
  pluginsEnabled: true,
  pluginDevUrl: 'http://127.0.0.1:8002/plugin.js',
}
```

Sign in to the local Gramps instance and open Progress Tracking in Settings → Plugins. The registered route is `/plugin/research-progress/overview`. The chart starts from your Gramps home person, or you can choose a different person with the Gramps search picker. The plugin reads through the active Gramps Web session. The URL records the root, generation depth, active line, and selected pedigree position so you can bookmark the view or return to it with Back and Forward. At eight to fifteen generations, the overview groups narrow ranges into clickable status bars. Filter to a grandparent line or open a bar to see its people and unresolved positions. In the pedigree overview, selecting a person brings their tile into view in the family line. A thin outline and heavier name mark the selection in both themes.

The local development loader takes a loopback URL. `npm run build` writes `plugin.js` and `manifest.json` to `dist/`.

The optional local replica lives in the Git-ignored `.test-data/current/` directory. Use a working copy of `tree/` for a test Gramps instance and mount `media/` read-only. The database and media stay local.

## How the trial scores a person

- **Vitals missing**, **Needs citation**, and **Vitals cited** show the lowest state among assessed vital events. Chart cells include the band in their accessible names. Grouped bars announce their status counts.
- A vital event counts as cited when at least one citation attached to the event has its own media attachments. The checklist shows the spouse for each visible union, plus the source, locator, and media count for each citation when visible. Review flags call out missing places, unknown marriage status, differing event entries, proxy evidence, and unavailable records.
- The chart follows visible parent links marked Birth. Adoptive, unclassified, and conflicting parent links are surfaced for review. Unreached generations above a missing parent stay blank.
- The checklist uses designated birth and death events when available and reads marriages from families. When death applicability remains uncertain, the checklist keeps it open for review outside the vital count. Gramps can return a positive living estimate when its date evidence is insufficient. Unknown marriage applicability also stays open, and established exclusions such as a family explicitly recorded as unmarried are shown separately. When visible alternate entries disagree, the checklist links to them. Purple review badges identify the details that need checking, such as a missing place or a proxy event.

## Known limitations

Importing Gramps XML into an existing tree can reassign internal record IDs. Imported claim assessments remain readable through their linked records, and imported research tasks remain available in Gramps Tasks. Progress Tracking cannot automatically reconnect those tasks to their original events or person-level research lists. Desktop Sync and XML import into a fresh tree preserved those associations in testing.
