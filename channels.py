"""Daily public sources and conservative language rules. No credentials."""
import re, html, unicodedata
from datetime import date
from urllib.parse import urljoin,urlsplit,urlunsplit,parse_qsl,urlencode

RSS="""www.allhandsandhearts.org/feed/
www.peaceboat-us.org/feed/
www.eurodesk.eu/feed/
www.scambieuropei.info/feed/
www.estudarfora.org.br/feed/
partiuintercambio.org/feed/
www.scholars4dev.com/feed/
scholarshipscorner.website/feed/
www.fundacioncarolina.es/feed/
trailteam.is/feed/
headwayinstitute.org/feed/
www.iswi.org/feed/
www.touteleurope.eu/feed/""".split()
CAMPUS={
 'ie.usst.edu.cn/8800/list.htm':'上海理工大学',
 'ie.usst.edu.cn/8802/list.htm':'上海理工大学',
 'ie.usst.edu.cn/8754/list.htm':'上海理工大学',
 'www.law.tsinghua.edu.cn/gjjl/jldt.htm':'清华大学法学院',
 'ghc.sicau.edu.cn/gjjl2/xjjlxm.htm':'四川农业大学',
 'oice.neepu.edu.cn/jlhz/xsjl.htm':'东北电力大学',
 'ugrs.zju.edu.cn/dwjlfwpt/main.htm':'浙江大学',
 'abroad.bit.edu.cn/xwtz/index.htm':'北京理工大学',
 'fao.sdust.edu.cn/':'山东科技大学',
 'www.law.sdu.edu.cn/xysh/tzgg.htm':'山东大学法学院'
}
QUERIES=[
 '中国大学生 海外 文化交流 资助 往返机票 食宿 个人报名',
 'open to all nationalities university students cultural camp return flights meals accommodation',
 '中国人 大学生 国際交流 募集 往復航空券 宿泊 食費',
 '중국 대학생 국제교류 모집 왕복 항공료 숙박 식비',
 'Jugendaustausch alle Nationalitäten Studierende Flugkosten Unterkunft Verpflegung',
 'échange jeunes toutes nationalités étudiants billets avion hébergement repas',
 'intercambio jóvenes todas las nacionalidades vuelos alojamiento comidas',
 'scambio studenti tutte le nazionalità voli vitto alloggio',
 'intercâmbio estudantes todas as nacionalidades passagens hospedagem alimentação']
TYPES={
 '国际志愿者':r'志愿者|志願者|ボランティア|자원봉사|Freiwilligen|volontariat|voluntariado|volontariato|campo di lavoro',
 '短期游学':r'暑校|暑期学校|寒假项目|游学|海外研修|夏令营|冬令营|サマースクール|여름학교|Sommerschule|école d.été|escuela de verano|scuola estiva|curso de verão',
 '文化交流':r'海外交流|交换生|交換留学|短期交流|国际交流项目|暑期项目|国际学生节|国際交流|국제교류|Jugendaustausch|échange de jeunes|intercambio|scambio|intercâmbio',
 '青年论坛':r'青年论坛|青年峰会|青年会議|청년 포럼|Jugendforum|forum des jeunes|foro juvenil|forum giovanile|fórum juvenil'}
BLOCK=r'不接受中国|不含中国|中国.{0,12}(?:不得|不可|不能|除外)|中国(?:大陆)?(?:学生|公民)不(?:能|可|符合)|not (?:open|available) (?:for|to) china|china (?:is )?excluded|中国を除|중국 제외|excluding|except\b|not open to|not eligible|ineligible|EU citizens only|EU residents only|only (?:for|open to|available to)|must (?:reside|be (?:a |an )?(?:citizen|resident|national))|nur für|hors chine|excepto china|esclusa la cina|exceto china|仅限外籍|仅限外国|仅限非中国|限港澳台'
WORLD=r'所有国籍均可申请|面向全球(?:大学生|高校学生)|中国籍(?:在校)?(?:大学生|本科生|研究生|学生)可(?:报名|申请)|中国人学生対象|国籍不問|국적 무관|중국 대학생 대상|offen für alle nationalitäten|ouvert\w* (?:à|aux) toutes (?:les )?nationalités|abiert\w* a todas las nacionalidades|apert\w* a tutte le nazionalità|abert\w* a todas as nacionalidades|open to (?:students |applicants )?from (?:any|all) countr(?:y|ies)|students of all nationalities (?:are welcome|can apply)'
def blocked(s):
    return bool(re.search(BLOCK,unicodedata.normalize('NFKC',s),re.I))
def canonical(url):
    u=urlsplit(url)
    q=[(k,v) for k,v in parse_qsl(u.query,keep_blank_values=True) if not k.lower().startswith(('utm_','fbclid','gclid'))]
    return urlunsplit(u._replace(fragment='',query=urlencode(q)))
def date_in(s):
    m=re.search(r'(20\d\d)[./年-](\d{1,2})[./月-](\d{1,2})',s)
    if m:
        try:return date(*map(int,m.groups()))
        except ValueError:pass

def campus(feed,raw,d):
    root='https://'+feed
    if not re.search(r'<a\s',raw,re.I):raise ValueError('not a list')
    found={}
    for m in re.finditer(r'<a\b([^>]*?)href=["\x27]([^"\x27]+)["\x27]([^>]*)>(.*?)</a>',raw,re.I|re.S):
        u=canonical(urljoin(root,html.unescape(m[2])))
        if not d.safe(u,d.host(root)) or not re.search(r'/(?:info/|20\d\d/|[^/]+/[a-z0-9]{20,}\.htm)',u):continue
        alt=re.search(r'title=["\x27]([^"\x27]+)',m[1]+m[3],re.I)
        name=d.clean(alt[1] if alt else m[4])[:150]
        typ=d.kind(name)
        if not typ or re.search('回顾|名单|公示|总结|简报|新闻|来华|赴华|港澳|台湾|香港|澳门',name):continue
        if not re.search('通知|报名|申请|招募|选拔|遴选|交换生项目|暑期学校|冬令营|夏令营',name):continue
        snippet=raw[m.end():m.end()+220].split('</li>')[0].split('</tr>')[0].split('<a ')[0]
        pub=date_in(d.clean(snippet)) or date_in(re.sub(r'/(20\d\d)/(\d\d)(\d\d)/',r'/\1-\2-\3/',u))
        if pub and not 0<=(d.TODAY-pub).days<=d.WINDOW:continue
        found[u]=dict(url=u,title='【'+CAMPUS[feed]+' · 校内】'+name,kind=typ,source=d.host(root),campus=CAMPUS[feed],published=pub.isoformat() if pub else '',body='')
        if len(found)>=5:break
    return list(found.values())

def localize(r,text):
    def has(rx):return bool(re.search(rx,text,re.I))
    for k,rx in [('flight','机票|航空券|항공료|Flugkosten|billets d.avion|vuelos|voli aerei|passagens aéreas'),
                 ('round','往返机票|往返国际旅费|往復航空券|왕복 항공|Hin- und Rückflug|aller-retour|ida y vuelta|andata e ritorno|ida e volta'),
                 ('meals','食宿|餐费|伙食|食費|식비|Verpflegung|repas|comidas|vitto|alimentação'),
                 ('bed','住宿|食宿|宿泊|숙박|Unterkunft|hébergement|alojamiento|alloggio|hospedagem'),
                 ('fee',r'(?:申请费|报名费|项目费).{0,7}\d'),
                 ('studentHint','本科|硕士|博士|大学生|大学院生|대학생|Studierende|étudiant|estudiante|studenti|estudantes'),
                 ('selfFlight','机票.{0,6}自理|自行承担.{0,6}机票|航空券自己負担')]:
        if has(rx):r[k]=True
    compact=re.sub(r'\s+','',text)
    m=re.search(r'(?:报名截止|申请截止|提交截止|申込締切|접수 마감)(?:时间|日期)?[为：:至\s]*(20\d\d[年./-]\d{1,2}[月./-]\d{1,2})',compact)
    if not m and r.get('campus'):
        m=re.search(r'(20\d\d年\d{1,2}月\d{1,2}日)(?:\d{1,2}[:：]\d\d)?(?:之|以)?前.{0,35}(?:报名|提交|填报|申请|上传|发送|递交)',compact)
    if m and (day:=date_in(m[1])):r['deadline']=day.isoformat()
    if r.get('campus'):
        r['chinaSignal']=bool(r.get('published')) and not blocked(text) and has(r'我校|本校|我院|本院|中国国籍|中国籍') and has('在读|在校|本科生|研究生|硕士生|博士生') and has('出国|海外|国外|赴.{1,12}国|日本|英国|德国|韩国|法国|美国|加拿大|新加坡|意大利|澳大利亚')
    if r.get('campus') and r.get('published') and not r.get('deadline') and (d:=date.fromisoformat(r['published'])) and (date.today()-d).days>30:
        r['chinaSignal']=False
    if r.get('campus') and has('来华留学|来华交换|外籍学生专属|仅限港澳台'):
        r['chinaSignal']=False
    return r

# Aliases for different headlines used by secondary feeds. Keep future editions.
ALIASES={'gycber':r'global youth convention.*germany','ayfn':r'ayfn japan spring culture camp',
         'seoul27':r'ayfn korea[n]? spring culture camp','vbcopen':r'vbc summer school'}
def duplicate(name,known):
    years=set(re.findall(r'20\d{2}',name))
    for p in known:
        patterns=[x for x in (p.get('match'),ALIASES.get(p['id'])) if x]
        if not any(re.search(pattern,name,re.I) for pattern in patterns):continue
        scheduled={start[:4] for start,_ in p.get('periods',[])}
        if years and scheduled and not years.intersection(scheduled):continue
        return True
    return False
