"""Saved frame/scale review, not a recording of the live storefront."""
from pathlib import Path
from PIL import Image, ImageDraw

qa = Path('docs/design/mascot-audit-v4')
old = Path('docs/design/mascot-audit-v3')
frames, durations = [], []
for phase, count, ms in [('look', 10, 140), ('walk-left', 14, 90),
                         ('edge', 10, 140), ('walk-right', 14, 90),
                         ('sweater', 10, 140), ('recover', 4, 140)]:
    for i in range(count):
        if phase.startswith('walk'):
            art = Image.open(qa / f'walk-{i:02d}.png').convert('RGBA')
            art = art.resize((320, 384), Image.Resampling.LANCZOS)
            if phase == 'walk-left':
                art = art.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        else:
            art = Image.open((qa if phase == 'recover' else old) / f'{phase}-{i:02d}.png').convert('RGBA')
        canvas = Image.new('RGB', (320, 412), (27, 42, 47))
        canvas.paste(art, (0, 28), art)
        draw = ImageDraw.Draw(canvas)
        draw.text((10, 8), f'{phase} / {i + 1:02d} / {ms} ms', fill='white')
        draw.line((0, 399, 319, 399), fill=(115, 143, 140))
        frames.append(canvas)
        durations.append(540 if phase == 'recover' and i == 3 else ms)
frames[0].save(qa / 'motion-preview.gif', save_all=True,
               append_images=frames[1:], duration=durations, loop=0, optimize=True)
