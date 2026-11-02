from PIL import Image
from collections import deque
from pathlib import Path
im=Image.open('docs/design/mascot-source/character-poses-v1.png').convert('RGBA')
out=Image.new('RGBA',im.size)
for n in range(16):
    cell=im.crop(((n%4)*256,(n//4)*384,(n%4+1)*256,(n//4+1)*384))
    pixels=cell.getchannel('A').load(); seen=set(); best=[]
    for y in range(384):
        for x in range(256):
            if (x,y) in seen or pixels[x,y]<=100: continue
            q=deque([(x,y)]); seen.add((x,y)); component=[]
            while q:
                px,py=q.popleft(); component.append((px,py))
                for nx,ny in ((px-1,py),(px+1,py),(px,py-1),(px,py+1)):
                    if 0<=nx<256 and 0<=ny<384 and (nx,ny) not in seen and pixels[nx,ny]>100:
                        seen.add((nx,ny)); q.append((nx,ny))
            if len(component)>len(best): best=component
    box=(max(0,min(x for x,y in best)-2),max(0,min(y for x,y in best)-2),min(256,max(x for x,y in best)+3),min(384,max(y for x,y in best)+3))
    frame=cell.crop(box); frame.thumbnail((240,356),Image.Resampling.LANCZOS)
    out.alpha_composite(frame,((n%4)*256+(256-frame.width)//2,(n//4)*384+372-frame.height))
out.save('public/images/brand/character-poses-v1.webp',quality=88,method=6)
print('Normalized bytes:',Path('public/images/brand/character-poses-v1.webp').stat().st_size)

