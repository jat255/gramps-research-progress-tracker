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
