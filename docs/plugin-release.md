# Gramps Web plugin releases

The local rehearsal used the official Gramps Web 26.12.0 image with Web API 3.27.0 and Plugin API 1.0. It used disposable accounts and a working copy of the tree. The live frontend, API version, and proxy still need separate deployment verification.

## Package a release

1. Choose a new version in `manifest.json` and build from the corresponding source revision with `npm ci`, `npm test`, and `npm run build`.
2. Use a mirror ID in the form `owner/repository`. Copy `dist/manifest.json` and `dist/plugin.js` to `<mirror>/<owner>/<repository>/<40-character-source-revision>/`. Set `sha` to that revision and obtain `sha256` with `shasum -a 256 dist/plugin.js`. Use the manifest’s key, display fields, version, and plugin API.
3. Publish the artifacts first, then atomically replace the mirror’s `index.json`. Keep the previous release’s directory and list versions newest first. The mirror should deliver each version’s files as immutable and allow revalidation of its index and withdrawal list.

The index has this shape. Replace the illustrative revision and hash with the release values.

```json
{
  "plugins": [
    {
      "id": "local/gramps-research-progress",
      "key": "research-progress",
      "name": "Progress Tracking",
      "description": "Find gaps in the vital records and evidence for your ancestors.",
      "versions": [
        {
          "version": "0.1.0",
          "pluginApi": "1.0",
          "sha": "0000000000000000000000000000000000000000",
          "sha256": "0000000000000000000000000000000000000000000000000000000000000000"
        }
      ]
    }
  ]
}
```

Serve `withdrawn.json` as `{"withdrawn":[]}` for a fresh mirror. Follow the host’s withdrawal format to mark versions or an entire release series as withdrawn. Keep family data, credentials, local settings, and snapshot files out of the artifacts.

## Configure the test host

Add `pluginsEnabled: true` and `pluginMirrors: [{name: 'Private mirror', url: '<mirror origin and path>'}]` to the existing frontend config. Remove the development URL for this test. A same-origin mirror avoids a separate CORS configuration. For a different origin, allow the Gramps Web origin on the mirror and add the exact mirror origin to the host’s CSP connection policy.

The host loads the checked module from a blob URL. Its policy needs `script-src 'self' blob:` alongside existing required sources. Keep authenticated API and media responses out of proxy and CDN caches. Map Stories additionally uses a blob worker, blob media, and an optional external map provider. Allow only the configured origins for map resources. A deployment can use the bundled offline coordinate grid instead of an external provider.

## Exercise install and consent

In Settings → Plugins, install as an owner. Installing in a browser grants that owner consent to load the release. Other eligible users must turn on **Load** in their own browser. The local 26.12.0 settings showed consent for guest, member, contributor, and editor. The site administrator could manage the installed entry, and the host omitted the load control for that role.

Load Progress Tracking through its installed view, then open a person, event, family, and citation. Check guest access against the same tree and verify denied direct lookups show the visible-person message. Check the console for policy failures and inspect authenticated response cache headers.

After advertising the new version, update in Settings → Plugins. The consenting owner’s browser can carry consent forward. A guest’s prior consent does not apply to changed code. Verify guest withdrawal unloads the plugin on reload and that an altered bundle fails the host’s integrity check. A first load with an unavailable bundle also fails. A browser can still use a previously verified cached bundle when the mirror is unavailable.

## Rollback

Rehearse rollback while both release directories remain available. Advertise the known-good version as the newest eligible release. Remove the installed entry, reload the settings page, and install the known-good version. Ask sharing users to verify their browser consent for that version. Recheck the route, record links, role filtering, and headers. Retain the original frontend configuration for recovery if the mirror configuration itself is at fault.

## Local validation results

The Research Progress rehearsal verified owner and guest navigation to public person and citation records, an owner-only citation, guest filtering and the guest 404 message, and same-browser sign-out during a pending request. The owner also followed event and family links, and a native citation thumbnail loaded with a no-store response. The rehearsal exercised initial mirror install, upgrade, renewed guest consent, withdrawal, previous-version reinstall, and rejection of altered and unavailable bundles under a loopback proxy with CSP and no-store API headers. Production publishing and live verification require an authorized rollout.
