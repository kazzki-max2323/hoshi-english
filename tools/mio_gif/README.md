# ミオの GIF を ゲームの 絵に する

Gemini で 作った ミオの GIF を、 背景を ぬいて・大きさと 足もとを そろえて・軽い 横ならび PNG に する 道具。

## つかいかた

```
python3 tools/mio_gif/mio_gif.py <GIF> <見た目> --split <動き>:<はじめ>-<おわり>,... [--face right] [--name 日本語名] [--pix 服id] [--preview]
```

例:
```
# いつもの ミオ（浜辺の 背景の 歩き → --sea。 1コマめ 7 を 横向きの 立ち に）
python3 tools/mio_gif/mio_gif.py b.gif whiteskirt_bob --split walk:0-29,stand:7 --face right --sea --base --name "白タンクと 白スカート・ボブ"
python3 tools/mio_gif/mio_gif.py g1.gif tankdenim_longwave --split stand:0-2,blink:3-4,wave:6-26 --name "白タンクと デニム・ゆるふわロング" --pix tank --preview
python3 tools/mio_gif/mio_gif.py g2.gif tankdenim_longwave --split walk:0-29 --face right --bg row --preview
```

- `--preview` で GIF の よこに `_preview.png`（赤い 線＝足の 裏と 体の まん中）が できる。 まず これで コマの 番号と 切りぬきを 見る
- ぬけすぎ（足が 消える）→ `--thr 45`、 背景が のこる → `--thr 75`
- 歩きは ふつう 全コマの 中央値を 背景に して 足を ぬく（`--bg time`）。 背景に 海が あって 足もとに 波が のこる → `--sea`（**青い 服の ときは 使わない**。 デニムが 消える。 その ときは `--bg row`）
- Dreamina などの 動画（mp4）も そのまま わたせる（10コマ/秒の GIF に して 読む）。 背景の 緑が ざらざら → `--key`、 背景が ミント色で 足や はだが 消える → `--thr 35`。 例: `--split cheer:3-30 --key --holes --thr 35`
- `--base` で その 見た目を いつもの ミオに（index.json の base）
- `--face right` の GIF は どの 動きも 左へ 向く とき 反転する
- キャラが 見つからない・となりの 物まで 入る → `--box 150,480`（キャラの いる 横の はんい）

## ファイル名の きまり

```
assets/mio/index.json                 見た目の 一覧（道具が 書きかえる）
assets/mio/<服>_<髪>/<動き>.png       横ならびの コマ
assets/mio/<服>_<髪>/<動き>.json      コマの 数・大きさ・足の 位置（fx,fy）・1コマの ms・向き
```

- **見た目** = `<服>_<髪>`。 小文字と 数字だけ、 `_` は まん中の 1つだけ
  - 服: `tankdenim` `apron` `pajama` `flowerdress` …（色ちがいは `apronpink` の ように つなげる）
  - 髪: `longwave` `bob` `pony` `buns` …
- **動き**（ゲームの ポーズと 同じ 名前）
  | 動き | いつ | なければ |
  |---|---|---|
  | `stand` | ふだん（**かならず いる**） | — |
  | `blink` | stand の 間に 4びょうに 1回 | まばたき なし |
  | `wave` | 手を ふる | stand |
  | `walk` | 歩く（右向きで 作る。 左は 反転） | stand |
  | `cheer` | よろこぶ（ジャンプも そのまま。 `--align-y ground`） | wave |
  | `sweep` | そうじ | stand |
  | `doze` | いねむり | stand |
  | `hold` `shy` `oops` | ドキッと できごと（game/mio-doki.js） | stand |
| `crouch` | しゃがんで 下の たなを ととのえる（お店で ときどき・1回だけ） | stand |
| `stretch` | のびを する（お店で ときどき・1回だけ） | stand |
| `spin` | くるっと 回る（お店で ときどき・1回だけ） | stand |
| `proud` | こしに 手を あてて えっへん（お店で ときどき・1回だけ） | stand |
| `hat` | ぼうしを なおす（お店で ときどき・1回だけ） | stand |
| `heart` | 手で ハート（お店で ときどき・1回だけ。 calm の 見た目では よろこぶ の かわりにも） | shy |
| `jump` | 大ジャンプ（お店で たまーに・1回だけ） | cheer |
| `skip` | その場で スキップ（お店で たまーに・1回だけ） | stand |

- 大きさ: 立った 高さが 192ドット（ゲームの 48マス × 4）。 足の 裏は 下から 2ドット
- 色: 96色の PNG。 1コマ だいたい 5KB（30コマで 150KB くらい）

## ゲームでの 読みこみ（game/mio-gif.js）

- その日の 見た目を index.json から 1つ えらび、 **お店で はじめて ミオを 描く ときに その 見た目の ぶんだけ** 読む
- sw.js の CORE には 入れない。 読んだ 絵は `hoshienglish-mio` に のこる（版を 上げても 消えない）
- index.json の `pix` は game/mio-pix.js の 服の id（服の 名前・ミオの ひとこと・ミナ先生の コメントに 使う）
- `localStorage.hoshi_mioGif` = `off` で 前の ドット絵、 = `<服>_<髪>` で その 見た目に 固定

## お客さん（`--guest`）

- `python3 tools/mio_gif/mio_gif.py <gif> <id> --guest --name '<GUESTS の n>' --split stand:0-1,blink:2-8,happy:9-27` → `assets/guest/<id>/`
- 動き: `stand` `blink` `walk`（右向き・`--face right`）`happy`（売れた）`act`（その人だけの 動き。 立っている 間 9びょうに 1回 頭から 流す）
- `walk` が そろった 人だけ お店に 出る（game/guest-gif.js）。 `localStorage.hoshi_guestGif` = `off` で 前の ドット絵

## クリーム色の 背景の たて長 動画（Dreamina）

- 背景が はだの 色に 近くて `mio_gif.py` だけでは ぬけない → `cream_cut.py` で 先に 1コマずつ ぬき（黒い ふちで 止まる 塗りつぶし・足もとの かげ・かみの ふちの うすい 点を けす）、 緑の 上に かさねた GIF に してから `--box` つきで わたす
- 右下の 「Dreamina AI」の 透かしは コマに する ときに 上の 行の 色で ぬる
- 灰色の 背景（Dreamina の 640x360）は `--thr 25 --box 200,460`（ロゴを はずす・明るい エプロンが ぬけない）
- ころんで カメラが よる 動きは 大きく なりすぎる → `--scale-from 0`（はじめの 立った コマで 大きさを きめる）
- index.json に `"calm": true` → ゆったり（動いた あとは 40〜60びょう 立つ・ジャンプ／スキップ／回る／のびは 50びょうに 1回まで）。 `"xmas": true` → 12/24・25 は かならず その 見た目（長そでの サンタ服 santacoat_bob）
- 立ちだけの 見た目は index.json に `"still": true` → 日がわりに 出て、 その日は お店で 歩かない（MIOGIF.still）
