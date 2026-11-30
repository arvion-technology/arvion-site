# Search visibility checklist

What is already done on the live site, what was submitted, and what only the account owner can do.

Live site: **https://arviontech.net** (Cloudflare Pages project `arvion-portal`; GitHub Pages mirrors it).
The previous site is preserved at https://old.arviontech.net.

## Done in the repository

- **Unique title and description per page**, now written with local intent, for example
  "Software Development Services in Kathmandu, Nepal", "Software Portfolio in Nepal and Australia",
  "Contact Arvion Technologies in Kathmandu, Nepal".
- **Canonical URL** on every page.
- **Structured data (JSON-LD)**: ProfessionalService with the Kathmandu address and areaServed,
  WebSite, ItemList of services, FAQPage, BreadcrumbList on subpages.
- **Open Graph and Twitter cards** with a branded 1200x630 image per page.
- **sitemap.xml** with all eleven public pages, `lastmod`, changefreq and priority.
- **robots.txt** allows everything and points at the sitemap.
- **Semantics**: one `h1` per page, ordered headings, descriptive alt text, real text (no text in images).
- **Speed**: largest paint 0.70 to 1.12 s measured on the live site, no third-party requests.
  Core Web Vitals are a ranking input, and layout shift is effectively zero.
- **IndexNow key** at the repository root (`<key>.txt`), submitted to the IndexNow endpoint
  for all eleven URLs on 30 November 2026. Response: 202 Accepted.

## Submitted automatically by IndexNow

IndexNow notifies Bing, Yandex, Seznam and Naver. **202 Accepted** means the endpoint accepted the
payload; the engines still crawl at their own pace. To resubmit after content changes:

```bash
node _factory/scripts/submit-indexnow.mjs
```

## Needs a login only the owner has

1. **Google Search Console** (this is the one that decides Google indexing)
   - Open https://search.google.com/search-console
   - Add property: `https://arvion-technology.github.io/arvion-site/` (URL prefix method)
   - Verify with the HTML tag method: paste the meta tag into the `<head>` of `index.html`, or use
     the file method and drop the verification file in `site/`
   - Then submit `sitemap.xml` and use "URL inspection" to request indexing for the home page
2. **Bing Webmaster Tools** (optional, IndexNow already covers Bing)
   - https://www.bing.com/webmasters, add the site, submit the sitemap
3. **Brave Search** has no submission form. It crawls on its own; getting links from GitHub,
   the Labs site and any client or partner page is what actually helps.

## Inbound links (the part that actually moves rankings)

Added on 30 November 2026, all verified live:

- **GitHub organisation profile** (`github.com/arvion-technology`) now links the company site in
  a badge and in a plain-text link block, and the contact address was corrected from the dead
  `hello@` to `info@arviontech.net`.
- **Labs site** (`arvion-technology.github.io/labs/`, already indexed by search engines) now links
  the company site from the navigation on **all fifteen pages**, plus a contact-page link.
- The company site links back to Labs, to the GitHub organisation and to both PDFs, so the two
  properties reference each other.

Search engines follow links far more reliably than they read submissions. An indexed page
pointing at a new page is the strongest signal available without a Search Console login.

## Brand disambiguation

The ProfessionalService schema now carries `alternateName` ("Arvion", "Arvion Technologies Pvt.
Ltd.", "Arvion Tech") so a search engine can associate the short forms with the entity.

Searching for the company name currently surfaces an unrelated "Arivon Technologies" in Bengaluru
and an "ARVION" renovation firm in Poland. Always write the full name, **Arvion Technologies Pvt.
Ltd.**, and keep the GitHub organisation, the Labs site and the company site linking to each other
so the entity is unambiguous.

## The domain move (done 30 November 2026)

`arviontech.net` and `www.arviontech.net` now serve this build from Cloudflare Pages. The previous
site moved to `old.arviontech.net`, so nothing was lost. Canonical tags, `og:url`, `sitemap.xml`
and `robots.txt` all use the apex with clean URLs (`/services`, `/about`, not `.html`), because
Pages 308-redirects the `.html` form.

Next step for Google: open Search Console with the `https://arviontech.net/` property and submit
`sitemap.xml`. IndexNow has already been resubmitted for the apex host.
