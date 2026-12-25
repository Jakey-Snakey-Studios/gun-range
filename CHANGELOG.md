# Gun Range Changelog

## 0.10.2 Goes Public (25 Dec 2026)
Live on Jacob's yes the same day, up from 0.6.2: everything from 0.6.3 to 0.10.2 below. Checked by script; no real light gun, controller, cabinet or iPad yet.

## 0.10.2 Quick Draw (25 Dec 2026)
Speed only: same picture, same hits.
- **Faster hit tests** (`next/src/quickray.js`): each shot used to check every triangle of every solid thing in the place (up to 105,800 in one mesh). Big shapes now get a tree of boxes while their place loads, and a shot looks only at the triangles near its line. It covers bullets and the foam blaster's aim.
- Tests: `tools/qa/rays.mjs` (the new hit test against three.js's own, 500 rays in every place), `tools/qa/shotcost.mjs` (processor time of a frame with shots in it, same shots before and after).

## 0.10.1 Steady Hands (25 Dec 2026, Test Page Only)
Fixes only, for the eleven faults found in the 25 Dec code review of 0.8.0 to 0.10.0.
- **Side By Side:** player 2's controller is claimed again after Rematch and Restart; Start pauses and resumes; a different controller can take over from one that dropped out; a gun or controller pulled out between rounds stops the next round.
- **Mouse and one joystick gun** can play Side By Side: the gun is lent to player 2 and goes back afterwards. A gun set up as player 2 in Settings stays player 2.
- **Joystick guns** no longer drive the controller menu kit, so setup survives the first trigger pull and a menu shot presses one button. The foam blaster stops when the trigger is let go. A gun ends the demo even with a controller plugged in.
- **Take Turns:** with two joystick guns, each works on its own player's turn.
- **Coins:** a second gun, Start 2 or a spare controller no longer burns a credit during a game; the credits line updates at once; Restart with no credit stays paused.
- Tests: `tools/qa/pads.mjs` (one check per fault), `tools/qa/fps2.mjs` (frame rate with two pairs of hands).

## 0.10.0 Side By Side (25 Dec 2026, Test Page Only; Name Is A Working Name)
- **Side By Side** (`next/src/side.js`): two players on one range at once, red against blue, each with a gun, crosshair, rounds and score. Ten pistol rounds; a target pays whoever drops it, a white one costs 200, the round winner gets 300 and the last round counts double. Nothing goes on the Top 10. The old two-player mode is now Take Turns.
- **Cabinet layer** (`next/src/cabinet.js`, a copy of Steel Badge's with small additions marked in it): light guns in joystick mode with a five-shot setup in Settings, a controller as player 2, start keys 1 and 2, coin keys 5 and 6. Free Play is on until it is turned off in Settings. A coin buys a range or a match; Shoot Again and Next Level on a range are free.
- **Top 10 for every range level** (`next/src/board.js`): scores go on by themselves under the last initials used; Sign Top 10 on the result card changes them.
- Tests: `tools/qa/side.mjs`.

## 0.9.0 The Season (25 Dec 2026, Test Page Only; Names Are Working Names)
- **Repeatable matches** (`dealFrom` in `next/src/match.js`, `next/src/season.js`): a number always deals the same ten rounds with every target in the same place. Choices made during play (which card turns, what a foam target is worth) repeat too: each kind has its own dice (`rolls`), so shooting faster does not change them.
- **Daily Match:** one deal a day, made from the date. The first try counts from the moment it starts and is saved round by round; anything after is practice.
- **The Season:** six match days, each with a host range that is in the deal and stages the last round. Best four of six count, twelve hosts over two seasons. Finishing all six lets you sign the card and opens the next season. One player at a time.
- **Race line:** the round card shows how far ahead or behind your last card you are.
- **Home table** (`next/src/trophies.js`): every range with a medal, or a finished season day, sends one object to a table behind the title. New Bullseye bests also keep where the shots landed.
- Saves: new names only (`season`, `daily`, `card.bull`). `tools/qa/season.mjs` checks deals, scoring and that 0.6.2 and 0.7.0 saves are still read the same way; `tools/qa/cards.mjs` does it in the running game.

## 0.8.0 Two Players And The Top 10 (25 Dec 2026, Test Page Only)
- **Two Players** in Match Mode: both play the same rounds in turn, each with their own score, misses and streak. Start 1 and Start 2 (keys 1 and 2) work from the title.
- **Top 10** for Match Mode with three initials, by shooting the letters or typing (`next/src/board.js`, after Steel Badge's board).
- **Attract mode:** a minute alone on the title and the range plays by itself, then shows the Top 10. A trigger, key or controller button brings the title back. The demo saves nothing.
- **Steadier aim:** explosions can no longer move the view by more than a quarter of a degree while a round is live.
- The Pumpkin Hill giant is now the Giant Pumpkin (working title).
- **Gun Test** in Settings (`next/src/cal.js`): five marks and a shot off the screen show how far off a light gun is and which buttons the game hears.

## 0.7.0 Match Mode, Pins And Runners (24 Dec 2026, Test Page Only)
- **Match Mode** (`next/src/match.js`, buttons on the title and range menus): ten short rounds dealt from every range, a different mix each time, three misses and it is over.
- **Twenty-three challenges** on all 13 places: six targets with six shots, one bullet, only the red plates, chain reactions, clays, the scoped rifle, lights out, foam rushes and more. Each one gets harder toward round ten.
- **Score:** 500 for a cleared round, up to 500 for time left, 200 for not wasting a shot, times a streak of up to x2. The last round counts double.
- **Bowling Pins** (`next/src/pins.js`): three levels and the Pin Tables sandbox. A pin counts once it is off the table; a hit in the middle drives it off, an edge hit only knocks it over.
- **Running Target** (`next/src/runner.js`): steel boars, rams and turkeys cross between two screens on a trolley. The orange heart pays 10, the rest 5.
- A card before every round gives the goal, and covers the loading of a new place. A match visits four away places at most.

## 0.6.3 Free Hands (24 Dec 2026, Test Page Only)
- **Every gun moves the same way** (`next/src/hold.js`): the hand slides with the cursor, the barrel always points at it, and a fast swing leans the gun over. The long guns are a touch heavier.
- **Clays wait for you.** The next throw came 0.75 s after the last clay broke, but a reload took 1.45 s. Now there is 1.6 s between throws, the gun fills itself when it is too low for the next one, the thrower waits until it is up again, and Pull shows just before each throw. The shotgun reload is 1.25 s.

## 0.6.2 Cleaner Type (24 Dec 2026, Live)
- **Goes live** in place of 0.2.0, with everything from 0.3.0 to 0.6.2 below. Best times and medals carry over.
- **Menus and game screen** use Saira Condensed for titles and Saira Semi Condensed for everything else (Jacob's pick of three).
- Painted distance signs and paper targets keep the stencil and Barlow lettering.
- How To Play: Sandbox Ranges and White Cards have their own icons instead of the pause sign.

## 0.6.1 The Scoped Rifle (24 Dec 2026, Test Page Only)
- **The Long Range has its own gun:** a walnut bolt-action rifle with a scope, at true size, five rounds.
- **The scope is always up.** A round picture, three times closer, follows the aim, so there is still only one trigger. The shot lands on the crosshair, and a near miss counts as a miss.
- **The bolt works by itself** after every shot: handle up, back, case out, forward, down. A pull just before it closes fires as soon as it does.
- **Rifle sounds** from recordings: a close 7.62 shot with a .50 under it, its own far tail for the echoes, bolt open and close, five rounds going in.
- **Loading bar** counts the files that have really arrived and never runs backwards.
- The rifle loads with the hillside, not at start-up.
- **Dueling tree:** the rusty arms no longer cut through the face of the plates. The knock-down rack had the same fault at the foot of each plate.
- **Single plates on a post** now stand on a hinge instead of floating just above it.

## 0.6.0 Sandbox Ranges (24 Dec 2026, Test Page Only)
- **Two menus:** Gun Range and Fantasy Range, one tab each. Both show their sandboxes on top and their trials below, on one screen.
- **Nine sandbox ranges** with no clock and no medals: Plinking Range, Steel Range, Paper Boards, Long Range, Quarry Range, Clay Field, and one in each fantasy place.
- **Sandbox buttons** along the ground: Randomize, Reset Targets, 6, 10 or 20 targets, Leave. They are shot like anything else and never cost a round. Keys: N, T, 1 to 3, L.
- Randomize lays the whole range out afresh so that no target hides another. Reset puts the same layout back up, with fresh paper on the boards.
- Clay Field throws round after round; a bigger count puts more clays in the air together.
- **New place:** a desert hillside with steel animals, plates and gongs from 34 to 94 metres.
- Layouts come from `next/src/plan.js`, which draws nothing, so `tools/qa/plan.mjs` can check thousands of them in seconds.

## 0.5.6 Smoother Bullseye (24 Dec 2026, Test Page Only)
- The paper target is drawn in plain memory, so a bullet hole no longer stalls the first shot.

## 0.5.5 One Menu, Two New Guns (24 Dec 2026, Test Page Only)
- **Pick A Range** shows all 15 ranges at once under three headings, with the total beside the title. The old tabs hid nine of them.
- **Smaller windows scroll:** wheel, drag, arrow keys, Page Up/Down, controller (stick, D-pad, LB/RB), or one trigger on the big Up and Down arrows. The three tabs come back there as jumps to each heading.
- After a level the list opens at the range you just played.
- **Shotgun** is now a standard walnut semi-auto with a ribbed barrel, at true size, with a bolt that cycles. It replaces the combat shotgun.
- **Match pistol** at the Olympic-style events (Bullseye and Snow Biathlon): barrel weight, target sights, carved walnut grip, lighter recoil. Every other range keeps the everyday pistol.
- **Hands:** fitted black leather gloves, bare forearms and a wristwatch replace the thick canvas gloves, with new fire and reload moves and a matching everyday pistol.
- New tool: `tools/qa/menu.mjs` (every way of scrolling, nine window sizes), `tools/qa/guns.mjs` (pictures of both guns).

## 0.5.4 Tune-Up (24 Dec 2026, Test Page Only)
- **Shared engines:** look 0.6.3 (irregular chips, marks survive `clone()`) and explosions 0.4.2. Our own `clone()` workaround is gone.
- `pbr()` surfaces keep `JSS_SOFT`: compared side by side, the look's scuffs on top of the photo chips came out as pale blotches.

## 0.5.3 Bigger Bangs (24 Dec 2026, Test Page Only)
- **The Quarry's red cans** use the studio's shared explosions (`lib/jss-fx.js` 0.4.1): fireball, dust skirt and lighter smoke. Our own flash, sparks and thrown bits stay. `?fx=0` shows the old blast.
- Tried on the foam places and left out: beside toys the realistic fire looked wrong and its black smoke hid targets.
- The pictures load with The Quarry, not at the start. New tool: `tools/qa/boom.mjs` (old against new, pictures and timing).

## 0.5.2 Clean-Up (24 Dec 2026, Test Page Only)
- **Painted steel:** the shared look's scuff layer drew sideways streaks on plates, silhouettes and lane rails. `pbr()` surfaces now all take `JSS_SOFT`, and their `clone()` keeps it (three.js drops extra defines when a material is cloned).
- **Quarry:** the two rock walls met in a straight cut line. One now tucks behind the other, with boulders at the foot.
- **Night Range:** the fill light's daytime sun lit one hill after lights-out. It is turned behind the bank, and faint, even moonlight shows the targets.
- **Pause:** a trigger pull in the same instant as Esc no longer fires on resume.
- **Freeze fixed:** Cowboy Town stopped for about 250 ms the first time an off-screen plant came into view. Loading now prepares the whole place.
- **Medals checked** with pretend weak, average and strong players (`tools/qa/medals.mjs`, estimates only). No medal is impossible and no gold is automatic for a weak player. Goals unchanged.
- New tools: `tools/qa/medals.mjs`, `tools/qa/cost.mjs` (what a frame is spent on), and `?skill=` on the test bot.

## 0.5.1 New Look (23 Dec 2026, Test Page Only)
- **Shared studio look** (`lib/jss-look.js` 0.6.2, in its keep-colours mode): contact shadows, surface wear, sharpening and light grain. Every range keeps its own sky, tone and light.
- Foam stages and toys stay clean (no wear). Phones and tablets draw as before.
- Add `?look=0` to the test page address for the old picture.
- All new draws of a place must go through `PIC.render`, never `R.render` straight to the screen.

## 0.5.0 Range Tour (23 Dec 2026, Test Page Only)
- **Six new ranges, 18 levels** (Range Tour tab; names are Jacob's call): Desert Silhouettes, The Quarry, Snow Biathlon, Cowboy Town, Shoot House, Night Range. Each has its own sky, ground, light, air and echo.
- **New rules in some levels:** left to right by row (desert), exploding red cans (quarry), miss penalties and a lane relay (snow), power cuts and muzzle-flash-only shooting (night).
- **Shot effects rebuilt** in `next/src/fx.js`, batched into a few draw calls: uneven muzzle star, smoke that lingers indoors, warm-barrel wisps, spring recoil, real cases. Separate impacts for steel, dirt, sand, snow, rock, wood, glass, water and cans, with marks left behind.
- **Sound:** low thump and slide clack under every shot, echoes per place, stone, snow, water, explosion and power-cut sounds, five new backgrounds.
- **Foam stages rebuilt** (`next/src/arcade.js`). Jacob compared the booth with a real foam arcade machine: flat and drawn in code against depth, models and movement. The booth is gone. Three full places built from models replace it: Pumpkin Hill (graveyard), Launch Bay (drone hangar), Crab Cove (lagoon), three levels each (working names). 25 or more targets up at once at every depth: behind stones and crates, on walls, on wheels, hung from branches and lines, on boats and buoys, and carried by bats, drones, walkers, crabs and hands. Barrels take out everything near them. Each place ends with a giant.
- **Foam play:** drifting camera, small blaster at the bottom of the screen that turns to the aim, aim beam, dart streaks, light bursts, a clock target for four more seconds.
- **New foam blaster model** with a turning drum and three colours.
- **Fixed:** bottle labels and foil shared the glass's exact surface and flickered; two joints on the plinking posts had faces in the same plane.
- **Loading:** a range is built the first time it is visited, behind a sign.

## 0.4.1 Sound Picks (23 Dec 2026, Test Page Only)
- Jacob picked all 22 sounds: outdoor pistol and shotgun Bigger Echo, indoor pistol Drier, everything else New.
- Sounds page: picks survive a refresh, and Copy My Picks shows the text in a box when the browser blocks copying.

## 0.4.0 The First Themed Stage (23 Dec 2026, Test Page Only)
- **Foam arena** (working title Foam Frenzy, name is Jacob's call), four levels: bullseyes on three shelves, monsters that pop up and march, a turning wheel with flyers, and everything at once with a giant. 40 to 55 seconds a round.
- **Firing.** Hold the one trigger; no reload. Foam darts really fly, bounce and pile up on the shelves.
- **Power-ups** work by shooting them: Rapid and Spread, 7 seconds each.
- **Scoring.** Points on the targets, a multiplier up to x5 for hits close together, ten dots that fill toward a Bonus Round of gold coins.
- **Beaten monsters melt** into the shelf (studio rule, 23 Dec).
- **Sound.** 35 new sounds cut from the library and an upbeat rock loop; new rows on the sounds page.
- **Pick A Range** has two pages: Real Range and Themed Stages.
- **Measured** on the RTX 4060 at 1080p: 2.2 ms to draw a frame, 49 draw calls, no gaps over 40 ms in 18 seconds of play.
- **Not checked:** by ear, with a real light gun, on a phone or iPad. Medal scores are set at a bit under half the bot's score for gold, a guess until a person plays.

## 0.3.0 The Full Range (23 Dec 2026, Test Page Only)
- **Ranges.** Six ranges, three levels each: Steel Plates (rack and gongs, dueling tree, Texas star), Plinking (cans, bottles, pyramid and swinging bottles), Bullseye (7 m, 11 m, retreating target), Pop-Ups (tan to shoot, white to spare, a runner on a rail), Clay Pigeons (singles, crossers, doubles, with a shotgun) and Quick Draw (one, three and five cards). All open from the start, medal for each.
- **Places.** Outdoor bay rebuilt; new indoor lane; new trap field.
- **Sound.** 104 recorded sounds, 3 to 6 takes of each shot and hit. Outdoor and indoor echoes come from real gunshot decays. Steel rings after the bullet's flight and the sound's return. Birds and air drop away after a shot and come back. Other shooters fire on the far lanes.
- **Bullseye** punches real holes in the paper and the target rides home so you can read your group.
- **Fixes.** The muzzle flash drew its whole 16-frame sheet; now one frame per shot. Grass and brush had lost their transparency and were almost invisible.
- **Code.** Split into core, audio, venues, courses and main. `tools/qa/play.mjs` plays any level headless; `ALL=1` runs all 18.
- **Not checked:** by ear, with a real light gun, or on a phone or iPad.

## 0.2.0 (23 Dec 2026) New Menus And HUD (Live)
Design pass on every screen. Went live on 23 Dec 2026; `index.src.html` is rebuilt to match.
- **Look.** Every menu is a painted steel range sign bolted up at the left, with the real range beside it.
- **Title.** One Start button, the medal times and your best. The five zones that don't exist yet are one Coming Soon line instead of five locked cards.
- **HUD.** The clock is the biggest thing on screen, the dots under it are the targets, and a clear Reload sign shows when the gun is empty.
- **Results.** Your time, then the medal, then how far off the next one you were.
- How To Play, Settings, What's New and Credits each have their own screen, over the title and over the pause screen.
- The title and its buttons fit in a short browser window.
- Arrow keys, Enter and Esc work in every menu (`jss-menu.js`).
- A controller works in the menus.

## 0.1.4 (22 Dec 2026) Phone And iPad
- **Why.** Dead Man's Hand ran on the phone and the other shooters closed. It was the only one that shrank its pictures for phones; iOS closes a page that uses too much graphics memory.
- **How.** `next/src/lowmem.js` shrinks each picture as it is decoded, on phones and tablets only: models 256 px on phones and 384 px on iPads, the held gun and tiles 512, signs and sprite sheets 1024, skies 2048. `?tier=phone` or `?tier=touch` tests it on a PC.
- Sun shadow map 1024 on phones and 2048 on iPads (PC keeps 4096).
- **Measured** (simulated iPhone 844x390 and iPad mini 1133x744, headless Chrome), peak graphics memory: phone 608 to 120 MB, iPad 144 MB.
- **PC unchanged.** Same picture sizes and graphics memory as before at 1920x1080. Windows is always treated as a PC, touchscreen or not.
- The self-update check reads its own page, so the test page no longer compares itself with the live game.
- New `next/` test page.
- Played on Jacob's phone and promoted live, Dec 22, 2026. Not yet checked on a real iPad.

## 0.1.3 (21 Dec 2026)
- Pointer stays visible on menus; hides only in play once a controller or light gun is used (Jacob, 21 Dec).

## 0.1.2 Reload Button (20 Dec 2026)
- Big Reload button bottom right and a Pause button top left on phones and tablets.
- Reloading a full magazine says Already Full.
- The game checks for a newer live version when opened and updates itself.

## 0.1.1 Reload And Sound (20 Dec 2026)
- Reload without a light gun: an empty gun reloads on the next trigger pull; right click, R or Space; tap the rounds (top right) on a phone.
- Sound: the audio starts on any first tap, click or key on every device (phones could stay silent).
- Bigger targets: 40 cm plates, 60 cm and 84 cm gongs, a tighter 33 degree view; shots that just miss an edge by up to 14 px still count.
- Phone landscape layout for the title and HUD.

## 0.1.0 Steel Plates (style frame, 20 Dec 2026)
- First look: an outdoor range in a meadow, a covered firing point, dirt berms, a red range flag.
- Steel Plates range: six-plate falling rack at 10 m, gongs at 18 m and a big gong hung high at 24 m.
- Shot timer with a random standby and a recorded beep; medals (Gold 7 s, Silver 10 s, Bronze 15 s), best time, accuracy.
- Light gun ready: the cursor is the aim, shoot off screen or right click to reload, 8-round magazine, optional Sinden border (B key or Settings).
- Steel pings arrive late with distance (sound travels 343 m/s), sparks, lead splats that stay on the steel.
