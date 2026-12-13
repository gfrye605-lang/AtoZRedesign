# Static GitHub Pages preview

**Publication is blocked pending explicit content rights and preview authorization.** No change to an Actions setting, merge, successful test, or Pages build constitutes approval. The production website and the local demo are separate from this static target.

## What caused the 404

The [earlier Pages run](https://github.com/gfrye605-lang/AtoZRedesign/actions/runs/49159499769) used Jekyll with source ./docs. That folder holds project documentation. The home page is generated at dist/index.html by Node. The Pages API also reported build_type=workflow alongside the stored main /docs source. Check the selected source in Settings before an authorized release. A successful Jekyll job does not establish that the generated website was published.

The repository and Pages were reported public during inspection. Repository content can be public even with this workflow disabled. Removing docs from this artifact does not remove files already published elsewhere. No visibility, DNS, environment or publishing setting was changed by this work.

## Local reproduction

Use Node 24.22.3 and npm 11. Run from the project root with a trusted Chromium installation. These shell commands use the Linux Chromium path. The build itself needs no browser.

```sh
npm ci --ignore-scripts
npm audit signatures
SITE_TARGET=pages PAGES_BASE_PATH=/AtoZRedesign/ npm run build
test -s dist/index.html
CHROMIUM_PATH=/usr/bin/chromium npm run check:pages
npm run serve:pages
```

Open http://127.0.0.1:4195/AtoZRedesign/ locally. The static server only accepts GET and HEAD for known files under this mount. There is no API. Stop it before rebuilding. To test another path, set the same PAGES_BASE_PATH for build, check:pages and serve:pages. Use leading and trailing slashes. Example values include /AtoZRedesign/ and /sandbox/design-2/. The default for SITE_TARGET=pages is /AtoZRedesign/. Change the workflow environment value only if the actual project URL changes.

The targets replace dist. Unset SITE_TARGET and PAGES_BASE_PATH and run npm run dev to restore the normal root site and local simulation at http://127.0.0.1:4173/. Use npm run check and npm run e2e on that build only. Never test a remote form.

## What is verified

The preview generator selects static consultation and privacy content. It scopes links, scripts, favicons, responsive images, gallery zoom sources and stylesheet fonts to the configured prefix. Directory links end in a slash before queries. Category selection uses the current pathname. The page set contains eleven routes. The Node-only /blank redirect is outside the static preview. Use /AtoZRedesign/drawer-door-styles/ instead.

Only generated HTML, necessary scripts, images, fonts, font licenses, CSS, the icon and robots.txt enter dist. The checker rejects missing or extraneous files, symbolic and hard links, unexpected routes, active forms, production references, network clients and missing notices. A local HTTP pass verifies every file and link. Playwright visits all eleven directories with off-mount traffic and non-GET requests blocked, tests mobile menus, responsive images, search, zoom, category changes and reload, and verifies that consultation is informational.

Every page carries an unofficial preview notice and noindex, nofollow, noarchive. There is no canonical URL, production structured data or sitemap. Project-level robots.txt disallows crawling, but crawlers normally look only at the host root. Neither robots nor noindex is access control. GitHub Pages cannot provide the Node security headers. A restrictive HTML CSP denies connections and form actions. There are no contact fields, consultation script, submission URL, phone, mail or external social links. Do not add secrets or confidential content.

## GitHub settings and authorization sequence

**Do not activate the steps below until the rights holder and project owner have explicitly authorized the public preview.** Confirm permission for all media, catalog content, fonts, trademarks and copy, including the public URL and intended audience. Record the approvals against the reviewed revision. Production use, intake and changes to the original domain remain out of scope.

1. In gfrye605-lang/AtoZRedesign open Settings → Pages → Build and deployment. Source must be **GitHub Actions**. Never select Deploy from a branch, /docs or a Jekyll template. Do not create a second workflow. Keep the GitHub project URL, no custom domain, and enforce HTTPS. If an old branch publisher is still active, resolve it before merging to avoid another /docs publication.
2. In Settings → Environments → github-pages restrict deployment branches to the selected branch **main**. This branch restriction was observed during inspection. Configure an independent required reviewer and prevent self-review where supported. No reviewer rule was reported. Review changes to workflow files before any approved merge. Keep existing Actions restrictions and read-only defaults. See [action pins](docs/workflows.md).
3. After a separately reviewed merge, verify the main commit and its build, verification, security and performance checks. Under Settings → Secrets and variables → Actions → Variables, set a **repository variable** named PAGES_APPROVED_SHA to the full 40-character SHA of the approved main commit. Leave this variable absent while approval is pending. It is a revision lock, not a secret.
4. From Actions → Static Pages preview → Run workflow select main. Confirm both **publication rights** and **public preview authorization** only if the documented approvals cover that exact SHA. Both inputs default to false. A different SHA, fork, other branch, push, pull request or missing confirmation skips the upload and deployment. No manual dispatch is needed for testing.
5. The unprivileged build checks dist/index.html and runs the complete static verification before packaging only ./dist as github-pages. The one-day artifact can be visible to repository readers before the deployment job is reviewed. The protected deployment job gets only pages: write and id-token: write. It never checks out or executes repository code. Approve the environment only for the verified artifact. Inspect the deploy step and page_url, not just the workflow badge.
6. The expected address after authorization is https://gfrye605-lang.github.io/AtoZRedesign/. Restrict post-release smoke checks to reading public pages and assets. Never run submission tests remotely. Remove PAGES_APPROVED_SHA after the approved run. To stop future publication remove the variable and cancel pending runs. That alone does not unpublish existing content. An authorized administrator can unpublish via Settings → Pages. Any replacement requires fresh approval for its SHA.

The upload, environment approval, live hosting and rollback steps are intentionally unexecuted. A green check with a skipped deployment means the build passed. It cannot fix the live 404 until an approved deployment actually replaces the earlier artifact.
