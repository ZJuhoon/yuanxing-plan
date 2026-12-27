import unittest
from unittest.mock import patch
import reviews as m
p=dict(id='aha',title='测试',place='海外',urls=['https://example.org/'])
row=dict(id=0,author='Alice Lee',joined='I volunteered with All Hands and Hearts.',opinion='I was disappointed by the lack of equipment.',tone='差评',channel='个人分享',summary='她参与了志愿服务，亲历了设备短缺，对此感到很失望。')
hit=dict(url='https://example.net/test',title='My experience',content=' '.join([row['author'],row['joined'],row['opinion']]*6))
class Reviews(unittest.TestCase):
 def test_proof(self):
    a=m.article(hit,p)
    for field in ('opinion','joined','author','tone'):
        self.assertFalse(m.extract(a,{**row,field:'not actually present'}))
    self.assertFalse(m.article(dict(hit,content='',snippet=hit['content']),p))
    self.assertFalse(m.article(dict(hit,url='javascript:invalid'),p))
    self.assertFalse(m.article(hit,dict(p,id='trin')))
 def test_disagree(self):
    with patch.object(m,'chat',side_effect=[dict(items=[row]),dict(approved=[dict(id=0,tone='好评')])]):
        self.assertEqual(m.evaluate('',p,[m.article(hit,p)],'2026-12-27'),[])
 def test_publish(self):
    state={}
    with patch.object(m,'search',return_value=[hit]) as s,patch.object(m,'chat',side_effect=[dict(items=[row]),dict(approved=[dict(id=0,tone='差评')])]):
        for d in ('2026-12-27','2026-12-27','2026-12-28'):m.run([p],state,'test',d)
        self.assertEqual(s.call_count,4)
        self.assertEqual(len(state['items']['aha']),1)
        r=state['items']['aha'][0]
        self.assertEqual((r['tone'],r['url']),('差评',hit['url']))
        self.assertNotIn('joined',r)
 def test_outage(self):
    state={'items':{'aha':[dict(url=hit['url'])]}}
    with patch.object(m,'search',return_value=None):m.run([p],state,'test','2026-12-27')
    self.assertTrue(state['items']['aha'])
    self.assertNotIn('aha',state.get('checked',{}))
 def test_rotation(self):
    ps=[dict(p,id=str(i)) for i in range(6)]
    self.assertEqual(m.pick(ps,{'checked':{'0':'2026-12-27'}})[0]['id'],'1')
