# Extension settings file

The extension reads `https://getfunlingo.com/config/extension.json` (source: `public/config/extension.json`). Changing it and deploying changes what users get, with no store release. The build runs `scripts/check-extension-config.mjs` and fails if the file is wrong.

## Change the landing video
1. The new video must first be fully stored: run the `split.mjs` bundle step so `public/captions/<id>/bundle.json` exists, and prove it with the extension's store-matrix run.
2. Add its id to `storedCaptions.videoIds` and `storeOnlyVideoIds`.
3. Set the `videoId` of the arm in `landingVideo.variants`. Change `version` (a label, up to 40 characters).
4. Merge to `main`. Vercel deploys it; users pick it up within about 6 hours.

## Start, stop or restart a test
- Start: add arms to `landingVideo.variants` with shares that add up to 1.
- Stop: leave one arm with share 1. Everyone gets it.
- Restart: change `landingVideo.test` (or `quickGuess.test`) to a new id. Groups are drawn again for whoever meets it next.

## Change the Quick guess holdout
Edit `quickGuess.holdoutShare` (0 to 0.5). It applies only to installs without a group yet. `running: false` ends the test for everyone.

## What the build check refuses
- `schema` other than 1, `version` over 40 characters.
- Test ids, arm names or video ids in the wrong format; a repeated arm.
- Shares that don't add up to 1 (plus or minus 0.001); `holdoutShare` outside 0 to 0.5.
- A landing video that isn't in `storeOnlyVideoIds`, or a store-only id missing from `videoIds`.
- A store-only video without `bundle.json`.
- A landing video whose `index.json` lacks a language that Egypt (`qDu-OyKGC_E`) has.
- Any URL (`http://`, `https://` or `://`) anywhere in the file.

The extension applies the same rules and ignores the whole file if one fails.

## If the file is missing
A 404 or any failed fetch keeps users on their last good copy, then on the built-in default.
