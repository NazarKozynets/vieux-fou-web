"""Stabilize approved walking footage and interpolate motion, not character identity.

Requires isolated OpenCV in ../.runtime/motion-tools; no application dependency.
Source artwork is never overwritten. The failed experimental puppet rig is unused.
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path('../.runtime/motion-tools').resolve()))
import cv2
import numpy as np
from PIL import Image, ImageDraw

QA=Path('docs/design/mascot-audit-v6'); QA.mkdir(exist_ok=True)
SOURCE=Path('docs/design/mascot-audit-v4')
SLOTS=[0,2,3,5,6,7,9,10,12,13]  # original approved ten frames, no generated inserts

def premultiply(a):
    a=a.astype(np.float32)/255
    a[:,:,:3]*=a[:,:,3:4]
    return a

def encode(a):
    rgb=np.divide(a[:,:,:3],a[:,:,3:4],out=np.zeros_like(a[:,:,:3]),where=a[:,:,3:4]>0.001)
    return np.uint8(np.clip(np.concatenate([rgb,a[:,:,3:4]],axis=2)*255,0,255))

def build():
    originals=[np.array(Image.open(SOURCE/f'walk-{i:02d}.png').convert('RGBA')) for i in SLOTS]
    master=originals[0]
    layers=[premultiply(a) for a in originals]
    yy,xx=np.mgrid[:240,:200].astype(np.float32)
    frames=[]
    for i,a in enumerate(layers):
        b=layers[(i+1)%len(layers)]
        ga=cv2.cvtColor(np.uint8(a[:,:,:3]*255),cv2.COLOR_RGB2GRAY)
        gb=cv2.cvtColor(np.uint8(b[:,:,:3]*255),cv2.COLOR_RGB2GRAY)
        f=cv2.calcOpticalFlowFarneback(ga,gb,None,0.5,5,25,5,7,1.5,0)
        r=cv2.calcOpticalFlowFarneback(gb,ga,None,0.5,5,25,5,7,1.5,0)
        for j in range(4):
            t=j/4
            wa=cv2.remap(a,xx-t*f[:,:,0],yy-t*f[:,:,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
            wb=cv2.remap(b,xx-(1-t)*r[:,:,0],yy-(1-t)*r[:,:,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
            result=encode(wa*(1-t)+wb*t)
            # Identity and upper costume are pixel-identical, including transparent margins.
            result[:151]=master[:151]
            frame=Image.new('RGBA',(240,240)); frame.paste(Image.fromarray(result),(20,0))
            frames.append(frame)
    atlas=Image.new('RGBA',(1920,1200)); contact=Image.new('RGB',(1920,1360),(27,42,47))
    draw=ImageDraw.Draw(contact)
    for i,frame in enumerate(frames):
        atlas.paste(frame,((i%8)*240,(i//8)*240))
        contact.paste(frame,((i%8)*240,(i//8)*272+32),frame)
        draw.text(((i%8)*240+8,(i//8)*272+8),f'stable {i:02d}',fill='white')
        frame.save(QA/f'stable-{i:02d}.png')
    atlas.save('public/images/brand/walk-v6.webp',lossless=True,method=6)
    contact.save(QA/'stable-contact.jpg',quality=95)
    preview=[]
    palette=contact.quantize(colors=256)
    for frame in frames:
        bg=Image.new('RGB',(240,240),(27,42,47)); bg.paste(frame,(0,0),frame)
        preview.append(bg.quantize(palette=palette,dither=Image.Dither.NONE))
    preview[0].save(QA/'stable-preview.gif',save_all=True,append_images=preview[1:],duration=[40 if i%7==0 else 30 for i in range(40)],loop=0,optimize=False)
    print('40 stable motion frames; one fixed upper-body painting; lossless8x5 atlas.')

if __name__=='__main__':build()
