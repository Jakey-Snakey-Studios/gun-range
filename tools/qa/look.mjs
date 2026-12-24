// Old look against new on every range, with whole-frame cost (processor and card, finished each frame). Through gate.mjs:
//   node tools/qa/gate.mjs "tools/qa/look.mjs 0 plates:1,snow:1"      looks: 0 old, 1 new, ao shadows only
import { chromium } from '../node_modules/playwright-core/index.mjs'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '../..'), OUT = path.join(import.meta.dirname, '..', 'shots', 'look'); fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
const srv = http.createServer((a, r) => { fs.readFile(path.join(ROOT, decodeURIComponent(a.url.split('?')[0])), (e, d) => { if (e) { r.writeHead(404); r.end(); return } r.writeHead(200, { 'Content-Type': MIME[path.extname(a.url.split('?')[0])] || 'application/octet-stream' }); r.end(d) }) }).listen(0);
const [lk, jobs] = process.argv.slice(2), br = await chromium.launch({ channel: 'msedge', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] }), errs = new Set();
try {
  const pg = await br.newPage({ viewport: { width: 1920, height: 1080 } }); pg.on('pageerror', e => errs.add(e.message.slice(0, 400))); pg.on('console', m => { if (/error|warning/.test(m.type())) errs.add(m.text().slice(0, 500)) }); pg.on('response', r => { if (r.status() >= 400) errs.add(r.status() + ' ' + r.url()) });
  await pg.addInitScript(() => { let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; const raf = requestAnimationFrame.bind(window), px = new Uint8Array(4); window.__ft = [];
    window.requestAnimationFrame = f => raf(t => { const R = window.__R, n = R && R.info.render.frame, a = performance.now(); f(t); if (window.__ready && R && R.info.render.frame !== n) { const g = R.getContext(); R.setRenderTarget(null); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); __ft.push(performance.now() - a) } }) });
  await pg.goto(`http://localhost:${srv.address().port}/next/index.html?cap=60&look=${lk}`); await pg.waitForFunction(() => window.__ready, null, { timeout: 60000 });
  console.log('look=' + lk, 'courses', await pg.evaluate(() => __COURSES.map(c => c.id + '@' + c.venue).join(' ')));
  for (const j of jobs.split(',')) { const [c, l = 1] = j.split(':');
    await pg.evaluate(async ([c, l]) => { await __begin(__COURSES.findIndex(x => x.id === c), l - 1) }, [c, +l]); await pg.waitForTimeout(3600); await pg.evaluate(() => { __ft.length = 0 }); await pg.waitForTimeout(1200);
    const r = await pg.evaluate(() => { const f = __ft.sort((a, b) => a - b); return { ms: +f[f.length >> 1].toFixed(1), slow5: +f[Math.floor(f.length * 0.95)].toFixed(1), n: f.length } }); await pg.screenshot({ path: path.join(OUT, `${c}-${lk}.png`) }); console.log(j, JSON.stringify(r)) }
} catch (e) { console.log('FAILED', e.message.slice(0, 300)) } finally { for (const e of errs) console.log('ERR', e); await br.close(); srv.close(); srv.closeAllConnections() }
