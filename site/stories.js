const Stories=(()=>{
 const h=escapeText,root=$('stories'),key='yx-read-v1'
 const topics=[
  ['住宿餐饮',/食宿|住在|住宿|营房|做饭|餐食|伙食|宿舍|饭菜/,'询问具体住宿地点、房型、餐次和休息日供餐安排。'],
  ['强度与困难',/强度|辛苦|工时|提前离开|跟不上|严格|吃力|疲惫|超时/,'确认每天的时间表、休息日和现场支持，评估自己能否适应。'],
  ['交流合作',/团队|互助|讨论|交流|协作|同伴|人脉|队友|聊天|同学/,'向主办方确认分组方式、工作语言和线下交流时间。'],
  ['技能与成长',/学习|领导力|研究|创作|信心|演讲|技术|决策|实验室/,'提前确认能独立承担的任务，以及是否可以保留作品或获得证明。'],
  ['申请准备',/预习|入职|准备|建议|申请|案例|短讲/,'核对材料截止日、语言要求和行前培训，预留准备时间。'],
  ['费用报销',/自费|自付|报销|垫付|机票|费用|补助|花费|开销|到账/,'确认报销上限、票据要求、支付币种和到账时间。']
 ]
 const tones=['好评','差评','褒贬并存','体验记录']
 function source(r){
  if(/主办方|校方|官方/.test(r.source))return '机构选登或访谈'
  if(/个人分享|自述|跟帖|Reddit/i.test(r.source))return '个人分享或讨论'
  return '其他来源'
 }
 const entries=projects.flatMap(p=>(p.reviews||[]).map(r=>({p,r,type:source(r),tags:topics.filter(t=>t[1].test(r.summary)),id:JSON.stringify([p.id,r.url,r.author,r.when])})))
 const seen=new Set(entries.map(x=>x.p))
 let savedStories=new Set()
 try{savedStories=new Set(JSON.parse(localStorage.getItem(key))||[])}catch{}
 const option=(v,s)=>'<option value="'+h(v)+'">'+h(s)+'</option>'
 root.innerHTML=`<section class="stHero"><div><small>远行计划　 /　 往届评价</small><h1>他们参加后，怎么说？</h1><p>从营地食宿到工作强度，看看参加过的人遇到了什么。</p></div><div class="stNumbers"><b>${seen.size}<small>个项目</small></b><b>${entries.length}<small>条评价</small></b></div></section>
 <section class="stFilter"><input type="search" id="stSearch" placeholder="搜索地点、作者或评价内容" aria-label="搜索评价">
 <select id="stProject" aria-label="项目"><option value="">全部项目</option>${[...seen].map(p=>option(p.id,p.title)).join('')}</select>
 <select id="stType" aria-label="来源"><option value="">全部来源</option>${[...new Set(entries.map(e=>e.type))].map(t=>option(t,t)).join('')}</select>
 <select id="stTopic" aria-label="体验主题"><option value="">全部主题</option>${topics.map(([t])=>option(t,t)).join('')}</select>
 <label><input id="stSaved" type="checkbox"> 只看稍后读</label><button id="stReset">重置</button></section>
 <div id="stTabs"></div><div id="stNotice" role="status"></div>
 <div id="stFocus"></div><div id="stCards"></div>
 <details class="stInfo"><summary>评价从哪里来？如何分享自己的经历？</summary><p>内容是已收录公开文章、访谈和讨论的中文摘要。来源分类和主题标签根据来源名称和摘要关键词整理。自动核对不能独立证明作者身份。主办方选登可能偏向正面，少量经历不能代表全部参与者。</p><p>打开项目详情，在往届参与者评价区通过 GitHub 分享经历。请注明届次、地点、个人支出与资助到账情况，勿发布隐私信息。稍后读只保存在本机浏览器。</p></details>`
 let tone='全部'
 const controls=['stSearch','stProject','stType','stTopic','stSaved']
 function clear(){
  tone='全部';controls.forEach(id=>{if(id==='stSaved')$(id).checked=false;else $(id).value=''})
 }
 function panel(p){
  const a=entries.filter(x=>x.p===p),personal=a.filter(x=>x.type==='个人分享或讨论').length,official=a.filter(x=>x.type==='机构选登或访谈').length
  return '<div class="stPanel"><b>来源分布</b>　个人分享或讨论 '+personal+' · 机构选登或访谈 '+official+(personal+official<a.length?' · 其他 '+(a.length-personal-official):'')+'<br><button data-stproject="'+h(p.id)+'">查看体验主题与申请建议 →</button></div>'
 }
 function card(x){
  const {p,r,type,tags,id}=x
  const risk=r.tone==='差评'||r.tone==='褒贬并存'
  const tip=tags.find(t=>t[0]===$('stTopic').value)||tags.find(t=>t[0]==='强度与困难')||tags[0]
  const pay=r.actualCost||r.personalCost
  const link=/^https?:\/\//i.test(r.url)?'<a href="'+h(r.url)+'" target="_blank" rel="noopener noreferrer">'+h(r.source)+' ↗</a>':'原文链接待补充'
  return `<article class="stCard"><div class="stTop"><img src="images/${h(p.photo)}.jpg" loading="lazy" alt=""><div><small>${h(p.kind)} · ${h(p.phase)}</small><h3><button data-open="${h(p.id)}">${h(p.title)}</button></h3></div></div>
  <div class="stBy"><b class="${risk?'stRisk':''}">${h(r.tone)}</b><strong>${h(r.author)}</strong><small>${h(r.when)}</small></div>
  <p>${h(r.summary)}</p>
  <div class="stTags">${tags.map(t=>'<button data-sttag="'+t[0]+'"># '+t[0]+'</button>').join('')}</div>
  <div class="stTip"><b>申请前建议</b>　${tip?tip[2]:'核对本届地点、日程和资助条件是否与往届一致。'}</div>
  <details><summary>个人实付 · ${typeof pay==='string'&&pay.trim()?h(pay):'暂无明确金额'}</summary><p>项目库资助说明（非个人账单）　${h(p.cover||'待确认')}</p><button data-cost="${h(p.id)}">按自己的情况算预算 →</button></details>
  <div class="stFoot"><small>${type} · ${r.checked?'自动核对 '+h(r.checked):'人工整理'}</small><br>${link}</div>
  <div class="stActions"><button data-stproject="${h(p.id)}">同项目评价 · ${p.reviews.length}</button><button data-readidx="${entries.indexOf(x)}" aria-pressed="${savedStories.has(id)}">${savedStories.has(id)?'✓ 已存 · 移除':'＋ 稍后读'}</button></div></article>`
 }
 function render(){
  const opened=new Set([...root.querySelectorAll('.stCard details[open]')].map(el=>el.closest('article').querySelector('[data-readidx]').dataset.readidx))
  const q=$('stSearch').value.trim().toLowerCase()
  const base=entries.filter(({p,r,type,tags,id})=>
   (!$('stSaved').checked||savedStories.has(id))&&(!$('stProject').value||p.id===$('stProject').value)&&(!$('stType').value||type===$('stType').value)&&(!$('stTopic').value||tags.some(t=>t[0]===$('stTopic').value))&&[p.title,p.place,p.kind,r.source,r.author,r.when,r.summary].join(' ').toLowerCase().includes(q))
  $('stTabs').innerHTML=['全部',...tones].map(t=>'<button data-sttone="'+t+'" aria-pressed="'+(tone===t)+'">'+t+' '+base.filter(x=>t==='全部'||x.r.tone===t).length+'</button>').join('')
  const rows=base.filter(x=>tone==='全部'||x.r.tone===tone)
  const p=projects.find(p=>p.id===$('stProject').value)
  $('stFocus').innerHTML=(p?'<button data-open="'+h(p.id)+'">'+h(p.title)+' · 查看项目详情 ↗</button>':'')+'<p>共 '+rows.length+' 条 · 以下为亲历摘要，建议由本站整理。不同届次、地点和资助可能有差异。</p>'
  $('stCards').innerHTML=rows.map(card).join('')||'<div class="stEmpty">当前条件下没有收录评价。<button data-stclear="1">查看全部</button></div>'
  root.querySelectorAll('.stCard').forEach(a=>{if(opened.has(a.querySelector('[data-readidx]').dataset.readidx))a.querySelector('details').open=true})
 }
 controls.forEach(id=>$(id).oninput=render)
 $('stReset').onclick=()=>{clear();render()}
 document.addEventListener('click',e=>{
  const b=e.target.closest('button'),d=b?.dataset
  if(!d)return
  if(d.stproject){if(dlg.open)dlg.close();clear();$('stProject').value=d.stproject;mode='stories';window.scrollTo(0,0);showHub();return}
  if(d.stclear)clear()
  else if(d.sttone)tone=d.sttone
  else if(d.sttag){$('stTopic').value=d.sttag;document.querySelector('.stFilter').scrollIntoView({block:'center'})}
  else if(d.readidx!==undefined){
   const id=entries[+d.readidx].id
   if(savedStories.has(id))savedStories.delete(id);else savedStories.add(id)
   try{localStorage.setItem(key,JSON.stringify([...savedStories]))}catch{$('stNotice').textContent='本机存储不可用，只能保留到本次浏览结束。'}
   if(!$('stSaved').checked){b.setAttribute('aria-pressed',savedStories.has(id));b.textContent=savedStories.has(id)?'✓ 已存 · 移除':'＋ 稍后读';return}
  }else return
  render()
 })
 return {render,panel}
})()
function showHub(){render()}

