# Open Hood wave 5 performance baseline

Measurement only. No source patch.

Founder quote, from wave 4 draft #27 `docs/wave4/Y04-LIGHTHOUSE.md` line 3, not edited here: Do not fix. Founder said leave open-hood alone. No source edit.

## Run

- Repo: DigitalCurrensy/open-hood
- Tree measured: main `dc826cc808894daa16bba88a642dd1937bbc53b5`
- When: 2026-12-03T22:08:08.328Z (the `measured_at` field in `docs/wave5/lighthouse/scores.json`)
- Host: 127.0.0.1 only. `npx next start -H 127.0.0.1 -p 34026` after `npm ci` and `npm run build` exit 0. Curl of `/` returned 200 before Lighthouse.
- Node: v22.23.3. npm: 10.9.9.
- Lighthouse: 13.7.0, Apache-2.0, via `npx --yes lighthouse@13.7.0` (not added to package.json).
- Chrome for Testing: 156.0.8078.4, BSD-3-Clause, at `/opt/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux64/chrome-headless-shell`.
- Lighthouse 13.7 reads `CHROME_PATH`. It does not accept `--chrome-path`. The first attempt failed with `ERR_LAUNCHER_PATH_NOT_SET`. The recorded run exported `CHROME_PATH`.

Raw Lighthouse JSON was about 738 KB (mobile) and 733 KB (desktop). It was not committed. Lighthouse's own strings include en dashes, and this wave's dash count must be 0. Parsed JSON is the committed proof.

## Scores

| Form | Performance | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- |
| Mobile | 80 | 95 | 100 | 100 |
| Desktop | 100 | 95 | 100 | 100 |

Wave 4 on draft #27 head `47bf79199226b0cac8428811b7ffca6ee3c95b55` recorded the same four pairs. This run did not force that match. It matched.

## Why mobile is 80

Weighted metrics from the mobile raw run (`docs/wave5/lighthouse/metrics-mobile.json`):

| Metric | Display | Audit score |
| --- | --- | --- |
| First Contentful Paint | 0.9 s | 1 |
| Speed Index | 1.0 s | 1 |
| Largest Contentful Paint | 0.9 s | 1 |
| Total Blocking Time | 280 ms | 0.81 |
| Cumulative Layout Shift | 0.285 | 0.42 |

Desktop on the same server (`docs/wave5/lighthouse/metrics-desktop.json`): FCP 0.3 s, LCP 0.3 s, TBT 0 ms, CLS 0.004, all audit score 1. The gap is mobile layout shift and mobile main-thread time, not a failed LCP.

ARCHIE check, not a second Lighthouse run. Using published weights FCP 10, SI 10, LCP 25, TBT 30, CLS 25: `0.10*1 + 0.10*1 + 0.25*1 + 0.30*0.81 + 0.25*0.42 = 0.798`, which rounds to the category score 80.

Layout shift nodes, mobile: `footer.no-print` (about 0.244 of the 0.285) and `main#main`. At a 412 px wide viewport the main box was about 8815 px tall and the footer started near y=9351.

Render-blocking request: CSS chunk `1rp-_8ph2hf0u.css`, about 11 KiB, about 150 ms. The file starts with `@font-face` for Big Shoulders Stencil. The network chain is the document, then that CSS, about 86 ms. No third-party preconnect candidate.

Unused JavaScript: one script, chunk `05tem0visqf24.js`, about 26 KiB unused of about 71 KiB transferred. The on-disk chunk contains `react-dom` and does not contain `tesseract`. This is not the 20 point gap.

## Font resolve

`npm run build` exit 0. The string `Can't resolve` is not in the build log. `font_resolve_error` is false, same as wave 4 `scores.json` line 16.

A warning did print: Failed to find font override values for font Big Shoulders Stencil. Skipping generating a fallback font. That matches the import at `src/app/layout.tsx` (not edited). A skipped size-adjusted fallback plus `font-display: swap` is the ARCHIE explanation for the footer jump. It is a proposal, not a patch.

## Performance audits under 1 (mobile)

`cls-culprits-insight`, `layout-shifts`, `network-dependency-tree-insight`, `render-blocking-insight`, `max-potential-fid`, `cumulative-layout-shift`, `legacy-javascript-insight`, `unused-javascript`, `total-blocking-time`, `interactive`.

Desktop audits under 1 were the four diagnostics only: `network-dependency-tree-insight`, `legacy-javascript-insight`, `render-blocking-insight`, `unused-javascript`. Desktop category performance stayed 100.

## Freeze

This document does not change product source. Waiting on founder yes before any patch.
