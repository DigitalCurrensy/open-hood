# Wave 5 Z01: mobile performance diagnosis

Lane Z01 only. Lanes Z02 through Z06 are FROZEN. Do not fix. Founder said leave open-hood alone. No source edit.

Live main sha: `dc826cc808894daa16bba88a642dd1937bbc53b5`. Clone of `origin/main` matched that sha. Main had not moved.

No product file was changed. Citations below were read and are NOT edited.

## Remeasure

Ran. Not a NOT RUN skip. MemAvailable before `npm ci` was 3649196 kB. Build and Lighthouse finished. Server was stopped after the run.

Tools: Node v24.23.0 (`/root/dci-tools/node24/bin`). Lighthouse 13.7.0 (`/root/dci-tools/lh/bin/lighthouse`). Chrome for Testing headless shell at `/opt/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux64/chrome-headless-shell`. `npm ci` and `npm run build` and Lighthouse each held `flock /root/dci-work/heavy.lock`.

Build: `npm run build` (`next build`, Next.js 16.3.3 Turbopack) exit 0.

Serve: `npx next start -H 127.0.0.1 -p 34180`. Root curl 200. 127.0.0.1 only.

Lighthouse command (mobile default, all four categories):

```
CHROME_PATH=/opt/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux64/chrome-headless-shell \
  /root/dci-tools/lh/bin/lighthouse http://127.0.0.1:34180/ \
  --quiet \
  --chrome-flags="--no-sandbox --disable-dev-shm-usage --disable-gpu" \
  --output=json \
  --output-path=docs/wave5/lighthouse/mobile.json \
  --only-categories=performance,accessibility,best-practices,seo \
  --disable-full-page-screenshot \
  --max-wait-for-load=60000
```

URL: `http://127.0.0.1:34180/`
fetchTime: `2026-12-03T22:06:47.602Z`
formFactor: mobile. CPU slowdown 4. RTT 150 ms. Throughput 1638.4 kbps.
JSON: `docs/wave5/lighthouse/mobile.json`.

Scores this run (performance / accessibility / best-practices / seo):

- Mobile: 84 / 95 / 100 / 100

Wave 4 on the same sha recorded mobile 80 / 95 / 100 / 100 and desktop 100 / 95 / 100 / 100 (`docs/wave4` on PR 27, not on this main). This wave did not remeasure desktop. This wave did not rerun mobile to chase 80. One run. The category that is off 100 is still performance, and the weighted audits under 1 are the same pair below.

Best-practices audits with score under 1: none.
SEO audits with score under 1: none.

## What costs the performance points

Lighthouse 13 weights (from `categories.performance.auditRefs`): FCP 10, LCP 25, TBT 30, CLS 25, SI 10. Category score in the JSON is 0.84, shown as 84.

| audit id | weight | metric score | value | points lost vs 1.0 |
| --- | --- | --- | --- | --- |
| first-contentful-paint | 10 | 1 | 927 ms (display 0.9 s) | 0 |
| largest-contentful-paint | 25 | 1 | 927 ms (display 0.9 s) | 0 |
| total-blocking-time | 30 | 0.84 | 249 ms (display 250 ms) | 4.80 |
| cumulative-layout-shift | 25 | 0.56 | 0.22187 (display 0.222) | 11.00 |
| speed-index | 10 | 1 | 1292 ms (display 1.3 s) | 0 |

Points lost sum to 15.80. Implied score 84.20, which Lighthouse reports as 84. FCP, LCP, and Speed Index did not cost category points.

### cumulative-layout-shift (11 points)

id `cumulative-layout-shift`. numericValue 0.22186984979994306. score 0.56. weight 25.

id `layout-shifts` (weight 0, score 0). displayValue `2 layout shifts found`. `metricSavings.CLS` is 0.222. That is the numeric savings field on this audit. Two items, both the same node, no `cause` sub-item in the JSON:

- score 0.181044957472661
- score 0.04082489232728206

Node: `footer.no-print`, selector `body.flex > footer.no-print`, snippet `<footer class="no-print mt-auto border-t border-white/10">`. Final bounding rect top 9351, height 293, width 412 (mobile viewport).

id `cls-culprits-insight` score 0. Same two footer rows plus a total of 0.22186984979994306. `metricSavings.CLS` on that insight is 0. No cause string was stored.

id `unsized-images` score 1. id `font-display-insight` score 1, items empty, numericValue 0. Lighthouse did not name a font file or an unsized image as the shift cause. The shifted element it did name is the footer.

Confirmed by reading, NOT edited:

- `src/components/site-footer.tsx:6` is the `<footer className="no-print mt-auto ...">` element Lighthouse shifted.
- `src/components/site-footer.tsx:10` is the `<p className="mt-1 max-w-md text-sm leading-6 text-aluminum">` that `lcp-breakdown-insight` names as the LCP node (same footer). LCP metric score is still 1 (927 ms). TTFB subpart 22.861 ms. Element render delay 173.547 ms.
- `src/app/layout.tsx:109` is the body (`flex min-h-full flex-col`). `src/app/layout.tsx:117` is `<main>`. The footer is the next sibling. NOT edited.

### total-blocking-time (4.8 points)

id `total-blocking-time`. numericValue 249. score 0.84. weight 30. display 250 ms.

Related audits (weight 0, they do not add a separate category deduction; they carry the TBT savings number):

- id `mainthread-work-breakdown`. score 0. display 2.2 s. numericValue 2245.208 ms. `metricSavings.TBT` 250. Breakdown: script evaluation 887.456 ms, other 708.596 ms, style and layout 334.296 ms, script parse and compile 115.964 ms, parse HTML and CSS 113.532 ms, garbage collection 50.624 ms, rendering 34.740 ms.
- id `long-tasks`. score 1 (informative) but `metricSavings.TBT` 250. display `9 long tasks found`. Longest: 161 ms in `http://127.0.0.1:34180/_next/static/chunks/05tem0visqf24.js` at startTime 3653.486. That chunk is in `rootMainFiles` for `/` (`.next/server/app/page/build-manifest.json`) and the file contains the string `react-dom`. Next longest attributed task in a second root chunk: 55 ms in `2-rtuqsgzmno4.js`.
- id `bootup-time`. score 1. display 0.9 s. `metricSavings.TBT` 100. Top attributed script CPU: `05tem0visqf24.js` total 489.576 ms (scripting 441.108 ms), then `2-rtuqsgzmno4.js` total 383.604 ms (scripting 322.444 ms).

Build diagnostic, not a source file: route `/` `firstLoadUncompressedJsBytes` 659205 in `.next/diagnostics/route-bundle-stats.json`.

### Savings that did not move this category score

These are in the JSON. FCP and LCP already score 1, and these `metricSavings` for FCP and LCP are estimates, not extra category points.

- id `render-blocking-insight`. score 0. numericValue 115 ms. display `Est savings of 120 ms`. `metricSavings` FCP 100, LCP 100. One item: `http://127.0.0.1:34180/_next/static/chunks/1rp-_8ph2hf0u.css`, transfer 11125 bytes, wastedMs 162.
- id `unused-javascript`. score 0.5. `details.overallSavingsBytes` 75334. `details.overallSavingsMs` 0. `metricSavings` FCP 0, LCP 0. Items: `05tem0visqf24.js` wastedBytes 26571 of 71394; `0uypenn4me1uj.js` wastedBytes 26250 of 26287; `38tohfyryhrod.js` wastedBytes 22513 of 22570. The last two are not in the `/` first-load chunk list. They were still requested during the run. Time savings recorded as 0.
- id `legacy-javascript-insight`. score 0.5. numericValue 14051 bytes. display `Est savings of 14 KiB`. `metricSavings` FCP 0, LCP 0. URL `05tem0visqf24.js`. Signals include `Array.prototype.at`, `Array.prototype.flat`, `Array.prototype.flatMap`, `Object.fromEntries`, `Object.hasOwn`, `String.prototype.trimStart`, `String.prototype.trimEnd`.

## Font warning

Reproduced. The old turbopack font resolve error did not reproduce. The build log has no `Can't resolve` line. Build exit 0.

Actual warning lines from this build log (`/tmp/open-hood-build.log` lines 20-23):

```
Turbopack build encountered 3 warnings:
./
Warning: Failed to find font override values for font `Big Shoulders Stencil`
Skipping generating a fallback font.
```

The log does not print a file path or a line number for that warning. Confirmed by reading, NOT edited: the only `Big_Shoulders_Stencil` import is `src/app/layout.tsx:3`. The only call is `src/app/layout.tsx:16` (`weight` 600, 700, 800, variable `--font-shoulders`). `src/app/globals.css:35` maps `--font-display` to `--font-shoulders`. `src/app/globals.css:65` sets `body` to `var(--font-sans), system-ui, sans-serif`.

`font-display-insight` scored 1 with an empty item list, so this run did not fail the font-display audit. The build warning and the CLS footer shifts are both recorded. Lighthouse did not tie them together with a cause string.

Two other build warnings (filesystem trace of `src/lib/book/store.ts:11` and `src/lib/contact/store.ts:22`) are not performance-category audits. NOT edited.

## Accessibility lines wave 4 cited (not the performance gap)

Mobile accessibility is 95. Audits under score 1: `label` (score 0) and `label-content-name-mismatch` (score 0). They do not enter the performance weighted sum. Best-practices stayed 100.

Wave 4 called `src/components/media-capture.tsx:269` and `:278` file inputs. This read does not match that description. NOT edited.

- Line 269 is `aria-label="Choose a photo from this device"` on the button whose visible text is `Choose photo` (line 271).
- Line 278 is the camera button `aria-label` (a ternary: blocked copy, otherwise "Use the camera") on the button whose visible text is `Use camera` (line 280). The blocked branch in source uses a typographic dash; it is not copied here.
- The unlabeled file inputs Lighthouse flagged are lines 294-305 (`type="file"`, `className="sr-only"`, `tabIndex={-1}`) and lines 306-318 (same, plus `capture="environment"`). The `label` audit snippets are those two inputs.

## S3b

S3b NOT RUN because the founder froze the product. No verify script was added. `apps/native` was not built.

## Statement

No product file was changed. This branch adds `docs/wave5/**` and `tests/wave5/**` only. Lanes Z02 through Z06 are FROZEN. One draft PR. Do not merge without founder yes.
