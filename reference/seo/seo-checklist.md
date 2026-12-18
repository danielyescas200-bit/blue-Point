# On-page SEO checklist for every blog post

The template already handles everything marked **(template)**. Don't change those, just fill them in.
`verify.ps1` checks everything marked **(checked)**.

## 1. Head and metadata
- **(template)** lang, charset, viewport, favicon, apple-touch-icon, preconnects, stylesheet.
- Title: 50–60 characters, primary keyword near the front, ends with `| GCS`. **(checked)**
- Meta description: 140–160 characters, includes the keyword, ends with a soft CTA ("get your free estimate today"). **(checked)**
- **(template)** Canonical and og:url, from `{{SLUG}}`. **(checked)**
- og:title and og:description are written to be clicked: a question or promise, *not* a copy of the title and description.
- Twitter description: a shorter version of the og:description.
- Social images: og 1200×630 and Twitter 1200×600, both cut from the lead photo. **(checked)**

## 2. URL
- `blog/<slug>.html`: lowercase, hyphens, under 60 characters, **the primary keyword**, no stop words ("how-much-does…" becomes "house-painting-cost-el-paso"). **(checked)**
- Never rename a published post's URL without updating every link to it.

## 3. Headings
- One H1 with the keyword. The location part can go in `<span class="gcs-swash">`. **(checked)**
- H2s for sections and H3s inside them. Never skip a level.
- The keyword or a close variant is in at least one H2. **(checked)**
- 2–3 H2s are worded as the questions people search for (from "People also ask" and the cluster).
- Every H2 has a short kebab-case id, and the TOC lists them in order. **(checked)**

## 4. Copy
- The quick-answer box comes first: 40–60 words that answer the main question with the keyword in the first sentence. **(checked)**
- Keyword in the first 100 words of the body.
- Length within 20% of the average of the top 3 competitor pages.
- Reading level around grade 7: short sentences, and no paragraph longer than 4 sentences.
- Use bullets, numbered steps and tables where they fit. Bold key phrases sparingly (about one per section).
- Use cluster keywords naturally, never stuffed. Each one appears at least once.

## 5. FAQ
- 5–8 questions, taken from "People also ask" (or from competitors' FAQs when search is blocked). **(checked)**
- Schema answers: 2–4 full sentences. On-page answers: 2–3 sentences.
- The on-page FAQ and the FAQPage schema have the same questions in the same order. **(checked)**

## 6. Images
- 2–4 Unsplash photos, each related to its section. **(checked)**
- Alt text describes the photo and works in the keyword or a cluster term where it fits naturally. **(checked)**
- width/height are set. The first photo uses `fetchpriority="high"` and the rest use `loading="lazy"`. **(checked)**
- Sizes come from `unsplash.ps1` (lead image q=55, about 100–200 KB).
- Every photo has a credit: "Photo by NAME on Unsplash" with utm links. Run `-Track` for each photo used. **(checked)**
- Descriptive filenames aren't possible with hotlinked Unsplash photos. That's a known, accepted gap.

## 7. Internal links
- 3–5 links in the body text, with descriptive anchor text. **(checked)** Pick from:
  - the price calculator (`../index.html#estimate`)
  - the matching service page
  - `../painter-el-paso.html`
  - 1–2 related posts
- **(template)** Visible breadcrumbs, plus BreadcrumbList schema.
- **(template)** Sidebar with 3 related posts.
- Afterwards, add a link to the new post from 1–2 older related posts. **(checked)**

## 8. External links
- 2–3 authoritative sources: .gov, .edu, paint manufacturers or national associations. Never a competitor. **(checked)**
- `target="_blank" rel="noopener"`. **(checked)**
- Open every URL first to confirm it loads and says what you claim.

## 9. Schema
- **(template)** Organization, HousePainter, BlogPosting, BreadcrumbList and FAQPage.
- Fill in the headline, description, dates, image and crumb name. Both JSON-LD blocks must parse. **(checked)**
- Person schema stays a TODO comment until the owner's real name is given.

## 10. E-E-A-T
- **(template)** Byline "the GCS crew" linking to about.html, published and updated dates, author box.
- Write from real job experience (El Paso stucco, sun, wind, monsoon, older neighborhoods). Never invent reviews, years in business, credentials or names.

## 11. Accessibility
- **(template)** Skip link, landmarks, focus styles and contrast-checked colors.
- Tables have an `sr-only` caption and `scope="col"` headers.
- Don't add new colors. Body links use the template's colors, which already pass contrast.

## 12. Mobile
- **(template)** Responsive layout, 48px tap targets, 16px+ text.
- Tables go inside `.table-wrap` so they scroll instead of breaking the layout.
- Take a screenshot at 400px wide to confirm there's no sideways scrolling.

## 13. Social preview
- Covered in section 1 (og/Twitter tags and images).

## 14. Conversion
- Applies to service pages only, so it's not needed on blog posts. The template's sidebar card and bottom-line CTA are enough.

## 15. Long-form (1,500+ words)
- **(template)** Table of contents at the top and a back-to-top button.
- The read time in the hero = words ÷ 230, rounded. **(checked)**
