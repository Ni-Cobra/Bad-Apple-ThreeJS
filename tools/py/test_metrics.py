import unittest

import numpy as np

from metrics import rows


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


if __name__ == '__main__':
    unittest.main()
