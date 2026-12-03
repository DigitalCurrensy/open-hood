# S10b wave 5, Open Hood

Learned on this run. Not a founder decision.

## What the measurement taught

- Mobile 80 and desktop 100 repeated on main `dc826cc808894daa16bba88a642dd1937bbc53b5` without forcing the match to wave 4.
- The weighted miss is CLS 0.285 on mobile (footer and a very tall main) plus TBT 280 ms. LCP was 0.9 s and already score 1. A patch aimed at LCP would miss.
- Unused JavaScript was about 26 KiB in a chunk that contains react-dom, not tesseract. Do not write that guess into a fix.
- The build warning is a skipped fallback for Big Shoulders Stencil, not the old `Can't resolve` font error. `font_resolve_error` is false.
- `label` still fires on the two file inputs. `label-content-name-mismatch` still fires on the Choose photo and Use camera buttons. Wave 4 named `src/components/media-capture.tsx:269` and `:278`. No edit.
- Lighthouse 13.7 needs `CHROME_PATH`. `--chrome-path` is ignored. Chrome for Testing on this host is 156.0.8078.4.
- Raw Lighthouse JSON contains en dashes in Google's own strings. Parsed JSON is the committed proof.

## What shipped

Tooling, tests, and docs under `scripts/wave5`, `tests/wave5-diagnose`, and `docs/wave5` only. Draft PRs. No merge. No deploy. Product diff empty.

## Mistake and fix

The first OH1 subagent left the repo and searched other projects. It was stopped. The lane was finished in this checkout instead of respawning that agent.

## Gaps

- Committed S3b screenshots: NOT RUN.
- Native ios and android builds: NOT RUN. No paid account, no new package.
- Card fee rate, fee return on refund, and the meaning of a clean payout record: UNKNOWN. Not this repo's checkout.
- CI on the draft PRs: see the lane table. Do not call a check green before it finishes.

Run S10b: save what we learned, winning prompts, patterns, and fixes to project memory.
