# Release preparation only

Do not deploy, change DNS, publish previews, merge this branch or enable intake without separate approval. No workflow deploys. The review build has a deliberate release blocker. It can demonstrate a sample request locally only. Reconcile all booking labels, the contact journey and privacy copy with the owner before any public use.

## Suggested host

A private Linux host with Node 24.22.3 behind a same-host TLS proxy supports the whole build without exposing a Node port. The sample [Nginx location](docs/origin.nginx) belongs inside a reviewed TLS virtual host. Do not attach it to the existing domain. Static-only hosting would omit API denials, redirect rules and response headers.

1. Verify the release SHA and branch checks. Build in an isolated, unprivileged workspace with npm ci --ignore-scripts, npm audit signatures and npm run check. No site assets need to be downloaded from the original website. Run browser checks before packaging.
2. Copy dist, src/api, content/demo.json and the package manifests to a new read-only release directory. Install runtime dependencies with npm ci --omit=dev --ignore-scripts and verify signatures. The runtime needs no private keys, production form configuration, database or mail permissions. Deny outbound traffic to the process. Use a dedicated service account with read access only.
3. Set NODE_ENV=production and PORT=4173 and run npm start under a service manager. Use a dedicated private network namespace. Only the trusted proxy may reach loopback. The proxy must replace Host and X-Forwarded-Proto, terminate trusted TLS 1.2+, restrict hostnames and disable request/body logging. At the edge reject non-HTTPS submissions, and redirect HTTP GET/HEAD to the approved HTTPS origin. Never trust a client-provided forwarding header.
4. Keep environments and keys separate. Any future private staging preview needs explicit approval, access control, no indexing and a distinct host. Do not run form tests there. Test forms only on isolated loopback. No public preview was created.
5. Review security headers, compression, redirects, licensing, original site URL ownership, service claims, analytics and privacy changes, mobile screenshots, accessible behavior and all [release gates](SECURITY.md). Inspect edge error pages for leaks. The future canonical origin is defined in src/layouts/base.ts. Check sitemap and robots after any approved change.
6. For a future approved release switch an atomic release pointer only after health checks. Purge cached image paths on replacement. Roll back to the previous reviewed release on failure and keep /api/ denied. Preserve the original Wix site and DNS until the owner authorizes a cutover.
