# 書き出した PNG を 色数 192 の パレットに して 小さく する: python3 tools/mio_claude/shrink.py assets/mio
import sys,glob,os
from PIL import Image
for f in glob.glob(sys.argv[1]+'/*/*.png'):
  im=Image.open(f)
  if im.mode=='P':continue
  q=im.convert('RGBA').quantize(192,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE)
  q.save(f,optimize=True)
