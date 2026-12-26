# Repository instructions

Read and follow `/Users/josh/.agents/AGENTS.md` for shared instructions and service references.

## Development

- Run `npm test` and `npm run build` when verifying code changes.
- Before pushing to a remote or merging, run `npm run test:coverage` and `npm run test:browser:coverage` locally and confirm both pass. Fix any coverage regressions before proceeding.
- The Gramps Web plugin uses the active host session and must respect its permissions and visible records.
- Use synthetic data in committed fixtures and screenshots. Keep genealogy data, credentials, local test databases, and private browser captures out of the repository.
- Regenerate README screenshots with `npm run screenshots`. Set `CHROME_PATH` if the browser is not at the documented default path.
- For publishing a plugin release, read [the GitHub Pages mirror runbook](docs/github-pages-mirror.md). Publishing a stable GitHub Release triggers [the workflow that updates the mirror](.github/workflows/publish-plugin.yml).
- Consult [the plugin release runbook](docs/plugin-release.md) for packaging, host installation, and rollback. Treat live Gramps Web deployment as a separate operational change.

## Full Gramps Web preview

Use the full local Gramps Web host when showing plugin changes. The screenshot fixture is not a substitute for the host interface. The preview uses a disposable copy of `.test-data/current/tree` and the snapshot's media read-only; never modify the source snapshot or the live server. The snapshot contains private genealogy data and must stay out of commits and shared screenshots.

With Docker running and `.test-data/current` available, run the following from the repository root to create a fresh preview. The fixed login is **username** / **password**, with Tree Owner permissions. These credentials are only for this loopback-only disposable preview; never use them on a real server.

```sh
npm run build
preview_dir=$(mktemp -d /private/tmp/gramps-preview.XXXXXX)
mkdir -p "$preview_dir/db/replica" "$preview_dir/plugin"
cp .test-data/current/tree/* "$preview_dir/db/replica/"
cp dist/plugin.js dist/manifest.json "$preview_dir/plugin/"
printf '%s\n' 'window.grampsjsConfig = {pluginsEnabled: true, pluginDevUrl: window.location.origin + "/research-progress/plugin.js"}' > "$preview_dir/config.js"
docker run -d --name research-progress-preview -p 127.0.0.1:18055:5000 \
  -e 'GRAMPSWEB_TREE=Research Progress test replica' -e GRAMPSWEB_TREE_ID=replica \
  -e GUNICORN_NUM_WORKERS=2 \
  -v "$preview_dir/db:/root/.gramps/grampsdb" \
  -v "$PWD/.test-data/current/media:/app/media:ro" \
  -v "$preview_dir/config.js:/app/static/config.js:ro" \
  -v "$preview_dir/plugin:/app/static/research-progress:ro" \
  ghcr.io/gramps-project/grampsweb:26.12.0
docker exec research-progress-preview sh -c 'export "$(tr "\0" "\n" </proc/1/environ | grep ^GRAMPSWEB_SECRET_KEY=)"; python -m gramps_webapi user add username password --role 4 --tree replica'
```

Wait for the server to start if the account command reports that it is not ready, then retry it. Open `http://127.0.0.1:18055/`, sign in, and open `/plugin/research-progress/overview`. Enable the development plugin in Settings → Plugins if prompted. If the named container already exists, inspect it before reuse; start it with `docker start research-progress-preview` if stopped. To update its development bundle, run `npm run build`, find the host source of its `/app/static/research-progress` bind mount with `docker inspect research-progress-preview`, and copy `dist/plugin.js` and `dist/manifest.json` there. Reload the browser after updating. Do not replace or remove an existing preview without checking whether its data is needed.
