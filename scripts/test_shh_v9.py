import unittest,json,hashlib
from pathlib import Path
from PIL import Image,ImageChops

class ShhBridge(unittest.TestCase):
    def test_preserves_every_existing_whole_body_key(self):
        for i in range(16):
            slot=i if i<7 else i+3
            expected=Image.open(f'docs/design/mascot-audit-v8/sweater-{i:02d}.png').convert('RGBA')
            actual=Image.open(f'docs/design/mascot-audit-v9/sweater-{slot:02d}.png').convert('RGBA')
            self.assertIsNone(ImageChops.difference(expected,actual).getbbox(alpha_only=False))

    def test_bridge_count_timing_and_other_assets(self):
        report=json.loads(Path('docs/design/mascot-audit-v9/geometry.json').read_text())
        slots=report['sweater']
        self.assertEqual(len(slots),19)
        self.assertEqual([x['source'] for x in slots[7:10]],['shh-chin','shh-chest','shh-waist'])
        self.assertEqual(sum(x['duration_ms'] for x in slots),2220)
        for row in slots:self.assertEqual(row['baseline'],371)
        with Image.open('public/images/brand/sweater-v9.webp') as im:self.assertEqual(im.size,(2560,1920))
        for name,expected in report['preserved_atlas_hashes'].items():
            self.assertEqual(hashlib.sha256(Path(f'public/images/brand/{name}').read_bytes()).hexdigest(),expected)
if __name__=='__main__':unittest.main()
