# Host a Research Progress Tracker for Gramps Web mirror

To install from the public GitHub Pages mirror, follow the [install steps in the README](../README.md#install-the-progress-tracking-plugin).

A mirror is a folder of plugin files served over HTTP. Gramps Web reads `index.json` to list the available versions. Each version points to a directory with `manifest.json` and `plugin.js`.

## Release criteria

The supported configuration verified in rehearsal is Gramps Web 26.12.0 with Plugin API 1.0. Use the [rubric review](superpowers/plans/2026-12-22-research-progress-remaining-work.md#local-rubric-review) as the baseline for evidence scores and suggested actions. Use the installation, role visibility, consent, proxy, and recovery checks below to validate the mirror on the intended deployment.

Evidence scoring and gap suggestions are read-only and use records visible to the active Gramps session. The separate **Done** and **Reopen** controls write a person-level completion attribute for accounts with edit and private-record access, as described in the [README](../README.md).

## Package a release

1. Set the version in `manifest.json`. From that revision, run `npm ci`, `npm test`, and `npm run build`.
2. Choose an ID in the form `owner/repository`. Copy `dist/manifest.json` and `dist/plugin.js` to `<mirror>/<owner>/<repository>/<40-character-source-revision>/`.
3. Add the version to `index.json`. Copy the key, name, description, version, and plugin API from the manifest. Use the Git revision for `sha` and run `shasum -a 256 dist/plugin.js` for `sha256`.
4. Put the new files in place before replacing `index.json`. Replace the index in one move. List versions newest first and keep the previous version's files for rollback.

Replace the zeros in this example with the release's revision and checksum.

```json
{
  "plugins": [
    {
      "id": "local/gramps-research-progress",
      "key": "research-progress",
      "name": "Research Progress Tracker for Gramps Web",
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

For a new mirror, put `{"withdrawn":[]}` in `withdrawn.json`. Use the Gramps Web withdrawal format if you need to withdraw a version or all releases of a plugin. Cache the versioned files as immutable and let browsers revalidate `index.json` and `withdrawn.json`. Publish only the plugin files and mirror metadata. Keep tree data, credentials, local settings, and snapshots on your machine.

### Build and copy releases to a local mirror

Run this block in Bash from the plugin repository. It uses `jq` and `shasum`. Set `MIRROR_ROOT` to the full path of the local mirror folder. Set `RELEASE_REF` to a tag or commit. To test an upgrade, run it first with `v0.1.0` and then with `v0.1.1`. Keep `MIRROR_ROOT` and `PLUGIN_ID` the same for both runs. Run only one copy of the block at a time for a given mirror.

```bash
set -euo pipefail
: "${MIRROR_ROOT:?Set MIRROR_ROOT to the absolute mirror directory}"
: "${RELEASE_REF:?Set RELEASE_REF to a release tag or commit}"
PLUGIN_ID=${PLUGIN_ID:-local/gramps-research-progress}

revision=$(git rev-parse --verify --end-of-options "$RELEASE_REF^{commit}")
artifact_dir="$MIRROR_ROOT/$PLUGIN_ID/$revision"
mkdir -p "$(dirname "$artifact_dir")"
staging=$(mktemp -d "$MIRROR_ROOT/.publish.XXXXXX")
build_dir=$(mktemp -d "${TMPDIR:-/tmp}/gramps-plugin-build.XXXXXX")
trap 'rm -r "$staging" "$build_dir"' EXIT
git archive "$revision" | tar -x -C "$build_dir"
cd "$build_dir"
npm ci
npm test
npm run build

if [ -d "$artifact_dir" ]; then
  cmp dist/manifest.json "$artifact_dir/manifest.json"
  cmp dist/plugin.js "$artifact_dir/plugin.js"
else
  mkdir "$staging/artifacts"
  cp dist/manifest.json dist/plugin.js "$staging/artifacts/"
  mv "$staging/artifacts" "$artifact_dir"
fi

digest=$(shasum -a 256 "$artifact_dir/plugin.js" | awk '{print $1}')
if [ ! -f "$MIRROR_ROOT/withdrawn.json" ]; then
  echo '{"withdrawn":[]}' > "$staging/withdrawn.json"
  mv "$staging/withdrawn.json" "$MIRROR_ROOT/withdrawn.json"
fi
index="$MIRROR_ROOT/index.json"
if [ ! -f "$index" ]; then
  echo '{"plugins":[]}' > "$staging/empty-index.json"
  index="$staging/empty-index.json"
fi

jq -e --arg id "$PLUGIN_ID" --arg revision "$revision" --arg digest "$digest" \
  --slurpfile manifest "$artifact_dir/manifest.json" '
  ($manifest[0]) as $m |
  ([.plugins[] | select(.id == $id) | .versions][0] // []) as $previous |
  .plugins |= (map(select(.id != $id)) + [{
    id: $id, key: $m.key, name: $m.name, description: $m.description,
    versions: ([{version: $m.version, pluginApi: $m.pluginApi,
                 sha: $revision, sha256: $digest}] +
               ($previous | map(select(.version != $m.version))))
  }])' "$index" > "$staging/index.json"
mv "$staging/index.json" "$MIRROR_ROOT/index.json"
```

## Point Gramps Web at the mirror

In the Gramps Web frontend's `config.js`, set `pluginsEnabled: true` and add `pluginMirrors: [{name: 'Private mirror', url: '<mirror origin and path>'}]`. Remove `pluginDevUrl` to test installation from the mirror. If the mirror uses a different origin, configure CORS on the mirror to allow the Gramps Web origin. Add the mirror origin to `connect-src` in the host's Content Security Policy (CSP). Test installation and updates with that setup.

Gramps Web checks the bundle and loads it from a `blob:` URL. Allow `blob:` in `script-src` alongside the host's existing script sources. Keep authenticated API and media responses out of proxy and CDN caches. For Map Stories, also allow `blob:` for workers and images. If you configure an external map provider, allow only the origins it uses. The bundled offline coordinate grid works without a provider.

### Local Caddy example

This example serves Gramps Web and the mirror from `http://127.0.0.1:18056`, so it needs no CORS setup. Set the mirror URL to `http://127.0.0.1:18056/plugin-mirror`. Save the config as `Caddyfile`. The Docker command assumes Gramps Web is reachable as `gramps` on the `gramps-rehearsal` network.

```caddyfile
:8080 {
    handle_path /plugin-mirror/* {
        root * /mirror
        @release {
            path_regexp ^/[^/]+/[^/]+/[0-9a-f]{40}/(manifest\.json|plugin\.js)$
            file
        }
        route {
            header Cache-Control "no-cache"
            header @release Cache-Control "public, max-age=31536000, immutable"
            file_server
        }
    }

    handle {
        header Content-Security-Policy "default-src 'self'; script-src 'self' blob: 'sha256-iO/r8Yb8QCeud4Tn2oHdkiqEG//cyLyoT6X2BK+2Wfk='; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; worker-src 'self' blob:"
        @api path /api /api/*
        header @api >Cache-Control "private, no-store"
        reverse_proxy gramps:5000
    }
}
```

```bash
docker run --rm --name mirror-proxy --network gramps-rehearsal \
  -p 127.0.0.1:18056:8080 \
  -v "$PWD/Caddyfile:/etc/caddy/Caddyfile:ro" \
  -v "$MIRROR_ROOT:/mirror:ro" caddy:2-alpine
```

The CSP hash allows the inline script that registers the service worker in Gramps Web 26.12.0. Recheck it when you upgrade Gramps Web. Media and thumbnail URLs start with `/api/`, so the proxy applies `private, no-store` to those responses too.

## Check installation and updates

1. [Install the plugin as Tree Owner](../README.md#install-the-progress-tracking-plugin) using the mirror you're testing. Gramps Web turns on **Load** for the owner in the browser used to install it.
2. Open Research Progress Tracker for Gramps Web and follow its links to a person, event, family, and citation. Try the same tree as a guest. Check that a guest gets the visible-person message for a restricted lookup.
3. Check the browser console for CSP errors. Check cache headers on authenticated requests.
4. Add a newer version to the mirror. In **Settings → Plugins**, click **Update**. The owner who runs the update can keep consent. Guests must turn on **Load** again for the new version.
5. As guest, turn off **Load** and reload. Research Progress Tracker for Gramps Web should disappear from the available views.

Use a clean browser profile to check a missing bundle. If the browser already has a verified copy in its cache, the plugin can still load while the mirror is down. Gramps Web should refuse a bundle whose contents do not match the checksum.

## Rollback

1. Keep both release directories. Put the version you want to restore first in the mirror's index.
2. In **Settings → Plugins**, remove the installed version and reload the page. Install the version you put first.
3. Ask other users to check **Load** in their browsers. Check the plugin route, record links, visibility by role, and cache headers.

Keep a copy of the original frontend configuration so you can restore it if the mirror setup causes a problem.

## Local validation results

The tests used a disposable tree and accounts on the official Gramps Web 26.12.0 image, with Web API 3.27.0 and Plugin API 1.0. Both the tree owner and guest opened public people and citations. The guest could not open a private citation or look up a private person. The tests also covered sign-out during a pending request. The owner followed event and family links, and a Gramps citation thumbnail returned `no-store`.

The tree owner installed `v0.1.0` from the local Caddy mirror and kept consent when updating to `v0.1.1`. Guest, member, contributor, and editor each had to turn on **Load** again for the update. All four could turn it off and reload without the plugin. Members, contributors, and editors could see the private ancestor and citation. Guests saw only public records. The site administrator could manage the installation and had no **Load** control. Gramps Web also blocked the plugin route for that account.

The local tests covered reinstalling the previous version and rejecting altered or missing bundles. Verify the frontend, API version, and proxy separately when you deploy to a live server.
