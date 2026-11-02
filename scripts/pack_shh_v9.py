"""Insert three whole-body shh-to-waist poses; keep all sixteen v8 keys verbatim."""
from pathlib import Path
import hashlib,json
from PIL import Image,ImageDraw
from pack_gestures_v8 import bounds,normalize,foot_center
from pack_mascot_v3 import extract_figures

QA=Path('docs/design/mascot-audit-v9')
def pack():
    QA.mkdir(exist_ok=True)
    base=[Image.open(f'docs/design/mascot-audit-v8/sweater-{i:02d}.png').convert('RGBA') for i in range(16)]
    art=extract_figures(Image.open('docs/design/mascot-source/sweater-v9-shh-source.png').convert('RGBA'),1,3)
    a,b=foot_center(base[6]),foot_center(base[7])
    bridge=[normalize(im,354/(bounds(im)[3]-bounds(im)[1]),a+(b-a)*t,'feet') for im,t in zip(art,[.25,.5,.75])]
    frames=base[:7]+bridge+base[7:]
    labels=[*[f'v8-{i}' for i in range(7)],'shh-chin','shh-chest','shh-waist',*[f'v8-{i}' for i in range(7,16)]]
    durations=[140]*7+[100]*11+[140]
    atlas=Image.new('RGBA',(2560,1920));contact=Image.new('RGB',(1280,1080),(27,42,47));draw=ImageDraw.Draw(contact)
    report=[]
    for i,frame in enumerate(frames):
        atlas.paste(frame,(i%4*640,i//4*384));frame.save(QA/f'sweater-{i:02d}.png')
        small=frame.resize((320,192),Image.Resampling.LANCZOS);x=i%4*320;y=i//4*216
        contact.paste(small,(x,y+24),small);draw.text((x+6,y+5),f'{i:02d} {labels[i]}',fill='white')
        box=bounds(frame);report.append({'frame':i,'source':labels[i],'bbox':box,'baseline':box[3],'duration_ms':durations[i]})
    atlas.save('public/images/brand/sweater-v9.webp',lossless=True,method=6)
    contact.save(QA/'shh-contact.jpg',quality=95)
    manifest={'sweater':report,'preserved_atlas_hashes':{name:hashlib.sha256(Path(f'public/images/brand/{name}').read_bytes()).hexdigest() for name in ['walk-v7.webp','edge-v8.webp','sweater-prop.webp']}}
    (QA/'geometry.json').write_text(json.dumps(manifest,indent=2))
    print('Inserted three complete lowering-hand poses;16 prior keys retained. Total gesture2220ms.')
if __name__=='__main__':pack()
