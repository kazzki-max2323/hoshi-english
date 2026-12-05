"""Gemini の 4x4 タイルセット（1マス=幅の1/4）→ 64px タイルを 横に ならべた z<n>.png
  python3 atlas.py <タイルセット.png> <出力 z?.png> [--quad] [--faces 0,2,1] [--floors 0,0,1,0,2,0,3,0,0,1,0,0] [--stair 別の.png]
  0〜5 床 / 6〜8 かべの 正面（6 ふつう・7 とくべつ・8 もう1つ） / 9 かべの 上 / 10 階段
  --quad … 床の マスが 2x2 の 石に わかれている とき（左上 1/4 を 1タイルに）"""
import sys,argparse
from PIL import Image
T=64
p=argparse.ArgumentParser();p.add_argument('src');p.add_argument('out');p.add_argument('--quad',action='store_true');p.add_argument('--faces',default='0,2,1');p.add_argument('--floors',default='0,0,1,0,2,0,3,0,0,1,0,0');p.add_argument('--stair',default='');p.add_argument('--fh',type=float,default=0.56)
o=p.parse_args()
src=Image.open(o.src).convert('RGB');C=src.width//4;S=C//2 if o.quad else C;pad=4
def cell(cx,cy,q=0):
    x=cx*C+(q%2)*S;y=cy*C+(q//2)*S
    return src.crop((x+pad,y+pad,x+S-pad,y+S-pad)).resize((T,T),Image.LANCZOS)
f=[int(v) for v in o.floors.split(',')];fl=[cell(f[i],f[i+1],(i//2)%4 if o.quad else 0) for i in range(0,12,2)]
top=src.crop((C+C//8,3*C+C//8,2*C-C//8,4*C-C//8)).resize((T,T),Image.LANCZOS)
def face(cx):
    rock=src.crop((cx*C+pad,2*C+pad,cx*C+C-pad,2*C+int(C*o.fh))).resize((T,int(T*0.62)),Image.LANCZOS)
    t=top.copy();t.paste(rock,(0,T-rock.height));return t
faces=[face(int(v)) for v in o.faces.split(',')]
st=(Image.open(o.stair).convert('RGB').resize((T,T),Image.LANCZOS) if o.stair else cell(0,3))
tiles=fl+faces+[top,st]
A=Image.new('RGB',(T*len(tiles),T))
for i,t in enumerate(tiles):A.paste(t,(i*T,0))
A.save(o.out);print('ok',o.out)
