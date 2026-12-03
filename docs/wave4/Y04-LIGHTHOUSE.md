# Y04 Lighthouse: open-hood

Lane Y04. main `dc826cc808894daa16bba88a642dd1937bbc53b5`. Do not fix. Founder said leave open-hood alone. No source edit.

## Tools
Lighthouse 13.7.0 Apache-2.0. Chrome for Testing 156.0.8078.4 BSD-3-Clause at `/opt/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux64/chrome-headless-shell`. Node v24.23.0 for the build (PATH node is v22.23.3). Next 16.3.3.

## Turbopack font error
Wave 3 recorded `Can't resolve @vercel/turbopack-next/internal/font/google/font` at `big_shoulders_stencil_118cdf58.module.css:7:8`, trace `src/app/layout.tsx`.

On this main sha the string `Can't resolve` is not in the build log. Build exit 0. The old resolve error does not reproduce.

A warning does print: Failed to find font override values for font Big Shoulders Stencil. Skipping generating a fallback font. Import is `src/app/layout.tsx:3` and the call is `src/app/layout.tsx:16`. Not changed.

## Before
Wave 3 Lighthouse NOT RUN.

## This run
Served on 127.0.0.1 only. `npm ci` then `npm run build` (`next build`) exit 0. `npx next start -H 127.0.0.1 -p 34026`. Root curl 200. Server stopped after Lighthouse.
URL http://127.0.0.1:34026/
- Mobile: 80/95/100/100
- Desktop: 100/95/100/100
- Node v24.23.0. Lighthouse 13.7.0. Chrome for Testing 156.0.8078.4.
- Best practices failing audit ids (mobile): none
- Accessibility audits under score 1 (mobile), even if the category score is 100: label, label-content-name-mismatch

## S3b
NOT RUN. Root `package.json` has no `verify` script.

## Native
`apps/native` exists (Expo). No `ios/` or `android/` directory. Scripts `ios` and `android` exist in `apps/native/package.json`. Not built.

## QUESTION
- label and label-content-name-mismatch: `src/components/media-capture.tsx:269` and `:278`. File inputs in that component are flagged as unlabeled. Not edited.
- The font fallback warning at `src/app/layout.tsx:16`. Not edited.

## Needs founder yes
Merge this draft. Any open-hood source change. This lane did not fix the warning.
