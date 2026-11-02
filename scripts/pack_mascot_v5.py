"""Pack the harmonized 24-pose painting based on eight keys and16 in-betweens.

Only cutout extraction, rigid scale/translation and atlas packing; no generated
limb warping, dissolves, duplicated filler frames or edits to original sources.
"""
from pathlib import Path
import json
from PIL import Image, ImageDraw
from pack_mascot_v3 import extract_figures

SOURCE = Path('docs/design/mascot-source')
QA = Path('docs/design/mascot-audit-v5')

def walk_normalize(art):
    box=art.getchannel('A').point(lambda a:255 if a>100 else 0).getbbox()
    art=art.crop(box)
    width=round(art.width*221/art.height)
    if width>232: raise ValueError(f'Pose too wide: {width}')
    art=art.resize((width,221),Image.Resampling.LANCZOS)
    frame=Image.new('RGBA',(240,240))
    frame.alpha_composite(art,((240-width)//2,11))
    return frame

def pack():
    QA.mkdir(exist_ok=True)
    art = extract_figures(Image.open(SOURCE / 'walk-v5-final-source.png').convert('RGBA'), 4, 24)
    frames = [walk_normalize(pose) for pose in art]
    order = [f'final-{i}' for i in range(24)]
    atlas = Image.new('RGBA', (5760, 240))
    contact = Image.new('RGB', (1440, 1056), (27, 42, 47))
    draw = ImageDraw.Draw(contact)
    report = []
    for i, frame in enumerate(frames):
        atlas.alpha_composite(frame, (i*240, 0))
        frame.save(QA / f'walk-{i:02d}.png')
        x, y = (i%6)*240, (i//6)*264
        contact.paste(frame, (x, y+24), frame)
        draw.text((x+6, y+5), f'{i:02d} {order[i]}', fill='white')
        box = frame.getchannel('A').point(lambda a:255 if a>100 else 0).getbbox()
        report.append({'frame':i, 'source':order[i], 'bbox':box,
                       'height':box[3]-box[1], 'baseline':box[3]})
    atlas.save('public/images/brand/walk-v5.webp', quality=92, method=6)
    contact.save(QA / 'walk-contact.jpg', quality=95)
    (QA / 'geometry.json').write_text(json.dumps(report, indent=2))
    canvases=[]
    for frame in frames:
        bg=Image.new('RGB', (240, 240), (27,42,47)); bg.paste(frame, (0,0), frame); canvases.append(bg)
    canvases[0].save(QA / 'walk-preview.gif', save_all=True, append_images=canvases[1:],
                     duration=[50,50,50,60]*6, loop=0, optimize=True)
    print(f'Packed {len(frames)} distinct harmonized walking poses')

if __name__ == '__main__':
    pack()
