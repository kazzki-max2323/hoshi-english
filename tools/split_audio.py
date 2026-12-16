"""大きな音声 audio/<名前>.mp3 を 20びょうくらいの 小さな mp3 に 切りわける（音声が 出るまでの 待ち時間を へらす）。

  python tools/split_audio.py audio            # audio/*.mp3 を ぜんぶ
  python tools/split_audio.py audio es fix     # 名前を 指定

- 切るのは 単語・セリフの あいだの 無音のところだけ（1つの 言葉が 2つの ファイルに またがらない）。
- mp3 の フレームを そのまま コピーするので 音は 落ちない（作りなおさない）。
- できる物: audio/parts/<名前>.<番号>.<中身のハッシュ>.mp3 と audio/parts/index.json
  index.json = {名前: [[はじまりの秒, ファイル名], ...]}  （秒は もとの <名前>.json と 同じ じかん）
- 切ったら もとの audio/<名前>.mp3 は 消す（.json は のこす。game.js が 単語の 場所を 見る）。
- make_audio / make_fix / make_trim / make_voice の あとに かならず これを 動かす。
"""
import glob, hashlib, json, os, sys

out = sys.argv[1]
names = sys.argv[2:] or sorted(os.path.basename(f)[:-4] for f in glob.glob(f"{out}/*.mp3"))
PD = f"{out}/parts"
os.makedirs(PD, exist_ok=True)
IXF = f"{PD}/index.json"
IX = json.load(open(IXF)) if os.path.exists(IXF) else {}
TARGET = 20.0  # だいたい このくらいの 長さで 切る

BR = {1: [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320],     # MPEG-1 L3
      2: [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160]}        # MPEG-2/2.5 L3
SRT = {3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000]}


def frames(b):
    """(バイト位置, 長さ, 秒) の フレーム一覧。先頭の ID3 と Xing/Info フレームも 1つの フレームとして 数える"""
    i, fs = 0, []
    if b[:3] == b"ID3":
        i = 10 + ((b[6] << 21) | (b[7] << 14) | (b[8] << 7) | b[9])
    while i + 4 <= len(b):
        h = int.from_bytes(b[i:i + 4], "big")
        if (h >> 21) & 0x7FF != 0x7FF:
            i += 1
            continue
        ver, layer, bri, sri, pad = (h >> 19) & 3, (h >> 17) & 3, (h >> 12) & 15, (h >> 10) & 3, (h >> 9) & 1
        if layer != 1 or ver == 1 or bri in (0, 15) or sri == 3:
            i += 1
            continue
        sr = SRT[ver][sri]
        if ver == 3:
            n, spf = 144000 * BR[1][bri] // sr + pad, 1152
        else:
            n, spf = 72000 * BR[2][bri] // sr + pad, 576
        fs.append((i, n, spf / sr, sr))
        i += n
    return fs


def is_info(b, f):
    s = b[f[0]:f[0] + f[1]]
    return b"Xing" in s or b"Info" in s


for nm in names:
    src = f"{out}/{nm}.mp3"
    if not os.path.exists(src):
        print("ない:", src)
        continue
    b = open(src, "rb").read()
    m = json.load(open(f"{out}/{nm}.json")) if os.path.exists(f"{out}/{nm}.json") else {}
    fs = frames(b)
    if fs and is_info(b, fs[0]):  # 時間を もたない 最初の Info フレームは 1つめの ファイルだけに
        fs = fs[1:]
    # 言葉の はじまりと おわり → 切ってよい ところ（あいだの 無音の まんなか）
    segs = sorted(v for v in m.values())
    cuts = [0.0]
    last = 0.0
    for a, c in zip(segs, segs[1:]):
        endA, startC = a[0] + a[1], c[0]
        if startC - endA < 0.15:
            continue
        mid = (endA + startC) / 2
        if mid - last >= TARGET:
            cuts.append(mid)
            last = mid
    # 切る秒 → フレーム番号（その秒より 前の いちばん 近い フレームの さかい目）
    t, starts, ci = 0.0, [], 0
    for k, f in enumerate(fs):
        if ci < len(cuts) and t + f[2] > cuts[ci]:
            starts.append((k, t))
            ci += 1
        t += f[2]
    for old in glob.glob(f"{PD}/{nm}.*.mp3"):
        os.remove(old)
    lst = []
    for j, (k, t0) in enumerate(starts):
        k2 = starts[j + 1][0] if j + 1 < len(starts) else len(fs)
        data = b[fs[k][0]:fs[k2 - 1][0] + fs[k2 - 1][1]]
        h = hashlib.sha1(data).hexdigest()[:8]
        fn = f"{nm}.{j}.{h}.mp3"
        open(f"{PD}/{fn}", "wb").write(data)
        # 小さい mp3 は 先頭の Info が ないので、ブラウザは エンコーダの おくれ（1105サンプル）ぶん うしろに ずれて 鳴らす
        # → 「この ファイルの 0びょう」= もとの 時間で t0 - 1105/sr
        lst.append([round(t0 - 1105 / fs[k][3], 4), fn])
    IX[nm] = lst
    os.remove(src)
    print(nm, len(fs), "フレーム →", len(lst), "こ")

json.dump(dict(sorted(IX.items())), open(IXF, "w"), ensure_ascii=False, separators=(',', ':'))
