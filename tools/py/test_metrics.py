from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

import numpy as np

from metrics import rows
from validate import analyze, low_windows, movement


class MetricsTest(unittest.TestCase):
    def setUp(self):
        self.clip = np.zeros((45, 80, 120), dtype=bool)
        for i, frame in enumerate(self.clip):
            frame[20:40, 10+i:30+i] = True

    def test_identity(self):
        for row in rows(self.clip, self.clip, 30):
            self.assertEqual(row[2:5], [1, 1, 0])
            self.assertEqual(row[-2:], [0, 0])

    def test_offset_and_palette(self):
        for k in (-2, 2):
            for ref in (self.clip, ~self.clip):
                report = list(rows(ref, np.roll(ref, k, axis=0), 0))
                self.assertEqual(report[1][-1], k)
                self.assertAlmostEqual(report[1][3], 18 / 22)

    def test_hold(self):
        still = self.clip[:1].repeat(30, axis=0)
        self.assertIsNone(next(rows(still, still, 0))[-1])
        self.assertIsNone(next(rows(self.clip[:30], still, 0))[-1])

    def test_rolling_threshold_and_alignment(self):
        self.assertEqual(low_windows(np.full(30, .8), 0), [])
        self.assertEqual(low_windows(np.zeros(14), 0), [])
        scores = np.ones(30)
        scores[13:17] = 0
        self.assertGreater(scores[:15].mean(), .8)
        self.assertGreater(scores[15:].mean(), .8)
        self.assertEqual(low_windows(scores, 60), [[62, 88]])

    def test_motion_flags(self):
        still = self.clip[:1].repeat(45, axis=0)
        reverse = self.clip[::-1]
        for ref, ours, expected in [(self.clip, still, 'missing-motion'),
                                    (still, self.clip, 'extra-motion'),
                                    (self.clip, reverse, 'opposite-direction')]:
            for a, b in [(ref, ours), (~ref, ~ours)]:
                data = list(movement(a, b, 60))
                self.assertEqual(data[3][0], 63)
                self.assertEqual(data[3][-1], expected)
        self.assertEqual(next(movement(~still, ~still, 0))[-1], '')

    def test_low_join_window_with_unpadded_score(self):
        ref = np.zeros((45, 120, 160), dtype=np.uint8)
        ours = ref.copy()
        ours[13:17] = 255
        ours[30:] = 255
        with TemporaryDirectory() as work:
            report = analyze(ref, ours, 115, 130, 100, Path(work), {})['full']
        self.assertAlmostEqual(report['agreement'], 13 / 15, places=6)
        self.assertEqual(report['below80'], [[102, 128]])
        self.assertEqual([x['frame'] for x in report['jumps']], [117, 130])

    def test_missing_small_prop_despite_high_agreement(self):
        ref = np.zeros((15, 120, 160), dtype=np.uint8)
        ours = ref.copy()
        ref[:, 50:55, 60:65] = 255
        with TemporaryDirectory() as work:
            report = analyze(ref, ours, 0, 15, 0, Path(work), {'prop': [.25, .25, .75, .75]})
        self.assertGreater(report['full']['agreement'], .99)
        self.assertEqual(report['prop']['fg_iou'], 0)
        self.assertIn('low foreground overlap', report['full']['warnings'][0])
        self.assertIn('missing-foreground', report['prop']['warnings'][-1])


if __name__ == '__main__':
    unittest.main()
