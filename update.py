"""Refresh the public catalogue without private keys or a backend."""
import editions
import re, hashlib, json, html, sys
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone, timedelta
from urllib.request import Request, urlopen
from urllib.parse import urlsplit

base=Path(__file__).resolve().parent
site=base/'site'
dst=site/'data.js'
prefix='window.CATALOG = '
now=datetime.now(timezone(timedelta(hours=8))).isoformat(timespec="minutes")
def fetch(url):
    try:
        req=Request(url,headers={'User-Agent':'OpenHorizons/1.0 (public scholarship updates)'})
        with urlopen(req,timeout=28) as r:
            if urlsplit(r.url).hostname.removeprefix('www.')!=urlsplit(url).hostname.removeprefix('www.'): raise ValueError()
            blob=r.read(3000000)
            if blob.startswith(b'%PDF'):
                return hashlib.sha256(blob).hexdigest()
            s=blob.decode(r.headers.get_content_charset() or 'utf-8','replace')
        s=re.sub(r'(?is)<(script|style|svg|nav|footer|noscript)\b.*?</\1>', ' ',s)
        t=' '.join(html.unescape(re.sub('<[^>]*>', ' ',s)).split())
        if len(t)<300 or re.search(r'client challenge|captcha|access denied|just a moment|blocked by cloudflare',t[:250],re.I):raise ValueError()
        return t
    except Exception as e:
        print(urlsplit(url).hostname,type(e).__name__)
        return ''
def deadline(id,t):
    if id=='hli':
        m=re.search(r'international applicants, including references, are due by 11:55 PM Pacific Time on January (\d{1,2})(?:st|nd|rd|th)?, 2027',t,re.I)
        if m:return datetime(2027,1,int(m[1]),23,55).isoformat()+'-08:00'
    if id=='gmp':
        m=re.search(r'Applications will be accepted until February (\d{1,2}), 2027, 9:00 AM .UTC/GMT \+9',t,re.I)
        if m:return datetime(2027,2,int(m[1]),9).isoformat()+'+09:00'
    if id=='sg':
        m=re.search(r'Deadline (\d{1,2}) February 2027, 11:59 p.m. last time zone',t,re.I)
        if m:return datetime(2027,2,int(m[1]),23,59).isoformat()+'-12:00'
    if id=='crs' and '2027' in t and '2010' in t and '2012' in t and 'china' not in t.lower().split('application deadlines')[-1].split('application requirements')[0]:
        m=re.search(r'((?:December|January) \d{1,2})(?:st|nd|rd|th)? is also our deadline for ALL COUNTRIES/REGIONS NOT LISTED HERE',t,re.I)
        if m:
            year='2026' if m[1].lower().startswith('dec') else '2027'
            return datetime.strptime(m[1]+' '+year,'%B %d %Y').strftime('%Y-%m-%dT23:59:00-05:00')
    if id=='cern' and '2027' in t and 'openlab' in t.lower():
        m=re.search(r'Before (\d\d/\d\d/2027) at (\d\d:\d\d) \(Geneva Time\)',t)
        if m and m[1][3:5] in ('01','02'):
            return datetime.strptime(' '.join(m.groups()),'%d/%m/%Y %H:%M').isoformat()+'+01:00'
    if id=='epfl':
        m=re.search(r'Next Deadline: (\d{1,2})(?:st|nd|rd|th)? ([A-Za-z]+ \d{4})',t,re.I)
        if m and 'anywhere on earth' in t.lower():
            return datetime.strptime(' '.join(m.groups()),'%d %B %Y').strftime('%Y-%m-%dT23:59:00-12:00')
    if id=='oist':
        m=re.search(r'Fall 2027 Internship ([A-Za-z]+ \d{1,2}, 2027, \d\d:\d\d) \(JST',t)
        if m:return datetime.strptime(m[1],'%B %d, %Y, %H:%M').isoformat()+'+09:00'
    return ''
def scan(p,old,texts):
    out={}
    for url in p['urls']:
        prev=old.get(url,{})
        t=texts[url]
        if not t:
            out[url]={**prev,'failed':True}
            continue
        signals=re.findall(r'(?i)(?:deadline|applications? (?:are |is )?(?:now )?(?:open|closed)|closing date|before \d\d/|fall 2027 internship|eligibility|years old|age criteria|travel expenses|airfare|application fee).{0,88}',t)
        fingerprint=hashlib.sha256((' '.join(signals) if signals else t).encode()).hexdigest()
        changed=prev.get('changed','')
        if prev.get('hash') and fingerprint!=prev['hash']:changed=now
        record={'hash':fingerprint,'checked':now,'changed':changed}
        if url==p['urls'][0]:
            try:d=deadline(p['id'],t)
            except ValueError:d=''
            if p['id']=='epfl' and d:
                record['nextDeadline']=d
                d=''
            if p['id']=='epfl' and not d and 'nextDeadline' not in record:
                record['nextDeadline']=prev.get('nextDeadline') or prev.get('deadline','')
            if p.get('status')=='关注下届' or (p.get('localDate') or p.get('deadline') or '9999')[:10]<now[:10]:
                after=max([p.get('localDate') or p.get('deadline','')[:10]]+[b for a,b in p.get('periods',[])])
                dates=editions.extract(t,after,now[:10])
                if dates:record['upcoming']=dict(dates,url=url,checked=now[:10],official=True)
                elif prev.get('upcoming'):record['upcoming']=prev['upcoming']
            if d:record['deadline']=d
            elif p['id']!='epfl' and prev.get('deadline'):record['deadline']=prev['deadline']
            if p['id']=='uk':
                if re.search(r'applications for [^.!]{0,75}chevening scholarships are now closed',t,re.I):record['phase']='关注下届'
                elif re.search(r'applications for [^.!]{0,75}chevening scholarships are now open',t,re.I):record['phase']='新一轮已开放 · 条款待复核'
            if p['id']=='epfl' and re.search(r'applications are now open\b',t,re.I):record['phase']='官网提示开放 · 请核实批次'
            if p['id']=='turkey' and 'between 10 january and 20 february' in t.lower():
                record['phase']='常规申请季 · 请核实' if '01-10'<=now[5:10]<='02-20' else '按年度招募'
            if p['id']=='press' and 'rolling basis' in t.lower():record['phase']='滚动受理'
            updates=[s for s in signals if re.search(r'\b20\d\d\b|closed|now open|closing date',s,re.I)]
            if updates:record['notice']=' '.join(updates[0].split()[:14]).split(' What you')[0]
        out[url]=record
    return out
def main():
    projects=json.loads((base/'projects.json').read_text(encoding='utf-8-sig'))
    # Keep unconfirmed legacy listings for re-verification, not in the public feed.
    projects=[p for p in projects if not p.get('chinaPending')]
    reviews=base/'review-data.json'
    archive=json.loads(reviews.read_text('utf8')) if reviews.exists() else {}
    for project in projects:
        extra=archive.get('items',{}).get(project['id'],[])
        if extra:project['reviews']=extra+project.get('reviews',[])
    assert len(set(p['id'] for p in projects))==len(projects)>0
    for p in projects:
        assert all(p.get(k) for k in 'title place age eligibility cover extra tip urls'.split())
        assert (site/'images'/(p['photo']+'.jpg')).is_file()
        assert all(u.startswith('https://') for u in p['urls'])
        for review in p.get('reviews',[]):
            assert all(review[k].strip() for k in ('author','source','when','summary'))
            assert review['url'].startswith('https://') and urlsplit(review['url']).hostname
        if p['deadline']:assert datetime.fromisoformat(p['deadline']).tzinfo
    old=json.loads(dst.read_text(encoding='utf8')[len(prefix):]) if dst.exists() else {}
    urls=list(dict.fromkeys(u for p in projects for u in p['urls']))
    logs=old.get('logs',{})
    if '--build' not in sys.argv:
        with ThreadPoolExecutor(5) as pool:texts=dict(zip(urls,pool.map(fetch,urls)))
        logs={u:v for p in projects for u,v in scan(p,logs,texts).items()}
        print('Sources reached:',sum(bool(t) for t in texts.values()),'/',len(urls))
        print('Parsed deadlines:',[v['deadline'] for v in logs.values() if v.get('deadline')])
    obj={'reviewReport':archive.get('report',{}),'run':old.get('run','') if '--build' in sys.argv else now,'projects':projects,'logs':logs}
    dst.write_text(prefix+json.dumps(obj,ensure_ascii=False,indent=2).replace('<',r'\u003c')+'\n',encoding='utf8')
if __name__=='__main__':main()
