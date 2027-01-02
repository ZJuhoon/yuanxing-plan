const Budget=(()=>{
 const names=['国际往返','机场接驳','住宿','餐饮','签证','保险','当地交通','申请及报名','装备','其他']
 const groups=['预计符合预算','获得全奖后符合预算','需要额外补贴','超出个人预算','费用资料不足']
 const rates={USD:7.2,GBP:9.2,EUR:7.8,JPY:.048,KRW:.0052,CHF:8,AUD:4.7,HKD:.92,CAD:5.2,SGD:5.4}
 const val=k=>$('b'+k).value,number=k=>val(k)===''?null:Number(val(k))
 const yuan=n=>'¥'+n.toLocaleString('zh-CN',{maximumFractionDigits:2})
 const h=escapeText, edits=new Map(), days=new Map()
 const fullIds=new Set(['kindling','gycber','facbud','ydcbru','ofcswiss','glfgva','berlin','brussels','baku','parisfas','nyydf'])
 let tab=-1,items=[],ready=false
 const current=()=>projects.find(p=>p.id===val('Project'))
 function dates(p){
  return (p.periods||[]).filter(([a,b])=>a>=today()&&(!val('From')||a.slice(0,7)>=val('From'))&&(!val('To')||b.slice(0,7)<=val('To')))
 }
 function duration(p){
  const pair=dates(p)[0]
  return days.has(p.id)?days.get(p.id):pair?1+(Date.parse(pair[1])-Date.parse(pair[0]))/86400000:Number(p.duration?.match(/^(\d+) 天/)?.[1])||null
 }
 function fee(p){
  const x=p.profile.applicationFee,m=p.fee?.match(/申请费\s*\$([\d.]+)/)
  if(x?.amount>0)return Math.ceil(x.amount*rates[x.currency])
  if(m)return Math.ceil(Number(m[1])*rates.USD)
  if(p.id==='oist')return Math.ceil(5000*rates.JPY)
  return Funding.info(p).free?0:null
 }
 function calculate(p,tier=number('Tier')){
  const country=p.profile.country,n=duration(p),f=Funding.info(p)
  const [flight,bed,food,bus]=/^(日本|韩国|马来西亚|印度|新加坡|泰国)$/.test(country)?[2300,160,95,45]:
   /^(美国|加拿大|巴西|澳大利亚|新西兰)$/.test(country)?[8500,320,185,85]:
   /^(多国|全球|欧洲|非洲|南极)$/.test(country)?[null,null,null,null]:[6200,260,160,70]
  const k=[.75,1,1.45][tier],scale=v=>v==null?null:Math.ceil(v*k)
  const costs=[scale(flight),scale([120,150,110,120,140,180,200][$('bCity').selectedIndex]),n&&bed?scale((n-1)*bed*number('Stay')):null,n&&food?scale(n*food):null,650,n?80+10*n:null,n&&bus?scale(bus*n):null,fee(p),scale(p.id.startsWith('trail')?1200:250),scale(300)]
  const manual=edits.get(p.id)||{}
  const board=['sfiuc27','de018d2027','de030d2027','de038d2027','de044d2027','de045d2027','de053d2027','de070d2027','de074d2027','de081d2027','de090d2027','de097d2027','bwpbannwaldgalgenensz','bwpgrabssg','bwpsoazzagr','bwpbregagliagr','bwpvalmedelgr','bwpaversgr','bwphabkernbe','bwpelmgl','bwplutschentalbe','bwpuriur','bwpsumvitggr','bwptrientvs','bwpmattgl','bwpjaunfr','bwpentlebuchlu','bwpbedrettoti','bwphaslengl','bwpststephanbe','bwpdisentisgr','bwpschwagalpar','bwpblonaystlegiervaud','bwpjuraso','trailthree','trailfour','trin','calanca','biasca','haslen','gallenat','rellstal','matona','alpila','grindel','mustair','pfyn','montreux','naters'].includes(p.id)
  const rows=costs.map((cost,i)=>{
   const value=(j,v)=>Object.hasOwn(manual,i+'-'+j)?manual[i+'-'+j]:v
   const a=value(0,cost)
   const paid=!p.failed&&!p.changed&&(((['efa27','desy27'].includes(p.id))&&i===2)||(board&&[2,3].includes(i))||(p.id==='icann'&&[0,2].includes(i)))
   return [a,value(1,paid?a:0),value(2,0)]
  })
  const missing=rows.flatMap(([a,b,c],i)=>[a,b,c].some(v=>v==null||!Number.isFinite(v))?[names[i]]:[])
  const invalid=rows.findIndex(([a,b,c])=>a<0||b<0||c<0||(a!=null&&b+c>a))
  const total=rows.reduce((s,[a])=>s+(a||0),0)
  const core=[0,2,3].reduce((s,i)=>s+(rows[i][0]||0),0)
  const original=rows.reduce((s,[a,b])=>s+(a||0)-(b||0),0)
  const refunds=rows.reduce((s,r)=>s+(r[2]||0),0)
  const beforeAid=original-refunds
  const grant=window.SchoolAid?.grants.get(p.id)
  const blocked=grant&&(grant.amount>beforeAid||missing.length||invalid>=0||!n||p.late||p.future||grant.policy.end&&grant.policy.end<=today())
  const aid=blocked?0:(grant?.amount||0)
  const upfront=original-(grant?.after?0:aid)
  const advance=refunds+(grant?.after?aid:0)
  const net=beforeAid-aid,limit=number('Limit'),float=number('Float')
  const gap=Math.max(0,net-limit)+Math.max(0,advance-float)
  const awardMeals=p.id==='kindling'?1:.5
  const award=total-rows[0][0]-rows[2][0]-Math.floor(rows[3][0]*awardMeals)-(p.id==='kindling'?rows[5][0]+rows[4][0]:0)
  const awardFloat=rows[0][0]+(p.id==='kindling'?rows[4][0]:0)
  const possible=!grant&&fullIds.has(p.id)&&!edits.has(p.id)&&!p.changed&&!p.failed&&invalid<0&&!missing.length
  const unknown=blocked||missing.length||invalid>=0||!n||!dates(p).length||p.failed||p.changed
  let group=unknown?4:!gap?0:possible&&award<=limit&&awardFloat<=float?1:gap<=Math.max(1000,limit*.3)||possible&&award<=limit?2:3
  return {beforeAid,blocked,aid,p,rows,n,missing,invalid,total,core,net,upfront,advance,group,gap,possible,award,awardFloat,board,f}
 }
 function list(){
  const error=number('Limit')==null||number('Float')==null||number('Limit')<0||number('Float')<0?'请填写非负的预算和垫付金额。':val('To')&&val('From')>val('To')?'最晚返回月份不能早于出发月份。':''
  $('bError').textContent=error
  $('bResults').hidden=!!error
  if(error)return
  items=projects.filter(p=>!p.future&&!p.late&&(!val('Place')||p.profile.country===val('Place'))&&(!(val('From')||val('To'))||dates(p).length)).map(p=>calculate(p)).sort((a,b)=>a.group-b.group||a.gap-b.gap||a.net-b.net)
  cards()
 }
 function cards(){
  $('bTabs').innerHTML=['全部',...groups].map((g,i)=>'<button data-group="'+(i-1)+'" aria-pressed="'+(tab===i-1)+'">'+g+' · '+items.filter(x=>!i||x.group===i-1).length+'</button>').join('')
  $('bTip').textContent='按参考价排序，未排除尚未开放的项目。缺口不超过 1,000 元或预算的 30%（取较大者）归入需补贴。全奖按竞争获选、机票先垫的假设试算，不代表一定获批。'
  $('bCards').innerHTML=items.filter(x=>tab<0||tab===x.group).map(x=>{
   const {p,group:g}=x,pair=dates(p)[0]
   const pending=[x.blocked?"校补待核":"",x.invalid>=0?'明细有误':'',x.missing.length?'待填：'+x.missing.join('、'):'',!pair?'日期待核':'',p.changed||p.failed?'来源待核':''].filter(Boolean).join(' · ')
   const msg=g===4?pending:g===1?'全奖情景 '+yuan(x.award)+' · 垫付 '+yuan(x.awardFloat):'预计自费 '+yuan(x.net)+(x.gap?' · 缺口 '+yuan(x.gap):' · 垫付 '+yuan(x.advance))
   return '<article><small>'+h(p.place)+' · '+(pair?pair.join(' 至 '):'日期待定')+'</small><h3>'+h(p.title)+'</h3><b>'+msg+'</b>'+(x.aid?'<p>含校补 '+yuan(x.aid)+'</p>':'')+(g===4&&x.n&&x.invalid<0?'<p>已列自费小计 '+yuan(x.net)+'，仅供参考</p>':x.possible&&g!==1?'<p>若获全奖约 '+yuan(x.award)+' · 先垫 '+yuan(x.awardFloat)+'</p>':'')+'<p>'+groups[g]+'</p><button data-plan="'+h(p.id)+'">查看试算 →</button><button data-open="'+h(p.id)+'">申请条件</button></article>'
  }).join('')||'<p>没有匹配的项目，试试其他月份、目的地或预算分类。</p>'
 }
 function summary(){
  const x=calculate(current())
  const error=x.invalid>=0?names[x.invalid]+'：金额不能为负，主办方直付与报销之和不能超过总价。':!x.n||x.n<1||x.n>3650||!Number.isInteger(x.n)?'请填写 1 至 3650 之间的整数天数。':x.missing.length?'待填写：'+x.missing.join('、')+'。已列原价合计 '+yuan(x.total)+'，不代表最终自费。':''
  const schoolTip=x.blocked?'校补已暂停抵扣，请重新核对金额和费用。':x.aid?'原自费 '+yuan(x.beforeAid)+'，已扣校补 '+yuan(x.aid)+'。':''
  $('bTotals').innerHTML=error?'<p>'+error+schoolTip+'</p>':[['预计最终自费',x.net],['需先垫付',x.advance],['报销前备款',x.upfront]].map(([s,n])=>'<div>'+s+'<strong>'+yuan(n)+'</strong></div>').join('')+'<p>'+schoolTip+'按全部报销最后到账估算。'+($('bError').textContent?'请检查预算条件。':x.gap?'资金缺口 '+yuan(x.gap)+'，其中垫付超限 '+yuan(Math.max(0,x.advance-number('Float')))+'。':'自费和垫付均在限额内。')+'</p>'
  $('bScenarios').innerHTML='<div><b>档位</b><b>无资助</b><b>部分</b><b>全额</b></div>'+['最低','普通','宽裕'].map((s,i)=>{
   const y=calculate(current(),i)
   return '<div><b>'+s+'</b>'+(error||y.invalid>=0?['—','—','—']:[y.total,y.total-y.core*.5,y.total-y.core].map(yuan)).map(v=>'<span>'+v+'</span>').join('')+'</div>'
  }).join('')
 }
 function draw(){
  const p=current(),x=calculate(p)
  $('bDays').value=x.n??''
  $('bNote').innerHTML='<b>'+h(p.place)+' · '+h(dates(p)[0]?.join(' 至 ')||p.duration||'天数待核')+'</b><p>'+h([p.fee,p.cover,p.extra].filter(Boolean).join(' '))+'</p><p>'+(p.failed||p.changed?'来源有变更或读取失败，暂不自动抵扣。':x.board?'默认按入选后主办方提供食宿估算。':p.id==='icann'?'按入选后主办方预订机票和酒店估算。':'默认不扣未确认的资助。')+' 未核实的补贴不抵扣，附加费另填。'+(p.late||p.future?' 此项目仅供历史参考。':'')+'</p>'+(x.possible?'<p>竞争全奖情景：假设机票全额报销、住宿直付，'+(p.id==='kindling'?'含餐和保险、签证报销':'按一半餐费获补助')+'。'+(!x.missing.length&&x.invalid<0?'自费 '+yuan(x.award)+'，先垫 '+yuan(x.awardFloat)+'。':'')+'</p>':'')
  $('bLines').innerHTML='<div><b>项目</b><b>总价</b><b>主办方直付</b><b>事后报销</b></div>'+x.rows.map((row,i)=>'<div><span>'+names[i]+'</span>'+row.map((n,j)=>'<input type="number" step="any" min="0" aria-label="'+names[i]+['总价','主办方直付','报销'][j]+'" data-line="'+i+'-'+j+'" placeholder="待核" value="'+(n??'')+'">').join('')+'</div>').join('')
  summary()
 }
 function open(id){$('bProject').value=id;draw();window.SchoolAid?.sync();$('bCalc').scrollIntoView()}
 function update(){tab=-1;list();draw()}
 function render(){
  if(!ready){
   ready=true
   for(const c of [...new Set(projects.map(p=>p.profile.country))].sort((a,b)=>a.localeCompare(b,'zh'))) $('bPlace').add(new Option(c,c))
   for(const p of projects)$('bProject').add(new Option(p.title,p.id))
   $('bProject').value='facbud'
   for(const [code,r] of Object.entries(rates)){
    $('bCode').add(new Option(code,code))
    $('bRates').insertAdjacentHTML('beforeend','<label>'+code+'<input type="number" min="0.000001" step="any" value="'+r+'" data-rate="'+code+'"></label>')
   }
   function fx(){$('bFx').textContent=number('Foreign')==null||number('Foreign')<0?'请输入金额':yuan(number('Foreign')*rates[val('Code')])}
   fx()
   $('bForeign').oninput=$('bCode').onchange=fx
   $('bRates').onchange=e=>{const k=e.target.dataset.rate;if(+e.target.value>0)rates[k]=+e.target.value;else e.target.value=rates[k];fx();update()}
   $('bForm').onchange=update
   $('bFind').onclick=()=>{update();if(!$('bResults').hidden)$('bResults').scrollIntoView()}
   $('bTabs').onclick=e=>{if(e.target.dataset.group){tab=Number(e.target.dataset.group);cards()}}
   $('bCards').onclick=e=>{if(e.target.dataset.plan)open(e.target.dataset.plan)}
   $('bProject').onchange=draw
   $('bDays').onchange=()=>{const n=number('Days');days.set(current().id,n>0&&n<=3650&&Number.isInteger(n)?n:null);update()}
   $('bLines').oninput=e=>{
    const id=current().id,k=e.target.dataset.line
    const obj=edits.get(id)||{}
    obj[k]=e.target.value===''?null:+e.target.value
    edits.set(id,obj)
    const i=k.split('-')[0]
    drawNoteOnly();if(k.endsWith('-0')&&!Object.hasOwn(obj,i+'-1'))$('bLines').querySelector('[data-line="'+i+'-1"]').value=calculate(current()).rows[i][1]??''
    summary()
   }
   $('bLines').onchange=()=>{list()}
   $('bReset').onclick=()=>{days.delete(current().id);edits.delete(current().id);update()}
   $('bCompare').onclick=()=>{tab=-1;list();$('bResults').scrollIntoView()}
  }
  update()
 }
 function drawNoteOnly(){const last=$('bNote').lastElementChild;if(last?.textContent.startsWith('竞争全奖情景'))last.remove()}
 return {open,render,calculate}
})()
if(location.hash==='#budget'){mode='budget';render()}
window.addEventListener('hashchange',()=>{if(location.hash==='#budget'){mode='budget';render();scrollTo(0,0)}})
