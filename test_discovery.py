import unittest
from email.utils import format_datetime
from datetime import timedelta
from unittest.mock import patch
import discover as d
import update

class CheckDiscovery(unittest.TestCase):
    feed='opportunitiescorners.com/feed/'
    def rss(self,title,delta=0,url='https://opportunitiescorners.com/opportunity/'):
        date=format_datetime(d.CLOCK-timedelta(days=delta))
        xml=f'<rss><channel><item><title>{title}</title><pubDate>{date}</pubDate><link>{url}</link></item></channel></rss>'
        return d.parse(self.feed,xml)
    def test_new_announcement(self):
        for title in ['International Volunteer Program','Youth Summit','Spring Culture Camp','Summer School']:
            self.assertEqual(len(self.rss(title)),1)
    def test_unrelated(self):
        for title in ['PhD exchange','Free Online Course','Conference in China','Winner of youth camp']:
            self.assertFalse(self.rss(title))
    def test_stale(self):
        self.assertFalse(self.rss('Youth Summit',d.WINDOW+1))
    def test_origin(self):
        for url in ['javascript:bad','https://unrelated.example/','http://opportunitiescorners.com/']:
            self.assertFalse(self.rss('International Volunteer',url=url))
    def test_same_project(self):
        self.assertEqual(d.key('ABC Summit 2028 (Fully Funded)'),d.key('ABC Summit 2028 in Peru'))
    @patch('discover.download',return_value='Open to all nationalities aged 18–32. Round-trip flights, meals and hotel stay. Application fee USD 40.')
    def test_hints(self,_):
        row=d.analyze(self.rss('Cultural Exchange')[0])
        self.assertTrue(all(row[k] for k in ('fee','round','flight','meals','bed','globalHint')))
        self.assertIn('18',row['age'])
    @patch('discover.download',return_value='Deadline: 20 January 2020')
    def test_expired(self,_):
        self.assertIsNone(d.analyze(self.rss('Youth conference')[0]))
    def test_failed_source(self):
        self.assertEqual(update.scan({'id':'a','urls':['u']},{'u':{'hash':'old'}},{'u':''})['u']['hash'],'old')
    def test_dates(self):
        self.assertEqual(update.deadline('sg','Deadline 1 February 2027, 11:59 p.m. last time zone'),'2027-02-01T23:59:00-12:00')
        self.assertEqual(update.deadline('gmp','Applications will be accepted until February 28, 2027, 9:00 AM (UTC/GMT +9 hours)'),'2027-02-28T09:00:00+09:00')


    def test_levels(self):
        self.assertEqual(d.student_signals('Undergraduates and PhD students')['levels'],['本科生','博士生'])
        self.assertEqual(d.student_signals('Graduate students')['levels'],['硕士生','博士生'])
        self.assertFalse(d.student_signals('Open to volunteers')['studentHint'])
    @patch('discover.download',return_value='Deadline: 3rd December 2020')
    def test_ordinal(self,_):
        self.assertIsNone(d.analyze(self.rss('Youth summit')[0]))
    @patch('discover.download',return_value='Flights are not included. Free meals and accommodation.')
    def test_exclusions(self,_):
        self.assertTrue(d.analyze(self.rss('Summer school')[0])['selfFlight'])
    @patch('discover.download',return_value='<h1>Student festival</h1><p>Last modified 2027-01-01</p>')
    def test_no_publish_date(self,_):
        self.assertIsNone(d.article('https://example.org/a'))
    def test_event_not_deadline(self):
        self.assertEqual(d.event_dates('Deadline: 1 January 2027'),[])
        self.assertEqual(d.event_dates('Camp dates: 5–7 March 2027'),[['2027-03-05','2027-03-07']])
        self.assertEqual(d.event_dates('Event dates: May 30 to June 2, 2027'),[['2027-05-30','2027-06-02']])
