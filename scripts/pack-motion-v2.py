"""Pack generated regular 6x4 transparent sequences into normalized WebP atlases.
Run from client/: python scripts/pack-motion-v2.py look|edge|sweater
Only technical sprite packing/encoding; source paintings remain untouched.
"""
from collections import deque
from pathlib import Path
import sys
from PIL import Image, ImageOps
name=sys.argv[1]
im=Image.open(f'docs/design/mascot-source/{name}-v2.png').convert('RGBA')
alpha=im.getchannel('A')
if alpha.histogram()[0] < im.width*im.height*.2:
    raise ValueError('Source must contain genuine alpha transparency; do not pack opaque storyboard')
out=Image.new('RGBA',(1536,1536))
for n in range(24):
    cell=im.crop((round(n%6*im.width/6),round(n//6*im.height/4),round((n%6+1)*im.width/6),round((n//6+1)*im.height/4)))
    w,h=cell.size; pixels=cell.getchannel('A').load(); seen=set(); best=[]
    for y in range(h):
        for x in range(w):
            if (x,y) in seen or pixels[x,y]<=100: continue
            q=deque([(x,y)]); seen.add((x,y)); component=[]
            while q:
                px,py=q.popleft(); component.append((px,py))
                for nx,ny in ((px-1,py),(px+1,py),(px,py-1),(px,py+1)):
                    if 0<=nx<w and 0<=ny<h and (nx,ny) not in seen and pixels[nx,ny]>100:
                        seen.add((nx,ny)); q.append((nx,ny))
            if len(component)>len(best): best=component
    if not best: raise ValueError(f'Empty frame {n}')
    box=(max(0,min(x for x,y in best)-2),max(0,min(y for x,y in best)-2),min(w,max(x for x,y in best)+3),min(h,max(y for x,y in best)+3))
    frame=cell.crop(box)
    if name=='look' and n>=18: frame=ImageOps.mirror(frame)
    frame.thumbnail((240,356),Image.Resampling.LANCZOS)
    out.alpha_composite(frame,(n%6*256+(256-frame.width)//2,n//6*384+372-frame.height))
path=Path(f'public/images/brand/{name}-v2.webp')
out.save(path,quality=88,method=6)
print(path,path.stat().st_size,'bytes, 24 frames, alpha',out.getchannel('A').getextrema())
