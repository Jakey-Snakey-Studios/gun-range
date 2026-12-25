// Match Mode.  Run it through gate.mjs. Pictures: tools/shots/match_*.jpg
//   node tools/qa/match.mjs pool rush cans six ...   every named challenge, first and last difficulty, played by the perfect bot, with a sheet of how each one looks
//   SKILL=0.3,14,14,0.35 node tools/qa/match.mjs full 2    real matches played by an ordinary shot: score, misses, waits for new places
//   node tools/qa/match.mjs flow      the way in, the cards, a lost match, results, restart, quit
import { chromium } from '../node_modules/playwright-core/index.mjs'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '../..'), M = { '.html': 'text/html', '.js': 'text/javascript', '.mp3': 'audio/mpeg', '.webp': 'image/webp' }, srv = http.createServer((a, r) => { const f = path.join(ROOT, decodeURIComponent(a.url.split('?')[0])); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': M[path.extname(f)] || 'application/octet-stream' }); r.end(d) }) }).listen(0);
const [mode = 'flow', ...arg] = process.argv.slice(2), br = await chromium.launch({ channel: 'msedge', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }), t = setTimeout(() => { console.log('TIME LIMIT'); br.close(); process.exit(1) }, 290000), zz = ms => new Promise(r => setTimeout(r, ms)), er = [];
const url = q => `http://localhost:${srv.address().port}/next/index.html?cap=60&${q}`, shot = async (pg, n) => fs.writeFileSync(path.join(ROOT, `tools/shots/match_${n}.jpg`), await pg.screenshot({ type: 'jpeg', quality: 82 }));
let bad = 0; const ok = (c, ...m) => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', ...m) };
try {
  const pg = await br.newPage({ viewport: { width: 1920, height: 1080 } }); pg.on('pageerror', e => er.push(e.message)); pg.on('console', m => m.type() === 'error' && er.push(m.text().slice(0, 160)));
  const open = async q => { await pg.goto(url(q)); await pg.waitForFunction(() => window.__ready, null, { timeout: 60000 }); await pg.evaluate(() => { window.__log = [] }) }, st = () => pg.evaluate(() => ({ s: __G.state, i: __G.mt ? __G.mt.i : -1 }));
  if (mode === 'pool') {
    const D = arg.flatMap(k => [k + ':0', k + ':1']), pics = []; await open(`bot&match&deal=${D.join(',')}`); let seen = -1;
    for (;;) { const s = await st(); if (s.s === 'play' && s.i !== seen) { seen = s.i; pics.push('data:image/jpeg;base64,' + (await pg.screenshot({ type: 'jpeg', quality: 75 })).toString('base64')) } if (s.s === 'done') break; if (s.s === 'ending') await pg.evaluate(() => { __G.mt.miss = 0 }); await zz(60) }
    for (const l of (await pg.evaluate(() => __log)).filter(l => typeof l[0] === 'number')) ok(l[2] === 'ok', l.join('  '));
    const n = pics.length, c = n > 6 ? 4 : 3, rows = Math.ceil(n / c), w = 1920 / c | 0, h = w * 9 / 16 | 0;
    const sh = await pg.evaluate(async ([p, c, rows, w, h]) => { const k = document.createElement('canvas'); k.width = w * c; k.height = h * rows; const x = k.getContext('2d'); for (let i = 0; i < p.length; i++) { const m = new Image(); m.src = p[i]; await m.decode(); x.drawImage(m, i % c * w, (i / c | 0) * h, w - 2, h - 2) } return k.toDataURL('image/jpeg', 0.85).split(',')[1] }, [pics, c, rows, w, h]);
    fs.writeFileSync(path.join(ROOT, `tools/shots/match_pool_${arg[0]}.jpg`), Buffer.from(sh, 'base64'));
  }
  if (mode === 'full') for (let g = 0; g < (+arg[0] || 1); g++) {
    await open(`bot&match${process.env.SP ? '&' + process.env.SP : ''}${process.env.SKILL ? '&skill=' + process.env.SKILL : ''}`); let wait = 0, was = Date.now(), film = 0; const loads = [], reel = [];
    for (;;) { const s = await pg.evaluate(() => [__G.state, !!(__G.mt && __G.mt.ready)]), now = Date.now(); if (s[0] === 'card' && !s[1]) wait += now - was; else if (wait) { loads.push((wait / 1000).toFixed(1)); wait = 0 } was = now; if (process.env.FILM && now - film > 650) { film = now; reel.push('data:image/jpeg;base64,' + (await pg.screenshot({ type: 'jpeg', quality: 55 })).toString('base64')) } if (s[0] === 'done') break; await zz(50) }
    /* FILM=1: a picture every 0.65 s, in sheets of 48 (tools/shots/film_<sheet>.jpg), to watch the match go by */
    for (let i = 0; i < reel.length; i += 48) { const sh = await pg.evaluate(async p => { const k = document.createElement('canvas'); k.width = 1920; k.height = 180 * Math.ceil(p.length / 6); const x = k.getContext('2d'); for (let i = 0; i < p.length; i++) { const m = new Image(); m.src = p[i]; await m.decode(); x.drawImage(m, i % 6 * 320, (i / 6 | 0) * 180, 318, 178) } return k.toDataURL('image/jpeg', 0.85).split(',')[1] }, reel.slice(i, i + 48)); fs.writeFileSync(path.join(ROOT, `tools/shots/film_${i / 48}.jpg`), Buffer.from(sh, 'base64')) }
    const r = await pg.evaluate(() => ({ L: __log.filter(l => typeof l[0] === 'number'), sc: __G.mt.score, miss: __G.mt.miss, ks: __G.mt.Q.map(q => q.k) }));
    for (const l of r.L) console.log('   ', l.join('  ')); ok(new Set(r.ks).size === (/day=/.test(process.env.SP) ? 9 : 10) && (r.miss >= 3 || r.L.length === 10), `match ${g + 1}: ${r.sc} points, ${r.miss} misses, waits for new places ${loads.join(' ')} s`);
  }
  if (mode === 'flow') {
    await open('deal=six:0,one:0,red:1,cans:0'); const on = id => pg.evaluate(id => !!document.getElementById(id).getClientRects().length && getComputedStyle(document.getElementById(id)).visibility !== 'hidden', id), stat = s => pg.waitForFunction(s => __G.state === s, s, { timeout: 30000 });
    await zz(900); await shot(pg, 'title'); await pg.click('#bMatch'); await zz(500); ok(await on('mcard'), 'card shows'); await shot(pg, 'card'); await zz(500);
    const a = Date.now(); await pg.mouse.click(960, 400); await stat('stand'); ok(Date.now() - a < 400, 'a pull skips the card'); await stat('play'); ok(!await on('mcard'), 'card gone in play');
    for (let i = 0; i < 6; i++) { await pg.mouse.click(960, 900); await zz(160) } await zz(250); await pg.keyboard.press('r'); await zz(100); await shot(pg, 'noreload');
    ok(await pg.evaluate(() => __G.rel <= 0 && __G.mag === 0), 'no reload in a no-reload round'); await pg.waitForFunction(() => __G.state === 'ending', null, { timeout: 9000 }); await zz(250); await shot(pg, 'lost'); ok(await pg.evaluate(() => __log.at(-1)[2] === 'Out Of Shots'), 'an empty gun loses the round');
    await stat('card'); await zz(300); await pg.keyboard.press('Escape'); await zz(200); ok(await on('pause') && !await on('mcard'), 'pause on the card'); await pg.click('#bResume'); await zz(150); ok(await on('mcard'), 'card back after resume'); await shot(pg, 'card2');
    await stat('play'); await pg.waitForFunction(() => __G.state === 'ending', null, { timeout: 12000 }); ok(await pg.evaluate(() => __log.at(-1)[2] === 'Out Of Time'), 'clock runs out');
    await stat('card'); await zz(300); ok((await pg.textContent('#mLife')) === 'Last Chance', 'last chance'); await stat('play');
    await pg.evaluate(() => { const t = __G.run.t.find(t => t.goal === false && t.mesh), p = t.mesh.getWorldPosition(__cam.position.clone()).project(__cam); __AIM.x = (p.x + 1) / 2 * innerWidth; __AIM.y = (1 - p.y) / 2 * innerHeight; __fire() });
    await stat('done'); ok(await pg.evaluate(() => __log.at(-1)[2] === 'White Plate'), 'white plate loses the round'); await zz(400); await shot(pg, 'over'); ok((await pg.textContent('#rTitle')) === 'Match Over', 'match over');
    await pg.click('#bAgain'); await zz(400); ok(await on('mcard') && await pg.evaluate(() => __G.mt.score === 0 && __G.mt.i === 0), 'new match starts clean'); await stat('play'); await pg.keyboard.press('Escape'); await zz(150);
    await pg.click('#bQuit'); await zz(1500); ok(await on('select') && await pg.evaluate(() => !__G.mt), 'quit goes to the ranges'); await shot(pg, 'select');
    await pg.evaluate(() => { __begin(0, 0) }); await stat('play'); ok(await pg.evaluate(() => __G.mag === 8 && !document.querySelector('#rounds .hide') && !document.getElementById('mrow').children.length && document.getElementById('ammoTip').textContent.startsWith('Right')), 'a normal trial is untouched'); await shot(pg, 'trial');
  }
  console.log('errors', er.length ? [...new Set(er)].slice(0, 5) : 'none'); if (er.length) bad++;
} catch (e) { bad++; console.log('FAIL', e.message.slice(0, 500), er.slice(0, 3)) } finally { clearTimeout(t); await br.close(); srv.close(); if (bad) process.exitCode = 1 }
