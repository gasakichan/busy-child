# ぽんぽんあそび（busy-child）

2歳児向けのタップあそび集。ビルドなしの単一ファイル `index.html` がすべて（HTML/CSS/JS 一体）。`main` に push すると GitHub Pages（https://gasakichan.github.io/busy-child/ ）に反映される。

## 進め方
- 新しい遊びのアイデア出し・仕様はメインのモデル、実装は Sonnet のサブエージェントに任せる（ユーザーの希望）。
- 成果物は push で届ける。claude.ai のアーティファクトは公開しない。
- 変更後は必ずテストを通してから push する。

## テスト
```
node tests/camdet.js                                          # カメラ検出器の単体テスト
PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers node tests/e2e.js   # E2E 全体（約 100 秒。最後に ALL OK）
node tests/e2e.js drive            # 部分実行（名前の部分一致。複数可: clock koro）
node tests/e2e.js --list           # ブロック名の一覧（名前を足すと絞り込める）
node tests/e2e.js --bail           # 最初の FAIL で止める
node tests/e2e.js -j 4             # 並列数（既定 6。環境変数 E2E_JOBS でも）
```
E2E はブロックごとに別プロセス・別 browser で独立に走る（`T()` / `TV()` で登録。ブロック間で状態を共有しない）。
- ゲームごとに ハッピーパス 1 本（ブロック名 = ゲームの id）。見える もの・`window.__says`（読み上げ）・`_t()` の 状態・コンソールエラーなしを みる。まちがい・つづき・せってい ちがい・連打などの バリエーションは テストしない。
- 声は `speech` ブロックで 1 か所だけ ちゃんと みる（say・sayEn・カタカナ代わり・bigWord・say の おわりコールバック）。ほかは モックで すぐ おわる（`onstart`/`onend` を 次の tick で 呼ぶ）ので 読み上げを またない。まちは `_fast`/`_seed`/`_t`/`_fire`/`_rub` などの フックと `waitForFunction` 風の `until()` で。`sleep()` は さいごの 手段。
- 共通: `home`（4 つの かたちと ホームに だす あそび）・`settings`（⚙️ 長押し → ゲート → せってい）・`back`（もどるボタン）・`stats`（あそびの きろく）・`speech`。
- 画面の かたちは `layout-<サイズ>`（`LAYOUT_VPS` の 5 サイズ）が 全ゲームを ひらいて「ひらける・スクロールなし・ボタンが がめんの なか・🏠・エラーなし」を みて `tests/out/layout-<サイズ>-<id>.png` を だす。ゲームを たしたら IDS/LAB に たせば layout にも はいる。
- ゲームを足したら e2e にも ハッピーパスの ブロックを 1 つ 足す。重いなら `WEIGHT` に秒数を書く（重いものから先に始まる）。並列を上げすぎると時間ぎりぎりのテストが不安定になる（8 で確認）。
- 作業中は 対象だけ 部分実行し、push 前に 全体を 1 回 通す。
`tests/out/` にスクショが出る（git 管理外）。

## コードの地図（index.html の中）
- ゲームは `games.<id> = { el, enter(), leave() }`。`leave()` でタイマー・rAF・リスナー・カメラを必ず片付ける。
- ホームは 4 つの形から選べる（設定「ホームの かたち」、`S.home` = `page`/`scroll`/`bubble`/`box`、既定 `page`）。タイル定義は `TD`（アイコン・名前・色・読み上げ）、並びは `HORDER`（id の一列）。ジャンル分けはしない。新しいゲームは並びの最後に足す。
  - 共通: `hmVisible()`（見えている あそび）・`hmRank()`（よくあそぶ = 直近 14 日の `n` 合計、同点は秒→HORDER 順、n>=1 のみ）・`hmTile()`（タイル）。`homeShow()` が形・向き・見える一覧・ランキングの変化があるときだけ作り直す（`go(null)` と resize と設定を閉じたときに呼ぶ）。各形の builder は片付け関数を返し、切り替え時に呼ばれる。
  - ページ: 3×3 を 9 個ずつ自動でページに（ページ div とドットは JS が作る。1 ページなら矢印・ドットなし）。
  - スクロール（`.hl-scroll`）: 縦向きは縦スクロール、横向きは横スクロール。先頭に ⭐ の帯（よくあそぶ上位 3 / 横向きは 4。足りなければ帯なし）。ゲームから戻ると位置を復元。ドラッグではゲームを開かない。
  - あわあわ（`.hb`）: 六角らせんに丸いタイルを並べ、中心からの距離で大きさが変わる魚眼（transform + rAF）。どこへでもドラッグ（慣性あり。動きを減らす設定では慣性なし）。よくあそぶが中心。リサイズ・回転で中心に戻る。
  - おもちゃばこ（`.tb`）: 見えている あそびからランダム 6 個 + 🎁 で入れ替え（起動ごとに新しく、ゲームから戻っても同じ 6 個）。6 個以下なら全部出して 🎁 なし。
  - 設定「ホームに だす あそび」: 隠した あそびはどの形にも出ない（最後の 1 個は隠せない）。`ponpon.home.v1` = `{v:1, hide:[id]}`。
- 共通ヘルパー: `say()`（日本語の読み上げ）、`sayEn()`（英語。カタカナにフォールバックする）、`bigWord()`（話した言葉を大きく表示）、`tone()`（効果音）、`holdButton()`（長押しボタン）。
- もどるボタン（Android）: 履歴に たて（`history.state.ponpon`）を置いて `popstate` で受ける（ゲーム → ホーム、設定・ゲートは閉じる、ホームでは何もしない）。たてが ないと アプリの固定中に PWA が自分を閉じようとして スプラッシュで固まる。Chrome は操作なしの pushState を戻るで飛ばすので `pointerdown` と `go()` で置き直す。ブラウザのタブではゲーム・設定の間だけ。
- 大人用の設定はホームの ⚙️（1.5 秒長押し）の `openSettings()` に集約。長押しのあと、設定の前に おとなゲート（`#gate`: 2けたのたしざんをすうじキーで入力。まちがい・外側タップ・Esc・30秒で閉じる）が出る。ゲーム画面には大人用ボタンを置かない。
- localStorage: `ponpon.settings.v1` / `ponpon.family.v1` / `ponpon.stickers.v1` / `ponpon.stats.v1` / `ponpon.mix.v1`（まぜまぜの はっけんずみ）/ `ponpon.home.v1`（ホームで隠した あそび）。IndexedDB `ponpon-photos`（へんしんの しゃしん）。必ず try/catch で囲む。音なし・声なしは保存しない。
- イラストは `assets/ico/`（ホームのアイコン、`ICO`）と `assets/ani/`（どうぶつの顔、`ANI_IMG`）に透過 WebP（約192px）、`assets/mix/`（まぜまぜの もと6つ＋できもの21、192px。マゼンタ背景のシートから `python3 tools/make-mix.py 出力dir シート1 シート2 シート3` で切り出し）、`assets/kiru/`（とんとん の 食べもの・断面・道具。マゼンタ背景のシートから `python3 tools/make-kiru.py シート1 シート2` で切り出し。ホームの追加アイコン `assets/ico/{drive,piano,pinball,voice,nami,mix,suna,kiru}` も同じシート1 から出る）、`assets/kaeru/`（かえる: すわり・とびの 2 ポーズと はっぱ 2・はす。マゼンタ背景の 3x2 シートから `python3 tools/make-kaeru.py シート` で切り出し。ホームアイコン `assets/ico/kaeru` も同じシートから出る。絵は `KAERU_IMG` で差し替え）、`assets/dokoka/`（どこかな: もの 14 こと 色ちがいの シャッター shutter0〜5。マゼンタ背景の 4x4 シートから `python3 tools/make-dokoka.py シート` で切り出し。ホームアイコン `assets/ico/dokoka` も同じシートから出る。絵は `DOKO_IMG`）、`assets/aiueo/`（あいうえお・カルタの 46 この え `<ローマ字>.webp`、192px。`KANA` の 4 つめに パス。マゼンタ背景の 2 まいの シート（あ〜ね 24・の〜ん 22、よむ じゅん）から `python3 tools/make-karuta.py kana シート1 シート2` で切り出し）、`assets/stk/`（シールちょうのシール、`STK_IMG`。白フチ込み 256px）で置く。トーンはそろえる（やわらかい手描き風・太めで丸い焦げ茶の輪郭・パステル）。
- あいうえお（`aiueo`）: 「あいう / 123」の きりかえで すうじ（1〜10 と 0、4x3 / たて画面は 3x4）も あそべる。なぞるでは 書き順のアニメ（かきじゅん）が自動で流れ、▶ かきじゅん で もういちど。線データは `assets/kaki/kanjivg.js`（KanjiVG 由来、CC BY-SA 3.0。`python3 tools/make-kaki.py` で作り直し。`window.KAKI = {文字: [パスの d …]}`、109x109 の座標）。初めて入ったときに遅延ロード（`'assets/kaki/kanjivg.js'` は単一引用符で書く: e2e が書き換える）、`PRECACHE` に入っている。読めなければ 無言で 従来の フォントの お手本（アニメなし）。10 は 1 と 0 を 横に並べる。数字は 80px 以上（568x320 だけ 64px 以上: 68px 前後。きりかえ行も 横長で短いときは 56px）。テスト用に `games.aiueo._t()`（`mode`/`ch`/`tracing`/`kaki`/`strokes`/`anim`/`drawn`）。
- かおスロット（`kao`）: どうぶつ 9 ひき（`KAO`: いぬ ねこ うさぎ くま ぶた ぱんだ らいおん かえる ろぼっと）の かおを よこに 3 だん（うえ・まんなか・した）に わけた リール。ぜんぶ まわって いて、ボタン（「とめる」/ 結果のあと 0.8 秒で 🔄「もういっかい」）か かおを たたくと うえから じゅんに とまる（ゆっくり とまっている あいだの タップは むし）。まんなか・した は 1/3 の かくりつで うえの かおに そろう。そろったら「〇〇 ぴったり！」、ちがう ときは 3 つの なまえを ならべて よむ（わらいながら ぷるぷる、しっぱいの えんしゅつなし）。絵は `KAO_IMG`（`{inu:'assets/kao/inu.webp',…}`、256px 正方形・透過）。よみこめない ものは えもじを canvas に かいた しろ。`assets/kao/` の 9 まいと ホームの アイコン `assets/ico/kao.webp` は マゼンタ背景の 3x3 シートから `python3 tools/make-kao.py シート` で切り出す（どの かおも おなじ ばいりつで、めの ならびを みつけて y=138 に そろえ、だんの さかい（85・171px）で かおの はばと まんなかが そろうよう ぎょうごとに よこだけ のばす → 3 だんが みみ / め・はな / くち で、りんかくが つながる）。差し替えたら `sw.js` の `CACHE` を上げる。テスト用に `games.kao._t()`（`phase`/`next`/`stopped`/`spinning`/`match`）と `_seed(fn)`（Math.random の かわり）。
- へんしん（`henshin`）: 前面カメラの鏡。`assets/face/` に MediaPipe Face Landmarker（tasks-vision 0.10.14）を同梱（作り直しは `sh tools/make-face.sh`）。初めて入ったときだけ遅延ロードし、失敗しても無言で「顔なし（画面中央）」モードで遊べる。描画は WebGL の 1 枚シェーダ（歪み・おばけ色）＋2D オーバーレイ（ぼうし・おばけの布・きらきら）、WebGL なしは Canvas2D。検出は間引き（66ms、重いと 150ms）。操作は下のバー（🔄 うしろ/まえ・🎲 ランダム・✨ えらぶ。横向きは右端の縦並び）と、えらぶで出る半透明ボトムシート `#hs-sheet`（こうか 5・ぼうし 5・おめん 8 を 1 つずつのタイルで。選んでもシートは開いたまま、✖ かシート外タップで閉じる）。項目は `HS_ITEMS`。撮影: 下のバーは 2 だん（縦向き 上 = 🎲 ✨、下 = 左 サムネ `#hs-thumb`・中 シャッター `#hs-shot`・右 🔄。🔄 が ないときも `visibility:hidden` で 場所を のこして シャッターを まんなかに）。横向きは 右はしに 🔄・シャッター・サムネ（たて）、左はしに 🎲 ✨ で、かがみは その あいだ。シャッターは フラッシュ（`#hs-flash`）＋ `tone()` の 音だけ（こえなし）、400ms 以内の 連打は むし。`preserveDrawingBuffer` は つかわず、`hs.snap` を たてて `hsFrame` の えがいた すぐ あとに `#hs-gl` ＋ `#hs-ov` を オフスクリーンに かさねて JPEG（0.85、長辺 ≦ 1280）にする（カメラが まだなら 何も ほぞんしない）。しゃしんは IndexedDB `ponpon-photos`（ストア `p` = `{id, t, type, buf}`、新しい 30 まい。`buf` は ArrayBuffer: WebKit の IDB Blob の ふぐあい よけ。むかしの `blob` の きろくは よみこみ時に `buf` へ かきなおし、30 まいを こえた ぶんは DB からも けす。メモリでは Blob。かきこみは `oncomplete` まで まち、つながりが きれていたら あけなおして 1 かい やりなおす。さつえいの あと `navigator.storage.persist()` を たのむ（はじめの 1 かいも のこす）。つかえなければ メモリだけ）。ゲームの 中の ビューア `#hs-view`（サムネ タップ。◀ ▶ は 2 まい以上、✖ で とじる。ほぞん・けす ボタンは ゲームに おかない。Android の もどる は まず ビューアを とじる＝ゲームの `back()`）。おとなは 設定「へんしんの しゃしん」（`#ph-grp`: まいすうと、`persisted()` で「けされにくい」/「ようりょうが すくないと けされる ことが あります…」の 1 ぎょう（APIが なければ なし）、サムネ一覧。タップで 1 まい ほぞん、ぜんぶ ほぞん、ぜんぶ けす は 2 かい タップ。ほぞんは `navigator.share({files})`（iPhone は「画像を保存」）、なければ `<a download>`）。テスト用に `games.henshin._t()`（`sheet`/`item`/`photos`/`view`/`viewIdx`）/ `_fake(landmarks)`。
- つみき（`tsumiki`）: 3D の つみきくずし。`assets/tsumiki/three.js`（three.js r170）と `cannon.js`（cannon-es 0.20.0）を同梱（`python3 tools/make-tsumiki.py` で作り直し。どちらも普通の script で `window.THREE` / `window.CANNON`。ES module は使わない）。初めて入ったときに遅延ロード（パスは単一引用符で書く: e2e が書き換える）、`PRECACHE` に入っている。失敗したら おだやかな メッセージで、次に入ったときにやり直す。タップで たまを うち（ぶつかる点へ放物線）、くずれたら 🔄 つみなおす（4 秒で自動でも）。つみかたは 3 つ（かべ・おしろ・ピラミッド）が順に変わる。テスト用に `games.tsumiki._t()`（`ready`/`blocks`/`balls`/`down`/`layout`/`rebuilding`/`rafActive`）/ `_fire(nx, ny)` / `_screen(x,y,z)` / `_rebuild()`。
- ほりほり（`horu`）: 3D の すなば（うえから）。three.js だけ（つみきと おなじ `assets/tsumiki/three.js` を `tsLoadOne` で遅延ロード。パスは単一引用符）。すなは 高さマップ（`hr.h`、1.0 が ふつう、0 が ゆか。頂点色 ＋ 法線を毎回つくりなおす）で、ゆびで こすると ブラシ（`hrBrush`）が した を けずって まえ・よこへ おしだし、`hrRelax` が すなの くずれ（体積は ほぼ そのまま）。さわった ところだけ 数フレーム（`hr.act`）。うまっている のは 3 びき（かめ・かに・ひよこ・さかな・てんとうむし・かたつむり から。`HR_KINDS` の まるい はこの くみあわせ。うごかない）。しっかりした ところ（高さ 0.3 以上）の 3.5 わりで すなが した に なったら みつけた → きらきら（DOM `#hr-fx`）・おと・まわりの すなが すべって すがたが でる・トレー `#hr-tray` に えもじ。3 びき そろうと 🔄 `#hr-redo`（もういちど。8 びょう さわらなくても じどうで）→ すなが もどる あたらしい ラウンド。がめんの たて・よこ（あまり かわったら ラウンドを つくりなおす）で はこの かたちと ます（長辺 ≦ 92）を きめ、カメラは 17° かたむけて はこ ぜんたいが ぴったり はいる ところまで ひく。こえは なし（こうかおんのみ）。rAF は へんかが あるときだけ render。テスト用に `games.horu._t()`（`ready`/`failed`/`canvas`/`rafActive`/`cells`/`vol`/`min`/`max`/`found`/`total`/`creatures`/`done`/`redo`/`roundN`/`rb`）/ `_screen(x,y,z)` / `_rub(points)`（CSS px の ドラッグ）/ `_reveal(i)`。e2e は `HORU_VP=390x844,568x320` で がめんを しぼれる。
- カルタ（`karuta`）: ひらがな カルタとり。よみての おんなのこ（ChatGPT の え `assets/karuta/girl-{normal,talk,happy,closed}.webp`。4 まい よめたら `#kru-girl.pic` で SVG と いれかえ、`data-face`/`data-m` で 1 まい だす。よめなければ インライン SVG。え・ホームの アイコン `assets/ico/karuta.webp`・山札の うら `assets/karuta/back.webp` は マゼンタ背景の シートから `python3 tools/make-karuta.py girl|cards シート` で 切り出し。表情は `#kru-svg` の `data-face` = `normal`/`read`/`happy`/`no`、よんでいる あいだは `data-m` を 140ms ごとに きりかえて ぱくぱく）が `KANA` の 46 まいを 1 まいずつ よみ、テーブルの 6 わく（3 れつ x 2 だん、よこむきは テーブルが ひだり・よみてが みぎ）から おなじ ふだを とる。ふだは `KANA` を そのまま さんしょう（え・えもじ・`it[3]` の え）。のこり 2 まいに なったら 山から 4 まい たす。くばるときは みぎ ななめ うえの そとから すべりこむ。たてむきは おんなのこの からだの したを テーブルの ふちに くっつけ（すわっている かんじ。テーブルが まえ）、テーブルは がめんの したまで のばす。フキダシは せっていに かかわらず いつも うえに いろまるの もじ・したに ことばの ぜんぶ（その もじだけ いろつき。を・ん も おなじで、ことばの なかを まるに するのは ふだだけ）。たてむきの フキダシは テーブルに かからない たかさに おさめ、もじも フキダシの たかさに あわせて ちいさく する。とくてんは かこみなしで「3/46まい」。ふだの たてがきは vertical-rl を つかわず、1 もじずつ よこがきの 1em の はこ（`.kru-c`）を たてに つむ（WebKit/iOS Safari は vertical-rl の もじを はこより はんもじ みぎに かく）。ー は 90° まわし（`.bar`）、ちいさい っゃゅょ は みぎうえへ（`.sm`）。WebKit での みため かくにんは `playwright install webkit` と `playwright install-deps webkit` で できる。「ぜんぶ」で あたまの もじが ことばの さきで ない ふだ（を: ほんを よむ・ん: ぱん）は みぎうえの まるを ださず、ことばの なかの その もじを いろまるに する。ちがう ふだは ✕（やわらかい ちゃいろ）と「ちがうよ」で、ただしい ふだの ふちが ひかる。せいかいは ◯ と「せいかい！」。10 まい とる ごとに かずを いって ほめる（「せいかい！ じゅうまい とれたね！ すごい！」＋ `bigWord`、`KRU_TENS`）。ぜんぶ とると 紙ふぶき ＋ 山札 ＋ 大きな「あそぶ」（どこを タップしても はじめから）。せってい: `S.karutaFull`（あたまの もじ / ぜんぶ）・`S.karutaOrder`（`aiueo`/`random`。かえると つぎに はいったとき あたらしい ゲーム）。ちゅうだんは `ponpon.karuta.v1` = `{v:1, deck, slots, cur, taken, order}`。`say(text, rate, onend)` は 3 つめに よみあげ おわりの コールバックを とれる（はなせたら true を かえす）。テスト用に `games.karuta._t()`（`phase`/`slots`/`cur`/`taken`/`deck`/`full`/`order`/`glow`/`face`/`mark`/`ready`/`deckShown`）/ `_fast(on)`（まちじかんを みじかく）/ `_seed(fn)`。
- コントローラー（Gamepad API。Joy-Con など）: `padList()`（つながっている `navigator.getGamepads()`）・`padConnected()`・`padRead()`（まいフレーム: `{x,y,mag,pressed[],down[]}`。スティックは axes (0,1)/(2,3) の つよい ほう、デッドゾーン 0.2。じゅうじキー 12〜15（standard のみ）と ハット axes[9] は ぜんりょく。ボタンは どの ばんごうでも `pressed` に はいる）。`gamepadconnected`/`disconnected` ＋ ホームでは 1 秒ごとに しらべ、かわったら `homeShow()`。`PAD_IDS = {padpon, padwalk}` は `hmVisible()` が つながっていない ときは だす リストから はずす（HORDER の さいご。設定「ホームに だす あそび」には のこし 🎮 バッジ。さいごの 1 つの ガードは コントローラー以外だけ かぞえる）。設定の `#pad-grp`（`S.padRot` = 0/90/180/270 の seg「スティックの むき」: `padRead()` の さいごで スティックの ベクトルを 画面上 時計まわりに まわす。90 で うえ→みぎ。`#pad-st` じょうたい・`#pad-list` id と mapping・`#pad-live` ボタン番号とスティックの まる。`padOpenSettings`/`padCloseSettings` で rAF を とめる）。ゲームは rAF の なかで `padRead()` し、`leave()` で とめる。
- ボタンぽん（`padpon`）: ボタンの ばんごう i → かたち（◯△□⭐♥◆ = i%6、SVG）・いろ（8 しょく i%8）・おと（ドレミソラ i%8）が いつも おなじ。ぽん（1.5 秒で ういて きえる、80ms 以内の おなじ ボタンは むし、12 こまで）・がめんの ティントと きらきら。スティックで くも・ほしが ながれる。がめんを タップしても ぽん。おとだけ（こえなし）。コントローラーが ないと 「🎮 コントローラーの ボタンを おしてね」。テスト用に `games.padpon._t()`（`pops`/`live`/`last`/`raf`/`hint`）。
- おさんぽ（`padwalk`）: スティックで いぬ（`ANI_IMG.inu`）を あるかせ（さいだい 短辺の 45%/秒、スティックの つよさに ひれい）くだもの 5 こを あつめる（うえの トレー `#pw-tray`。ぜんぶで おいわい → 2 秒で つぎの ラウンド）。ボタンで ジャンプ。ゆびで ドラッグしても ゆびの ほうへ あるく。おとだけ。テスト用に `games.padwalk._t()`（`x`/`y`（ステージの CSS px）/`fruits`/`got`/`round`/`hop`/`raf`/`hint`）/ `_place([[x,y]…])`。e2e の にせの コントローラーは `padInit(on)`（`window.__padSet`/`__padBtn`/`__pad.axes`）。
- `assets/face/`（約 13MB）は PRECACHE に入れない。SW が `/assets/face/` を別キャッシュ `ponpon-face-*`（cache-first）に溜める。メッセージ `face`（そろい具合）/ `face-fetch`（ダウンロード）、設定の「オフライン」にボタンあり。名前を上げるときは `FACECACHE` を `ponpon-face-v2` のようにする。
- カメラ検出（おみせやさん）は `/* camdet:begin */`〜`/* camdet:end */` の純粋関数。単体テストはこの範囲を抜き出して実行する。

## 守ること
- 対象は 2 歳児。
  - 失敗や罰の演出はしない。例外は ABC の ☝️ と「No!」、カルタの ✕ と「ちがうよ」（ユーザー指定）。
  - 読み上げはひらがなで渡し、同じ言葉を画面にも大きく出す。
  - タップ領域は 80px 以上。例外: あいうえおの 50音表のセルは小さくてよい（ユーザー了承。できるだけ大きく取る）。
- 外部スクリプト・外部画像は使わない（Google Fonts のみ可）。リポジトリ内の `assets/` の画像は可（相対パスで参照）。`alert`/`confirm`/`prompt` は使わない。表示切替は `el.hidden`。
- 360px 幅で横スクロールを出さない。ホームは縦スクロールなし（ただしスクロールの形だけは一覧を長辺方向にスクロールする。ページ／おもちゃばこはスクロールなし）。
- 絵はオリジナルにする。既存キャラクターや本物の紙幣のデザインはまねしない。

## PWA（ホーム画面に追加・オフライン）
- `manifest.webmanifest` / `sw.js` / `icons/`（相対パスのみ。GitHub Pages のサブパス配下）。SW は https か localhost でだけ登録される（file:// では何もしない）。
- SW の install は PRECACHE を 1 つずつ読み込み、1 つでも失敗したら install を失敗させる（古い SW と古いキャッシュを残す。オフライン端末で空のキャッシュに切り替わって絵が消えるのを防ぐ）。activate で古いキャッシュを消すのは新しいのが揃っているときだけ。ページは起動時に `navigator.storage.persist()` を頼み、SW に `heal`（足りない絵を読み直す）を送る。設定の「オフライン」に揃い具合を出す。
- `index.html` は network-first、他は cache-first。`index.html` 以外のプリキャッシュ対象（manifest・アイコンなど）を変えたら `sw.js` の `CACHE` を上げる。
- `assets/` に画像を足す・差し替えるときは `sw.js` の `PRECACHE` に足し、`CACHE` を上げる（cache-first なので同名差し替えは上げないと更新されない）。
- アイコンは `icons/icon.svg` が元。`PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers node tools/make-icons.js` で PNG を再生成。
- テスト: `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers node tests/pwa.js`（localhost で配信し、manifest・アイコン・SW・オフライン再読込を確認）。
