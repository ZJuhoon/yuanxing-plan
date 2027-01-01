const Trip=(()=>{
 const root=$('trip'),h=escapeText,key='yx-trip-v1'
 const phases=[[60,'尽早启动'],[30,'落实行程'],[7,'核对细节'],[1,'出发前一天'],[0,'出发当天']]
 const base=[
 ['passport',0,'护照与证件','核对护照拼音、有效期和空白页。按目的地和中转地要求检查，必要时提前办理。'],
 ['visa',0,'签证与过境','向目的地及中转地官方机构核实入境、过境、停留天数和活动许可。说明是交换、志愿服务还是实习。'],
 ['letter',0,'邀请函与校内审批','确认邀请函日期、活动地点和经费证明，咨询学校请假、出境审批及资助流程。'],
 ['fund',0,'资助与垫付','书面确认往返机票额度、指定航线、订票授权、食宿覆盖日期及到账时间。'],
 ['flight',1,'机票与交通','确认可订票后再核对姓名、行李额度、转机安排、退改费用以及往返机场交通。'],
 ['room',1,'住宿与餐食','确认入住和退房时间、押金、周末供餐及提前到达或延住的费用。'],
 ['insurance',1,'保险与援助','核对保障地区、起止日、计划参加的活动是否承保，以及除外责任和理赔渠道。'],
 ['receipt',1,'报销材料','向资助方索取票据清单、发票抬头、收款要求和提交期限，建立独立票据文件夹。'],
 ['money',2,'支付与备用金','确认银行卡境外可用性和手续费，按垫付金额与报销周期准备备用资金。'],
 ['phone',2,'通信与网络','比较漫游、当地 SIM 和 eSIM，核对设备兼容性和验证码接收方式，下载离线地图。'],
 ['help',2,'紧急联络','查询当地应急电话、中国驻当地使领馆及项目联系人，离线保存并与家人约定联络方式。'],
 ['bag',2,'行李与入境物品','按天气和活动准备衣物与转换插头，查阅航司行李规定和目的地海关限制。'],
 ['copies',3,'离线文件','保存护照和签证所需资料、邀请函、保险、返程票和住宿确认单，核对姓名与日期。'],
 ['route',3,'抵达路线','核对航站楼、当地时差、接机标识、末班车和延误时的备用路线。'],
 ['board',4,'出发与留凭','随身携带必要证件，留存登机牌、交通票据和支付凭证，抵达后报平安。']]
 const empty=name=>({name,date:'',memo:'',state:{},extra:[]})
 let db={},id='',row=empty('通用行程'),initialized=false,storage=true
 try{db=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{storage=false}
 const find=()=>projects.find(p=>p.id===id)
 const opt=(v,t)=>'<option value="'+h(v)+'">'+h(t)+'</option>'
 root.innerHTML=`<div class="trHero"><div><small>远行计划　/　行前准备</small><h1>出国准备工具箱</h1><p id="trClock"></p></div><div id="trRing"></div></div>
 <div class="trSetup"><label>选择行程<select id="trProject"></select></label><label>实际出发日<input id="trDate" type="date" min="1900-01-01" max="9999-12-31"></label><button id="trExport">下载清单 ↓</button></div>
 <div class="trGrid"><section><div class="trRow"><h2>行前清单</h2><label><input type="checkbox" id="trOpen"> 只看待办</label></div>
 <small>按北京时间计算。建议日期仅供规划，办理时限以官方要求为准。再次点「不适用」可恢复。</small>
 <div id="trTasks"></div>
 <form id="trCustom"><input id="trName" aria-label="自定义事项" maxlength="100" required placeholder="例如：领取学校资助证明"><select id="trPhase" aria-label="安排阶段">${phases.map((a,i)=>opt(i,a[1])).join('')}</select><button>＋ 添加</button></form></section>
 <aside><div id="trInfo"></div>
 <section><h3>常用官方入口</h3><a href="https://s.nia.gov.cn/" target="_blank" rel="noopener noreferrer">国家移民管理局 · 政务服务 ↗</a><a href="https://cs.mfa.gov.cn/" target="_blank" rel="noopener noreferrer">中国领事服务网 · 出行提醒 ↗</a><p>请另查目的地及中转地官方签证与入境规定。</p></section>
 <section><label for="trMemo">行程备忘</label><textarea maxlength="3000" id="trMemo" placeholder="记录待确认的事项、接机安排或报销期限"></textarea><small>请勿填写证件号码、密码等敏感信息。清单仅保存在当前浏览器，与申请记录独立保存。</small><div id="trStatus" role="status"></div><button id="trClear">清空本行程资料</button></section></aside></div>`
 const items=()=>[...base,...row.extra]
 function save(){
  db[id]=row
  try{localStorage.setItem(key,JSON.stringify(db));storage=true}catch{storage=false}
  $('trStatus').textContent=storage?'已保存至本机':'无法保存，请下载清单。'
 }
 function heading(i){
  const [n,label]=phases[i]
  if(!row.date)return label+' · '+(n?'建议提前 '+n+' 天':'当天')
  const date=new Date(Date.parse(row.date)-86400000*n).toISOString().slice(0,10)
  return label+' · '+date
 }
 function summary(){
  const n=(Date.parse(row.date)-Date.parse(today()))/86400000
  const tasks=items().filter(t=>row.state[t[0]]!=='skip'),done=tasks.filter(t=>row.state[t[0]]==='done').length
  $('trClock').textContent=(!row.date?'设置出发日，生成准备时间表':n===0?'今天出发':n>0?'距出发还有 '+n+' 天':'出发日已过 '+(-n)+' 天')+'　·　待办 '+(tasks.length-done)+' 项'
  $('trRing').style.setProperty('--pct',(tasks.length?done/tasks.length*100:0)+'%')
  $('trRing').innerHTML='<b>'+done+' / '+tasks.length+'</b><small>已完成</small>'
 }
 function draw(){
  summary()
  $('trTasks').innerHTML=phases.map((a,i)=>{
   const rows=items().filter(t=>t[1]===i&&(!$('trOpen').checked||!row.state[t[0]]))
   if(!rows.length)return ''
   return '<section><h3>'+heading(i)+'</h3>'+rows.map(([k,,name,note])=>{
    const st=row.state[k]
    return `<div class="trItem ${st||''}"><label><input data-trcheck="${k}" type="checkbox" ${st==='done'?'checked':''} ${st==='skip'?'disabled':''}><span><b>${h(name)}</b><small>${h(note)}</small></span></label><div><button data-skip="${k}" aria-pressed="${st==='skip'}">${st==='skip'?'恢复':'不适用'}</button>${note?'':'<button data-removeitem="'+k+'">删除</button>'}</div></div>`
   }).join('')+'</section>'
  }).join('')||'<p>没有待办事项。取消筛选即可查看全部。</p>'
 }
 function choose(next){
  try{localStorage.setItem(key+'-last',next)}catch{}
  id=next
  const p=find(),apps=Apply.applications(),names=new Map([['','通用行程']])
  apps.forEach(a=>names.set(a.id,(a.stage===3?'已录取':'我的申请')+' · '+a.name))
  for(const [k,v] of Object.entries(db))if(!names.has(k))names.set(k,'已保存 · '+v.name)
  projects.forEach(x=>{if(!names.has(x.id))names.set(x.id,x.title)})
  $('trProject').innerHTML=[...names].map(([k,v])=>opt(k,v)).join('')
  $('trProject').value=id
  row=db[id]||empty(p?.title||apps.find(a=>a.id===id)?.name||'通用行程')
  $('trDate').value=row.date;$('trMemo').value=row.memo;$('trOpen').checked=false
  $('trStatus').textContent=storage?'':'本机存储不可用，请下载清单。'
  $('trInfo').innerHTML=p?`<small>${h(p.place)} · ${h(p.phase)}</small><h3>${h(p.title)}</h3><p>${h(p.cover||'资助待确认')}</p><p>${h(p.extra||'请向主办方核实本届条件。')}</p><button data-open="${h(p.id)}">查看详情</button><button data-cost="${h(p.id)}">计算自费与垫付 →</button>`:'<h3>从项目开始</h3><p>可先用通用清单，也可以选择具体项目，分别记录准备进度。</p><button data-mode="tracker">查看我的申请 →</button>'
  $('trCustom').reset();draw()
 }
 $('trProject').onchange=e=>choose(e.target.value)
 $('trDate').onchange=e=>{if(!e.target.validity.valid){e.target.reportValidity();return}row.date=e.target.value;save();draw()}
 $('trMemo').oninput=e=>{row.memo=e.target.value;save()}
 $('trOpen').onchange=draw
 $('trTasks').onchange=e=>{
  const k=e.target.dataset.trcheck
  if(k){row.state[k]=e.target.checked?'done':'';save();draw()}
 }
 $('trTasks').onclick=e=>{
  const {skip,removeitem}=e.target.dataset
  if(skip)row.state[skip]=row.state[skip]==='skip'?'':'skip'
  else if(removeitem&&confirm('删除这项自定义事项？')){row.extra=row.extra.filter(t=>t[0]!==removeitem);delete row.state[removeitem]}
  else return
  save();draw()
 }
 $('trCustom').onsubmit=e=>{
  e.preventDefault();const t=$('trName').value.trim()
  if(t){row.extra.push(['custom'+Date.now(),+$('trPhase').value,t,'']);$('trName').value='';save();draw()}
 }
 $('trClear').onclick=()=>{if(confirm('清空当前行程的出发日、清单进度、自定义事项和备忘？')){delete db[id];try{localStorage.setItem(key,JSON.stringify(db))}catch{storage=false}choose(id)}}
 $('trExport').onclick=()=>{
  let text=row.name+'\n出发日 '+(row.date||'待定')+'\n建议时间表，请按实际要求调整。\n'
  phases.forEach((a,i)=>{text+='\n'+heading(i)+'\n';items().filter(t=>t[1]===i).forEach(([k,,name,note])=>{text+=({done:'[完成]',skip:'[不适用]'}[row.state[k]]||'[待办]')+' '+name+' '+note+'\n'})})
  text+='\n备忘\n'+row.memo+'\nhttps://s.nia.gov.cn/\nhttps://cs.mfa.gov.cn/'
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF',text],{type:'text/plain;charset=utf-8'}));a.download='行前准备-'+row.name+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 document.addEventListener('click',e=>{
  const next=e.target.closest('button')?.dataset.trip
  if(next){if(dlg.open)dlg.close();id=next;root.dataset.away='1';mode='trip';render();scrollTo(0,0)}
 })
 function show(){
  if(!initialized&&!id){
   try{const last=localStorage.getItem(key+'-last');if(last&&(Object.hasOwn(db,last)||projects.some(p=>p.id===last)||Apply.applications().some(a=>a.id===last)))id=last}catch{}
  }
  if(!initialized||root.dataset.away){initialized=true;delete root.dataset.away;choose(id)}else summary()
 }
 return {show}
})()
