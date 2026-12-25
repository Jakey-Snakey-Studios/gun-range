# Gun Range Backlog

PC first (RTX laptop, desktop browser, 1920x1080, light gun or mouse, aim for 100+ fps).

**Quick win (Jacob, Dec 20, 2026).** Gun Range is the small light gun game to take to 1.0 alongside Steel Badge. It doubles as the arcade cabinet's gun test: a calibration range that checks both guns. It is cabinet-first: built for Jacob's 2-player cabinet (two light guns, two joysticks, RTX 3050 desktop, TV), then mouse on PC and touch on iPad. Cabinet spec: `steel-badge/docs/cabinet-layer.md`.

## 1.0 Checklist (Locked Dec 20, 2026; anything new goes to 1.1)
- [x] 0.1.4 phone and iPad memory fix: works on Jacob's phone, live. Still to check on a real iPad — Dec 22, 2026
- [ ] Three ranges: Steel Plates, Plinking, Pop-Ups, with medals and a range-select screen. Built in 0.3.0 with three more (test page), waits on Jacob's sign-off
- [ ] Calibration range: corner and centre targets for each gun, off-screen reload and button check, Sinden border toggle
- [x] Two players side by side (P1 and P2 lanes or a shared range, scored separately), using the shared cabinet layer. Built in 0.10.0 (test page), waits for real guns
- [x] Coin/start keys, Free Play, attract mode, top 10 with initials per range. Built in 0.8.0 and 0.10.0 (test page)
- [ ] 60 fps on the cabinet's RTX 3050; mouse on PC and touch on iPad still work
- [ ] Showcase entry
- [ ] Jacob's sign-off on the cabinet

## Now
- [x] 0.2.0 UI and menu design pass on the test page — Dec 23, 2026
- [x] Jacob signed off 0.2.0 and it went live — Dec 23, 2026
- [ ] Jacob's verdict on the 0.1.0 Steel Plates style frame.
- [ ] GitHub repo Jakey-Snakey-Studios/gun-range and Pages, then push.

## 0.7.0 Match Mode, Pins And Runners (Test Page, 24 Dec 2026)
Jacob, 24 Dec: guns must move freely and follow the cursor, all of them the same way; more time to reload between clays; then Match Mode.
- [x] One movement for every gun, clays wait for the reload.
- [x] Match Mode: ten rounds, three misses, 23 challenges.
- [x] Bowling Pins and Running Target trials, Pin Tables sandbox.
- [ ] Jacob: play a match and say if the rounds are too easy or too hard, and pick names (Match Mode, Bowling Pins, Running Target, Pin Tables and the round names are working titles).
- [ ] Ideas not started: sporting clays, a three-gun course, wind on the Long Range. (The daily match is written in 0.9.0, not yet seen in play.)

## 0.6.0 Sandbox Ranges (Test Page, 24 Dec 2026)
Jacob, 24 Dec: split the menu into the gun range and the fantasy range; next to the trials, a sandbox range for each type with Randomize, Reset Targets and 6, 10 or 20 targets.
- [x] Two menus, nine sandboxes, a new long range hillside.
- [ ] Jacob: names (working titles), which sandbox to add next (snow, town, house and night have trials only).
- [ ] A scoped rifle for the Long Range: it uses the pistol for now.

## 0.3.0 The Full Range (Test Page, 23 Dec 2026)
Jacob, 23 Dec: hard sound pass first, then graphics and details with assets, then expand stages, starting with a set that matches a real gun range, then themed stages with several levels each.
- [x] Sound pass: 104 recorded sounds built by `tools/audio/build_sfx.py`, own reverbs, far lanes. Audition page: `next/sounds/`.
- [x] Graphics pass on the outdoor bay; new indoor lane and trap field.
- [x] Real range set: 6 ranges x 3 levels = 18 levels.
- [ ] Jacob: listen on the sounds page and send picks; play the 18 levels; say if medals are too easy or too hard.
- [ ] Then: promote to live, Showcase entry.

## 0.5.0 Range Tour (Test Page, 23 Dec 2026)
Jacob, 23 Dec: likes both modes; wants more real-range scenes (researched), texture clashes on bottles and the plinking post fixed, peak bullet impacts and muzzle fire with real feel and sound, a much busier foam stage, and the blaster as a proper model.
- [x] Six new ranges x 3 levels, new shot effects and sound, busier arena, new blaster model.
- [ ] Jacob: play them, name them (working titles), say which levels are too easy or too hard.
- [ ] Ideas left over from the research: woodland sporting clays (rabbits, teal), carnival midway, scrapyard.

## Next: Themed Stages (Plan, Not Started; Names Are Jacob's Call)
Each theme is its own place with its own light, sounds and 4 to 5 levels that build to a finale. All reuse the target kit in `courses.js` (hinged steel, swinging, turning cards, cans, bottles, movers, clays).
| Theme | What You Shoot | Finale |
|---|---|---|
| Old West Main Street | Bottles on the bar, swinging signs, card outlaws in windows, a lantern line | Bank front: many windows, one clock |
| Carnival Midway at night | Tin ducks on chains, spinning wheels, balloons, milk bottles, bell | Whole gallery wall lights up |
| Scrapyard | Hubcaps, oil drums, windscreens, cans on a crusher belt | Crane drops junk past you |
| Night Range | Glow targets, tracer, floodlights that cut out, clays under lights | Power cut: only muzzle flash and glow |
| Training House | Card rooms, doors that open, hold-fire cards, runners | Full house against the clock |
| Winter Biathlon | Five-plate knockdown lanes, hanging ice, distant steel | Five lanes in one run |
Suggested first: Old West or Carnival, since their targets reuse the most and look the most different from the real range.

### Foam Blaster Stage (Idea From Jacob, 23 Dec 2026; Name Is His Call)
Jacob played the Raw Thrills NERF Arcade cabinet: "Lots of colours lots of sound". Borrow the feel only: no Nerf name, logo, blaster shapes or level copies.
- Reported by search summaries (fan wiki, review, dealer listings; the wiki and review pages could not be opened): point values shown on the targets, still and moving targets, about 45 seconds a round, hold to fire with no reload, blasters that appear mid-round (one faster, one wide spread), a bonus for reaching a set score, four stages (Drone Hangar, Army Base, Zombie Graveyard, Zombie Lagoon).
- Our version (proposal): short loud rounds, big bright targets with points on them, hold the one trigger to fire, power-ups work by shooting them, a score bar that sets off a bonus finish.
- [x] Built 23 Dec as 0.4.0 on the branch: four levels, power-ups, giant, bonus round.
- [x] 0.5.0: booth replaced by three full places after Jacob's side-by-side with the cabinet (depth, assets, movement). Titles kept away from the cabinet's stage names.
- [ ] Jacob: names (working titles Pumpkin Hill, Launch Bay, Crab Cove), play all nine levels, difficulty, sounds.

## Later
- [ ] Controller aiming (Studio Pad Kit), as in Steel Badge.
- [x] Grass tufts read as dashes: the grass picture had lost its transparency. Fixed in 0.3.0 (`tools/fix_leaf_alpha.py`); the live 0.2.0 still has it.
