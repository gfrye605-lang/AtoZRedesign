# Consultation assessment before implementation

Observed at https://www.atozclosets.com/free-consultation in the initial HTML and rendered DOM. The Wix UI form has no explicit action or method. Its Send button is a submit control by default. Native HTML would default to a same-page GET. Wix scripts appear intended to handle submission, with separate success copy present in the DOM. That copy is not evidence of delivery. No submission was made. Actual transport, endpoint, storage, email routing, server validation, spam checks, authentication and retention cannot be verified from this markup.

| Control             | Observed client rules                                                         |
| ------------------- | ----------------------------------------------------------------------------- |
| Name                | required text, 100 characters                                                 |
| Email               | required email, 250 characters, pattern requires a dot and 2–63 letter suffix |
| Phone               | required tel, 50 characters, no visible pattern                               |
| Address             | optional text, 250 characters                                                 |
| Spaces needing help | required textarea, no visible maximum                                         |

Single-line controls disable autocomplete. Visible cues depend on placeholders, required stars and ARIA validity state. Wix hosts the runtime and media. Iframes include Exit Survey and Back to Top, with a Wix unavailable widget observed. Share and social links are present. No distinct form privacy notice or visible challenge was identified. No evidence proves those widgets receive submissions.

No authorized API contract or scoped server credentials are available. Do not reuse browser session identifiers or reverse-engineer a submission endpoint. Use synthetic fixtures only. Omit address until scheduling. Obtain processor, notification, retention, consent and deletion details from the owner before enabling intake.
