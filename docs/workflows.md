# Workflow trust and GitHub settings

The three standard verification workflows run on push and pull_request. No pull_request_target, auto-approval, merge, deployment, artifact upload, repository secret or write grant. Default token scope is contents: read. Checkout never persists credentials. Only the CodeQL job adds actions: read because analyze returned 403 while reading the current run without it. That adjustment was verified in [run 49156434495](https://github.com/gfrye605-lang/AtoZRedesign/actions/runs/49156434495). No allowlist relaxation was requested or applied.

## Supply chain

The GitHub upstream commits API returned verification.verified=true for each tag below. The workflows use the 40-character SHA. For updates check the release tag in its upstream repository, verify the commit signature and inspect changes before updating pins or accepting Dependabot changes.

| Upstream                                      | Verified release commit                  | Purpose                                              |
| --------------------------------------------- | ---------------------------------------- | ---------------------------------------------------- |
| actions/checkout v7.0.1                       | 3d3c42e5aac5ba805825da76410c181273ba90b1 | Read the reviewed ref                                |
| actions/setup-node v7.2.0                     | 8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce | Node 24.22.3, package-manager caching off            |
| github/codeql-action/init and analyze v4.39.6 | 819595899d1cfe1cc8699600736abce75d59edb3 | Scan JS and TypeScript without build or SARIF upload |

Gitleaks 8.30.1 Linux x64 comes over HTTPS from the official GitHub release. The workflow checks the GitHub release asset SHA-256 before extraction. This trusts GitHub release metadata, not an independent maintainer signature. The scan uses full history with redaction. The signed CodeQL action selects its matching CLI, whose separate binary provenance was not independently attested here. npm ci verifies the committed lockfile and skips lifecycle scripts. npm audit signatures runs before any installed build, browser or Lighthouse tool. The hosted Chrome and runner image are platform-provided, mutable dependencies.

Job limits are 10 minutes for Gitleaks/dependency scanning, 20 for CodeQL and 15 each for verification and Lighthouse. No secrets are supplied to PR code. Logs use synthetic examples, redacted findings, counts and lab scores. SARIF and full lab reports remain temporary. Never enable debug logs or include payloads, CI environment dumps or traces. Review changes to checks and lockfiles before trusting a run.

## Repository settings still requiring administrator verification

- The GitHub integration returned 403 for enabling vulnerability alerts and for querying branch protection, secret-scanning alerts and Actions policy. No repository policy, permission or visibility was changed. Confirm private-repository plan support for secret scanning and push protection. Enable dependency alerts separately. Dependabot updates start when the configuration is on the default branch.
- CodeQL ran locally on GitHub runners and checked SARIF for findings. GitHub reported native code scanning disabled. No upload or security-events permission is needed for this gate. Enable native reporting separately only after review.
- Require review and passing check, scan, codeql and lab contexts on main. Disallow force pushes and deletion. Confirm required context names in the PR. The workflows fail on test, finding and integrity errors but cannot enforce branch rules themselves. Performance warnings require manual review.
- Do not approve an unknown action to avoid a failed check. Identify its exact pin and purpose, review the upstream diff and repository allowlist with the owner. The static preview has additional dependencies listed below.

## Static Pages preview

The [preview workflow](../.github/workflows/pages-preview.yml) uses the same read-only checkout and Node pins. For ordinary pushes on main and preview/github-pages and for pull requests, it tests locally without an upload. The [manual authorization gates](../GITHUB_PAGES.md) apply to both packaging and deployment. Only deploy requests pages: write and id-token: write. No security checks or policy restrictions are removed.

The upstream GitHub commits API returned verified signatures for these exact release commits. The pinned composite uploader also pins its nested uploader. Keep these pins under review. No allowlist change was made. Gated actions have not been executed or tested against the repository allowlist.

| Action                               | Verified SHA                             | Purpose                                                |
| ------------------------------------ | ---------------------------------------- | ------------------------------------------------------ |
| actions/upload-pages-artifact v5.0.0 | fc324d3547104276b827a68afc52ff2a11cc49c9 | Package only validated dist                            |
| actions/upload-artifact v7.0.0       | bbbca2ddaa5d8feaa63e36b76fdaad77386f024f | Nested action used by the Pages uploader               |
| actions/deploy-pages v5.0.1          | 368f82528645a54fb793d4d04e342629a3f51346 | Publish the approved same-run artifact via GitHub OIDC |
