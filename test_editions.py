import unittest
from datetime import date
import editions as e
import update

class TestEditions(unittest.TestCase):
    def test_retention(self):
        row={'url':'https://example.org/a','title':'Camp','deadline':'2027-01-31','periods':[]}
        data={'items':[row]}
        self.assertEqual(e.archive(data,'2027-01-31'),[])
        data['history']=e.archive(data,'2027-02-01')
        self.assertEqual(len(e.archive(data,'2027-02-02')),1)
        self.assertFalse(e.closed({'periods':[['2027-01-03','2027-02-01'],['2027-06-03','2027-07-09']]},'2027-05-01'))
        self.assertFalse(e.closed({},'2027-12-31'))
    def test_next(self):
        self.assertEqual(e.extract('Next edition: applications open 2 January 2028. Deadline: 5 February 2028.','2027-02-01','2027-06-01'),{'opens':'2028-01-02','deadline':'2028-02-05'})
        self.assertEqual(e.extract('下一届活动时间：2028年7月1日至2028年7月9日','','2027-01-01'),{'start':'2028-07-01','end':'2028-07-09'})
        self.assertFalse(e.extract('Updated 2028-02-01. Application deadline: 3 April 2028.','','2027-01-01'))
        self.assertFalse(e.extract('Next deadline: 30 February 2028','','2027-01-01'))
        self.assertFalse(e.extract('Next deadline: 1 January 2027','','2027-02-01'))
    def test_match(self):
        target=('camp','https://host.org/old','Global Student Camp','2027-03-01',True)
        data={}
        hit=dict(title='Global Student Camp 2028',content='Applications open January 4, 2028')
        day=date(2027,7,1)
        e.consider(data,target,hit,'https://other.org/',day)
        self.assertFalse(data)
        e.consider(data,target,dict(hit,title='Other Camp 2028'),'https://host.org/',day)
        self.assertFalse(data)
        e.consider(data,target,hit,'https://host.org/next',day)
        self.assertEqual(data['upcoming']['camp']['opens'],'2028-01-04')
    def test_epfl(self):
        log=update.scan(dict(id='epfl',status='关注下届',urls=['u']),{},dict(u='Anywhere on Earth Next Deadline: 28th November 2027'))['u']
        self.assertEqual(log['nextDeadline'],'2027-11-28T23:59:00-12:00')
        self.assertNotIn('deadline',log)
