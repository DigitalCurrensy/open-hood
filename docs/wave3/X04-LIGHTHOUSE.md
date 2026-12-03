# X04 Lighthouse: open-hood

Lane X04. Repo DigitalCurrensy/open-hood. 2026-12-03. Measure only. No visual edit.

## Step 0
- origin/main: `dc826cc808894daa16bba88a642dd1937bbc53b5`.
- Branch `wave3/x04-open-hood` starts there. PR base is main.
- `gh pr list` open includes #24 wave2/w15 e9449e7, #23 wave2/w23 43c44c3, #22 wave2/w29 e1852d9. Those heads match section 5.
- Existing test command: `node --experimental-strip-types --test src/lib/agent/spoken-quote.test.ts src/lib/agent/safety.test.ts`. Not run this lane, except where a section below says a single script was run.

## Tools
- Lighthouse 13.7.0, license Apache-2.0 (npm view, then `npx lighthouse@13.7.0 --version`).
- Chrome for Testing 156.0.8078.4, already on disk at `/opt/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux64/chrome-headless-shell`. Chromium license BSD-3-Clause. No browser install.
- `CHROME_PATH` was set to that binary. Flags: `--no-sandbox --disable-dev-shm-usage --disable-gpu`.
- Node v22.23.3. npm 10.9.9.

## Lighthouse
NOT RUN.

Reason: `npm ci` exited 0. `npm run build` is `next build` (Next.js 16.3.3, Turbopack). It was still on `Creating an optimized production build` when `timeout 180` killed it (exit 124). Nothing was served. No scores.

## Scores
NOT RUN. No performance, accessibility, best-practices, or SEO numbers. None were invented.

## Budget
no budget in repo

## S3b
NOT RUN. No verify script in package.json. No forbidden-string script. No palette script. Not-Index layout NOT RUN. Ultra 3D NOT RUN.

## S4
Pinned house packages in the root package.json: none named. UNKNOWN.

## Native (this repo)
`apps/native` is an Expo React Native client (`open-hood-native`). Scripts: `ios` = `expo run:ios`, `android` = `expo run:android`. No committed `ios/`, `android/`, or `desktop/` directory. No native build.

## Native
This repo has `apps/native` (Expo), and no committed `ios/`, `android/`, or `desktop/` directory.
Across the lane: `clip-or-not/docs/native` is docs only (`FUTURE.md`, `Info.plist`, `PrivacyInfo.xcprivacy`, `README.md`). No native build.

## Needs founder yes
- Merge this draft.
- Any rerun, lockfile edit, or visual change. This lane did not edit UI, workflows, or lockfiles.
- PAYOUT_RAIL_ENABLED stays unset.

Draft. Do not merge without founder yes.

