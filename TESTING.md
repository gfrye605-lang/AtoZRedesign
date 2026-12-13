# Verification · 13 December 2026

## Reproduce on a clean checkout

With Node 24.22.3 and a trusted local Chrome installation, run the following. Use the Chrome executable path for your OS. No credentials, live accounts or remote test addresses are required.

```sh
npm ci --ignore-scripts
npm audit signatures
npm run check
CHROMIUM_PATH=/usr/bin/chromium npm run e2e
CHROME_PATH=/usr/bin/chromium npm run lighthouse
npm audit --audit-level=moderate
```

Run Gitleaks using the digest verification in .github/workflows/security.yml before executing the release binary. Review the current branch under [GitHub Actions](https://github.com/gfrye605-lang/AtoZRedesign/actions). All tests are local to their runner. The browser suite starts its own fresh server at 127.0.0.1 port 4189. Never repoint tests to an existing website or enable customer delivery.

## Results for the review build

- [Verification](https://github.com/gfrye605-lang/AtoZRedesign/actions/runs/49157376082) passed the pinned install, signatures, TypeScript, ESLint, formatting, static build, 12 Node tests, 1,643 internal references and 21 Chromium tests including axe. The link check resolves pages, fragments and media references locally without contacting the canonical domain. No external account or social link operation was tested.
- [Security](https://github.com/gfrye605-lang/AtoZRedesign/actions/runs/49157376075) passed CodeQL JS/TS analysis with no SARIF findings, npm audit and redacted history scanning. The local audit returned zero known vulnerabilities. npm verified 192 registry signatures and 69 attestations. These checks cannot prove absence of vulnerabilities. No production security tests were performed.
- Browser coverage includes five viewport widths on every route, asset decoding, runtime errors, local-only network checks, keyboard focus, catalog dropdown, responsive navigation, featured photo controls, gallery filters, no matches, viewer navigation, form constraints, explicit acceptance and unconfirmed responses. axe used WCAG 2.0, 2.1 and 2.2 A/AA tags on the initial desktop DOM. No violations reported. Reviewed [viewport captures](reports/README.md) and keyboard behavior. Screen readers, physical devices, Firefox, Safari and formal WCAG conformance remain unverified.
- See [security scope](SECURITY.md) for API and privacy boundaries. A first hosted run uncovered a viewport-change race that could cancel image decoding. Waiting for the final responsive image to load before decoding resolved it without dropping the assertions.

## Lighthouse mobile lab

Lighthouse 13.8.0, default mobile simulation, headless Chrome, cold loopback navigation. [Hosted run](https://github.com/gfrye605-lang/AtoZRedesign/actions/runs/49157376069) and [local JSON](reports/lighthouse.json) use the same script on different hardware. The JSON score order is performance, accessibility, best practices, SEO.

| Route        | Performance hosted / local | Hosted LCP | Hosted CLS | Hosted TBT |
| ------------ | -------------------------- | ---------- | ---------- | ---------- |
| Home         | 99 / 90                    | 1.96 s     | 0.0010     | 79 ms      |
| Gallery      | 99 / 90                    | 2.18 s     | 0.0001     | 47 ms      |
| Consultation | 100 / 89                   | 0.76 s     | 0          | 44 ms      |

All three scored 100 for accessibility, best practices and SEO in both runs. The first local homepage run measured 4.4 s LCP before responsive crops and font work. The later local run measured 1.98 s. Local performance remained below the 95 target with 379–448 ms blocking time. Scores vary with CPU contention. The workflow warns on missed performance, LCP or CLS targets and fails on missed accessibility, best practices or SEO thresholds. Review warnings before release. No field data or INP was collected. TBT does not establish INP. Recheck representative devices under approved hosting before making performance claims.

## Static preview regression suite

[Preview instructions](GITHUB_PAGES.md) cover the separate build. Local checks passed at /AtoZRedesign/ and /sandbox/design-2/ with 11 pages, 631 files and 19 distinct route links per mount. Chromium screenshots were inspected at 375 and 1440 pixels. Two additional unit tests cover base paths, query strings and malformed inputs. These checks do not exercise artifact upload, the live Pages service or any remote form.
