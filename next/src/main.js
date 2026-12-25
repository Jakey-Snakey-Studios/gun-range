// Gun Range: a light-gun range game. This file: input, guns in hand, the round flow, HUD, menus and the bot.
import { THREE, HANDHELD, $, Q, rnd, clamp, lerp, pick, store, R, PIC, cam, glb, img, loaded, bar, fxInit, fxTo, FX, stepFX, stepGunFX, clearFX, gunScene, warmFX, warmShared, sharedReady, blast, muzzle, wisp, faceN, hitSteel, hitGround, hitWood, hitStone, puff, chips } from './core.js';
import { loadProps, buildBay, buildLane, buildField } from './venues.js';
import { buildHouse, buildDesert, buildHills, buildQuarry, buildSnow, buildTown, buildNight } from './places.js';
import { loadToys, toyGuns } from './arena.js';
import { STAGES } from './arcade.js';
import { COURSES, POOL, NT, warm, prewarm, warmMarks, homeTable } from './courses.js';
import { SB } from './sandbox.js';
import { ROUNDS, LIVES, GOALS as MGOALS, deal, dealFrom, dealSide, multOf, scoreOf } from './match.js';
import { seeded, rolls, COUNT, dayKey, dayName, dailySeed, seasonSeed, hostsOf, readSeason, totalOf, shotDays, seasonDone, addDay, nextSeason, readDaily, putDaily } from './season.js';
import { RANGE } from './trophies.js';
import { enterRuns, enterRun, signRun, askName, drawTop, leave as iniLeave, done as iniDone } from './board.js';
import { openCal } from './cal.js';
import { HOLDS, stepHold, pose, bendArm, OFF } from './hold.js';
import { SD, asTwo, secondHands, sideRound, tally, fines, settle } from './side.js';
import { createCabinet } from './cabinet.js';
import { RF, SCOPE, buildRifle, stepRifle, scopeView, drawScope } from './rifle.js';
import { AU, audioInit, unlock, play, at, gunshot, reloadSound, setVol, setVenue, stepFar } from './audio.js';

export const VERSION = '0.10.0';
const CHANGES = [
  ['0.10.0 Side By Side', ['Two players at the same time: one range, two guns, red against blue. Whoever drops a target gets paid for it, and ten rounds decide it.', 'Player 2 uses a second light gun in joystick mode, or any controller.', 'Cabinet buttons: 1 and 2 are the start buttons, 5 and 6 the coin slots. Coins are off unless you turn them on in Settings.', 'Every level of every range has its own Top 10. Your score goes on by itself, and Sign Top 10 puts your initials on it.']],
  ['0.9.0 The Season', ['Daily Match: ten rounds, the same for everyone that day. Your first try is the one that counts.', 'The Season: six match days, each hosted by a different range that also stages the last round. Your best four days make your season score.', 'Every retry is a race against your own last card: each round shows how far ahead or behind you are.', 'The ranges send things home. Win a medal, or finish a season day, and something from that range turns up on the table behind the title.']],
  ['0.7.0 Match Mode', ['Ten short rounds dealt from every range, a new mix each time. Miss three and the match is over.', 'Rounds get harder as you go. Clear them in a row for a streak of up to double, and the last round counts double again.', 'Two new ranges: Bowling Pins (get them off the table) and Running Target (hit the orange heart), plus a Pin Tables sandbox.', 'Two Players: take turns at the same rounds, each with your own score and misses.', 'Gun Test in Settings: five marks and a shot off the screen show where your light gun really lands.', 'Top 10 for Match Mode with your initials: shoot the letters or type them.', 'Leave the title alone for a minute and the range plays by itself until you pull the trigger.', 'Twenty-three challenges: six targets with six shots, one bullet, only the red plates, chain reactions, lights out and more.']],
  ['0.6.3 Free Hands', ['Every gun now moves the same way: it slides with your aim, the barrel always points at the cursor, and a fast swing leans it over.', 'Clay Pigeons and Clay Field: the gun fills itself between throws, the next clay waits for it, and Pull shows just before each throw.']],
  ['0.6.2 Cleaner Type', ['New lettering on the menus and the game screen, easier to read at a glance. The signs out on the range keep their stencils.']],
  ['0.6.1 The Scoped Rifle', ['The Long Range now has its own gun: a walnut bolt-action rifle with a scope.', 'The scope is always up and follows your aim, three times closer. No extra buttons.', 'Five rounds. The bolt works by itself after every shot, with the case flying out.', 'Rifle shots, bolt and echoes from real recordings.', 'The loading bar now follows what has really loaded.', 'Dueling tree and plate racks: the rusty arms no longer cut through the plates.']],
  ['0.6.0 Sandbox Ranges', ['The menu is split in two: Gun Range and Fantasy Range. Each has its trials and its own sandboxes.', 'Nine sandbox ranges with no clock: Plinking, Steel, Paper Boards, Long Range, Quarry, Clay Field and one in each fantasy place.', 'Shoot Randomize for a new layout, Reset Targets to stand everything up again, or 6, 10 and 20 to change how many there are.', 'New place: a desert hillside with steel out to 94 metres.']],
  ['0.5.6 Smoother Bullseye', ['No more short freeze on the first shot at a paper target.']],
  ['0.5.5 One Menu, Two New Guns', ['The shotgun is now a standard walnut semi-auto.', 'A match pistol for the Olympic events: Bullseye and Snow Biathlon.', 'Thin leather shooting gloves in place of the thick canvas ones.', 'Pick A Range shows all 15 ranges together, under three headings.', 'On a smaller window the list scrolls: wheel, drag, arrow keys, controller, or shoot the big arrows.']],
  ['0.5.4 Tune-Up', ['The latest shared studio graphics. Scuffs on the guns look like real chips.']],
  ['0.5.3 Bigger Bangs', ['The red cans at The Quarry go up in a real rolling fireball.']],
  ['0.5.2 Clean-Up', ['Painted steel shows real chips instead of sideways streaks.', 'The quarry wall no longer has a cut line down it.', 'Night Range: soft moonlight when the floodlights go out, so targets can be found.', 'A shot pulled just as you pause no longer goes off when you resume.', 'No more short freeze the first time you turn to one side.']],
  ['0.5.1 New Look', ['Guns, barrels and steel targets look used, with scuffs, dust and chipped paint.', 'Soft shadows where things touch, and a sharper picture on every range.', 'The foam stages keep their clean, bright colours.', 'Phones and tablets look the same as before.']],
  ['0.5.0 Range Tour', ['Six more ranges with three levels each: Desert Silhouettes, The Quarry, Snow Biathlon, Cowboy Town, Shoot House and Night Range.', 'New muzzle fire, smoke, sparks and recoil. The flash lights the gun and, in the dark, the range.', 'Every surface answers a bullet its own way: steel throws sparks and lead dust, dirt spurts, wood splinters, rock chips, glass and water spray.', 'More weight in the shot, and echoes that fit each place.', 'The foam stage is rebuilt as three full places, Pumpkin Hill, Launch Bay and Crab Cove, with 25 or more targets at every distance, creatures that carry them, exploding barrels and three giants.', 'The foam blaster has an aim beam, and darts leave a streak', 'A new foam blaster with a drum that turns. It changes colour with Rapid and Spread.', 'Fixed the flickering labels on bottles and the joints on the plinking posts.', 'The game opens sooner: each range is set up the first time you visit it.']],
  ['0.4.1 Sound Picks', ['A bigger echo on the outdoor pistol and the shotgun, and a drier shot indoors.']],
  ['0.4.0 The First Themed Stage', ['A foam blaster arena with four levels: bullseyes, monsters, a turning wheel with flyers, and a giant to finish.', 'Hold the trigger to keep firing. There is no reloading on this stage.', 'Shoot a floating blaster to use it: Rapid fires faster, Spread fires five darts at once.', 'Hits close together build a multiplier up to five times.', 'Fill the ten dots before time runs out for a Bonus Round.', 'Pick A Range now has two pages: Real Range and Themed Stages.']],
  ['0.3.0 The Full Range', ['Six ranges with three levels each: Steel Plates, Plinking, Bullseye, Pop-Ups, Clay Pigeons and Quick Draw. Everything is open from the start.', 'Three places to shoot: the outdoor bay, a new indoor lane and a new trap field.', 'New steel: a dueling tree, a Texas star that spins as its plates fall, and falling poppers.', 'All new sound: several recorded takes of every shot, separate echoes for outdoors and indoors, brass on the slab, and other shooters on the far lanes.', 'Steel rings after the bullet gets there, so the ping comes back clear of the shot.', 'A shotgun for the clays.', 'The outdoor bay is rebuilt with timber walls, tyres, pines, brush and worn dirt.']],
  ['0.2.0 New Menus And HUD', ['Every menu is now a painted range sign, with the real range in view beside it.', 'The medal times and your best time are on the title screen.', 'How To Play and Credits have their own screens, and Settings opens from the pause screen too.', 'A clear Reload sign when the gun is empty.', 'The dots under the clock are the targets: white while they stand, dark when they are down.', 'The HUD grows with your screen. Arrow keys, Enter and a controller work in every menu.']],
  ['0.1.4 Phone And iPad', ['Phones and iPads load smaller pictures and shadows, so the game should no longer run out of memory and close.', 'PC graphics are unchanged, and a touchscreen PC now counts as a PC.']],
  ['0.1.3', ['The pointer stays visible on menus; it hides only in play once a controller or light gun is used.']],
  ['0.1.2 Reload Button', ['A big Reload button bottom right and a Pause button top left on phones and tablets.', 'Reloading a full magazine now says Already Full instead of doing nothing.', 'The game checks for a newer version when it opens and updates itself.']],
  ['0.1.1 Reload And Sound', ['Reload without a light gun: pull the trigger on an empty gun, right click, R or Space, or tap the rounds (top right) on a phone.', 'Sound starts on the first tap or click on every device (it could stay silent before).', 'Bigger steel: 40 cm plates, bigger gongs and a closer view. Shots that just miss an edge still count.']],
  ['0.1.0 Steel Plates', ['First look at Gun Range: the Steel Plates range on a sunny outdoor range.', 'Falling-plate rack at 10 m and three swinging steel gongs at 18 and 24 m.', 'Shot timer, medals, best times, accuracy.', 'Light gun ready: shoot off screen or right click to reload, optional Sinden border (B).']]
];
const SHOWCASE = /showcase/.test(location.hash), BOT = SHOWCASE || Q.has('bot');
if (SHOWCASE) document.documentElement.classList.add('sc-wait');
const post = cap => { if (SHOWCASE) try { parent.postMessage({ jssCap: cap }, '*') } catch (e) {} };
const PXK = () => innerHeight / 1080;
function fit() { R.setSize(innerWidth, innerHeight); PIC.fit(); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); if (VM.cam) { VM.cam.aspect = cam.aspect; VM.cam.updateProjectionMatrix() } }
addEventListener('resize', fit);
audioInit(store.get('vol', 1));

// ---------- places ----------
const VEN = {}; let W = null; const tone = V => { R.toneMapping = V.tone || THREE.AgXToneMapping; R.toneMappingExposure = V.exp || 1.15 };
/* the foam stages are meant to look clean and bright; range steel, timber and the real guns take the studio wear */
const mats = (o, f) => { if (o.material) for (const m of [].concat(o.material)) if (m.isMeshStandardMaterial) f(m) }, clean = o => mats(o, m => { if (!('JSS_RAW' in (m.defines || {}))) { m.defines = { ...m.defines, JSS_RAW: '' }; m.needsUpdate = true } });
const build = (l, V) => { const r = l.build(V); if (STAGES[V.id]) { V.S.traverse(clean); if (r.g) r.g.traverse(clean) } return r };
const BUILD = { bay: () => buildBay(), house: buildHouse, lane: buildLane, field: buildField, ...Object.fromEntries(Object.entries(STAGES).map(([k, f]) => [k, async () => { if (!VM.foam) { await loadToys(); buildToys() } return f() }])), desert: buildDesert, hills: async () => { if (VM.on && !VM.rfHold) { const g = await glb('assets/fp/fp_rifle.glb'); if (g) buildRifle(VM, g, clean, envGun) } return buildHills() }, quarry: buildQuarry, snow: buildSnow, town: buildTown, night: buildNight };
/* how each place lights the gun in your hands: key colour, key strength, sky strength, how bright the day is beside the muzzle flash, and how far the flash reaches */
const LOOK = { lane: [0xf4f2ea, 1.7, 0.75, 0.3, 170, 20], yard: [0xc4d2ff, 2.2, 1.1, 1, 0, 9], hangar: [0xe4ecff, 2.4, 1.2, 1, 0, 9], lagoon: [0xffd9b0, 2.6, 1.4, 1, 0, 9], desert: [0xffedcc, 3, 1.5, 1, 22, 12], hills: [0xffedcc, 3, 1.5, 1, 22, 12], quarry: [0xfff2e2, 2.6, 1.5, 1, 22, 12], snow: [0xfff0dc, 2.6, 1.8, 0.95, 26, 12], town: [0xffe2b4, 2.7, 1.2, 0.8, 34, 14], night: [0xbfd0ff, 0.5, 0.2, 0, 1500, 90], bay: [0xfff0d8, 2.6, 1.35, 1, 26, 12] }, look = () => LOOK[W && W.id] || LOOK.bay;
function go(id) { if (W === VEN[id]) return; if (W && W.sun && W.sun.shadow.map) { W.sun.shadow.map.dispose(); W.sun.shadow.map = null } W = VEN[id]; fxTo(W); setVenue(id); tone(W); if (VM.on) { const l = look(); VM.key.color.set(l[0]); VM.key.intensity = l[1]; VM.sky.intensity = l[2] } }

// ---------- viewmodel: "Pistol Animations (BLENDER)" by martinezequielgorno (CC BY 4.0) and the guns below, drawn in their own pass ----------
const VM = { on: false, S: null, cam: null, hold: null, mx: null, act: {}, yaw: 0, pit: 0, kick: 0, shells: [], heat: 0, wispT: 0, lit: 0, sp: { p: [0, 0], y: [0, 0], r: [0, 0], z: [0, 0] } };
const GUNM = /^(grip|steel)$/;
function buildVM(g) {
  const V = VM; V.S = new THREE.Scene(); V.cam = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.01, 10);
  V.S.add(V.sky = new THREE.HemisphereLight(0xe4ecff, 0x6b5a45, 1.35)); const k = V.key = new THREE.DirectionalLight(0xfff0d8, 2.6); k.position.set(-1.4, 1.4, 1.2); V.S.add(k);
  V.hold = new THREE.Group(); V.S.add(V.hold); const m = g.scene; m.rotation.y = Math.PI; m.scale.setScalar(0.256); m.position.set(-0.063, 0.043, -0.2); V.hold.add(m); V.hands = m;
  m.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = o.receiveShadow = false; clean(o); envGun(o, /arms|sleeve/.test(o.material.name) ? 0.55 : 1.15); if (!GUNM.test(o.material.name)) mats(o, m => bendArm(m)) } });
  V.mx = new THREE.AnimationMixer(m); const clip = n => g.animations.find(a => a.name.endsWith(n));
  for (const [k2, n] of [['idle', 'Idle'], ['fire', 'Fire'], ['reload', 'Reload_Fast']]) { const c = clip(n); if (!c) continue; const a = V.mx.clipAction(c); if (k2 !== 'idle') { a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true } V.act[k2] = a }
  if (V.act.idle) V.act.idle.play(); V.mx.addEventListener('finished', e => { if (e.action !== V.act.idle && V.act.idle) { V.act.idle.reset().play(); V.act.idle.crossFadeFrom(e.action, 0.12, false) } });
  V.mx.update(0); m.updateMatrixWorld(true);
  const b = new THREE.Box3(); m.traverse(o => { if (o.isMesh && GUNM.test(o.material.name)) b.expandByObject(o, true) });
  V.gunBox = b; const mz = new THREE.Vector3((b.min.x + b.max.x) / 2, b.max.y - (b.max.y - b.min.y) * 0.18, b.min.z - 0.01); V.hold.worldToLocal(mz); V.muzzle = mz.clone();
  { const q = HOLDS.pistol; q.grip = [(b.min.x + b.max.x) / 2, b.min.y + (b.max.y - b.min.y) * 0.45, b.max.z - 0.04]; q.rest = [q.grip[0] + 0.028, q.grip[1] - 0.076, q.grip[2]]; q.bore = V.muzzle.y - q.grip[1] }
  V.eject = new THREE.Vector3((b.min.x + b.max.x) / 2 + 0.01, b.max.y - 0.01, (b.min.z + b.max.z) / 2); V.hold.worldToLocal(V.eject);
  /* the flash lights the slide and the hands for the same two frames it burns */
  V.S.add(V.fl = new THREE.PointLight(0xffa85c, 0, 1.6, 1.6)); gunScene(V.S);
  /* a real case: open mouth, straight wall, groove and rim */
  { const v = (x, y) => new THREE.Vector2(x, y); V.shellG = new THREE.LatheGeometry([v(0.0036, 0.0095), v(0.0045, 0.0095), v(0.0047, -0.0066), v(0.0039, -0.0072), v(0.0039, -0.008), v(0.0048, -0.0083), v(0.0048, -0.0095), v(0, -0.0095)], 16) } V.shellM = new THREE.MeshStandardMaterial({ color: 0xd9a54a, metalness: 1, roughness: 0.28 });
  V.on = true;
}
function drawVM() { if (!VM.on || window.__camAt || !(PLAY() || G.state === 'ending' && G.endT < 1 || G.state === 'done' && 0)) return; const ac = R.autoClear; R.autoClear = false; R.clearDepth(); R.render(VM.S, VM.cam); drawScope(); R.autoClear = ac }
function stepVM(dt) { const V = VM; if (!V.on) return; V.mx.update(dt);
  const nx = clamp(AIM.x / innerWidth * 2 - 1, -1, 1), ny = clamp(1 - AIM.y / innerHeight * 2, -1, 1), k = 1 - Math.exp(-dt * 10);
  V.kick *= Math.exp(-dt * 14);
  /* recoil is four springs: the muzzle snaps up in about 40 ms, the hands bring it back over 200 and overshoot a hair */
  for (let n = Math.ceil(dt / 0.004), h = dt / n; n-- > 0;) for (const [k, w, z] of [['p', 21, 0.62], ['y', 19, 0.6], ['r', 20, 0.55], ['z', 26, 0.7]]) { const s = V.sp[k]; s[1] += (-s[0] * w * w - 2 * z * w * s[1]) * h; s[0] += s[1] * h }
  V.lit *= Math.exp(-dt * 42); V.fl.intensity = V.lit; V.heat = Math.max(0, V.heat - dt * 0.55); if (V.heat > 1.1 && G.gun !== 'foam' && (V.wispT -= dt) <= 0 && !G.paused) { V.wispT = 0.045; wisp(mzPos(_w1), 0.05 + 0.035 * Math.min(4, V.heat)) } stepGunFX(G.paused ? 0 : dt);
  if (HOLDS[G.gun]) stepHold(V, G.gun, dt, nx, ny, G.t); const sp = V.sp;
  if (G.gun === 'pistol') pose(V.hold, 'pistol', sp.p[0], sp.y[0], sp.r[0] - 0.02, -sp.p[0] * 0.03, sp.z[0]);
  if (V.sgHold && G.gun === 'shotgun') { const r = G.rel > 0 ? Math.sin(clamp(1 - G.rel / RT.shotgun, 0, 1) * Math.PI) ** 0.6 : 0; pose(V.sgHold, 'shotgun', sp.p[0] * 0.55 + r * 0.2, sp.y[0] * 0.6, sp.r[0] + r * 0.55, -r * 0.035, sp.z[0]) }
  if (G.gun === 'rifle') stepRifle(V, dt, G.rel);
  if (V.bolt) { V.boltT = Math.max(0, (V.boltT || 0) - dt / 0.16); V.bolt.position.z = Math.sin(V.boltT * Math.PI) * 0.075 }
  if (V.foam && G.gun === 'foam') { const md = (G.run && G.run.mode) || 'std'; if (V.skin !== md) { V.skin = md; V.foamM.map = V.skins[md] || V.skins.std } V.drumA = lerp(V.drumA || 0, V.spin || 0, 1 - Math.exp(-dt * 34)); V.drum.rotation.z = V.drumA; V.slide = (V.slide || 0) * Math.exp(-dt * 24); V.slideO.position.z = V.slide0 + V.slide * 0.022; pose(V.foam, 'foam', V.kick * 0.07, 0, 0, -V.kick * 0.004, V.kick * 0.03) }
  for (let i = V.shells.length - 1; i >= 0; i--) { const s = V.shells[i]; s.t += dt; s.v.y -= 6 * dt; s.o.position.addScaledVector(s.v, dt); s.o.rotation.x += dt * 22; s.o.rotation.z += dt * 9; if (s.t > 0.7) { V.S.remove(s.o); V.shells.splice(i, 1) } }
}
function vmFire() { const V = VM; V.kick = 1; if (!V.on) return; if (G.gun === 'foam') { V.spin = (V.spin || 0) + Math.PI / 3; V.slide = 1; return } const sg = G.gun === 'shotgun', rf = G.gun === 'rifle' && !!V.rfHold, P = V.sp, l = look(); P.p[1] += rf ? 5 : sg ? 5.6 : rnd(3.5, 4.3) * (V.match ? 0.72 : 1); P.y[1] += rnd(-0.7, 0.9); P.r[1] += rnd(-1.6, 0.8); P.z[1] += rf ? 2.4 : sg ? 2.6 : 1.05; V.heat = Math.min(5, V.heat + (sg ? 0.9 : 0.45));
  mzPos(_w1); _w2.set(0, 0, -1).applyQuaternion((rf ? V.rfHold : sg ? V.sgHold : V.hold).quaternion); muzzle(_w1, _w2, { k: rf ? 1.7 : sg ? 2.3 : 1, day: l[3], linger: W.id === 'lane' ? 1.9 : 1, smoke: W.id === 'lane' ? 1.35 : 1 }); V.lit = sg ? 2.6 : 1.5 - l[3] * 0.6; V.fl.position.copy(_w1).addScaledVector(_w2, 0.02);
  if (rf) { V.rfT = 0; return }
  if (sg) { if (!V.sgHold) return; const s = new THREE.Mesh(V.shellG, V.hullM); s.scale.setScalar(2.1); s.position.set(0.03, -0.03, -0.16); V.boltT = 1; V.sgHold.localToWorld(s.position); V.S.add(s); V.shells.push({ o: s, v: new THREE.Vector3(rnd(0.7, 1), rnd(0.6, 0.9), 0.1), t: 0 }); return } if (V.act.fire) { V.act.fire.reset().setEffectiveTimeScale(1.4).play(); if (V.act.idle) V.act.fire.crossFadeFrom(V.act.idle, 0.03, false) }
  const s = new THREE.Mesh(V.shellG, V.shellM); s.position.copy(V.match ? V.ejM : V.eject); V.hold.localToWorld(s.position); V.S.add(s); V.shells.push({ o: s, v: new THREE.Vector3(rnd(0.5, 0.8), rnd(0.7, 1.0), rnd(-0.05, 0.1)), t: 0 }) }
const _w1 = new THREE.Vector3(), _w2 = new THREE.Vector3();
/* where the end of the barrel is right now, in the gun's own scene */
function mzPos(v) { const V = VM; if (G.gun === 'rifle' && V.rfHold) { V.rfHold.updateMatrixWorld(); return V.rfHold.localToWorld(v.copy(V.rfMz)) } if (G.gun === 'shotgun' && V.sgHold) { V.sgHold.updateMatrixWorld(); return V.sgHold.localToWorld(v.copy(V.sgMz)) } V.hold.updateMatrixWorld(); return V.hold.localToWorld(v.copy(V.match ? V.mzM : V.muzzle)) }
function vmReload(t) { const V = VM; if (!V.on || !V.act.reload || G.gun === 'shotgun' || G.gun === 'rifle') return; const a = V.act.reload; a.reset().setEffectiveTimeScale(a.getClip().duration / t).play(); a.crossFadeFrom(V.act.fire && V.act.fire.isRunning() ? V.act.fire : V.act.idle, 0.08, false) }


/* the match pistol for the Olympic events, "HK P9s with Sport version" by lightningocelot (CC BY 4.0): each part rides the bone that moves the same part of the everyday pistol */
const MF = { k: 1, x: 0, y: 0, z: 0 };
/* the new guns' steel and lacquer reflect the range they are on */
const ENVM = new Set(), envGun = (o, k = 1.15) => mats(o, m => { m.envMapIntensity = k; ENVM.add(m) }); function gunEnv(S) { const e = S.environment || null; for (const m of ENVM) if (m.envMap !== e) { if (!m.envMap !== !e) m.needsUpdate = true; m.envMap = e; if (S.environmentRotation) m.envMapRotation.copy(S.environmentRotation) } }
function buildMatch(g) { const V = VM, m = g.scene, old = V.old = [], bone = n => V.hold.getObjectByName(n); V.hold.traverse(o => { if (o.isMesh && GUNM.test(o.material.name)) old.push(o) }); const b = V.gunBox, w = new THREE.Group(); m.traverse(o => { clean(o); envGun(o); if (o.isMesh) o.frustumCulled = false }); w.add(m); m.scale.setScalar(MF.k); w.position.set((b.min.x + b.max.x) / 2 + MF.x, b.max.y - 0.1245 * MF.k + MF.y, b.max.z + MF.z); V.S.add(w); w.updateMatrixWorld(true); V.hold.updateMatrixWorld(true);
  V.mzM = V.hold.worldToLocal(w.localToWorld(new THREE.Vector3(0, 0.1085 * MF.k, -0.21 * MF.k))); V.ejM = V.hold.worldToLocal(w.localToWorld(new THREE.Vector3(0.012, 0.112 * MF.k, -0.09 * MF.k))); V.neu = []; for (const [n, to] of [['body', 'Weapon_55'], ['hammer', 'Weapon_55'], ['trigger', 'Weapon_55'], ['slide', 'Slide_53'], ['mag', 'Mag_51']]) { const o = m.getObjectByName(n); V.neu.push(o); bone(to).attach(o) } V.S.remove(w); setMatch(false) }
function setMatch(on) { const V = VM; V.match = !!(on && V.neu); if (!V.neu) return; for (const o of V.neu) o.visible = V.match; for (const o of V.old) o.visible = !V.match; /* player 2 shoots the same gun */ const v = SD.vm; if (v && v.neu) { for (const o of v.neu) o.visible = V.match; for (const o of v.old) o.visible = !V.match } }

/* the shotgun for the clays, "Italian Hunting Shotgun" by IcaroArrigoni (CC BY 4.0): true size, stock back past the shoulder, held low on the right */
function buildShotgun(g) { const V = VM, m = g.scene, h = V.sgHold = new THREE.Group(); m.traverse(o => { clean(o); envGun(o); if (o.isMesh) o.frustumCulled = false }); m.position.set(0.012, -0.095, -0.315); h.add(m); V.bolt = m.getObjectByName('bolt'); V.sgMz = new THREE.Vector3(0, -0.018, -0.99);
  h.visible = false; V.S.add(h); V.hullM = new THREE.MeshStandardMaterial({ color: 0xb3201a, roughness: 0.55 }) }
/* the foam blaster: "Nerf Gun" by TonyGalindo3d (CC BY 4.0), one model in three colours. The drum turns a sixth and the slide jumps with every dart */
function buildToys() { const V = VM, q = toyGuns(); if (!V.on || !q || V.foam) return; const o = q.scene; V.foam = new THREE.Group(); V.foam.add(o); o.scale.setScalar(0.92); o.traverse(m => { clean(m); if (m.isMesh) { m.frustumCulled = false; V.foamM = m.material } }); V.drum = o.getObjectByName('drum'); V.slideO = o.getObjectByName('slide'); V.slide0 = V.slideO.position.z; V.foamM.envMapIntensity = 1; V.skins = { std: V.foamM.map, rapid: q.rapid, spread: q.spread }; V.foam.visible = false; V.S.add(V.foam) }

// ---------- input: the cursor is the aim (mouse or light gun). Off screen or right click reloads ----------
const AIM = { x: innerWidth / 2, y: innerHeight * 0.5, out: false, fresh: false, hold: false };
addEventListener('pointerup', () => { AIM.hold = false }); addEventListener('pointercancel', () => { AIM.hold = false });
const XH = $('xh'), XH2 = $('xh2'), xhUp = () => SD.up ? XH2 : XH, EDGE = 6, edge = (x, y) => x <= EDGE || y <= EDGE || x >= innerWidth - 1 - EDGE || y >= innerHeight - 1 - EDGE;
const PLAY = () => G.state === 'play' || G.state === 'stand', inMenu = () => !PLAY() || G.paused;
addEventListener('pointermove', e => { if (G.bot && e.isTrusted) return; AIM.x = e.clientX; AIM.y = e.clientY; AIM.out = edge(e.clientX, e.clientY) });
const TOUCHY = HANDHELD; document.documentElement.classList.toggle('touch', TOUCHY);
addEventListener('pointerdown', e => {
  if (ATT.on) { unlock(); attStop(); e.preventDefault(); return }
  if (e.target.closest && e.target.closest('#tReload')) { unlock(); startReload(true); return }
  if (e.target.closest && e.target.closest('#tPause')) { if (PLAY() || (G.state === 'card' && G.mt.ready)) pause(); return }
  { const b = e.target.closest && e.target.closest('#sbx button'); if (b && PLAY() && !G.paused && e.button === 0) { unlock(); sandbox(b.dataset.op); return } }
  unlock(); if (G.bot && e.isTrusted && !SHOWCASE) stopBot();
  AIM.x = e.clientX; AIM.y = e.clientY; AIM.out = edge(e.clientX, e.clientY);
  if (G.state === 'card' && !G.paused && e.button === 0) G.mt.skip = true;
  if (inMenu()) return;
  if (G.gun === 'foam') { if (e.button === 0) AIM.fresh = AIM.hold = true; return }
  const ar = $('ammo').getBoundingClientRect();
  if (e.button === 2 || AIM.out || (!SD.on && e.clientX >= ar.left - 30 && e.clientY <= ar.bottom + 30)) { startReload(); return }
  if (e.button === 0) AIM.fresh = true;
});
document.addEventListener('mouseleave', () => { AIM.out = true });
addEventListener('contextmenu', e => e.preventDefault()); addEventListener('auxclick', e => e.preventDefault());
addEventListener('keydown', e => {
  if (e.repeat) return; const k = e.key.toLowerCase(); unlock(); if (ATT.on) { e.preventDefault(); attStop(); return } if ((k === 'escape' || k === 'p') && sheet()) return;
  if (k === 'b') { setBorder(!OPT.border); return }
  if (k === 'escape' || k === 'p') { if (PLAY() || (G.state === 'card' && G.mt.ready)) G.paused ? resume() : pause(); else if (G.state === 'select') toTitle(); return }
  if (k === '2' && G.state === 'title' && !document.querySelector('.sheet.on')) { startTwo(false); return }
  if (!inMenu() && C().free && SBK[k]) { e.preventDefault(); sandbox(SBK[k]); return }
  if ((k === 'r' || k === ' ') && !inMenu()) { e.preventDefault(); startReload() }
});
addEventListener('blur', () => { AIM.hold = false; if ((PLAY() || (G.state === 'card' && G.mt.ready)) && !G.paused && !G.bot) pause() });

// ---------- options ----------
const OPT = { border: store.get('border', false), bw: store.get('bw', 3), xh: store.get('xh', true) };
function setBorder(on) { OPT.border = on; store.set('border', on); document.documentElement.classList.toggle('border', on); $('oBorder').textContent = on ? 'On' : 'Off' }
function setBw(v) { OPT.bw = v; store.set('bw', v); document.documentElement.style.setProperty('--bw', v + 'vmin'); $('oBw').textContent = v }
setBorder(OPT.border); setBw(OPT.bw); $('oXh').textContent = OPT.xh ? 'On' : 'Off'; $('oVol').textContent = Math.round(AU.vol * 100) + '%';

// ---------- the game ----------
const MAG = 8, RT = { pistol: 1.05, shotgun: 1.25, rifle: RF.RT }, magN = () => G.mt && G.mt.q.mag ? G.mt.q.mag : G.gun === 'rifle' ? RF.MAG : MAG;
const G = { state: 'title', paused: false, t: 0, shots: 0, hits: 0, mag: MAG, rel: 0, cd: 0, beepAt: 0, mt: null, bot: false, camKick: 0, hitFlash: 0, ci: 0, li: 0, run: null, gun: 'pistol', flash: 0 };
const C = () => G.mt ? G.mt.c : COURSES[G.ci], L = () => G.mt ? G.mt.q : C().levels[G.li], pts = c => !!c.points;
const fmt = (c, v) => pts(c) ? Math.round(v).toLocaleString('en-CA') : v.toFixed(2), better = (c, a, b) => pts(c) ? a > b : a < b;
const key = (c, l) => `best.${c.id}.${l}`, bestOf = (c, l) => store.get(key(c, l), c.id === 'plates' && l === 0 ? store.get('best.plates', null) : null);
const medalOf = (c, l, v) => { const g = c.levels[l].goals, ok = q => pts(c) ? v >= q : v <= q; return v == null ? '' : ok(g[0]) ? 'gold' : ok(g[1]) ? 'silver' : ok(g[2]) ? 'bronze' : 'none' };
const MEDAL_NAME = { gold: 'Gold', silver: 'Silver', bronze: 'Bronze', none: 'No Medal' }, UNIT = c => c.id === 'clays' ? 'Clays' : pts(c) ? 'Points' : c.avg ? 'Second Average' : 'Seconds';
/* two menus: the gun range and the fantasy range, each with its sandboxes and its trials */
const TABS = [['tabG', 'gun', 'Gun Range'], ['tabF', 'fan', 'Fantasy Range']], halfOf = c => c.set === 'theme' ? 'fan' : 'gun'; let half = 'gun';
function buildMenus() {
  $('ver').textContent = 'Version ' + VERSION; $('chgList').innerHTML = CHANGES.map(([h, l]) => `<h4>${h}</h4>` + l.map(x => `<div>${x}</div>`).join('')).join(''); $('rounds').innerHTML = Array.from({ length: MAG }, () => '<i></i>').join('');
  const card = (c, i) => `<div class="card${c.set === 'theme' ? ' toy' : ''}"><div class="ph" style="background-image:url(assets/ui/${c.id}.webp)"></div><h3>${c.name}</h3><p>${c.how}</p><div class="lv">${c.levels.map((l, j) => { if (c.free) return `<button class="lvb p-free" data-c="${i}" data-l="${j}" aria-label="${c.name} Sandbox, ${l.sub}"${i === G.ci && j === G.li ? ' data-first' : ''}><b>${l.n}</b><span>Targets</span></button>`; const b = bestOf(c, j), m = medalOf(c, j, b) || 'open'; return `<button class="lvb p-${m}" data-c="${i}" data-l="${j}" aria-label="${c.name} Level ${j + 1}"${i === G.ci && j === G.li ? ' data-first' : ''}><b>${j + 1}</b><span>${b == null ? 'Start' : fmt(c, b)}</span></button>` }).join('')}</div></div>`;
  $('cards').className = half; TABS.forEach(([t, s]) => { $(t).classList.toggle('on', s === half); $(t).setAttribute('aria-pressed', s === half) });
  $('cards').innerHTML = [['free', 'Sandbox', 'No Clock. Pick How Many Targets'], ['trial', 'Trials', '']].map(([s, n, t]) => { const l = COURSES.map((c, i) => [c, i]).filter(([c]) => halfOf(c) === half && !!c.free === (s === 'free')); return `<div class="sec" role="heading" aria-level="3" data-s="${s}">${n}<span>${t || `${l.length} Ranges, ${l.length * 3} Levels, Medals To Win`}</span></div>` + l.map(q => card(...q)).join('') }).join('');
  $('cards').querySelectorAll('.lvb').forEach(b => { const c = COURSES[b.dataset.c], j = +b.dataset.l; b.onclick = () => { unlock(); if (paid(1)) begin(+b.dataset.c, j) }; b.onpointerenter = b.onfocus = () => tip(c, j) }); let n = 0, g = 0; for (const c of COURSES) if (!c.free) c.levels.forEach((l, j) => { const m = medalOf(c, j, bestOf(c, j)); if (m && m !== 'none') n++; if (m === 'gold') g++ }); tip.n = 0; const mb = store.get('match.best', null); $('tally').textContent = `${n} Of ${NT * 3} Medals, ${g} Gold` + (mb ? `. Best Match ${mb.toLocaleString('en-CA')}` : ''); if (G.mt) return; if (halfOf(C()) === half) tip(C(), G.li); else { const i = COURSES.findIndex(c => halfOf(c) === half && c.free); tip(COURSES[i], 0) }
}
function tip(c, j) { if (c.free) { $('tip').innerHTML = `<b>${c.name}, ${c.levels[j].sub}</b><span>${c.tip}</span><em>Randomize And Reset Any Time</em>`; return } const l = c.levels[j], b = bestOf(c, j); $('tip').innerHTML = `<b>${c.name}, Level ${j + 1}</b><span>${l.sub}</span><em>Gold ${fmt(c, l.goals[0])} &nbsp; Silver ${fmt(c, l.goals[1])} &nbsp; Bronze ${fmt(c, l.goals[2])}${b != null ? ` &nbsp; Your Best ${fmt(c, b)}` : ''}</em>` }
const SCR = ['title', 'select', 'res', 'pause', 'settings', 'changes', 'how', 'cred'];
const screen = id => { window.jssCursor && jssCursor.play(id == null); for (const s of SCR) $(s).classList.toggle('on', s === id) };
const hud = on => $('hud').classList.toggle('on', on);
function prompt(txt, ms, or) { const p = $('prompt'); p.textContent = txt; p.classList.toggle('or', !!or); p.classList.toggle('small', txt.length > 9); p.classList.add('on'); clearTimeout(prompt.h); if (ms) prompt.h = setTimeout(() => p.classList.remove('on'), ms) }
/* a score or a warning that pops where you were aiming */
function say(txt, bad) { const d = document.createElement('div'); d.className = 'pop' + (bad ? ' bad' : ''); d.textContent = txt; d.style.left = clamp(AIM.x, 120, innerWidth - 120) + 'px'; d.style.top = clamp(AIM.y - 46 * PXK(), 90, innerHeight - 90) + 'px'; $('hud').appendChild(d); setTimeout(() => d.remove(), 900) }
function hudAmmo() { if (SD.on) return sideAmmo(); const r = $('rounds').children; for (let i = 0; i < r.length; i++) { r[i].classList.toggle('spent', i >= G.mag); r[i].classList.toggle('hide', !!(G.mt && G.mt.q.mag) && i >= G.mt.q.mag) } $('rounds').classList.toggle('sg', G.gun === 'shotgun'); $('rounds').classList.toggle('rf', G.gun === 'rifle'); $('rounds').classList.toggle('hide', G.gun === 'foam'); $('reloadTip').classList.toggle('on', G.mag === 0 && G.rel <= 0 && G.state === 'play' && !(G.mt && G.mt.q.noRel)) }
let foamK = ''; function hudFoam() { const m = G.run.mult(), t = G.run.powTxt(), k = m + t; if (k === foamK) return; foamK = k; $('combo').textContent = 'x' + m; $('combo').classList.toggle('on', m > 1); $('ammoTip').textContent = t }
/* a score at the target itself, so it reads where you hit */
function sayAt(x, y, txt, m) { if ($('hud').querySelectorAll('.pop').length > 14) return; const d = document.createElement('div'); d.className = 'pop foamPop m' + m; d.textContent = txt; d.style.left = clamp(x, 0.05, 0.95) * innerWidth + 'px'; d.style.top = clamp(y, 0.12, 0.92) * innerHeight + 'px'; $('hud').appendChild(d); setTimeout(() => d.remove(), 700) }
let pipKey = ''; function hudPips(force) { const l = G.run ? G.run.pips() : [], k = l.join(''); if (k === pipKey && !force) return; pipKey = k; const p = $('pips'); if (p.children.length !== l.length) p.innerHTML = l.map(() => '<i></i>').join(''); l.forEach((v, i) => p.children[i].classList.toggle('on', !!v)) }
function hudVal() { if (G.mt) return mtHud(); const c = C(), r = G.run; if (c.free) { const [a, n] = r.count(), dn = a >= n && G.gun !== 'shotgun'; $('tVal').textContent = `${a} / ${n}`; $('tBest').textContent = (r.info ? r.info() + '   ' : '') + (G.shots && !r.foam ? `${Math.min(100, Math.round(100 * G.hits / G.shots))}% Accuracy` : ''); if (dn && !r.sbDone) { prompt('All Clear', 1300, true); play('ding2', { vol: 0.5, vary: 0 }) } r.sbDone = dn; $('sbx').classList.toggle('done', dn); return } $('tVal').textContent = pts(c) ? Math.round(r.value()).toLocaleString('en-CA') : (r.clock ? r.clock() : r.time).toFixed(2); const b = bestOf(c, G.li), x = r.clockTxt ? r.clockTxt() : ''; $('tBest').textContent = x || (b != null ? 'Best ' + fmt(c, b) : pts(c) ? 'Gold ' + fmt(c, L().goals[0]) : 'Gold ' + L().goals[0].toFixed(2)) }

function clearRun() { if (G.run) { G.run.end(); G.run = null } clearFX() }
/* a place is built the first time you go there, behind the loading sign */
let loading = null, loadName = ''; const ready1 = id => !!VEN[id] && VEN[id].warm;
async function need(id) { if (ready1(id)) return; if (loading) return loading; loading = (async () => { const l = $('load'); $('loadT').textContent = 'Opening ' + (loadName || (COURSES.find(c => c.venue === id) || {}).name); bar.start(id); l.classList.remove('gone'); await new Promise(r => setTimeout(r, 560)); const t = performance.now(); VEN[id] = await BUILD[id](); await loaded(); await sharedReady(id); bar.prep('Setting Out The Targets'); await warmVenue(id); bar.set(100); await new Promise(r => setTimeout(r, 180)); console.info('built', id, Math.round(performance.now() - t), 'ms'); last = performance.now(); l.classList.add('gone'); loading = null })(); return loading }
function begin(ci, li) { mtOff(); if (COURSES[ci].free) SB.fresh(); const v = COURSES[ci].venue; if (!ready1(v)) { if (loading) return loading; loadName = COURSES[ci].name; return need(v).then(() => start(ci, li)) } start(ci, li) }
function start(ci, li) { G.ci = ci; G.li = li; const c = C(), l = L(); store.set('last', [c.id, li]); stage(c, l); $('zName').textContent = c.name; $('zSub').textContent = `Level ${li + 1}: ${l.sub}`; G.state = 'stand';
  SBT = null; $('sbx').classList.toggle('on', !!c.free); if (c.free) { $('zSub').textContent = 'Sandbox'; sbMark(); G.beepAt = G.t + 0.5 } else G.beepAt = G.t + rnd(1.5, 2.4); prompt(c.free ? '' : 'Standby', c.free ? 1 : 0); post(`${c.name}: ${c.how}`) }
/* the place, the gun and the targets for one round */
function stage(c, l) { SBT = null; clearRun(); go(c.venue); G.gun = c.gun; if (VM.on) { VM.hold.visible = G.gun === 'pistol'; if (VM.rfHold) { VM.rfHold.visible = G.gun === 'rifle'; VM.rfT = 9 } G.q = 0; setMatch(c.match); gunEnv(W.S); if (VM.sgHold) VM.sgHold.visible = G.gun === 'shotgun'; if (VM.foam) VM.foam.visible = G.gun === 'foam' } $('hud').classList.toggle('foam', G.gun === 'foam'); AIM.hold = false;
  cam.userData.look = null; cam.fov = l.fov; cam.updateProjectionMatrix(); G.run = l.seed ? seeded(l.seed, () => build(l, W)) : build(l, W); G.run.roll = rolls(l.seed); wire(G.run); G.shake = 0; W.S.updateMatrixWorld(true);
  screen(null); hud(true); G.paused = false; G.mag = magN(); G.rel = 0; G.shots = 0; G.hits = 0; hudAmmo(); $('ammoTip').textContent = G.gun === 'foam' ? 'Hold To Fire' : 'Right Click Or R To Reload'; foamK = ''; $('combo').classList.remove('on'); hudPips(true); hudVal() }
/* ---------- sandbox: the buttons are shot like anything else. New targets rise out of the ground, old ones sink into it ---------- */
const SBK = { n: 'mix', t: 'reset', 1: '0', 2: '1', 3: '2', l: 'leave' }; let SBT = null;
function sbMark() { document.querySelectorAll('#sbx [data-op]').forEach(b => b.classList.toggle('sel', b.dataset.op === String(G.li))) }
function sandbox(op) { if (!C().free || SBT || G.state !== 'play') return; if (op === 'leave') { toSelect(); return } play('click', { vol: 0.6 }); if (op === 'mix') SB.fresh(); else if (op !== 'reset') { if (+op === G.li) return; G.li = +op; store.set('last', [C().id, G.li]); sbMark() }
  G.shots = G.hits = 0; G.mag = magN(); G.rel = 0; hudAmmo(); prompt('', 1); if (G.run.sb) { G.run.sb.set(L().n, SB.seed); G.run.sbDone = false; hudPips(true); hudVal(); return } G.run.live = false; SBT = { a: 0, up: false }; at('carrier', new THREE.Vector3(0, 0, -9), cam, { shot: false, vol: 0.35, loop: true, stop: 0.75, rate: 1.5 }) }
function stepSb(dt) { if (!SBT) return; const T = 0.3, H = C().id === 'sb-long' ? 5 : 3.2; SBT.a += dt; const k = Math.min(1, SBT.a / T); G.cd = 0.1; if (!SBT.up) { G.run.g.position.y = -H * k * k; if (k >= 1) { G.run.end(); clearFX(); G.run = build(L(), W); wire(G.run); G.run.g.position.y = -H; W.S.updateMatrixWorld(true); SBT = { a: 0, up: true }; hudPips(true) } } else { G.run.g.position.y = -H * (1 - k) * (1 - k); if (k >= 1) { G.run.g.position.y = 0; G.run.live = true; SBT = null } } }
function wire(r) { r.say = say; r.shout = prompt; r.shake = v => { G.shake = Math.min(1.6, (G.shake || 0) + v) }; r.sayAt = sayAt; r.busy = () => G.rel > 0; r.topUp = n => { if (G.mag < n && G.rel <= 0) startReload() }; r.onHit = () => { G.hits++; XH.classList.add('hit'); G.hitFlash = 0.08 } }
function finish() { G.state = 'ending'; G.endT = 0; G.val = G.run.value(); $('reloadTip').classList.remove('on'); hudVal(); hudPips(); prompt(G.run.foam ? 'Time Up' : pts(C()) ? 'Cease Fire' : 'Clear', 900, true); $('combo').classList.remove('on') }
/* each level of each range keeps its own ten best */
const boardOf = (c, j) => ({ key: `top.${c.id}.${j}`, title: `Top 10: ${c.name}, Level ${j + 1}`, low: !pts(c), big: v => fmt(c, v), unit: UNIT(c), sub: o => MEDAL_NAME[medalOf(c, j, o.s)] });
let runAt = 0;
function showResults() { G.state = 'done';
  const c = C(), v = G.val, med = medalOf(c, G.li, v), best = bestOf(c, G.li), nb = best == null || better(c, v, best); if (nb && !G.bot) { store.set(key(c, G.li), v); if (G.run.holes) store.set('card.bull', G.run.holes.slice(0, 12)) } const g = L().goals;
  $('rTitle').textContent = `${c.name}, Level ${G.li + 1}`; $('rTime').innerHTML = fmt(c, v) + `<small>${G.run.max && pts(c) ? 'Of ' + G.run.max + ' ' : ''}${UNIT(c)}</small>`; const mb = $('rMedal'); mb.textContent = MEDAL_NAME[med]; mb.className = 'medalBadge m-' + med;
  $('rShots').textContent = G.shots; $('rHits').textContent = G.hits; $('rAcc').textContent = Math.min(100, Math.round(100 * G.hits / Math.max(1, G.shots))) + '%'; $('rBest').textContent = fmt(c, nb && !G.bot ? v : best ?? v); $('rNew').classList.toggle('hide', !(nb && !G.bot && best != null));
  const up = { none: [2, 'Bronze'], bronze: [1, 'Silver'], silver: [0, 'Gold'] }[med]; $('rGoals').textContent = up ? pts(c) ? `${fmt(c, Math.ceil(g[up[0]] - v))} more for ${up[1]}.` : `${(v - g[up[0]]).toFixed(2)} seconds off ${up[1]}.` : 'Top Medal. Beat Your Own Best Next.';
  const nx = G.li < c.levels.length - 1 ? [G.ci, G.li + 1] : G.ci < NT - 1 ? [G.ci + 1, 0] : null, bn = $('bNext'); bn.classList.toggle('hide', !nx); if (nx) { bn.textContent = nx[1] ? 'Next Level' : 'Next Range'; bn.onclick = () => begin(...nx) } const good = med !== 'none' && nx; bn.classList.toggle('go', !!good); $('bAgain').classList.toggle('go', !good); $('bAgain').textContent = 'Shoot Again'; runAt = G.bot ? 0 : enterRun(boardOf(c, G.li), v); if (runAt) $('rGoals').textContent += ` Place ${runAt} On The Top 10.`; $('bRTop').textContent = runAt ? 'Sign Top 10' : 'Top 10'; $('bRTop').classList.remove('hide');
  screen('res'); buildMenus(); post(`${c.name}: ${fmt(c, v)} ${UNIT(c)}, ${MEDAL_NAME[med]}`); if (window.__log) __log.push([c.id, G.li + 1, fmt(c, v), MEDAL_NAME[med], G.shots, G.hits]);
  if (G.bot) setTimeout(() => { if (G.bot && G.state === 'done' && !Q.has('hold')) { const k = BOTL ? 0 : 1; { const nc = (G.ci + k) % NT; begin(nc, Math.min(G.li, COURSES[nc].levels.length - 1)) } } }, 3000);
}
/* ---------- Match Mode: ten rounds dealt from every range, three misses allowed. The round card doubles as the loading sign ---------- */
const nCA = v => Math.round(v).toLocaleString('en-CA'), WORD = ['No', 'One', 'Two', 'Three'], GUNS = { pistol: 'Pistol', shotgun: 'Shotgun', rifle: 'Scoped Rifle', foam: 'Dart Blaster' };
function mtOff() { G.mt = null; sideOff(); $('mcard').classList.remove('on'); $('load').classList.remove('mt'); $('mrow').innerHTML = '' }
/* two players take turns at the same round, each with their own score, misses and streak. The match reads and writes whoever is up */
const PKEY = ['score', 'miss', 'streak', 'res', 'shots', 'hits'], who = M => M.n > 1 ? `Player ${M.p + 1}, ` : M.sp ? `${spName(M.sp)}, ` : '';
/* sp: a match dealt from a number. { d } is the daily of that date, { n, day } a day of The Season. The rounds are the same every time, so it is a race against your own last card */
const spName = sp => sp.d ? 'Daily Match' : `Day ${sp.day + 1}`, seasonNow = () => readSeason(store.get('season', null)), dailyNow = () => readDaily(store.get('daily', null));
function spDeal(sp) { return sp.d ? dealFrom(POOL, dailySeed(sp.d)) : dealFrom(POOL, seasonSeed(sp.n, sp.day), hostsOf(sp.n)[sp.day][0]) }
function spOld(sp) { return sp.d ? dailyNow().find(c => c.d === sp.d) || null : seasonNow().days[sp.day] }
function mtAdv(M) { if (M.P.every(p => p.miss >= LIVES)) return false; do { if (++M.p >= M.n) { M.p = 0; M.i++ } if (M.i >= M.Q.length) return false } while (M.P[M.p].miss >= LIVES); return true }
/* a day of a season that has been signed since */
const staleDay = sp => sp && !sp.d && !G.bot && sp.n !== seasonNow().n;
function mtStart(n = 1, sp = null, side = false) { if (loading) return; if (staleDay(sp)) return openSeason(); sheet(); clearRun(); mtOff(); if (side) sideOn(); $('hud').classList.toggle('side', side); const Q0 = side ? dealSide(POOL, store.get('side.last', [])) : sp ? spDeal(sp) : Q.get('deal') ? Q.get('deal').split(',').map(k => k.split(':')).map(([k, d], i, a) => { const c = POOL.find(p => p.k === k), z = d == null ? i / Math.max(1, a.length - 1) : +d; return { ...c.make(z), k, name: c.name, venue: c.venue, gun: c.gun, match: c.match, d: z, last: i === a.length - 1 } }) : deal(ATT.on ? POOL.filter(c => c.venue === 'bay') : POOL, store.get('match.last', [])); if (side) store.set('side.last', Q0.map(q => q.k)); else if (!G.bot && !sp) store.set('match.last', Q0.map(q => q.k));
  const M = G.mt = { Q: Q0, n, p: -1, i: 0, P: Array.from({ length: n }, () => ({ score: 0, miss: 0, streak: 0, res: [], shots: 0, hits: 0 })) }; M.sp = sp; M.run = []; M.old = sp && spOld(sp); /* only the first try at a daily is written down */ M.first = !!sp && !!sp.d && !M.old; /* and it counts from the moment it starts */ if (M.first && !G.bot) store.set('daily', putDaily(dailyNow(), sp.d, { s: 0, r: 0, full: false, run: [] })); for (const k of PKEY) Object.defineProperty(M, k, { get: () => M.P[Math.max(0, M.p)][k], set: v => { M.P[Math.max(0, M.p)][k] = v } }); M.side = side; $('mcard').classList.toggle('duo', n > 1 && !side); $('sbx').classList.remove('on'); mtAdv(M); mtNext() }
/* where you stand against your last card at this same round */
function mtRace(M) { const o = M.old && M.old.run, i = M.run.length - 1; if (!o || i < 0 || o[i] == null) return ''; const d = M.score - o[i]; return d ? `${nCA(Math.abs(d))} ${d > 0 ? 'Ahead' : 'Behind'}` : 'Level With Last Time' }
function mtRow(el) { const M = G.mt; if (M.side) { el.innerHTML = M.Q.map((q, i) => `<i class="${M.P[0].res[i] == null ? i === M.i ? 'now' : '' : ['s1', 's2', 's0'][M.P[0].res[i]]}"></i>`).join(''); return } el.innerHTML = M.Q.map((q, i) => `<i class="${M.res[i] == null ? i === M.i ? 'now' : '' : M.res[i] ? 'ok' : 'no'}"></i>`).join('') }
function mtNext() { const M = G.mt, q = M.q = M.Q[M.i]; M.c = { id: 'match', name: q.name, venue: q.venue, gun: q.gun, match: q.match, how: q.goal, levels: [q] }; clearRun(); G.state = 'card'; G.paused = false; M.skip = false; M.ready = false; M.left = q.time || 0; M.tick = 4; M.dry = 0; screen(null); prompt('', 1);
  $('mRound').textContent = who(M) + (q.last ? 'Final Round, Double Points' : `Round ${M.i + 1} Of ${M.Q.length}`); $('mcard').classList.toggle('p2', M.p === 1); $('mName').textContent = q.name; $('mGoal').textContent = q.goal; $('mTime').textContent = q.time ? `${q.time} Seconds` : 'No Clock'; $('mGun').textContent = GUNS[q.gun]; $('mLife').textContent = LIVES - M.miss === 1 ? 'Last Chance' : `${WORD[LIVES - M.miss]} Misses Left`; $('mLife').classList.toggle('last', LIVES - M.miss === 1); $('mScore').textContent = M.n > 1 ? M.P.map((p, i) => `P${i + 1}  ${nCA(p.score)}`).join('     ') : `Score ${nCA(M.score)}`; { const t = mtRace(M); $('mRace').textContent = t; $('mRace').classList.toggle('hide', !t) } mtRow($('mDots')); if (M.side) { $('mRound').textContent = q.last ? 'Final Round, Double Points' : `Round ${M.i + 1} Of ${M.Q.length}`; $('mLife').textContent = ''; $('mScore').innerHTML = `<b class="c1">Player 1  ${nCA(M.P[0].score)}</b><b class="c2">Player 2  ${nCA(M.P[1].score)}</b>` } $('mcard').classList.add('on'); post(`${$('mRound').textContent}: ${q.name}. ${q.goal}`);
  if (ready1(q.venue)) return mtSet(M, M.n > 1 ? 4 : M.i ? 2.6 : 3.2); hud(false); $('load').classList.add('mt'); loadName = q.name; need(q.venue).then(() => { if (G.mt !== M) return; $('load').classList.remove('mt'); mtSet(M, M.n > 1 ? 3 : 1.8) }) }
function mtSet(M, t) { stage(M.c, M.q); if (M.side) { sideRound(magN()); sideAmmo(); asTwo(G, AIM, VM, sideAmmo); sideHud() } M.cardT = M.card0 = t; M.ready = true; $('zName').textContent = $('mRound').textContent; $('zSub').textContent = M.q.goal; mtRow($('mrow')); if (M.q.noRel) $('ammoTip').textContent = 'No Reload'; if (!document.hasFocus() && !G.bot) pause() }
function mtCard(dt) { const M = G.mt; if (!M.ready) return; M.cardT -= dt; if (M.cardT > 0 && !(M.skip && M.card0 - M.cardT > 0.7)) { M.skip = false; return } $('mcard').classList.remove('on'); G.state = 'stand'; G.beepAt = G.t + rnd(1, 1.7); prompt('Standby') }
function mtHud() { const M = G.mt, q = M.q, r = G.run; if (M.side) { $('tVal').textContent = q.time ? Math.max(0, M.left).toFixed(1) : ''; $('tVal').classList.toggle('hot', !!q.time && M.left < 3 && G.state === 'play'); $('tBest').textContent = ''; return sideHud() } $('tVal').textContent = q.left ? q.left(r) : Math.max(0, M.left).toFixed(1); $('tVal').classList.toggle('hot', !!q.time && M.left < 3 && G.state === 'play'); const m = multOf(M.streak); $('tBest').textContent = r.goalTxt ? r.goalTxt() : `Score ${nCA(M.score)}${m > 1 ? `   Streak x${m}` : ''}` }
/* every frame of a live round: cleared, lost, or still going */
function mtJudge(dt) { const M = G.mt, q = M.q, r = G.run; if (q.time) { M.left -= dt; if (M.left < M.tick - 1 && M.left > 0) { M.tick = Math.ceil(M.left); if (M.tick <= 3) play('tick', { bus: AU.ui, vol: 0.7, vary: 0 }) } }
  if (M.side) return sideJudge(M, q, r);
  if (r.fail || r.bad) return mtEnd(false, r.fail || 'White Card'); if (r.done()) return q.pass && !q.pass(r) ? mtEnd(false, 'Not Enough') : mtEnd(true); if (q.time && M.left <= 0) return mtEnd(false, 'Out Of Time');
  /* an empty gun loses the round, once anything already falling or about to go bang has finished */ if (q.noRel && G.mag === 0 && (M.dry += dt) > 0.9) mtEnd(false, 'Out Of Shots') }
function mtEnd(ok, why) { const M = G.mt, p = scoreOf(M.q, G.run, ok, M.left, G.shots, G.hits, M.streak); G.state = 'ending'; G.endT = 0; AIM.hold = false; M.res[M.i] = ok; M.score += p; M.shots += G.shots; M.hits += G.hits; if (ok) M.streak++; else { M.streak = 0; M.miss++ } M.run.push(M.score); if (M.first && !G.bot) store.set('daily', putDaily(dailyNow(), M.sp.d, mtCardOf(M))); $('reloadTip').classList.remove('on'); $('combo').classList.remove('on'); mtRow($('mrow')); hudPips(); mtHud(); prompt(ok ? `Cleared  +${nCA(p)}` : why, 1400, ok); if (ok) play(M.q.last ? 'jackpot' : 'ding2', { bus: AU.ui, vol: 0.55, vary: 0 }); else play('beep', { bus: AU.ui, rate: 0.55, vol: 0.5, vary: 0 }); if (window.__log) __log.push([M.i + 1, M.q.k, ok ? 'ok' : why, p, +M.left.toFixed(1), M.q.time || 0, G.shots, G.hits]) }
const mtCardOf = M => ({ s: M.score, r: M.res.filter(Boolean).length, full: M.run.length === M.Q.length, run: M.run });
function mtResults() { G.state = 'done'; const M = G.mt; if (M.side) return sideResults(M); if (M.sp) return spResults(M); /* two players: the sheet shows the winner */ M.p = M.P.reduce((b, p, i) => p.score > M.P[b].score ? i : b, 0); const tie = M.n > 1 && M.P[0].score === M.P[1].score, n = M.res.filter(Boolean).length, v = M.score, best = store.get('match.best', null), nb = best == null || v > best; if (nb && !G.bot) store.set('match.best', v); const med = v >= MGOALS[0] ? 'gold' : v >= MGOALS[1] ? 'silver' : v >= MGOALS[2] ? 'bronze' : 'none', up = { none: [2, 'Bronze'], bronze: [1, 'Silver'], silver: [0, 'Gold'] }[med];
  $('rTitle').textContent = M.n > 1 ? tie ? 'A Tie' : `Player ${M.p + 1} Wins` : M.miss >= LIVES ? 'Match Over' : n === M.Q.length ? 'Perfect Match' : 'Match Complete'; $('rTime').innerHTML = nCA(v) + '<small>Points</small>'; const mb = $('rMedal'); mb.textContent = MEDAL_NAME[med]; mb.className = 'medalBadge m-' + med; $('rShots').textContent = M.shots; $('rHits').textContent = M.hits; $('rAcc').textContent = Math.min(100, Math.round(100 * M.hits / Math.max(1, M.shots))) + '%'; $('rBest').textContent = nCA(nb && !G.bot ? v : best ?? v); $('rNew').classList.toggle('hide', !(nb && !G.bot && best != null));
  $('rGoals').textContent = (M.n > 1 ? M.P.map((p, i) => `Player ${i + 1}: ${nCA(p.score)}`).join(', ') + '. ' : '') + `${n} Of ${M.Q.length} Rounds Cleared. ` + (up ? `${nCA(MGOALS[up[0]] - v)} more for ${up[1]}.` : 'Top Medal. Beat Your Own Best Next.'); $('bNext').classList.add('hide'); $('bRTop').textContent = 'Top 10'; $('bRTop').classList.remove('hide'); $('bAgain').textContent = 'New Match'; $('bAgain').classList.add('go'); mtRow($('mrow')); hud(false); screen('res'); buildMenus(); post(`Match: ${nCA(v)} Points, ${MEDAL_NAME[med]}`); if (!G.bot && !Q.has('deal')) enterRuns(M.P.map((p, i) => ({ s: p.score, r: p.res.filter(Boolean).length, who: M.n > 1 ? `Player ${i + 1}` : '' }))) }
/* a daily or a season day: its own best and its own save, so normal matches, their best and the Top 10 stay as they were */
function spResults(M) { const sp = M.sp, c = mtCardOf(M), v = c.s, old = M.old, best = old ? Math.max(old.s, v) : v, med = v >= MGOALS[0] ? 'gold' : v >= MGOALS[1] ? 'silver' : v >= MGOALS[2] ? 'bronze' : 'none'; let note = '', got = null;
  if (sp.d) note = M.first ? 'That Was The One That Counts. Come Back Tomorrow For A New Ten.' : `Practice. Your Score For ${dayName(sp.d)} Stays ${nCA(old.s)}.`;
  else { const S = seasonNow(), was = sentHome(); if (!G.bot && S.n === sp.n) { got = addDay(S, sp.day, c); /* it may be on the table already, for a medal */ if (was.includes(RANGE[got.prize])) got.prize = ''; store.set('season', S) } const h = hostsOf(sp.n)[sp.day]; note = `Season Score ${nCA(totalOf(S))}, Best ${COUNT} Of 6 Days. ` + (got && got.done ? 'All Six Days Shot. Sign Your Card.' : got && got.prize ? `${h[1]} Sent Something Home.` : c.full ? `${shotDays(S)} Of 6 Days Shot.` : 'Play All Ten Rounds To Finish The Day.') }
  $('rTitle').textContent = `${spName(sp)}, ${sp.d ? dayName(sp.d) : hostsOf(sp.n)[sp.day][1]}`; $('rTime').innerHTML = nCA(v) + '<small>Points</small>'; const mb = $('rMedal'); mb.textContent = MEDAL_NAME[med]; mb.className = 'medalBadge m-' + med; $('rShots').textContent = M.shots; $('rHits').textContent = M.hits; $('rAcc').textContent = Math.min(100, Math.round(100 * M.hits / Math.max(1, M.shots))) + '%'; $('rBest').textContent = nCA(sp.d ? (old ? old.s : v) : best); $('rNew').classList.toggle('hide', !!sp.d || !old || v <= old.s);
  $('rGoals').textContent = `${c.r} Of ${M.Q.length} Rounds Cleared. ${note}`; $('bNext').classList.add('hide'); $('bRTop').classList.remove('hide'); $('bRTop').textContent = sp.d ? 'Daily Match' : 'The Season'; $('bAgain').textContent = sp.d ? 'Practice' : 'Shoot It Again'; $('bAgain').classList.add('go'); mtRow($('mrow')); hud(false); screen('res'); buildMenus(); post(`${$('rTitle').textContent}: ${nCA(v)} Points, ${MEDAL_NAME[med]}`) }
/* ---------- Side By Side: both shoot at once, on the same targets (side.js) ---------- */
let CAB = null;
function sideOn() { SD.on = true; OFF.x = [-0.085, 0.075]; secondHands(VM, GUNM); SD.aim.x = innerWidth * 0.62; SD.aim.y = innerHeight * 0.55; SD.aim.out = false; $('xh2').classList.add('on'); document.documentElement.classList.add('two') }
function sideOff() { if (!SD.on) return; SD.on = false; OFF.x = [0, 0]; if (SD.vm) SD.vm.hold.visible = false; $('xh2').classList.remove('on'); $('hud').classList.remove('side'); document.documentElement.classList.remove('two'); if (CAB) CAB.release() }
function sideAmmo() { const el = $(SD.up ? 'rounds2' : 'rounds1'); if (el.children.length !== MAG) el.innerHTML = '<i></i>'.repeat(MAG); for (let i = 0; i < MAG; i++) el.children[i].classList.toggle('spent', i >= G.mag) }
let sideK = ''; function sideHud() { const M = G.mt, a = M.P.map((p, i) => nCA(p.score + SD.pts[i] * (G.state === 'ending' ? 0 : 1))), k = a.join('|'); if (k === sideK) return; sideK = k; $('sc1').textContent = a[0]; $('sc2').textContent = a[1] }
function sideJudge(M, q, r) { if (fines(r)) { play('beep', { bus: AU.ui, rate: 0.55, vol: 0.5, vary: 0 }); prompt(`Player ${SD.last + 1}  -200`, 900) } tally(r); if (r.done() || (q.time && M.left <= 0)) sideEnd(M, q) }
function sideEnd(M, q) { const { w, got } = settle(q.last); G.state = 'ending'; G.endT = 0; AIM.hold = SD.aim.hold = AIM.fresh = SD.aim.fresh = false; M.P[0].res[M.i] = w; M.P.forEach((p, i) => { p.score += got[i]; const g = i ? SD.g : G; p.shots += g.shots; p.hits += g.hits; if (w === i) p.won = (p.won || 0) + 1 }); mtRow($('mrow')); hudPips(); sideK = ''; sideHud(); prompt(w === 2 ? 'Shared Round' : `Player ${w + 1} Takes It`, 1800, true); play(q.last ? 'jackpot' : 'ding2', { bus: AU.ui, vol: 0.55, vary: 0 }); if (window.__log) __log.push([M.i + 1, q.k, 'side', w, ...SD.pts, G.shots, SD.g.shots]) }
function sideResults(M) { const [a, b] = M.P, w = a.score === b.score ? -1 : a.score > b.score ? 0 : 1, p = M.P[Math.max(0, w)], o = M.P[w === 1 ? 0 : 1]; sideOff(); $('rTitle').textContent = w < 0 ? 'A Tie' : `Player ${w + 1} Wins`; $('rTime').innerHTML = nCA(p.score) + '<small>Points</small>'; const mb = $('rMedal'); mb.textContent = w < 0 ? 'Tie' : `${p.score && Math.round(p.score - o.score) ? '+' + nCA(p.score - o.score) : ''}`; mb.className = 'medalBadge m-gold'; $('rShots').textContent = p.shots; $('rHits').textContent = p.hits; $('rAcc').textContent = Math.min(100, Math.round(100 * p.hits / Math.max(1, p.shots))) + '%'; $('rBest').textContent = nCA(p.score); $('rNew').classList.add('hide');
  $('rGoals').textContent = `Player 1: ${nCA(a.score)}, ${a.won || 0} Of ${M.Q.length} Rounds. Player 2: ${nCA(b.score)}, ${b.won || 0} Of ${M.Q.length} Rounds.`; $('bNext').classList.add('hide'); $('bRTop').classList.add('hide'); $('bAgain').textContent = 'Rematch'; $('bAgain').classList.add('go'); hud(false); screen('res'); buildMenus(); post($('rTitle').textContent) }
/* player 2's half of every frame: his gun, his hands, his crosshair */
function stepTwo(dt) { if (!SD.on) return; asTwo(G, AIM, VM, () => { if (!G.paused) { G.cd -= dt; if (G.rel > 0 && (G.rel -= dt) <= 0) { G.mag = magN(); G.rel = 0; hudAmmo() } if (AIM.fresh) { AIM.fresh = false; if (PLAY()) { if (AIM.out) startReload(); else fire() } } if (G.q && G.cd <= 0) { G.q = 0; if (PLAY() && !AIM.out) fire() } }
    if (SD.vm) { VM.mx.update(G.paused ? 0 : dt); for (let n = Math.ceil(dt / 0.004), h = dt / n; n-- > 0;) for (const [k, w, z] of [['p', 21, 0.62], ['y', 19, 0.6], ['r', 20, 0.55], ['z', 26, 0.7]]) { const s = VM.sp[k]; s[1] += (-s[0] * w * w - 2 * z * w * s[1]) * h; s[0] += s[1] * h }
      VM.hold.visible = G.gun === 'pistol'; stepHold(VM, 'pistol', dt, clamp(AIM.x / innerWidth * 2 - 1, -1, 1), clamp(1 - AIM.y / innerHeight * 2, -1, 1), G.t + 2); const sp = VM.sp; pose(VM.hold, 'pistol', sp.p[0], sp.y[0], sp.r[0] - 0.02, -sp.p[0] * 0.03, sp.z[0]) } });
  if (SD.hf > 0 && (SD.hf -= dt) <= 0) XH2.classList.remove('hit'); XH2.style.transform = `translate(${SD.aim.x}px,${SD.aim.y}px)`; XH2.classList.toggle('out', SD.aim.out) }
/* the cabinet: guns in joystick mode, controllers for player 2, coin and start keys. Its own demo stays off: this game has one */
const cabAt = [[0, 0], [0, 0]]; let cabMsg = 0; function notice(t) { const e = $('cabN'); e.textContent = t; e.classList.add('on'); clearTimeout(cabMsg); cabMsg = setTimeout(() => e.classList.remove('on'), 2600) }
const live = () => PLAY() || (G.state === 'card' && G.mt && G.mt.ready);
const paid = n => !CAB || CAB.pay(n), startTwo = side => { unlock(); if (side && !CAB.canJoin(1)) return; if (paid(2)) mtStart(2, null, side) };
function setupCab() { CAB = createCabinet({ key: 'gr', state: () => ATT.on ? 'demo' : live() ? G.paused ? 'pause' : 'play' : G.state, joined: i => !i || SD.on, busy: () => !!loading || !!ATT.on || !!document.querySelector('.sheet.on'), /* keys the game keeps: anything during the demo, the sandbox sizes, and Start 2 with one gun in the house (two players in turn) */ mine: e => !!ATT.on || (PLAY() && !G.paused && !G.mt && !!C().free) || (G.state === 'title' && e.key === '2' && !CAB.hasTwo()),
    start(i) { unlock(); mtStart(i ? 2 : 1, null, !!i) }, join() {}, pause() { G.paused ? resume() : pause() },
    aim(i, x, y, out) { const m = cabAt[i], moved = Math.hypot(x - m[0], y - m[1]) > 3; if (moved) { m[0] = x; m[1] = y; ATT.t = 0 } /* on a menu there is one crosshair, and it follows the gun that moves */ const a = i && SD.on ? SD.aim : AIM; if (!SD.on && !moved) return; a.x = x; a.y = y; a.out = out },
    fire(i) { unlock(); if (G.paused) return; if (G.state === 'card') { G.mt.skip = true; return } if (i) SD.aim.fresh = true; else { AIM.fresh = true; if (G.gun === 'foam') AIM.hold = true } }, reload(i) { if (!PLAY() || G.paused) return; if (i) asTwo(G, AIM, VM, startReload); else startReload() },
    sound: () => play('ding1', { bus: AU.ui, vol: 0.5, vary: 0 }), notice, lost(i) { if (i ? SD.on && live() && !G.paused : live() && !G.paused) { pause(); notice(`Player ${i + 1} Is Unplugged`) } }, calibrated: applyCab }); CAB.idle = 0; applyCab() }
function applyCab() { const s = CAB.set; $('oCoin').textContent = s.free ? 'Free Play' : 'One Coin Each'; $('coins').textContent = s.free ? '' : `Credits ${s.credits}. ${s.credits ? 'Press Start' : 'Insert Coin'}`; $('coins').classList.toggle('hide', s.free) }
/* the two sheets */
const medOf = s => s >= MGOALS[0] ? 'gold' : s >= MGOALS[1] ? 'silver' : s >= MGOALS[2] ? 'bronze' : 'none';
function openDaily() { const L = dailyNow(), d = dayKey(), t = L.find(c => c.d === d); $('dyP').textContent = `${dayName(d)}. Ten Rounds, The Same For Everyone Today. ` + (t ? `Your Score Is ${nCA(t.s)}. Anything More Is Practice.` : 'Your First Try Counts, Even If You Walk Out.'); $('dyGo').textContent = t ? 'Practice' : 'Start'; $('dyGo').dataset.d = d; $('dyB').innerHTML = L.map(c => `<div class="hs${c.d === d ? ' me' : ''}"><i></i><b>${dayName(c.d)}</b><span>${c.r} Of 10 Rounds</span><em>${nCA(c.s)}</em></div>`).join('') || '<p>No Daily Matches Yet.</p>'; openS('daily')() }
function openSeason() { const S = seasonNow(), H = hostsOf(S.n), dn = seasonDone(S), nx = S.days.findIndex(x => !x || !x.full); $('snH').textContent = `The Season, Year ${S.n}`; $('snP').textContent = dn ? 'All Six Days Shot. Beat Your Weakest Day, Or Sign The Card And Open The Next One.' : 'Six Match Days, Each With A Host That Also Stages The Last Round. Your Best Four Days Count.';
  $('snB').innerHTML = H.map(([k, name], i) => { const x = S.days[i]; return `<button class="btn day p-${x ? medOf(x.s) : 'open'}" data-day="${i}"${i === (nx < 0 ? 0 : nx) ? ' data-first' : ''}><i style="background-image:url(assets/ui/${RANGE[k]}.webp)"></i><b>Day ${i + 1}</b><span>${name}</span><em>${x ? nCA(x.s) + (x.full ? '' : ', Not Finished') : 'Not Shot Yet'}</em></button>` }).join('');
  $('snT').textContent = `Season Score ${nCA(totalOf(S))}` + (S.past.length ? `. Last Card: ${S.past.at(-1).i} ${nCA(S.past.at(-1).s)}` : ''); $('snGo').classList.toggle('hide', !dn); $('snB').querySelectorAll('.day').forEach(b => b.onclick = () => { unlock(); if (paid(1)) mtStart(1, { n: S.n, day: +b.dataset.day }) }); openS('season')() }
function signCard() { const S = seasonNow(); if (!seasonDone(S)) return; sheet(); askName(`Season Complete, ${nCA(totalOf(S))} Points`, n => { const S = seasonNow(); if (seasonDone(S)) store.set('season', nextSeason(S, n)); openSeason() }) }
/* ---------- attract mode: left alone on the title for a minute, the range plays a few rounds by itself, then shows the Top 10, and so on until somebody pulls a trigger ---------- */
const IDLE = +Q.get('idle') || 60, ATT = { on: '', t: 0, seen: 0, vol: 1 }; for (const e of ['pointermove', 'pointerdown', 'keydown', 'wheel']) addEventListener(e, () => { ATT.t = 0 }, { passive: true, capture: true });
function attStop() { if (!ATT.on) return false; const d = ATT.on === 'demo'; ATT.on = ''; ATT.t = 0; setVol(ATT.vol); $('att').classList.remove('on'); $('top').classList.remove('on'); G.bot = false; if (d) toTitle(); return true }
function attDemo() { ATT.on = 'demo'; ATT.seen = 0; $('top').classList.remove('on'); ATT.vol = AU.vol; setVol(AU.vol * 0.35); G.bot = true; $('att').classList.add('on'); mtStart() }
function attStep(dt) { if (BOT) return; const pad = window.JSSPAD && JSSPAD.pad(); if (pad && pad.buttons.some(b => b.pressed)) { ATT.t = 0; if (attStop()) return } if (ATT.on === 'demo') { ATT.seen += dt; if (G.state === 'done' || (ATT.seen > 70 && G.state === 'card')) { attStop(); ATT.on = 'top'; ATT.seen = 0; ATT.vol = AU.vol; drawTop(); $('top').classList.add('on'); $('att').classList.add('on') } return } if (ATT.on === 'top') { /* Esc can close the board without the game hearing it */ if (!$('top').classList.contains('on')) { attStop(); return } if ((ATT.seen += dt) > 12) attDemo(); return }
  if (G.state !== 'title' || document.querySelector('.sheet.on') || document.hidden) { ATT.t = 0; return } if ((ATT.t += dt) > IDLE) attDemo() }
function toTitle() { mtOff(); clearRun(); go('bay'); cam.fov = 33; cam.updateProjectionMatrix(); cam.userData.look = null; G.state = 'title'; G.paused = false; hud(false); screen('title'); prompt('', 1); showSet(); buildMenus() }
function toSelect() { mtOff(); half = halfOf(C()); if (G.state !== 'title') { clearRun(); go('bay'); cam.fov = 33; cam.updateProjectionMatrix(); showSet() } G.state = 'select'; G.paused = false; hud(false); buildMenus(); screen('select'); LIST.open() }
/* the title looks at a real course, not an empty bay */
function showSet() { G.run = COURSES[0].levels[2].build(VEN.bay); homeTable(G.run, sentHome(), (b => Array.isArray(b) ? b.filter(h => Array.isArray(h)) : [])(store.get('card.bull', []))) }
/* a medal of any colour on a range, or a finished season day there */
function sentHome() { const S = seasonNow(), L = COURSES.filter(c => !c.free && c.levels.some((l, j) => { const m = medalOf(c, j, bestOf(c, j)); return m && m !== 'none' })).map(c => c.id); for (const k of S.home) if (!L.includes(RANGE[k])) L.push(RANGE[k]); return L }
function pause() { G.paused = true; AIM.fresh = AIM.hold = SD.aim.fresh = SD.aim.hold = false; /* a pull caught by the pause must not go off on resume */ $('mcard').classList.remove('on'); screen('pause') }
function resume() { G.paused = false; screen(null); if (G.state === 'card') $('mcard').classList.add('on') }
function startReload(loud) { if (SD.on && G.state === 'card') return; if (G.gun === 'foam' || !PLAY() || G.rel > 0) return; if (G.mt && G.mt.q.noRel) { if (loud || AIM.out) prompt('No Reload This Round', 800); return } if (G.mag === magN()) { if (loud) prompt('Already Full', 700); return } const T = RT[G.gun]; G.rel = T; vmReload(T); reloadSound(G.gun, T); $('reloadTip').classList.remove('on') }

const RC = new THREE.Raycaster(), NDC = new THREE.Vector2(), _c = new THREE.Vector3(), _d = new THREE.Vector3();
function surface(h) { const k = h.object.userData.kind, p = h.point, dir = RC.ray.direction.clone(), n = faceN(h, dir), X = W.earth || {};
  if (k === 'dirt') { const so = X.sound || 'dirt'; hitGround(p, n, dir, { col: X.col ?? 0xc9b28c, dark: X.dark ?? 0x6b5338, bits: X.bits, mark: X.mark || 'dirt' }); at(so, p, cam, { vol: so === 'dirt' ? 0.62 : 0.8, send: 0.14 }) }
  else if (k === 'steel') { hitSteel(p, n, h.object.userData.paint ?? 0x8a6a50); FX.marks.steel.put(p, n, 0.06); at('steel', p, cam, { vol: 0.7 }); if (Math.random() < 0.6) at('rico', p, cam, { vol: 0.38, delay: 0.02, send: 0.4 }) }
  else if (k === 'wood') { hitWood(p, n); at('wood', p, cam, { vol: 0.75 }) }
  else if (k === 'paper') { at('paper', p, cam, { vol: 0.6 }); chips(p, 0xe9dfc4, 4, 0.5, 0.006) }
  else if (k === 'rubber') { hitGround(p, n, dir, { col: 0x55565a, dark: 0x1c1c1e, k: 0.8 }); at('dirt', p, cam, { vol: 0.5, rate: 0.85 }) }
  else if (k === 'stone') { hitStone(p, n, X.stone ?? 0xc9b79c); at('stone', p, cam, { vol: 0.85, send: 0.4 }); if (Math.random() < 0.5) at('rico', p, cam, { vol: 0.42, delay: 0.02, send: 0.5 }) }
  else { hitStone(p, n); at('stone', p, cam, { vol: 0.6 }); if (Math.random() < 0.4) at('rico', p, cam, { vol: 0.35, delay: 0.02 }) } }
/* foam: every pull or held trigger throws darts that fly, bounce and stay */
const _mz = new THREE.Vector3(), _mv = new THREE.Vector3();
/* where the blaster's muzzle sits on screen, taken into the world a little in front of the eye */
function foamMz() { cam.updateMatrixWorld(); if (VM.foam) { VM.foam.updateMatrixWorld(true); _mv.set(0, 0.03, -0.21).applyMatrix4(VM.foam.matrixWorld).project(VM.cam); _mz.set(_mv.x, _mv.y, 0.5).unproject(cam).sub(cam.position).normalize().multiplyScalar(1.5).add(cam.position) } else { _mz.set(0, -0.5, -1.25); cam.localToWorld(_mz) } return _mz }
function foamBeam() { if (!G.run || !G.run.beam || !(G.state === 'play' || G.state === 'stand') || AIM.out) return; foamMz(); NDC.set(AIM.x / innerWidth * 2 - 1, 1 - AIM.y / innerHeight * 2); RC.setFromCamera(NDC, cam); G.run.beam(RC.ray, _mz) }
function fireFoam() { const run = G.run; if (G.cd > 0) return; if (G.state === 'stand') { if (AIM.fresh2) prompt('Wait For The Beep', 900, true); return } const m = run.mode, n = m === 'spread' ? 5 : 1; G.cd = m === 'rapid' ? 0.062 : m === 'spread' ? 0.17 : 0.13; G.shots += n; vmFire(); G.camKick = 0.22; gunshot('foam'); foamMz();
  for (let i = 0; i < n; i++) { const a = i * 1.5708 + 0.785, r = i ? 74 * PXK() : 0; NDC.set((AIM.x + Math.cos(a) * r) / innerWidth * 2 - 1, -((AIM.y + Math.sin(a) * r) / innerHeight) * 2 + 1); RC.setFromCamera(NDC, cam); run.dart(RC.ray.clone(), _mz) } }
const X0 = () => (W.earth && W.earth.col) || 0xb7a988;
function fire() {
  if (G.rel > 0) return; if (G.cd > 0) { /* a pull just before the bolt is home still counts */ if (G.gun === 'rifle' && G.cd < 0.3 && !SBT) G.q = 1; return }
  if (G.mag <= 0) { play('click', { vol: 0.8 }); G.cd = 0.18; startReload(); return }
  if (G.state === 'stand') { prompt('Wait For The Beep', 900, true); return }
  const run = G.run, sg = G.gun === 'shotgun'; G.mag--; G.cd = sg ? 0.24 : G.gun === 'rifle' ? RF.CYCLE : 0.11; G.shots++; hudAmmo(); vmFire(); /* two on one screen: a shot must not move the other man's aim */ G.camKick = SD.on ? 0 : sg ? 1.9 : G.gun === 'rifle' ? 1.7 : 1; G.kr = rnd(-1, 1); G.flash = 1; gunshot(G.gun);
  if (run.early && run.early()) { /* counted as a false start */ }
  NDC.set(AIM.x / innerWidth * 2 - 1, -(AIM.y / innerHeight) * 2 + 1); cam.updateMatrixWorld(); RC.setFromCamera(NDC, cam); const T = run.hit.filter(m => m.userData.tgt.on && m.visible);
  let h = RC.intersectObjects([...T, ...run.solid, ...W.solid], false)[0], got = [];
  if (sg) { for (const t of run.t) if (t.on && t.rp && !t.down) { t.mesh.getWorldPosition(_c); const s = _d.copy(_c).project(cam), dx = (s.x + 1) / 2 * innerWidth - AIM.x, dy = (1 - s.y) / 2 * innerHeight - AIM.y; if (Math.hypot(dx, dy) < t.rp * PXK()) got.push(t) } }
  else { if (h && h.object.userData.tgt) got = [h.object.userData.tgt]; else { /* a shot that misses a round target by a hair still counts */ let best = null, bd = 1e9; for (const m of T) { const t = m.userData.tgt; if (!t.r) continue; t.mesh.getWorldPosition(_c); const dist = _c.distanceTo(cam.position), px = innerHeight / 2 / Math.tan(cam.fov * Math.PI / 360) / dist, s = _d.copy(_c).project(cam), d = Math.hypot((s.x + 1) / 2 * innerWidth - AIM.x, (1 - s.y) / 2 * innerHeight - AIM.y); if (d < t.r * px + (G.gun === 'rifle' ? 4 : 12) * PXK() && d < bd && (!h || dist < h.distance + 0.5)) { bd = d; best = { object: m, point: _c.clone().lerp(RC.ray.at(dist, new THREE.Vector3()), 0.6), distance: dist } } } if (best) { h = best; got = [best.object.userData.tgt] } } }
  if (got.length) { G.hits++; xhUp().classList.add('hit'); if (SD.up) SD.hf = 0.12; else G.hitFlash = 0.12; const s0 = run.score; if (SD.on) { SD.last = SD.up; for (const t of got) t.by = SD.up } for (const t of got) { if (sg) t.hit({ point: t.mesh.position.clone() }); else { h.dir = RC.ray.direction.clone(); t.hit(h) } } /* cards and runners pay by score */ if (SD.on && run.score > s0) SD.pts[SD.up] += (run.score - s0) * 10; hudPips() }
  else { if (h) { surface(h); if (sg) for (let i = 0; i < 7; i++) { NDC.x += rnd(-0.03, 0.03); NDC.y += rnd(-0.03, 0.03); RC.setFromCamera(NDC, cam); const q = RC.intersectObjects(W.solid, false)[0]; if (q && q.object.userData.kind === 'dirt') puff(q.point, X0(), 0.8, 2, 0.45) } } if (run.miss) run.miss() }
}

// ---------- bot (showcase attract and ?bot) ----------
window.__steady = !!Q.get('skill');
/* test switch ?skill=reaction s, tracking speed, aim error px at 1080p, seconds between shots: a player of that skill instead of the perfect bot */
const SKILL = Q.get('skill') && Q.get('skill').split(',').map(Number), gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random());
const BOTS = { wait: 0 }, BOTL = Q.has('c'); function stopBot() { G.bot = false }
function stepBot(dt) {
  if (!G.bot) return; if (G.state === 'title') { if ((BOTS.wait -= dt) <= 0 && Q.has('match')) mtStart(1, Q.has('daily') ? { d: +Q.get('daily') } : Q.has('day') ? { n: +Q.get('season') || 1, day: +Q.get('day') } : null); else if (BOTS.wait <= 0) { const c = Math.max(0, COURSES.findIndex(c => c.id === Q.get('c'))); begin(c, clamp((+Q.get('l') || 1) - 1, 0, COURSES[c].levels.length - 1)) } return }
  if (G.state !== 'play') return; if (G.gun !== 'foam' && G.mag === 0 && G.rel <= 0) { startReload(); return } const p = G.run.aim(); if (!p || !isFinite(p.x + p.y + p.z)) return; const px = PXK();
  p.project(cam); let x = (p.x + 1) / 2 * innerWidth, y = (1 - p.y) / 2 * innerHeight;
  if (SKILL) { const [re, , er, gap] = SKILL, B = BOTS, aimOff = () => { B.ex = gauss() * er * px; B.ey = gauss() * er * px }; if (B.run !== G.run) { B.run = G.run; B.lx = -1e4; aimOff() } const mx = x - B.lx, my = y - B.ly; if (Math.hypot(mx, my) > 45 * px) B.re = re * rnd(0.8, 1.25); else if (B.re <= 0) { AIM.x += mx * 0.92; AIM.y += my * 0.92 } B.lx = x; B.ly = y; if ((B.re -= dt) > 0) { if (G.gun === 'foam') AIM.hold = true; return } B.wait -= dt; x += B.ex; y += B.ey; const q = 1 - Math.exp(-dt * SKILL[1]); AIM.x += (x - AIM.x) * q; AIM.y += (y - AIM.y) * q; AIM.out = false; if (G.gun === 'foam') { AIM.hold = true; if (B.wait <= 0) { aimOff(); B.wait = 0.3 } return } if (Math.hypot(x - AIM.x, y - AIM.y) < (G.gun === 'shotgun' ? 24 : 5) * px && B.wait <= 0 && G.rel <= 0) { AIM.fresh = true; aimOff(); B.wait = gap * rnd(0.8, 1.25) } return }
  /* follow what is already moving, so it can shoot runners and clays */ { const B = BOTS, mx = x - B.lx, my = y - B.ly; if (B.run === G.run && Math.hypot(mx, my) < 45 * px) { AIM.x += mx * 0.96; AIM.y += my * 0.96 } B.run = G.run; B.lx = x; B.ly = y }
  const k = 1 - Math.exp(-dt * (Q.get('fast') ? 30 : 11)); AIM.x += (x - AIM.x) * k; AIM.y += (y - AIM.y) * k; AIM.out = false;
  if (G.gun === 'foam') { AIM.hold = true; return }
  if (Math.hypot(x - AIM.x, y - AIM.y) < (G.gun === 'shotgun' ? 30 : G.gun === 'rifle' ? 3 : 9) * px && (BOTS.wait -= dt) <= 0 && G.rel <= 0) { AIM.fresh = true; BOTS.wait = rnd(0.1, 0.24) }
}

// ---------- camera: fixed at the firing line, a small lean toward the aim, recoil ----------
const LK = new THREE.Vector3(), FL = new THREE.PointLight(0xffc27a, 0, 9, 1.8);
function stepCam(dt) { if (!W) return; const nx = clamp(AIM.x / innerWidth * 2 - 1, -1, 1), ny = clamp(1 - AIM.y / innerHeight * 2, -1, 1); G.camKick *= Math.exp(-dt * 15);
  const l = cam.userData.look || (G.run && G.state !== 'title' && G.state !== 'select' ? L().look : [0, 1.25, -12]); _d.set(...l); if (G.state === 'stand' || G.state === 'card' || !LK.lengthSq()) LK.copy(_d); else LK.lerp(_d, 1 - Math.exp(-dt * 5));
  cam.position.copy(W.eye); if (Q.get('cam')) { const c = Q.get('cam').split(',').map(Number); cam.position.set(c[0], c[1], c[2]); LK.set(c[3], c[4], c[5]) } if (G.run && G.run.cam && G.state !== 'title' && G.state !== 'select') G.run.cam(cam.position, LK); const CA = window.__camAt; if (CA) { cam.position.set(CA[0], CA[1], CA[2]); LK.set(CA[3], CA[4], CA[5]); const f = CA[6] || L().fov; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix() } } cam.lookAt(LK); const q = cam.fov / 33; cam.rotateY(-nx * 0.012 * q); cam.rotateX((ny * 0.008 + Math.sin(G.t * 1.1) * 0.0022 + G.camKick * 0.0125) * q); cam.rotateZ((G.kr || 0) * G.camKick * 0.006); if (G.shake > 0.001) { const s = Math.min(G.shake * 0.02 * q, G.state === 'play' ? 0.0031 : 1); /* a live round never moves the aim by more than a quarter of a degree */ cam.rotateX(Math.sin(G.t * 71) * s); cam.rotateY(Math.sin(G.t * 83 + 1) * s) } }

// ---------- main loop ----------
let last = performance.now(); const CAP = +Q.get('cap') || 0, SPEED = +Q.get('speed') || 1;   /* test switches */
function frame(now) {
  requestAnimationFrame(frame); if (WARM) { last = now; return } if (CAP && now - last < 1000 / CAP - 2) return;
  const dt = clamp((now - last) / 1000, 0, 0.05); last = now; const t0 = performance.now();
  if (CAB) ATT.on ? CAB.rest() : CAB.poll(dt); LIST.step(dt); attStep(dt);
  if (!G.paused) for (let k = 0; k < SPEED; k++) {
    G.t += dt; G.cd -= dt; if (G.rel > 0 && (G.rel -= dt) <= 0) { G.mag = magN(); G.rel = 0; hudAmmo() }
    if (G.state === 'stand' && G.t >= G.beepAt && (!G.run.ready || G.run.ready())) { G.state = 'play'; G.run.live = true; play('beep', { bus: AU.ui, vol: 0.8, vary: 0, send: 0.2 }); prompt(C().free ? 'Range Is Hot' : 'Go', C().free ? 800 : 450, true) }
    stepBot(dt); if (G.gun === 'foam') { AIM.fresh2 = AIM.fresh; if ((AIM.fresh || AIM.hold) && PLAY()) fireFoam(); AIM.fresh = false } if (AIM.fresh) { AIM.fresh = false; if (PLAY()) { if (AIM.out) startReload(); else fire() } } if (G.q && G.cd <= 0) { G.q = 0; if (PLAY() && !AIM.out) fire() }
    if (G.shake > 0.001) G.shake *= Math.exp(-dt * 5.5); stepSb(dt); if (G.run) G.run.step(dt); if (G.state === 'play') { hudVal(); hudPips(); if (G.run.foam) hudFoam(); if (G.mt) mtJudge(dt); else if (G.run.done()) finish() }
    else if (G.state === 'card') mtCard(dt);
    else if (G.state === 'ending') { G.run.live = false; G.endT += dt; if (G.mt) { if (G.endT > (G.mt.side ? 2 : 1.5)) (G.mt.side ? ++G.mt.i < G.mt.Q.length : mtAdv(G.mt)) ? mtNext() : mtResults() } else if (G.endT > 1.05 && !(G.run.outro && G.run.outro(G.endT))) showResults() }
    stepFX(dt); if (W) for (const s of W.steps) s(G.t, dt); stepFar(dt, G.state === 'stand' || (G.state === 'play' && (G.mt ? G.mt.q.k : C().id) === 'draw'));
  }
  if (G.hitFlash > 0 && (G.hitFlash -= dt) <= 0) XH.classList.remove('hit');
  G.flash *= Math.exp(-dt * 38); FL.intensity = G.flash * look()[4] + (G.run && G.run.home ? 1.6 : 0); FL.distance = look()[5]; FL.color.set(G.run && G.run.home ? 0xf4f2ea : 0xffc27a);
  stepVM(dt); stepTwo(dt); stepCam(dt); if (G.gun === 'foam') foamBeam(); XH.style.transform = `translate(${AIM.x}px,${AIM.y}px)`; XH.classList.toggle('out', AIM.out); XH.style.display = OPT.xh || inMenu() ? '' : 'none';
  if (Q.has('nodraw')) { G.ms = performance.now() - t0; return }
  if (W) { if (FL.parent !== W.S) W.S.add(FL); FL.position.set(0.2, W.eye.y - 0.1, W.eye.z - 1); const up = G.gun === 'rifle' && G.run && PLAY() && G.rel <= 0 && !AIM.out; XH.classList.toggle('scp', SCOPE.on > 0.5); if (up || SCOPE.on > 0) scopeView(W.S, cam, VM, AIM, up, dt); PIC.render(W.S, drawVM) } G.ms = performance.now() - t0; if (Q.has('trace') && G.ms > 25) console.warn('slow', G.ms.toFixed(0), G.state, C().id, G.li + 1, 'shots', G.shots, 'programs', R.info.programs.length, 'tex', R.info.memory.textures);
}

// ---------- the range list: wheel, drag, keys, pad, the jump tabs and the big arrows ----------
const LIST = (() => {
  const box = $('cards'), CALM = matchMedia('(prefers-reduced-motion:reduce)').matches, open = () => $('select').classList.contains('on'), max = () => box.scrollHeight - box.clientHeight;
  const to = (y, now) => box.scrollTo({ top: y, behavior: now || CALM ? 'auto' : 'smooth' }), topOf = e => e.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
  const secOf = s => box.querySelector(`.sec[data-s="${s}"]`), page = d => to(box.scrollTop + d * box.clientHeight * 0.8);
  function sync() { if (!open()) return; const m = max(), y = box.scrollTop; $('select').classList.toggle('scr', m > 4); $('bUp').disabled = y < 3; $('bDn').disabled = y > m - 3;
 }
  box.addEventListener('scroll', sync, { passive: true }); new ResizeObserver(sync).observe(box); addEventListener('resize', sync);
  const swap = s => { if (s === half) return; half = s; el = null; buildMenus(); box.scrollTop = 0; sync() }; for (const [t, s] of TABS) $(t).onclick = () => swap(s);
  $('bUp').onclick = () => page(-1); $('bDn').onclick = () => page(1);
  $('select').addEventListener('wheel', e => { if (!box.contains(e.target)) box.scrollTop += e.deltaY }, { passive: true });
  /* drag with a mouse (fingers scroll by themselves). A shaky trigger pull must still count as a press, so it takes a real pull to start */
  let d0 = null, moved = false;
  box.addEventListener('pointerdown', e => { moved = false; if (e.pointerType === 'mouse' && e.button === 0 && max() > 4 && e.clientX < box.getBoundingClientRect().left + box.clientWidth) d0 = { y: e.clientY, s: box.scrollTop } });
  addEventListener('pointermove', e => { if (!d0) return; if (!(e.buttons & 1)) { d0 = null; box.classList.remove('drag'); return } const dy = e.clientY - d0.y; if (!moved && Math.abs(dy) > Math.max(24, innerHeight * 0.03)) { moved = true; box.classList.add('drag') } if (moved) box.scrollTop = d0.s - dy });
  addEventListener('pointerup', () => { d0 = null; box.classList.remove('drag') }); box.addEventListener('click', e => { if (moved) { moved = false; e.stopPropagation(); e.preventDefault() } }, true);
  /* keys and pad share one focus: left and right step through the levels in order, up and down go to the nearest one in the next row */
  let el = null, pad = false;
  const show = (e, now) => { const c = e.closest('.card'); if (!c) return; let a = topOf(c) - 7, b = topOf(c) + c.offsetHeight + 7, h = c.previousElementSibling, n = 0; while (h && n++ < 6 && !h.classList.contains('sec')) h = h.previousElementSibling; if (h && h.classList.contains('sec') && Math.abs(topOf(h) + h.offsetHeight - topOf(c)) < h.offsetHeight + 20) a = topOf(h) - 7;
    if (b - a > box.clientHeight) a = b - box.clientHeight; if (a < box.scrollTop) to(a, now); else if (b > box.scrollTop + box.clientHeight) to(b - box.clientHeight, now) };
  const mark = e => { if (el) el.classList.remove('padf'); el = e; if (e) { e.focus({ preventScroll: true }); if (pad) e.classList.add('padf'); show(e) } };
  const last = () => box.querySelector('[data-first]') || box.querySelector('.lvb');
  function move(dx, dy) { const L = [...box.querySelectorAll('.lvb')], H = [...document.querySelectorAll('#select .tab, #bSelM, #bSelBack')], cur = document.activeElement, i = L.indexOf(cur), h = H.indexOf(cur); if (h >= 0) { if (dx) mark(H[clamp(h + dx, 0, H.length - 1)]); else if (dy > 0) { const v = box.getBoundingClientRect(); mark(L.find(b => b.getBoundingClientRect().top >= v.top) || L[0]) } return } if (i < 0) return mark(last()); if (dx) return mark(L[clamp(i + dx, 0, L.length - 1)]);
    const mid = b => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }, [cx, cy] = mid(cur); let best = null, bs = 1e9; for (const b of L) { const [x, y] = mid(b), al = (y - cy) * dy; if (al < 20) continue; const s = Math.round(al / 20) * 1e4 + Math.abs(x - cx); if (s < bs) { bs = s; best = b } } if (best) mark(best); else if (dy < 0) mark($('bSelBack')) }
  const ARROW = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  addEventListener('keydown', e => { if (!open() || !e.isTrusted || e.altKey || e.ctrlKey || e.metaKey) return; if (pad) { pad = false; if (el) el.classList.remove('padf') } const a = ARROW[e.key]; if (a) { e.preventDefault(); move(...a) } else if (e.key === 'PageDown' || e.key === 'PageUp') { e.preventDefault(); page(e.key === 'PageUp' ? -1 : 1) } else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); to(e.key === 'Home' ? 0 : max()) } });
  addEventListener('pointerdown', () => { if (pad) { pad = false; if (el) el.classList.remove('padf') } });
  let prev = [], dir = '', rep = 0, was0 = false;
  /* called every frame, so a button already held when the list opens does not count as a press */
  function step(dt) { const gp = window.JSSPAD && JSSPAD.pad(); if (!gp) return; const was = prev, on = i => !!(gp.buttons[i] && gp.buttons[i].pressed), hit = i => on(i) && !was[i]; prev = gp.buttons.map(b => b.pressed); const o = was0; was0 = open(); if (!o || !was0) { dir = ''; return }
    const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0, ry = gp.axes[3] || 0, d = on(12) || ay < -0.6 ? 'ArrowUp' : on(13) || ay > 0.6 ? 'ArrowDown' : on(14) || ax < -0.6 ? 'ArrowLeft' : on(15) || ax > 0.6 ? 'ArrowRight' : '';
    if (d) { pad = true; if (d !== dir) { rep = 0.35; move(...ARROW[d]) } else if ((rep -= dt) <= 0) { rep = 0.13; move(...ARROW[d]) } } dir = d;
    if (Math.abs(ry) > 0.2) box.scrollTop += ry * dt * 1400;
    if (hit(4) || hit(5)) { pad = true; swap(hit(5) ? 'fan' : 'gun'); mark(box.querySelector('.lvb')) }
    if (hit(0)) { const a = document.activeElement; if ($('select').contains(a) && a.click) a.click(); else { pad = true; mark(last()) } } else if (hit(1)) toTitle() }
  return { step, open() { el = null; box.scrollTop = 0; sync(); const f = last(); if (G.ci) { box.scrollTop = topOf(secOf(C().free ? 'free' : 'trial')) - 7; show(f, true) } sync(); const gp = window.JSSPAD && JSSPAD.pad(); if (gp && gp.buttons.some(b => b.pressed)) { pad = true; mark(f) } } };
})();

// ---------- menus wiring ----------
const again = () => { if (staleDay(G.mt.sp)) return openSeason(); if (paid(G.mt.n)) mtStart(G.mt.n, G.mt.sp, G.mt.side) }; $('bPlay').onclick = () => { unlock(); toSelect() }; $('bAgain').onclick = () => G.mt ? again() : begin(G.ci, G.li); $('bDaily').onclick = () => { unlock(); openDaily() }; $('bSeason').onclick = () => { unlock(); openSeason() }; $('dyGo').onclick = () => { unlock(); /* the sheet was left open past midnight: show the new day first */ if (+$('dyGo').dataset.d !== dayKey()) return openDaily(); if (paid(1)) mtStart(1, { d: dayKey() }) }; $('snGo').onclick = signCard; $('bMatch').onclick = $('bSelM').onclick = () => { unlock(); if (paid(1)) mtStart() }; $('bTwo').onclick = () => startTwo(false); $('bSide').onclick = () => startTwo(true); $('oCoin').onclick = () => { CAB.set.free = !CAB.set.free; CAB.save(); applyCab() }; $('oGun1').onclick = () => CAB.calibrate(0); $('oGun2').onclick = () => CAB.calibrate(1); $('bCal').onclick = () => { sheet(); openCal() }; $('bZones').onclick = () => toSelect(); $('bSelBack').onclick = () => toTitle();
/* the button signs once, then shows the board */
function rangeTop() { const b = boardOf(C(), G.li); if (runAt) { runAt = 0; $('bRTop').textContent = 'Top 10'; if (signRun(b)) return } drawTop(0, b); openS('top')() }
$('bResume').onclick = () => resume(); $('bRestart').onclick = () => { G.paused = false; G.mt ? again() : begin(G.ci, G.li) }; $('bQuit').onclick = () => { G.paused = false; toSelect() };
function sheet() { const s = document.querySelector('.sheet.on'); if (!s) return false; if (s.id === 'ini') { /* leaving the initials keeps what was typed and lets the next player have a turn */ /* signing a season card is only ever done with Done */ if (!iniLeave()) iniDone(); return true } s.classList.remove('on'); return true }
window.__cab = () => CAB; window.__SD = SD; window.__sheet = () => sheet() || (G.state === 'select' ? (toTitle(), true) : false); const openS = id => () => { sheet(); $(id).classList.add('on'); const c = $(id).querySelector('.chg'); if (c) c.scrollTop = 0 };
$('bSet').onclick = $('bPSet').onclick = openS('settings'); $('bHow').onclick = $('bPHow').onclick = openS('how'); $('bChg').onclick = openS('changes'); $('bTop').onclick = () => { drawTop(); openS('top')() }; $('bRTop').onclick = () => G.mt && G.mt.sp ? G.mt.sp.d ? openDaily() : openSeason() : G.mt ? $('bTop').onclick() : rangeTop(); $('bCred').onclick = openS('cred');
document.querySelectorAll('[data-back]').forEach(b => b.onclick = sheet);
if (TOUCHY) { $('hPau').textContent = 'Tap Pause at the top left.'; $('rtH').textContent = 'Tap The Reload Button'; $('hAim').textContent = 'Tap to shoot.'; $('hRel').textContent = 'Tap the Reload button or the rounds at the top right.' }
$('oBorder').onclick = () => setBorder(!OPT.border); $('oBw').onclick = () => setBw(OPT.bw >= 5 ? 2 : OPT.bw + 1);
$('oXh').onclick = () => { OPT.xh = !OPT.xh; store.set('xh', OPT.xh); $('oXh').textContent = OPT.xh ? 'On' : 'Off' };
$('oVol').onclick = () => { const v = AU.vol >= 1 ? 0 : Math.round((AU.vol + 0.25) * 100) / 100; setVol(v); store.set('vol', v); $('oVol').textContent = Math.round(v * 100) + '%' };
window.closeGame = () => { location.href = /github\.io$/.test(location.hostname) ? '../showcase/#gun-range' : './' };

setupCab();

// ---------- boot ----------
const TM = [], tm = n => TM.push(n + ' ' + Math.round(performance.now()));
async function boot() {
  tm('start'); bar.start('boot'); $('loadT').textContent = 'Opening The Range';
  await Promise.all([document.fonts.load('84px "Saira Stencil"'), document.fonts.load('700 26px "Barlow SC"'), document.fonts.load('40px "Saira C"'), document.fonts.load('500 20px "Saira SC"'), document.fonts.load('700 20px "Saira SC"')]).catch(() => {}); fxInit(); warm();
  const [hands, sg, mp] = await Promise.all([glb('assets/fp/fp_gloves.glb'), glb('assets/fp/fp_semi.glb'), glb('assets/fp/fp_match.glb'), loadProps()]);
  prewarm(); tm('props');
  if (hands) { buildVM(hands); if (sg) buildShotgun(sg); if (mp) buildMatch(mp) }
  VEN.bay = await buildBay(); tm('bay'); await loaded(); tm('loaded'); bar.prep('Setting Out The Targets'); await warmVenue('bay'); bar.set(100); tm('warm');
  { const lp = store.get('last', null); if (Array.isArray(lp)) { const id = typeof lp[0] === 'number' ? ['plates', 'plink', 'bull', 'popups', 'clays', 'draw', 'yard'][lp[0]] : lp[0], i = COURSES.findIndex(c => c.id === id); if (i >= 0 && COURSES[i].levels[lp[1]]) { G.ci = i; G.li = lp[1] } } }
  toTitle(); if (BOT) { G.bot = true; BOTS.wait = 0.4; screen(null) } last = performance.now(); requestAnimationFrame(frame);
  setTimeout(() => { $('load').classList.add('gone'); document.documentElement.classList.remove('sc-wait'); window.__ready = true; window.__TM = TM }, 200);
}
/* draw a place, all its targets and the gun used there once, small, so nothing is built mid-round */
let WARM = false; const breathe = () => new Promise(r => setTimeout(r, 20));   /* lets the loading bar be painted between pieces of work */
async function warmVenue(id) { await breathe(); WARM = true; try { await warm1(id) } finally { WARM = false } }
/* the graphics card gets every material of the place ready in the background, and the bar shows how many are done */
async function compile(V) { const rt = PIC.comp ? PIC.comp.renderTarget1 : null, was = R.getRenderTarget(), t = performance.now(); R.setRenderTarget(rt); R.compile(V.S, cam); R.setRenderTarget(was);
  for (;;) { const p = R.info.programs, n = p.filter(x => x.isReady()).length; bar.set(70 + 14 * n / p.length); if (n === p.length || performance.now() - t > 9000) return; await breathe() } }
async function warm1(id) { const V = VEN[id], keep = R.getPixelRatio(), was = W, g0 = G.gun, f0 = cam.fov; R.setSize(320, 180, false); fit0(); fxTo(V); tone(V); V.S.add(FL); W = V;
  const LV = COURSES.filter(c => c.venue === id).flatMap(c => c.free ? c.levels.slice(-1) : c.levels), GL = !VM.on ? [] : STAGES[id] ? ['foam'] : id === 'hills' ? ['rifle'] : ['pistol', 'shotgun', 'match'], NS = LV.length + GL.length; let ns = 0; const step = () => { bar.set(84 + 15 * ++ns / NS); return breathe() };
  for (const l of LV) { const r = build(l, V); r.shake = r.shout = () => {}; if (r.showAll) r.showAll(true); warmMarks(r); cam.position.copy(V.eye); cam.lookAt(...l.look); cam.fov = 60; cam.updateProjectionMatrix(); const f = []; V.S.traverse(o => { /* the whole place, not just what is in view: a bush off to one side used to freeze the game when you first turned to it */ if (o.frustumCulled) { o.frustumCulled = false; f.push(o) } }); warmFX(); stepFX(0.02); warmShared(); if (!ns) await compile(V); PIC.render(V.S); f.forEach(o => o.frustumCulled = true); r.end(); clearFX(); await step() }
  if (VM.on) { gunEnv(V.S); const was0 = VM.match, v = [VM.hold.visible, VM.sgHold && VM.sgHold.visible, VM.foam && VM.foam.visible, VM.rfHold && VM.rfHold.visible]; for (let gun of GL) { const mt = gun === 'match'; if (mt && !VM.neu) continue; setMatch(mt); if (mt) gun = 'pistol'; G.gun = gun; VM.hold.visible = gun === 'pistol'; if (VM.sgHold) VM.sgHold.visible = gun === 'shotgun'; if (VM.foam) VM.foam.visible = gun === 'foam'; if (VM.rfHold) VM.rfHold.visible = gun === 'rifle'; vmFire(); if (gun === 'rifle' && VM.rfHold) { stepHold(VM, 'rifle', 0, 0, 0, 0); stepRifle(VM, 0.45, 0); scopeView(V.S, cam, VM, AIM, true, 1) } stepGunFX(0.004); PIC.render(V.S, () => { const ac = R.autoClear; R.autoClear = false; R.clearDepth(); R.render(VM.S, VM.cam); drawScope(); R.autoClear = ac }); SCOPE.on = 0; await step() } for (const x of VM.shells.splice(0)) VM.S.remove(x.o); clearFX(); for (const k in VM.sp) VM.sp[k][0] = VM.sp[k][1] = 0; VM.heat = VM.lit = 0; setMatch(was0); if (was) gunEnv(was.S); [VM.hold.visible] = v; if (VM.sgHold) VM.sgHold.visible = v[1]; if (VM.foam) VM.foam.visible = !!v[2]; if (VM.rfHold) VM.rfHold.visible = !!v[3] }
  G.gun = g0; W = was; V.warm = true; if (was) { fxTo(was); tone(was) } R.setPixelRatio(keep); cam.fov = f0; fit() }
function fit0() { cam.aspect = 16 / 9; cam.updateProjectionMatrix() }
/* self-update: phones keep the old page for a while; if the page on the server names a newer version, load it */
function checkUpdate() { if (BOT) return; fetch(location.pathname + '?u=' + Date.now(), { cache: 'no-store' }).then(r => r.text()).then(t => { const m = t.match(/main\.js\?v=([0-9.]+)/);
  if (m && m[1] !== VERSION && !PLAY() && !(G.mt && G.state !== 'done') && !sessionStorage.getItem('gr.up' + m[1])) { sessionStorage.setItem('gr.up' + m[1], 1); location.replace(location.pathname + '?v=' + m[1] + location.hash) } }).catch(() => {}) }
checkUpdate(); document.addEventListener('visibilitychange', () => { if (!document.hidden) checkUpdate() });
boot(); Object.assign(window, { __COURSES: COURSES, __AU: AU, __G: G, __AIM: AIM, __cam: cam, __R: R, __begin: begin, __match: mtStart, __POOL: POOL, __VEN: VEN, __fire: () => { AIM.fresh = true }, __VM: VM, __sel: toSelect, __need: need, __FX: FX, __blast: blast, __stepFX: stepFX, __clearFX: clearFX });
