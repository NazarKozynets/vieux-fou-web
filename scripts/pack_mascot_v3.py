"""Technical packing of reviewed cutouts, preserving source paintings.
python scripts/pack_mascot_v3.py; requires Pillow. Never use thumbnail(): it cannot upscale.
"""
from pathlib import Path
from PIL import Image, ImageOps, ImageDraw, ImageFilter, ImageChops
from collections import deque
import json

FRAME_SIZE=(320,384)
BODY_HEIGHT=354
BASELINE=371
# Rejected: look4 excessive neck turn; edge0 palm clipped at source boundary.
# Repeat nearest valid pose as a deliberate hold, not an invented intermediate.
SOURCES={
    'look':(5,2,[0,1,2,3,3,5,6,7,8,9]),
    'edge':(10,1,[1,1,2,3,4,5,6,7,8,9]),
    'sweater':(5,2,list(range(10))),
}

def normalize(cell):
    box=cell.getchannel('A').point(lambda a:255 if a>100 else 0).getbbox()
    if not box: raise ValueError('Empty frame')
    art=cell.crop(box)
    width=round(art.width*BODY_HEIGHT/art.height)
    if width>FRAME_SIZE[0]-8:
        raise ValueError(f'Art too wide ({width}px); regenerate instead of shrinking the person')
    art=art.resize((width,BODY_HEIGHT),Image.Resampling.LANCZOS)
    out=Image.new('RGBA',FRAME_SIZE)
    out.alpha_composite(art,((FRAME_SIZE[0]-width)//2,BASELINE-BODY_HEIGHT))
    return out

def extract_figures(im, rows, expected=10):
    w,h=im.size; alpha=im.getchannel('A'); pixels=alpha.load(); seen=set(); figures=[]
    for y in range(h):
        for x in range(w):
            if pixels[x,y]<=100 or (x,y) in seen:continue
            q=deque([(x,y)]);seen.add((x,y));points=[]
            while q:
                px,py=q.popleft();points.append((px,py))
                for nx,ny in ((px-1,py),(px+1,py),(px,py-1),(px,py+1)):
                    if 0<=nx<w and 0<=ny<h and pixels[nx,ny]>100 and (nx,ny) not in seen:
                        seen.add((nx,ny));q.append((nx,ny))
            if len(points)<2000:continue
            x0=min(p[0] for p in points);y0=min(p[1] for p in points)
            x1=max(p[0] for p in points)+1;y1=max(p[1] for p in points)+1
            if y1-y0<100:continue
            box=(max(0,x0-3),max(0,y0-3),min(w,x1+3),min(h,y1+3))
            art=im.crop(box); mask=Image.new('L',art.size); mp=mask.load()
            for px,py in points:mp[px-box[0],py-box[1]]=255
            mask=mask.filter(ImageFilter.MaxFilter(5))
            art.putalpha(ImageChops.multiply(art.getchannel('A'),mask))
            figures.append((((y0+y1)/2)//(h/rows),(x0+x1)/2,art))
    figures.sort(key=lambda item:item[:2])
    if len(figures)!=expected:raise ValueError(f'Expected{expected} isolated figures, found{len(figures)}')
    return [item[2] for item in figures]
def pack():
    root=Path('docs/design/mascot-source'); qa=Path('docs/design/mascot-audit-v3');qa.mkdir(exist_ok=True)
    report={}
    for name,(cols,rows,selection) in SOURCES.items():
        im=Image.open(root/f'{name}-v3-source.png').convert('RGBA')
        if im.getchannel('A').histogram()[0]<im.width*im.height*.2:
            raise ValueError(f'{name}: source is not genuinely transparent')
        figures=extract_figures(im,rows)
        strip=Image.new('RGBA',(3200,384));contact=Image.new('RGB',(1600,818),(27,42,47));draw=ImageDraw.Draw(contact)
        report[name]=[]
        for slot,index in enumerate(selection):
            cell=figures[index]
            if name=='look' and slot>=7:cell=ImageOps.mirror(cell)
            frame=normalize(cell)
            strip.alpha_composite(frame,(slot*320,0))
            frame.save(qa/f'{name}-{slot:02d}.png')
            x=slot%5*320;y=slot//5*409
            contact.paste(frame,(x,y+25),frame)
            draw.text((x+8,y+5),f'{name} {slot:02d} / source {index}',fill='white')
            draw.line((x,y+25+BASELINE,x+319,y+25+BASELINE),fill=(115,143,140))
            box=frame.getchannel('A').point(lambda a:255 if a>100 else 0).getbbox()
            report[name].append({'slot':slot,'source':index,'bbox':box,'height':box[3]-box[1],'baseline':box[3]})
        strip.save(f'public/images/brand/{name}-v3.webp',quality=90,method=6)
        contact.save(qa/f'{name}-contact.jpg',quality=92)
    (qa/'geometry.json').write_text(json.dumps(report,indent=2))
    print(json.dumps({name:[min(x['height'] for x in rows),max(x['height'] for x in rows)] for name,rows in report.items()}))
if __name__=='__main__':pack()


