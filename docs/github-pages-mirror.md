# GitHub Pages plugin mirror

The public Pages mirror for Research Progress Tracker for Gramps Web uses the root of the `gh-pages`
branch of `jat255/gramps-research-progress-tracker`. The mirror advertises
available versions in [index.json](https://jat255.github.io/gramps-research-progress-tracker/index.json).

Add the mirror to the Gramps Web frontend configuration:

```js
pluginMirrors: [
  {
    name: 'Research Progress Tracker for Gramps Web',
    url: 'https://jat255.github.io/gramps-research-progress-tracker',
  },
],
```

Add `https://jat255.github.io` to the frontend CSP’s existing `connect-src`
directive. See [plugin releases](plugin-release.md) for the rest of the host
configuration and the install, update, and rollback checks.

## Publish a release

1. Bump the version in `manifest.json`.
2. Generate Markdown release notes from the changes since the previous stable
   release. Focus on what users will notice in Gramps Web.
3. Send the draft notes to Josh for approval and wait for his explicit approval
   before publishing.
4. Publish a full GitHub Release with the approved notes as its description.
   Use a tag such as `v0.1.2` that matches the manifest version and points to a
   commit with the [publishing workflow](../.github/workflows/publish-plugin.yml).

Gramps Web displays the approved notes in Settings → Plugins when the update
is available.

The workflow tests and builds the tagged commit, adds `manifest.json` and
`plugin.js` under the plugin ID and full source commit SHA, and updates the
mirror index. It preserves older artifacts and `withdrawn.json`. It then
requests a Pages build explicitly because pushes made with the workflow token
do not trigger a Pages build automatically. The workflow then checks that the
public index advertises the release and that Pages serves the expected manifest
and bundle. If the build request or verification fails after the push, rerun the
workflow for the same release.

After publishing, fetch the index, withdrawal list, and both files for each
advertised version over HTTPS. Send the Gramps Web origin in the `Origin`
header and check that each response is HTTP 200 and allows that origin or
`*`. Compare the downloaded manifest to the packaged manifest and the
downloaded bundle’s SHA-256 to the value in the public index.
