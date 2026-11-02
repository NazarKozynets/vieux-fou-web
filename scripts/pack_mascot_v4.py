"""Pack v4 additions, preserving raw sheets, rejected B and original walk frames."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageChops
from collections import deque
import json
from pack_mascot_v3 import extract_figures, normalize

ROOT=Path('docs/design/mascot-source')
QA=Path('docs/design/mascot-audit-v4')

def walk_normalize(art):
    box=art.getchannel('A').point(lambda a:255 if a>100 else 0).getbbox()
    art=art.crop(box)
    width=round(art.width*221/art.height)
    if width>192:raise ValueError(f'Walk art too wide: {width}')
    art=art.resize((width,221),Image.Resampling.LANCZOS)
    frame=Image.new('RGBA',(200,240));frame.alpha_composite(art,((200-width)//2,11))
    return frame

def clean_original(frame):
    w,h=frame.size;p=frame.getchannel('A').load();seen=set();best=[]
    for y in range(h):
        for x in range(w):
            if p[x,y]<=100 or (x,y) in seen:continue
            q=deque([(x,y)]);seen.add((x,y));component=[]
            while q:
                a,b=q.popleft();component.append((a,b))
                for nx,ny in ((a-1,b),(a+1,b),(a,b-1),(a,b+1)):
                    if 0<=nx<w and 0<=ny<h and p[nx,ny]>100 and (nx,ny) not in seen:
                        seen.add((nx,ny));q.append((nx,ny))
            if len(component)>len(best):best=component
    mask=Image.new('L',frame.size);mp=mask.load()
    for x,y in best:mp[x,y]=255
    mask=mask.filter(ImageFilter.MaxFilter(15))
    frame.putalpha(ImageChops.multiply(frame.getchannel('A'),mask))
    return frame
def contact(name,frames,cols):
    w,h=frames[0].size;out=Image.new('RGB',(w*cols,(h+24)*((len(frames)+cols-1)//cols)),(27,42,47));d=ImageDraw.Draw(out)
    for i,frame in enumerate(frames):
        x=i%cols*w;y=i//cols*(h+24)
        out.paste(frame,(x,y+24),frame);d.text((x+6,y+4),f'{name} {i:02d}',fill='white')
        frame.save(QA/f'{name}-{i:02d}.png')
    out.save(QA/f'{name}-contact.jpg',quality=94)

def pack():
    QA.mkdir(exist_ok=True)
    recovery=extract_figures(Image.open(ROOT/'recover-v4-source.png').convert('RGBA'),1,4)
    recovery=[normalize(frame) for frame in recovery]
    # Finish at the exact existing idle art, avoiding another generated-pose jump.
    recovery[-1]=Image.open('docs/design/mascot-audit-v3/look-00.png').convert('RGBA')
    strip=Image.new('RGBA',(1280,384))
    for i,frame in enumerate(recovery):strip.alpha_composite(frame,(320*i,0))
    strip.save('public/images/brand/recover-v4.webp',quality=90,method=6)
    contact('recover',recovery,4)
    extra=extract_figures(Image.open(ROOT/'walk-inbetweens-v4-source.png').convert('RGBA'),1,4)
    extra[1]=Image.open(ROOT/'walk-inbetween-b-v4-corrected.png').convert('RGBA')
    extra=[walk_normalize(frame) for frame in extra]
    old=Image.open('public/images/brand/walk-sprite.webp').convert('RGBA')
    original=[]
    for i in range(10):
        frame=Image.new('RGBA',(200,240));frame.alpha_composite(clean_original(old.crop((160*i,0,160*(i+1),240))),(20,0));original.append(frame)
    inserted={0:0,2:1,5:2,7:3};frames=[];order=[]
    for i,frame in enumerate(original):
        frames.append(frame);order.append(f'original-{i}')
        if i in inserted:frames.append(extra[inserted[i]]);order.append(f'inbetween-{inserted[i]}')
    strip=Image.new('RGBA',(2800,240))
    for i,frame in enumerate(frames):strip.alpha_composite(frame,(i*200,0))
    strip.save('public/images/brand/walk-v4.webp',quality=90,method=6)
    contact('walk',frames,7)
    report={'order':order,'recover':[],'walk':[]}
    for name,items in [('recover',recovery),('walk',frames)]:
        for i,frame in enumerate(items):
            box=frame.getchannel('A').point(lambda a:255 if a>100 else 0).getbbox()
            report[name].append({'frame':i,'bbox':box,'height':box[3]-box[1],'baseline':box[3]})
    (QA/'geometry.json').write_text(json.dumps(report,indent=2))
    print(json.dumps({name:[x['height'] for x in report[name]] for name in ['recover','walk']}))
if __name__=='__main__':pack()



