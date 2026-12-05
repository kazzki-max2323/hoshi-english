"""鉱山の Gemini 絵を ゲーム用に 切りだす（12/5）
  python3 cut.py sheet <絵.png> <出力フォルダ> <名前1,名前2,...> [--h 96]
      単色背景の 一覧表から かたまりを 左上→右下の 順に 切りだし <名前>.png（とうめい・高さ h）
  python3 cut.py gif <動き.gif> <出力.png> [--n 8] [--h 120] [--from 0 --to 30]
      GIF の 背景を ぬいて 共通の わくで 切り、 n コマを 横ならびの 1まい＋.json（{n,w,h,fx,fy}）
背景色は 画像の 四すみから 自動。 外と つながった 背景だけ ぬく（服の 中の 同じ色は 残す）。"""
import sys,json,argparse
NOMAG=False;BEAM=False
import numpy as np
from PIL import Image
from scipy import ndimage

def bgmask(a,thr):
    global BG
    h,w,_=a.shape;cs=np.array([a[0,0],a[0,w-1],a[h-1,0],a[h-1,w-1]],float);bg=np.median(cs,0);BG=bg
    d=np.sqrt(((a[...,:3].astype(float)-bg)**2).sum(-1));near=d<thr
    lab,n=ndimage.label(near);edge=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    m=np.isin(lab,list(edge))
    # 小さな 背景の すきま（足の あいだ等）も 色が ちかければ ぬく
    m|=(d<thr*0.6)
    return m

def defringe(rgba,bg,it=3):
    # 背景色の まじった ふちを けす（ピンク背景の にじみ）
    a=rgba[...,:3].astype(float);al=rgba[...,3]>0
    bgv=np.array(bg,float);d=np.sqrt(((a-bgv)**2).sum(-1))
    for _ in range(it):
        edge=al&~ndimage.binary_erosion(al)
        bad=edge&(d<170)
        if not bad.any():break
        al=al&~bad
    rgba[...,3]=al*255;return rgba

def clean(alpha,minpx=60):
    lab,n=ndimage.label(alpha)
    if n==0:return alpha
    sz=ndimage.sum(alpha,lab,range(1,n+1));keep=np.isin(lab,[i+1 for i,s in enumerate(sz) if s>=minpx])
    return keep

def sheet(src,out,names,H,thr):
    a=np.array(Image.open(src).convert('RGB'));m=~bgmask(a,thr)
    m=ndimage.binary_opening(m,iterations=1);lab,n=ndimage.label(ndimage.binary_dilation(m,iterations=6))
    objs=ndimage.find_objects(lab);bs=[]
    for i,sl in enumerate(objs):
        if (sl[0].stop-sl[0].start)*(sl[1].stop-sl[1].start)<1500:continue
        bs.append(sl)
    # 行ごと（たての 中心で グループ）→ 左から
    bs.sort(key=lambda s:(s[0].start+s[0].stop)/2);rows=[]
    for s in bs:
        cy=(s[0].start+s[0].stop)/2
        if rows and abs(rows[-1][0]-cy)<a.shape[0]*0.12:rows[-1][1].append(s)
        else:rows.append([cy,[s]])
    order=[s for _,r in rows for s in sorted(r,key=lambda s:s[1].start)]
    print('found',len(order))
    for nm,sl in zip(names,order):
        rgba=np.dstack([a,(m*255).astype(np.uint8)])[sl]
        al=clean(rgba[...,3]>0);rgba[...,3]=al*255;rgba=defringe(rgba,BG)
        ys,xs=np.where(al);rgba=rgba[ys.min():ys.max()+1,xs.min():xs.max()+1]
        im=Image.fromarray(rgba,'RGBA');w=round(im.width*H/im.height)
        im=im.resize((w,H),Image.LANCZOS);im.save(f'{out}/{nm}.png');print(nm,im.size)

def gif(src,out,N,H,f0,f1,thr):
    im=Image.open(src);fr=[]
    for i in range(im.n_frames):
        im.seek(i);fr.append(np.array(im.convert('RGB')))
    fr=fr[f0:f1 or None];idx=np.linspace(0,len(fr),N,endpoint=False).astype(int);fr=[fr[i] for i in idx]
    ms=[~bgmask(a,thr) for a in fr]
    if NOMAG:  # ピンク背景の かげ・光の にじみ（むらさき〜ピンクの 色）を ぜんぶ ぬく
        ms=[m&~((a[...,0].astype(int)-a[...,1]>35)&(a[...,2].astype(int)-a[...,1]>35)) for a,m in zip(fr,ms)]
    if BEAM:  # ヘッドライトの 光（うすい ピンク〜クリーム色）を ぬく
        ms=[ndimage.binary_fill_holes(ndimage.binary_closing(m&~((a[...,2]>165)&(a[...,0]>200)),iterations=2))&m for a,m in zip(fr,ms)]
    ms=[clean(ndimage.binary_opening(m,iterations=1),200) for m in ms];u=np.any(ms,0);ys,xs=np.where(u);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    sc=H/(y1-y0);W=round((x1-x0)*sc);strip=Image.new('RGBA',(W*N,H))
    for k,(a,m) in enumerate(zip(fr,ms)):
        rgba=defringe(np.dstack([a,(m*255).astype(np.uint8)]),BG)[y0:y1,x0:x1]
        strip.paste(Image.fromarray(rgba,'RGBA').resize((W,H),Image.LANCZOS),(k*W,0))
    strip.save(out);# 足もと: いちばん下の 行の 中央
    bot=np.where(u[y1-int((y1-y0)*0.2):y1].any(0))[0];fx=round(((bot.min()+bot.max())/2-x0)*sc)
    j={'n':N,'w':W,'h':H,'fx':int(fx),'fy':H-1,'src':src.split('/')[-1]};json.dump(j,open(out[:-4]+'.json','w'));print(j)

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('mode');p.add_argument('src');p.add_argument('out');p.add_argument('names',nargs='?',default='')
    p.add_argument('--h',type=int,default=96);p.add_argument('--n',type=int,default=8);p.add_argument('--from',dest='f0',type=int,default=0);p.add_argument('--to',dest='f1',type=int,default=0);p.add_argument('--thr',type=float,default=40)
    p.add_argument('--nomag',action='store_true')
    p.add_argument('--beam',action='store_true')
    o=p.parse_args();NOMAG=o.nomag;BEAM=o.beam
    if o.mode=='sheet':sheet(o.src,o.out,o.names.split(','),o.h,o.thr)
    else:gif(o.src,o.out,o.n,o.h,o.f0,o.f1,o.thr)
