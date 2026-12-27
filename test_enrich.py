import unittest
from unittest.mock import patch
import enrich as e

class TestSummary(unittest.TestCase):
    def setUp(self):
        self.data={'items':[{'url':str(i)} for i in range(7)]}
        self.src={str(i):'public text '*40 for i in range(7)}
        self.day='2027-01-02'

    @patch('enrich.request_summary',return_value={k:'未说明' for k in e.FIELDS})
    def test_budget_cache(self,call):
        e.process(self.data,self.src,'',self.day)
        call.assert_not_called()
        for _ in range(2):e.process(self.data,self.src,'fake',self.day)
        self.assertEqual(call.call_count,5)
        e.process(self.data,self.src,'fake','2027-01-03')
        self.assertEqual(call.call_count,7)
        self.src['0']+='changed'
        e.process(self.data,self.src,'fake','2027-01-03')
        self.assertEqual(call.call_count,8)

    @patch('enrich.request_summary',side_effect=TimeoutError)
    def test_failure(self,call):
        e.process(self.data,self.src,'fake',self.day)
        self.assertEqual(call.call_count,1)
        self.assertNotIn('ai',self.data['items'][0])

    def test_invalid(self):
        for value in [None,'<img src=x>','https://example.org','']:
            with self.assertRaises(ValueError):e.validate({k:value for k in e.FIELDS})

