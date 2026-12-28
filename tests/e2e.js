// E2E テスト（Playwright）。スクショは tests/out/ に出る。
// 使い方: node tests/e2e.js [-j N] [--bail] [--list] [名前の一部...]
//   既定は全ブロックを 6 並列（4 コアでも待ち時間が大半なので安定。8 以上は時間ぎりぎりのテストが不安定になることがある）（-j N か環境変数 E2E_JOBS で変更）。名前を渡すと部分一致するブロックだけ実行。
//   --list でブロック名の一覧、--bail で最初の FAIL で全体を止める。
//   ゲームごとに ハッピーパス 1 本（ブロック名 = ゲームの id）。声は speech ブロックで 1 か所だけ ちゃんと みて、ほかは モック（すぐ おわる）。
//   画面の かたちは layout-<サイズ> が 全ゲームを 5 サイズで ひらいて みる。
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
  ['games.karuta = {', 'window.__kru = games.karuta = {'],
  ['games.padpon = {', 'window.__pp = games.padpon = {'],
  ['games.padwalk = {', 'window.__pw = games.padwalk = {'],
  ['games.tvcall = {', 'window.__tv = games.tvcall = {']];
for (const [a, b] of HK) { if (!hooked2.includes(a)) throw new Error('hook failed ' + a); hooked2 = hooked2.replace(a, b); }
hooked = hooked2;
if (hooked === fs.readFileSync(SITE, 'utf8')) throw new Error('hook failed');
hooked = hooked.replace(/'assets\//g, "'../../assets/");
if (!WORKER) fs.writeFileSync(SP + '/hooked7.html', hooked);
const URL = 'file://' + SP + '/hooked7.html';  // hooked copy lives in tests/out, so point asset paths back at the repo
const IDS = ['sky','zoo','paint','touch','find','count','num','baa','shop','phone','shape','train','nurie','aiueo','abc','clock','yubi','sticker','koro','drive','piano','pinball','neko','voice','nami','mix','suna','kiru','hami','kaeru','dokoka','henshin','kao','tsumiki','horu','karuta','tvcall','padpon','padwalk'];
const LAB = ['ふうせん','どうぶつ','おえかき','いろタッチ','いろさがし','かぞえよう','すうじ','いないいないばあ','おみせやさん','もしもし','かたちはめ','でんしゃ','ぬりえ','あいうえお','ABC','とけい','ゆびのおうち','シールちょう','ころころボール','ドライブ','ピアノ','ピンボール','ねこさがし','ボイスチェンジャー','なみもよう','まぜまぜ','すなば','とんとん','はみがき','かえる','どこかな','へんしん','かおスロット','つみき','ほりほり','カルタ','テレビでんわ','ボタンぽん','おさんぽ'];
// ホームの並び（index.html の HORDER と同じ。9 個ずつでページ）
const HLABS = ['ふうせん','どうぶつ','おえかき','いないいないばあ','もしもし','でんしゃ','おみせやさん','ぬりえ','シールちょう',
  'いろタッチ','いろさがし','かぞえよう','すうじ','あいうえお','ABC','とけい','かたちはめ','ゆびのおうち',
  'ころころボール','ドライブ','ピアノ','ピンボール','ねこさがし','ボイスチェンジャー','なみもよう','まぜまぜ','すなば',
  'とんとん','はみがき','かえる','どこかな','へんしん','かおスロット','つみき','ほりほり','カルタ','テレビでんわ'];
const NPAGES = Math.ceil(HLABS.length / 9);
// コントローラーが つながっている ときだけ ホームに でる 2 つ（HORDER の さいご）
const PLABS = ['ボタンぽん', 'おさんぽ'];
const pageOf = lab => Math.floor(HLABS.concat(PLABS).indexOf(lab) / 9);
async function gotoPage(p, n) {
  const cur = await p.evaluate(() => [...document.querySelectorAll('.hm-page')].findIndex(e => !e.hidden));
  if (cur !== n) { await p.click('.hm-dot:nth-child(' + (n + 1) + ')'); await p.waitForFunction(n => [...document.querySelectorAll('.hm-page')].findIndex(e => !e.hidden) === n, n); }
}
async function tapTile(p, lab) {
  await gotoPage(p, pageOf(lab));
  await p.click('.hm-page:not([hidden]) .tile[aria-label="' + lab + '"]');
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
// ゲームの id から ホームの ラベルへ。ひらく = タイルを おして ステージが でるまで（go() は 同期なので すぐ）
const lab = id => LAB[IDS.indexOf(id)];
async function openGame(p, id) { await tapTile(p, lab(id)); await p.waitForSelector('#stage-' + id, { state: 'visible' }); }
// 状態を まつ（sleep ではなく）。f は async でも よい。まにあわなければ false
const until = async (f, ms = 5000, step = 25) => { const t0 = Date.now(); for (;;) { const r = await f(); if (r) return r; if (Date.now() - t0 > ms) return false; await sleep(step); } };
const big = p => p.evaluate(() => { const b = document.querySelector('#bigword'); return b.hidden ? '' : b.textContent; });
const said = async p => (await says(p)).map(x => x.t);
const noHs = p => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.body.scrollWidth <= innerWidth);
// ブロックの さいごに: エラーなし ＋ contextを とじる
async function fin(p, tag) { ok(p.errs.length === 0, tag + ': no console errors ' + p.errs.join(' | ')); await p.context().close(); }
let fails = 0;
const ok = (c, msg) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };

const INIT = (voices) => `
  window.__says = []; window.__gum = 0; window.__bong = 0;
  (function(){
    const ss = window.speechSynthesis;
    const orig = ss.speak.bind(ss);
    window.SpeechSynthesisUtterance = function(t){ this.text = t; this.lang = ''; this.voice = null; this.rate = 1; this.pitch = 1; this.volume = 1; };
    // 声は モック: 記録して、すぐ「よみおわった」ことにする（onstart / onend を 次の tick で）。よみあげ待ちで テストが とまらない
    ss.speak = function(u){ window.__says.push({ t: u.text, lang: u.lang, voice: u.voice && u.voice.name, rate: u.rate, pitch: u.pitch, vol: u.volume });
      setTimeout(function(){ try { if (u.onstart) u.onstart({}); } catch (e) {} try { if (u.onend) u.onend({}); } catch (e) {} }, 0); };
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

// reducedMotion: アプリは prefers-reduced-motion を まもって アニメを みじかくする（テストの まちじかん たんしゅく）
// speed: N なら 300ms いじょうの setTimeout を 1/N に（ゲームの「まつ」じかんを たんしゅく。アニメの じかんは そのまま）
const FAST = n => `(function(){ const st = window.setTimeout.bind(window); window.setTimeout = function(f, ms, ...a){ return st(f, ms >= 300 ? ms / ${n} : ms, ...a); }; })();`;
async function newPage(br, vp, { voices = ENV, deny = false, storage, init, settle = 100, dsf, speed } = {}) {
  const ctx = await br.newContext(dsf ? { viewport: vp, deviceScaleFactor: dsf, reducedMotion: 'reduce' } : { viewport: vp, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  p.errs = [];
  p.on('console', m => { if (m.type() === 'error' && !/fonts|ERR_|Failed to load resource/.test(m.text())) p.errs.push(m.text()); });
  p.on('pageerror', e => p.errs.push('PAGEERR ' + e.message + (process.env.E2E_STACK ? ' @ ' + String(e.stack).split('\n').slice(1, 3).join(' ') : '')));
  await p.addInitScript(INIT(voices));
  if (deny) await p.addInitScript('window.__denyCam = true;');
  if (speed) await p.addInitScript(FAST(speed));
  if (init) await p.addInitScript(init);
  await p.goto(URL); await sleep(settle);
  return p;
}
// にせの ゲームコントローラー（Joy-Con）。on=true で はじめから つながっている。window.__padSet(on) で つなぐ／きる、__padBtn(i, 押す?)、__pad.axes を かえる
const padInit = on => `(function(){
  window.__pad = { id: 'Joy-Con (L/R) (fake)', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), timestamp: 0 };
  window.__padOn = ${on ? 'true' : 'false'};
  navigator.getGamepads = function () { return window.__padOn ? [window.__pad, null, null, null] : [null, null, null, null]; };
  window.__padSet = function (v) { window.__padOn = !!v; window.dispatchEvent(new Event(v ? 'gamepadconnected' : 'gamepaddisconnected')); };
  window.__padBtn = function (i, v) { window.__pad.buttons[i] = { pressed: !!v, value: v ? 1 : 0 }; };
})();`;
// にせの 2 カメラ: facingMode ごとに べつの canvas ストリーム
const twoCams = `navigator.mediaDevices.getUserMedia = function (c) {
  const fm = c.video.facingMode, face = fm === 'user' ? 'user' : 'environment', cv = document.createElement('canvas');
  cv.width = 480; cv.height = 640;
  const x = cv.getContext('2d');
  const draw = () => { x.fillStyle = face === 'user' ? '#FFC9D8' : '#BDE8B0'; x.fillRect(0, 0, 480, 640); x.font = '200px sans-serif'; x.textAlign = 'center'; x.fillText(face === 'user' ? '🙂' : '🌳', 240, 390); };
  draw(); setInterval(draw, 100);
  const s = cv.captureStream(10), t = s.getVideoTracks()[0];
  t.getSettings = () => ({ deviceId: face, facingMode: face });
  return Promise.resolve(s);
};`;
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

  /* ================= ゲーム: ハッピーパス 1 本ずつ（ブロック名 = ゲームの id） ================= */
  const VP = { width: 390, height: 844 };

  T('sky', async br => {   // ふうせん: わる → いろを よむ・おおきく ひょうじ・あたらしい ふうせんが でる
    const p = await newPage(br, VP, { deny: true });
    await openGame(p, 'sky');
    ok(await until(async () => (await p.locator('.balloon').count()) >= 6, 2000), 'sky: 6 balloons float up');
    const n0 = await p.locator('.balloon').count();
    await clearSays(p);
    const col = await p.evaluate(() => { const b = document.querySelector('.balloon'); return b.style.getPropertyValue('--c'); });
    await p.locator('.balloon .body').first().dispatchEvent('pointerdown');
    const s = await said(p);
    ok(s.length === 1 && /^[぀-ヿー]+$/.test(s[0]) && (await big(p)) === s[0].replace('！', ''), 'sky: pop speaks a colour name and shows the same word big ' + JSON.stringify(s));
    ok(await p.locator('.balloon').count() === n0 - 1 && await p.locator('#fx-sky span').count() > 0, 'sky: balloon gone, sparkles (' + col.trim() + ')');
    ok(await until(async () => (await p.locator('.balloon').count()) === n0, 3000), 'sky: a new balloon floats up');
    await p.screenshot({ path: SP + '/sky.png' });
    await fin(p, 'sky');
  });

  T('zoo', async br => {   // どうぶつ: カードを たたく → なきごえ（ひらがな）・ふきだし
    const p = await newPage(br, VP, { deny: true });
    await openGame(p, 'zoo');
    ok(await p.evaluate(() => [...document.querySelectorAll('#zoo .card .emoji-img')].every(i => i.complete && i.naturalWidth > 0)) && await p.locator('#zoo .card').count() === 6, 'zoo: 6 cards with loaded pictures');
    await clearSays(p);
    await p.locator('#zoo .card[aria-label="いぬ"]').click();
    ok((await said(p)).includes('わんわん') && await p.locator('#zoo .card[aria-label="いぬ"] .say').count() === 1, 'zoo: いぬ says わんわん, bubble shown');
    await p.locator('#zoo .card[aria-label="ねこ"]').click();
    ok((await said(p)).includes('にゃーお') && await noHs(p), 'zoo: ねこ says にゃーお, no hscroll');
    await p.screenshot({ path: SP + '/zoo.png' });
    await fin(p, 'zoo');
  });

  T('paint', async br => {   // おえかき: かく → いろを えらぶ → 色が つく → けす
    const p = await newPage(br, VP, { deny: true });
    await openGame(p, 'paint');
    ok(await p.locator('#clear').isVisible() && await p.locator('#palette .sw').count() >= 7, 'paint: palette + 🧽 shown');
    const sw = p.locator('#palette .sw:not(.rainbow)').first(), nm = await sw.getAttribute('aria-label');
    await clearSays(p);
    await sw.click();
    ok((await said(p)).includes(nm) && (await big(p)) === nm && await sw.getAttribute('aria-pressed') === 'true', 'paint: choosing ' + nm + ' says it, shows it big, marks it pressed');
    const cb = await p.locator('#paper').boundingBox();
    const px = (fx, fy) => p.evaluate(([fx, fy]) => { const c = document.querySelector('#paper'), d = c.getContext('2d').getImageData(Math.round(c.width * fx), Math.round(c.height * fy), 1, 1).data; return [...d]; }, [fx, fy]);
    ok((await px(0.5, 0.25))[3] === 0, 'paint: paper is blank where we will draw');
    await p.mouse.move(cb.x + cb.width * 0.2, cb.y + cb.height * 0.25); await p.mouse.down();
    await p.mouse.move(cb.x + cb.width * 0.8, cb.y + cb.height * 0.25, { steps: 8 }); await p.mouse.up();
    const d = await px(0.5, 0.25);
    ok(d[3] > 200, 'paint: the stroke leaves paint on the canvas ' + d);
    await p.screenshot({ path: SP + '/paint.png' });
    await p.click('#clear');
    ok((await px(0.5, 0.25))[3] === 0, 'paint: 🧽 clears it');
    await fin(p, 'paint');
  });

  T('touch', async br => {   // いろタッチ: いろを たたく → なまえを よむ
    const p = await newPage(br, VP, { deny: true });
    await openGame(p, 'touch');
    const n = await p.locator('#blobs .blob').count();
    ok(n >= 6, 'touch: ' + n + ' colour blobs');
    for (const i of [0, 3]) {
      await clearSays(p);
      const b = p.locator('#blobs .blob').nth(i), nm = (await b.textContent()).trim();
      await b.click();
      ok((await said(p)).some(t => t.replace('！', '') === nm) && (await big(p)) === nm, 'touch: blob ' + i + ' says ' + nm + ' and shows it big');
    }
    ok(await p.locator('#ripples *').count() > 0 && await noHs(p), 'touch: ripples drawn, no hscroll');
    await fin(p, 'touch');
  });

  T('find', async br => {   // いろさがし: 「〇〇 は どれ？」→ あたりを 2 かい とる → ほし 2 こ（まちがいも 1 かい）
    const p = await newPage(br, VP, { deny: true });
    await openGame(p, 'find');
    const ask = async () => { await until(async () => (await p.locator('#find-ask').textContent()).includes('どれ'), 4000); return (await p.locator('#find-ask').textContent()).replace(' は どれ？', '').trim(); };
    for (let round = 0; round < 2; round++) {
      const target = await ask();
      ok((await said(p)).includes(target + ' は どれ？'), 'find: asks 「' + target + ' は どれ？」');
      if (round === 0) {   // まちがい: やさしく いろの なまえ（しっぱいの えんしゅつは なし）
        const wrong = p.locator('#find-choices .ball:not([aria-label="' + target + '"])').first(), wn = await wrong.getAttribute('aria-label');
        await clearSays(p); await wrong.click();
        ok((await said(p)).includes('これは ' + wn), 'find: a wrong ball just says これは ' + wn);
      }
      await clearSays(p);
      await p.locator('#find-choices .ball[aria-label="' + target + '"]').click();
      ok((await said(p)).includes('あたり！ ' + target + '！') && (await p.locator('#find-stars').textContent()) === '⭐'.repeat(round + 1), 'find: right ball -> あたり！ + ' + (round + 1) + ' star(s)');
      await p.evaluate(() => { document.querySelector('#find-ask').textContent = ''; });
    }
    await p.screenshot({ path: SP + '/find.png' });
    await fin(p, 'find');
  });

  T('count', async br => {   // かぞえよう: ぜんぶ たたく → いち に さん… → ぜんぶで 〇
    const p = await newPage(br, VP, { deny: true });
    await openGame(p, 'count');
    await until(async () => (await p.locator('#items .item').count()) >= 1, 3000);
    const N = await p.locator('#items .item').count();
    await clearSays(p);
    for (let i = 0; i < N; i++) await p.locator('#items .item:not(.counted)').first().click();
    const s = await said(p);
    ok(s.length === N && s.every(t => /^[぀-ゟ]+$/.test(t)), 'count: ' + N + ' taps read ' + N + ' numbers ' + JSON.stringify(s));
    ok((await p.locator('#items .item .badge').allTextContents()).join() === Array.from({ length: N }, (_, i) => i + 1).join(), 'count: badges 1..' + N);
    ok(await until(async () => (await said(p)).some(t => /^ぜんぶで/.test(t)), 3000) && (await big(p)) === String(N), 'count: ぜんぶで 〇 spoken, number shown big');
    ok(await until(async () => (await p.locator('#items .item.counted').count()) === 0, 4000), 'count: next round starts');
    await fin(p, 'count');
  });

  T('num', async br => {   // すうじ: 5 を おす → ほしが 5 こ ふえて いち〜ご を よむ
    const p = await newPage(br, VP, { deny: true });
    await openGame(p, 'num');
    ok(await p.locator('#numpad .nb').count() === 20, 'num: 20 number buttons');
    await clearSays(p);
    await p.locator('#numpad .nb').nth(4).dispatchEvent('pointerdown');
    ok(await until(async () => (await said(p)).includes('ご！'), 5000), 'num: 5 -> いち に さん よん ご！ ' + JSON.stringify(await said(p)));
    ok((await said(p)).slice(0, 6).join() === 'いち,に,さん,よん,ご,ご！' && (await p.locator('#num-big').textContent()) === '5' && await p.locator('#num-stars span').count() === 5, 'num: counted aloud, big 5, 5 stars');
    await p.screenshot({ path: SP + '/num.png' });
    await fin(p, 'num');
  });

  T('baa', async br => {   // いないいないばあ: 4 まい ひらく → ばあ！ → どうぶつの なまえ
    const p = await newPage(br, VP, { deny: true });
    await openGame(p, 'baa');
    ok(await p.locator('#baa .slot').count() === 4, 'baa: 4 slots');
    await clearSays(p);
    for (let i = 0; i < 4; i++) await p.locator('#baa .slot').nth(i).click();
    ok(await until(async () => (await p.locator('#baa .slot.open .an .an-img').count()) === 4, 3000), 'baa: 4 animals revealed');
    const look = () => p.evaluate(() => [...document.querySelectorAll('#baa .slot.open')].map(sl => { const im = sl.querySelector('.an .an-img'); return im.complete && im.naturalWidth > 0 && /^[぀-ヿ]+$/.test(sl.querySelector('.nm').textContent); }));
    await until(async () => (await look()).every(Boolean), 3000);   // え の よみこみを まつ
    const r = await look();
    const s = await said(p);
    ok(r.every(Boolean) && s.includes('ばあ！'), 'baa: pictures loaded, names in kana, says ばあ！ ' + JSON.stringify(s.slice(0, 4)));
    await p.screenshot({ path: SP + '/baa.png' });
    await fin(p, 'baa');
  });

  T('shop', async br => {   // おみせやさん: ニセ カメラが うつる → たなの しょうひんを スキャン → おかいけい → コインを はらう → レシート
    const p = await newPage(br, VP);   // ニセ カメラ（--use-fake-device-for-media-stream）
    await openGame(p, 'shop');
    const cam = await until(() => p.evaluate(() => { const v = document.querySelector('#cam-video'); return !!v && !v.hidden && v.videoWidth > 0 && document.querySelector('#camarrows').dataset.pos === 'top' && !document.querySelector('#camarrows').hidden; }), 6000);
    ok(cam, 'shop: live camera in the scan window, arrows point up at it');
    ok(await until(async () => (await said(p)).includes('カメラに おもちゃを みせてね'), 3000), 'shop: intro line spoken');
    await clearSays(p);
    for (const l of ['おさかな', 'もも', 'にんじん']) {
      const before = await p.locator('#basket .bx').count();
      await p.click('.prod[aria-label^="' + l + '"]');
      ok(await until(async () => (await p.locator('#basket .bx').count()) > before, 3000), 'shop: ' + l + ' scanned into the basket');
    }
    const sum = +(await p.locator('#lcd-sum').textContent()).replace(/[^\d]/g, '');
    ok(sum >= 1928 && (await said(p)).some(t => /^おさかな、.*えん！$/.test(t)), 'shop: LCD total ¥' + sum + ' (the live camera may add a scan) and each price is spoken');
    await p.screenshot({ path: SP + '/shop.png' });
    await p.click('#paybtn');
    ok(await until(async () => (await p.locator('#coins .mstk').count()) >= 4, 5000), 'shop: pay panel shows loose coins/bills');
    let n = 0; while (n < 40 && await p.locator('#coins .mstk:not(.gone)').count()) { await p.locator('#coins .mstk:not(.gone)').last().click(); n++; await sleep(60); }
    ok(await until(async () => (await p.locator('#receipt:not([hidden])').count()) === 1, 6000), 'shop: after ' + n + ' coin taps the receipt comes out');
    await fin(p, 'shop');
  });

  T('phone', async br => {   // もしもし: 110 を おす → けいさつ が でる → ばいばい
    const p = await newPage(br, VP, { deny: true });
    await openGame(p, 'phone');
    await clearSays(p);
    for (const k of '110') await p.click('#ph-keys .pk >> text="' + k + '"', { force: true });
    ok((await said(p)).slice(0, 3).join() === 'いち,いち,ぜろ' && (await p.locator('#ph-disp').textContent()) === '110', 'phone: keys read aloud, display 110');
    ok(await until(async () => (await p.locator('#ph-text').textContent()).includes('けいさつ'), 6000), 'phone: 110 answers with けいさつ');
    ok((await said(p)).some(t => /けいさつ です/.test(t)), 'phone: the answer is spoken');
    await p.screenshot({ path: SP + '/phone.png' });
    await p.click('#ph-hang');
    ok(await p.locator('#ph-call').isHidden() && (await said(p)).includes('ばいばーい') && (await p.locator('#ph-disp').textContent()) === '', 'phone: ばいばい hangs up and clears the display');
    await fin(p, 'phone');
  });

  T('shape', async br => {   // かたちはめ: ピースを えらぶ → あなを たたく → ぴったり → ぜんぶで やったー
    const p = await newPage(br, VP, { deny: true });
    await openGame(p, 'shape');
    const names = await p.evaluate(() => [...document.querySelectorAll('#pieces .piece')].map(e => e.getAttribute('aria-label')));
    ok(names.length === 3 && await p.locator('#board .hole').count() === 3, 'shape: 3 pieces, 3 holes ' + names);
    await clearSays(p);
    const wrong = names[0], other = names[1];
    await p.click('#pieces .piece[aria-label="' + wrong + '"]');
    await p.click('#board .hole[aria-label="' + other + '"]');
    ok((await said(p)).includes('これは ' + wrong) && await p.locator('#board .hole.filled').count() === 0, 'shape: wrong hole -> gently 「これは ' + wrong + '」, nothing placed');
    for (const nm of names) {
      await clearSays(p);
      await p.click('#pieces .piece[aria-label="' + nm + '"]:not(.placed)');
      await p.click('#board .hole[aria-label="' + nm + '"]');
      ok((await said(p)).some(t => t.startsWith('ぴったり！') && t.endsWith(nm + '！')), 'shape: ' + nm + ' fits -> ぴったり！');
    }
    ok(await until(async () => (await said(p)).includes('やったー！ ぜんぶ ぴったり！'), 3000) && (await big(p)) === 'やったー', 'shape: all placed -> やったー！ said and shown');
    ok(await until(async () => (await p.locator('#board .hole.filled').count()) === 0, 4000), 'shape: next round');
    await fin(p, 'shape');
  });

  T('train', async br => {   // でんしゃ: いろを 3 つ つなぐ → しゅっぱつ → ぜんぶで さん
    const p = await newPage(br, VP, { deny: true });
    await openGame(p, 'train');
    await clearSays(p);
    for (let i = 0; i < 3; i++) await p.locator('#tcols .tcb').nth(i).click();
    const s = await said(p);
    ok(s.length === 3 && s[2].endsWith('さん') && await p.locator('#train .tcar').count() === 3, 'train: 3 cars coupled, counted aloud ' + JSON.stringify(s));
    await clearSays(p);
    await p.click('#gobtn');
    ok((await said(p)).includes('しゅっぱつ しんこう！') && (await big(p)).includes('しんこう'), 'train: しゅっぱつ しんこう！');
    ok(await until(async () => (await said(p)).includes('ぜんぶで さん！'), 6000) && (await big(p)) === '3', 'train: runs out and back, ぜんぶで さん！');
    ok(await until(async () => (await p.locator('#train .tcar').count()) === 0, 4000), 'train: ready for the next train');
    await p.screenshot({ path: SP + '/train.png' });
    await fin(p, 'train');
  });

  T('nurie', async br => {   // ぬりえ: いろを えらんで 3 か所 ぬる → つぎの え
    const p = await newPage(br, VP, { deny: true });
    await openGame(p, 'nurie');
    const nm = await p.locator('#nu-name').textContent();
    const regs = await p.evaluate(() => [...document.querySelectorAll('#nu-svg .rg')].map(r => { const b = r.getBoundingClientRect(); return { cx: b.left + b.width / 2, cy: b.top + b.height / 2 }; }));
    ok(nm === 'おさかな' && regs.length === 6, 'nurie: ' + nm + ' with ' + regs.length + ' regions');
    for (let i = 0; i < 3; i++) {
      await p.click('#nu-pal .sw:nth-child(' + (i + 2) + ')');
      const before = await p.evaluate(i => document.querySelectorAll('#nu-svg .rg')[i].getAttribute('fill'), i);
      await p.mouse.click(regs[i].cx, regs[i].cy);
      ok(await p.evaluate(([i, b]) => document.querySelectorAll('#nu-svg .rg')[i].getAttribute('fill') !== b, [i, before]), 'nurie: region ' + i + ' painted');
    }
    await p.screenshot({ path: SP + '/nurie.png' });
    await p.click('#nu-next');
    ok((await p.locator('#nu-name').textContent()) !== nm, 'nurie: ▶ shows the next picture');
    await fin(p, 'nurie');
  });

  T('aiueo', async br => {   // あいうえお: ひょう（そ → そふとくりーむ）→ かきじゅん ＋ なぞる → 123（3 → さん）
    const p = await newPage(br, VP, { deny: true });
    await openGame(p, 'aiueo');
    const t = () => p.evaluate(() => window.__ai._t());
    ok(await until(async () => (await t()).kaki, 4000), 'aiueo: stroke data loaded lazily');
    ok(await p.locator('.ai-b').count() === 46 && (await t()).strokes === 3, 'aiueo: 46 kana cells, あ has 3 strokes');
    await clearSays(p);
    await p.click('.ai-b >> text="そ"', { force: true });
    ok(await until(async () => (await p.locator('#ai-w').textContent()) === 'そふとくりーむ', 2000) && (await p.locator('.ai-b.on').count()) === 1, 'aiueo: そ -> そふとくりーむ');
    ok((await said(p)).some(x => /そふとくりーむ/.test(x)), 'aiueo: the word is spoken');
    await p.click('.ai-b >> text="あ"', { force: true });
    await p.click('#ai-tb', { force: true });
    ok((await t()).tracing && (await t()).anim === 'playing' && await p.evaluate(() => document.querySelectorAll('#ai-tl svg > g:first-child path').length) === 3, 'aiueo: なぞる -> stroke-order animation plays (3 strokes)');
    ok(await until(async () => (await t()).anim === 'done', 12000), 'aiueo: animation reaches done');
    await clearSays(p);
    const cb = await p.locator('#ai-cv').boundingBox();
    await p.mouse.move(cb.x + cb.width * 0.4, cb.y + cb.height * 0.3); await p.mouse.down(); await p.mouse.move(cb.x + cb.width * 0.5, cb.y + cb.height * 0.6, { steps: 4 }); await p.mouse.up();
    await p.click('#ai-done', { force: true });
    ok((await said(p)).some(x => /^じょうず！/.test(x)), 'aiueo: できた -> じょうず！ ' + JSON.stringify(await said(p)));
    await p.click('#ai-back', { force: true });
    await p.click('#ai-mode .ai-m[data-m="num"]', { force: true });
    await clearSays(p);
    await p.click('.ai-nb >> text="3"', { force: true });
    ok(await until(async () => (await p.locator('#ai-w').textContent()) === 'さん' && await p.locator('#ai-e .ai-g span').count() === 3, 2000) && (await said(p)).some(x => /さん/.test(x)), 'aiueo: 123 mode, 3 -> さん with 3 items');
    await p.screenshot({ path: SP + '/aiueo.png' });
    await fin(p, 'aiueo');
  });

  T('abc', async br => {   // ABC: ピースを えらぶ（えいごで よむ）→ あなに はめる → Apple! → 4 つで つぎの 4 もじ
    const p = await newPage(br, VP, { deny: true });
    await openGame(p, 'abc');
    ok(await p.locator('.abc-hole').count() === 4 && await p.locator('.abc-pc').count() === 4, 'abc: 4 holes + 4 pieces (A-D)');
    await clearSays(p);
    await p.click('.abc-pc[data-l="A"]', { force: true });
    let s = await says(p);
    ok(s.length === 1 && s[0].t === 'A.' && s[0].lang === 'en-US', 'abc: tapping a piece says its letter in English ' + JSON.stringify(s.map(x => x.t)));
    await clearSays(p);
    await p.click('.abc-hole[data-l="A"]'); await p.waitForSelector('.abc-hole[data-l="A"].filled');
    ok(await until(async () => (await said(p)).includes('Apple!'), 2000) && /^apple$/i.test((await big(p)).trim()), 'abc: A fits -> Apple! said and shown');
    await p.click('.abc-pc[data-l="B"]:not(.placed)', { force: true }); await p.click('.abc-hole[data-l="B"]'); await p.waitForSelector('.abc-hole[data-l="B"].filled');
    for (const l of ['C', 'D']) { await p.click('.abc-pc[data-l="' + l + '"]:not(.placed)', { force: true }); await p.click('.abc-hole[data-l="' + l + '"]'); }   // さいごの 2 こは つづけて（まえは 2 ラウンド すすんだ）
    ok(await until(async () => (await p.locator('.abc-hole[data-l="E"]').count()) === 1, 6000), 'abc: all four placed -> the next four letters (E-H)');
    await sleep(4500);
    ok(await p.locator('.abc-hole[data-l="E"]').count() === 1 && await p.locator('.abc-hole[data-l="I"]').count() === 0, 'abc: placing the last two quickly advances only one round (still E-H)');
    await p.screenshot({ path: SP + '/abc.png' });
    await fin(p, 'abc');
  });

  T('clock', async br => {   // とけい: ドラッグで 7→15 じ → ボタン 19 じ（よる）→ 13 じの チャイム（1 かい）
    const p = await newPage(br, VP, { deny: true });
    await openGame(p, 'clock');
    const hour = async () => +(await p.getAttribute('#ck-face', 'data-hour'));
    const g = await p.evaluate(() => { const r = document.querySelector('#ck-face').getBoundingClientRect(); return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, R: r.width / 2 }; });
    const pt = (ang, k) => ({ x: g.cx + Math.sin(ang * Math.PI / 180) * g.R * k, y: g.cy - Math.cos(ang * Math.PI / 180) * g.R * k });
    ok(await hour() === 7, 'clock: starts at 7');
    await clearSays(p);
    let a = 210; const p0 = pt(a, 0.55); await p.mouse.move(p0.x, p0.y); await p.mouse.down();
    while (a !== 90) { a = (a + 15) % 360; const q = pt(a, 0.55); await p.mouse.move(q.x, q.y); }
    await p.mouse.up();
    ok(await until(async () => (await said(p)).includes('さんじ！ おやつの じかん！'), 3000) && await hour() === 15, 'clock: dragging the hand 7 -> 3 reads 「さんじ！ おやつの じかん！」 (15h)');
    ok((await p.locator('#ck-line').textContent()) === 'さんじ おやつの じかん' && /🍪🧃/.test(await p.locator('#ck-emo').textContent()), 'clock: the card shows the scene');
    await p.screenshot({ path: SP + '/clock.png' });
    await clearSays(p);
    await p.click('.ck-b[data-h="19"]');
    ok(await until(async () => (await hour()) === 19 && (await said(p)).includes('しちじ！ おふろの じかん！'), 4000), 'clock: 🛁 button -> 19h reads おふろの じかん');
    ok(await p.evaluate(() => document.querySelector('#stage-clock').classList.contains('night')) && await p.locator('.ck-b[data-h="19"]').evaluate(b => b.classList.contains('on')), 'clock: night sky, pressed button marked');
    await p.click('.ck-b[data-h="13"]');
    ok(await until(async () => (await hour()) === 13, 4000), 'clock: 😴 -> 13h');
    await clearSays(p);
    const b0 = await p.evaluate(() => window.__bong);
    await p.mouse.click(g.cx, g.cy);
    ok(await until(async () => (await said(p)).join() === 'いち,いちじ！', 5000), 'clock: hub tap chimes once, counted aloud, then いちじ！ ' + JSON.stringify(await said(p)));
    ok(await p.evaluate(() => window.__bong) - b0 === 1, 'clock: one bong tone');
    await fin(p, 'clock');
  });

  T('yubi', async br => {   // ゆびのおうち: 5 ほん たたく → みんなで こんにちは → ぐー・ぱー → なまえを かえる
    const p = await newPage(br, VP, { deny: true });
    let dialogs = 0; p.on('dialog', d => { dialogs++; d.dismiss(); });
    const ctr = async sel => { const b = await p.locator(sel).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
    const tapFace = async i => { const [x, y] = await ctr('#y-svg .y-face[data-i="' + i + '"]'); await p.mouse.click(x, y); };
    await openGame(p, 'yubi');
    ok(await p.locator('#y-svg .y-face').count() === 5 && await p.locator('#y-svg .y-lab').count() === 5 && await noHs(p), 'yubi: 5 fingers with faces and names');
    const EXP = ['おやゆびは パパ！', 'ひとさしゆびは ママ！', 'なかゆびは おにいさん！', 'くすりゆびは おねえさん！', 'こゆびは あかちゃん！'];
    for (let i = 0; i < 5; i++) {
      await clearSays(p); await tapFace(i);
      ok((await said(p))[0] === EXP[i], 'yubi: finger ' + i + ' says "' + EXP[i] + '"');
    }
    await p.screenshot({ path: SP + '/yubi.png' });
    ok(await until(async () => (await said(p)).includes('みんなで こんにちは！'), 4000) && (await big(p)).includes('こんにちは'), 'yubi: all five tapped -> みんなで こんにちは！');
    await clearSays(p);
    const [px, py] = await ctr('#y-palm');
    await p.mouse.click(px, py);
    ok(await until(async () => await p.getAttribute('#stage-yubi', 'data-fist') === '1' && (await said(p)).includes('ぐー！ みんな かくれた！'), 2500), 'yubi: palm tap -> ぐー, fingers hide');
    await clearSays(p); await tapFace(1);
    ok(await until(async () => await p.getAttribute('#stage-yubi', 'data-fist') === '0' && (await said(p)).includes('ぱー！ みんな いた！'), 2500), 'yubi: tapping during ぐー -> ぱー');
    // おとなの せってい: なまえを かえる → ゆびが よぶ
    await p.click('#homebtn');
    await holdOpen(p, 1600);
    await p.locator('#fam-name-0').scrollIntoViewIfNeeded();
    ok(await p.locator('#fam-rows .famrow').count() === 5, 'yubi settings: 5 family rows');
    await p.fill('#fam-name-0', 'じいじ');
    await p.click('#setx');
    await openGame(p, 'yubi');
    await clearSays(p); await tapFace(0);
    ok((await said(p))[0] === 'おやゆびは じいじ！' && await p.evaluate(() => document.querySelector('#y-svg .y-f[data-i="0"] .y-nm').textContent) === 'じいじ', 'yubi: renamed finger speaks and shows じいじ');
    ok((await p.evaluate(() => JSON.parse(localStorage.getItem('ponpon.family.v1'))))[0].name === 'じいじ' && dialogs === 0, 'yubi: saved in ponpon.family.v1, no dialogs');
    await fin(p, 'yubi');
  });

  T('sticker', async br => {   // シールちょう: ドラッグで はる → たっぷで はる → ほぞん → シーンを かえる → 🧽
    const p = await newPage(br, VP, { deny: true });
    const cnt = () => p.evaluate(() => document.querySelectorAll('#stk-layer .stk.placed').length);
    const cc = b => [b.x + b.width / 2, b.y + b.height / 2];
    const dragTo = async (from, to) => { await p.mouse.move(from[0], from[1]); await p.mouse.down(); await p.mouse.move(to[0], to[1], { steps: 6 }); await p.mouse.up(); };
    await openGame(p, 'sticker');
    ok(await p.locator('.stk-cell').count() === 12 && await p.locator('.stk-tab').count() === 4 && await cnt() === 0, 'sticker: 4 scenes, 12 stickers on the sheet, board empty');
    const B = await p.locator('#stk-board').boundingBox(), bc = cc(B);
    await clearSays(p);
    await dragTo(cc(await p.locator('.stk-cell:nth-child(1)').boundingBox()), [bc[0] - 60, bc[1] - 80]);
    ok(await until(async () => (await cnt()) === 1, 2000) && (await said(p)).includes('おさかな！') && (await big(p)) === 'おさかな', 'sticker: dragging a sticker onto the board sticks it and says おさかな');
    ok(await until(async () => (await p.locator('.stk-cell.empty').count()) === 0, 2500), 'sticker: the sheet refills');
    await clearSays(p);
    await p.mouse.click(...cc(await p.locator('.stk-cell:nth-child(2)').boundingBox()));
    ok(await p.locator('.stk-cell.held').count() === 1, 'sticker: tapping a sticker holds it');
    await p.mouse.click(bc[0] + 60, bc[1] + 80);
    ok(await until(async () => (await cnt()) === 2, 2000) && (await said(p)).includes('たこ！'), 'sticker: tapping the board sticks it (たこ！)');
    await p.screenshot({ path: SP + '/sticker.png' });
    const st = await p.evaluate(() => JSON.parse(localStorage.getItem('ponpon.stickers.v1')));
    ok(st.umi.length === 2 && st.umi.every(o => o.x >= 0 && o.x <= 1 && o.y >= 0 && o.y <= 1), 'sticker: saved per scene in ponpon.stickers.v1');
    await p.click('.stk-tab[data-k="mori"]');
    ok(await cnt() === 0 && (await p.locator('.stk-cell').first().getAttribute('aria-label')) === 'くま', 'sticker: another scene has its own board and sheet');
    await p.click('.stk-tab[data-k="umi"]');
    ok(await cnt() === 2, 'sticker: the first scene still has its 2');
    await p.click('#clear');
    ok(await until(async () => (await cnt()) === 0, 3000), 'sticker: 🧽 empties the scene');
    await fin(p, 'sticker');
  });

  /* ころころボール: 傾きセンサーは ニセの devicemotion を 流して うごかす（iOS ふうの きょか → もどる → ボールが あなに はいる） */
  T('koro', async br => {
    const KO = p => p.evaluate(() => window.__ko && ({ mode: __ko.mode, n: __ko.balls.length, round: __ko.round, base: !!__ko.base, bs: !!__ko.bs }));
    const init = `(function(){ window.__koPin = true; window.__perm = 0; DeviceMotionEvent.requestPermission = function(){ window.__perm++; return Promise.resolve('granted'); }; })();`;
    const feed = (p, x, y, z) => p.evaluate(([x, y, z]) => { clearInterval(window.__fi); window.__fi = setInterval(() => { const e = new Event('devicemotion'); e.accelerationIncludingGravity = { x, y, z }; window.dispatchEvent(e); }, 16); }, [x, y, z]);
    const p = await newPage(br, VP, { deny: true, init });
    await openGame(p, 'koro');
    ok(await p.locator('#ko-start').isVisible() && (await p.locator('#ko-start').textContent()).trim() === '▶ はじめる' && (await p.evaluate(() => window.__perm)) === 0, 'koro: iOS-style ▶ はじめる, permission not asked before the tap');
    ok((await KO(p)).mode === 'wait' && (await KO(p)).n === 1, 'koro: waiting with 1 ball');
    await p.click('#ko-start');
    ok((await p.evaluate(() => window.__perm)) === 1 && await p.locator('#ko-start').isHidden() && await p.evaluate(() => window.__lsn.devicemotion) === 1, 'koro: tap asks permission once, listens to devicemotion');
    const LV = [0.8, 1.5, 9.5];   // 水平に もった ときの センサー値
    await feed(p, ...LV);
    ok(await until(async () => { const k = await KO(p); return k.mode === 'sensor' && k.base && !k.bs; }, 3000), 'koro: baseline taken (sensor mode)');
    await p.screenshot({ path: SP + '/koro.png' });
    await clearSays(p);
    await feed(p, LV[0] - 0.12 * 9.81, LV[1] + 0.12 * 9.81, LV[2]);   // みぎ した へ かたむける
    ok(await until(async () => (await said(p)).some(t => /の あなに はいった！/.test(t)), 12000, 40), 'koro: tilting rolls the ball into a hole -> 「…の あなに はいった！」 ' + JSON.stringify(await said(p)));
    ok((await p.evaluate(() => window.__vib)) >= 1 && (await p.evaluate(() => (window.__kn || []).length)) >= 1, 'koro: vibrate + wall knocks fired');
    ok(await until(async () => (await said(p)).includes('いち！ ぜんぶ はいった！'), 5000) && await p.locator('#fx-koro span').count() > 0, 'koro: round end counts aloud, confetti');
    ok(await until(async () => { const k = await KO(p); return k.round === 2 && k.n === 2; }, 4000), 'koro: the next round adds a ball');
    await p.click('#homebtn');
    ok(await p.evaluate(() => window.__lsn.devicemotion) === 0 && await p.evaluate(() => window.__ko.noEvT) === 0, 'koro: leave removes the sensor listeners and timer');
    await fin(p, 'koro');
  });

  T('drive', async br => {   // ドライブ: ハンドルを まわす → けしきが うごく → クラクション → ボタン 8 つ
    const p = await newPage(br, VP, { deny: true });
    const D = () => p.evaluate(() => ({ ang: window.__dr.ang, cam: window.__dr.cam, on: window.__dr.on }));
    const cnt = s => p.locator(s).count();
    const btn = l => p.click('.dr-b[aria-label="' + l + '"]');
    const lastSay = async () => { const s = await said(p); return s.length ? s[s.length - 1] : ''; };
    const tx = id => p.evaluate(id => { const m = /translateX\((-?[\d.]+)px\)/.exec(document.querySelector(id).style.transform); return m ? parseFloat(m[1]) : NaN; }, id);
    await openGame(p, 'drive');
    ok(await p.locator('.dr-b').count() === 8 && await cnt('.dr-road .dash') === 8 && await noHs(p), 'drive: 8 buttons, road dashes, no hscroll');
    const wb = await p.locator('#dr-wheel').boundingBox(), cx = wb.x + wb.width / 2, cy = wb.y + wb.height / 2, R = wb.width * 0.4;
    const at = deg => [cx + R * Math.cos(deg * Math.PI / 180), cy + R * Math.sin(deg * Math.PI / 180)];
    const near0 = await tx('#dr-l-near'), far0 = await tx('#dr-l-far');
    await p.mouse.move(...at(-90)); await p.mouse.down();
    for (let a = -90; a <= -10; a += 10) await p.mouse.move(...at(a));
    ok(await until(async () => (await D()).ang > 60, 2000), 'drive: dragging the wheel clockwise turns it');
    const near1 = await tx('#dr-l-near'), far1 = await tx('#dr-l-far');
    ok((await D()).cam > 0 && near1 < near0 - 1 && Math.abs(near1 - near0) > Math.abs(far1 - far0), 'drive: the scenery slides left, near faster than far (parallax)');
    await p.mouse.up();
    await clearSays(p);
    await p.click('#dr-horn');
    ok((await lastSay()) === 'ぷっぷー' && (await big(p)) === 'ぷっぷー', 'drive: horn says ぷっぷー and shows it');
    await p.screenshot({ path: SP + '/drive.png' });
    for (const [lab, w] of [['とり', 'とり！'], ['くるま', 'くるま！'], ['よる', 'よる！'], ['ライト', 'ライト！'], ['あめ', 'あめ！'], ['あさ', 'あさ！'], ['どうぶつ', null], ['おんがく', 'るんるん']]) {
      await clearSays(p); await btn(lab);
      const s = await lastSay();
      ok(w ? s === w : /^[぀-ゟ]+！?$/.test(s), 'drive: ' + lab + ' says "' + s + '"');
      if (lab === 'とり') ok(await until(async () => (await cnt('#dr-fxv .dr-bird')) >= 3, 2500), 'drive: birds fly');
      if (lab === 'くるま') ok(await until(async () => (await cnt('#dr-fxv .dr-car')) === 1, 2500), 'drive: a car comes');
      if (lab === 'よる') ok(await until(() => p.evaluate(() => document.querySelector('#dr-view').classList.contains('night')), 2500), 'drive: night falls');
      if (lab === 'ライト') ok(await p.locator('#dr-beam.on').count() === 1, 'drive: headlights on');
      if (lab === 'あめ') ok(await until(async () => (await cnt('#dr-rain.on')) === 1 && (await cnt('.dr-wiper.go')) === 2, 2000), 'drive: rain and wipers');
      if (lab === 'あさ') ok(await until(() => p.evaluate(() => !document.querySelector('#dr-view').classList.contains('night')), 2500), 'drive: morning again');
      if (lab === 'どうぶつ') ok(await until(async () => (await cnt('#dr-fxv .dr-animal')) === 1, 2000), 'drive: an animal by the road');
      if (lab === 'おんがく') ok(await until(async () => (await cnt('#dr-fxv .dr-note')) >= 3, 3000), 'drive: notes float');
    }
    await p.click('#homebtn');
    const fa = await p.evaluate(() => window.__drFrames); await sleep(200);
    ok((await p.evaluate(() => window.__drFrames)) === fa && !(await D()).on, 'drive: leave stops the loop');
    await fin(p, 'drive');
  });

  T('piano', async br => {   // ピアノ: けんばんを おす（ひかる・おんめい）→ くろけん → おんがく → オクターブ
    const p = await newPage(br, VP, { deny: true, init: 'window.__fq = []; (function(){ const sv = AudioParam.prototype.setValueAtTime; AudioParam.prototype.setValueAtTime = function(v, t){ window.__fq.push(v); return sv.call(this, v, t); }; })();' });
    const on = () => p.evaluate(() => document.querySelectorAll('.pn-k.on').length);
    const kb = i => p.locator('.pn-k').nth(i).boundingBox();
    await openGame(p, 'piano');
    ok(await p.locator('.pn-k.w').count() === 8 && await p.locator('.pn-k.b').count() === 5, 'piano: 8 white + 5 black keys');
    const names = ['ど', 'れ', 'み', 'ふぁ', 'そ', 'ら', 'し', 'ど'];
    let b = await kb(3);
    await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await p.mouse.down();
    ok(await until(async () => (await p.locator('.pn-k').nth(3).evaluate(e => e.classList.contains('on'))) && (await big(p)) === 'ふぁ', 1500) && await p.locator('#fx-piano span').count() >= 1, 'piano: a pressed key lights up, shows ふぁ, ♪ floats');
    await p.mouse.up();
    ok(await until(async () => (await on()) === 0, 2000), 'piano: released');
    for (let i = 0; i < 8; i++) { b = await kb(i); await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2); if ((await big(p)) !== names[i]) { ok(false, 'piano: key ' + i + ' shows ' + names[i]); } }
    b = await kb(9);
    await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await p.mouse.down();
    ok(await p.locator('.pn-k').nth(9).evaluate(e => e.classList.contains('on')), 'piano: a black key can be pressed');
    await p.mouse.up();
    await p.screenshot({ path: SP + '/piano.png' });
    await p.click('#pn-song');
    ok(await until(async () => (await p.locator('#pn-song').getAttribute('aria-label')) === 'とめる' && (await on()) >= 1, 2500), 'piano: おんがく plays, a key lights, button becomes とめる');
    await p.click('#pn-song');
    ok(await until(async () => (await p.locator('#pn-song').getAttribute('aria-label')) === 'きらきらぼし' && (await on()) === 0, 2000), 'piano: tapping again stops');
    const lastF = async () => (await p.evaluate(() => window.__fq.slice())).filter(v => v > 100 && v < 2200);
    await p.evaluate(() => { window.__fq.length = 0; }); b = await kb(0); await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    const f0 = (await lastF())[0];
    await p.click('#pn-up');
    await p.evaluate(() => { window.__fq.length = 0; }); await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    const f1 = (await lastF())[0];
    ok(await p.getAttribute('#stage-piano', 'data-oct') === '1' && Math.abs(f1 / f0 - 2) < 0.02, 'piano: ↑ octave doubles the pitch of a hand-played key (' + f0 + ' -> ' + f1 + ')');
    await fin(p, 'piano');
  });

  T('pinball', async br => {   // ピンボール: フリッパー（ひだり・みぎ）→ ボールを うつ → カップに はいる → ごほうび
    const p = await newPage(br, VP, { deny: true });
    const PB = () => p.evaluate(() => { const q = window.__pb; return { mode: q.mode, y: q.ball.y, ry: q.rest.y, fl: q.fl.map(f => ({ a: f.a, want: f.want, rest: f.rest })), kinds: q.cups.map(c => c.kind), fx: document.querySelector('#fx-pinball').children.length }; });
    await openGame(p, 'pinball');
    const s0 = await PB();
    ok(s0.mode === 'ready' && s0.kinds.length === 5 && await p.locator('#pb-launch').isVisible(), 'pinball: ball waits, 5 cups');
    const sb = await p.locator('#stage-pinball').boundingBox(), fy = sb.y + sb.height * 0.7, lx = sb.x + sb.width * 0.25, rx = sb.x + sb.width * 0.75;
    await p.mouse.move(lx, fy); await p.mouse.down();
    ok(await until(async () => { const f = (await PB()).fl; return f[0].want && !f[1].want && f[0].a < f[0].rest - 0.7; }, 1500), 'pinball: the left half raises only the left flipper');
    await p.mouse.up();
    await p.mouse.move(rx, fy); await p.mouse.down();
    ok(await until(async () => { const f = (await PB()).fl; return f[1].want && !f[0].want; }, 1500), 'pinball: the right half raises only the right flipper');
    await p.mouse.up();
    await p.click('#pb-launch', { force: true });
    ok((await PB()).mode === 'plunge' || (await PB()).mode === 'fly', 'pinball: tapping the ball pulls the plunger');
    ok(await until(async () => (await PB()).mode === 'fly' && (await PB()).y < s0.ry - 100, 2500), 'pinball: the ball shoots up the lane');
    await clearSays(p);
    // 実時間では かかるので、ゲームの 時間を すすめる（ボールは かならず どれかの カップに はいる）
    await p.evaluate(() => { const q = window.__pb; let t = 0; while ((q.mode === 'plunge' || q.mode === 'fly') && t < 90) { q.step(1 / 60); t += 1 / 60; } });
    const st = await PB(), w = await big(p);
    ok(st.mode === 'cheer' && st.fx >= 1 && w.length > 0 && (await said(p)).includes(w + '！'), 'pinball: ball landed in a cup -> ' + w + ' (cheer, effects, spoken)');
    await p.screenshot({ path: SP + '/pinball.png' });
    ok(await until(async () => (await PB()).mode === 'ready', 6000), 'pinball: the ball returns to the lower right, ready again');
    await p.click('#homebtn');
    const f0 = await p.evaluate(() => window.__pbFrames); await sleep(200);
    ok((await p.evaluate(() => window.__pbFrames)) === f0, 'pinball: leave stops the loop');
    await fin(p, 'pinball');
  });

  T('neko', async br => {   // ねこさがし: 3 びき みつける（みーつけた！）→ ぜんぶ みつけた！ → つぎの ラウンド（べつの へや）
    const p = await newPage(br, VP, { deny: true, speed: 3 });
    const cats = () => p.evaluate(() => [...document.querySelectorAll('[data-neko-cat]')].map(e => { const r = e.getBoundingClientRect(); return { i: +e.dataset.nekoCat, hide: e.dataset.nekoHide, found: e.dataset.found === '1', w: r.width, h: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2 }; }));
    const faces = () => p.locator('.nk-face.on').count();
    const scene = () => p.getAttribute('#stage-neko', 'data-neko-scene');
    await openGame(p, 'neko');
    await p.evaluate(async () => { for (let k = 0; k < 40; k++) { if ([...document.images].every(i => i.complete)) break; await new Promise(r => setTimeout(r, 25)); } });
    let cs = await cats();
    const n = await p.locator('.nk-g').count();
    ok(cs.length === 3 && n >= 12 && n <= 16 && await scene() === 'room' && cs.every(c => c.w >= 79.5 && c.h >= 79.5), 'neko: round 1 is the room, ' + n + ' props, 3 cats with >= 80px taps');
    await p.screenshot({ path: SP + '/neko.png' });
    await clearSays(p);
    await p.mouse.click(cs[0].cx, cs[0].cy);
    ok(await until(async () => (await faces()) === 1, 2000) && (await said(p)).includes('みーつけた！') && (await big(p)) === 'みーつけた', 'neko: tapping a cat -> みーつけた！, a face fills in');
    ok(await until(async () => (await p.locator('[data-nk-cat-el="' + cs[0].i + '"]').count()) === 0, 3000), 'neko: the found cat jumps to its face slot and leaves the room');
    await p.mouse.click(cs[1].cx, cs[1].cy);
    ok(await until(async () => (await faces()) === 2, 2000), 'neko: 2 found');
    await clearSays(p);
    await p.mouse.click(cs[2].cx, cs[2].cy);
    ok(await until(async () => (await said(p)).includes('ぜんぶ みつけた！'), 3000) && /ぜんぶ/.test(await big(p)), 'neko: all three -> ぜんぶ みつけた！');
    ok(await until(async () => (await faces()) === 0 && (await scene()) === 'park' && (await cats()).length === 3, 9000), 'neko: next round in the park, fresh cats');
    await fin(p, 'neko');
  });

  /* ボイスチェンジャー: ニセの マイク（oscillator）。声を えらぶ → はなす → 1 かい だけ さいせい → また きく → えらんだ 声で もう 1 かい */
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
  const AU = p => p.evaluate(() => { const v = window.__vc; return { auto: v.auto, state: v.state, ph: v.ph, voice: v.voice, last: v.last, plays: v.plays, live: v.live, count: v.au ? v.au.count : -1, tr: window.__fm ? window.__fm.tracks.filter(t => t.readyState === 'live').length : -1, msg: document.querySelector('#vc-msg').textContent }; });
  T('voice', async br => {
    const p = await newPage(br, { width: 360, height: 740 }, { voices: JAV, init: FAKEMIC + ASMOCK });
    await p.evaluate('window.__vcA.A.INTRO = 0.3;');   // はじめの よみあげ待ち（本番 2.5 秒）を縮める
    const pure = await p.evaluate(() => { const H = window.__vcA, s = H.vadNew(), ev = []; [[0.003, 0.5], [0.2, 1], [0.003, 1.5]].forEach(([r, sec]) => { for (let i = 0; i < Math.round(sec / 0.05); i++) { const e = H.vad(s, r, 0.05); if (e) ev.push(e); } }); return { n: window.__vcV.length, ev: ev.join() }; });
    ok(pure.n >= 16 && pure.n <= 20 && pure.ev === 'start,end', 'voice: ' + pure.n + ' voices; the detector turns speech into start,end');
    await tapTile(p, 'ボイスチェンジャー');
    ok(await p.locator('#vc-grid').isVisible() && (await p.locator('.vc-b').count()) >= 16 && await p.locator('#vc-ask').isHidden(), 'voice: the voice buttons are there straight away');
    ok(await until(async () => (await AU(p)).state === 'auto' && (await AU(p)).ph === 'listen', 3000), 'voice: the mic opens by itself, listening (きいてるよ)');
    ok((await said(p)).includes('ぼいすちぇんじゃー！') && (await AU(p)).msg === 'きいてるよ', 'voice: speaks the name, status きいてるよ');
    await p.click('.vc-b[data-voice="robot"]', { force: true });
    ok((await AU(p)).voice === 'robot' && (await AU(p)).plays === 0, 'voice: picking a voice first does not play anything');
    await p.evaluate(() => window.__fm.set(0.3));
    ok(await until(async () => (await AU(p)).ph === 'talk', 2000), 'voice: speech detected -> ためてる…');
    await sleep(300); await p.evaluate(() => window.__fm.set(0));
    ok(await until(async () => (await AU(p)).ph === 'play', 3000), 'voice: silence ends the utterance -> it plays back');
    const s = await AU(p);
    ok(s.last === 'robot' && s.plays === 1 && s.live >= 3 && s.msg === 'しゃべってるよ' && await p.locator('.vc-b.on[data-voice="robot"]').count() === 1, 'voice: played once in the robot voice, button glows');
    await p.screenshot({ path: SP + '/voice.png' });
    ok(await until(async () => (await AU(p)).ph === 'listen' && (await AU(p)).live === 0, 8000), 'voice: playback ends -> listening again');
    await p.click('.vc-b[data-voice="phone"]', { force: true });
    ok((await AU(p)).voice === 'phone' && (await AU(p)).plays === 1, 'voice: picking another voice only selects it');
    await sleep(600);
    await p.evaluate(() => window.__fm.set(0.3)); await sleep(500); await p.evaluate(() => window.__fm.set(0));
    ok(await until(async () => (await AU(p)).plays === 2, 4000) && (await AU(p)).last === 'phone', 'voice: the next utterance plays in the chosen voice');
    ok(await until(async () => (await AU(p)).ph === 'listen' && (await AU(p)).live === 0, 8000), 'voice: back to listening, nothing left playing');
    await p.click('#homebtn');
    const lv = await p.evaluate(() => ({ live: window.__fm.tracks.filter(t => t.readyState === 'live').length, st: window.__vc.state, as: window.__as[window.__as.length - 1] }));
    ok(lv.live === 0 && lv.st === 'idle' && lv.as === 'auto', 'voice: leave stops the mic and gives the audio session back ' + JSON.stringify(lv));
    await fin(p, 'voice');
  });

  T('nami', async br => {   // なみもよう: さわる → わっか → ぶつかって きらきら → ドラッグ → しばらくして ヒント
    const p = await newPage(br, { width: 360, height: 740 }, { deny: true });
    const NM = () => p.evaluate(() => { const q = window.__nm; return { on: q.on, raf: q.raf, rings: q.rings.length, parts: q.parts.length, hits: q.hits, frames: q.frames }; });
    await openGame(p, 'nami');
    ok(await until(async () => (await NM()).rings >= 1, 3000), 'nami: hint rings appear by themselves');
    const cv = await p.locator('#nm-cv').boundingBox();
    await p.mouse.click(cv.x + 150, cv.y + 300); await p.mouse.click(cv.x + 220, cv.y + 320);
    const n1 = await NM();
    ok(n1.rings >= 2 && await until(async () => (await NM()).hits >= 1 && (await NM()).parts >= 1, 2500), 'nami: two nearby taps -> rings cross and sparkles burst');
    ok(await p.evaluate(() => { const c = document.querySelector('#nm-cv'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 16) if (Math.abs(d[i] - d[0]) + Math.abs(d[i + 1] - d[1]) + Math.abs(d[i + 2] - d[2]) > 30) n++; return n > 200; }), 'nami: the canvas shows rings and particles');
    await p.mouse.move(cv.x + 40, cv.y + 500); await p.mouse.down();
    for (let i = 0; i < 12; i++) { await p.mouse.move(cv.x + 40 + i * 20, cv.y + 500 - i * 14); await sleep(30); }
    await p.mouse.up();
    const n2 = await NM();
    ok(n2.rings > 3 && n2.rings <= 14, 'nami: dragging leaves a trail of rings, capped (' + n2.rings + ')');
    await p.screenshot({ path: SP + '/nami.png' });
    await p.click('#homebtn');
    const fr = await NM(); await sleep(200);
    ok(!fr.on && fr.raf === 0 && fr.rings === 0 && (await NM()).frames === fr.frames, 'nami: leave stops the loop and clears the rings');
    await fin(p, 'nami');
  });

  T('mix', async br => {   // まぜまぜ: 2 つ いれる → かきまぜる → できもの（はっけん！）→ ほぞん ＋ いくつか くみあわせ
    const p = await newPage(br, { width: 360, height: 740 }, { deny: true });
    const MX = () => p.evaluate(() => ({ phase: __mx.phase, found: Object.keys(__mx.found).length, inPot: document.querySelector('#mx-in').children.length, cap: document.querySelector('#mx-cap').textContent, isNew: !document.querySelector('#mx-new').hidden, src: document.querySelector('#mx-res-img').getAttribute('src'), imgOk: document.querySelector('#mx-res-img').complete && document.querySelector('#mx-res-img').naturalWidth > 0 }));
    const tap = id => p.click('.mx-b[data-id="' + id + '"]');
    await openGame(p, 'mix');
    ok(await p.locator('.mx-b').count() === 6 && await p.evaluate(() => [...document.querySelectorAll('.mx-b img')].every(i => i.complete && i.naturalWidth > 0)) && (await p.locator('#mx-count').textContent()) === 'みつけた 0 / 21', 'mix: 6 ingredients with pictures, 0 / 21');
    await clearSays(p);
    await tap('hi');
    ok((await MX(p)).phase === 'one' && (await MX(p)).inPot === 1 && (await said(p)).includes('ひ'), 'mix: the first ingredient goes in the pot and is named');
    await tap('hi');
    ok(await until(async () => (await MX(p)).phase === 'result', 4000), 'mix: stirring -> result');
    let m = await MX(p);
    ok(m.cap === 'おひさま' && /assets\/mix\/ohisama\.webp$/.test(m.src) && m.imgOk && m.isNew && m.found === 1, 'mix: ひ + ひ = おひさま (new), picture shown ' + m.cap);
    ok((await big(p)) === 'おひさま' && (await said(p)).includes('おひさま！ はっけん！') && (await p.locator('#mx-count').textContent()) === 'みつけた 1 / 21', 'mix: spoken with はっけん！, shown big, counter 1 / 21');
    await p.screenshot({ path: SP + '/mix.png' });
    for (const [a, b, name] of [['hi', 'mizu', 'ゆげ'], ['tsuchi', 'tane', 'はな'], ['yuki', 'yuki', 'ゆきだるま']]) {
      await p.evaluate(() => { __mx.resAt = 0; });   // けっかを みせる 1.5 びょうを とばす
      await tap(a); await sleep(60); await tap(b);
      ok(await until(async () => (await MX(p)).phase === 'result' && (await MX(p)).cap === name, 4000), 'mix: ' + a + ' + ' + b + ' = ' + name);
    }
    ok((await MX(p)).found === 4 && (await p.evaluate(() => JSON.parse(localStorage.getItem('ponpon.mix.v1')).f.length)) === 4, 'mix: 4 discoveries saved to ponpon.mix.v1');
    await p.click('#homebtn');
    ok((await MX(p)).phase === 'idle' && (await MX(p)).inPot === 0, 'mix: leave clears the pot');
    await fin(p, 'mix');
  });

  T('suna', async br => {   // すなば: すな → みず → おそうじ（ぜんぶ ながれる）
    const p = await newPage(br, VP, { deny: true });
    const SN = () => p.evaluate(() => { const q = window.__sn; return { on: q.on, raf: q.raf, sand: q.sandN, water: q.waterN, ci: q.ci, drain: q.drain, parts: q.parts.length, floor: q.t ? q.t[(q.gh - 1) * q.gw + (q.gw >> 1)] : -1 }; });
    const hold = async (sel, ms) => { const b = await p.locator(sel).boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await p.mouse.down(); await sleep(ms); await p.mouse.up(); };
    await openGame(p, 'suna');
    let s = await SN();
    ok(s.on && s.raf > 0 && s.sand === 0 && s.water === 0 && s.ci === 0 && s.floor === 3, 'suna: starts as an empty box');
    await clearSays(p);
    const sb = await p.locator('#sn-sand').boundingBox();
    await p.mouse.move(sb.x + sb.width / 2, sb.y + sb.height / 2); await p.mouse.down();
    ok(await until(async () => { const q = await SN(); return q.sand + q.parts > 100; }, 4000), 'suna: holding すな pours sand');
    await sleep(500);
    await p.screenshot({ path: SP + '/suna.png' });
    await p.mouse.up();
    ok(await until(async () => (await SN()).ci === 1, 1000) && (await said(p)).length === 0, 'suna: releasing moves to the next colour, nothing spoken');
    await hold('#sn-water', 1500);
    ok(await until(async () => (await SN()).water > 100, 4000), 'suna: holding みず pours water');
    await sleep(800);
    await p.click('#sn-clean');
    ok(await until(async () => { const q = await SN(); return q.sand + q.water + q.parts === 0; }, 7000), 'suna: おそうじ opens the floor and everything pours out');
    ok(await until(async () => { const q = await SN(); return q.drain === 0 && q.floor === 3; }, 4000), 'suna: the floor closes again by itself');
    await p.click('#homebtn');
    const l1 = await SN();
    ok(!l1.on && l1.raf === 0 && l1.sand === 0, 'suna: leave stops the loop and clears the grains');
    await fin(p, 'suna');
  });

  T('kiru', async br => {   // とんとん: にんじんを 5 かい きる → 6 こ → できた！ → つぎの たべもの（きゅうり）
    const p = await newPage(br, VP, { deny: true });
    const KI = () => p.evaluate(() => { const k = window.__ki, l = k.lay; return { on: k.on, raf: k.raf, frames: k.frames, n: k.pieces.length, phase: k.phase, name: k.name, fi: k.fi, cuts: k.cuts, lay: l && { L: l.L, fx0: l.fx0, fy: l.fy } }; });
    const tapX = async (x, y) => { const b = await p.locator('#ki-cv').boundingBox(); await p.mouse.click(b.x + x, b.y + y); };
    await openGame(p, 'kiru');
    ok(await until(async () => (await KI()).phase === 'cut', 4000), 'kiru: the food slides in, then waits for cuts');
    let k = await KI(); const L = k.lay;
    ok(k.n === 1 && k.name === 'にんじん' && await until(async () => (await said(p)).includes('にんじん') && (await big(p)) === 'にんじん', 3000), 'kiru: にんじん, 1 piece, named aloud and shown big');
    await p.screenshot({ path: SP + '/kiru.png' });
    await clearSays(p);
    for (let i = 0; i < 5; i++) {
      await tapX(L.fx0 + [0.5, 0.25, 0.75, 0.12, 0.88][i] * L.L, L.fy);
      ok(await until(async () => (await KI()).n === i + 2, 1500), 'kiru: cut ' + (i + 1) + ' -> ' + (i + 2) + ' pieces');
    }
    ok((await said(p)).length === 0, 'kiru: no speech per cut (just とん！ sounds)');
    ok(await until(async () => (await said(p)).includes('できた！') && (await big(p)) === 'できた', 8000), 'kiru: できた！ spoken and shown');
    ok(await until(async () => { const q = await KI(); return q.fi === 1 && q.name === 'きゅうり' && q.n === 1; }, 8000) && await until(async () => (await said(p)).includes('きゅうり'), 3000), 'kiru: the next food (きゅうり) comes in');
    await p.click('#homebtn');
    const l1 = await KI();
    ok(!l1.on && l1.raf === 0 && l1.n === 0, 'kiru: leave stops the loop');
    await fin(p, 'kiru');
  });

  T('hami', async br => {   // はみがき: よごれた はを みがく（ごしごし）→ ぜんぶ ぴかぴか → できた！ → あたらしい ラウンド
    const p = await newPage(br, VP, { deny: true });
    const dirty = () => p.evaluate(() => document.querySelectorAll('#stage-hami .ha-tooth.dirty').length);
    await openGame(p, 'hami');
    ok(await until(async () => (await said(p)).includes('はみがき しよう！'), 2500), 'hami: says はみがき しよう！');
    const n0 = await dirty();
    ok(n0 >= 3 && n0 <= 5 && await p.locator('#stage-hami .ha-tooth').count() === 8, 'hami: 8 teeth, ' + n0 + ' dirty');
    await clearSays(p);
    await p.locator('#stage-hami .ha-tooth.clean').first().click();
    ok((await dirty()) === n0 && await p.locator('#fx-hami span').count() > 0, 'hami: a clean tooth just sparkles');
    await p.locator('#stage-hami .ha-tooth.dirty').first().click();
    ok(await until(async () => (await said(p)).includes('ごしごし') && (await big(p)) === 'ごしごし' && await p.locator('#ha-over .ha-brush').count() === 1, 1500), 'hami: scrubbing says ごしごし, a brush shows');
    await p.screenshot({ path: SP + '/hami.png' });
    ok(await until(async () => (await dirty()) === n0 - 1, 3500), 'hami: that tooth is clean');
    while ((await dirty()) > 0) {
      const t = p.locator('#stage-hami .ha-tooth.dirty:not([data-scrub="1"])');
      if (await t.count()) await t.first().click();
      await sleep(120);
    }
    ok(await until(async () => (await said(p)).includes('できた！') && (await big(p)) === 'できた', 5000), 'hami: all clean -> できた！');
    ok(await until(async () => (await dirty()) >= 3, 8000), 'hami: a fresh round with new dirt starts by itself');
    await fin(p, 'hami');
  });

  T('kaeru', async br => {   // かえる: かえるを たたく → ぴょん → はっぱを 1 しゅう → いっしゅう！
    const p = await newPage(br, VP, { deny: true });
    const idx = () => p.evaluate(() => window.__kr.idx), idle = () => p.evaluate(() => !window.__kr.busy);
    await openGame(p, 'kaeru');
    const N = await p.locator('#stage-kaeru .kr-pad').count();
    ok(N === 6 && await p.locator('#kr-sit').isVisible(), 'kaeru: 6 lily pads, the frog sits on the first');
    await clearSays(p);
    await p.locator('#kr-frog').click();
    ok(await until(async () => await p.locator('#kr-jmp').isVisible(), 1000), 'kaeru: the jump picture shows in flight');
    ok(await until(idle, 3000) && (await idx()) === 1 && (await said(p)).includes('ぴょん'), 'kaeru: lands on pad 2 and says ぴょん');
    await p.screenshot({ path: SP + '/kaeru.png' });
    for (let i = 1; i < N; i++) { await p.locator('#kr-frog').click(); ok(await until(idle, 3000), 'kaeru: jump ' + (i + 1) + ' done'); }
    ok((await idx()) === 0 && await until(async () => (await said(p)).includes('いっしゅう！') && (await big(p)).includes('いっしゅう'), 3000), 'kaeru: a full lap -> いっしゅう！');
    await p.click('#homebtn');
    const st = await p.evaluate(() => ({ on: window.__kr.on, tm: window.__kr.tm.length, an: window.__kr.anims.length }));
    ok(!st.on && st.tm === 0 && st.an === 0, 'kaeru: leave clears timers and animations');
    await fin(p, 'kaeru');
  });

  T('dokoka', async br => {   // どこかな: よく みてね → しゃったーが しまる → 「〇〇は どこかな？」→ まちがい（やさしい）→ あたり
    const p = await newPage(br, VP, { deny: true, speed: 3 });
    const S = () => p.evaluate(() => ({ phase: window.__dk.phase, t: window.__dk.target, open: window.__dk.doors.map(d => d.open), found: window.__dk.doors.map(d => d.found), r: window.__dk.doors.map(d => d.item && d.item.r) }));
    const door = async i => { const b = await p.locator('#stage-dokoka .dk-door').nth(i).boundingBox(); await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };
    await openGame(p, 'dokoka');
    const s0 = await S();
    ok(await p.locator('#stage-dokoka .dk-door').count() === 6 && s0.phase === 'look' && s0.open.every(Boolean), 'dokoka: 6 doors, all open for a look');
    ok(await until(async () => (await said(p)).includes('よく みてね'), 2500), 'dokoka: よく みてね');
    await p.screenshot({ path: SP + '/dokoka.png' });
    ok(await until(async () => (await S()).phase === 'ask', 9000), 'dokoka: the shutters close, then the question');
    const s1 = await S();
    ok(s1.open.every(x => !x) && (await said(p)).includes(s1.r[s1.t] + 'は どこかな？'), 'dokoka: asks 「' + s1.r[s1.t] + 'は どこかな？」');
    const w = [0, 1, 2, 3, 4, 5].find(i => i !== s1.t);
    await clearSays(p); await door(w);
    ok(await until(async () => (await said(p)).includes(s1.r[w] + ' だったね'), 2000), 'dokoka: a wrong door shows 「' + s1.r[w] + ' だったね」, no failure effect');
    ok(await until(async () => { const s = await S(); return s.phase === 'ask' && !s.open[w] && s.t === s1.t; }, 4000), 'dokoka: it closes again, same question');
    await clearSays(p); await door(s1.t);
    ok(await until(async () => (await said(p)).includes('あった！ ' + s1.r[s1.t]), 2000) && (await S()).open[s1.t], 'dokoka: the right door -> あった！ and stays open');
    ok(await until(async () => { const s = await S(); return s.phase === 'ask' && s.t !== s1.t; }, 5000), 'dokoka: the next question asks for another door');
    await p.click('#homebtn');
    const st = await p.evaluate(() => ({ on: window.__dk.on, tm: window.__dk.tm.length, an: window.__dk.anims.length }));
    ok(!st.on && st.tm === 0 && st.an === 0, 'dokoka: leave clears timers and animations');
    await fin(p, 'dokoka');
  });

  T('kao', async br => {   // かおスロット: 3 だんを じゅんに とめる → なまえを よむ → もういっかい → _seed で ぴったり
    const p = await newPage(br, VP, { deny: true });
    const NAMES = ['いぬ', 'ねこ', 'うさぎ', 'くま', 'ぶた', 'ぱんだ', 'らいおん', 'かえる', 'ろぼっと'];
    const T_ = () => p.evaluate(() => window.__kaoG._t());
    const tapBtn = async () => { const b = await p.locator('#ka-btn').boundingBox(); await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };
    const tapFace = async () => { const b = await p.locator('#ka-face').boundingBox(); await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };
    await openGame(p, 'kao');
    let t = await T_();
    ok(t.phase === 'spin' && t.spinning.every(Boolean) && await p.locator('#ka-face .ka-reel').count() === 3 && (await p.locator('#ka-bl').textContent()) === 'とめる', 'kao: 3 reels spin, the button says とめる');
    await p.screenshot({ path: SP + '/kao.png' });
    await tapBtn();
    ok((await T_()).next === 1 && !(await T_()).spinning[0], 'kao: tapping stops the top band first');
    ok(await until(async () => (await T_()).stopped[0] !== null, 3500), 'kao: the top band lands');
    await tapFace();
    ok(await until(async () => (await T_()).stopped[1] !== null, 3500), 'kao: tapping the face stops the middle band');
    await clearSays(p);
    await tapBtn();
    ok(await until(async () => (await T_()).phase === 'result', 4000), 'kao: the third stop ends the round');
    t = await T_();
    const exp = t.match ? NAMES[t.stopped[0]] + ' ぴったり' : t.stopped.map(i => NAMES[i]).join(' ');
    ok((await big(p)) === exp && (await said(p)).includes(exp + '！'), 'kao: 「' + exp + '」 spoken and shown big');
    ok(await until(async () => (await p.locator('#ka-bl').textContent()) === 'もういっかい', 3000), 'kao: the button becomes 🔄 もういっかい');
    await tapFace();
    t = await T_();
    ok(t.phase === 'spin' && t.spinning.every(Boolean), 'kao: tapping again restarts the reels');
    await p.evaluate(() => window.__kaoG._seed(() => 0)); await clearSays(p);
    for (let k = 0; k < 3; k++) { await tapBtn(); ok(await until(async () => { const x = await T_(); return x.stopped[k] !== null; }, 4000), 'kao: seeded stop ' + (k + 1)); }
    ok(await until(async () => (await T_()).phase === 'result', 4000), 'kao: seeded result');
    t = await T_();
    ok(t.match && (await big(p)) === NAMES[t.stopped[0]] + ' ぴったり' && (await said(p)).includes(NAMES[t.stopped[0]] + ' ぴったり！') && await p.locator('#fx-kao span').count() > 0, 'kao: three of a kind -> 「' + NAMES[t.stopped[0]] + ' ぴったり！」 with sparkles');
    await p.click('#homebtn');
    const st = await p.evaluate(() => { const k = window.__ka; return { on: k.on, tm: k.tm.length, an: k.anims.length, raf: k.raf }; });
    ok(!st.on && st.tm === 0 && st.an === 0 && st.raf === 0, 'kao: leave clears timers/rAF');
    await fin(p, 'kao');
  });

  /* へんしん: 前面カメラの かがみ。顔は ニセの ランドマーク（フェイクカメラには かおが ない）。モデルは file:// では よめないので 「かおなし」モードで あそべる */
  // 映像座標（0..1）の かお を ランドマークに して __hs._fake へ
  const HS_FAKE = (o) => { const a = Object.assign({ cx: 0.5, cy: 0.45, w: 0.22, h: 0.31, mouth: 0.02 }, o); const P = (x, y) => ({ x, y, z: 0 }); const lm = new Array(478).fill(null).map(() => P(a.cx, a.cy));
    lm[10] = P(a.cx, a.cy - a.h / 2); lm[152] = P(a.cx, a.cy + a.h / 2); lm[234] = P(a.cx - a.w / 2, a.cy); lm[454] = P(a.cx + a.w / 2, a.cy);
    lm[468] = P(a.cx - a.w * 0.2, a.cy - a.h * 0.1); lm[473] = P(a.cx + a.w * 0.2, a.cy - a.h * 0.1);
    lm[33] = lm[468]; lm[263] = lm[473]; lm[13] = P(a.cx, a.cy + a.h * 0.25 - a.mouth * a.h / 2); lm[14] = P(a.cx, a.cy + a.h * 0.25 + a.mouth * a.h / 2);
    lm[61] = P(a.cx - a.w * 0.19, a.cy + a.h * 0.25); lm[291] = P(a.cx + a.w * 0.19, a.cy + a.h * 0.25); return lm; };
  const HS_FAKE_SRC = HS_FAKE.toString();
  T('henshin', async br => {
    const p = await newPage(br, VP);
    const T_ = () => p.evaluate(() => window.__hs._t());
    const fake = o => p.evaluate(([src, o]) => { const f = eval('(' + src + ')'); window.__hs._fake(f(o || {})); }, [HS_FAKE_SRC, o]);
    const flat = s => s.replace(/[\s！]+/g, '');
    await p.evaluate(() => { navigator.mediaDevices.enumerateDevices = () => Promise.resolve([{ kind: 'videoinput', deviceId: 'a', label: '' }, { kind: 'videoinput', deviceId: 'b', label: '' }]); });
    await openGame(p, 'henshin');
    ok(await until(async () => { const t = await T_(); return t.gl && t.cam && t.frames > 5; }, 8000), 'henshin: WebGL mirror draws the camera');
    ok(await p.locator('#hs-gl').isVisible() && await p.locator('#hs-ov').isVisible() && await p.locator('#homebtn').isVisible(), 'henshin: canvas, overlay, 🏠');
    const bar = await p.evaluate(() => ['#hs-flip', '#hs-rand', '#hs-pick', '#hs-shot'].map(q => { const r = document.querySelector(q).getBoundingClientRect(); return r.width >= 80 && r.height >= 80 && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }));
    ok(bar.every(Boolean) && await noHs(p), 'henshin: 🔄 🎲 ✨ and the shutter, each >= 80px and on screen');
    ok(await p.locator('#hs-shot').isVisible() && await p.locator('#hs-thumb').isHidden() && (await T_()).photos === 0, 'henshin: shutter shown, no thumbnail before the first photo');
    let t = await T_();
    ok(t.item === 'eye' && !t.sheet, 'henshin: starts with おめめぷくー, sheet closed');
    await p.screenshot({ path: SP + '/henshin.png' });
    // さつえい: シャッター → しゃしんが 1 まい → サムネ → ひらく → とじる
    await p.click('#hs-shot');
    ok(await until(async () => (await T_()).photos === 1 && await p.locator('#hs-thumb img').count() === 1 && await p.locator('#hs-thumb').isVisible(), 4000), 'henshin: the shutter saves a photo and the thumbnail shows it');
    await p.click('#hs-thumb');
    ok(await until(async () => (await T_()).view && await p.locator('#hs-vimg').isVisible(), 1500) && await p.locator('#hs-vnext').isHidden() && await p.evaluate(() => { const i = document.querySelector('#hs-vimg'); return i.complete && i.naturalWidth > 100; }) && await p.evaluate(() => { const r = document.querySelector('#hs-vclose').getBoundingClientRect(); return r.width >= 80 && r.height >= 80 && r.right <= innerWidth && r.top >= 0; }), 'henshin: the thumbnail opens the viewer with the photo (no ◀ ▶ with one photo)');
    await p.click('#hs-vclose');
    ok(await until(async () => !(await T_()).view, 1500) && await p.locator('#hs-pick').isVisible(), 'henshin: ✖ closes the viewer');
    // えらぶ: ボトムシートに 22 こ。えらんでも シートは あいたまま
    await p.click('#hs-pick');
    ok(await until(async () => (await T_()).sheet, 1500) && await p.locator('#hs-list .hs-b').count() === 22 && await p.locator('#hs-pick').isHidden(), 'henshin: ✨ opens the sheet with 22 tiles');
    await clearSays(p);
    await p.click('.hs-b[data-id="hat2"]');
    t = await T_();
    ok(t.item === 'hat2' && t.hat === 2 && t.sheet && (await said(p)).length === 1 && flat((await said(p))[0]) === flat(await big(p)) && await p.locator('.hs-b.on').count() === 1, 'henshin: choosing a hat says its name and shows it, the sheet stays open');
    await p.click('#hs-close');
    ok(await until(async () => !(await T_()).sheet, 1500) && await p.locator('#hs-pick').isVisible() && (await T_()).item === 'hat2', 'henshin: ✖ closes the sheet, the item is kept');
    // かおを みつけたら ぼうし・おめんが かおに つく
    await p.evaluate(() => window.__hs._lm(2));
    await fake({ cx: 0.5, cy: 0.45 });
    ok(await until(async () => (await T_()).hasFace && (await T_()).vis > 0.98, 2500), 'henshin: a detected face fades the effect in');
    await p.click('#hs-pick'); await p.click('.hs-b[data-id="omen3"]'); await p.click('#hs-close');
    ok(await until(async () => { const q = await T_(); return q.mode === 6 && q.omen === 3 && q.omenRect && q.omenRect.w > 20; }, 3000), 'henshin: a mask (くまさん) is drawn on the face');
    t = await T_();
    const em = [(t.P.e1x + t.P.e2x) / 2, (t.P.e1y + t.P.e2y) / 2];
    ok(Math.hypot(t.omenRect.cx - em[0], t.omenRect.cy - em[1]) < 6 && t.omenRect.w > 2 * t.P.rx, 'henshin: the mask eyes sit on the face eyes and cover the face');
    await p.screenshot({ path: SP + '/henshin-mask.png' });
    // 🎲 ランダム: ちがうものに なって なまえを よむ
    const before = (await T_()).item;
    await clearSays(p); await p.click('#hs-rand');
    ok((await T_()).item !== before && (await said(p)).length === 1, 'henshin: 🎲 picks another item and says it');
    // 🔄 うしろ ↔ まえ（きりかえに しっぱいしても おだやかに）
    ok(await p.locator('#hs-flip').isVisible(), 'henshin: 🔄 shown with two cameras');
    await p.click('#hs-flip');
    ok(await until(async () => { const q = await T_(); return q.cam && q.facing === 'environment'; }, 4000) && (await p.locator('#hs-flip .lab').textContent()) === 'まえ' && await p.locator('#hs-msg').isHidden(), 'henshin: 🔄 switches to the back camera, label becomes まえ');
    await p.click('#homebtn');
    ok(await until(async () => (await T_()).tracks === 0, 2000) && await p.evaluate(() => document.querySelector('#hs-video').srcObject) === null, 'henshin: leave stops the camera');
    // ほぞん: がめんを よみこみなおしても しゃしんは IndexedDB から もどる
    await p.waitForTimeout(300);
    await p.reload();
    await openGame(p, 'henshin');
    ok(await until(async () => (await T_()).photos === 1, 4000), 'henshin: the photo survives a reload (loaded from IndexedDB)');
    await p.click('#homebtn');
    // おとなの せってい: しゃしんの くわ（サムネ 1 まい・ぜんぶ ほぞん・ぜんぶ けす は 2 かい）
    await holdOpen(p, 1600);
    ok(await until(async () => await p.locator('#setsheet').isVisible() && await p.locator('#ph-grid button').count() === 1, 3000) && (await p.locator('#ph-count').textContent()).includes('1') && (await p.locator('#ph-keep').textContent()).length > 5, 'henshin: settings lists the photo');
    await p.locator('#ph-del').scrollIntoViewIfNeeded(); await p.click('#ph-del');
    ok(await p.locator('#ph-grid button').count() === 1 && await p.locator('#ph-del').evaluate(e => e.classList.contains('armed')), 'henshin: ぜんぶ けす needs a second tap');
    await p.click('#ph-del');
    ok(await p.locator('#ph-grid button').count() === 0 && await p.locator('#ph-del').isHidden(), 'henshin: the second tap deletes all');
    await fin(p, 'henshin');
  });

  T('tsumiki', async br => {   // つみき（3D）: ライブラリを よむ → つみあげ → タップで たまを うつ → くずれる → 🔄 つみなおす（つぎの かたち）
    const p = await newPage(br, VP, { deny: true });
    const T_ = () => p.evaluate(() => window.__ts._t());
    await openGame(p, 'tsumiki');
    ok(await until(async () => { const t = await T_(); return t.ready && !t.rebuilding; }, 30000), 'tsumiki: three.js + cannon-es loaded, stack built ' + JSON.stringify(await T_()));
    let t = await T_();
    ok(t.blocks >= 30 && t.blocks <= 50 && t.layout === 0 && t.canvas && t.down === 0, 'tsumiki: ' + t.blocks + ' blocks, first layout, nothing down');
    const pts = await p.evaluate(() => [[-2.5, 0, 0], [2.5, 0, 0], [-2.5, 5.8, 0], [2.5, 5.8, 0]].map(q => window.__ts._screen(q[0], q[1], q[2])));
    ok(pts.every(q => q.x >= 0 && q.x <= VP.width && q.y >= 0 && q.y <= VP.height) && await noHs(p), 'tsumiki: the whole stack is in view, no hscroll');
    await clearSays(p);
    const ctr = await p.evaluate(() => window.__ts._screen(0, 2.4, 0));
    await p.mouse.click(ctr.x, ctr.y);
    ok(await until(async () => (await T_()).balls >= 1, 3000), 'tsumiki: a tap fires a ball');
    ok(await until(async () => (await T_()).down > 0, 20000), 'tsumiki: the ball knocks blocks down');
    await p.screenshot({ path: SP + '/tsumiki.png' });
    ok(!(await said(p)).some(x => x !== 'つみき！'), 'tsumiki: no voice during play (sound effects only)');
    await p.click('#ts-redo');
    ok(await until(async () => { const q = await T_(); return !q.rebuilding && q.down === 0 && q.balls === 0 && q.layout === 1; }, 15000), 'tsumiki: 🔄 rebuilds as the next layout');
    await p.click('#homebtn');
    t = await T_();
    ok(!t.rafActive && !t.canvas && await p.locator('#ts-cv').count() === 0, 'tsumiki: leave stops the loop and removes the canvas');
    await fin(p, 'tsumiki');
  });

  T('horu', async br => {   // ほりほり（3D）: こすって いきものを さがす → 3 びき → 🔄 もういちど
    const p = await newPage(br, VP, { deny: true });
    const T_ = () => p.evaluate(() => window.__hr._t());
    await openGame(p, 'horu');
    ok(await until(async () => (await T_()).ready, 30000), 'horu: three.js loaded, scene ready');
    let t = await T_();
    ok(t.canvas && t.rafActive && t.total === 3 && t.found === 0 && t.roundN === 1 && new Set(t.creatures.map(c => c.kind)).size === 3 && await p.locator('.hr-slot').count() === 3, 'horu: 3 hidden creatures, 3 ？ slots, round 1');
    const sc0 = await p.evaluate(() => window.__hr._screen(0, 1, 0)), v0 = t.vol;
    await p.mouse.move(sc0.x - 50, sc0.y); await p.mouse.down(); await p.mouse.move(sc0.x + 50, sc0.y + 6, { steps: 10 }); await p.mouse.up();
    ok(await until(async () => { const q = await T_(); return q.min < 0.9 && Math.abs(q.vol - v0) / v0 < 0.05; }, 2500), 'horu: dragging digs the sand and the volume is kept');
    // いきものの うえを こする
    const c = (await T_()).creatures[0];
    const s = await p.evaluate(([x, z]) => window.__hr._screen(x, 1, z), [c.x, c.z]), s2 = await p.evaluate(([x, z]) => window.__hr._screen(x + 1, 1, z), [c.x, c.z]), pw = Math.hypot(s2.x - s.x, s2.y - s.y), hl = pw * 0.9;
    let n = 0;
    for (; n < 8; n++) {
      const dy = [0, -0.2, 0.2, -0.1, 0.1, 0, -0.3, 0.3][n] * pw, dir = n % 2 ? -1 : 1;
      await p.mouse.move(s.x - hl * dir, s.y + dy); await p.mouse.down(); await p.mouse.move(s.x + hl * dir, s.y + dy, { steps: 10 }); await p.mouse.up();
      if (await until(async () => (await T_()).creatures[0].found, 500)) break;
    }
    ok((await T_()).creatures[0].found && await p.locator('.hr-slot.got').count() === 1, 'horu: rubbing over a creature finds it (' + (n + 1) + ' strokes), the tray shows it');
    await p.screenshot({ path: SP + '/horu.png' });
    for (let i = 1; i < 3; i++) await p.evaluate(i => window.__hr._reveal(i), i);
    ok(await until(async () => (await T_()).done, 5000), 'horu: all 3 found');
    ok(await until(async () => (await T_()).redo, 5000) && await p.locator('#hr-redo').isVisible(), 'horu: 🔄 appears');
    ok((await p.locator('.hr-slot.got').allTextContents()).every(x => /🐢|🦀|🐤|🐟|🐞|🐌/.test(x)) && !(await said(p)).some(x => x !== 'ほりほり！'), 'horu: tray shows the 3, no voice in the game');
    await p.click('#hr-redo');
    ok(await until(async () => { const q = await T_(); return !q.rb && q.roundN === 2 && q.found === 0 && q.min > 0.85; }, 8000), 'horu: round 2, the sand is back');
    await p.click('#homebtn');
    t = await T_();
    ok(!t.rafActive && !t.canvas && await p.locator('#hr-cv').count() === 0, 'horu: leave stops the loop and removes the canvas');
    await fin(p, 'horu');
  });

  /* カルタ */
  const KRU46 = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん'.split('');
  const kruInit = (set, save) => `(function(){try{if(sessionStorage.getItem('__ks'))return;sessionStorage.setItem('__ks','1');${set ? `localStorage.setItem('ponpon.settings.v1',${JSON.stringify(JSON.stringify(set))});` : ''}${save ? `localStorage.setItem('ponpon.karuta.v1',${JSON.stringify(JSON.stringify(save))});` : ''}}catch(e){}})();`;
  T('karuta', async br => {
    const kT = p => p.evaluate(() => window.__kru._t());
    const kTap = async (p, id) => { const b = await p.locator('.kru-card[data-id="' + id + '"]').boundingBox(); await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };
    const gi = p => p.evaluate(() => [...document.querySelectorAll('#kru-girl .kru-gi')].filter(e => getComputedStyle(e).display !== 'none').map(e => e.className.replace('kru-gi gi-', '')).join());
    const p = await newPage(br, VP, { deny: true, init: kruInit(null, null) });
    await tapTile(p, 'カルタ');
    ok(await p.locator('#stage-karuta').isVisible() && (await said(p)).includes('かるた！'), 'karuta: opens, says かるた！');
    ok(await until(async () => (await kT(p)).phase === 'read', 6000), 'karuta: 6 cards dealt, then she reads');
    let t = await kT(p);
    ok(t.slots.filter(Boolean).length === 6 && t.deck === 40 && t.cur === 'あ' && t.slots.slice().sort().join('') === 'あいうえおか'.split('').sort().join('') && t.order === 'aiueo', 'karuta: あいうえお order, first 6 cards, reads あ first');
    ok((await said(p)).includes('あ。 あり の あ！') && await until(async () => /^(normal|talk)$/.test(await gi(p)), 3000), 'karuta: 「あ。 あり の あ！」, the girl is the picture');
    ok(await until(async () => (await kT(p)).face === 'normal', 3000), 'karuta: reading ended (the speech end fired) -> she rests');
    await p.screenshot({ path: SP + '/karuta.png' });
    // ちがう ふだ: ✕ と ちがうよ（ただしい ふだが ひかる）
    const other = t.slots.find(id => id && id !== t.cur);
    await clearSays(p); await kTap(p, other);
    ok(await until(async () => { const w = await kT(p); return w.mark === 'x' && w.glow === t.cur && w.taken === 0; }, 1500) && (await said(p)).includes('ちがうよ'), 'karuta: a wrong card -> ✕ and ちがうよ, the right card glows');
    ok(await until(async () => { const x = await kT(p); return x.phase === 'read' && x.mark === null && x.cur === t.cur; }, 4000), 'karuta: she reads the same card again');
    // ただしい ふだ: ◯ せいかい！
    await p.evaluate(() => window.__kru._fast(true));
    await clearSays(p); await kTap(p, t.cur);
    ok(await until(async () => { const w = await kT(p); return w.taken === 1 && !w.slots.includes(t.cur) && (await said(p)).includes('せいかい！') && (await p.locator('#kru-n').textContent()) === '1'; }, 2500), 'karuta: the right card is taken -> せいかい！, score 1');
    // あいうえお じゅんに 4 まい → ちゅうだん・さいかい
    for (let i = 1; i < 4; i++) {
      const x = await kruWait(p, kT, i); await kTap(p, x.cur);
    }
    ok(await until(async () => { const x = await kT(p); return x.phase === 'read' && x.taken === 4 && x.cur === 'お' && x.slots.filter(Boolean).length === 6 && x.deck === 36; }, 4000), 'karuta: after 4 taken the table is refilled to 6 (deck 36), next = お');
    const slots = JSON.stringify((await kT(p)).slots);
    await p.click('#homebtn');
    await tapTile(p, 'カルタ');
    ok(await until(async () => (await kT(p)).phase === 'read', 3000) && JSON.stringify((await kT(p)).slots) === slots && (await kT(p)).taken === 4, 'karuta: leaving and coming back resumes the same game');
    ok((await p.evaluate(() => JSON.parse(localStorage.getItem('ponpon.karuta.v1')))).slots.join() === (await kT(p)).slots.join(), 'karuta: saved in ponpon.karuta.v1');
    await p.click('#homebtn');
    ok(await p.locator('.kru-card').count() === 0 && await p.locator('#home').isVisible(), 'karuta: leave clears the table');
    await fin(p, 'karuta');
    // おわりまで: ほぞんを おわりの ちかくに して 40 まいめの ほめことば ・ ぜんぶ とる ・ あそぶ（はじめから）
    const left = ['あ', 'い', 'う', 'え', 'お', 'か'], deck = ['き'], rest = KRU46.filter(c => !left.concat(deck).includes(c));
    const p2 = await newPage(br, VP, { deny: true, init: kruInit(null, { v: 1, deck, slots: left, cur: 'あ', taken: 39, order: 'aiueo' }) });
    await tapTile(p2, 'カルタ');
    ok(await until(async () => (await kT(p2)).phase === 'read', 4000) && (await kT(p2)).taken === 39, 'karuta: resumes near the end (39 taken)');
    await p2.evaluate(() => window.__kru._fast(true));
    let guard = 0;
    while (guard++ < 20) {
      const x = await until(async () => { const y = await kT(p2); return (y.phase === 'read' || y.phase === 'done') && y; }, 5000);
      if (!x || x.phase === 'done') break;
      await kTap(p2, x.cur);
      await until(async () => (await kT(p2)).taken > x.taken, 3000);
    }
    t = await kT(p2);
    ok((await said(p2)).includes('せいかい！ よんじゅうまい とれたね！ すごい！') && !(await said(p2)).some(x => x.includes('よんじゅうろく')), 'karuta: 40 taken -> counts and praises (よんじゅうまい)');
    ok(t.phase === 'done' && t.taken === 46 && t.face === 'happy' && await p2.locator('.kru-cf').count() > 0, 'karuta: all 46 taken -> done, confetti');
    ok(await until(async () => (await kT(p2)).deckShown && (await kT(p2)).ready, 4000) && await p2.locator('#kru-play').isVisible(), 'karuta: the deck stack and the big あそぶ button appear');
    ok((await said(p2)).includes('また あそぼうね！'), 'karuta: say また あそぼうね！');
    await p2.mouse.click(40, 500);
    ok(await until(async () => { const x = await kT(p2); return x.taken === 0 && x.deck === 40 && x.phase !== 'done'; }, 3000), 'karuta: tapping anywhere starts a new game');
    await p2.screenshot({ path: SP + '/karuta-done.png' });
    await fin(p2, 'karuta (end)');
  });
  async function kruWait(p, kT, taken) { return until(async () => { const x = await kT(p); return x.phase === 'read' && x.taken === taken && x; }, 4000); }
  /* ---------- 共通: ホーム・せってい・もどる・きろく・こえ ---------- */
  const hseed = ({ set, stats, hide }) => `(function(){try{if(sessionStorage.getItem('__hs'))return;sessionStorage.setItem('__hs','1');
    ${set ? `localStorage.setItem('ponpon.settings.v1',${JSON.stringify(JSON.stringify(set))});` : ''}
    ${hide ? `localStorage.setItem('ponpon.home.v1',${JSON.stringify(typeof hide === 'string' ? hide : JSON.stringify({ v: 1, hide }))});` : ''}
    ${stats ? `(function(){var P=function(n){return(n<10?'0':'')+n},K=function(a){var d=new Date();d.setDate(d.getDate()-a);return d.getFullYear()+'-'+P(d.getMonth()+1)+'-'+P(d.getDate())};var S=${JSON.stringify(stats)},days={};Object.keys(S).forEach(function(a){days[K(+a)]={g:S[a],h:[],ss:1,hm:1}});localStorage.setItem('ponpon.stats.v1',JSON.stringify({v:1,since:K(30),old:{},days:days}))})();` : ''}
  }catch(e){}})();`;
  const STATS0 = { 0: { dokoka: { n: 9, s: 100 }, kaeru: { n: 7, s: 50 }, henshin: { n: 5, s: 30 }, paint: { n: 3, s: 10 }, sky: { n: 3, s: 10 }, zoo: { n: 3, s: 5 } }, 20: { mix: { n: 50, s: 900 } } };
  const RANK0 = ['どこかな', 'かえる', 'へんしん', 'ふうせん', 'おえかき', 'どうぶつ'];
  const labsOf = (p, sel) => p.evaluate(sel => [...document.querySelectorAll(sel)].map(t => t.getAttribute('aria-label')), sel);
  const SAME = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
  const homeShown = p => p.evaluate(() => !document.querySelector('#home').hidden);
  const noHScroll = p => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.body.scrollWidth <= innerWidth);

  // home: 4 つの かたち（ページ・スクロール・あわあわ・おもちゃばこ）が ならんで、あそびが ひらく。ホームに だす あそび（かくす）
  T('home', async br => {
    // --- ページ ---
    let p = await newPage(br, VP, { deny: true });
    ok(await p.locator('.hm-page').count() === NPAGES && SAME(await labsOf(p, '.hm-page .tile'), HLABS), 'home page: ' + NPAGES + ' pages, all ' + HLABS.length + ' tiles in HORDER');
    ok(await p.locator('#hm-prev').isHidden() && await p.locator('#hm-next').isVisible(), 'home page: first page has only ▶');
    const sizes = await p.evaluate(() => [...document.querySelectorAll('.hm-page:not([hidden]) .tile')].map(t => { const r = t.getBoundingClientRect(); return Math.min(r.width, r.height); }));
    ok(sizes.length === 9 && sizes.every(s => s >= 80) && await noHScroll(p), 'home page: 9 tiles per page, each >= 80px, no overflow');
    await p.click('#hm-next');
    ok(await until(async () => await p.locator('#hm-p1').isVisible() && await p.locator('#hm-p0').isHidden(), 2000) && await p.locator('#hm-prev').isVisible(), 'home page: ▶ goes to page 2');
    await p.click('.hm-page:not([hidden]) .tile[aria-label="とけい"]');
    await p.waitForSelector('#stage-clock', { state: 'visible' });
    ok(!(await homeShown(p)) && await p.locator('#homebtn').isVisible(), 'home page: a tile opens its game');
    await p.click('#homebtn');
    ok(await homeShown(p) && await p.locator('#hm-p1').isVisible(), 'home page: coming back lands on the same page');
    await p.screenshot({ path: SP + '/home.png' });
    await fin(p, 'home page');
    // --- スクロール（⭐ の おびは よくあそぶ上位 3）---
    p = await newPage(br, VP, { deny: true, init: hseed({ set: { home: 'scroll' }, stats: STATS0 }) });
    ok(await p.locator('.hl-scroll').count() === 1 && await p.locator('#hm-area').isHidden(), 'home scroll: scroll layout shown');
    ok(SAME(await labsOf(p, '.hl-fav .tile'), RANK0.slice(0, 3)), 'home scroll: ⭐ band = top 3 in rank order ' + (await labsOf(p, '.hl-fav .tile')).join());
    ok(SAME(await labsOf(p, '.hl-all .tile'), HLABS), 'home scroll: all tiles still in HORDER');
    await p.click('.hl-all .tile[aria-label="ふうせん"]');
    await p.waitForSelector('#stage-sky', { state: 'visible' });
    await p.click('#homebtn');
    ok(await homeShown(p) && await p.locator('.hl-scroll').count() === 1, 'home scroll: a tile opens a game and back works');
    await fin(p, 'home scroll');
    // --- あわあわ（よくあそぶが 中心）---
    p = await newPage(br, VP, { deny: true, init: hseed({ set: { home: 'bubble' }, stats: STATS0 }) });
    const bl = await labsOf(p, '.hb .tile');
    ok(await p.locator('.hb').count() === 1 && bl.length === HLABS.length && SAME(bl.slice().sort(), HLABS.slice().sort()), 'home bubble: all ' + HLABS.length + ' bubbles');
    ok(SAME(bl.slice(0, 6), RANK0), 'home bubble: ranked games come first (the center)');
    const c0 = await p.evaluate(() => { const r = document.querySelector('.hb .tile').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }; });
    ok(c0.w >= 119 && await noHScroll(p), 'home bubble: the center bubble is the biggest (' + Math.round(c0.w) + 'px)');
    await p.mouse.click(c0.x, c0.y);
    await p.waitForSelector('#stage-dokoka', { state: 'visible' });
    ok(!(await homeShown(p)), 'home bubble: tapping the center bubble opens it (どこかな)');
    await p.click('#homebtn');
    ok(await homeShown(p), 'home bubble: back home');
    await fin(p, 'home bubble');
    // --- おもちゃばこ（6こ ＋ 🎁）---
    p = await newPage(br, VP, { deny: true, init: hseed({ set: { home: 'box' }, stats: STATS0 }) });
    const s0 = await labsOf(p, '.tb .tile');
    ok(s0.length === 6 && new Set(s0).size === 6 && await p.locator('.tb-gift').isVisible(), 'home box: 6 different games and the 🎁 button');
    await clearSays(p);
    await p.click('.tb-gift');
    ok(await until(async () => { const s1 = await labsOf(p, '.tb .tile'); return s1.length === 6 && !s1.some(l => s0.includes(l)); }, 3000), 'home box: 🎁 swaps in 6 new games');
    ok((await said(p)).includes('なにかな？'), 'home box: 🎁 says なにかな？');
    const s1 = await labsOf(p, '.tb .tile');
    await p.click('.tb .tile:nth-child(2)');
    ok(!(await homeShown(p)), 'home box: a tile opens a game');
    await p.click('#homebtn');
    ok(SAME(await labsOf(p, '.tb .tile'), s1), 'home box: the same 6 after coming back');
    await fin(p, 'home box');
    // --- ホームに だす あそび（かくす）---
    p = await newPage(br, VP, { deny: true });
    const stored = () => p.evaluate(() => localStorage.getItem('ponpon.home.v1'));
    ok(await stored() === null, 'home hide: nothing stored by default');
    await holdOpen(p, 1600);
    ok((await p.locator('.setbody .seg[data-k="home"] button').allTextContents()).join() === 'ページ,スクロール,あわあわ,おもちゃばこ', 'home hide: ホームの かたち has the 4 choices');
    ok(await p.locator('#hh-grid .hh-card').count() === HLABS.length + 2, 'home hide: a card for every game (and the 2 pad games)');
    await p.click('#hh-grid .hh-card[data-id="sky"]');
    ok(await p.locator('#hh-grid .hh-card[data-id="sky"]').getAttribute('aria-pressed') === 'false' && !(await labsOf(p, '.hm-page .tile')).includes('ふうせん'), 'home hide: tapping a card hides the game from the home');
    ok(await stored() === JSON.stringify({ v: 1, hide: ['sky'] }), 'home hide: stored ' + await stored());
    await p.click('.seg[data-k="home"] button[data-v="box"]');
    ok(await until(async () => (await labsOf(p, '.tb .tile')).length === 6, 2000) && !(await labsOf(p, '.tb .tile')).includes('ふうせん'), 'home hide: hidden games stay hidden in the other shapes');
    await p.click('#hh-all');
    ok(await stored() === JSON.stringify({ v: 1, hide: [] }) && await p.locator('#hh-grid .hh-card[aria-pressed="true"]').count() === HLABS.length + 2, 'home hide: ぜんぶ だす shows everything again');
    await p.click('#setx');
    await p.reload(); await sleep(300);
    ok((await p.evaluate(() => JSON.parse(localStorage.getItem('ponpon.settings.v1')))).home === 'box' && await p.locator('.tb .tile').count() === 6, 'home hide: the chosen shape persists after reload');
    await fin(p, 'home hide');
  });

  // settings: ⚙️ を 長押し → おとなゲート → せってい。ひらく・とじる・ほぞん
  T('settings', async br => {
    const p = await newPage(br, VP, { deny: true });
    await holdOpen(p, 300);
    ok(await p.locator('#setsheet').isHidden() && await p.locator('#gate').isHidden(), 'settings: a short hold opens nothing');
    // ゲート: まちがいは とじる、せいかいで ひらく
    const hold = async () => { const b = await p.locator('#setbtn').boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await p.mouse.down(); await sleep(1600); await p.mouse.up(); await p.waitForSelector('#gate', { state: 'visible' }); await sleep(450); };
    const ans = async () => { const m = /(\d+) \+ (\d+)/.exec(await p.locator('#gate-q').textContent()); return String(+m[1] + +m[2]); };
    const key = d => p.locator('#gate-pad button[data-k="' + d + '"]').dispatchEvent('pointerdown');
    await hold();
    const gi = await p.evaluate(() => [...document.querySelectorAll('#gate-pad button')].map(b => { const r = b.getBoundingClientRect(); return Math.min(r.width, r.height); }));
    ok(/^\d\d \+ \d = \?$/.test(await p.locator('#gate-q').textContent()) && gi.length === 10 && gi.every(s => s >= 80), 'settings: gate asks a 2-digit sum with 10 keys >= 80px');
    const a = await ans(); await key((+a[0] + 1) % 10);
    ok(await until(async () => await p.locator('#gate').isHidden(), 1500) && await p.locator('#setsheet').isHidden(), 'settings: a wrong digit closes the gate');
    await hold(); const a2 = await ans(); await key(a2[0]); await key(a2[1]);
    ok(await until(async () => await p.locator('#setsheet').isVisible(), 2000) && await p.locator('#gate').isHidden(), 'settings: the right answer opens settings');
    const sb = await p.locator('#setsheet').boundingBox();
    ok(sb.x === 0 && sb.y === 0 && sb.width === 390 && sb.height === 844 && (await p.locator('#setx').boundingBox()).width >= 56, 'settings: full-screen sheet with a big ✖');
    const pressed = k => p.evaluate(k => [...document.querySelectorAll('.seg[data-k="' + k + '"] button')].filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.v).join(), k);
    const seg = (k, v) => p.click('.seg[data-k="' + k + '"] button[data-v="' + v + '"]');
    ok(await pressed('sound') === '1' && await pressed('voice') === '1' && await pressed('camPos') === 'top', 'settings: defaults');
    await seg('sound', '0'); await seg('voice', '0'); await seg('camPos', 'right'); await seg('abcAll', '1'); await seg('clockNow', '1');
    await p.evaluate(() => { const t = document.querySelector('#thr'); t.value = '5'; t.dispatchEvent(new Event('input', { bubbles: true })); });
    ok(await pressed('sound') === '0' && await pressed('camPos') === 'right' && await p.locator('#thr-val').textContent() === '5', 'settings: toggles and the sensitivity slider react');
    const stored = await p.evaluate(() => localStorage.getItem('ponpon.settings.v1'));
    ok(stored && !/sound|voice/.test(stored) && /right/.test(stored), 'settings: saved to ponpon.settings.v1 without sound/voice');
    await p.screenshot({ path: SP + '/settings.png' });
    await p.click('#setx');
    ok(await p.locator('#setsheet').isHidden(), 'settings: ✖ closes');
    await p.reload(); await sleep(300);
    await holdOpen(p, 1600);
    ok(await until(async () => await p.locator('#setsheet').isVisible(), 2000) && await pressed('sound') === '1' && await pressed('voice') === '1', 'settings: sound and voice are back on after reload');
    ok(await pressed('camPos') === 'right' && await pressed('abcAll') === '1' && await pressed('clockNow') === '1' && await p.locator('#thr').inputValue() === '5', 'settings: the other choices persist');
    await seg('voice', '0'); await p.click('#setx');
    await openGame(p, 'abc');
    ok(await p.locator('.abc-hole').count() === 26, 'settings: ABC all-letters setting gives 26 holes');
    await p.click('#homebtn'); await clearSays(p);
    await tapTile(p, 'ふうせん');
    ok((await says(p)).length === 0, 'settings: voice off -> nothing spoken');
    await fin(p, 'settings');
  });

  T('padpon', async br => {   // ボタンぽん: ボタンを おす → かたちが ぽん（ボタンごとに おなじ いろ）・がめんを タップしても ぽん
    const p = await newPage(br, VP, { deny: true, init: padInit(true) });
    await openGame(p, 'padpon');
    const t = () => p.evaluate(() => window.__pp._t());
    ok(await until(async () => (await t()).raf, 1500) && !(await t()).hint, 'padpon: opens, loop running, no hint while a pad is connected');
    const col = () => p.evaluate(() => { const g = document.querySelector('.pp-shape:last-child g'); return g ? g.getAttribute('fill') : ''; });
    const press = async i => { const n = (await t()).pops; await p.evaluate(i => window.__padBtn(i, true), i); const r = await until(async () => (await t()).pops > n, 1500); await p.evaluate(i => window.__padBtn(i, false), i); return r; };
    ok(await press(0) && (await t()).last === 0 && await p.locator('.pp-shape').count() === 1, 'padpon: button 0 pops a shape');
    const c0 = await col(); const sz = await p.locator('.pp-shape').first().boundingBox();
    ok(sz.width >= 90 && /^#/.test(c0), 'padpon: the shape is big (' + Math.round(sz.width) + 'px) ' + c0);
    ok(await press(3) && (await t()).last === 3 && (await col()) !== c0, 'padpon: button 3 pops a different colour (' + await col() + ')');
    const n = (await t()).pops;
    await p.mouse.click(195, 500);
    ok(await until(async () => (await t()).pops === n + 1, 1500), 'padpon: tapping the screen pops too');
    for (let i = 0; i < 14; i++) { await p.evaluate(i => window.__padBtn(i % 17, true), i); await sleep(30); await p.evaluate(i => window.__padBtn(i % 17, false), i); }
    ok((await t()).live <= 12, 'padpon: at most 12 shapes on screen (' + (await t()).live + ')');
    await p.screenshot({ path: SP + '/padpon.png' });
    await p.evaluate(() => window.__padSet(false));
    ok(await until(async () => (await t()).hint, 1500), 'padpon: soft hint appears when the pad goes away');
    await p.click('#homebtn');
    ok(await until(async () => !(await t()).raf, 1000) && await p.locator('.pp-shape').count() === 0, 'padpon: leaving stops the loop and clears shapes');
    await fin(p, 'padpon');
  });

  T('padwalk', async br => {   // おさんぽ: スティックで いぬが あるく → くだものを あつめる → ぜんぶで つぎの ラウンド。ボタンで ジャンプ
    const p = await newPage(br, VP, { deny: true, init: padInit(true), speed: 4 });
    await openGame(p, 'padwalk');
    const t = () => p.evaluate(() => window.__pw._t());
    const axes = (x, y) => p.evaluate(([x, y]) => { window.__pad.axes = [x, y, 0, 0]; }, [x, y]);
    let t0 = await t();
    ok(t0.round === 1 && t0.fruits === 5 && t0.got === 0 && t0.raf && !t0.hint && await p.locator('#pw-tray span').count() === 5, 'padwalk: round 1 with 5 fruits and a 5-slot tray');
    await axes(1, 0);
    ok(await until(async () => (await t()).x > t0.x + 40, 3000), 'padwalk: stick right walks right');
    await axes(0, 0);
    const t1 = await t(); await sleep(150);
    ok(Math.abs((await t()).x - t1.x) < 2, 'padwalk: stick released stops');
    await p.evaluate(([x, y]) => window.__pw._place([[x - 90, y], [x - 140, y]]), [t1.x, t1.y]);
    await axes(-1, 0);
    ok(await until(async () => (await t()).got >= 1, 3000), 'padwalk: touching a fruit collects it');
    ok(await until(async () => await p.locator('#pw-tray span.on').count() >= 1, 2000), 'padwalk: the fruit lands in the tray');
    ok(await until(async () => (await t()).round === 2, 4000) && (await t()).fruits === 5 && (await t()).got === 0, 'padwalk: all collected -> celebration -> a new round with 5 fruits');
    await axes(0, 0);
    const hop = await p.evaluate(async () => { window.__padBtn(2, true); await new Promise(r => setTimeout(r, 60)); const h = window.__pw._t().hop; window.__padBtn(2, false); return h; });
    ok(hop, 'padwalk: a button press makes the dog hop');
    // さわって うごかす（コントローラーが なくても あそべる）
    const sb = await p.locator('#stage-padwalk').boundingBox(), t2 = await t();
    await p.mouse.move(sb.x + Math.min(sb.width - 30, t2.x + 120), sb.y + t2.y); await p.mouse.down();
    ok(await until(async () => Math.abs((await t()).x - t2.x) > 30, 3000), 'padwalk: dragging a finger walks the dog toward it');
    await p.mouse.up();
    await p.screenshot({ path: SP + '/padwalk.png' });
    await p.click('#homebtn');
    ok(await until(async () => !(await t()).raf, 1000), 'padwalk: leaving stops the loop');
    await fin(p, 'padwalk');
  });

  T('tvcall', async br => {   // テレビでんわ: A が かける（QR）→ B が うける（QR を よむ）→ B の こたえの QR を A が よむ → つながる → ぽん → きる
    const A = await newPage(br, VP), B = await newPage(br, VP);
    const tA = () => A.evaluate(() => window.__tv._t()), tB = () => B.evaluate(() => window.__tv._t());
    await openGame(A, 'tvcall'); await openGame(B, 'tvcall');
    ok(await until(async () => (await tA()).ready && (await tB()).ready, 8000) && (await tA()).phase === 'start', 'tvcall: the QR libraries load, start screen');
    ok(await A.locator('#tv-call').isVisible() && await A.locator('#tv-recv').isVisible() && (await said(A)).includes('てれびでんわ！'), 'tvcall: かける / うける buttons, says てれびでんわ！');
    await A.click('#tv-call');
    ok(await until(async () => { const t = await tA(); return t.phase === 'offer' && /#tv=O~/.test(t.code); }, 10000), 'tvcall A: かける -> offer QR ' + JSON.stringify(await tA()));
    const ta = await tA();
    console.log('tvcall: offer code length ' + ta.code.length + ' qr modules ' + ta.qrN);
    ok(ta.code.split('#tv=')[1].split('~').length >= 5 && ta.code.length < 260, 'tvcall: the QR string is small (' + ta.code.length + ' chars)');
    ok(await A.evaluate(() => window.__tv._qrcheck()) === ta.code, 'tvcall: the QR canvas reads back to the same string');
    await A.screenshot({ path: SP + '/tvcall-offer.png' });
    await B.click('#tv-recv');
    ok(await until(async () => (await tB()).phase === 'scan' && (await tB()).scanning, 8000), 'tvcall B: うける -> scan (rear camera open)');
    await B.screenshot({ path: SP + '/tvcall-scan.png' });
    ok(await B.evaluate(() => window.__tv._scan('hello')) === false && await B.evaluate(() => window.__tv._scan('A~abc~def')) === false && (await tB()).phase === 'scan', 'tvcall B: junk is ignored, keeps scanning');
    ok(await B.evaluate(c => window.__tv._scan(c.replace('#tv=O~', '#tv=A~')), ta.code) === false, 'tvcall B: an answer code is ignored by the receiver');
    await B.evaluate(c => window.__tv._scan(c), ta.code);
    ok(await until(async () => { const t = await tB(); return t.phase === 'answer' && /#tv=A~/.test(t.code); }, 10000), 'tvcall B: reads the offer -> answer QR ' + JSON.stringify(await tB()));
    const tb = await tB();
    console.log('tvcall: answer code length ' + tb.code.length);
    ok(await B.evaluate(() => window.__tv._qrcheck()) === tb.code, 'tvcall B: answer QR reads back');
    await B.screenshot({ path: SP + '/tvcall-answer.png' });
    await A.click('#tv-next');
    ok(await until(async () => (await tA()).phase === 'scan', 5000), 'tvcall A: つぎへ -> scan');
    await A.evaluate(c => window.__tv._scan(c.replace('#tv=A~', '#tv=O~')), tb.code);
    ok((await tA()).phase === 'scan', 'tvcall A: an offer code is ignored by the caller');
    await A.evaluate(c => window.__tv._scan(c), tb.code);
    ok(await until(async () => (await tA()).phase === 'call' && (await tB()).phase === 'call', 20000), 'tvcall: both phones are in the call ' + JSON.stringify([await tA(), await tB()]));
    ok(await until(async () => (await tA()).remoteW > 0 && (await tB()).remoteW > 0, 15000), 'tvcall: both see the other video ' + JSON.stringify([await tA(), await tB()]));
    ok((await tA()).dc === 'open' && (await tB()).dc === 'open' && (await tA()).conn === 'connected', 'tvcall: data channel open, connected');
    ok(await A.locator('#tv-hang').isVisible() && await A.locator('#tv-self').isVisible() && await B.locator('#tv-remote').isVisible(), 'tvcall: remote full screen, self view, 📴');
    await A.screenshot({ path: SP + '/tvcall-call.png' });
    // マイク おん・おふ（0.6 びょう ながおし）: おくる こえを とめて あいてに 🔇
    const mb = await A.locator('#tv-mic').boundingBox();
    const holdMic = async ms => { await A.mouse.move(mb.x + mb.width / 2, mb.y + mb.height / 2); await A.mouse.down(); await sleep(ms); await A.mouse.up(); };
    ok(mb.width >= 80 && mb.height >= 80 && (await tA()).mic === true && (await tA()).micEnabled === true, 'tvcall: 🎤 button, mic on at the start ' + JSON.stringify(mb));
    await holdMic(200);
    ok((await tA()).mic === true, 'tvcall: a short press keeps the mic on');
    await holdMic(800);
    ok(await until(async () => (await tB()).rmic === false, 4000) && (await tA()).mic === false && (await tA()).micEnabled === false && await B.locator('#tv-rmic').isVisible(), 'tvcall: hold -> mic off, B shows 🔇 ' + JSON.stringify([await tA(), await tB()]));
    // へんしん: でんわの カメラを かりて へんしんの えを あいてに おくる（ふたつめの カメラは ひらかない）
    ok(await A.locator('#tv-hen').isVisible() && (await A.locator('#tv-hen').boundingBox()).width >= 80 && (await tA()).src === 'camera', 'tvcall: ✨ へんしん button, call sends the camera');
    await A.click('#tv-hen');
    await A.waitForSelector('#stage-henshin', { state: 'visible' });
    const hA = () => A.evaluate(() => window.__hs._t());
    ok(await until(async () => { const h = await hA(); return h.shared && h.pip && h.cam && h.frames > 3; }, 8000) && !(await hA()).flip && (await hA()).tracks === 0, 'tvcall: henshin in a call borrows the call camera, no flip, pip shown ' + JSON.stringify(await hA()));
    ok(await until(async () => (await tA()).src === 'henshin', 5000), 'tvcall: the call now sends the henshin picture ' + JSON.stringify(await tA()));
    const pipb = await A.locator('#hs-pip').boundingBox();
    ok(pipb.width >= 80 && pipb.height >= 80 && pipb.x >= 0 && pipb.y >= 0 && pipb.x + pipb.width <= 390, 'tvcall: pip is big and on screen ' + JSON.stringify(pipb));
    const vf = () => B.evaluate(() => { const q = document.querySelector('#tv-remote').getVideoPlaybackQuality(); return q.totalVideoFrames; });
    const f0 = await vf(); await sleep(1200);
    ok((await tB()).phase === 'call' && (await tB()).remoteW > 0 && await vf() > f0, 'tvcall: B keeps receiving frames from the henshin picture ' + f0 + ' -> ' + await vf());
    await clearSays(A); const it0 = (await hA()).item; await A.click('#hs-rand');
    ok(await until(async () => (await hA()).item !== it0, 3000) && (await says(A)).length === 0 && (await tA()).src === 'henshin', 'tvcall: changing the henshin item in a call does not speak (iOS: speech stops the call camera/mic) ' + JSON.stringify(await says(A)));
    await A.evaluate(() => window.__hs._lm(2));
    await A.click('#hs-pip');
    ok(await until(async () => { const t = await tA(); return t.phase === 'call' && !t.bg && t.src === 'camera'; }, 5000) && await A.locator('#tv-hang').isVisible(), 'tvcall: tapping the pip returns to the call with the camera ' + JSON.stringify(await tA()));
    const f1 = await vf(); await sleep(1000);
    ok(await vf() > f1 && (await tB()).remoteW > 0, 'tvcall: B still receives the camera after returning');
    // ホームに もどっても きれない: うらで つづき、🏠 の ひだりの ピルから もどる
    await A.click('#homebtn');
    ok(await A.locator('#home').isVisible() && (await tA()).bg === true && await A.locator('#tv-pill').isVisible(), 'tvcall: home keeps the call alive, pill shown ' + JSON.stringify(await tA()));
    const pb = await A.locator('#tv-pill').boundingBox();
    ok(pb.height >= 80 && pb.width >= 80, 'tvcall: pill is a big tap target ' + JSON.stringify(pb));
    await A.screenshot({ path: SP + '/tvcall-pill.png' });
    await sleep(1500);
    ok((await tB()).phase === 'call' && (await tB()).remoteW > 0 && (await tB()).conn === 'connected' && (await tA()).conn === 'connected', 'tvcall: B is still in the call while A is home');
    ok(await A.evaluate(() => { const a = document.querySelector('#tv-audio'); return !!a.srcObject && !a.paused; }), 'tvcall: A keeps playing the remote audio from #tv-audio');
    await A.click('#tv-pill');
    ok(await until(async () => { const t = await tA(); return t.phase === 'call' && !t.bg && t.remoteW > 0; }, 5000) && !(await A.locator('#tv-pill').isVisible()) && await A.locator('#tv-hang').isVisible(), 'tvcall: the pill returns to the call ' + JSON.stringify(await tA()));
    ok((await tA()).mic === false && (await tA()).micEnabled === false && (await A.locator('#tv-mic').textContent()).includes('マイク おふ'), 'tvcall: mic stays off after へんしん and home');
    await holdMic(800);
    ok(await until(async () => (await tB()).rmic === true, 4000) && (await tA()).mic === true && (await tA()).micEnabled === true && !(await B.locator('#tv-rmic').isVisible()), 'tvcall: hold again -> mic on, 🔇 gone');
    const b0 = (await tB()).pops;
    await A.mouse.click(150, 300);
    ok(await until(async () => (await tB()).pops > b0 && (await tA()).pops >= 1, 4000) && await B.locator('#tv-pops span').count() >= 1, 'tvcall: a tap pops on both screens');
    ok(!(await said(A)).some(x => x !== 'てれびでんわ！') && !(await said(B)).some(x => x !== 'てれびでんわ！'), 'tvcall: no voice during the call');
    const hb = await A.locator('#tv-hang').boundingBox();
    await A.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2); await A.mouse.down(); await sleep(300); await A.mouse.up();
    ok((await tA()).phase === 'call', 'tvcall: a short press does not hang up');
    await A.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2); await A.mouse.down(); await sleep(1200); await A.mouse.up();
    ok(await until(async () => (await tA()).phase === 'end' && (await tB()).phase === 'end', 5000), 'tvcall: hold 📴 -> both end');
    ok((await A.locator('#tv-endmsg').textContent()).includes('おしまい') && await A.locator('#tv-again').isVisible(), 'tvcall: でんわ おしまい + もういちど');
    await A.click('#tv-again');
    ok((await tA()).phase === 'start' && !(await tA()).code, 'tvcall: もういちど -> start');
    await A.click('#homebtn');
    ok(await A.locator('#home').isVisible(), 'tvcall: back home');
    await fin(A, 'tvcall A'); await fin(B, 'tvcall B');
  });

  T('tvcall-single', async br => {   // テレビでんわ シングル: まえと うしろ（dual / 1 つずつ）・🔄・ぽん・🏠 で カメラが とまる
    const p = await newPage(br, VP);
    const t = () => p.evaluate(() => window.__tv._t());
    const playing = sel => p.evaluate(s => document.querySelector(s).videoWidth > 0, sel);
    await openGame(p, 'tvcall');
    ok((await t()).mode === 'online' && await p.locator('#tv-call').isVisible(), 'tvcall-single: オンライン is the default');
    await p.click('#tv-m-single');
    const sw = await p.locator('#tv-m-single').boundingBox();
    ok((await t()).mode === 'single' && sw.height >= 80 && sw.width >= 80 && await p.locator('#tv-start1').isVisible() && !(await p.locator('#tv-call').isVisible()), 'tvcall-single: switch -> はじめる only');
    await p.screenshot({ path: SP + '/tvcall-single-start.png' });
    await p.click('#tv-start1');
    ok(await until(async () => { const s = await t(); return s.phase === 'single' && (s.view === 'dual' || (s.view === 'swap' && !!s.live)) && await playing('#tv-v1') && (s.view !== 'dual' || await playing('#tv-v2')); }, 8000), 'tvcall-single: camera(s) playing ' + JSON.stringify(await t()));
    await p.click('#homebtn');
    ok((await t()).tracks === 0, 'tvcall-single: home stops the cameras');
    await openGame(p, 'tvcall');
    ok((await t()).mode === 'single' && (await t()).phase === 'start', 'tvcall-single: シングル is remembered');
    await p.evaluate(() => window.__tv._forceSwap(true));
    await p.click('#tv-start1');
    ok(await until(async () => { const s = await t(); return s.view === 'swap' && s.live === 'environment' && await playing('#tv-v1'); }, 8000) && (await t()).thumb === false && (await t()).tracks === 1, 'tvcall-single: swap view starts with うしろ ' + JSON.stringify(await t()));
    const b = await p.locator('#tv-swap').boundingBox(), tb = await p.locator('#tv-thumb').boundingBox();
    ok(b.width >= 80 && b.height >= 80 && tb.width >= 80 && tb.height >= 80, 'tvcall-single: 🔄 and thumbnail are big ' + JSON.stringify([b, tb]));
    await p.click('#tv-swap');
    ok(await until(async () => { const s = await t(); return s.live === 'user' && s.thumb === true && await playing('#tv-v1'); }, 8000) && (await t()).tracks === 1, 'tvcall-single: 🔄 -> まえ, thumbnail keeps the last frame ' + JSON.stringify(await t()));
    await p.screenshot({ path: SP + '/tvcall-single-swap.png' });
    await p.click('#tv-thumb');
    ok(await until(async () => (await t()).live === 'environment', 8000), 'tvcall-single: tapping the thumbnail swaps back');
    await p.mouse.click(150, 400);
    ok((await t()).pops === 1 && await p.locator('#tv-pops span').count() >= 1 && !(await p.evaluate(() => !!document.querySelector('#tv-audio').srcObject)), 'tvcall-single: a tap pops');
    await p.click('#homebtn');
    ok((await t()).tracks === 0 && !(await t()).bg && !(await p.locator('#tv-pill').isVisible()), 'tvcall-single: home stops the cameras, no pill ' + JSON.stringify(await t()));
    await openGame(p, 'tvcall');
    await p.click('#tv-m-online');
    ok((await t()).mode === 'online' && await p.locator('#tv-call').isVisible() && await p.locator('#tv-recv').isVisible(), 'tvcall-single: back to オンライン');
    await fin(p, 'tvcall-single');
    // 2 つの カメラが どうじに ひらける スマホ（にせ: canvas の ストリーム 2 つ）
    const d = await newPage(br, VP, { init: twoCams });
    await openGame(d, 'tvcall'); await d.click('#tv-m-single'); await d.click('#tv-start1');
    ok(await until(async () => (await d.evaluate(() => window.__tv._t())).view === 'dual' && await d.evaluate(() => [...document.querySelectorAll('#tv-views video')].every(v => v.videoWidth > 0)), 8000) && await d.locator('#tv-v2').isVisible() && !(await d.locator('#tv-swap').isVisible()), 'tvcall-single: two cameras -> dual view ' + JSON.stringify(await d.evaluate(() => window.__tv._t())));
    await d.screenshot({ path: SP + '/tvcall-single-dual.png' });
    await d.click('#homebtn');
    ok((await d.evaluate(() => window.__tv._t())).tracks === 0, 'tvcall-single: home stops both cameras');
    await fin(d, 'tvcall-single dual');
  });

  T('pad-home', async br => {   // コントローラーの つなぎかた: ホームの ボタンぽん・おさんぽ と せっていの コントローラー
    const p = await newPage(br, VP, { deny: true, init: padInit(false) });
    const labs = () => labsOf(p, '.hm-page .tile');
    ok(SAME(await labs(), HLABS), 'pad-home: without a pad the home has only the normal ' + HLABS.length + ' games');
    await holdOpen(p, 1600);
    ok(await until(async () => await p.locator('#setsheet').isVisible(), 2000) && (await p.locator('#pad-st').textContent()).includes('つながっていません') && await p.locator('#pad-list li').count() === 0, 'pad-home: settings says not connected');
    ok(await p.locator('#hh-grid .hh-card').count() === HLABS.length + 2 && await p.locator('#hh-grid .hh-card[data-id="padpon"] .hh-pad').count() === 1, 'pad-home: the pad games stay in the 「ホームに だす あそび」 list');
    await p.evaluate(() => window.__padSet(true));
    ok(await until(async () => (await p.locator('#pad-st').textContent()).includes('つながっています（1 こ）'), 2000) && /Joy-Con/.test(await p.locator('#pad-list li').first().textContent()) && /standard/.test(await p.locator('#pad-list li').first().textContent()), 'pad-home: settings says connected (1 こ) with the id and mapping');
    await p.evaluate(() => { window.__padBtn(3, true); window.__padBtn(5, true); window.__pad.axes = [1, 0, 0, 0]; });
    ok(await until(async () => (await p.locator('#pad-btns').textContent()) === 'ボタン: 3 5', 2000), 'pad-home: the live tester shows pressed buttons');
    ok(await until(async () => /translate\(2\d/.test(await p.locator('#pad-dot').evaluate(e => e.style.transform)), 2000), 'pad-home: the stick dot moves');
    await p.evaluate(() => { window.__padBtn(3, false); window.__padBtn(5, false); window.__pad.axes = [0, 0, 0, 0]; });
    ok(await until(async () => (await p.locator('#pad-btns').textContent()) === 'ボタン: —', 2000), 'pad-home: released shows —');
    await p.evaluate(() => { window.__pad.axes = [0, -1, 0, 0]; });
    await p.click('#pad-grp .seg[data-k="padRot"] button[data-v="90"]');
    ok(await until(async () => /translate\(2\d/.test(await p.locator('#pad-dot').evaluate(e => e.style.transform)), 2000), 'pad-home: padRot 90 turns stick up into right (live dot)');
    await p.click('#pad-grp .seg[data-k="padRot"] button[data-v="0"]');
    await p.evaluate(() => { window.__pad.axes = [0, 0, 0, 0]; });
    await p.click('#setx');
    ok(await until(async () => SAME(await labs(), HLABS.concat(PLABS)), 2000) && await p.locator('.hm-page').count() === Math.ceil((HLABS.length + 2) / 9), 'pad-home: with a pad the 2 tiles appear (pages ' + Math.ceil((HLABS.length + 2) / 9) + ')');
    await p.evaluate(() => window.__padSet(false));
    ok(await until(async () => SAME(await labs(), HLABS), 2000), 'pad-home: unplugging removes them again');
    await p.evaluate(() => window.__padSet(true));
    await until(async () => (await labs()).length === HLABS.length + 2, 2000);
    await tapTile(p, 'おさんぽ');
    await p.waitForSelector('#stage-padwalk', { state: 'visible' });
    ok(await p.locator('#homebtn').isVisible(), 'pad-home: a pad tile opens its game');
    await fin(p, 'pad-home');
  });

  // back: Android の もどる（れきしに たてを おく）
  T('back', async br => {
    const back = async p => { await p.evaluate(() => history.back()); await sleep(150); };
    const homeVis = p => p.locator('#home').isVisible();
    let p = await newPage(br, VP, { deny: true });
    await p.evaluate(() => { window.__same = 1; });
    await tapTile(p, 'ふうせん');
    await back(p);
    ok(await until(() => homeVis(p), 1500) && await p.evaluate(() => window.__same === 1), 'back (tab): game -> home without reloading');
    ok(await p.evaluate(() => !(history.state && history.state.ponpon)), 'back (tab): no guard left at home');
    await holdOpen(p, 1600);
    ok(await until(async () => await p.locator('#setsheet').isVisible(), 2000), 'back (tab): settings open');
    await back(p);
    ok(await until(async () => await p.locator('#setsheet').isHidden(), 1500) && await homeVis(p), 'back (tab): closes settings');
    await fin(p, 'back (tab)');
    p = await newPage(br, VP, { deny: true, init: `(function(){ const mm = window.matchMedia.bind(window); window.matchMedia = q => /display-mode: standalone/.test(q) ? { matches: true, media: q, addEventListener(){}, removeEventListener(){}, addListener(){}, removeListener(){} } : mm(q); })();` });
    await p.evaluate(() => { window.__same = 1; });
    await p.mouse.click(195, 40);
    ok(await p.evaluate(() => !!(history.state && history.state.ponpon)), 'back (app): guard placed after the first tap');
    for (let i = 0; i < 3; i++) await back(p);
    ok(await homeVis(p) && await p.evaluate(() => window.__same === 1 && !!(history.state && history.state.ponpon)), 'back (app): backs at home stay in the app');
    await tapTile(p, 'どうぶつ');
    await back(p);
    ok(await until(() => homeVis(p), 1500) && await p.evaluate(() => window.__same === 1 && history.length < 20), 'back (app): game -> home, history does not pile up');
    await fin(p, 'back (app)');
  });

  // stats: あそびの きろく（ponpon.stats.v1）。にせの とけいで 65 びょう あそび、せっていに でる
  T('stats', async br => {
    const T0 = new Date('2026-10-02T12:00:00+09:00');
    const dk = d => new Date(d.getTime() + 9 * 3600e3).toISOString().slice(0, 10);
    const keyAgo = n => dk(new Date(T0.getTime() - n * 86400e3));
    async function cpage(seed) {
      for (let attempt = 0; ; attempt++) {
        const ctx = await br.newContext({ viewport: VP, timezoneId: 'Asia/Tokyo' });
        try {
          const p = await ctx.newPage();
          p.errs = [];
          p.on('console', m => { if (m.type() === 'error' && !/fonts|ERR_|Failed to load resource/.test(m.text())) p.errs.push(m.text()); });
          p.on('pageerror', e => p.errs.push('PAGEERR ' + e.message + (process.env.E2E_STACK ? ' @ ' + String(e.stack).split('\n').slice(1, 3).join(' ') : '')));
          await p.clock.install({ time: T0 });
          await p.addInitScript(INIT(ENV));
          if (seed) await p.addInitScript('if(!localStorage.getItem("ponpon.stats.v1")) localStorage.setItem("ponpon.stats.v1", ' + JSON.stringify(JSON.stringify(seed)) + ');');
          await p.goto(URL); await sleep(200);
          await p.clock.pauseAt(new Date(T0.getTime() + 1000));
          return p;
        } catch (e) { await ctx.close(); if (attempt >= 4 || !/fast-forward to the past/.test(String(e))) throw e; }
      }
    }
    const play = async (p, secs) => { for (let t = 0; t < secs; t += 5) { await p.evaluate(() => window.dispatchEvent(new Event('pointerdown'))); await p.clock.runFor(Math.min(5, secs - t) * 1000); } };
    const store = p => p.evaluate(() => JSON.parse(localStorage.getItem('ponpon.stats.v1') || 'null'));
    // 1. きろくする
    let p = await cpage();
    await play(p, 10);
    await tapTile(p, 'ふうせん');
    await play(p, 65);
    await p.click('#homebtn');
    const st = await store(p), d = st && st.days[keyAgo(0)], g = d && d.g.sky;
    ok(g && g.n === 1 && g.s >= 60 && g.s <= 66, 'stats: a 65s play records n=1, s=60..66 ' + JSON.stringify(g));
    ok(d && d.h.length === 24 && d.h.reduce((a, b) => a + b, 0) === g.s && d.h[12] === g.s && d.hm >= 8 && st.v === 1, 'stats: the hour histogram matches, home time counted apart');
    const b = await p.locator('#setbtn').boundingBox();
    await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await p.mouse.down(); await p.clock.runFor(1600); await p.mouse.up();
    await gatePass(p, true);
    ok(await until(async () => await p.locator('#setsheet').isVisible(), 2000), 'stats: settings open with the fake clock');
    await p.evaluate(() => window.dispatchEvent(new Event('pagehide')));
    const before = JSON.stringify((await store(p)).days[keyAgo(0)]);
    await play(p, 30);
    await p.evaluate(() => window.dispatchEvent(new Event('pagehide')));
    ok(JSON.stringify((await store(p)).days[keyAgo(0)]) === before, 'stats: nothing is counted while settings are open');
    ok(await p.locator('#st-total').innerText() !== '' && await p.locator('#st-games .st-row[data-id="sky"]').count() === 1, 'stats: the total and the balloon row are shown');
    await fin(p, 'stats record');
    // 2. みる（きかん・ならべかえ・リセット）
    const mk = (g, hv) => { const h = new Array(24).fill(0); Object.keys(hv || {}).forEach(k => h[k] = hv[k]); return { g, h, ss: 1, hm: 50 }; };
    const days = {};
    days[keyAgo(0)] = mk({ sky: { n: 3, s: 600 } }, { 10: 400, 11: 200 });
    days[keyAgo(3)] = mk({ sky: { n: 2, s: 1200 }, zoo: { n: 10, s: 500 } }, { 9: 1700 });
    days[keyAgo(20)] = mk({ zoo: { n: 4, s: 3000 } }, { 15: 3000 });
    p = await cpage({ v: 1, days, since: keyAgo(20), old: { baa: { n: 5, s: 900 } } });
    const bb = await p.locator('#setbtn').boundingBox();
    await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.mouse.down(); await p.clock.runFor(1600); await p.mouse.up();
    await gatePass(p, true);
    await p.waitForSelector('#setsheet', { state: 'visible' });
    const txt = async s => (await p.locator(s).innerText()).replace(/\s+/g, ' ').trim();
    ok(await p.locator('#st-period button[aria-pressed="true"]').innerText() === '7にち' && await txt('#st-total') === '38ふん' && await txt('#st-plays') === '15かい', 'stats 7d: total ' + await txt('#st-total') + ', plays ' + await txt('#st-plays'));
    ok((await txt('.st-row[data-id="sky"]')).includes('30ふん') && (await txt('.st-row[data-id="sky"]')).includes('5かい') && (await txt('#st-fav')).includes('ふうせん'), 'stats 7d: the balloon row and favorite');
    await p.click('#st-sort button[data-v="n"]');
    ok(await p.evaluate(() => document.querySelector('#st-games .st-row').getAttribute('data-id')) === 'zoo', 'stats: sorting by count puts zoo first');
    await p.click('#st-period button[data-v="today"]');
    ok(await txt('#st-total') === '10ふん' && await txt('#st-plays') === '3かい', 'stats today: ' + await txt('#st-total'));
    await p.click('#st-period button[data-v="all"]');
    ok(await txt('#st-total') === '1じかん 43ふん' && (await txt('#st-games')).includes('いないいないばあ'), 'stats all: includes the old totals ' + await txt('#st-total'));
    await p.click('#st-reset');
    ok(await p.locator('#st-sure').isVisible() && !!(await store(p)).days[keyAgo(0)], 'stats reset: step 1 asks, data intact');
    await p.click('#st-yes');
    const st2 = await store(p);
    ok(st2 && Object.keys(st2.days).length === 0 && await p.locator('#st-empty').isVisible(), 'stats reset: emptied, empty state shown');
    await fin(p, 'stats view');
  });

  // speech: こえの きょうつうヘルパー（say / sayEn / bigWord / おわりの コールバック）。ほかの ブロックでは こえは モック
  T('speech', async br => {
    // say: にほんご・rate・pitch。タイルを おすと ラベルを よむ
    let p = await newPage(br, VP, { deny: true });
    await clearSays(p);
    await tapTile(p, 'ふうせん');
    const s0 = await says(p);
    ok(s0.length >= 1 && s0[0].lang === 'ja-JP' && s0[0].rate > 0 && s0[0].pitch > 0, 'speech say: Japanese, rate and pitch set ' + JSON.stringify(s0[0]));
    await p.click('#homebtn');
    // say の onend: カルタは よみおわったら ふだを とる じゅんびに すすむ
    await openGame(p, 'karuta');
    ok(await until(async () => (await p.evaluate(() => window.__kru._t())).phase === 'read', 6000), 'speech onend: say(text, rate, onend) lets karuta move on after the reading ends');
    await p.click('#homebtn');
    await p.context().close();
    // sayEn / bigWord（ABC）
    p = await newPage(br, VP, { voices: ENV, deny: true });
    await openGame(p, 'abc'); await clearSays(p);
    await p.click('.abc-pc[data-l="A"]', { force: true });
    let s = await says(p);
    ok(s.length >= 1 && s[0].t === 'A.' && s[0].lang === 'en-US' && s[0].voice === 'Samantha', 'speech sayEn: en-US with the Samantha voice ' + JSON.stringify(s.map(x => x.t)));
    await clearSays(p);
    await p.click('.abc-hole[data-l="A"]');
    ok(await until(async () => (await said(p)).includes('Apple!'), 3000) && !(await said(p)).some(x => /A\./.test(x)), 'speech sayEn: the right fit says only "Apple!"');
    const bw = await p.evaluate(() => { const b = document.querySelector('#bigword'); return { hidden: b.hidden, t: b.textContent.trim(), stroke: getComputedStyle(b).webkitTextStrokeColor }; });
    ok(!bw.hidden && /^apple$/i.test(bw.t) && !/!/.test(bw.t) && !!bw.stroke, 'speech bigWord: the word is shown big without the ! ' + JSON.stringify(bw));
    await p.context().close();
    // 声が まだ ない（はじめの 1 びょう）: en-US の まま、せんたく なし
    const p0 = await newPage(br, VP, { voices: [], deny: true, settle: 50 });
    await p0.evaluate(lab => document.querySelector('.tile[aria-label="' + lab + '"]').click(), lab('abc'));
    await p0.waitForSelector('#stage-abc', { state: 'visible' });
    await clearSays(p0);
    await p0.click('.abc-pc[data-l="A"]', { force: true });
    s = await says(p0);
    ok(s.length === 1 && s[0].lang === 'en-US' && s[0].t === 'A.' && !s[0].voice, 'speech sayEn: no voices yet (first second) -> en-US, no voice ' + JSON.stringify(s));
    await sleep(1050);
    await clearSays(p0);
    await p0.click('.abc-pc[data-l="B"]', { force: true });
    s = await says(p0);
    ok(s.length === 1 && s[0].t === 'ビー！' && s[0].lang === 'ja-JP', 'speech sayEn: still no English voice after 1s -> katakana ' + JSON.stringify(s));
    await p0.context().close();
    // にほんごの こえだけ
    const pj = await newPage(br, VP, { voices: JAV, deny: true });
    await openGame(pj, 'abc'); await sleep(1050); await clearSays(pj);
    await pj.click('.abc-pc[data-l="A"]', { force: true });
    s = await says(pj);
    ok(s.length === 1 && s[0].t === 'エー！', 'speech sayEn: Japanese-only voices -> エー！ ' + JSON.stringify(s));
    await clearSays(pj);
    await pj.click('.abc-hole[data-l="A"]');
    ok(await until(async () => (await said(pj)).includes('アップル！'), 3000), 'speech sayEn: the word falls back to katakana');
    await fin(pj, 'speech');
  });
/* ---------- layout: ぜんぶの ゲームを 画面サイズごとに ひらいて、はじめの 画面だけ ざっくり みる ----------
   プレイの たしかめは ゲームごとの ブロックが 1 サイズで やる（ゲームの ブロックは ハッピーパス 1 本）*/
const LAYOUT_VPS = [{ width: 390, height: 844 }, { width: 360, height: 740 }, { width: 568, height: 320 }, { width: 740, height: 360 }, { width: 1024, height: 768 }];
TV('layout', LAYOUT_VPS, async (br, vp) => {
  const W = vp.width + 'x' + vp.height;
  const p = await newPage(br, vp, { deny: true, init: padInit(true) });
  const look = () => p.evaluate(() => {
    const vw = innerWidth, vh = innerHeight, de = document.documentElement;
    const st = [...document.querySelectorAll('section.stage')].find(e => !e.hidden);
    const vis = e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0 && !e.closest('[hidden]'); };
    const out = [...document.querySelectorAll('button')].filter(vis).filter(b => { const r = b.getBoundingClientRect(); return r.left < -1 || r.top < -1 || r.right > vw + 1 || r.bottom > vh + 1; }).map(b => (b.id || b.className || b.textContent).toString().slice(0, 20));
    return { st: st ? st.id : null, hs: de.scrollWidth > vw + 1 || document.body.scrollWidth > vw + 1, vs: de.scrollHeight > vh + 1, out };
  });
  const h = await look();
  ok(h.st === 'home' && !h.hs && !h.vs && h.out.length === 0, 'layout ' + W + ': home fits ' + JSON.stringify(h));
  // タイルの え・なまえが タイルから はみでない（ひくい よこながで きれていた）
  const clip = await p.evaluate(() => [...document.querySelectorAll('.hm-page:not([hidden]) .tile')].filter(t => {
    const r = t.getBoundingClientRect();
    return [...t.querySelectorAll('.ico, .lab')].some(e => { const q = e.getBoundingClientRect(); return q.top < r.top - 1 || q.bottom > r.bottom + 1 || q.left < r.left - 1 || q.right > r.right + 1 || e.scrollWidth > e.clientWidth + 1; });
  }).map(t => t.getAttribute('aria-label')));
  ok(clip.length === 0, 'layout ' + W + ': home tiles show the whole icon and name ' + JSON.stringify(clip));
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
const WEIGHT = { 'layout-360x740': 55, 'layout-390x844': 55, 'layout-568x320': 55, 'layout-740x360': 55, 'layout-1024x768': 56, stats: 24, horu: 14, karuta: 11, tvcall: 10, 'tvcall-single': 5, settings: 11, home: 10, shop: 10, voice: 9, speech: 9, koro: 8, hami: 8, kao: 8, abc: 7, suna: 7, aiueo: 7, henshin: 6, tsumiki: 6, yubi: 6, back: 6, pinball: 6, mix: 6, kiru: 6, dokoka: 5 };  // 概算秒（おもいものから さきに はじめる。ほかは 4 びょう あつかい）
const wt = n => WEIGHT[n] !== undefined ? WEIGHT[n] : 4;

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
  let jobs = parseInt(process.env.E2E_JOBS, 10) || 6, bail = false, list = false; const pats = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '-j') jobs = parseInt(argv[++i], 10) || jobs;
    else if (/^-j\d+$/.test(argv[i])) jobs = parseInt(argv[i].slice(2), 10);
    else if (argv[i] === '--bail') bail = true;
    else if (argv[i] === '--list') list = true;
    else pats.push(argv[i]);
  }
  const sel = pats.length ? TESTS.filter(t => pats.some(p => t.name.includes(p))) : TESTS.slice();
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
  console.log('\n' + results.length + '/' + sel.length + ' blocks, ' + okCount + ' ok, jobs=' + jobs + ', ' + total.toFixed(0) + 's');
  console.log('slowest: ' + results.slice().sort((a, b) => b.sec - a.sec).slice(0, 5).map(r => r.name + ' ' + r.sec.toFixed(0) + 's').join(', '));
  if (failBlocks.length) { console.log('\nFAILED blocks: ' + failBlocks.join(', ')); return 1; }
  console.log('\nALL OK');
  return 0;

}

if (WORKER) runWorker(process.argv[3]);
else runAll(process.argv.slice(2)).then(c => process.exit(c), e => { console.error(e); process.exit(1); });
