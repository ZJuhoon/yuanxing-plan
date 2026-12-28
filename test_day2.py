import unittest,json
from unittest.mock import patch
from datetime import date,timedelta
from tempfile import TemporaryDirectory
from pathlib import Path
import channels as c,discover as d,global_search as g,weekly

class DayTwo(unittest.TestCase):
    def test_languages(self):
        for label in ('交换生','volunteer camp','国際交流','국제교류','Jugendaustausch','volontariat','intercambio','scambio','intercâmbio'):
            self.assertTrue(d.kind(label),label)

    def test_gate(self):
        self.assertTrue(d.china_signal('中国籍本科生可报名'))
        self.assertTrue(d.china_signal('国籍不問'))
        for s in ('Open to all countries excluding China','面向全球大学生，不接受中国学生','国籍不問 中国を除く','International applicants welcome'):
            self.assertFalse(d.china_signal(s),s)

    def test_rotation(self):
        seen=set()
        for w in range(4):
            qs=g.queries(date(2027,1,3)+timedelta(days=w*7),[])
            self.assertEqual(len(qs),12)
            seen.update(q.split(' after:')[0] for q in qs[:4])
        self.assertEqual(seen,set(c.QUERIES))

    def test_scope(self):
        s='<li><a href="/info/22/33.htm">海外交换生项目通知</a>'+d.DAY+'</li>'
        rows=c.campus(next(iter(c.CAMPUS)),s+s+s.replace('/info/','https://other.example/info/'),d)
        self.assertEqual(len(rows),1)
        self.assertFalse(c.localize(dict(rows[0]),'本校学生欢迎')['chinaSignal'])
        x=c.localize(dict(rows[0]),'我校在读本科生赴日本交流，资助往返机票及食宿。报名截止日期为2027年3月9日')
        self.assertTrue(x['chinaSignal'] and x['round'] and x['meals'] and x['bed'])
        self.assertEqual(x['deadline'],'2027-03-09')

    def test_past_campus_deadline(self):
        r=c.localize({'campus':'某校','published':'2026-10-10'},'2026 年 10 月 25 日 之前 在系统完成线上报名流程')
        self.assertEqual(r['deadline'],'2026-10-25')

    def test_edition(self):
        known=[dict(id='vbcopen',periods=[['2027-07-01','2027-08-31']])]
        self.assertTrue(c.duplicate('VBC Summer School 2027',known))
        self.assertFalse(c.duplicate('VBC Summer School 2028',known))

    def test_hold(self):
        self.assertEqual(weekly.pending({'items':[{'chinaSignal':False}]},'2027-01-01'),[])

    def test_aggregate(self):
        def read(feed):
            return [dict(url='https://example.org/camp?utm_source=home',title='Youth camp 2031',kind='文化交流',source='example.org',body='Open to all countries. Meals provided.',published=d.DAY,full=True),
             dict(url='https://example.org/b',title='Youth camp 2031 (Funded)',kind='文化交流',source='example.org',body='Students from all countries',published=d.DAY,full=True)]
        with TemporaryDirectory() as tmp:
            path=Path(tmp)
            (path/'projects.json').write_text('[]')
            out=path/'result.js'
            with patch.multiple(d,FEEDS=['example.org'],MAPS=[],OUT=out,ROOT=path,read=read,scan_list=lambda *args:[]):
                d.main()
                d.main()
                data=json.loads(out.read_text('utf8')[len(d.PREFIX):])
                self.assertEqual(len(data['items']),1)
                self.assertNotIn('utm_source',data['items'][0]['url'])
                self.assertEqual(data['scan']['merged'],1)
                self.assertNotIn('_excerpt',data['items'][0])
