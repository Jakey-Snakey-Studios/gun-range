# Gun Range Backlog

PC first (RTX laptop, desktop browser, 1920x1080, light gun or mouse, 60 fps).

**Quick win (Jacob, Dec 20, 2026).** Gun Range is the small light gun game to take to 1.0 alongside Steel Badge. It doubles as the arcade cabinet's gun test: a calibration range that checks both guns. It is cabinet-first: built for Jacob's 2-player cabinet (two light guns, two joysticks, RTX 3050 desktop, TV), then mouse on PC and touch on iPad. Cabinet spec: `steel-badge/docs/cabinet-layer.md`.

## 1.0 Checklist (Locked Dec 20, 2026; anything new goes to 1.1)
- [x] 0.1.4 phone and iPad memory fix: works on Jacob's phone, live. Still to check on a real iPad — Dec 22, 2026
- [ ] Three ranges: Steel Plates, Plinking, Pop-Ups, with medals and a range-select screen
- [ ] Calibration range: corner and centre targets for each gun, off-screen reload and button check, Sinden border toggle
- [ ] Two players side by side (P1 and P2 lanes or a shared range, scored separately), using the shared cabinet layer
- [ ] Coin/start keys, Free Play, attract mode, top 10 with initials per range
- [ ] 60 fps on the cabinet's RTX 3050; mouse on PC and touch on iPad still work
- [ ] Showcase entry
- [ ] Jacob's sign-off on the cabinet

## Now
- [x] 0.2.0 UI and menu design pass on the test page — Dec 23, 2026
- [ ] Jacob: play 0.2.0 on the test page with the light gun, then promote it. The root is built from `index.src.html`, which `next/` does not have: carry the new page back into it first. — Dec 23, 2026
- [ ] Jacob's verdict on the 0.1.0 Steel Plates style frame.
- [ ] GitHub repo Jakey-Snakey-Studios/gun-range and Pages, then push.

## Next (after the style frame is approved)
- [ ] Plinking range: cans and bottles on a fence rail (Poly Haven russian_food_cans_01, can_rusted, wine_bottles_01 are downloaded), cans that jump and roll.
- [ ] Pop-Ups range: friend or foe silhouettes on turning stands, shrinking time per round.
- [ ] Medal unlocks between ranges; a range-select screen with a photo of each range.
- [ ] Showcase entry (GAMES line, sw.js slug, marquee and title art), #showcase attract captions checked in the gallery.

## Later
- [ ] Bullseye (indoor lane, paper target on a carrier), Clay Pigeons, Quick Draw.
- [ ] Controller aiming (Studio Pad Kit), as in Steel Badge.
- [ ] Grass tufts read as dashes when seen close up (only from QA close-up cameras, not the player's view).
