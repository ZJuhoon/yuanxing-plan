import unittest
from discover import china_signal

class ChinaGate(unittest.TestCase):
    def test_inclusive(self):
        for s in ('Students from all countries', 'Open to Chinese students','面向中国高校在校学生','Applicants of any nationality'):
            self.assertTrue(china_signal(s),s)

    def test_inconclusive_or_excluded(self):
        for s in ('International students welcome', 'Worldwide network in China', 'Open to all countries except China', 'Chinese students are not eligible','不接受中国学生'):
            self.assertFalse(china_signal(s),s)
