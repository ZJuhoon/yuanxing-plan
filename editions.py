"""Keep closed cohorts and associate explicit later notices without extrapolating dates."""
import re
from datetime import date,datetime
from urllib.parse import urlsplit

def host(url):
    return (urlsplit(url).hostname or '').removeprefix('www.')

def closed(row,today):
    periods=row.get('periods') or []
    if row.get('deadline') and row['deadline'][:10]<today:return True
    return bool(periods and all(end<today for _,end in periods))

def archive(data,today):
    result={r['key']:r for r in data.get('history',[])}
    for lane,items in [('每日发现',data.get('items',[])),('全球搜寻',data.get('web',{}).get('rows',[]))]:
        for r in items:
            if not closed(r,today):continue
            key=r['url']+'|'+(r.get('deadline') or r['periods'][-1][1])
            result[key]=dict(key=key,lane=lane,title=r.get('name') or r.get('ai',{}).get('title') or r['title'],
                original=r.get('original') or r.get('title'),levels=r.get('levels',[]),url=r['url'],
                deadline=r.get('deadline',''),periods=r.get('periods',[]))
    return sorted(result.values(),key=lambda r:r['deadline'] or r['periods'][-1][1],reverse=True)

DATE=r'(?:20\d\d[-年]\d{1,2}[-月]\d{1,2}日?|\d{1,2}(?:st|nd|rd|th)? [A-Za-z]{3,9},? 20\d\d|[a-zA-Z]{3,9} \d{1,2}(?:st|nd|rd|th)?,? 20\d\d)'
def iso(raw):
    raw=re.sub(r'(?<=\d)(?:st|nd|rd|th)\b|,|日','',raw,flags=re.I).replace('年','-').replace('月','-')
    for fmt in ('%Y-%m-%d','%d %B %Y','%B %d %Y','%d %b %Y','%b %d %Y'):
        try:return datetime.strptime(raw,fmt).date().isoformat()
        except ValueError:pass
    return ''

def extract(text,after,today,explicit=False):
    """Require a labelled date and a later cohort, not a copyright or article date."""
    result={}
    for field,rx in [
        ('opens',r'applications? (?:will )?open(?:s)?|opening of (?:the )?application round|开放申请|报名开始|申请开放'),
        ('deadline',r'(?:application |next )?deadline|apply by|applications? close|报名截止(?:日期|时间)?|申请截止(?:日期|时间)?'),
        ('start',r'(?:event|program(?:me)?|meeting|camp|forum|course|summit) (?:dates?|starts?)|活动日期|举办时间|活动时间')]:
        for m in re.finditer(r'(?:'+rx+r')\s*(?:on|from|is|为|[:：])?\s*('+DATE+r')',text,re.I):
            dt=iso(m[1])
            if not dt or dt<today or dt<=after:continue
            preceding=text[max(0,m.start()-80):m.start()]
            if not explicit and not re.search(r'next (?:deadline|edition|cohort|round|cycle)|下(?:一)?[届期轮]',preceding+m[0],re.I):continue
            result[field]=dt
            if field=='start':
                end=re.match(r'\s*(?:to|until|through|[-–—至])\s*('+DATE+')',text[m.end():],re.I)
                if end and dt<=iso(end[1]):result['end']=iso(end[1])
            break
    sequence=[result[k] for k in ('opens','deadline','start') if k in result]
    if sequence!=sorted(sequence):return {}
    return result

def identity(s):
    return re.sub(r'[\W_]+','',re.sub(r'\b20\d\d\b','',s.casefold()).split('|')[0].split('(')[0])

def targets(data,projects,day):
    today=day.isoformat()
    checks=[]
    for p in projects:
        last=p.get('localDate') or p.get('deadline','')[:10]
        end=max((b for _,b in p.get('periods',[])),default='')
        if p.get('status')!='关注下届' and not ((last and last<today) or (end and end<today)):continue
        url=p['urls'][0]
        slug=re.sub(r'[-_/]+',' ',urlsplit(url).path).strip()
        series=p.get('match','')
        title=p.get('series') or (series if len(series)>=7 and re.fullmatch(r'[A-Za-z0-9 ]+',series) else slug)
        if len(identity(title))<7:title=p['title']
        checks.append((p['id'],url,title,max(last,end),True))
    for r in data.get('history',[]):
        last=max([r['deadline']]+[b for a,b in r['periods']])
        checks.append((r['key'],r['url'],r['original'],last,False))
    if not checks:return []
    # One new date lookup per lane when possible; rotate without changing API limits.
    chosen=[]
    for group in ([c for c in checks if c[-1]],[c for c in checks if not c[-1]]):
        if group:chosen.append(group[day.toordinal()%len(group)])
    if len(chosen)==1 and len(checks)>1:chosen.append(checks[(day.toordinal()+1)%len(checks)])
    return chosen

def query(target):
    _,url,title,_,_=target
    title=re.sub(r'\b20\d\d\b|[^\w一-龥 ]',' ',title)[:95]
    return 'site:'+host(url)+' '+title+' next edition applications open deadline dates'

def consider(data,target,hit,url,day):
    key,old,title,after,trusted=target
    if not url or host(url)!=host(old):return
    content=' '.join((hit.get('content') or '').split())
    name=hit['title']
    if len(identity(title))<7 or not any(identity(title) in identity(t) for t in (name,content[:350])):return
    years=re.findall(r'\b20\d\d\b',name)
    newer=bool(after and len(years)==1 and years[0]>after[:4])
    info=extract(content,after,day.isoformat(),newer)
    if not info:return
    plans=data.setdefault('upcoming',{})
    prior=plans.get(key,{})
    if prior.get('checked')==day.isoformat():return
    plans[key]=dict(info,url=url,checked=day.isoformat(),official=trusted)
