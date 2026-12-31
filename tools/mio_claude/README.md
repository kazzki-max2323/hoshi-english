# ミオの 絵（Claude が コードで 描く）

- `mio-art.js` … 体・顔・髪・服（LOOKS に 見た目を 足す）
- `motions.js` … お店・2階の 動き、 `motions-fish.js` … 釣り場の 動き（竿の 先 P.tip → json の tip）
- `sets.js` … どの 見た目に どの 動きを 作るか
- 書き出し: `node tools/mio_claude/render.js [見た目...]` → `python3 tools/mio_claude/shrink.py assets/mio`（192色に して 小さく）
- 書き出した あとは assets/mio/index.json の motions を そろえ、 sw.js の CACHE を 1つ 上げる
- 12/31 ユーザー「ミオは動きなくてもいい」→ お店・2階は 立ち絵1まいだけ（index.json の motions は stand だけ・still:true、stand は 1コマ）。ほかの 動きの PNG は のこして ある（index.json の motions に 足せば もどる）。釣り場（fishcap_pony）は そのまま
- 12/31 ユーザー「動き無しで Claude の得意な感じで描いて」「お客さんも合わせて」→ 立ち絵は `mio-still.js`（SVG・光は左上・かげと つや・ふちどり）。`node tools/mio_claude/still.js` で assets/mio/<服>/stand.png と assets/guest/<id>/stand.png（名前つき14人＋通りすがり p1〜p6）を 4倍で 描いて 小さく する。釣り場の ミオ（fishcap_pony）だけは 前の 動く 絵（render.js）のまま
