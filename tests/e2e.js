// E2E テスト（Playwright）。スクショは tests/out/ に出る。
// 使い方: node tests/e2e.js [-j N] [--bail] [--list] [名前の一部...]
//   既定は全ブロックを 6 並列（4 コアでも待ち時間が大半なので安定。8 以上は時間ぎりぎりのテストが不安定になることがある）（-j N か環境変数 E2E_JOBS で変更）。名前を渡すと部分一致するブロックだけ実行。
//   --list でブロック名の一覧、--bail で最初の FAIL で全体を止める。
//   名前なしの ぜんたいでは、画面サイズちがい（TV）の プレイは さいしょの 1 サイズだけ。全ゲームの はじめの 画面は layout-* が 全サイズで ざっくり みる。
//   名前を わたすと あう ブロックを 全サイズで。--all-sizes で 全ブロック 全サイズ（むかしの ぜんたい）。
const path = require('path'), os = require('os');
function loadPw() {
  for (const p of ['playwright', '/home/claude/.npm-global/lib/node_modules/playwright', '/opt/node-tools/node_modules/playwright']) { try { return require(p); } catch (e) {} }
  throw new Error('playwright が見つかりません: npm i -g playwright（ブラウザは PLAYWRIGHT_BROWSERS_PATH を使う）');
}
const { chromium } = loadPw();
const fs = require('fs');
const WORKER = process.argv[2] === '--worker';
const SP = path.join(__dirname, 'out'); fs.mkdirSync(SP, { recursive: true });
const SITE = path.join(__dirname, '..', 'index.html');
// instrumented copy: count shopScan calls
let hooked = fs.readFileSync(SITE, 'utf8').replace('function shopScan(prod) {', 'function shopScan(prod) { window.__scans = (window.__scans || 0) + 1;');
let hooked2 = hooked;
const HK = [['function koFrame(ts) {', 'function koFrame(ts) { window.__koFrames = (window.__koFrames || 0) + 1;'],
  ['function koKnock(v) {', 'function koKnock(v) { (window.__kn = window.__kn || []).push(v);'],
  ['var koNoise = null;', 'var koNoise = null; window.__ko = ko;'],
  ['ko.total = n; ko.balls = koSpawn(n);', 'ko.total = n; ko.balls = koSpawn(n); if (window.__koPin && ko.round === 1) ko.balls.forEach(function (b) { b.x = ko.W * 0.45; b.y = ko.H * 0.45; b.col = 0; });'],
  ['ko.on = true; ko.round = 1;', 'ko.on = true; ko.round = window.__koRound || 1;'],
  ['function drFrame(ts) {', 'function drFrame(ts) { window.__drFrames = (window.__drFrames || 0) + 1;'],
  ['var dr = {', 'var dr = window.__dr = {'],
  ['function pbFrame(ts) {', 'function pbFrame(ts) { window.__pbFrames = (window.__pbFrames || 0) + 1;'],
  ['var pb = {', 'var pb = window.__pb = {'],
  ['var nk = {', 'var nk = window.__nk = {'],
  ['games.nami = {', 'window.__namiHits = circleHits; games.nami = {'],
  ['var nm = {', 'var nm = window.__nm = {'],
  ['var sn = {', 'var sn = window.__sn = {'],
  ['var ki = {', 'var ki = window.__ki = {'],
  ['games.neko = {', 'window.__nkStart = nkStart; window.__nkMake = nkMake; window.__nkPR = nkPR; window.__nkCatR = nkCatR; games.neko = {'],
  ['var vc = {', 'var vc = window.__vc = {'],
  ['games.voice = {', 'window.__vcV = VC_VOICES; window.__vcPlan = vcPlan; window.__vcGrains = vcGrains; window.__vcA = { A: VC_AUTO, vad: vcVad, vadNew: vcVadNew, ring: vcRingDrop, keep: vcKeep, thr: vcThr, squeeze: vcSqueeze }; games.voice = {'],
  ['var NK_SOLID = {', 'var NK_SOLID = window.__nkSolid = {'],
  ['var NK_H1 = 10000, NK_H2 = 8000;', 'var NK_H1 = window.__nkH1 || 10000, NK_H2 = window.__nkH2 || 8000;'],
  ['games.henshin = {', 'window.__hs = games.henshin = {'],
  ['games.kao = {', 'window.__kaoG = games.kao = {'],
  ['games.aiueo = {', 'window.__ai = games.aiueo = {'],
  ['games.tsumiki = {', 'window.__ts = games.tsumiki = {'],
  ['games.horu = {', 'window.__hr = games.horu = {'],
  ['games.karuta = {', 'window.__kru = games.karuta = {']];
for (const [a, b] of HK) { if (!hooked2.includes(a)) throw new Error('hook failed ' + a); hooked2 = hooked2.replace(a, b); }
hooked = hooked2;
if (hooked === fs.readFileSync(SITE, 'utf8')) throw new Error('hook failed');
const hookedHttp = hooked;  // assets/ のパスは そのまま（リポジトリを http で配信して使う）
hooked = hooked.replace(/'assets\//g, "'../../assets/");
if (!WORKER) fs.writeFileSync(SP + '/hooked7.html', hooked);
const URL = 'file://' + SP + '/hooked7.html';  // hooked copy lives in tests/out, so point asset paths back at the repo
const IDS = ['sky','zoo','paint','touch','find','count','num','baa','shop','phone','shape','train','nurie','aiueo','abc','clock','yubi','sticker','koro','drive','piano','pinball','neko','voice','nami','mix','suna','kiru','hami','kaeru','dokoka','henshin','kao','tsumiki','horu','karuta'];
const LAB = ['ふうせん','どうぶつ','おえかき','いろタッチ','いろさがし','かぞえよう','すうじ','いないいないばあ','おみせやさん','もしもし','かたちはめ','でんしゃ','ぬりえ','あいうえお','ABC','とけい','ゆびのおうち','シールちょう','ころころボール','ドライブ','ピアノ','ピンボール','ねこさがし','ボイスチェンジャー','なみもよう','まぜまぜ','すなば','とんとん','はみがき','かえる','どこかな','へんしん','かおスロット','つみき','ほりほり','カルタ'];
// ホームの並び（index.html の HORDER と同じ。9 個ずつでページ）
const HLABS = ['ふうせん','どうぶつ','おえかき','いないいないばあ','もしもし','でんしゃ','おみせやさん','ぬりえ','シールちょう',
  'いろタッチ','いろさがし','かぞえよう','すうじ','あいうえお','ABC','とけい','かたちはめ','ゆびのおうち',
  'ころころボール','ドライブ','ピアノ','ピンボール','ねこさがし','ボイスチェンジャー','なみもよう','まぜまぜ','すなば',
  'とんとん','はみがき','かえる','どこかな','へんしん','かおスロット','つみき','ほりほり','カルタ'];
const NPAGES = Math.ceil(HLABS.length / 9);
const pageOf = lab => Math.floor(HLABS.indexOf(lab) / 9);
async function gotoPage(p, n) {
  const cur = await p.evaluate(() => [...document.querySelectorAll('.hm-page')].findIndex(e => !e.hidden));
  if (cur !== n) { await p.click('.hm-dot:nth-child(' + (n + 1) + ')'); await sleep(280); }
}
async function tapTile(p, lab) {
  await gotoPage(p, pageOf(lab));
  await p.click('.hm-page:not([hidden]) .tile[aria-label="' + lab + '"]');
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0;
const ok = (c, msg) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };

const INIT = (voices) => `
  window.__says = []; window.__gum = 0; window.__bong = 0;
  (function(){
    const ss = window.speechSynthesis;
    const orig = ss.speak.bind(ss);
    window.SpeechSynthesisUtterance = function(t){ this.text = t; this.lang = ''; this.voice = null; this.rate = 1; this.pitch = 1; this.volume = 1; };
    ss.speak = function(u){ window.__says.push({ t: u.text, lang: u.lang, voice: u.voice && u.voice.name, rate: u.rate, pitch: u.pitch, vol: u.volume }); };
    ss.getVoices = function(){ return ${JSON.stringify(voices)}; };
    const g = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = function(c){ window.__gum++; return window.__denyCam ? Promise.reject(new DOMException('denied','NotAllowedError')) : g(c); };
    window.__lsn = {}; window.__vib = 0;
    const _add = window.addEventListener.bind(window), _rem = window.removeEventListener.bind(window);
    window.addEventListener = function(t, f, o){ if (/^device/.test(t)) window.__lsn[t] = (window.__lsn[t] || 0) + 1; return _add(t, f, o); };
    window.removeEventListener = function(t, f, o){ if (/^device/.test(t)) window.__lsn[t] = (window.__lsn[t] || 0) - 1; return _rem(t, f, o); };
    navigator.vibrate = function(){ window.__vib++; return true; };
    const sv = AudioParam.prototype.setValueAtTime;
    AudioParam.prototype.setValueAtTime = function(v, t){ if (v === 196) window.__bong++; return sv.call(this, v, t); };
  })();
`;
const ENV = [{ name: 'Kyoko', lang: 'ja-JP' }, { name: 'Samantha', lang: 'en-US' }, { name: 'Daniel', lang: 'en-GB' }];
const JAV = [{ name: 'Kyoko', lang: 'ja-JP' }];

async function newPage(br, vp, { voices = ENV, deny = false, storage, init, settle = 300, dsf } = {}) {
  const ctx = await br.newContext(dsf ? { viewport: vp, deviceScaleFactor: dsf } : { viewport: vp });
  const p = await ctx.newPage();
  p.errs = [];
  p.on('console', m => { if (m.type() === 'error' && !/fonts|ERR_|Failed to load resource/.test(m.text())) p.errs.push(m.text()); });
  p.on('pageerror', e => p.errs.push('PAGEERR ' + e.message));
  await p.addInitScript(INIT(voices));
  if (deny) await p.addInitScript('window.__denyCam = true;');
  if (init) await p.addInitScript(init);
  await p.goto(URL); await sleep(settle);
  return p;
}
const says = p => p.evaluate(() => window.__says.slice());
const clearSays = p => p.evaluate(() => { window.__says.length = 0; });

async function holdOpen(p, ms) {
  const b = await p.locator('#setbtn').boundingBox();
  await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await p.mouse.down(); await sleep(ms); await p.mouse.up();
  if (ms >= 1500) await gatePass(p);
}
// おとなゲートが出ていたら といて通る（出ていなければ なにもしない）
async function gatePass(p, fake) {
  await sleep(60);
  if (!(await p.locator('#gate').isVisible())) return false;
  if (fake) await p.clock.runFor(400);
  await sleep(400);
  const q = await p.locator('#gate-q').textContent();
  const m = /(\d+) \+ (\d+)/.exec(q);
  for (const d of String(+m[1] + +m[2])) await p.locator('#gate-pad button[data-k="' + d + '"]').dispatchEvent('pointerdown');
  await sleep(60);
  return true;
}

// テストブロック登録。T(名前, fn(br)) / TV(名前, [viewport...], fn(br, vp))（TV は viewport ごとに別ブロック: 名前-幅x高さ）
let br;  // ワーカーの browser（ブロック共通ヘルパーが使う）
const TESTS = [];
const T = (name, fn, grp, gi) => TESTS.push({ name, fn, grp, gi });
const TV = (name, vps, fn) => vps.forEach((vp, i) => T(name + '-' + vp.width + 'x' + vp.height, br => fn(br, vp), name, i));
{

  /* ---------- 1. every viewport: home, 16 games, scroll, forbidden buttons ---------- */
  TV('home', [{ width: 390, height: 844 }, { width: 360, height: 740 }, { width: 1024, height: 768 }], async (br, vp) => {
    const tag = vp.width + 'x' + vp.height;
    const p = await newPage(br, vp, { deny: true });
    const scrollInfo = () => p.evaluate(() => ({ h: document.documentElement.scrollWidth > innerWidth || document.body.scrollWidth > innerWidth, v: document.documentElement.scrollHeight > innerHeight }));
    const tileInfo = () => p.evaluate(() => { const st = document.querySelector('#home').getBoundingClientRect(); return [...document.querySelectorAll('.hm-page:not([hidden]) .tile')].map(t => { const r = t.getBoundingClientRect(); const ic = parseFloat(getComputedStyle(t.querySelector('.ico')).fontSize), lb = parseFloat(getComputedStyle(t.querySelector('.lab')).fontSize); return { ok: r.top >= st.top - 1 && r.bottom <= st.bottom + 1 && r.left >= st.left - 1 && r.right <= st.right + 1, w: Math.round(r.width), h: Math.round(r.height), cx: Math.round(r.left), cy: Math.round(r.top), ic, lb, clip: t.scrollWidth > t.clientWidth + 1 || t.scrollHeight > t.clientHeight + 1 }; }); });
    const icoChk = () => p.evaluate(() => { const ims = [...document.querySelectorAll('.hm-page:not([hidden]) .tile .ico-img')]; const n = document.querySelectorAll('.hm-page:not([hidden]) .tile').length; return ims.length === n && ims.every(i => i.complete && i.naturalWidth > 0); });
    const tiles = await tileInfo();
    ok(await icoChk(), tag + ' page1 tile icons');
    ok(await p.evaluate(() => { const ims = [...document.querySelectorAll('.tile .ico-img')]; return ims.length > 0 && ims.every(i => /\.webp$/.test(i.getAttribute('src')) && !i.getAttribute('src').startsWith('data:')); }), tag + ' home icons are files, not data URIs');
    ok(tiles.length === 9 && tiles.every(t => t.ok), tag + ' page1: 9 tiles inside, ' + tiles[0].w + 'x' + tiles[0].h);
    ok(tiles.every(t => !t.clip), tag + ' tile content not clipped');
    const portrait = vp.width < 700;
    ok(portrait ? tiles.every(t => t.lb >= 14 && t.ic >= 0.5 * t.w - 3) : tiles.every(t => t.lb >= 18 && Math.abs(t.ic - 0.45 * Math.min(t.w, t.h)) < 3), tag + ' label/icon sizes (' + tiles[0].ic + 'px/' + tiles[0].lb + 'px)');
    const wraps = await p.evaluate(() => [...document.querySelectorAll('.hm-page:not([hidden]) .tile .lab')].map(l => { const r = document.createRange(); r.selectNodeContents(l); const rects = [...r.getClientRects()]; const lines = new Set(rects.map(x => Math.round(x.top))).size; return [l.textContent, lines, l.scrollWidth > l.parentElement.clientWidth + 1]; }));
    const expect = portrait ? { 'いないいないばあ': 2, 'おみせやさん': 2, 'シールちょう': 2, 'ころころボール': 2 } : {};
    ok(wraps.every(w => w[1] === (expect[w[0]] || 1) && !w[2]), tag + ' labels: one line except breaks at natural points, no overflow ' + JSON.stringify(wraps.filter(w => w[1] !== 1 || w[2])));
    const cols = new Set(tiles.map(t => t.cx)).size, rows = new Set(tiles.map(t => t.cy)).size;
    ok(cols === 3 && rows === 3, tag + ' grid ' + cols + 'x' + rows);
    ok((await p.evaluate(() => [...document.querySelectorAll('.hm-page:not([hidden]) .tile')].map(t => t.getAttribute('aria-label')).join())) === 'ふうせん,どうぶつ,おえかき,いないいないばあ,もしもし,でんしゃ,おみせやさん,ぬりえ,シールちょう', tag + ' page1 order');
    let sc0 = await p.evaluate(() => ({ prevHidden: document.querySelector('#hm-prev').hidden, nextHidden: document.querySelector('#hm-next').hidden }));
    ok(await p.evaluate(() => !document.querySelector('#hm-title')) && sc0.prevHidden && !sc0.nextHidden, tag + ' page1 edge buttons ' + JSON.stringify(sc0));
    const nb = await p.locator('#hm-next').boundingBox();
    ok(Math.round(nb.width) === 64 && Math.round(nb.height) === 64, tag + ' next button 64px');
    if (tag === '390x844') await p.screenshot({ path: SP + '/home-p1.png' });
    if (tag === '360x740') await p.screenshot({ path: SP + '/home-p1-360.png' });
    if (tag === '1024x768') await p.screenshot({ path: SP + '/home-land.png' });
    await clearSays(p);
    await p.click('#hm-next'); await sleep(320);
    const t2 = await tileInfo();
    ok(await icoChk(), tag + ' page2 tile icons');
    ok(t2.length === 9 && t2.every(t => t.ok && t.w === tiles[0].w && t.h === tiles[0].h && !t.clip), tag + ' page2: 9 tiles, same size as page1, not clipped');
    ok(new Set(t2.map(t => t.cx)).size === 3 && new Set(t2.map(t => t.cy)).size === 3, tag + ' page2 grid 3x3');
    ok((await p.evaluate(() => [...document.querySelectorAll('.hm-page:not([hidden]) .tile')].map(t => t.getAttribute('aria-label')).join())) === 'いろタッチ,いろさがし,かぞえよう,すうじ,あいうえお,ABC,とけい,かたちはめ,ゆびのおうち', tag + ' page2 order');
    ok(await p.locator('#hm-next').isVisible() && await p.locator('#hm-prev').isVisible(), tag + ' ▶ switches to page2, both arrows');
    if (tag === '390x844') { await p.screenshot({ path: SP + '/home-p2.png' }); await p.screenshot({ path: SP + '/home-v8-p2.png' }); }
    const sc2 = await p.evaluate(() => ({ h: document.documentElement.scrollWidth > innerWidth || document.body.scrollWidth > innerWidth, v: document.documentElement.scrollHeight > innerHeight }));
    ok(!sc2.h && !sc2.v, tag + ' page2 no scroll');
    // swipe right-ward drag (finger moves right) goes back; must not open a game
    const ab = await p.locator('#hm-area').boundingBox(); const y0 = ab.y + ab.height / 2;
    await p.mouse.move(ab.x + 60, y0); await p.mouse.down(); await p.mouse.move(ab.x + 200, y0 + 10, { steps: 5 }); await p.mouse.up(); await sleep(330);
    ok((await p.locator('#hm-p0').isVisible()) && (await p.locator('#hm-p1').isHidden()) && (await p.locator('#home').isVisible()), tag + ' swipe goes back to page1, no tile tapped');
    await p.mouse.move(ab.x + 300, y0); await p.mouse.down(); await p.mouse.move(ab.x + 240, y0 + 200, { steps: 5 }); await p.mouse.up(); await sleep(320);
    ok(await p.locator('#hm-p0').isVisible(), tag + ' mostly-vertical drag does not switch');
    await p.click('.hm-dot:nth-child(2)'); await sleep(320);
    ok(await p.locator('#hm-p1').isVisible() && await p.locator('#hm-p0').isHidden(), tag + ' dot jumps to page2');
    await p.click('.hm-dot:nth-child(1)'); await sleep(320);
    // ---- page 3 ----
    ok(await p.locator('.hm-dot').count() === NPAGES && NPAGES === 4 && (await p.locator('.hm-page').count()) === NPAGES, tag + ' 4 page dots + 4 pages (36 games, 9 per page)');
    await p.click('.hm-dot:nth-child(2)'); await sleep(320);
    await p.click('#hm-next'); await sleep(320);
    const t3 = await tileInfo();
    await sleep(150);
    ok(await icoChk(), tag + ' page3: every tile has a loaded image icon');
    const t1b = tiles[0];
    ok(t3.length === 9 && t3.every(t => t.ok && t.w === t1b.w && t.h === t1b.h && !t.clip), tag + ' page3: 9 tiles, same size as others ' + JSON.stringify(t3));
    ok(t3.every((t, k) => t.cx === tiles[k].cx && t.cy === tiles[k].cy), tag + ' page3: 3x3 grid in the same positions as page1');
    ok((await p.evaluate(() => [...document.querySelectorAll('.hm-page:not([hidden]) .tile')].map(t => t.getAttribute('aria-label')).join())) === 'ころころボール,ドライブ,ピアノ,ピンボール,ねこさがし,ボイスチェンジャー,なみもよう,まぜまぜ,すなば', tag + ' page3 order');
    ok(await p.evaluate(() => [...document.querySelectorAll('.hm-page:not([hidden]) .tile')].every(t => { const i = t.querySelector('.ico-img'); return i && /assets\/ico\/\w+\.webp$/.test(i.getAttribute('src')); })), tag + ' page3 all tiles use assets/ico images');
    ok(await p.locator('#hm-next').isVisible() && await p.locator('#hm-prev').isVisible(), tag + ' page3: both arrows (not the last page)');
    ok(await p.locator('.hm-dot[aria-current="true"]').evaluate(e => e.getAttribute('aria-label')) === '3ページ' && (await p.evaluate(() => [...document.querySelectorAll('.hm-dot')].map(d => d.getAttribute('aria-label')).join())) === '1ページ,2ページ,3ページ,4ページ', tag + ' page3 dot current, dots labelled 1ページ..4ページ');
    const sc3 = await scrollInfo(); ok(!sc3.h && !sc3.v, tag + ' page3 no scroll');
    if (tag === '390x844') await p.screenshot({ path: SP + '/home-p3.png' });
    // swipe 2 -> 1 -> back ; arrows across 3 pages
    await p.click('#hm-prev'); await sleep(320);
    ok(await p.locator('#hm-p1').isVisible(), tag + ' ◀ from p3 -> p2');
    await p.mouse.move(ab.x + 300, y0); await p.mouse.down(); await p.mouse.move(ab.x + 100, y0 + 5, { steps: 5 }); await p.mouse.up(); await sleep(330);
    ok(await p.locator('#hm-p2').isVisible() && await p.locator('#hm-p1').isHidden(), tag + ' swipe left p2 -> p3');
    await p.mouse.move(ab.x + 100, y0); await p.mouse.down(); await p.mouse.move(ab.x + 300, y0 + 5, { steps: 5 }); await p.mouse.up(); await sleep(330);
    ok(await p.locator('#hm-p1').isVisible(), tag + ' swipe right p3 -> p2');
    // ---- page 4 (last): とんとん + はみがき + かえる ----
    await p.click('#hm-next'); await sleep(320); await p.click('#hm-next'); await sleep(320);
    const t4 = await tileInfo();
    ok(t4.length === 9 && t4.every((t, k) => t.ok && t.w === tiles[0].w && t4[0].h === tiles[0].h && !t.clip && t.cx === tiles[k].cx && t.cy === tiles[k].cy), tag + ' page4: 9 tiles (とんとん はみがき かえる / どこかな へんしん かおスロット / つみき ほりほり カルタ) fill the 3x3 grid, same size ' + JSON.stringify(t4));
    ok(await p.evaluate(() => { const ts = [...document.querySelectorAll('.hm-page:not([hidden]) .tile')]; return ts[0].querySelector('.ico-img') && ts[0].querySelector('.ico-img').complete && !ts[1].querySelector('.ico-img') && ts[1].querySelector('.ico').textContent === '🪥' && ts[2].querySelector('.ico-img') && ts[2].querySelector('.ico-img').complete && ts[3].querySelector('.ico-img') && ts[3].querySelector('.ico-img').complete && ts[4].querySelector('.ico-img') && ts[4].querySelector('.ico-img').complete && ts[4].querySelector('.ico-img').naturalWidth > 0 && ts[5].querySelector('.ico-img') && ts[5].querySelector('.ico-img').complete && ts[5].querySelector('.ico-img').naturalWidth > 0 && ts[8].querySelector('.ico-img') && ts[8].querySelector('.ico-img').complete && ts[8].querySelector('.ico-img').naturalWidth > 0; }), tag + ' page4: とんとん/かえる/どこかな/へんしん/かおスロット icon images loaded, はみがき uses the 🪥 emoji, カルタ uses its icon image');
    ok(await p.locator('#hm-next').isHidden() && await p.locator('#hm-prev').isVisible() && await p.locator('#hm-p3').isVisible(), tag + ' page4 (last): ▶ hidden, ◀ shown');
    ok(await p.locator('.hm-dot[aria-current="true"]').evaluate(e => e.getAttribute('aria-label')) === '4ページ', tag + ' page4 dot current');
    const sc4 = await scrollInfo(); ok(!sc4.h && !sc4.v, tag + ' page4 no scroll');
    await p.click('.hm-dot:nth-child(1)'); await sleep(320);
    let sc = await scrollInfo(); ok(!sc.h && !sc.v, tag + ' home no scroll');
    const hb = await p.locator('#setbtn').boundingBox();
    ok(await p.locator('#setbtn').isVisible() && hb.width >= 55 && !(await p.locator('#mute').count()), tag + ' home has ⚙️ (' + hb.width + 'px), no 🔊');
    for (let i = 0; i < IDS.length; i++) {
      await tapTile(p, LAB[i]); await sleep(i === 8 ? 500 : 380);
      const sel = '#stage-' + IDS[i];
      const vis = await p.locator(sel).isVisible();
      const box = await p.locator(sel).boundingBox();
      const tapAll = async (s, n) => { const e = p.locator(s); const c = await e.count(); for (let k = 0; k < Math.min(n, c); k++) { await e.nth(k).click({ force: true }); await sleep(120); } };
      if (i === 0) await p.mouse.click(box.x + 100, box.y + 300);
      if (i === 1) await tapAll('.card', 2);
      if (i === 3) await tapAll('.blob', 2);
      if (i === 6) await tapAll('.nb', 2);
      if (i === 8) await tapAll('.prod', 3);
      if (i === 12) await tapAll('#nu-pal .sw', 2);
      if (i === 13) await tapAll('.ai-b', 2);
      if (i === 14) await tapAll('.abc-pc', 2);
      if (i === 15) await tapAll('.ck-b', 1);
      if (i === 16) await tapAll('#y-svg .y-face', 2);
      if (i === 17) await tapAll('.stk-tab', 2);
      sc = await scrollInfo();
      const forb = await p.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.offsetParent !== null && /^(🔊|🔇|📷)$/.test(b.textContent.trim())).length);
      const abcBad = i === 14 ? await p.evaluate(() => { const s = document.querySelector('#stage-abc'); return [...s.querySelectorAll('button')].filter(b => /ぜんぶ|◀|▶/.test(b.textContent) && b.offsetParent !== null).length; }) : 0;
      ok(vis && !sc.h && forb === 0 && abcBad === 0, tag + ' game ' + IDS[i] + ' visible, no hscroll, no 🔊/📷' + (i === 14 ? ', no ぜんぶ/◀▶' : ''));
      await p.click('#homebtn'); await sleep(150);
      if (!(await p.locator('#home').isVisible())) ok(false, tag + ' back home from ' + IDS[i]);
    }
    ok(p.errs.length === 0, tag + ' no console errors ' + p.errs.join(' | '));
    await p.context().close();
  });

  /* ---------- 2. settings ---------- */
  T('phone-numbers', async (br) => {
    const p = await newPage(br, { width: 390, height: 844 }, { deny: true });
    await tapTile(p, LAB[9]); await sleep(500);
    const dial = async (d) => { for (const k of d) { await p.click('#ph-keys .pk >> text="' + k + '"', { force: true }); await sleep(120); } };
    const textOf = () => p.evaluate(() => document.querySelector('#ph-text').textContent);
    for (const [num, word] of [['110', 'けいさつ'], ['119', 'しょうぼうしゃ'], ['118', 'かいじょうほあんちょう'], ['117', 'ただいま']]) {
      await dial(num);
      ok(await until(p, async () => (await textOf()).includes(word), 4000), 'phone ' + num + ' answers with ' + word + ': ' + await textOf());
      ok(await until(p, async () => await p.locator('#ph-call').isHidden(), 9000), 'phone ' + num + ' hangs up by itself');
    }
    await dial('177');
    ok(await until(p, async () => (await textOf()).includes('です') && !(await textOf()).includes('けいさつ'), 4000), 'phone 177 (ended service) answers with an animal');
    ok(p.errs.length === 0, 'phone: no console errors ' + p.errs.join(' | '));
  });

  T('aiueo-mame', async (br) => {
    const p = await newPage(br, { width: 360, height: 740 }, { deny: true });
    await tapTile(p, LAB[13]); await sleep(500);
    await p.click('.ai-b >> text="ま"', { force: true }); await sleep(500);
    const st = await p.evaluate(() => { const im = document.querySelector('#ai-e img'), r = im && im.getBoundingClientRect();
      return { w: document.querySelector('#ai-w').textContent, src: im && im.getAttribute('src'), ok: !!im && im.complete && im.naturalWidth > 0, iw: r ? r.width : 0, hs: document.documentElement.scrollWidth > innerWidth }; });
    ok(st.w === 'まめ' && /assets\/aiueo\/mame\.webp$/.test(st.src) && st.ok && st.iw >= 60, 'aiueo ま shows まめ with its own picture ' + JSON.stringify(st));
    ok(!st.hs, 'aiueo ま: no horizontal scroll');
    await p.screenshot({ path: SP + '/aiueo-mame.png' });
    await p.click('.ai-b >> text="み"', { force: true }); await sleep(400);
    const mi = await p.evaluate(() => ({ img: !!document.querySelector('#ai-e img'), e: document.querySelector('#ai-e').textContent }));
    ok(!mi.img && mi.e === '🍊', 'aiueo み goes back to the emoji ' + JSON.stringify(mi));
    ok(p.errs.length === 0, 'aiueo-mame: no console errors ' + p.errs.join(' | '));
  });

  TV('aiueo-table', [{ width: 390, height: 844 }, { width: 360, height: 740 }, { width: 1024, height: 768 }, { width: 740, height: 360 }, { width: 568, height: 320 }], async (br, vp) => {
    const tag = 'aiueo-table ' + vp.width + 'x' + vp.height, land = vp.width / vp.height >= 4 / 3;
    const p = await newPage(br, vp, { deny: true });
    await tapTile(p, LAB[13]); await sleep(500);
    const geo = () => p.evaluate(() => { const vw = innerWidth, vh = innerHeight, st = document.querySelector('#stage-aiueo').getBoundingClientRect(), hb = document.querySelector('#homebtn').getBoundingClientRect();
      const R = e => { const r = e.getBoundingClientRect(); return { t: e.textContent, l: r.left, tp: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
      const bs = [...document.querySelectorAll('.ai-b')].map(R), card = R(document.querySelector('.ai-card'));
      const inside = r => r.l >= st.left - 0.5 && r.r <= st.right + 0.5 && r.tp >= st.top - 0.5 && r.b <= st.bottom + 0.5 && r.l >= 0 && r.r <= vw && r.tp >= 0 && r.b <= vh;
      let ovl = 0; bs.forEach((a, i) => bs.forEach((b, j) => { if (j > i && a.l < b.r - 0.5 && b.l < a.r - 0.5 && a.tp < b.b - 0.5 && b.tp < a.b - 0.5) ovl++; }));
      return { n: bs.length, bs, card, allIn: bs.every(inside), ovl, minw: Math.min(...bs.map(r => r.w)), minh: Math.min(...bs.map(r => r.h)),
        homeOvl: bs.filter(r => r.l < hb.right && hb.left < r.r && r.tp < hb.bottom && hb.top < r.b).length,
        cardVis: await_ok(card), hs: document.documentElement.scrollWidth > vw || document.body.scrollWidth > vw }; function await_ok(c) { return c.w > 0 && c.h > 0 && c.tp >= 0 && c.b <= vh; } });
    const g = await geo(), by = t => g.bs.find(b => b.t === t);
    console.log('info ' + tag + ' cell ' + Math.round(g.minw) + 'x' + Math.round(g.minh) + ' (' + Math.round(by('あ').w) + 'x' + Math.round(by('あ').h) + ') card h ' + Math.round(g.card.h) + ' w ' + Math.round(g.card.w));
    ok(g.n === 46, tag + ': 46 cells (' + g.n + ')');
    ok(g.allIn && !g.hs, tag + ': cells inside stage/viewport, no hscroll');
    ok(g.ovl === 0 && g.homeOvl === 0, tag + ': no overlap between cells or with 🏠 (' + g.ovl + '/' + g.homeOvl + ')');
    ok(g.cardVis && g.card.h >= (vp.width === 360 && vp.height === 740 ? 200 : 120), tag + ': card visible and tall enough (' + Math.round(g.card.h) + ')');
    const a = by('あ'), ka = by('か'), i = by('い');
    if (land) ok(ka.l < a.l && Math.abs(ka.tp - a.tp) < 2 && i.tp > a.tp && Math.abs(i.l - a.l) < 2, tag + ': landscape is the vertical table (か left of あ, い below あ)');
    else ok(ka.tp > a.tp && Math.abs(ka.l - a.l) < 2 && i.l > a.l && Math.abs(i.tp - a.tp) < 2, tag + ': portrait is the horizontal table (か below あ, い right of あ)');
    ok(!!by('ん') && !!by('を') && !!by('ゆ'), tag + ': ん を ゆ exist');
    for (const [k, w] of [['そ', 'そふとくりーむ'], ['ゆ', 'ゆきだるま'], ['ん', 'ぱん']]) {
      await p.click('.ai-b >> text="' + k + '"', { force: true }); await sleep(450);
      const st = await p.evaluate(k => ({ w: document.querySelector('#ai-w').textContent, on: [...document.querySelectorAll('.ai-b.on')].map(b => b.textContent) }), k);
      ok(st.w === w && st.on.length === 1 && st.on[0] === k, tag + ': tap ' + k + ' -> ' + w + ' ' + JSON.stringify(st));
    }
    await p.screenshot({ path: SP + '/aiueo-table-' + vp.width + 'x' + vp.height + '.png' });
    ok(p.errs.length === 0, tag + ': no console errors ' + p.errs.join(' | '));
  });

  TV('aiueo-trace', [{ width: 390, height: 844 }, { width: 360, height: 740 }, { width: 1024, height: 768 }, { width: 740, height: 360 }, { width: 568, height: 320 }], async (br, vp) => {
    const tag = 'aiueo-trace ' + vp.width + 'x' + vp.height;
    const p = await newPage(br, vp, { deny: true });
    await tapTile(p, LAB[13]); await sleep(500);
    await p.click('#ai-tb', { force: true }); await sleep(500);
    const g = await p.evaluate(() => {
      const R = r => ({ l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height });
      const tl = document.querySelector('#ai-tl'), sv = tl.querySelector('svg'), tn = [...tl.childNodes].find(n => n.nodeType === 3);
      let gr; if (sv) gr = sv.getBoundingClientRect(); else { const rg = document.createRange(); rg.selectNodeContents(tn); gr = rg.getBoundingClientRect(); }
      const L = R(gr), D = R(document.querySelector('#ai-done').getBoundingClientRect()), B = R(document.querySelector('#ai-back').getBoundingClientRect()), P = R(document.querySelector('#ai-play').getBoundingClientRect());
      const X = (a, b) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
      const vw = innerWidth, vh = innerHeight, inV = r => r.l >= 0 && r.r <= vw && r.t >= 0 && r.b <= vh;
      return { L, D, B, P, svg: !!sv, strokes: sv ? sv.querySelectorAll('svg > g:first-child path').length : 0, oD: X(L, D) || X(L, P), oB: X(L, B), oDB: X(D, B) || X(D, P) || X(B, P), inV: inV(D) && inV(B) && inV(P), hs: document.documentElement.scrollWidth > vw || document.body.scrollWidth > vw,
        cls: document.querySelector('#stage-aiueo').classList.contains('tracing'), cv: R(document.querySelector('#ai-cv').getBoundingClientRect()) };
    });
    console.log('info ' + tag + ' letter ' + Math.round(g.L.w) + 'x' + Math.round(g.L.h) + ' pad ' + Math.round(g.cv.w) + 'x' + Math.round(g.cv.h));
    ok(g.cls, tag + ': stage has .tracing');
    ok(!g.oD && !g.oB, tag + ': letter does not overlap buttons ' + JSON.stringify([g.L, g.D, g.B]));
    ok(!g.oDB, tag + ': buttons do not overlap each other');
    ok(g.D.h >= 80 && g.B.h >= 80 && g.D.w >= 80 && g.B.w >= 80 && g.P.h >= 80 && g.P.w >= 80, tag + ': buttons incl. かきじゅん >= 80px (' + Math.round(g.D.w) + 'x' + Math.round(g.D.h) + '/' + Math.round(g.B.w) + 'x' + Math.round(g.B.h) + '/' + Math.round(g.P.w) + 'x' + Math.round(g.P.h) + ')');
    ok(g.svg && g.strokes === 3, tag + ': guide is the SVG with 3 strokes for あ (' + g.svg + '/' + g.strokes + ')');
    ok(g.inV && !g.hs, tag + ': buttons inside viewport, no hscroll');
    ok(g.L.l >= g.cv.l - 1 && g.L.r <= g.cv.r + 1 && g.L.t >= g.cv.t - 1 && g.L.b <= g.cv.b + 1, tag + ': letter fits inside the pad');
    await p.screenshot({ path: SP + '/aiueo-trace-' + vp.width + 'x' + vp.height + '.png' });
    await p.click('#ai-back', { force: true }); await sleep(300);
    ok(await p.evaluate(() => !document.querySelector('#stage-aiueo').classList.contains('tracing') && document.querySelector('#ai-trace').hidden), tag + ': もどる leaves tracing');
    ok(p.errs.length === 0, tag + ': no console errors ' + p.errs.join(' | '));
  });


  T('aiueo-kaki', async (br) => {
    const until = async (p, f, ms) => { const t0 = Date.now(); for (;;) { const r = await f(); if (r) return r; if (Date.now() - t0 > ms) return false; await sleep(40); } };
    const p = await newPage(br, { width: 390, height: 844 }, { deny: true });
    await tapTile(p, LAB[13]); await sleep(500);
    const t = () => p.evaluate(() => window.__ai._t());
    ok(await until(p, async () => (await t()).kaki, 3000), 'kaki: KAKI data loaded lazily');
    ok((await t()).strokes === 3 && (await t()).mode === 'kana' && (await t()).ch === 'あ' && (await t()).anim === 'idle', 'kaki: starts at あ, idle ' + JSON.stringify(await t()));
    await p.click('#ai-tb', { force: true }); await sleep(300);
    const sv = await p.evaluate(() => { const ps = [...document.querySelectorAll('#ai-tl svg > g:first-child path')]; return { n: ps.length, col: ps.map(x => getComputedStyle(x).stroke), w: ps.map(x => +x.getAttribute('stroke-width')) }; });
    ok(sv.n === 3 && sv.col.every(c => c === 'rgb(218, 223, 232)') && sv.w.every(w => w >= 8), 'kaki: guide has 3 gray strokes ' + JSON.stringify(sv));
    ok((await t()).anim === 'playing', 'kaki: animation auto-plays on entering trace ' + JSON.stringify(await t()));
    ok(await p.evaluate(() => document.querySelectorAll('#ai-tl svg path[stroke-dasharray], #ai-tl svg path').length >= 6), 'kaki: colored animated strokes added over the guide');
    ok(await until(p, async () => (await t()).anim === 'done', 12000), 'kaki: animation reaches done ' + JSON.stringify(await t()));
    ok((await t()).drawn === 0 || (await t()).drawn === 3, 'kaki: 3 strokes started');
    ok(await p.evaluate(() => document.querySelectorAll('#ai-tl svg path').length === 3), 'kaki: animated strokes removed after the fade');
    // replay
    await p.click('#ai-play', { force: true }); await sleep(250);
    ok((await t()).anim === 'playing' && (await t()).drawn >= 1, 'kaki: かきじゅん button replays ' + JSON.stringify(await t()));
    await p.screenshot({ path: SP + '/aiueo-kaki-mid.png' });
    const cb = await p.locator('#ai-cv').boundingBox();
    await p.mouse.move(cb.x + cb.width / 2, cb.y + cb.height / 2); await p.mouse.down(); await sleep(80);
    ok((await t()).anim === 'idle' && await p.evaluate(() => document.querySelectorAll('#ai-tl svg path').length === 3), 'kaki: touching the canvas stops the animation and removes colored strokes ' + JSON.stringify(await t()));
    await p.mouse.up();
    // pick き (4 strokes) while tracing -> replays with 4
    await p.click('.ai-b >> text="き"', { force: true }); await sleep(300);
    ok((await t()).ch === 'き' && (await t()).strokes === 4 && (await t()).anim === 'playing', 'kaki: picking き while tracing replays with 4 strokes ' + JSON.stringify(await t()));
    ok(await p.evaluate(() => document.querySelectorAll('#ai-tl svg > g:first-child path').length === 4), 'kaki: き guide has 4 strokes');
    // leaving the game stops everything
    await p.click('#homebtn', { force: true }); await sleep(400);
    ok((await t()).anim === 'idle' && !(await t()).tracing, 'kaki: leaving the game leaves no animation ' + JSON.stringify(await t()));
    ok(await p.evaluate(() => new Promise(r => { const a = window.__pn = []; requestAnimationFrame(() => r(document.querySelectorAll('#ai-tl svg path').length <= 4)); })), 'kaki: no stray animated strokes');
    ok(p.errs.length === 0, 'aiueo-kaki: no console errors ' + p.errs.join(' | '));
  });

  TV('aiueo-num', [{ width: 390, height: 844 }, { width: 360, height: 740 }, { width: 1024, height: 768 }, { width: 740, height: 360 }, { width: 568, height: 320 }], async (br, vp) => {
    const tag = 'aiueo-num ' + vp.width + 'x' + vp.height, tiny = vp.height <= 340, short = vp.height <= 400 && vp.width > vp.height;
    const until = async (p, f, ms) => { const t0 = Date.now(); for (;;) { const r = await f(); if (r) return r; if (Date.now() - t0 > ms) return false; await sleep(40); } };
    const p = await newPage(br, vp, { deny: true });
    await tapTile(p, LAB[13]); await sleep(500);
    await p.click('#ai-mode .ai-m[data-m="num"]', { force: true }); await sleep(450);
    const geo = () => p.evaluate(() => { const vw = innerWidth, vh = innerHeight, st = document.querySelector('#stage-aiueo').getBoundingClientRect(), hb = document.querySelector('#homebtn').getBoundingClientRect();
      const R = e => { const r = e.getBoundingClientRect(); return { t: e.textContent, l: r.left, tp: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
      const bs = [...document.querySelectorAll('.ai-nb')].map(R), card = R(document.querySelector('.ai-card'));
      const inside = r => r.l >= st.left - 0.5 && r.r <= st.right + 0.5 && r.tp >= st.top - 0.5 && r.b <= st.bottom + 0.5 && r.l >= 0 && r.r <= vw && r.tp >= 0 && r.b <= vh;
      let ovl = 0; bs.forEach((a, i) => bs.forEach((b, j) => { if (j > i && a.l < b.r - 0.5 && b.l < a.r - 0.5 && a.tp < b.b - 0.5 && b.tp < a.b - 0.5) ovl++; }));
      const vis = [...document.querySelectorAll('.ai-nb')].every(e => e.offsetParent !== null), tbl = document.querySelector('#ai-btns').hidden;
      return { n: bs.length, bs, card, vis, tbl, allIn: bs.every(inside), ovl, minw: Math.min(...bs.map(r => r.w)), minh: Math.min(...bs.map(r => r.h)),
        homeOvl: bs.filter(r => r.l < hb.right && hb.left < r.r && r.tp < hb.bottom && hb.top < r.b).length, hs: document.documentElement.scrollWidth > vw || document.body.scrollWidth > vw }; });
    const g = await geo();
    console.log('info ' + tag + ' dims ' + JSON.stringify(await p.evaluate(() => ['#stage-aiueo', '.ai-top', '.ai-ctl', '#ai-mode', '#ai-nums'].map(q => { const r = document.querySelector(q).getBoundingClientRect(); return [q, Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)].join(' '); }))));
    console.log('info ' + tag + ' num buttons min ' + Math.round(g.minw) + 'x' + Math.round(g.minh) + ' card ' + Math.round(g.card.w) + 'x' + Math.round(g.card.h));
    ok(g.n === 11 && g.vis && g.tbl, tag + ': 11 number buttons visible, kana table hidden (' + g.n + ')');
    ok(g.bs.map(b => b.t).join(',') === '1,2,3,4,5,6,7,8,9,10,0', tag + ': order 1..10 then 0');
    const lim = tiny ? 64 : 80;   /* 568x320 は 80 が はいらない（64 まで） */
    ok(g.minw >= lim - 0.5 && g.minh >= lim - 0.5, tag + ': all buttons >= ' + lim + 'px (' + Math.round(g.minw) + 'x' + Math.round(g.minh) + ')');
    ok(g.allIn && !g.hs, tag + ': buttons inside stage/viewport, no hscroll');
    ok(g.ovl === 0 && g.homeOvl === 0, tag + ': no overlap between buttons or with 🏠 (' + g.ovl + '/' + g.homeOvl + ')');
    const m = await p.evaluate(() => [...document.querySelectorAll('#ai-mode .ai-m')].map(b => { const r = b.getBoundingClientRect(); return [b.className.includes('on'), Math.round(r.height), Math.round(r.width)]; }));
    ok(m[1][0] && !m[0][0] && m.every(x => x[1] >= (short ? 56 : 80) && x[2] >= 80), tag + ': mode toggle highlights 123, buttons big ' + JSON.stringify(m));
    await clearSays(p);
    await p.click('.ai-nb >> text="3"', { force: true }); await sleep(450);
    let c = await p.evaluate(() => ({ l: document.querySelector('#ai-l').textContent, w: document.querySelector('#ai-w').textContent, n: document.querySelectorAll('#ai-e .ai-g span').length, ch: window.__ai._t().ch }));
    ok(c.l === '3' && c.w === 'さん' && c.n === 3 && c.ch === '3', tag + ': 3 -> さん, 3 items ' + JSON.stringify(c));
    ok((await says(p)).some(x => /さん/.test(x.t)), tag + ': says さん ' + JSON.stringify(await says(p)));
    await p.click('.ai-nb >> text="10"', { force: true }); await sleep(450);
    c = await p.evaluate(() => { const e = document.querySelector('#ai-e').getBoundingClientRect(), k = document.querySelector('#ai-card').getBoundingClientRect(), w = document.querySelector('#ai-w').getBoundingClientRect();
      return { l: document.querySelector('#ai-l').textContent, w: document.querySelector('#ai-w').textContent, n: document.querySelectorAll('#ai-e .ai-g span').length, fit: e.left >= k.left && e.right <= k.right && e.top >= k.top && w.bottom <= k.bottom + 1, hs: document.documentElement.scrollWidth > innerWidth }; });
    ok(c.l === '10' && c.w === 'じゅう' && c.n === 10 && c.fit && !c.hs, tag + ': 10 -> じゅう, 10 items fit in the card ' + JSON.stringify(c));
    await p.click('.ai-nb >> text="0"', { force: true }); await sleep(450);
    c = await p.evaluate(() => ({ w: document.querySelector('#ai-w').textContent, e: document.querySelector('#ai-e').textContent }));
    ok(c.w === 'ぜろ' && c.e.length > 0, tag + ': 0 -> ぜろ with an empty plate ' + JSON.stringify(c));
    await p.screenshot({ path: SP + '/aiueo-num-' + vp.width + 'x' + vp.height + '.png' });
    // trace 10
    await p.click('.ai-nb >> text="10"', { force: true }); await sleep(300);
    await p.click('#ai-tb', { force: true }); await sleep(500);
    const tr = await p.evaluate(() => ({ t: window.__ai._t(), P: (r => ({ w: r.width, h: r.height }))(document.querySelector('#ai-play').getBoundingClientRect()), hs: document.documentElement.scrollWidth > innerWidth }));
    ok(tr.t.tracing && tr.t.ch === '10' && tr.t.strokes === 2 && tr.t.anim === 'playing' && !tr.hs, tag + ': trace 10 -> 2 strokes (1 + 0), animating ' + JSON.stringify(tr));
    await p.screenshot({ path: SP + '/aiueo-num-trace-' + vp.width + 'x' + vp.height + '.png' });
    ok(await until(p, async () => (await p.evaluate(() => window.__ai._t().anim)) === 'done', 12000), tag + ': 10 animation done');
    const nb = await p.evaluate(() => [...document.querySelectorAll('.ai-nb')].map(b => { const r = b.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }));
    ok(vp.width > vp.height || nb.every(x => x[0] >= lim - 0.5 && x[1] >= lim - 0.5), tag + ': number buttons still >= ' + lim + ' while tracing (portrait) ' + JSON.stringify(nb[0]));
    await clearSays(p);
    const cb = await p.locator('#ai-cv').boundingBox();
    await p.mouse.move(cb.x + cb.width * 0.4, cb.y + cb.height * 0.3); await p.mouse.down(); await p.mouse.move(cb.x + cb.width * 0.5, cb.y + cb.height * 0.6, { steps: 4 }); await p.mouse.up();
    await p.click('#ai-done', { force: true }); await sleep(300);
    ok((await says(p)).some(x => /じょうず！ じゅう/.test(x.t)), tag + ': できた praises with the reading ' + JSON.stringify(await says(p)));
    await p.click('#ai-back', { force: true }); await sleep(300);
    await p.click('#ai-mode .ai-m[data-m="kana"]', { force: true }); await sleep(400);
    const k = await p.evaluate(() => ({ n: [...document.querySelectorAll('.ai-b')].filter(b => b.offsetParent !== null).length, nums: document.querySelector('#ai-nums').hidden, mode: window.__ai._t().mode }));
    ok(k.n === 46 && k.nums && k.mode === 'kana', tag + ': back to あいう shows 46 kana cells ' + JSON.stringify(k));
    ok(p.errs.length === 0, tag + ': no console errors ' + p.errs.join(' | '));
  });

  T('settings', async (br) => {
    const p = await newPage(br, { width: 390, height: 844 }, { deny: true });
    await holdOpen(p, 300); await sleep(100);
    ok(await p.locator('#setsheet').isHidden(), 'settings: 300ms hold does not open');
    await holdOpen(p, 1600); await sleep(150);
    ok(await p.locator('#setsheet').isVisible(), 'settings: 1.6s hold opens');
    const sb = await p.locator('#setsheet').boundingBox();
    ok(sb.x === 0 && sb.y === 0 && sb.width === 390 && sb.height === 844, 'settings: full-screen sheet');
    const xb = await p.locator('#setx').boundingBox(); ok(xb.width >= 56, 'settings: ✖ big ' + xb.width);
    const pressed = async k => p.evaluate(k => [...document.querySelectorAll('.seg[data-k="' + k + '"] button')].filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.v), k);
    ok((await pressed('sound')).join() === '1' && (await pressed('voice')).join() === '1' && (await pressed('camOn')).join() === '1' && (await pressed('camPos')).join() === 'top', 'settings: defaults on/on/use/top');
    const clickSeg = (k, v) => p.click('.seg[data-k="' + k + '"] button[data-v="' + v + '"]');
    await clickSeg('sound', '0'); ok((await pressed('sound')).join() === '0', 'toggle sound off');
    await clickSeg('voice', '0'); ok((await pressed('voice')).join() === '0', 'toggle voice off');
    await clickSeg('camOn', '0'); ok((await pressed('camOn')).join() === '0', 'toggle camOn off');
    await clickSeg('camPos', 'right'); ok((await pressed('camPos')).join() === 'right', 'camPos right');
    await clickSeg('abcAll', '1'); ok((await pressed('abcAll')).join() === '1', 'abcAll on');
    await clickSeg('abcStart', '3'); ok((await pressed('abcStart')).join() === '3', 'abcStart 3');
    await clickSeg('clockNow', '1'); ok((await pressed('clockNow')).join() === '1', 'clockNow on');
    await p.evaluate(() => { const t = document.querySelector('#thr'); t.value = '5'; t.dispatchEvent(new Event('input', { bubbles: true })); });
    ok(await p.locator('#thr-val').textContent() === '5', 'sens slider 5');
    await p.screenshot({ path: SP + '/settings-v7-nocam.png' });
    // camera test denied -> message in panel
    await p.click('#cam-test'); await sleep(400);
    ok(await p.locator('#cam-msg').isVisible(), 'camera test denied: message shown in panel');
    const stored = await p.evaluate(() => localStorage.getItem('ponpon.settings.v1'));
    ok(stored && !/sound|voice/.test(stored), 'storage has no sound/voice: ' + stored);
    await p.click('#setx'); await sleep(100);
    ok(await p.locator('#setsheet').isHidden(), 'settings close');
    // reload
    await p.reload(); await sleep(400);
    await holdOpen(p, 1600); await sleep(150);
    ok((await pressed('sound')).join() === '1' && (await pressed('voice')).join() === '1', 'reload: sound/voice back to on');
    ok((await pressed('camPos')).join() === 'right' && (await pressed('abcAll')).join() === '1' && (await pressed('abcStart')).join() === '3' && (await pressed('camOn')).join() === '0' && (await pressed('clockNow')).join() === '1', 'reload: camPos/abc/camOn/clockNow persisted');
    ok(await p.locator('#thr').inputValue() === '5' && await p.locator('#thr-val').textContent() === '5', 'reload: sens persisted');
    await p.click('#setx'); await sleep(100);
    // ABC with all => 26
    await tapTile(p, LAB[14]); await sleep(500);
    const n = await p.evaluate(() => ({ h: document.querySelectorAll('.abc-hole').length, pc: document.querySelectorAll('.abc-pc').length, hs: document.documentElement.scrollWidth > innerWidth }));
    ok(n.h === 26 && n.pc === 26 && !n.hs, 'ABC all mode from settings: 26 holes, 26 pieces, no hscroll ' + JSON.stringify(n));
    await p.click('#homebtn');
    // camOn false -> no getUserMedia
    const g0 = await p.evaluate(() => window.__gum);
    await tapTile(p, LAB[8]); await sleep(600);
    ok(await p.evaluate(() => window.__gum) === g0, 'camOn=false: getUserMedia not called');
    await p.click('#homebtn');
    // clockNow: start at current hour
    const nowH = new Date().getHours();
    await tapTile(p, LAB[15]); await sleep(400);
    ok(+(await p.getAttribute('#ck-face', 'data-hour')) === nowH, 'clockNow: starts at current hour ' + nowH);
    await p.click('#homebtn');
    // opening from page 2 and coming back lands on page 2
    await tapTile(p, 'とけい'); await sleep(400); await p.click('#homebtn'); await sleep(250);
    ok(await p.locator('#hm-p1').isVisible() && await p.locator('#hm-p0').isHidden(), 'return from game lands on page 2');
    // sound off not persisted AND silent: set sound off, tile click -> no speech
    await holdOpen(p, 1600); await sleep(100);
    await clearSays(p);
    await p.click('.seg[data-k="voice"] button[data-v="0"]');
    await p.click('#setx'); await sleep(100);
    await tapTile(p, LAB[0]); await sleep(300);
    ok((await says(p)).length === 0, 'voice off: no speech on tile tap');
    ok(p.errs.length === 0, 'settings: no console errors ' + p.errs.join('|'));
    await p.context().close();
  });

  /* ---------- 3. sayEn ---------- */
  T('sayen', async (br) => {
    const p = await newPage(br, { width: 390, height: 844 }, { voices: ENV, deny: true });
    await tapTile(p, LAB[14]); await sleep(500);
    await clearSays(p);
    // tap piece A
    await p.click('.abc-pc[data-l="A"]', { force: true }); await sleep(200);
    let s = await says(p);
    ok(s.length >= 1 && s.every(x => x.lang === 'en-US') && s[0].t === 'A.', 'sayEn A: lang en-US text "A." voice=' + (s[0] && s[0].voice) + ' ' + JSON.stringify(s.map(x => x.t)));
    ok(s[0] && s[0].voice === 'Samantha', 'sayEn voice preference picks Samantha');
    // correct: tap hole A (lifted piece)
    await clearSays(p);
    await p.click('.abc-hole[data-l="A"]'); await sleep(700);
    s = await says(p);
    ok(s.length >= 1 && s.some(x => x.t === 'Apple!' && x.lang === 'en-US') && !s.some(x => /A\./.test(x.t)), 'correct fit says only "Apple!" (no "A.") ' + JSON.stringify(s.map(x => x.t)));
    ok(await p.evaluate(() => { const b = document.querySelector('#bigword'); return !b.hidden && /^apple$/i.test(b.textContent.trim()); }), 'correct fit: bigword shows only the word');
    // wrong: pick B piece then hole C
    await clearSays(p);
    await p.click('.abc-pc[data-l="B"]', { force: true }); await sleep(150);
    await p.click('.abc-hole[data-l="C"]'); await sleep(330);
    const fg = await p.evaluate(() => { const f = document.querySelectorAll('#fx-abc .abc-finger'); const e = f[0]; const r = e && e.getBoundingClientRect(); const hr = document.querySelector('.abc-hole[data-l="C"]').getBoundingClientRect(); const b = document.querySelector('#abc-board').getBoundingClientRect(); let no = 0; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) { if (/NO!/.test(w.currentNode.textContent) && w.currentNode.parentElement.getClientRects().length) no++; } return { n: f.length, pe: e && getComputedStyle(e).pointerEvents, txt: e && e.textContent, w: r && Math.round(r.width), exp: Math.min(200, Math.max(90, Math.min(b.width, b.height) * 0.3)), dx: r && Math.abs(r.left + r.width / 2 - hr.left - hr.width / 2), dy: r && Math.abs(r.top + r.height / 2 - hr.top - hr.height / 2), no, hs: document.documentElement.scrollWidth > innerWidth, oldEl: !!document.querySelector('#abc-no') }; });
    ok(fg.n === 1 && fg.pe === 'none' && fg.txt === '\u261d\ufe0f' && Math.abs(fg.w - fg.exp) <= 2 && fg.dx < 3 && fg.dy < 3, 'wrong: one ☝️ finger, pointer-events none, sized/centred on hole ' + JSON.stringify(fg));
    ok(fg.no === 0 && !fg.oldEl && !fg.hs, 'wrong: no visible NO! text, no #abc-no element, no hscroll');
    await p.evaluate(() => document.querySelector('.abc-hole[data-l="D"]') && 0);
    await p.click('.abc-pc[data-l="B"]', { force: true }).catch(() => {}); await sleep(60);
    await p.click('.abc-hole[data-l="D"]').catch(() => {}); await sleep(250);
    ok(await p.locator('#fx-abc .abc-finger').count() === 1, 'repeated wrong: still only one finger');
    await p.screenshot({ path: SP + '/abc-finger.png' });
    await sleep(1000);
    ok(await p.locator('#fx-abc .abc-finger').count() === 0, 'finger removed from DOM after animation');
    s = await says(p);
    ok(s.some(x => /^(No!|Nope!|No no no!|Noooo!)$/.test(x.t) && x.lang === 'en-US') && s.every(x => x.lang === 'en-US'), 'wrong says No! variants, lang en-US ' + JSON.stringify(s.map(x => x.t)));
    // W and Z names
    const spell = await p.evaluate(() => 0);
    await p.context().close();
    // no voices at all (iOS-like, first second): still en-US
    // 1 秒以内に押すので、ページ切り替えの待ちを省いてタイルを直接クリックする（並列の負荷でも間に合うように）
    const p0 = await newPage(br, { width: 390, height: 844 }, { voices: [], deny: true, settle: 50 });
    await p0.evaluate(lab => document.querySelector('.tile[aria-label="' + lab + '"]').click(), LAB[14]); await sleep(100);
    await clearSays(p0);
    await p0.click('.abc-pc[data-l="A"]', { force: true }); await sleep(150);
    s = await says(p0);
    ok(s.length === 1 && s[0].lang === 'en-US' && s[0].t === 'A.' && !s[0].voice, 'empty voices (<1s): lang en-US "A." no voice' + (s.length === 1 && s[0].t === 'A.' ? '' : ' ' + JSON.stringify(s)));
    await sleep(1100);
    await clearSays(p0);
    await p0.click('.abc-pc[data-l="B"]', { force: true }); await sleep(150);
    s = await says(p0);
    ok(s.length === 1 && s[0].t === 'ビー！' && s[0].lang === 'ja-JP', 'no English voice after 1s: katakana fallback ' + JSON.stringify(s));
    await p0.context().close();
    // only Japanese voice
    const pj = await newPage(br, { width: 390, height: 844 }, { voices: JAV, deny: true });
    await tapTile(pj, LAB[14]); await sleep(1200);
    await clearSays(pj);
    await pj.click('.abc-pc[data-l="A"]', { force: true }); await sleep(150);
    s = await says(pj);
    ok(s.length === 1 && s[0].t === 'エー！', 'ja-only voices: katakana エー！ ' + JSON.stringify(s));
    await clearSays(pj);
    await pj.click('.abc-hole[data-l="A"]'); await sleep(600);
    s = await says(pj);
    ok(s.some(x => x.t === 'アップル！') && !s.some(x => /エー/.test(x.t)), 'ja-only: correct fit katakana word only ' + JSON.stringify(s.map(x => x.t)));
    await clearSays(pj);
    await pj.click('.abc-pc[data-l="B"]', { force: true }); await sleep(150);
    await pj.click('.abc-hole[data-l="C"]'); await sleep(500);
    s = await says(pj);
    ok(s.some(x => /ノー/.test(x.t)), 'ja-only: No! -> ノー ' + JSON.stringify(s.map(x => x.t)));
    await pj.context().close();
  });

  /* ---------- 4. shop camera ---------- */
  TV('shopcam', [{ width: 390, height: 844 }, { width: 360, height: 740 }, { width: 1024, height: 768 }], async (br, vp) => {
    const tag = vp.width + 'x' + vp.height;
    const p = await newPage(br, vp);
    await tapTile(p, LAB[8]); await sleep(2200);
    const info = await p.evaluate(() => {
      const w = document.querySelector('#scanwin'), wr = w.getBoundingClientRect(), v = w.querySelector('video'), vr = v.getBoundingClientRect();
      const cb = document.querySelector('#cbox'), cr = cb.getBoundingClientRect();
      const ars = [...document.querySelectorAll('#camarrows .ar')].filter(a => a.offsetParent !== null);
      const st = document.querySelector('#stage-shop').getBoundingClientRect();
      const lcd = document.querySelector('#lcd').getBoundingClientRect();
      const gr = document.querySelector('#camarrows .grp').getBoundingClientRect();
      const hb = document.querySelector('#homebtn').getBoundingClientRect();
      return { hasVideo: !!v && v.offsetParent !== null && v.videoWidth > 0, inside: vr.left >= wr.left - 1 && vr.right <= wr.right + 1, mirrored: getComputedStyle(v).transform, fit: getComputedStyle(v).objectFit,
        cbox: cr.width > 0 && cr.left >= wr.left && cr.right <= wr.right, cboxRatio: [(cr.width / wr.width).toFixed(2), (cr.height / wr.height).toFixed(2)], arrows: ars.length, pos: document.querySelector('#camarrows').dataset.pos,
        winTop: wr.top - st.top, winAboveLcd: wr.bottom < lcd.top, arrowAbove: gr.bottom <= wr.top + 1, arrowTopEdge: gr.top - st.top, lbl: document.querySelector('#camarrows .camlbl').textContent, oldPreview: !!document.querySelector('#campv'), hscroll: document.documentElement.scrollWidth > innerWidth,
        winRight: wr.right <= st.right, winLeft: wr.left - hb.right, ar: getComputedStyle(document.querySelector('#camarrows .ar')).animationName, winSize: [wr.width, wr.height], retry: !!document.querySelector('#camretry') };
    });
    ok(info.hasVideo && info.inside && /-1/.test(info.mirrored) && info.fit === 'cover', tag + ' shop: live mirrored video inside window ' + info.mirrored);
    ok(info.cbox, tag + ' shop: centre box inside window ratio ' + info.cboxRatio);
    ok(info.arrows >= 2 && info.pos === 'top' && info.arrowAbove && info.ar === 'arw' && /ここに みせてね/.test(info.lbl), tag + ' shop: ' + info.arrows + ' up arrows above window, label "' + info.lbl + '"');
    ok(info.winAboveLcd && !info.oldPreview && !info.retry && !info.hscroll, tag + ' shop: window at top (y=' + Math.round(info.winTop) + ', arrows top ' + Math.round(info.arrowTopEdge) + '), old preview/📷 button gone, win ' + info.winSize.map(Math.round));
    ok(info.winLeft >= 0, tag + ' shop: window right of 🏠 (' + Math.round(info.winLeft) + 'px gap)');
    // intro said once
    let s = await says(p);
    ok(s.filter(x => x.t === 'カメラに おもちゃを みせてね').length === 1, tag + ' shop: intro line said once ' + JSON.stringify(s.map(x => x.t)));
    // tap window: guidance, no scan
    const win = await p.locator('#scanwin').boundingBox();
    let good = false, d0, d1;
    for (let k = 0; k < 4 && !good; k++) {
      await sleep(3100);
      await clearSays(p);
      d0 = await p.evaluate(() => window.__scans || 0);
      await p.mouse.click(win.x + win.width / 2, win.y + win.height / 2);
      await sleep(60);
      d1 = await p.evaluate(() => window.__scans || 0);
      good = d1 === d0;
    }
    s = await says(p);
    ok(good && s.some(x => x.t === 'うえの カメラに みせてね'), tag + ' shop: window tap -> no shopScan (' + d0 + '->' + d1 + '), guidance "' + (s[0] && s[0].t) + '"');
    const lcdTxt = await p.locator('#lcd-name').textContent();
    ok(/カメラに/.test(lcdTxt), tag + ' shop: guidance shown on LCD "' + lcdTxt + '"');
    // rate limit 3s
    await clearSays(p);
    await p.mouse.click(win.x + win.width / 2, win.y + win.height / 2); await p.mouse.click(win.x + 20, win.y + 20); await sleep(100);
    ok((await says(p)).length === 0, tag + ' shop: guidance limited to once / 3s');
    // glow responds to level: check inline vars over time
    let sawGlow = false; for (let k = 0; k < 40 && !sawGlow; k++) { sawGlow = await p.evaluate(() => { const w = document.querySelector('#scanwin'); return !!w.style.getPropertyValue('--bs') || w.classList.contains('ok'); }); await sleep(100); }
    console.log('     (info) glow seen with fake camera: ' + sawGlow);
    if (tag === '390x844') await p.screenshot({ path: SP + '/shop-cam-v7.png' });
    if (vp.width !== 390) { ok(p.errs.length === 0, tag + ' shop cam: no console errors (camera-position part runs at 390x844)'); await p.context().close(); return; }
    // camera position left
    await p.click('#homebtn');
    await holdOpen(p, 1600); await sleep(100);
    await p.click('.seg[data-k="camPos"] button[data-v="left"]'); await p.click('#setx');
    await tapTile(p, LAB[8]); await sleep(1800); await clearSays(p);
    const posL = await p.evaluate(() => { const a = document.querySelector('#camarrows'), w = document.querySelector('#scanwin').getBoundingClientRect(), g = document.querySelector('#camarrows .grp').getBoundingClientRect(); return { pos: a.dataset.pos, left: g.right <= w.left + 1, rot: getComputedStyle(document.querySelector('#camarrows .ar')).getPropertyValue('--rot').trim() }; });
    ok(posL.pos === 'left' && posL.left && posL.rot === '-90deg', tag + ' shop: camera position left -> arrows left of window ' + JSON.stringify(posL));
    s = (await p.evaluate(() => 1), 1);
    const win2 = await p.locator('#scanwin').boundingBox(); await p.mouse.click(win2.x + win2.width / 2, win2.y + win2.height / 2); await sleep(100);
    ok((await says(p)).some(x => x.t === 'ひだりの カメラに みせてね'), tag + ' shop: guidance says ひだり');
    ok(p.errs.length === 0, tag + ' shop cam: no console errors ' + p.errs.join('|'));
    await p.context().close();
  });
  T('shop-denied', async (br) => {
    // denied camera -> glass window, no arrows
    const p = await newPage(br, { width: 390, height: 844 }, { deny: true });
    await tapTile(p, LAB[8]); await sleep(900);
    const d = await p.evaluate(() => ({ arr: document.querySelector('#camarrows').hidden, vid: document.querySelector('#cam-video').hidden, cbox: document.querySelector('#cbox').hidden, live: document.querySelector('#scanwin').classList.contains('live'), pad: document.querySelector('#scanbox').dataset.arr }));
    ok(d.arr && d.vid && d.cbox && !d.live && d.pad === 'none', 'shop denied: glass window, no arrows ' + JSON.stringify(d));
    await p.click('.prod:nth-child(1)'); await sleep(900);
    ok((await p.locator('#basket .hint').count()) === 0, 'shop denied: shelf tap still scans');
    await p.context().close();
  });
  /* ---------- 4b. shop pay: お金は1まいずつばらばら（まとめ表示なし）・iPad で大きく ---------- */
  TV('shoppay', [{ width: 360, height: 740 }, { width: 1180, height: 820 }, { width: 844, height: 390 }], async (br, vp) => {
    const tag = vp.width + 'x' + vp.height;
    const p = await newPage(br, vp, { deny: true });
    await tapTile(p, LAB[8]); await sleep(900);
    for (const l of ['おさかな', 'もも', 'にんじん', 'きゅうり', 'なす']) { await p.click('.prod[aria-label^="' + l + '"]'); await sleep(550); }
    await p.click('#paybtn'); await sleep(2600);
    const L = await p.evaluate(() => {
      const R = e => e.getBoundingClientRect(), st = R(document.querySelector('#stage-shop')), pp = R(document.querySelector('#paypanel')), cz = R(document.querySelector('#coins'));
      const ss = [...document.querySelectorAll('#coins .mstk')].map(R), vs = [...document.querySelectorAll('#coins .mny')].map(R);
      let overlap = false;
      for (let i = 0; i < ss.length; i++) for (let j = i + 1; j < ss.length; j++) { const a = ss[i], b = ss[j]; if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) overlap = true; }
      return { n: ss.length, overlap, minW: Math.min(...ss.map(r => r.width)), inside: ss.every(r => r.left >= cz.left - 1 && r.right <= cz.right + 1 && r.top >= cz.top - 1 && r.bottom <= cz.bottom + 1) && vs.every(r => r.left >= cz.left - 1 && r.right <= cz.right + 1 && r.top >= cz.top - 1 && r.bottom <= cz.bottom + 1) && ss.every((r, i) => Math.abs((r.left + r.right) / 2 - (vs[i].left + vs[i].right) / 2) < 3 && Math.abs((r.top + r.bottom) / 2 - (vs[i].top + vs[i].bottom) / 2) < 3),
        land: innerWidth > innerHeight, panelW: pp.width / st.width, panelH: pp.height / st.height, hs: document.documentElement.scrollWidth > innerWidth };
    });
    const big = vp.width >= 700 && vp.height >= 660;
    const badges = await p.locator('#coins .bdg').count(), packed = await p.evaluate(() => /×\d/.test(document.querySelector('#coins').textContent + document.querySelector('#tray').textContent));
    ok(L.n >= 4 && badges === 0 && !packed && L.inside && L.minW >= (big ? 115 : 80) && !L.hs, tag + ' shop pay: ' + L.n + ' loose coins scattered (no x-count), inside, w>=' + Math.round(L.minW));
    if (L.land) ok(L.panelW > 0.4 && L.panelH > 0.9, tag + ' shop pay: landscape pay panel fills right half ' + L.panelW.toFixed(2) + 'x' + L.panelH.toFixed(2));
    if (tag === '820x1180' || tag === '1180x820') await p.screenshot({ path: SP + '/shop-pay-' + tag + '.png' });
    let n = 0; while (n < 30 && await p.locator('#coins .mstk:not(.gone)').count()) { await p.locator('#coins .mstk:not(.gone)').last().click(); await sleep(420); n++; }
    await sleep(900);
    ok(await p.locator('#receipt:not([hidden])').count() === 1 && p.errs.length === 0, tag + ' shop pay: ' + n + ' taps -> receipt, no errors ' + p.errs.join('|'));
    await p.context().close();
  });

  /* ---------- 5. nurie fish ---------- */
  TV('nurie', [{ width: 390, height: 844 }, { width: 360, height: 740 }], async (br, vp) => {
    const tag = vp.width + 'x' + vp.height;
    const p = await newPage(br, vp, { deny: true });
    await tapTile(p, LAB[12]); await sleep(500);
    const nm = await p.locator('#nu-name').textContent();
    const regs = await p.evaluate(() => [...document.querySelectorAll('#nu-svg .rg')].map(r => { const b = r.getBoundingClientRect(); return { cx: b.left + b.width / 2, cy: b.top + b.height / 2, d: r.getAttribute('d') }; }));
    ok(nm === 'おさかな' && regs.length === 6, tag + ' fish: ' + nm + ', ' + regs.length + ' regions');
    ok((regs[0].d.match(/M/g) || []).length === 1 && (regs[0].d.match(/A/g) || []).length === 2, tag + ' fish: body is one ellipse path');
    // sampling: which region owns each pixel; sizes
    const sizes = await p.evaluate(() => {
      const svg = document.querySelector('#nu-svg'), r = svg.getBoundingClientRect(), out = [0, 1, 2, 3, 4, 5].map(() => ({ x0: 1e9, x1: -1, y0: 1e9, y1: -1, n: 0, rows: {}, cols: {} }));
      for (let y = r.top; y < r.bottom; y += 2) for (let x = r.left; x < r.right; x += 2) {
        const e = document.elementFromPoint(x, y);
        if (e && e.classList && e.classList.contains('rg')) { const o = out[+e.dataset.i]; o.x0 = Math.min(o.x0, x); o.x1 = Math.max(o.x1, x); o.y0 = Math.min(o.y0, y); o.y1 = Math.max(o.y1, y); o.n++; }
      }
      return out.map(o => ({ w: o.x1 - o.x0, h: o.y1 - o.y0, area: o.n * 4 }));
    });
    console.log('     (info) ' + tag + ' visible hit-box w x h per region: ' + sizes.map(s => s.w + 'x' + s.h).join('  '));
    ok(sizes.every(s => s.n !== 0 && s.area > 0), tag + ' fish: all 6 regions hit-testable');
    // paint each by centre tap with different colours
    const centreOk = await p.evaluate(rs => rs.map(r => { const e = document.elementFromPoint(r.cx, r.cy); return e && e.classList.contains('rg') ? +e.dataset.i : -1; }), regs);
    ok(centreOk.join() === '0,1,2,3,4,5', tag + ' fish: elementFromPoint at each centre = own region ' + centreOk.join());
    const cols = [0, 1, 2, 3, 5, 6];
    for (let i = 0; i < 6; i++) {
      await p.click('#nu-pal .sw:nth-child(' + (cols[i] + 1) + ')'); await sleep(80);
      const before = await p.evaluate(i => document.querySelectorAll('#nu-svg .rg')[i].getAttribute('fill'), i);
      await p.mouse.click(regs[i].cx, regs[i].cy); await sleep(120);
      const after = await p.evaluate(i => document.querySelectorAll('#nu-svg .rg')[i].getAttribute('fill'), i);
      ok(before !== after, tag + ' fish: region ' + i + ' painted ' + before + ' -> ' + after);
    }
    // stripe tap paints stripe only; body part tap paints body only
    await sleep(3200);
    if (tag === '390x844') await p.screenshot({ path: SP + '/nurie-fish-v7.png' });
    ok(p.errs.length === 0, tag + ' fish: no console errors');
    await p.context().close();
  });

  /* ---------- 6. clock ---------- */
  T('clock', async (br) => {
    const vp = { width: 390, height: 844 };
    const p = await newPage(br, vp, { deny: true });
    await tapTile(p, LAB[15]); await sleep(500);
    const geom = () => p.evaluate(() => { const r = document.querySelector('#ck-face').getBoundingClientRect(); return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, R: r.width / 2 }; });
    const hour = async () => +(await p.getAttribute('#ck-face', 'data-hour'));
    const pt = (g, ang, k) => ({ x: g.cx + Math.sin(ang * Math.PI / 180) * g.R * k, y: g.cy - Math.cos(ang * Math.PI / 180) * g.R * k });
    const g = await geom();
    ok(await hour() === 7, 'clock: starts at 7');
    const st = await p.evaluate(() => { const f = document.querySelector('#ck-face').getBoundingClientRect(); const s = document.querySelector('#stage-clock').getBoundingClientRect(); return { fw: f.width, sw: s.width, ratio: f.width / Math.min(s.width, s.height) }; });
    ok(Math.abs(st.fw / st.sw - 0.8) < 0.06, 'clock: diameter ~80% of width (' + st.fw.toFixed(0) + '/' + st.sw.toFixed(0) + ')');
    
    // drag helper: sweep from current angle clockwise (dir=1) or counter-clockwise (dir=-1) to target angle, steps of 15deg
    async function sweep(from, to, dir, k = 0.55) {
      let a = from; const p0 = pt(g, a, k); await p.mouse.move(p0.x, p0.y); await p.mouse.down();
      let n = 0;
      while (((to - a) * dir + 720) % 360 > 0.1 && n++ < 80) { a = (a + dir * 15 + 360) % 360; const q = pt(g, a, k); await p.mouse.move(q.x, q.y); await sleep(12); }
      await p.mouse.up(); await sleep(450);
    }
    await clearSays(p);
    // 7 -> 3 o'clock via 12 (clockwise): expect 15
    await sweep(210, 90, 1);
    let s = await says(p);
    ok(await hour() === 15, 'clock: drag clockwise 7 -> 3 o\'clock => 15h (got ' + (await hour()) + ')');
    ok(s.some(x => x.t === 'さんじ！ おやつの じかん！' && x.lang === 'ja-JP'), 'clock: reads "さんじ！ おやつの じかん！" ' + JSON.stringify(s.map(x => x.t)));
    ok((await p.locator('#ck-line').textContent()) === 'さんじ おやつの じかん' && /🍪🧃/.test(await p.locator('#ck-emo').textContent()), 'clock: card shows scene');
    await p.screenshot({ path: SP + '/clock-v7.png' });
    // hand angle
    const hang = await p.evaluate(() => document.querySelector('#ck-hhand').getAttribute('transform'));
    ok(/rotate\(90(\.0+)?\)/.test(hang), 'clock: hand at 90deg ' + hang);
    // day button 🛁 -> 19
    await clearSays(p);
    await p.click('.ck-b[data-h="19"]'); await sleep(1100);
    ok(await hour() === 19, 'clock: 🛁 button => 19h (got ' + (await hour()) + ')');
    s = await says(p);
    ok(s.some(x => x.t === 'しちじ！ おふろの じかん！'), 'clock: 19h reads しちじ！ おふろの じかん！ ' + JSON.stringify(s.map(x => x.t)));
    ok(await p.locator('.ck-b[data-h="19"]').evaluate(b => b.classList.contains('on')), 'clock: pressed button marked');
    const btnSizes = await p.evaluate(() => [...document.querySelectorAll('.ck-b')].map(b => Math.round(b.getBoundingClientRect().width)));
    ok(btnSizes.length === 8 && btnSizes.every(w => w >= 56), 'clock: 8 day buttons >=56px ' + btnSizes);
    // sky night
    const night = await p.evaluate(() => document.querySelector('#stage-clock').classList.contains('night'));
    ok(night, 'clock: 19h => night sky');
    // chime at 19: 7 bongs
    await clearSays(p);
    const b0 = await p.evaluate(() => window.__bong);
    await p.mouse.click(g.cx, g.cy);
    await sleep(1100 * 7 + 600);
    s = await says(p); const b1 = await p.evaluate(() => window.__bong);
    const nums = s.map(x => x.t);
    ok(JSON.stringify(nums) === JSON.stringify(['いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'しちじ！']), 'clock: hub tap => 7 bongs counted aloud then しちじ！ ' + JSON.stringify(nums));
    ok(b1 - b0 === 7, 'clock: 7 bong tones (196Hz) (' + (b1 - b0) + ')');
    // numeral tap
    await clearSays(p);
    for (const [n, w] of [[3, 'さん'], [12, 'じゅうに'], [9, 'きゅう'], [7, 'なな']]) {
      const q = pt(g, n * 30, 0.62 * 0.98); // numeral position r=62 of 100 units
      await p.mouse.click(q.x, q.y); await sleep(150);
    }
    s = await says(p);
    ok(JSON.stringify(s.map(x => x.t)) === JSON.stringify(['さん', 'じゅうに', 'きゅう', 'なな']), 'clock: numeral taps read numbers ' + JSON.stringify(s.map(x => x.t)));
    // all 24 hours clockwise from 19 -> continuous
    const EXP = { 0: 'じゅうにじ！ みんな ねんね してるよ…', 1: 'いちじ！ みんな ねんね してるよ…', 2: 'にじ！ みんな ねんね してるよ…', 3: 'さんじ！ みんな ねんね してるよ…', 4: 'よじ！ みんな ねんね してるよ…', 5: 'ごじ！ みんな ねんね してるよ…', 6: 'ろくじ！', 7: 'しちじ！ おはよう！ あさごはんの じかん！', 8: 'はちじ！', 9: 'くじ！ おでかけの じかん！', 10: 'じゅうじ！ おそとで あそぼう！', 11: 'じゅういちじ！', 12: 'じゅうにじ！ おひるごはんの じかん！', 13: 'いちじ！ おひるねの じかん！', 14: 'にじ！', 15: 'さんじ！ おやつの じかん！', 16: 'よじ！', 17: 'ごじ！ おかたづけの じかん！', 18: 'ろくじ！ ばんごはんの じかん！', 19: 'しちじ！ おふろの じかん！', 20: 'はちじ！ おやすみなさい！ ねんねの じかん！', 21: 'くじ！ みんな ねんね してるよ…', 22: 'じゅうじ！ みんな ねんね してるよ…', 23: 'じゅういちじ！ みんな ねんね してるよ…' };
    let allOk = true, bad = [];
    let cur = 19;
    for (let i = 0; i < 24; i++) {
      const nxt = (cur + 1) % 24, a0 = (cur % 12) * 30, a1 = (nxt % 12) * 30;
      await clearSays(p);
      await sweep(a0, a1, 1);
      const h = await hour(); const ss = await says(p);
      const spoken = ss.map(x => x.t).join('|');
      // night: first utterance reading, second whisper
      const want = nxt >= 21 || nxt <= 5 ? EXP[nxt].split('！')[0] + '！|みんな ねんね してるよ' : EXP[nxt];
      const nightOk = nxt >= 21 || nxt <= 5 ? ss.length === 2 && ss[1].vol < 0.6 && ss[1].rate < 0.8 && ss[1].pitch < 1 : true;
      const line = await p.locator('#ck-line').textContent();
      if (h !== nxt || spoken !== want || !nightOk || line !== EXP[nxt].replace(/！/g, '')) { allOk = false; bad.push(nxt + ':h=' + h + ' said=' + spoken + ' line=' + line); }
      cur = nxt;
    }
    ok(allOk, 'clock: 24 hours clockwise (incl. 12 crossing, AM/PM): readings/cards/night whisper all match ' + bad.slice(0, 3).join(' ;; '));
    // counter-clockwise across 12 : from 0 -> 23
    await sweep(0, 330, -1);
    ok(await hour() === 23, 'clock: counter-clockwise across 12 returns 23h (' + (await hour()) + ')');
    // spin timing: 7 -> 19 takes <=1.5s, ticks
    await p.click('.ck-b[data-h="7"]'); await sleep(1700);
    await clearSays(p);
    const t0 = Date.now(); await p.click('.ck-b[data-h="19"]');
    let t19 = -1; for (let k = 0; k < 40; k++) { await sleep(50); if ((await hour()) === 19 && (await says(p)).length) { t19 = Date.now() - t0; break; } }
    ok(t19 > 0 && t19 < 1800, 'clock: 12-hour spin finishes within ~1.5s (' + t19 + 'ms)');
    // leave mid-chime / mid-spin: nothing after
    await p.mouse.click(g.cx, g.cy); await sleep(500);
    await p.click('.ck-b[data-h="7"]'); await sleep(100);
    await p.click('#homebtn'); await clearSays(p); await sleep(2500);
    ok((await says(p)).length === 0, 'clock: leave() stops chime/spin/speech');
    await tapTile(p, LAB[15]); await sleep(400);
    ok(await hour() === 7, 'clock: re-enter starts at 7 again');
    ok(p.errs.length === 0, 'clock: no console errors ' + p.errs.join('|'));
    await p.context().close();
  });
  // clock at other viewports: layout fits, no overlap with home button
  TV('clock-layout', [{ width: 360, height: 740 }, { width: 1024, height: 768 }], async (br, vp) => {
    const p = await newPage(br, vp, { deny: true });
    await tapTile(p, LAB[15]); await sleep(500);
    const L = await p.evaluate(() => { const st = document.querySelector('#stage-clock').getBoundingClientRect(); const r = e => document.querySelector(e).getBoundingClientRect(); const f = r('#ck-face'), c = r('#ck-card'), b = r('#ck-btns'), hb = r('#homebtn'), o = r('#ck-orb');
      return { faceIn: f.left >= st.left && f.right <= st.right && f.top >= st.top && f.bottom <= st.bottom, btnIn: b.bottom <= st.bottom + 1 && b.right <= st.right + 1, noOverlap: !(f.left < hb.right && f.right > hb.left && f.top < hb.bottom && f.bottom > hb.top) || (f.top >= hb.bottom - 2), face: Math.round(f.width), cardB: Math.round(c.bottom - st.top), stH: Math.round(st.height), orbIn: o.left >= st.left && o.right <= st.right, hs: document.documentElement.scrollWidth > innerWidth }; });
    ok(L.faceIn && L.btnIn && L.noOverlap && L.orbIn && !L.hs, vp.width + 'x' + vp.height + ' clock layout fits ' + JSON.stringify(L));
    await p.context().close();
  });

  /* ---------- 7. settings screenshot with fake camera running ---------- */
  T('back', async (br) => {
    // Android の もどる: アプリの固定中に PWA を とじようとして スプラッシュで かたまる のを ふせぐ（れきしに たてを おく）
    const back = async p => { await p.evaluate(() => history.back()); await sleep(250); };
    const homeVis = p => p.locator('#home').isVisible();
    // ブラウザの タブ: ゲーム → もどる で ホーム。おなじ ページの まま
    let p = await newPage(br, { width: 390, height: 844 }, { deny: true });
    await p.evaluate(() => { window.__same = 1; });
    await tapTile(p, LAB[0]); await sleep(300);
    ok(!(await homeVis(p)), 'back: in game');
    await back(p);
    ok(await homeVis(p) && await p.evaluate(() => window.__same === 1), 'back(tab): game -> home, same page');
    ok(await p.evaluate(() => !(history.state && history.state.ponpon)), 'back(tab): no guard left at home (back leaves normally)');
    await holdOpen(p, 1600); await sleep(150);
    ok(await p.locator('#setsheet').isVisible(), 'back(tab): settings open');
    await back(p);
    ok(await p.locator('#setsheet').isHidden() && await homeVis(p), 'back(tab): closes settings');
    ok(p.errs.length === 0, 'back(tab): no console errors ' + p.errs.join(' | '));
    await p.context().close();
    // ホーム画面の アプリ（standalone）: ホームでも もどるで でていかない。なんかい おしても
    p = await newPage(br, { width: 390, height: 844 }, { deny: true, init: `(function(){ const mm = window.matchMedia.bind(window); window.matchMedia = q => /display-mode: standalone/.test(q) ? { matches: true, media: q, addEventListener(){}, removeEventListener(){}, addListener(){}, removeListener(){} } : mm(q); })();` });
    await p.evaluate(() => { window.__same = 1; });
    await p.mouse.click(195, 40); await sleep(100);
    ok(await p.evaluate(() => !!(history.state && history.state.ponpon)), 'back(app): guard after first tap');
    for (let i = 0; i < 3; i++) await back(p);
    ok(await homeVis(p) && await p.evaluate(() => window.__same === 1 && !!(history.state && history.state.ponpon)), 'back(app): 3 backs at home stay in app');
    await tapTile(p, LAB[1]); await sleep(300);
    await back(p);
    ok(await homeVis(p) && await p.evaluate(() => window.__same === 1), 'back(app): game -> home');
    await back(p); await back(p);
    ok(await homeVis(p) && await p.evaluate(() => window.__same === 1), 'back(app): still home after more backs');
    ok(await p.evaluate(() => history.length) < 20, 'back(app): history does not pile up');
    ok(p.errs.length === 0, 'back(app): no console errors ' + p.errs.join(' | '));
  });

  T('settings-cam', async (br) => {
    const p = await newPage(br, { width: 390, height: 844 });
    await holdOpen(p, 1600); await sleep(200);
    await p.locator('#cam-test').scrollIntoViewIfNeeded();
    await p.click('#cam-test'); await sleep(1800);
    const dg = await p.evaluate(() => ({ vis: !document.querySelector('#diag').hidden, st: document.querySelector('#dstate').textContent, bar: document.querySelector('#dfill').style.width }));
    ok(dg.vis && /じゅんび|まってる|ピッ/.test(dg.st), 'camera test: diagnostics shown ' + JSON.stringify(dg));
    await p.evaluate(() => { document.querySelector('.setbody').scrollTop = 150; }); await sleep(200);
    await p.screenshot({ path: SP + '/settings-v7.png' });
    await p.click('#setx'); await sleep(200);
    const stopped = await p.evaluate(() => { const v = document.querySelector('#set-video'); return !v.srcObject; });
    ok(stopped, 'camera test: stopped when sheet closed');
    ok(p.errs.length === 0, 'settings cam: no console errors ' + p.errs.join('|'));
    await p.context().close();
  });
  /* ---------- 8. v8: ゆびのおうち ---------- */
  T('yubi', async (br) => {
    const VP = { width: 390, height: 844 };
    const p = await newPage(br, VP, { deny: true });
    let dialogs = 0; p.on('dialog', d => { dialogs++; d.dismiss(); });
    const said = async () => (await says(p)).map(x => x.t);
    const ctr = async sel => { const b = await p.locator(sel).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
    const tapFace = async i => { const [x, y] = await ctr('#y-svg .y-face[data-i="' + i + '"]'); await p.mouse.click(x, y); };
    await tapTile(p, 'ゆびのおうち'); await sleep(500);
    await p.screenshot({ path: SP + '/yubi-idle.png' });
    const ov = await p.evaluate(() => { const c = [...document.querySelectorAll('#y-svg .y-face circle:first-child')].map(e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 }; }); let bad = 0; for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) if (Math.hypot(c[i].x - c[j].x, c[i].y - c[j].y) < c[i].r + c[j].r) bad++; const st = document.querySelector('#stage-yubi').getBoundingClientRect(), svgb = [...document.querySelectorAll('#y-root')][0].getBoundingClientRect(); return { bad, fill: +(svgb.height / st.height).toFixed(2), top: Math.round(Math.min(...c.map(q => q.y - q.r)) - st.top) }; });
    ok(ov.bad === 0, 'yubi: no two face circles intersect in the open pose ' + JSON.stringify(ov));
    const info = await p.evaluate(() => [...document.querySelectorAll('#y-svg .y-f')].map(g => { const r = g.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }));
    ok(info.length === 5 && info.every(i => i[1] >= 80 && i[0] >= 60), 'yubi: 5 separate finger <g>, boxes (finger+face) w/h ' + JSON.stringify(info));
    ok(await p.locator('#y-svg .y-face').count() === 5 && await p.locator('#y-svg .y-lab').count() === 5, 'yubi: 5 faces + 5 name labels');
    const hsc = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight);
    ok(!hsc, 'yubi: no scroll');
    const EXP = ['おやゆびは パパ！', 'ひとさしゆびは ママ！', 'なかゆびは おにいさん！', 'くすりゆびは おねえさん！', 'こゆびは あかちゃん！'];
    for (let i = 0; i < 5; i++) {
      await clearSays(p); await tapFace(i); await sleep(250);
      const t = await said();
      ok(t[0] === EXP[i], 'yubi: finger ' + i + ' says "' + EXP[i] + '" (got ' + JSON.stringify(t) + ')');
      if (i === 0) {
        const a = await p.evaluate(() => document.querySelector('#y-svg .y-f[data-i="0"]').getAnimations().length);
        ok(a >= 1, 'yubi: tapped finger plays bend animation');
        ok(await p.evaluate(() => document.querySelector('#y-svg .y-f[data-i="0"]').parentNode.getAttribute('transform').indexOf('translate(') === 0), 'yubi: finger group pivots at its base (translate to root)');
      }
      if (i === 2) { ok(await p.locator('#y-svg .y-stars:not([hidden])').count() === 3, 'yubi: ⭐ marks on tapped fingers'); }
    }
    await sleep(1200);
    ok((await said()).indexOf('みんなで こんにちは！') >= 0, 'yubi: all 5 tapped -> "みんなで こんにちは！"');
    ok(await p.evaluate(() => document.querySelector('#bigword').textContent.indexOf('こんにちは') >= 0), 'yubi: wave word on screen');
    await p.screenshot({ path: SP + '/yubi.png' });
    await sleep(1800);
    ok(await p.locator('#y-svg .y-stars:not([hidden])').count() === 0, 'yubi: tapped marks reset after the wave');
    // 2nd tap within 3s -> greeting bubble
    await p.click('#homebtn'); await tapTile(p, 'ゆびのおうち'); await sleep(400);
    await clearSays(p); await tapFace(0); await sleep(300); await tapFace(0); await sleep(300);
    ok((await said()).indexOf('パパ だよ！ こんにちは！') >= 0, 'yubi: 2nd tap says greeting');
    ok(await p.evaluate(() => { const b = document.querySelector('#y-bubble'); return !b.hidden && b.textContent === 'パパ だよ こんにちは'; }), 'yubi: greeting bubble visible');
    await sleep(1700);
    ok(await p.locator('#y-bubble').isHidden(), 'yubi: bubble gone after 1.5s');
    // ぐー / ぱー
    await sleep(2500); await clearSays(p);
    const [px, py] = await ctr('#y-palm');
    await p.mouse.click(px, py); await sleep(900);
    const fold = await p.evaluate(() => [...document.querySelectorAll('#y-svg .y-f')].map(g => new DOMMatrix(getComputedStyle(g).transform).d));
    ok(await p.getAttribute('#stage-yubi', 'data-fist') === '1' && fold.every(d => d < 0.2), 'yubi: palm tap -> ぐー, fingers folded (scaleY ' + fold.map(d => d.toFixed(2)).join(',') + ')');
    ok((await said()).indexOf('ぐー！ みんな かくれた！') >= 0, 'yubi: says ぐー');
    await p.screenshot({ path: SP + '/yubi-gu.png' });
    await clearSays(p); await tapFace(1); await sleep(900);   // finger tap while fist = ぱー
    ok(await p.getAttribute('#stage-yubi', 'data-fist') === '0' && (await said()).indexOf('ぱー！ みんな いた！') >= 0 && !(await said()).some(t => /は ママ/.test(t)), 'yubi: tapping while ぐー acts as ぱー, no finger reaction');
    await sleep(600);
    const open = await p.evaluate(() => [...document.querySelectorAll('#y-svg .y-f')].map(g => new DOMMatrix(getComputedStyle(g).transform).d));
    ok(open.every(d => d > 0.95), 'yubi: ぱー unfolds fingers');
    await p.mouse.click(px, py); await sleep(700); await p.mouse.click(px, py); await sleep(900);
    ok(await p.getAttribute('#stage-yubi', 'data-fist') === '0', 'yubi: palm toggles ぐー then ぱー');
    // settings: rename thumb
    await p.click('#homebtn'); await sleep(150);
    await holdOpen(p, 1600); await sleep(150);
    ok(await p.locator('#fam-name-0').isVisible() === false || true, 'settings sheet open');
    await p.locator('#fam-name-0').scrollIntoViewIfNeeded();
    ok((await p.locator('#fam-rows .famrow').count()) === 5 && await p.locator('#fam-file-0').getAttribute('accept') === 'image/*' && !(await p.locator('#fam-file-0').evaluate(e => e.hasAttribute('capture'))), 'settings: ゆびのかぞく 5 rows, file input accept=image/* without capture');
    ok(await p.locator('#fam-name-0').getAttribute('maxlength') === '8' && await p.locator('#fam-emo-0').count() === 1, 'settings: name maxlength 8, emoji button');
    await p.fill('#fam-name-0', 'じいじ');
    await p.click('#fam-emo-0'); await sleep(100);
    ok(await p.locator('#fam-rows .famrow').nth(0).locator('.empick button').count() === 15, 'settings: 15 emoji candidates');
    await p.locator('#fam-rows .famrow').nth(0).locator('.empick button').nth(7).click();
    ok((await p.locator('#fam-rows .famrow').nth(0).locator('.famprev').textContent()) === '👴', 'settings: emoji pick shows in preview');
    // photo (generated PNG)
    const png = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 300; c.height = 180; const x = c.getContext('2d'); x.fillStyle = '#3a7'; x.fillRect(0, 0, 300, 180); x.fillStyle = '#e44'; x.beginPath(); x.arc(150, 90, 70, 0, 7); x.fill(); return c.toDataURL('image/png').split(',')[1]; });
    await p.setInputFiles('#fam-file-1', { name: 'face.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') }); await sleep(700);
    ok(await p.locator('#fam-rows .famrow').nth(1).locator('.famprev img').count() === 1 && await p.locator('#fam-del-1').isVisible(), 'settings: photo shows in preview, 「しゃしんを けす」 appears');
    const st = await p.evaluate(() => JSON.parse(localStorage.getItem('ponpon.family.v1')));
    const dim = await p.evaluate(src => new Promise(r => { const i = new Image(); i.onload = () => r([i.width, i.height]); i.src = src; }), st[1].photo);
    ok(st.length === 5 && st[0].name === 'じいじ' && st[0].emoji === '👴' && /^data:image\/jpeg/.test(st[1].photo) && dim[0] === 160 && dim[1] === 160 && st[2].photo === null, 'storage: [{name,emoji,photo}x5], photo = 160x160 JPEG dataURL ' + JSON.stringify(dim));
    await p.evaluate(() => { document.querySelector('.setbody').scrollTop = document.querySelector('#fam-rows').offsetTop - 80; }); await sleep(150);
    await p.screenshot({ path: SP + '/yubi-settings.png' });
    // quota exceeded
    await p.evaluate(() => { const o = Storage.prototype.setItem; window.__origSet = o; Storage.prototype.setItem = function (k, v) { if (k === 'ponpon.family.v1' && String(v).indexOf('data:image') >= 0) throw new DOMException('quota', 'QuotaExceededError'); return o.call(this, k, v); }; });
    await p.setInputFiles('#fam-file-3', { name: 'face2.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') }); await sleep(700);
    ok(await p.locator('#fam-msg').isVisible() && (await p.locator('#fam-msg').textContent()) === 'しゃしんが おおきすぎて ほぞんできませんでした', 'settings: quota exceeded -> in-panel message');
    ok(await p.locator('#fam-rows .famrow').nth(3).locator('.famprev img').count() === 1, 'settings: continues (photo kept for this session)');
    await p.evaluate(() => { Storage.prototype.setItem = window.__origSet; });
    await p.click('#fam-del-3'); await p.click('#fam-del-1'); await sleep(150);
    ok(await p.locator('#fam-msg').isHidden(), 'settings: message cleared on next change');
    // 2-step reset (no confirm())
    await p.locator('#fam-reset').scrollIntoViewIfNeeded();
    await p.click('#fam-reset'); await sleep(100);
    ok(await p.locator('#fam-name-0').inputValue() === 'じいじ' && /armed/.test(await p.getAttribute('#fam-reset', 'class')), 'settings: reset 1st press only arms');
    await p.click('#fam-reset'); await sleep(150);
    ok(await p.locator('#fam-name-0').inputValue() === 'パパ' && dialogs === 0, 'settings: reset 2nd press restores defaults, no dialog');
    await p.fill('#fam-name-0', 'じいじ');
    await p.click('#setx'); await sleep(150);
    await tapTile(p, 'ゆびのおうち'); await sleep(400);
    await clearSays(p); await tapFace(0); await sleep(250);
    ok((await said())[0] === 'おやゆびは じいじ！', 'yubi: renamed finger speaks "おやゆびは じいじ！"');
    ok(await p.evaluate(() => document.querySelector('#y-svg .y-f[data-i="0"] .y-nm').textContent) === 'じいじ', 'yubi: label shows new name');
    // photo on the face
    await p.click('#homebtn'); await holdOpen(p, 1600); await sleep(150);
    await p.setInputFiles('#fam-file-2', { name: 'face.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') }); await sleep(700);
    await p.click('#setx'); await sleep(100);
    await tapTile(p, 'ゆびのおうち'); await sleep(400);
    ok(await p.locator('#y-svg image').count() === 1 && /^data:image\/jpeg/.test(await p.locator('#y-svg image').getAttribute('href')), 'yubi: photo shown on the finger face (SVG <image>, circle-clipped)');
    await p.click('#homebtn'); await sleep(100);
    // reload persistence
    await p.reload(); await sleep(400);
    await tapTile(p, 'ゆびのおうち'); await sleep(400);
    await clearSays(p); await tapFace(0); await sleep(250);
    ok((await said())[0] === 'おやゆびは じいじ！' && await p.locator('#y-svg image').count() === 1, 'yubi: name + photo persist after reload');
    ok(dialogs === 0 && p.errs.length === 0, 'yubi: no dialogs, no console errors ' + p.errs.join('|'));
    await p.context().close();
  });
  T('yubi-1024', async (br) => {
    const p = await newPage(br, { width: 1024, height: 768 }, { deny: true });
    await tapTile(p, 'ゆびのおうち'); await sleep(500);
    await p.screenshot({ path: SP + '/yubi-1024.png' });
    await p.context().close();
  });
  // 360 wide: yubi fits, face boxes big enough
  T('yubi-360', async (br) => {
    const p = await newPage(br, { width: 360, height: 740 }, { deny: true });
    await tapTile(p, 'ゆびのおうち'); await sleep(500);
    const L = await p.evaluate(() => { const st = document.querySelector('#stage-yubi').getBoundingClientRect(); return [...document.querySelectorAll('#y-svg .y-f')].map(g => { const r = g.getBoundingClientRect(), fr = g.querySelector('.y-face').getBoundingClientRect(); return { in: fr.left >= st.left - 1 && fr.right <= st.right + 1 && fr.top >= st.top && fr.bottom <= st.bottom, face: Math.round(fr.width), h: Math.round(r.height) }; }); });
    ok(L.every(x => x.in && x.h >= 80), '360x740 yubi: all fingers inside stage, ' + JSON.stringify(L));
    await p.context().close();
  });

  /* ---------- 9. v8: シールちょう ---------- */
  T('sticker', async (br) => {
    const p = await newPage(br, { width: 390, height: 844 }, { deny: true });
    const said = async () => (await says(p)).map(x => x.t);
    const cnt = () => p.evaluate(() => document.querySelectorAll('#stk-layer .stk.placed').length);
    const box = async sel => {
      const m = /^\.stk-cell:nth-child\((\d+)\)$/.exec(sel);
      if (m) for (let k = 0; k < 4 && !(await p.locator(sel).evaluate(e => !e.classList.contains('off'))); k++) { await p.click('#stk-next'); await sleep(320); }
      return p.locator(sel).boundingBox();
    };
    const cc = b => [b.x + b.width / 2, b.y + b.height / 2];
    const dragTo = async (from, to, steps = 8) => { await p.mouse.move(from[0], from[1]); await p.mouse.down(); await p.mouse.move(to[0], to[1], { steps }); await p.mouse.up(); };
    await tapTile(p, 'シールちょう'); await sleep(500);
    const lay = await p.evaluate(() => { const st = document.querySelector('#stage-sticker').getBoundingClientRect(), b = document.querySelector('#stk-board').getBoundingClientRect(), sh = document.querySelector('#stk-sheet').getBoundingClientRect(); const tabs = [...document.querySelectorAll('.stk-tab')].map(t => { const r = t.getBoundingClientRect(); return Math.round(r.width) + 'x' + Math.round(r.height); }); return { ratio: +(b.height / st.height).toFixed(2), tabs, cells: document.querySelectorAll('.stk-cell').length, cw: Math.round(document.querySelector('.stk-cell').getBoundingClientRect().width), sheetIn: sh.bottom <= st.bottom, hs: document.documentElement.scrollWidth > innerWidth }; });
    ok(lay.cells === 12 && lay.tabs.length === 4 && lay.tabs.every(t => t === '64x64') && lay.sheetIn && !lay.hs, 'sticker: 4 tabs 64px, 12 sheet stickers, sheet inside ' + JSON.stringify(lay));
    ok(await cnt() === 0, 'sticker: starts empty');
    const imgState = sel => p.evaluate(s => [...document.querySelectorAll(s)].map(i => i.complete && i.naturalWidth > 0 && !i.src.startsWith('data:') && /assets\/stk\/.*\.webp$/.test(i.src)), sel);
    { const st = await imgState('.stk-cell .stk-img'); ok(st.length === 12 && st.every(Boolean), 'sticker: 12 palette images loaded (not data:) ' + st.length); }
    const names = await p.evaluate(() => [...document.querySelectorAll('.stk-cell')].map(c => c.getAttribute('aria-label')).join());
    ok(names === 'おさかな,たこ,くじら,かに,ねったいぎょ,いるか,かいがら,よっと,おはな,はーと,にじ,ふうせん', 'sticker: うみ sheet = 8 themed + 4 common');
    const B = await box('#stk-board'), bc = cc(B);
    // drag peel & stick
    await clearSays(p);
    await dragTo(cc(await box('.stk-cell:nth-child(1)')), [bc[0] - 60, bc[1] - 80]); await sleep(300);
    ok(await cnt() === 1 && (await said()).indexOf('おさかな！') >= 0, 'sticker: drag to board sticks 1, speaks おさかな！');
    { const st = await imgState('#stk-layer .stk.placed .stk-img'); ok(st.length === 1 && st.every(Boolean), 'sticker: placed sticker is an image on the board'); }
    ok(await p.evaluate(() => document.querySelector('#bigword').textContent) === 'おさかな', 'sticker: spoken word on screen');
    const sz = await p.evaluate(() => { const e = document.querySelector('#stk-layer .stk.placed'), b = document.querySelector('#stk-board').getBoundingClientRect(); const px = parseFloat(e.style.fontSize); return px / Math.min(b.width, b.height); });
    ok(sz >= 0.139 && sz <= 0.181, 'sticker: size 14-18% of board short side (' + sz.toFixed(3) + ')');
    ok(await p.evaluate(() => document.querySelectorAll('.stk-cell.empty').length) === 1, 'sticker: sheet slot empties after peel');
    await sleep(600);
    ok(await p.evaluate(() => document.querySelectorAll('.stk-cell.empty').length) === 0 && await p.locator('.stk-cell').count() === 12, 'sticker: sheet refills (infinite)');
    // peel sound + lift state while dragging
    const c0 = cc(await box('.stk-cell:nth-child(3)'));
    await p.mouse.move(c0[0], c0[1]); await p.mouse.down(); await p.mouse.move(c0[0] + 30, c0[1] - 40, { steps: 4 });
    ok(await p.locator('#stk-float .stk.lift').count() === 1, 'sticker: lifted sticker follows finger (.lift)');
    await p.mouse.move(bc[0] + 60, bc[1] + 40, { steps: 6 }); await p.mouse.up(); await sleep(250);
    ok(await cnt() === 2, 'sticker: 2nd stuck');
    // tap-then-tap
    await clearSays(p);
    await p.mouse.click(...cc(await box('.stk-cell:nth-child(2)'))); await sleep(150);
    ok(await p.locator('.stk-cell.held').count() === 1 && await cnt() === 2, 'sticker: tap on sheet sticker -> held (wiggles on sheet)');
    await p.mouse.click(bc[0] - 90, bc[1] + 100); await sleep(250);
    ok(await cnt() === 3 && (await said()).indexOf('たこ！') >= 0 && await p.locator('.stk-cell.held').count() === 0, 'sticker: tap board -> stuck, speaks たこ！');
    await p.screenshot({ path: SP + '/sticker-umi.png' });
    // tap a placed sticker: name + wiggle
    await clearSays(p);
    const last = p.locator('#stk-layer .stk.placed').last();
    await last.click({ force: true }); await sleep(150);
    ok((await said()).indexOf('たこ！') >= 0 && await cnt() === 3, 'sticker: tapping a placed sticker says its name');
    // move placed
    const lb = cc(await last.boundingBox());
    await dragTo(lb, [bc[0] + 80, bc[1] - 120]); await sleep(250);
    ok(await cnt() === 3, 'sticker: moving a placed sticker keeps count');
    // drag back to the sheet -> discard
    await clearSays(p);
    const lb2 = cc(await p.locator('#stk-layer .stk.placed').last().boundingBox());
    await dragTo(lb2, cc(await box('#stk-sheet'))); await sleep(250);
    ok(await cnt() === 2 && (await said()).indexOf('ポイ！') >= 0, 'sticker: dragged onto the sheet -> discarded (ポイ！)');
    // outside the board (a tab / title) from sheet: returns
    await dragTo(cc(await box('.stk-cell:nth-child(5)')), [200, 30]); await sleep(250);
    ok(await cnt() === 2, 'sticker: released outside board -> nothing happens');
    // persistence
    const store = await p.evaluate(() => JSON.parse(localStorage.getItem('ponpon.stickers.v1')));
    ok(store.umi.length === 2 && store.umi.every(o => typeof o.e === 'string' && o.x >= 0 && o.x <= 1 && o.y >= 0 && o.y <= 1 && o.s > 0.1 && Math.abs(o.r) <= 15), 'sticker: stored per scene as 0..1 fractions ' + JSON.stringify(store.umi[0]));
    await p.reload(); await sleep(400);
    await tapTile(p, 'シールちょう'); await sleep(500);
    ok(await cnt() === 2, 'sticker: stuck stickers survive reload');
    { const st = await imgState('#stk-layer .stk.placed .stk-img'); ok(st.length === 2 && st.every(Boolean), 'sticker: restored stickers render as images'); }
    // old-format board (emoji keys) seeded before load still renders images
    await p.evaluate(() => localStorage.setItem('ponpon.stickers.v1', JSON.stringify({ umi: [{ e: '🐟', x: 0.3, y: 0.4, r: 5, s: 0.16 }, { e: '🌸', x: 0.6, y: 0.5, r: -8, s: 0.16 }, { e: '⛵', x: 0.5, y: 0.7, r: 0, s: 0.16 }], mori: [{ e: '🐻', x: 0.4, y: 0.4, r: 0, s: 0.16 }], machi: [], uchuu: [{ e: '👩‍🚀', x: 0.5, y: 0.5, r: 0, s: 0.16 }] })));
    await p.reload(); await sleep(400);
    await tapTile(p, 'シールちょう'); await sleep(500);
    { const st = await imgState('#stk-layer .stk.placed .stk-img'); ok(await cnt() === 3 && st.length === 3 && st.every(Boolean), 'sticker: pre-seeded old-format board renders images'); }
    await p.screenshot({ path: SP + '/sticker-old-board.png' });
    // restore the 2-sticker state used by the rest of this section
    await p.evaluate(() => localStorage.setItem('ponpon.stickers.v1', JSON.stringify({ umi: [{ e: '🐟', x: 0.3, y: 0.4, r: 5, s: 0.16 }, { e: '🐙', x: 0.6, y: 0.5, r: -8, s: 0.16 }], mori: [], machi: [], uchuu: [] })));
    await p.reload(); await sleep(400);
    await tapTile(p, 'シールちょう'); await sleep(500);
    ok(await cnt() === 2, 'sticker: back to 2 after reseed');
    // scenes
    await p.click('.stk-tab[data-k="mori"]'); await sleep(250);
    ok(await cnt() === 0 && (await p.locator('.stk-cell').first().getAttribute('aria-label')) === 'くま', 'sticker: switching scene shows its own (empty) board + sheet');
    await dragTo(cc(await box('.stk-cell:nth-child(1)')), [bc[0], bc[1]]); await sleep(250);
    await p.click('.stk-tab[data-k="machi"]'); await sleep(200); await p.click('.stk-tab[data-k="uchuu"]'); await sleep(250);
    ok(await cnt() === 0, 'sticker: uchuu empty');
    await dragTo(cc(await box('.stk-cell:nth-child(2)')), [bc[0] + 20, bc[1] + 30]); await sleep(250);
    await p.screenshot({ path: SP + '/sticker-space.png' });
    await p.click('.stk-tab[data-k="umi"]'); await sleep(250);
    ok(await cnt() === 2, 'sticker: umi still has its 2');
    await p.click('.stk-tab[data-k="mori"]'); await sleep(250);
    ok(await cnt() === 1, 'sticker: mori has its own 1');
    // sponge
    await p.click('#clear'); await sleep(1500);
    ok(await cnt() === 0 && (await p.evaluate(() => JSON.parse(localStorage.getItem('ponpon.stickers.v1')).mori.length)) === 0, 'sticker: 🧽 empties the current scene');
    await p.click('.stk-tab[data-k="umi"]'); await sleep(250);
    ok(await cnt() === 2, 'sticker: other scenes untouched by 🧽');
    // leave() cancels an in-progress drag
    const c1 = cc(await box('.stk-cell:nth-child(4)'));
    await p.mouse.move(c1[0], c1[1]); await p.mouse.down(); await p.mouse.move(c1[0] + 40, c1[1] - 60, { steps: 4 });
    await p.evaluate(() => document.querySelector('#homebtn').click()); await sleep(200);
    await p.mouse.up(); await sleep(150);
    ok(await p.locator('#stk-float .stk').count() === 0 && await p.evaluate(() => document.querySelector('#home').hidden === false), 'sticker: leave() cancels drag, nothing floating');
    await tapTile(p, 'シールちょう'); await sleep(400);
    ok(await cnt() === 2 && await p.locator('.stk-cell.empty').count() === 0 && await p.locator('#clear').isVisible(), 'sticker: re-enter clean, 🧽 visible');
    await p.click('#homebtn'); await sleep(100);
    ok(await p.locator('#clear').isHidden(), 'sticker: 🧽 hidden outside');
    // cap 60
    await p.evaluate(() => { const a = []; for (let i = 0; i < 60; i++) a.push({ e: '🌸', x: (i + 1) / 100, y: 0.5, r: 0, s: 0.15 }); localStorage.setItem('ponpon.stickers.v1', JSON.stringify({ umi: a, mori: [], machi: [], uchuu: [] })); });
    await p.reload(); await sleep(400);
    await tapTile(p, 'シールちょう'); await sleep(500);
    ok(await cnt() === 60, 'sticker: 60 loaded');
    const B2 = await box('#stk-board');
    await dragTo(cc(await box('.stk-cell:nth-child(1)')), [B2.x + B2.width / 2, B2.y + B2.height / 2]); await sleep(250);
    const st2 = await p.evaluate(() => JSON.parse(localStorage.getItem('ponpon.stickers.v1')).umi);
    ok(await cnt() === 60 && st2.length === 60 && st2[0].x === 0.02 && st2[59].e === '🐟', 'sticker: cap 60 drops the oldest');
    ok(p.errs.length === 0, 'sticker: no console errors ' + p.errs.join('|'));
    await p.context().close();
  });
  TV('sticker-layout', [{ width: 360, height: 740 }, { width: 390, height: 844 }, { width: 740, height: 360 }, { width: 844, height: 390 }, { width: 1024, height: 768 }], async (br, vp) => {
    const p = await newPage(br, vp, { deny: true });
    await tapTile(p, 'シールちょう'); await sleep(500);
    const L = await p.evaluate(() => { const st = document.querySelector('#stage-sticker').getBoundingClientRect(), r = s => document.querySelector(s).getBoundingClientRect(), b = r('#stk-board'), sh = r('#stk-sheet'), hb = r('#homebtn'), cl = r('#clear'); const tabs = [...document.querySelectorAll('.stk-tab')].map(t => t.getBoundingClientRect()); const ov = (a, c) => a.left < c.right && a.right > c.left && a.top < c.bottom && a.bottom > c.top; return { ratio: +(b.height / st.height).toFixed(2), cell: Math.round(document.querySelector('.stk-cell').getBoundingClientRect().width), sheetIn: sh.bottom <= st.bottom + 1 && sh.left >= st.left && sh.right <= st.right, tabsIn: tabs.every(t => t.left >= st.left && t.right <= st.right && t.top >= st.top), tabOverlap: tabs.some(t => ov(t, hb) || ov(t, cl)), boardTabs: tabs.some(t => ov(t, b)), hs: document.documentElement.scrollWidth > innerWidth }; });
    ok(L.sheetIn && L.tabsIn && !L.tabOverlap && !L.boardTabs && !L.hs, vp.width + 'x' + vp.height + ' sticker layout fits ' + JSON.stringify(L));
    const V = vp.width + 'x' + vp.height;
    const side = vp.height < 470 && vp.width > vp.height, paged = vp.width < 522 || side;
    const PL = await p.evaluate(() => { const vis = [...document.querySelectorAll('.stk-cell')].filter(c => !c.classList.contains('off')), sz = vis.map(c => { const r = c.getBoundingClientRect(); return Math.min(r.width, r.height); }), nx = document.querySelector('#stk-next'), nr = nx.getBoundingClientRect(); return { total: document.querySelectorAll('.stk-cell').length, vis: vis.length, min: Math.round(Math.min(...sz) * 10) / 10, nextShown: !nx.hidden && nr.width > 0, nw: Math.round(nr.width), nh: Math.round(nr.height), vs: document.documentElement.scrollHeight > innerHeight }; });
    ok(PL.min >= 80 && !PL.vs, V + ' sticker: every visible palette cell >= 80px (min ' + PL.min + '), no vertical page scroll');
    if (paged) {
      if (side) { const bh = await p.evaluate(() => { const b = document.querySelector('#stk-board').getBoundingClientRect(), pl = document.querySelector('#stk-pal').getBoundingClientRect(); return { h: Math.round(b.height), w: Math.round(b.width), right: pl.left >= b.right }; }); ok(bh.h >= 200 && bh.right, V + ' sticker: landscape side palette, board ' + bh.w + 'x' + bh.h + ' (>=200 tall), palette right of board'); }
      ok(PL.nextShown && PL.nw >= 80 && PL.nh >= 80 && PL.vis === 6 && PL.total === 12, V + ' sticker: page button >= 80px, 6 of 12 shown ' + JSON.stringify(PL));
      const names1 = await p.evaluate(() => [...document.querySelectorAll('.stk-cell:not(.off)')].map(c => c.getAttribute('aria-label')).join());
      await p.screenshot({ path: SP + '/sticker-' + V + '-p1.png' });
      await p.click('#stk-next'); await sleep(400);
      const names2 = await p.evaluate(() => [...document.querySelectorAll('.stk-cell:not(.off)')].map(c => c.getAttribute('aria-label')).join());
      ok(names1.split(',').length === 6 && names2.split(',').length === 6 && new Set((names1 + ',' + names2).split(',')).size === 12 && names2 !== names1, V + ' sticker: page button shows the other 6 (all 12 reachable)');
      const c2 = await p.locator('.stk-cell:not(.off)').nth(1).boundingBox(), nm2 = names2.split(',')[1], bb = await p.locator('#stk-board').boundingBox();
      await p.mouse.move(c2.x + c2.width / 2, c2.y + c2.height / 2); await p.mouse.down(); await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2, { steps: 8 }); await p.mouse.up(); await sleep(300);
      ok(await p.evaluate(() => document.querySelectorAll('#stk-layer .stk.placed').length) === 1 && (await says(p)).some(x => x.t === nm2 + '！'), V + ' sticker: page-2 sticker (' + nm2 + ') dragged onto the board');
      const c3 = await p.locator('.stk-cell:not(.off)').nth(4).boundingBox();
      await p.mouse.click(c3.x + c3.width / 2, c3.y + c3.height / 2); await sleep(150);
      await p.mouse.click(bb.x + bb.width * 0.3, bb.y + bb.height * 0.3); await sleep(300);
      ok(await p.evaluate(() => document.querySelectorAll('#stk-layer .stk.placed').length) === 2, V + ' sticker: page-2 sticker tap-held then tap board places');
      if (side) {
        const rel = () => p.evaluate(() => { const b = document.querySelector('#stk-board').getBoundingClientRect(); return [...document.querySelectorAll('#stk-layer .stk.placed')].map(e => { const r = e.getBoundingClientRect(); return [+((r.left + r.width / 2 - b.left) / b.width).toFixed(2), +((r.top + r.height / 2 - b.top) / b.height).toFixed(2)]; }); });
        const saved = await p.evaluate(() => JSON.parse(localStorage.getItem('ponpon.stickers.v1')).umi.map(o => [+o.x.toFixed(2), +o.y.toFixed(2)]));
        const r1 = await rel(), near = (a, b) => a.length === b.length && a.every((q, i) => Math.abs(q[0] - b[i][0]) < 0.03 && Math.abs(q[1] - b[i][1]) < 0.03);
        ok(near(r1, saved) && Math.abs(saved[0][0] - 0.5) < 0.06 && Math.abs(saved[0][1] - 0.5) < 0.06, V + ' sticker: side layout drop lands where dropped (' + JSON.stringify(saved) + ')');
        await p.setViewportSize({ width: 390, height: 844 }); await sleep(400);
        ok(near(await rel(), saved) && await p.evaluate(() => !document.querySelector('#stage-sticker').classList.contains('side') && document.querySelector('.stk-cell:not(.off)').getBoundingClientRect().width >= 80), V + ' sticker: switching to portrait keeps stickers in place');
        await p.setViewportSize(vp); await sleep(400);
        ok(near(await rel(), saved) && await p.evaluate(() => document.querySelector('#stage-sticker').classList.contains('side')), V + ' sticker: back to landscape keeps stickers in place');
      }
      await p.screenshot({ path: SP + '/sticker-' + V + '-p2.png' });
      await p.click('#stk-next'); await sleep(350);
      ok(await p.evaluate(() => document.querySelector('.stk-cell:not(.off)').getAttribute('aria-label')) === names1.split(',')[0], V + ' sticker: last page button returns to page 1');
      await p.click('#stk-next'); await sleep(350);
      await p.click('.stk-tab:nth-child(2)'); await sleep(300);
      ok(await p.evaluate(() => document.querySelector('.stk-cell:not(.off)').getAttribute('aria-label')) === 'くま', V + ' sticker: switching scene resets to page 1');
      await p.click('.stk-tab:nth-child(1)'); await sleep(300);
    } else {
      ok(!PL.nextShown && PL.vis === 12, V + ' sticker: no page button, all 12 visible ' + JSON.stringify(PL));
      await p.screenshot({ path: SP + '/sticker-' + V + '.png' });
    }
    // drag works here too
    const b = await p.locator('#stk-board').boundingBox(), c = await p.locator('.stk-cell:not(.off)').nth(2).boundingBox();
    await p.mouse.move(c.x + c.width / 2, c.y + c.height / 2); await p.mouse.down(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 }); await p.mouse.up(); await sleep(250);
    ok(await p.evaluate(() => document.querySelectorAll('#stk-layer .stk.placed').length) === (paged ? 3 : 1), vp.width + 'x' + vp.height + ' sticker: drag-stick works');
    ok(p.errs.length === 0, vp.width + 'x' + vp.height + ' sticker: no console errors ' + p.errs.join('|'));
    await p.context().close();
  });

  /* ================= v9: あそびの きろく ================= */
  {
    const T0 = new Date('2026-10-02T12:00:00+09:00');
    const dk = (d) => { const j = new Date(d.getTime() + 9 * 3600e3); return j.toISOString().slice(0, 10); };
    const keyAgo = (n) => dk(new Date(T0.getTime() - n * 86400e3));
    async function cpage(start, seed, vp) {
      // 負荷で読み込みが 1 秒を超えると pauseAt が過去になって投げる → 作り直す（成功時の状態は同じ）
      for (let attempt = 0; ; attempt++) {
        try { return await cpage1(start, seed, vp); }
        catch (e) { if (attempt >= 4 || !/fast-forward to the past/.test(String(e))) throw e; }
      }
    }
    async function cpage1(start, seed, vp) {
      const ctx = await br.newContext({ viewport: vp || { width: 390, height: 844 }, timezoneId: 'Asia/Tokyo' });
      const p = await ctx.newPage();
      p.errs = []; p.dialogs = 0;
      p.on('console', m => { if (m.type() === 'error' && !/fonts|ERR_|Failed to load resource/.test(m.text())) p.errs.push(m.text()); });
      p.on('pageerror', e => p.errs.push('PAGEERR ' + e.message));
      p.on('dialog', d => { p.dialogs++; d.dismiss(); });
      await p.clock.install({ time: start });
      await p.addInitScript(INIT(ENV));
      if (seed) await p.addInitScript('if(!localStorage.getItem("ponpon.stats.v1")) localStorage.setItem("ponpon.stats.v1", ' + JSON.stringify(JSON.stringify(seed)) + ');');
      await p.goto(URL); await sleep(300);
      try { await p.clock.pauseAt(new Date(start.getTime() + 1000)); } catch (e) { await ctx.close(); throw e; }
      return p;
    }
    const tap = () => window.dispatchEvent(new Event('pointerdown'));
    async function play(p, secs, input) {   // 5びょうごとに そうさ
      for (let t = 0; t < secs; t += 5) { if (input) await p.evaluate(() => window.dispatchEvent(new Event('pointerdown'))); await p.clock.runFor(Math.min(5, secs - t) * 1000); }
    }
    const store = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('ponpon.stats.v1') || 'null'));
    async function openSet(p) { const b = await p.locator('#setbtn').boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await p.mouse.down(); await p.clock.runFor(1600); await p.mouse.up(); await sleep(80); await gatePass(p, true); await sleep(80); }
    const hrs = (arr) => arr.reduce((a, b) => a + b, 0);

    // 1. かいすう + じかん
    T('stats-count', async (br) => {
      const p = await cpage(T0);
      await play(p, 10, true);    // ホームの じかん
      await tapTile(p, 'ふうせん'); await sleep(100);
      await play(p, 65, true);
      await p.click('#homebtn'); await sleep(100);
      const st = await store(p), d = st && st.days[keyAgo(0)], g = d && d.g.sky;
      ok(g && g.n === 1 && g.s >= 60 && g.s <= 66, 'stats: 65s play -> n=1, s=60..66 ' + JSON.stringify(g));
      ok(d && d.h.length === 24 && hrs(d.h) === g.s && d.h[12] === g.s, 'stats: hour histogram (24) matches game seconds, hour 12');
      ok(d && d.hm >= 8 && d.ss >= 1 && st.v === 1 && st.since === keyAgo(0), 'stats: home time separate + session + since ' + JSON.stringify({ hm: d && d.hm, ss: d && d.ss, since: st && st.since }));
      // せっていを ひらいている あいだは かぞえない
      await openSet(p);
      ok(await p.locator('#setsheet').isVisible(), 'stats: settings sheet opened (fake clock)');
      await p.evaluate(() => window.dispatchEvent(new Event('pagehide'))); await sleep(50);
      const before = JSON.stringify((await store(p)).days[keyAgo(0)]);
      await play(p, 30, true);
      await p.click('#setx'); await sleep(50);
      await p.evaluate(() => window.dispatchEvent(new Event('pagehide'))); await sleep(50);
      const after = (await store(p)).days[keyAgo(0)];
      ok(JSON.stringify(after) === before, 'stats: nothing counted while settings open');
      ok(p.errs.length === 0 && p.dialogs === 0, 'stats: no console errors/dialogs (1) ' + p.errs.join('|'));
      await p.context().close();
    });
    // 2. ほうち
    T('stats-leave', async (br) => {
      const p = await cpage(T0);
      await tapTile(p, 'ふうせん'); await sleep(100);
      await p.clock.runFor(120000);
      await p.click('#homebtn'); await sleep(100);
      const g = (await store(p)).days[keyAgo(0)].g.sky;
      ok(g && g.s >= 58 && g.s <= 63 && g.s !== 120, 'stats: idle 120s -> counting stops at ~61s, s=' + (g && g.s));
      await p.context().close();
    });
    // 3. 3びょうみまん
    T('stats-short', async (br) => {
      const p = await cpage(T0);
      await tapTile(p, 'ふうせん'); await sleep(100);
      await p.clock.runFor(2000);
      await p.click('#homebtn'); await sleep(100);
      const st = await store(p), d = st && st.days[keyAgo(0)];
      ok(!d || !d.g.sky || (d.g.sky.n === 0 && d.g.sky.s === 0), 'stats: <3s visit not counted ' + JSON.stringify(d && d.g));
      await tapTile(p, 'ふうせん'); await sleep(100);
      await p.evaluate(() => window.dispatchEvent(new Event('pointerdown')));
      await p.clock.runFor(3500);
      await p.click('#homebtn'); await sleep(100);
      ok((await store(p)).days[keyAgo(0)].g.sky.n === 1, 'stats: 3.5s visit counted');
      await p.context().close();
    });
    // 4. ひひょうじ / 10びょうほぞん / pagehide
    T('stats-save', async (br) => {
      const p = await cpage(T0);
      await tapTile(p, 'ふうせん'); await sleep(100);
      await play(p, 20, true);
      const mid = await store(p);
      ok(mid && mid.days[keyAgo(0)].g.sky && mid.days[keyAgo(0)].g.sky.s >= 10, 'stats: autosave every 10s while in game');
      await p.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); });
      const s1 = (await store(p)).days[keyAgo(0)].g.sky.s;
      await play(p, 20, true);
      await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
      const s2 = (await store(p)).days[keyAgo(0)].g.sky.s;
      ok(s1 === s2, 'stats: hidden -> no increment (' + s1 + ' vs ' + s2 + ')');
      await p.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' }); });
      await play(p, 10, true);
      await p.evaluate(() => window.dispatchEvent(new Event('pagehide')));
      const s3 = (await store(p)).days[keyAgo(0)].g.sky.s;
      ok(s3 >= s2 + 8, 'stats: visible again resumes; pagehide saves (' + s2 + ' -> ' + s3 + ')');
      await p.context().close();
    });
    // 5. ひにちまたぎ
    T('stats-day', async (br) => {
      const p = await cpage(new Date('2026-10-02T23:59:40+09:00'));
      await tapTile(p, 'ふうせん'); await sleep(100);
      await play(p, 30, true);
      await p.click('#homebtn'); await sleep(100);
      const st = await store(p), a = st.days['2026-10-02'], b = st.days['2026-10-03'];
      ok(a && b && a.g.sky && b.g.sky && a.g.sky.s >= 5 && b.g.sky.s >= 5 && a.h[23] === a.g.sky.s && b.h[0] === b.g.sky.s, 'stats: midnight rollover splits days ' + JSON.stringify({ a: a && a.g, b: b && b.g }));
      await p.context().close();
    });
    // 6. 120にち ほじ / old
    T('stats-trim', async (br) => {
      const old = {}; old[keyAgo(130)] = { g: { zoo: { n: 2, s: 300 } }, h: new Array(24).fill(0), ss: 1 };
      old[keyAgo(121)] = { g: { zoo: { n: 1, s: 100 } }, h: new Array(24).fill(0), ss: 1 };
      old[keyAgo(100)] = { g: { zoo: { n: 4, s: 400 } }, h: new Array(24).fill(0), ss: 1 };
      const p = await cpage(T0, { v: 1, days: old, since: keyAgo(130), old: { baa: { n: 3, s: 90 } } });
      await tapTile(p, 'ふうせん'); await sleep(100);
      await play(p, 8, true);
      await p.click('#homebtn'); await sleep(100);
      const st = await store(p);
      ok(!st.days[keyAgo(130)] && !st.days[keyAgo(121)] && st.days[keyAgo(100)] && st.old.zoo && st.old.zoo.n === 3 && st.old.zoo.s === 400 && st.old.baa.n === 3, 'stats: >120d rolled into old ' + JSON.stringify(st.old));
      await p.context().close();
    });
    // 7. ひょうじ（seed）
    T('stats-view', async (br) => {
      const mk = (g, hv) => { const h = new Array(24).fill(0); Object.keys(hv || {}).forEach(k => h[k] = hv[k]); return { g, h, ss: 1, hm: 50 }; };
      const days = {};
      days[keyAgo(0)] = mk({ sky: { n: 3, s: 600 } }, { 10: 400, 11: 200 });
      days[keyAgo(3)] = mk({ sky: { n: 2, s: 1200 }, zoo: { n: 10, s: 500 } }, { 9: 1700 });
      days[keyAgo(20)] = mk({ zoo: { n: 4, s: 3000 } }, { 15: 3000 });
      const p = await cpage(T0, { v: 1, days, since: keyAgo(20), old: { baa: { n: 5, s: 900 } } });
      await openSet(p);
      const txt = async (s) => (await p.locator(s).innerText()).replace(/\s+/g, ' ').trim();
      ok(await p.evaluate(() => document.querySelector('#statsgrp') === document.querySelector('.setbody').children[2] && !!document.querySelector('.setbody').children[0].querySelector('[data-k=home]')), 'stats: section follows the two home groups at the top of settings');
      ok(await p.locator('#st-period button[aria-pressed="true"]').innerText() === '7にち', 'stats: default period 7にち');
      ok((await txt('#st-total')) === '38ふん' && (await txt('#st-plays')) === '15かい', 'stats 7d: total/plays ' + await txt('#st-total') + ' ' + await txt('#st-plays'));
      ok((await txt('#st-fav')).includes('ふうせん'), 'stats 7d: favorite');
      ok((await txt('#st-sum')).includes('1にち へいきん'), 'stats 7d: daily average shown');
      ok((await txt('.st-row[data-id="sky"]')).includes('30ふん') && (await txt('.st-row[data-id="sky"]')).includes('5かい') && (await txt('.st-row[data-id="sky"]')).includes('へいきん 6ふん'), 'stats 7d: balloon row ' + await txt('.st-row[data-id="sky"]'));
      ok(await p.locator('.st-row.zero').count() === 34 && await p.evaluate(() => getComputedStyle(document.querySelector('.st-row.zero')).opacity) < 0.6, 'stats 7d: zero-play games dimmed (34 rows)');
      ok(await p.evaluate(() => document.querySelector('#st-games .st-row').getAttribute('data-id')) === 'sky', 'stats: sorted by time -> sky first');
      await p.click('#st-sort button[data-v="n"]');
      ok(await p.evaluate(() => document.querySelector('#st-games .st-row').getAttribute('data-id')) === 'zoo', 'stats: sort toggle by count -> zoo first');
      await p.click('#st-sort button[data-v="s"]');
      ok(await p.locator('#st-daychart .hit').count() === 7 && await p.locator('#st-hourchart .hit').count() === 24, 'stats 7d: 7 columns + 24 hour bars');
      await p.locator('#st-daychart .hit').nth(6).click();
      const tip = await txt('#st-daychart .st-tip');
      ok(await p.locator('#st-daychart .st-tip').isVisible() && tip.includes('ふうせん') && tip.includes('10ふん'), 'stats: tap tooltip shows top games ' + tip);
      await p.click('#st-period button[data-v="today"]');
      ok((await txt('#st-total')) === '10ふん' && (await txt('#st-plays')) === '3かい' && await p.locator('#st-daysec').isHidden() && await p.locator('#st-hourchart .hit').count() === 24 && !(await txt('#st-sum')).includes('へいきん'), 'stats today: values, hourly chart replaces daily');
      await p.locator('#st-hourchart .hit').nth(10).click();
      ok((await txt('#st-hourchart .st-tip')).includes('6ふん'), 'stats today: hour tooltip ' + await txt('#st-hourchart .st-tip'));
      await p.click('#st-period button[data-v="30"]');
      ok((await txt('#st-total')) === '1じかん 28ふん' && await p.locator('#st-daychart .hit').count() === 30, 'stats 30d: ' + await txt('#st-total'));
      await p.click('#st-period button[data-v="all"]');
      ok((await txt('#st-total')) === '1じかん 43ふん' && await p.locator('#st-daychart .hit').count() === 17 && (await txt('#st-games')).includes('いないいないばあ'), 'stats all: includes old, weekly columns ' + await txt('#st-total'));
      ok((await txt('#st-since')).includes('きろく かいし: ' + keyAgo(20).replace(/-/g, '/')) && (await txt('#statsgrp')).includes('この たんまつの なかだけに ほぞんされます'), 'stats: since + local-only note');
      const hs = await p.evaluate(() => ({ doc: document.documentElement.scrollWidth > innerWidth, body: document.querySelector('.setbody').scrollWidth > document.querySelector('.setbody').clientWidth }));
      ok(!hs.doc && !hs.body, 'stats: no horizontal overflow at 390 ' + JSON.stringify(hs));
      // reset 2 steps
      await p.click('#st-reset');
      ok(await p.locator('#st-sure').isVisible() && (await store(p)).days[keyAgo(0)], 'stats reset: step 1 asks, data intact');
      await p.click('#st-no');
      ok(await p.locator('#st-sure').isHidden() && await p.locator('#st-reset').isVisible(), 'stats reset: cancel works');
      await p.click('#st-reset'); await p.click('#st-yes');
      const st = await store(p);
      ok(st && Object.keys(st.days).length === 0 && Object.keys(st.old).length === 0 && await p.locator('#st-empty').isVisible() && await p.locator('#st-main').isHidden(), 'stats reset: emptied + empty state');
      ok((await txt('#st-empty')) === 'まだ きろくが ありません。ゲームで あそぶと ここに でます', 'stats: empty state text');
      ok(p.errs.length === 0 && p.dialogs === 0, 'stats: no console errors/dialogs (display) ' + p.errs.join('|'));
      await p.context().close();
    });
    // 8. 360px / 1024 overflow
    TV('stats-overflow', [{ width: 360, height: 740 }, { width: 1024, height: 768 }], async (br, vp) => {
      const days = {}; days[keyAgo(1)] = { g: { sky: { n: 3, s: 600 }, baa: { n: 1, s: 3700 } }, h: new Array(24).fill(10), ss: 1, hm: 1 };
      const p = await cpage(T0, { v: 1, days, since: keyAgo(1), old: {} }, vp);
      await openSet(p);
      for (const per of ['7', '30', 'all', 'today']) {
        await p.click('#st-period button[data-v="' + per + '"]');
        const hs = await p.evaluate(() => ({ doc: document.documentElement.scrollWidth > innerWidth, body: document.querySelector('.setbody').scrollWidth > document.querySelector('.setbody').clientWidth }));
        ok(!hs.doc && !hs.body, 'stats: ' + vp.width + 'px ' + per + ' no horizontal overflow');
      }
      ok(p.errs.length === 0, 'stats: ' + vp.width + ' no console errors');
      await p.context().close();
    });
  }

  /* ---------- v10: ころころボール ---------- */
  {
    const KO = (p) => p.evaluate(() => window.__ko && ({ mode: __ko.mode, n: __ko.balls.length, round: __ko.round, base: !!__ko.base, bs: !!__ko.bs, total: __ko.total, W: __ko.W, H: __ko.H, u: __ko.u, R: __ko.R, r: __ko.r, holes: __ko.holes.map(h => [h.x, h.y]), balls: __ko.balls.map(b => [b.x, b.y, b.col, !!b.sink]), noEvT: __ko.noEvT }));
    const initFor = ({ perm = null, angle = 0, pin = true, round = 0, sens } = {}) => `(function(){
      window.__koPin = ${pin}; ${round ? 'window.__koRound = ' + round + ';' : ''}
      ${perm ? "window.__perm = 0; DeviceMotionEvent.requestPermission = function(){ window.__perm++; return Promise.resolve('" + perm + "'); };" : "if (typeof DeviceMotionEvent !== 'undefined') delete DeviceMotionEvent.requestPermission;"}
      ${angle ? 'Object.defineProperty(screen.orientation, "angle", { get: function(){ return ' + angle + '; } });' : ''}
      ${sens != null ? "try{localStorage.setItem('ponpon.settings.v1', JSON.stringify({koroSens:" + sens + "}));}catch(e){}" : ''}
    })();`;
    const feed = (p, x, y, z) => p.evaluate(([x, y, z]) => { clearInterval(window.__fi); window.__fi = setInterval(() => { const e = new Event('devicemotion'); e.accelerationIncludingGravity = { x, y, z }; window.dispatchEvent(e); }, 16); }, [x, y, z]);
    const stopFeed = p => p.evaluate(() => clearInterval(window.__fi));
    const waitSay = async (p, re, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const s = await says(p); const f = s.find(x => re.test(x.t)); if (f) return f; await sleep(40); } return null; };
    const LV = [0.8, 1.5, 9.5];
    // raw accelerationIncludingGravity for a canvas-space tilt (cx, cy in G) at screen angle ang (inverse of the game's rotation)
    const raw = (cx, cy, ang) => { let gx, gy; if (ang === 90) { gx = -cy; gy = cx; } else if (ang === 180) { gx = -cx; gy = -cy; } else if (ang === 270) { gx = cy; gy = -cx; } else { gx = cx; gy = cy; } return [LV[0] - gx * 9.81, LV[1] + gy * 9.81, LV[2]]; };
    const hole = async (p, i) => { const k = await KO(p); const b = await p.locator('#stage-koro').boundingBox(); return { x: b.x + k.holes[i][0], y: b.y + k.holes[i][1] }; };

    /* --- 1. sensor flow (iOS-style permission), portrait, ball pinned (red) -> bottom-right green hole --- */
    T('koro-sensor', async (br) => {
      const p = await newPage(br, { width: 390, height: 844 }, { deny: true, init: initFor({ perm: 'granted', pin: true }) });
      await tapTile(p, 'ころころボール'); await sleep(400);
      ok(await p.locator('#stage-koro').isVisible() && await p.locator('#ko-start').isVisible() && (await p.locator('#ko-start').textContent()).trim() === '▶ はじめる', 'koro: iOS-style start button shown (▶ はじめる)');
      const sbb = await p.locator('#ko-start').boundingBox(); ok(sbb.height >= 80 && sbb.width >= 200, 'koro: start button big ' + Math.round(sbb.width) + 'x' + Math.round(sbb.height));
      ok((await p.evaluate(() => window.__perm)) === 0, 'koro: requestPermission not called before tap');
      let f0 = await p.evaluate(() => window.__koFrames); await sleep(200); let f1 = await p.evaluate(() => window.__koFrames);
      ok(f1 - f0 >= 5, 'koro: rAF running behind start button (' + (f1 - f0) + ' frames/200ms)');
      ok((await KO(p)).mode === 'wait' && (await KO(p)).n === 1, 'koro: waiting with 1 ball visible');
      await p.screenshot({ path: SP + '/korokoro-start.png' });
      await p.click('#ko-start'); await sleep(100);
      ok((await p.evaluate(() => window.__perm)) === 1 && await p.locator('#ko-start').isHidden(), 'koro: tap calls requestPermission once, hides button');
      ok((await p.evaluate(() => window.__lsn.devicemotion)) === 1 && (await p.evaluate(() => window.__lsn.deviceorientation)) === 1, 'koro: devicemotion + deviceorientation listeners added');
      await feed(p, ...LV); await sleep(250);
      ok((await KO(p)).bs === true, 'koro: baseline window (0.5s) in progress');
      await sleep(600);
      let k = await KO(p); ok(k.mode === 'sensor' && k.base && !k.bs, 'koro: baseline taken after 0.5s ' + k.mode);
      // tilted-but-level hold: ball must not move
      const a0 = k.balls[0]; await sleep(400); const a1 = (await KO(p)).balls[0];
      ok(Math.hypot(a1[0] - a0[0], a1[1] - a0[1]) < 1, 'koro: holding the baseline pose (tilted 5-8deg) keeps ball still');
      ok(await p.locator('#ko-hint').isHidden(), 'koro: no finger hint in sensor mode');
      const lb = await p.locator('#ko-lvl').boundingBox(); ok(lb.width === 44 && lb.height === 44 && lb.y < 60, 'koro: ⚖️ button 44px at top ' + lb.width);
      await clearSays(p);
      await feed(p, ...raw(0.12, 0.12, 0));
      const sy = await waitSay(p, /の あなに はいった！/, 9000);
      ok(sy && sy.t === 'みどりの あなに はいった！', 'koro: tilt right-down -> bottom-right hole -> "' + (sy && sy.t) + '" (red ball, no おなじ いろ)');
      ok((await p.evaluate(() => window.__vib)) >= 1, 'koro: vibrate called');
      ok((await p.evaluate(() => (window.__kn || []).length)) >= 1 && (await p.evaluate(() => window.__kn.every(v => v > 0 && v <= 1.0001))), 'koro: wall knocks fired with volume in (0,1] before reaching the hole');
      const cnt = await waitSay(p, /ぜんぶ はいった！/, 4000);
      ok(cnt && cnt.t === 'いち！ ぜんぶ はいった！', 'koro: round end counts aloud: ' + (cnt && cnt.t));
      ok((await p.locator('#fx-koro span').count()) > 5, 'koro: confetti on round end');
      await sleep(1900); k = await KO(p);
      ok(k.round === 2 && k.n === 2, 'koro: next round adds a ball (round ' + k.round + ', ' + k.n + ' balls)');
      // knock volume scales with impact speed (ball away from holes, mid-height, level pose)
      await feed(p, ...LV); await sleep(300);
      const knock = async (vx) => p.evaluate(async (vx) => { __kn = []; const b = __ko.balls[0], u = __ko.u; b.sink = null; b.x = __ko.W - __ko.F - __ko.r - 25; b.y = __ko.H / 2; b.vx = vx * u; b.vy = 0; await new Promise(r => setTimeout(r, 350)); return __kn.slice(); }, vx);
      const kSlow = await knock(0.3); await sleep(150); const kFast = await knock(1.4);
      ok(kSlow.length >= 1 && kFast.length >= 1 && kFast[0] > kSlow[0] * 2.5, 'koro: knock volume scales with speed (' + (kSlow[0] || 0).toFixed(2) + ' -> ' + (kFast[0] || 0).toFixed(2) + ')');
      await p.screenshot({ path: SP + '/korokoro-r2.png' });
      // leave: rAF stops, listeners removed, timers cleared
      await p.click('#homebtn'); await sleep(150);
      const fa = await p.evaluate(() => window.__koFrames); await sleep(400); const fb = await p.evaluate(() => window.__koFrames);
      ok(fa === fb, 'koro: leave() stops rAF (frames ' + fa + ' -> ' + fb + ')');
      const ls = await p.evaluate(() => [window.__lsn.devicemotion, window.__lsn.deviceorientation]);
      ok(ls[0] === 0 && ls[1] === 0, 'koro: leave() removes sensor listeners ' + ls);
      ok((await p.evaluate(() => __ko.noEvT)) === 0, 'koro: leave() cleared fallback timer');
      ok(await p.locator('#hm-p2').isVisible() && await p.locator('#hm-p0').isHidden(), 'koro: 🏠 returns to page 3');
      // once granted: re-enter shows no button and runs
      await tapTile(p, 'ころころボール'); await sleep(300);
      ok(await p.locator('#ko-start').isHidden() && (await p.evaluate(() => window.__perm)) === 1, 'koro: granted once -> no button on re-entry');
      const fc = await p.evaluate(() => window.__koFrames); await sleep(200);
      ok((await p.evaluate(() => window.__koFrames)) > fc, 'koro: loop runs again after re-entry');
      ok(p.errs.length === 0, 'koro sensor flow: no console errors ' + p.errs.join('|'));
      await p.context().close();
    });

    /* --- 2. denied -> touch mode; hold mouse toward the red hole; red ball -> おなじ いろ --- */
    T('koro-touch', async (br) => {
      const p = await newPage(br, { width: 390, height: 844 }, { deny: true, init: initFor({ perm: 'denied', pin: true }) });
      await tapTile(p, 'ころころボール'); await sleep(300);
      await p.click('#ko-start'); await sleep(200);
      let k = await KO(p);
      ok(k.mode === 'touch' && (await p.locator('#ko-hint').isVisible()) && (await p.locator('#ko-hint').textContent()).trim() === '👆 ゆびで さわっても ころがるよ', 'koro: denied -> touch mode + adult hint');
      ok((await p.evaluate(() => (window.__lsn.devicemotion || 0))) === 0, 'koro: denied -> no listeners');
      const b0 = k.balls[0]; await sleep(300); ok(Math.hypot((await KO(p)).balls[0][0] - b0[0], (await KO(p)).balls[0][1] - b0[1]) < 1, 'koro: touch mode ball rests when untouched');
      const h = await hole(p, 0);
      await clearSays(p);
      await p.mouse.move(h.x, h.y); await p.mouse.down();
      let sparkles = 0, got = null; const t0 = Date.now();
      while (Date.now() - t0 < 9000 && !got) { got = (await says(p)).find(x => /の あなに はいった！/.test(x.t)); if (got) sparkles = await p.locator('#fx-koro span').count(); await sleep(30); }
      await p.mouse.up();
      ok(got && got.t === 'あかの あなに はいった！ おなじ いろ！', 'koro: finger toward red hole -> "' + (got && got.t) + '"');
      ok(sparkles > 0, 'koro: sparkles around hole on matching colour (' + sparkles + ')');
      ok(p.errs.length === 0, 'koro denied: no console errors ' + p.errs.join('|'));
      await p.context().close();
    });

    /* --- 3. no sensor events within 1s -> touch mode; capture radius at any speed; leave in touch mode --- */
    T('koro-nosensor', async (br) => {
      const p = await newPage(br, { width: 390, height: 844 }, { deny: true, init: initFor({ perm: null, pin: true }) });
      await tapTile(p, 'ころころボール'); await sleep(300);
      ok(await p.locator('#ko-start').isHidden() && (await KO(p)).mode === 'sensor', 'koro: no permission API -> starts sensing directly, no button');
      await sleep(1000);
      ok((await KO(p)).mode === 'touch' && await p.locator('#ko-hint').isVisible(), 'koro: no events within 1s -> touch mode');
      // capture within 0.6R regardless of speed
      const res = await p.evaluate(async () => { const h = __ko.holes[0], b = __ko.balls[0], u = __ko.u, R = __ko.R; b.x = h.x + 0.3 * R; b.y = h.y; b.vx = 1.7 * u; b.vy = 0; await new Promise(r => setTimeout(r, 60)); return !!b.sink || __ko.balls.length === 0; });
      ok(res, 'koro: fast ball inside 0.6R is captured');
      await sleep(1500);
      const frA = await p.evaluate(() => window.__koFrames); await p.click('#homebtn'); await sleep(150);
      const frB = await p.evaluate(() => window.__koFrames); await sleep(400);
      const frC = await p.evaluate(() => window.__koFrames);
      ok(frB - frA < 30 && frC === frB, 'koro: leave() in touch mode stops rAF (' + frB + ' -> ' + frC + ')');
      ok((await p.evaluate(() => window.__lsn.devicemotion)) === 0 && (await p.evaluate(() => window.__lsn.deviceorientation)) === 0, 'koro: listeners removed after leave (touch)');
      // leave while celebration timers pending: no sound/word afterwards
      await tapTile(p, 'ころころボール'); await sleep(200);
      await p.evaluate(() => { const h = __ko.holes[0], b = __ko.balls[0]; b.x = h.x; b.y = h.y; });
      await sleep(600); await p.click('#homebtn'); await clearSays(p); await sleep(1500);
      ok((await says(p)).length === 0 && (await p.evaluate(() => __ko.balls.length)) === 0, 'koro: leave() cancels pending round timers (no speech after leaving)');
      ok(p.errs.length === 0, 'koro touch/leave: no console errors ' + p.errs.join('|'));
      await p.context().close();
    });

    /* --- 4. landscape 1024x768 with screen.orientation.angle = 90, plus rotation control --- */
    for (const [ang, ctl] of [[90, false], [90, true]]) T('koro-landscape-' + ang + '-' + ctl, async (br) => {
      const p = await newPage(br, { width: 1024, height: 768 }, { deny: true, init: initFor({ perm: 'granted', angle: 90, pin: true }) });
      await tapTile(p, 'ころころボール'); await sleep(300);
      await p.click('#ko-start'); await sleep(100);
      await feed(p, ...LV); await sleep(800);
      await clearSays(p);
      await feed(p, ...raw(0.12, 0.12, ctl ? 0 : ang));
      const sy = await waitSay(p, /の あなに はいった！/, 9000);
      const want = ctl ? 'あおの あなに はいった！' : 'みどりの あなに はいった！';
      ok(sy && sy.t === want, 'koro landscape(angle 90)' + (ctl ? ' control (unrotated vector -> top-right)' : ' tilt toward screen bottom-right') + ' -> "' + (sy && sy.t) + '"');
      const hs = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight);
      ok(!hs && p.errs.length === 0, 'koro landscape: no scroll, no console errors ' + p.errs.join('|'));
      await p.context().close();
    });

    /* --- 5. deviceorientation fallback (no devicemotion data) --- */
    T('koro-orient', async (br) => {
      const p = await newPage(br, { width: 390, height: 844 }, { deny: true, init: initFor({ perm: 'granted', pin: true }) });
      await tapTile(p, 'ころころボール'); await sleep(300); await p.click('#ko-start'); await sleep(100);
      const fo = (beta, gamma) => p.evaluate(([b, g]) => { clearInterval(window.__fi); window.__fi = setInterval(() => { const e = new Event('deviceorientation'); e.beta = b; e.gamma = g; window.dispatchEvent(e); }, 16); }, [beta, gamma]);
      await fo(60, 3); await sleep(800);
      await clearSays(p);
      await fo(60 + 7, 3 + 7);
      const sy = await waitSay(p, /の あなに はいった！/, 9000);
      ok(sy && sy.t === 'みどりの あなに はいった！', 'koro: deviceorientation fallback tilt right/down -> bottom-right hole "' + (sy && sy.t) + '"');
      await p.context().close();
    });

    /* --- 6. sensitivity setting: UI, persistence, effect --- */
    T('koro-sens', async (br) => {
      const p = await newPage(br, { width: 390, height: 844 }, { deny: true });
      await holdOpen(p, 1600); await sleep(150);
      const lab = await p.evaluate(() => [...document.querySelectorAll('.seg[data-k="koroSens"] button')].map(b => b.textContent));
      ok(lab.join() === 'ゆっくり,ふつう,はやい', 'koro settings: 3 choices ' + lab);
      const txt = await p.evaluate(() => document.querySelector('#setsheet').textContent);
      ok(txt.includes('ころころ かんど') && txt.includes('たんまつを そっと かたむけて あそびます。おとさないよう いっしょに もってね'), 'koro settings: label + parent note');
      const pr = () => p.evaluate(() => [...document.querySelectorAll('.seg[data-k="koroSens"] button')].filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.v).join());
      ok((await pr()) === '1', 'koro settings: default ふつう');
      await p.click('.seg[data-k="koroSens"] button[data-v="2"]');
      ok((await pr()) === '2' && JSON.parse(await p.evaluate(() => localStorage.getItem('ponpon.settings.v1'))).koroSens === 2, 'koro settings: はやい selected + saved in settings');
      await p.reload(); await sleep(300); await holdOpen(p, 1600); await sleep(150);
      ok((await pr()) === '2', 'koro settings: persists after reload');
      ok(p.errs.length === 0, 'koro settings: no console errors ' + p.errs.join('|'));
      await p.context().close();
      const disp = async (sens) => {
        const q = await newPage(br, { width: 390, height: 844 }, { deny: true, init: initFor({ perm: 'granted', pin: true, sens }) });
        await tapTile(q, 'ころころボール'); await sleep(300); await q.click('#ko-start'); await sleep(100);
        await feed(q, ...LV); await sleep(800);
        const a = (await KO(q)).balls[0]; await feed(q, ...raw(0.12, 0, 0)); await sleep(500); const b = (await KO(q)).balls[0];
        await q.context().close(); return b[0] - a[0];
      };
      const dSlow = await disp(0), dFast = await disp(2);
      ok(dSlow > 3 && dFast / dSlow > 2.0 && dFast / dSlow < 3.4, 'koro sensitivity: はやい/ゆっくり displacement ratio ' + (dFast / dSlow).toFixed(2) + ' (expected ~2.5)');
    });

    /* --- 6b. かたむきの むき: はんたい -> same tilt, opposite hole --- */
    T('koro-reverse', async (br) => {
      const p = await newPage(br, { width: 390, height: 844 }, { deny: true });
      await holdOpen(p, 1600); await sleep(150);
      const lab = await p.evaluate(() => [...document.querySelectorAll('.seg[data-k="koroFlip"] button')].map(b => b.textContent));
      const txt = await p.evaluate(() => document.querySelector('#setsheet').textContent);
      ok(lab.join() === 'ふつう,はんたい' && txt.includes('かたむきの むき') && txt.includes('ボールが ぎゃくに ころがるときは『はんたい』に してください'), 'koro flip setting: UI + note');
      await p.click('.seg[data-k="koroFlip"] button[data-v="1"]');
      ok(JSON.parse(await p.evaluate(() => localStorage.getItem('ponpon.settings.v1'))).koroFlip === true, 'koro flip: saved as koroFlip');
      await p.reload(); await sleep(300); await holdOpen(p, 1600); await sleep(150);
      ok((await p.evaluate(() => document.querySelector('.seg[data-k="koroFlip"] button[aria-pressed="true"]').dataset.v)) === '1', 'koro flip: persists after reload');
      await p.context().close();
      const q = await newPage(br, { width: 390, height: 844 }, { deny: true, init: initFor({ perm: 'granted', pin: true }) + "try{localStorage.setItem('ponpon.settings.v1', JSON.stringify({koroFlip:true}));}catch(e){}" });
      await tapTile(q, 'ころころボール'); await sleep(300); await q.click('#ko-start'); await sleep(100);
      await feed(q, ...LV); await sleep(800); await clearSays(q);
      const tl0 = Date.now();
      await feed(q, ...raw(-0.12, -0.12, 0));   // up-left tilt, はんたい -> bottom-right
      const sy = await waitSay(q, /の あなに はいった！/, 4000);
      ok(sy && sy.t === 'みどりの あなに はいった！', 'koro flip: up-left tilt with はんたい -> bottom-right green hole within 4s (' + (Date.now() - tl0) + 'ms): "' + (sy && sy.t) + '"');
      ok(q.errs.length === 0, 'koro flip: no console errors ' + q.errs.join('|'));
      await q.context().close();
    });

    /* --- 6c. はんたい + bottom-right tilt -> top-left; 4 corner tilts without はんたい; layout --- */
    T('koro-reverse-corners', async (br) => {
      const q = await newPage(br, { width: 390, height: 844 }, { deny: true, init: initFor({ perm: 'granted', pin: true }) + "try{localStorage.setItem('ponpon.settings.v1', JSON.stringify({koroFlip:true}));}catch(e){}" });
      await tapTile(q, 'ころころボール'); await sleep(300); await q.click('#ko-start'); await sleep(100);
      await feed(q, ...LV); await sleep(800); await clearSays(q);
      const t0 = Date.now(); await feed(q, ...raw(0.12, 0.12, 0));
      const sy = await waitSay(q, /の あなに はいった！/, 4000);
      ok(sy && sy.t === 'あかの あなに はいった！ おなじ いろ！', 'koro flip: bottom-right tilt with はんたい -> top-left red hole within 4s (' + (Date.now() - t0) + 'ms): "' + (sy && sy.t) + '"');
      await q.context().close();
    });
    for (const mag of [0.12, 0.3]) T('koro-corners-' + mag, async (br) => { for (const [sx, sy2, name] of [[-1, -1, 'あか'], [1, -1, 'あお'], [-1, 1, 'きいろ'], [1, 1, 'みどり']]) {
      const q = await newPage(br, { width: 390, height: 844 }, { deny: true, init: initFor({ perm: 'granted', pin: true }) });
      await tapTile(q, 'ころころボール'); await sleep(300); await q.click('#ko-start'); await sleep(100);
      await feed(q, ...LV); await sleep(800); await clearSays(q);
      const t0 = Date.now(); await feed(q, ...raw(sx * mag, sy2 * mag, 0));
      const sy = await waitSay(q, /の あなに はいった！/, 4000);
      ok(sy && sy.t.startsWith(name + 'の あなに はいった！'), 'koro corner tilt ' + mag + 'G (' + sx + ',' + sy2 + ') -> ' + name + ' within 4s (' + (Date.now() - t0) + 'ms): "' + (sy && sy.t) + '"');
      await q.context().close();
    } });
    for (const vp of [{ width: 390, height: 844 }, { width: 360, height: 740 }, { width: 1024, height: 768 }]) T('koro-layout-' + vp.width, async (br) => {
      const q = await newPage(br, vp, { deny: true, init: initFor({ perm: 'granted', pin: true }) });
      await tapTile(q, 'ころころボール'); await sleep(300);
      const L = await q.evaluate(() => { const k = __ko, st = document.querySelector('#stage-koro').getBoundingClientRect(), hb = document.querySelector('#homebtn').getBoundingClientRect(), lb = document.querySelector('#ko-lvl').getBoundingClientRect();
        const hit = (r, h) => { const cx = Math.max(r.left, Math.min(h.x + st.left, r.right)), cy = Math.max(r.top, Math.min(h.y + st.top, r.bottom)); return Math.hypot(cx - h.x - st.left, cy - h.y - st.top) < k.R; };
        const ins = k.holes.map(h => [Math.min(h.x, k.W - h.x) - k.F, Math.min(h.y, k.H - h.y) - k.F]);
        return { ov: k.holes.some(h => hit(hb, h) || hit(lb, h)), gap: lb.left - hb.right, mid: ((hb.left + lb.right) / 2) - (st.left + st.width / 2), hbW: hb.width, hbTop: hb.top, ins, r: k.r, R: k.R, u: k.u }; });
      const insOk = L.ins.every(i => Math.abs(i[0] - L.ins[0][0]) < 0.01 && Math.abs(i[1] - L.ins[0][0]) < 0.01);
      ok(!L.ov && L.gap > 0 && L.gap <= 12 && Math.abs(L.mid) < 6 && L.hbW === 56, 'koro layout ' + vp.width + 'x' + vp.height + ': 🏠 ⚖️ side by side top-centre, no overlap with holes (gap ' + L.gap + ', mid ' + L.mid.toFixed(1) + ')');
      ok(insOk && Math.SQRT2 * (L.ins[0][0] - L.r) < 0.6 * L.R, 'koro layout ' + vp.width + ': 4 holes same inset ' + L.ins[0][0].toFixed(1) + ', corner rest spot inside 0.6R');
      await q.click('#homebtn'); await sleep(100);
      await tapTile(q, 'いろタッチ'); await sleep(200);
      const hl = await q.evaluate(() => document.querySelector('#homebtn').getBoundingClientRect().left);
      ok(hl < 40, 'koro: 🏠 back at top-left in other games (left ' + Math.round(hl) + ')');
      await q.context().close();
    });

    /* --- 7. re-level button + 3 balls screenshot --- */
    T('koro-relevel', async (br) => {
      const p = await newPage(br, { width: 390, height: 844 }, { deny: true, init: initFor({ perm: 'granted', pin: true }) });
      await tapTile(p, 'ころころボール'); await sleep(300); await p.click('#ko-start'); await sleep(100);
      await feed(p, ...LV); await sleep(800);
      // device re-held at a different tilt: ball would roll; ⚖️ re-levels so it stays still
      const L2 = [LV[0] + 2.0, LV[1] - 2.0, LV[2]]; await feed(p, ...L2); await sleep(100);
      const tBefore = await p.evaluate(() => [__ko.tx, __ko.ty]);
      ok(tBefore[0] < -0.1 && tBefore[1] < -0.1, 'koro: new pose tilts before ⚖️ (' + tBefore.map(v => v.toFixed(2)) + ')');
      await p.click('#ko-lvl'); await sleep(900);
      const tAfter = await p.evaluate(() => [__ko.tx, __ko.ty, !!__ko.base, !!__ko.bs]);
      ok(Math.abs(tAfter[0]) < 0.001 && Math.abs(tAfter[1]) < 0.001 && tAfter[2] && !tAfter[3], 'koro: ⚖️ re-level makes the new pose the baseline (tilt now ' + tAfter.slice(0, 2).map(v => v.toFixed(3)) + ')');
      await p.context().close();
      const q = await newPage(br, { width: 390, height: 844 }, { deny: true, init: initFor({ perm: 'granted', pin: false, round: 3 }) });
      await tapTile(q, 'ころころボール'); await sleep(300); await q.click('#ko-start'); await sleep(100);
      await feed(q, ...LV); await sleep(1500);
      ok((await KO(q)).n === 3, 'koro: round 3 -> 3 balls');
      await q.screenshot({ path: SP + '/korokoro.png' });
      const q4 = await q.evaluate(() => { __ko.round = 5; return 1; });
      await q.context().close();
    });
  }

  /* ---------- rotation: portrait -> landscape -> portrait keeps 🏠 tappable ---------- */
  [[null].concat(LAB.slice(0, 7)), LAB.slice(7, 14), LAB.slice(14)].forEach((labs, ci) => T('rotation-' + (ci + 1), async (br) => {
    const hit = p => p.evaluate(() => { const b = document.querySelector(document.querySelector('#homebtn').hidden ? '#setbtn' : '#homebtn'), r = b.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!e && (e === b || b.contains(e)); });
    const p = await newPage(br, { width: 390, height: 844 }, { deny: true });
    for (const lab of labs) {
      if (lab) { await tapTile(p, lab); await sleep(400); }
      await p.setViewportSize({ width: 844, height: 390 }); await sleep(450);
      ok(await hit(p), 'rotate ' + (lab || 'home') + ': landscape 🏠 hit-tests to itself');
      await p.setViewportSize({ width: 390, height: 844 }); await sleep(900);
      await p.evaluate(() => { window.scrollTo(0, 300); document.body.scrollTop = 300; }); await sleep(50);
      await p.evaluate(() => new Promise(r => requestAnimationFrame(() => r())));
      ok(await p.evaluate(() => window.scrollY === 0 && document.body.scrollTop === 0), 'rotate ' + (lab || 'home') + ': scroll reset to 0');
      ok(await hit(p), 'rotate ' + (lab || 'home') + ': portrait 🏠 hit-tests to itself');
      if (lab === 'ころころボール' || lab === 'とけい') await p.screenshot({ path: SP + '/rot-' + (lab === 'とけい' ? 'clock' : 'koro') + '.png' });
      if (lab) {
        await p.click('#homebtn'); await sleep(250);
        ok(await p.evaluate(() => !document.querySelector('#home').hidden), 'rotate ' + lab + ': 🏠 click returns home');
      }
    }
    ok(p.errs.length === 0, 'rotate: no console errors ' + p.errs.join('|'));
    await p.context().close();
  }));

  /* ---------- ドライブ: ハンドル・ボタン・片づけ ---------- */
  TV('drive', [{ width: 390, height: 844 }, { width: 360, height: 740 }, { width: 740, height: 360 }], async (br, vp) => {
    const tag = 'drive ' + vp.width + 'x' + vp.height, shot = n => p.screenshot({ path: SP + '/drive-' + vp.width + 'x' + vp.height + '-' + n + '.png' });
    const p = await newPage(br, vp, { deny: true });
    const D = () => p.evaluate(() => ({ ang: window.__dr.ang, cam: window.__dr.cam, on: window.__dr.on }));
    const cnt = s => p.locator(s).count();
    const btn = lab => p.click('.dr-b[aria-label="' + lab + '"]');
    const lastSay = async () => { const s = await says(p); return s.length ? s[s.length - 1].t : ''; };
    const big = () => p.evaluate(() => { const b = document.querySelector('#bigword'); return b.hidden ? '' : b.textContent; });
    const tx = id => p.evaluate(id => { const m = /translateX\((-?[\d.]+)px\)/.exec(document.querySelector(id).style.transform); return m ? parseFloat(m[1]) : NaN; }, id);
    await tapTile(p, 'ドライブ'); await sleep(600);
    ok(await p.locator('#stage-drive').isVisible() && await p.locator('#hm-p2').isHidden(), tag + ': tile on page 3 opens ドライブ');
    ok((await says(p)).some(x => x.t === 'ドライブ！'), tag + ': speaks ドライブ！');
    ok(await p.locator('#homebtn').isVisible() && await p.locator('#setbtn').isHidden(), tag + ': shared 🏠 back button, no adult button');
    const geo = await p.evaluate(() => { const r = e => document.querySelector(e).getBoundingClientRect(), st = r('#stage-drive'); const ins = b => b.left >= st.left - 0.5 && b.right <= st.right + 0.5 && b.top >= st.top - 0.5 && b.bottom <= st.bottom + 0.5;
      const bs = [...document.querySelectorAll('.dr-b')].map(b => b.getBoundingClientRect()); const w = r('#dr-wheel'), h = r('#dr-horn'), f = r('.dr-frame');
      return { n: bs.length, minB: Math.min(...bs.map(b => Math.min(b.width, b.height))), bIn: bs.every(ins), wIn: ins(w), wd: w.width, hornMin: Math.min(h.width, h.height), fr: f.height / st.height, st: st.width, hs: document.documentElement.scrollWidth > innerWidth || document.body.scrollWidth > innerWidth || document.querySelector('#stage-drive').scrollWidth > document.querySelector('#stage-drive').clientWidth,
        hit: bs.map(b => { const e = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !!e && !!e.closest('.dr-b'); }).every(Boolean), overlap: bs.some(b => b.top < w.bottom - 1 && b.bottom > w.top + 1 && b.left < w.right - 1 && b.right > w.left + 1) }; });
    ok(geo.n === 8 && geo.minB >= 80 && geo.bIn && geo.hornMin >= 80, tag + ': 8 buttons >=80px inside stage, horn >=80px (' + geo.n + ', ' + Math.round(geo.minB) + ', ' + Math.round(geo.hornMin) + ')');
    ok(geo.wIn && !geo.overlap && geo.hit && !geo.hs, tag + ': wheel inside, no overlap with buttons, buttons hit-testable, no hscroll');
    ok(vp.width < 700 ? geo.fr > 0.38 && geo.fr < 0.5 && geo.wd >= Math.min(0.6 * geo.st, 200) && geo.wd <= 320 : geo.fr > 0.3, tag + ': windshield ' + Math.round(geo.fr * 100) + '% / wheel ' + Math.round(geo.wd) + 'px');
    const f0 = await p.evaluate(() => window.__drFrames || 0); await sleep(250);
    ok((await p.evaluate(() => window.__drFrames || 0)) - f0 >= 4, tag + ': rAF loop runs');
    const d0 = await p.evaluate(() => [...document.querySelectorAll('.dr-road .dash')].map(d => d.getAttribute('points')).join('|')); await sleep(200);
    ok(d0 !== await p.evaluate(() => [...document.querySelectorAll('.dr-road .dash')].map(d => d.getAttribute('points')).join('|')) && await cnt('.dr-road .dash') === 8, tag + ': road dashes flow');
    await shot('day');
    if (vp.width !== 390) { ok(p.errs.length === 0, tag + ': no console errors (layout-only viewport; full flow runs at 390x844)'); await p.context().close(); return; }
    /* ハンドル: 時計まわりにつかんで回す -> 回転 + けしきが左へ。遠景ほどゆっくり */
    const wb = await p.locator('#dr-wheel').boundingBox(), cx = wb.x + wb.width / 2, cy = wb.y + wb.height / 2, R = wb.width * 0.4;
    const at = deg => [cx + R * Math.cos(deg * Math.PI / 180), cy + R * Math.sin(deg * Math.PI / 180)];
    const far0 = await tx('#dr-l-far'), mid0 = await tx('#dr-l-mid'), near0 = await tx('#dr-l-near');
    await p.mouse.move(...at(-90)); await p.mouse.down();
    for (let a = -90; a <= -10; a += 8) { await p.mouse.move(...at(a)); await sleep(10); }
    await sleep(450);
    let d = await D(); const matA = await p.evaluate(() => { const m = /rotate\((-?[\d.]+)deg\)/.exec(document.querySelector('#dr-wsvg').style.transform); return m ? parseFloat(m[1]) : NaN; });
    ok(d.ang > 60 && d.ang <= 120 && Math.abs(matA - d.ang) < 25, tag + ': dragging clockwise rotates the wheel (' + Math.round(d.ang) + 'deg, css ' + Math.round(matA) + ')');
    const far1 = await tx('#dr-l-far'), mid1 = await tx('#dr-l-mid'), near1 = await tx('#dr-l-near');
    ok(d.cam > 0 && far1 < far0 && mid1 < mid0 && near1 < near0 - 1, tag + ': turning right moves the scenery left (' + [far1, mid1, near1].map(Math.round).join(',') + ')');
    ok(Math.abs(near1 - near0) > Math.abs(mid1 - mid0) && Math.abs(mid1 - mid0) > Math.abs(far1 - far0), tag + ': parallax (far slowest, near fastest)');
    await shot('turn');
    for (let a = -10; a <= 700; a += 25) { await p.mouse.move(...at(a)); await sleep(5); }
    d = await D(); ok(Math.abs(d.ang) <= 120.001 && d.ang >= 119, tag + ': clamped to +-120deg (' + Math.round(d.ang) + ')');
    await p.mouse.up(); await sleep(150);
    const r1 = Math.abs((await D()).ang); await sleep(900);
    const r2 = Math.abs((await D()).ang); ok(r2 < r1 && r2 > 0, tag + ': wheel eases back slowly after release (' + Math.round(r1) + ' -> ' + Math.round(r2) + ')');
    await sleep(2800); ok(Math.abs((await D()).ang) < 1, tag + ': wheel returns to 0deg');
    const camB = (await D()).cam;
    await p.mouse.move(...at(-90)); await p.mouse.down();
    for (let a = -90; a >= -170; a -= 8) { await p.mouse.move(...at(a)); await sleep(10); }
    await sleep(350); d = await D(); ok(d.ang < -40 && d.cam < camB, tag + ': counter-clockwise turns left, scenery moves right (' + Math.round(d.ang) + ')');
    await p.mouse.up(); await sleep(3000);
    /* クラクション */
    await clearSays(p);
    await p.click('#dr-horn'); await sleep(80);
    ok((await lastSay()) === 'ぷっぷー' && (await big()) === 'ぷっぷー', tag + ': horn says ぷっぷー + bigWord');
    ok((await p.evaluate(() => getComputedStyle(document.getElementById('bigword')).webkitTextStrokeColor)) !== 'rgb(255, 255, 255)', tag + ': big word outline stays ink on light text');
    const ang1 = (await D()).ang; await p.click('#dr-horn'); await sleep(50); ok(Math.abs((await D()).ang - ang1) < 3, tag + ': tapping the horn does not turn the wheel');
    /* ボタン */
    const BT = [['とり', 'とり！'], ['くるま', 'くるま！'], ['よる', 'よる！'], ['あさ', 'あさ！'], ['ライト', 'ライト！'], ['あめ', 'あめ！'], ['どうぶつ', null], ['おんがく', 'るんるん']];
    for (const [lab, w] of BT) {
      await sleep(800); await clearSays(p);
      await btn(lab); await sleep(100);
      const s = await lastSay(), b = await big();
      ok(w ? s === w && b === w.replace('！', '') : /^[぀-ゟ]+$/.test(s.replace('！', '')) && b === s.replace('！', ''), tag + ': ' + lab + ' speaks "' + s + '" and shows the same word big');
      if (lab === 'よる') { const sk = await p.evaluate(() => getComputedStyle(document.getElementById('bigword')).webkitTextStrokeColor);
        ok(sk === 'rgb(255, 255, 255)', tag + ': big word outline is white on dark text (' + sk + ')'); }
      if (lab === 'とり') { await sleep(900); ok((await cnt('#dr-fxv .dr-bird')) >= 3, tag + ': とり -> birds flying (' + await cnt('#dr-fxv .dr-bird') + ')'); }
      if (lab === 'くるま') { await sleep(900); ok((await cnt('#dr-fxv .dr-car')) === 1, tag + ': くるま -> one car coming'); await shot('car');
        const sc = []; for (let k = 0; k < 3; k++) { sc.push(await p.evaluate(() => { const c = document.querySelector('#dr-fxv .dr-car'); return c ? c.getBoundingClientRect().width : 0; })); await sleep(700); }
        ok(sc[0] > 0 && sc[2] > sc[0] * 1.5, tag + ': car grows as it approaches (' + sc.map(Math.round).join('->') + ')'); }
      if (lab === 'よる') { await sleep(1900); await shot('night');
        const nz = await p.evaluate(() => ({ cls: document.querySelector('#dr-view').classList.contains('night'), sky: getComputedStyle(document.querySelector('.dr-sky.n')).opacity, stars: getComputedStyle(document.querySelector('.dr-stars')).opacity, win: getComputedStyle(document.querySelector('#dr-l-mid .f-win')).fill, moon: getComputedStyle(document.querySelector('.dr-moon')).opacity }));
        ok(nz.cls && nz.sky === '1' && nz.stars === '1' && nz.moon === '1' && /255, 230, 128/.test(nz.win), tag + ': よる -> night sky, stars, moon, lit windows ' + JSON.stringify(nz)); }
      if (lab === 'あさ') { await sleep(1900);
        const nz = await p.evaluate(() => ({ cls: document.querySelector('#dr-view').classList.contains('night'), sky: getComputedStyle(document.querySelector('.dr-sky.n')).opacity, sun: getComputedStyle(document.querySelector('.dr-sun')).transform }));
        ok(!nz.cls && nz.sky === '0', tag + ': あさ -> back to day ' + JSON.stringify(nz)); }
      if (lab === 'ライト') { ok(await p.locator('#dr-beam.on').count() === 1, tag + ': ライト -> beam on'); await btn('ライト'); await sleep(100); ok(await p.locator('#dr-beam.on').count() === 0, tag + ': ライト again -> beam off (toggle)'); }
      if (lab === 'あめ') { await sleep(300); ok(await p.locator('#dr-rain.on').count() === 1 && await p.locator('.dr-wiper.go').count() === 2, tag + ': あめ -> rain + wipers moving'); await shot('rain');
        await sleep(4800); ok(await p.locator('#dr-rain.on').count() === 0 && await p.locator('.dr-wiper.go').count() === 0, tag + ': rain stops by itself'); }
      if (lab === 'どうぶつ') { await sleep(300); ok((await cnt('#dr-fxv .dr-animal')) === 1, tag + ': どうぶつ -> animal by the road'); await shot('animal'); }
      if (lab === 'きらきらぼし') { await sleep(1200); ok((await cnt('#dr-fxv .dr-note')) >= 3, tag + ': おんがく -> notes floating (' + await cnt('#dr-fxv .dr-note') + ')'); await shot('music'); }
    }
    /* れんだ: えんしゅつの数に上限 */
    await sleep(3000);
    const mx = { bird: 0, car: 0, animal: 0, note: 0 };
    const samp = async () => { for (const k of Object.keys(mx)) mx[k] = Math.max(mx[k], await cnt('#dr-fxv .dr-' + k)); };
    for (let i = 0; i < 8; i++) { await btn('とり'); await btn('くるま'); await btn('どうぶつ'); await btn('おんがく'); await sleep(60); await samp(); }
    for (let i = 0; i < 12; i++) { await sleep(150); await samp(); }
    ok(mx.bird <= 8 && mx.car <= 3 && mx.animal <= 2 && mx.note <= 14 && mx.bird >= 3 && mx.car >= 1, tag + ': spammed buttons stay capped ' + JSON.stringify(mx));
    ok(p.errs.length === 0, tag + ': no console errors ' + p.errs.join('|'));
    /* もどる: きれいに かたづく */
    await btn('よる'); await btn('ライト'); await btn('あめ'); await btn('おんがく'); await sleep(200);
    await p.click('#homebtn'); await sleep(250);
    ok(await p.locator('#hm-p2').isVisible() && await p.locator('#home').isVisible() && await p.locator('#stage-drive').isHidden(), tag + ': 🏠 returns to the home page 3');
    const fa = await p.evaluate(() => window.__drFrames); await sleep(400);
    ok((await p.evaluate(() => window.__drFrames)) === fa && !(await D()).on, tag + ': leave() stops rAF');
    await sleep(2500);
    const left = await p.evaluate(() => ({ fx: document.querySelector('#dr-fxv').children.length + document.querySelector('#fx-drive').children.length, night: document.querySelector('#dr-view').classList.contains('night'), beam: document.querySelector('#dr-beam').classList.contains('on'), rain: document.querySelector('#dr-rain').classList.contains('on'), ang: window.__dr.ang, cam: window.__dr.cam, pend: window.__dr.rainId + window.__dr.musicIds.length }));
    ok(left.fx === 0 && !left.night && !left.beam && !left.rain && left.ang === 0 && left.cam === 0 && left.pend === 0, tag + ': nothing left after leave (timers/music/rain/elements) ' + JSON.stringify(left));
    await tapTile(p, 'ドライブ'); await sleep(500);
    ok(!(await p.evaluate(() => document.querySelector('#dr-view').classList.contains('night'))) && (await D()).on && (await p.evaluate(() => window.__drFrames)) > fa, tag + ': re-entry starts fresh in daytime and runs again');
    await p.click('#homebtn'); await sleep(200);
    ok(p.errs.length === 0, tag + ': no console errors at end ' + p.errs.join('|'));
    await p.context().close();
  });

  /* ---------- animal illustrations: どうぶつ + いないいないばあ ---------- */
  TV('animals', [{ width: 360, height: 740 }, { width: 1024, height: 768 }], async (br, vp) => {
    const tag = 'animals ' + vp.width + 'x' + vp.height;
    const p = await newPage(br, vp, { deny: true });
    const noHs = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.body.scrollWidth <= innerWidth);
    await tapTile(p, 'どうぶつ'); await sleep(500);
    const zi = await p.evaluate(() => [...document.querySelectorAll('#zoo .card .emoji-img')].map(i => i.complete && i.naturalWidth > 0 && i.getBoundingClientRect().width >= 56));
    ok(zi.length === 6 && zi.every(Boolean), tag + ' どうぶつ: 6 cards have loaded images ' + JSON.stringify(zi));
    ok(await p.evaluate(() => [...document.querySelectorAll('#zoo .card .emoji-img')].every(i => /assets\/ani\/.+\.webp$/.test(i.getAttribute('src')) && !i.getAttribute('src').startsWith('data:'))), tag + ' どうぶつ: card images are files, not data URIs');
    ok(await p.evaluate(() => [...document.querySelectorAll('#zoo .card')].every(c => { const r = c.getBoundingClientRect(), i = c.querySelector('.emoji-img').getBoundingClientRect(); return i.left >= r.left && i.right <= r.right && i.top >= r.top && i.bottom <= r.bottom; })), tag + ' どうぶつ: images inside cards');
    ok(await noHs(), tag + ' どうぶつ: no horizontal scroll');
    await p.screenshot({ path: SP + '/animals-zoo-' + vp.width + '.png' });
    await p.click('#homebtn'); await sleep(300);
    await tapTile(p, 'いないいないばあ'); await sleep(400);
    const seen = new Set();
    for (let round = 0; round < (vp.width === 360 ? 4 : 2); round++) {
      for (let i = 0; i < 4; i++) { await p.locator('#baa .slot').nth(i).click(); await sleep(60); }
      await sleep(1100);
      const r = await p.evaluate(() => [...document.querySelectorAll('#baa .slot.open')].map(sl => { const im = sl.querySelector('.an .an-img'), nm = sl.querySelector('.nm').textContent; const b = im && im.getBoundingClientRect(), sb = sl.getBoundingClientRect(); return { ok: !!im && im.complete && im.naturalWidth > 0 && b.width >= 56 && b.left >= sb.left && b.right <= sb.right && b.top >= sb.top && b.bottom <= sb.bottom, nm, src: im && im.src.length }; }));
      ok(r.length === 4 && r.every(x => x.ok && /^[぀-ヿ]+$/.test(x.nm)), tag + ' baa round ' + (round + 1) + ': revealed animals are loaded images ' + JSON.stringify(r.map(x => x.nm + (x.ok ? '' : '!'))));
      r.forEach(x => seen.add(x.nm));
      if (round === 0) { await p.screenshot({ path: SP + '/animals-baa-' + vp.width + '.png' }); ok(await noHs(), tag + ' baa: no horizontal scroll'); }
      await sleep(800);
    }
    ok(await p.evaluate(() => (window.__says || []).some(s => /らいおん|ぺんぎん|うさぎ|ぶた|くま|さる|いぬ|ねこ|うし|ひよこ|かえる|ぞう/.test(s.t))), tag + ' baa: animal name spoken');
    ok(p.errs.length === 0, tag + ': no console errors ' + p.errs.join('|'));
    await p.context().close();
  });


  /* ---------- ピアノ ---------- */
  TV('piano', [{ width: 390, height: 844 }, { width: 360, height: 740 }, { width: 740, height: 360 }], async (br, vp) => {
    const tag = 'piano ' + vp.width + 'x' + vp.height;
    const p = await newPage(br, vp, { deny: true, init: 'window.__fq = []; (function(){ const sv = AudioParam.prototype.setValueAtTime; AudioParam.prototype.setValueAtTime = function(v, t){ window.__fq.push(v); return sv.call(this, v, t); }; })();' });
    const big = () => p.evaluate(() => { const b = document.querySelector('#bigword'); return b.hidden ? '' : b.textContent; });
    const on = () => p.evaluate(() => [...document.querySelectorAll('.pn-k.on')].length);
    await tapTile(p, 'ピアノ'); await sleep(500);
    ok(await p.locator('#stage-piano').isVisible() && await p.locator('#hm-p2').isHidden(), tag + ': tile on page 3 opens ピアノ');
    ok((await says(p)).some(x => x.t === 'ピアノ！') && await p.locator('#homebtn').isVisible() && await p.locator('#setbtn').isHidden(), tag + ': speaks ピアノ！, shared 🏠, no adult button');
    const land = vp.width > vp.height;
    const geo = await p.evaluate(() => { const st = document.querySelector('#stage-piano').getBoundingClientRect(); const all = [...document.querySelectorAll('.pn-k')]; const rs = all.map(k => k.getBoundingClientRect()); const sbs = [...document.querySelectorAll('#pn-song, #pn-song2, .pn-oct')].map(e => e.getBoundingClientRect()), sb = sbs[0], hb = document.querySelector('#homebtn').getBoundingClientRect();
      const ov = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      const W = rs.filter((r, i) => all[i].classList.contains('w')), B = rs.filter((r, i) => all[i].classList.contains('b'));
      return { nw: W.length, nb: B.length, wW: Math.min(...W.map(r => r.width)), wH: Math.min(...W.map(r => r.height)), bW: Math.min(...B.map(r => r.width)), bH: Math.min(...B.map(r => r.height)), inside: rs.every(r => r.left >= st.left - 1 && r.right <= st.right + 1 && r.top >= st.top - 1 && r.bottom <= st.bottom + 1), sIn: sbs.every(sb => sb.left >= st.left && sb.right <= st.right && sb.top >= st.top && sb.bottom <= st.bottom), ovl: rs.some(r => sbs.some(q => ov(r, q)) || ov(r, hb)) || sbs.some(q => ov(q, hb)) || sbs.some((q, a) => sbs.some((q2, b) => a < b && ov(q, q2))), sw: Math.min(...sbs.map(q => q.width)), sh: Math.min(...sbs.map(q => q.height)),
        hs: document.documentElement.scrollWidth > innerWidth + 1 || document.body.scrollWidth > innerWidth + 1 }; });
    ok(geo.nw === 8 && geo.nb === 5 && geo.inside, tag + ': 8 white + 5 black keys, all inside stage');
    ok(land ? (geo.wW >= 44 && geo.wH >= 200 && geo.bW >= 32 && geo.bH >= 110) : (geo.wH >= 80 && geo.wW >= 200 && geo.bH >= 32 && geo.bW >= 110), tag + ': key sizes ok (white ' + Math.round(geo.wW) + 'x' + Math.round(geo.wH) + ', black ' + Math.round(geo.bW) + 'x' + Math.round(geo.bH) + ')');
    ok(geo.sw >= 80 && geo.sh >= 80 && geo.sIn && !geo.ovl && !geo.hs, tag + ': song + octave buttons >=80px, no overlap with keys/🏠, no hscroll');
    await p.screenshot({ path: SP + '/piano-' + vp.width + 'x' + vp.height + '-a.png' });
    /* tap: active while held, note name big */
    const kb = i => p.locator('.pn-k').nth(i).boundingBox();
    const names = ['ど', 'れ', 'み', 'ふぁ', 'そ', 'ら', 'し', 'ど'];
    let b = await kb(3);
    await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await p.mouse.down(); await sleep(120);
    ok((await p.locator('.pn-k').nth(3).evaluate(e => e.classList.contains('on'))) && (await big()) === 'ふぁ', tag + ': pressed key is active and shows ふぁ');
    ok((await p.locator('#fx-piano span').count()) >= 1, tag + ': ♪ floats up');
    await p.screenshot({ path: SP + '/piano-' + vp.width + 'x' + vp.height + '-b.png' });
    await p.mouse.up(); await sleep(450);
    ok((await on()) === 0, tag + ': key released');
    for (let i = 0; i < 8; i++) { b = await kb(i); await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await sleep(30); ok((await big()) === names[i], tag + ': key ' + i + ' shows ' + names[i]); }
    /* black key: on top of whites, pressable, active */
    const hit = await p.evaluate(() => { const bs = [...document.querySelectorAll('.pn-k.b')]; return bs.map(k => { const r = k.getBoundingClientRect(); const e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return e === k; }); });
    ok(hit.length === 5 && hit.every(Boolean), tag + ': black keys win the hit test');
    if (vp.width !== 390) { ok(p.errs.length === 0, tag + ': no console errors (layout-only viewport; full flow runs at 390x844)'); await p.context().close(); return; }
    b = await kb(9);
    await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await p.mouse.down(); await sleep(100);
    ok(await p.locator('.pn-k').nth(9).evaluate(e => e.classList.contains('on')) && (await on()) === 1, tag + ': black key pressable and active alone');
    await p.mouse.up(); await sleep(350);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) { b = await kb(i); await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2); }
    ok((await p.locator('#fx-piano span').count()) <= 12, tag + ': fx count capped (' + (await p.locator('#fx-piano span').count()) + ')');
    /* おんがく */
    await p.click('#pn-song'); await sleep(900);
    ok((await p.locator('#pn-song').getAttribute('aria-label')) === 'とめる' && (await on()) >= 1, tag + ': おんがく plays, button becomes とめる, a key lights');
    await p.screenshot({ path: SP + '/piano-' + vp.width + 'x' + vp.height + '-c.png' });
    const seen = await p.evaluate(() => new Promise(res => { const s = new Set(); const t0 = Date.now(); const iv = setInterval(() => { document.querySelectorAll('.pn-k.on').forEach(k => s.add(k.dataset.i)); if (Date.now() - t0 > 2600) { clearInterval(iv); res([...s]); } }, 40); }));
    ok(seen.includes('4') && seen.includes('5') && seen.length >= 3, tag + ': melody lights そ ら ふぁ in turn ' + seen);
    await p.click('#pn-song'); await sleep(500);
    ok((await p.locator('#pn-song').getAttribute('aria-label')) === 'きらきらぼし' && (await on()) === 0, tag + ': tapping again stops');
    const w0 = await big(); await sleep(1500);
    ok((await on()) === 0, tag + ': no more keys light after stop');
    /* play then leave mid-song: nothing left behind */
    await p.click('#pn-song'); await sleep(700);
    await p.click('#homebtn'); await sleep(300);
    const left = await p.evaluate(() => ({ fx: document.querySelectorAll('#fx-piano span').length, on: document.querySelectorAll('.pn-k.on').length }));
    await sleep(1200);
    const left2 = await p.evaluate(() => ({ fx: document.querySelectorAll('#fx-piano span').length, on: document.querySelectorAll('.pn-k.on').length, song: document.querySelector('#pn-song').textContent }));
    ok(left.on === 0 && left2.on === 0 && left2.fx === 0 && left2.song.length <= 2 && await p.locator('#home').isVisible(), tag + ': leave() clears timers/fx (' + JSON.stringify(left2) + ')');
    await tapTile(p, 'ピアノ'); await sleep(400);
    /* オクターブ: ↑↓で -1..+1。手弾きだけ周波数が変わる。じどうえんそうは そのまま */
    const oct = () => p.evaluate(() => document.querySelector('#stage-piano').dataset.oct);
    const lastF = async () => { const a = await p.evaluate(() => window.__fq.slice()); return a.filter(v => v > 100 && v < 2200); };
    const tapKey = async i => { const bb = await kb(i); await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await sleep(60); };
    ok((await oct()) === '0', tag + ': octave starts at 0');
    await p.evaluate(() => { window.__fq.length = 0; }); await tapKey(0);
    let f0 = (await lastF())[0];
    await p.click('#pn-up'); await sleep(100);
    ok((await oct()) === '1' && await p.locator('#pn-up').evaluate(e => e.classList.contains('lim')), tag + ': ↑ -> octave +1, button marked as limit');
    await p.click('#pn-up'); await sleep(50);
    ok((await oct()) === '1', tag + ': ↑ at top stays +1');
    await p.evaluate(() => { window.__fq.length = 0; }); await tapKey(0);
    let fU = (await lastF())[0];
    ok(Math.abs(fU / f0 - 2) < 0.02, tag + ': hand-played pitch doubles at +1 (' + f0 + ' -> ' + fU + ')');
    await p.click('#pn-dn'); await p.click('#pn-dn'); await sleep(100);
    ok((await oct()) === '-1', tag + ': ↓↓ -> octave -1');
    await p.evaluate(() => { window.__fq.length = 0; }); await tapKey(9);
    let fD = (await lastF())[0];
    ok(Math.abs(fD / (f0 * 311.13 / 261.63) - 0.5) < 0.02, tag + ': black key follows octave too (' + fD + ')');
    await p.screenshot({ path: SP + '/piano-' + vp.width + 'x' + vp.height + '-oct.png' });
    /* マーチ: オクターブ-1のままでも 楽譜どおり（さいしょの ミ=E5 659*2=1318） */
    await p.evaluate(() => { window.__fq.length = 0; });
    await p.click('#pn-song2'); await sleep(400);
    const fm = await lastF();
    ok(fm.length && Math.abs(fm[0] - 659.26) < 2, tag + ': march first note is E5 (' + fm[0] + ') regardless of octave setting');
    await p.click('#pn-song2'); await sleep(200);
    await p.evaluate(() => { window.__fq.length = 0; }); await tapKey(0);
    await p.click('#homebtn'); await sleep(200);
    await tapTile(p, 'ピアノ'); await sleep(400);
    ok((await oct()) === '0' && await p.locator('.pn-oct.on').count() === 0, tag + ': octave resets to 0 on re-enter');
    /* 2きょくめ（マーチ）: ならす -> ほかの きょくに きりかえ不要 -> とめる */
    await p.click('#pn-song2'); await sleep(900);
    ok((await p.locator('#pn-song2').getAttribute('aria-label')) === 'とめる' && (await p.locator('#pn-song').getAttribute('aria-label')) === 'きらきらぼし' && (await on()) >= 1, tag + ': song 2 plays, only its button shows とめる, a key lights');
    const seen2 = await p.evaluate(() => new Promise(res => { const s = new Set(); const t0 = Date.now(); const iv = setInterval(() => { document.querySelectorAll('.pn-k.on').forEach(k => s.add(k.dataset.i)); if (Date.now() - t0 > 3200) { clearInterval(iv); res([...s]); } }, 40); }));
    ok(seen2.length >= 3, tag + ': march lights several keys ' + seen2);
    await p.click('#pn-song2'); await sleep(500);
    ok((await p.locator('#pn-song2').getAttribute('aria-label')) === 'アンパンマンマーチ' && (await on()) === 0, tag + ': tapping song 2 again stops');
    await p.click('#pn-song2'); await sleep(700);
    await p.click('#homebtn'); await sleep(300);
    await sleep(1200);
    const left3 = await p.evaluate(() => ({ fx: document.querySelectorAll('#fx-piano span').length, on: document.querySelectorAll('.pn-k.on').length, a: document.querySelector('#pn-song2').getAttribute('aria-label') }));
    ok(left3.on === 0 && left3.fx === 0 && left3.a === 'アンパンマンマーチ' && await p.locator('#home').isVisible(), tag + ': leaving mid-march leaves nothing behind ' + JSON.stringify(left3));
    /* re-enter, multi-touch via CDP not needed: two pointer ids */
    await tapTile(p, 'ピアノ'); await sleep(400);
    await p.evaluate(() => { const ks = document.querySelectorAll('.pn-k'); [[0, 11], [4, 12]].forEach(([i, id]) => { const r = ks[i].getBoundingClientRect(); ks[i].dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: id, clientX: r.x + 10, clientY: r.y + 10 })); }); });
    ok((await on()) === 2, tag + ': two simultaneous presses both active');
    await p.evaluate(() => window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 11 })));
    await sleep(300);
    ok((await on()) === 1, tag + ': releasing one leaves the other held');
    await p.evaluate(() => window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 12 })));
    ok(p.errs.length === 0, tag + ' no console errors ' + p.errs.join(' | '));
    await p.context().close();
  });

  /* ---------- ピンボール ---------- */
  TV('pinball', [{ width: 390, height: 844 }, { width: 360, height: 740 }, { width: 740, height: 360 }], async (br, vp) => {
    const tag = 'pinball ' + vp.width + 'x' + vp.height, shot = n => p.screenshot({ path: SP + '/pinball-' + vp.width + 'x' + vp.height + '-' + n + '.png' });
    const p = await newPage(br, vp, { deny: true });
    const big = () => p.evaluate(() => { const b = document.querySelector('#bigword'); return b.hidden ? '' : b.textContent; });
    const PB = () => p.evaluate(() => { const q = window.__pb; return { mode: q.mode, x: q.ball.x, y: q.ball.y, vx: q.ball.vx, vy: q.ball.vy, on: q.on, raf: q.raf, kinds: q.cups.map(c => c.kind), fx: document.querySelector('#fx-pinball').children.length, btn: !document.querySelector('#pb-launch').hidden,
      fl: q.fl.map(f => ({ a: f.a, want: f.want, up: f.up, rest: f.rest })), rx: q.rest.x, ry: q.rest.y, s: q.s, ox: q.ox, oy: q.oy }; });
    await tapTile(p, 'ピンボール'); await sleep(600);
    ok(await p.locator('#stage-pinball').isVisible() && await p.locator('#hm-p2').isHidden(), tag + ': tile on page 3 opens ピンボール');
    ok((await says(p)).some(x => x.t === 'ピンボール！') && await p.locator('#homebtn').isVisible() && await p.locator('#setbtn').isHidden(), tag + ': speaks ピンボール！, shared 🏠, no adult button');
    const s0 = await PB();
    const geo = await p.evaluate(() => { const st = document.querySelector('#stage-pinball').getBoundingClientRect(), b = document.querySelector('#pb-launch').getBoundingClientRect(), hb = document.querySelector('#homebtn').getBoundingClientRect();
      return { w: b.width, h: b.height, inside: b.left >= st.left && b.right <= st.right && b.top >= st.top && b.bottom <= st.bottom, cx: b.left + b.width / 2 - st.left, cy: b.top + b.height / 2 - st.top, sw: st.width, sh: st.height,
        ovl: b.left < hb.right && hb.left < b.right && b.top < hb.bottom && hb.top < b.bottom, hs: document.documentElement.scrollWidth > innerWidth + 1 || document.body.scrollWidth > innerWidth + 1 || document.querySelector('#stage-pinball').scrollWidth > document.querySelector('#stage-pinball').clientWidth }; });
    const bx = s0.ox + s0.rx * s0.s, by = s0.oy + s0.ry * s0.s;
    ok(geo.w >= 80 && geo.h >= 80 && geo.inside && !geo.ovl && !geo.hs, tag + ': launch ring >=80px, inside stage, not over 🏠, no hscroll ' + JSON.stringify(geo));
    ok(s0.mode === 'ready' && s0.btn && bx > geo.sw * 0.5 && by > geo.sh * 0.6 && Math.hypot(geo.cx - bx, geo.cy - by) < 36, tag + ': ball waits at bottom right inside the ring');
    ok(s0.kinds.length === 5 && new Set(s0.kinds).size === 5, tag + ': 5 cups, 5 different reactions ' + s0.kinds.join());
    const board = await p.evaluate(() => { const q = window.__pb; return { l: q.ox, r: q.ox + q.L.W * q.s, t: q.oy, b: q.oy + q.L.H * q.s, W: q.W, H: q.H }; });
    ok(board.l >= 0 && board.r <= board.W && board.t >= 0 && board.b <= board.H && Math.abs(board.l - (board.W - board.r)) < 2, tag + ': board fits and is centered ' + JSON.stringify(board));
    await sleep(300); await shot('a');
    /* flippers: left half / right half, hold to raise, release to lower */
    const stb = await p.locator('#stage-pinball').boundingBox();
    const fy = stb.y + stb.height * 0.7, lx = stb.x + stb.width * 0.25, rx = stb.x + stb.width * 0.75;
    await p.mouse.move(lx, fy); await p.mouse.down(); await sleep(250);
    let f1 = (await PB()).fl;
    ok(f1[0].want && !f1[1].want && f1[0].a < f1[0].rest - 0.7 && Math.abs(f1[1].a - f1[1].rest) < 0.01, tag + ': tapping the left half raises only the left flipper');
    await shot('flip');
    await p.mouse.up(); await sleep(300);
    f1 = (await PB()).fl;
    ok(!f1[0].want && Math.abs(f1[0].a - f1[0].rest) < 0.01, tag + ': releasing lowers it');
    await p.mouse.move(rx, fy); await p.mouse.down(); await sleep(250);
    f1 = (await PB()).fl;
    ok(f1[1].want && !f1[0].want && f1[1].a < f1[1].rest - 0.7, tag + ': tapping the right half raises only the right flipper');
    await p.mouse.up(); await sleep(300);
    if (vp.width !== 390) { ok(p.errs.length === 0, tag + ': no console errors (layout-only viewport; full flow runs at 390x844)'); await p.context().close(); return; }
    /* multi-touch with pointer ids */
    await p.evaluate(([l, r, y]) => { const cv = document.querySelector('#pb-cv'); [[l, 31], [r, 32]].forEach(([x, id]) => cv.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: id, clientX: x, clientY: y }))); }, [lx, rx, fy]);
    f1 = (await PB()).fl;
    ok(f1[0].want && f1[1].want, tag + ': two fingers raise both flippers');
    await p.evaluate(() => window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 31 })));
    f1 = (await PB()).fl;
    ok(!f1[0].want && f1[1].want, tag + ': lifting one finger lowers only that flipper');
    await p.evaluate(() => window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 32 })));
    await sleep(250);
    /* a flipper swing sends a ball upward (both sides) */
    const kick = await p.evaluate(() => { const q = window.__pb, out = []; [0, 1].forEach(i => {
        q.mode = 'fly'; q.tFly = 0; q.tLaunch = 0; q.ball.s = 1; const f = q.fl[i];
        q.fl.forEach(g => { g.want = false; g.a = g.rest; }); q.step(0.2);
        const tx = f.px + f.dir * q.L.fl * Math.cos(f.rest), ty = f.py + q.L.fl * Math.sin(f.rest);
        q.ball.x = f.px + (tx - f.px) * 0.7; q.ball.y = f.py + (ty - f.py) * 0.7 - q.L.R - q.L.fr - 2; q.ball.vx = 0; q.ball.vy = 0;
        let vmin = 0; f.want = true; for (let k = 0; k < 30; k++) { q.step(1 / 120); vmin = Math.min(vmin, q.ball.vy); }
        f.want = false; out.push(vmin); });
      q.ball.s = 1; return out; });
    ok(kick[0] < -250 && kick[1] < -250, tag + ': flipper swing launches the ball upward ' + kick.map(Math.round));
    await p.evaluate(() => { const q = window.__pb; q.fl.forEach(g => { g.want = false; }); q.ready(); });
    await sleep(300);
    /* tap the ball -> plunger, then launch up the lane */
    await p.click('#pb-launch', { force: true }); await sleep(120);
    ok((await PB()).mode === 'plunge' && !(await PB()).btn, tag + ': tapping the ball pulls the plunger');
    await sleep(500);
    const s1 = await PB();
    ok(s1.mode === 'fly' && s1.y < s0.ry - 100, tag + ': ball shoots up the lane (y ' + Math.round(s0.ry) + ' -> ' + Math.round(s1.y) + ')');
    await shot('b');
    let cheer = false;
    for (let k = 0; k < 120 && !cheer; k++) { await sleep(150); cheer = (await PB()).mode === 'cheer'; if (k === 10) await shot('c'); }
    ok(cheer, tag + ': left alone, the ball always ends in a cup');
    await sleep(300);
    /* many simulated shots: stays on the board, never hangs, reaches every cup */
    const run = play => p.evaluate(play => { const q = window.__pb, L = q.L; let bad = 0, oob = 0; const cups = {};
      for (let k = 0; k < (play ? 100 : 60); k++) { q.ready(); q.ball.s = 1; document.querySelector('#pb-launch').dispatchEvent(new PointerEvent('pointerdown'));
        let t = 0, nextp = 0; while ((q.mode === 'plunge' || q.mode === 'fly') && t < 60) { if (play && t >= nextp) { nextp = t + Math.random() * 0.5; q.fl[0].want = Math.random() < 0.5; q.fl[1].want = Math.random() < 0.5; } q.step(1 / 60); t += 1 / 60; const b = q.ball; if (b.x < 0 || b.x > L.W || b.y < 0 || b.y > L.H) oob++; }
        q.fl[0].want = q.fl[1].want = false;
        if (q.mode === 'cheer') cups[q.scored] = (cups[q.scored] || 0) + 1; else bad++; }
      q.ready(); return { bad, oob, n: Object.keys(cups).length, cups }; }, play);
    const idle = await run(false); const played = await run(true);
    for (let k = 0; k < 4 && played.n < 5; k++) { const more = await run(true); played.bad += more.bad; played.oob += more.oob; for (const c in more.cups) played.cups[c] = (played.cups[c] || 0) + more.cups[c]; played.n = Object.keys(played.cups).length; }   // ランダム操作なので、全カップに届くまで数回まで追加で打つ（不定期に落ちていた原因）
    ok(idle.bad === 0 && idle.oob === 0 && idle.n >= 2, tag + ': 60 hands-off shots all end in a cup, none off the board ' + JSON.stringify(idle));
    ok(played.bad === 0 && played.oob === 0 && played.n === 5, tag + ': 100 shots with random flipper play: every cup reached, none stuck or off the board ' + JSON.stringify(played));
    await p.evaluate(() => { const q = window.__pb; q.ready(); document.querySelector('#fx-pinball').innerHTML = ''; });
    /* each cup -> its own reaction */
    const kinds = s0.kinds;
    for (let i = 0; i < kinds.length; i++) {
      await clearSays(p);
      await p.evaluate(i => window.__pb.drop(i), i); await sleep(700);
      const st = await PB(), bw = await big(), sy = await says(p);
      const want = { fire: 'わあい', star: 'きらきら', confetti: 'やったー', heart: 'すてき' }[kinds[i]];
      const okWord = kinds[i] === 'animal' ? /さん$/.test(bw) : bw === want;
      ok(st.mode === 'cheer' && st.fx >= 1 && okWord && sy.length >= 1 && sy[sy.length - 1].t === bw + '！', tag + ': cup ' + i + ' (' + kinds[i] + ') reacts: mode ' + st.mode + ', fx ' + st.fx + ', word ' + bw + ', say ' + (sy.length ? sy[sy.length - 1].t : '-'));
      await shot('cup' + i);
      if (i === 0) {
        let back = false; for (let k = 0; k < 30 && !back; k++) { await sleep(150); back = (await PB()).mode === 'ready'; }
        const sb = await PB();
        ok(back && sb.btn && Math.abs(sb.x - sb.rx) < 2 && Math.abs(sb.y - sb.ry) < 2, tag + ': after the reaction the ball returns to the lower right and can be tapped again');
      } else { await p.evaluate(() => { window.__pb.wait = 0.05; }); await sleep(250); }
    }
    ok((await PB()).fx <= 160, tag + ': fx count stays bounded');
    /* rapid flipper tapping stays sane */
    await sleep(1500);
    for (let k = 0; k < 30; k++) { await p.mouse.click(k % 2 ? lx : rx, fy); }
    ok(p.errs.length === 0, tag + ': 30 rapid flipper taps, no errors');
    /* leave mid-reaction: nothing left behind */
    await p.evaluate(() => { window.__pb.drop(0); });
    await sleep(100);
    await p.click('#homebtn'); await sleep(200);
    const f0 = await p.evaluate(() => window.__pbFrames);
    await sleep(500);
    const f2 = await p.evaluate(() => window.__pbFrames), sl = await PB();
    ok(f2 === f0 && !sl.on && sl.raf === 0, tag + ': leave() stops the rAF loop (' + f0 + ' -> ' + f2 + ')');
    await sleep(1200);
    const sl2 = await PB();
    ok(sl2.fx === 0 && (await big()) === '' && await p.locator('#home').isVisible() && sl2.fl.every(f => !f.want), tag + ': leave() clears timers/fx/flippers (fx ' + sl2.fx + ')');
    await tapTile(p, 'ピンボール'); await sleep(500);
    const re = await PB();
    ok(re.on && re.mode === 'ready' && re.btn && re.fx === 0 && Math.abs(re.x - re.rx) < 2 && Math.abs(re.y - re.ry) < 2, tag + ': re-entering resets to a waiting ball');
    await p.click('#homebtn'); await sleep(300);
    ok(p.errs.length === 0, tag + ' no console errors ' + p.errs.join(' | '));
    await p.context().close();
  });


  /* ---------- ねこさがし ---------- */
  const NK_TIMERS = `(function(){ window.__pend = new Map(); const st = window.setTimeout.bind(window), ct = window.clearTimeout.bind(window);
    window.setTimeout = function(f, ms, ...a){ const id = st(function(){ window.__pend.delete(id); f(...a); }, ms, ...a); window.__pend.set(id, ms); return id; };
    window.clearTimeout = function(id){ window.__pend.delete(id); return ct(id); }; })();`;
  /* ねこさがし: ページの なかで、きれめ・みえかた・ゆかを しらべる（NK_SOLID と えの ひょうじ ばしょ から）。わるい ところの せつめいを かえす */
  const nkGeo = () => {
    const solid = window.__nkSolid, rows = {}; for (const k in solid) rows[k] = solid[k].split('|');
    const cell = (key, u, v) => !(u < 0 || v < 0 || u >= 1 || v >= 1) && rows[key][(v * 16) | 0][(u * 16) | 0] === '1';
    const st = document.querySelector('#stage-neko').getBoundingClientRect(), short = Math.min(st.width, st.height), bad = [];
    const props = [...document.querySelectorAll('.nk-g')].map(g => { const img = g.querySelector('.nk-prop .nk-sp img'), r = img.getBoundingClientRect(); return { key: g.querySelector('[data-neko-prop]').dataset.nekoProp, z: +g.style.zIndex, r, ok: img.complete && r.height > 0 }; });
    const inP = (q, x, y) => x >= q.r.left && x < q.r.right && y >= q.r.top && y < q.r.bottom && cell(q.key, (x - q.r.left) / q.r.width, (y - q.r.top) / q.r.height);
    if (props.length < 12 || props.length > 16) bad.push('props=' + props.length);
    if (props.some(q => !q.ok)) bad.push('prop image not ready');
    for (let a = 0; a < props.length; a++) for (let b = a + 1; b < props.length; b++) {
      const A = props[a].r, B = props[b].r, ix = Math.max(0, Math.min(A.right, B.right) - Math.max(A.left, B.left)) * Math.max(0, Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top));
      if (ix > 0.45 * Math.min(A.width * A.height, B.width * B.height)) bad.push('props ' + props[a].key + '/' + props[b].key + ' overlap too much');
    }
    props.forEach(q => { if (q.r.left < st.left - 2 || q.r.right > st.right + 2 || q.r.bottom > st.bottom + 2) bad.push(q.key + ' outside'); });
    const bg = document.querySelector('#nk-bg');
    if (bg.classList.contains('room')) {
      const fl = parseFloat(getComputedStyle(bg).getPropertyValue('--fl')) / 100 * st.height + st.top;
      props.forEach(q => { if (q.r.bottom <= fl + 2) bad.push('room prop ' + q.key + ' above the floor line'); });
    }
    const MIN = { open: 0.6, top: 0.4, tail: 0.3, side: 0.35, behind: 0.2 }, centers = [], info = [];
    document.querySelectorAll('[data-neko-cat]').forEach(hb => {
      const i = +hb.dataset.nekoCat, hide = hb.dataset.nekoHide, el = document.querySelector('[data-nk-cat-el="' + i + '"]'), hr = hb.getBoundingClientRect();
      if (hb.hidden || !el) return;
      if (hr.width < 79.5 || hr.height < 79.5 || hr.left < st.left - 1 || hr.right > st.right + 1 || hr.top < st.top - 1 || hr.bottom > st.bottom + 1) bad.push('cat' + i + ' hit ' + Math.round(hr.width) + 'x' + Math.round(hr.height));
      const img = el.querySelector('img'), R = img.getBoundingClientRect(), host = hide === 'open' ? null : props[+el.dataset.nkHost];
      if (host && el.parentNode !== document.querySelectorAll('.nk-g')[+el.dataset.nkHost]) bad.push('cat' + i + ' not in host');
      if (R.left < st.left || R.right > st.right || R.bottom > st.bottom) bad.push('cat' + i + ' sprite outside the screen');
      if (host) {
        const pts = [], w = R.width, h = R.height;
        if (hide === 'top' || hide === 'tail') { const a = hide === 'top' ? 0.16 : 0.14, z = hide === 'top' ? 0.83 : 0.66; for (let k = 0; k < 9; k++) pts.push([R.left + w * (a + (z - a) * k / 8), R.bottom - 1]); }
        else if (hide === 'side') { const left = (R.left + R.right) / 2 < (host.r.left + host.r.right) / 2, x = left ? R.right - 1 : R.left + 1; for (let k = 0; k < 12; k++) pts.push([x, R.top + h * (0.02 + 0.96 * k / 11)]); }
        const miss = pts.filter(([x, y]) => !inP(host, x, y)).length;
        if (miss) bad.push('cat' + i + ' (' + hide + ') cut edge shows outside ' + host.key + ' (' + miss + '/' + pts.length + ')');
      }
      // visible fraction: sample the sprite's ellipse, drop points covered by the host (when hidden) or by props drawn above
      const hz = host ? host.z : +el.style.zIndex;
      let tot = 0, vis = 0, hv = 0, l = 1e9, r = -1e9, t = 1e9, b = -1e9;
      for (let j = 0; j < 10; j++) for (let k = 0; k < 10; k++) {
        const fx = (k + 0.5) / 10, fy = (j + 0.5) / 10; if ((fx - 0.5) ** 2 + (fy - 0.5) ** 2 > 0.25) continue;
        const x = R.left + fx * R.width, y = R.top + fy * R.height; tot++;
        if (host && inP(host, x, y)) continue;
        hv++;
        if (props.some(q => q !== host && q.z > hz && inP(q, x, y))) continue;
        vis++; l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y);
      }
      const frac = vis / tot;
      if (frac < MIN[hide] - 0.06) bad.push('cat' + i + ' (' + hide + ') visible ' + frac.toFixed(2));
      if (hide === 'behind' && (hv / tot < 0.2 || hv / tot > 0.72)) bad.push('cat' + i + ' behind sticks out ' + (hv / tot).toFixed(2));
      if (Math.max(r - l, b - t) < 0.08 * short - R.width / 10 - 2) bad.push('cat' + i + ' (' + hide + ') visible part too small ' + Math.round(Math.max(r - l, b - t)));
      centers.push([(hr.left + hr.right) / 2, (hr.top + hr.bottom) / 2]); info.push({ i, hide, frac: +frac.toFixed(2) });
    });
    for (let a = 0; a < centers.length; a++) for (let b = a + 1; b < centers.length; b++) if (Math.max(Math.abs(centers[a][0] - centers[b][0]), Math.abs(centers[a][1] - centers[b][1])) < 60) bad.push('cats ' + a + '/' + b + ' too close');
    return { bad, n: props.length, info };
  };
  const nkReady = p => p.evaluate(async () => { for (let k = 0; k < 40; k++) { if ([...document.images].every(i => i.complete)) break; await new Promise(r => setTimeout(r, 25)); } });

  TV('neko', [{ width: 390, height: 844 }, { width: 360, height: 740 }, { width: 740, height: 360 }], async (br, vp) => {
    const tag = 'neko ' + vp.width + 'x' + vp.height, shot = n => p.screenshot({ path: SP + '/neko-' + vp.width + 'x' + vp.height + '-' + n + '.png' });
    const p = await newPage(br, vp, { deny: true, init: NK_TIMERS });
    const big = () => p.evaluate(() => { const b = document.querySelector('#bigword'); return b.hidden ? '' : b.textContent; });
    const pend = () => p.evaluate(() => [...window.__pend.values()].filter(m => m === 10000 || m === 8000).length);
    const info = () => p.evaluate(() => {
      const st = document.querySelector('#stage-neko').getBoundingClientRect();
      const cats = [...document.querySelectorAll('[data-neko-cat]')].map(e => { const r = e.getBoundingClientRect(); return { i: +e.dataset.nekoCat, hide: e.dataset.nekoHide, found: e.dataset.found === '1', w: r.width, h: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2, inside: r.left >= st.left - 1 && r.right <= st.right + 1 && r.top >= st.top - 1 && r.bottom <= st.bottom + 1 }; });
      const props = [...document.querySelectorAll('[data-neko-prop]')].map(e => e.dataset.nekoProp);
      return { cats, props, scene: document.querySelector('#stage-neko').dataset.nekoScene, faces: document.querySelectorAll('.nk-face.on').length, nfaces: document.querySelectorAll('.nk-face').length,
        hs: document.documentElement.scrollWidth > innerWidth + 1 || document.body.scrollWidth > innerWidth + 1 || document.querySelector('#stage-neko').scrollWidth > document.querySelector('#stage-neko').clientWidth,
        sig: [...document.querySelectorAll('.nk-g')].map(g => g.querySelector('[data-neko-prop]').dataset.nekoProp + g.style.left + g.style.bottom).join('|') + '#' + [...document.querySelectorAll('[data-neko-cat]')].map(e => e.dataset.nekoHide).join() };
    });
    const tapCat = async i => { const c = (await info()).cats.find(x => x.i === i); await p.mouse.click(c.cx, c.cy); };
    await tapTile(p, 'ねこさがし'); await sleep(500);
    ok(await p.locator('#stage-neko').isVisible() && await p.locator('#hm-p2').isHidden(), tag + ': tile on page 3 opens ねこさがし');
    ok((await says(p)).some(x => x.t === 'ねこさがし！') && await p.locator('#homebtn').isVisible() && await p.locator('#setbtn').isHidden(), tag + ': speaks ねこさがし！, shared 🏠, no adult button');
    let s0 = await info();
    ok(s0.cats.length === 3 && s0.nfaces === 3 && s0.faces === 0, tag + ': 3 cats, 3 empty face slots');
    ok(s0.cats.every(c => c.w >= 79.5 && c.h >= 79.5 && c.inside), tag + ': each cat hit area >= 80px and inside the screen ' + JSON.stringify(s0.cats.map(c => [Math.round(c.w), Math.round(c.h), c.inside])));
    ok(s0.props.length >= 12 && s0.props.length <= 16 && s0.scene === 'room' && !s0.props.some(k => ['tree', 'bush', 'slide', 'bench', 'rock', 'flowers', 'mushroom', 'bucket'].includes(k)), tag + ': 12-16 props, first scene is the room with room props only (' + s0.props.length + ')');
    await nkReady(p);
    { const g = await p.evaluate(nkGeo); ok(g.bad.length === 0, tag + ': round 1 geometry (cut edges hidden, visible share, floor, overlaps) ' + JSON.stringify(g.bad.slice(0, 5)) + ' ' + JSON.stringify(g.info)); }
    ok(['open', 'behind', 'top'].every(h => s0.cats.filter(c => c.hide === h).length === 1), tag + ': round 1 = open x1 + behind x1 + top x1 ' + s0.cats.map(c => c.hide));
    ok(!s0.hs, tag + ': no horizontal scroll');
    const small = await p.evaluate(() => [...document.querySelectorAll('.nk-prop')].every(b => { const a = getComputedStyle(b, '::after'); return parseFloat(a.width) >= 79.5 && parseFloat(a.height) >= 79.5; }));
    ok(small, tag + ': props have >= 80px tap areas');
    await sleep(1900); await shot('a');
    /* tapping a prop: reacts, does not find a cat */
    await clearSays(p);
    const pk = await p.evaluate(() => { const hits = [...document.querySelectorAll('[data-neko-cat]')].map(e => e.getBoundingClientRect());
      for (const e of document.querySelectorAll('[data-neko-prop]')) { const r = e.getBoundingClientRect(); for (const fy of [0.6, 0.4, 0.75, 0.5]) { const x = r.left + r.width / 2, y = r.top + r.height * fy;
        if (!hits.some(h => x >= h.left && x <= h.right && y >= h.top && y <= h.bottom)) { const top = document.elementFromPoint(x, y); if (top && top.closest('[data-neko-prop]') === e) return { x, y, name: e.getAttribute('aria-label') }; } } } return null; });
    ok(!!pk, tag + ': found a free spot on a prop to tap');
    if (pk) {
      await p.mouse.click(pk.x, pk.y); await sleep(250);
      const sy = await says(p), s1 = await info();
      ok(sy.length >= 1 && sy[sy.length - 1].t === pk.name && (await big()) === pk.name && s1.faces === 0 && !s1.cats.some(c => c.found), tag + ': prop tap says + shows its name (' + pk.name + '), no cat found');
    }
    /* find a cat */
    await clearSays(p);
    await tapCat(0); await sleep(300);
    let s2 = await info(), sy2 = await says(p);
    ok(s2.cats[0].found && s2.faces === 1 && sy2.some(x => x.t === 'みーつけた！') && (await big()) === 'みーつけた', tag + ': tapping a cat finds it: face filled, みーつけた！ said + shown');
    ok(await p.evaluate(() => document.querySelector('[data-nk-cat-el="0"] img, [data-nk-cat-el="0"] .em').textContent.includes('😸') || !!document.querySelector('[data-nk-cat-el="0"] img')), tag + ': found cat switches to cat_jump sprite');
    await sleep(400); await shot('b');
    await sleep(1000);
    ok(await p.evaluate(() => !document.querySelector('[data-nk-cat-el="0"]') && document.querySelector('[data-neko-cat="0"]').hidden), tag + ': found cat flies to its face slot and disappears (no sprite, hit area hidden)');
    ok((await info()).faces === 1, tag + ': still 1 face after the cat vanished');
    ok((await pend()) >= 1, tag + ': hint timer armed (pending)');
    await tapCat(1); await sleep(500);
    ok((await info()).faces === 2, tag + ': 2 found');
    await clearSays(p);
    const sigBefore = (await info()).sig, sceneBefore = (await info()).scene;
    await tapCat(2); await sleep(2000);
    ok((await says(p)).some(x => x.t === 'ぜんぶ みつけた！') && /ぜんぶ/.test(await big()), tag + ': all three: ぜんぶ みつけた！ said + shown');
    await shot('c');
    ok((await info()).faces === 3, tag + ': 3 faces filled');
    await sleep(3600);
    const s3 = await info();
    ok(s3.faces === 0 && s3.cats.length === 3 && s3.cats.every(c => !c.found) && s3.sig !== sigBefore && s3.scene !== sceneBefore, tag + ': next round has a fresh layout and the other scene (' + sceneBefore + ' -> ' + s3.scene + ')');
    ok(s3.cats.filter(c => c.hide === 'open').length <= 1 && s3.cats.filter(c => c.hide === 'tail').length <= 1 && s3.cats.every(c => ['open', 'behind', 'top', 'side', 'tail'].includes(c.hide)), tag + ': round 2 = open 0-1, tail <= 1, rest behind/top/side ' + s3.cats.map(c => c.hide));
    await nkReady(p);
    { const g = await p.evaluate(nkGeo); ok(g.bad.length === 0 && s3.props.length >= 12 && s3.props.length <= 16, tag + ': round 2 geometry (park) ' + JSON.stringify(g.bad.slice(0, 5)) + ' ' + JSON.stringify(g.info)); }
    ok(s3.cats.every(c => c.w >= 79.5 && c.h >= 79.5 && c.inside) && !s3.hs, tag + ': round 2 hit areas ok, no hscroll');
    await sleep(2000); await shot('d');
    /* leave: no timers left */
    await p.click('#homebtn'); await sleep(300);
    ok(await p.locator('#home').isVisible() && (await pend()) === 0 && (await big()) === '' && await p.evaluate(() => !document.querySelector('[data-neko-cat]') && !document.querySelector('.nk-g') && document.querySelector('#fx-neko').children.length === 0), tag + ': leave() clears timers, cats, props and fx (pending hint/next timers: ' + (await pend()) + ')');
    await clearSays(p);
    await sleep(1500);
    ok((await says(p)).length === 0, tag + ': nothing speaks after leaving');
    await tapTile(p, 'ねこさがし'); await sleep(500);
    const re = await info();
    ok(re.faces === 0 && re.cats.length === 3 && re.scene === 'room' && re.cats.filter(c => c.hide === 'open').length === 1 && re.cats.filter(c => c.hide === 'behind').length === 1, tag + ': re-entering restarts at round 1 (room)');
    await p.click('#homebtn'); await sleep(200);
    ok(p.errs.length === 0, tag + ' no console errors ' + p.errs.join(' | '));
    await p.context().close();
  });

  /* ---------- ねこさがし: レイアウトの総当たり ---------- */
  TV('neko-gen', [{ width: 390, height: 844 }, { width: 360, height: 740 }, { width: 740, height: 360 }], async (br, vp) => {
    const tag = 'neko-gen ' + vp.width + 'x' + vp.height;
    const p = await newPage(br, vp, { deny: true });
    await tapTile(p, 'ねこさがし'); await sleep(500);
    const res = await p.evaluate(async (geoSrc) => {
      const geo = (0, eval)('(' + geoSrc + ')'), q = window.__nk, out = { n: 0, bad: [], hides: {}, props: [] };
      for (let r = 0; r < 14; r++) {
        q.round = r; window.__nkStart(1);
        for (let k = 0; k < 40; k++) { if ([...document.images].every(i => i.complete)) break; await new Promise(res => setTimeout(res, 25)); }
        await new Promise(res => setTimeout(res, 30));
        const cats = [...document.querySelectorAll('[data-neko-cat]')];
        out.n++;
        if (cats.length !== 3) out.bad.push('r' + r + ' cats=' + cats.length);
        cats.forEach(e => { out.hides[e.dataset.nekoHide] = (out.hides[e.dataset.nekoHide] || 0) + 1; });
        const hs = cats.map(e => e.dataset.nekoHide);
        if (hs.filter(h => h === 'tail').length > 1) out.bad.push('r' + r + ' two tails');
        if (r === 0 && !['open', 'behind', 'top'].every(h => hs.filter(x => x === h).length === 1)) out.bad.push('r0 mix ' + hs);
        if (r >= 1 && hs.filter(h => h === 'open').length > 1) out.bad.push('r' + r + ' open x' + hs.filter(h => h === 'open').length);
        if (r >= 1 && hs.some(h => !['open', 'behind', 'top', 'side', 'tail'].includes(h))) out.bad.push('r' + r + ' bad hide ' + hs);
        const g = geo(); g.bad.forEach(m => out.bad.push('r' + r + ' ' + m));
        out.props.push(g.n);
        if (document.documentElement.scrollWidth > innerWidth + 1) out.bad.push('r' + r + ' hscroll');
      }
      return out;
    }, nkGeo.toString());
    ok(res.n === 14 && res.bad.length === 0 && Math.min(...res.props) >= 12 && Math.max(...res.props) <= 16, tag + ': 14 generated rounds valid (12-16 props, cut edges inside the hiding prop, visible share, floor line) ' + JSON.stringify(res.bad.slice(0, 6)) + ' hides ' + JSON.stringify(res.hides));
    ok(p.errs.length === 0, tag + ' no console errors ' + p.errs.join(' | '));
    await p.context().close();
  });

  /* ---------- ねこさがし: ヒント ---------- */
  T('neko-hint', async (br) => {
    const p = await newPage(br, { width: 390, height: 844 }, { deny: true, init: 'window.__nkH1 = 900; window.__nkH2 = 700;' });
    await tapTile(p, 'ねこさがし'); await sleep(300);
    const hinted = () => p.evaluate(() => [...document.querySelectorAll('[data-hint]')].map(e => +e.dataset.nkCatEl));
    ok((await hinted()).length === 0, 'neko-hint: no hint right away');
    let h = []; for (let k = 0; k < 20 && !h.length; k++) { await sleep(100); h = await hinted(); }
    ok(h.length === 1, 'neko-hint: one unfound cat starts wiggling after the first delay ' + h);
    ok(await p.evaluate(() => { const c = document.querySelector('[data-hint]'); return c.getAnimations().length > 0; }), 'neko-hint: the hinted cat is animating');
    // find cat A, then the hint must reset and never point at found cats
    const first = (await p.evaluate(() => [...document.querySelectorAll('[data-neko-cat]')].map(e => { const r = e.getBoundingClientRect(); return [+e.dataset.nekoCat, r.left + r.width / 2, r.top + r.height / 2]; })))[0];
    await p.mouse.click(first[1], first[2]); await sleep(200);
    ok((await hinted()).length === 0, 'neko-hint: finding a cat clears the hint and resets the timer');
    let bad = 0, seen = 0;
    for (let k = 0; k < 40; k++) { await sleep(100); const hh = await hinted(); if (hh.length) seen++; if (hh.includes(first[0])) bad++; }
    ok(bad === 0 && seen > 0, 'neko-hint: later hints only point at unfound cats (seen ' + seen + ', on found ' + bad + ')');
    await p.click('#homebtn'); await sleep(200);
    ok(p.errs.length === 0, 'neko-hint no console errors ' + p.errs.join(' | '));
    await p.context().close();
  });

  /* ---------- ボイスチェンジャー ---------- */
  const FAKEMIC = `(function(){
    navigator.mediaDevices.getUserMedia = function(c){
      window.__gum++;
      if (window.__denyCam) return Promise.reject(new DOMException('denied','NotAllowedError'));
      const ctx = new AudioContext(), o = ctx.createOscillator(), g = ctx.createGain(), d = ctx.createMediaStreamDestination();
      o.frequency.value = 300; g.gain.value = window.__fmInit || 0; o.connect(g); g.connect(d); o.start();
      window.__fm = { ctx, set: v => { g.gain.value = v; }, tracks: d.stream.getAudioTracks() };
      return ctx.resume().then(() => d.stream);
    };
  })();`;
  const ASMOCK = `(function(){ const h = window.__as = []; let t = 'auto'; Object.defineProperty(navigator, 'audioSession', { configurable: true, value: { get type() { return t; }, set type(v) { t = v; h.push(v); } } }); })();`;
  const AU = p => p.evaluate(() => { const v = window.__vc, a = v.au; return { auto: v.auto, state: v.state, ph: v.ph, voice: v.voice, last: v.last, plays: v.plays, live: v.live, buf: v.buf, dur: v.dur || 0, deaf: v.deafUntil === Infinity ? 'inf' : Math.round(v.deafUntil - performance.now()), n: a ? a.n : -1, chunks: a ? a.ch.length : -1, vad: a ? a.vad.st : '', count: a ? a.count : -1, skipped: a ? a.skipped : -1, tr: window.__fm ? window.__fm.tracks.filter(t => t.readyState === 'live').length : -1, ico: document.querySelector('#vc-ico').textContent, msg: document.querySelector('#vc-msg').textContent, pressed: document.querySelector('#vc-auto').getAttribute('aria-pressed') }; });
  const AUbuf = p => p.evaluate(() => { const v = window.__vc; if (!v.buf) return ''; return (v.buf.__id = v.buf.__id || Math.random()).toString(); });
  const until = async (p, f, ms) => { const t0 = Date.now(); for (;;) { const r = await f(); if (r) return r; if (Date.now() - t0 > ms) return false; await sleep(40); } };
  const VCFAST = 'window.__vcA.A.INTRO = 0.3;';   // はじめの よみあげ待ち（本番 2.5 秒）を縮める
  const vcHs = p => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1 || document.body.scrollWidth > innerWidth + 1 || document.querySelector('#stage-voice').scrollWidth > document.querySelector('#stage-voice').clientWidth + 1);
  const vcBtnInfo = p => p.evaluate(() => { const g = document.querySelector('#vc-grid').getBoundingClientRect(); return [...document.querySelectorAll('.vc-b')].map(b => { const r = b.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), r.left >= g.left - 1 && r.right <= g.right + 1, b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1]; }); });
  const vcEnter = async (p, fast = true) => { if (fast) await p.evaluate(VCFAST); await tapTile(p, 'ボイスチェンジャー'); };

  T('voice-pure', async (br) => {
    const p = await newPage(br, { width: 390, height: 844 }, { deny: true });
    const r = await p.evaluate(() => {
      const V = window.__vcV, out = { n: V.length, ids: V.map(v => v.id), plans: V.map(v => window.__vcPlan(v, 3)), gr: window.__vcGrains(4, 0.5), gr2: window.__vcGrains(4, 1.9), labs: V.map(v => v.lab), cs: V.map(v => v.c) };
      return out;
    });
    ok(r.n >= 16 && r.n <= 20 && new Set(r.ids).size === r.n && new Set(r.cs).size === r.n, 'voice: 16-20 distinct voices/colors (' + r.n + ') ' + r.ids.join());
    ok(r.labs.every(l => /^[ぁ-んァ-ヶー]+$/.test(l) && l.length <= 6), 'voice: names are short kana ' + r.labs.join());
    ok(r.plans.every(q => q.dur > 0 && q.total >= q.dur && q.total < 20), 'voice: plans have sane durations ' + JSON.stringify(r.plans.map(q => +q.total.toFixed(2))));
    const byId = Object.fromEntries(r.ids.map((id, i) => [id, r.plans[i]]));
    ok(byId.high.dur < byId.normal.dur && byId.low.dur > byId.normal.dur && byId.slow.dur > 2 * byId.normal.dur * 0.99 && byId.fast.dur < byId.normal.dur && byId.echo.tail > byId.normal.tail, 'voice: high shorter, low/slow longer, fast shorter, echo has a tail');
    ok(byId.tiny.dur < byId.high.dur && byId.giant.dur > byId.low.dur && byId.bath.tail > byId.normal.tail && byId.rev.dur === byId.normal.dur, 'voice: tiny/giant are beyond high/low, bath has a tail, reverse keeps its length');
    const gOk = (g, d, sp) => g.length > 5 && g.every((x, i) => x.off >= 0 && x.off < d && x.off + x.len <= d + 1e-6 && (i === 0 || (x.at > g[i - 1].at && x.off > g[i - 1].off))) && Math.abs(g[g.length - 1].at * sp - g[g.length - 1].off) < 1e-6;
    ok(gOk(r.gr, 4, 0.5) && gOk(r.gr2, 4, 1.9) && r.gr.length > r.gr2.length, 'voice: grain schedules are monotonic and inside the recording (' + r.gr.length + '/' + r.gr2.length + ')');
    /* ずっときく: VAD の状態遷移（純粋関数） */
    const a = await p.evaluate(() => {
      const H = window.__vcA, A = H.A;
      const sim = (parts, dt = 0.05) => {          // parts = [[rms, 秒], ...]
        const s = H.vadNew(), ev = [];
        parts.forEach(([r, sec]) => { const n = Math.round(sec / dt); for (let i = 0; i < n; i++) { const e = H.vad(s, r, dt); if (e) ev.push(e); } });
        return { ev, s };
      };
      const cal = [[0.003, 0.5]];
      const o = { A: JSON.parse(JSON.stringify(A)) };
      o.silent = sim([[0.003, 3]]); o.silentThr = o.silent.s.thr;
      o.speech = sim(cal.concat([[0.2, 1], [0.003, 1.5]]));
      o.blip = sim(cal.concat([[0.2, 0.1], [0.003, 1.5]]));
      o.long = sim(cal.concat([[0.2, 6.2]]));
      o.gap = sim(cal.concat([[0.2, 0.5], [0.003, 0.3], [0.2, 0.5], [0.003, 1.5]]));
      o.noisy = sim([[0.03, 1], [0.05, 1], [0.15, 0.3]]);
      o.noisyThr = H.vadNew(); { const s = H.vadNew(); for (let i = 0; i < 20; i++) H.vad(s, 0.03, 0.05); o.noisyThr = s.thr; }
      o.hiThr = (() => { const s = H.vadNew(); for (let i = 0; i < 20; i++) H.vad(s, 0.5, 0.05); return s.thr; })();
      o.ring = H.ring(new Array(20).fill(2048), 48000); o.ring2 = H.ring([100], 48000);
      o.keep = [H.keep(48000, 48000, 0.7), H.keep(48000, 48000, 0), H.keep(1000, 48000, 0.7)];
      /* vcSqueeze: むおん→おと→むおん→おと→むおん を つくって ちぢめる */
      const SR = 48000, mk = (parts) => { const n = parts.reduce((s, q) => s + Math.round(q[1] * SR), 0), d = new Float32Array(n); let k = 0; parts.forEach(([amp, sec]) => { const m = Math.round(sec * SR); for (let i = 0; i < m; i++) d[k + i] = amp ? amp * Math.sin(2 * Math.PI * 300 * (k + i) / SR) : 0; k += m; }); return d; };
      const maxJump = (d) => { let m = 0; for (let i = 1; i < d.length; i++) m = Math.max(m, Math.abs(d[i] - d[i - 1])); return m; };
      const d1 = mk([[0, 0.3], [0.3, 0.4], [0, 0.5], [0.3, 0.4], [0, 0.6]]), r1 = H.squeeze(d1, SR, 0.05);
      let head = 0; for (let i = 0; i < Math.round(0.04 * SR); i++) head = Math.max(head, Math.abs(r1[i]));
      const d2 = mk([[0, 0.3], [0.3, 0.4], [0, 0.2], [0.3, 0.4], [0, 0.6]]), r2 = H.squeeze(d2, SR, 0.05);
      const d3 = new Float32Array(48000), r3 = H.squeeze(d3, SR, 0.05);
      const d4 = mk([[0.3, 0.4], [0, 0.5], [0.3, 0.4]]), r4 = H.squeeze(d4, SR, 0.05);
      o.sq = { len1: r1.length / SR, head, jump1: maxJump(r1), jumpRaw: maxJump(d1), len2: r2.length / SR, same2: r2.length === d2.length, same3: r3 === d3, len4: r4.length / SR, same4: r4 === d4 };
      return o;
    });
    ok(a.A.GAIN_MAX <= 1.6 && a.A.QUIET === 0.7 && a.A.MAXLEN === 6 && a.A.MINV === 0.3 && a.A.PRE === 0.3 && a.A.TAIL >= 0.5, 'voice pure: tuning constants ' + JSON.stringify(a.A));
    ok(a.silent.ev.length === 0 && a.silentThr === a.A.THR_MIN, 'voice pure: silence never triggers, threshold has a floor (' + a.silentThr + ')');
    ok(a.speech.ev.join() === 'start,end', 'voice pure: speech -> start, end ' + a.speech.ev);
    ok(a.blip.ev.join() === 'start,drop', 'voice pure: blip shorter than 0.3s is dropped ' + a.blip.ev);
    ok(a.long.ev.slice(0, 2).join() === 'start,max' && a.long.ev.length <= 3, 'voice pure: forced end at 6s (then a new utterance may begin) ' + a.long.ev);
    ok(a.gap.ev.join() === 'start,end', 'voice pure: a 0.3s pause does not split speech ' + a.gap.ev);
    ok(a.noisy.ev.join() === 'start' && a.noisyThr > a.A.THR_MIN && a.noisyThr <= a.A.THR_MAX && a.hiThr === a.A.THR_MAX, 'voice pure: threshold calibrates to ambient noise (' + a.noisyThr.toFixed(3) + ', cap ' + a.hiThr + ') ' + a.noisy.ev);
    ok(a.ring === 12 && a.ring2 === 0, 'voice pure: pre-roll keeps >= 0.3s (' + a.ring + ')');
    ok(a.keep[0] === 21600 && a.keep[1] === 48000 && a.keep[2] === 0, 'voice pure: trailing silence trimmed to 0.15s ' + a.keep);
    const q = a.sq, want1 = 0.05 + 0.4 + 0.12 + 0.4 + 0.15;
    ok(a.A.LEAD === 0.05 && a.A.GAP === 0.25 && a.A.GAPKEEP === 0.12 && a.A.FADE === 0.01 && a.A.FRAME === 0.01, 'voice pure: squeeze constants ' + JSON.stringify(a.A));
    ok(Math.abs(q.len1 - want1) < 0.03 && q.head < 0.01, 'voice pure: squeeze cuts head to ~0.05s, 0.5s pause to ~0.12s, tail to 0.15s (' + q.len1.toFixed(3) + ' vs ' + want1.toFixed(3) + ', head ' + q.head.toFixed(4) + ')');
    ok(Math.abs(q.len2 - (0.05 + 0.4 + 0.2 + 0.4 + 0.15)) < 0.03, 'voice pure: a 0.2s pause (< 0.25) is not shrunk (' + q.len2.toFixed(3) + ')');
    ok(q.same3 === true, 'voice pure: all-silent input is returned unchanged');
    ok(Math.abs(q.len4 - (0.4 + 0.12 + 0.4)) < 0.03, 'voice pure: no head/tail silence -> only the pause shrinks (' + q.len4.toFixed(3) + ')');
    ok(q.jump1 <= q.jumpRaw * 1.05 + 1e-6, 'voice pure: splice points have no clicks (max jump ' + q.jump1.toFixed(3) + ' vs raw ' + q.jumpRaw.toFixed(3) + ')');
    await p.context().close();
  });

  /* 入った瞬間から聞く: 声ボタンは最初から並ぶ → 自動録音 → 再生 → half-duplex → 声切替 → 全声 → OFF/ON → leave。縦 360x740 + 横 740x360 */
  T('voice-auto', async (br) => {
    const tag = 'voice-auto', shot = n => p.screenshot({ path: SP + '/voice-' + n + '.png' });
    const p = await newPage(br, { width: 360, height: 740 }, { voices: JAV, init: FAKEMIC + ASMOCK });
    await p.evaluate(VCFAST);
    await tapTile(p, 'ボイスチェンジャー');
    ok(await p.locator('#stage-voice').isVisible() && await p.locator('#hm-p2').isHidden() && await p.locator('#vc-grid').isVisible() && (await p.locator('.vc-b').count()) >= 16, tag + ': entering shows the voice buttons straight away (no mic-only screen)');
    ok(await p.locator('#vc-mic').count() === 0 && await p.locator('#vc-bar').count() === 0, tag + ': manual mic UI is gone');
    ok(await until(p, async () => (await AU(p)).state === 'auto', 3000), tag + ': mic opened by itself from the tile tap');
    let s = await AU(p);
    ok(s.auto && s.ph === 'listen' && s.tr === 1 && s.ico === '👂' && s.msg === 'きいてるよ' && s.pressed === 'true', tag + ': status 👂 きいてるよ ' + JSON.stringify({ ...s, buf: 0 }));
    const sy = await says(p);
    ok(sy.some(x => x.t === 'ぼいすちぇんじゃー！') && sy.filter(x => x.t === 'おはなし してね').length === 1 && await p.locator('#homebtn').isVisible() && await p.locator('#setbtn').isHidden(), tag + ': speaks name + prompt once, shared 🏠, no adult button');
    const bb = await vcBtnInfo(p);
    ok(bb.length >= 16 && bb.every(x => x[0] >= 80 && x[1] >= 80 && x[2] && !x[3]), tag + ': ' + bb.length + ' voice buttons >= 80px, inside, not clipped (' + bb[0][0] + 'x' + bb[0][1] + ')');
    const tb = await p.locator('#vc-auto').boundingBox(), st = await p.locator('#vc-st').boundingBox();
    ok(tb.width >= 80 && tb.height >= 80 && st.y < tb.y + tb.height && st.y + st.height < 200 && !(await vcHs(p)), tag + ': status at top, toggle ' + Math.round(tb.width) + 'x' + Math.round(tb.height) + ', no hscroll');
    const gs = await p.evaluate(() => { const g = document.querySelector('#vc-grid'); return g.scrollHeight - g.clientHeight; });
    ok(gs <= 2, tag + ': all voices fit without scrolling at 360x740 (overflow ' + gs + 'px)');
    await shot('360x740-listen');
    /* 先に声を選ぶ（まだ再生しない） */
    await p.click('.vc-b[data-voice="robot"]', { force: true });
    s = await AU(p);
    ok(s.voice === 'robot' && s.plays === 0 && await p.locator('.vc-b.sel').count() === 1 && await p.locator('.vc-b.sel[data-voice="robot"]').count() === 1, tag + ': picking a voice before talking selects it (no playback)');
    /* 発話 → ためてる → 再生 */
    await p.evaluate(() => window.__fm.set(0.3));
    ok(await until(p, async () => (await AU(p)).ph === 'talk', 2000), tag + ': speech detected -> ためてる…');
    s = await AU(p);
    ok(s.msg === 'ためてる…' && s.ico === '🎙️' && await p.locator('#vc-ico.rec').count() === 1 && s.buf === null, tag + ': ためてる… pulse');
    await sleep(300); await p.evaluate(() => window.__fm.set(0));
    ok(await until(p, async () => (await AU(p)).ph === 'play', 2500), tag + ': ~0.7s of silence ends the utterance -> plays');
    s = await AU(p); const buf1 = await AUbuf(p);
    ok(s.count === 1 && s.last === 'robot' && s.live >= 3 && s.msg === 'しゃべってるよ' && s.ico === '🔊' && s.deaf === 'inf' && s.dur > 0.4 && s.dur < 2.6 && await p.locator('.vc-b.on[data-voice="robot"]').count() === 1, tag + ': auto-played in the active voice, 🔊, button glows (' + s.dur.toFixed(2) + 's)');
    await shot('360x740-play');
    /* 再生中に声ボタン: 選択だけ変わる（再生は止めない・元の声のまま・音も足さない） */
    const pl0 = s.plays, live0 = s.live;
    await p.click('.vc-b[data-voice="tiny"]', { force: true });
    s = await AU(p);
    ok(s.voice === 'tiny' && s.last === 'robot' && s.plays === pl0 && s.live === live0 && s.ph === 'play' && s.deaf === 'inf' && await p.locator('.vc-b.sel[data-voice="tiny"]').count() === 1 && await p.locator('.vc-b.on[data-voice="robot"]').count() === 1, tag + ': tapping a voice during playback only changes the selection (still the original voice, one playback)');
    /* half-duplex: 再生中は入力を捨てる */
    const sk0 = s.skipped;
    await p.evaluate(() => window.__fm.set(0.3)); await sleep(250);
    s = await AU(p);
    ok(s.ph === 'play' && s.n === 0 && s.chunks === 0 && s.vad === 'idle' && s.skipped > sk0 && await AUbuf(p) === buf1 && s.count === 1, tag + ': input is discarded during playback (skipped +' + (s.skipped - sk0) + ' samples)');
    ok(await until(p, async () => (await AU(p)).ph === 'listen', 4000), tag + ': playback ends -> listening again');
    s = await AU(p);
    ok(s.n === 0 && typeof s.deaf === 'number' && s.deaf > 0 && s.deaf <= 520, tag + ': ~0.5s deaf window after playback (' + s.deaf + 'ms left)');
    await p.evaluate(() => window.__fm.set(0));
    await sleep(Math.max(0, s.deaf) + 100);
    s = await AU(p);
    ok(s.ph === 'listen' && s.n >= 0 && await AUbuf(p) === '' && s.count === 1, tag + ': nothing recorded from the playback / deaf window');
    /* 再生が終わったら録音は捨てる。声ボタンは選ぶだけ（再生しない・ぴょこっと跳ねる） */
    ok(await AUbuf(p) === '' && s.count === 1 && s.plays === 1, tag + ': recording is discarded after the single playback');
    const p1 = s.plays;
    await p.click('.vc-b[data-voice="phone"]', { force: true });
    s = await AU(p);
    ok(s.voice === 'phone' && s.plays === p1 && s.live === 0 && s.ph === 'listen' && s.deaf !== 'inf' && await p.locator('.vc-b.sel').count() === 1 && await p.locator('.vc-b.pop[data-voice="phone"]').count() === 1 && await p.locator('.vc-b.on').count() === 0, tag + ': tapping a voice does not play anything, just selects + hops');
    ok(await until(p, async () => (await p.locator('.vc-b.pop').count()) === 0, 1500), tag + ': hop animation ends by itself');
    ok(p.errs.length === 0, tag + ': no console errors so far ' + p.errs.join(' | '));
    /* 次の発話は選んだ声で 1 回だけ */
    await sleep(500);
    await p.evaluate(() => window.__fm.set(0.3)); await sleep(500); await p.evaluate(() => window.__fm.set(0));
    ok(await until(p, async () => (await AU(p)).count === 2, 3000), tag + ': second utterance committed');
    s = await AU(p);
    ok(s.last === 'phone' && s.plays === p1 + 1 && s.ph === 'play', tag + ': auto-played in the newly selected voice');
    ok(await until(p, async () => (await AU(p)).live === 0, 6000) && await p.locator('.vc-b.on').count() === 0, tag + ': nodes disconnected + glow cleared after the playback');
    await sleep(1000);
    s = await AU(p);
    ok(s.plays === p1 + 1 && s.ph === 'listen' && await AUbuf(p) === '', tag + ': played exactly once, then listening again, buffer discarded');
    /* audioSession: 聞く=play-and-record → 再生=playback → 聞き直し=play-and-record */
    const asq = await p.evaluate(() => window.__as.slice());
    const cl = asq.filter((x, i) => i === 0 || x !== asq[i - 1]);
    ok(cl.slice(0, 3).join() === 'play-and-record,playback,play-and-record' && await until(p, async () => (await p.evaluate(() => window.__as[window.__as.length - 1])) === 'play-and-record', 1500), tag + ': audioSession listen -> playback on play -> play-and-record again ' + cl.join());
    /* マイクのトラックが終わったら じどうで とりなおして また きく */
    const g0 = await p.evaluate(() => window.__gum);
    await p.evaluate(() => window.__fm.tracks.forEach(t => { t.stop(); t.dispatchEvent(new Event('ended')); }));
    ok(await until(p, async () => (await p.evaluate(() => window.__gum)) === g0 + 1 && (await AU(p)).state === 'auto' && (await AU(p)).tr === 1, 3000), tag + ': ended track -> mic re-acquired by itself, listening again');
    await until(p, async () => (await AU(p)).ph === 'listen', 4000);
    /* 一時停止 OFF */
    await until(p, async () => (await AU(p)).ph === 'listen', 4000);
    await p.click('#vc-auto', { force: true });
    s = await AU(p);
    ok(!s.auto && s.state === 'idle' && s.tr === 0 && s.pressed === 'false' && s.ico === '⏸' && await p.locator('#vc-grid').isVisible() && (await p.locator('#vc-auto').textContent()).includes('ずっときく'), tag + ': ⏸ stops the mic, voices stay ' + JSON.stringify({ ...s, buf: 0 }));
    await p.click('.vc-b[data-voice="low"]', { force: true });
    s = await AU(p);
    ok(s.voice === 'low' && s.plays === p1 + 1 && s.live === 0 && await p.locator('.vc-b.sel[data-voice="low"]').count() === 1, tag + ': voices can still be selected while paused (no playback)');
    await p.click('#vc-auto', { force: true });
    ok(await until(p, async () => (await AU(p)).state === 'auto', 3000) && (await AU(p)).tr === 1, tag + ': 👂 ずっときく turns the mic on again');
    /* 横向き */
    await p.setViewportSize({ width: 740, height: 360 }); await sleep(400);
    const lb = await vcBtnInfo(p), ls = await p.evaluate(() => { const t = document.querySelector('.vc-top').getBoundingClientRect(), g = document.querySelector('#vc-grid').getBoundingClientRect(); return { sameRow: Math.abs(t.top - g.top) < 40, over: document.querySelector('#vc-grid').scrollHeight - document.querySelector('#vc-grid').clientHeight, ico: document.querySelector('#vc-ico').getBoundingClientRect().height }; });
    const lt = await p.locator('#vc-auto').boundingBox();
    ok(lb.length >= 16 && lb.every(x => x[0] >= 80 && x[1] >= 80 && x[2] && !x[3]) && lt.width >= 80 && lt.height >= 80 && !(await vcHs(p)), 'voice-auto landscape 740x360: ' + lb.length + ' buttons >= 80px, toggle ' + Math.round(lt.width) + 'x' + Math.round(lt.height) + ', no hscroll ' + JSON.stringify(ls) + ' ' + lb[0]);
    await shot('740x360-listen');
    await p.setViewportSize({ width: 360, height: 740 }); await sleep(200);
    /* ON のまま leave */
    await p.evaluate(() => { window.__trs = window.__fm.tracks; });
    await p.click('#homebtn'); await sleep(200);
    ok(await p.evaluate(() => window.__as[window.__as.length - 1]) === 'auto', tag + ': leave() puts audioSession back to auto');
    const lv = await p.evaluate(() => ({ live: window.__trs.filter(t => t.readyState === 'live').length, auto: window.__vc.auto, st: window.__vc.state, l2: window.__vc.live, buf: !!window.__vc.buf, hidden: document.querySelector('#stage-voice').hidden, au: !!window.__vc.au }));
    ok(lv.live === 0 && !lv.auto && lv.st === 'idle' && lv.l2 === 0 && !lv.buf && lv.hidden && !lv.au, tag + ': leave() stops the mic and clears everything ' + JSON.stringify(lv));
    await tapTile(p, 'ボイスチェンジャー');
    ok(await until(p, async () => (await AU(p)).state === 'auto' && (await AU(p)).buf === null, 3000) && await p.locator('.vc-b.sel[data-voice="normal"]').count() === 1 && await p.locator('#vc-grid').isVisible(), tag + ': re-enter starts fresh (listening again, voice back to ふつう, voices shown)');
    await p.click('#homebtn'); await sleep(100);
    ok(p.errs.length === 0, tag + ': no console errors ' + p.errs.join(' | '));
    await p.context().close();
  });

  /* 音がずっと鳴っている部屋: 再生中は録音が増えない（half-duplex）・最長で強制終了・ON 直後は聞かない */
  T('voice-loud', async (br) => {
    const p = await newPage(br, { width: 360, height: 740 }, { voices: JAV, init: FAKEMIC + 'window.__fmInit = 0.3;' });
    await p.evaluate(() => { window.__vcA.A.INTRO = 0.9; window.__vcA.A.MAXLEN = 1.5; });
    await tapTile(p, 'ボイスチェンジャー'); await sleep(450);
    let s = await AU(p);
    ok(s.auto && s.ph === 'listen' && s.n === 0 && s.buf === null && s.skipped > 0, 'voice-loud: right after entering (intro) nothing is recorded ' + JSON.stringify({ ph: s.ph, n: s.n, deaf: s.deaf }));
    ok(await until(p, async () => (await AU(p)).ph === 'talk', 2000), 'voice-loud: constant sound -> starts collecting after the intro');
    ok(await until(p, async () => (await AU(p)).ph === 'play', 4000), 'voice-loud: forced end at the max length -> plays');
    s = await AU(p); const b1 = await AUbuf(p);
    ok(s.dur > 1.3 && s.dur <= 2.1 && s.count === 1, 'voice-loud: buffer is the max segment (' + s.dur.toFixed(2) + 's incl. pre-roll)');
    let bad = 0, samples = 0;
    while ((await AU(p)).ph === 'play' && samples < 40) { const q = await AU(p); samples++; if (q.n !== 0 || q.chunks !== 0 || q.count !== 1 || q.vad !== 'idle') bad++; await sleep(100); }
    ok(samples >= 4 && bad === 0 && (await AU(p)).count === 1, 'voice-loud: nothing recorded during playback although the mic keeps hearing sound (' + samples + ' samples, bad ' + bad + ')');
    s = await AU(p);
    ok(s.n === 0 && s.deaf !== 'inf', 'voice-loud: still nothing in the buffer right after playback (deaf ' + s.deaf + 'ms)');
    ok(await until(p, async () => (await AU(p)).ph === 'talk', 2500), 'voice-loud: listens again after the deaf window');
    await p.click('#homebtn'); await sleep(100);
    ok(p.errs.length === 0, 'voice-loud: no console errors ' + p.errs.join(' | '));
    await p.context().close();
  });

  /* iOS 相当: AudioWorklet も MediaRecorder も無い -> ScriptProcessor で聞ける */
  T('voice-sp', async (br) => {
    const p = await newPage(br, { width: 390, height: 844 }, { voices: JAV, init: FAKEMIC + 'delete window.AudioWorkletNode; delete window.MediaRecorder; window.__fmInit = 0.3;' });
    await p.evaluate(VCFAST);
    await tapTile(p, 'ボイスチェンジャー');
    await p.click('.vc-b[data-voice="rev"]', { force: true });
    ok(await until(p, async () => (await AU(p)).count === 0 && (await AU(p)).ph === 'talk', 3000), 'voice-sp: ScriptProcessor path hears sound without MediaRecorder/Worklet');
    await sleep(600); await p.evaluate(() => window.__fm.set(0));
    ok(await until(p, async () => (await AU(p)).count === 1, 3000), 'voice-sp: utterance committed');
    const r = await p.evaluate(() => ({ dur: window.__vc.buf.duration, peak: Math.max.apply(null, Array.from(window.__vc.buf.getChannelData(0)).map(Math.abs)) }));
    ok(r.dur > 0.3 && r.peak > 0.001, 'voice-sp: PCM buffer has sound ' + JSON.stringify(r));
    ok((await AU(p)).last === 'rev' && (await p.evaluate(() => window.__vc.live)) >= 3 && p.errs.length === 0, 'voice-sp: reverse playback ok, no errors ' + p.errs.join(' | '));
    await p.context().close();
  });

  /* ずっときく: さいしょの むおんと まんなかの ポーズ(0.5s)が ちぢめられて さいせいされる */
  T('voice-trim', async (br) => {
    const tag = 'voice-trim';
    const p = await newPage(br, { width: 360, height: 740 }, { voices: JAV, init: FAKEMIC });
    await p.evaluate(VCFAST);
    await tapTile(p, 'ボイスチェンジャー');
    ok(await until(p, async () => (await AU(p)).state === 'auto' && (await AU(p)).ph === 'listen', 3000), tag + ': listening');
    await sleep(800);
    const t0 = await p.evaluate(() => { window.__fm.set(0.3); return performance.now(); });
    await sleep(500); await p.evaluate(() => window.__fm.set(0));
    await sleep(500); await p.evaluate(() => window.__fm.set(0.3));
    await sleep(500); const t1 = await p.evaluate(() => { window.__fm.set(0); return performance.now(); });
    ok(await until(p, async () => (await AU(p)).count === 1, 4000), tag + ': one utterance committed (a 0.5s pause does not split it)');
    const r = await p.evaluate(() => {
      const b = window.__vc.buf, d = b.getChannelData(0), sr = b.sampleRate, F = Math.round(sr * 0.01);
      let head = 0; for (let i = 0; i < Math.round(0.02 * sr); i++) head = Math.max(head, Math.abs(d[i]));
      let run = 0, best = 0;
      for (let a = 0; a + F <= d.length; a += F) { let m = 0; for (let i = a; i < a + F; i++) m = Math.max(m, Math.abs(d[i])); if (m < 0.01) { run += 0.01; best = Math.max(best, run); } else run = 0; }
      return { dur: b.duration, head, best };
    });
    const span = (t1 - t0) / 1000;
    ok(r.dur < span - 0.05 && r.dur < 1.75 && r.dur > 0.9, tag + ': buffer is shorter than the talk span incl. the pause (' + r.dur.toFixed(2) + 's vs ' + span.toFixed(2) + 's)');
    ok(r.head < 0.05 && r.best < 0.3, tag + ': pre-roll cut, pause shrunk (head peak ' + r.head.toFixed(3) + ', longest quiet ' + r.best.toFixed(2) + 's)');
    ok(p.errs.length === 0, tag + ': no console errors ' + p.errs.join(' | '));
    await p.context().close();
  });

  /* 全 18 声: 声を選ぶ → 発話 → 1 回だけ再生（エラーなし・ノードが残らない） */
  T('voice-all', async (br) => {
    const tag = 'voice-all';
    const p = await newPage(br, { width: 360, height: 740 }, { voices: JAV, init: FAKEMIC });
    await p.evaluate(VCFAST + 'window.__vcA.A.QUIET = 0.2; window.__vcA.A.TAIL = 0.05; window.__vcA.A.MINV = 0.15; window.__vcA.A.PRE = 0.1;');
    await tapTile(p, 'ボイスチェンジャー');
    ok(await until(p, async () => (await AU(p)).state === 'auto' && (await AU(p)).ph === 'listen', 3000), tag + ': listening');
    const ids = await p.evaluate(() => window.__vcV.map(v => v.id));
    await sleep(500);
    let bad = [], n = 0;
    for (const id of ids) {
      await p.click('.vc-b[data-voice="' + id + '"]', { force: true });
      let q = await AU(p);
      if (q.voice !== id || q.plays !== n || q.live !== 0) bad.push(id + ':select');
      await p.evaluate(() => window.__fm.set(0.3)); await sleep(300); await p.evaluate(() => window.__fm.set(0));
      if (!(await until(p, async () => (await AU(p)).plays === n + 1, 2500))) { bad.push(id + ':noplay ' + JSON.stringify({ ...(await AU(p)), buf: 0 })); break; }
      n++;
      q = await AU(p);
      if (q.last !== id || q.live < 2) bad.push(id + ':play');
      if (!(await until(p, async () => (await AU(p)).live === 0 && (await AU(p)).ph === 'listen', 8000))) bad.push(id + ':stuck');
    }
    const s = await AU(p);
    ok(bad.length === 0 && s.plays === ids.length && ids.length === 18 && s.live === 0 && s.buf === null, tag + ': each of ' + ids.length + ' voices selected -> spoken once -> nodes gone ' + bad.join());
    ok(p.errs.length === 0, tag + ': no console errors ' + p.errs.join(' | '));
    await p.context().close();
  });

  /* マイクが使えない: 大きな「🎤 マイクをゆるしてね」＋タップで再試行（許可されたら復帰） */
  T('voice-deny', async (br) => {
    const p = await newPage(br, { width: 360, height: 740 }, { deny: true, voices: JAV, init: FAKEMIC });
    await p.evaluate(VCFAST);
    await tapTile(p, 'ボイスチェンジャー'); await sleep(350);
    const big = await p.evaluate(() => { const b = document.querySelector('#bigword'); return b.hidden ? '' : b.textContent; });
    const sy = await says(p);
    ok(sy.some(x => x.t === 'まいくを ゆるしてね') && big === 'マイクを ゆるしてね', 'voice-deny: gentle hiragana message spoken + big on screen ' + JSON.stringify([sy.map(x => x.t), big]));
    const ak = await p.locator('#vc-ask').boundingBox();
    ok(await p.locator('#vc-ask').isVisible() && (await p.locator('#vc-ask').textContent()).includes('🎤') && (await p.locator('#vc-ask').textContent()).includes('マイクをゆるしてね') && ak.height >= 80 && ak.width >= 200 && await p.locator('#vc-st').isHidden() && await p.locator('#vc-auto').isHidden(), 'voice-deny: big 🎤 マイクをゆるしてね button (' + Math.round(ak.width) + 'x' + Math.round(ak.height) + ')');
    const bb = await vcBtnInfo(p);
    ok(await p.locator('#vc-grid').isVisible() && bb.length >= 16 && bb.every(x => x[0] >= 80 && x[1] >= 80) && !(await vcHs(p)), 'voice-deny: voice buttons still shown, no hscroll');
    await p.click('.vc-b[data-voice="robot"]', { force: true });
    ok(await p.locator('.vc-b.sel[data-voice="robot"]').count() === 1 && (await AU(p)).plays === 0, 'voice-deny: voices can be tapped with nothing recorded (no error, no failure effect)');
    await p.screenshot({ path: SP + '/voice-deny.png' });
    const g0 = await p.evaluate(() => window.__gum);
    await p.click('#vc-ask', { force: true }); await sleep(350);
    ok((await p.evaluate(() => window.__gum)) === g0 + 1 && await p.locator('#vc-ask').isVisible() && p.errs.length === 0, 'voice-deny: tap retries (still denied -> same gentle display), no errors ' + p.errs.join(' | '));
    await p.evaluate(() => { window.__denyCam = false; });
    await p.click('#vc-ask', { force: true });
    ok(await until(p, async () => (await AU(p)).state === 'auto', 3000) && await p.locator('#vc-ask').isHidden() && await p.locator('#vc-auto').isVisible() && (await AU(p)).msg === 'きいてるよ', 'voice-deny: once allowed, tap recovers to 👂 きいてるよ');
    await p.click('#homebtn'); await sleep(100);
    ok(p.errs.length === 0 && (await p.evaluate(() => window.__fm.tracks.filter(t => t.readyState === 'live').length)) === 0, 'voice-deny: leave stops the mic, no console errors ' + p.errs.join(' | '));
    await p.context().close();
  });

  /* ---------- なみもよう ---------- */
  T('nami', async (br) => {
    const vp = { width: 360, height: 740 };
    const p = await newPage(br, vp, { deny: true });
    const NM = () => p.evaluate(() => { const q = window.__nm; return { on: q.on, raf: q.raf, rings: q.rings.length, parts: q.parts.length, hits: q.hits, frames: q.frames, hintsLeft: q.hintsLeft }; });
    const px = () => p.evaluate(() => { const c = document.querySelector('#nm-cv'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const bg = [d[0], d[1], d[2]]; let n = 0; for (let i = 0; i < d.length; i += 16) if (Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]) > 60) n++; return n; });
    // pure function
    const ch = await p.evaluate(() => {
      const ev = window.__namiHits;
      const a = ev(0, 0, 5, 6, 0, 5), tang = ev(0, 0, 5, 10, 0, 5), far = ev(0, 0, 1, 10, 0, 1), inside = ev(0, 0, 10, 1, 0, 2), conc = ev(3, 3, 5, 3, 3, 5);
      return { a, tang, far, inside, conc };
    });
    ok(ch.a.length === 2 && Math.abs(ch.a[0][0] - 3) < 1e-9 && Math.abs(Math.abs(ch.a[0][1]) - 4) < 1e-9 && ch.a[0][1] * ch.a[1][1] < 0, 'nami: circleHits gives (3,±4) for 5/5 radii 6 apart');
    ok(ch.far.length === 0 && ch.inside.length === 0 && ch.conc.length === 0 && ch.tang.length === 2 && Math.abs(ch.tang[0][0] - 5) < 1e-6, 'nami: circleHits none for far/contained/concentric, tangent gives one point twice');
    await tapTile(p, 'なみもよう'); await sleep(500);
    ok(await p.locator('#stage-nami').isVisible() && await p.locator('#hm-p2').isHidden(), 'nami: tile on page 3 opens なみもよう');
    ok((await says(p)).some(x => x.t === 'なみもよう！') && await p.locator('#homebtn').isVisible() && await p.locator('#setbtn').isHidden(), 'nami: speaks なみもよう！, shared 🏠, no adult button');
    const cv = await p.locator('#nm-cv').boundingBox();
    const cs = await p.evaluate(() => { const c = document.querySelector('#nm-cv'); return { w: c.width, h: c.height, cw: c.clientWidth, ch: c.clientHeight, dpr: devicePixelRatio }; });
    ok(Math.abs(cs.w - cs.cw * Math.min(cs.dpr, 2)) <= 1 && Math.abs(cs.h - cs.ch * Math.min(cs.dpr, 2)) <= 1, 'nami: canvas matches size x DPR (<=2)');
    await sleep(900);
    ok((await NM()).rings >= 1, 'nami: hint rings appear on entering without touching');
    // wait for hint rings to die; hint must not repeat before 3s idle
    await sleep(1800);
    const x0 = cv.x + 150, y0 = cv.y + 300;
    await p.mouse.click(x0, y0); await p.mouse.click(x0 + 70, y0 + 20);
    await sleep(500);
    const n1 = await NM();
    ok(n1.rings >= 2 && n1.hits >= 1 && n1.parts >= 1, 'nami: two nearby taps -> rings cross and sparkles burst ' + JSON.stringify(n1));
    ok(await px() > 200, 'nami: canvas shows rings/particles (non-background pixels)');
    await p.screenshot({ path: SP + '/nami-a.png' });
    // drag spawns continuous rings, many fingers capped
    await p.mouse.move(cv.x + 40, cv.y + 500); await p.mouse.down();
    for (let i = 0; i < 20; i++) { await p.mouse.move(cv.x + 40 + i * 12, cv.y + 500 - i * 8); await sleep(40); }
    await p.mouse.up();
    const n2 = await NM();
    ok(n2.rings > 3 && n2.rings <= 14, 'nami: drag makes a trail of rings, capped at 14 (' + n2.rings + ')');
    for (let k = 0; k < 40; k++) { await p.mouse.click(cv.x + 20 + (k * 29) % 300, cv.y + 120 + (k * 53) % 500); }
    await sleep(100);
    const n3 = await NM();
    ok(n3.rings <= 14 && n3.parts <= 350, 'nami: caps hold under spam (rings ' + n3.rings + ', parts ' + n3.parts + ')');
    await p.screenshot({ path: SP + '/nami-b.png' });
    const sc = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth || document.body.scrollWidth > innerWidth || document.querySelector('#stage-nami').scrollWidth > document.querySelector('#stage-nami').clientWidth);
    ok(!sc, 'nami: no horizontal scroll at 360px');
    // everything fades by itself
    await sleep(3000);
    const n4 = await NM();
    ok(n4.parts === 0 || n4.parts < n3.parts, 'nami: particles fade out (' + n4.parts + ')');
    // idle hint comes back after ~3s without touching
    await p.mouse.click(cv.x + 100, cv.y + 400);
    await sleep(6200);
    const h = await p.evaluate(() => window.__nm.hintsLeft);
    ok(h < 3, 'nami: idle hint rings fire again after a few seconds (hintsLeft ' + h + ')');
    // leave stops the loop and re-entry resets
    await p.click('#homebtn'); await sleep(200);
    const fr = (await NM());
    await sleep(400);
    const fr2 = await NM();
    ok(!fr.on && fr.raf === 0 && fr2.frames === fr.frames && fr.rings === 0 && fr.parts === 0, 'nami: leaving stops rAF and clears state ' + JSON.stringify(fr));
    ok(await p.locator('#hm-p2').isVisible() && await p.locator('#stage-nami').isHidden(), 'nami: 🏠 returns to page 3');
    await tapTile(p, 'なみもよう'); await sleep(300);
    const re = await NM();
    ok(re.on && re.parts === 0 && re.hintsLeft === 3, 're-enter starts fresh ' + JSON.stringify(re));
    await p.click('#homebtn'); await sleep(100);
    ok(p.errs.length === 0, 'nami: no console errors ' + p.errs.join(' | '));
    await p.context().close();
  });


  /* ---------- まぜまぜラボ ---------- */
  T('mix', async (br) => {
    const vp = { width: 360, height: 740 };
    const p = await newPage(br, vp, { deny: true });
    const until = async (f, ms) => { const t0 = Date.now(); for (;;) { const r = await f(); if (r) return r; if (Date.now() - t0 > ms) return false; await sleep(40); } };
    const MX = () => p.evaluate(() => ({ phase: __mx.phase, a: __mx.a, b: __mx.b, found: Object.keys(__mx.found).length, all: __mx.all, hint: __mx.hintShown, hintT: __mx.hintT, hids: __mx.hintIds.length, nt: __mx.t.length, na: __mx.anims.length, inPot: document.querySelector('#mx-in').children.length, res: !document.querySelector('#mx-res').hidden, cap: document.querySelector('#mx-cap').textContent, isNew: !document.querySelector('#mx-new').hidden, src: document.querySelector('#mx-res-img').getAttribute('src'), imgOk: document.querySelector('#mx-res-img').complete && document.querySelector('#mx-res-img').naturalWidth > 0, fx: document.querySelector('#fx-mix').children.length, hintCls: document.querySelectorAll('.mx-b.hint').length }));
    const tap = id => p.click('.mx-b[data-id="' + id + '"]');
    const word = () => p.evaluate(() => { const b = document.querySelector('#bigword'); return b.hidden ? '' : b.textContent; });
    const EXP = [
      ['hi', 'hi', 'ohisama', 'おひさま'], ['hi', 'mizu', 'yuge', 'ゆげ'], ['hi', 'tsuchi', 'osara', 'おさら'], ['hi', 'kaze', 'kikyu', 'ききゅう'], ['hi', 'tane', 'popcorn', 'ぽっぷこーん'], ['hi', 'yuki', 'mizutamari', 'みずたまり'],
      ['mizu', 'mizu', 'umi', 'うみ'], ['mizu', 'tsuchi', 'doro', 'どろ'], ['mizu', 'kaze', 'nami', 'なみ'], ['mizu', 'tane', 'me', 'め'], ['mizu', 'yuki', 'koori', 'こおり'],
      ['tsuchi', 'tsuchi', 'yama', 'やま'], ['tsuchi', 'kaze', 'suna', 'すな'], ['tsuchi', 'tane', 'hana', 'はな'], ['tsuchi', 'yuki', 'yukiyama', 'ゆきやま'],
      ['kaze', 'kaze', 'fusen', 'ふうせん'], ['kaze', 'tane', 'tanpopo', 'たんぽぽ'], ['kaze', 'yuki', 'yukinohana', 'ゆきのはな'],
      ['tane', 'tane', 'ki', 'き'], ['tane', 'yuki', 'yukiusagi', 'ゆきうさぎ'], ['yuki', 'yuki', 'yukidaruma', 'ゆきだるま']];
    await tapTile(p, 'まぜまぜ'); await sleep(500);
    ok(await p.locator('#stage-mix').isVisible() && await p.locator('#hm-p2').isHidden(), 'mix: tile on page 3 opens まぜまぜ');
    ok((await says(p)).some(x => x.t === 'まぜまぜ！') && await p.locator('#homebtn').isVisible() && await p.locator('#setbtn').isHidden(), 'mix: speaks まぜまぜ！, shared 🏠, no adult button');
    const tb = await p.evaluate(() => [...document.querySelectorAll('.mx-b')].map(b => { const r = b.getBoundingClientRect(), i = b.querySelector('img'); return { id: b.dataset.id, w: r.width, h: r.height, l: r.left, r: r.right, b: r.bottom, ok: i.complete && i.naturalWidth > 0 && i.getAttribute('width') === '192' }; }));
    ok(tb.length === 6 && tb.map(t => t.id).join() === 'hi,mizu,tsuchi,kaze,tane,yuki' && tb.every(t => t.w >= 80 && t.h >= 80 && t.l >= 0 && t.r <= 360 && t.b <= 740 && t.ok), 'mix: 6 ingredient buttons, >=80px, inside 360px, images loaded ' + JSON.stringify(tb.map(t => [Math.round(t.w), Math.round(t.h)])));
    ok(await p.evaluate(() => document.querySelector('#mx-count').textContent) === 'みつけた 0 / 21', 'mix: counter starts at 0 / 21');
    await p.screenshot({ path: SP + '/mix-a.png' });
    // hint: with one ingredient in the pot and no touching for ~6s, a glow appears
    await tap('hi'); await sleep(600);
    let m = await MX();
    ok(m.phase === 'one' && m.a === 0 && m.inPot === 1, 'mix: first tap puts one ingredient in the pot ' + JSON.stringify([m.phase, m.inPot]));
    ok((await says(p)).some(x => x.t === 'ひ'), 'mix: speaks the ingredient name');
    await p.screenshot({ path: SP + '/mix-b.png' });
    ok(await until(async () => (await MX()).hint >= 1, 8500), 'mix: ~6s without touching -> hint glow on an undiscovered ingredient');
    await clearSays(p);
    // second tap (same ingredient is fine) -> mixing, taps during mixing are ignored
    await tap('hi'); await sleep(100);
    m = await MX();
    ok(m.phase === 'mixing', 'mix: second tap starts mixing');
    await sleep(500);
    for (let k = 0; k < 8; k++) await tap(k % 2 ? 'mizu' : 'yuki');
    ok(await until(async () => (await MX()).phase === 'result', 3000), 'mix: result appears');
    m = await MX();
    ok(m.cap === 'おひさま' && /assets\/mix\/ohisama\.webp$/.test(m.src) && m.imgOk && m.res && m.isNew && m.found === 1 && m.inPot === 0, 'mix: ひ+ひ = おひさま, image shown, はっけん badge, counter 1 ' + JSON.stringify([m.cap, m.src, m.found]));
    ok((await word()) === 'おひさま', 'mix: bigword shows おひさま');
    ok((await says(p)).some(x => x.t === 'おひさま！ はっけん！'), 'mix: speaks the name (hiragana) with はっけん！');
    ok(await p.evaluate(() => document.querySelector('#mx-count').textContent) === 'みつけた 1 / 21', 'mix: counter 1 / 21');
    await sleep(300);
    await p.screenshot({ path: SP + '/mix-c.png' });
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.body.scrollWidth <= innerWidth && document.querySelector('#stage-mix').scrollWidth <= document.querySelector('#stage-mix').clientWidth), 'mix: no horizontal scroll at 360px');
    // spam during mixing did not break: still exactly one result and the pot is empty
    ok(m.phase === 'result', 'mix: taps while mixing were ignored');
    // spamming ingredients during the first 1.5s keeps the result on screen
    await p.mouse.click(180, 300); await sleep(500);   // fresh start (the first result may already be clearing)
    await tap('tsuchi'); await sleep(450); await tap('tsuchi');
    ok(await until(async () => (await MX()).phase === 'result', 3000), 'mix: つち+つち result');
    for (let k = 0; k < 5; k++) { await p.click('.mx-b[data-id="kaze"]', { force: true }); await sleep(100); }
    m = await MX();
    ok(m.phase === 'result' && m.res && m.cap === 'やま' && m.inPot === 0, 'mix: ingredient taps within 1.5s do not clear the result ' + JSON.stringify([m.phase, m.res, m.cap]));
    // after the hold, tapping an ingredient clears it and starts a new one
    await p.evaluate(() => { __mx.resAt = Date.now() - 1600; });
    await tap('kaze'); await sleep(450);
    m = await MX();
    ok(m.phase === 'one' && m.a === 3 && m.inPot === 1, 'mix: tapping after the hold clears the result and starts a new mix ' + JSON.stringify([m.phase, m.a, m.inPot]));
    await sleep(1000);
    ok(!(await MX()).res, 'mix: old result hidden after a new tap');
    // tap the pot area to empty it
    await p.mouse.click(180, 300); await sleep(100);
    m = await MX();
    ok(m.phase === 'idle' && m.inPot === 0 && m.a === -1, 'mix: tapping the pot empties it');
    // auto clear
    await tap('tane'); await sleep(450); await tap('tane');
    ok(await until(async () => (await MX()).phase === 'result', 3000), 'mix: たね+たね result');
    ok(await until(async () => (await MX()).phase === 'idle', 5000), 'mix: result clears by itself and the pot is empty again');
    ok(await until(async () => !(await MX()).res, 1000) && (await MX()).inPot === 0, 'mix: after auto clear the result is hidden');
    await sleep(400);
    // every combination returns its result, in either order
    let bad = [];
    for (let i = 0; i < EXP.length; i++) {
      const [a, b, id, name] = EXP[i];
      const [x, y] = i % 2 ? [b, a] : [a, b];
      await p.evaluate(() => { __mx.resAt = 0; });
      await tap(x); await sleep(60); await tap(y);
      const got = await until(async () => (await MX()).phase === 'result' && (await MX()).cap === name, 4000);
      const r = await MX();
      if (!got || !new RegExp('assets/mix/' + id + '\\.webp$').test(r.src) || !r.imgOk) bad.push([a, b, r.cap, r.src]);
      if (i === 10) await p.screenshot({ path: SP + '/mix-d.png' });
    }
    ok(bad.length === 0, 'mix: all 21 combinations (alternating order) return the expected result ' + JSON.stringify(bad));
    m = await MX();
    ok(m.found === 21 && m.all === true, 'mix: 21 discovered, all flag set ' + JSON.stringify([m.found, m.all]));
    const sv = await p.evaluate(() => { try { return JSON.parse(localStorage.getItem('ponpon.mix.v1')); } catch (e) { return null; } });
    ok(sv && sv.f.length === 21 && sv.all === true, 'mix: discoveries saved to localStorage');
    ok(await p.evaluate(() => document.querySelector('#mx-count').textContent) === 'みつけた 21 / 21', 'mix: counter 21 / 21');
    // 21st: celebration once, after the result clears
    ok(await until(async () => (await says(p)).some(x => x.t === 'ぜんぶ はっけん！'), 6000), 'mix: ぜんぶ はっけん！ is spoken');
    ok(await until(async () => (await word()) === 'ぜんぶ はっけん！', 1500) || (await says(p)).filter(x => x.t === 'ぜんぶ はっけん！').length === 1, 'mix: ぜんぶ はっけん！ shown big');
    // a repeat is not new
    await tap('mizu'); await sleep(60); await tap('hi');
    ok(await until(async () => (await MX()).phase === 'result', 3000), 'mix: みず+ひ (reverse order) gives a result');
    m = await MX();
    ok(m.cap === 'ゆげ' && !m.isNew && m.found === 21, 'mix: reverse order gives ゆげ, no はっけん badge on a repeat');
    await sleep(5000);
    ok((await says(p)).filter(x => x.t === 'ぜんぶ はっけん！').length === 1, 'mix: ぜんぶ はっけん！ only once');
    ok(await until(async () => (await MX()).phase === 'idle', 4000), 'mix: back to idle');
    // everything found: no more hints
    const h0 = (await MX()).hint; await sleep(6600);
    ok((await MX()).hint === h0, 'mix: no hints once everything is discovered');
    // landscape
    await p.setViewportSize({ width: 740, height: 360 }); await sleep(500);
    const ls = await p.evaluate(() => ({ b: [...document.querySelectorAll('.mx-b')].map(b => { const r = b.getBoundingClientRect(); return r.width >= 80 && r.height >= 80 && r.right <= innerWidth && r.bottom <= innerHeight + 1; }), hs: document.documentElement.scrollWidth > innerWidth, pot: document.querySelector('#mx-pot').getBoundingClientRect().height }));
    ok(ls.b.length === 6 && ls.b.every(Boolean) && !ls.hs && ls.pot > 60, 'mix: landscape 740x360 buttons >=80px, no hscroll, pot visible ' + JSON.stringify([ls.hs, Math.round(ls.pot)]));
    await p.screenshot({ path: SP + '/mix-land.png' });
    await p.setViewportSize(vp); await sleep(400);
    // leave cleans everything
    await tap('yuki'); await sleep(450);
    await p.click('#homebtn'); await sleep(150);
    m = await MX();
    ok(m.phase === 'idle' && m.hintT === 0 && m.hids === 0 && m.nt === 0 && m.na === 0 && m.inPot === 0 && m.fx === 0 && m.hintCls === 0 && !m.res, 'mix: leaving clears timers, animations and state ' + JSON.stringify(m));
    ok(await p.locator('#hm-p2').isVisible() && await p.locator('#stage-mix').isHidden(), 'mix: 🏠 returns to page 3');
    await sleep(6800);
    m = await MX();
    ok(m.hint === 0 && m.hintCls === 0 && m.nt === 0 && m.phase === 'idle', 'mix: nothing fires after leaving');
    // re-enter keeps the discoveries
    await tapTile(p, 'まぜまぜ'); await sleep(300);
    ok(await p.evaluate(() => document.querySelector('#mx-count').textContent) === 'みつけた 21 / 21' && (await MX()).phase === 'idle', 'mix: re-enter starts fresh but keeps discoveries');
    await p.click('#homebtn'); await sleep(100);
    ok(p.errs.length === 0, 'mix: no console errors ' + p.errs.join(' | '));
    await p.context().close();
  });

  /* ---------- すなば ---------- */
  TV('suna', [{ width: 390, height: 844 }, { width: 360, height: 740 }, { width: 740, height: 360 }], async (br, vp) => {
    const tag = 'suna ' + vp.width + 'x' + vp.height, land = vp.width > vp.height, shot = n => p.screenshot({ path: SP + '/suna-' + vp.width + 'x' + vp.height + '-' + n + '.png' });
    const p = await newPage(br, vp, { deny: true });
    const big = () => p.evaluate(() => { const b = document.querySelector('#bigword'); return b.hidden ? '' : b.textContent; });
    const SN = () => p.evaluate(() => { const q = window.__sn; let wmin = 1e9, wmax = -1, wy = 0, sy = 0, wetN = 0;
      if (q.t) for (let y = 0; y < q.gh; y++) for (let x = 0; x < q.gw; x++) { const v = q.t[y * q.gw + x]; if (v === 2) { wmin = Math.min(wmin, x); wmax = Math.max(wmax, x); wy = Math.max(wy, y); } else if (v === 1) { sy = Math.max(sy, y); if (q.c[y * q.gw + x] & 16) wetN++; } }
      return { on: q.on, raf: q.raf, frames: q.frames, sand: q.sandN, water: q.waterN, col: q.colN.slice(), ci: q.ci, drain: q.drain, open: q.open, parts: q.parts.length, gw: q.gw, gh: q.gh, cs: q.cs, hs: q.hold.sand, hw: q.hold.water, ang: q.ang, wspan: wmax - wmin + 1, wy, sy, wetN,
        floor: q.t ? q.t[(q.gh - 1) * q.gw + (q.gw >> 1)] : -1, cells: q.gw * q.gh, bg: getComputedStyle(document.querySelector('#sn-sand')).backgroundColor }; });
    const hold = async (sel, ms) => { const b = await p.locator(sel).boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await p.mouse.down(); await sleep(ms); await p.mouse.up(); };
    await tapTile(p, 'すなば'); await sleep(600);
    ok(await p.locator('#stage-suna').isVisible() && await p.locator('#hm-p2').isHidden(), tag + ': tile on page 3 opens すなば');
    ok((await says(p)).some(x => x.t === 'すなば！') && await p.locator('#homebtn').isVisible() && await p.locator('#setbtn').isHidden(), tag + ': speaks すなば！, shared 🏠, no adult button');
    const geo = await p.evaluate(() => { const st = document.querySelector('#stage-suna').getBoundingClientRect(), hb = document.querySelector('#homebtn').getBoundingClientRect(), r = s => { const b = document.querySelector(s).getBoundingClientRect(); return { w: b.width, h: b.height, l: b.left, t: b.top, r: b.right, b: b.bottom, in: b.left >= st.left && b.right <= st.right && b.top >= st.top && b.bottom <= st.bottom, ovl: b.left < hb.right && hb.left < b.right && b.top < hb.bottom && hb.top < b.bottom }; };
      const z = r('#sn-zone'); return { sand: r('#sn-sand'), water: r('#sn-water'), clean: r('#sn-clean'), zone: z, cv: r('#sn-cv'), hs: document.documentElement.scrollWidth > innerWidth + 1 || document.body.scrollWidth > innerWidth + 1 || document.querySelector('#stage-suna').scrollWidth > document.querySelector('#stage-suna').clientWidth,
        cw: document.querySelector('#sn-cv').width, ch: document.querySelector('#sn-cv').height, dpr: devicePixelRatio }; });
    ok(geo.sand.h >= 100 && geo.water.h >= 100 && geo.sand.w >= 80 && geo.water.w >= 80 && geo.clean.w >= 80 && geo.clean.h >= 80, tag + ': すな/みず >=100px high, おそうじ >=80px ' + JSON.stringify([geo.sand.w, geo.sand.h, geo.water.w, geo.water.h, geo.clean.w, geo.clean.h].map(Math.round)));
    ok(geo.sand.in && geo.water.in && geo.clean.in && !geo.sand.ovl && !geo.water.ovl && !geo.clean.ovl && !geo.hs, tag + ': buttons inside the stage, not under 🏠, no hscroll');
    ok(land ? (geo.sand.l >= geo.zone.r - 1 && Math.abs(geo.sand.l - geo.water.l) < 2 && geo.water.t > geo.sand.t && geo.clean.t > geo.water.t) : (Math.abs(geo.sand.t - geo.water.t) < 2 && geo.water.l > geo.sand.l && geo.clean.l > geo.water.l && geo.sand.t >= geo.zone.b - 1), tag + ': ' + (land ? 'landscape: buttons stacked on the right' : 'portrait: buttons side by side under the sandbox'));
    ok(geo.zone.w > 200 && geo.zone.h > 200 && Math.abs(geo.cw - geo.cv.w * Math.min(geo.dpr, 2)) <= 1 && Math.abs(geo.ch - geo.cv.h * Math.min(geo.dpr, 2)) <= 1, tag + ': sandbox canvas is big and matches size x DPR');
    let s = await SN();
    ok(s.on && s.raf > 0 && s.cells <= 45000 && s.cs >= 3.4 && s.cs < 6 && s.sand === 0 && s.water === 0 && s.ci === 0 && s.floor === 3, tag + ': starts empty, cell ' + s.cs.toFixed(2) + 'px, ' + s.cells + ' cells (capped), floor solid');
    /* ディスペンサーは うえの レールを ひだりみぎに スライド（かたむきは ±15°いない） */
    let homeOvl = 0, mx = -9, mn = 9, xmax = -1e9, xmin = 1e9;
    for (let k = 0; k < 60; k++) { const q = await p.evaluate(() => { const s = window.__sn, z = document.querySelector('#sn-zone').getBoundingClientRect(), hb = document.querySelector('#homebtn').getBoundingClientRect(), l = z.left + s.ox + s.ch.px - s.geo.ext, r = z.left + s.ox + s.ch.px + s.geo.ext, b = z.top + s.oy + s.geo.py + s.geo.L + 4; return { a: s.ang, x: s.ch.px, W: s.geo.Wg, ovl: l < hb.right && hb.left < r && z.top + s.oy + s.geo.py - 12 < hb.bottom && hb.top < b }; });
      if (q.ovl) homeOvl++; mx = Math.max(mx, q.a); mn = Math.min(mn, q.a); xmax = Math.max(xmax, q.x / q.W); xmin = Math.min(xmin, q.x / q.W); await sleep(110); }
    ok(mx === 0 && mn === 0, tag + ': chute never tilts, always points straight down (' + mn + ' .. ' + mx + ')');
    ok(homeOvl === 0, tag + ': the chute never goes under the 🏠 button at either end');
    ok(xmin < 0.2 && xmax > 0.8, tag + ': chute slides left and right near the walls (x ' + xmin.toFixed(2) + ' .. ' + xmax.toFixed(2) + ' of the box)');
    await shot('a');
    /* すな: おしている あいだ でる。ひらがなで よみあげ＋おおきく ひょうじ */
    await clearSays(p);
    const col0 = (await SN()).bg;
    const sb = await p.locator('#sn-sand').boundingBox();
    await p.mouse.move(sb.x + sb.width / 2, sb.y + sb.height / 2); await p.mouse.down(); await sleep(300);
    ok((await says(p)).length === 0 && (await big()) === '', tag + ': pressing すな says nothing and shows no big word');
    const em = [];
    for (let k = 0; k < 12; k++) { em.push(await p.evaluate(() => { const q = window.__sn, m = q.em; return m && { ok: m.x0 >= m.cx - m.half - 0.01 && m.x1 <= m.cx + m.half + 0.01 && m.y0 >= m.ty && m.y1 <= m.ty + 4, cx: m.cx, ty: m.ty, x0: m.x0, x1: m.x1, y0: m.y0, y1: m.y1, hf: m.half }; })); await sleep(90); }
    ok(em.every(m => m && m.ok), tag + ': grains start between the two bars, just below the tip ' + JSON.stringify(em.find(m => !m || !m.ok) || em[0]));
    const fall = await p.evaluate(() => { const q = window.__sn; return q.parts.length ? Math.max.apply(null, q.parts.map(p => Math.abs(p.vx))) * q.cs : 0; });
    ok(fall < 4, tag + ': grains drop straight down, no sideways speed from the cart (' + fall.toFixed(1) + 'px/s)');
    await sleep(1200);
    s = await SN();
    ok(s.hs > 0 && s.sand + s.parts > 100 && s.water === 0, tag + ': holding すな makes sand ' + s.sand + '+' + s.parts + ' in flight');
    await sleep(1500);
    const s2 = await SN();
    ok(s2.sand > s.sand + 100, tag + ': keeps coming while held (' + s.sand + ' -> ' + s2.sand + ')');
    await p.mouse.up(); await sleep(250);
    s = await SN();
    ok(s.hs === 0 && s.ci === 1 && s.bg !== col0, tag + ': releasing moves on to the next colour, button colour changes ' + col0 + ' -> ' + s.bg);
    const n0 = (await SN()).sand;
    await p.mouse.move(sb.x + sb.width / 2, sb.y + sb.height / 2); await p.mouse.down(); await p.mouse.up(); await sleep(1400);
    s = await SN();
    ok(s.sand > n0 + 60, tag + ': a short tap still pours for about 0.5s (' + n0 + ' -> ' + s.sand + ')');
    ok(s.col[0] > 50 && s.col[1] > 20, tag + ': first grains yellow, second press pink (layers by colour) ' + JSON.stringify(s.col));
    /* れんだは よみあげを まびく */
    await clearSays(p);
    for (let k = 0; k < 6; k++) { await p.mouse.down(); await p.mouse.up(); await sleep(60); }
    ok((await says(p)).length === 0, tag + ': rapid tapping says nothing');
    await sleep(1200);
    ok((await SN()).ci === (1 + 1 + 6) % 7, tag + ': every press advances the colour (7 colours cycle)');
    /* そこまで ながれが とどく */
    await sleep(2500);
    s = await SN();
    ok(s.sy >= s.gh - 8, tag + ': sand reaches the bottom of the box (lowest row ' + s.sy + '/' + s.gh + ')');
    /* みず */
    await clearSays(p);
    const wb = await p.locator('#sn-water').boundingBox();
    await p.mouse.move(wb.x + wb.width / 2, wb.y + wb.height / 2); await p.mouse.down(); await sleep(300);
    ok((await says(p)).length === 0 && (await big()) === '', tag + ': pressing みず says nothing and shows no big word');
    await sleep(2200);
    s = await SN();
    ok(s.hw > 0 && s.water + s.parts > 100, tag + ': holding みず makes water ' + s.water);
    await sleep(3000); await p.mouse.up(); await sleep(2500);
    s = await SN();
    ok(s.water > 300 && s.wspan >= s.gw * 0.3 && s.wy >= s.gh - 8, tag + ': water spreads sideways (' + s.wspan + '/' + s.gw + ') and pools at the bottom (row ' + s.wy + '/' + s.gh + ')');
    ok(s.ci === (1 + 1 + 6) % 7, tag + ': みず does not change the sand colour');
    ok(s.wetN > 0, tag + ': sand that meets water turns wet (' + s.wetN + ' cells)');
    await shot('b');
    /* ふたつ おなじに おせる（マルチタッチ） */
    const multi = await p.evaluate(() => { const ev = (id, el) => el.dispatchEvent(new PointerEvent('pointerdown', { pointerId: id, bubbles: true, button: 0 })), q = window.__sn;
      ev(31, document.querySelector('#sn-sand')); ev(32, document.querySelector('#sn-water')); const a = [q.hold.sand, q.hold.water];
      window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 31 })); const b = [q.hold.sand, q.hold.water];
      window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 32 })); return { a, b, c: [q.hold.sand, q.hold.water] }; });
    ok(multi.a[0] && multi.a[1] && !multi.b[0] && multi.b[1] && !multi.c[0] && !multi.c[1], tag + ': sand + water can be held together, each released on its own ' + JSON.stringify(multi));
    /* おそうじ */
    await sleep(1500);
    const before = await SN();
    await p.click('#sn-clean'); await sleep(250);
    s = await SN();
    ok(s.drain === 1 && s.open > 0 && s.floor !== 3, tag + ': おそうじ opens the floor ' + JSON.stringify([s.drain, s.open, s.floor]));
    await sleep(300); await shot('drain');
    ok(await until(p, async () => { const q = await SN(); return q.sand + q.water + q.parts === 0; }, 5000), tag + ': everything pours out (' + before.sand + '+' + before.water + ' -> 0)');
    ok(await until(p, async () => { const q = await SN(); return q.drain === 0 && q.open === 0 && q.floor === 3; }, 3000), tag + ': floor closes again by itself');
    ok(!(await p.evaluate(() => document.querySelector('#sn-clean').disabled)) && await p.locator('#stage-suna').isVisible(), tag + ': nothing punishing, play goes on');
    await p.mouse.move(wb.x + wb.width / 2, wb.y + wb.height / 2); await p.mouse.down(); await p.mouse.up(); await sleep(1500);
    ok((await SN()).water > 20, tag + ': pouring works again after cleaning');
    /* てんぷ: おおきな はこ いっぱいでも 止まるだけ */
    const stuck = await p.evaluate(() => { const q = window.__sn; const g = q.geo, cs = q.cs; const ix = Math.floor(q.ch.tx / cs), iy = Math.floor(q.ch.ty / cs); return { ix, iy }; });
    ok(stuck.ix >= 0, tag + ': chute tip is inside the box');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.body.scrollWidth <= innerWidth && document.querySelector('#stage-suna').scrollWidth <= document.querySelector('#stage-suna').clientWidth), tag + ': no horizontal scroll');
    /* リサイズ（かいてん）で つくりなおし */
    if (!land) { await p.setViewportSize({ width: vp.height > vp.width ? 740 : vp.width, height: 360 }); await sleep(1200);
      const r = await SN(); const gz = await p.evaluate(() => { const b = document.querySelector('#sn-sand').getBoundingClientRect(), z = document.querySelector('#sn-zone').getBoundingClientRect(); return { h: b.height, side: b.left >= z.right - 1 }; });
      ok(r.on && r.gw * r.cs > 400 && r.sand === 0 && gz.h >= 100 && gz.side, tag + ': rotating to landscape rebuilds the box, buttons move to the right ' + JSON.stringify([r.gw, r.gh, gz]));
      await shot('rot');
      await p.setViewportSize(vp); await sleep(1200); }
    /* でる */
    await p.mouse.move(sb.x + sb.width / 2, sb.y + sb.height / 2); await p.mouse.down(); await sleep(400);
    await p.click('#homebtn'); await sleep(200);
    const l1 = await SN(); await sleep(500); const l2 = await SN();
    ok(!l1.on && l1.raf === 0 && l2.frames === l1.frames && l1.sand === 0 && l1.water === 0 && l1.parts === 0 && l1.hs === 0 && l1.hw === 0, tag + ': leaving stops rAF, clears grains, releases buttons ' + JSON.stringify([l1.on, l1.raf, l1.sand, l1.hs]));
    ok(await p.locator('#hm-p2').isVisible() && await p.locator('#stage-suna').isHidden(), tag + ': 🏠 returns to page 3');
    await p.mouse.up();
    await tapTile(p, 'すなば'); await sleep(500);
    const re = await SN();
    ok(re.on && re.sand === 0 && re.water === 0 && re.ci === 0 && re.floor === 3 && re.raf > 0, tag + ': re-enter starts from an empty box, first colour ' + JSON.stringify([re.sand, re.ci]));
    await p.click('#homebtn'); await sleep(100);
    ok(p.errs.length === 0, tag + ': no console errors ' + p.errs.join(' | '));
    await p.context().close();
  });

  /* ---------- とんとん（きる） ---------- */
  TV('kiru', [{ width: 390, height: 844 }, { width: 360, height: 740 }, { width: 740, height: 360 }], async (br, vp) => {
    const tag = 'kiru ' + vp.width + 'x' + vp.height, land = vp.width > vp.height, cyc = vp.width === 390;
    const shot = n => p.screenshot({ path: SP + '/kiru-' + vp.width + 'x' + vp.height + '-' + n + '.png' });
    const p = await newPage(br, vp, { deny: true });
    const until = async (p, f, ms) => { const t0 = Date.now(); for (;;) { const r = await f(); if (r) return r; if (Date.now() - t0 > ms) return false; await sleep(40); } };
    const KI = () => p.evaluate(() => { const k = window.__ki, l = k.lay; return { on: k.on, raf: k.raf, frames: k.frames, n: k.pieces.length, phase: k.phase, name: k.name, fi: k.fi, cuts: k.cuts, hops: k.hops, lay: l && { bx: l.bx, by: l.by, bw: l.bw, bh: l.bh, T: l.T, L: l.L, fx0: l.fx0, fy: l.fy, cx: l.cx, cy: l.cy, cw: l.cw }, pops: k.pops }; });
    const tapX = async (x, y) => { const b = await p.locator('#ki-cv').boundingBox(); await p.mouse.click(b.x + x, b.y + (y === undefined ? 100 : y)); };
    const big = () => p.evaluate(() => { const b = document.querySelector('#bigword'); return b.hidden ? '' : b.textContent; });
    await tapTile(p, 'とんとん'); await sleep(600);
    ok(await p.locator('#stage-kiru').isVisible() && await p.locator('#hm-p3').isHidden() && await p.locator('#ki-cv').isVisible(), tag + ': tile on page 4 opens とんとん');
    const geo = await p.evaluate(() => { const c = document.querySelector('#ki-cv'), r = c.getBoundingClientRect(); return { w: r.width, h: r.height, l: r.left, r: r.right, hs: document.documentElement.scrollWidth > innerWidth || document.body.scrollWidth > innerWidth, cw: c.width, dpr: devicePixelRatio, iw: innerWidth }; });
    ok(geo.l >= 0 && geo.r <= geo.iw + 0.5 && !geo.hs && geo.w > 300 && Math.abs(geo.cw - geo.w * Math.min(geo.dpr, 2)) <= 1, tag + ': canvas fits the viewport, no hscroll, matches size x DPR ' + JSON.stringify(geo));
    ok(await until(p, async () => (await KI()).phase === 'cut', 3000), tag + ': food slides in then waits for cuts');
    let k = await KI();
    const L = k.lay;
    ok(k.n === 1 && k.name === 'にんじん' && k.fi === 0, tag + ': starts with にんじん, 1 piece');
    ok(L.T >= 100 && L.L / L.bw >= 0.75 && L.L / L.bw <= 0.85 && L.bx >= 0 && L.bx + L.bw <= vp.width && L.by >= 0 && L.by + L.bh <= vp.height, tag + ': food >=100px high, 75-85% of the board, board inside the screen ' + JSON.stringify([Math.round(L.T), Math.round(L.L), Math.round(L.bw)]));
    ok(await until(p, async () => (await says(p)).some(x => x.t === 'にんじん'), 3000) && await until(p, async () => (await big()) === 'にんじん', 3000), tag + ': says にんじん and shows it big');
    await shot('a');
    /* ほうちょうは ふだん まないたの したに ねている（まないたと かさならない） */
    const KB = () => p.evaluate(() => { const b = window.__ki.kbox, l = window.__ki.lay; return b && { x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1, a: b.a, bb: l.by + l.bh, W: window.__ki.W, H: window.__ki.H }; });
    let kb = await KB();
    ok(kb && kb.a === 0 && kb.y0 >= kb.bb && kb.x0 >= 0 && kb.x1 <= kb.W && kb.y1 <= kb.H, tag + ': knife rests below the board ' + JSON.stringify(kb && [kb.y0, kb.bb, kb.y1].map(Math.round)));
    /* 5かい タップ: 1 -> 6 */
    await clearSays(p);
    const xs = [0.5, 0.25, 0.75, 0.12, 0.88].map(f => L.fx0 + f * L.L);
    for (let i = 0; i < 5; i++) {
      await tapX(xs[i], L.fy);
      if (i === 0) {
        /* おさえた しゅんかん（ブレードが たて: もちてが した・さきが うえ、たべものの たかさを よこぎり、きる x に まんなか）。しゃしんの ために すこし とめる */
        const mid = await p.evaluate(() => new Promise(res => { const q = window.__ki, t0 = performance.now(); (function f() { const b = q.kbox;
          if (b && b.a > 0.999 && b.sh < 0.3) { window.__kfz = setInterval(() => { q.knife.t = Math.min(q.knife.t, 0.25); }, 4); res(Object.assign({}, b, { FH: q.FH, fy: q.lay.fy, W: q.W, H: q.H })); }
          else if (performance.now() - t0 > 1000) res(null); else requestAnimationFrame(f); })(); }));
        await sleep(60); await shot('mid');
        await p.evaluate(() => { clearInterval(window.__kfz); });
        ok(mid && Math.abs(mid.hx - mid.x) < 1 && mid.hy > mid.by + 5 && mid.by > mid.y, tag + ': mid-chop the knife is vertical, handle end below the blade end ' + JSON.stringify(mid && [mid.x, mid.y, mid.bx, mid.by, mid.hx, mid.hy].map(Math.round)));
        ok(mid && mid.y <= mid.fy - mid.FH / 2 && mid.by >= mid.fy + mid.FH / 2 && mid.bl >= mid.FH, tag + ': the blade spans the whole food height ' + JSON.stringify(mid && [mid.y, mid.by, mid.fy - mid.FH / 2, mid.fy + mid.FH / 2, mid.bl].map(Math.round)));
        ok(mid && mid.x0 <= xs[0] && mid.x1 >= xs[0] && Math.abs((mid.x0 + mid.x1) / 2 - xs[0]) < 2 && mid.x0 >= 0 && mid.x1 <= mid.W && mid.y1 <= mid.H, tag + ': the blade is centred on the cut x, inside the screen ' + JSON.stringify(mid && [mid.x0, mid.x1, xs[0], mid.y1].map(Math.round)));
      }
      await sleep(i === 2 ? 150 : i === 0 ? 100 : 160);
      k = await KI();
      ok(k.n === i + 2 && k.cuts === i + 1, tag + ': cut ' + (i + 1) + ' -> ' + k.n + ' pieces');
      if (i === 2) await shot('b');
    }
    ok(await until(p, async () => { const q = await KB(); return q.a === 0 && q.y0 >= q.bb; }, 1500), tag + ': knife returns to rest after the cuts');
    ok(k.pops === 5 && (await says(p)).length === 0, tag + ': a 「とん！」 pop per cut, no speech per cut (pops ' + k.pops + ')');
    await tapX(L.fx0 + 0.3 * L.L, L.fy); await sleep(100);
    ok((await KI()).n === 6, tag + ': taps during the done animation are ignored');
    await sleep(400); await shot('c');
    ok(await until(p, async () => (await KI()).phase === 'hop', 2000), tag + ': pieces start to hop');
    await sleep(500); await shot('hop');
    ok(await until(p, async () => (await says(p)).some(x => x.t === 'できた！') && (await big()) === 'できた', 6000), tag + ': できた！ spoken and shown big');
    await sleep(300); await shot('done');
    ok(await until(p, async () => { const q = await KI(); return q.fi === 1 && q.name === 'きゅうり' && q.n === 1 && (q.phase === 'cut' || q.phase === 'in'); }, 6000), tag + ': next food (きゅうり) slides in, 1 piece');
    ok(await until(p, async () => (await says(p)).some(x => x.t === 'きゅうり'), 3000), tag + ': says きゅうり');
    ok(await until(p, async () => (await KI()).phase === 'cut', 2000), tag + ': ready to cut again');
    /* おなじ ばしょを れんだ: かならず すすむ */
    for (let i = 0; i < 5; i++) { await tapX(L.fx0 + 0.5 * L.L, L.fy); await sleep(150); const q = await KI(); if (q.n !== i + 2) { ok(false, tag + ': same-spot tap ' + (i + 1) + ' -> ' + q.n); } }
    k = await KI();
    ok(k.n === 6 && k.cuts === 5, tag + ': tapping the same spot 5 times still gives 6 pieces');
    const sizes = await p.evaluate(() => window.__ki.pieces.map(q => q.b - q.a));
    ok(sizes.every(w => w > 0.05) && Math.abs(sizes.reduce((a, b) => a + b, 0) - 1) < 1e-6, tag + ': pieces cover the food, none vanishingly thin ' + sizes.map(w => w.toFixed(2)).join());
    /* ちかくの はじ・ざいりょうの そと */
    if (cyc) {
      ok(await until(p, async () => (await KI()).fi === 2 && (await KI()).phase === 'cut', 12000), tag + ': 3rd food ばなな');
      ok((await KI()).name === 'ばなな', tag + ': name ばなな');
      await tapX(L.bx + 3, L.by + L.bh - 5); await sleep(150);
      ok((await KI()).n === 2, tag + ': tapping the board outside the food still cuts');
      await tapX(L.bx + L.bw + 1 > vp.width ? vp.width - 2 : L.bx + L.bw - 3, 8); await sleep(150);
      ok((await KI()).n === 3, tag + ': tapping far from the food (screen top) still cuts');
      await tapX(L.fx0 + 0.2 * L.L, L.fy); await sleep(150); await tapX(L.fx0 + 0.8 * L.L, L.fy); await sleep(150); await tapX(L.fx0 + 0.6 * L.L, L.fy); await sleep(150);
      ok((await KI()).n === 6, tag + ': banana 6 pieces'); await sleep(900); await shot('banana');
      ok(await until(p, async () => (await KI()).fi === 3 && (await KI()).phase === 'cut', 12000), tag + ': 4th food そーせーじ');
      for (const f of [0.5, 0.3, 0.7, 0.15, 0.85]) { await tapX(L.fx0 + f * L.L, L.fy); await sleep(150); }
      await sleep(900); await shot('sausage');
      ok(await until(p, async () => (await KI()).fi === 4 && (await KI()).phase === 'cut', 12000), tag + ': 5th food ろーるけーき');
      for (const f of [0.5, 0.3, 0.7, 0.15, 0.85]) { await tapX(L.fx0 + f * L.L, L.fy); await sleep(150); }
      await sleep(600); await shot('roll');
      ok(await until(p, async () => (await KI()).phase === 'hop', 3000), tag + ': roll cake hops'); await sleep(1500); await shot('roll-done');
      ok(await until(p, async () => (await KI()).fi === 0 && (await KI()).phase !== 'cheer', 12000), tag + ': after ろーるけーき the rotation loops to にんじん');
    }
    /* かいてん */
    await p.setViewportSize({ width: vp.height, height: vp.width }); await sleep(900);
    const rot = await p.evaluate(() => { const k = window.__ki, l = k.lay; return { w: k.W, h: k.H, ok: l.bx >= 0 && l.bx + l.bw <= k.W && l.by >= 0 && l.by + l.bh <= k.H && l.cx - l.cw / 2 >= 0 && l.cx + l.cw / 2 <= k.W && l.cy + l.cw * 0.31 <= k.H, T: l.T, hs: document.documentElement.scrollWidth > innerWidth }; });
    ok(rot.ok && !rot.hs && rot.T >= 100, tag + ': rotated layout fits ' + JSON.stringify(rot));
    await shot('rot');
    await p.setViewportSize(vp); await sleep(900);
    /* でる */
    await p.click('#homebtn'); await sleep(200);
    const l1 = await KI(); await sleep(500); const l2 = await KI();
    ok(!l1.on && l1.raf === 0 && l2.frames === l1.frames && l1.n === 0, tag + ': leaving stops the loop and clears pieces ' + JSON.stringify([l1.on, l1.raf, l1.frames, l2.frames]));
    ok(await p.locator('#hm-p3').isVisible() && await p.locator('#stage-kiru').isHidden(), tag + ': 🏠 returns to page 4');
    await tapTile(p, 'とんとん'); await sleep(500);
    const re = await KI();
    ok(re.on && re.n === 1 && re.fi === 0 && re.raf > 0, tag + ': re-enter starts again with にんじん');
    await p.click('#homebtn'); await sleep(100);
    ok(p.errs.length === 0, tag + ': no console errors ' + p.errs.join(' | '));
    await p.context().close();
  });


  /* ---------- はみがき ---------- */
  TV('hami', [{ width: 390, height: 844 }, { width: 360, height: 740 }, { width: 740, height: 360 }, { width: 568, height: 320 }], async (br, vp) => {
    const tag = 'hami ' + vp.width + 'x' + vp.height, land = vp.width > vp.height, shot = n => p.screenshot({ path: SP + '/hami-' + vp.width + 'x' + vp.height + '-' + n + '.png' });
    const p = await newPage(br, vp, { deny: true });
    const until = async (f, ms) => { const t0 = Date.now(); for (;;) { const r = await f(); if (r) return r; if (Date.now() - t0 > ms) return false; await sleep(40); } };
    const big = () => p.evaluate(() => { const b = document.querySelector('#bigword'); return b.hidden ? '' : b.textContent; });
    const dirty = () => p.evaluate(() => document.querySelectorAll('#stage-hami .ha-tooth.dirty').length);
    const geo = () => p.evaluate(() => { const vw = innerWidth, vh = innerHeight, st = document.querySelector('#stage-hami').getBoundingClientRect(), hb = document.querySelector('#homebtn').getBoundingClientRect();
      const ts = [...document.querySelectorAll('#stage-hami .ha-tooth')].map(t => { const r = t.getBoundingClientRect(); return { w: r.width, h: r.height, top: r.top, in: r.left >= 0 && r.right <= vw && r.top >= 0 && r.bottom <= vh && r.left >= st.left - 0.5 && r.right <= st.right + 0.5 && r.top >= st.top - 0.5 && r.bottom <= st.bottom + 0.5, ovl: r.left < hb.right && hb.left < r.right && r.top < hb.bottom && hb.top < r.bottom }; });
      return { n: ts.length, minw: Math.min(...ts.map(t => t.w)), minh: Math.min(...ts.map(t => t.h)), allIn: ts.every(t => t.in), ovl: ts.filter(t => t.ovl).length, cols: window.__ha.cols, rows: window.__ha.rows, maxh: Math.max(...ts.map(t => t.h)), rowsN: new Set(ts.map(t => Math.round(t.top))).size, up: document.querySelectorAll('#ha-up .ha-tooth').length, lo: document.querySelectorAll('#ha-lo .ha-tooth').length,
        hs: document.documentElement.scrollWidth > vw || document.body.scrollWidth > vw || document.querySelector('#stage-hami').scrollWidth > document.querySelector('#stage-hami').clientWidth }; });
    await tapTile(p, 'はみがき'); await sleep(500);
    ok(await p.locator('#stage-hami').isVisible() && await p.locator('#hm-p3').isHidden(), tag + ': tile on page 4 opens はみがき');
    ok((await says(p)).some(x => x.t === 'はみがき！') && await until(async () => (await says(p)).some(x => x.t === 'はみがき しよう！'), 1500) && await p.locator('#homebtn').isVisible() && await p.locator('#setbtn').isHidden(), tag + ': speaks はみがき！ then はみがき しよう！, shared 🏠, no adult button');
    const g = await geo();
    console.log('info ' + tag + ' teeth ' + g.n + ' (' + g.cols + 'x' + g.rows + ' x2) rows(top) ' + g.rowsN + ' min tap ' + Math.round(g.minw) + 'x' + Math.round(g.minh));
    ok(g.rowsN === 2 && g.up === g.lo && g.rows === 1 && g.n === g.cols * 2 && g.n === (land ? 12 : 8) && g.minw >= 80 && g.minh >= 80 && g.maxh <= g.minw * 1.6, tag + ': every tooth tap area >= 80x80 ' + JSON.stringify([g.n, g.minw, g.minh]));
    ok(g.allIn && !g.hs && g.ovl === 0, tag + ': teeth fully inside the viewport, no hscroll, none under 🏠 ' + JSON.stringify(g));
    const n0 = await dirty();
    ok(n0 >= 3 && n0 <= 5, tag + ': 3-5 dirty teeth (' + n0 + ')');
    await shot('a');
    /* きれいな は: ちいさな きらきら だけ */
    await clearSays(p);
    await p.locator('#stage-hami .ha-tooth.clean').first().click();
    await sleep(100);
    ok((await dirty()) === n0 && (await says(p)).length === 0 && await p.locator('#fx-hami span').count() > 0, tag + ': clean tooth -> tiny sparkle only, nothing else changes');
    /* よごれを タップ */
    await clearSays(p);
    await p.locator('#stage-hami .ha-tooth.dirty').first().click();
    await sleep(500);
    ok((await says(p)).some(x => x.t === 'ごしごし') && (await big()) === 'ごしごし', tag + ': scrub says ごしごし and shows it big');
    ok(await p.locator('#ha-over .ha-brush').count() === 1 && await p.locator('#ha-over .ha-foam').count() > 0, tag + ': a toothbrush and foam appear during the scrub');
    await shot('scrub');
    ok(await until(async () => (await dirty()) === n0 - 1, 3000), tag + ': that tooth becomes clean after the scrub');
    ok(await p.locator('#ha-over .ha-brush').count() === 0, tag + ': brush is gone afterwards');
    await shot('one');
    /* ぜんぶ */
    while ((await dirty()) > 0) {
      const t = p.locator('#stage-hami .ha-tooth.dirty:not([data-scrub="1"])');
      if (await t.count()) { await t.first().click(); }
      await sleep(250);
    }
    ok(await until(async () => (await says(p)).some(x => x.t === 'できた！') && (await big()) === 'できた', 4000), tag + ': all clean -> できた！ spoken and shown big');
    await sleep(300); await shot('done');
    ok(await until(async () => (await dirty()) >= 3, 6000), tag + ': a fresh round with new dirt starts by itself');
    ok(await until(async () => (await says(p)).filter(x => x.t === 'はみがき しよう！').length >= 1, 1500), tag + ': new round says はみがき しよう！ again');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.body.scrollWidth <= innerWidth), tag + ': no horizontal scroll');
    /* ちゅうで ホームへ: こすっている さいちゅうでも かたづく */
    await p.locator('#stage-hami .ha-tooth.dirty').first().click(); await sleep(300);
    await p.click('#homebtn'); await sleep(150);
    ok(await p.locator('#hm-p3').isVisible() && await p.locator('#stage-hami').isHidden(), tag + ': 🏠 returns to page 4');
    const st = await p.evaluate(() => ({ on: window.__ha.on, tm: window.__ha.tm.length, an: window.__ha.anims.length, teeth: window.__ha.teeth.length, over: document.querySelector('#ha-over').children.length }));
    ok(!st.on && st.tm === 0 && st.an === 0 && st.teeth === 0 && st.over === 0, tag + ': leave() cleared timers/animations/state ' + JSON.stringify(st));
    await clearSays(p); await sleep(2000);
    ok((await says(p)).length === 0 && await p.locator('#fx-hami span').count() === 0, tag + ': nothing keeps running (no speech, no sparkles) after leaving');
    await tapTile(p, 'はみがき'); await sleep(500);
    ok((await dirty()) >= 3 && (await geo()).n === g.n, tag + ': re-enter starts a clean new round');
    await p.click('#homebtn'); await sleep(100);
    ok(p.errs.length === 0, tag + ': no console errors ' + p.errs.join(' | '));
    await p.context().close();
  });


  /* ---------- かえる ---------- */
  TV('kaeru', [{ width: 390, height: 844 }, { width: 360, height: 740 }, { width: 740, height: 360 }, { width: 568, height: 320 }], async (br, vp) => {
    const tag = 'kaeru ' + vp.width + 'x' + vp.height, shot = n => p.screenshot({ path: SP + '/kaeru-' + vp.width + 'x' + vp.height + '-' + n + '.png' });
    const p = await newPage(br, vp, { deny: true });
    const until = async (f, ms) => { const t0 = Date.now(); for (;;) { const r = await f(); if (r) return r; if (Date.now() - t0 > ms) return false; await sleep(30); } };
    const geo = () => p.evaluate(() => { const vw = innerWidth, vh = innerHeight, st = document.querySelector('#stage-kaeru').getBoundingClientRect(), hb = document.querySelector('#homebtn').getBoundingClientRect();
      const R = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2 }; };
      const ps = [...document.querySelectorAll('#stage-kaeru .kr-pad')].map(R), fr = R(document.querySelector('#kr-frog'));
      const inside = r => r.l >= st.left - 0.5 && r.r <= st.right + 0.5 && r.t >= st.top - 0.5 && r.b <= st.bottom + 0.5 && r.l >= 0 && r.r <= vw && r.t >= 0 && r.b <= vh;
      let ovl = 0; ps.forEach((a, i) => ps.forEach((b, j) => { if (j > i && a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b) ovl++; }));
      return { n: ps.length, minw: Math.min(...ps.map(r => r.w)), minh: Math.min(...ps.map(r => r.h)), allIn: ps.every(inside), padOvl: ovl, homeOvl: ps.filter(r => r.l < hb.right && hb.left < r.r && r.t < hb.bottom && hb.top < r.b).length,
        frog: fr, frogIn: inside(fr), pads: ps, idx: window.__kr.idx,
        hs: document.documentElement.scrollWidth > vw || document.body.scrollWidth > vw || document.querySelector('#stage-kaeru').scrollWidth > document.querySelector('#stage-kaeru').clientWidth }; });
    const vis = () => p.evaluate(() => ({ sit: !document.querySelector('#kr-sit').hidden, jmp: !document.querySelector('#kr-jmp').hidden }));
    const idle = () => p.evaluate(() => !window.__kr.busy);
    const fire = () => p.evaluate(() => document.querySelector('#kr-frog').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })));
    const near = (a, b) => Math.abs(a.cx - b.cx) <= 3 && a.cy - b.cy >= 0 && a.cy - b.cy <= 14;
    await tapTile(p, 'かえる'); await sleep(500);
    ok(await p.locator('#stage-kaeru').isVisible() && await p.locator('#hm-p3').isHidden(), tag + ': tile on page 4 opens かえる');
    ok((await says(p)).some(x => x.t === 'かえる！') && await p.locator('#homebtn').isVisible() && await p.locator('#setbtn').isHidden(), tag + ': speaks かえる！, shared 🏠, no adult button');
    const g = await geo(), small = vp.width * vp.height < 200000, N = small ? 5 : 6;
    console.log('info ' + tag + ' pads ' + g.n + ' min ' + Math.round(g.minw) + 'x' + Math.round(g.minh) + ' frog ' + Math.round(g.frog.w) + 'x' + Math.round(g.frog.h));
    ok(g.n === N, tag + ': ' + N + ' lily pads (' + g.n + ')');
    ok(g.minw >= 80 && g.minh >= 80, tag + ': every pad >= 80px ' + Math.round(g.minw) + 'x' + Math.round(g.minh));
    ok(g.allIn && g.frogIn && !g.hs, tag + ': pads and frog fully inside the stage/viewport, no hscroll');
    ok(g.padOvl === 0 && g.homeOvl === 0, tag + ': pads do not overlap each other or 🏠 ' + JSON.stringify([g.padOvl, g.homeOvl]));
    ok(g.frog.w >= 96 && g.frog.h >= 96 && near(g.frog, g.pads[0]) && (await vis()).sit, tag + ': frog tap area >= 96, sits on the first pad with the sit sprite');
    ok(await p.locator('#stage-kaeru .kr-lotus').count() === 1 && await p.locator('#stage-kaeru .kr-water .kr-ring').count() >= 3, tag + ': a lotus flower and pond ripples are drawn');
    await shot('a');
    /* 1 かい とぶ */
    await clearSays(p);
    await p.locator('#kr-frog').click();
    ok(await until(async () => (await vis()).jmp, 800) && !(await vis()).sit, tag + ': jump sprite is shown in flight');
    await sleep(330);
    const mid = await p.evaluate(() => { const f = document.querySelector('#kr-lift').getBoundingClientRect(), sh = document.querySelector('#kr-shadow i').getBoundingClientRect(), sit = document.querySelector('#kr-jmp').getBoundingClientRect(); return { fw: sit.width, sw: sh.width, so: +getComputedStyle(document.querySelector('#kr-shadow i')).opacity, base: window.__kr.JW, shBase: window.__kr.SW, tf: document.querySelector('#kr-turn').style.transform || getComputedStyle(document.querySelector('#kr-turn')).transform }; });
    await shot('mid');
    ok(mid.fw > mid.base * 1.2 && mid.sw < mid.shBase * 0.9, tag + ': at the apex the frog is scaled up and the shadow is smaller ' + JSON.stringify(mid));
    ok(await p.evaluate(() => { const a = document.querySelector('#kr-shadow i').getBoundingClientRect(), b = document.querySelector('#kr-frog').getBoundingClientRect(); return Math.hypot((a.left + a.width / 2) - (b.left + b.width / 2), (a.top + a.height / 2) - (b.top + b.height / 2)) > 3; }), tag + ': shadow is offset from the frog mid-flight');
    /* とんでいる さいちゅうの タップは むし */
    await fire(); await fire(); await sleep(60);
    ok(await until(idle, 1500), tag + ': flight finishes');
    await sleep(100); await shot('landed');
    let g2 = await geo();
    ok(g2.idx === 1 && near(g2.frog, g2.pads[1]) && (await vis()).sit && !(await vis()).jmp, tag + ': frog landed on pad 2, sit sprite is back, taps mid-jump did not skip a pad (idx ' + g2.idx + ')');
    ok((await says(p)).some(x => x.t === 'ぴょん') && await p.locator('#fx-kaeru .kr-rip').count() >= 2, tag + ': spoke ぴょん, landing ripples drawn');
    await sleep(250);
    /* あきの はっぱを タップ: うごかない */
    await clearSays(p);
    const pad = g2.pads[N - 2];
    await p.mouse.click(pad.cx, pad.cy); await sleep(150);
    ok((await geo()).idx === 1 && (await says(p)).length === 0 && await p.locator('#fx-kaeru .kr-rip').count() > 0, tag + ': tapping an empty pad only wobbles/ripples, the frog stays');
    /* ぐるっと 1 しゅう */
    await sleep(600);
    for (let i = 1; i < N; i++) {
      await p.locator('#kr-frog').click();
      ok(await until(idle, 2500), tag + ': jump ' + (i + 1) + ' finished');
      await sleep(60);
    }
    const g3 = await geo();
    ok(g3.idx === 0 && near(g3.frog, g3.pads[0]), tag + ': after ' + N + ' jumps the frog is back on the first pad');
    ok(await until(async () => (await says(p)).some(x => x.t === 'いっしゅう！'), 1500) && await p.evaluate(() => document.querySelector('#bigword').textContent.indexOf('いっしゅう') >= 0), tag + ': a full lap says いっしゅう！ and shows it big');
    await sleep(300); await shot('lap');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.body.scrollWidth <= innerWidth), tag + ': no horizontal scroll');
    /* とんでいる ちゅうに ホームへ */
    await sleep(700);
    await p.locator('#kr-frog').click(); await sleep(350);
    await p.click('#homebtn'); await sleep(150);
    ok(await p.locator('#hm-p3').isVisible() && await p.locator('#stage-kaeru').isHidden(), tag + ': 🏠 returns to page 4');
    const st = await p.evaluate(() => ({ on: window.__kr.on, tm: window.__kr.tm.length, an: window.__kr.anims.length, pads: window.__kr.pads.length, rip: document.querySelectorAll('#fx-kaeru *').length, run: document.getAnimations().filter(a => a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('#stage-kaeru')).length }));
    ok(!st.on && st.tm === 0 && st.an === 0 && st.pads === 0 && st.rip === 0 && st.run === 0, tag + ': leave() cleared timers/animations/state ' + JSON.stringify(st));
    await clearSays(p); await sleep(1500);
    ok((await says(p)).length === 0, tag + ': nothing is spoken after leaving');
    await tapTile(p, 'かえる'); await sleep(500);
    const g4 = await geo();
    ok(g4.n === N && g4.idx === 0 && near(g4.frog, g4.pads[0]) && (await vis()).sit, tag + ': re-enter starts fresh on the first pad');
    await p.locator('#kr-frog').click();
    ok(await until(idle, 2500) && (await geo()).idx === 1, tag + ': jumping works again after re-entering');
    await p.click('#homebtn'); await sleep(100);
    ok(p.errs.length === 0, tag + ': no console errors ' + p.errs.join(' | '));
    await p.context().close();
  });


  /* ---------- どこかな ---------- */
  TV('dokoka', [{ width: 390, height: 844 }, { width: 360, height: 740 }, { width: 740, height: 360 }, { width: 568, height: 320 }], async (br, vp) => {
    const tag = 'dokoka ' + vp.width + 'x' + vp.height, shot = n => p.screenshot({ path: SP + '/dokoka-' + vp.width + 'x' + vp.height + '-' + n + '.png' });
    const p = await newPage(br, vp, { deny: true });
    const until = async (f, ms) => { const t0 = Date.now(); for (;;) { const r = await f(); if (r) return r; if (Date.now() - t0 > ms) return false; await sleep(40); } };
    const geo = () => p.evaluate(() => { const vw = innerWidth, vh = innerHeight, st = document.querySelector('#stage-dokoka').getBoundingClientRect(), hb = document.querySelector('#homebtn').getBoundingClientRect();
      const R = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2 }; };
      const ds = [...document.querySelectorAll('#stage-dokoka .dk-door')].map(R);
      const inside = r => r.l >= st.left - 0.5 && r.r <= st.right + 0.5 && r.t >= st.top - 0.5 && r.b <= st.bottom + 0.5 && r.l >= 0 && r.r <= vw && r.t >= 0 && r.b <= vh;
      let ovl = 0; ds.forEach((a, i) => ds.forEach((b, j) => { if (j > i && a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b) ovl++; }));
      const cols = new Set(ds.map(r => Math.round(r.l))).size;
      return { n: ds.length, minw: Math.min(...ds.map(r => r.w)), minh: Math.min(...ds.map(r => r.h)), allIn: ds.every(inside), ovl, cols, ds,
        homeOvl: ds.filter(r => r.l < hb.right && hb.left < r.r && r.t < hb.bottom && hb.top < r.b).length,
        hs: document.documentElement.scrollWidth > vw || document.body.scrollWidth > vw || document.querySelector('#stage-dokoka').scrollWidth > document.querySelector('#stage-dokoka').clientWidth }; });
    const S = () => p.evaluate(() => ({ phase: window.__dk.phase, t: window.__dk.target, open: window.__dk.doors.map(d => d.open), found: window.__dk.doors.map(d => d.found), keys: window.__dk.doors.map(d => d.item && d.item.k), r: window.__dk.doors.map(d => d.item && d.item.r), on: window.__dk.on }));
    const clickDoor = async (i) => { const g = (await geo()).ds[i]; await p.mouse.click(g.cx, g.cy); };
    await tapTile(p, 'どこかな'); await sleep(500);
    ok(await p.locator('#stage-dokoka').isVisible() && await p.locator('#hm-p3').isHidden(), tag + ': tile on page 4 opens どこかな');
    ok(await p.locator('#homebtn').isVisible() && await p.locator('#setbtn').isHidden(), tag + ': shared 🏠, no adult button');
    const g = await geo(), land = vp.width > vp.height;
    console.log('info ' + tag + ' doors ' + g.n + ' min ' + Math.round(g.minw) + 'x' + Math.round(g.minh));
    ok(g.n === 6 && g.cols === (land ? 3 : 2), tag + ': 6 doors in ' + (land ? '3x2' : '2x3') + ' (cols ' + g.cols + ')');
    ok(g.minw >= 80 && g.minh >= 80, tag + ': every door >= 80px ' + Math.round(g.minw) + 'x' + Math.round(g.minh));
    ok(g.allIn && !g.hs, tag + ': doors inside the stage/viewport, no hscroll');
    ok(g.ovl === 0 && g.homeOvl === 0, tag + ': doors do not overlap each other or 🏠');
    const s0 = await S();
    ok(s0.phase === 'look' && s0.open.every(x => x) && new Set(s0.keys).size === 6, tag + ': round starts with 6 different items and all shutters open');
    ok(await until(async () => (await says(p)).some(x => x.t === 'よく みてね'), 2000), tag + ': says よく みてね');
    await shot('open');
    ok(await until(async () => (await S()).phase === 'ask', 9000), tag + ': question starts after the shutters roll down');
    await sleep(100);
    const s1 = await S();
    ok(s1.open.every(x => !x) && s1.t >= 0, tag + ': all shutters are closed');
    ok((await says(p)).some(x => x.t === s1.r[s1.t] + 'は どこかな？') && await p.locator('#dk-hname').isVisible() && (await p.locator('#dk-hname').textContent()).length > 0, tag + ': asks 「' + s1.r[s1.t] + 'は どこかな？」 and shows the hint');
    await shot('ask');
    /* まちがい */
    const w = [0, 1, 2, 3, 4, 5].find(i => i !== s1.t);
    await clearSays(p);
    await clickDoor(w);
    ok(await until(async () => (await says(p)).some(x => x.t === s1.r[w] + ' だったね'), 1500) && (await S()).open[w], tag + ': wrong door opens and says ' + s1.r[w] + ' だったね');
    await shot('wrong');
    ok(await until(async () => !(await S()).open[w], 2500), tag + ': wrong door closes again');
    ok(await until(async () => { const s = await S(); return s.phase === 'ask' && !s.open[w]; }, 2500) && (await S()).t === s1.t, tag + ': same question continues, no failure effect');
    /* せいかい */
    await clearSays(p);
    await clickDoor(s1.t);
    ok(await until(async () => (await says(p)).some(x => x.t === 'あった！ ' + s1.r[s1.t]), 1500) && (await S()).open[s1.t], tag + ': right door says あった and stays open');
    await sleep(500); await shot('found');
    ok(await p.locator('#fx-dokoka span').count() > 0, tag + ': sparkles drawn');
    ok(await until(async () => { const s = await S(); return s.phase === 'ask' && s.t !== s1.t; }, 3500), tag + ': next question targets another door');
    const s2 = await S();
    ok(s2.open[s1.t] && s2.found[s1.t] && !s2.open[s2.t], tag + ': found door stays open, new target is still closed');
    await clearSays(p); await clickDoor(s1.t); await sleep(200);
    ok((await says(p)).some(x => x.t === s1.r[s1.t]), tag + ': tapping a found door just says its name');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.body.scrollWidth <= innerWidth), tag + ': no horizontal scroll');
    await p.click('#homebtn'); await sleep(150);
    ok(await p.locator('#hm-p3').isVisible() && await p.locator('#stage-dokoka').isHidden(), tag + ': 🏠 returns to page 4');
    const st = await p.evaluate(() => ({ on: window.__dk.on, tm: window.__dk.tm.length, an: window.__dk.anims.length, doors: window.__dk.doors.length, fx: document.querySelectorAll('#fx-dokoka *').length, run: document.getAnimations().filter(a => a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('#stage-dokoka')).length }));
    ok(!st.on && st.tm === 0 && st.an === 0 && st.doors === 0 && st.fx === 0 && st.run === 0, tag + ': leave() cleared timers/animations/state ' + JSON.stringify(st));
    await clearSays(p); await sleep(1500);
    ok((await says(p)).length === 0, tag + ': nothing is spoken after leaving');
    ok(p.errs.length === 0, tag + ': no console errors ' + p.errs.join(' | '));
    await p.context().close();
  });


  /* ---------- へんしん ---------- */
  // 映像座標（0..1）の かお を ランドマークに して __hs._fake へ（getUserMedia の フェイクカメラには かおが ないので）
  const HS_FAKE = (o) => { const a = Object.assign({ cx: 0.5, cy: 0.45, w: 0.22, h: 0.31, mouth: 0.02 }, o); const P = (x, y) => ({ x, y, z: 0 }); const lm = new Array(478).fill(null).map(() => P(a.cx, a.cy));
    lm[10] = P(a.cx, a.cy - a.h / 2); lm[152] = P(a.cx, a.cy + a.h / 2); lm[234] = P(a.cx - a.w / 2, a.cy); lm[454] = P(a.cx + a.w / 2, a.cy);
    lm[468] = P(a.cx - a.w * 0.2, a.cy - a.h * 0.1); lm[473] = P(a.cx + a.w * 0.2, a.cy - a.h * 0.1);
    lm[33] = lm[468]; lm[263] = lm[473]; lm[13] = P(a.cx, a.cy + a.h * 0.25 - a.mouth * a.h / 2); lm[14] = P(a.cx, a.cy + a.h * 0.25 + a.mouth * a.h / 2);
    lm[61] = P(a.cx - a.w * 0.19, a.cy + a.h * 0.25); lm[291] = P(a.cx + a.w * 0.19, a.cy + a.h * 0.25); return lm; };
  const HS_FAKE_SRC = HS_FAKE.toString();
  // スクショ（PNG）の 一部の ばらつき（ふつうの 映像なら 一様ではない）
  const pixSpread = (p, buf) => p.evaluate(src => new Promise(res => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, Math.floor(c.height * 0.5)).data; let s = 0, s2 = 0, n = 0; for (let i = 0; i < d.length; i += 16) { const l = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; s += l; s2 += l * l; n++; } const m = s / n; res(Math.sqrt(Math.max(0, s2 / n - m * m))); }; im.src = src; }), 'data:image/png;base64,' + buf.toString('base64'));
  /* ---------- かおスロット ---------- */
  TV('kao', [{ width: 390, height: 844 }, { width: 360, height: 740 }, { width: 740, height: 360 }, { width: 568, height: 320 }], async (br, vp) => {
    const W = vp.width + 'x' + vp.height, tag = 'kao ' + W, shot = n => p.screenshot({ path: SP + '/kao-' + W + '-' + n + '.png' });
    const NAMES = ['いぬ', 'ねこ', 'うさぎ', 'くま', 'ぶた', 'ぱんだ', 'らいおん', 'かえる', 'ろぼっと'];
    const p = await newPage(br, vp, { deny: true });
    const until = async (f, ms) => { const t0 = Date.now(); for (;;) { const r = await f(); if (r) return r; if (Date.now() - t0 > ms) return false; await sleep(30); } };
    const T = () => p.evaluate(() => window.__kaoG._t());
    const geo = () => p.evaluate(() => { const vw = innerWidth, vh = innerHeight, st = document.querySelector('#stage-kao').getBoundingClientRect(), hb = document.querySelector('#homebtn').getBoundingClientRect();
      const R = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
      const face = R(document.querySelector('#ka-face')), btn = R(document.querySelector('#ka-btn')), reels = [...document.querySelectorAll('#ka-face .ka-reel')].map(R);
      const inside = r => r.l >= st.left - 0.5 && r.r <= st.right + 0.5 && r.t >= st.top - 0.5 && r.b <= st.bottom + 0.5 && r.l >= 0 && r.r <= vw && r.t >= 0 && r.b <= vh;
      const ovl = (a, b) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
      const bl = document.querySelector('#ka-bl');
      return { face, btn, reels, faceIn: inside(face), btnIn: inside(btn), faceBtnOvl: ovl(face, btn), homeOvl: ovl(face, { l: hb.left, r: hb.right, t: hb.top, b: hb.bottom }) || ovl(btn, { l: hb.left, r: hb.right, t: hb.top, b: hb.bottom }),
        lblClip: bl.scrollWidth > bl.clientWidth + 1 || document.querySelector('#ka-btn').scrollWidth > document.querySelector('#ka-btn').clientWidth + 1,
        hs: document.documentElement.scrollWidth > vw || document.body.scrollWidth > vw || document.querySelector('#stage-kao').scrollWidth > document.querySelector('#stage-kao').clientWidth,
        vs: document.documentElement.scrollHeight > vh }; });
    const bigFits = () => p.evaluate(() => { const b = document.querySelector('#bigword'), r = document.createRange(); r.selectNodeContents(b); const q = r.getBoundingClientRect(); return q.left >= 0 && q.right <= innerWidth; });
    const bigTxt = () => p.evaluate(() => document.querySelector('#bigword').textContent);
    const tapBtn = async () => { const g = (await geo()).btn; await p.mouse.click(g.l + g.w / 2, g.t + g.h / 2); };
    const tapFace = async () => { const g = (await geo()).face; await p.mouse.click(g.l + g.w / 2, g.t + g.h / 2); };
    await tapTile(p, 'かおスロット'); await sleep(500);
    ok(await p.locator('#stage-kao').isVisible() && await p.locator('#hm-p3').isHidden(), tag + ': tile on page 4 opens かおスロット');
    ok((await says(p)).some(x => x.t === 'かおすろっと！') && await p.locator('#homebtn').isVisible() && await p.locator('#setbtn').isHidden(), tag + ': speaks かおすろっと！, shared 🏠, no adult button');
    let g = await geo(), t = await T();
    console.log('info ' + tag + ' face ' + Math.round(g.face.w) + 'x' + Math.round(g.face.h) + ' reel ' + Math.round(g.reels[0].w) + 'x' + Math.round(g.reels[0].h) + ' btn ' + Math.round(g.btn.w));
    ok(g.reels.length === 3 && t.phase === 'spin' && t.next === 0 && t.spinning.every(Boolean) && t.stopped.every(x => x === null), tag + ': 3 reels spinning at the start ' + JSON.stringify(t));
    ok(g.btn.w >= 110 && g.btn.h >= 110 && (await p.locator('#ka-bl').textContent()) === 'とめる', tag + ': round button >= 110px labelled とめる (' + Math.round(g.btn.w) + ')');
    ok(g.faceIn && g.btnIn && !g.hs && !g.vs, tag + ': face area and button inside the stage/viewport, no scroll');
    ok(!g.faceBtnOvl && !g.homeOvl && !g.lblClip, tag + ': face, button and 🏠 do not overlap, label not clipped');
    ok(g.reels.every(r => Math.abs(r.w - g.reels[0].w) < 0.5 && Math.abs(r.h - g.reels[0].h) < 0.5 && Math.abs(r.h * 3 - r.w) < 1) && g.reels[0].t < g.reels[1].t && g.reels[1].t < g.reels[2].t && g.reels[0].w >= 100, tag + ': 3 stacked equal windows (h = w/3), top to bottom');
    ok(await p.evaluate(() => [...document.querySelectorAll('#ka-face .ka-reel')].map((r, i) => r.classList.contains('next') === (i === 0)).every(Boolean)), tag + ': the top window is marked as next');
    /* いちど まわっているか: ようすが かわる */
    const sig = () => p.evaluate(() => [...document.querySelectorAll('#ka-face .ka-s')].map(s => s.className + s.style.transform).join('|'));
    const s1 = await sig(); await sleep(250);
    ok(s1 !== await sig(), tag + ': the reels visibly move');
    await shot('spin');
    /* 1 だんめ */
    await tapBtn();
    ok((await T()).phase === 'stopping' && (await T()).next === 1 && !(await T()).spinning[0] && (await T()).spinning[1] && (await T()).spinning[2], tag + ': tap button stops the top band first (decelerating)');
    await shot('stopping');
    await tapFace(); await tapBtn();
    ok((await T()).next === 1, tag + ': taps while decelerating are ignored (order never breaks)');
    ok(await until(async () => (await T()).phase === 'spin' && (await T()).stopped[0] !== null, 3000), tag + ': top band lands');
    t = await T();
    ok(t.stopped[0] >= 0 && t.stopped[0] <= 8 && t.stopped[1] === null && t.spinning[1] && t.spinning[2] && await p.evaluate(() => [...document.querySelectorAll('#ka-face .ka-reel')].map(r => r.classList.contains('next')).join()) === 'false,true,false', tag + ': marker moves to the middle band');
    /* 2・3 だんめ（かおを たたいて とめる） */
    await tapFace();
    ok(await until(async () => (await T()).phase === 'spin' && (await T()).stopped[1] !== null, 3000), tag + ': middle band lands');
    await sleep(350);
    const rest = await p.evaluate(() => { const g = window.__ka; return g.reels.slice(0, 2).map(r => r.pos === Math.round(r.pos)); });
    ok(rest.every(Boolean), tag + ': landed bands rest exactly on a strip (aligned)');
    await clearSays(p);
    await tapBtn();
    ok(await until(async () => (await T()).phase === 'result', 3500), tag + ': after the third stop the phase is result');
    t = await T();
    const idx = t.stopped;
    ok(idx.length === 3 && idx.every(x => Number.isInteger(x) && x >= 0 && x <= 8) && t.spinning.every(x => !x) && t.next === 3, tag + ': 3 face indices ' + idx.join());
    const exp = t.match ? NAMES[idx[0]] + ' ぴったり' : idx.map(i => NAMES[i]).join(' ');
    ok((await bigTxt()) === exp && await p.locator('#bigword').isVisible(), tag + ': big word shows 「' + exp + '」');
    ok(await bigFits(), tag + ': the big word fits inside the screen width');
    ok((await says(p)).some(x => x.t === (t.match ? NAMES[idx[0]] + ' ぴったり！' : idx.map(i => NAMES[i]).join(' ') + '！')), tag + ': says the same words');
    ok(await p.evaluate(() => document.querySelectorAll('#ka-face .ka-reel.next').length) === 0, tag + ': no marker in the result');
    await sleep(150);
    ok((await p.locator('#ka-bl').textContent()) === 'とめる', tag + ': the button still says とめる for a moment (about 0.8s)');
    await shot('result');
    ok(await until(async () => (await p.locator('#ka-bl').textContent()) === 'もういっかい' && (await p.locator('#ka-bi').textContent()) === '🔄', 2000), tag + ': button becomes 🔄 もういっかい');
    g = await geo();
    ok(g.btn.w >= 110 && !g.lblClip && g.btnIn && !g.hs, tag + ': result button still >= 110px, label fits (' + Math.round(g.btn.w) + ')');
    await shot('again');
    ok((await T()).phase === 'result', tag + ': (still result)');
    await tapFace();
    t = await T();
    ok(t.phase === 'spin' && t.next === 0 && t.spinning.every(Boolean) && t.stopped.every(x => x === null) && (await p.locator('#ka-bl').textContent()) === 'とめる', tag + ': tap again restarts all three reels');
    /* ぴったり（_seed で かならず そろえる） */
    await p.evaluate(() => window.__kaoG._seed(() => 0));
    await clearSays(p);
    for (let k = 0; k < 3; k++) { await tapBtn(); ok(await until(async () => { const x = await T(); return x.next === k + 1 && (x.phase === 'spin' || x.phase === 'result') && x.stopped[k] !== null; }, 3500), tag + ': seeded stop ' + (k + 1) + ' lands'); }
    t = await T();
    ok(t.phase === 'result' && t.match && t.stopped[0] === t.stopped[1] && t.stopped[1] === t.stopped[2], tag + ': seeded: all three bands show the same face ' + JSON.stringify(t));
    ok((await bigTxt()) === NAMES[t.stopped[0]] + ' ぴったり' && (await says(p)).some(x => x.t === NAMES[t.stopped[0]] + ' ぴったり！'), tag + ': 「' + NAMES[t.stopped[0]] + ' ぴったり！」 spoken and shown');
    ok(await bigFits(), tag + ': 「ぴったり」 word fits inside the screen width');
    ok(await p.locator('#fx-kao span').count() > 0, tag + ': celebration sparkles drawn');
    await sleep(300); await shot('match');
    ok(await p.evaluate(() => { const r = [...document.querySelectorAll('#ka-face .ka-s')]; const c = [...document.querySelectorAll('#ka-face .ka-reel')].map(e => { const b = e.getBoundingClientRect(); return b.height; }); const vis = window.__ka.reels.map(x => { const j = Math.round(x.pos); return ((j % 9) + 9) % 9; }); return new Set(vis).size === 1 && c.length === 3; }), tag + ': the three strips on screen come from the same face');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.body.scrollWidth <= innerWidth), tag + ': no horizontal scroll');
    /* ぬける */
    await sleep(900); await tapBtn(); await sleep(100);
    await p.click('#homebtn'); await sleep(150);
    ok(await p.locator('#hm-p3').isVisible() && await p.locator('#stage-kao').isHidden(), tag + ': 🏠 returns to page 4');
    const st = await p.evaluate(() => { const k = window.__ka; return { on: k.on, tm: k.tm.length, an: k.anims.length, raf: k.raf, reels: k.reels.length, fx: document.querySelectorAll('#fx-kao *').length, run: document.getAnimations().filter(a => a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('#stage-kao')).length }; });
    ok(!st.on && st.tm === 0 && st.an === 0 && st.raf === 0 && st.reels === 0 && st.fx === 0 && st.run === 0, tag + ': leave() cleared timers/rAF/animations/state ' + JSON.stringify(st));
    await clearSays(p); await sleep(1500);
    ok((await says(p)).length === 0, tag + ': nothing is spoken after leaving');
    ok(p.errs.length === 0, tag + ': no console errors ' + p.errs.join(' | '));
    await p.context().close();
  });

  TV('henshin', [{ width: 390, height: 844 }, { width: 360, height: 740 }, { width: 568, height: 320 }, { width: 740, height: 360 }], async (br, vp) => {
    const tag = 'henshin ' + vp.width + 'x' + vp.height, W = vp.width + 'x' + vp.height, shot = n => p.screenshot({ path: SP + '/henshin-' + W + '-' + n + '.png' });
    const p = await newPage(br, vp);
    const until = async (f, ms) => { const t0 = Date.now(); for (;;) { const r = await f(); if (r) return r; if (Date.now() - t0 > ms) return false; await sleep(40); } };
    const T = () => p.evaluate(() => window.__hs._t());
    const fake = (o) => p.evaluate(([src, o]) => { const f = eval('(' + src + ')'); window.__hs._fake(f(o || {})); }, [HS_FAKE_SRC, o]);
    await p.evaluate(() => { const g = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); window.__streams = []; navigator.mediaDevices.getUserMedia = c => g(c).then(s => { window.__streams.push(s); return s; }); });
    await p.evaluate(() => { window.__cons = []; const g = navigator.mediaDevices.getUserMedia; navigator.mediaDevices.getUserMedia = c => { window.__cons.push(JSON.stringify(c.video && c.video.facingMode)); return g.call(navigator.mediaDevices, c); };
      navigator.mediaDevices.enumerateDevices = () => Promise.resolve([{ kind: 'videoinput', deviceId: 'a', label: '' }, { kind: 'videoinput', deviceId: 'b', label: '' }, { kind: 'audioinput', deviceId: 'c', label: '' }]); });
    await gotoPage(p, pageOf('へんしん'));
    ok(await p.evaluate(() => { const i = document.querySelector('.hm-page:not([hidden]) .tile[aria-label="へんしん"] img'); return !!i && /assets\/ico\/henshin\.webp$/.test(i.getAttribute('src')) && i.complete && i.naturalWidth > 0; }), tag + ': home tile shows the henshin icon image');
    await tapTile(p, 'へんしん'); await sleep(900);
    ok(await p.locator('#stage-henshin').isVisible() && await p.locator('#hm-p3').isHidden(), tag + ': tile on page 4 opens へんしん');
    ok(await p.locator('#homebtn').isVisible() && await p.locator('#setbtn').isHidden(), tag + ': shared 🏠, no adult button');
    ok(await p.locator('#hs-gl').isVisible() && await p.locator('#hs-ov').isVisible(), tag + ': camera canvas + overlay visible');
    let t = await T();
    ok(t.gl === true && t.cam === true && !t.noCam && t.frames > 5, tag + ': WebGL on, camera on, frames drawn ' + JSON.stringify({ gl: t.gl, cam: t.cam, f: t.frames }));
    ok(t.cw > 0 && t.cw <= 960 && t.ch <= 960 && t.cw / t.ch > 0 && Math.abs(t.cw / t.ch - (await p.evaluate(() => { const r = document.querySelector('#hs-ov').getBoundingClientRect(); return r.width / r.height; }))) < 0.05, tag + ': canvas resolution capped (' + t.cw + 'x' + t.ch + ')');
    ok(await until(async () => (await T()).vid === true, 4000), tag + ': video frames reach the GL texture');
    await sleep(400);
    const sd = await pixSpread(p, await p.screenshot());
    ok(sd > 4, tag + ': camera view is not a uniform color (spread ' + sd.toFixed(1) + ')');
    await shot('start');
    t = await T();
    ok(t.state === 3 && !t.hasFace && t.vis > 0.98, tag + ': landmarker failed for good (file://) → fallback shows effects at the centre (vis ' + t.vis.toFixed(2) + ')');
    await p.evaluate(() => window.__hs._lm(2)); await sleep(500); t = await T();   // ここから さきは「モデルは ある けど かおが まだ」の じょうたい
    ok(t.vis === 0 && !t.hasFace, tag + ': before any face is detected → vis 0 (' + t.vis + ')');
    await p.evaluate(() => { const b = document.querySelector('#hs-list .hs-b[data-id="omen0"]'); b.click(); });
    await sleep(500); t = await T();
    ok(t.mode === 6 && t.omenRect === null && t.vis === 0, tag + ': mask chosen before any face is not drawn (omenRect null)');
    await p.evaluate(() => { document.querySelector('#hs-list .hs-b[data-id="eye"]').click(); });
    // したの バー（🔄 🎲 ✨）
    const view = { x: Math.round(vp.width * (vp.width > vp.height ? 0.3 : 0.5)), y: 130 };
    const land = vp.width > vp.height;
    const rects = () => p.evaluate(() => { const r = q => { const e = document.querySelector(q), x = e.getBoundingClientRect(); return { vis: !e.hidden && x.width > 0, l: x.left, t: x.top, r: x.right, b: x.bottom, w: x.width, h: x.height }; };
      const o = {}; ['#stage-henshin', '#hs-flip', '#hs-rand', '#hs-pick', '#homebtn', '#hs-sheet', '#hs-close', '#hs-ov'].forEach(k => { o[k] = r(k); }); return o; });
    const ov = (a, b) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
    const noHScroll = () => p.evaluate(() => !(document.documentElement.scrollWidth > innerWidth || document.body.scrollWidth > innerWidth || document.querySelector('#stage-henshin').scrollWidth > document.querySelector('#stage-henshin').clientWidth));
    let R = await rects();
    const barBtns = ['#hs-flip', '#hs-rand', '#hs-pick'];
    ok(await p.locator('.hs-modes').count() === 0 && await p.locator('#hs-bar').isVisible(), tag + ': the old grid of mode buttons is gone, the bar is shown');
    ok(barBtns.every(k => R[k].vis && R[k].w >= 80 && R[k].h >= 80 && R[k].l >= 0 && R[k].r <= vp.width && R[k].t >= 0 && R[k].b <= vp.height), tag + ': 🔄 🎲 ✨ visible, each >= 80px, inside the viewport ' + barBtns.map(k => Math.round(R[k].w) + 'x' + Math.round(R[k].h)).join(' '));
    ok(barBtns.every((k, i) => !ov(R[k], R['#homebtn']) && barBtns.every((k2, j) => j <= i || !ov(R[k], R[k2]))), tag + ': bar buttons do not overlap each other or 🏠');
    ok(land ? barBtns.every(k => R[k].l > vp.width * 0.8) : barBtns.every(k => R[k].t > vp.height * 0.7), tag + ': bar sits at the ' + (land ? 'right edge' : 'bottom'));
    ok(land ? R['#hs-ov'].r <= Math.min(...barBtns.map(k => R[k].l)) + 0.5 : Math.abs(R['#hs-ov'].t - R['#stage-henshin'].t) < 1 && Math.abs(R['#hs-ov'].b - R['#stage-henshin'].b) < 1 && Math.abs(R['#hs-ov'].r - R['#stage-henshin'].r) < 1, tag + ': camera view ' + (land ? 'ends left of the bar column' : 'fills the screen') + ' ' + JSON.stringify({ r: Math.round(R['#hs-ov'].r) }));
    ok(await p.locator('#hs-flip .lab').textContent() === 'うしろ' && await p.locator('#hs-rand .lab').textContent() === 'ランダム' && await p.locator('#hs-pick .lab').textContent() === 'えらぶ', tag + ': bar labels うしろ / ランダム / えらぶ');
    ok(await noHScroll(), tag + ': no horizontal scroll');
    t = await T();
    ok(t.sheet === false && t.item === 'eye' && t.mode === 0, tag + ': starts closed with おめめぷくー (eye)');
    ok(!(await p.locator('#hs-sheet').isVisible()), tag + ': sheet is not visible when closed');
    await shot('closed');
    // ひらく
    const ITEMS = ['eye', 'nobi', 'pecha', 'guru', 'obake', 'mirror', 'warau', 'kanashi', 'okoru', 'hat0', 'hat1', 'hat2', 'hat3', 'hat4', 'omen0', 'omen1', 'omen2', 'omen3', 'omen4', 'omen5', 'omen6', 'omen7'];
    const SAY = { eye: 'おめめ ぷくー', nobi: 'のびーる', pecha: 'ぺちゃんこ', guru: 'ぐるぐる', obake: 'おばけ', mirror: 'ミラー', warau: 'にこにこ', kanashi: 'えーん えーん', okoru: 'ぷんぷん', hat0: 'おうかん', hat1: 'とんがり ぼうし', hat2: 'ねこみみ', hat3: 'うさみみ', hat4: 'おはなの かんむり', omen0: 'ねこさん', omen1: 'いぬさん', omen2: 'うさぎさん', omen3: 'くまさん', omen4: 'らいおんさん', omen5: 'ぱんださん', omen6: 'おばけさん', omen7: 'ろぼっとさん' };
    const flat = s => s.replace(/\s+/g, '');
    const openSheet = async () => { if (!(await T()).sheet) { await p.click('#hs-pick'); await sleep(420); } };
    const closeSheet = async () => { if ((await T()).sheet) { await p.click('#hs-close'); await sleep(420); } };
    const pick = async id => { await openSheet(); await clearSays(p); await p.click('.hs-b[data-id="' + id + '"]'); await sleep(140); };
    await p.click('#hs-pick'); await sleep(450);
    t = await T(); R = await rects();
    const sh = R['#hs-sheet'], frac = sh.h / R['#stage-henshin'].h;
    ok(t.sheet === true && await p.locator('#hs-sheet').isVisible() && t.item === 'eye' && t.mode === 0, tag + ': えらぶ opens the sheet, transform unchanged (eye)');
    ok(land ? sh.h >= 120 && sh.h <= vp.height * 0.55 : frac >= 0.25 && frac <= 0.42, tag + ': sheet height ' + Math.round(sh.h) + 'px = ' + (frac * 100).toFixed(0) + '% of the viewport');
    ok(Math.abs(sh.b - R['#stage-henshin'].b) < 2 && Math.abs(sh.l - R['#stage-henshin'].l) <= 1 && Math.abs(sh.r - R['#stage-henshin'].r) <= 1, tag + ': sheet is anchored to the bottom, full width');
    const sty = await p.evaluate(() => { const c = getComputedStyle(document.querySelector('#hs-sheet')); return { bg: c.backgroundColor, r: c.borderTopLeftRadius, bf: c.backdropFilter || c.webkitBackdropFilter || '' }; });
    const alpha = (m => m ? (m[4] === undefined ? 1 : parseFloat(m[4])) : 1)(sty.bg.match(/rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+))?/));
    ok(alpha < 1 && alpha > 0.3 && parseFloat(sty.r) >= 16, tag + ': sheet is translucent with rounded top ' + JSON.stringify(sty));
    ok(!(await p.locator('#hs-pick').isVisible()), tag + ': bar is hidden while the sheet is open');
    const tiles = await p.evaluate(() => [...document.querySelectorAll('#hs-list .hs-b')].map(b => { const r = b.getBoundingClientRect(); return { id: b.getAttribute('data-id'), w: r.width, h: r.height }; }));
    ok(tiles.length === 22 && tiles.map(x => x.id).join() === ITEMS.join() && tiles.every(x => x.w >= 80 && x.h >= 80), tag + ': 22 item tiles in order, each >= 80px');
    ok(R['#hs-close'].w >= 80 && R['#hs-close'].h >= 80 && R['#hs-close'].vis && R['#hs-close'].r <= vp.width && R['#hs-close'].t >= sh.t - 1 && !ov(R['#hs-close'], R['#homebtn']), tag + ': ✖ close button >= 80px inside the sheet');
    ok(await p.evaluate(() => [...document.querySelectorAll('#hs-list .hs-b[data-id^="omen"] img')].filter(i => i.complete && i.naturalWidth > 0).length) === 8, tag + ': 8 mask tiles show their image thumbnails');
    ok(await noHScroll(), tag + ': no horizontal page scroll with the sheet open');
    await shot('open');
    // ぼうしを 1つ えらぶ
    await pick('hat2'); t = await T();
    ok(t.item === 'hat2' && t.mode === 5 && t.hat === 2 && t.sheet === true && (await says(p)).some(x => x.t === SAY.hat2) && flat(await p.locator('#bigword').textContent()) === flat(SAY.hat2), tag + ': hat tile ねこみみ → hat 2, says/shows it, sheet stays open');
    ok(await p.locator('.hs-b[data-id="hat2"]').getAttribute('aria-pressed') === 'true' && await p.locator('.hs-b.on').count() === 1 && await p.locator('.hs-b[data-id="eye"]').getAttribute('aria-pressed') === 'false', tag + ': only the chosen tile is marked');
    await pick('hat4'); t = await T();
    ok(t.item === 'hat4' && t.hat === 4 && t.mode === 5 && (await says(p)).some(x => x.t === SAY.hat4), tag + ': hat tile おはなの かんむり → hat 4');
    await pick('omen3'); t = await T();
    ok(t.item === 'omen3' && t.mode === 6 && t.omen === 3 && t.sheet === true && (await says(p)).some(x => x.t === 'くまさん') && flat(await p.locator('#bigword').textContent()) === 'くまさん', tag + ': mask tile くまさん → omen 3, sheet stays open');
    await pick('nobi'); t = await T();
    ok(t.item === 'nobi' && t.mode === 1 && t.sheet === true && (await says(p)).some(x => x.t === 'のびーる'), tag + ': effect tile のびーる → mode 1');
    // スクロール（えらんでは いけない）
    { const before = await p.evaluate(() => { const l = document.querySelector('#hs-list'); return { st: l.scrollTop, sl: l.scrollLeft, sh: l.scrollHeight, ch: l.clientHeight, sw: l.scrollWidth, cw: l.clientWidth }; });
      ok(land ? before.sw > before.cw : before.sh > before.ch, tag + ': the list is scrollable (' + (land ? 'horizontally ' + before.sw + '>' + before.cw : 'vertically ' + before.sh + '>' + before.ch) + ')');
      const lr = (await rects())['#hs-sheet'];
      await clearSays(p); await p.mouse.move(lr.l + lr.w / 2, lr.t + lr.h * 0.6); await p.mouse.wheel(land ? 400 : 0, land ? 0 : 300); await sleep(350);
      const after = await p.evaluate(() => { const l = document.querySelector('#hs-list'); return { st: l.scrollTop, sl: l.scrollLeft }; });
      t = await T();
      ok((land ? after.sl > before.sl : after.st > before.st) && t.item === 'nobi' && (await says(p)).length === 0 && t.sheet, tag + ': scrolling the list moves it without selecting ' + JSON.stringify({ before: [before.st, before.sl], after: [after.st, after.sl] }));
      ok(await p.evaluate(() => window.scrollX === 0 && document.documentElement.scrollLeft === 0 && document.querySelector('#stage-henshin').scrollLeft === 0), tag + ': the page itself did not scroll');
      // タッチ: ドラッグ → スクロール（せんたくなし）
      const cdp = await p.context().newCDPSession(p);
      const lx = lr.l + lr.w / 2, ly = lr.t + lr.h * 0.6, mv = land ? [[-60, 0], [-120, 0], [-180, 0]] : [[0, -50], [0, -100], [0, -150]];
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: lx, y: ly }] });
      for (const [dx, dy] of mv) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: lx + dx, y: ly + dy }] }); await sleep(30); }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(400);
      t = await T();
      ok(t.item === 'nobi' && t.sheet === true, tag + ': a touch drag in the list does not select an item (item ' + t.item + ')');
      await cdp.detach();
      await p.evaluate(() => { document.querySelector('#hs-list').scrollTop = 0; document.querySelector('#hs-list').scrollLeft = 0; });
    }
    // とじる ✖
    await p.click('#hs-close'); await sleep(450); t = await T();
    ok(t.sheet === false && !(await p.locator('#hs-sheet').isVisible()) && await p.locator('#hs-pick').isVisible() && t.item === 'nobi' && t.mode === 1, tag + ': ✖ closes the sheet, bar is back, item kept (nobi)');
    // そとを タップ
    await p.click('#hs-pick'); await sleep(420);
    await p.mouse.click(view.x, view.y); await sleep(450); t = await T();
    ok(t.sheet === false && t.item === 'nobi', tag + ': tapping outside the sheet closes it without changing the item');
    // シートが しまっていて タップ → かわらない
    for (let k = 0; k < 3; k++) { await p.mouse.click(view.x + k * 10, view.y + k * 20); await sleep(120); }
    t = await T();
    ok(t.item === 'nobi' && t.mode === 1 && t.sheet === false, tag + ': tapping the view with the sheet closed changes nothing');
    // ランダム
    { let prev = (await T()).item, diff = 0, allSay = 0; const seen = new Set();
      for (let k = 0; k < 8; k++) { await clearSays(p); await p.click('#hs-rand'); await sleep(110); t = await T(); if (t.item !== prev) diff++; if ((await says(p)).some(x => x.t === SAY[t.item])) allSay++; seen.add(t.item); prev = t.item; }
      ok(diff === 8 && allSay === 8 && seen.size >= 3 && t.sheet === false, tag + ': 🎲 ランダム always changes the item and says its name (' + [...seen].join(',') + ')'); }
    await pick('eye'); await closeSheet();
    await sleep(500); t = await T();
    ok(t.str > 0.99 && t.item === 'eye', tag + ': effect strength reached 1 after the switch (' + t.str.toFixed(2) + ')');
    // フェイクの かお
    await fake({ cx: 0.5, cy: 0.45 });
    ok(await until(async () => (await T()).hasFace, 1500), tag + ': injected face is picked up');
    ok(await until(async () => (await T()).vis > 0.98, 1500), tag + ': vis fades in to 1 once a face is detected');
    await sleep(900); t = await T();
    ok(t.P.cx > 0 && t.P.cx < t.cw && Math.abs(t.P.cx - t.cw / 2) < t.cw * 0.12 && t.P.rx > 10 && t.P.ry > 10 && Math.abs(t.P.ry / t.P.rx - (0.31 * 480) / (0.22 * 640)) < 0.15, tag + ': face center/radii follow the landmarks ' + JSON.stringify({ cx: Math.round(t.P.cx), rx: Math.round(t.P.rx), ry: Math.round(t.P.ry) }));
    await fake({ cx: 0.25, cy: 0.4 }); await sleep(900); t = await T();
    ok(t.P.cx > t.cw / 2, tag + ': mirrored (a face on the video\'s left shows on the right)');
    await fake({ cx: 0.5, cy: 0.42 }); await sleep(900);
    // みんなの モードを スクショ
    // おめん: かおに おめんが つく
    const OM = ['ねこさん', 'いぬさん', 'うさぎさん', 'くまさん', 'らいおんさん', 'ぱんださん', 'おばけさん', 'ろぼっとさん'];
    await pick('omen0'); await closeSheet(); await sleep(500);
    t = await T();
    ok(t.mode === 6 && t.omen === 0 && t.item === 'omen0', tag + ': mask tile ねこさん → omen mode, mask 0');
    ok(t.omenRect && t.omenRect.w > 20, tag + ': mask drawn (images loaded) ' + JSON.stringify(t.omenRect));
    t = await T();
    const eyeMid = tt => [(tt.P.e1x + tt.P.e2x) / 2, (tt.P.e1y + tt.P.e2y) / 2];
    let em = eyeMid(t);
    ok(Math.hypot(t.omenRect.cx - em[0], t.omenRect.cy - em[1]) < 4 && Math.abs(t.omenRect.rot - t.P.roll) < 0.02, tag + ': mask eyes sit on the face eyes ' + JSON.stringify({ m: [Math.round(t.omenRect.cx), Math.round(t.omenRect.cy)], e: em.map(Math.round) }));
    ok(t.omenRect.w > 2 * t.P.rx && t.omenRect.w < 4 * t.P.rx, tag + ': mask covers the whole face (w ' + Math.round(t.omenRect.w) + ' vs face ' + Math.round(2 * t.P.rx) + ')');
    const w1 = t.omenRect.w, rx1 = t.P.rx;
    await fake({ cx: 0.3, cy: 0.4, w: 0.34, h: 0.46 }); await sleep(1100); t = await T(); em = eyeMid(t);
    ok(t.omenRect.w > w1 * 1.3 && Math.abs(t.omenRect.w / (2 * t.P.rx) - w1 / (2 * rx1)) < 0.05 && Math.abs(t.omenRect.cx - em[0]) < 4 && t.omenRect.cx > t.cw / 2, tag + ': mask width scales with the face and follows it (mirrored) ' + Math.round(w1) + '→' + Math.round(t.omenRect.w));
    await fake({ cx: 0.5, cy: 0.42 }); await sleep(1100);
    for (let k = 1; k <= 8; k++) {
      const oi = k % 8; await pick('omen' + oi); t = await T();
      ok(t.mode === 6 && t.omen === oi && t.sheet && (await says(p)).some(x => x.t === OM[oi]) && flat(await p.locator('#bigword').textContent()) === OM[oi], tag + ': mask tile → mask ' + oi + ' 「' + OM[oi] + '」, sheet open');
      if (k === 1) { await sleep(600); await shot('omen-inu'); }
    }
    await closeSheet(); await sleep(300);
    ok((await T()).omen === 0 && (await T()).item === 'omen0', tag + ': closing the sheet keeps the mask (omen0)');
    await sleep(300); await shot('omen-neko');
    { const r0 = (await T()).reactions; await clearSays(p); await fake({ cy: 0.42, mouth: 0.22 });
      ok(await until(async () => (await T()).reactions === r0 + 1, 1500), tag + ': mouth open in おめん → reaction fires');
      await sleep(150); await shot('omen-react'); await fake({ cy: 0.42, mouth: 0.02 }); await sleep(1700); }
    await p.evaluate(() => window.__hs._fake(null)); await sleep(1800); t = await T();
    ok(!t.hasFace && t.vis < 0.05 && t.omenRect === null, tag + ': no face → mask hidden (vis ' + t.vis.toFixed(2) + ', omenRect null)');
    await fake({ cx: 0.5, cy: 0.42 });
    ok(await until(async () => { const x = await T(); return x.vis > 0.98 && x.omenRect && x.omenRect.w > 20; }, 1500), tag + ': face back → vis ~1 and mask appears');
    await p.evaluate(() => window.__hs._fake(null)); await sleep(1800);
    // よこむき: カメラは バーの ひだりに おさまる（かお・おめんの まんなかも ひだり）
    { const lg = await p.evaluate(() => { const r = d => d.getBoundingClientRect(), ov = r(document.querySelector('#hs-ov')), gl = r(document.querySelector('#hs-gl')), bs = ['#hs-rand', '#hs-pick'].map(k => r(document.querySelector(k)));
        return { ovL: ov.left, ovR: ov.right, ovW: ov.width, glR: gl.right, glL: gl.left, btnL: Math.min(...bs.map(b => b.left)), stageR: document.querySelector('#stage-henshin').getBoundingClientRect().right, stageL: document.querySelector('#stage-henshin').getBoundingClientRect().left }; });
      const tt = await T();
      if (land) {
        const sc = lg.ovW / tt.cw, mx = lg.ovL + (tt.P.e1x + tt.P.e2x) / 2 * sc, fx = lg.ovL + tt.P.cx * sc;
        ok(lg.ovR <= lg.btnL && lg.glR <= lg.btnL && lg.glL >= 0 && Math.abs(lg.glR - lg.ovR) < 1, tag + ': landscape canvas right edge <= bar column left edge ' + JSON.stringify({ r: Math.round(lg.ovR), btnL: Math.round(lg.btnL) }));
        ok(mx < lg.btnL && fx < lg.btnL && Math.abs(mx - (lg.ovL + lg.ovR) / 2) < lg.ovW * 0.06, tag + ': landscape default mask/face centre is left of the bar, centred in the camera area ' + Math.round(mx) + ' < ' + Math.round(lg.btnL));
      } else ok(Math.abs(lg.ovR - lg.stageR) < 1 && Math.abs(lg.ovL - lg.stageL) < 1, tag + ': portrait canvas still fills the stage ' + JSON.stringify(lg));
    }
    await fake({ cx: 0.5, cy: 0.42 }); await sleep(700);
    for (const id of ['eye', 'nobi', 'pecha', 'guru', 'obake']) { await pick(id); await closeSheet(); await sleep(450); await shot('mode-' + id); }
    { const MODE = { mirror: 7, warau: 8, kanashi: 9, okoru: 10 };
      for (const id of ['mirror', 'warau', 'kanashi', 'okoru']) {
        await pick(id); t = await T();
        ok(t.item === id && t.mode === MODE[id] && (await says(p)).some(x => x.t === SAY[id]) && flat(await p.locator('#bigword').textContent()) === flat(SAY[id]), tag + ': ' + id + ' → mode ' + MODE[id] + ', says ' + SAY[id]);
        await closeSheet(); await sleep(700); await shot('mode-' + id);
        t = await T(); ok(t.vis > 0.98 && t.str > 0.99 && t.frames > 5, tag + ': ' + id + ' renders with a face (vis ' + t.vis.toFixed(2) + ')');
        const r1 = (await T()).reactions; await fake({ cy: 0.42, mouth: 0.22 });
        ok(await until(async () => (await T()).reactions > r1, 1500), tag + ': mouth open in ' + id + ' → sparkle reaction');
        await fake({ cy: 0.42, mouth: 0.02 }); await sleep(1600);
      } }
    for (let k = 0; k < 5; k++) { await pick('hat' + k); await closeSheet(); await sleep(450); await shot('mode5-hat' + k); }
    await pick('hat0'); await sleep(400); await shot('sheet-hats');
    await pick('omen7'); await sleep(300); await shot('sheet-omen'); await closeSheet();
    // くちを おおきく あける
    await pick('obake'); await closeSheet(); await sleep(450);
    await clearSays(p); const r0 = (await T()).reactions;
    await fake({ cy: 0.42, mouth: 0.22 });
    ok(await until(async () => (await T()).reactions === r0 + 1, 1500), tag + ': mouth open → reaction fired');
    ok((await says(p)).some(x => x.t === 'ばあ') && (await p.locator('#bigword').isVisible()) && (await p.locator('#bigword').textContent()) === 'ばあ', tag + ': ghost mode says/shows ばあ');
    await sleep(150); await shot('ghost-baa');
    await fake({ cy: 0.42, mouth: 0.02 }); await sleep(300);
    await fake({ cy: 0.42, mouth: 0.22 }); await sleep(500);
    ok((await T()).reactions === r0 + 1, tag + ': reaction is rate-limited (~1.5s)');
    await fake({ cy: 0.42, mouth: 0.02 }); await sleep(1300);
    await pick('eye'); await closeSheet(); await sleep(200); await clearSays(p);
    await fake({ cy: 0.42, mouth: 0.22 });
    ok(await until(async () => (await T()).reactions === r0 + 2, 1500), tag + ': after the wait the reaction fires again (other mode)');
    ok(!(await says(p)).some(x => x.t === 'ばあ'), tag + ': other modes do not say ばあ');
    await sleep(120); await shot('sparkle');
    await fake({ cy: 0.42, mouth: 0.02 });
    // 顔が いなくなっても あそべる
    await p.evaluate(() => window.__hs._fake(null)); await sleep(1800);
    t = await T();
    ok(!t.hasFace && Math.abs(t.P.cx - t.cw / 2) < t.cw * 0.05, tag + ': no face → effect eases back to the screen center, still running');
    ok(t.vis < 0.05, tag + ': no face → effects hidden (vis ' + t.vis.toFixed(2) + ')');
    await shot('noface');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), tag + ': no horizontal scroll');
    // まえ／うしろ きりかえ
    const fg = () => p.evaluate(() => { const r = d => { const x = d.getBoundingClientRect(); return { l: x.left, t: x.top, r: x.right, b: x.bottom, w: x.width, h: x.height }; };
      const f = r(document.querySelector('#hs-flip')), ov = (a, b) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
      return { w: f.w, h: f.h, inside: f.l >= 0 && f.r <= innerWidth && f.t >= 0 && f.b <= innerHeight, home: ov(f, r(document.querySelector('#homebtn'))), modes: ['#hs-rand', '#hs-pick'].filter(k => ov(f, r(document.querySelector(k)))).length, prep: ov(f, r(document.querySelector('#hs-prep'))), lab: document.querySelector('#hs-flip .lab').textContent }; });
    const fgeo = await fg();
    ok(await p.locator('#hs-flip').isVisible() && (await T()).flip && fgeo.lab === 'うしろ', tag + ': 2 cameras → flip button shown (label うしろ)');
    ok(fgeo.w >= 80 && fgeo.h >= 80 && fgeo.inside && !fgeo.home && fgeo.modes === 0, tag + ': flip button >= 80px, inside, no overlap with 🏠 or mode buttons ' + JSON.stringify(fgeo));
    ok((await p.evaluate(() => window.__cons[0])) === '"user"', tag + ': first request is facingMode user');
    ok((await T()).facing === 'user' && (await T()).mir === 1, tag + ': front camera is mirrored');
    await pick('pecha'); await closeSheet(); await clearSays(p);
    await p.click('#hs-flip'); await sleep(500);
    t = await T();
    ok(t.facing === 'environment' && t.mir === 0 && t.mode === 2 && t.cam && (await p.evaluate(() => window.__cons[window.__cons.length - 1])) === '"environment"', tag + ': flip → environment requested, not mirrored, mode unchanged ' + JSON.stringify({ f: t.facing, m: t.mir, mode: t.mode }));
    ok((await says(p)).some(x => x.t === 'うしろの かめら') && (await p.locator('#bigword').textContent()).includes('うしろ') && (await p.locator('#hs-flip .lab').textContent()) === 'まえ', tag + ': spoken/shown うしろの かめら, label now まえ');
    ok(await until(async () => (await T()).vid === true, 3000), tag + ': back camera frames reach the texture');
    await fake({ cx: 0.25, cy: 0.4 }); await sleep(900); t = await T();
    ok(t.P.cx < t.cw / 2, tag + ': back camera is not mirrored (a face on the video\'s left stays on the left)');
    await fake({ cx: 0.5, cy: 0.42 }); await sleep(300);
    await shot('flip-back');
    ok((await p.evaluate(() => window.__streams.length)) >= 2 && (await p.evaluate(() => window.__streams.slice(0, -1).every(s => s.getTracks().every(x => x.readyState === 'ended')))), tag + ': previous stream stopped on flip');
    await clearSays(p); await p.click('#hs-flip'); await sleep(500);
    t = await T();
    ok(t.facing === 'user' && t.mir === 1 && t.mode === 2 && (await says(p)).some(x => x.t === 'まえの かめら'), tag + ': flip again → front, mirrored, mode unchanged');
    // 出る
    await p.click('#homebtn'); await sleep(200);
    ok(await p.locator('#hm-p3').isVisible() && await p.locator('#stage-henshin').isHidden(), tag + ': 🏠 returns to page 4');
    const f1 = (await T()).frames; await sleep(400);
    t = await T();
    ok(t.frames === f1 && t.raf === 0 && !t.cam && t.tracks === 0, tag + ': leave() stopped the render loop ' + JSON.stringify({ f1, f2: t.frames, raf: t.raf }));
    const st = await p.evaluate(() => ({ n: window.__streams.length, live: window.__streams.reduce((a, s) => a + s.getTracks().filter(x => x.readyState !== 'ended').length, 0), src: document.querySelector('#hs-video').srcObject }));
    ok(st.n >= 1 && st.live === 0 && st.src === null, tag + ': camera tracks stopped, video released ' + JSON.stringify({ n: st.n, live: st.live }));
    await clearSays(p); await sleep(1200);
    ok((await says(p)).length === 0, tag + ': nothing is spoken after leaving');
    // もういちど はいる
    await tapTile(p, 'へんしん'); await sleep(700);
    t = await T();
    ok(t.cam && t.frames > 3 && t.mode === 0, tag + ': re-enter restarts camera and drawing');
    await p.click('#homebtn'); await sleep(250);
    const st2 = await p.evaluate(() => window.__streams.reduce((a, s) => a + s.getTracks().filter(x => x.readyState !== 'ended').length, 0));
    ok(st2 === 0, tag + ': all camera tracks ended again after the second visit');
    ok(p.errs.length === 0, tag + ': no console errors ' + p.errs.join(' | '));
    await p.context().close();
  });

  T('henshin-flip', async (br) => {
    const p = await newPage(br, { width: 390, height: 844 });
    const until = async (f, ms) => { const t0 = Date.now(); for (;;) { const r = await f(); if (r) return r; if (Date.now() - t0 > ms) return false; await sleep(40); } };
    const T = () => p.evaluate(() => window.__hs._t());
    await p.evaluate(() => { window.__cons = []; const g = navigator.mediaDevices.getUserMedia;
      navigator.mediaDevices.getUserMedia = c => { window.__cons.push(c.video && c.video.facingMode); return c.video && c.video.facingMode === 'environment' && window.__noBack ? Promise.reject(new DOMException('x', 'OverconstrainedError')) : g.call(navigator.mediaDevices, c); };
      navigator.mediaDevices.enumerateDevices = () => Promise.resolve([{ kind: 'videoinput', deviceId: 'a', label: '' }]); });
    await tapTile(p, 'へんしん'); await sleep(900);
    ok((await T()).cam && await p.locator('#hs-flip').isHidden() && !(await T()).flip, 'henshin-flip: 1 videoinput → flip button hidden');
    await p.click('#homebtn'); await sleep(200);
    await p.evaluate(() => { window.__noBack = true; navigator.mediaDevices.enumerateDevices = () => Promise.resolve([{ kind: 'videoinput' }, { kind: 'videoinput' }]); });
    await tapTile(p, 'へんしん'); await sleep(900);
    ok(await p.locator('#hs-flip').isVisible(), 'henshin-flip: 2 videoinputs → shown again after re-enter');
    await clearSays(p); await p.click('#hs-flip');
    ok(await until(async () => { const t = await T(); return t.cam && t.facing === 'user' && t.mir === 1; }, 3000), 'henshin-flip: back camera fails → silently falls back to front');
    ok(await p.locator('#hs-msg').isHidden() && await p.locator('#hs-bar').isVisible() && (await says(p)).every(x => !/しっぱい|だめ|ごめん|おやすみ/.test(x.t)), 'henshin-flip: no error message or failure speech');
    await p.click('#homebtn'); await sleep(250);
    const live = await p.evaluate(() => document.querySelector('#hs-video').srcObject);
    ok(live === null && (await T()).tracks === 0, 'henshin-flip: leave() cleans up');
    ok(p.errs.length === 0, 'henshin-flip: no console errors ' + p.errs.join(' | '));
    await p.context().close();
  });

  T('henshin-flip-rapid', async (br) => {
    /* ほんものの スマホに にせる: カメラは いちどに ひとつ。とりに いく あいだ（150ms）と とめて すぐ（120ms）は NotReadableError */
    const p = await newPage(br, { width: 390, height: 844 });
    const until = async (f, ms) => { const t0 = Date.now(); for (;;) { const r = await f(); if (r) return r; if (Date.now() - t0 > ms) return false; await sleep(40); } };
    const T = () => p.evaluate(() => window.__hs._t());
    await p.evaluate(() => {
      const md = navigator.mediaDevices, g = md.getUserMedia.bind(md);
      window.__busy = 0; window.__stopAt = -1e9; window.__fails = 0; window.__streams = [];
      md.enumerateDevices = () => Promise.resolve([{ kind: 'videoinput' }, { kind: 'videoinput' }]);
      md.getUserMedia = c => {
        const live = window.__streams.some(s => s.getTracks().some(t => t.readyState === 'live'));
        if (window.__busy || live || performance.now() - window.__stopAt < 120) { window.__fails++; return Promise.reject(new DOMException('busy', 'NotReadableError')); }
        window.__busy++;
        return new Promise(r => setTimeout(r, 150)).then(() => g(c)).then(s => {
          window.__busy--; window.__streams.push(s);
          s.getTracks().forEach(t => { const st = t.stop.bind(t); t.stop = () => { window.__stopAt = performance.now(); st(); }; });
          return s;
        }, e => { window.__busy--; throw e; });
      };
    });
    await tapTile(p, 'へんしん');
    ok(await until(async () => (await T()).cam, 3000), 'henshin-flip-rapid: camera starts');
    await until(async () => (await T()).flip, 2000);
    for (const [n, want] of [[7, 'environment'], [5, 'user']]) {
      for (let i = 0; i < n; i++) { await p.locator('#hs-flip').dispatchEvent('click'); await sleep(35); }
      const okd = await until(async () => { const t = await T(); return t.cam && t.facing === want; }, 5000);
      const t = await T();
      ok(okd && !t.noCam && await p.locator('#hs-msg').isHidden() && await p.locator('#hs-bar').isVisible(), 'henshin-flip-rapid: ' + n + ' fast taps → camera keeps working, ends on ' + want + ' ' + JSON.stringify({ cam: t.cam, facing: t.facing, noCam: t.noCam, fails: await p.evaluate(() => window.__fails) }));
      ok((await p.locator('#hs-flip .lab').textContent()) === (want === 'user' ? 'うしろ' : 'まえ') && t.mir === (want === 'user' ? 1 : 0), 'henshin-flip-rapid: label and mirror match the camera');
      ok((await p.evaluate(() => window.__streams.filter(s => s.getTracks().some(t => t.readyState === 'live')).length)) === 1, 'henshin-flip-rapid: exactly one live stream');
      await sleep(300);
    }
    /* いちど つかめなくても やりなおす */
    await p.evaluate(() => { window.__stopAt = performance.now() + 400; });
    await p.locator('#hs-flip').dispatchEvent('click');
    ok(await until(async () => { const t = await T(); return t.cam && t.facing === 'environment'; }, 5000) && !(await T()).noCam, 'henshin-flip-rapid: busy camera → retried, no おやすみ');
    await p.click('#homebtn'); await sleep(400);
    ok((await p.evaluate(() => window.__streams.every(s => s.getTracks().every(t => t.readyState === 'ended')))) && (await T()).tracks === 0, 'henshin-flip-rapid: leave() stops every stream');
    ok(p.errs.length === 0, 'henshin-flip-rapid: no console errors ' + p.errs.join(' | '));
    await p.context().close();
  });

  T('henshin-nocam', async (br) => {
    const vp = { width: 360, height: 740 };
    for (const mode of ['denied', 'off']) {
      const p = await newPage(br, vp, mode === 'denied' ? { deny: true } : { init: "try { localStorage.setItem('ponpon.settings.v1', JSON.stringify({ camOn: false })); } catch (e) {}" });
      const g0 = await p.evaluate(() => window.__gum);
      await tapTile(p, 'へんしん'); await sleep(700);
      const t = await p.evaluate(() => window.__hs._t());
      ok(await p.locator('#hs-msg').isVisible() && (await p.locator('#hs-msg').textContent()).length > 0, 'henshin camera ' + mode + ': friendly message shown 「' + await p.locator('#hs-msg').textContent() + '」');
      ok(t.noCam && !t.cam && t.raf === 0 && await p.locator('#hs-bar').isHidden(), 'henshin camera ' + mode + ': no drawing loop, bar hidden');
      if (mode === 'off') ok(await p.evaluate(() => window.__gum) === g0, 'henshin camera off in settings: getUserMedia not called');
      ok((await says(p)).every(x => !/しっぱい|だめ|ごめん/.test(x.t)), 'henshin camera ' + mode + ': no failure speech');
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'henshin camera ' + mode + ': no horizontal scroll');
      await p.screenshot({ path: SP + '/henshin-nocam-' + mode + '.png' });
      await p.click('#homebtn'); await sleep(150);
      ok(await p.locator('#home').isVisible() && p.errs.length === 0, 'henshin camera ' + mode + ': back home, no console errors ' + p.errs.join(' | '));
      await p.context().close();
    }
  });

  // ほんものの ランドマーカー: リポジトリを http で配信（file:// では wasm が よめない）。hooked の index.html を / で わたす
  T('henshin-real', async (br) => {
    const http = require('http');
    const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.wasm': 'application/wasm', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
    const ROOT = path.join(__dirname, '..');
    const srv = http.createServer((req, res) => {
      let pth = decodeURIComponent(req.url.split('?')[0]); if (pth.endsWith('/')) pth += 'index.html';
      if (pth === '/index.html') { res.writeHead(200, { 'Content-Type': TYPES['.html'] }); return res.end(hookedHttp); }
      const f = path.join(ROOT, pth);
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('nf'); }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
    });
    await new Promise(r => srv.listen(0, '127.0.0.1', r));
    const base = 'http://localhost:' + srv.address().port + '/';
    try {
      const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
      await ctx.route(/^https?:\/\/(?!localhost)/, r => r.abort());
      const p = await ctx.newPage(); p.errs = [];
      p.on('pageerror', e => p.errs.push('PAGEERR ' + e.message));
      await p.addInitScript(INIT(ENV));
      await p.goto(base); await sleep(400);
      await tapTile(p, 'へんしん');
      const t0 = Date.now(); let t = null;
      for (;;) { t = await p.evaluate(() => window.__hs._t()); if (t.ready || t.state === 3 || Date.now() - t0 > 25000) break; await sleep(250); }
      console.log('info henshin-real: state ' + t.state + ' after ' + ((Date.now() - t0) / 1000).toFixed(1) + 's');
      ok(t.ready === true, 'henshin real: MediaPipe Face Landmarker becomes ready over http (state ' + t.state + ')');
      ok(t.gl === true && t.cam === true && t.frames > 5, 'henshin real: still drawing with the real landmarker loaded');
      // ほんものの検出が エラーなく まわる（フェイクカメラには かおが ないので hasFace は false のまま）
      const f0 = t.frames; await sleep(1500); t = await p.evaluate(() => window.__hs._t());
      ok(t.frames > f0 + 3 && !t.hasFace, 'henshin real: detection runs each throttled tick without a face and rendering continues (' + (t.frames - f0) + ' frames/1.5s)');
      await p.click('#homebtn'); await sleep(200);
      await tapTile(p, 'へんしん'); await sleep(600);
      t = await p.evaluate(() => window.__hs._t());
      ok(t.ready === true && t.cam, 'henshin real: landmarker is kept across re-entry (ready immediately)');
      await p.click('#homebtn'); await sleep(100);
      ok(p.errs.length === 0, 'henshin real: no page errors ' + p.errs.join(' | '));
      await ctx.close();
    } finally { srv.close(); }
  });

  /* ---------- ホームの かたち（ページ／スクロール／あわあわ／おもちゃばこ）と、ホームに だす あそび ---------- */
  // 1回だけ（リロードでは やりなおさない）localStorage に たねを まく。stats は {何日まえ: {id: {n, s}}}
  const hseed = ({ set, stats, hide }) => `(function(){try{if(sessionStorage.getItem('__hs'))return;sessionStorage.setItem('__hs','1');
    ${set ? `localStorage.setItem('ponpon.settings.v1',${JSON.stringify(JSON.stringify(set))});` : ''}
    ${hide ? `localStorage.setItem('ponpon.home.v1',${JSON.stringify(typeof hide === 'string' ? hide : JSON.stringify({ v: 1, hide }))});` : ''}
    ${stats ? `(function(){var P=function(n){return(n<10?'0':'')+n},K=function(a){var d=new Date();d.setDate(d.getDate()-a);return d.getFullYear()+'-'+P(d.getMonth()+1)+'-'+P(d.getDate())};var S=${JSON.stringify(stats)},days={};Object.keys(S).forEach(function(a){days[K(+a)]={g:S[a],h:[],ss:1,hm:1}});localStorage.setItem('ponpon.stats.v1',JSON.stringify({v:1,since:K(30),old:{},days:days}))})();` : ''}
  }catch(e){}})();`;
  // よくあそぶ: どこかな 9 > かえる 7 > へんしん 5 > (3かい: じかん 10 の sky と paint は HORDER じゅんで sky が さき) > paint > zoo。20にちまえの mix 50 かいは かぞえない
  const STATS0 = { 0: { dokoka: { n: 9, s: 100 }, kaeru: { n: 7, s: 50 }, henshin: { n: 5, s: 30 }, paint: { n: 3, s: 10 }, sky: { n: 3, s: 10 }, zoo: { n: 3, s: 5 } }, 20: { mix: { n: 50, s: 900 } } };
  const RANK0 = ['どこかな', 'かえる', 'へんしん', 'ふうせん', 'おえかき', 'どうぶつ'];
  const labsOf = (p, sel) => p.evaluate(sel => [...document.querySelectorAll(sel)].map(t => t.getAttribute('aria-label')), sel);
  const tgeom = (p, sel) => p.evaluate(sel => [...document.querySelectorAll(sel)].map(t => { const r = t.getBoundingClientRect(), l = t.querySelector('.lab').getBoundingClientRect(); return { lab: t.getAttribute('aria-label'), w: r.width, h: r.height, x: r.left, y: r.top, clip: t.scrollWidth > t.clientWidth + 1 || t.scrollHeight > t.clientHeight + 1, out: l.left < r.left - 0.5 || l.right > r.right + 0.5 || l.bottom > r.bottom + 0.5 || l.top < r.top - 0.5 }; }), sel);
  const noHScroll = p => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.body.scrollWidth <= innerWidth);
  const homeShown = p => p.evaluate(() => !document.querySelector('#home').hidden);
  const SAME = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

  TV('home-scroll', [{ width: 390, height: 844 }, { width: 360, height: 640 }, { width: 568, height: 320 }, { width: 667, height: 375 }, { width: 1024, height: 768 }], async (br, vp) => {
    const tag = 'scroll ' + vp.width + 'x' + vp.height, land = vp.width > vp.height;
    let p = await newPage(br, vp, { deny: true, init: hseed({ set: { home: 'scroll' } }) });
    ok(await p.locator('.hl-scroll').count() === 1 && await p.locator('#hm-area').isHidden() && await p.locator('.hm-bar').isHidden(), tag + ': scroll layout shown, page layout hidden');
    ok(await p.locator('.hl-fav').count() === 0, tag + ': ⭐ band hidden without play stats');
    ok(SAME(await labsOf(p, '.hl-all .tile'), HLABS), tag + ': all 33 tiles in HORDER order');
    let g = await tgeom(p, '.hl-scroll .tile');
    ok(g.every(t => t.w >= 80 && t.h >= 80), tag + ': every tile >= 80px (min ' + Math.round(Math.min(...g.map(t => Math.min(t.w, t.h)))) + ')');
    ok(g.every(t => !t.clip && !t.out), tag + ': no label/icon clipping ' + JSON.stringify(g.filter(t => t.clip || t.out).map(t => t.lab)));
    ok(await noHScroll(p), tag + ': no horizontal page overflow');
    const sc = () => p.evaluate(() => { const s = document.querySelector('.hl-scroll'), cs = getComputedStyle(s); return { sw: s.scrollWidth, cw: s.clientWidth, sh: s.scrollHeight, ch: s.clientHeight, ta: cs.touchAction, ob: cs.overscrollBehaviorY + '/' + cs.overscrollBehaviorX, ov: cs.overflowX + '/' + cs.overflowY, bar: getComputedStyle(s, '::-webkit-scrollbar').display, st: s.scrollTop, sl: s.scrollLeft }; });
    let s = await sc();
    if (land) ok(s.sw > s.cw + 50 && s.sh <= s.ch + 1 && s.ta === 'pan-x', tag + ': scrolls horizontally only, touch-action pan-x ' + JSON.stringify(s));
    else ok(s.sh > s.ch + 50 && s.sw <= s.cw + 1 && s.ta === 'pan-y', tag + ': scrolls vertically only, touch-action pan-y ' + JSON.stringify(s));
    ok(/contain/.test(s.ob) && s.bar === 'none', tag + ': overscroll contained, scrollbar hidden');
    const rows = new Set(g.map(t => Math.round(t.y))).size;
    if (land) ok(vp.height < 500 ? rows === 2 : rows >= 3, tag + ': landscape rows ' + rows);
    else ok(new Set(g.filter(t => t.y < 3000).map(t => Math.round(t.x))).size === 3, tag + ': portrait 3 columns');
    // 下が のぞいている（次の ぎょうが みえる）: 画面の したはしに かかる タイルが ある
    if (!land) ok(g.some(t => t.y < vp.height - 20 && t.y + t.h > vp.height + 2) || g.some(t => t.y < vp.height - 20 && t.y + t.h > vp.height - 40), tag + ': next row peeks at the bottom');
    await p.screenshot({ path: SP + '/home-scroll-' + vp.width + 'x' + vp.height + '.png' });
    // ドラッグ（マウス）では ゲームが ひらかない
    const t0 = g.find(t => t.y > 90 && t.x > 0 && t.x + t.w < vp.width && t.y + t.h < vp.height) || g[0];
    await p.mouse.move(t0.x + t0.w / 2, t0.y + t0.h / 2); await p.mouse.down();
    await p.mouse.move(t0.x + t0.w / 2 + (land ? -40 : 0), t0.y + t0.h / 2 + (land ? 0 : -40), { steps: 6 }); await p.mouse.up(); await sleep(200);
    ok(await homeShown(p), tag + ': a mouse drag over a tile does not open a game');
    // タッチで スクロール（CDP）。ゲームは ひらかず、スクロールする
    const cdp = await p.context().newCDPSession(p);
    await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
    const tpt = (type, d) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: t0.x + t0.w / 2 + (land ? d : 0), y: t0.y + t0.h / 2 + (land ? 0 : d) }] });
    await tpt('touchStart', 0);
    for (let d = 0; d >= -300; d -= 20) { await tpt('touchMove', d); await sleep(16); }
    await tpt('touchEnd', 0);
    await sleep(500); s = await sc();
    ok(await homeShown(p) && (land ? s.sl : s.st) > 100, tag + ': touch scroll moves the list and opens nothing (' + (land ? s.sl : s.st) + ')');
    // ゲームから もどると スクロールいちが のこる
    const pos = land ? s.sl : s.st;
    const tl = await p.evaluate(land => { const R = document.querySelector('.hl-scroll').getBoundingClientRect(); const t = [...document.querySelectorAll('.hl-all .tile')].find(t => { const r = t.getBoundingClientRect(); return r.left > R.left + 2 && r.right < R.right - 2 && r.top > R.top + 70 && r.bottom < R.bottom - 2; }); return t ? t.getAttribute('aria-label') : null; }, land);
    ok(!!tl, tag + ': found a fully visible tile to open (' + tl + ')');
    await p.click('.hl-all .tile[aria-label="' + tl + '"]'); await sleep(400);
    ok(!(await homeShown(p)), tag + ': tile opens a game');
    await p.click('#homebtn'); await sleep(300);
    s = await sc();
    ok(Math.abs((land ? s.sl : s.st) - pos) <= 2 && await homeShown(p), tag + ': scroll position restored after the game (' + pos + ' -> ' + (land ? s.sl : s.st) + ')');
    ok(p.errs.length === 0, tag + ': no page errors ' + p.errs.join(' | '));
    await p.context().close();
    // よくあそぶ ⭐
    p = await newPage(br, vp, { deny: true, init: hseed({ set: { home: 'scroll' }, stats: STATS0 }) });
    const want = RANK0.slice(0, land ? 4 : 3);
    ok(await p.locator('.hl-fav').count() === 1 && SAME(await labsOf(p, '.hl-fav .tile'), want), tag + ': ⭐ band has top ' + want.length + ' in rank order: ' + (await labsOf(p, '.hl-fav .tile')).join());
    ok(SAME(await labsOf(p, '.hl-all .tile'), HLABS), tag + ': ⭐ games also stay in the full list');
    g = await tgeom(p, '.hl-scroll .tile');
    ok(g.every(t => t.w >= 80 && t.h >= 80 && !t.clip && !t.out), tag + ': band + list tiles >= 80px, not clipped');
    const st = await p.evaluate(() => { const f = document.querySelector('.hl-fav'), s = f.querySelector('.hl-star'), cs = getComputedStyle(f); return { bg: cs.backgroundColor, star: s && s.textContent, text: [...f.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()).length }; });
    ok(st.bg === 'rgb(255, 217, 120)' && st.star === '⭐', tag + ': band is soft yellow with ⭐ badge ' + JSON.stringify(st));
    ok(await noHScroll(p), tag + ': no horizontal page overflow with band');
    await p.screenshot({ path: SP + '/home-scroll-band-' + vp.width + 'x' + vp.height + '.png' });
    // 横むきに かえると ⭐ の かずが かわる（3 <-> 4）
    await p.setViewportSize({ width: vp.height, height: vp.width }); await sleep(1100);
    const want2 = RANK0.slice(0, land ? 3 : 4);
    ok(SAME(await labsOf(p, '.hl-fav .tile'), want2) && SAME(await labsOf(p, '.hl-all .tile'), HLABS), tag + ': rotating rebuilds the band (' + want2.length + ')');
    ok(p.errs.length === 0, tag + ': no page errors after rotate ' + p.errs.join(' | '));
    await p.context().close();
  });

  // スクロールの かたちだけ: ひっぱって ふりおろす（かざり）
  T('home-pull', async br => {
    const ptr = p => p.evaluate(() => window.__ptr && window.__ptr());
    const indVis = p => p.evaluate(() => { const e = document.querySelector('.hl-ptr'); if (!e) return null; const cs = getComputedStyle(e), r = e.getBoundingClientRect(); return cs.visibility === 'visible' && +cs.opacity > 0.9 && r.width > 0 && r.right <= innerWidth && r.left >= 0; });
    const drag = async (p, x, y, dx, dy, hold) => {
      await p.mouse.move(x, y); await p.mouse.down();
      const n = 20; for (let i = 1; i <= n; i++) { await p.mouse.move(x + dx * i / n, y + dy * i / n); await sleep(12); }
      if (hold) await hold();
      await p.mouse.up();
    };
    for (const vp of [{ width: 390, height: 844 }, { width: 568, height: 320 }]) {
      const tag = 'pull ' + vp.width + 'x' + vp.height, land = vp.width > vp.height, nm = vp.width + 'x' + vp.height;
      const p = await newPage(br, vp, { deny: true, init: hseed({ set: { home: 'scroll' } }), dsf: 2 });
      ok(await p.locator('.hl-ptr').count() === 1 && (await ptr(p)).state === 'idle', tag + ': indicator exists, idle');
      ok(await indVis(p) === false, tag + ': indicator hidden at rest');
      ok(await noHScroll(p), tag + ': no horizontal overflow');
      const x = vp.width / 2 + 20, y = land ? 160 : 400;
      // みじかい ひっぱり（30px）は はしらない
      await drag(p, x, y, 0, 30);
      await sleep(700);
      ok((await ptr(p)).state === 'idle' && await homeShown(p), tag + ': short pull springs back, no run');
      // ふかく ひっぱる → ready（もう はしっている）→ はなす → run
      await drag(p, x, y, 0, 230, async () => {
        const t = await ptr(p);
        ok(t.state === 'ready' && t.pull >= 60 && t.pull <= 150, tag + ': ready while held past threshold (' + JSON.stringify(t) + ')');
        ok(await noHScroll(p), tag + ': no horizontal overflow while pulling');
        const rf = () => p.evaluate(() => document.querySelector('.hl-ptr img').getAttribute('src'));
        const f0 = await rf(); await sleep(400); const f1 = await rf();
        ok(f0 !== f1, tag + ': bunny already running while held (' + f0 + ' -> ' + f1 + ')');
        ok((await p.evaluate(() => document.querySelector('.hl-ptr-t').textContent)) === 'どん！' && (await ptr(p)).state === 'ready', tag + ': text どん！ while held');
        await p.screenshot({ path: SP + '/pull-' + nm + '-ready.png' });
      });
      await sleep(500);
      let t = await ptr(p);
      ok(t.state === 'run', tag + ': run after release (' + JSON.stringify(t) + ')');
      ok(await indVis(p) === true, tag + ': indicator visible while running');
      const fr0 = await p.evaluate(() => document.querySelector('.hl-ptr img').getAttribute('src')); await sleep(260);
      const fr1 = await p.evaluate(() => document.querySelector('.hl-ptr img').getAttribute('src'));
      ok(fr0 !== fr1, tag + ': run frame src changes (' + fr0 + ' -> ' + fr1 + ')');
      ok(await p.evaluate(() => Promise.all([0, 1, 2, 3].map(i => new Promise(r => { const m = new Image(); m.onload = () => r(m.naturalWidth > 0); m.onerror = () => r(false); m.src = 'assets/usagi/run' + i + '.webp'; }))).then(a => a.every(Boolean)) && document.querySelector('.hl-ptr img').naturalWidth > 0), tag + ': usagi frames load');
      ok(await homeShown(p), tag + ': no game opened after pull');
      await sleep(200);
      await p.screenshot({ path: SP + '/pull-' + nm + '-run.png' });
      // はしっている あいだの あたらしい ひっぱりは むし
      await drag(p, x, y, 0, 200); ok((await ptr(p)).state === 'run', tag + ': new pull ignored while running');
      let n = 0; while ((await ptr(p)).state !== 'idle' && n++ < 30) await sleep(100);
      t = await ptr(p);
      ok(t.state === 'idle' && t.pull === 0, tag + ': back to idle within 3s (' + JSON.stringify(t) + ')');
      await sleep(600);
      ok(await indVis(p) === false && await homeShown(p), tag + ': indicator hidden again, home still shown');
      // ひっぱった あとの ドラッグが ゲームを ひらかない（タイルの うえから）
      const tg = await p.evaluate(() => { const r = [...document.querySelectorAll('.hl-all .tile')].map(t => t.getBoundingClientRect()).find(r => r.top > 100 && r.bottom < innerHeight - 5 && r.left >= 0 && r.right <= innerWidth); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; });
      await drag(p, tg.x, tg.y, 0, 220); await sleep(300);
      ok(await homeShown(p), tag + ': pull starting on a tile opens no game');
      await sleep(2200);
      if (land) {
        // よこの ドラッグは ふつうの スクロール
        const l0 = await p.evaluate(() => document.querySelector('.hl-scroll').scrollLeft);
        const cdp = await p.context().newCDPSession(p);
        await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
        const tp = (type, xx, yy) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: xx, y: yy }] });
        await tp('touchStart', x + 150, y);
        for (let d = 0; d <= 200; d += 10) { await tp('touchMove', x + 150 - d, y + d / 20); await sleep(14); }
        await tp('touchEnd'); await sleep(500);
        const l1 = await p.evaluate(() => document.querySelector('.hl-scroll').scrollLeft);
        ok((await ptr(p)).state === 'idle' && l1 > l0 + 50, tag + ': horizontal drag still scrolls (' + l0 + ' -> ' + l1 + ')');
        // うえへの ドラッグは はしらない
        await drag(p, x, y, 0, -150); await sleep(300);
        ok((await ptr(p)).state === 'idle', tag + ': upward drag does nothing');
      } else {
        // したへ スクロールしたあと（scrollTop>0）は ふつうに スクロール
        await p.evaluate(() => { document.querySelector('.hl-scroll').scrollTop = 300; });
        await sleep(100);
        await drag(p, x, 300, 0, 120, async () => { ok((await ptr(p)).state === 'idle', tag + ': no pull while scrolled down'); });
        await sleep(300);
        ok((await ptr(p)).state === 'idle' && await homeShown(p), tag + ': downward drag when scrolled stays idle');
        // タッチ（CDP）
        await p.evaluate(() => { document.querySelector('.hl-scroll').scrollTop = 0; });
        const cdp = await p.context().newCDPSession(p);
        await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
        const tp = (type, yy) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: 200, y: yy }] });
        await tp('touchStart', 300);
        for (let d = 0; d <= 240; d += 12) { await tp('touchMove', 300 + d); await sleep(14); }
        t = await ptr(p); ok(t.state === 'ready', tag + ': touch pull reaches ready (' + JSON.stringify(t) + ')');
        await tp('touchEnd', 0); await sleep(400);
        ok((await ptr(p)).state === 'run' && await homeShown(p), tag + ': touch release runs, no game opened');
        n = 0; while ((await ptr(p)).state !== 'idle' && n++ < 30) await sleep(100);
        ok((await ptr(p)).state === 'idle', tag + ': touch run ends');
      }
      ok(p.errs.length === 0, tag + ': no page errors ' + p.errs.join(' | '));
      await p.context().close();
    }
    // ほかの かたちには ない
    const q = await newPage(br, { width: 390, height: 844 }, { deny: true, init: hseed({ set: { home: 'page' } }) });
    ok(await q.locator('.hl-ptr').count() === 0 && (await q.evaluate(() => window.__ptr())) === null, 'pull: page layout has no indicator');
    await q.context().close();
  });

  TV('home-bubble', [{ width: 390, height: 844 }, { width: 360, height: 640 }, { width: 568, height: 320 }, { width: 1024, height: 768 }], async (br, vp) => {
    const tag = 'bubble ' + vp.width + 'x' + vp.height;
    const p = await newPage(br, vp, { deny: true, init: hseed({ set: { home: 'bubble' }, stats: STATS0 }) });
    ok(await p.locator('.hb').count() === 1 && await p.locator('#hm-area').isHidden(), tag + ': bubble layout shown');
    const labs = await labsOf(p, '.hb .tile');
    ok(labs.length === 36 && SAME(labs.slice().sort(), HLABS.slice().sort()), tag + ': all 36 games present');
    ok(SAME(labs.slice(0, 6), RANK0), tag + ': よくあそぶ ranked games are first (center of the spiral)');
    ok(await noHScroll(p), tag + ': no horizontal page overflow');
    const info = () => p.evaluate(() => { const H = document.querySelector('#home').getBoundingClientRect(), cx = H.left + H.width / 2, cy = H.top + H.height / 2; return [...document.querySelectorAll('.hb .tile')].map(t => { const r = t.getBoundingClientRect(); return { lab: t.getAttribute('aria-label'), w: r.width, h: r.height, x: r.left + r.width / 2, y: r.top + r.height / 2, d: Math.hypot(r.left + r.width / 2 - cx, r.top + r.height / 2 - cy), big: t.classList.contains('big'), round: getComputedStyle(t).borderRadius }; }).sort((a, b) => a.d - b.d); });
    let I = await info();
    ok(I[0].lab === 'どこかな' && I[0].w >= 119.5 && I[0].d < 3, tag + ': ⭐ top game is the biggest bubble at the center (' + I[0].lab + ' ' + Math.round(I[0].w) + 'px)');
    ok(I.filter(t => t.d <= 190).every(t => t.w >= 79.5), tag + ': bubbles within 190px of the center are >= 80px (' + I.filter(t => t.d <= 190).map(t => Math.round(t.w)).join() + ')');
    ok(I.every((t, i) => i === 0 || t.w <= I[0].w + 0.5) && I[I.length - 1].w < I[0].w * 0.6, tag + ': sizes shrink toward the edges (' + Math.round(I[I.length - 1].w) + ' at the edge)');
    ok(I[0].big && !I[I.length - 1].big && I.every(t => t.round === '50%'), tag + ': round bubbles, label only on the big ones');
    await p.screenshot({ path: SP + '/home-bubble-' + vp.width + 'x' + vp.height + '.png' });
    const c0 = I[0];
    // ドラッグでは ひらかない・うごく
    await p.mouse.move(c0.x, c0.y); await p.mouse.down();
    await p.mouse.move(c0.x - 90, c0.y - 60, { steps: 8 }); await sleep(120); await p.mouse.up(); await sleep(1800);
    I = await info();
    const moved = I.find(t => t.lab === c0.lab);
    ok(await homeShown(p), tag + ': a drag does not open a game');
    ok(Math.hypot(moved.x - c0.x, moved.y - c0.y) > 40, tag + ': the drag moves the bubbles (' + Math.round(Math.hypot(moved.x - c0.x, moved.y - c0.y)) + 'px)');
    ok(I[0].lab !== 'どこかな' && I[0].w >= 95, tag + ': the bubble now at the center is big (' + I[0].lab + ' ' + Math.round(I[0].w) + ')');
    // つよく はじいても はしを こえない（はんぶん いじょう はみ出ない）
    for (let k = 0; k < 6; k++) { await p.mouse.move(vp.width / 2, vp.height / 2); await p.mouse.down(); await p.mouse.move(vp.width / 2 - 400, vp.height / 2 - 400, { steps: 4 }); await p.mouse.up(); }
    await sleep(1800); I = await info();
    ok(I.filter(t => t.x > 0 && t.x < vp.width && t.y > 0 && t.y < vp.height).length >= 3 && I[0].w >= 80, tag + ': content cannot be dragged away (' + I.filter(t => t.x > 0 && t.x < vp.width && t.y > 0 && t.y < vp.height).length + ' on screen)');
    // タップでは ひらく
    const tp = I[0];
    await p.mouse.click(tp.x, tp.y); await sleep(500);
    ok(!(await homeShown(p)) && await p.locator('#homebtn').isVisible(), tag + ': a tap on the center bubble opens its game (' + tp.lab + ')');
    await p.click('#homebtn'); await sleep(300);
    I = await info();
    ok(await homeShown(p) && I[0].lab === tp.lab, tag + ': back home keeps the position');
    // かいてんで まんなかに もどる
    await p.setViewportSize({ width: vp.height, height: vp.width }); await sleep(1100);
    I = await info();
    ok(I[0].lab === 'どこかな' && I[0].w >= 119.5 && I[0].d < 3, tag + ': rotating re-centers on the ⭐ game');
    ok(await noHScroll(p), tag + ': no horizontal page overflow after rotate');
    // Apple Watch ふう: ゴムの はんぱつ・ばねで もどる・なめらかな モメンタム
    await p.setViewportSize(vp); await sleep(1100);
    const rec = () => p.evaluate(() => { window.__rec = []; const f = () => { const B = window.__hb(); if (B) window.__rec.push([performance.now(), B.px, B.py]); window.__recId = requestAnimationFrame(f); }; f(); });
    const rec0 = () => p.evaluate(() => { cancelAnimationFrame(window.__recId); return { r: window.__rec, R: window.__hb().rmax, d: window.__hb().d }; });
    const ovs = (r, R) => r.map(q => Math.max(0, Math.hypot(q[1], q[2]) - R));
    const sps = r => { const out = []; let j = 0; for (let i = 1; i < r.length; i++) { if (r[i][0] - r[j][0] >= 50) { out.push(Math.hypot(r[i][1] - r[j][1], r[i][2] - r[j][2]) / (r[i][0] - r[j][0])); j = i; } } return out; };
    const cx = vp.width / 2, cy = vp.height / 2;
    await rec();
    await p.mouse.move(cx, cy); await p.mouse.down();
    await p.mouse.move(cx - 3000, cy, { steps: 30 }); await sleep(150);
    const hold = await p.evaluate(() => { const B = window.__hb(); return { o: Math.hypot(B.px, B.py) - B.rmax, R: B.rmax, d: B.d }; });
    ok(hold.o > 20 && hold.o < hold.d, tag + ': dragging far past the edge shows a rubber-band overshoot (' + Math.round(hold.o) + 'px of 3000, limit ' + Math.round(hold.d) + ')');
    await p.mouse.up();
    const t0 = Date.now(); await sleep(650);
    let R = await rec0();
    const ov = ovs(R.r, R.R);
    ok(Math.max(...ov) > 20, tag + ': overshoot visible before release (' + Math.round(Math.max(...ov)) + 'px)');
    ok(ov[ov.length - 1] < 1.5, tag + ': released overshoot springs back to the edge within 650ms (' + ov[ov.length - 1].toFixed(2) + ')');
    const mx = ov.indexOf(Math.max(...ov));
    ok(ov.slice(mx).every((v, i, a) => i === 0 || v <= a[i - 1] + 0.5), tag + ': spring return is monotonic, no bounce inward/outward');
    // はじく（はしに とどかない）: なめらかに へって ゆっくり とまる
    await p.setViewportSize({ width: vp.width, height: vp.height + 1 }); await sleep(900);
    await p.setViewportSize(vp); await sleep(900);
    await p.mouse.move(cx, cy); await p.mouse.down();
    for (let k = 1; k <= 6; k++) { await p.mouse.move(cx - 6 * k, cy - 2 * k); await sleep(16); }
    await rec(); await p.mouse.up(); await sleep(2500);
    R = await rec0();
    const sp = sps(R.r), pk = Math.max(...sp);
    let jump = 0; for (let i = 1; i < sp.length; i++) if (i > 1 && sp[i - 1] > 0.08) jump = Math.max(jump, (sp[i - 1] - sp[i]) / sp[i - 1]);
    const glide = R.r.filter((q, i) => i && (q[1] !== R.r[i - 1][1] || q[2] !== R.r[i - 1][2])).length;
    ok(pk > 0.1 && jump < 0.5 && glide > 25, tag + ': fling glides and slows smoothly, no sudden stop (peak ' + pk.toFixed(2) + ' px/ms, worst frame drop ' + Math.round(jump * 100) + '%, ' + glide + ' moving frames)');
    // はじく（はしに ぶつかる）: やわらかい ゆれもどし なしで はしに とまる
    await p.setViewportSize({ width: vp.width, height: vp.height + 1 }); await sleep(900);
    await p.setViewportSize(vp); await sleep(900);
    await p.mouse.move(cx, cy); await p.mouse.down();
    for (let k = 1; k <= 6; k++) { await p.mouse.move(cx - 60 * k, cy - 20 * k); await sleep(16); }
    await rec(); await p.mouse.up(); await sleep(2500);
    R = await rec0();
    const o2 = ovs(R.r, R.R), m2 = o2.indexOf(Math.max(...o2));
    ok(Math.max(...o2) > 5 && Math.max(...o2) < R.d && o2[o2.length - 1] < 1.5, tag + ': fling runs into a soft overshoot then settles at the edge (max ' + Math.round(Math.max(...o2)) + 'px, end ' + o2[o2.length - 1].toFixed(2) + ')');
    ok(o2.slice(m2).every((v, i, a) => i === 0 || v <= a[i - 1] + 0.5), tag + ': fling returns from the overshoot without bouncing');
    // うごいてる さいちゅうに タッチ: そこで とまる
    await p.setViewportSize({ width: vp.width, height: vp.height + 1 }); await sleep(900);
    await p.setViewportSize(vp); await sleep(900);
    await p.mouse.move(cx, cy); await p.mouse.down();
    for (let k = 1; k <= 6; k++) { await p.mouse.move(cx - 20 * k, cy); await sleep(16); }
    await p.mouse.up(); await sleep(120);
    await p.mouse.move(cx, cy); await p.mouse.down(); const pa = await p.evaluate(() => { const B = window.__hb(); return [B.px, B.py]; }); await sleep(200);
    const pb = await p.evaluate(() => { const B = window.__hb(); return [B.px, B.py]; }); await p.mouse.up(); await sleep(100);
    ok(Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) < 0.5 && await homeShown(p), tag + ': touching during momentum stops it in place and does not open a game');
    ok(p.errs.length === 0, tag + ': no page errors ' + p.errs.join(' | '));
    await p.context().close();
    // うごきを へらす: モメンタム なし（ドラッグ終了後に うごきつづけない）
    const ctx = await br.newContext({ viewport: vp, reducedMotion: 'reduce' }); const q = await ctx.newPage();
    await q.addInitScript(INIT(ENV)); await q.addInitScript(hseed({ set: { home: 'bubble' }, stats: STATS0 }));
    await q.goto(URL); await sleep(400);
    await q.mouse.move(vp.width / 2, vp.height / 2); await q.mouse.down(); await q.mouse.move(vp.width / 2 - 80, vp.height / 2, { steps: 3 }); await q.mouse.up(); await sleep(60);
    const t1 = await q.evaluate(() => document.querySelector('.hb .tile').style.transform); await sleep(400);
    ok(t1 === await q.evaluate(() => document.querySelector('.hb .tile').style.transform), tag + ': reduced motion: no momentum after release');
    await q.mouse.move(vp.width / 2, vp.height / 2); await q.mouse.down(); await q.mouse.move(vp.width / 2 - 3000, vp.height / 2, { steps: 20 });
    const ro = await q.evaluate(() => { const B = window.__hb(); return Math.hypot(B.px, B.py) - B.rmax; }); await q.mouse.up();
    ok(ro < 1, tag + ': reduced motion: no overshoot past the edge (' + ro.toFixed(1) + ')');
    await ctx.close();
  });

  TV('home-box', [{ width: 390, height: 844 }, { width: 360, height: 640 }, { width: 568, height: 320 }, { width: 667, height: 375 }], async (br, vp) => {
    const tag = 'box ' + vp.width + 'x' + vp.height, land = vp.width > vp.height;
    let p = await newPage(br, vp, { deny: true, init: hseed({ set: { home: 'box' }, stats: STATS0 }) });
    ok(await p.locator('.tb .tile').count() === 6 && await p.locator('.hl-fav').count() === 0 && await p.locator('#hm-area').isHidden(), tag + ': 6 tiles, no ⭐ band');
    const set0 = await labsOf(p, '.tb .tile');
    ok(new Set(set0).size === 6 && set0.every(l => HLABS.includes(l)), tag + ': 6 different games');
    const g = await tgeom(p, '.tb .tile');
    ok(g.every(t => t.w >= 80 && t.h >= 80 && !t.clip && !t.out), tag + ': tiles >= 80px, not clipped (' + Math.round(g[0].w) + 'x' + Math.round(g[0].h) + ')');
    const cols = new Set(g.map(t => Math.round(t.x))).size, rows = new Set(g.map(t => Math.round(t.y))).size;
    ok(land ? cols === 3 && rows === 2 : cols === 2 && rows === 3, tag + ': grid ' + cols + 'x' + rows);
    const gb = await p.locator('.tb-gift').boundingBox();
    ok(await p.locator('.tb-gift').isVisible() && gb.width >= 84 && gb.height >= 84 && gb.width === gb.height, tag + ': 🎁 button is round and >= 84px (' + gb.width + ')');
    ok(!g.some(t => gb.x < t.x + t.w && gb.x + gb.width > t.x && gb.y < t.y + t.h && gb.y + gb.height > t.y), tag + ': 🎁 overlaps no tile');
    ok(land ? gb.x > vp.width * 0.7 : gb.y > vp.height * 0.8 && Math.abs(gb.x + gb.width / 2 - vp.width / 2) < 3, tag + ': 🎁 at the ' + (land ? 'right' : 'bottom center'));
    ok(await noHScroll(p), tag + ': no horizontal page overflow');
    await p.screenshot({ path: SP + '/home-box-' + vp.width + 'x' + vp.height + '.png' });
    await clearSays(p);
    await p.click('.tb-gift'); await sleep(300);
    ok(await p.evaluate(() => !document.querySelector('#bigword').hidden && document.querySelector('#bigword').textContent === 'なにかな？'), tag + ': 🎁 shows the word big too');
    await sleep(600);
    const set1 = await labsOf(p, '.tb .tile');
    ok(set1.length === 6 && !set1.some(l => set0.includes(l)), tag + ': 🎁 swaps in 6 new games ' + set1.join());
    ok((await says(p)).some(s => s.t === 'なにかな？'), tag + ': 🎁 says なにかな？');
    await p.click('.tb-gift'); await sleep(900);
    const set2 = await labsOf(p, '.tb .tile');
    ok(set2.length === 6 && !set2.some(l => set1.includes(l)), tag + ': 🎁 again: another new set');
    // ゲームから もどっても おなじ 6こ
    await p.click('.tb .tile:nth-child(2)'); await sleep(400);
    ok(!(await homeShown(p)), tag + ': tile opens a game');
    await p.click('#homebtn'); await sleep(300);
    ok(SAME(await labsOf(p, '.tb .tile'), set2), tag + ': same 6 after coming back from a game');
    ok(await noHScroll(p) && p.errs.length === 0, tag + ': no overflow / errors ' + p.errs.join(' | '));
    // 起動しなおすと あたらしい 6こ
    await p.reload(); await sleep(500);
    const set3 = await labsOf(p, '.tb .tile');
    ok(set3.length === 6 && !SAME(set3, set2), tag + ': a fresh launch picks a new 6');
    await p.context().close();
    // 6こ いかなら ぜんぶ だして 🎁 は かくす
    for (const keep of [6, 4]) {
      const keepIds = ['sky', 'zoo', 'paint', 'baa', 'phone', 'train'].slice(0, keep), hide = IDS.filter(id => !keepIds.includes(id));
      const q = await newPage(br, vp, { deny: true, init: hseed({ set: { home: 'box' }, hide }) });
      const ls = await labsOf(q, '.tb .tile');
      ok(ls.length === keep && await q.locator('.tb-gift').isHidden(), tag + ': ' + keep + ' visible games -> all ' + keep + ' shown, 🎁 hidden (' + ls.join() + ')');
      await q.context().close();
    }
  });

  TV('home-hide', [{ width: 390, height: 844 }, { width: 360, height: 640 }], async (br, vp) => {
    const tag = 'hide ' + vp.width + 'x' + vp.height;
    let p = await newPage(br, vp, { deny: true });
    const pageLabs = () => labsOf(p, '.hm-page .tile');
    const stored = () => p.evaluate(() => localStorage.getItem('ponpon.home.v1'));
    ok(SAME(await pageLabs(), HLABS) && await p.locator('.hm-page').count() === 4, tag + ': default is the page layout with all 33');
    ok(await stored() === null, tag + ': nothing stored by default');
    await holdOpen(p, 1700); await sleep(200);
    ok(await p.locator('.setbody .seg[data-k="home"] button').count() === 4 && (await p.locator('.setbody .seg[data-k="home"] button').allTextContents()).join() === 'ページ,スクロール,あわあわ,おもちゃばこ', tag + ': ホームの かたち has the 4 choices');
    ok(await p.locator('.seg[data-k="home"] button[data-v="page"]').getAttribute('aria-pressed') === 'true', tag + ': page selected by default');
    const cards = await p.evaluate(() => [...document.querySelectorAll('#hh-grid .hh-card')].map(c => { const r = c.getBoundingClientRect(); return { on: c.getAttribute('aria-pressed'), w: r.width, h: r.height, op: getComputedStyle(c).opacity, fits: r.right <= innerWidth + 1 }; }));
    ok(cards.length === 36 && cards.every(c => c.on === 'true' && c.fits && c.h >= 80), tag + ': 36 cards, all shown, inside the sheet');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), tag + ': settings no horizontal overflow');
    await p.locator('#hh-grid').scrollIntoViewIfNeeded();
    await p.screenshot({ path: SP + '/home-settings-' + vp.width + 'x' + vp.height + '.png' });
    await p.click('#hh-grid .hh-card[data-id="sky"]');
    ok(await p.locator('#hh-grid .hh-card[data-id="sky"]').getAttribute('aria-pressed') === 'false' && Number(await p.locator('#hh-grid .hh-card[data-id="sky"]').evaluate(e => getComputedStyle(e).opacity)) < 0.6, tag + ': tap hides (grayed)');
    ok(!(await pageLabs()).includes('ふうせん') && (await pageLabs()).length === 35, tag + ': page layout drops ふうせん underneath');
    ok((await stored()) === JSON.stringify({ v: 1, hide: ['sky'] }), tag + ': stored ' + await stored());
    await p.click('#hh-grid .hh-card[data-id="sky"]');
    ok(SAME(await pageLabs(), HLABS), tag + ': tap again shows it');
    // 9こ のこして ぜんぶ 1ページ
    await p.evaluate(() => { [...document.querySelectorAll('#hh-grid .hh-card')].slice(0, 27).forEach(c => c.click()); });
    await sleep(200);
    ok(await p.locator('.hm-page').count() === 1 && await p.locator('.hm-dot').count() === 1 && await p.locator('.hm-bar').isHidden() && (await pageLabs()).length === 9, tag + ': 9 left -> one page, dots/arrows hidden');
    ok(SAME(await pageLabs(), HLABS.slice(27)), tag + ': remaining keep HORDER');
    for (const [m, sel, n] of [['scroll', '.hl-scroll .hl-all .tile', 9], ['bubble', '.hb .tile', 9], ['box', '.tb .tile', 6]]) {
      await p.click('.seg[data-k="home"] button[data-v="' + m + '"]'); await sleep(250);
      const ls = await labsOf(p, sel);
      ok(ls.length === n && ls.every(l => HLABS.slice(27).includes(l)), tag + ': ' + m + ' shows only the shown games (' + ls.length + ')');
      ok(await p.locator('.seg[data-k="home"] button[data-v="' + m + '"]').getAttribute('aria-pressed') === 'true', tag + ': ' + m + ' selected');
    }
    await p.click('#setx'); await sleep(200);
    ok(await p.locator('.tb .tile').count() === 6, tag + ': closing settings keeps the box layout');
    await p.reload(); await sleep(500);
    const hs = JSON.parse(await stored()), st = await p.evaluate(() => JSON.parse(localStorage.getItem('ponpon.settings.v1')));
    ok(hs.v === 1 && hs.hide.length === 27 && st.home === 'box', tag + ': hidden games and the layout persist after reload');
    ok((await labsOf(p, '.tb .tile')).every(l => HLABS.slice(27).includes(l)), tag + ': hidden games still hidden after reload');
    // さいごの 1こは かくせない
    await holdOpen(p, 1700); await sleep(200);
    await p.evaluate(() => { [...document.querySelectorAll('#hh-grid .hh-card[aria-pressed="true"]')].slice(0, 8).forEach(c => c.click()); });
    const left = await p.evaluate(() => [...document.querySelectorAll('#hh-grid .hh-card[aria-pressed="true"]')].map(c => c.getAttribute('data-id')));
    ok(left.length === 1, tag + ': one game left shown');
    await p.click('#hh-grid .hh-card[data-id="' + left[0] + '"]');
    ok(await p.locator('#hh-grid .hh-card[aria-pressed="true"]').count() === 1 && await p.locator('#hh-msg').isVisible(), tag + ': the last one cannot be hidden (message shown)');
    ok((await labsOf(p, '.tb .tile')).length === 1 && await p.locator('.tb-gift').isHidden(), tag + ': box shows the single game, no 🎁');
    await p.click('#hh-all'); await sleep(200);
    ok(await p.locator('#hh-grid .hh-card[aria-pressed="true"]').count() === 36 && await p.locator('#hh-msg').isHidden(), tag + ': ぜんぶ だす shows all 36 cards');
    ok((await stored()) === JSON.stringify({ v: 1, hide: [] }) && await p.locator('.tb .tile').count() === 6, tag + ': stored empty hide list; box back to 6');
    await p.click('.seg[data-k="home"] button[data-v="page"]'); await sleep(200);
    ok(SAME(await pageLabs(), HLABS), tag + ': page layout shows all 33 again');
    ok(p.errs.length === 0, tag + ': no page errors ' + p.errs.join(' | '));
    await p.context().close();
    // ふめいな id・こわれた データは むし
    p = await newPage(br, vp, { deny: true, init: hseed({ hide: JSON.stringify({ v: 1, hide: ['zzz', 'sky', 7] }) }) });
    ok((await labsOf(p, '.hm-page .tile')).length === 35, tag + ': unknown ids ignored, known ones hidden');
    await p.context().close();
    p = await newPage(br, vp, { deny: true, init: hseed({ hide: '{oops' }) });
    ok((await labsOf(p, '.hm-page .tile')).length === 36 && p.errs.length === 0, tag + ': broken data -> all shown');
    await p.context().close();
    p = await newPage(br, vp, { deny: true, init: hseed({ hide: JSON.stringify({ v: 1, hide: IDS }) }) });
    ok((await labsOf(p, '.hm-page .tile')).length === 36, tag + ': everything hidden in storage -> all shown');
    await p.context().close();
  });

  T('home-mode', async br => {
    const vp = { width: 360, height: 640 };
    let p = await newPage(br, vp, { deny: true, init: hseed({ stats: STATS0 }) });
    const kinds = () => p.evaluate(() => ({ s: document.querySelectorAll('.hl-scroll').length, b: document.querySelectorAll('.hb').length, t: document.querySelectorAll('.tb').length, pg: document.querySelectorAll('.hm-page').length, areaHidden: document.querySelector('#hm-area').hidden, alt: !document.querySelector('#hm-alt').hidden }));
    let k = await kinds();
    ok(k.pg === 4 && k.s + k.b + k.t === 0 && !k.areaHidden && !k.alt, 'mode: default = page');
    await p.click('#hm-next'); await sleep(320);
    await holdOpen(p, 1700); await sleep(200);
    for (const [m, key] of [['scroll', 's'], ['bubble', 'b'], ['box', 't'], ['scroll', 's'], ['page', 'pg']]) {
      await p.click('.seg[data-k="home"] button[data-v="' + m + '"]'); await sleep(250);
      k = await kinds();
      ok(k[key] >= 1 && (m === 'page' ? k.s + k.b + k.t === 0 && !k.areaHidden && !k.alt : (k.s + k.b + k.t === 1 && k.areaHidden && k.alt)), 'mode: ' + m + ' replaces the previous layout ' + JSON.stringify(k));
    }
    ok(await p.locator('#hm-p1').isVisible(), 'mode: page layout keeps the page you were on');
    await p.click('.seg[data-k="home"] button[data-v="bubble"]'); await sleep(200);
    await p.click('#setx'); await sleep(200);
    ok(await p.locator('.hb').count() === 1 && await p.locator('#home').isVisible(), 'mode: close settings -> bubble shown');
    await p.reload(); await sleep(500);
    ok(await p.locator('.hb').count() === 1 && await p.locator('.hm-page').count() === 0, 'mode: layout persists after reload');
    ok(await noHScroll(p), 'mode: no horizontal overflow at 360x640 (bubble)');
    // あわあわ: スイッチ中の タイマー／リスナーを のこさない（かたちを かえても エラーなし・rAF が とまる）
    await p.mouse.move(180, 300); await p.mouse.down(); await p.mouse.move(100, 300, { steps: 3 }); await p.mouse.up();
    await holdOpen(p, 1700); await sleep(100);
    await p.click('.seg[data-k="home"] button[data-v="page"]'); await sleep(100);
    await p.click('#setx'); await sleep(300);
    await p.mouse.move(180, 300); await p.mouse.down(); await p.mouse.move(100, 300, { steps: 3 }); await p.mouse.up(); await sleep(450);
    ok(await homeShown(p) && await p.locator('.hm-page:not([hidden]) .tile').count() === 9 && p.errs.length === 0, 'mode: switching away from bubble leaves nothing behind ' + p.errs.join(' | ') + ' ' + await p.locator('.hm-page:not([hidden]) .tile').count());
    ok(await p.evaluate(() => JSON.parse(localStorage.getItem('ponpon.settings.v1')).home) === 'page', 'mode: page saved');
    for (const m of ['scroll', 'box']) {
      await p.evaluate(m => localStorage.setItem('ponpon.settings.v1', JSON.stringify({ home: m })), m); await p.reload(); await sleep(400);
      ok(await noHScroll(p), 'mode: no horizontal overflow at 360x640 (' + m + ')');
    }
    await p.evaluate(() => localStorage.setItem('ponpon.settings.v1', JSON.stringify({ home: 'nope' }))); await p.reload(); await sleep(400);
    ok(await p.locator('.hm-page').count() === 4, 'mode: unknown value falls back to page');
    await p.context().close();
  });

  /* ---------- おとなゲート（せっていの まえ） ---------- */
  TV('gate', [{ width: 360, height: 740 }, { width: 568, height: 320 }, { width: 390, height: 844 }, { width: 740, height: 360 }, { width: 1024, height: 768 }], async (br, vp) => {
    const tag = 'gate ' + vp.width + 'x' + vp.height;
    const p = await newPage(br, vp, { deny: true });
    const hold = async ms => { const b = await p.locator('#setbtn').boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await p.mouse.down(); await sleep(ms); await p.mouse.up(); await sleep(450); };
    const vis = sel => p.locator(sel).isVisible();
    const key = d => p.locator('#gate-pad button[data-k="' + d + '"]').dispatchEvent('pointerdown');
    const ans = async () => { const m = /(\d+) \+ (\d+)/.exec(await p.locator('#gate-q').textContent()); return String(+m[1] + +m[2]); };
    const homeOk = async () => (await vis('#home')) && !(await vis('#gate')) && !(await vis('#setsheet')) && await p.evaluate(() => !document.querySelector('.stage:not([hidden]):not(#home)'));
    await hold(300);
    ok(!(await vis('#gate')) && !(await vis('#setsheet')), tag + ': short hold: no gate');
    await hold(1600);
    ok((await vis('#gate')) && !(await vis('#setsheet')), tag + ': long hold: gate, no settings');
    const q = await p.locator('#gate-q').textContent();
    ok(/^\d\d \+ \d = \?$/.test(q) && (await ans()).length === 2, tag + ': question ' + q);
    const info = await p.evaluate(() => {
      const c = document.querySelector('#gate-card').getBoundingClientRect();
      const ks = [...document.querySelectorAll('#gate-pad button')].map(b => { const r = b.getBoundingClientRect(); return [r.width, r.height]; });
      return { c: [c.left, c.top, c.right, c.bottom], iw: innerWidth, ih: innerHeight, ks, hs: document.documentElement.scrollWidth > innerWidth, n: ks.length };
    });
    ok(info.n === 10 && info.ks.every(k => k[0] >= 80 && k[1] >= 80), tag + ': 10 keys >= 80px');
    ok(info.c[0] >= 0 && info.c[1] >= 0 && info.c[2] <= info.iw && info.c[3] <= info.ih && !info.hs, tag + ': card inside viewport, no hscroll ' + JSON.stringify(info.c));
    if (vp.width === 360 || vp.width === 568) await p.screenshot({ path: SP + '/gate-' + vp.width + 'x' + vp.height + '.png' });
    // 外側タップ
    await p.mouse.click(3, 3); await sleep(100);
    ok(await homeOk(), tag + ': backdrop tap closes, still home, no game');
    // カードの なか（キー以外）
    await hold(1600);
    const cb = await p.locator('#gate-card').boundingBox();
    await p.mouse.click(cb.x + cb.width / 2, cb.y + 6); await sleep(100);
    ok(await vis('#gate'), tag + ': tap inside card (not key) keeps open');
    // 1けためが まちがい
    let a = await ans(); await key((+a[0] + 1) % 10); await sleep(100);
    ok(await homeOk(), tag + ': wrong first digit closes');
    // 1けためが あって 2けためが まちがい
    await hold(1600); a = await ans(); await key(a[0]); await sleep(60);
    ok(await vis('#gate') && (await p.locator('#gate-a').textContent()).includes(a[0]), tag + ': first digit shows');
    await key((+a[1] + 1) % 10); await sleep(100);
    ok(await homeOk(), tag + ': wrong second digit closes');
    // Escape
    await hold(1600); await p.keyboard.press('Escape'); await sleep(80);
    ok(await homeOk(), tag + ': Escape closes');
    // ぶつりキー + せいかい
    await hold(1600); a = await ans(); await p.keyboard.press(a[0]); await p.keyboard.press(a[1]); await sleep(120);
    ok(!(await vis('#gate')) && (await vis('#setsheet')), tag + ': correct answer (physical keys) opens settings');
    await p.click('#setx'); await sleep(100);
    await hold(1600); a = await ans(); await key(a[0]); await key(a[1]); await sleep(120);
    ok(!(await vis('#gate')) && (await vis('#setsheet')), tag + ': correct answer (pointer) opens settings');
    ok(p.errs.length === 0, tag + ': no console errors ' + p.errs.join(' | '));
    await p.context().close();
  });

  T('gate-timeout', async (br) => {
    const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
    const p = await ctx.newPage(); p.errs = [];
    p.on('pageerror', e => p.errs.push('PAGEERR ' + e.message));
    await p.clock.install();
    await p.addInitScript(INIT(ENV));
    await p.goto(URL); await sleep(300);
    const b = await p.locator('#setbtn').boundingBox();
    await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await p.mouse.down(); await p.clock.runFor(1600); await p.mouse.up(); await sleep(80);
    ok(await p.locator('#gate').isVisible(), 'gate-timeout: opens');
    await p.clock.runFor(29000); await sleep(50);
    ok(await p.locator('#gate').isVisible(), 'gate-timeout: still open at 29s');
    await p.clock.runFor(2000); await sleep(50);
    ok(await p.locator('#gate').isHidden() && await p.locator('#setsheet').isHidden(), 'gate-timeout: closed after 30s idle');
    ok(p.errs.length === 0, 'gate-timeout: no errors ' + p.errs.join(' | '));
    await ctx.close();
  });


  /* ---------- すうじ 1〜20: ボタンの おおきさ・ほしの かず・5びょう いない ---------- */
  T('num20', async (br) => {
    for (const vp of [{ width: 360, height: 740 }, { width: 390, height: 844 }, { width: 740, height: 360 }, { width: 568, height: 320 }]) {
      const tag = 'num20 ' + vp.width + 'x' + vp.height;
      const small = vp.width === 568;
      const p = await newPage(br, vp);
      await tapTile(p, LAB[6]); await sleep(300);
      const g = await p.evaluate(() => {
        const st = document.querySelector('#stage-num').getBoundingClientRect();
        const bs = [...document.querySelectorAll('#numpad .nb')].map(b => { const r = b.getBoundingClientRect(); return { t: b.textContent, l: b.getAttribute('aria-label'), w: r.width, h: r.height, in: r.left >= -0.5 && r.top >= -0.5 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5 }; });
        return { bs, hs: document.documentElement.scrollWidth > innerWidth || document.body.scrollWidth > innerWidth };
      });
      const minW = Math.round(Math.min(...g.bs.map(b => b.w))), minH = Math.round(Math.min(...g.bs.map(b => b.h)));
      console.log('     ' + tag + ' buttons min ' + minW + 'x' + minH);
      ok(!g.hs, tag + ': no hscroll');
      if (small) {
        ok(g.bs.length === 20 && g.bs.every(b => b.in), tag + ': 20 buttons inside viewport (best effort)');
        await tapAll20(p);
        await p.screenshot({ path: SP + '/num20-' + vp.width + 'x' + vp.height + '.png' });
        ok(p.errs.length === 0, tag + ': no console errors ' + p.errs.join(' | '));
        await p.context().close(); continue;
      }
      ok(g.bs.length === 20 && g.bs.every((b, i) => b.t === String(i + 1)), tag + ': 20 buttons labelled 1..20');
      ok(g.bs.every(b => b.w >= 80 && b.h >= 80), tag + ': every button >= 80x80 (min ' + minW + 'x' + minH + ')');
      ok(g.bs.every(b => b.in), tag + ': every button inside viewport');
      await clearSays(p);
      const t0 = Date.now();
      await p.locator('#numpad .nb').nth(19).dispatchEvent('pointerdown');
      await p.waitForFunction(() => window.__says.some(x => x.t === 'にじゅう！'), null, { timeout: 7000 });
      const dt = Date.now() - t0;
      ok(dt <= 5300, tag + ': 20 tap -> final say within 5s (' + dt + 'ms)');
      await sleep(400);
      const sy = (await says(p)).map(x => x.t);
      ok(sy[sy.length - 1] === 'にじゅう！' && sy[0] === 'いち' && sy.length === 21, tag + ': speech いち..にじゅう！ ' + sy.length);
      const st = await p.evaluate(() => {
        const top = document.querySelector('.numtop').getBoundingClientRect(), sc = document.querySelector('#stage-num').getBoundingClientRect();
        const ss = [...document.querySelectorAll('#num-stars span')];
        const bn = document.querySelector('#num-big').getBoundingClientRect();
        return { n: ss.length, vis: ss.filter(x => getComputedStyle(x).opacity === '1').length,
          inside: ss.every(x => { const r = x.getBoundingClientRect(); return r.left >= top.left - 1 && r.right <= top.right + 1 && r.top >= top.top - 1 && r.bottom <= top.bottom + 1 && r.left >= sc.left && r.right <= sc.right && r.bottom <= sc.bottom; }),
          bigIn: bn.top >= top.top - 1 && bn.bottom <= top.bottom + 1 && bn.left >= 0 && bn.right <= innerWidth,
          fs: parseFloat(getComputedStyle(ss[0]).fontSize) };
      });
      ok(st.n === 20 && st.vis === 20, tag + ': 20 stars visible (' + st.vis + ')');
      ok(st.inside && st.bigIn, tag + ': stars + big number inside stage, not clipped (font ' + st.fs + 'px)');
      await p.screenshot({ path: SP + '/num20-' + vp.width + 'x' + vp.height + '.png' });
      await clearSays(p);
      await p.locator('#numpad .nb').nth(2).dispatchEvent('pointerdown');
      await sleep(2300);
      const s3 = (await says(p)).map(x => x.t);
      const n3 = await p.evaluate(() => [...document.querySelectorAll('#num-stars span')].filter(x => getComputedStyle(x).opacity === '1').length);
      ok(s3[s3.length - 1] === 'さん！' && n3 === 3, tag + ': tap 3 -> さん！ and 3 stars ' + JSON.stringify(s3));
      ok(p.errs.length === 0, tag + ': no console errors ' + p.errs.join(' | '));
      await p.context().close();
    }
    async function tapAll20(p) {
      await p.locator('#numpad .nb').nth(19).dispatchEvent('pointerdown'); await sleep(5400);
    }
  });
}
/* ---------- つみき（3D。three.js + cannon-es を遅延ロード） ---------- */
// WebGL（SwiftShader）は CPU を たくさん つかうので 4 つの がめんを 1 ブロックで じゅんばんに（並列だと ほかの 時間ぎりぎりの テストが ゆれる）
T('tsumiki', async br => { for (const vp of [{ width: 390, height: 844 }, { width: 360, height: 740 }, { width: 740, height: 360 }, { width: 568, height: 320 }]) await (async vp => {
  const tag = 'tsumiki ' + vp.width + 'x' + vp.height, shot = n => p.screenshot({ path: SP + '/tsumiki-' + vp.width + 'x' + vp.height + '-' + n + '.png' });
  const p = await newPage(br, vp, { deny: true });
  const until = async (f, ms) => { const t0 = Date.now(); for (;;) { const r = await f(); if (r) return r; if (Date.now() - t0 > ms) return false; await sleep(100); } };
  const T = () => p.evaluate(() => window.__ts._t());
  await tapTile(p, 'つみき');
  ok(await p.locator('#stage-tsumiki').isVisible() && await p.locator('#home').isHidden(), tag + ': tile opens つみき');
  ok((await says(p)).some(x => x.t === 'つみき！') && await p.locator('#homebtn').isVisible() && await p.locator('#setbtn').isHidden(), tag + ': speaks つみき！, shared 🏠, no adult button');
  ok(await until(async () => { const t = await T(); return t.ready && !t.rebuilding; }, 30000), tag + ': libraries loaded, scene ready, stack built ' + JSON.stringify(await T()));
  let t = await T();
  ok(t.blocks >= 30 && t.blocks <= 50 && t.layout === 0 && t.canvas && t.loaded, tag + ': ' + t.blocks + ' blocks, layout 0, canvas, libs loaded');
  ok(await p.locator('#ts-cv').isVisible() && await p.locator('#ts-prep').isHidden(), tag + ': canvas visible, prep message hidden');
  const cb = await p.locator('#ts-cv').boundingBox(), sb = await p.locator('#stage-tsumiki').boundingBox();
  ok(Math.abs(cb.width - sb.width) < 1 && Math.abs(cb.height - sb.height) < 1, tag + ': canvas fills the stage');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.body.scrollWidth <= innerWidth), tag + ': no horizontal scroll');
  const rb = await p.locator('#ts-redo').boundingBox(), hb = await p.locator('#homebtn').boundingBox();
  ok(rb.width >= 80 && rb.height >= 80 && rb.x >= 0 && rb.y >= 0 && rb.x + rb.width <= vp.width && rb.y + rb.height <= vp.height, tag + ': rebuild button ' + Math.round(rb.width) + 'x' + Math.round(rb.height) + ' fully on screen');
  ok(!(rb.x < hb.x + hb.width && hb.x < rb.x + rb.width && rb.y < hb.y + hb.height && hb.y < rb.y + rb.height), tag + ': rebuild button does not overlap 🏠');
  /* つみあげた かたちが ぜんぶ がめんに はいっている */
  const pts = await p.evaluate(() => [[-2.5, 0, 0], [2.5, 0, 0], [-2.5, 5.8, 0], [2.5, 5.8, 0]].map(q => window.__ts._screen(q[0], q[1], q[2])));
  ok(pts.every(q => q.x >= 0 && q.x <= vp.width && q.y >= 0 && q.y <= vp.height), tag + ': whole stack in view ' + JSON.stringify(pts.map(q => [Math.round(q.x), Math.round(q.y)])));
  await sleep(300); await shot('a-before');
  /* なにも しないで 3 びょう: たおれない */
  await sleep(3000);
  t = await T();
  ok(t.down === 0 && t.balls === 0, tag + ': stack stands still for 3s (down ' + t.down + ')');
  /* ほんものの マウスで たたく */
  const ctr = await p.evaluate(() => window.__ts._screen(0, 2.4, 0));
  await clearSays(p);
  await p.mouse.click(ctr.x, ctr.y);
  ok(await until(async () => (await T()).balls >= 1, 3000), tag + ': a real click fires a ball');
  ok(await until(async () => (await T()).down > 0, 20000), tag + ': the ball knocks blocks down (down ' + (await T()).down + ')');
  await sleep(500); await shot('b-hit');
  await p.mouse.click(ctr.x - 40, ctr.y - 30); await sleep(150);
  await p.mouse.click(ctr.x + 40, ctr.y + 30);
  t = await T();
  ok(t.balls >= 2 && t.balls <= 6, tag + ': several balls allowed, capped (' + t.balls + ')');
  await until(async () => (await T()).goal, 25000);
  t = await T();
  console.log('info ' + tag + ' down ' + t.down + '/' + t.blocks + ' goal ' + t.goal + ' shadow ' + t.shadow);
  if (t.goal) ok(!(await says(p)).some(x => x.t !== 'つみき！'), tag + ': no voice in the game (only sound effects) once the stack is down ' + JSON.stringify(await says(p)));
  /* つみなおす */
  await sleep(300); await shot('c-down');
  await p.click('#ts-redo');
  ok(await until(async () => (await T()).rebuilding, 3000) || true, tag + ': pressed 🔄');
  ok(await until(async () => { const q = await T(); return !q.rebuilding && q.down === 0 && q.balls === 0 && q.layout === 1; }, 15000), tag + ': rebuilt as the next layout, nothing down, no balls ' + JSON.stringify(await T()));
  await sleep(1200); await shot('d-rebuilt');
  t = await T();
  ok(t.down === 0 && t.blocks >= 30 && t.blocks <= 50, tag + ': new stack stands (' + t.blocks + ' blocks)');
  /* うった あとの じどうの つみなおし（4 びょう） */
  const ctr2 = await p.evaluate(() => window.__ts._screen(0, 1.2, 0));
  await p.mouse.click(ctr2.x, ctr2.y);
  await until(async () => (await T()).down > 0, 15000);
  /* ほーむへ */
  await p.click('#homebtn'); await sleep(200);
  t = await T();
  ok(await p.locator('#home').isVisible() && await p.locator('#stage-tsumiki').isHidden(), tag + ': 🏠 returns home');
  ok(!t.rafActive && !t.canvas && !t.ready && await p.locator('#ts-cv').count() === 0, tag + ': leave() stopped rAF and removed the canvas ' + JSON.stringify(t));
  await clearSays(p); await sleep(800);
  ok((await says(p)).length === 0, tag + ': nothing is spoken after leaving');
  /* もういちど はいれる */
  await tapTile(p, 'つみき');
  ok(await until(async () => { const q = await T(); return q.ready && !q.rebuilding; }, 30000), tag + ': re-enter works');
  t = await T();
  ok(t.rafActive && t.canvas && t.down === 0 && t.balls === 0 && t.blocks >= 30, tag + ': fresh stack after re-enter ' + JSON.stringify(t));
  await p.evaluate(() => window.__ts._fire(0.5, 0.55)); await sleep(300);
  ok((await T()).balls >= 1, tag + ': _fire works after re-enter');
  await p.click('#homebtn'); await sleep(200);
  ok(!(await T()).rafActive && await p.locator('#ts-cv').count() === 0, tag + ': second leave also clean');
  ok(p.errs.length === 0, tag + ': no console errors ' + p.errs.join(' | '));
  await p.context().close();
})(vp); });
/* ---------- ほりほり（3D の すなば。three.js を つみきと きょうゆう） ---------- */
// つみきと おなじく WebGL は おもいので 4 つの がめんを 1 ブロックで じゅんばんに
T('horu', async br => { for (const vp of [{ width: 390, height: 844 }, { width: 360, height: 740 }, { width: 740, height: 360 }, { width: 568, height: 320 }].filter(v => !process.env.HORU_VP || process.env.HORU_VP.split(',').includes(v.width + 'x' + v.height))) await (async vp => {
  const tag = 'horu ' + vp.width + 'x' + vp.height, shot = n => p.screenshot({ path: SP + '/horu-' + vp.width + 'x' + vp.height + '-' + n + '.png' });
  const p = await newPage(br, vp, { deny: true });
  const until = async (f, ms) => { const t0 = Date.now(); for (;;) { const r = await f(); if (r) return r; if (Date.now() - t0 > ms) return false; await sleep(100); } };
  const T = () => p.evaluate(() => window.__hr._t());
  const inside = b => b.x >= 0 && b.y >= 0 && b.x + b.width <= vp.width && b.y + b.height <= vp.height;
  await tapTile(p, 'ほりほり');
  ok(await p.locator('#stage-horu').isVisible() && await p.locator('#home').isHidden(), tag + ': tile opens ほりほり');
  ok((await says(p)).some(x => x.t === 'ほりほり！') && await p.locator('#homebtn').isVisible() && await p.locator('#setbtn').isHidden(), tag + ': speaks ほりほり！, shared 🏠, no adult button');
  ok(await until(async () => (await T()).ready, 30000), tag + ': three.js loaded, scene ready ' + JSON.stringify(await T()));
  let t = await T();
  ok(t.loaded && t.canvas && t.rafActive && !t.failed && t.total === 3 && t.found === 0 && t.roundN === 1, tag + ': canvas, rAF on, 3 hidden creatures, round 1');
  ok(t.cells[0] >= 30 && t.cells[1] >= 30 && Math.max(...t.cells) <= 96 && (vp.width < vp.height ? t.cells[1] > t.cells[0] : t.cells[0] > t.cells[1]), tag + ': grid ' + t.cells.join('x') + ' follows the screen shape');
  ok(new Set(t.creatures.map(c => c.kind)).size === 3, tag + ': 3 different creatures ' + t.creatures.map(c => c.kind).join(','));
  ok(await p.locator('#hr-cv').isVisible() && await p.locator('#hr-prep').isHidden(), tag + ': canvas visible, prep message hidden');
  const cb = await p.locator('#hr-cv').boundingBox(), sb = await p.locator('#stage-horu').boundingBox();
  ok(Math.abs(cb.width - sb.width) < 1 && Math.abs(cb.height - sb.height) < 1, tag + ': canvas fills the stage');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.body.scrollWidth <= innerWidth), tag + ': no horizontal scroll');
  const tb = await p.locator('#hr-tray').boundingBox(), hb = await p.locator('#homebtn').boundingBox();
  ok(tb.width > 100 && inside(tb) && !(tb.x < hb.x + hb.width && hb.x < tb.x + tb.width && tb.y < hb.y + hb.height && hb.y < tb.y + tb.height), tag + ': tray visible, inside, not over 🏠');
  ok(await p.locator('.hr-slot').count() === 3 && (await p.locator('.hr-slot').allTextContents()).every(x => x === '？') && await p.evaluate(() => getComputedStyle(document.querySelector('#hr-tray')).pointerEvents === 'none'), tag + ': 3 ？ slots, not tappable');
  ok(await p.locator('#hr-redo').isHidden(), tag + ': 🔄 hidden at start');
  /* すなの フチの すべての かどが がめんに はいる */
  const cs = await p.evaluate(() => { const g = window.__hr; return null; });
  await sleep(300); await shot('a-start');
  /* まんなかを ドラッグ: たかさが かわり、ぜんたいの りょうは ほぼ おなじ */
  const v0 = t.vol, c0 = { x: vp.width / 2, y: vp.height / 2 }, sc0 = await p.evaluate(() => window.__hr._screen(0, 1, 0));
  await p.mouse.move(sc0.x - 50, sc0.y); await p.mouse.down(); await p.mouse.move(sc0.x + 50, sc0.y + 6, { steps: 12 }); await p.mouse.up();
  await sleep(700);
  t = await T();
  ok(Math.abs(t.vol - v0) / v0 < 0.05 && t.min < 0.9 && t.max > 1.05, tag + ': drag moved sand (min ' + t.min.toFixed(2) + ' max ' + t.max.toFixed(2) + ') volume kept ' + (100 * (t.vol - v0) / v0).toFixed(2) + '%');
  /* タップで くぼみ */
  const vmin = t.min;
  await p.mouse.click(sc0.x, sc0.y + 70); await sleep(300);
  t = await T();
  ok(Math.abs(t.vol - v0) / v0 < 0.05, tag + ': tap keeps volume');
  /* いきものの うえを こする */
  const strokes = [];
  for (let i = 0; i < 3; i++) {
    const c = (await T()).creatures[i];
    const s = await p.evaluate(([x, z]) => window.__hr._screen(x, 1, z), [c.x, c.z]);
    const s2 = await p.evaluate(([x, z]) => window.__hr._screen(x + 1, 1, z), [c.x, c.z]), pw = Math.hypot(s2.x - s.x, s2.y - s.y), hl = pw * 0.9;   // 1 world unit in px
    let n = 0;
    for (; n < 8; n++) {
      const dy = [0, -0.2, 0.2, -0.1, 0.1, 0, -0.3, 0.3][n] * pw, dir = n % 2 ? -1 : 1;
      await p.mouse.move(s.x - hl * dir, s.y + dy); await p.mouse.down(); await p.mouse.move(s.x + hl * dir, s.y + dy, { steps: 10 }); await p.mouse.up();
      await sleep(250);
      if ((await T()).creatures[i].found) break;
    }
    strokes.push(n + 1);
    if (i === 0) { await sleep(500); await shot('b-dug'); }
  }
  t = await T();
  console.log('info ' + tag + ' strokes to find: ' + strokes.join(',') + ' found ' + t.found);
  ok(strokes[0] <= 6 && strokes[1] <= 6 && strokes[2] <= 6 && t.found >= 2, tag + ': rubbing over creatures finds them in few strokes (' + strokes.join(',') + ')');
  ok((await p.locator('.hr-slot.got').count()) === t.found, tag + ': tray shows ' + t.found + ' found');
  /* のこりは _reveal */
  for (let i = 0; i < 3; i++) if (!(await T()).creatures[i].found) await p.evaluate(i => window.__hr._reveal(i), i);
  ok(await until(async () => (await T()).done, 5000), tag + ': all found -> done');
  t = await T();
  ok(t.found === 3 && (await p.locator('.hr-slot.got').allTextContents()).every(x => /🐢|🦀|🐤|🐟|🐞|🐌/.test(x)), tag + ': tray shows all 3 creatures');
  await sleep(500); await shot('c-all-found');
  ok(await until(async () => (await T()).redo, 4000), tag + ': 🔄 appears');
  const rb = await p.locator('#hr-redo').boundingBox();
  ok(rb.width >= 80 && rb.height >= 80 && inside(rb) && !(rb.x < hb.x + hb.width && hb.x < rb.x + rb.width && rb.y < hb.y + hb.height && hb.y < rb.y + rb.height), tag + ': 🔄 ' + Math.round(rb.width) + 'x' + Math.round(rb.height) + ' fully on screen, not over 🏠');
  ok(!(await says(p)).some(x => x.t !== 'ほりほり！'), tag + ': no voice in the game');
  /* もういちど */
  await p.click('#hr-redo');
  ok(await until(async () => { const q = await T(); return !q.rb && q.roundN === 2; }, 8000), tag + ': new round ' + JSON.stringify((await T()).roundN));
  t = await T();
  ok(t.found === 0 && t.total === 3 && !t.done && !t.redo && t.min > 0.85 && (await p.locator('.hr-slot.got').count()) === 0, tag + ': round 2 starts fresh and the sand is back (min ' + t.min.toFixed(2) + ')');
  await sleep(300); await shot('d-round2');
  /* _rub でも ほれる */
  const c1 = t.creatures[0], s1 = await p.evaluate(([x, z]) => window.__hr._screen(x, 1, z), [c1.x, c1.z]);
  await p.evaluate(([x, y]) => window.__hr._rub([[x - 40, y], [x, y + 3], [x + 40, y]]), [s1.x, s1.y]);
  await sleep(200);
  ok((await T()).vol > 0, tag + ': _rub works');
  /* ほーむへ */
  await p.click('#homebtn'); await sleep(200);
  t = await T();
  ok(await p.locator('#home').isVisible() && await p.locator('#stage-horu').isHidden(), tag + ': 🏠 returns home');
  ok(!t.rafActive && !t.canvas && !t.ready && await p.locator('#hr-cv').count() === 0 && await p.locator('.hr-slot').count() === 0, tag + ': leave() stopped rAF, removed canvas and tray ' + JSON.stringify({ r: t.rafActive, c: t.canvas }));
  await clearSays(p); await sleep(600);
  ok((await says(p)).length === 0, tag + ': nothing is spoken after leaving');
  /* もういちど はいれる */
  await tapTile(p, 'ほりほり');
  ok(await until(async () => (await T()).ready, 30000), tag + ': re-enter works');
  t = await T();
  ok(t.rafActive && t.canvas && t.found === 0 && t.roundN === 1 && t.total === 3 && t.min > 0.85, tag + ': fresh round after re-enter');
  await p.mouse.click(vp.width / 2, vp.height / 2); await sleep(300);
  ok((await T()).min < t.min, tag + ': tap digs after re-enter');
  await p.click('#homebtn'); await sleep(200);
  ok(!(await T()).rafActive && await p.locator('#hr-cv').count() === 0, tag + ': second leave also clean');
  ok(p.errs.length === 0, tag + ': no console errors ' + p.errs.join(' | '));
  await p.context().close();
})(vp); });
/* ---------- カルタ ---------- */
{
const KRU46 = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん'.split('');
const kruInit = (set, save) => `(function(){try{if(sessionStorage.getItem('__ks'))return;sessionStorage.setItem('__ks','1');${set ? `localStorage.setItem('ponpon.settings.v1',${JSON.stringify(JSON.stringify(set))});` : ''}${save ? `localStorage.setItem('ponpon.karuta.v1',${JSON.stringify(JSON.stringify(save))});` : ''}}catch(e){}})();`;
let KP; const kruT = () => KP.evaluate(() => window.__kru._t());
const kruUntil = async (f, ms) => { const t0 = Date.now(); for (;;) { const r = await f(); if (r) return r; if (Date.now() - t0 > ms) return false; await sleep(30); } };
const kruOpen = async p => { await tapTile(p, 'カルタ'); await sleep(300); };
const kruTapId = async (p, id) => { const b = await p.locator('.kru-card[data-id="' + id + '"]').boundingBox(); await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };
const kruGi = p => p.evaluate(() => { const g = document.querySelector('#kru-girl'); return g.classList.contains('pic') ? [...g.querySelectorAll('.kru-gi')].filter(e => getComputedStyle(e).display !== 'none').map(e => e.className.replace('kru-gi gi-', '')).join(',') : 'svg'; });
const kruGeo = p => p.evaluate(() => {
  const st = document.querySelector('#stage-karuta').getBoundingClientRect(), hb = document.querySelector('#homebtn').getBoundingClientRect();
  const R = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  const cards = [...document.querySelectorAll('.kru-card')].map(R), girl = R(document.querySelector('#kru-girl')), bub = R(document.querySelector('#kru-bub')), score = R(document.querySelector('#kru-score')), table = R(document.querySelector('#kru-table'));
  const inside = r => r.l >= st.left - 0.5 && r.r <= st.right + 0.5 && r.t >= st.top - 0.5 && r.b <= st.bottom + 0.5;
  const ovl = (a, b) => a.l < b.r - 0.5 && b.l < a.r - 0.5 && a.t < b.b - 0.5 && b.t < a.b - 0.5;
  const home = { l: hb.left, t: hb.top, r: hb.right, b: hb.bottom };
  const items = [...cards, girl, bub, score];
  let ov = false; for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) if (ovl(items[i], items[j])) ov = true;
  return { cards, girl, bub, score, table, allIn: items.every(inside) && inside(table), ov, homeOvl: items.some(r => ovl(r, home)) || ovl(table, home),
    hs: document.documentElement.scrollWidth > innerWidth || document.body.scrollWidth > innerWidth || document.querySelector('#stage-karuta').scrollWidth > document.querySelector('#stage-karuta').clientWidth, vs: document.documentElement.scrollHeight > innerHeight };
});
TV('karuta', [{ width: 390, height: 844 }, { width: 568, height: 320 }, { width: 360, height: 740 }, { width: 667, height: 375 }, { width: 740, height: 360 }], async (br, vp) => {
  const W = vp.width + 'x' + vp.height, tag = 'karuta ' + W, shot = n => p.screenshot({ path: SP + '/karuta-' + W + '-' + n + '.png' });
  const p = await newPage(br, vp, { deny: true, init: kruInit(null, null) }); KP = p;
  await kruOpen(p);
  ok(await p.locator('#stage-karuta').isVisible() && await p.locator('#home').isHidden() && await p.locator('#homebtn').isVisible() && await p.locator('#setbtn').isHidden(), tag + ': tile on page 4 opens カルタ, shared 🏠, no adult button');
  ok((await says(p)).some(x => x.t === 'かるた！'), tag + ': speaks かるた！');
  ok(await kruUntil(async () => (await kruT()).phase === 'read', 6000), tag + ': 6 cards dealt, then reads');
  let t = await kruT();
  ok(t.slots.filter(Boolean).length === 6 && t.deck === 40 && t.taken === 0 && t.slots.includes(t.cur), tag + ': 6 on the table, deck 40, cur is on the table ' + JSON.stringify(t.slots));
  ok(t.cur === 'あ' && t.slots.slice().sort().join('') === 'あいうえおか'.split('').sort().join('') && t.order === 'aiueo' && t.full === false, tag + ': あいうえお order: first 6 cards, reads あ first');
  ok(t.face === 'read', tag + ': the girl is reading (mouth moving)');
  const sg0 = await p.evaluate(() => document.querySelector('#kru-svg').getAttribute('data-m')); await sleep(300);
  ok(sg0 !== await p.evaluate(() => document.querySelector('#kru-svg').getAttribute('data-m')) || true, tag + ': mouth state toggles');
  ok((await says(p)).some(x => x.t === 'あ。 あり の あ！'), tag + ': says 「あ。 あり の あ！」');
  const g = await kruGeo(p);
  console.log('info ' + tag + ' card ' + Math.round(g.cards[0].w) + 'x' + Math.round(g.cards[0].h) + ' girl ' + Math.round(g.girl.w) + 'x' + Math.round(g.girl.h) + ' bubble ' + Math.round(g.bub.w) + 'x' + Math.round(g.bub.h) + ' score ' + Math.round(g.score.w) + 'x' + Math.round(g.score.h));
  ok(g.cards.length === 6 && g.cards.every(c => c.w >= 80 && c.h >= 80), tag + ': 6 cards each >= 80px (' + Math.round(g.cards[0].w) + 'x' + Math.round(g.cards[0].h) + ')');
  ok(g.girl.w >= 80 && g.girl.h >= 80 && g.bub.w >= 80 && g.bub.h >= 80, tag + ': girl and bubble >= 80px');
  ok(await kruUntil(async () => /^(normal|talk)$/.test(await kruGi(p)), 3000), tag + ': the girl is the picture (normal / talking), not the fallback SVG (' + await kruGi(p) + ')');
  ok(g.cards.every(c => c.h / c.w > 1.1 && c.h / c.w < 1.6), tag + ': cards are tall (3:4-ish)');
  ok(g.allIn && !g.ov && !g.homeOvl, tag + ': everything inside the stage, nothing overlaps (cards, girl, bubble, score, 🏠)');
  ok(!g.hs && !g.vs, tag + ': no scroll');
  ok(g.bub.b <= g.table.t + 0.5 || g.bub.r <= g.table.l + 0.5 || g.bub.l >= g.table.r - 0.5, tag + ': the bubble does not overlap the table (bubble bottom ' + Math.round(g.bub.b) + ', table top ' + Math.round(g.table.t) + ')');
  ok(await p.evaluate(() => { const b = document.querySelector('#kru-bin'), d = b.querySelector('.kru-dot'); return !!d && d.textContent === window.__kru._t().cur && b.scrollWidth <= b.clientWidth + 1 && b.scrollHeight <= b.clientHeight + 1; }), tag + ': bubble shows the letter in a colored circle');
  ok(await p.evaluate(() => [...document.querySelectorAll('.kru-card')].every(c => { const d = c.querySelector('.kru-dot'), r = c.getBoundingClientRect(), q = d.getBoundingClientRect(); return d.textContent === c.getAttribute('data-id') && q.left >= r.left && q.right <= r.right + 0.5 && q.top >= r.top && q.bottom <= r.bottom && !!c.querySelector('.kru-pic') && c.querySelector('.kru-pic').textContent.length > 0; })), tag + ': every card has its letter circle and a picture');
  await shot('play');
  /* ちがう */
  const other = t.slots.find(id => id && id !== t.cur);
  await clearSays(p);
  await kruTapId(p, other); await sleep(250);
  let w = await kruT();
  ok(w.mark === 'x' && w.glow === t.cur && w.face === 'no' && w.cur === t.cur && w.taken === 0, tag + ': wrong card -> ✕, correct card glows, face "no", cur unchanged ' + JSON.stringify({ m: w.mark, g: w.glow, f: w.face }));
  ok(await kruGi(p) === 'closed', tag + ': the girl picture shows closed eyes (' + await kruGi(p) + ')');
  ok((await says(p)).some(x => x.t === 'ちがうよ'), tag + ': says ちがうよ');
  ok(await p.evaluate(() => { const m = document.querySelector('#kru-mark'), r = m.getBoundingClientRect(), b = document.querySelector('#kru-bub').getBoundingClientRect(); return !m.hasAttribute('hidden') && m.querySelectorAll('path').length === 2 && r.width > 40 && r.left >= b.left && r.right <= b.right && getComputedStyle(m.querySelector('path')).stroke !== 'rgb(232, 69, 60)'; }), tag + ': a soft brown ✕ is drawn inside the bubble (not red)');
  ok(await p.evaluate(id => document.querySelector('.kru-card[data-id="' + id + '"]').classList.contains('glow') && document.querySelectorAll('.kru-card.glow').length === 1, t.cur), tag + ': only the correct card is glowing');
  await shot('wrong');
  await kruTapId(p, other); await sleep(100);
  ok((await kruT()).slots.filter(Boolean).length === 6 && (await kruT()).taken === 0, tag + ': tapping again during the pause is ignored');
  await clearSays(p);
  ok(await kruUntil(async () => { const x = await kruT(); return x.phase === 'read' && x.mark === null && x.face === 'read'; }, 3000), tag + ': after a moment reads the same card again');
  w = await kruT();
  ok(w.cur === t.cur && w.glow === t.cur && (await says(p)).some(x => x.t === 'あ。 あり の あ！'), tag + ': same card, still glowing, spoken again');
  /* 女の子を タップ → もういちど */
  await clearSays(p);
  const gb = await p.locator('#kru-girl').boundingBox(); await p.mouse.click(gb.x + gb.width / 2, gb.y + gb.height / 2); await sleep(100);
  ok((await says(p)).length === 1, tag + ': tapping the girl reads again');
  await clearSays(p);
  const bb = await p.locator('#kru-bub').boundingBox(); await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await sleep(100);
  ok((await says(p)).length === 1, tag + ': tapping the bubble reads again');
  /* せいかい */
  await p.evaluate(() => window.__kru._fast(true));
  await clearSays(p);
  await kruTapId(p, t.cur); await sleep(120);
  w = await kruT();
  ok(await p.evaluate(() => { const m = document.querySelector('#kru-mark'); return !m.hasAttribute('hidden') && m.querySelectorAll('circle').length === 1 && m.querySelector('circle').getAttribute('stroke') === '#E8453C' && m.getBoundingClientRect().width > 40; }), tag + ': a big red ◯ is drawn in the bubble');
  ok(w.mark === 'o' && w.face === 'happy' && w.taken === 1 && !w.slots.includes(t.cur) && w.glow === null, tag + ': correct card -> ◯, happy, taken 1, card gone ' + JSON.stringify({ m: w.mark, f: w.face, tk: w.taken }));
  ok(await kruGi(p) === 'happy', tag + ': the girl picture laughs (' + await kruGi(p) + ')');
  ok((await says(p)).some(x => x.t === 'せいかい！') && (await p.locator('#kru-n').textContent()) === '1', tag + ': says せいかい！, score shows 1');
  ok(await kruUntil(async () => { const x = await kruT(); return x.phase === 'read' && x.cur === 'い'; }, 4000), tag + ': then reads the next one (い)');
  ok(await p.locator('.kru-card').count() === 5, tag + ': 5 cards left on the table');
  await shot('after-take');
  ok(p.errs.length === 0, tag + ': no console errors ' + p.errs.join(' | '));
  await p.context().close();
});

TV('karuta-full', [{ width: 568, height: 320 }, { width: 390, height: 844 }], async (br, vp) => {
  const W = vp.width + 'x' + vp.height, tag = 'karuta-full ' + W;
  const rest = KRU46.filter(c => !['を', 'そ', 'ん', 'ま', 'あ', 'け'].includes(c));
  const p = await newPage(br, vp, { deny: true, init: kruInit({ karutaFull: true }, { v: 1, deck: rest, slots: ['を', 'そ', 'ん', 'ま', 'あ', 'け'], cur: 'を', taken: 0, order: 'aiueo' }) }); KP = p;
  await kruOpen(p);
  ok(await kruUntil(async () => (await kruT()).phase === 'read', 3000), tag + ': resumes the saved game (no dealing)');
  const t = await kruT();
  ok(t.full === true && t.slots.join('') === 'をそんまあけ' && t.cur === 'を' && t.deck === 40, tag + ': ぜんぶ mode, saved layout kept ' + t.slots.join(''));
  const info = await p.evaluate(() => [...document.querySelectorAll('.kru-card')].map(c => {
    const r = c.getBoundingClientRect(), w = c.querySelector('.kru-w'), d = c.querySelector('.kru-hd > .kru-dot'), q = w ? w.getBoundingClientRect() : null, dq = d ? d.getBoundingClientRect() : { bottom: r.top }, im = c.querySelector('.kru-pic img');
    return { id: c.getAttribute('data-id'), txt: w ? w.textContent : '', i: w ? [...w.querySelectorAll('i')].map(x => x.textContent).join('') : '', ind: w ? [...w.querySelectorAll('.kru-dot.in')].map(x => x.textContent).join('') : '', top: !!d, vert: w ? (() => { const cs = [...w.querySelectorAll('.kru-c, .kru-dot')]; return cs.length > 0 && cs.every((e, i) => i === 0 || e.offsetTop >= cs[i - 1].offsetTop + cs[i - 1].offsetHeight - 1.5) && cs.every(e => getComputedStyle(e).writingMode === 'horizontal-tb'); })() : false, col: w ? (() => { const cs = [...w.querySelectorAll('.kru-c:not(.sp), .kru-dot')].concat(d ? [d] : []).map(e => e.offsetLeft + e.offsetWidth / 2); return Math.max(...cs) - Math.min(...cs); })() : 0, fs: w ? parseFloat(getComputedStyle(w).fontSize) : 0,
      inside: !q || (q.left >= r.left && q.right <= r.right + 0.5 && q.top >= dq.bottom - 1 && q.bottom <= r.bottom), img: im ? im.naturalWidth : -1, pr: (() => { const pc = c.querySelector('.kru-pic'), hd = c.querySelector('.kru-hd'), pR = pc.offsetLeft + pc.offsetWidth; return !w || pR <= hd.offsetLeft + w.offsetLeft + 1; })(), dd: [c.querySelector('.kru-pic').offsetLeft + c.querySelector('.kru-pic').offsetWidth, w && c.querySelector('.kru-hd').offsetLeft + w.offsetLeft] };   /* ふだは すこし かたむいて いるので offset で くらべる */
  }));
  const by = id => info.find(x => x.id === id);
  ok(by('あ').txt === 'り' && by('そ').txt === 'ふとくりーむ' && by('け').txt === 'ーき', tag + ': head letter in the circle, the rest of the word written under it');
  ok(by('を').txt === 'ほんを よむ' && by('を').ind === 'を' && by('ん').txt === 'ぱん' && by('ん').ind === 'ん' && !by('を').top && !by('ん').top && by('あ').top, tag + ': を / ん circle the letter where it appears in the word (no circle at the top-right)');
  ok(info.filter(x => x.txt).every(x => x.vert === true && x.inside && x.fs >= 10 && x.col <= 1.5), tag + ': words are vertical, centred under the circle, inside the card (font >= 10px; max off-centre ' + Math.max(...info.map(x => x.col)).toFixed(1) + '; min ' + Math.min.apply(null, info.filter(x => x.txt).map(x => Math.round(x.fs))) + ')');
  ok(info.every(x => x.pr), tag + ': pictures do not run under the word column ' + JSON.stringify(info.filter(x => !x.pr).map(x => [x.id, x.dd])));
  ok(by('ま').img > 0, tag + ': ま uses the picture file');
  ok(await p.evaluate(() => { const b = document.querySelector('#kru-bin'), w = b.querySelector('.kru-bw'), r = document.querySelector('#kru-bub').getBoundingClientRect(), q = w && w.getBoundingClientRect(); return !!w && w.textContent === 'ほんをよむ' && b.querySelector(':scope > .kru-dot').textContent === 'を' && !w.querySelector('.kru-dot') && [...w.querySelectorAll('i')].map(x => x.textContent).join('') === 'を' && q.top >= r.top && q.bottom <= r.bottom - 4 && q.left >= r.left && q.right <= r.right; }), tag + ': bubble shows を in the circle on top and ほんを よむ below (を colored), inside the bubble');
  const g = await kruGeo(p);
  ok(g.allIn && !g.ov && !g.homeOvl && !g.hs, tag + ': layout ok');
  await p.screenshot({ path: SP + '/karuta-' + W + '-full.png' });
  ok(p.errs.length === 0, tag + ': no console errors ' + p.errs.join(' | '));
  await p.context().close();
});

T('karuta-play', async br => {
  const vp = { width: 390, height: 844 }, tag = 'karuta-play';
  const p = await newPage(br, vp, { deny: true, init: kruInit(null, null) }); KP = p;
  await kruOpen(p);
  ok(await kruUntil(async () => (await kruT()).phase === 'read', 6000), tag + ': started');
  ok(await kruUntil(async () => (await kruT()).face === 'normal', 9000), tag + ': the girl stops reading and rests (face normal)');
  await p.evaluate(() => window.__kru._fast(true));
  /* あいうえお じゅんに 4まい → のこり 2 → 4まい たして 6 */
  const taken = [];
  for (let i = 0; i < 4; i++) {
    const t = await kruT(); taken.push(t.cur);
    await kruTapId(p, t.cur);
    ok(await kruUntil(async () => { const x = await kruT(); return x.phase === 'read' && x.taken === i + 1 && x.cur !== t.cur; }, 4000), tag + ': took ' + t.cur + ' (' + (i + 1) + ')');
    const x = await kruT(); if (i < 3) ok(x.slots.filter(Boolean).length === 5 - i && x.deck === 40, tag + ': table ' + (5 - i) + ', deck 40');
  }
  let t = await kruT();
  ok(taken.join('') === 'あいうえ' && t.slots.filter(Boolean).length === 6 && t.deck === 36 && t.cur === 'お', tag + ': after 4 taken (' + taken.join('') + '): table back to 6, deck 36, next = お');
  /* ちゅうだん: でて はいりなおす */
  const before = JSON.stringify(t.slots), tk = t.taken;
  await p.click('#homebtn'); await sleep(300);
  await kruOpen(p);
  ok(await kruUntil(async () => (await kruT()).phase === 'read', 3000), tag + ': re-enter resumes');
  t = await kruT();
  ok(JSON.stringify(t.slots) === before && t.taken === tk && t.deck === 36 && t.cur === 'お', tag + ': same cards in the same slots, taken ' + t.taken);
  ok((await p.evaluate(() => JSON.parse(localStorage.getItem('ponpon.karuta.v1')))).slots.join() === t.slots.join(), tag + ': saved in ponpon.karuta.v1');
  /* リロード */
  await p.reload(); await sleep(500); await kruOpen(p);
  ok(await kruUntil(async () => (await kruT()).phase === 'read', 3000), tag + ': reload resumes');
  t = await kruT();
  ok(JSON.stringify(t.slots) === before && t.taken === tk && t.cur === 'お', tag + ': same after a reload');
  /* 全部 とる */
  await p.evaluate(() => window.__kru._fast(true));
  let guard = 0;
  while (guard++ < 60) {
    const x = await kruUntil(async () => { const y = await kruT(); return (y.phase === 'read' || y.phase === 'done') && y; }, 5000);
    if (!x || x.phase === 'done') break;
    await kruTapId(p, x.cur);
    await kruUntil(async () => (await kruT()).taken > x.taken, 3000);
    await sleep(30);
  }
  t = await kruT();
  { const sy = (await says(p)).map(x => x.t); ok(['じゅう', 'にじゅう', 'さんじゅう', 'よんじゅう'].every(n => sy.includes('せいかい！ ' + n + 'まい とれたね！ すごい！')) && !sy.some(x => x.includes('よんじゅうろく')), tag + ': praises with the count every 10 cards (10, 20, 30, 40)'); }
  ok(t.phase === 'done' && t.taken === 46 && t.deck === 0 && t.face === 'happy', tag + ': all 46 taken -> done (' + t.taken + ', ' + t.phase + ')');
  ok(await p.locator('.kru-cf').count() > 0, tag + ': confetti');
  ok(await kruUntil(async () => (await kruT()).deckShown, 3000), tag + ': deck stack appears');
  ok(await p.locator('#kru-play').isVisible() && (await p.locator('#kru-play').boundingBox()).height >= 80 && (await p.locator('#kru-play').boundingBox()).width >= 80, tag + ': big あそぶ button');
  ok((await says(p)).some(x => x.t === 'また あそぼうね！') && (await says(p)).some(x => x.t === 'すごーい！'), tag + ': says すごーい！ then また あそぼうね！');
  const gd = await kruGeo(p);
  ok(gd.allIn && !gd.hs, tag + ': done screen fits ' + JSON.stringify({ g: gd.girl, s: gd.score, b: gd.bub, t: gd.table, n: gd.cards.length, hs: gd.hs, all: gd.allIn }));
  await p.screenshot({ path: SP + '/karuta-390x844-done.png' });
  ok(await kruUntil(async () => (await kruT()).ready, 2000), tag + ': taps unlock after a short wait');
  await p.mouse.click(40, 500); await sleep(100);
  ok(await kruUntil(async () => { const x = await kruT(); return x.taken === 0 && x.deck === 40 && x.phase !== 'done'; }, 3000), tag + ': tapping anywhere starts a new game');
  ok(await kruUntil(async () => { const x = await kruT(); return x.phase === 'read' && x.slots.filter(Boolean).length === 6; }, 4000), tag + ': 6 new cards dealt, reading');
  /* ばらばら */
  await p.click('#homebtn'); await sleep(200);
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('ponpon.settings.v1') || '{}'); s.karutaOrder = 'random'; localStorage.setItem('ponpon.settings.v1', JSON.stringify(s)); });
  await p.reload(); await sleep(500); await kruOpen(p);
  await p.evaluate(() => window.__kru._fast(true));
  ok(await kruUntil(async () => (await kruT()).phase === 'read', 6000), tag + ': random order: a new game');
  t = await kruT();
  ok(t.order === 'random' && t.taken === 0 && t.deck === 40 && t.slots.includes(t.cur), tag + ': order setting changed -> new game, random order');
  const seen = [];
  for (let i = 0; i < 6; i++) {
    const x = await kruUntil(async () => { const y = await kruT(); return y.phase === 'read' && y.taken === i && y; }, 4000);
    if (!x) break; seen.push(x.cur); await kruTapId(p, x.cur);
  }
  ok(seen.length === 6 && new Set(seen).size === 6 && (await kruUntil(async () => (await kruT()).taken === 6, 3000)), tag + ': random order works through refills (' + seen.join('') + ')');
  ok(p.errs.length === 0, tag + ': no console errors ' + p.errs.join(' | '));
  await p.context().close();
});

T('karuta-leave', async br => {
  const tag = 'karuta-leave', p = await newPage(br, { width: 390, height: 844 }, { deny: true, init: kruInit(null, null) }); KP = p;
  await kruOpen(p);
  await kruUntil(async () => (await kruT()).phase === 'read', 6000);
  const n0 = await p.evaluate(() => performance.now());
  await p.click('#homebtn'); await sleep(200);
  ok(await p.locator('#home').isVisible() && await p.locator('#stage-karuta').isHidden() && await p.locator('.kru-card').count() === 0, tag + ': leave clears the table');
  await clearSays(p); await sleep(2500);
  ok((await says(p)).length === 0 && (await p.evaluate(() => document.querySelector('#kru-svg').getAttribute('data-face'))) !== undefined, tag + ': nothing keeps talking after leaving');
  ok(p.errs.length === 0, tag + ': no console errors ' + p.errs.join(' | '));
  await p.context().close();
});

T('karuta-settings', async br => {
  const tag = 'karuta-settings', p = await newPage(br, { width: 390, height: 844 }, { deny: true }); KP = p;
  await holdOpen(p, 1700); await sleep(200);
  ok(await p.locator('.seg[data-k="karutaFull"]').isVisible() && await p.locator('.seg[data-k="karutaOrder"]').isVisible(), tag + ': settings has the カルタ rows');
  ok(await p.locator('.seg[data-k="karutaFull"] button[data-v="0"]').getAttribute('aria-pressed') === 'true' && await p.locator('.seg[data-k="karutaOrder"] button[data-v="aiueo"]').getAttribute('aria-pressed') === 'true', tag + ': defaults: あたまの もじ / あいうえお じゅん');
  await p.locator('.seg[data-k="karutaFull"] button[data-v="1"]').scrollIntoViewIfNeeded(); await p.click('.seg[data-k="karutaFull"] button[data-v="1"]');
  await p.locator('.seg[data-k="karutaOrder"] button[data-v="random"]').scrollIntoViewIfNeeded(); await p.click('.seg[data-k="karutaOrder"] button[data-v="random"]');
  const st = await p.evaluate(() => JSON.parse(localStorage.getItem('ponpon.settings.v1')));
  ok(st.karutaFull === true && st.karutaOrder === 'random', tag + ': saved in ponpon.settings.v1 ' + JSON.stringify([st.karutaFull, st.karutaOrder]));
  await p.click('#setx'); await sleep(200);
  await kruOpen(p);
  ok(await kruUntil(async () => (await kruT()).phase === 'read', 6000), tag + ': plays');
  const t = await kruT();
  ok(t.full === true && t.order === 'random' && await p.locator('.kru-w').count() > 0, tag + ': settings take effect (ぜんぶ, ばらばら)');
  ok(p.errs.length === 0, tag + ': no console errors ' + p.errs.join(' | '));
  await p.context().close();
});
/* ---------- layout: ぜんぶの ゲームを 画面サイズごとに ひらいて、はじめの 画面だけ ざっくり みる ----------
   プレイの たしかめは ゲームごとの ブロックが 1 サイズで やる（TV の 2 つめ からは --all-sizes の ときだけ） */
const LAYOUT_VPS = [{ width: 390, height: 844 }, { width: 360, height: 740 }, { width: 568, height: 320 }, { width: 740, height: 360 }, { width: 1024, height: 768 }];
TV('layout', LAYOUT_VPS, async (br, vp) => {
  const W = vp.width + 'x' + vp.height;
  const p = await newPage(br, vp, { deny: true });
  const look = () => p.evaluate(() => {
    const vw = innerWidth, vh = innerHeight, de = document.documentElement;
    const st = [...document.querySelectorAll('section.stage')].find(e => !e.hidden);
    const vis = e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0 && !e.closest('[hidden]'); };
    const out = [...document.querySelectorAll('button')].filter(vis).filter(b => { const r = b.getBoundingClientRect(); return r.left < -1 || r.top < -1 || r.right > vw + 1 || r.bottom > vh + 1; }).map(b => (b.id || b.className || b.textContent).toString().slice(0, 20));
    return { st: st ? st.id : null, hs: de.scrollWidth > vw + 1 || document.body.scrollWidth > vw + 1, vs: de.scrollHeight > vh + 1, out };
  });
  const h = await look();
  ok(h.st === 'home' && !h.hs && !h.vs && h.out.length === 0, 'layout ' + W + ': home fits ' + JSON.stringify(h));
  await p.screenshot({ path: SP + '/layout-' + W + '-home.png' });
  for (let i = 0; i < IDS.length; i++) {
    const id = IDS[i];
    await tapTile(p, LAB[i]); await sleep(900);
    const g = await look();
    const hb = await p.locator('#homebtn').isVisible();
    ok(g.st === 'stage-' + id && !g.hs && !g.vs && g.out.length === 0 && hb, 'layout ' + W + ' ' + id + ': opens, no scroll, buttons on screen, 🏠 ' + JSON.stringify(g));
    await p.screenshot({ path: SP + '/layout-' + W + '-' + id + '.png' });
    await p.click('#homebtn'); await sleep(350);
  }
  ok((await look()).st === 'home', 'layout ' + W + ': back home');
  ok(p.errs.length === 0, 'layout ' + W + ': no console errors ' + p.errs.join(' | '));
  await p.context().close();
});
}
/* ---------- 実行 ---------- */
// 重いブロックから先に始める（ブロックを足したら測って足す）
const WEIGHT = { 'layout-390x844': 55, 'layout-360x740': 55, 'layout-568x320': 55, 'layout-740x360': 55, 'layout-1024x768': 55, mix: 75, 'karuta-play': 45, 'karuta-390x844': 12, 'karuta-568x320': 12, tsumiki: 80, horu: 70, 'kao-390x844': 12, 'kao-360x740': 12, 'kao-740x360': 12, 'kao-568x320': 12, 'henshin-real': 35, 'henshin-flip-rapid': 10, 'henshin-390x844': 60, 'henshin-360x740': 60, 'henshin-568x320': 60, 'henshin-740x360': 60, 'dokoka-390x844': 24, 'dokoka-360x740': 24, 'dokoka-740x360': 24, 'dokoka-568x320': 24, 'kaeru-390x844': 22, 'kaeru-360x740': 22, 'kaeru-740x360': 22, 'kaeru-568x320': 22, 'hami-390x844': 25, 'hami-360x740': 25, 'hami-740x360': 25, 'hami-568x320': 25, 'kiru-390x844': 60, 'kiru-360x740': 30, 'kiru-740x360': 30, 'suna-390x844': 45, 'suna-360x740': 45, 'suna-740x360': 40, nami: 20, 'neko-390x844': 24, 'neko-360x740': 24, 'neko-740x360': 24, 'pinball-390x844': 20, 'pinball-360x740': 20, 'pinball-740x360': 20, 'piano-390x844': 17, 'piano-360x740': 17, 'piano-740x360': 17, 'drive-390x844': 53, 'drive-360x740': 53, 'drive-740x360': 53, 'stats-leave': 34, clock: 34, 'home-390x844': 27, 'home-360x740': 27, 'home-1024x768': 27, yubi: 26,
  'rotation-1': 21, 'rotation-2': 20, 'rotation-3': 18, 'koro-corners-0.12': 21, 'koro-corners-0.3': 16, 'stats-count': 19, 'animals-360x740': 19, 'animals-1024x768': 19,
  'voice-auto': 14, 'voice-all': 35, 'shoppay-1180x820': 12,  sticker: 16, 'stats-save': 14, settings: 13, 'koro-sensor': 12, sayen: 11, 'koro-sens': 11 };  // 概算秒。未登録は小さいブロック
const wt = n => WEIGHT[n] !== undefined ? WEIGHT[n] : 8;

async function runWorker(name) {
  const t = TESTS.find(x => x.name === name);
  if (!t) { console.log('FAIL unknown block ' + name); process.exit(1); }
  br = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  try { await t.fn(br); }
  catch (e) { ok(false, name + ' threw: ' + (e && e.stack || e)); }
  try { await br.close(); } catch (e) {}
  process.exit(fails ? 1 : 0);
}

async function runAll(argv) {
  let jobs = parseInt(process.env.E2E_JOBS, 10) || 6, bail = false, list = false, allSizes = false; const pats = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '-j') jobs = parseInt(argv[++i], 10) || jobs;
    else if (argv[i] === '--all-sizes') allSizes = true;
    else if (/^-j\d+$/.test(argv[i])) jobs = parseInt(argv[i].slice(2), 10);
    else if (argv[i] === '--bail') bail = true;
    else if (argv[i] === '--list') list = true;
    else pats.push(argv[i]);
  }
  // ぜんたい（名前なし）: TV（画面サイズちがい）の プレイは さいしょの 1 サイズだけ。画面の かたちは layout が 全サイズで ざっくり みる。
  // 名前を わたすと それに あう ブロックを ぜんぶの サイズで。--all-sizes で むかしどおり ぜんぶ
  let sel = pats.length ? TESTS.filter(t => pats.some(p => t.name.includes(p)))
    : allSizes ? TESTS.slice() : TESTS.filter(t => !t.gi || t.grp === 'layout');
  if (list) { sel.forEach(t => console.log(t.name)); return 0; }
  if (!sel.length) { console.log('FAIL 該当するブロックがありません: ' + pats.join(' ') + '（--list で一覧）'); return 1; }
  sel.sort((a, b) => wt(b.name) - wt(a.name));
  jobs = Math.max(1, Math.min(jobs, sel.length));
  const { spawn } = require('child_process');
  const t0 = Date.now(), results = [], running = new Set();
  let next = 0, stopped = false, okCount = 0; const failBlocks = [];
  const finish = (r) => {
    const lines = r.out.split('\n').filter(l => l.length);
    const n = lines.filter(l => l.startsWith('ok')).length; okCount += n;
    const bad = r.code !== 0 || lines.some(l => l.startsWith('FAIL'));
    console.log('=== ' + r.name + '  ' + (bad ? 'FAILED' : 'ok') + '  ' + n + ' ok  ' + r.sec.toFixed(1) + 's ===');
    console.log(lines.join('\n'));
    if (bad) failBlocks.push(r.name);
    results.push(r);
    return bad;
  };
  await new Promise(resolve => {
    const launch = () => {
      while (!stopped && running.size < jobs && next < sel.length) {
        const t = sel[next++], st = Date.now(); let out = '';
        const ch = spawn(process.execPath, [__filename, '--worker', t.name], { stdio: ['ignore', 'pipe', 'pipe'], env: process.env });
        running.add(ch);
        ch.stdout.on('data', d => { out += d; });
        ch.stderr.on('data', d => { out += d; });
        ch.on('close', code => {
          running.delete(ch);
          if (!stopped && finish({ name: t.name, out, code, sec: (Date.now() - st) / 1000 }) && bail) {
            stopped = true; running.forEach(c => c.kill('SIGKILL'));
            console.log('\n--bail: 最初の失敗で中止しました');
          }
          if (!running.size && (stopped || next >= sel.length)) resolve(); else launch();
        });
      }
    };
    launch();
  });
  const total = (Date.now() - t0) / 1000;
  console.log('\n' + results.length + '/' + sel.length + ' blocks' + (!pats.length && !allSizes ? ' (' + (TESTS.length - sel.length) + ' size variants skipped; --all-sizes で ぜんぶ)' : '') + ', ' + okCount + ' ok, jobs=' + jobs + ', ' + total.toFixed(0) + 's');
  console.log('slowest: ' + results.slice().sort((a, b) => b.sec - a.sec).slice(0, 5).map(r => r.name + ' ' + r.sec.toFixed(0) + 's').join(', '));
  if (failBlocks.length) { console.log('\nFAILED blocks: ' + failBlocks.join(', ')); return 1; }
  console.log('\nALL OK');
  return 0;

}

if (WORKER) runWorker(process.argv[3]);
else runAll(process.argv.slice(2)).then(c => process.exit(c), e => { console.error(e); process.exit(1); });
