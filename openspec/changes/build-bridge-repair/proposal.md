## Why

Bridge repair is built and works in a browser test, but nobody has played it on a real phone, and it has no icon, store page or release build. This change records what the app must do and takes it from "works on the computer" to "live on Google Play".

## What Changes

- Already built: nine daily bridge puzzles, badges for up to four children, stars and leader boards, a parent screen, and natural sounds.
- Try the app on real phones, with a child if possible, and fix what is found.
- Add an app icon, an opening picture and a stone-and-river look that match the game.
- Make store builds that ask for no internet access.
- Make the Google Play page: name, texts, pictures and a public privacy policy.
- Release through Google Play's test stages, then to everyone.

Not included: payment, music, other languages on the parent screen, and an iPhone version.

## Capabilities

### New Capabilities
- `daily-puzzles`: the bridges a child gets each day, and how pieces are moved, turned and placed
- `players`: choosing who is playing, and making a badge
- `progress`: stars, carrying on where you stopped, and the two leader boards
- `parent-area`: the sum that keeps children out, erasing, sound and privacy
- `sounds`: water, wind and small natural sounds
- `store-release`: the icon, permissions, privacy policy and store page

### Modified Capabilities

None. This is the first plan for this app.

## Impact

- `src/`: fixes after the phone test only
- `assets/`, `app.json`: icon, opening picture, permissions
- New: `eas.json`, `store/` (texts and pictures), a public privacy policy page
- Outside this folder: an Expo project for builds and a Google Play listing, both in the user's accounts
