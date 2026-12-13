# Security and privacy review

**Review only. No live consultation integration exists.** During reconstruction the original form was inspected passively. No production consultation was submitted, no direct production submission endpoint was called, and no email, notification, booking or CRM record was triggered. See [original controls and limitations](docs/original-form.md). Do not send example data to the live service, even after the review.

## Trust boundaries and data flow

```mermaid
flowchart LR
  A[Static page with fixed sample identity] --> B[Loopback browser]
  B -->|POST empty JSON| C[Local challenge handler]
  C -->|Random one-time token| B
  B -->|POST preset room + token + counter| D[Local intake]
  D --> E{Policy, origin, limits, schema, proof and replay checks}
  E -->|Fail| F[Generic error]
  E -->|Pass| G[In-process synthetic acceptance]
  G -->|202 demo receipt| B
  E --> H[Ephemeral IP counters and replay keys]
  I[Production or invalid settings] -->|Denied| F
```

No customer data path exists. The diagram describes the synthetic equivalent. Example contact fields are read-only and unnamed. Only the room enum, counter and token travel. The application never echoes untrusted input. A deliberately malformed caller can send arbitrary bytes. Rejected bytes are transient, never persisted or logged. No analytics, third-party scripts, tracking pixels, storage APIs or form redirects. Phone, email and social links are separate user-initiated actions. The new /privacy page describes the demo. No standalone disclosure surfaced in the original crawl.

## Fail-closed contract

- Default mode is simulation. The UI enables requests only on HTTP IPv4 loopback, using two literal same-origin paths and redirect rejection. CSP restricts scripts, connections and forms to this origin. The Node listener binds 127.0.0.1, checks Host including its port and independently validates socket, environment, Origin and fetch metadata. It does not trust forwarded client addresses.
- Only absent, development or test NODE_ENV and absent or literal simulation CONSULTATION_MODE qualify. Setting CONSULTATION_ENDPOINT to anything disables the demo. Production, staging, empty or unknown modes, a missing production contract and invalid credentials can never select a live route. Even a purported valid production configuration cannot enable one. This is intentional. There is no fallback, outbound adapter, deployment secret or browser API key.
- Playwright starts a fresh isolated server, verifies the exact base URL, blocks service workers, denies external origins, alternate ports, redirects and WebSockets and fails on unexpected requests. The policy tests compare strings containing original hostnames without requesting them. API tests build their address from an ephemeral local socket. Synthetic-only fixtures and a local response stub exercise success and rejection. Do not accept remote base URLs. Treat browser routing as defense in depth, not a system-wide network firewall. Run future staging tests under separate egress restrictions.
- The demo confirms only an explicit affirmative demo receipt. If anything fails, the UI cannot claim an appointment or successful customer delivery.

## Threat model and controls

Reviewed against [OWASP Top 10:2025](https://owasp.org/Top10/2025/) and [ASVS 5](https://owasp.org/www-project-application-security-verification-standard/). This is a scoped engineering review, not certification.

| Exposure                                                          | Mitigation and residual risk                                                                                                                                                                                                                                                                                                                                                            |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A01/A07 cross-origin abuse or unauthorized access · ASVS V3/V4/V8 | No auth state or admin routes. Exact origins, POST JSON, no CORS grants, no credentials, expiring one-use random challenges and CSP. A non-browser client can forge Origin. Require real authorization for any future staff system.                                                                                                                                                     |
| A05 injection · V1/V2                                             | Zod strict enum, bounded integers and 64 hex characters, fatal UTF-8 decoding. Escaped text and attributes, DOM textContent. No SQL, shell, template or mail sink for requests. Future storage must use bound queries and least-privilege roles. Future mail must use fixed headers and reject CR/LF.                                                                                   |
| A06 abuse · V2                                                    | 1 KiB raw request cap, no compressed bodies, 8 KiB headers, timeouts, connection cap, 20 attempts per socket IP per minute and bounded maps. Server verifies SHA-256 proof of work with ten leading zero bits and a single-use random 256-bit challenge. Same room and IP blocked for two minutes. This limits trivial scripting only. Restart clears state and shared IPs can collide. |
| A02/A04/A08 transport and integrity · V11–V14                     | Local HTTP for synthetic tests only. In production mode the origin rejects plaintext unless the trusted loopback proxy attests HTTPS and sends HSTS on secure responses. Allowlisted static paths, frame denial, nosniff, no referrers, limited browser features. No sensitive records on disk to encrypt. Proxy, TLS, and data encryption for future services remain unverified.       |
| A03 supply chain · V15                                            | Lockfile installs without lifecycle scripts, registry signature checks, Dependabot configuration, SHA-pinned actions, redacted Gitleaks and CodeQL. See [workflow trust](docs/workflows.md).                                                                                                                                                                                            |
| A09/A10 logging and failures · V16                                | No request logs, no personal telemetry, generic client errors, no source or trace artifacts. Future alerts should use aggregate status counters and synthetic IDs, never bodies, form values, secrets or full URLs.                                                                                                                                                                     |

## Results and limits

See [test report](TESTING.md). Regression coverage includes invalid modes after challenge creation, missing live integration, alternate origins, production denial, malformed fields, injection, duplicate races, expiry, flood, 500/503, and false success. No testing of remote attack surfaces. No ZAP, independent penetration test, provider delivery test or legal privacy assessment. The local proof is not a substitute for a production bot service. No reviewed production security boundary, verified encryption service, retention backend, monitoring or live consent flow exists. No claim of zero vulnerabilities.

## Release gates for any future intake

- [ ] Obtain written approval, the supported API contract and a separate sandbox. Require a reviewed code change, never an environment-only toggle. Use separate accounts and networks for development, staging and production. Reject missing, malformed, wrong-environment or unapproved endpoints. Deny redirects and restrict outbound destinations at the network layer.
- [ ] Request submission-create permission only. No read, list, export, administration or wildcard scopes. Store credentials in the hosting secret manager with rotation and access audit. No client environment variables. Use mock adapters or a mail sink with no relay during development.
- [ ] Require edge HTTPS, tested proxy header replacement and a protected origin. Verify Turnstile server-side including hostname, action, token expiry and replay. Fail closed on timeout. Use shared atomic limits and idempotency, CSRF tokens for cookie sessions, and durable provider acceptance before confirmation.
- [ ] Review contact minimization, label validation, field limits, parameterized storage and fixed email templates. Use authenticated TLS, managed key encryption for records and backups, scoped staff access with MFA and deletion controls. Exclude PII from application, CDN, exception, support, analytics and CI records.
- [ ] Update the disclosure with actual processors, purpose, contact channel, lawful basis, retention, deletion rights and external links. Obtain owner and legal approval. Run independent review, dependency checks and sandbox regression tests. Confirm rollback and incident contacts. Keep deployment separate from CI.

## Retention and incident handling

Demo entries expire logically within 60 or 120 seconds, with cleanup every ten seconds or on a new request. No durable retention. For future inquiries, propose erasure 30 days after closure unless a documented contract or legal obligation requires otherwise. Review backup expiry and prove deletion with the provider.

If unexpected delivery, credential exposure or personal data appears, disable intake and egress immediately, restrict access to affected artifacts, revoke credentials and notify the owner privately. Preserve limited redacted evidence, establish scope and timing, contact processors, assess legally required notifications with counsel, purge unauthorized copies and test the fix in isolation before approved restoration. Never include a live secret or customer details in an issue.

## Static Pages boundary

The [Pages build](GITHUB_PAGES.md) is a separate, display-only target. It replaces the consultation page before rendering and excludes all form controls, simulation code and backend resources. It never attempts a fallback. Client CSP includes form-action 'none' and connect-src 'none'. The search field is local. Preview testing binds an ephemeral IPv4 loopback port, restricts browser requests to the exact mount, denies service workers and WebSockets and performs no submissions. The original Node protections remain unchanged.

Noindex cannot prevent public access. Treat uploaded Pages artifacts and published files as public. Release requires content rights, preview authorization and a main revision lock before packaging. Keep the production checklist in force. GitHub Pages must never be used to collect customer data.
