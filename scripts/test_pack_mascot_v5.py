import json
import unittest
from pathlib import Path
from PIL import Image

class V5Assets(unittest.TestCase):
    def test_all_24_slots_have_consistent_scale_and_baseline(self):
        with Image.open('public/images/brand/walk-v5.webp') as atlas:
            self.assertEqual(atlas.size, (5760,240))
        rows=json.loads(Path('docs/design/mascot-audit-v5/geometry.json').read_text())
        self.assertEqual(len(rows),24)
        self.assertEqual(len({r['source'] for r in rows}),24)
        for i,row in enumerate(rows):
            self.assertEqual(row['frame'],i)
            # Alpha-thresholding can discard a few antialiased crown-tip pixels.
            self.assertTrue(218 <= row['height'] <= 221)
            self.assertEqual(row['baseline'],232)
            self.assertEqual(row['source'],f'final-{i}')

    def test_no_duplicate_filler_frames(self):
        hashes=[]
        for i in range(24):
            with Image.open(f'docs/design/mascot-audit-v5/walk-{i:02d}.png') as im:
                hashes.append(im.tobytes())
        self.assertEqual(len(set(hashes)),24)

if __name__=='__main__':
    unittest.main()
