# Arvion Technologies: company site

The company site for [Arvion Technologies](https://arviontech.net), a product engineering
studio in Kathmandu, Nepal, with a registered entity in Australia.

Static HTML, CSS and JavaScript. Self-hosted fonts, no external requests, no analytics,
no cookies. 29 indexable pages (plus 404), two themes (dark and day), a v3 design layer
(`styles-v3.css`) on top of the structural stylesheet.

Live: https://arvion-technology.github.io/arvion-site/

## Pages

| Page | What it is |
| --- | --- |
| `index.html` | Home: video hero, build log, proof numbers, products, the moving demo, samples, FAQ |
| `services.html` | Nine service areas with photographs, engagement models, what every project includes |
| `work.html` | Two products of ours, the field gallery, the 3D ring of real screens, samples |
| `case-ghar-ko-sathi.html` | Case study: home services in Kathmandu |
| `case-hamro-sajha-bazaar.html` | Case study: national marketplace |
| `why-us.html` | The twelve-point comparison, measured performance, PDF and the six-second loop |
| `about.html` | Story, Kathmandu panel, studio photographs, habits, legal details |
| `people.html` | Advisor, past interns, internships |
| `process.html` | Six stages, what you keep, FAQ |
| `contact.html` | Brief form (composes an email), one inbox, live clocks in Kathmandu, the visitor's zone and the four lead cities, call-window planner that writes the chosen window into the brief and offers a tentative `.ics` hold, three steps, FAQ |
| `time-in-kathmandu.html` | Live Kathmandu clock, UTC+5:45 facts, December/July offset table, UTC conversions, six-city clock band, FAQ |
| `how-to-write-a-software-project-brief.html` | Guide: the nine parts of a one-page brief, a worked example, six mistakes, a copyable template and an in-browser brief builder (copy or mailto; nothing stored) |
| `careers.html` | How hiring works, what you get, internships |
| `404.html` | Not found, with a "pick a door" grid |
| `downloads/arvion-website-advantage.pdf` | Ten-page comparison document, including the generative-engine optimization (GEO) page (revalidated, not immutable) |
| `downloads/arvion-competitor-comparison.pdf` | Six-page measured comparison against nine studios in Nepal, Australia and worldwide (30 Nov 2026 snapshot) |
| `assets/video/ring.mp4` | Six-second seamless loop of the work ring |

## Hosting

The site is deployed twice from the same files:

- **GitHub Pages** — https://arvion-technology.github.io/arvion-site/ (push to `main`)
- **Cloudflare Pages** — project `arvion-portal`, serving **https://arviontech.net** (apex) and
  www. The previous site is preserved on `old.arviontech.net` (Pages project `arvion`) and on
  `arvion-site.pages.dev`. Canonical URLs, `sitemap.xml` and `robots.txt` all point at the apex,
  and Pages serves clean URLs (`/services`, not `/services.html`).

Cloudflare deploy:

```bash
export CLOUDFLARE_API_TOKEN=...   # Account -> Cloudflare Pages -> Edit
bash _factory/scripts/deploy-cloudflare.sh
```

Cloudflare Pages serves clean URLs, so `/people.html` redirects to `/people`. The `_headers`
file is applied by Pages (security and cache headers) and ignored by GitHub Pages.

Internal repo docs are not public site content: `_redirects` sends `/README.md` and the
retired `/seo-checklist.md` to `/`, `_headers` sends `X-Robots-Tag: noindex, nofollow` for
both, and every group in `robots.txt` disallows them. The stale eleven-page checklist was
moved to `_factory/docs/seo-checklist-retired.md`; this README remains in the repository
for GitHub readers and the audit scripts.

## Design system (v3, December 2026)

The site was rebuilt visually around an own "instrument" language: ink and warm gold,
an editorial serif for accent words, mono labels, and motion that reads as measured
rather than loud. Nothing is copied from another site; the reference names that inspired
it are recorded only in the design notes.

- **Type**: Poppins (display), Inter (body), **Instrument Serif** italic (accent words,
  big numbers), **JetBrains Mono** (eyebrows, telemetry labels). All four font files are
  self-hosted in `assets/fonts/`; Instrument Serif and JetBrains Mono are SIL OFL 1.1.
- **Colour**: ink `#05070d`, gold `#f5c26b`, copper/ember gradient for accent text, a
  restrained teal only inside the hero aurora. Light theme keeps the same structure in
  cream/navy.
- **Hero 3D type** (`#hero` -> `.type3d`): the headline is extruded with stacked DOM
  layers in a `preserve-3d` stack (14 layers on desktop, 8 on tablet, none on phones),
  tilted by the pointer with an eased rAF loop, and given a metallic sheen that only runs
  on fine-pointer desktops. Phones get a nine-shadow extrusion and no parallax layers;
  `prefers-reduced-motion` turns all of it off. The accessible `h1` text is the front
  layer; every extrusion layer is `aria-hidden`.
- **Intro curtain** (`#intro`, homepage only): 1.8 s first-visit wordmark reveal, skipped
  on repeat visits (`sessionStorage["arvion-intro"]`), reduced motion, and `?shot=1`.
  It is gated by a tiny inline script in `<head>` so it never flashes on reload.
- **Signature parts**: the gold ticker band, the bento "Measured, not claimed" grid, the
  split FAQ (sticky heading), the rotating 3D type dial above every CTA band, the
  giant `ARVION.` footer wordmark that rises into place, and numbered section eyebrows
  (`01 · …`) generated at runtime.
- **Live clocks** (`/contact`, `#time-zones`): six clocks — Kathmandu (gold, 09:30–18:30
  window), the visitor's own time (blue) and the four regional-lead cities (Sydney, London,
  Helsinki, New York) — each with a DST-aware UTC offset and a 24-hour track shading the
  local working window with a live marker. The status bar reads inside/outside the
  09:30–18:30 Kathmandu window from the clock, and computes the visitor's own overlap with
  their standard 09:00–18:00 day in their time. It links to the guide's `#overlap`
  arithmetic, and the guide links back. No dependencies or requests: `Intl` only. The
  dynamic band is `data-llms="skip"`; static copy explains the fallback without JavaScript.
- **Call-window planner** (`/contact`, inside the clock band): the next three 30-minute
  weekday windows that fit inside both the Kathmandu 09:30–18:30 day and the visitor's
  09:00–18:00 day, at least two hours ahead, each labelled with the visitor's local span
  and the Kathmandu equivalent. Choosing one prepends the window to the brief's message
  field and focuses it; switching replaces only the inserted line, and clicking again
  removes it, so typed text survives. Zones with no standard-day overlap (or under
  30 minutes) get one "Ask for a window" card that inserts an edge-of-day request naming
  the visitor's zone and offset. No booking is promised — the copy says we confirm the
  exact time by email. A chosen future slot is pinned until it starts, so the rolling
  two-hour lead does not drop it on the next minute tick. Choosing a window also offers
  "Add to calendar (.ics)": a client-side RFC 5545 file with a UTC event, a deterministic
  UID, a folded description that says it is a request, not a booking, `STATUS:TENTATIVE`
  and `TRANSP:TRANSPARENT`, named in the visitor's local time; the request card gets no
  calendar action. Axe clean with the planner rendered; no-JS line invites an email.
- **Reference page** (`/time-in-kathmandu`): a live hero clock for Kathmandu (time, date,
  inside/outside the 09:30–18:30 standard day, the visitor's time and relation), UTC+5:45
  facts, a December/July offset table for nine places, eight UTC conversions, the six-city
  clock band (no planner) and five FAQs with `FAQPage` schema. Linked from the Resources
  menu, mobile menu, footer, contact page, FAQ answer, press kit, llms Reference group and
  sitemap.
- **Navigation**: two dropdown menus (Services, Resources) built from the same links as
  before, a grouped mobile menu using `<details>`, and `data-section` helpers so
  `sync-shared.mjs` can mark the right top-level item active on every page.

## Generative Engine Optimization (GEO, December 2026)

The site is written to be read, quoted and cited by AI answer engines as well as by search:

- `robots.txt` names and allows the AI crawlers (OAI-SearchBot, GPTBot, ChatGPT-User, PerplexityBot,
  ClaudeBot, Google-Extended, Applebot-Extended, CCBot and others) and points at the sitemap.
- `llms.txt` is the llmstxt.org-style index (entity, key facts, 14 answers, every page);
  `llms-full.txt` is the readable text of every page as markdown. Rebuild both with
  `python3 _factory/scripts/build-llms.py`. `company.json` is the agent fact pack for
  models and directories: entity and registration facts, time zone (Asia/Kathmandu,
  UTC+05:45, no daylight saving), the standard day, the four regional leads, call-window
  confirmation, `sameAs`, a 29-page index, all 29 FAQ answers and all 29 Quick answers
  (each with its URL), `sitemap` and `citationFormat`. The press kit's AI fact sheet gains
  a **Machine-readable** row linking llms.txt, llms-full.txt, company.json and sitemap.xml,
  and lists the same facts for quotation. `python3 _factory/scripts/audit-claims.py` fails
  the build if the HTML, sitemap, llms files, company.json and this README disagree on
  page counts, FAQ counts, inbox, registration/PAN, product status or the time-zone facts.
- all 29 indexable pages carry a **Quick answer** band (question-shaped `h2`, 45-65 word direct answer, three key
  points, "Updated" line) and a **Cite this page** card with a copy button. The copy for those
  blocks is generated by `_factory/scripts/geo-content.py`; the press kit adds a full AI fact
  sheet. The FAQ hub holds 29 answers in one `FAQPage`, including "What time is it in
  Kathmandu, Nepal?" and "What time zone is Nepal in?" so time-zone queries get a factual
  Direct answer in search.
- Every page carries `ProfessionalService` (`#organization`), `WebSite`, `WebPage` (with
  `dateModified` and `speakable`), plus the page-specific `BreadcrumbList`, `FAQPage`, `Article`,
  `Service`, `HowTo` (/process), `ItemList` of `Person` (/people). Upgrade with
  `python3 _factory/scripts/geo-schema.py`.
- Every FAQ detail now carries a static `id="faq-<slug>"` (written by
  `_factory/scripts/add-faq-ids.py`), so the 110 FAQ URLs in `search-index.json` and the 29
  in `company.json` resolve without JavaScript; `audit-claims.py` fails if a detail is
  missing an id, an id disagrees with its summary, or a machine-file anchor is absent.
- `/feed.xml` is an RSS 2.0 feed of the six guides, built from each page's own title,
  description and Article dates by `_factory/scripts/build-feed.py`; every page carries a
  discovery link (all 30 since round 33), and the feed revalidates like the HTML.
- No-JS fallback lives in the shared stylesheets, not inline CSS: the theme-init script
  marks `<html class="js">` and `html:not(.js)` rules in `styles-v3.css` reveal animated
  content, make the header opaque in both themes and hide the JS contact form (its
  pre-filled mailto fallback shows). This keeps `style-src 'self'`. The other five guides,
  the FAQ page, the contact form and all nine service pages link contextually to the
  project-brief guide and builder (16 pages). `company.json` also carries the guides feed
  URL.
- Full notes: `_factory/docs/geo.md`.

## Build

The HTML files in this folder are the source. There is no page generator.

```bash
node _factory/scripts/sync-shared.mjs          # copy the nav + footer from index.html into every page
python3 _factory/scripts/add-faq-ids.py         # write static id="faq-..." anchors into every FAQ detail (run after page builders)
python3 _factory/scripts/build-feed.py           # rebuild /feed.xml + the RSS discovery links
python3 _factory/scripts/add-head-links.py       # add/repair the html.js marker + RSS link in every page head
python3 _factory/scripts/build-search-index.py # rebuild search-index.json for the ⌘K palette
node _factory/scripts/build-og-cards.mjs        # render missing share cards + sync og/twitter image meta
python3 _factory/scripts/build-ai-guide.py       # rebuild the AI buyer's guide page
python3 _factory/scripts/build-outsourcing-guide.py  # rebuild the IT outsourcing guide page
python3 _factory/scripts/build-brief-guide.py     # rebuild the project-brief guide page (interactive builder)
python3 _factory/scripts/build-time-page.py        # rebuild the /time-in-kathmandu reference page
bash _factory/scripts/build-advantage-pdf.sh    # re-capture screenshots and rebuild the PDF
node _factory/scripts/measure-site.mjs          # measure the live site (3 fresh runs/page) -> site-measurements.json
node _factory/scripts/measure-site.mjs --code-only  # after editing HTML/CSS/JS: refresh code weight without re-measuring
```

Validate before deploying:

```bash
python3 _factory/scripts/audit-site.py          # pages, sitemap, titles, links, JSON-LD, assets
python3 _factory/scripts/audit-schema.py        # JSON-LD graph integrity: ids, refs, canonicals, FAQ anchors, HowTo
python3 _factory/scripts/audit-claims.py        # cross-file fact consistency (see GEO below)
npx html-validate --config /tmp/pw/.htmlvalidate.json *.html
```

The navigation and footer live in `index.html` and are synced outward, so a phone number or
nav change is made once and pushed to all pages. Everything else is edited in the page file
that owns it. Mark JS-only dynamic blocks, alternate copy and control labels `data-llms="skip"` so both
`llms-full.txt` and the search index (`strip_skipped()`) keep the authored copy around them
but not their JS-only placeholders; `geo-schema.py` places the JSON-LD block before
`</head>` idempotently, so repeated runs leave the head byte-identical. The Markdown
extractor renders `<dt>/<dd>` rows as `**Term** — definition`. `faq.html` is edited
directly — its original scaffold `build-faq-page.py` is not in the pipeline and predates
the two time-zone questions; do not rerun it over the 29-answer page. Performance claims
come from `_factory/docs/site-measurements.json`, which is also published as
`site-measurements.json` for visitors; `measure-site.mjs` discards one warm-up run per page
then records three measured runs (slowest reported) and must run on an otherwise idle
machine; replaceable documents live in `/downloads/`
(revalidated) because `/assets/*` is served `immutable` for a year — give anything under
`/assets` a new filename when it changes. After changing any HTML, CSS or JS run
`measure-site.mjs --code-only`, and after changing media or wanting fresh timings run the
full measurement and update the numbers it prints (the site, README and both PDFs quote it,
and `audit-claims.py` fails if they disagree).

## Themes and modes

- The theme toggle writes `localStorage["arvion-theme"]`; dark is the default.
- `?theme=light` or `?theme=dark` forces a theme for testing or screenshots.
- `?shot=1` renders the final animation state (no reveal transitions, counters completed).
- `?flat=1` lets the hero size to content, for tall full-page screenshots.
- `?menu=1` opens the mobile menu, `?ringstatic=1` freezes the 3D ring.
- Ambient sound is off by default; toggle it in the header (≥640 px) or footer. `?sounddebug=1`
  exposes the WebAudio graph builder for offline rendering tests.

## Verified each release

- Responsive audit at 390 / 768 / 1024 / 1440 px across all pages: no horizontal overflow.
- Search: opens by click, Ctrl/⌘+K, or a shareable `?q=` link (`/?q=pricing` opens the
  palette with the query already run; the URL tracks the query while the palette is open
  and Escape clears `q`), traps and restores focus, fetches the index only on the first
  query; the index covers each page's visible body copy plus grounded buyer aliases
  (round 49), so terms the copy states in other words ("pricing", "ecommerce",
  "security", "experience", "founders", "jobs", "hire flutter developer") reach the page
  that answers them while unsupported terms stay empty; title matching is prefix-aware
  but never mid-word, and 3-char-or-shorter tokens must be whole words in
  keywords/snippets (round 50), so `ios`, `sla`, `art`, `ion` and `nda` resolve cleanly;
  question queries show a Direct answer card with the full answer and source; a +80
  phrase bonus when a 3+ word query appears whole in the question keeps "what time is it
  in kathmandu" on the FAQ answer while "kathmandu time" returns the reference page;
  axe-core clean with the palette and the answer card open on desktop and mobile.
- Social: every indexable page has its own absolute `og:image` (1200×630, file present),
  width/height, `og:image:alt`, and matching `twitter:image` / `twitter:image:alt`.
- Structured data: BreadcrumbList mirrors each page's visible crumbs; guides carry Article
  + FAQPage (with wordCount and timeRequired), and the choosing and project-brief guides add
  HowTo (the brief guide's nine parts); the AI guide answers the AI buyer queries; the
  WebSite node carries a SearchAction pointing at the shareable `/?q=` endpoint (round 50).
- Accessibility tree audit: zero unnamed links, buttons or inputs, exactly one `h1` per page,
  no heading-level skips, visible focus on every control.
- Contrast: every text pair passes WCAG AA in both themes.
- Live clocks (`/contact`): 55 deterministic Playwright checks with a faked clock and five
  visitor time zones — Kathmandu, London, New York, Sydney and Helsinki — covering times,
  UTC offsets, DST (July date), the 09:30–18:30 boundaries (09:29 closed … 18:30 closed),
  the visitor's relation and overlap arithmetic, `<time datetime>` values and the track
  markers; no-JS fallback and 360 px layout checked; axe clean with the section in view.
- Call-window planner (`/contact`): 42 deterministic Playwright checks — slot math for
  London, Sydney, Kathmandu, New York and Honolulu; weekday skipping (Saturday, Friday
  evening); DST; click, switch, toggle and keyboard Enter; typed-text preservation;
  no-overlap and 15-minute-overlap request paths; focus, confirmation and accessible
  names; axe clean in slot, request, light and mobile states; widths 1200/980/768/390/360
  without overflow; a real submit was inspected: the `mailto:` body contains the suggested
  call window followed by the typed brief; minute-tick stability (`runFor(61000)` and
  `runFor(30 min)`) keeps the chosen slot pressed with stable keys.
- Calendar holds (`/contact`): 51 deterministic checks — real browser downloads in London
  and Sydney parsed with `ical.js` (one VEVENT, UID, UTC DTSTART/DTEND/DTSTAMP, SUMMARY,
  DESCRIPTION, STATUS, TRANSP, LOCATION, URL), CRLF-only lines of at most 75 octets with
  folding, visitor-local filenames, slot switching, deselection, no calendar action on the
  New York request path, and a mobile touch download; the download also works when the site
  is served with the exact production CSP; axe clean with the calendar button visible in
  dark, light and mobile.
- Time-zone FAQs (`/faq`): 29 visible items, hero meta 29, `FAQPage` 29 in the same order;
  12 search variants resolve to a Direct answer — "what time is it in kathmandu",
  "current time in nepal" (previously no results), "nepal time zone" (previously the
  coverage FAQ), "nepal utc offset" and others; both deep links open at y=104/105 under a
  66 px nav; no stale 27/28 markers in the site, llms or README.
- Reference page (`/time-in-kathmandu`): 41 deterministic checks — hero clock and date at
  09:00Z and 17:00Z, state and marker, five visitor zones, six-city band, nine offset rows,
  eight conversions, FAQ list, `#offsets`/`#convert` anchors at 95/96 px under a 66 px nav,
  1200/1024/768/390/360 widths without overflow, no-JS static content; 12-query search
  matrix; axe clean on desktop, mobile and light; full sweep 29/29.
- Mobile hero fix: `.hero-page-inner.split` now collapses at ≤1000 px, so the copy on
  `/about`, `/services`, `/work` and `/time-in-kathmandu` is 347 px wide at 390 px instead
  of 204; axe clean at 390 on all four. Scrollable `.table-wrap` regions on the offset
  table and `/why-us` are keyboard-focusable (`tabindex="0"`, `role="region"`, aria-label,
  visible focus ring).
- Agent fact pack and claims audit (round 26; sizes at the time):
  `company.json` 37,359 bytes (9.1 KB gzip) — `sameAs`, 28-entry page index, 29 FAQs, 28
  Quick answers, `sitemap`, `citationFormat`; `llms.txt` 14,198 bytes with 14 answers;
  `llms-full.txt` 234,860 bytes. `audit-claims.py` exits 0 with "28 indexable pages, 28
  sitemap URLs, 29 FAQs, 28 Quick answers, 28 page index entries, 14 llms answers, one
  inbox, registration/PAN consistent, time zone consistent, no stale counts, counts, code
  weight, measurements and PDFs consistent"; press-kit AI fact sheet (with the new
  Machine-readable row) axe-clean at 1440 and 390; full sweep 29/29; `og:image:alt` on
  `/time-in-kathmandu` corrected to its own share card.
- Claims truth pass and live measurements (round 28):
  `_factory/scripts/measure-site.mjs` measured the live site on 28 December 2026
  (Chromium 159, 1440×900, fresh profile, empty cache; four representative pages — home,
  work, why-us and contact; live numbers re-taken in round 30 after the round-30 build;
  one warm-up run discarded, slowest of three measured runs):
  home 1.00 s largest paint / 0.0000 layout shift / 22 requests / 1.2 MB; work 0.93 s /
  0.0000 / 23 / 1.1 MB; why us 0.91 s / 0.0000 / 19 / 1.0 MB; contact 0.95 s / 0.0000 /
  19 / 1.0 MB; zero third-party requests. Code is 79 KB gzipped (362 KB raw); the hero
  video is 718 KB and the home page without it is 526 KB. Raw runs are published at
  `/site-measurements.json` and linked from why-us; `audit-claims.py` now checks count
  claims (guides 29 FAQs, why-us 28 pages, README 28 indexable, press-kit 28 pages),
  product-status phrases, code weight freshness, every quoted measurement against the JSON,
  and the text of both PDFs. Fixed stale claims: guides FAQ count 25→29; why-us page count
  24→28; code weight 41→73 KB; stylesheet count 1→2 and one script file; the old count
  wording → 28 pages sharing the synced shell; homepage product status → in the works /
  BUILDING / the products we are building / products we own and build (both products are
  launching / pre-launch); about's November note and the why-us measurement table → the
  28 Dec figures; README page count 25→28. Background videos: the four `data-autoplay`
  loops (`code.mp4`, `kathmandu.mp4`, `ring.mp4`) are `preload="none"` and play only when
  scrolled into view; reduced motion and Save-Data download and play none of them (0 mp4
  requests, poster only); no-JS shows posters; `/why-us` no longer pulls `ring.mp4`'s
  152 KB on load. Verified: 77 motion checks re-run, 4-page video matrix
  (normal/reduced/mobile/no-JS), full sweep 29/29, axe clean, `audit-site.py` OK,
  `audit-claims.py` OK, `html-validate` 0, search suites pass.
- Motion controls and touch previews (round 27): 77 checks — mover Pause/Play, reduced
  motion starting paused, hover/focus/offscreen pausing, `aria-current`; ring live-only
  hint/attributes/copy, Pause rotation, arrow keys, hover pause and a working drag
  (`draggable="false"` images fixed native drag stealing pointer capture); sample cards with
  Preview/Pause on touch and reduced motion plus hover/focus on pointers; project-wall
  Pause/Play on desktop and touch; count-up static under reduced motion; no-JS fallbacks
  with no dead controls; axe clean on `/work` and `/` at desktop, mobile, reduced motion and
  light theme. Machine files contain no UI-only words (`data-llms="skip"` +
  `strip_skipped()` in the search builder).
- `audit-site.py` prints `OK: no problems found` again: `faq.html`'s meta description was
  170 characters (limit 162); it is now 157 with matching og/twitter text and a synced
  builder constant. `search-index.json` 198,388 bytes / 226 items / 128 answers (37.3 KB
  gzip).
- No broken internal links; no `hello@` address.
- Zero layout shift (round 29): throttled local probes reproduced three shift sources —
  the header's search/sound buttons being unhidden after first paint (0.0027 on every
  page), hero `ch`-based caps swapping with the web font (up to 0.0057), and the
  first-visit intro curtain removing the scrollbar (0.0059). Fixes: the nav controls are
  rendered `data-pending` (reserved width, `visibility:hidden`, `aria-hidden`, not
  focusable) and revealed by `revealButton()`; Poppins-500, Poppins-700 and Instrument
  Serif Regular are preloaded on all 29 pages (all seven fonts); above-fold `ch` caps
  became their em equivalents (Poppins `24ch` = 15.5em, etc.); `html { scrollbar-gutter:
  stable; }` reserves the gutter through the intro. Result: **0.0000 CLS** on home, work,
  why-us and contact in the live measurement, including the first-visit intro. The
  measurer now discards one warm-up run per page (cold-start outliers) and runs on an idle
  machine; the method note says so. 10 nav/preload checks, 36 claims/axe checks, 77 motion
  checks, 4-page video matrix and sweep 29/29 pass.
- Field performance on the live site (Chromium 159, fresh profile, 1440×900, 28 Dec 2026;
  one warm-up discarded then three measured runs, slowest reported,
  `_factory/scripts/measure-site.mjs`): largest paint 0.91–1.00 s (home 1.00 s), **layout
  shift 0.0000 on all four pages** (the sample is home, work, why-us and contact),
  19–23 requests and 1.0–1.2 MB per page, zero
  third-party requests. Code is 79 KB gzipped (362 KB raw); the hero video is 718 KB and
  the home page without it is 526 KB. Raw runs: `_factory/docs/site-measurements.json`,
  also published at `/site-measurements.json`.

- Project-brief guide and brief builder (round 30; see the changelog for detail): 30 HTML
  files / 29 indexable / 29 sitemap URLs; guides hero "6 guides"; 29 Quick answers;
  `company.json` 29 pages and 29 Quick answers; `search-index.json` 237 items / 138
  answers; brief guide schema [ProfessionalService, Article (share image), FAQPage (9),
  HowTo (9 steps), WebSite, WebPage, BreadcrumbList] + guides CollectionPage `hasPart`
  (6); new page axe-clean at 1440 and 390 with no horizontal overflow; 53/53 brief guide
  and builder checks (build, example, live update, copy, template copy, mailto hand-off,
  clear, XSS-as-text, no network/storage, light/mobile/no-JS); search finds the guide and
  the brief-vs-scope Direct answer; code 78 KB gzipped (364 KB raw); advantage PDF 9 pages
  (competitor 6); re-measured live after the build: home 1.00 s, work 0.93 s, why us
  0.91 s, contact 0.95 s, CLS 0.0000, home without video 526 KB; full sweep 30/30,
  motion 77/77, video matrix, search suites, audits OK, html-validate 0.

- Static FAQ anchors, accessible search, guides RSS and internal-doc hardening (round 31):
  130/130 FAQ details carry app.js-compatible static ids (110 search-index + 29 company
  anchors all resolve without JS; no-JS and JS deep links checked); search palette
  combobox/listbox + active-result announcements, axe clean open at 1440 and 390;
  `/feed.xml` lists all six guides (3,936 bytes, 6 items) with discovery links on 8 pages;
  README/seo-checklist redirected, noindexed and disallowed in all 20 robots groups;
  code 77 KB gzipped (361 KB raw); advantage PDF 9 pages (873,354 bytes); llms.txt 14,527
  bytes; llms-full 251,625 bytes; tests: brief 53/53, claims/axe 36/36, nav/preload 10/10,
  anchors/feed 9/9, search a11y 13/13, search 10-query/fallback/time/deep-link, sweep
  30/30, motion 77/77, audits OK, html-validate 0; clean 28 Dec measurement retained
  (29 Dec re-run discarded under host load; see changelog).

- Ticker/tech-strip pause controls, sample disclosure and schema/aria polish (round 32):
  ticker + technology strip each have a Pause/Play control (keyboard, touch, hover pause,
  reduced-motion hidden, no-JS hidden, no layout shift; home CLS 0.0000 with scrollbars);
  cloned tech-strip spans are aria-hidden; theme toggle has no aria-pressed; PAN is
  `taxID` on all 29 org pages; the four-page sample is stated in why-us/PDF/README/JSON;
  code 78 KB gzipped (363 KB raw); advantage PDF 9 pages (909,965 bytes); tests:
  motion32 25/25, brief 53/53, claims/axe 36/36, nav/preload 10/10, anchors/feed 9/9,
  search a11y 13/13, search suites, sweep 30/30, motion 77/77, audits OK, html-validate 0.

- No-JS readability, feed autodiscovery and contextual brief links (round 33): all 30 pages
  carry the no-JS reveal rule (JS-off pages verified readable on index, why-us, choosing
  guide, FAQ, contact and 404; JS reveal animation still active) and the RSS discovery
  link; the other five guides, FAQ and contact form link contextually to the brief guide
  and builder (7/7 main-body links); code 78 KB gzipped (364 KB raw); advantage PDF 9
  pages (894,628 bytes); llms-full 253,442; search-index 212,370; tests: nojs33 21/21,
  brief 53/53, claims/axe 36/36, nav 10/10, anchors 9/9, motion32 25/25, motion 77/77,
  search, sweep 30/30, audits OK, html-validate 0.

- Topic-cluster guide bands and company feed (round 34): /services and all eight service
  landing pages carry a Keep reading band (brief guide + topical guides); brief-guide link
  in `<main>` on 16/16 contextual pages; no-JS readability extended to /services and
  /web-development-kathmandu; company.json has the feed URL; code 78 KB/364 KB and PDF
  894,628 bytes unchanged; llms-full 259,056; search-index 208.1 KB; tests: cluster34
  28/28, nojs33 32/32, brief 53/53, claims/axe 36/36, nav 10/10, anchors 9/9, sweep 30/30,
  search brief suite, audits OK, html-validate 0.

- Skip-link focus target, keyboard audit and cross-mode axe evidence (round 35): every
  page's `<main>` is a focus target (`tabindex="-1"`) with no landmark focus ring; skip
  link lands focus on main and next Tab stays inside main (index, why-us, contact, brief
  guide); Resources dropdown opens/follows/closes from the keyboard; mobile menu Escape
  restores focus; theme toggle works by keyboard; axe clean on all 30 pages at 1440/390
  in dark and light (120 checks; **round-39 correction:** those runs were taken mid-reveal
  without shot mode, so axe left color-contrast in its incomplete bucket — the true
  light+dark matrix is the round-39 180-check run) and no-JS clean on all 30; why-us
  publishes the evidence;
  code 78 KB/364 KB and PDF 894,628 bytes unchanged; llms-full 259,237; tests: a11y35
  22/22, matrix35 clean, brief 53/53, claims/axe 36/36, nav 10/10, anchors 9/9, nojs33
  32/32, cluster34 28/28, sweep 30/30, audits OK, html-validate 0.

- Search v2: shareable `?q=` deep links, SearchAction schema, short-token precision and note refresh (round 50): `https://arviontech.net/?q=pricing` now skips the intro, opens the ⌘K palette with the query already run, and the URL follows the query while the palette is open (`history.replaceState`; Escape closes and removes `q` while keeping other params such as `?shot=1`). Every page's `WebSite` node carries a `SearchAction` (`target` EntryPoint `https://arviontech.net/?q={search_term_string}`, `query-input` `required name=search_term_string`) — 30/30 pages, node count still **164**. The scorer dropped its mid-word title fallback and requires 3-char-or-shorter tokens to be whole words in keywords/snippets: `ios` now returns Home + the mobile-app Direct answer/service instead of “Can I send the same brief to several studios?”, `sla`/`art`/`ion` return honest no-results (was Work/“start”/“Motion”), and `nda` keeps its Direct answer while dropping the “Nimananda” person match; `api`, `rag`, `mvp`, `seo`, `aws`, `ios apps`, `web apps` and the 64-query buyer matrix keep their top results. The palette note flips to “237 entries · zero trackers” as soon as the index loads, not only after returning to idle. No content/URL/index changes: `search-index.json` is byte-identical (297,011 B; 237 items / 138 answers); `app.js` +872 B of behavior offset by 1,082 B of compacted comment banners (−210 B net) and `index.html` +187 B for SearchAction. Weight still **79 KB gzipped / 362 KB raw** (80,743 gzip bytes; raw 370,983 B, 217 B headroom); llms-full 261,730 → **261,822 B** (+92 for the why-us sentence; trust copy count 293,086), llms.txt 16,819 and company.json 38,362 unchanged; `site-measurements.json` updated. The public advantage PDF is now a **10-page** document (**980,918 bytes**, was 9 pages / 912,835 B): the two stale “78 KB” stats are fixed to **79 KB**, and a new page 9 — “Built for generative search” — documents the generative-engine optimization (GEO) layer: 164 JSON-LD nodes, SearchAction, llms/company/search files, robots access, answer-first copy, grounded search, and an explicit “what we claim / what we do not” caveat; `why-us.html` and the README table now say ten-page, and `audit-claims.py` requires the GEO facts, rejects “78 KB”/“nine-page”, and expects 10 pages. Verified: search50 32/32 (schema, precision, `?q=` deep links on home and a subpage, URL sync/clear, note refresh, hostile `?q=` renders as text with no elements or script, axe clean with the palette open, lazy 0/0/1), search49 35/35, searchcov41 29/29, searcha11y31 13/13, search48 zeros 2, geo50 13/13 (PDF 10 pages/tagged/embedded fonts, 79 KB, GEO content, no stale 78 KB; why-us/README copy), matrix 180 checks, states 1,569-tab crawl, sweep 30/30, claims 36/36, csp40 8/8, noJS 34/34, reflow45 74/74, meta47 11/11, a11y48 10/10, audits OK, html-validate/spellcheck/ESLint 0. Live: live50 **26/26** (rerun; the first run was 25/26 because the test read the first result after 520 ms before the live index arrived — test wait fixed), live49 18/18, live48 10/10, live47 8/8, live46 13/13, live45 24/24, live43 12/12, live40 17/17, live37 13/13, live38 12/12, live39 8/8, live31 23/23, live30 29/29; IndexNow 31 → 200; Lighthouse live home mobile **99/100/100/100** (LCP 1.7 s, FCP 1.4 s, TBT 90 ms, CLS 0; host load 7.44). A 6-page changes + GEO evidence report (`deliverables/v46/arvion-round49-50-changes-and-geo.pdf`, 403,963 B) sits beside the 10-page public PDF. Live checks in `deliverables/v46/verification.txt`.

- On-site search relevance: visible body copy, compound joins and grounded buyer aliases (round 49): the ⌘K palette returned zero for **11 of 64 realistic buyer queries** (a 103-query probe returned zero for 32) and mis-ranked `company profile` and `support after launch`. The index now also covers each page's visible body copy inside `<main>` — paragraphs, list items, table rows, definition lists and span-only tech strips — capped at 4,800 chars per page, while FAQ and Quick answers are indexed once as their own Answer entries instead of being duplicated inside page cores. Hyphenated compounds also index their closed form (`e-commerce`→`ecommerce`, `post-launch`→`postlaunch`; `timezone` is an explicit alias on the time page only, so passing "time-zone" mentions elsewhere do not outrank it). Grounded `KEYWORD_EXTRAS`/`ANSWER_KEYWORDS` route what the copy expresses in other words: `pricing`/`software pricing`→cost guide, `security`→Cloud & DevOps, `experience`→Work, `founders`→About, `jobs`→Careers, `ecommerce`→web development, `hire flutter developer`→mobile, `company profile`/`startup`/`education`/`industries`→press kit, `aws migration`/`cloud migration`→Cloud & DevOps, `warranty`/`guarantee`/`support after launch`/`postlaunch`→the after-launch answer (which promises no warranty; it states the runbook, handover, monitoring and monthly team actually provided), `ip ownership`→the code-ownership answer. Four generic words (`pricing`, `experience`, `founders`, `jobs`) are kept out of other entries' keywords so the title-weighted scorer cannot put a passing mention ahead of the page that answers it; the copy does not claim NGO/healthcare work or Django/Laravel/Shopify/WooCommerce/Figma/MySQL/PayPal/GDPR/WCAG/agile/scrum terms, so those stay honestly empty. No HTML, CSS or JS changed. Index: **237 items / 138 answers** unchanged, **297,011 bytes (290.0 KB) / 65,749 gzip / 49,896 brotli** (was 213,113 B), still fetched only on the first query. Verified: search49 **35/35** (64-query buyer matrix with expected top-1 pages, 26 recall variants, 14 absent terms stay empty, index invariants, lazy fetch, Direct answer card, no-results fallback), searchcov41 **29/29 rank #1**, searcha11y31 13/13, search48 zeros **11→2** (only NGO and healthcare), 103-query probe zeros **32→14**, searchdeep/time/focus/anchors/cluster/error suites pass, audits OK, code weight unchanged at **79 KB gzipped / 362 KB raw**. Live checks in `deliverables/v45/verification.txt`.

- Accessibility semantics: input purpose, table headers, and an announced contact-form status (round 48): the contact form now carries `autocomplete="name"` / `"email"` / `"organization"` on its personal-data fields (WCAG 1.3.5; `brief-project` already had `organization`), the two `/why-us` tables gained screen-reader captions (“Agency site compared with this site”, “Measured page performance: four representative pages”) and `scope="col"` on all 8 headers (the Kathmandu table already had both), and submitting the contact form now announces “Opening your email app with this brief. If nothing opens, write to info@arviontech.net.” through a `role="status"` / `aria-live="polite"` `.form-status` region (WCAG 4.1.3), hidden while empty and cleared when any field is edited. `audit-site.py` now guards table caption/scope, labelled `<nav>` landmarks, personal-data `autocomplete`, and the contact-status wiring: **tables 3/3 captioned, 12/12 headers scoped, autocomplete 4/4, navs 48/48 labelled**. Verified: a11y48 10/10 (45 form controls labelled, 76 nav landmarks, 0 nameless controls, status announced/cleared, axe clean with the status visible in dark desktop and light mobile, axe clean on why-us tables), alt/link audit clean (6 empty alts are redundant/decorative; no generic/filename alt, no vague link text), matrix 180 checks, sweep 30/30, claims 36/36, csp40 8/8, noJS 34/34, reflow45 74/74, meta47 11/11, audits OK, html-validate/spellcheck/CSS/ESLint 0. Weight still **79 KB gzipped / 362 KB raw** (80,463 gzip bytes; raw 371,006 B; 194 B headroom); llms-full 261,730 B (+91 from captions; trust copy count updated to 292,998 chars), llms.txt 16,819 B and company.json unchanged; PDF unchanged (912,835 B). Live checks in `deliverables/v44/verification.txt`.

- GEO/social metadata completeness: `og:locale`, article OG tags, `ContactPage`/`AboutPage` subtypes and image-sitemap titles (round 47): every page now carries `og:locale` `en_GB` (30/30); the **8 Article pages** (6 guides + 2 case studies) carry matching `article:published_time`, `article:modified_time`, `article:author` and `article:section` Open Graph tags derived from their JSON-LD Article dates, and both case studies now use `og:type=article` (was `website`); the 22 non-Article pages stay `og:type=website` with no `article:*` tags. Schema: contact `WebPage` `@type` is `["WebPage","ContactPage"]`, about is `["WebPage","AboutPage"]`; guides keeps `CollectionPage` + `hasPart` (6); node count unchanged at **164**; `audit-schema.py` now understands multi-type WebPage nodes and `geo-schema.py` is idempotent again (fixed a set-of-`@type` list bug caught on rerun). Sitemap: all **39 image entries** now carry `<image:title>` from the image’s alt (OG alt for share cards, per-page alt for content images, cross-page fallback for four decorative placements; max 97 chars, no URL titles); sitemap 10,346 → **12,745 B**, XML-valid, idempotent builder `add-sitemap-image-titles.py`. `audit-site.py` now guards `og:locale`, `article:*` vs JSON-LD dates, sitemap image titles and XML parse. Also re-verified in this round: external links **55/55** + self-canonical **32/32**, a keyboard-focus crawl of **1,569 tab stops** across 13 pages × desktop/mobile with **0 obscured and 0 missing focus rings**, and axe clean on light/dark menu, search-results and dropdown states. Local: meta47 11/11, matrix 180 checks, sweep 30/30, claims 36/36, csp40 8/8, noJS 34/34, reflow45 74/74, audits OK, validators 0. Weight still **79 KB gzipped / 362 KB raw** (80,486 gzip bytes; raw 370,942 B; index 76,714 → 76,759); PDF (912,835 B), llms (16,819 / 261,639) and search-index unchanged. Live checks in `deliverables/v43/verification.txt`.

- Dead-asset cleanup and cross-origin isolation headers (round 46): the deployed tree carried **43 unreferenced files — 6,032,057 bytes (5.75 MB)** — that no page, stylesheet, script, manifest, machine file or sitemap referenced: 2 GIFs (2.17 MB), 10 old work JPGs (2.79 MB), 4 superseded work WebPs plus 15 old `rs/work-*` responsive variants (792 KB), `atlas-portal.png` (249 KB), 6 old logos/icons (33 KB), 4 prism brand leftovers (2.9 KB) and root `favicon.svg` (294 B). Removed them all: deployable tree **262 files / 19.21 MB → 219 files / 13.46 MB** (−43 files, −5.75 MB, −29.9 %); `assets/` 16.03 → 10.27 MB. Added a dead-asset guard to `audit-site.py` (every deployed binary must be referenced; README excluded from the corpus; root `favicon.ico` kept as the conventional fallback) and negative-tested it. Also added three headers to the `/*` block: `Cross-Origin-Embedder-Policy: require-corp`, `Origin-Agent-Cluster: ?1`, `X-DNS-Prefetch-Control: off` — pages are now **cross-origin isolated** (`crossOriginIsolated` + `originAgentCluster` true) with zero third-party resources. Document responses carry all 12 `_headers` fields; `/assets/*` copies cached by Cloudflare before this deploy keep the header set from when they were cached (the three new headers are document-scoped, so isolation is unaffected; aligning legacy CORP on pre-round-40 immutable copies needs a zone-scoped purge or versioned URLs — see verification). `audit-claims.py` requires the new headers; `isolation46` 10/10 tests fresh full-policy responses (7 pages: fonts loaded, broken images 0, CSP violations 0, failed requests 0, same-origin only; subresources carry COEP/CORP/OAC/X-DNS); llms trust facts extended and rebuilt (llms.txt **16,819** B, llms-full **261,639** B; company.json unchanged 38,362). Local: privacy sweep 30 pages, sweep 30/30, matrix 180 checks, claims 36/36, csp40 8/8, noJS 34/34, reflow45 74/74, validators 0, audits OK. Live: `live46` 13/13 (all 12 headers on HTML, all 171 binaries 200 + byte-identical, deleted orphans 404, 4 pages cross-origin isolated, 0 failed requests), live45 24/24, live40 17/17, live43 12/12, live37 13/13, live38 12/12, live39 8/8, live31 23/23, live30 29/29; IndexNow 31 → 200; Lighthouse 98/100/100/100. Code weight unchanged at **79 KB gzipped / 362 KB raw** (80,477 gzip bytes); HTML/sitemap/search-index/PDF unchanged (912,835 B). Live checks in `deliverables/v42/verification.txt`.

- Landscape/zoom overlay fixes: aligned mobile menu, scrollable nav dropdown, viewport-bounded search (round 45): the nav is 82 px tall but the mobile menu started at a stale 66 px (its top 16 px sat behind the nav), the Services dropdown was 394 px tall and not scrollable (clipped by up to 163 px on short desktop viewports), the search panel overflowed a 320×225 viewport by 11 px, the mobile menu let focus tab out behind the overlay while staying open, and clicking outside did not close it. Fixed: `.mobile-menu` uses `top: var(--nav-h)`, `max-height: calc(100dvh - var(--nav-h))` (+ `100vh` fallback), safe-area padding and overscroll containment; `.nav-menu` is bounded by the viewport (`calc(100dvh - var(--nav-h) - 20px)`) and scrolls; `.search-panel` is clamped with `100%`/`dvh`; app.js closes the menu on focus-out and outside click. Verified: new `reflow45` **74/74** (30 pages × 844×390, 640×450, 568×320, 512×384, 320×225 = 150 page checks with no horizontal overflow; menu/dropdown/search fit and scroll; Tab-out/Escape/outside-click; intro; axe with menu and search open), before/after metrics (menu overlap **16→0 px**; dropdown bottom **463→387** at 1280×420; search bottom **236→209** at 320×225), matrix 180 checks, a11y35 22/22, sweep 30/30, claims 36/36, reduced 30/30, forced 35/35, print 30/30, search 29/29, csp40 8/8, no-JS 34/34, validators 0, audits OK. Weight unchanged at **79 KB gzipped / 362 KB raw** (80,477 gzip bytes, raw 370,897 B; 942 B of stale comments trimmed); HTML/llms/PDF unchanged (912,835 B). Live checks in `deliverables/v41/verification.txt`.

- Strict `style-src` CSP, zero inline styles and a class-gated no-JS fallback (round 44): the
  last `'unsafe-inline'` in the policy is gone — `style-src 'self'`, with no `'unsafe-*'`
  source anywhere. All **50 inline `style` attributes** on 8 pages became classes /
  `nth-child` rules, and the **30 `<noscript><style>` blocks** became `html:not(.js)` rules
  in `styles-v3.css`, gated by `classList.add("js")` in the hashed theme-init script (hash
  updated). Proof: a clean HEAD copy and the working tree served side by side — 16,315
  static elements × 41 computed properties + rounded geometry, **0 differences**; 207
  targeted records, no-JS states and link hover/focus, **0 differences**. `csp40` 8/8
  includes an enforcement probe: an injected `<style>` and `style` attribute are blocked
  and raise `securitypolicyviolation`, while CSSOM updates still work. `nojs33` 34/34,
  matrix 180 checks, sweep 30/30, claims 36/36, reduced 30/30, forced 35/35, print 30/30,
  search 29/29, audits OK, validators 0. Weight unchanged at 79 KB gzipped / 362 KB raw
  (80,698 gzip bytes, raw 370,884 B); PDF unchanged (912,835 bytes); llms trust facts now
  record `style-src 'self'` (llms.txt 16,723, llms-full 261,543). Live checks in
  `deliverables/v40/verification.txt`.

- Print stylesheet, sitemap image coverage and manifest polish (round 43): the site had almost no print CSS (printing home produced a 31 MB, 20-page dark PDF). Added a compact `@media print` layer: black-on-white palette, nav/menus/controls/tickers/decorative media/showcase grids hidden, hero 3D layers flattened (`t3d-layer` hidden), `.reveal` forced visible, answer boxes/clock band/guide-figure/time-fact contrast fixed, content images capped at 70 mm, compact footer, FAQ answers all printed via a `beforeprint`/print-media handler with an accordion guard. Print audit in Chromium print emulation: **30/30 pages clean** (0 low-contrast text, 0 WCAG 2.2 AA axe violations, 0 overflow). Print PDFs: home 14 pp / 1.74 MB (was 20 pp / 31 MB), brief guide 11 pp / 277 KB, FAQ 9 pp / 232 KB with all 31 answers, why-us 8 pp / 282 KB, contact 7 pp / 1.11 MB. Sitemap now carries an image entry for **all 29 URLs** (19 added; 39 image entries, all files exist); manifest gained `id`/`lang`/`dir` and its theme colour now matches the pages’ `#070a12`. Code weight is **79 KB gzipped / 362 KB raw** (80,738 gzip bytes; was 78/358 — print CSS ≈3.4 KB + print JS ≈0.96 KB, offset by trimming 519 B of old comment text). PDF rebuilt (9 pages, **912,835 bytes**, Tagged, says 79 KB/362 KB); README current figures, why-us’s 3 weight mentions, llms trust facts and measurements updated; llms sizes unchanged (16,666 / 261,486). audit guards added for print CSS/JS, sitemap image coverage and manifest. Screen styling was untouched (only `@media print` added; comments trimmed), and claims 36/36, CSP 5/5, reduced 30/30, forced-colors 35/35, sweep 30/30 and search 29/29 were rerun; CSS validators 0, ESLint 0, html-validate 0, audits OK. Live checks in `deliverables/v39/verification.txt`.

- Dead-CSS cleanup, code-quality checks and media-behaviour verification (round 42): removed 35 fully dead CSS rules (old `.page-hero*`, `.stage-*`, `.step-num/.step-out`, `.service-grid`, `.contact-glow/.contact-actions`, `.hero-stats*`, `.phone-notch`, `.process-grid`, `.people-grid.solo`, `.card-media.service-media`, `.decor-idx`, `.svc-top`, `.bcard.span-7/8`…) and 5 dead selectors from grouped rules — leftovers from earlier designs, absent from every HTML page and from app.js. Code weight fell to **78 KB gzipped / 358 KB raw** (79,745 gzip bytes; was 80,312 / 361 KB); the PDF was rebuilt (9 pages, **886,720 bytes**, says 358 KB, still Tagged and titled) and README current figures, the PDF source, the llms.txt trust facts and `site-measurements.json` were updated; audit-claims passes. Proved no visual change: a computed-style snapshot of **16,183 elements** across 8 pages × 3 modes (desktop dark/mobile dark/desktop light) showed **zero static-style differences** — only animation-frame rects/opacity/a typing-cursor width and one transitioning border colour. Code quality: both stylesheets pass `csstree-validator` (0 errors), `app.js` passes ESLint `no-undef` (0 errors), people.html already carries 16 `Person` nodes with `jobTitle`/`worksFor`, and media behaviour is verified — desktop loads the hero film and loads/plays below-the-fold loops only when scrolled into view; Save-Data and reduced-motion fetch **0 mp4s** (posters only); mobile skips the hero film and plays loops on view. Tests: matrix39 180 checks clean, forced40 35/35, reduced 30/30, sweep 30/30, claims 36/36, csp40 5/5, audits OK, html-validate 0; live checks in `deliverables/v38/verification.txt`.

- Hero-poster LCP preload, RFC 9116 security.txt, language-marked Nepali product names and a 29-page search coverage audit (round 41): every page now preloads `assets/img/hero-poster.webp` with `fetchpriority="high"` in `<head>` (the video poster is the LCP element; Lighthouse LCP insight flipped `priorityHinted` false → true and the poster request Medium → High, local LCP 3.4 → 3.2 s with a single request). Added `/security.txt` (Contact info@arviontech.net, Expires 2027-12-31, Preferred-Languages en, Canonical `/.well-known/security.txt`) with a `/.well-known/security.txt → /security.txt 200` rewrite, guarded by audit-claims; the llms.txt trust section now points to it. The six Devanagari product-name elements on index, work and the two case studies carry `lang="ne"` (screen-reader pronunciation), guarded by audit-claims. Search coverage: all 29 pages rank #1 for their own title query in the on-site palette. Re-verified external links 55/55 + 32/32; the 9-page advantage PDF is already tagged, titled and A4 (887,721 bytes); TLS is Google Trust Services WE1 on apex and www (valid to 28 Feb 2027, TLS 1.2 + 1.3). Owner-side DNS finding: SPF, Cloudflare MX and a Google site-verification TXT exist, but there is **no DMARC record, no DKIM selector and no CAA** — exact records to add are in `deliverables/v37/owner-actions.txt` (no DNS was changed here). Code 78 KB/361 KB (80,312 gzip bytes); llms.txt 16,666 and llms-full 261,486 (+133 for the disclosure line); PDF 887,721 unchanged. Tests: csp40 5/5, claims 36/36, privacy 30/30, audits OK, html-validate 0; live checks in `deliverables/v37/verification.txt`.

- Hashed-script CSP, extra security headers, forced-colors support and a verified-facts llms.txt (round 40): `_headers` now sends `script-src 'self'` plus the two SHA-256 hashes of the only inline scripts (theme-init on all 30 pages, intro-init on index) — no script `'unsafe-inline'` — with `object-src 'none'`, Cross-Origin-Opener-Policy `same-origin`, Cross-Origin-Resource-Policy `same-origin` and `X-Permitted-Cross-Domain-Policies: none`. Enforced locally through a CSP-injecting Playwright route: theme restore, intro curtain, theme toggle, 5 pages and the search palette all run with 0 `securitypolicyviolation` events and 0 console errors; `audit-claims.py` guards the hashes and forbids script `unsafe-inline`. New `@media (forced-colors: active)` support drops decorative hero/video footage so copy sits on Canvas, flattens gradient text, forces CanvasText fills, keeps the hamburger bars/carousel dots/chart bars/check bullets visible with system colours, and underlines the two prose links that relied on colour alone (WCAG 1.4.1); forced-colors sweep = 35 page checks (30 desktop + 5 mobile), 0 non-contrast axe violations, 0 overflow. `llms.txt` gained a “Trust and verification (verified 29 December 2026)” section (180-check accessibility matrix, Lighthouse 100s, privacy sweep, security headers, code weight, SEO/GEO counts, spellcheck, PDFs): 16,533 bytes; llms-full 261,353. Comment banners in `styles-v3.css` were normalised (4.5 KB of dashes removed) and the forced-colors CSS added, so code weight fell to **78 KB gzipped / 361 KB raw** (80,284 gzip bytes); the PDF was rebuilt (9 pages, 887,721 bytes) and now quotes 361 KB; README current figures and PDF source updated; claims audit OK. Tests: csp40 5/5, forced40 35/35 clean, matrix39 clean (180 checks), claims 36/36, sweep 30/30, reduced 30/30, audits OK, html-validate 0; live checks in `deliverables/v36/verification.txt`.

- True WCAG 2.2 matrix (incl. light theme), 320 px reflow, footer/nav fixes and a 30-page spellcheck (round 39): a corrected shot-mode axe matrix (30 pages × 1440/390/320 × dark/light = 180 page checks, plus 30 text-spacing and 30 no-JS) found and fixed three real issues — light-theme contrast on `.wf-num` workflow badges (`#17120a` on `#855514` = 2.93:1 → white = 6.35:1; also applied to the mobile-menu CTA and skip link), footer links below the 24 px WCAG 2.5.8 target minimum (18.8 px tall → 26 px targets), and the nav menu button shrinking to 20 px and sitting 4 px past a 320 px viewport (now 40×40 px in a compact ≤380 px nav). The round-35 light theme had never been truly audited: those runs waited 260 ms after DOMContentLoaded without shot mode, so axe left color-contrast in the incomplete bucket; matrix39 waits for load + 550 ms in shot mode and includes WCAG 2.2 rules. Result: 0 axe violations, 0 overflow across 180 checks; text-spacing 1.4.12 clean on 30 pages; no-JS clean on 30 pages. cspell (en-GB + 85-word allowlist): 30 pages, 292,909 characters, 0 unknown words. Code stays 78 KB/364 KB (79,977 gzip bytes); PDF 894,628 unchanged; tests: matrix39 clean, claims 36/36, a11y 22/22, nojs 33/33, reduced 30/30, sweep 30/30, nav 10/10, CLS 0.0000, audits OK, html-validate 0.

- Independent Lighthouse audit, image dimensions, social-card gates and a no-JS contact/header fix (round 38): Lighthouse 13.9.1 baseline on 8 mobile pages + 3 desktop pages — Accessibility 100 and SEO 100 on all 11; Best Practices 100 on 10/11 (contact was 77, fixed to 100); Performance 98–100 (desktop 100/100/100, home mobile 99, CLS 0 everywhere). Post-fix live re-runs: contact 99/100/100/100, home mobile 99/100/100/100, work mobile 98/100/100/100, home and brief desktop 100 on all four; `unsized-images` cleared on all five. 34 content images (17 files) across 7 pages gained explicit width/height; the contact page no longer uses `action="mailto:"` (which conflict with `form-action 'self'` and produced the Lighthouse "insecure request"/mixed-content flags) — JS form unchanged, JS-off visitors get a styled pre-filled email fallback; JS-off header now stays solid when scrolling. `audit-site.py` now requires OG/Twitter completeness (30/30, local 1200×630 cards, `og:url`=canonical), width+height+alt on all 252 content images, and unique titles/descriptions. URL matrix: all 29 pages' `.html`/trailing-slash forms 308 to the canonical clean URL; unknown paths 404 with the noindex custom page. Crawl graph: all 28 non-home pages one click from home, 29 distinct inlinks each, no orphans except 404. Code 78 KB/364 KB (79,919 gzip bytes); PDF 894,628 unchanged; tests: Lighthouse 11-run baseline + 5 post-fix runs (contact local 100/100/100), nojs33 33/33, claims 36/36, anchors 9/9, nav 10/10, sweep 30/30, reduced 30/30, CLS 0.0000, audits OK, html-validate 0.

- Privacy, reduced motion, HSTS and fragment-link integrity (round 37): site-wide network
  sweep on all 30 pages — 593 requests, 0 external origins, 0 cookies/Set-Cookie, no local
  storage, 0 console/page errors; reduced-motion sweep on all 30 pages — axe clean, no
  overflow, no hidden reveals, no infinite CSS animations, no playing videos, pause toggles
  hidden (the `.blink` cursor and scroll cue were still animating and are now stopped);
  HSTS (`max-age=31536000; includeSubDomains`) added to `_headers`; `audit-site.py` now
  checks 129 internal fragment links (all resolve) and accepts `--root` for live HTML;
  why-us accessibility evidence updated to 150 axe checks plus zero third-party
  requests/cookies; code 78 KB/364 KB and PDF 894,628 bytes unchanged; tests: privacy 30/30,
  reduced-motion 30/30, brief 53/53, nojs33 32/32, nav 10/10, claims 36/36, sweep 30/30,
  audits OK, html-validate 0.

- JSON-LD integrity, schema fixes and external link health (round 36): `audit-schema.py`
  passes on all 30 pages / 164 nodes (ids, refs, canonicals, breadcrumbs, FAQ anchors,
  HowTo, media, selectors, URLs); every Article now has about/isPartOf; 404 carries the
  org node so every graph is self-contained; all 55 external URLs (42 demos, Labs, GitHub)
  and 32 self-canonical URLs respond; code 78 KB/364 KB and PDF 894,628 bytes unchanged;
  tests: audit-schema OK, external links 55/55 + 32/32, nav 10/10, anchors 9/9, brief
  53/53, nojs 32/32, sweep 30/30, audits OK, html-validate 0.

## Competitor measurements

`_factory/scripts/measure-competitors.mjs` loads a list of studio home pages in headless Chrome
via the DevTools protocol and records largest contentful paint, layout shift, request count,
script count and third-party request count. The raw runs are kept in
`_factory/docs/competitor-measurements*.json` and the document that reads them is
`_factory/docs/competitor-comparison.html`. Re-run it before quoting any competitor number,
because sites change: one candidate domain (luminary.com.au) had already turned into an
unrelated casino site when this was measured. The competitor PDF is a dated snapshot
(a 30 Nov 2026 snapshot measured in headless Chrome of that date, nine studios and this site as it was then); it
points readers to `/why-us` for this site's current measurements. This site's own numbers
are measured separately by `measure-site.mjs` against the live apex.

## Performance notes

- Card and band images ship as three WebP widths (480/800/1200) with `srcset`/`sizes`, so a phone
  fetches roughly 480px instead of a 1600px file.
- The four hover previews are H.264 loops (`assets/img/*.mp4`, 119 to 216 KB each) instead of GIFs
  (0.9 to 3.6 MB each); the video element is created on hover only.
- The hero film is 718 KB, `preload="none"`, with a 28 KB WebP poster; the poster paints first and
  the video is fetched when the machine is idle. Mobile and reduced-motion users get the poster only.
- The four `data-autoplay` background loops (`code.mp4`, `kathmandu.mp4`, `ring.mp4`) are also
  `preload="none"` and play only when scrolled into view; reduced motion and Save-Data never fetch
  or play them (measured: `/why-us` no longer pulls `ring.mp4`'s 152 KB on load).
- Live measurements are produced by `_factory/scripts/measure-site.mjs` (raw CDP, three fresh
  Chromium profiles per page, slowest run recorded) into `_factory/docs/site-measurements.json`;
  the site, README and PDFs quote those values and `audit-claims.py` checks they agree.
- Unused heavy files were deleted (a spare 1.9 MB video, 2560px PNGs, full-page screenshots).
- Icons: `favicon.ico`, 32/96 PNG, `apple-touch-icon`, 192/512 PNG, a maskable 512 and
  `site.webmanifest`, all generated from the gold mark on the night-sky background.

## Changelog

- **Search v2: shareable `?q=` deep links, SearchAction schema, short-token precision and note refresh (round 50)**
  **The gaps.** (1) The palette had no shareable URL: `?q=` was ignored, and the WebSite
  node had no `SearchAction`. (2) The unchanged scorer awarded 48 points for a mid-word
  title match (`t.includes(v)`) and matched 3-char tokens as prefixes in keywords/snippets,
  so `ios` ranked “Can I send the same brief to several studios?” first (stud**ios**), `art`
  matched “start”, `ion` matched “Motion”, `sla` matched “Slack” on Work, and `nda` pulled
  in “Dr. Nimananda Rijal”. (3) The palette note stayed “Indexed locally · zero trackers”
  after results rendered, only updating when the palette returned to idle.
  **Fixes (`app.js`, `geo-schema.py`, `audit-schema.py`, `audit-site.py`).**
  `app.js`: `SEARCH_Q` reads `?q=` at load, skips the intro and opens the palette with the
  query; `syncUrl()` keeps `?q=` in the URL with `history.replaceState` while searching and
  removes it on Escape/close (other params such as `?shot=1` are preserved); the scorer no
  longer uses `t.includes(v)` and builds a boundary-enforced regex for tokens ≤3 chars in
  keywords/snippets/title-word matches; the index loader updates the note as soon as
  `search-index.json` resolves. `geo-schema.py`: every WebSite node gets
  `potentialAction: SearchAction` (`target` `EntryPoint`
  `https://arviontech.net/?q={search_term_string}`, `query-input`
  `required name=search_term_string`); 30/30 pages, 164 nodes unchanged; reruns are
  idempotent. `audit-schema.py` now requires the SearchAction; `audit-site.py` requires the
  deep-link/sync/precision/note wiring in app.js and fails if `t.includes(v)` returns.
  Comment banners in app.js were compacted (−1,082 B) to make room for +872 B of behavior
  and +187 B of SearchAction in index.html; raw stays 362 KB (370,983 B, 217 B headroom) and
  gzip 79 KB (80,743 bytes).
  **Verified.** New `search50` **32/32**: schema on 30 pages; precision (`ios`, `ios apps`,
  `sla`, `art`, `ion`, `nda`, 20 buyer top-1s); `?q=pricing`/`?q=warranty`/subpage deep
  links; URL sync with spaces and Escape cleanup; reopening restores the last query; empty
  `?q=` does not open; hostile `?q=` renders as literal text with no elements/script; axe
  clean with the palette open; lazy 0/0/1; no errors/CSP violations. Regression: search49
  35/35, searchcov41 29/29 rank #1, searcha11y31 13/13, search48 zeros 2, anchors 9/9,
  cluster 28/28, deep-link/time/focus/error/answer-card suites clean; matrix 180 checks,
  states 1,569-tab crawl clean, sweep 30/30, claims 36/36, csp40 8/8, noJS 34/34, reflow45
  74/74, meta47 11/11, a11y48 10/10, audits OK, html-validate/spellcheck/ESLint 0.
  search-index.json unchanged (297,011 B, sha 35f16277…); llms/company unchanged.
  **GEO PDF.** The public advantage PDF was stale and silent on GEO: its stats card
  and comparison table still said 78 KB while the site was 79 KB, and it had no page on
  answer engines. It is now a **10-page** document (980,918 B; was 9 pages / 912,835 B; screenshots are re-captured each build):
  both 78 KB occurrences are corrected to 79 KB, and page 9 is a new “Built for
  generative search” (GEO) page covering 164 JSON-LD nodes, SearchAction, llms.txt /
  llms-full.txt / company.json / search-index.json, AI crawler access, answer-first
  copy, grounded search, and a “what we claim, and what we do not” caveat (structure
  and verified facts, no ranking or citation promise). `why-us.html` now says
  “ten-page PDF … built for generative search and AI answer engines”; the README table
  says “Ten-page comparison document”; `audit-claims.py` expects 10 pages, requires the
  GEO facts, and rejects “78 KB”/“nine-page”. `geo50` 13/13 validates page count,
  tagging, embedded fonts, the fixed 79 KB figures, the GEO content and the copy
  alignment; the competitor PDF (6 pages, 253,724 B) is unchanged. The why-us
  sentence also grew the spellchecked copy by 88 characters and llms-full by 92 B, so
  the trust count (293,086) and PDF page-9 llms sizes were refreshed too.
  **Evidence report.** A separate 6-page PDF (`deliverables/v46/arvion-round49-50-changes-and-geo.pdf`,
  403,963 B) records the diagnosis, both rounds' changes, the GEO surfaces, a live
  `?q=pricing` palette screenshot, local and live evidence, and the limits. Live: live50
  26/26 after fixing a test wait (first run 25/26), live49 18/18 and all eleven
  regressions clean; IndexNow 31 → 200; Lighthouse 99/100/100/100.
  **Residuals.** `?q=` is a UI/agent deep link, not an SEO landing URL: canonicals stay
  clean. Google retired the sitelinks search box on 21 November 2024 and says the markup
  need not be removed (https://developers.google.com/search/blog/2024/10/sitelinks-search-box),
  so SearchAction is an entity/agent signal and the schema twin of a working `?q=`
  feature, not a claimed rich result. Fourteen absent terms still return no-results;
  `age` still word-prefix matches “Agency” by design. Owner-side DNS/content items
  unchanged. No perfection claim.

- **On-site search relevance: visible body copy, compound joins and grounded buyer aliases (round 49)**
  **The gaps.** A 64-query buyer probe of the ⌘K palette returned **zero** for 11 queries —
  `hire flutter developer`, `warranty`, `startup`, `ecommerce`, `pricing`, `security`,
  `founders`, `experience`, `ngo`, `healthcare`, `education` — and a 103-query probe
  returned zero for 32; two queries landed on the wrong page (`company profile` →
  Digital Marketing instead of the press kit, `support after launch` → the mobile-app
  service instead of the after-launch answer). Cause: the index only carried title,
  description, slug, headings, section intros and FAQ text. Body copy holding 24 mentions
  of pricing, security groups, "startups", "education", PHP/Java, Firebase/Supabase,
  WordPress and Core Web Vitals was never indexed; `e-commerce` did not match `ecommerce`
  because the palette splits queries on punctuation; and the scorer requires every query
  term, so one absent word emptied a multi-word query.
  **Fixes (`build-search-index.py` only; no HTML/CSS/JS change).** (1) Page entries now
  index visible body copy inside `<main>`: block boundaries become line breaks so
  paragraph, list, table-row, definition and span-strip text is captured in document
  order, capped at 4,800 chars per page, excluding blocks already indexed in full.
  (2) FAQ and Quick answers are indexed once as their own Answer entries; page cores no
  longer repeat them, which frees the budget for body copy and keeps 110 FAQ / 28 Quick
  anchors unchanged. (3) Every page's keywords gain the closed form of hyphenated
  compounds in its body copy (`e-commerce`→`ecommerce`, `post-launch`→`postlaunch`);
  `timezone` is an explicit alias on the time page only, so "time-zone" mentions on FAQ/IT
  pages do not outrank it. (4) Grounded `KEYWORD_EXTRAS`/`ANSWER_KEYWORDS`: cost guide
  `pricing`/`software pricing`/`pricing models`; Cloud & DevOps `security`, `aws
  migration`, `cloud migration`; Work `experience`, `track record`, `past work`; About
  `founders`; Careers `jobs`; web development `ecommerce`, `e-commerce`, `online store`,
  `online shop`; mobile `hire flutter developer`, `flutter developers`; press kit
  `company profile`, `startup`, `education`, `industries served`, `fintech`, `logistics`,
  `SaaS`; the after-launch answer `support after launch`, `post-launch`, `postlaunch`,
  `maintenance`, `warranty`, `guarantee`, `handover`, `runbook`; the code-ownership answer
  `ip ownership`, `intellectual property`, `source code ownership`; why-us `privacy`,
  `cookies`, `trackers`; the home tech strip, why-us tables and brief example become
  findable through body copy. (5) Routing guard for the title-weighted scorer: `pricing`
  (→cost guide), `experience` (→Work), `founder(s)` (→About) and `job(s)` (→Careers) are
  removed from every other entry's keywords, so a passing mention on a shorter-titled
  page cannot outrank the page that answers; the target pages keep the word through their
  own copy/extras. (6) Honesty: nothing is added for terms the site does not claim. NGO,
  healthcare, Django, Laravel, Shopify, WooCommerce, Figma, MySQL, refactor, WCAG, GDPR,
  PayPal, agile and scrum still return the no-results state (with the existing suggestions
  and inbox fallback). "Warranty"/"guarantee" route to the after-launch answer, which
  states what is actually provided (runbook, handover, monitoring/backups, monthly team)
  and promises no warranty.
  **Verified.** New `search49` **35/35** (index invariants; 64-query buyer matrix with
  expected top-1 pages; 26 recall variants; 14 unsupported terms empty; lazy fetch only on
  first query; Direct answer card; no-results fallback), searchcov41 **29/29 rank #1**,
  searcha11y31 13/13, search48 zeros **11→2** (NGO/healthcare only), 103-query probe
  zeros **32→14**, searchdeep/time/focus/anchors/cluster/error suites pass, audit-site/
  schema/claims OK. Index 237 items / 138 answers unchanged; **297,011 bytes / 65,749
  gzip / 49,896 brotli** (was 213,113 B), lazily fetched on the first query. Code weight
  unchanged at 79 KB gzipped / 362 KB raw; PDF/llms/measurements unchanged.
  **Residuals.** 14 absent-term queries stay empty; 3–4 letter queries still use the
  existing scorer's unanchored title substring (`ios` matches "studios"), unchanged;
  `privacy` ranks the mobile app page (app privacy labels) above why-us; owner-side
  content/DNS items unchanged. No perfection claim.

- **Accessibility semantics: input purpose, table headers, and an announced contact-form status (round 48)**
  **The gaps.** (1) The contact form collected name, email and company without
  `autocomplete`, so browsers could not autofill them and WCAG 1.3.5 (Identify Input
  Purpose) was unmet on personal-data fields. (2) The two comparison tables on `/why-us`
  had `<th>` headers without `scope` and no captions (the Kathmandu table already had
  both). (3) Submitting the contact form opened a `mailto:` silently — no visible or
  announced status (WCAG 4.1.3 Status Messages).
  **Fixes.** `contact.html`: `autocomplete="name"`, `"email"`, `"organization"` on
  `cf-name`, `cf-email`, `cf-company` (`brief-project` already carried `organization`),
  plus `<p class="form-status" id="contact-status" role="status" aria-live="polite">`
  after the submit button. `styles-v3.css`: `.form-status` is aliased to the existing
  `.slot-confirm` styling (gold on dark, brown `#7a4c12` on light; `:empty` hidden).
  `app.js`: on submit the handler sets “Opening your email app with this brief. If
  nothing opens, write to info@arviontech.net.” before the `mailto:` navigation, and any
  input event clears it so a stale message is never announced. `why-us.html`: `<caption
  class="sr-only">` for both tables (“Agency site compared with this site”, “Measured
  page performance: four representative pages”) and `scope="col"` on all 8 headers.
  **Guards.** `audit-site.py` now checks: every `<table>` has a non-empty `<caption>`
  and every `<th>` has `scope="col|row"`; every `<nav>` has `aria-label`/`aria-labelledby`;
  the four personal-data fields carry the right `autocomplete` token; contact.html has
  the status region and app.js/styles-v3.css wire/style it. Output: `tables: 3/3
  captioned; 12/12 headers scoped`, `input purpose: autocomplete on 4/4 personal-data
  fields`, `nav landmarks labelled: 48/48; contact status announced: yes`.
  **Also audited, no change needed.** 1,569-tab-stop keyboard crawl (round 47) with 0
  obscured / 0 missing rings; alt and link audit found no generic, filename, oversized or
  vague-text issues (the 6 `alt=""` images inside `<main>` are redundant/decorative
  placements of images described elsewhere); `aria-current="page"` is present on every
  page with a matching nav link and correctly absent on index, careers and 404; WCAG 2.5.8
  target-size passes via the spacing exception. On-site search still returns zero for 11
  of 64 buyer queries (some terms are absent from the copy; a synonym/alias pass is noted
  as a follow-up), and forced-colors colour-contrast remains the documented axe limitation.
  **Tests.** a11y48 10/10: all 30 pages (3 tables captioned, 12 scoped headers, 45 form
  controls labelled, 76 nav landmarks, 0 nameless controls, personal autocomplete);
  contact status hidden→announced→cleared; axe clean with status visible (dark 1280×900,
  light 390×844); axe clean on why-us (dark 1440×900, light 390×844). matrix39 180
  checks, sweep 30/30, claims 36/36, csp40 8/8, noJS 34/34, reflow45 74/74, meta47 11/11,
  audits OK, html-validate 0, spellcheck 30 pages / 292,998 chars / 0 unknown, CSS
  validators 0, ESLint 0; geo-schema/sitemap/llms builders idempotent.
  **Weight.** 79 KB gzipped / 362 KB raw (80,463 gzip bytes; raw 371,006 B, 194 B below
  362.5 KB). Status CSS + JS added ~250 B net after trimming stale comments; index
  unchanged at 76,759 B. llms.txt 16,819 B unchanged; llms-full 261,730 B (+91 B for the
  two table captions; trust copy count updated 292,909 → 292,998); company.json 38,362 B
  unchanged; PDF 912,835 B unchanged. Live checks in `deliverables/v44/verification.txt`.

- **GEO/social metadata completeness: og:locale, article OG tags, ContactPage/AboutPage subtypes and image-sitemap titles (round 47)**
  **The gaps.** Head metadata was strong but stopped at the generic: no `og:locale` on any
  page; the 8 Article pages (6 guides, 2 case studies) had no `article:*` Open Graph tags
  and the two case studies were typed `og:type=website` despite their `Article` JSON-LD;
  every page’s JSON-LD page node was plain `WebPage` (contact and about had no
  `ContactPage`/`AboutPage` subtype; guides/press-kit keep separate legacy subtype nodes);
  and all 39 sitemap image entries carried only `<image:loc>` — no title.
  **Open Graph / article metadata.** Added `og:locale` `en_GB` to all 30 pages. For each
  of the 8 Article pages, `article:published_time` and `article:modified_time` are taken
  from the JSON-LD Article `datePublished`/`dateModified` (`2026-12-01` or `2026-12-28`),
  `article:author` is `https://arviontech.net/about`, and `article:section` is “Guides”
  or “Case studies”. Both case studies now use `og:type=article`; the 22 non-Article
  pages stay `og:type=website` with no `article:*` tags. No duplicate meta keys anywhere.
  **Schema subtypes.** `geo-schema.py` now accepts a page-subtype map and emits
  `@type: ["WebPage", "ContactPage"]` on contact and `["WebPage", "AboutPage"]` on about
  (single page node, same `@id`/`url`; node count stays 164; guides keeps its
  `CollectionPage` with `hasPart` of all 6 guides). `audit-schema.py` was made list-aware
  for `@type` and now asserts those exact subtypes and rejects unexpected ones. A rerun
  caught a real bug: `geo-schema.py` built a `set` of `@type` values, which crashed on the
  new list type; fixed with a flattening helper and confirmed idempotent (`schema upgraded
  on 0 pages` on rerun).
  **Image-sitemap titles.** New idempotent `_factory/scripts/add-sitemap-image-titles.py`
  titles all 39 entries from the image’s own alt text: `og:image:alt` for the OG share
  card, the alt on the page that lists a content image, and (for four decorative
  placements) the most common non-empty alt for the same image elsewhere. Titles are
  XML-escaped, max 97 chars, never URLs; sitemap 10,346 → 12,745 B and parses as XML.
  `audit-site.py` now requires a non-empty `<image:title>` per entry, checks XML parsing,
  `og:locale=en_GB`, and that every Article page’s `og:type`/`article:*` match its JSON-LD
  dates (and that non-Article pages carry none). It prints `article metadata complete:
  8/8` and `sitemap image titles: 39/39`.
  **Additional verification.** All 55 external links and 32 self-canonical URLs resolve
  (rechecked live); a keyboard-focus crawl of 13 pages × desktop/mobile = **1,569 tab
  stops** found 0 elements obscured by the fixed nav and 0 without an outline/box-shadow
  indicator; axe clean on light and dark mobile menu, search-results and desktop dropdown
  states; target-size check (WCAG 2.5.8) passes via the spacing exception (only inline
  sentence links are exempt).
  **Weight.** Unchanged KB claims: **79 KB gzipped / 362 KB raw** (80,486 gzip bytes; raw
  370,942 B, 258 B below 362.5 KB; index 76,714 → 76,759 B for `og:locale`). PDF (912,835
  B), llms (16,819 / 261,639), company.json and search-index unchanged.
  **Tests.** meta47 11/11, matrix39 180 checks, sweep 30/30, claims 36/36, csp40 8/8,
  noJS 34/34, reflow45 74/74, html-validate 0, spellcheck 0, audits OK. Live checks in
  `deliverables/v43/verification.txt`.

- **Dead-asset cleanup and cross-origin isolation headers (round 46)**
  **The gap.** The deployed `site/` tree carried files no longer referenced anywhere.
  A reference audit across every HTML page, stylesheet, script, manifest, sitemap, feed,
  search index, llms/company file and `_headers` for every binary under `assets/`,
  `downloads/` and the favicons found **43 orphans totalling 6,032,057 bytes (5.75 MB)**:
  `whiteboard.gif` and `atlas-portal.gif` (1.10 MB + 1.07 MB), ten superseded work JPG
  originals (2.79 MB: `market`, `market2`, `app`, `cleaning`, `cleaning2`, `team`,
  `electrician`, `electrician2`, `plumber`, `furniture`), four old work WebPs + fifteen
  old `rs/work-*` responsive variants (792 KB), `atlas-portal.png` (249 KB), six old
  logos/icons (`arvion-logo-white`, `arvion-mark`, `arvion-mark-white`, old 32/96/favicon
  ICO files, 33 KB), four prism brand files (2.9 KB) and root `favicon.svg` (294 B). The
  build-time references to `prism-a-*` belong to the separate `_factory` gallery/company
  builds and read from `_factory/brand/`, not from `site/assets`.
  **Cleanup.** All 43 were deleted; used work images (`app`, `market2`, `cleaning2`,
  `electrician2`, `furniture`, `plumber`, `team`, `gk-hero`, `bz-hero`, `bz-categories`,
  `pulse` and their `rs/` variants) remain. Deployable tree: **262 files / 19.21 MB →
  219 files / 13.46 MB** (−43 files, −6,032,057 bytes, **−29.9 %**); `assets/` 16.03 →
  10.27 MB; repository working tree correspondingly lighter (history keeps the old blobs).
  Root `favicon.ico` is kept as the conventional browser-default fallback.
  **Guard.** `audit-site.py` now builds a corpus of deployed text (HTML, CSS, JS, JSON,
  XML, TXT, webmanifest, `_headers`, `_redirects`; README excluded because it is not a
  load path) and fails on any unreferenced binary under `assets/`, `downloads/` or root
  favicons. It prints `assets referenced: 166 binary assets`; a temporary
  `assets/img/__orphan_test__.webp` was flagged (`unreferenced asset: ...`) and the tree
  passed again after removal.
  **Isolation and privacy headers.** The `/*` `_headers` block gained
  `Cross-Origin-Embedder-Policy: require-corp`, `Origin-Agent-Cluster: ?1` and
  `X-DNS-Prefetch-Control: off`, alongside the existing CSP, COOP, CORP, HSTS, XFO,
  nosniff, Referrer-Policy, Permissions-Policy and X-Permitted-Cross-Domain-Policies.
  With COOP `same-origin` + COEP `require-corp` on documents and CORP `same-origin`
  configured for every response, pages become **cross-origin isolated** — defence-in-depth
  against Spectre-class cross-origin reads, consistent with the site's zero-third-party
  design. Verified by `isolation46.mjs` (**10/10**; full `_headers` policy injected via
  route, i.e. fresh responses): 7 pages report `crossOriginIsolated` and
  `originAgentCluster` true, `document.fonts` loaded, 0 broken images, 0 CSP violations,
  0 failed requests, only same-origin requests; CSS/JS/poster subresources carry COEP
  `require-corp`, CORP `same-origin`, OAC `?1`, X-DNS `off`. `audit-claims.py` now fails
  if any of the three headers is removed.
  **Live cache nuance (measured).** HTML is `must-revalidate`, so every page response
  carries all 12 fields immediately; `/assets/*` is `immutable` for a year, and copies
  cached before this deploy keep their old header set (at verification the hero poster
  still lacked CORP — cached before round 40 — while CSS/JS carried CORP from cache). This
  does not affect isolation: COEP/OAC/X-DNS are document-scoped and same-origin
  subresources are allowed under COEP `require-corp`; all four tested live pages reported
  `crossOriginIsolated: true` with 0 failed requests, 0 broken images and fonts loaded.
  Aligning legacy immutable cache headers needs a zone-scoped cache purge or versioned
  asset URLs; the Pages deploy token has no zone permission (same limitation as DNS).
  **Machine facts.** llms trust section extended with "Cross-Origin-Embedder-Policy
  require-corp; Origin-Agent-Cluster ?1; X-DNS-Prefetch-Control off." and rebuilt:
  llms.txt **16,819 B** (+96), llms-full.txt **261,639 B** (+96); company.json unchanged
  (38,362 B). Tests that pin llms byte sizes (live40, live43) were updated.
  **Verification.** privacy sweep 30 pages (zero external origins/cookies/storage/errors),
  sweep 30/30, matrix39 180 checks, claims 36/36, csp40 8/8, noJS 34/34, reflow45 74/74,
  CSS validators/ESLint/html-validate/spellcheck 0, audits OK. Live: `live46` **13/13** —
  all 12 header fields present on HTML; all 171 remaining binaries 200 + byte-identical to
  local; 10 sampled deleted orphans 404; all four HTML routes carry COEP/OAC/X-DNS/COOP/
  CORP; live isolation on 4 pages; no failed requests/errors; plus live40/43/37/38/39/
  31/30/45; IndexNow 31 → 200; Lighthouse 98/100/100/100.
  **Weight.** Code weight unchanged at **79 KB gzipped / 362 KB raw** (80,477 gzip bytes;
  raw 370,897 B); HTML (index 76,714 B), sitemap, search-index and PDF (9 pages,
  912,835 B) unchanged. Live checks in `deliverables/v42/verification.txt`.

- **Landscape/zoom overlay fixes: aligned mobile menu, scrollable nav dropdown, viewport-bounded search (round 45)**
  **The gaps found.** (1) `.mobile-menu` hardcoded `top: 66px` while the nav is
  `var(--nav-h)` = 82 px, so the menu's top **16 px sat behind the nav** (first summary top
  76 < nav bottom 82). (2) `.nav-menu` was 394 px tall with `overflow-y: visible`: at
  1280×420 the bottom 43 px were cut off, at 1280×360 103 px, at 1366×300 163 px — the last
  service links were unreachable. (3) `.search-panel`'s `max-height: min(80vh, 640px)`
  ignored the modal's 56 px top padding: at 320×225 it ended at y=236, 11 px off-screen.
  (4) Tab past the mobile menu's CTA left focus on the page behind while the menu stayed
  open. (5) Clicking outside the open mobile menu did not close it.
  **Fixes.** CSS (`styles-v3.css`): menu `top: var(--nav-h)`; `max-height: calc(100vh -
  var(--nav-h))` then `calc(100dvh - var(--nav-h))`; `overscroll-behavior: contain`;
  `padding-bottom: calc(26px + env(safe-area-inset-bottom, 0px))`. Dropdown:
  `max-height: calc(100vh - var(--nav-h) - 20px)` / `calc(100dvh - var(--nav-h) - 20px)`;
  `overflow-y: auto`. Search: `max-height: min(74vh, 640px, 100%)` and
  `min(74dvh, 640px, 100%)`, mobile `min(80vh, 640px, 100%)` / `min(80dvh, 640px, 100%)`.
  JS (`app.js`): the menu closes when focus moves to a control outside it (`focusout` +
  `relatedTarget`) and on any click outside menu + toggle; Escape/return-focus unchanged.
  **Before → after (measured on a clean HEAD copy vs the fixed tree).** Menu top 66 → 82
  (overlap 16 → 0 px; summary top 76 → 92); menu bottom fits at 390×844, 844×390, 568×320
  and 320×225 (max-height 762/308/238/143; content 519; CTA fully visible after scroll at
  522–575 / 310–363 / 240–293 / 145–198). Dropdown bottom at 1280×420: 463 → 387 (viewport
  420), `overflow-y` visible → auto, last link reachable after scroll; also bounded at
  1280×360 (327), 1240×340 (307), 1366×300 (267). Search bottom at 320×225: 236 → 209
  (viewport 225); 568×320: 312 → 304; 1280×300: 278 → 276; all of 1440×900, 844×390,
  640×450, 568×320, 320×225 and 1280×300 now fit with the input visible and results
  scrollable. Tab-out now closes the menu (focus continues to the hero CTA); clicking
  outside closes it; Escape still returns focus to the toggle. Intro curtain already fit
  all low viewports (content + skip hint inside 844×390, 568×320, 320×225).
  **Tests.** New `reflow45.mjs` **74/74**: 30 pages × five constrained viewports (844×390,
  640×450, 568×320, 512×384, 320×225) = 150 page checks with no horizontal overflow and
  nav/toggle inside the viewport; menu alignment/scroll/Tab-out/Escape/outside-click at
  four phone/landscape sizes; dropdown at five desktop heights; search at six viewports
  (fit, results, Tab trap, Escape restore, no errors); intro at three sizes; axe clean with
  the menu open at 844×390 and search results open at 568×320. Regression: matrix39 180
  checks, a11y35 22/22, sweep 30/30, claims 36/36, reduced 30/30, forced 35/35, print
  30/30, search 29/29, csp40 8/8, noJS 34/34, CSS validators/ESLint/html-validate/
  spellcheck 0, audits OK.
  **Weight.** Unchanged at **79 KB gzipped / 362 KB raw** (80,477 gzip bytes; raw 370,897 B,
  303 B below 362.5 KB): fixes add ~955 B CSS + ~430 B JS; 942 B of stale comments were
  trimmed (styles 551 B, app.js 389 B). HTML is untouched (index 76,714 B), llms unchanged
  (16,723 / 261,543), PDF unchanged (912,835 B). Guards added in `audit-claims.py` for the
  overlay tokens, the absence of the old 66 px geometry, the focus/outside-click handlers
  and aria-controls on every page. Live checks in `deliverables/v41/verification.txt`.

- **Strict style-src CSP, zero inline styles and a class-gated no-JS fallback (round 44)**
  **The gap.** The CSP still carried `style-src 'self' 'unsafe-inline'` — the only remaining
  `'unsafe-inline'` in the policy. It was needed by 50 `style` attributes on 8 pages and a
  `<noscript><style>` block on all 30.
  **Inline styles removed.** All 50 attributes were static: 16 chart-bar heights on home
  (`.h18`–`.h92`), 12 clock-window positions (the existing `var(--win-l, 37.5%)` fallback
  covers the default; `.clock.is-home` sets 39.583%), 4 timezone bars (`:nth-child` rules
  in the outsourcing guide), 6 waterfall indents and 6 3D-ring positions (`:nth-of-type`),
  4 margins (`.mt-12`/`mt-14`/`mt-18`) and 2 gold contact links (`.link-gold`). No JS was
  injecting inline styles: `app.js` only uses CSSOM property updates (`el.style.x`,
  `setProperty`), which strict CSP still allows.
  **No-JS fallback without inline CSS.** The 30 `<noscript><style>` blocks are gone. The
  theme-init inline script now adds `class="js"` to `<html>` (new hash
  `8BN5fWf3AUxg++Onu5q4HqU9zWB+iahheL2IHglSLZo=`), and `styles-v3.css` carries the fallback
  as `html:not(.js)` rules for reveal content, the opaque header (both themes) and the
  hidden JS contact form. A class toggle was chosen over `@media (scripting: none)` so it
  works in every browser and keeps exactly two stylesheets + one script file.
  **CSP.** `style-src 'self'`; no `unsafe-inline` and no `unsafe-hashes` anywhere.
  `audit-claims.py` fails if `style-src` differs from `'self'`, if any page regains a
  `style` attribute or `<style>` block, lacks the `js` marker, or loses a fallback rule;
  `audit-site.py` also checks inline styles and the marker per page.
  **Proof of no visual change.** A clean HEAD copy and the working tree were served side by
  side and compared in the same Chromium on the 8 affected pages × 3 modes (desktop dark,
  mobile dark, desktop light) with animations/transitions frozen: 16,315 static elements ×
  41 computed properties + rounded geometry — **0 differences**; 207 targeted records (bar
  heights, clock windows, timezone bars, waterfall margins, ring cards, margins, link
  colours) — **0 differences**; no-JS computed styles and link hover/focus — **0
  differences**. (150 dynamic snapshots excluded from the element diff: the auto-rotating
  ring, live clock hands and pointer follower — unchanged code driven by time/pointer.)
  **CSP enforcement.** `csp40` 8/8: theme-init, intro, theme toggle, five pages and the
  search palette run with 0 `securitypolicyviolation`/console errors; a probe injects a
  `<style>` and sets a `style` attribute — both are blocked with violations raised — while
  `style.width` and `setProperty("--now")` still work. `nojs33` 34/34.
  **Weight.** Unchanged at **79 KB gzipped / 362 KB raw** (80,698 gzip bytes; raw 370,884 B,
  316 B below 362.5 KB): ~1.6 KB of new CSS, index 409 B lighter, site-wide HTML **10,081 B
  lighter**; 674 B of stale verbose comments trimmed. PDF unchanged (912,835 bytes). llms
  trust facts now record `style-src 'self'` (llms.txt 16,723 / llms-full 261,543;
  company.json unchanged). Matrix 180 checks, sweep 30/30, claims 36/36, reduced 30/30,
  forced 35/35, print 30/30, search 29/29, css validators/ESLint/html-validate/spellcheck
  0, audits OK. Live checks in `deliverables/v40/verification.txt`.

- **Print stylesheet, sitemap image coverage and manifest polish (round 43)**
  Printing the site had never been designed: the only print rules hid the search and
  sound controls, so paper output kept the dark theme, the nav, the hero video and 3D
  heading layers — home printed as **20 pages / 31 MB**, and text over media could be
  unreadable. Added a compact `@media print` block to `styles-v3.css`: a light print
  palette (black on white, dark-gold accents), nav/mobile menu/theme/search/sound/skip/
  scroll-cue/ticker/tech-strip/toggles/search modal/hero video+shade+grain+orb+log+stack/
  mover/sample grids/showcase grids/product shots/photo grids/video band/kathmandu/ring/
  marquee/FAQ filters/brief builder/cursor/intro/glows/footer-top/footer-mark hidden,
  `.reveal` forced visible, 3D type flattened (`.t3d-layer` copies and transforms off,
  gradient text set solid), hero single-column, answer boxes/clock band/guide-figure
  captions/time-facts/`.tz-behind` given legible print colours, content images capped at
  70 mm, cards/figures/tables kept from breaking across pages, and a compact footer.
  **FAQ answers:** closed `<details>` cannot be opened by CSS, so `app.js` opens every
  `<details>` on `beforeprint` and on the `print` media query, with a guard that stops
  the FAQ accordion from closing siblings while the printout is prepared. **Results:** a
  30-page Chromium print-emulation audit shows **0 low-contrast text elements, 0 axe
  WCAG 2.2 AA violations and 0 overflow**; print PDFs are home 14 pp / **1.74 MB**,
  brief 11 pp / 277 KB, FAQ 9 pp / 232 KB (all 31 answers printed), why-us 8 pp / 282 KB,
  contact 7 pp / 1.11 MB. **Sitemap:** 19 pages had no image entry; each now carries its
  1200×630 Open Graph image — **29/29 sitemap URLs with images** (39 entries, all files
  exist). **Manifest:** `id: "/"`, `lang: "en"`, `dir: "ltr"`, and `theme_color`/
  `background_color` `#070a12` matching the 30 pages’ `theme-color`. **Audit guards:**
  sitemap image coverage/files and manifest identity in `audit-site.py`; print CSS tokens,
  the print `<details>` handler and manifest values in `audit-claims.py`. **Weight:**
  code is now **79 KB gzipped / 362 KB raw** (80,738 gzip bytes; was 78 KB/358 KB) —
  print support adds ~4 KB raw / ~1 KB gzip; 519 bytes of old comment text were trimmed.
  PDF rebuilt (9 pages, **912,835 bytes**, Tagged, 79 KB/362 KB); why-us (3 mentions),
  README current figures, llms trust facts and measurements updated; llms sizes unchanged.
  Static checks: `csstree-validator` 0 on both stylesheets, ESLint `no-undef` 0, html-
  validate 0. Screen styling was not changed (only `@media print` + comments + the print
  handler), and claims 36/36, csp40 5/5, reduced 30/30, forced-colors 35/35, sweep 30/30
  and search 29/29 were rerun. Live checks in `deliverables/v39/verification.txt`.

- **Dead-CSS removal, static code checks and media-behaviour verification (round 42)**
  Lighthouse had been reporting unused CSS, so the stylesheets were audited against every
  HTML page, app.js and the search index: 26 class names were never used anywhere, giving
  35 fully dead rules plus 5 dead selectors inside grouped rules (cutting 3,615 bytes from the stylesheets: 188,396 → 184,781). Removed:
  the old `page-hero` family, `stage-*` / `step-num` / `step-out` / `process-grid`,
  `hero-stats*`, `service-grid` / `card-media.service-media`, `contact-glow` /
  `contact-actions`, `phone-notch`, `people-grid.solo`, `decor-idx`, `svc-top`,
  `bcard.span-7/8` and the dead `.serif` / `.grad` / `.grad-text` members of shared
  rules (the live `h1 em`, `h1 .gold`, `.svc-k` members stay). Empty media blocks and an
  orphan comment were cleaned; selector spacing kept consistent. Code weight is now
  **78 KB gzipped / 358 KB raw** (79,745 gzip bytes; was 78 KB/361 KB, 80,312). The
  9-page advantage PDF was rebuilt (886,720 bytes; Tagged: yes; says 358 KB, no stale
  361), README current figures, the PDF source and the llms.txt trust facts were updated,
  `site-measurements.json` refreshed and audit-claims passes. **Proof of no visual
  change:** a computed-style snapshot compared 16,183 elements across 8 pages × 3 modes
  before and after; the only differing properties were animation-frame rects (1,414),
  opacity (224), a typing-cursor width (5) and one transitioning border colour (2) —
  zero differences in display, position, fonts, colours, backgrounds, grid/flex, margins,
  padding, borders or sizing. **Static checks:** both stylesheets pass `csstree-validator`
  (0 errors) and `app.js` passes ESLint `eslint:recommended`-style `no-undef` (0 errors,
  exit 0). **E-E-A-T:** people.html already emits 16 `Person` nodes with `jobTitle` and
  `worksFor` in an ItemList — verified, no change needed. **Media claims verified:**
  desktop normal loads/plays the hero film and lazy loops load/play only when scrolled
  into view; desktop Save-Data and reduced-motion fetch 0 mp4s (posters only); mobile
  loads the hero poster only, then plays loops when scrolled into view. Tests: matrix39
  180 checks clean, forced40 35/35, reduced 30/30, sweep 30/30, claims 36/36, csp40 5/5,
  audits OK, html-validate 0; live checks in `deliverables/v38/verification.txt`.

- **Hero-poster LCP preload, security.txt, Devanagari language marking and search coverage (round 41)**
  **LCP preload.** Lighthouse's `lcp-discovery-insight` had been flagging the hero video
  poster as `priorityHinted: false`. Every page now preloads
  `assets/img/hero-poster.webp` with `fetchpriority="high"` in `<head>` (after the font
  preloads). Local Lighthouse (home, mobile throttling): `priorityHinted` false → true,
  the poster request priority Medium → High (one request, no duplicate), LCP 3.4 s →
  3.2 s. The 92-byte line on index keeps raw weight at 361 KB. **security.txt.** Added
  `/security.txt` per RFC 9116 (`Contact: mailto:info@arviontech.net`, `Expires:
  2027-12-31`, `Preferred-Languages: en`, `Canonical:
  https://arviontech.net/.well-known/security.txt`) and a `/.well-known/security.txt
  → /security.txt 200` rewrite in `_redirects`; audit-claims requires the file, its
  fields and the rewrite; the llms.txt trust section points to it (+133 bytes; llms.txt
  16,666, llms-full 261,486). **Language marking.** The six Devanagari product-name
  elements (index ×2, work ×2, both case studies ×1) now carry `lang="ne"` so screen
  readers switch pronunciation; audit-claims fails on any Devanagari text without it.
  **Search coverage.** All 29 indexable pages rank **#1** in the on-site palette for
  their own title query (29/29, no missing results). **Re-verified:** external links
  55/55 and self-canonical URLs 32/32; the 9-page advantage PDF is already Tagged (yes),
  titled and A4 at 887,721 bytes; TLS is Google Trust Services WE1 with separate apex and
  www certificates (valid 30 Nov 2026 → 28 Feb 2027) and TLS 1.2 + TLS 1.3 both work.
  **Owner-side DNS finding (not changed here):** SPF (`include:_spf.mx.cloudflare.net
  ~all`), Cloudflare Email Routing MX and a Google site-verification TXT are present,
  but `_dmarc.arviontech.net` has no TXT record, no DKIM selector was found, and there is
  no CAA record — exact records to add and rollout advice are in
  `deliverables/v37/owner-actions.txt`. Code 78 KB gzipped / 361 KB raw (80,312 gzip
  bytes); PDF 887,721 unchanged. Tests: csp40 5/5, claims 36/36, privacy 30/30, audits
  OK, html-validate 0; live checks in `deliverables/v37/verification.txt`.

- **Hashed-script CSP, extra security headers, forced-colors support and verified facts in llms.txt (round 40)**
  **Security headers.** The Content-Security-Policy no longer allows script
  `'unsafe-inline'`. There are exactly two executable inline scripts in the whole site —
  the theme-init snippet on all 30 pages and the intro-init snippet on index — and both
  are now allowed by SHA-256 hash alongside `script-src 'self'`; JSON-LD blocks are data,
  not scripts. `object-src 'none'` was added, and the site now also sends
  `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`
  and `X-Permitted-Cross-Domain-Policies: none`. Verified under real enforcement with a
  Playwright route that injects the CSP header: saved-light theme restore, the intro
  curtain, theme toggling, five pages and the app.js search palette all load with **0
  `securitypolicyviolation` events and 0 console errors**. `audit-claims.py` now fails if
  script-src regains `unsafe-inline`, loses either hash, or drops `object-src`/COOP/CORP.
  **Forced colors (Windows high contrast).** New `@media (forced-colors: active)` rules:
  decorative hero footage, `.hero-shade`, particles, `.video-band` videos, `.kathmandu`
  video/overlay and the illustrative `.hero-stack` are dropped so copy sits on Canvas;
  hero/band text uses `-webkit-text-fill-color: CanvasText`; gradient text is flattened;
  the hamburger bars use `ButtonText`, carousel dots/chart bars/check bullets use system
  colours; and the two prose links that relied on the gold colour (`career-note`,
  `tz-foot`) are underlined (WCAG 1.4.1). Sweep: 30 desktop + 5 mobile pages in
  forced-colors — 0 non-contrast axe violations (axe's colour-contrast rule is excluded
  because the UA overrides author colours), 0 overflow, hero media hidden, text fills
  equal the forced colour; screenshots reviewed for home, why-us, services, about,
  process, contact-mobile and home-mobile. **GEO / llms.txt.** `build-llms.py` now emits
  a “Trust and verification (verified 29 December 2026)” section in `llms.txt` — the
  180-check accessibility matrix, Lighthouse 100s, the 593-request privacy sweep, security
  headers, 78 KB/361 KB weight, 129 fragment links, 164 JSON-LD nodes, 30/30 social cards,
  spellcheck and the PDFs — so AI assistants can quote verified facts instead of guessing.
  `llms.txt` 16,533 bytes (was 14,527); `llms-full.txt` 261,353 (was 259,346);
  `company.json` unchanged. **Weight and PDF.** Long dash banners inside CSS comments
  were collapsed (4,584 bytes of decoration, no code removed) and the forced-colors block
  added, so the measured code weight fell to **78 KB gzipped / 361 KB raw** (80,284 gzip
  bytes). The 9-page advantage PDF was rebuilt (887,721 bytes; says 361 KB, no stale 364)
  and README current figures updated; `audit-claims.py` passes. Tests: csp40 5/5,
  forced40 35/35, matrix39 180 checks clean, claims 36/36, sweep 30/30, reduced 30/30,
  audits OK, html-validate 0.

- **A true WCAG 2.2 matrix, light-theme/footer/nav fixes and a 30-page spellcheck (round 39)**
  Round 39 re-tested accessibility with a corrected method. The round-35 matrix waited only
  260 ms after `DOMContentLoaded` and did not use the site's `?shot=1` mode, so reveal
  animations were still running when axe evaluated color contrast — axe deferred those
  checks to its `incomplete` bucket (65–76 nodes per page), which is why the light theme
  had looked clean. The new `matrix39.mjs` waits for `load` + 550 ms in shot mode, adds
  WCAG 2.2 AA rules and covers 1440, 390 and 320 px in both themes (180 page checks), a
  text-spacing pass at 1280 px (WCAG 1.4.12, 30 pages) and no-JS (30 pages). It found:
  1. **Light-theme contrast** — `.wf-num` workflow badges were dark `#17120a` on the light
     theme's gold `#855514` = **2.93:1** (6 badges on `/process` at every width). They now
     use white text like `.btn.gold` = **6.35:1**; the same override was applied to the
     mobile-menu CTA and the skip link, which shared the pattern. Verified by direct
     contrast computation and axe.
  2. **WCAG 2.5.8 target size** — every page's footer "Comparison PDF" link was 213×18.8 px
     with 7 px gaps (axe `target-size`). Footer links are now flex targets of at least
     26 px height with 2 px gaps and 26–42 px height (wrapping links taller), passing both
     target size and spacing.
  3. **320 px nav** — the menu button shrank from 42 px to 20 px and its bars extended to
     x=324 on a 320 px viewport (fixed header, so clipped, not scrollable). Below 380 px
     the nav now uses 12 px padding, 6 px gaps, a 28 px logo, 40×40 px theme/search/menu
     controls and `flex: none` on the menu button; at 320 px the button is 40×40 ending at
     x=308, and 360–400 px all fit without shrink.
  The new CSS was compacted and two verbose old section comments trimmed so the measured
  code weight stayed **78 KB gzipped / 364 KB raw** (79,977 gzip bytes); the PDF
  (894,628 bytes) and counts are unchanged. **Spellcheck:** new
  `_factory/scripts/spellcheck-site.py` + `cspell-site.json` extract visible text from all
  30 pages and run cspell 8.19.4 in en-GB with an 85-word allowlist of brands, people,
  place names and product names: 30 pages, 292,909 characters, **0 unknown words**; the
  only cspell flags were proper nouns/Nepali terms, and visible copy is consistently
  British English (`organisation`, `prioritise`, `colour`, `programme`; `Organization` and
  `knowsAbout` "optimisation" are schema values only). **Correction:** the round-35
  light-theme matrix claim was inconclusive for color contrast; the true rerun is
  matrix39, and the why-us "150 page checks" evidence (120 cross-mode + 30 reduced) is now
  genuinely backed by the 180-check matrix + 30 reduced + 30 text-spacing passes. Tests:
  matrix39 clean (0 axe, 0 overflow, 0 spacing, 0 no-JS), claims 36/36, a11y 22/22, nojs
  33/33, reduced 30/30, sweep 30/30, nav 10/10, CLS 0.0000, audits OK, html-validate 0.

- **Lighthouse audit, image dimensions, OG-card gates and a no-JS contact/header fix (round 38)**
  An independent Lighthouse 13.9.1 audit ran over eight mobile pages (home, why-us,
  services, work, the brief guide, FAQ, contact, a case study) and three desktop pages
  (home, why-us, brief guide). Accessibility and SEO scored 100 on all 11 runs;
  Performance scored 98–100 (desktop runs 100/100/100; home mobile 99; LCP 2.0–2.2 s,
  CLS 0, TBT 10–160 ms on a shared host at load ~8.6); Best Practices was 100 on 10 of
  11. The contact page scored 77 because Chrome flagged the form's
  `action="mailto:info@arviontech.net"` as an insecure request / mixed-content issue —
  and that no-JS fallback also conflicted with the site's CSP `form-action 'self'`. The
  form is now purely JS-driven (behavior unchanged): with JavaScript off, a styled card
  replaces it with a pre-filled `mailto:` link (subject "Software project brief", brief
  headings) and the direct inbox address; Lighthouse on contact is now 100/100/100 locally,
  and live post-fix runs score contact 99/100/100/100, home mobile 99/100/100/100, work
  mobile 98/100/100/100, and home + brief desktop 100 on all four categories, with
  `unsized-images` cleared on every post-fix run.
  Lighthouse's `unsized-images` finding was fixed by adding intrinsic `width`/`height`
  to 34 content images (17 files: 1600×900, 1440×900, 1400×875, 1400×603, 1400×321)
  across index, work, about, services, contact and both case studies — CSS containers
  already fixed the layout, so CLS stays 0. A JS-off screenshot also caught the fixed
  `.nav` staying transparent (JS normally adds `.solid` after 20 px): the shared
  `<noscript>` CSS now gives the header an opaque background in both themes. `audit-site.py`
  now enforces Open Graph/Twitter completeness on all 30 pages (local 1200×630 card
  images, `og:url` = canonical, `twitter:image` = `og:image`), explicit width/height/alt
  on all 252 content images, and unique titles/descriptions. Live URL checks: all 29
  pages' `.html` and trailing-slash forms 308 to the clean canonical URL; `/index.html`
  308 → `/`; `/404.html` 308 → `/404`; `/404` and unknown paths serve the custom 404
  page with `noindex, follow`; `/ABOUT` and `/feed.xml/` 404. Internal link graph: all 28
  non-home indexable pages are one click from home, every indexable page has 29 distinct
  inlinks, no orphans except 404; 0 doubled-word issues. Code 78 KB gzipped / 364 KB raw
  (79,919 gzip bytes); PDF 894,628 unchanged; llms-full 259,346 unchanged; counts
  unchanged. Tests: Lighthouse 11-run baseline + 5 post-fix runs, nojs33 33/33,
  claims 36/36, anchors 9/9, nav 10/10, sweep 30/30, reduced 30/30, CLS 0.0000,
  audits OK, html-validate 0.

- **HSTS, fragment-link integrity, site-wide privacy sweep and reduced-motion fixes (round 37)**
  `_headers` now sends `Strict-Transport-Security: max-age=31536000; includeSubDomains`
  on every response (plain `http://` already 301s to HTTPS; `audit-claims.py` fails if the
  header is removed). `audit-site.py` now verifies internal fragment links: 129 links
  across the site, including cross-page `page#fragment` and same-site absolute forms, all
  resolve to real ids; it also accepts `--root` to audit fetched live HTML. A new
  site-wide network sweep (`privacy37.mjs`) loaded all 30 pages, scrolled each to the
  bottom and recorded 593 requests: 0 external origins, 0 cookies, 0 `Set-Cookie` headers,
  no localStorage keys, 0 console errors and 0 page errors — "zero third-party requests"
  is now verified on every page, not just the four measured ones. A new reduced-motion
  sweep (`reduced37.mjs`) loaded all 30 pages with `prefers-reduced-motion: reduce`: axe
  clean, no overflow, no hidden reveal blocks, no playing video, ticker/tech/wall pause
  toggles hidden and no running infinite CSS animations — it caught the last two (the
  log `.blink` cursor on about/index and the index scroll cue), which are now stopped
  under reduced motion in `styles-v3.css` (the hero "Play demo" toggle remains as a
  user-initiated affordance). The why-us Accessibility card now publishes the full
  evidence: 150 axe page checks (120 cross-mode + 30 reduced-motion), no-JS readability,
  and zero third-party requests / cookies / local storage on all 30 pages. Code weight is
  unchanged at 78 KB gzipped (364 KB raw; 79,778 gzip bytes); the 9-page PDF (894,628
  bytes) is unchanged; counts unchanged (30 HTML / 29 indexable / 130 FAQ anchors / 237
  search items / 138 answers). Tests: privacy 30/30 (593 requests), reduced-motion 30/30,
  brief 53/53, nojs 32/32, nav 10/10, claims 36/36, sweep 30/30, audits OK,
  html-validate 0; live checks in `deliverables/v33/verification.txt`.

- **JSON-LD integrity audit, external link health and two schema fixes (round 36)**
  new `_factory/scripts/audit-schema.py` validates the graph on all 30 pages: exactly one
  organisation, WebSite and WebPage per page; `@id` references resolve; WebPage/Article/
  HowTo URLs agree with the canonical; breadcrumbs are sequential, start at Home and end
  at the canonical; FAQPage questions map to static `faq-<slug>` anchors; HowTo steps are
  sequential; Article/VideoObject media resolve to local files; the guides CollectionPage
  `hasPart` resolves; speakable selectors exist; internal schema URLs resolve and no
  `.html` or `http://` URLs appear. `--root` validates fetched live HTML. It found and
  fixed two real gaps: three older guide Articles (choosing, cost, payments) lacked
  `about`/`isPartOf` — `geo-schema.py` now fills both on every Article — and 404's
  WebSite/WebPage referenced an organisation node the page did not define; 404 now
  carries the ProfessionalService node, so all 30 pages have a self-contained graph.
  Re-running geo-schema also normalised the JSON-LD block to the end of `<head>` after
  the RSS/no-script links. Result: “schema OK: 30 pages, 164 JSON-LD nodes,
  ids/refs/canonicals/breadcrumbs/FAQ anchors/HowTo/images/selectors/URLs consistent”.
  External link health was audited too: 55 unique external URLs (42 project demos, Labs
  case pages/demos, GitHub) and 32 self-canonical URLs all respond 200/3xx. Code weight
  remains 78 KB gzipped (364 KB raw; 79,673 gzip bytes); the 9-page PDF (894,628 bytes)
  is unchanged; counts are unchanged (237 search items / 138 answers). Tests:
  audit-schema OK, external links 55/55 + 32/32, nav 10/10, anchors 9/9, brief 53/53,
  nojs 32/32, sweep 30/30, audits OK, html-validate 0.

- **Focusable skip-link target, keyboard/nav audit, cross-mode axe matrix and published accessibility evidence (round 35)**
  every page's `<main id="main">` now carries `tabindex="-1"`, so activating the skip
  link moves focus onto the main landmark (previously `document.activeElement` stayed on
  `<body>`); CSS removes a focus ring around the non-interactive landmark, and the audit
  requires the target and skip link on all 30 pages. `a11y35.mjs` (22/22) verifies the
  skip link on index, why-us, contact and the brief guide (first Tab visible, Enter lands
  focus on `<main>`, next Tab stays in main), keyboard opening/tab-through/closing of the
  Resources dropdown with `aria-expanded`, mobile menu Escape returning focus to the
  toggle, and the keyboard theme toggle. `matrix35.mjs` ran axe on all 30 pages at 1440
  and 390 px in both dark and light themes (120 page checks) plus a no-JS pass over all
  30 pages: zero violations, zero overflow, zero hidden reveal blocks. why-us now
  publishes that evidence: “Axe-core is clean on all 30 pages at 1440 and 390 px in both
  themes (120 page checks), and every page is readable with JavaScript off.”
  **Round-39 correction:** the light-theme runs (and color-contrast generally) were
  inconclusive because the pages were still animating in; axe deferred contrast to
  `incomplete`. Round 39 reran the matrix in shot mode (180 checks, WCAG 2.2 AA), fixed
  the light-theme contrast, footer target-size and 320 px nav issues it exposed, and the
  published why-us claim is now genuinely backed (see round 39). Code weight
  is unchanged at 78 KB gzipped (364 KB raw; 79,678 gzip bytes); the 9-page PDF
  (894,628 bytes) is unchanged; llms-full.txt 259,237 bytes; search-index.json 213,113
  bytes; company.json 38,362 bytes. Tests: a11y35 22/22, matrix35 clean, brief 53/53,
  claims/axe 36/36, nav 10/10, anchors 9/9, nojs33 32/32, cluster34 28/28, sweep 30/30,
  audits OK, html-validate 0.

- **Topic-cluster guide bands on every service page and a company.json feed (round 34)**
  all nine service pages (`/services` and the eight landing pages) now end with a “Keep
  reading” band of three guide cards: the project-brief guide plus the relevant topic guide
  (choosing and cost; payments; AI; outsourcing; cloud/outsourcing). The guides are now
  linked inside `<main>` on the commercial pages rather than only via nav and footer;
  `audit-claims.py` and `nojs33.mjs` require the brief-guide link on all 16 contextual
  pages (five guides, FAQ, contact, services, eight landing pages), and nojs33 also loads
  `/services` and `/web-development-kathmandu` with JavaScript disabled. `company.json`
  gained `"feed": "https://arviontech.net/feed.xml"` (audit-checked). Counts are unchanged
  (30 HTML / 29 indexable; 237 search items / 138 answers); code weight is unchanged at
  78 KB gzipped (364 KB raw) and the 9-page PDF (894,628 bytes) is unchanged;
  llms-full.txt 259,056 bytes; search-index.json 208.1 KB (213,113 bytes); company.json
  38,362 bytes. Tests: cluster34 28/28, nojs33 32/32, brief 53/53, claims/axe 36/36, nav
  10/10, anchors 9/9, sweep 30/30, search brief suite, audits OK, html-validate 0.

- **No-JS readability on every page, feed autodiscovery everywhere and contextual brief links (round 33)**
  all 30 HTML pages now carry a `<noscript><style>.reveal{opacity:1!important;transform:none!important}</style></noscript>`
  rule, so every animated-in section is readable with JavaScript off — making the
  robots.txt statement (“no JavaScript is needed to read any page”) true site-wide; with
  JS on the rule is ignored and reveal animations still run. All 30 pages also advertise
  `/feed.xml` via `application/rss+xml` (previously 8). `add-head-links.py` adds both
  idempotently and is in the build list. Contextual links to the project-brief guide and
  builder were added inside `<main>` on the other five guides (Keep reading cards; new
  Keep reading bands on the cost and payments guides), the FAQ page and the contact form
  note, so the brief guide is no longer discoverable only through nav, footer and hub.
  `audit-claims.py` now requires the no-JS rule and feed link on every page and a
  main-body brief link on those seven pages. Code weight 78 KB gzipped (364 KB raw);
  advantage PDF rebuilt at 9 pages (894,628 bytes); llms-full.txt 253,442 bytes;
  search-index.json 212,370 bytes (237 items / 138 answers). Tests: nojs33 21/21, brief
  53/53, claims/axe 36/36, nav 10/10, anchors 9/9, motion32 25/25, motion 77/77, search,
  sweep 30/30, audits OK, html-validate 0.

- **Ticker and technology-strip pause controls, sample disclosure and schema/aria polish (round 32)**
  the homepage ticker and technology strip now have local Pause/Play controls
  (`data-ticker-toggle`, `data-tech-toggle`): rendered `hidden` until app.js wires them,
  absolutely positioned at the right edge so revealing them causes no layout shift, and
  toggling `is-paused` pauses only that strip; hover still pauses both strips, reduced
  motion hides the controls and disables the animation, and no-JS shows no dead buttons.
  The technology strip's duplicated loop spans are cloned with `aria-hidden="true"` so a
  screen reader hears each technology once; the ticker control sits outside the ticker's
  `aria-hidden` wrapper. The theme toggle no longer mixes a changing label with
  `aria-pressed` (dynamic label only). PAN is now published as schema.org `taxID` rather
  than `vatID` on all 29 pages with organisation schema. The measurement record states its
  sample explicitly — four representative pages (home, work, why-us, contact) — in
  why-us, the PDF lede, README, `measure-site.mjs` and both `site-measurements.json`
  copies; no re-measure was taken while the shared host was under load. Code weight 78 KB
  gzipped (363 KB raw); advantage PDF rebuilt at 9 pages (909,965 bytes); llms-full.txt
  251,702 bytes; site-measurements.json 3,950 bytes. Tests: motion32 25/25 (controls,
  hover, clones, theme, reduced motion, no-JS, mobile, axe), home CLS 0.0000 with
  scrollbars, brief 53/53, claims/axe 36/36, nav 10/10, anchors 9/9, search a11y 13/13,
  search suites, sweep 30/30, motion 77/77, audits OK, html-validate 0.

- **Static FAQ anchors, accessible search, guides RSS and internal-doc hardening (round 31)**
  every one of the 130 FAQ details now carries a static `id="faq-<slug>"` written by
  `_factory/scripts/add-faq-ids.py`; app.js keeps an existing id, so the 110 FAQ URLs in
  `search-index.json` and the 29 in `company.json` resolve without JavaScript. The search
  palette now exposes a combobox: the input has `role="combobox"`,
  `aria-autocomplete="list"`, `aria-expanded`, `aria-haspopup="listbox"` and
  `aria-controls`; the results container becomes `role="listbox"` only when results
  render; each result is `role="option"` with an id, `aria-selected` and `tabindex="-1"`;
  `aria-activedescendant` tracks the active option, ArrowUp/Down move it and announce
  “Result n of m: …” in a second sr-only live region, Enter opens it, options keep their
  visible text as the accessible name, and idle/empty/error/close reset the state
  (`searcha11y31.mjs` 13/13, axe clean with the palette open at 1440 and 390). `/feed.xml`
  is an RSS 2.0 feed of the six guides (3,936 bytes) built from each page's own title,
  description and Article dates by `_factory/scripts/build-feed.py`, with discovery links
  on the home page, guides hub and every guide, a note in llms.txt and revalidation in
  `_headers`. Internal repo docs are no longer public site content: the stale
  `seo-checklist.md` moved to `_factory/docs/seo-checklist-retired.md`, `_redirects`
  sends `/README.md` and `/seo-checklist.md` home, `_headers` sends
  `X-Robots-Tag: noindex, nofollow`, and all 20 crawler groups in `robots.txt` disallow
  both. Code weight 77 KB gzipped (361 KB raw); advantage PDF rebuilt at 9 pages
  (873,354 bytes); llms.txt 14,527 bytes; llms-full.txt 251,625 bytes. A fresh live
  re-measure on 29 Dec (host load average ~9 from the desktop and the harness itself) was
  discarded: one run per page spiked (home 1.84 s, why-us 1.46 s) with CLS on the slow
  runs, while home transfer stayed 1,244 KB. The clean 28 Dec record (home 1.00 s, work
  0.93 s, why us 0.91 s, contact 0.95 s, CLS 0.0000, home without video 526 KB) remains
  the published measurement, with code weight refreshed to 77/361 KB. Tests: anchors/feed
  9/9, search a11y 13/13, search suites + deep link, brief 53/53, claims/axe 36/36, nav
  10/10, sweep 30/30, motion 77/77, audits OK, html-validate 0.

- **Project-brief guide and in-browser brief builder (round 30)** a sixth guide
  (`/how-to-write-a-software-project-brief`): the nine parts of a one-page software
  project brief, a fictional worked example, six common mistakes, a static copyable
  template and an interactive builder that runs entirely in the browser (build, load
  example, live update as you type, copy, `mailto:` hand-off, clear; nothing stored or
  sent). The builder's example data is passed on a `data-example` attribute so the static
  example, the form and the output cannot drift; the JS-only block is `data-llms="skip"`;
  a `<noscript><style>` in the head reveals animated content when JS is off, and the
  static template works without JS. JSON-LD: Article + FAQPage (9) + HowTo (9 steps) +
  BreadcrumbList, with ProfessionalService/WebSite/WebPage from the shared pipeline; new
  share card `assets/img/og/guide-brief.jpg`; nav, mobile menu, footer, guides hub (now
  six guides), sitemap (29 URLs), llms.txt/company.json/search index and the home ticker
  updated. HTML is now 30 files (29 indexable + 404); Quick answers 29; search index 237
  items / 138 answers (207.3 KB); llms.txt 14,460 bytes; company.json 38,317 bytes;
  llms-full.txt 251,558 bytes. Code weight 74→77 KB gzipped (358 KB raw); advantage PDF
  rebuilt at 9 pages with the new count and weight. Re-measured live on 28 Dec 2026 after
  the build: home 1.00 s / 0.0000 / 22 requests / 1.2 MB; work 0.93 s / 0.0000 / 23 /
  1.1 MB; why us 0.91 s / 0.0000 / 19 / 1.0 MB; contact 0.95 s / 0.0000 / 19 / 1.0 MB;
  home without hero 526 KB (1,244 KB transfer − 718 KB); zero third-party. Every guide Article now carries its
  share image and the guides CollectionPage lists all six in `hasPart`; the payments
  guide's heading said seven items against eight cards and was corrected to eight in the
  page, the hub and the FAQ card. `audit-claims.py` now also checks the guide list
  and count words, Article image/FAQPage on every guide, the brief guide's 9-step HowTo
  and 9 FAQs, the CollectionPage list, and the builder's presence.

- **Zero layout shift and font/header stability** `html { scrollbar-gutter: stable; }` keeps
  the first-visit intro from shifting the page when the scrollbar returns (0.0059 → 0);
  the header's search and sound buttons are rendered `data-pending` (reserved, invisible,
  `aria-hidden`, `tabindex="-1"`) and revealed by JS so the nav no longer jumps 158 px;
  Poppins-500, Poppins-700 and Instrument Serif Regular were added to the preloads on all
  29 pages; the above-fold `ch` caps on the hero H1/lede and 3D title became their em
  equivalents (15.5em / 9.69em / 11em / 34em / 36.6em), so the first paint uses the same
  measure as the loaded Poppins/Inter. `measure-site.mjs` now discards a warm-up run per
  page and documents the idle-machine requirement (cold first runs had produced a 1.87 s
  outlier). Re-measured live 28 Dec 2026: home 1.02 s / 0.0000 / 22 requests / 1.2 MB; work
  0.96 s / 0.0000 / 23 / 1.1 MB; why us 0.95 s / 0.0000 / 19 / 1.0 MB; contact 0.94 s /
  0.0000 / 19 / 1.0 MB; zero third-party; code 74 KB gzipped (346 KB raw); hero 718 KB;
  home without it 523 KB. Advantage PDF rebuilt (9 pages, new numbers, craft page trimmed
  to fit); `audit-claims.py` now also checks PDF page counts (9 + 6) and README's code
  weight and home-without-video figures.

- **Claims truth pass, live measurements and video loading** every number the site publishes
  now matches a recorded measurement or a checked fact. Stale claims fixed: guides FAQ count
  25→29; why-us page count 24→28; code weight 41→73 KB; stylesheet count 1→2 and one script
  file; the old "fourteen" wording → 28 pages sharing the synced shell; homepage product
  status → in the works / BUILDING / the products we are building / products we own and
  build (both products are launching / pre-launch); about's November note and the why-us
  measurement table → the 28 Dec figures; README page count 25→28. New
  `_factory/scripts/measure-site.mjs` records three fresh-profile runs per page over the
  live site and writes `_factory/docs/site-measurements.json` + public
  `site/site-measurements.json` (linked from why-us): 28 Dec 2026 — home 0.98 s / 0.0085 /
  22 requests / 1.2 MB, work 0.86 s / 0.0047 / 23 / 1.1 MB, why us 0.88 s / 0.0095 / 19 /
  1.0 MB, contact 0.88 s / 0.0045 / 19 / 1.0 MB; zero third-party; code 73 KB gzipped
  (345 KB raw); hero video 718 KB; home without it 522 KB. Background loops now
  `preload="none"` and lazy; reduced motion and Save-Data fetch none of them; `/why-us` no
  longer loads 152 KB of `ring.mp4` at page load (`ring.mp4` is referenced only in the
  media note). `audit-claims.py` extended to check count claims, product-status phrases,
  code-weight freshness, every measurement quoted on the site/README/PDFs, and both PDFs'
  text. Both PDFs rebuilt on 28 Dec (advantage 9 pages with current numbers; competitor
  6-page snapshot corrected and pointed at current data) and moved from `/assets/` to
  `/downloads/` because `/assets/*` is immutable for a year — the edge had kept serving the
  30 Nov PDFs at the old URLs. Footer and why-us links, the builder, the audit and
  `_headers` (`/downloads/*` revalidates) were updated; `/assets` files that change need a
  new filename. The two superseded `/assets/*.pdf` URLs stay cached at the edge until their
  immutable TTL expires; they are unlinked (footer and why-us use `/downloads/`),
  `_redirects` forwards them for uncached edges, and the available token cannot purge the
  zone.

- **Motion controls and touch previews** every auto-moving element now has a visible brake,
  and hover-only demo previews have a tap/keyboard path. `/work`: Pause/Play for the
  auto-advancing demo (starts paused under reduced motion, pauses on hover/focus/offscreen,
  `aria-current="step"`); Pause rotation for the 3D ring, whose hint/tabindex/interactive
  aria-label/copy only appear when the ring is live (static copy on mobile, reduced motion
  and no-JS); ring drag fixed (non-draggable images, `dragstart` prevented, user-select
  none — a 90 px drag now turns 28.8°). `/work` and home sample cards are rebuilt as a link
  plus a Preview/Pause button shown on touch and under reduced motion; sample copy adapts
  ("Hover or focus…", "Tap Preview…", "Press Preview…"). Home project wall gets Pause
  wall/Play wall and device-aware copy. Count-up stats respect reduced motion. All new
  controls are progressive enhancement (hidden until JS) and marked `data-llms="skip"`;
  `build-search-index.py` strips skipped elements (depth-aware) so no UI words leak into
  machine files. **Fixes:** `faq.html` description 170 → 157 chars so `audit-site.py` passes
  again; `build-faq-page.py` carries a do-not-rerun note. Sizes: llms.txt 14,198; company.json
  37,354; llms-full 234,336; search-index 226 items / 128 answers / 193.7 KB. Tests: 77
  motion checks, full sweep 29/29, axe clean (desktop/mobile/reduced/light), search
  regressions, html-validate 0.

- **Agent fact pack and claims audit** `company.json` becomes the machine entry point:
  `sameAs`, `answers {faqs: 29, quickAnswers: 28}`, a 28-page `pageIndex`, all 29 FAQ
  answers, all 28 Quick answers with URLs, `sitemap` and `citationFormat` (37,367 bytes /
  9.1 KB gzip). `llms.txt` answers grow 8 → 14 (project duration, international clients,
  Kathmandu time, Nepal time zone, AI hallucination controls, taking over a codebase);
  `llms-full.txt` 234,476 bytes. Press-kit AI fact sheet gains a **Machine-readable** row.
  New `_factory/scripts/audit-claims.py` verifies page/FAQ/Quick-answer counts, one inbox,
  registration/PAN, product status, UTC+5:45 facts, stale markers and placeholder leaks
  across HTML, sitemap, llms.txt, llms-full.txt, company.json and README. Also fixes the
  `/time-in-kathmandu` `og:image:alt`/`twitter:image:alt` (was the guides card text).

- **Time-in-Kathmandu reference page** new `/time-in-kathmandu` (28th sitemap URL): a live
  hero clock for Kathmandu with date, standard-day state, visitor time and relation; UTC+5:45
  facts; a December/July offset table for nine places; eight UTC conversions and a
  Kathmandu-day bar; the six-city clock band; five FAQs (DST, hours ahead, India, UTC
  conversion, best time to call) with `FAQPage`; Quick answer, cite card, share card, and
  Resources/footer/contact/FAQ/press-kit links. Search: 226 entries / 128 answers, with a
  +80 exact-phrase bonus for 3+ word queries; "what time is it in kathmandu" → FAQ answer,
  "kathmandu time now" → the new Quick answer, "kathmandu time" → the page. **Fixes:** split
  heroes on about/services/work/time-in-kathmandu now collapse at ≤1000 px (copy 204 → 347
  px at 390); mobile offset table fits without a sideways scroll; table regions on the new
  page and why-us are keyboard-focusable; FAQ nav count corrected to 29. llms-full 231,917
  bytes; company.json pages 28; press kit "28 pages".

- **Time-zone answers in the FAQ hub** two new FAQs — "What time is it in Kathmandu, Nepal?"
  (UTC+5:45 all year, NPT, no daylight saving, winter/summer offsets to London, New York,
  Helsinki and Sydney, live clocks link) and "What time zone is Nepal in?" (one zone, NPT,
  always 5 h 45 m ahead of UTC). FAQPage and the visible page now have 29 questions in the
  same order; hero meta and Quick answer say 29; meta description/keywords cover time
  zones. A new `ANSWER_KEYWORDS` map in `build-search-index.py` maps variants
  ("kathmandu time now", "nepal time now", "current time in nepal", "nepal time zone",
  "nepal utc offset") to the two answers, so search returns factual Direct answers where
  "current time in nepal" previously had no results. Search index: 219 entries / 122
  answers; llms-full 223,486 bytes.

- **Calendar holds and the time-zone fact sheet** choosing a weekday window on `/contact`
  now offers "Add to calendar (.ics)" — a client-side RFC 5545 file: UTC event, deterministic
  UID, folded description (absolute local date, both spans, the visitor's zone, "This is a
  request, not a confirmed booking…"), `STATUS:TENTATIVE`, `TRANSP:TRANSPARENT`, named in
  the visitor's local time; request cards get no calendar action. The press kit AI fact
  sheet gains **Time zone** and **Call windows** rows; `company.json` gains `timeZone`
  (Asia/Kathmandu, +05:45, no DST, standard day 09:30–18:30), `scheduling` and
  `regionalLeads`; `llms.txt` notes the UTC+5:45 facts; `llms-full.txt` now formats
  `<dt>/<dd>` as `**Term** — definition`. Contact keywords add add-to-calendar terms; 51
  ICS checks pass, including `ical.js` parsing and a production-CSP download.

- **Call-window planner on /contact** the clock band now ends with "Plan a call": the
  next three 30-minute weekday windows inside both the Kathmandu 09:30–18:30 day and the
  visitor's 09:00–18:00 day, at least two hours ahead, labelled in local time and the
  Kathmandu equivalent. Clicking a window writes it into the brief's message field (with a
  blank line for typing), switching slots replaces only the inserted line, and clicking
  again removes it; a `role="status"` line confirms. Zones with no standard-day overlap
  (New York) or under 30 minutes (Honolulu, 15 m) get an "Ask for a window" card that
  inserts an edge-of-day request naming their zone and offset. The overlap arithmetic now
  normalizes the shifted Kathmandu window so far-west zones report the right overlap
  (Honolulu 17:45–18:00, 15 m; previously zero). Contact keywords add book/schedule/call
  window terms; 42 planner checks and the 55 clock checks pass; axe clean in all states.

- **Live clocks on /contact** new `#time-zones` section: six live clocks (Kathmandu, the
  visitor and the four regional-lead cities) with DST-aware UTC offsets, shaded local
  working windows and live day markers; an inside/outside status for the 09:30–18:30
  Kathmandu window; and a computed "your day, our day" overlap in the visitor's own time
  (London 3 h 45 m, Sydney 3 h 15 m, Helsinki 5 h 45 m, New York none — matching the guide's
  figure). The outsourcing guide's overlap section gained `id="overlap"` and the two pages
  link to each other; contact search keywords cover Kathmandu time queries. Dynamic dials
  are excluded from `llms-full.txt` via `data-llms="skip"`; `geo-schema.py` JSON-LD
  placement is now idempotent (23 accumulated blank lines removed from each page).

- **Quick answers in search** all 26 page Quick answer bands are indexed as answers too
  (full text, source name, deep link to `#quick-answer-<slug>`); question chips now mix FAQ,
  Quick-answer and guide answers, and the in-page hash handler aligns the band under the
  header.

- **Direct answers in search** question-shaped queries now lift the matching FAQ answer
  into an expanded "Direct answer" card (full answer, highlights, source line) and the idle
  chips are real buyer questions; index carries full answer text + source names. Enter opens
  the deep-linked FAQ answer.

- **IT outsourcing guide** a fifth guide (`/it-outsourcing-nepal`): three engagement models,
  a drawn time-zone overlap figure (Sydney, London, Helsinki, New York against a Kathmandu
  day), the contract clauses, the first 30 days and eight vendor questions — with
  Article/FAQPage schema, its own share card and hub/nav/sitemap/LLM/search entries. The
  time-zone FAQ copy on the choosing guide and outsourcing page was corrected (direction
  was wrong: Europe is our afternoon, Australia our morning, New York 10 h 45 m behind).

- **AI buyer's guide** a fourth guide (`/ai-features-guide-nepal`): where AI pays, where
  it does not, five numbers to measure, a two-week proof, what to settle before signing and
  eight questions for a vendor — with Article/FAQPage schema, its own share card, search,
  hub and nav entries. Search now handles natural-language queries (enriched page keywords,
  plural matching, closest-match fallback) and BreadcrumbList schema mirrors the visible
  crumb trail with clean URLs.

- **Share cards** a dedicated 1200×630 social card for every indexable page (14 new cards
  rendered from the site's own fonts and lockup by `build-og-cards.mjs`) plus complete
  `og:image` / `twitter:image` metadata — width, height and alt text on all 26 pages.

- **Ambient sound** an optional, off-by-default WebAudio bed (Dsus2 pad, generated reverb
  and air — no audio files) with a header speaker and a footer equalizer toggle; remembered in
  `localStorage["arvion-sound"]` and started on the first gesture of the next page. Moving
  `app.js` after the footer on 14 pages fixed the footer wordmark animation there too. Nav
  breakpoints widened (full links ≥1240 px, Ctrl K hint ≥1360 px, header sound ≥640 px).

- **Search** a dependency-free ⌘K / Ctrl K palette on every page, built from
  `search-index.json` (25 pages, 9 services, 84 answers, 42 projects, 18 people) with
  keyboard navigation, highlighting, deep links into FAQ answers and people, and idle /
  empty / error states. Nav breakpoints cleaned up so the button and CTA fit from 390 px
  up; Ghar Ko Sathi dropdown copy fixed; FAQ page now highlights Resources.

- **Build wall** a two-row animated wall of all 42 open-source project names on the homepage
  (between the measured bento and the services index), paused on hover with a static wrapped
  fallback for no-JS and reduced motion; the section rail labels now reveal on rail hover so
  they cannot overlap wide copy. Full-site axe sweep across all 26 pages: 0 violations,
  0 px overflow, 0 JS errors.

- **Landing-page figures** the same captioned photo band on all eight service landing pages.

- **Guide reading experience** a captioned figure band on each guide, a right-side section
  rail with active-section tracking on pages with 3+ section heads, and `timeRequired` in the
  Article schema.

- **Transition polish** branded page-transition veil between internal pages, cursor labels on
  work cards ("View" / "Demo"), and an intro skip hint.

- **Service index** sticky nine-service list + large image panels on the homepage; deep-link
  `#svc-*` ids on the /services detail cards.

- **Homepage v4** manifesto band with word-by-word scroll reveal, a 6-card "Selected work"
  gallery (2 own products + 4 open-source builds with hover-video previews and spotlight
  hover), and browser-framed product screenshots replacing the clipped phone mockups.

- **Query-driven pass (28 Dec 2026)** titles/meta aligned to Search Console queries for the
  AI, outsourcing and mobile pages and the home page; one new FAQ (+ FAQPage) on each; a
  machine-readable `company.json` fact sheet linked from the press kit, `llms.txt` and every
  page head.
- **Search Console (28 Dec 2026)** all 24 sitemap URLs are indexed; 16 "page with redirect"
  are the `.html` variants; sitemap Success; 28 days: 8 clicks, 623 impressions, 1.3% CTR,
  average position 17. Labs property was at 1 indexed page; indexing was requested for the
  16 top-level Labs pages (6 now report "URL is on Google").
- **HTML hygiene** removed duplicate `</body></html>` before the footer on 13 generated pages,
  added the missing `#services` anchor, `type="button"` on mover-step buttons and `type` on two
  contact inputs; `html-validate` (recommended preset) now exits 0 on all 25 pages and an anchor
  audit reports 0 dead fragments.
- **GEO layer** `robots.txt` AI crawler rules, `llms.txt` + `llms-full.txt`, Quick answer bands on
  the homepage, 8 service pages, 3 guides and 4 company pages, "Cite this page" cards with copy
  buttons, an AI fact sheet on the press kit, and schema upgrades (WebPage nodes, HowTo on
  /process, Person list on /people, Article author/wordCount, speakable selectors). No
  third-party requests added.

- **v3 redesign** New design layer (`styles-v3.css`), rebuilt nav (Services / Resources
  dropdowns), giant footer wordmark, intro curtain, ticker, bento metrics grid, split FAQ,
  3D extruded hero headline with pointer tilt, 3D type dial in every CTA band, serif
  accent words on every h1 and section h2. Fixed the homepage "Start here" card that had a
  piled-up footer link list inside it, and corrected the People page advisor count to 7.
  All 24 sitemap URLs, canonicals, JSON-LD, titles and descriptions unchanged.

- **Round 9** Samjhana Gharti Magar is shown as an intern who joined the team. The platform
  list grew to twelve, including Firebase, Vercel, AWS, Docker and Kubernetes, Terraform,
  Supabase and Redis, with the crypto rails still excluded. A new measured competitor PDF
  compares nine studios (Nepal, Australia, global) on paint, requests, scripts and third-party
  requests, including the numbers that do not flatter us.

- **Round 8** Every text-only card row now carries a photograph (home services, deliverables,
  the four habits, the three engagement models, the contact steps), and the process page is a
  visual **waterfall**: six stages cascading with a photo, a number, the deliverable and a
  duration each. The build script was lost to a bad edit while making this change, so the HTML
  is now the source and a small `sync-shared.mjs` keeps the nav and footer in one place.
- **Round 7** Accessibility: footer labels are no longer headings (removes the only heading
  skips), theme icons hidden from screen readers, Escape closes the mobile menu and returns
  focus, form fields get a visible focus ring.
- **Round 6** Copy audit: "two products in production" corrected to "products of ours"
  (both are pre-launch), repository and language counts verified against the GitHub API
  and corrected to 42 catalogue projects and 11 languages. 404 page rebuilt with a link
  grid, Careers gained a four-step hiring process, About gained the measured-performance note.
- **Round 5** Field performance measured on the live site and published on Why us and in the
  PDF. Secondary text raised to WCAG AA in both themes.
- **Round 4** Responsive audit at four widths; six-second seamless ring loop and share card.
- **Round 3** 3D ring gallery with drag and keyboard rotation; per-page Open Graph images;
  section videos load only when visible.
- **Round 2** Why-us page, service photographs, parallax bands, skip link.
- **Round 1** Gold logo, day/dark themes, People page, engagement models, new positioning copy.
