"""Pack reviewed complete gesture paintings. Never splice or warp body parts.

Old approved keyframes are padded verbatim. New paintings undergo only rigid
scale/translation: both gestures keep planted feet at their approved reference.
"""
from pathlib import Path
import hashlib,json
from PIL import Image,ImageDraw
from pack_mascot_v3 import extract_figures

SOURCE=Path('docs/design/mascot-source')
OLD=Path('docs/design/mascot-audit-v3')
QA=Path('docs/design/mascot-audit-v8')
WIDTH,HEIGHT,PAD=640,384,160

def bounds(im):return im.getchannel('A').point(lambda a:255 if a>100 else 0).getbbox()
def old(name,i):
    art=Image.open(OLD/f'{name}-{i:02d}.png').convert('RGBA')
    out=Image.new('RGBA',(WIDTH,HEIGHT));out.paste(art,(PAD,0));return out
def foot_center(im):
    box=bounds(im); foot=im.getchannel('A').crop((0,max(0,box[3]-28),im.width,box[3]))
    b=foot.point(lambda a:255 if a>100 else 0).getbbox();return (b[0]+b[2])/2
def normalize(art,scale,anchor,mode):
    art=art.crop(bounds(art)); art=art.resize((round(art.width*scale),round(art.height*scale)),Image.Resampling.LANCZOS)
    x=round(anchor-(foot_center(art) if mode=='feet' else bounds(art)[0]))
    y=371-bounds(art)[3]
    if x<8 or x+art.width>WIDTH-8:raise ValueError(f'Figure would clip: {x}, {art.width}')
    out=Image.new('RGBA',(WIDTH,HEIGHT));out.alpha_composite(art,(x,y));return out

def save(name,frames,columns,labels,durations):
    rows=(len(frames)+columns-1)//columns
    atlas=Image.new('RGBA',(WIDTH*columns,HEIGHT*rows))
    contact=Image.new('RGB',(320*columns,216*rows),(27,42,47));draw=ImageDraw.Draw(contact)
    report=[]; preview=[]
    for i,frame in enumerate(frames):
        atlas.paste(frame,((i%columns)*WIDTH,(i//columns)*HEIGHT))
        frame.save(QA/f'{name}-{i:02d}.png')
        x=(i%columns)*320;y=(i//columns)*216
        small=frame.resize((320,192),Image.Resampling.LANCZOS)
        contact.paste(small,(x,y+24),small);draw.text((x+6,y+5),f'{i:02d} {labels[i]}',fill='white')
        box=bounds(frame);report.append({'frame':i,'source':labels[i],'bbox':box,'height':box[3]-box[1],'baseline':box[3],'duration_ms':durations[i],'foot_center':foot_center(frame)})
        bg=Image.new('RGB',(WIDTH,HEIGHT),(27,42,47)); bg.paste(frame,(0,0),frame);preview.append(bg)
    atlas.save(f'public/images/brand/{name}-v8.webp',lossless=True,method=6)
    contact.save(QA/f'{name}-contact.jpg',quality=95)
    palette=contact.quantize(colors=256)
    preview=[f.quantize(palette=palette,dither=Image.Dither.NONE) for f in preview]
    preview[0].save(QA/f'{name}-preview.gif',save_all=True,append_images=preview[1:],duration=durations,loop=0,optimize=False)
    return report

def pack():
    QA.mkdir(exist_ok=True)
    wall=extract_figures(Image.open(SOURCE/'edge-v8-inbetweens-source.png').convert('RGBA'),2,6)
    max_height=max(bounds(a)[3]-bounds(a)[1] for a in wall)
    wall_anchor=foot_center(old('edge',0))
    wall=[normalize(a,354/max_height,wall_anchor,'feet') for a in wall]
    edge=[old('edge',0),*wall,*[old('edge',i) for i in range(2,10)]]
    edge_labels=['old-0','reach-0','reach-1','lean-0','lean-1','push-0','release-0',*[f'old-{i}' for i in range(2,10)]]
    durations=[100]*15;durations[4]+=600
    manifest={'edge':save('edge',edge,5,edge_labels,durations)}
    anchor=foot_center(old('sweater',7))
    extras=[]
    for filename in ['sweater-v8-windup-source.png','sweater-v8-release-source.png']:
        arts=extract_figures(Image.open(SOURCE/filename).convert('RGBA'),1,3)
        extras.append([normalize(a,354/(bounds(a)[3]-bounds(a)[1]),anchor,'feet') for a in arts])
    sweater=[*[old('sweater',i) for i in range(8)],*extras[0],old('sweater',8),*extras[1],old('sweater',9)]
    labels=[*[f'old-{i}' for i in range(8)],'windup-0','windup-1','windup-2','old-8','release-0','release-1','release-2','old-9']
    manifest['sweater']=save('sweater',sweater,4,labels,[140]*7+[35]*8+[140])
    manifest['accepted_walk_sha256']=hashlib.sha256(Path('public/images/brand/walk-v7.webp').read_bytes()).hexdigest()
    (QA/'geometry.json').write_text(json.dumps(manifest,indent=2))
    print(f'Packed {len(edge)} wall poses / {len(sweater)} sweater poses; all complete figures.')

if __name__=='__main__':pack()
