import unittest
from PIL import Image, ImageDraw
from pack_mascot_v3 import normalize, FRAME_SIZE, BODY_HEIGHT, BASELINE

class PackingTest(unittest.TestCase):
    def body(self, size, box):
        im=Image.new('RGBA',size)
        ImageDraw.Draw(im).rectangle(box,fill=(80,70,60,255))
        return im
    def test_upscales_small_sources_to_same_stature(self):
        small=normalize(self.body((100,120),(40,10,60,110)))
        large=normalize(self.body((300,400),(110,20,190,380)))
        for frame in (small,large):
            box=frame.getchannel('A').point(lambda a:255 if a>100 else 0).getbbox()
            self.assertEqual(frame.size,FRAME_SIZE)
            self.assertLessEqual(abs(box[3]-box[1]-BODY_HEIGHT),2)
            self.assertLessEqual(abs(box[3]-BASELINE),1)
    def test_wide_arms_do_not_reduce_body_height(self):
        frame=normalize(self.body((260,400),(1,20,259,380)))
        box=frame.getchannel('A').getbbox()
        self.assertGreaterEqual(box[3]-box[1],BODY_HEIGHT-2)
    def test_rejects_art_that_would_need_shrinking_to_fit(self):
        with self.assertRaises(ValueError):
            normalize(self.body((500,100),(0,0,499,99)))

    def test_packed_production_frames_match_walk_scale(self):
        import json
        from pathlib import Path
        report=json.loads(Path('docs/design/mascot-audit-v3/geometry.json').read_text())
        self.assertEqual(set(report),{'look','edge','sweater'})
        for name,frames in report.items():
            self.assertEqual(len(frames),10)
            for frame in frames:
                self.assertLessEqual(abs(frame['height']-BODY_HEIGHT),2,(name,frame))
                self.assertLessEqual(abs(frame['baseline']-BASELINE),1,(name,frame))

if __name__=='__main__': unittest.main()

