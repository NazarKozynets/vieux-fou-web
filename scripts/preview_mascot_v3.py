from PIL import Image, ImageDraw
from pathlib import Path
root=Path('docs/design/mascot-audit-v3');frames=[];durations=[]
walk=Image.open('public/images/brand/walk-sprite.webp').convert('RGBA')
for name in ['look','walk-left','edge','walk-right','sweater']:
    for i in range(10):
        if name.startswith('walk'):
            art=walk.crop((i*160,0,(i+1)*160,240)).resize((256,384),Image.Resampling.LANCZOS)
            if name=='walk-left':art=art.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
            frame=Image.new('RGBA',(320,384));frame.alpha_composite(art,(32,0))
        else:frame=Image.open(root/f'{name}-{i:02d}.png').convert('RGBA')
        canvas=Image.new('RGB',(320,412),(27,42,47));canvas.paste(frame,(0,28),frame)
        draw=ImageDraw.Draw(canvas);draw.text((10,8),f'{name} / {i+1:02d} / 140 ms',fill='white');draw.line((0,399,319,399),fill=(115,143,140))
        frames.append(canvas);durations.append(1100 if name=='sweater' and i==9 else 140)
frames[0].save(root/'motion-preview.gif',save_all=True,append_images=frames[1:],duration=durations,loop=0,optimize=True)
