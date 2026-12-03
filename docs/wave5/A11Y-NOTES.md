# Open Hood wave 5 accessibility notes

No source edit. These notes do not change `src/components/media-capture.tsx`.

Founder quote: Do not fix. Founder said leave open-hood alone. No source edit.

## Wave 4 record

Accessibility audits under score 1 (mobile), even if the category score is 100: label, label-content-name-mismatch. QUESTION: label and label-content-name-mismatch at src/components/media-capture.tsx:269 and :278.

Locations as recorded, not re-edited: src/components/media-capture.tsx:269, src/components/media-capture.tsx:278.

## This run

Status: MEASURED.
Category score: 95.
label still present: true.
label-content-name-mismatch still present: true.

| Audit id | Score | Title |
| --- | --- | --- |
| label | 0 | Form elements do not have associated labels |
| label-content-name-mismatch | 0 | Elements with visible text labels do not have matching accessible names. |

## Snippets from this run

Wave 4 recorded both audits at the button lines. This run's nodes are quoted below so the two audits are not collapsed into one line.
- label: <input id="_R_15qltlb_" type="file" accept="image/*" class="sr-only" tabindex="-1">
- label: <input id="_R_15qltlbH1_" type="file" accept="image/*" capture="environment" class="sr-only" tabindex="-1">
- label-content-name-mismatch: <button type="button" class="relative z-10 min-h-11 rounded-sm border border-white/20 px-4 py-2 font-mo…" aria-label="Choose a photo from this device">
- label-content-name-mismatch: <button type="button" class="relative z-10 min-h-11 rounded-sm border border-white/20 px-4 py-2 font-mo…" aria-label="Use the camera">

These remain founder questions. Waiting on founder yes before any label change.
