import unittest
from datetime import date
from unittest.mock import patch
import global_search as g

DAY=date(2027,1,1)
proof=dict(air='Round-trip flights covered',bed='Accommodation included',food='Meals provided',china='Open to all nationalities')
hit=dict(title='Student exchange in Fiji',url='https://example.org/call?utm_source=test',
         content=' '.join(proof.values())+' International university students. '*10,date='2026-12-30T11:00:00+08:00')
sample=dict(id=0,name='模拟活动',kind='文化交流',place='斐济',levels=['本科生'],age='18+',eligibility='全球学生',cost='机票住宿餐食',advice='确认资助',start='2027-07-01',end='2027-07-07',deadline='2027-03-01',duration=7,china='world',air='return',bed=True,food=True,fee='unknown',proof=proof)

class TestSearch(unittest.TestCase):
    def setUp(self):
        self.src=g.candidate(hit,DAY)
    def test_strict(self):
        self.assertTrue(g.convert(sample,self.src,DAY)['strong'])
        for k,v in [('china','unclear'),('air','partial')]:
            self.assertFalse(g.convert(dict(sample,**{k:v}),self.src,DAY)['strong'])
    def test_bad_records(self):
        for patch_obj in [dict(deadline='2026-12-31'),dict(end='2027-12-31'),dict(food=False),dict(bed=False),dict(levels=[]),dict(proof=dict(proof,air='made up')),dict(china='excluded')]:
            self.assertIsNone(g.convert(dict(sample,**patch_obj),self.src,DAY))
    def test_real_text_only(self):
        self.assertIsNone(g.candidate(dict(hit,content='',summary=hit['content']),DAY))
        for u in ['javascript:alert(1)','https://user:pw@host.com/','https://127.0.0.1/private']:
            self.assertFalse(g.canonical(u))
    def test_no_key(self):
        data={}
        g.refresh(data,'',DAY)
        self.assertEqual(data['web']['status'],'no_key')
    @patch('global_search.time.sleep')
    @patch('global_search.post')
    def test_batch(self,post,sleep):
        import json
        def api(token,path,payload):
            if path=='/v1/tools/search':
                self.assertTrue(payload['need_content'])
                return dict(results=[hit])
            message={'queries':[]} if payload['max_tokens']==350 else {'items':[sample]}
            return dict(choices=[dict(finish_reason='stop',message=dict(content=json.dumps(message)))])
        post.side_effect=api
        data={}
        g.refresh(data,'fake',DAY)
        self.assertEqual(data['web']['added'],1)
        self.assertEqual(data['web']['screened'],1)
        self.assertEqual(data['web']['rows'][0]['url'],'https://example.org/call')
        g.refresh(data,'fake',DAY)
        self.assertEqual(post.call_count,14)
    @patch('global_search.post',side_effect=g.ApiError('401'))
    def test_unavailable(self,post):
        data={}
        g.refresh(data,'fake',DAY)
        self.assertEqual(data['web']['status'],'failed')
        self.assertEqual(data['web']['errors'],['401'])
    def test_domestic_destination(self):
        for place in ['中国海南','海南省','Hainan, China','中国台湾']:
            self.assertIsNone(g.convert(dict(sample,place=place),self.src,DAY))
    def test_duplicate_event(self):
        row=g.convert(sample,self.src,DAY)
        other=dict(row,original='Other source',url='https://example.org/b',fee='yes')
        self.assertEqual(g.distinct([row,other]),[other])
        self.assertEqual(len(g.distinct([row,dict(other,deadline='2027-05-01')])),2)
