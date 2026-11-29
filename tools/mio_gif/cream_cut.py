# Dreamina の たて長 動画（704x1248・クリーム色の 背景）の コマを 1まいずつ ぬく。
# つかいかた: ffmpeg -i v.mp4 -vf fps=10 fr/%03d.png → 透かしを ぬる → python3 cream_cut.py fr cut 16
# → 緑(0,200,0)の 上に かさねた GIF を mio_gif.py に わたす（11/29 tubeblack_bob で 使用。 y1190 より 下＝足もと）
import sys,glob,numpy as np
from PIL import Image
from scipy import ndimage as nd
src,dst,thr=sys.argv[1],sys.argv[2],float(sys.argv[3])
BG=np.array([243,233,226])
import os;os.makedirs(dst,exist_ok=True)
for f in sorted(glob.glob(src+'/*.png')):
    a=np.array(Image.open(f).convert('RGB')).astype(float)
    # 背景色は 場所で 少し ちがうので、 よこの 列の 中央値を 行ごとに
    side=np.concatenate([a[:,:120],a[:,-120:]],1);med=np.median(side,1)[:,None,:]
    d=np.sqrt(((a-med)**2).sum(2))
    cand=d<thr
    lab,n=nd.label(cand)
    edge=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    bg=np.isin(lab,list(edge))
    # 中の 穴（うでと 体の すきま など）: 大きくて 背景色に とても 近い ものも 背景
    sizes=nd.sum(cand,lab,range(n+1))
    for i in range(1,n+1):
        if i in edge or sizes[i]<150:continue
        m=lab==i
        if np.median(d[m])<thr*0.5:bg|=m
    fg=~bg
    # 足もとの かげ（灰色っぽい ピンク）を けす
    lum=a.mean(2);H=a.shape[0];yy=np.arange(H)[:,None]
    sh=(yy>1194)&(lum>135)&(lum<212)&((a[...,0]-a[...,2])<62)
    f0=fg.copy();fg&=~sh
    fg|=nd.binary_fill_holes(fg)&f0   # 指の あいだ など かこまれた 所は もどす
    # いちばん 大きい かたまりだけ
    l2,n2=nd.label(fg);
    if n2>1:
        s=nd.sum(fg,l2,range(1,n2+1));fg=l2==(1+int(np.argmax(s)))
    # 足の あいだの 細い 線を けす（下の 方だけ 3x3 で ひらく）
    op=nd.binary_opening(fg,np.ones((5,5)));fg[1190:]=op[1190:]
    # ふちの 1ドット 背景まざりを けずる（背景に 近い ふちだけ）
    er=nd.binary_erosion(fg);rim=fg&~er&(d<thr*1.8);fg&=~rim
    # かみの ふちの うすい 色（背景が まざった 点）を 2回 けずる
    for _ in range(2):
        rim=fg&~nd.binary_erosion(fg)&(lum>185)&((a[...,0]-a[...,2])<45)&(d<70)
        fg&=~rim
    out=np.dstack([a.astype(np.uint8),(fg*255).astype(np.uint8)])
    Image.fromarray(out,'RGBA').save(os.path.join(dst,os.path.basename(f)))
