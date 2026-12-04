// PWA テスト: node tests/pwa.js（PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers）
const path = require('path'), fs = require('fs'), http = require('http');
function loadPw() {
  for (const p of ['playwright', '/home/claude/.npm-global/lib/node_modules/playwright', '/opt/node-tools/node_modules/playwright']) { try { return require(p); } catch (e) {} }
  throw new Error('playwright が見つかりません');
}
const { chromium } = loadPw();
const ROOT = path.join(__dirname, '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.wasm': 'application/wasm', '.task': 'application/octet-stream' };
const ok = (c, m) => { if (!c) throw new Error('NG: ' + m); console.log('ok  ' + m); };
const srvMode = { next: false, broken: '', hits: 0, last: 0 };
(async () => {
  const srv = http.createServer((req, res) => {
    srvMode.last = Date.now();
    let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    if (p === '/sw.js' && srvMode.next) { res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-cache' }); return res.end(fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').replace(/var CACHE = '[^']*'/, "var CACHE = 'ponpon-test-next'")); }
    if (srvMode.broken && p === srvMode.broken) { srvMode.hits++; res.writeHead(404); return res.end('nf'); }
    const f = path.join(ROOT, p);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('nf'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const base = 'http://localhost:' + srv.address().port + '/';
  const b = await chromium.launch();
  try {
    const ctx = await b.newContext({ viewport: { width: 400, height: 800 } });
    // 外部（フォント）は繋がらない環境でも通るよう遮断
    await ctx.route(/^https?:\/\/(?!localhost)/, r => r.abort());
    const pg = await ctx.newPage();
    const errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.goto(base);
    await pg.waitForSelector('#home', { state: 'attached' });
    const mhref = await pg.getAttribute('link[rel=manifest]', 'href');
    ok(mhref === 'manifest.webmanifest', 'manifest link is relative');
    const man = await pg.evaluate(h => fetch(h).then(r => ({ ct: r.headers.get('content-type'), j: r.json() })).then(async o => ({ ct: o.ct, j: await o.j })), mhref);
    ok(/manifest\+json/.test(man.ct), 'manifest content-type');
    const m = man.j;
    ok(m.name && m.short_name && m.lang === 'ja' && m.start_url === './' && m.scope === './' && m.display === 'standalone', 'manifest required fields');
    const want = { 'icons/icon-192.png': [192, 'any'], 'icons/icon-512.png': [512, 'any'], 'icons/icon-maskable-512.png': [512, 'maskable'] };
    for (const [src, [sz, purpose]] of Object.entries(want)) {
      const ic = m.icons.find(i => i.src === src);
      ok(ic && ic.purpose === purpose && ic.sizes === sz + 'x' + sz, 'manifest icon ' + src);
    }
    for (const src of [...Object.keys(want), 'icons/apple-touch-icon.png']) {
      const dim = await pg.evaluate(s => new Promise((res, rej) => { const i = new Image(); i.onload = () => res([i.naturalWidth, i.naturalHeight]); i.onerror = () => rej(new Error('load ' + s)); i.src = s; }), src);
      const exp = src.includes('apple') ? 180 : want[src][0];
      ok(dim[0] === exp && dim[1] === exp, src + ' is ' + exp + 'px');
    }
    ok(await pg.getAttribute('link[rel=apple-touch-icon]', 'href') === 'icons/apple-touch-icon.png', 'apple-touch-icon link');
    await pg.evaluate(() => navigator.serviceWorker.ready);
    await pg.reload();
    await pg.waitForSelector('#home', { state: 'attached' });
    await pg.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 10000 });
    ok(true, 'service worker controls the page');
    await ctx.setOffline(true);
    await pg.reload();
    await pg.waitForSelector('#home', { state: 'attached' });
    ok(await pg.evaluate(() => { const h = document.querySelector('#home'); return !!h && !h.hidden && document.querySelectorAll('#home .tile').length > 0; }), 'offline reload shows home with tiles');
    const pre = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').match(/var PRECACHE = \[[\s\S]*?\]\)?;/)[0].match(/'\.\/[^']*'/g).map(s => s.slice(1, -1));
    const onDisk = fs.readdirSync(path.join(ROOT, 'assets')).filter(d => d !== 'face').flatMap(d => fs.readdirSync(path.join(ROOT, 'assets', d)).map(f => './assets/' + d + '/' + f));
    ok(onDisk.every(f => pre.includes(f)), 'PRECACHE lists every file in assets/ except assets/face/ (' + onDisk.length + ')');
    ok(!pre.some(u => u.includes('/assets/face/')), 'PRECACHE does not include the 13MB face files');
    ok(pre.every(s => fs.existsSync(path.join(ROOT, s === './' ? 'index.html' : s))), 'every PRECACHE entry exists on disk');
    const codes = await pg.evaluate(async list => Promise.all(list.map(u => caches.match(u).then(r => !!r))), pre);
    ok(codes.every(Boolean), 'every PRECACHE entry is in the cache while offline');
    for (const a of ['assets/ico/sky.webp', 'assets/ani/inu.webp']) {
      const r = await pg.evaluate(u => fetch(u).then(r => [r.status, r.headers.get('content-type')]), a);
      ok(r[0] === 200 && r[1] === 'image/webp', a + ' served offline');
    }
    ok(errs.length === 0, 'no page errors ' + errs.join('|'));
    await ctx.setOffline(false);
    const live = await pg.evaluate(list => Promise.all(list.map(u => fetch(u, { cache: 'reload' }).then(r => r.status))), pre);
    ok(live.every(s => s === 200), 'every PRECACHE entry fetches 200 from server');
    // こわれた えを なおす（status / heal）
    const ask = t => pg.evaluate(t => new Promise(r => { const ch = new MessageChannel(); ch.port1.onmessage = e => r(e.data); navigator.serviceWorker.controller.postMessage({ type: t }, [ch.port2]); }), t);
    const st0 = await ask('status');
    ok(st0 && st0.have === pre.length && st0.total === pre.length, 'status: all ' + pre.length + ' cached');
    const cname = st0.version;
    await pg.evaluate(n => caches.open(n).then(c => Promise.all(['./assets/ico/sky.webp', './assets/ani/inu.webp', './assets/stk/ufo.webp'].map(u => c.delete(u)))), cname);
    const st1 = await ask('status');
    ok(st1.have === pre.length - 3, 'status sees 3 missing');
    const st2 = await ask('heal');
    ok(st2.have === pre.length, 'heal refetches missing entries');
    // へんしん カメラ（assets/face/）: PRECACHE ではなく ふべつの キャッシュ。つかうと たまる／face-fetch で ダウンロード
    const FACE = ['vision.js', 'vision_wasm_internal.js', 'vision_wasm_internal.wasm', 'face_landmarker.task'];
    const faceGet = () => pg.evaluate(fl => Promise.all(fl.map(f => fetch('assets/face/' + f).then(r => r.arrayBuffer().then(b => [r.status, b.byteLength])))), FACE);
    const f0 = await ask('face');
    ok(f0 && f0.have === 0 && f0.total === 4, 'face: nothing cached before the game is used ' + JSON.stringify(f0));
    const fa = await faceGet();
    ok(fa.every(x => x[0] === 200 && x[1] > 1000) && fa[3][1] > 3e6 && fa[2][1] > 5e6, 'face files load over the network through the service worker ' + JSON.stringify(fa.map(x => x[1])));
    for (let i = 0; i < 100 && (await ask('face')).have < 4; i++) await pg.waitForTimeout(100);
    const f1 = await ask('face');
    ok(f1.have === 4 && f1.total === 4 && f1.version === 'ponpon-face-v1', 'face: all 4 files cached after use ' + JSON.stringify(f1));
    ok((await ask('status')).total === pre.length, 'face files do not change the main status');
    await ctx.setOffline(true);
    const fb = await faceGet();
    ok(fb.every((x, i) => x[0] === 200 && x[1] === fa[i][1]), 'face files still load with the network offline');
    await ctx.setOffline(false);
    await pg.evaluate(() => caches.open('ponpon-face-v1').then(c => Promise.all(['./assets/face/vision.js', './assets/face/face_landmarker.task'].map(u => c.delete(u)))));
    ok((await ask('face')).have === 2, 'face: status sees 2 missing');
    const ff = await ask('face-fetch');
    ok(ff.have === 4, 'face-fetch downloads the missing files ' + JSON.stringify(ff));
    // アップデート ちゅうに 1 つ よめなくても、ふるい キャッシュは けされない
    srvMode.next = true; srvMode.broken = '/assets/mix/yuki.webp';
    // サーバーへの リクエストが 1.5 びょう とまったら インストールが おわったと みなす
    const idle = async () => { for (let i = 0; i < 300 && Date.now() - srvMode.last < 1500; i++) await pg.waitForTimeout(100); await pg.waitForTimeout(300); };
    await pg.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r.update().catch(() => {})));
    for (let i = 0; i < 100 && srvMode.hits < 3; i++) await pg.waitForTimeout(100);   // 3 かい（さいしょ＋リトライ 2）ためして あきらめる
    ok(srvMode.hits >= 3, 'broken file was retried');
    await idle();
    const keys = await pg.evaluate(() => caches.keys());
    ok(keys.includes(cname), 'old cache kept when update install fails (' + keys.join(',') + ')');
    const actv = await pg.evaluate(() => navigator.serviceWorker.getRegistration().then(r => ({ a: r.active && r.active.scriptURL, w: !!r.waiting })));
    ok(!actv.w, 'broken update does not wait to activate');
    ok((await ask('status')).version === cname, 'old service worker stays in control');
    await ctx.setOffline(true);
    await pg.reload(); await pg.waitForSelector('#home', { state: 'attached' });
    const imgs = await pg.evaluate(l => Promise.all(l.map(u => fetch(u).then(r => r.status).catch(() => 0))), pre.filter(u => u.includes('/assets/')));
    ok(imgs.every(s => s === 200), 'all images still served offline after failed update');
    await ctx.setOffline(false);
    // なおったら アップデートが ぜんぶ そろってから きりかわる
    srvMode.broken = '';
    await pg.evaluate(() => { window.__old = 1; });
    await pg.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r.update()));
    await idle();
    // あたらしい SW に かわったら ホームでは ページを よみなおす（ホーム画面の アプリで ふるい index.html の ままに ならない）
    await pg.waitForFunction(() => !window.__old && document.querySelector('#home'), null, { timeout: 10000 }).catch(() => {});
    ok(await pg.evaluate(() => !window.__old), 'page reloads at home after the new service worker takes over');
    await pg.waitForFunction(n => caches.keys().then(k => !k.includes(n)), cname, { timeout: 10000 }).catch(() => {});
    const keys2 = await pg.evaluate(() => caches.keys());
    ok(keys2.includes('ponpon-test-next') && !keys2.includes(cname), 'good update replaces cache (' + keys2.join(',') + ')');
    ok(keys2.includes('ponpon-face-v1') && (await ask('face')).have === 4, 'old-cache cleanup keeps the face cache (' + keys2.join(',') + ')');
    console.log('PWA ALL OK');
  } finally { await b.close(); srv.close(); }
})().catch(e => { console.error(e); process.exit(1); });
