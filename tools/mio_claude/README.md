# ミオの 絵（Claude が コードで 描く）

- `mio-art.js` … 体・顔・髪・服（LOOKS に 見た目を 足す）
- `motions.js` … お店・2階の 動き、 `motions-fish.js` … 釣り場の 動き（竿の 先 P.tip → json の tip）
- `sets.js` … どの 見た目に どの 動きを 作るか
- 書き出し: `node tools/mio_claude/render.js [見た目...]` → `python3 tools/mio_claude/shrink.py assets/mio`（192色に して 小さく）
- 書き出した あとは assets/mio/index.json の motions を そろえ、 sw.js の CACHE を 1つ 上げる
