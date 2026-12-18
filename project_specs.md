# Project Specs: Blue Point Pools & Spas website

## What the app does and who uses it
A marketing website for **Blue Point Pools & Spas**, a custom pool builder in **Midland, TX** serving Odessa and West Texas. Homeowners planning a new pool, spa, renovation or outdoor living space use it to see the work, compare shotcrete vs fiberglass, check financing, and book a free consultation.

Two goals, equal weight:
1. **Look award-level (Awwwards style):** cinematic, calm, expensive. It should feel like the water in their photos.
2. **Rank locally (the GCS-SEO process):** every page is real HTML, built with the same on-page SEO checklist, landing-page approach and blog workflow we used for GCS.

## Business facts (from their current site, bluepointpoolsandspas.squarespace.com)
Use only these, and never invent others.
- **Name:** Blue Point Pools & Spas. **Tagline:** "Dive on in, the water is great!"
- **Area:** Midland, Odessa and all of West Texas.
- **Phone:** 432-224-0475. **Email:** info@bluepointpoolsandspas.com.
- **Social:** Instagram @bluepointpoolsandspas, Facebook page.
- **Services:**
  - Shotcrete (gunite) pools and spas: 8" to 11" walls and floors, #4 rebar instead of #3
  - Fiberglass pools by Leisure Pools
  - Pool renovation: demo, equipment upgrades, replaster, tile, coping, decks
  - Water and fire features: sheer descents, cascades, fire bowls, lighting
  - Hardscapes and turf: travertine, decking, walkways
  - Outdoor kitchens and pergolas
- **Process:** 1. Consult → 2. 2D/3D design → 3. Construction → 4. Finalize.
- **Financing:** Lyon Financial and HFS Bank.
- **Warranties:** "we offer warranties" (no terms given, so the site gives no terms either). They help with permits.
- **Testimonials:** four named reviews on their current site (Amee Jordan, Kelsey Grisham, Courtney Blair, Katie Veale). They get copied word for word, never edited or added to.
- **Never claim:** years in business, pool counts, licenses, insurance, star ratings or awards. None of these are on their site.

## Design direction (from the logo, Instagram and job photos)
**Mood:** "a quiet luxury resort at golden hour." Lots of space, big serif type, slow motion that feels like water. No emoji icons, no generic gradients.

**Palette** (taken from the logo and photos; I'll pull exact values from the logo file):
| Role | Color | Source |
|---|---|---|
| Deep water (dark sections, footer) | `#061A2B` | the dark pool in their hero photo |
| Blue Point blue (brand, links) | `#0B72BE` | logo wordmark |
| Aqua (accents, highlights) | `#12A9CC` | the pool-shaped "O" |
| Travertine (light background) | `#F3EDE3` | ivory coping and decks |
| Sandstone (lines, cards) | `#D9CBB4` | stacked-stone walls |
| Ember (tiny accent, used sparingly) | `#E8893A` | fire bowls |

**Type:**
- Display: a high-contrast serif close to the logo (**Instrument Serif** or **Fraunces**, both free Google Fonts), set huge with tight tracking and italics on key words ("your *oasis*").
- Body and UI: **Inter Tight** or **Manrope**.

**Signature details (the Awwwards layer):**
- **Logo motif:** the freeform pool "O" becomes a recurring shape. It appears as the cursor, as image masks, and as a section-transition wipe.
- **Smooth scroll** (Lenis) with gentle parallax on the photos.
- **Kinetic headlines:** lines rise out of a "waterline" mask as they scroll in.
- **"Shotcrete vs Fiberglass" split:** a draggable divider compares the two (wall thickness, install time, shape freedom).
- **Process timeline:** pinned while scrolling. A blueprint line drawing (step 2, 3D design) fills with water by step 4.
- **Gallery:** horizontal scroll strip, with a full-screen lightbox and captions like "16×40 freeform, elevated spa, silver coping".
- **Ticker band:** "Free consultations, Midland, Odessa, West Texas, Financing available."
- **Footer:** a giant "Dive on in." with a live water surface behind it.
- Respects `prefers-reduced-motion`: every effect has a calm, still fallback.

## The hero: our version of the GCS paint-roller intro
**GCS:** a canvas of bare primer covered the hero, and a paint roller swept a zigzag path wiping it away, so the real hero showed wherever the roller had been.

**Blue Point: "Fill the pool."** Same idea (a cover is removed along a path, revealing the hero), told the way a pool builder tells it:
1. **Bare shell.** The hero starts covered by a pale, textured "fresh plaster" layer, like a newly sprayed shotcrete shell, with the headline faintly visible.
2. **Water rushes in.** A live WebGL water surface floods in from the bottom left, the way water spills from a sheer descent. A glowing, wavy waterline sweeps across and up. Behind it the plaster is gone and the real hero photo shows through water: blue tint, moving **caustic light** ripples and a slight refraction wobble.
3. **It settles.** The waterline rises past the top and the water calms down. The headline "Your backyard, *reimagined*" lifts out of the surface.
4. **After the intro:** the hero photo keeps a subtle live water layer. Moving the mouse (or dragging on phones) leaves **ripples** that bend the photo underneath. A click drops a "splash" ring.

Same rules as GCS: plays once per visit (sessionStorage), never runs longer than about 3 seconds, has a 6-second safety net so the hero is never left covered, skips entirely for reduced motion, and paints only what is on screen. If WebGL isn't available, a canvas-2D fallback uses the same wipe without refraction.

## Tech stack
- Plain HTML, CSS and vanilla JavaScript, with no build step (same as GCS).
- Small libraries from a CDN (or copied locally): **Lenis** for smooth scroll, **GSAP + ScrollTrigger** for scroll animations. The water hero is hand-written WebGL in a single small file, with no Three.js.
- No database, no login.
- Contact form: **Formspree** (a new form ID for Blue Point), same setup as GCS.
- Hosting: any static host (Netlify, Cloudflare Pages, Vercel or GitHub Pages).
- Run locally with a `serve.ps1` like GCS, at http://localhost:8080.

## Pages and user flows (all public)
| Page | File | Main keyword (to confirm with keyword research) |
|---|---|---|
| Home | `index.html` | pool builder Midland TX |
| Shotcrete pools | `shotcrete-pools-midland.html` | custom gunite pools Midland |
| Fiberglass pools | `fiberglass-pools-midland.html` | fiberglass pools Midland TX |
| Pool renovation | `pool-renovation-midland.html` | pool remodeling Midland |
| Outdoor living | `outdoor-living-midland.html` | outdoor kitchens, pergolas, hardscapes, fire and water features |
| Odessa landing page | `pool-builder-odessa.html` | pool builder Odessa TX |
| Gallery | `gallery.html` | |
| Financing | `financing.html` | pool financing Midland |
| FAQ | `faq.html` | FAQ schema |
| Contact | `contact.html` | consultation form, phone, email, map |
| Blog | `blog.html` and `blog/*.html` | through the /blog skill (phase 3) |

User flow: visitor lands → watches the pool fill → browses the work and the shotcrete-vs-fiberglass split → checks financing → books a free consultation (form or tap to call).

## SEO (the GCS-SEO process, carried over)
- Every page passes `reference/seo/seo-checklist.md` (sections 1–15): titles, meta, canonical, OG/Twitter, one H1, schema (LocalBusiness subtype **HomeAndConstructionBusiness**, Service, FAQ, BreadcrumbList), alt text, WebP images with width and height, internal links and accessibility.
- City and service landing pages are generated from config files with `make-lp.ps1` / `check-lp.ps1`, like `tools/landing-pages` in GCS.
- `robots.txt` and `sitemap.xml`.
- **/blog skill (phase 3):** a copy of the GCS skill, adapted. It needs a `Blue Point Keywords.csv` (a SEMrush export like `GCS Keywords.csv`), a voice file for the owners, and Blue Point business facts in place of the GCS ones. The same rules stay: a locked template, a spec checkpoint before writing, and `verify.ps1`.

## Data models and where data is stored
- Pages are individual HTML files. Landing-page text lives in `tools/landing-pages/configs/*.txt`.
- Photos live in `assets/work/` (web-safe copies with GPS stripped) and are listed in `assets/work/catalog.md`, same as GCS.
- Form submissions go to Formspree, which emails the owners.

## Third-party services
Google Fonts, Lenis and GSAP (free CDN), Formspree, and an embedded Google Map (once we have an address).

## File structure
```
index.html, *.html        pages
css/styles.css            one stylesheet with design tokens at the top
js/main.js                nav, scroll and animations
js/water-hero.js          the "fill the pool" WebGL intro + ripples
assets/brand/             logo (SVG redraw of the wordmark + pool "O")
assets/work/              job photos + catalog.md
tools/landing-pages/      generator + checker (from GCS)
.claude/skills/blog/      /blog skill (phase 3)
```

## Phases
1. **Phase 1 (this approval):** design system, a redrawn SVG logo, the water hero, and the full homepage. You review the look before anything else gets built.
2. **Phase 2:** service pages, gallery, financing, FAQ, contact, Odessa page, robots and sitemap, SEO checks.
3. **Phase 3:** the adapted /blog skill and the first post.

## Open questions for the owners (not blocking phase 1)
1. **Phone mismatch:** the current site displays 432-224-0475, but the header link dials 432-631-0844. Which is right? I'll use 432-224-0475 until they confirm.
2. **Photos:** some photos on their site look like Leisure Pools marketing images (for example the "October Pool of the Month" photo with striped umbrellas). Can they send their own job photos? Until then I'll use their site photos as placeholders and mark them in `catalog.md`.
3. Are they an **authorized Leisure Pools dealer**? Their site doesn't say so, so this site won't either until they confirm.
4. Street address and business hours, for the map and schema.
5. Domain name (for canonical URLs and the sitemap).
6. A SEMrush keyword export for Midland/Odessa (needed for phase 3).

## What "done" looks like (phase 1)
- `index.html` opens locally through `serve.ps1` with the full homepage: hero, ticker, services, shotcrete-vs-fiberglass split, process, gallery strip, testimonials, financing band, consultation CTA and footer.
- The pool-fill intro plays once per visit in about 3 seconds, then ripples follow the mouse. Reduced motion skips it. There's a no-WebGL fallback.
- It looks right at 1440px, 1024px and 390px wide, with no sideways scroll. Checked with headless Edge screenshots, like the blog skill does.
- The homepage passes the SEO checklist, and Lighthouse scores at least 90 for performance, accessibility and SEO on desktop.
- No made-up facts. Every claim traces back to the business facts above.

---

# Status: phase 1 built (2026-12-17)
- Approved 2026-12-17. Built: `index.html`, `css/styles.css`, `js/main.js`, `js/water-hero.js`, the brand mark, 18 web-safe photos and the social images.
- Display font: **Instrument Serif**. Body font: **Manrope**. The wordmark uses Playfair Display, loaded for the letters B L U E P I N T only.
- Checks: one H1, every image has alt text and width/height, valid JSON-LD, no broken links or files, no sideways scroll at 390px, no JS errors.
- Lighthouse (desktop): Performance 99, Accessibility 96, Best Practices 100, SEO 100. The only accessibility flag left is the scroll-lit statement text: words start faded on purpose and reach full contrast as you scroll.
- Domain, Formspree ID and photos are still placeholders (see README). The open owner questions above still stand.
