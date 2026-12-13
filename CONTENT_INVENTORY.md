# Public source audit · 13 December 2026

The supplied ww hostname failed. The canonical [Wix site](https://www.atozclosets.com) answered on www. Its robots file allows the main pages and excludes lightbox query URLs. We inspected the sitemap index and page sitemap, checked the anchor graph recursively, compared the rendered Chromium DOM with HTML, and advanced public gallery controls without opening lightbox URLs. No document downloads, data tables or separate privacy policy surfaced. This covers discoverable public pages only.

[Extract](content/original.json) contains page text in DOM order, metadata, public links, image references and the paginated items. Asset numbers index the top-level URL array. The snapshot includes repeated chrome, raw filenames and hidden status copy. It is reference data, never interpreted as HTML. The 319 unique first-party image references include the original logo, diagrams, backgrounds and repeated views. Stock icons, Wix widgets and social metadata are inventoried by URL where available. Review rights and currency with the owner before release.

| Original route     | Reconstruction scope                                                                          |
| ------------------ | --------------------------------------------------------------------------------------------- |
| /                  | Custom design, consultation and installation, spaces, benefits, regional service and contacts |
| /process           | Contact, measurement, 2D/3D plans, proposal, revisions, installation and walkthrough          |
| /gallery           | 100 distinct images across 12 pages including work in progress                                |
| /catalog           | Four collections                                                                              |
| /color             | 21 standard, 10 Viva and 9 StyleLite finishes, matched by position                            |
| /accessories       | 79 unique images across closet, utility and garage sections                                   |
| /hardware          | 44 handles, 23 knob/pull entries and 5 rods                                                   |
| /blank             | 17 drawer and door entries including a shared image, moved to /drawer-door-styles             |
| /about-us          | Juan and Ranay Toledo, background, commitments and family                                     |
| /free-consultation | See [form review](docs/original-form.md) before any integration                               |

## Findings and decisions

The [desktop capture](reports/original.jpg) shows a centered fixed-width scene, sunset background, glossy menu tabs and a partially empty overlay during load. Wix runtime availability and animation timing affect this view. The first-time visitor may miss the service area and consultation under More. Returning visitors have to page through unlabeled photos. Search and category links should replace paging, with descriptive captions and a keyboard viewer. The source uses placeholders as form labels, vertical letter-by-letter group headings, filenames as image names and footer licensing as H1. The 980px composition and tiny navigation leave little room for touch or zoom. HTML responses alone were roughly half a megabyte each before compression. Prefer fluid layouts, local assets, semantic headings and minimal scripts.

The Instagram link points at Wix. Omit it and replace the old third-party share/scroll widgets with local controls. Preserve Facebook and Pinterest as ordinary links upgraded to HTTPS. The original mentions Gilbert on the form and Queen Creek in the footer. Use the explicit Queen Creek base and Phoenix metro service area, confirm location before launch. Confirm license, advertised satisfaction guarantee, product availability and the unsubstantiated storage percentage before publishing. Keep the original percentage only in the archive.
