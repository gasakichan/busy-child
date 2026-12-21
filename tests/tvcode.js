const fs = require('fs');
// テレビでんわの QR コード（SDP の ちぢめ・もどし）の単体テスト。使い方: node tests/tvcode.js
const html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8');
const m = html.match(/\/\* tvcode:begin[^*]*\*\/([\s\S]*?)\/\* tvcode:end \*\//);
if (!m) { console.log('NO TVCODE FOUND'); process.exit(2); }
const { tvB64, tvUnb64, tvExtract, tvParse, tvBuild } = new Function(m[1] + '; return { tvB64, tvUnb64, tvExtract, tvParse, tvBuild };')();

let fail = 0;
function ok(name, cond, extra) { console.log((cond ? 'PASS ' : 'FAIL ') + name + (cond || extra === undefined ? '' : '  ' + extra)); if (!cond) fail++; }

const FP = Array.from({ length: 32 }, (_, i) => ((i * 37 + 11) & 255).toString(16).toUpperCase().padStart(2, '0')).join(':');
// Chrome の offer に にた SDP（候補: IPv4・mDNS・IPv6・TCP・srflx・2 つめの component）
const SDP = [
  'v=0', 'o=- 4611731400430051336 2 IN IP4 127.0.0.1', 's=-', 't=0 0', 'a=group:BUNDLE 0',
  'm=application 9 UDP/DTLS/SCTP webrtc-datachannel', 'c=IN IP4 0.0.0.0',
  'a=candidate:1 1 udp 2122260223 192.168.1.23 51234 typ host generation 0 network-id 1',
  'a=candidate:2 1 udp 2122194687 3f2a1b4c-aaaa-bbbb-cccc-0123456789ab.local 51235 typ host generation 0',
  'a=candidate:3 1 udp 2122129151 fe80::1234:5678 51236 typ host generation 0',
  'a=candidate:4 1 tcp 1518280447 192.168.1.23 9 typ host tcptype active generation 0',
  'a=candidate:5 1 udp 1686052607 203.0.113.9 40000 typ srflx raddr 192.168.1.23 rport 51234',
  'a=candidate:6 2 udp 2122260222 192.168.1.23 51299 typ host',
  'a=ice-ufrag:Ab+/', 'a=ice-pwd:abcdefghijklmnopqrstuv+/', 'a=ice-options:trickle',
  'a=fingerprint:sha-256 ' + FP, 'a=setup:actpass', 'a=mid:0', 'a=sctp-port:5000', ''
].join('\r\n');

ok('b64: 43 もじ', tvB64(FP).length === 43);
ok('b64: もどせる', tvUnb64(tvB64(FP)) === FP);
ok('b64: 32 バイトで ないと から', tvUnb64('AAAA') === '');

const code = tvExtract(SDP, 'O');
ok('extract: かたち', /^O~Ab\+\/~abcdefghijklmnopqrstuv\+\/~[A-Za-z0-9_-]{43}~/.test(code), code);
const parts = code.split('~');
ok('extract: host の udp だけ（IPv4 → IPv6 の じゅん）', parts.slice(4).join(' ') === '51234@192.168.1.23 51235@3f2a1b4c-aaaa-bbbb-cccc-0123456789ab.local 51236@fe80::1234:5678', parts.slice(4).join(' '));
ok('extract: ufrag が なければ から', tvExtract(SDP.replace(/a=ice-ufrag:\S+\r\n/, ''), 'O') === '');
ok('extract: 候補は 4 つまで', tvExtract(SDP.replace('a=ice-ufrag', [1, 2, 3, 4, 5].map((i) => 'a=candidate:9' + i + ' 1 udp 1 10.0.0.' + i + ' 100' + i + ' typ host\r\n').join('') + 'a=ice-ufrag'), 'A').split('~').length === 8);

const c = tvParse(code);
ok('parse: よめる', !!c && c.t === 'O' && c.ufrag === 'Ab+/' && c.pwd === 'abcdefghijklmnopqrstuv+/' && c.fp === FP && c.cands.length === 3);
ok('parse: URL の #tv= から', JSON.stringify(tvParse('https://example.github.io/busy-child/#tv=' + code)) === JSON.stringify(c));
ok('parse: エンコードされた URL', JSON.stringify(tvParse('https://example.github.io/busy-child/#tv=' + encodeURIComponent(code))) === JSON.stringify(c));
ok('parse: まえうしろの くうはく', JSON.stringify(tvParse('  ' + code + '\n')) === JSON.stringify(c));
ok('parse: 候補なしは だめ', tvParse(parts.slice(0, 4).join('~')) === null);
ok('parse: しゅるいが ちがう', tvParse('X' + code.slice(1)) === null);
ok('parse: へんな 候補', tvParse(code + '~1234@evil host') === null);
ok('parse: fingerprint が みじかい', tvParse(code.replace(parts[3], parts[3].slice(1))) === null);
ok('parse: から・null', tvParse('') === null && tvParse(null) === null && tvParse('https://example.com/') === null);

const sdp2 = tvBuild(c, 'active');
ok('build: ufrag・pwd・fingerprint', sdp2.includes('a=ice-ufrag:Ab+/\r\n') && sdp2.includes('a=ice-pwd:abcdefghijklmnopqrstuv+/\r\n') && sdp2.includes('a=fingerprint:sha-256 ' + FP + '\r\n'));
ok('build: setup', sdp2.includes('a=setup:active\r\n'));
ok('build: 候補', sdp2.includes(' 192.168.1.23 51234 typ host') && sdp2.includes(' fe80::1234:5678 51236 typ host') && sdp2.includes('a=end-of-candidates'));
ok('build → extract で おなじ コード', tvExtract(sdp2, 'O') === code, tvExtract(sdp2, 'O'));

console.log(fail ? fail + ' FAILED' : 'ALL OK');
process.exit(fail ? 1 : 0);
