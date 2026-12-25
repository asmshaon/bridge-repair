# Bridge repair

A children's puzzle app for Android: drag cut shapes into the gap in a stone bridge, and a flower cart rolls across. Nine new puzzles a day.

The decisions both apps share (no living beings in pictures, natural sounds only, no backend, no payment, English only for the first release) are in `../CLAUDE.md`. Work only inside this folder.

The plan is `openspec/changes/build-bridge-repair/`. Continue it with `/opsx:apply build-bridge-repair`.

## Layout

```
src/puzzle.ts             makes the daily bridges (plain TypeScript, tested)
src/Bridge.tsx            the puzzle itself: dragging, turning, the cart
src/scenery.ts            all drawings, as SVG text
src/config.ts             colours, sounds and scenery handed to GameApp
src/shared/app.tsx        GameApp: screens, saving, Android Back button
src/shared/progress.ts    stars, days, weeks, reading saved data (plain, tested)
src/shared/random.ts      dates and the random numbers behind the daily puzzles
src/shared/stage.tsx      the 400 x 760 board, Sprite, poses and movement
src/shared/{play,board,players,parents}.tsx   the screens
src/shared/sound.ts       expo-audio
tools/sounds.mjs          makes every sound from code (`npm run sounds`, needs ffmpeg)
design/index.html         the approved design, playable in a browser
```

`src/shared/` is this app's own copy. The other app has another copy, so the two can change without breaking each other. When you fix something there, tell the user, so the same fix can be made in the other app.

## Rules that are easy to break

- **Same date, same puzzles on every phone.** After release, changing `random.ts` or `puzzle.ts` changes everyone's puzzles.
- **No bridge repeats within a week**, because each belongs to one day in seven (`hash(name) % 7`). Do not replace this with looking back at past days: that was too slow for cheap phones.
- **Never change `saveKey`** (`bridge-repair.family`) or drop fields from the saved data after release. `readFamily` must accept old and damaged saves.
- **Drags use the finger's absolute position**, not the gesture's `translation`, which ignores the first movement and made quick swipes fall short.
- Draw on the 400 x 760 board. Scenery must run far outside it (about -600 to 1000) to fill tablets and tall phones.
- Colours in SVG text are written `var(--btn-ink)` and filled in by `paint()`. Real CSS does not work in react-native-svg.
- `com.deshibyte.bridgerepair` in `app.json` can change until the first Play Store upload, never after.

## Commands

```bash
npm start            # port 8081; scan the QR code with Expo Go
npm test
npm run typecheck
npm run lint
npm run play-test    # plays the web build with a simulated finger (needs Google Chrome)
```

Expo SDK 58: read `https://docs.expo.dev/versions/v58.0.0/` before using an Expo API. Add packages with `npx expo install`, and run `npx expo install --check` after: a version that differs from Expo Go can crash the app on opening. The web build is only for testing.
