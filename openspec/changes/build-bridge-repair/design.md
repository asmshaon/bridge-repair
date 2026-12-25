## Context

The app is complete in `src/` and passes its tests: two years of puzzles, star counting, and a browser test that plays with a simulated finger. It has never run on a real phone. There is no icon, no `eas.json` and no store material. See `CLAUDE.md` for the code layout and `proposal.md` for the reasons.

## Goals / Non-Goals

**Goals:**
- Real phones decide what still needs work, before time goes into the store page
- A store build that a parent can trust without reading anything

**Non-Goals:**
- New puzzle types or screens
- Sharing code with the other app: each has its own copy of `src/shared/`

## Decisions

**Phone first, then icon, then store.** Feel (dragging, small pieces, sound) is the largest unknown, and fixes there could change the screenshots. Alternative: prepare the store page meanwhile, which would mean taking the pictures twice.

**Expo Go for the first test.** The app uses only libraries that Expo Go contains, so no build is needed to try it. Package versions must match the ones in Expo Go (`npx expo install --check`).

**No internet permission in store builds.** The template adds `INTERNET`. An `app.config.js` that reads `app.json` adds `android.permission.INTERNET` to `blockedPermissions` for the `preview` and `production` build profiles only, because Expo Go and development builds need it. Then the phone itself proves that nothing is sent. Alternative: only promise it in the policy, which parents cannot check. If a preview build does not run without the permission, keep it and change the spec with the user's agreement.

**Icon drawn in code.** One script draws the icon as SVG with the same helpers as the game and saves every size through Chrome: the icon, the three Android layers, the opening picture, and the store icon and banner. Then all of them change together. Alternative: a drawing program, which would drift from the game's look.

**Builds with EAS, like the user's other mobile app.** This computer has no Android SDK and little free disk space. Three profiles: `development`, `preview` (an APK to install directly) and `production` (an app bundle with a rising version number). Alternative: local builds, which need about 10 GB of tools.

**English only for the first release.** Only the parent screen has text, so more languages can be added later without touching the game.

## Risks / Trade-offs

- [Dragging may be less smooth on a cheap phone, because each piece is a drawn picture] → test on the slowest phone available; if needed, draw the scenery once as an image
- [Making a level's puzzles may cause a short pause: at most 63 ms on this computer without speed-up] → measure on the phone; if it is noticeable, make them while the "who is playing" screen is open
- [Small Hard pieces may be hard to hold] → the touch area is already larger than the piece; make the pieces larger on the bench if a child still misses
- [Sounds were made by code and checked only by numbers] → the user listens on a phone before anything else is polished; `tools/sounds.mjs` can change each sound
- [Google asks new personal developer accounts for 12 testers during 14 days in a row before release] → find out early which kind of account it is, and start that test as soon as the first store build is good
- [Rules for children's apps change] → read the current Play Console pages again just before filling in the forms
- [The package name can never change after the first upload] → the user confirms it before that upload

## Migration Plan

There is nothing to migrate for the first release. After it, `saveKey` and the saved fields must stay the same. Release in stages (internal test, closed test, then everyone), so a bad version can be stopped before most people get it.

## Open Questions

- Where will the public privacy policy page live, and which contact address goes on it? Needed at step 5.
