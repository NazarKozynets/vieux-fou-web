import unittest,json,hashlib
from pathlib import Path
from PIL import Image,ImageChops

class Gestures(unittest.TestCase):
    def test_counts_geometry_and_accepted_walk(self):
        report=json.loads(Path('docs/design/mascot-audit-v8/geometry.json').read_text())
        for name,count,columns,rows,duration in [('edge',15,5,3,2100),('sweater',16,4,4,1400)]:
            self.assertEqual(len(report[name]),count)
            self.assertEqual(sum(r['duration_ms'] for r in report[name]),duration)
            with Image.open(f'public/images/brand/{name}-v8.webp') as im:
                self.assertEqual(im.size,(640*columns,384*rows))
            for frame in report[name]:
                self.assertTrue(330<=frame['height']<=354,frame)
                self.assertEqual(frame['baseline'],371)
                self.assertGreater(frame['bbox'][0],0)
                self.assertLess(frame['bbox'][2],640)
        self.assertEqual(report['accepted_walk_sha256'],hashlib.sha256(Path('public/images/brand/walk-v7.webp').read_bytes()).hexdigest())
        anchor=report['edge'][0]['foot_center']
        for frame in report['edge'][1:7]:
            self.assertLessEqual(abs(frame['foot_center']-anchor),1,frame)

    def test_existing_keyframes_remain_complete_and_unchanged(self):
        report=json.loads(Path('docs/design/mascot-audit-v8/geometry.json').read_text())
        for name in ['edge','sweater']:
            for frame in report[name]:
                if not frame['source'].startswith('old-'):continue
                index=int(frame['source'].split('-')[1])
                expected=Image.open(f'docs/design/mascot-audit-v3/{name}-{index:02d}.png').convert('RGBA')
                actual=Image.open(f'docs/design/mascot-audit-v8/{name}-{frame["frame"]:02d}.png').convert('RGBA').crop((160,0,480,384))
                self.assertIsNone(ImageChops.difference(actual,expected).getbbox())

if __name__=='__main__':unittest.main()
