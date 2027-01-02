'use strict'
const {projects,logs,run}=window.CATALOG
const $=id=>document.getElementById(id),dlg=document.querySelector('dialog')
const escapeText=s=>String(s).replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';')
const stamp=t=>t?new Date(new Date(t).getTime()+28800000).toISOString().slice(0,16).replace('T',' '):'尚未同步'
const fmt=p=>p.localDate||stamp(p.end)
const quick=new Set()
const rawDiscovery=window.DISCOVERY
const verifiedRegion=r=>['explicit','world'].includes(r.china)
const D={...rawDiscovery,items:rawDiscovery.items.filter(r=>r.chinaSignal),
 history:(rawDiscovery.history||[]).filter(r=>r.chinaSignal||verifiedRegion(r)),
 web:{...rawDiscovery.web,rows:(rawDiscovery.web?.rows||[]).filter(verifiedRegion)}}
let level=''
const months=new Set()
const today=()=>stamp(Date.now()).slice(0,10)
const thisYear=Number(today().slice(0,4))
for(let y=thisYear;y<=thisYear+10;y++)$('year').add(new Option(y+' 年',y))
$('year').value=Number(today().slice(5,7))>=10?thisYear+1:thisYear
function drawTime(){
 const y=$('year').value
 $('chosen').textContent=months.size?[...months].sort().map(m=>m.slice(0,4)+' 年 '+Number(m.slice(5))+' 月').join('、'):'不限时间'
 $('months').innerHTML=Array.from({length:12},(_,i)=>{
   const id=y+'-'+String(i+1).padStart(2,'0')
   return '<button data-month="'+id+'" aria-pressed="'+months.has(id)+'" '+(id<today().slice(0,7)?'disabled':'')+'>'+(i+1)+'月</button>'
 }).join('')
 $('flex').disabled=!months.size||['fresh','web'].includes(mode)
 $('flex').parentElement.hidden=['fresh','web'].includes(mode)
}
function expiry(r,day=today(),now=Date.now()){
 if(r.validUntil&&r.validUntil<day)return '年度指南已到期'
 const periods=r.periods||[]
 if(periods.length&&periods.every(pair=>pair[1]<day))return '活动已结束'
 const end=r.localDate||r.end||r.deadline
 if(end&&(end.length===10?end<day:Date.parse(end)<now))return '报名已截止'
 if(r.status==='关注下届')return '往届招募结束'
 return ''
}
function nextInfo(r){
 const log=r.urls?sources(r)[0]:{}
 const planned=D.upcoming?.[r.id||r.key]
 const next=log.nextDeadline||((r.id==='epfl'&&r.status==='关注下届')?log.deadline:null)
 if(next&&Date.parse(next)>=Date.now())return {deadline:next.slice(0,10),url:r.urls[0],official:true,zone:'（全球最晚时区，约北京时间 '+stamp(next)+'）'}
 return [log.upcoming,planned].find(n=>n&&(n.deadline||n.start||n.opens)>=today())
}
function nextHTML(r,link=false){
 const n=nextInfo(r)
 if(!n&&r.id==='asigrant')return '<div class="renew unknown">官网建议 1 月回看，具体时间待公布</div>'
 if(!n)return '<div class="renew unknown">下一届时间待公布</div>'
 const parts=[n.opens&&'开放申请 '+n.opens,n.deadline&&'报名截止 '+n.deadline+(n.zone||''),n.start&&'活动 '+n.start+(n.end?' 至 '+n.end:'')].filter(Boolean)
 return '<div class="renew"><b>下一届'+(n.official?' · 官网信息':' · 线索待核实')+'</b><br>'+escapeText(parts.join('　'))+(link?'<br><a href="'+escapeText(n.url)+'" target="_blank" rel="noopener noreferrer">查看日期来源 ↗</a>':'')+'</div>'
}
function historyRows(){
 const archive=new Map((D.history||[]).map(r=>[r.key,r]))
 for(const r of [...D.items,...(D.web?.rows||[])]){
   if(!expiry(r))continue
   const key=r.url+'|'+(r.deadline||r.periods.at(-1)[1])
   archive.set(key,{...r,key,title:r.name||r.ai?.title||r.title,lane:r.name?'全球搜寻':'每日发现'})
 }
 const all=[...projects.filter(p=>p.late),...archive.values()].filter(x=>!level||(x.group?x.group.includes(level):!x.levels?.length||x.levels.includes(level)))
 const rows=all.filter(r=>!$('announced').checked||nextInfo(r)).sort((a,b)=>Number(!!nextInfo(b))-Number(!!nextInfo(a)))
 $('heading').textContent='已过期与下一届 · '+rows.length
 $('hint').textContent='按学段查看往届。已找到下一届时间的项目排在前面，未查到新公告时不按往年日期推算。'
 $('results').innerHTML=rows.map(r=>{
   const end=r.localDate||r.end||r.deadline
   const when=end?'报名截止 '+(end.length===10?end:stamp(end)+' 北京时间'):'往届截止日期未注明'
   const event=(r.periods||[]).map(pair=>pair.join(' 至 ')).join(' / ')
   return '<article class="lead"><div class="muted">'+escapeText(r.place||r.lane)+'</div><h3>'+escapeText(r.title)+'</h3><span class="past">已过期 · '+expiry(r)+'</span><p>'+escapeText(when)+'</p>'+(event?'<p>本届活动 '+escapeText(event)+'</p>':'')+nextHTML(r,true)+(r.urls?'<button class="prior" data-open="'+r.id+'">查看往届条件 →</button>':'<a target="_blank" rel="noopener noreferrer" href="'+escapeText(r.url)+'">查看往届公告 ↗</a>')+'</article>'
 }).join('')||'<p class="empty">暂无符合条件的往届记录。</p>'
}


function period(p){
 const sessions=mode==='history'?(p.periods||[]):matchingSessions(p,months,today()).filter(pair=>!months.size||!p.deadlines||p.deadlines[p.periods.indexOf(pair)]>=today())
 if(!sessions.length&&p.kind==='高校交换')return '具体起止日以接收院系校历为准'
 if(!sessions.length)return p.flex?'日期可协商或按批次核实':'活动日期待核实'
 if(p.id==='taizeweek'&&sessions.length>5)return '2027 年 1 月底至 12 月，按周参加 · 所选范围内 '+sessions.length+' 个完整周次'
 return sessions.map(([a,b])=>a+' 至 '+(a.slice(0,4)===b.slice(0,4)?b.slice(5):b)+(p.deadlines?'（'+p.deadlines[p.periods.findIndex(pair=>pair[0]===a)]+(p.deadlines[p.periods.findIndex(pair=>pair[0]===a)]<today()?' 已过期）':' 截止）'):'')).join(' / ')
}
function clearTime(){months.clear();$('flex').checked=false}
$('year').onchange=drawTime
$('flex').onchange=render
$('months').onclick=e=>{
 const id=e.target.dataset.month
 if(!id)return
 if(months.has(id))months.delete(id);else months.add(id)
 render()
 $('months').querySelector('[data-month="'+id+'"]').focus({preventScroll:true})
}
$('clearTime').onclick=()=>{clearTime();render()}

function summaryPanel(ai){
 if(!ai)return ''
 const fields=[['申请资格','eligibility'],['费用范围','cost'],['申请建议','advice']]
 return '<details class="analysis"><summary>AI 中文解读 · 待核实</summary>'+fields.map(([label,k])=>'<p><b>'+label+'</b> '+escapeText(ai[k])+'</p>').join('')+(ai.proof?.length?'<p><b>原文依据</b></p>'+ai.proof.map(q=>'<p lang="en">“'+escapeText(q)+'”</p>').join(''):'')+'<small>DeepSeek · '+escapeText(ai.day)+' · 以主办方公告为准</small></details>'
}
function feedCard(r){
 const esc=escapeText
 const title=r.title.replace(/fully[- ]funded/ig,'资助待核').replace(/[(|]?\s*fully[- ]funded\)?/ig,'').replace(/\s*[:|–-]\s*$/,'')
 const bits=[r.selfFlight?'疑需自付机票':r.round?'提及往返机票':r.flight?'提及航班':'',r.bed?'提及住宿':'',r.meals?'提及餐食':''].filter(Boolean)
 return '<article class="lead"><div class="muted">'+esc(r.kind)+(r.campus?' · '+esc(r.campus)+'校内通知，核对提名要求':'')+' · '+esc(r.published)+' 发布 · '+(r.ai?'已整理':r.attempt?'待重试':'待周日整理')+'</div><h3>'+esc(r.ai?.title||title)+'</h3>'+(r.ai?'<small>'+esc(title)+'</small>':'')+summaryPanel(r.ai)+'<p class="period">'+(r.periods?.length?'待复核 · ':'')+esc(period(r))+'</p><div class="tags"><span>'+ (r.globalHint?'提及全球申请':'地区待核实')+'</span><span>'+esc(r.age)+'</span>'+'<span>'+esc(r.levels?.length?'提及'+r.levels.join('、'):r.studentHint?'提及高校学生':'学段待核实')+'</span>'+(r.fee?'<span class="warn">疑有申请费</span>':'')+'</div><p>'+esc(bits.join(' / ')||'机票与食宿信息待核实')+'</p><p class="muted">'+(r.deadline?'可能截止于 '+esc(r.deadline):'截止日期待核实')+' · '+esc(r.found)+' 收录</p><a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">查看线索 · '+esc(r.source)+' ↗</a></article>'
}
function freshRows(){
 const state=$('queueState').value
 const rows=D.items.filter(x=>(!state||(state==='done'?!!x.ai:!x.ai))&&(!level||!x.levels?.length||x.levels.includes(level))&&(!months.size||matchingSessions(x,months,today()).length>0)&&!expiry(x)&&(!$('feedKind').value||x.kind===$('feedKind').value)&&(!$('world').checked||x.globalHint)&&(!$('three').checked||(x.flight&&x.bed&&x.meals&&!x.selfFlight))&&(!$('ordinary').checked||x.studentHint)&&(!$('rt').checked||(x.round&&x.bed&&x.meals&&!x.selfFlight))&&(!$('recent').checked||Date.now()-Date.parse(x.published+'T00:00:00+08:00')<7*86400000))
 if($('order').selectedIndex)rows.sort((a,b)=>b.published.localeCompare(a.published))
 $('report').textContent='仅展示原文提及中国学生或明确面向全球申请的线索，报名须核对官网。'+stamp(D.run)+' 北京时间 · '+D.feeds.filter(f=>f.count!==null).length+' / '+D.feeds.length+' 个采集入口读取成功 · 当前收录 '+D.items.length+' 条 · AI 解读 '+D.items.filter(x=>x.ai).length+' 条'
 const batch=D.weekly
 const waiting=D.items.filter(x=>!x.ai&&!expiry(x)).length
 $('queueInfo').textContent='每天免费采集 · '+waiting+' 条待整理。每周日优先处理临近截止、适合学生和有旅费食宿支持的线索，每次最多 10 条，余下顺延。'+(batch?'上次 '+batch.day+' 提交 '+batch.submitted+' 条，附原文依据的解读 '+batch.accepted+' 条。'+(batch.errors?'部分批次失败，将重试。':''):'')
 const scan=D.scan
 if(scan)$('report').textContent+=' · 校内入口 '+scan.campus+' 个 · 合并同名 '+scan.merged+' 条 · 资格待核 '+scan.held+' 条（不展示）'
 $('feeds').innerHTML=D.feeds.map(f=>'<p>'+escapeText(f.source)+' · '+(f.count===null?'读取失败'+(f.lastOK?'，上次成功 '+escapeText(f.lastOK):''):f.stale?'超过 90 天未更新':f.count+' 条候选记录')+'</p>').join('')
 $('heading').innerHTML='待核实线索 <span>'+rows.length+'</span>'
 $('hint').textContent=''
 $('results').innerHTML=rows.map(feedCard).join('')||'<p class="empty">当前没有符合条件的线索。可清空月份查看尚未确定活动日期的项目。</p>'
}
let mode='all',saved=new Set()
try{saved=new Set(JSON.parse(localStorage.getItem('horizon-saved')||'[]'))}catch{}
const sources=p=>p.urls.map(u=>logs[u]||{})
function refresh(p){
 p.hasReviews=!!p.reviews?.length
 const row=sources(p)[0]
 p.end=(p.id==='epfl'?'':row.deadline)||p.deadline
 p.changed=sources(p).some(x=>x.changed&&x.changed.slice(0,10)>=p.reviewed)
 p.failed=sources(p).some(x=>x.failed)
 const reason=expiry(p)
 p.late=!!reason
 p.phase=reason?'已过期 · '+reason:row.phase||p.status
 if(p.id==='ntugcf'&&!p.late&&today()>='2027-01-15')p.phase='计划申请期 · 请核实'
 if(p.opens&&!p.late)p.phase=Date.parse(p.opens)<=Date.now()?'计划申请期 · 请核实':stamp(p.opens).slice(0,10)+' 开放（北京时间）'
 p.future=p.status==='关注下届'
 p.ticket=p.ticket||['kaust','oist','uk','turkey','epfl'].includes(p.id)
}
for(const field of ['place','kind','aid']){
 const values=projects.flatMap(p=>field==='place'?[p.place.split(' · ')[0]]:[p[field]])
 for(const v of new Set(values))$(field).add(new Option(v,v))
}
const warn=p=>p.changed?'官网内容变化，待核实':p.failed?'部分官网未读到':''
$('reviewTone').onchange=render
const fit=window.MajorFit
let major=''
const picker=$('majorPicker'),query=$('majorQuery')
const usesMajor=()=>mode==='all'||mode==='saved'
const recommendation=p=>major&&usesMajor()?(fit.match(major,p.id)||(route==='direct'&&p.independent?{label:'不限专业',task:p.tip}:null)):null
function majorButton(name){
 return '<button data-major="'+escapeText(name)+'" aria-pressed="'+(major===name)+'">'+escapeText(name)+'</button>'
}
function listMajors(){
 const key=query.value.trim().toLowerCase()
 $('majorList').innerHTML=fit.groups.map(({label,members})=>{
  const hits=members.filter(name=>(label+' '+name).toLowerCase().includes(key))
  return hits.length?'<div><b>'+label+'</b>'+hits.map(majorButton).join('')+'</div>':''
 }).join('')||'<p>暂未收录这个专业，试试相近的学科名称。</p>'
 $('majorList').scrollTop=0
}
function chooseMajor(name){
 major=name
 picker.open=false
 query.value=''
 $('majorName').textContent=name||'选择或搜索专业'
 $('majorClear').hidden=!name
 $('majorHelp').hidden=!name
 $('majorQuick').hidden=!!name
 if(!name)$('includeOpen').checked=false
 else if(route==='exchange')$('includeOpen').checked=true
}
$('majorQuick').innerHTML=['新闻学','视觉传达设计','计算机科学与技术','市场营销','英语'].map(majorButton).join('')
picker.ontoggle=()=>{if(picker.open){query.value='';listMajors();query.focus({preventScroll:true})}}
query.oninput=listMajors
picker.onkeydown=e=>{
 if(e.key==='Escape'){e.preventDefault();picker.open=false;$('majorName').focus()}
 if(e.key==='Enter'&&e.target===query&&!e.isComposing)$('majorList').querySelector('button')?.click()
}
document.addEventListener('click',e=>{
 if(!picker.contains(e.target))picker.open=false
 const button=e.target.closest('[data-major],#majorClear')
 if(!button)return
 chooseMajor(button.dataset.major||'')
 render()
 $('majorName').focus({preventScroll:true})
})
$('includeOpen').onchange=render
function fitText(p){
 const m=recommendation(p)
 if(!m)return ''
 return '<div class="fitReason"><strong>'+m.label+' · '+escapeText(major)+'</strong><p>'+(m.topic?m.topic+'。':'')+m.task+'</p></div>'
}
function chinaInfo(p,detail=false){
 if(!p.chinaNote)return ''
 const link=detail?'<a target="_blank" rel="noopener noreferrer" href="'+escapeText(p.chinaSource)+'">核对中国学生申请依据 ↗</a>':''
 return '<div class="chinaInfo"><b>中国学生</b> '+escapeText(p.chinaNote)+link+'</div>'
}
function fitDetails(p){
 const names=fit.majors(p.id)
 if(!names.length&&!fit.open[p.id])return ''
 return '<h3>专业匹配</h3>'+fitText(p)+'<p>'+(fit.open[p.id]||'可关注的专业：'+names.join('、'))+'</p><p class="muted">这些是实践方向建议，不能代替主办方的专业、学历和经历要求。</p>'
}
const routes={
 direct:{note:'个人申请，无指定院校或专业。仍需核对年龄、语言和经历。申请费不保证获奖，机票补助可能有上限，会议餐不等于一日三餐。'},
 exchange:{kinds:['高校交换'],note:'先查本校协议和提名截止时间。免外方学费不等于免机票食宿。无协议可了解赫尔辛基大学独立访学。'},
 polar:{kinds:['南极科研资助'],note:'以下为中国学生有资格路径的研究资助、研修及参会项目，没有已核实的个人免费登船名额。'},
 funded:{kinds:['交换资助','国际实习','科研实习','短期交流'],note:'核对津贴与报销范围，部分项目须先取得学校推荐、交换资格或实习邀请。'}
}
const initial=new URLSearchParams(location.search).get('topic')
let route=Object.hasOwn(routes,initial)?initial:''
function setRoute(value){
 route=value
 if(location.protocol==='file:')return
 const url=new URL(location.href)
 if(value)url.searchParams.set('topic',value)
 else url.searchParams.delete('topic')
 history.replaceState(null,'',url)
}
function matches(p){
 if(route==='direct' ? !p.independent||p.late||p.future : route&&!routes[route].kinds.includes(p.kind))return false
 if(major&&route!=='direct'){
  const m=recommendation(p)
  if(!m||(m.rank===2&&!$('includeOpen').checked))return false
 }
 if($('reviewTone').value&&!p.reviews?.some(r=>r.tone===$('reviewTone').value))return false
 if(months.size&&(p.late||p.future||(!matchingSessions(p,months,today()).length&&!($('flex').checked&&canArrange(p,months)))))return false
 if(quick.has('returnBoard')&&(p.late||p.future))return false
 if([...quick].some(k=>k==='noFee'?Funding.info(p).charge:k==='explicitFree'?!Funding.info(p).free:!p[k]))return false
 const a=Number($('age').value)
 if(a&&((p.min&&a<p.min)||(p.max&&a>p.max)))return false
 if($('active').checked&&(p.late||p.future))return false
 if($('travel').checked&&!p.ticket)return false
 return p.group.includes(level)&&p.place.startsWith($('place').value)&&['kind','aid'].every(k=>!$(k).value||$(k).value===p[k])&&$('q').value.trim().toLowerCase().split(/\s+/).every(s=>[p.title,p.place,p.kind,p.eligibility,p.cover,p.duration,p.flight,p.food,p.tip,p.status,p.chinaNote,p.aid,p.urls[0],p.group].join(' ').toLowerCase().includes(s))
}
function audience(p){
 const type=p.campus?'在读限定':p.public?'不限在读':'按项目条件'
 const stages=p.group.split(' ').length===3?'本硕博':p.group.replaceAll(' ','、')
 return stages+' · '+type
}
function compareButton(p){return '<button class="atAdd" data-pick="'+escapeText(p.id)+'" aria-pressed="false">＋ 加入对比</button>'}
function card(p){
 const on=saved.has(p.id),deadline=(p.localDate||p.end)?(p.id==='epfl'?'下轮 ':'')+fmt(p).slice(0,10)+' 截止':'查看申请条件'
 const channel=p.kind==='高校交换'||p.kind.startsWith('南极')||p.kind==='交换资助'
 const aidText=channel?escapeText(p.cover):''
 return '<article class="card"><img loading="lazy" decoding="async" class="pic" alt="" src="images/'+p.photo+'.jpg"><span class="badge">'+p.kind+'</span><button class="save" data-save="'+p.id+'" aria-label="'+(on?'取消收藏':'收藏')+p.title+'" aria-pressed="'+on+'"><svg width="20" height="21" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="'+(on?'currentColor':'none')+'"><path d="M6 3h12v18l-6-4-6 4z"/></svg></button><div class="copy"><div class="muted">'+p.place+(p.duration?' · '+p.duration:'')+'</div><h3><button data-open="'+p.id+'">'+p.title+'</button></h3>'+Funding.badge(p)+chinaInfo(p)+fitText(p)+'<p class="period">'+period(p)+'</p><p class="audience">'+audience(p)+'</p><p>'+p.age+'</p><p class="muted">'+(aidText|| (p.flight?'机票 · '+p.flight+'　住宿 · '+p.bed+'　用餐 · '+p.food:'资助 · '+p.aid))+'</p><div class="tags">'+(p.hasReviews?'<button class="reviewLink" data-reviews="'+p.id+'">往届评价 · '+p.reviews.length+'</button>':'')+'<span>'+p.aid+'</span>'+(p.fee?'<span class="warn">'+p.fee+'</span>':'')+(p.id==='oist'?'<span class="warn">有申请费</span>':'')+(warn(p)?'<span class="warn">'+warn(p)+'</span>':'')+'</div>'+(p.late?nextHTML(p):'')+compareButton(p)+'</div><div class="bottom"><strong class="'+(p.late?'expired':'')+'">'+p.phase+'</strong><span>'+deadline+'</span></div></article>'
}
function news(p){
 const r=sources(p)[0],last=sources(p).map(x=>x.changed||'').sort().pop()
 return '<article class="news"><h3><button data-open="'+p.id+'">'+p.title+' · '+p.phase+'</button></h3><p>'+sources(p).filter(x=>x.checked&&!x.failed).length+'/'+p.urls.length+' 个来源读取成功　'+(p.failed?'读取失败的来源保留原资料。':'')+(last?'最近变化 '+stamp(last):'')+'</p><p>'+((p.localDate||p.end)?'截止 '+fmt(p)+(p.localDate?'（原公告日期）':'（北京时间）')+(r.deadline?' · 官网提取':' · 人工整理'):'无已确认的统一截止时间')+'</p>'+(p.late?nextHTML(p,true):'')+(r.notice?'<p class="muted">官网时间提示（节选）　'+escapeText(r.notice)+'</p>':'')+'</article>'
}
function render(){
 $('journey').hidden=!['growth','alerts'].includes(mode)
 if(!$('journey').hidden){
  for(const id of ['personal','landing','library','fund','budget','atlas','versus','apply','stories','trip'])$(id).hidden=true
  $('apply').dataset.away=$('trip').dataset.away='1'
  document.querySelectorAll('[data-mode],[data-start]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)))
  projects.forEach(refresh)
  Journey.show()
  return
 }
 $('journey').dataset.away='1'
 $('trip').hidden=mode!=='trip'
 if(mode==='trip'){
  for(const id of ['personal','landing','library','fund','budget','atlas','versus','apply','stories'])$(id).hidden=true
  $('apply').dataset.away='1'
  document.querySelectorAll('[data-mode],[data-start]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)))
  projects.forEach(refresh)
  Trip.show()
  return
 }
 $('trip').dataset.away='1'
 $('stories').hidden=mode!=='stories'
 if(mode==='stories'){
  for(const id of ['personal','landing','library','fund','budget','atlas','versus','apply'])$(id).hidden=true
  $('apply').dataset.away='1'
  document.querySelectorAll('[data-mode],[data-start]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)))
  projects.forEach(refresh)
  Stories.render()
  return
 }
 $('apply').hidden=!['materials','tracker'].includes(mode)
 if(!$('apply').hidden){
  for(const id of ['personal','landing','library','fund','budget','atlas','versus'])$(id).hidden=true
  document.querySelectorAll('[data-mode],[data-start]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)))
  projects.forEach(refresh)
  Apply.show(mode)
  return
 }
 $('atlas').hidden=mode!=='atlas'
 $('versus').hidden=mode!=='versus'
 if(mode==='atlas'||mode==='versus'){
  for(const id of ['personal','landing','library','fund','budget'])$(id).hidden=true
  document.querySelectorAll('[data-mode],[data-start]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)))
  projects.forEach(refresh)
  Atlas.render()
  return
 }
 $('personal').hidden=mode!=='personal'
 document.querySelectorAll('[data-mode="personal"]').forEach(b=>b.setAttribute('aria-pressed',String(mode==='personal')))
 if(mode==='personal'){
  for(const id of ['landing','library','fund','budget'])$(id).hidden=true
  document.querySelectorAll('[data-mode],[data-start]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode==='personal')))
  projects.forEach(refresh)
  Personal.render()
  return
 }
 $('budget').hidden=mode!=='budget'
 $('landing').hidden=mode!=='home'
 $('fund').hidden=mode!=='fund'
 $('library').hidden=mode==='home'||mode==='fund'||mode==='budget'
 if(mode==='budget'){
  document.querySelectorAll('[data-mode],[data-start]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.mode==='budget')))
  projects.forEach(refresh)
  Budget.render()
  return
 }
 document.querySelectorAll('[data-start="home"]').forEach(el=>el.setAttribute('aria-pressed',String(mode==='home')))
 if(mode==='fund'){
  document.querySelectorAll('[data-mode]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.mode==='fund')))
  $('results').replaceChildren()
  $('showcase').replaceChildren()
  projects.forEach(refresh)
  Funding.render()
  return
 }
 if(mode==='home'){
  document.querySelectorAll('[data-mode]').forEach(el=>el.setAttribute('aria-pressed','false'))
  $('results').replaceChildren()
  projects.forEach(refresh)
  window.drawHome()
  return
 }
 document.querySelectorAll('[data-level]').forEach(b=>b.setAttribute('aria-pressed',String(level===b.dataset.level)))
 projects.forEach(refresh)
 $('showcase').replaceChildren()
 $('availability').hidden=mode==='news'
 $('majorPanel').hidden=!usesMajor()
 document.querySelectorAll('[data-route]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.route===route)))
 $('routeNote').hidden=!route
 $('polarPath').hidden=route!=='polar'
 $('routeNote').textContent=route?routes[route].note+(months.size?' 未公布完整日期的机会不参与月份匹配。':''):''
 $('majorCount').hidden=!major||!usesMajor()
 drawTime()
 $('summary').textContent=months.size?(mode==='fresh'?'仅显示自动识别出完整活动日期的线索，时间请再向主办方核实。':'仅匹配未来完整场次，自动排除已截止和往届。'):''

 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)))
 const isNews=mode==='news'
 $('filters').hidden=$('intro').hidden=isNews||['fresh','web'].includes(mode)
 const rpt=window.CATALOG.reviewReport||{}
 const report=$('reviewReport')
 report.hidden=!rpt.day
 if(rpt.day){
   const titles=projects.filter(p=>rpt.projects.includes(p.id)).map(p=>p.title).join('、')
   report.textContent='评价巡检 · '+rpt.day+'　搜索成功 '+rpt.searched+'/'+rpt.attempts+' 次，送核 '+rpt.read+' 篇，新增 '+rpt.added+' 条。'+(rpt.errors?'部分复核失败。':'')+'本轮项目包括'+titles+'。'
 }
 $('freshLink').textContent='每日发现 · '+D.items.filter(i=>!expiry(i)).length+' 条线索'
 document.querySelectorAll('[data-quick]').forEach(b=>b.setAttribute('aria-pressed',String(quick.has(b.dataset.quick))))
 $('feed').hidden=mode!=='fresh'
 $('run').hidden=['fresh','web'].includes(mode)
 $('searchResults').hidden=mode!=='web'
 $('historyFilters').hidden=mode!=='history'
 $('datePicker').hidden=mode==='history'
 if(mode==='history'){
   $('filters').hidden=$('intro').hidden=$('run').hidden=true
   return historyRows()
 }
 if(mode==='web'){
   $('summary').textContent=months.size?'仅显示完整落在所选月份的已知场次。':''
   return webRows()
 }
 if(mode==='fresh')return freshRows()
 let rows=projects.filter(p=>isNews||(mode==='all'||saved.has(p.id))&&matches(p))
 rows.sort((a,b)=>isNews?Number(b.changed)-Number(a.changed)||Number(b.failed)-Number(a.failed):Number(a.late||a.future)-Number(b.late||b.future)||a.priority-b.priority||Number(!!b.returnBoard)-Number(!!a.returnBoard))
 if(!isNews&&months.size){
   rows.sort((a,b)=>(matchingSessions(a,months,today())[0]?.[0]||'9999').localeCompare(matchingSessions(b,months,today())[0]?.[0]||'9999'))
   const n=rows.filter(p=>p.periods?.length).length
   $('summary').textContent+=' 日期符合 '+n+' 项'+(rows.length>n?'，另有 '+(rows.length-n)+' 项需联系确认。':'。')
 }
 if(major&&usesMajor()){
   rows.sort((a,b)=>Number(a.late||a.future)-Number(b.late||b.future)||recommendation(a).rank-recommendation(b).rank)
   const current=rows.filter(p=>!p.late&&!p.future)
   $('majorCount').textContent='查看 '+rows.length+' 项匹配 ↓'+(current.length<rows.length?' · 含往届或待下届 '+(rows.length-current.length)+' 项':'')
 }
 $('heading').innerHTML=(major&&usesMajor()?escapeText(major)+' · ':'')+({all:level?level+'可关注':'本硕博海外项目',saved:'我的收藏',news:'更新动态'})[mode]+' <span>'+rows.length+'</span>'
 $('run').textContent='最近巡检 · '+stamp(run)+' 北京时间'
 $('hint').textContent=isNews?'自动检查 '+Object.keys(logs).length+' 个来源。读取成功不代表正在招募，官网变化可能来自排版调整。年龄和资助条件仍需人工核实。':$('age').value?'年龄仅作初筛。没有公布年龄的项目会保留，夏令营按出生日期、学位项目按拟读层次核实。':''
 $('results').innerHTML=rows.map(isNews?news:card).join('')||'<div class="empty">'+(mode==='saved'&&!saved.size?'点击项目照片右上角的书签即可收藏。':major?'没有同时符合这些条件的项目。可清除专业或放宽月份和资助要求。':'暂时没有符合这些条件的项目。')+'<button class="primary" id="resetAll">查看全部项目</button></div>'
}
function show(content){$('detail').innerHTML=content;dlg.showModal();dlg.scrollTop=0}
function reviewsHTML(p){
 const rows=p.reviews||[]
 const repo='https://github.com/ZJuhoon/yuanxing-plan/issues'
 const key='yuanxingreview'+p.id
 const title='['+key+'] '+p.title+' 参与体验'
 const body='参与年份和地点：\n实际自付及资助到账情况：\n最有收获的部分：\n遇到的困难和给后来者的建议：\n公开来源链接（如有）：\n\n请只分享亲历，不要公开证件、联系方式或其他人的隐私。'
 const submit=repo+'/new?'+new URLSearchParams({title,body})
 const list=repo+'?q='+encodeURIComponent('is:issue in:title "'+key+'"')
 const labels=['好评','差评','褒贬并存','体验记录']
 const select=rows.some(r=>r.tone===$('reviewTone').value)?$('reviewTone').value:'全部'
 const controls=rows.length?'<div class="reviewTabs">'+['全部',...labels].map(t=>{
   const count=t==='全部'?rows.length:rows.filter(r=>r.tone===t).length
   return '<button type="button" data-tone="'+t+'" aria-pressed="'+(t===select)+'" '+(count?'':'disabled')+'>'+t+' '+count+'</button>'
 }).join('')+'</div>':''
 const entries=rows.map(r=>'<article data-sentiment="'+escapeText(r.tone)+'" '+(select!=='全部'&&r.tone!==select?'hidden':'')+'><b class="tone">'+escapeText(r.tone)+'</b><strong>'+escapeText(r.author)+'</strong><small>'+escapeText(r.when)+' · '+(r.checked?'自动核对 '+escapeText(r.checked):'人工整理')+'</small><p>'+escapeText(r.summary)+'</p><a href="'+escapeText(r.url)+'" target="_blank" rel="noopener noreferrer">来源 · '+escapeText(r.source)+' ↗</a></article>').join('')
 return '<section id="reviews" tabindex="-1"><h3>往届参与者评价 · '+rows.length+'</h3><p class="muted">'+(rows.length?'以下为个人经历的中文摘要。不同届次、营地与资助条件可能不同。':'暂未找到可核实的亲历评价。')+'</p>'+(rows.length?Stories.panel(p):'')+controls+(rows.length?'<small>自动核对依据搜索返回的原文与署名，不能独立证明身份。零条表示尚未收录。</small>':'')+entries+
 '<div class="contribute"><strong>你参加过这个项目吗？</strong><p>登录 GitHub 后可公开投稿。请保留预填标题，勿附证件或联系方式。投稿经人工核实后才会收录。</p><a href="'+escapeText(submit)+'" target="_blank" rel="noopener noreferrer">分享我的经历 ↗</a><a href="'+escapeText(list)+'" target="_blank" rel="noopener noreferrer">查看社区投稿（未核实）↗</a></div></section>'
}
function details(p){
 const r=sources(p)[0]
 show('<div class="muted">'+p.place+' · '+p.phase+'</div><h2>'+p.title+'</h2>'+compareButton(p)+Apply.button(p)+'<button class="trLink" data-grow="'+escapeText(p.id)+'">成长规划 →</button><button class="trLink" data-follow="'+escapeText(p.id)+'">订阅动态 →</button>'+'<button class="trLink" data-trip="'+escapeText(p.id)+'">出国准备 →</button>'+(warn(p)?'<p class="warn">'+warn(p)+'，请优先查看主办方原文。</p>':'')+(p.late?nextHTML(p,true):'')+('<button class="bGo" data-cost="'+p.id+'">估算自费与垫付 →</button>')+Funding.detail(p)+chinaInfo(p,true)+profileNote(p)+fitDetails(p)+'<h3>活动日期 · 当地时间</h3><p>'+period(p)+'</p><h3>适合学段</h3><p>'+audience(p)+'。'+(p.campus?'提前核对注册日期，准备英文在读证明和成绩单。':p.public?'可用校园社团、志愿服务或课程作品说明你能做出的贡献。':'确认年级、专业与预计毕业日期是否符合本届要求。')+'</p><h3>招收年龄</h3><p class="audience">'+audience(p)+'</p><p>'+p.age+'</p><h3>中国申请人需要满足什么条件？</h3><p>'+p.eligibility+'</p><h3>资助覆盖</h3><p>'+p.cover+'</p><h3>可能需要自付</h3><p>'+p.extra+'</p><h3>申请时间与准备</h3><p>'+(p.localDate?p.localDate+' 截止（原公告日期，具体时区和时刻请向主办方核实）':p.end?fmt(p)+' 截止（北京时间） · '+(r.deadline?'官网自动提取':'人工核对'):p.phase+'，请查看当届公告')+'</p><p>'+p.tip+'</p><h3>官方来源</h3>'+p.urls.map((url,i)=>'<a class="'+(!i?'primary':'')+'" target="_blank" rel="noopener noreferrer" href="'+escapeText(url)+'">'+(i?(p.id==='ice'&&i===2?'第三方线索':'补充条款 '+i):'查看项目官网 ↗')+'</a>').join('')+'<p class="muted">资料整理于 '+p.reviewed+'。'+(r.checked?'主页面上次读取成功于 '+stamp(r.checked)+'。':'')+'申请和资助均需主办方审核。</p>'+reviewsHTML(p))
}
function reset(){
 if(route)setRoute('')
 chooseMajor('')
 quick.clear()
 $('reviewTone').value=''
 for(const id of ['announced','freeOnly','within','world','three','recent','rt','ordinary'])$(id).checked=false
 $('order').selectedIndex=$('queueState').selectedIndex=$('feedKind').selectedIndex=0
 for(const id of ['age','q','kind','aid','place'])$(id).value=''
 $('travel').checked=$('active').checked=false
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 const d=b.dataset
 if(d.level!==undefined){level=d.level;render()}
 if(d.scope){scope=d.scope;render();return}
 if(d.route!==undefined){
   setRoute(d.route)
   $('kind').value=''
   if(route==='exchange'&&major)$('includeOpen').checked=true
   render();return
 }
 if(d.quick){quick.has(d.quick)?quick.delete(d.quick):quick.add(d.quick);render()}
 if(d.mode||b.id==='resetAll'){if(mode==='home'||mode==='fund'){level='';clearTime()}mode=d.mode||'all';if(b.id==='resetAll'){level='';clearTime()}reset();render();scrollTo(0,0)}
 if(b.id==='run'){if(route)setRoute('');mode='news';render();scrollTo(0,0)}
 if(b.id==='clear'){level='';clearTime();reset();render()}
 if(d.tone){
   dlg.querySelectorAll('[data-sentiment]').forEach(a=>a.hidden=d.tone!=='全部'&&a.dataset.sentiment!==d.tone)
   dlg.querySelectorAll('[data-tone]').forEach(t=>t.setAttribute('aria-pressed',String(t===b)))
   return
 }
 if(d.reviews){
   details(projects.find(p=>p.id===d.reviews))
   $('reviews').focus({preventScroll:true})
   $('reviews').scrollIntoView({block:'start'})
   return
 }
 if(d.cost){dlg.close();mode='budget';render();Budget.open(d.cost);return}
 if(d.open)details(projects.find(p=>p.id===d.open))
 if(d.save){saved.has(d.save)?saved.delete(d.save):saved.add(d.save);try{localStorage.setItem('horizon-saved',JSON.stringify([...saved]))}catch{}render();document.querySelector('[data-save="'+d.save+'"]')?.focus({preventScroll:true})}
 if(b.id==='close')dlg.close()
 if(b.id==='help')show('<h2>如何判断能否免费出行？</h2><h3>先看资格，再看费用</h3><p>面向中国在读本科生、硕士生和博士生，收录有申请路径或曾有参与机会的境外项目。免学费、旅费报销和按需资助含义不同。请逐项核对机票、住宿、签证、保险和垫付款。未成年人请与监护人共同确认。</p><h3>更新方式</h3><p>“每日发现”自动收集近期发布的外部线索，未核实的内容与中文项目库分开展示。“在读限定”要求具备学籍。“不限在读”面向更广泛人群，学生也可关注。学段只做初筛，另需核对年级、语言、专业、毕业时间和国籍。“旅费与食宿均有支持”包含差额补助及竞争席位，不代表全部免费。筛选已知报名开销不能保证零费用。每天巡检官网和普通订阅源，部分格式明确的截止时间会自动更新。DeepSeek 项目搜索与往届评价核对计划于每周日北京时间 06:23 运行。没有统一年龄的项目以学段和经历为准。往届条款不代表新一轮。收藏只存在当前浏览器。</p>')
})
$('announced').onchange=render;$('searchResults').onchange=render;$('feed').onchange=render;$('filters').oninput=render;$('q').oninput=render
$('search').onsubmit=e=>{e.preventDefault();render();$('filters').scrollIntoView()}
let scope='strong'
function globalCard(r){
 const e=escapeText
 const funding=r.manual?(r.strong?'已查官网 · 竞争全奖':'已查官网 · 付款限制待核'):r.strong?'往返机票与食宿 · 待复核':'部分信息待核'
 const labels={air:'机票',bed:'住宿',food:'用餐',china:'申请范围'}
 const meta=[r.place,r.duration+' 天',r.levels.join('、')].map(e).join(' · ')
 const fee={yes:'有申请费',unknown:'申请费未明',no:'原文称免申请费'}[r.fee]
 const evidence=Object.entries(r.proof).map(([k,s])=>'<p><b>'+e(labels[k])+'</b> '+e(s)+'</p>').join('')
 return '<article class="lead"><div class="muted">'+meta+'</div><h3>'+e(r.name)+'</h3><div class="tags"><span>'+funding+'</span><span>'+e(fee)+'</span></div><p class="period">'+e(period(r))+'</p><p>'+e(r.age)+' · '+e(r.eligibility)+'</p><p><b>费用</b> '+e(r.cost)+'</p><p><b>建议</b> '+e(r.advice)+'</p><details class="analysis"><summary>查看原文依据</summary>'+evidence+'</details><p class="muted">'+(r.deadlines?'分轮报名':r.deadline?'预计截止 '+e(r.deadline):'截止日期待核')+' · '+e(r.found)+' 收录</p><a target="_blank" rel="noopener noreferrer" href="'+e(r.url)+'">查看来源 · '+e(new URL(r.url).hostname)+' ↗</a></article>'
}
function webRows(){
 const w=D.web||{}, strict=scope==='strong', days=$('within').checked?30:60
 const status={no_key:'本次未配置搜索密钥，保留已有项目。',partial:'部分搜索或筛选未完成，请查看运行日志。',failed:'搜索未成功，已保留历史结果。',ok:'联网搜索完成。'}
 $('scope').textContent='面向中国在读本硕博，活动最长 60 天。AI 根据网页原文初筛，部分资助仅限竞争席位，报销上限、校内提名与申请费请查看详情。'
 $('metrics').textContent=(status[w.status]||'等待首次联网搜索。')+(w.day?' '+w.day+' · 成功搜索 '+w.ok+' / '+w.sent+' 次'+(w.followups?'（含 '+w.followups+' 次往届追踪）':'')+' · 返回 '+w.hits+' 条 · 候选来源 '+w.domains+' 个 · AI 初筛 '+w.screened+' 篇 · 新增 '+w.added+' 项':'')
 document.querySelectorAll('[data-scope]').forEach(b=>b.setAttribute('aria-pressed',String(scope===b.dataset.scope)))
 const filtered=(w.rows||[]).filter(x=>x.strong===strict&&(!level||x.levels.includes(level))&&x.duration<=days&&(!$('freeOnly').checked||x.fee==='no')&&!expiry(x)&&(!x.periods.length||x.periods.some(pair=>pair[0]>=today()))&&(!months.size||matchingSessions(x,months,today()).some(pair=>!x.deadlines||x.deadlines[x.periods.indexOf(pair)]>=today())))
 const known=strict?projects.filter(p=>p.returnBoard&&p.short&&!p.late&&!p.future&&p.group.includes(level)&&(!$('freeOnly').checked||Funding.info(p).free)&&matchingSessions(p,months,today()).some(([a,b])=>a>=today()&&Date.parse(b)-Date.parse(a)<days*86400000)):[]
 $('heading').textContent=(strict?'往返机票与食宿支持':'待核实项目')+' · '+(filtered.length+known.length)
 $('hint').textContent='联网新发现 '+filtered.length+' 项'+(strict?' · 已整理项目 '+known.length+' 项':'')+'。'+(months.size?'仅显示日期完整匹配的场次。':'')
 $('results').innerHTML=filtered.map(globalCard).join('')+known.map(card).join('')||'<p class="empty">暂无符合条件的记录。可切换资助范围、调整学段或清空月份。</p>'
}


render();setInterval(()=>{if(!dlg.open)render()},60000)


