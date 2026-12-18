# Blue Point Pools & Spas website

Website for Blue Point Pools & Spas, a custom pool builder in Midland, TX. It's plain HTML, CSS and JavaScript with no build step, made with the same process as GCS-SEO. Read `CLAUDE.md` and `project_specs.md` first.

## Run it locally
Right-click `serve.ps1` and choose **Run with PowerShell**, then open http://localhost:8080.
To use another port: `powershell -ExecutionPolicy Bypass -File serve.ps1 -Port 8091`.

## Files
| Path | What it is |
|---|---|
| `index.html` | Homepage (phase 1) |
| `css/styles.css` | One stylesheet. Colors, fonts and spacing are tokens at the top |
| `js/water-hero.js` | The "fill the pool" hero: WebGL water, caustics and ripples, plus a 2D fallback |
| `js/main.js` | Smooth scroll, header, menu, scroll reveals, compare slider, process tube, gallery, testimonials, form, cursor |
| `assets/brand/` | Pool "O" mark (`pool-mark.svg`), its mask, the apple-touch icon and the original logo |
| `assets/work/` | Web-safe job photos and `catalog.md` |
| `assets/social/` | OG (1200×630) and Twitter (1200×600) share images |
| `assets/vendor/lenis.min.js` | Smooth scroll library (local copy) |
| `reference/seo/` | The SEO checklist and the GCS /blog skill (to be adapted in phase 3) |

## The hero intro
- Plays once per browser tab session. To see it again, open a new tab or run `sessionStorage.removeItem('bp-filled')` in the console.
- Timing is set by `INTRO_MS` and `SETTLE_MS` at the top of `js/water-hero.js`.
- It's skipped for "reduce motion" users. There's a 6-second safety net so the hero is never left covered.

## Still placeholder
- Formspree form ID (`YOUR_FORM_ID` in `index.html`). Until it's set, submitting tells people to call instead of faking a thank-you.
- Domain `https://www.bluepointpoolsandspas.com/` in the canonical, OG and schema tags.
- Photos taken from their current site (see `assets/work/catalog.md`).
