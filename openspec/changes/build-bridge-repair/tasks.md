## 1. The app (built on 2026-12-25)

- [x] 1.1 Make nine daily bridges for any date; check: `npm test` covers two years with no broken or repeated bridge within a week
- [x] 1.2 Build the puzzle: drag, tap, turn, help and the flower cart; check: `npm run play-test` plays all nine puzzles
- [x] 1.3 Build "who is playing" and the badge maker; check: `npm run play-test` switches between two children and keeps their stars apart
- [x] 1.4 Count stars, carry on where the child stopped, and show both leader boards; check: `npm test` and the midnight part of `npm run play-test`
- [x] 1.5 Build the parent screen with the sum, sound switch, erasing and privacy policy; check: the family part of `npm run play-test`
- [x] 1.6 Make the natural sounds from code and play them; check: `npm run sounds` makes nine files
- [x] 1.7 Move the app into its own folder with its own packages; check: `npm test`, `npm run typecheck`, `npm run lint` and `npm run play-test` pass there

## 2. Try it on a real phone

- [ ] 2.1 (you) Open the app in Expo Go with `npm start` and the QR code, and play one Easy, one Medium and one Hard puzzle; check: write down anything that feels slow, small, confusing or loud
- [ ] 2.2 (you) Listen to every sound; check: say for each one whether it is pleasant, natural and the right loudness
- [ ] 2.3 (you) If you can, let a child of 5 to 8 play without help; check: note where they stop or ask
- [ ] 2.4 Fix what 2.1 to 2.3 found; check: each point is fixed or answered, `npm test` and `npm run play-test` pass, and the user agrees on the phone
- [ ] 2.5 Check the phone's Back button on every screen, turning the screen off during a game, and an incoming call; check: Back goes one screen back and leaves the app from the first screen, sounds stop, and the puzzle is still there afterwards
- [ ] 2.6 Try the slowest phone available; check: dragging stays smooth and each puzzle opens in under half a second

## 3. Icon and opening picture

- [ ] 3.1 Draw three icon ideas (such as the stone arch with a star, the flower cart, or bright pieces forming a bridge) in one page and let the user choose; check: the user picks one, and it shows no animals, people, faces or hands
- [ ] 3.2 Write `tools/icons.mjs` to make the icon, the three Android layers and the opening picture from the chosen drawing, and add them to `app.json`; check: `npx expo-doctor` passes, and a test page shows the icon whole as a circle, a rounded square and in one colour

## 4. Store builds

- [ ] 4.1 (you) Confirm the app name "Bridge repair" and the package name `com.deshibyte.bridgerepair`; check: written down as confirmed in `CLAUDE.md`, since the package name can never change after the first upload
- [ ] 4.2 Add `eas.json` with development, preview and production profiles, and `app.config.js` that blocks the internet permission for preview and production; check: `npx expo config --type introspect` with the production profile lists no internet, microphone, storage or advertising ID permission
- [ ] 4.3 (you) Sign in to Expo and run the preview build; check: a link to an APK appears
- [ ] 4.4 (you) Install the APK and play in flight mode; check: the app opens, saves, plays every sound and survives a phone restart
- [ ] 4.5 Run the app at 360 x 640, 360 x 800 and 800 x 1280; check: pictures of every screen show nothing cut off or hidden

## 5. Store page and privacy policy

- [ ] 5.1 Write the public privacy policy page with the same promises as the app; check: compared line by line with the text in `src/shared/parents.tsx`
- [ ] 5.2 (you) Choose where that page lives and which contact address it shows; check: the link opens in a private browser window
- [ ] 5.3 Write the store name, short text (80 characters) and full text (4,000 characters) in `store/listing/`; check: lengths are counted, and every sentence is true for the app
- [ ] 5.4 Make the 512 x 512 store icon, the 1024 x 500 banner and at least four real screenshots (an Easy puzzle, a Hard puzzle, the cart crossing, the leader board) in `store/`; check: sizes and formats match the current Play Console page, and the user approves them
- [ ] 5.5 Read Google's current rules for children's apps and prepare the answers for the target age, data safety, content rating and ads forms in `store/forms.md`; check: each answer names the part of the app that makes it true

## 6. Release

- [ ] 6.1 (you) Look in Play Console whether the account needs 12 testers for 14 days before release; check: written down in `store/forms.md`
- [ ] 6.2 (you) Run the production build and upload it to internal testing with the texts, pictures and forms; check: the app installs from the Play Store on your own phone
- [ ] 6.3 (you) Run the closed test if the account needs it; check: Play Console offers production access
- [ ] 6.4 Fix what testers and Google's automatic report find; check: no open crashes or warnings
- [ ] 6.5 (you) Release to everyone, first to a small share of phones; check: the store page is public and the app installs from it
