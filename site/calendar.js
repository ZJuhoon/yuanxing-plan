'use strict'
;(()=>{
const $=id=>document.getElementById(id)
const esc=s=>String(s??'').replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';')
const {projects,logs}=window.CATALOG
const pad=n=>String(n).padStart(2,'0')
const dayMs=86400000
const bj=t=>new Date(t+8*3600000).toISOString().slice(0,16).replace('T',' ')
const iso=t=>new Date(t).toISOString().slice(0,10)
const shift=(date,n)=>iso(Date.parse(date)+n*dayMs)
const key='horizon-saved'
let now,today,events,selected='',range=0,month,visible=[],saved=new Set()
function loadSaved(){
 try{saved=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}
}
loadSaved()
function collect(){
 now=Date.now()
 today=bj(now).slice(0,10)
 $('today').textContent='北京时间 · '+today.replace('-',' 年 ').replace('-',' 月 ')+' 日'
 events=[]
 for(const p of projects){
  const log=logs[p.urls[0]]||{}
  const next=log.nextDeadline||(p.id==='epfl'?log.deadline:null)
  const raw=p.localDate||(p.id==='epfl'?'':log.deadline)||p.deadline
  const used=new Set()
  for(const [value,newEdition] of [[raw,false],[next,true]]){
   if(!value||used.has(value)||!Number.isFinite(Date.parse(value)))continue
   used.add(value)
   const exact=value.length>10
   const stamp=exact?bj(Date.parse(value)):value
   const date=stamp.slice(0,10)
   const time=exact?stamp.slice(11):''
   const expired=exact?Date.parse(value)<=now:date<today
   if(!newEdition&&!expired&&(p.status==='关注下届'||p.validUntil&&p.validUntil<today||p.periods?.length&&p.periods.every(x=>x[1]<today)))continue
   const delta=(Date.parse(date)-Date.parse(today))/dayMs
   events.push({p,date,time,value,newEdition,expired,delta,failed:log.failed,order:date+(time||'99:99')})
  }
 }
 events.sort((a,b)=>a.order.localeCompare(b.order))
}
function filtered(){
 const q=$('query').value.trim().toLowerCase()
 return events.filter(({p})=>(!$('own').checked||saved.has(p.id))&&(!$('direct').checked||p.independent)&&
   (!$('type').value||$('type').value===p.kind)&&p.group.includes($('study').value)&&
   [p.title,p.place,p.kind].join(' ').toLowerCase().includes(q))
}
function nearest(rows){return rows.find(x=>!x.expired)}
function setMonth(m){
 month=m;range=0;selected=''
 if(![...$('year').options].some(o=>o.value===m.slice(0,4)))$('year').add(new Option(m.slice(0,4)+'年',m.slice(0,4)))
 $('year').value=m.slice(0,4);$('month').value=m.slice(5)
}
const title=e=>(e.newEdition?'下一届 · ':'')+e.p.title
const label=e=>e.expired?'已截止':e.delta===0?'今天截止':e.delta===1?'明天截止':e.delta+' 天后截止'
const when=e=>e.date+(e.time?' '+e.time+' 北京时间':' · 公告日期，时刻待核实')
function draw(resetScroll=true){
 const rows=filtered()
 const first=month+'-01',start=new Date(first)
 const count=new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+1,0)).getUTCDate()
 let html='<span></span>'.repeat((start.getUTCDay()+6)%7)
 for(let i=1;i<=count;i++){
  const date=month+'-'+pad(i),all=rows.filter(x=>x.date===date),active=all.filter(x=>!x.expired)
  const tone=active.length?(active[0].delta<7?'urgent':'has'):date<today||all.length?'pastDay':''
  const names=all.map(title).join('、')
  const state=all.length?'，'+all.length+' 项截止，'+active.length+' 项未过期':'，无截止项目'
  html+='<button data-day="'+date+'" class="'+tone+'" aria-label="'+date+state+'" aria-pressed="'+(date===selected)+'" '+(date===today?'aria-current="date"':'')+' title="'+esc(names)+'">'+i+(all.length?'<small>'+all.length+' 项</small>':'')+'</button>'
 }
 $('days').innerHTML=html
 $('nearest').disabled=!nearest(rows)
 for(const [id,n] of [['monthly',0],['soon',7],['later',30]])$(id).setAttribute('aria-pressed',range===n)
 visible=rows.filter(x=>range?!x.expired&&x.delta<range:selected?x.date===selected:x.date.startsWith(month))
 const heading=range?'近 '+range+' 天':selected?Number(selected.slice(5,7))+' 月 '+Number(selected.slice(-2))+' 日':Number(month.slice(5))+' 月'
 $('summary').textContent=heading+' · '+visible.length+' 项'
 $('monthly').textContent=selected?'查看整月':'所选月'
 $('export').disabled=!visible.some(x=>!x.expired)
 $('agenda').innerHTML=visible.map((e,i)=>{
  const p=e.p,on=saved.has(p.id)
  return '<article class="calItem"><button data-entry="'+i+'"><time class="'+(e.expired?'done':e.delta<7?'hot':'')+'">'+(range?e.date.replaceAll('-','/'):e.date.slice(5).replace('-','/'))+' '+(e.time||'时刻待核')+' · '+label(e)+'</time><b>'+esc(title(e))+'</b><small>'+esc(p.place)+'　'+esc(p.kind)+'</small></button><button class="calStar" data-star="'+i+'" aria-label="'+(on?'取消收藏':'收藏')+esc(p.title)+'" aria-pressed="'+on+'">'+(on?'★':'☆')+'</button></article>'
 }).join('')||'<p class="calEmpty">'+($('own').checked&&!saved.size?'还没有收藏。取消“只看收藏”，点击星标即可添加。':!rows.length?'没有匹配的截止日期，试试重置筛选。':'这段时间没有匹配的截止项目。')+'</p>'
 if(resetScroll)$('agenda').scrollTop=0
 $('info').textContent=''
}
function jump(){
 const e=nearest(filtered())
 if(e){setMonth(e.date.slice(0,7));selected=e.date;draw()}
}
function details(e){
 const p=e.p
 const fields=[['申请截止',when(e)+' · '+label(e)],['适用人群',p.group+'，'+p.age],['申请条件',p.eligibility],['资助与自付',[p.cover,p.extra].filter(Boolean).join(' ')],['申请建议',p.tip]]
 if(p.periods?.length&&!e.newEdition)fields.splice(1,0,['活动日期（当地）',p.id==='taizeweek'?p.eligibility:p.periods.map(pair=>pair.join(' 至 ')).join(' / ')])
 $('detail').innerHTML='<p>'+esc(p.place)+'</p><h2 id="projectName">'+esc(title(e))+'</h2>'+
 (e.failed?'<p class="warn">最近一次官网读取失败，请先核实日期。</p>':'')+
 (e.newEdition?'<p>以下资格与资助为往届参考，请核对新公告。</p>':'')+
 fields.map(([a,b])=>'<h3>'+a+'</h3><p>'+esc(b)+'</p>').join('')+
 '<div class="calActions"><a class="primary" href="'+esc(p.urls[0])+'" target="_blank" rel="noopener noreferrer">前往项目官网 ↗</a>'+(!e.expired?'<button id="one">导出本项 .ics</button>':'')+'</div>'
 if($('one'))$('one').onclick=()=>download([e])
 $('popup').showModal();$('popup').scrollTop=0
}
const safe=s=>String(s).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/[,;]/g,c=>'\\'+c)
const utc=t=>new Date(t).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
function fold(line){
 let row='',n=0
 for(const ch of line){
  const size=new TextEncoder().encode(ch).length
  if(n+size>75){row+='\r\n ';n=1}
  row+=ch;n+=size
 }
 return row
}
function download(rows){
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Yuanxing//Deadlines//ZH','CALSCALE:GREGORIAN']
 for(const e of rows){
  if(e.expired)continue
  lines.push('BEGIN:VEVENT','UID:'+e.p.id+'-'+e.date+'@yuanxing-plan','DTSTAMP:'+utc(Date.now()))
  if(e.time)lines.push('DTSTART:'+utc(Date.parse(e.value)))
  else lines.push('DTSTART;VALUE=DATE:'+e.date.replaceAll('-',''),'DTEND;VALUE=DATE:'+shift(e.date,1).replaceAll('-',''))
  lines.push('SUMMARY:'+safe('申请截止 · '+title(e)),'DESCRIPTION:'+safe(when(e)+'。请提前提交并核对官网。\n'+e.p.urls[0]),'URL:'+e.p.urls[0],'TRANSP:TRANSPARENT','END:VEVENT')
 }
 lines.push('END:VCALENDAR')
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([lines.map(fold).join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}))
 link.download='远行计划-申请截止-'+today+'.ics'
 document.body.append(link);link.click();link.remove()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
collect()
const y=Number(today.slice(0,4))
for(let i=Math.min(y-1,...events.map(e=>+e.date.slice(0,4)));i<=y+10;i++)$('year').add(new Option(i+'年',i))
for(let i=1;i<=12;i++)$('month').add(new Option(i+'月',pad(i)))
for(const k of new Set(events.map(e=>e.p.kind)))$('type').add(new Option(k,k))
function home(){setMonth((nearest(filtered())?.date||today).slice(0,7));draw()}
for(const id of ['study','type','own','direct','query'])$(id).oninput=()=>{
 const rows=filtered()
 selected=''
 if(!range&&!rows.some(e=>e.date.startsWith(month)&&!e.expired)&&rows.length)setMonth((nearest(rows)||rows.at(-1)).date.slice(0,7))
 draw()
}
$('reset').onclick=()=>{$('study').value=$('query').value=$('type').value='';$('own').checked=$('direct').checked=false;home()}
$('year').onchange=$('month').onchange=()=>{setMonth($('year').value+'-'+$('month').value);draw()}
for(const [id,n] of [['prev',-1],['next',1]])$(id).onclick=()=>{
 const d=new Date(month+'-01')
 d.setUTCMonth(d.getUTCMonth()+n);setMonth(iso(d).slice(0,7));draw()
}
$('thisMonth').onclick=()=>{setMonth(today.slice(0,7));draw()}
$('nearest').onclick=jump
$('days').onclick=ev=>{
 const b=ev.target.closest('[data-day]');if(!b)return
 selected=selected===b.dataset.day?'':b.dataset.day;range=0;draw()
 $('days').querySelector('[data-day="'+b.dataset.day+'"]').focus({preventScroll:true})
 if(matchMedia('(max-width:940px)').matches)$('summary').scrollIntoView({block:'nearest'})
}
for(const [id,n] of [['monthly',0],['soon',7],['later',30]])$(id).onclick=()=>{range=n;selected='';draw()}
$('agenda').onclick=ev=>{
 const b=ev.target.closest('button');if(!b)return
 if(b.dataset.entry!==undefined)return details(visible[b.dataset.entry])
 const id=visible[b.dataset.star].p.id
 saved.has(id)?saved.delete(id):saved.add(id)
 draw(false)
 try{localStorage.setItem(key,JSON.stringify([...saved]))}catch{$('info').textContent='浏览器不允许保存，仅本次有效。'}
}
$('close').onclick=()=>$('popup').close()
$('export').onclick=()=>download(visible)
window.addEventListener('storage',()=>{loadSaved();draw(false)})
window.addEventListener('pageshow',()=>{loadSaved();collect();draw(false)})
setInterval(()=>{
 const previous=today, states=events.map(e=>e.expired).join()
 collect()
 if(today!==previous||events.map(e=>e.expired).join()!==states) draw(false)
},30000)
home()
})()
