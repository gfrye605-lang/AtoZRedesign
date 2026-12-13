# A to Z Closets

Website reconstruction for design and security review. Eleven pre-rendered pages, searchable product collections, a 100-photo gallery and an isolated consultation simulation. The original website remains separate.

## GitHub Pages review

The [static preview guide](GITHUB_PAGES.md) covers the repository subdirectory, isolated checks and authorization gates. Public deployment remains blocked. Pushes and pull requests cannot upload or deploy this preview.

## Run locally

Use Node 24.22.3 and npm 11. From this directory run

```sh
npm ci --ignore-scripts
npm audit signatures
npm run dev
```

Open http://127.0.0.1:4173/ using the numeric loopback address. No accounts or credentials are needed. Rebuild and restart after edits. For a separate build use npm run build followed by npm start. The server reads PORT, NODE_ENV and CONSULTATION_MODE from the process. The example environment file is illustrative and is not loaded automatically.

**Never enter actual contact details.** The demo accepts only sample rooms and no personal fields. There is no live delivery code. Do not use a remote test target, connect a CRM or enable production traffic.

## Review

- [Original versus redesigned site](reports/README.md) and [source inventory](CONTENT_INVENTORY.md)
- [Architecture](ARCHITECTURE.md) and [development log](CHANGELOG.md)
- [Test report](TESTING.md), [security review](SECURITY.md) and [GitHub policy](docs/workflows.md)
- [Deployment preparation](DEPLOYMENT.md), [contributing](CONTRIBUTING.md) and [rights](LICENSE)
- [Generated route list](reports/sitemap.xml) uses the existing site's canonical domain for a possible future replacement. It is not a preview URL.
