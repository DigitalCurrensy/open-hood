# Open Hood wave 5 GTM

Loopback demo only. No deploy. No source fix. No public launch from this wave.

Demo contract: [gtm/demo.json](gtm/demo.json). Validator: `node scripts/wave5/gtm-openhood.mjs docs/wave5/gtm/demo.json`. A demo that sets `deploy` or `source_fix` to true fails the test.

## Who it is for

The owner in the waiting room. Identify the car, mark the estimate, say three lines. Open Hood does not book the bay and does not take a cut. That positioning is already in `docs/BRAND.md` and `docs/WHITEPAPER.md`. This wave does not rewrite it.

## 90 second path

Serve `npx next start -H 127.0.0.1 -p 34026` after a local build. Then:

1. `/` confirm the demo VIN `1HGCM82633A004352` prints 5W-20 and 3.0L.
2. `/#ask` with `They quoted $89 for a cabin filter`. Copy the three lines.
3. `/quote` paste only. No card.
4. `/mechanic-mode` the words at the window.

The `$89` line is the existing README walk, not a new price.

## What stays off

- Deploy, Vercel preview, Cloudflare preview.
- Source performance patch. Founder yes is required. Quote: Do not fix. Founder said leave open-hood alone. No source edit.
- Payout rail, earn, and the DCIINDX token. Flags stay off. This repo does not move money.
- Store fee stack (store 2 percent then Pay 1.5 percent) is not an Open Hood checkout. Card fee rate on a refund is UNKNOWN. Do not invent it here.

## Moat in one line

The sentence at the window, tied to the factory spec, without becoming a shop. A faster phone load protects that moment. It does not replace it.

Waiting on founder: any source change, any merge, any deploy.
