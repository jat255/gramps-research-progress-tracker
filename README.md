# Research Progress Tracker for Gramps Web

*Research Progress Tracker for Gramps Web* is a
[Gramps Web plugin](https://gramps.discourse.group/t/introducing-plugins-for-gramps-web-developer-preview/10364)
that helps organize a genealogical research effort by showing which ancestors have been identified and which vital
events still need records or citations.

## Features

The plugin has a couple primary features:
the [pedigree overview](#pedigree-overview) shows a compact representation of a number of generations above
the given "root person" (which defaults to the tree's home person), and indicates the "completeness" of
that person's research, as determined by analyzing each person's vital events, and indicated by various color
highlighting. Underneath the overview, a view of the selected branch shows more detail.
You can hover over any person in either view to show the Gramps Web preview popover for that person.

Selecting a person in either view will open that person's [research checklist](#research-checklist)
towards the bottom of the page. This view allows you to track vital events, citations, notes, and tasks.
The checklist uses **Missing**, **Needs citation**, and **Citation with media** to show which vital events
still need records or supporting documents. An event counts as cited in the progress score when at least
one of its attached citations has media.
You can also mark a person as completely "done" (or undo that determination) to note that your research
on that person is complete. This causes the person to be shown in a darker green with a checkmark so you
can focus on to-be-completed ancestors. See the next section for more details.

## Tracking research on individual people

The research progress checklist has a few useful features to efficiently decide and track research progress:

- Hover over a person, event, family, or citation link to preview the record and see any attached media.
- The **next step** entry at the top will automatically suggest an avenue of research for the selected person based off their existing research status
- An event’s citation count can be expanded to see its sources, locators, and media.
- Citations without any attached media will show a small yellow icon of a photo with a line through it to highlight that it's missing media attached.
- *Reviews* can be attached to either events or individual citations by clicking the review icon (a pencil in front of paper). The review icon will be replaced by a green checkmark, orange exclamation, or gray question icon depending on your choice, which you can click on again to view or change the determination.
  - For events, you can give a status of "verified", "contradicted", or "uncertain" with a short note to remind yourself of why you made that determination.
  - For citations, you can note that the citation "supports", "contradicts", or is "inconclusive", as well as add a note
- Throughout the checklist, you can use the checklist-plus icons to create a Gramps task for an event or person. These tasks store as native Gramps tasks with additional metadata that powers their display in the plugin, and allows you to define a scope, rationale, status, priority, search result, and notes.
  - Open tasks will be shown under the event they are associated with, while completed tasks will be hidden by default in a collapsible section at the bottom of the view
- There is one other collapsible view that gathers all "residence" events for a person in one view as well. This feature may go away, as I'm not certain it's actually useful

## Installing the plugin

Research Progress Tracker for Gramps Web uses the Gramps Web Plugin API 1.0. The install steps below were tested on Gramps Web 26.12.0. The Plugin API is new, and this process may change, so please consult the latest Gramps Web documentation. [Gramps Web Plugin API documentation (26.12.0)](https://github.com/gramps-project/gramps-web/blob/v26.12.0/plugins/sdk/README.md#the-plugin)

The plugin is published automatically using GitHub pages every time a stable release is made on this repository. You can browse the manifest [here](https://jat255.github.io/gramps-research-progress-tracker/index.json).

1. In the Gramps Web frontend's `config.js`, set `pluginsEnabled: true`, then add the *Research Progress Tracker for Gramps Web* GitHub Pages mirror to `pluginMirrors`.

   ```js
   {name: 'Research Progress Tracker for Gramps Web', url: 'https://jat255.github.io/gramps-research-progress-tracker'}
   ```

   If your Gramps Web site sets a Content Security Policy, you'll need to allow `https://jat255.github.io` in `connect-src`. See the [published release index](https://jat255.github.io/gramps-research-progress-tracker/index.json).
2. Sign in with an account that has **Tree Owner** permissions. If you use a **Site Administrator** account, you'll need to switch to an **Owner** account. Open **Settings → Plugins**, find **Research Progress Tracker for Gramps Web**, and click **Install**.
3. To use the plugin, each user opens **Settings → Plugins** and turns on **Load** in their browser. Open the plugin from the Plugins page, or turn on **Show in menu** to add a **Research Tracker** shortcut to the sidebar.

In Gramps Web 26.12.0, a Site Administrator can manage the installation. Use an account with access to the tree to load and use the plugin.

## Screenshots

The screenshots below use [Prince William’s public ancestry](https://www.stirnet.com/genie/support/trees/royals01.php) with simulated records, citations, and research tasks.

### Pedigree overview

![Pedigree overview showing research progress through three ancestral generations](docs/screenshots/overview.png)

### Research Checklist

![Selected ancestor with vital record checklist](docs/screenshots/checklist.png)

### Task

![Expanded research task list with inline status and priority controls](docs/screenshots/research-tasks.png)

![New event research task with the research details expanded](docs/screenshots/research-task-form.png)


## Local development

This plugin targets Plugin API 1.0, introduced as a developer preview in Gramps Web 26.12.0. Use a local Gramps Web test instance with a tree that you can sign in to. The repo's fixtures contain synthetic people and records.

```sh
npm ci
npm test
npm run build
npm run dev
```

With Node 26, run `npm run test:coverage` for the Node test report. Run `npm run test:browser:coverage` for a source-mapped Chromium report in `coverage/browser/index.html`. CI runs both reports and the build on pushes and pull requests, summarizes coverage on the Actions run, and uploads the browser report as an artifact. On same-repository pull requests with write access, CI also updates a single coverage comment. The browser report excludes dependencies and includes untested source files. It requires 100% coverage for bytes, statements, branches, functions, and lines, both overall and per source file. The Node report separately requires 100% lines, branches, and functions. Coverage measures execution, and source maps can make browser figures approximate.

Run `npm run test:browser` to exercise the plugin in headless Chrome with a synthetic host session. It covers session isolation, pedigree and evidence display, research completion, claim and citation reviews, the task workflow, root navigation, and error recovery. Set `CHROME_PATH` if your browser is installed outside the default path listed under [Regenerating screenshots](#regenerating-screenshots). These browser tests use simulated API responses; they do not replace integration testing against a disposable Gramps Web instance.

Add these settings to the local Gramps Web frontend's `config.js`, alongside any existing settings.

```js
window.grampsjsConfig = {
  pluginsEnabled: true,
  pluginDevUrl: 'http://127.0.0.1:8002/plugin.js',
}
```

Sign in to the local Gramps instance and open Research Progress Tracker for Gramps Web in Settings → Plugins. The registered route is `/plugin/research-progress/overview`. The chart starts from your Gramps home person, or you can choose a different person with the Gramps search picker. The plugin reads through the active Gramps Web session. The URL records the root, generation depth, active line, and selected pedigree position so you can bookmark the view or return to it with Back and Forward. At eight to fifteen generations, the overview groups narrow ranges into clickable status bars. Filter to a grandparent line or open a bar to see its people and unresolved positions. In the pedigree overview, selecting a person brings their tile into view in the family line. A thin outline and heavier name mark the selection in both themes.

The local development loader takes a loopback URL. `npm run build` writes `plugin.js` and `manifest.json` to `dist/`.

### Regenerating screenshots

To regenerate the screenshots above, run `npm ci` followed by `npm run screenshots`. The script uses headless Google Chrome on macOS or `chromium` on other systems. Set `CHROME_PATH` to the browser executable if it is installed elsewhere. It runs a temporary local server and writes the PNG files to `docs/screenshots/`.

## How the trial scores a person

- **Vitals missing**, **Needs citation**, and **Vitals cited** show the lowest state among assessed vital events. Chart cells include the band in their accessible names. Grouped bars announce their status counts.
- A vital event counts as cited when at least one citation attached to the event has its own media attachments. The checklist shows the spouse for each visible union, plus the source, locator, and media count for each citation when visible. Review flags call out missing places, unknown marriage status, differing event entries, proxy evidence, and unavailable records.
- The chart follows visible parent links marked Birth. Adoptive, unclassified, and conflicting parent links are surfaced for review. Unreached generations above a missing parent stay blank.
- The checklist uses designated birth and death events when available and reads marriages from families. When death applicability remains uncertain, the checklist keeps it open for review outside the vital count. Gramps can return a positive living estimate when its date evidence is insufficient. Unknown marriage applicability also stays open, and established exclusions such as a family explicitly recorded as unmarried are shown separately. When visible alternate entries disagree, the checklist links to them. Purple review badges identify the details that need checking, such as a missing place or a proxy event.

## Known limitations

Importing Gramps XML into an existing tree can reassign internal record IDs. Imported claim assessments remain readable through their linked records, and imported research tasks remain available in Gramps Tasks. Research Progress Tracker for Gramps Web cannot automatically reconnect those tasks to their original events or person-level research lists. Desktop Sync and XML import into a fresh tree preserved those associations in testing.
