import unittest
from unittest.mock import patch
import weekly as w
from datetime import date
DAY='2027-01-03'
TEXT='Round trip airfare is included. '*20
def dataset(n):
 return {'items':[dict(title='foo',found='2026-12-29',url='https://opportunitydesk.org/'+str(i),published='2026-12-27') for i in range(n)]}
def answer(token,prompt,docs,limit):
 return dict(items=[dict(id=d['id'],title='营地',cost='往返',eligibility='待核',advice='请确认',proof=['Round trip airfare is included.']) for d in docs['pages']])
class Weekly(unittest.TestCase):
 def test_rollover(self):
    d=dataset(13)
    d['items'][0]['deadline']='2027-01-02'
    d['items'][-1]['deadline']='2027-01-04'
    with patch('weekly.reread',return_value=TEXT),patch('global_search.chat',side_effect=answer) as chat:
        pages=w.prepare(d,{},DAY)
        self.assertEqual(len(pages),12)
        w.process(d,pages,'x',DAY)
        w.process(d,pages,'x',DAY)
        self.assertEqual(chat.call_count,2)
        self.assertEqual(d['weekly']['accepted'],10)
        self.assertIn('ai',d['items'][-1])
        self.assertEqual(len(w.pending(d,DAY)),2)
        with patch('global_search.post',return_value={'results':[]}),patch('global_search.time.sleep'):
            w.global_search.refresh(d,'x',date.fromisoformat(DAY))
        self.assertEqual(d['aiUsage']['calls'],2)
 def test_missing_evidence(self):
    d=dataset(1)
    with patch('global_search.chat',side_effect=answer):
        w.process(d,{d['items'][0]['url']:'other '*80},'x',DAY)
    self.assertEqual(len(w.pending(d,DAY)),1)
 def test_retry(self):
    d=dataset(1)
    with patch('global_search.chat',side_effect=TimeoutError) as chat:
        w.process(d,{},'',DAY)
        chat.assert_not_called()
        w.process(d,{d['items'][0]['url']:TEXT},'x',DAY)
        self.assertEqual(d['weekly']['errors'],1)
        self.assertEqual(len(w.pending(d,DAY)),1)
 def test_restricted_source(self):
    with patch('discover.download') as get:
        self.assertEqual(w.reread({'url':'https://unlisted.example/test'}),'')
        get.assert_not_called()
