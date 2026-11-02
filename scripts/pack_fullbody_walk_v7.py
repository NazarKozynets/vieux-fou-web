"""Restore complete approved frames. No fixed-body patch, blending or optical flow."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

SLOTS=[0,2,3,5,6,7,9,10,12,13]
SOURCE=Path('docs/design/mascot-audit-v4')
QA=Path('docs/design/mascot-audit-v7')

def pack():
    QA.mkdir(exist_ok=True)
    atlas=Image.new('RGBA',(2400,240)); contact=Image.new('RGB',(1200,528),(27,42,47))
    draw=ImageDraw.Draw(contact); frames=[]
    for i,slot in enumerate(SLOTS):
        source=Image.open(SOURCE/f'walk-{slot:02d}.png').convert('RGBA')
        frame=Image.new('RGBA',(240,240)); frame.paste(source,(20,0))
        atlas.paste(frame,(i*240,0))
        frame.save(QA/f'whole-{i:02d}.png')
        x=i%5*240; y=i//5*264
        contact.paste(frame,(x,y+24),frame)
        draw.text((x+8,y+6),f'whole {i} / original {i}',fill='white')
        frames.append(frame)
    atlas.save('public/images/brand/walk-v7.webp',lossless=True,method=6)
    contact.save(QA/'whole-contact.jpg',quality=95)
    # The shipped pixel data must exactly match the complete approved sources.
    decoded=Image.open('public/images/brand/walk-v7.webp').convert('RGBA')
    for i,slot in enumerate(SLOTS):
        original=np.array(Image.open(SOURCE/f'walk-{slot:02d}.png').convert('RGBA'))
        output=np.array(decoded.crop((i*240+20,0,i*240+220,240)))
        mask=original[:,:,3]>0
        assert np.array_equal(original[mask],output[mask]), f'Whole-body frame {i} was altered'
    print('Ten complete approved frames restored; all visible pixels match, head to feet.')

if __name__=='__main__':pack()
