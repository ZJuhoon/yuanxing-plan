const Journey=(()=>{
 const h=escapeText,root=$('journey'),opt=(v,t)=>'<option value="'+h(v)+'">'+h(t)+'</option>'
 const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}}
 const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));$('jStatus').textContent='已保存到当前浏览器。'}catch{$('jStatus').textContent='本机保存失败，关闭网页前请导出记录。'}}
 function download(name,body,type){
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([body],{type}))
  a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
 }
 const menu=$('jMenu'),links=$('jLinks')
 links.innerHTML=document.querySelector('.bar nav').innerHTML
 function toggle(open){links.hidden=!open;menu.setAttribute('aria-expanded',open)}
 document.addEventListener('click',e=>toggle(e.target===menu&&links.hidden))
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!links.hidden){toggle(false);menu.focus()}})
 const goals=[
 ['升学与科研','科研实习 南极科研资助 高校交换','选一个与申请方向相关的问题，提前读两篇相关论文。','记录方法、遇到的困难及导师反馈，确认哪些内容可以公开。','整理一页研究摘要，说明个人贡献与下一步问题。'],
 ['求职与实习','国际实习 青年论坛 科研实习','从目标岗位提取一项技能，选择能展示它的任务。','保留工作样本，记录自己的决定、分工和实际结果。','制作一页案例，按背景、任务、行动、结果准备面试回答。'],
 ['旅行博主与影像创作','创作报道 文化交流 短期游学 国际志愿者','以大学生可负担的旅行方式为主题，列出交通、食宿与活动镜头。','取得拍摄许可，记录实际支出、垫付和报销，保留票据并隐去隐私。','剪一条费用复盘短片，分列总支出、已到账资助和最终自费。'],
 ['公益与社区服务','国际志愿者 文化交流','向合作方了解社区需求，明确服务边界。','经同意记录服务时长、分工和受益方反馈。','完成一份服务记录和可复用的志愿者交接指南。'],
 ['国际交流与语言','高校交换 文化交流 短期交流 青年论坛 短期游学','准备双语自我介绍和三个交流问题。','记录一次跨文化协作中的误解及解决过程。','用双语整理一次校园分享，收集团队反馈。']]
 const majors=fit.groups.map(g=>'<optgroup label="'+h(g.label)+'">'+g.members.map(m=>opt(m,m)).join('')+'</optgroup>').join('')
 const records=read('yx-growth',{}),subs=read('yx-alerts',[])
 const fields=[['role','角色与任务','你负责解决什么问题？'],['action','个人行动','具体用了什么方法？'],['result','实际成果','写出可核实的结果或反馈'],['proof','作品与证明','作品名称、公开链接或证明材料']]
 root.innerHTML=`<div class="jHero"><div><small>远行计划　 /　 我的海外经历</small><h1 id="jTitle"></h1></div><div><button data-mode="growth">成长规划</button><button data-mode="alerts">项目订阅<span class="jBadge"></span></button></div></div>
 <small id="jStatus" role="status">资料只保存在当前浏览器，请及时导出重要记录。</small>
 <section id="jGrow"><div class="jGrid"><aside><label>大学专业<select id="jMajor"><option value="">不限方向</option>${majors}</select></label><label>成长目标<select id="jGoal">${goals.map((g,i)=>opt(i,g[0])).join('')}</select></label>
 <h3>值得关注的项目</h3><small>按目标与专业推荐，申请资格请查详情。</small><div id="jPicks"></div></aside>
 <section><label>记录项目<select id="jProject"></select></label><div id="jPlan"></div>
 <h2>我的经历</h2><small>仅填写实际完成的工作，留空的内容不会自动补写。</small>
 ${fields.map(([k,t,s])=>'<label>'+t+'<textarea id="jg'+k+'" maxlength="1500" placeholder="'+s+'"></textarea></label>').join('')}
 <h3>简历草稿</h3><p id="jDraft"></p><button id="jWord" class="jPrimary">导出 Word</button><button id="jDelete">清空本项目记录</button></section></div></section>
 <section id="jAlerts"><p>每次打开或刷新网站时检查新收录、日期变化和下届信息。站内提醒只在本机显示。导入日历后可由日历应用提醒，重复匹配取最长提前天数，临近日期请手动补设提醒。日期有变请删除旧事件再导入。</p>
 <div class="jGrid"><aside><h2>订阅条件</h2><form id="jRule"><label>学段<select name="degree"><option value="">全部学段</option>${['本科生','硕士生','博士生'].map(x=>opt(x,x)).join('')}</select></label>
 <label>项目类型<select name="kind"><option value="">全部类型</option>${[...new Set(projects.map(p=>p.kind))].map(x=>opt(x,x)).join('')}</select></label>
 <label>目的地或项目关键词<input name="q" maxlength="70" placeholder="例如 日本"></label>
 <label><input type="checkbox" name="direct"> 个人可申且不限专业</label><label><input type="checkbox" name="free"> 免申请费</label>
 <label>提前提醒<select name="days">${[3,7,14,30].map(x=>opt(x,x+' 天')).join('')}</select></label>
 <button class="jPrimary">保存订阅</button></form><div id="jRules"></div></aside>
 <section><div class="jRow"><h2>提醒中心</h2><button id="jRead">全部已读</button></div>
 <div class="jRow"><select id="jFilter" aria-label="查看提醒"><option value="">所有匹配</option><option>未读</option><option>即将截止</option><option>下届信息</option><option>新匹配</option></select><button id="jCalendar" class="jPrimary">导出日历</button></div>
 <small>导出当前列表已确认的未来日期。仅有日期的项目按全天事件处理，具体时区请查原文。</small><p id="jCount"></p><div id="jFeed"></div></section></div></section>`
 const val=k=>$(k).value
 const project=id=>projects.find(p=>p.id===id)
 let selected='',current=''
 const chosen=()=>project(val('jProject'))
 function draft(){
  const p=chosen(),r=records[p.id]||{}
  $('jDraft').textContent=[r.role,r.action,r.result].filter(Boolean).join('，')||'填写角色、行动和成果后，在此预览。'
 }
 function picks(){
  const g=goals[+val('jGoal')],m=val('jMajor')
  const rows=projects.filter(p=>!p.late&&!p.future).map(p=>{
   const match=fit.match(m,p.id),related=match&&match.rank<2,goal=g[1].split(' ').includes(p.kind)
   return {p,score:(goal?5:0)+(related?4-match.rank:0),why:[goal?p.kind:'',related?match.label:''].filter(Boolean).join(' · ')}
  }).filter(r=>r.score).sort((a,b)=>b.score-a.score)
  $('jPicks').innerHTML=rows.slice(0,4).map(({p,why})=>'<button data-plan="'+h(p.id)+'">'+h(p.title)+'<small>'+h(why)+'</small></button>').join('')||'暂无相关项目，可切换目标。'
  return rows[0]?.p.id
 }
 function plan(){
  const p=chosen(),g=goals[+val('jGoal')],match=fit.match(val('jMajor'),p.id)
  $('jPlan').innerHTML='<button data-open="'+h(p.id)+'">'+h(p.phase)+' · 查看项目条件 ↗</button><p class="jTip">'+h(match?.task||'先确认项目允许开展的活动，再选择下方实践任务。')+'</p>'+g.slice(2).map((t,i)=>'<p><b>'+['出发前','参与时','回国后'][i]+'</b>　'+h(t)+'</p>').join('')
  draft()
 }
 function load(id){
  selected=id;$('jProject').value=id
  const r=records[id]||{}
  if(r.goal!==undefined){$('jGoal').value=r.goal;$('jMajor').value=r.major}
  fields.forEach(([k])=>$('jg'+k).value=r[k]||'')
  picks();plan()
 }
 function save(){
  const id=chosen().id
  records[id]={major:val('jMajor'),goal:val('jGoal'),...Object.fromEntries(fields.map(([k])=>[k,val('jg'+k).trim()]))}
  store('yx-growth',records);draft()
 }
 for(const k of ['jMajor','jGoal'])$(k).onchange=()=>{picks();plan();save()}
 fields.forEach(([k])=>$('jg'+k).oninput=save)
 $('jProject').onchange=e=>load(e.target.value)
 $('jDelete').onclick=()=>{if(confirm('删除这个项目的成长记录？')){delete records[selected];store('yx-growth',records);load(selected)}}
 $('jWord').onclick=()=>{
  const p=chosen()
  download('成长记录-'+p.title+'.docx',applicationWord('成长规划',[p.title,val('jMajor'),goals[+val('jGoal')][0],$('jPlan').innerText,...fields.map(([k,t])=>t+'　'+val('jg'+k)),$('jDraft').textContent].join('\n')),'application/vnd.openxmlformats-officedocument.wordprocessingml.document')
 }
 function matches(p,s){
  if(s.id)return p.id===s.id
  return (!s.kind||s.kind===p.kind)&&p.group.includes(s.degree||'')&&(!s.free||Funding.info(p).free)&&(!s.direct||p.independent)&&[p.title,p.place,p.profile.country].join(' ').toLowerCase().includes(s.q.toLowerCase())
 }
 function eventDate(raw){
  if(!raw||!Number.isFinite(Date.parse(raw)))return ''
  return raw.length===10?raw:stamp(raw).slice(0,10)
 }
 function info(p){
  const n=nextInfo(p),raw=p.late||p.future?'':p.localDate||p.end
  const dates=[['申请截止',raw],['开放申请',p.opens],['下届开放',n?.opens],['下届截止',n?.deadline]].filter(([name,v])=>v&&eventDate(v)>=today()&&(!name.startsWith('下届')||n?.official))
  const end=eventDate(raw)
  return {p,n,dates,end,signature:JSON.stringify([p.title,raw,p.opens,n?.opens,n?.deadline,n?.start,p.late,p.future])}
 }
 function pool(s){return projects.filter(p=>matches(p,s)&&(s.id||!p.late||nextInfo(p))).map(info)}
 function feed(){
  const map=new Map()
  for(const s of subs)for(const x of pool(s)){
   const id=x.p.id,prev=map.get(id),tags=prev?.tags||new Set()
   if(!s.base[id])tags.add('新匹配')
   else if(s.base[id]!==x.signature)tags.add('日期或状态变化')
   if(x.end&&x.end>=today()&&(Date.parse(x.end)-Date.parse(today()))/86400000<=+s.days)tags.add('即将截止')
   if(x.n)tags.add('下届信息')
   if(x.p.opens&&eventDate(x.p.opens)===today())tags.add('今日开放')
   const token=x.signature+String(x.end&&x.end>=today()&&(Date.parse(x.end)-Date.parse(today()))/86400000<=+s.days)+String(tags.has('今日开放'))
   const unread=prev?.unread||s.read[id]!==token
   map.set(id,{...x,tags,token,unread,days:Math.max(+s.days,prev?.days||0),tokens:[...(prev?.tokens||[]),[s,token]]})
  }
  return [...map.values()].sort((a,b)=>Number(b.unread)-Number(a.unread)||(a.end||'9999').localeCompare(b.end||'9999'))
 }
 function badge(rows){
  const n=rows.filter(x=>x.unread).length
  document.querySelectorAll('.jBadge').forEach(b=>b.textContent=n?' ('+n+')':'')
 }
 function filtered(rows){const f=val('jFilter');return rows.filter(x=>!f||(f==='未读'?x.unread:x.tags.has(f)))}
 function alerts(){
  const all=feed(),rows=filtered(all);badge(all)
  $('jRules').innerHTML=subs.map((s,i)=>'<article>'+h(s.label)+' · 提前 '+s.days+' 天<button data-unsub="'+i+'">取消订阅</button></article>').join('')
  $('jCount').textContent=subs.length?'显示 '+rows.length+' 个项目 · 共 '+all.filter(x=>x.unread).length+' 条未读':'先保存条件，或从项目详情订阅单个项目。'
  $('jCalendar').disabled=!rows.some(x=>x.dates.length)
  $('jFeed').innerHTML=rows.map(({p,n,end,tags,unread})=>`<article><small>${unread?'● 未读 · ':''}${h([...tags].join(' · ')||p.kind)}</small><button data-open="${h(p.id)}">${h(p.title)} ↗</button><div>${h(p.phase)}${end?' · '+h(fmt(p))+' 截止':''}</div>${n?nextHTML(p):p.late?'下一届时间待公布':''}${unread?'<button data-ack="'+h(p.id)+'">标为已读</button>':''}</article>`).join('')
 }
 function add(s){
  if(!subs.some(t=>t.label===s.label&&t.days===s.days&&t.id===s.id)){
   s.base=Object.fromEntries(pool(s).map(x=>[x.p.id,x.signature]));s.read={};subs.push(s);store('yx-alerts',subs)
  }else $('jStatus').textContent='已经订阅了相同条件。'
  $('jFilter').value='';alerts()
 }
 $('jRule').days.value='7'
 $('jRule').onsubmit=e=>{
  e.preventDefault();const s=Object.fromEntries(new FormData(e.target));s.q=s.q.trim()
  s.label=[s.degree,s.kind,s.q,s.free&&'免申请费',s.direct&&'个人可申'].filter(Boolean).join(' · ')||'全部项目';add(s)
 }
 function ack(id){
  for(const x of feed())if(!id||id===x.p.id)for(const [s,t] of x.tokens){s.read[x.p.id]=t;s.base[x.p.id]=x.signature}
  store('yx-alerts',subs);alerts()
 }
 $('jRead').onclick=()=>ack()
 $('jFilter').onchange=alerts
 document.addEventListener('click',e=>{
  const d=e.target.closest('button')?.dataset;if(!d)return
  if(d.plan){load(d.plan);if(innerWidth<=900)$('jProject').scrollIntoView({block:'center'})}
  if(d.ack)ack(d.ack)
  if(d.unsub!==undefined){subs.splice(+d.unsub,1);store('yx-alerts',subs);alerts()}
  if(d.grow||d.follow){
   if(dlg.open)dlg.close()
   if(d.grow){selected=d.grow;mode='growth'}
   else{mode='alerts';add({id:d.follow,label:project(d.follow).title,days:'7'})}
   root.dataset.away='1';render();scrollTo(0,0)
  }
 })
 function show(){
  const growth=mode==='growth'
  if(current===mode&&!root.dataset.away){if(!growth)alerts();return}
  delete root.dataset.away;current=mode
  $('jGrow').hidden=!growth;$('jAlerts').hidden=growth
  $('jTitle').textContent=growth?'海外经历成长规划':'我的项目订阅'
  if(!growth){alerts();return}
  const apps=new Set(Apply.applications().map(a=>a.id))
  $('jProject').innerHTML=projects.map(p=>opt(p.id,(records[p.id]?'已记录 · ':apps.has(p.id)?'我的申请 · ':'')+p.title)).join('')
  if(!selected)$('jMajor').value=document.querySelector('#myForm [name=subject]').value
  load(selected||projects.find(p=>records[p.id])?.id||projects.find(p=>apps.has(p.id))?.id||picks()||projects[0].id)
 }
 badge(feed())
 return {show,feed,filtered}
})()
$('jCalendar').onclick=()=>{
 const utc=t=>new Date(t).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
 const fold=line=>{let out='',len=0;for(const c of line){const n=new TextEncoder().encode(c).length;if(len+n>74){out+='\r\n ';len=1}out+=c;len+=n}return out}
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Yuanxing//Alerts//ZH']
 for(const {p,dates,days} of Journey.filtered(Journey.feed()))for(const [name,raw] of dates){
  const title=(name+' · '+p.title).replace(/[\r\n]/g,' ').replace(/[\\,;]/g,c=>'\\'+c)
  lines.push('BEGIN:VEVENT','UID:'+encodeURIComponent(p.id+name+raw)+'@yuanxing-plan','DTSTAMP:'+utc(Date.now()),raw.length===10?'DTSTART;VALUE=DATE:'+raw.replaceAll('-',''):'DTSTART:'+utc(raw),'SUMMARY:'+title,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+title,'TRIGGER:-P'+days+'D','END:VALARM','END:VEVENT')
 }
 lines.push('END:VCALENDAR')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lines.map(fold).join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}));a.download='远行计划-订阅提醒.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
