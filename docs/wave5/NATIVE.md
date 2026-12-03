# Open Hood native note, wave 5

No native source edit. No ios or android directory was created.

## Inventory

`node scripts/wave5/native-inventory.mjs --root . --out docs/wave5/native-inventory.json`

- `apps/native` exists. Package name `open-hood-native`.
- Scripts in `apps/native/package.json`: `start` (`expo start --dev-client`), `ios` (`expo run:ios`), `android` (`expo run:android`), `prebuild` (`expo prebuild`), `doctor` (`expo-doctor`).
- `apps/native/ios`: absent.
- `apps/native/android`: absent.
- Paths recorded: App.tsx, app.json, eas.json, assets, src, and the files listed in `native-inventory.json`.

## Build

Status: NOT RUN.

Reason: `expo run:ios` and `expo run:android` need an Apple or Google toolchain and a signed account. This host did not install a new package and did not run prebuild, because prebuild would create the native directories this wave must not create.

`eas.json` is present. EAS project id in `app.json` is still the placeholder string `replace-after-eas-init` (read, not changed). A store build is not this wave.

Waiting on founder yes before any native source change, and before any ios or android tree is generated.
