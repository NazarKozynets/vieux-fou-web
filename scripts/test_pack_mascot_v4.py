import unittest,json
from pathlib import Path
from PIL import Image,ImageChops
from pack_mascot_v4 import walk_normalize

class V4Assets(unittest.TestCase):
    def test_sheets_saved_and_counts_correct(self):
        with Image.open('public/images/brand/walk-v4.webp') as walk:
            self.assertEqual(walk.size,(2800,240))
        with Image.open('public/images/brand/recover-v4.webp') as recover:
            self.assertEqual(recover.size,(1280,384))
        report=json.loads(Path('docs/design/mascot-audit-v4/geometry.json').read_text())
        self.assertEqual(len(report['walk']),14)
        self.assertEqual(len(report['recover']),4)
        self.assertEqual(sum(x.startswith('original') for x in report['order']),10)
        self.assertEqual(sum(x.startswith('inbetween') for x in report['order']),4)
        for frame in report['walk']:
            self.assertTrue(218<=frame['height']<=224)
            self.assertEqual(frame['baseline'],232)
        for frame in report['recover']:
            self.assertEqual(frame['height'],354)
            self.assertEqual(frame['baseline'],371)
    def test_return_ends_at_exact_idle_art(self):
        final=Image.open('docs/design/mascot-audit-v4/recover-03.png').convert('RGBA')
        idle=Image.open('docs/design/mascot-audit-v3/look-00.png').convert('RGBA')
        self.assertIsNone(ImageChops.difference(final,idle).getbbox())
    def test_new_walk_frames_can_upscale_without_shrinking_for_stride(self):
        im=Image.new('RGBA',(100,120));im.paste((80,70,60,255),(5,5,95,115))
        box=walk_normalize(im).getchannel('A').getbbox()
        self.assertEqual(box[3]-box[1],221)
        self.assertEqual(box[3],232)
if __name__=='__main__':unittest.main()
