import unittest
import numpy as np
from PIL import Image

class StableWalk(unittest.TestCase):
    def test_identity_and_torso_are_pixel_identical_in_every_frame(self):
        master=np.array(Image.open('docs/design/mascot-audit-v4/walk-00.png').convert('RGBA'))
        with Image.open('public/images/brand/walk-v6.webp') as im:
            atlas=np.array(im.convert('RGBA'))
        self.assertEqual(atlas.shape,(1200,1920,4))
        for i in range(40):
            crop=atlas[(i//8)*240:(i//8+1)*240,(i%8)*240:(i%8+1)*240]
            # RGB under fully transparent pixels may be discarded by WebP.
            mask=master[:151,:,3]>0
            self.assertTrue(np.array_equal(crop[:151,20:220][mask],master[:151][mask]),f'Identity changed in frame{i}')

    def test_loop_has_no_isolated_temporal_jump(self):
        frames=[]
        for i in range(40):
            a=np.array(Image.open(f'docs/design/mascot-audit-v6/stable-{i:02d}.png').convert('RGBA')).astype(float)
            frames.append(a[:,:,:3]*a[:,:,3:4]/255)
        changes=np.array([np.abs(a-frames[(i+1)%40]).mean() for i,a in enumerate(frames)])
        self.assertLess(changes.max(),6,changes)
        self.assertLess(changes[-1],2.5*np.median(changes))

if __name__=='__main__':unittest.main()
