"""Read dated public announcements. All discoveries stay in the unverified lane."""
import editions, channels, hashlib, sys
import json, re, html, unicodedata
from email.utils import parsedate_to_datetime
from datetime import datetime, timezone, timedelta
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urlsplit, urlunsplit
from urllib.request import Request,urlopen
from pathlib import Path
import xml.etree.ElementTree as ET

FEEDS = [
'www.voluntouring.org/feed/',
'opportunitiescorners.com/feed/',
'opportunitiescorners.com/category/exchange-programs/feed/',
'opportunitiescorners.com/category/conferences/feed/',
'opportunitiesforyouth.org/feed/',
'opportunitiesforyouth.org/category/conferences/feed/',
'opportunitiesforyouth.org/category/training/feed/',
'oyaop.com/feed/',
'www.opportunitiescircle.com/feed/',
'ayfnhq.org/feed/',
'www.youthbreaktheboundaries.com/feed/',
'www.scholarshipregion.com/feed/',
'opportunitiesforyouth.org/category/volunteering/feed/',
'opportunitydesk.org/feed/',
'scholarshipscorner.website/category/conferences/feed/',
'scholarshipscorner.website/category/training-programs/feed/',
'scholarshipscorner.website/category/exchange-programs/feed/',
'www.youthassembly.org/feed/',
'www.profellow.com/feed/',
'scholarshipunion.com/feed/',
'www.opportunityhub.co.uk/feed/',
'www.opportunityforafrica.org/feed/',
'www.youthopportunitieshub.com/feed/']
MAPS=[h+'/sitemap_index.xml' for h in ['opportunitiescorners.com','opportunitiesforyouth.org','opportunitydesk.org','www.opportunitiescircle.com','scholarshipscorner.website']]
ARCHIVE='voluntouring.org'
FEEDS+=channels.RSS+list(channels.CAMPUS)
WINDOW=90
ROOT=Path(__file__).resolve().parent
OUT=ROOT/'site'/'discoveries.js'
PREFIX='window.DISCOVERY = '
CLOCK=datetime.now(timezone(timedelta(hours=8)))
TODAY=CLOCK.date()
DAY=TODAY.isoformat()
TYPES={'国际志愿者':r'volunteer|workcamp|service trip|free food and accommodation|conservation placement','短期游学':r'summer (?:school|program|institute)|winter school|bootcamp|short course|peacebuilding institute|study tour|training camp','文化交流':r'culture|cultural|exchange|ambassador|residenc[yie]|youth camp|film festival|travel scholarship|language camp|study visit','青年论坛':r'summit|assembly|forum|conference|congress|symposium|youth leadership|youth dialogue|convention|leadership camp|youth festival|youth workshop|youth .*workshop|debate championship|youth .*camp|delegate|young leaders'}
TYPES['高校交流']=r'student (?:festival|exchange|competition|conference|leadership|forum|challenge)|international student week|summer academy|summer camp|summer institute|summer fellowship|student mobility|summer exchange|winter program|summer internship|doctoral school|study abroad program|student congress'
SKIP=r'fulbright uk summer|fulbright commission uk|youth leadership certification usa 2027|mcw young leaders fellowship 2027|hsc youth ambassador program 2027|humboldt residency program 2027|people and culture|technology pioneers|fao champion award|french.african foundation|emerson collective|2027 points of light|^(?:registration process|navigating tomorrow|summer programs in)|british academy conferences|hong kong|commonwealth study|africa climate collaborative|women.s entrepreneurship expo 2026|nextgen2030|nature positive universities|crossculture program|global investigative journalism conference|scout adventures volunteer program 2026|high school students only|only for high school|^list of|^summer programs in|^best |top \d+|european games volunteer|^china youth|donald trump|youth ambassadors program|^youth leadership program for|fellowships in|standford|riken cbs|^unil summer|african union|young african|summer research|(?<!summer )internships?|india only|european solidarity corps|^(?:planning your trip|from dialogue|cost breakdown|15 short-term)|african nationals|Rwanda Youth|Zambia Youth|online volunteer|running start|UNICEF USA|youth advisory board|job 20|leadership award|college service grants|indian nationals|only for|tiktok youth|local leads|francophone community|inviting skilled|youth sounding board|HEC undergraduate|global undergraduate exchange|YSEALI|across asean|research fellowship|in china|universit[y] chinese|applicants from africa|uk youth|2025|fellowships? for|european union volunteering|commonwealth young leaders|christmas gifts|remote hawaiian island|online volunteering|reasons to volunteer|pseudoarchaeology|tips for|volunteer day|international volunteer day|volunteer overseas guide|ph\.?d (?:exchange$|scholarship|position|degree)|undergraduate scholarship|masters? scholarship|postdoc|job vacancy|research internship|self.funded track|winner|highlights|awardees|webinar|recap|^how to|^what i|free online|online course|in (?:beijing|china|shanghai)\b|yenching global|youth ambassadors program 2027 in the usa|una-canada|african migration|youth ambassadors program 2027:|arctic youth dialogue 2027|global debate championship 2026|techleaders exchange program 2027|^fully funded vs|European Youth Assembly 2027|serbian organisations|HeR Liberty|Plan International USA|^speakers share|^youth around|^3 reason'
def clean(s):
    s=re.sub(r'(?is)<(script|style|nav|footer|noscript|svg)\b[^>]*>.*?</\1>', ' ',s)
    return ' '.join(html.unescape(re.sub('<[^>]+>',' ',s)).split())
def host(u):return (urlsplit(u).hostname or '').removeprefix('www.')
def safe(u,domain):
    p=urlsplit(u)
    return p.scheme=='https' and host(u)==domain and not (p.port or p.username or p.password) and '\\' not in u
def download(u):
    with urlopen(Request(u,headers={'User-Agent':'OpenHorizons/1.1 (public opportunity feed reader)'}),timeout=30 if 'voluntouring.org/feed/' in u else 14) as f:
        if not safe(f.url,host(u)):raise ValueError()
        data=f.read(3500000)
        return data.decode('utf8','replace')
def kind(name):
    if re.search(SKIP,name,re.I):return ''
    if re.search('回顾|来华|線上限定|純線上|仅线上|仅限外籍',name):return ''
    return next((k for table in (TYPES,channels.TYPES) for k,v in table.items() if re.search(v,name,re.I)),'')
def key(name):
    name=re.sub(r'^the |^\[scholarship opportunity\]:?\s*','',name,flags=re.I)
    s=unicodedata.normalize('NFKC',name).lower()
    s=re.split(r'[|:(–]|\b20\d\d\b',s)[0] if not re.match(r'^.{0,5}20\d\d',s) else s
    return re.sub(r'[^a-z0-9]','',s.replace('programme','program'))[:58]
def parse(feed,raw):
    if '<!ENTITY' in raw.upper():raise ValueError('entity')
    root=ET.fromstring(raw)
    if not root.tag.endswith('rss'):raise ValueError('not RSS')
    rows=[]
    for item in root.findall('.//item')[:60]:
        try:
            name=clean(item.findtext('title',''))[:180]
            typ=kind(name)
            u=html.unescape(item.findtext('link','')).strip()
            if not typ or not safe(u,host('https://'+feed)):continue
            u=urlunsplit(urlsplit(u)._replace(fragment=''))
            published=parsedate_to_datetime(item.findtext('pubDate')).astimezone(CLOCK.tzinfo).date()
            if not 0<=(TODAY-published).days<=WINDOW:continue
            body=clean(item.findtext('{http://purl.org/rss/1.0/modules/content/}encoded') or item.findtext('description') or '')
            rows.append(dict(title=name,url=u,source=host(u),published=published.isoformat(),kind=typ,body=body[:22000]))
        except (ValueError,TypeError,OverflowError,IndexError):continue
    return rows
LAST_POST={}
def read(feed):
    try:
        raw=download('https://'+feed)
        if feed in channels.CAMPUS:return channels.campus(feed,raw,sys.modules[__name__])
        rows=parse(feed,raw)
        dates=[]
        for item in ET.fromstring(raw).findall('.//item')[:60]:
            try:dates.append(parsedate_to_datetime(item.findtext('pubDate')).date())
            except (ValueError,TypeError,IndexError,OverflowError):pass
        if dates:LAST_POST[feed]=max(dates).isoformat()
        return rows
    except Exception as e:
        print(feed,type(e).__name__)
        return None

def candidates(source):
    if source==ARCHIVE:
        for n in range(1,10):
            try:doc=download('https://www.voluntouring.org/'+('' if n==1 else f'page/{n}/'))
            except Exception:
                if n==1:raise
                continue
            urls=list(dict.fromkeys(re.findall(r'https://(?:www\.)?voluntouring.org/20\d\d/\d\d/\d\d/[\w-]+/',doc)))
            if not urls:raise ValueError('archive')
            for u in urls:
                date='/'.join(u.split('/')[-5:-2]).replace('/','-')
                if date>=(TODAY-timedelta(days=WINDOW)).isoformat():yield u,date
            if max('/'.join(u.split('/')[-5:-2]).replace('/','-') for u in urls)<(TODAY-timedelta(days=WINDOW)).isoformat():break
        return
    domain=host('https://'+source)
    def xml(url):
        if not safe(url,domain):raise ValueError('domain')
        raw=download(url)
        if '<!ENTITY' in raw.upper():raise ValueError('entity')
        for el in ET.fromstring(raw):
            loc=el.findtext('{*}loc','').replace('http://','https://',1)
            if safe(loc,domain):yield loc,el.findtext('{*}lastmod','')
    maps=[(dt,u) for u,dt in xml('https://'+source) if re.search(r'/post-sitemap\d*\.xml$',u)]
    if not maps:raise ValueError('map')
    for _,link in sorted(maps,key=lambda p:p[0],reverse=True)[:2]:
        try: entries=list(xml(link))
        except Exception:
            if link==max(maps,key=lambda p:p[0])[1]:raise
            continue
        for u,dt in entries:
            if dt>=(TODAY-timedelta(days=WINDOW)).isoformat():yield u,dt

def article(u):
    try:
        doc=download(u)
        dt=re.search(r'''(?:article:published_time["']\s+content=["']|["']datePublished["']\s*:\s*["'])(20\d\d-\d\d-\d\d)''',doc,re.I)
        if not dt or not 0<=(TODAY-datetime.fromisoformat(dt[1]).date()).days<=WINDOW:return
        h=re.search(r'<h1\b[^>]*>(.*?)</h1>',doc,re.I|re.S) or re.search(r'<title>(.*?)</title>',doc,re.I|re.S)
        name=clean(h[1])[:180]
        typ=kind(name)
        if not typ:return
        body=clean(doc[h.start():])[:18000]
        if len(body)<260:return
        return dict(title=name,url=u,source=host(u),published=dt[1],kind=typ,body=body,full=True)
    except Exception:return

def scan_list(source,seen):
    try:
        urls=dict(candidates(source))
        found=[]
        for u in sorted(urls,key=urls.get,reverse=True):
            slug=u.rstrip('/').split('/')[-1].replace('-',' ')
            if u not in seen and (kind(slug) or (source==ARCHIVE and re.search('community|workaway|farm|hostel|eco village|permaculture|conservation',slug))):
                found.append(u)
        return found[:45]
    except Exception as e:
        print(source,type(e).__name__)
        return None

def event_dates(t):
    """Conservative explicit event labels. Never reuse publication or closing dates."""
    label=r'(?:\b(?:event|conference|program(?:me)?|summit|camp|training|workshop|forum|assembly|exchange|course) dates?|takes? place (?:on|from)|will be held (?:on|from)|will run from)\s*[:–-]?\s*'
    ends=r'(?:st|nd|rd|th)?'
    sep=r'\s*(?:-|–|—|to|until)\s*'
    month=r'([A-Za-z]{3,9})'
    day=r'(\d{1,2})'+ends
    year=r',?\s+(20\d\d)'
    for i,rx in enumerate([day+sep+day+r'\s+'+month+year,month+r'\s+'+day+sep+day+year,day+r'\s+'+month+sep+day+r'\s+'+month+year,month+r'\s+'+day+sep+month+r'\s+'+day+year]):
        m=re.search(label+rx,t,re.I)
        if not m:continue
        if i==0:a,b,c,y=m.groups();e=c
        if i==1:c,a,b,y=m.groups();e=c
        if i==2:a,c,b,e,y=m.groups()
        if i==3:c,a,e,b,y=m.groups()
        try:
            dates=[datetime.strptime(day+' '+mon[:3]+' '+y,'%d %b %Y').date() for day,mon in ((a,c),(b,e))]
            if 0<=(dates[1]-dates[0]).days<=120:return [[v.isoformat() for v in dates]]
        except ValueError:pass
    return []
def student_signals(text):
    rules={
        '本科生':r'\bundergraduates?\b|bachelor.s students?',
        '硕士生':r'\bmaster.s students?|\bmasters? students?|\bMSc students?',
        '博士生':r'\bPh\.?D\.? (?:students?|candidates?)|\bdoctoral (?:students?|candidates?)'
    }
    levels=[level for level,pattern in rules.items() if re.search(pattern,text,re.I)]
    if re.search(r'\b(?:post)?graduate students?\b',text,re.I):
        levels=list(dict.fromkeys(levels+['硕士生','博士生']))
    hint=bool(levels or re.search(r'\b(?:university|college) students?|enrolled (?:at|in) (?:a |an )?(?:university|college)|student exchange|university enrollment',text,re.I))
    return dict(levels=levels,studentHint=hint)
def china_signal(text):
    if channels.blocked(text):return False
    if re.search(channels.WORLD,text,re.I):return True
    """Conservative gate for unverified leads, not proof of acceptance."""
    t=' '.join(unicodedata.normalize('NFKC',text).lower().split())
    if re.search(r'(?:except|excluding|ineligible|not open to|restricted to|only available to|only for|only open to)\b|(?:china|chinese)[^.]{0,80}(?:not eligible|cannot apply|ineligible)|不含中国|不接受中国|中国.{0,12}不得申请',t):
        return False
    return bool(re.search(
        r'\b(?:open to|eligible countries:?|nationality:?|applicants? (?:from|of)|students? (?:from|of)|participants? from|citizens? of|nationals? of|applications? from)\s+(?:students? from |applicants? from |citizens? of )?(?:mainland china|china|chinese (?:nationals|students|citizens)|all (?:countries|nationalities)|any (?:country|nationality)|anywhere in the world)\b'
        r'|\b(?:chinese (?:students|nationals|citizens)|students from china|all nationalities|students worldwide) (?:are (?:welcome|eligible|invited)|can apply|may apply)'
        r'|(?:欢迎|面向|接受|招收)(?:中国(?:大陆)?|全球)(?:高校)?(?:在读|在校)?(?:学生|本科生|硕士生|博士生|研究生)|中国学生可申请',t))

def analyze(r):
    body=r.pop('body')
    if r.get('campus'):
        try:
            body=clean(download(r['url']))
            if len(body)<160:return None
            if not r['published']:
                pub=channels.date_in(body[:500])
                if not pub or not 0<=(TODAY-pub).days<=WINDOW:return None
                r['published']=pub.isoformat()
            r['full']=True
        except Exception:return {'unavailable':True}
    if not r.pop('full',False) and len(body)<1100:
        try:
            page=clean(download(r['url']))
            if len(page)>len(body) and 'Just a moment' not in page:body=page[:12000]
        except Exception:pass
    t=re.split(r'Related Posts|You May Also Like|You might also like|Related Articles',body,flags=re.I)[0]
    def has(rx):return bool(re.search(rx,t,re.I))
    if has(r'only open to (?:U\.?S\.?|Canadian|European|African)|must be (?:a |an )?(?:U\.?S\.?|Canadian|European Union) citizen|applications (?:are |have )?(?:now )?closed'):return None
    if has(r'(?:exclusively|only) (?:for|available to) (?:citizens|residents) of (?!all|any|China)|must (?:be (?:a )?legal residents? of|reside in) (?:the EU|Europe|Canada|the United States)|restricted to (?:EU|American)|only for (?:EU|African)'):return None
    r['selfFlight']=has(r'(?:flights?|airfare|air tickets?|air travel|travel costs?) (?:are |is |will )?(?:not (?:be )?(?:included|covered|reimbursed)|at your own expense)|(?:cover|pay for|arrange) (?:their|your) own (?:flights?|airfare|air tickets?)')
    r['studentOnly']=has(r'must be (?:currently )?(?:enrolled|a (?:full.time )?student)|only open to students')
    
    a=re.search(r'(?:aged?|ages|between the ages of|age limit|age range)[: ]{1,6}(\d\d)\s*(?:to|[-–—]|and)\s*(\d\d)\b',t,re.I)
    age='年龄待核实'
    if a and 11<=int(a[1])<=int(a[2])<=90:age=a[1]+'–'+a[2]+' 岁？'
    elif (a:=re.search(r'(?:at least|aged? (?:at least )?|minimum age (?:of |is )?)\s*(\d\d) years old',t,re.I)):age=a[1]+' 岁起？'
    deadline=''
    date_text=re.sub(r'\b(\d{1,2})\s*(?:st|nd|rd|th)\b',r'\1',t,flags=re.I)
    for m in re.finditer(r'(?:deadline|apply by|applications? close)[:\s–-]*(?:(?:the last date to apply(?: for [^.!?]{1,75})? )?is\s+)?(?:\w+,\s*)?((?:\d{1,2}\s+[a-z]{3,9}|[a-z]{3,9}\s+\d{1,2}),?\s+20\d\d)',date_text,re.I):
        for fmt in ['%d %B %Y','%B %d %Y','%d %b %Y','%b %d %Y']:
            try:deadline=datetime.strptime(m[1].replace(',',''),fmt).date().isoformat();break
            except ValueError:pass
        if deadline:break
    if deadline and deadline<DAY:return None
    if 'ocean decade conference in rio' in r['title'].lower():age='年龄待核实';deadline=''
    # Keep the excerpt outside Pages, for the isolated summarizer step.
    r['_excerpt']=re.sub(r'(?i)https?://\S+|\S+@\S+|(?:\+?\d[\s()-]*){9,}', '[removed]', r['title']+'\n'+t[:5500])
    r['chinaSignal']=china_signal(t)
    r.update(student_signals(r['title']+' '+t))
    r.update(periods=event_dates(t),age=age,deadline=deadline,globalHint=has(r'all (?:countries|nationalities)|any country|from (?:around|across) the world|all over the world|any nationality|worldwide|all nationalities'),
        fee=has(r'(?:application|registration|processing|participation) fee.{0,28}(?:\$|USD|EUR|£|€|\d+ )'),
        flight=has(r'airfare|air ticket|\bflights?\b|air travel|airline tickets?'),
        bed=has(r'lodging|accommodation|hotel stay|housing|room and board'),
        meals=has(r'\bmeals?\b|breakfast|lunch|full board|room and board|food allowance'),
        round=has(r'round.trip (?:economy |international )?(?:airfare|flights?|air tickets?)|return (?:international |economy )?(?:flights?|airfare|air tickets?)'),
        checked=DAY)
    r['contentId']=hashlib.sha256(t[:12000].encode()).hexdigest()
    return channels.localize(r,t)

def analyze_safe(row):
    try:return analyze(dict(row))
    except (ValueError,OverflowError,TypeError,IndexError):return None

def main():
    old=json.loads(OUT.read_text(encoding='utf8')[len(PREFIX):]) if OUT.exists() else {}
    known=json.loads((ROOT/'projects.json').read_text(encoding='utf-8-sig'))
    def eligible(r):
        return (not r.get('periods') or r['periods'][-1][1]>=DAY) and kind(r['title']) and (r['published'] or DAY)>=(TODAY-timedelta(days=WINDOW)).isoformat() and (not r['deadline'] or r['deadline']>=DAY) and not channels.duplicate(r['title'],known)
    history=editions.archive(old,DAY)
    pool={r['url']:r for r in old.get('items',[]) if eligible(r) or
          (not editions.closed(r,DAY) and (r.get('deadline') or r.get('periods')))}
    with ThreadPoolExecutor(7) as workers:
        feeds=list(workers.map(read,FEEDS))
        batch={r['url']:r for rows in feeds if rows for r in rows if eligible(dict(r,deadline=''))}
        listings=MAPS+[ARCHIVE]
        extra=list(workers.map(lambda f:scan_list(f,set(batch)),listings))
        feeds.extend(extra)
        urls=list(dict.fromkeys(u for rows in extra if rows for u in rows))
        # Recheck older listings weekly, always parse genuinely new announcements.
        urls=[u for u in urls if u not in pool or 'contentId' not in pool[u] or pool[u]['checked']<=(TODAY-timedelta(days=7)).isoformat()]
        for item in workers.map(article,urls):
            if item and eligible(dict(item,deadline='')):batch[item['url']]=item
        known_urls={channels.canonical(u) for p in known for u in p['urls']}
        batch={channels.canonical(u):dict(r,url=channels.canonical(u)) for u,r in batch.items() if channels.canonical(u) not in known_urls}
        pool={channels.canonical(u):dict(r,url=channels.canonical(u)) for u,r in pool.items() if channels.canonical(u) not in known_urls and not channels.duplicate(r['title'],known)}
        for r in pool.values():
            if not r.get('contentId'):r['chinaSignal']=False
        fresh=list(batch.values())
        for row,result in zip(fresh,workers.map(analyze_safe,fresh)):
            prev=pool.get(row['url'])
            if result and result.get('unavailable'):continue
            if not result or not eligible(result):pool.pop(row['url'],None);continue
            if prev and prev.get('contentId')==result['contentId'] and not any(result[k] for k in ('flight','bed','meals','globalHint','fee')) and prev.get('flight'):
                result.update({k:prev[k] for k in ('flight','bed','meals','round','globalHint','fee','age','checked')})
            if prev and not result['periods'] and prev.get('periods'):result['periods']=prev['periods']
            if prev and prev.get('contentId')==result['contentId'] and not result['deadline']:result['deadline']=prev['deadline']
            # Keep the queue across runner instances, but recheck changed eligibility or costs.
            tracked=('contentId','chinaSignal','title','deadline','periods','levels','age','globalHint','flight','bed','meals','round','fee','selfFlight')
            if prev and all(result.get(k)==prev.get(k) for k in tracked):
                for k in ('ai','attempt'):
                    if k in prev:result[k]=prev[k]
            result['found']=prev['found'] if prev else DAY
            pool[row['url']]=result
    def rank(r):return (int(bool(r.get('chinaSignal'))),r.get('studentHint',False)*4+r['globalHint']*3+r['flight']+r['bed']+r['meals']+r['round']*3-r['fee']*2-6*r.get('selfFlight',False)+int(r['kind']!='青年论坛'),r['published'])
    unique={}
    for r in sorted(pool.values(),key=rank,reverse=True):
        k=re.sub(r'[^\w]','',unicodedata.normalize('NFKC',re.sub(r'\s*[\[(](?:fully funded|funded)[\])]', '',r['title'],flags=re.I)).casefold().replace('programme','program')) or r['url']
        if k not in unique:unique[k]=r
        else:unique[k]['found']=min(unique[k]['found'],r['found'])
    data={'run':CLOCK.isoformat(timespec='minutes'),'feeds':[dict(source=f,count=None if rows is None else len(rows)) for f,rows in zip(FEEDS+listings,feeds)],'items':list(unique.values())[:400]}
    excerpt={r['url']:r.pop('_excerpt','') for r in data['items']}
    (ROOT/'.notices.json').write_text(json.dumps(excerpt,ensure_ascii=False),encoding='utf8')
    data['history']=history
    previous={r['source']:r for r in old.get('feeds',[])}
    for f in data['feeds']:
        last=previous.get(f['source'],{})
        f['latest']=LAST_POST.get(f['source'],last.get('latest'))
        f['stale']=bool(f['latest'] and f['latest']<(TODAY-timedelta(days=WINDOW)).isoformat())
        f['lastOK']=DAY if f['count'] is not None else last.get('lastOK')
        f['failedDays']=0 if f['count'] is not None else last.get('failedDays',0)+int((old.get('run') or '')[:10]!=DAY or last.get('count') is not None)
    data['scan']=dict(candidates=len(pool),merged=len(pool)-len(unique),held=sum(not r.get('chinaSignal') for r in data['items']),campus=len(channels.CAMPUS))
    print('Screening',data['scan'])
    data['upcoming']=old.get('upcoming',{})
    if 'web' in old:
        data['web']=old['web']
        data['web']['rows']=[r for r in old['web'].get('rows',[]) if not editions.closed(r,DAY)]
    if 'weekly' in old:data['weekly']=old['weekly']
    if 'aiUsage' in old:data['aiUsage']=old['aiUsage']
    OUT.write_text(PREFIX+json.dumps(data,ensure_ascii=False,indent=2).replace('<',r'\u003c')+'\n',encoding='utf8')
    print('Discovery:',sum(x is not None for x in feeds),'feeds,',len(data['items']),'candidates')
if __name__=='__main__':main()



