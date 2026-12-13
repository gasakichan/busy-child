#!/bin/sh
# テレビでんわ（tvcall）用の QR ライブラリを assets/call/ に ふつうの <script> として 置く。
#   jsqr.js   … QR の よみとり（window.jsQR）
#   qrcode.js … QR の せいせい（window.qrcode）
# どちらも そのままで グローバルに なる（UMD）。バージョンを かえたら sw.js の CACHE を 上げる。
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd)
T=$(mktemp -d)
cd "$T"
npm pack -q jsqr@1.4.0 qrcode-generator@2.0.4
mkdir j q && tar xzf jsqr-1.4.0.tgz -C j && tar xzf qrcode-generator-2.0.4.tgz -C q
mkdir -p "$ROOT/assets/call"
{ echo "/* jsQR 1.4.0 (https://github.com/cozmo/jsQR) Apache-2.0 License. tools/make-call.sh で つくりなおし */"; cat j/package/dist/jsQR.js; } > "$ROOT/assets/call/jsqr.js"
{ echo "/* qrcode-generator 2.0.4 (https://github.com/kazuhikoarase/qrcode-generator) MIT License. tools/make-call.sh で つくりなおし */"; cat q/package/dist/qrcode.js; echo; echo "window.qrcode = qrcode;"; } > "$ROOT/assets/call/qrcode.js"
rm -rf "$T"
