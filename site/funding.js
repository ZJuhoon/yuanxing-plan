// Day 3. Assess only the curated catalogue. Unverified discoveries never receive a grade.
const Funding=(()=>{
 const el=id=>document.getElementById(id)
 const h=s=>String(s??'').replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';')
 const scale={
  'S+':'S 级基础上另有津贴，主要费用由主办方直接承担',
  S:'明确免申请费，足额往返机票、住宿及全程餐食均有依据',
  A:'旅费、住宿和餐食均有支持，可含竞争名额、限额补助或部分供餐',
  B:'住宿和餐食有支持，国际交通自理或未明确覆盖',
  C:'仅部分开支获支持，含生活津贴、免学费或专项经费',
  D:'主要旅行费用自理',
  '?':'资料不足，无法判定具体资助范围'
 }
 const tabs={all:'全部机会',free:'免申请费',full:'全额覆盖',round:'往返机票支持',board:'食宿支持',booked:'主办方订票',cash:'生活津贴',noAdvance:'主要费用免垫付'}
 const checks={individual:'个人可申 · 不限院校专业',major:'不限专业',english:'免雅思托福',novice:'无需相关经验',participation:'免参与费',advance:'需垫旅费',avoid:'隐藏已知收费',star:'我的收藏'}
 const hints={noAdvance:'仅列明确无需先付主要费用的项目。主办方订机票并不代表食宿也免垫付。',full:'仅收录 S+ 和 S 档。任何一项缺少证明都不会归入此处。',free:'免申请费仅指基础申请或规定数量内投稿免费，其他费用单独核对。',booked:'仅列明主办方直接预订机票的记录，签证、保险等仍可能需要自己付款。',round:'含全奖、另申、限额和报销方式，请先核对航段与上限。',board:'包括部分供餐、营地及志愿服务食宿，请看每项说明。',cash:'津贴可能需要用于支付食宿，请核对发放时间。'}
 const sets={
  A:'gldbp27 baliiy27 jalvisit sfiuc27 cwf27 yeftr27 afsyhp hlf merck kindling madrid berlin brussels hli sg ayfn baku tyen parisfas nyydf iiitam seoul27 gyis gycber ydcbru facbud ofcswiss glfgva',
  B:'isfit27 de018d2027 de030d2027 de038d2027 de044d2027 de045d2027 de053d2027 de070d2027 de074d2027 de081d2027 de090d2027 de097d2027 bwpbannwaldgalgenensz bwpgrabssg bwpsoazzagr bwpbregagliagr bwpvalmedelgr bwpaversgr bwphabkernbe bwpelmgl bwplutschentalbe bwpuriur bwpsumvitggr bwptrientvs bwpmattgl bwpjaunfr bwpentlebuchlu bwpbedrettoti bwphaslengl bwpststephanbe bwpdisentisgr bwpschwagalpar bwpblonaystlegiervaud bwpjuraso aha haslen faroe farm trin calanca biasca gallenat rellstal matona alpila grindel mustair pfyn montreux naters trailthree trailfour taizevol apng',
  C:'ttkvisit nig27 efa27 desy27 riken gmp games icann next ias kaust oist turkey cern erasmus epfl sonyone sonyseries tokyoam kyotoam nusam vbcopen cernsum asci kaix pennex uctoyo ustepg snuex helsinkiex ediex suex jassoex sakurajst cscio mgrip ntugcf istasci utrip ethssrf epflsv asigrant whupolar iaatof comnapf ccamlrs',
  D:'niceozuchi niceerabu niceakame niceshiiba nicegose nicemaki nicekami nicegold niceyck nicevang toyox thulaw kanazawax taizeweek',
  competition:'gldbp27 baliiy27 cwf27 yeftr27 afsyhp efa27 kindling madrid berlin brussels apng ias ayfn baku parisfas nyydf seoul27 gyis gycber ydcbru facbud ofcswiss glfgva erasmus turkey jassoex',
  separate:'hlf riken ethworld asigrant iaatof comnapf ccamlrs',
  included:'jalvisit sfiuc27 nig27 de018d2027 de030d2027 de038d2027 de044d2027 de045d2027 de053d2027 de070d2027 de074d2027 de081d2027 de090d2027 de097d2027 bwpbannwaldgalgenensz bwpgrabssg bwpsoazzagr bwpbregagliagr bwpvalmedelgr bwpaversgr bwphabkernbe bwpelmgl bwplutschentalbe bwpuriur bwpsumvitggr bwptrientvs bwpmattgl bwpjaunfr bwpentlebuchlu bwpbedrettoti bwphaslengl bwpststephanbe bwpdisentisgr bwpschwagalpar bwpblonaystlegiervaud bwpjuraso desy27 merck sg gmp trailthree trailfour faroe kaust oist mgrip iiitam tokyoam kyotoam vbcopen ntugcf',
  prize:'ttkvisit sonyone sonyseries wpp nomads',
  round:'gldbp27 jalvisit sfiuc27 nig27 cwf27 hlf riken kindling madrid berlin gmp baku kaust oist parisfas nyydf iiitam tokyoam nusam vbcopen kaix cscio gycber ydcbru facbud ofcswiss glfgva',
  booked:'icann',
  cash:'sfiuc27 desy27 icann next kaust oist turkey cern epfl iiitam tokyoam kyotoam vbcopen cernsum kaix jassoex mgrip ntugcf utrip ethssrf epflsv',
  advance:'gldbp27 sfiuc27 afsyhp desy27 riken baku ethssrf facbud ydcbru ofcswiss',
  maybe:'hlf vbcopen epfl kaix epflsv',
  english:'gldbp27 cwf27 yeftr27 baku parisfas gyis glfgva',
  novice:'sfiuc27 de018d2027 de030d2027 de038d2027 de044d2027 de045d2027 de053d2027 de070d2027 de074d2027 de081d2027 de090d2027 de097d2027 bwpbannwaldgalgenensz bwpgrabssg bwpsoazzagr bwpbregagliagr bwpvalmedelgr bwpaversgr bwphabkernbe bwpelmgl bwplutschentalbe bwpuriur bwpsumvitggr bwptrientvs bwpmattgl bwpjaunfr bwpentlebuchlu bwpbedrettoti bwphaslengl bwpststephanbe bwpdisentisgr bwpschwagalpar bwpblonaystlegiervaud bwpjuraso nicemaki trailthree trailfour aha gycber',
  participation:'apng de018d2027 de030d2027 de038d2027 de044d2027 de045d2027 de053d2027 de070d2027 de074d2027 de081d2027 de090d2027 de097d2027 bwpbannwaldgalgenensz bwpgrabssg bwpsoazzagr bwpbregagliagr bwpvalmedelgr bwpaversgr bwphabkernbe bwpelmgl bwplutschentalbe bwpuriur bwpsumvitggr bwptrientvs bwpmattgl bwpjaunfr bwpentlebuchlu bwpbedrettoti bwphaslengl bwpststephanbe bwpdisentisgr bwpschwagalpar bwpblonaystlegiervaud bwpjuraso trailthree trailfour aha trin calanca biasca haslen gallenat rellstal matona alpila grindel mustair pfyn montreux naters',
  free:'sonyone sonyseries vbcopen wpp',
  major:'ttkvisit sfiuc27 sg iiitam sonyone',
  capped:'baliiy27 nig27 sfiuc27 ayfn seoul27 ofcswiss vbcopen kaix epflsv tyen nusam'
 }
 for(const k in sets)sets[k]=new Set(sets[k].split(' '))
 const fees={oist:'申请费 5,000 日元，不退',farm:'目的地会员费另核',sonyone:'最多 3 张免费，额外投稿可能收费'}
 const expenses={kaust:['往返机票','提供','生活津贴'],oist:['往返机票','提供','工作日津贴'],turkey:['入学及毕业航班','提供','津贴安排'],cern:['视情况','另核','生活津贴'],epfl:['可报销','津贴支付','津贴支付']}
 function info(p){
  const has=k=>sets[k].has(p.id)
  const f=p.fundingV3||{}
  const fee=fees[p.id]||p.fee||''
  const verified=f.verified===true&&!!p.urls?.length&&!p.changed&&!p.failed
  const free=f.noApplicationCost!==false&&(!fee||p.id==='sonyone')&&((has('free')&&p.explicitFree===true)||(verified&&f.noApplicationCost===true))
  const full=verified&&free&&f.fullReturn===true&&f.fullStay===true&&f.allMeals===true
  const noAdvance=verified&&f.noAdvance===true&&!has('advance')&&!has('maybe')
  const grade=full?(noAdvance&&f.stipend===true?'S+':'S'):['A','B','C','D'].find(has)||'?'
  const way=has('competition')?'竞争资助':has('separate')?'需另申经费':has('prize')?'获奖后提供':has('included')?'入选后按条款提供':p.kind==='高校交换'?'按校际协议':'条件待核'
  const pay=noAdvance?'主要费用免垫付':has('advance')?'先垫付再报销':has('maybe')?'可能需垫付':has('booked')?'主办方订票':p.flight==='自理'||grade==='D'?'机票自理':'订票方式待核'
  const charge=!!fee||f.noApplicationCost===false
  const risk=[fee,(/不退|不可退/.test(p.extra||'')&&!/不退/.test(fee))?'含不退款条款':'',has('capped')?'旅费有限额':'',has('advance')||has('maybe')?pay:'',p.changed?'官网有变更':'',p.failed?'部分来源读取失败':''].filter(Boolean)
  return {noAdvance,grade,way,pay,charge,fee,free,full,risk,board:full||has('A')||has('B'),round:full||has('round'),cash:has('cash')||!!f.stipend,booked:has('booked'),advance:has('advance'),individual:p.independent===true,major:has('major')||p.independent===true,english:has('english'),novice:has('novice'),participation:has('participation'),avoid:!charge}
 }
 function badge(p){
  const x=info(p)
  return '<div class="fundBadges"><b>'+({'S+':'S+ 级 · 全额加津贴',S:'S 级 · 全额覆盖',A:'A 级 · 旅费与食宿',B:'B 级 · 食宿支持',C:'C 级 · 部分资助',D:'D 级 · 主要自费','?':'资助资料不足'})[x.grade]+'</b><span>'+x.way+'</span></div>'
 }
 const money=p=>expenses[p.id]||[p.flight,p.bed,p.food]
 function price(p,x){return x.fee||(x.free?'基础申请免费':x.participation?'免参与费，申请费待核':'申请费待核')}
 function detail(p){
  const x=info(p),links=p.urls||[],ok=links.filter(url=>logs[url]?.checked&&!logs[url]?.failed).length
  return '<section class="verify">'+badge(p)+'<p>'+scale[x.grade]+'</p><p>'+h(price(p,x))+' · '+x.pay+'</p>'+
   '<details><summary>核对资助依据与付款风险</summary><p>资料核对日 '+h(p.reviewed||'未知')+' · 最近读取成功 '+ok+'/'+links.length+' 个来源</p><p>'+h(p.chinaNote||'请对照下方申请条件确认中国学生资格。')+'</p><p>'+h(p.cover)+'</p><p class="caution">'+h(p.extra)+'</p>'+
   '<p>往届评价 '+(p.reviews?.length||0)+' 条 · '+(p.reviews?.some(r=>r.tone==='差评')?'有负面反馈，建议查看原文':'评价不能保证履约')+'</p><p>付款前核对收款主体、资助确认函、航班上限及退费期限。不要向私人账户转账。</p>'+
   links.map((u,i)=>'<a href="'+h(u)+'" target="_blank" rel="noopener noreferrer">'+(i?'补充条款':'项目原文')+' ↗</a>').join('　')+'</details></section>'
 }
 let tab='all',records=[],history=[]
 const active=()=>Array.from(el('fundChecks').querySelectorAll('input:checked'),n=>n.value)
 function refreshList(){
  const q=el('fundText').value.trim().toLowerCase(),flags=active()
  const filtered=records.filter(({p,x})=>(el('fundPast').checked||(!p.late&&!p.future))&&
    (!el('fundGrade').value||x.grade===el('fundGrade').value)&&(!el('fundWay').value||x.way===el('fundWay').value)&&
    p.group.includes(el('fundLevel').value)&&[p.place,p.kind,p.title].join(' ').toLowerCase().includes(q)&&flags.every(k=>k==='star'?saved.has(p.id):x[k]))
  const list=filtered.filter(r=>tab==='all'||r.x[tab])
  for(const b of el('fundTabs').children){
   b.setAttribute('aria-pressed',String(b.dataset.bucket===tab))
   b.lastChild.textContent=filtered.filter(r=>b.dataset.bucket==='all'||r.x[b.dataset.bucket]).length
  }
  el('fundCount').textContent=tabs[tab]+' · '+list.length+' 项'
  el('fundHint').textContent=hints[tab]||'默认隐藏已截止和往届项目。项目可能尚未开放，付款前请核对本届公告。'
  el('fundList').innerHTML=list.map(({p,x})=>{
   const on=saved.has(p.id)
   return '<article>'+badge(p)+'<button class="fundStar" data-save="'+p.id+'" aria-label="收藏 '+h(p.title)+'" aria-pressed="'+on+'">'+(on?'♥':'♡')+'</button><small>'+h(p.place)+' · '+h(p.age)+'</small><h3><button data-open="'+p.id+'">'+h(p.title)+'</button></h3>'+
   '<div class="costLine">'+money(p).map((s,i)=>'<span>'+['机票','住宿','餐食'][i]+'<b>'+h(s||'待核')+'</b></span>').join('')+'</div><p>'+h(x.pay)+' · '+h(x.way)+'</p>'+
   '<p class="'+(x.risk.length?'caution':'quiet')+'">'+h([price(p,x),...x.risk.filter(r=>r!==x.fee&&r!==x.pay)].join(' · '))+'</p>'+
   '<div class="fundEnd"><small>'+h(p.late?p.phase:(p.localDate||p.end)?fmt(p).slice(0,10)+' 截止':p.phase)+'</small><button data-open="'+p.id+'">查看条款 →</button></div></article>'
  }).join('')||'<div class="fundEmpty">'+(tab==='full'?'暂无同时确认免申请费、足额往返机票、住宿和全程餐食的匹配项目。':'当前条件没有匹配项目，可减少筛选条件。')+' <button data-bucket="all">查看全部类别</button></div>'
 }
 function monitor(){
  const key='yuanxing-funding-history-v1'
  let old={}
  try{old=JSON.parse(localStorage.getItem(key))||{}}catch{}
  history=Array.isArray(old.events)?old.events:[]
  const snapshot={}
  for(const {p} of records){
   const terms=[p.fee||'',p.cover,p.extra,...money(p)]
   snapshot[p.id]=terms
   if(Array.isArray(old.snapshot?.[p.id])){
    const fields=terms.map((s,i)=>s!==old.snapshot[p.id][i]?['费用','资助','自付','航班','住宿','餐食'][i]:'').filter(Boolean)
    if(fields.length)history.unshift({date:today(),title:p.title,fields:fields.join('、')})
   }
  }
  history=history.slice(0,80)
  try{localStorage.setItem(key,JSON.stringify({snapshot,events:history}))}catch{}
 }
 function init(){
  el('scale').innerHTML=Object.entries(scale).map(([k,s])=>'<p><b>'+k+'</b>　'+s+'</p>').join('')
  for(const k in scale)el('fundGrade').add(new Option(k==='?'?'资料不足':k+' 级',k))
  for(const w of new Set(records.map(r=>r.x.way)))el('fundWay').add(new Option(w,w))
  el('fundTabs').innerHTML=Object.entries(tabs).map(([k,name])=>'<button data-bucket="'+k+'">'+name+' <b></b></button>').join('')
  el('fundChecks').innerHTML=Object.entries(checks).map(([k,name])=>'<label><input type="checkbox" value="'+k+'">'+name+'</label>').join('')
  el('fund').oninput=refreshList
  el('fund').onclick=e=>{
   const b=e.target.closest('[data-bucket]')
   if(b){tab=b.dataset.bucket;refreshList()}
  }
  el('clearFund').onclick=()=>{
   for(const node of el('fund').querySelectorAll('select,input')){if(node.type==='checkbox')node.checked=false;else node.value=''}
   tab='all';refreshList()
  }
  el('fundChanges').onclick=()=>show('<h2>资助变更记录</h2><p>本机首次打开专区时建立对照，以后记录项目库费用字段变化。官网页面变化可能只涉及排版。</p><h3>本机发现的费用变化</h3>'+
   (history.map(e=>'<p>'+h(e.date)+' · '+h(e.title)+' · '+h(e.fields)+'</p>').join('')||'暂无对照变化')+
   '<h3>官网变更或读取异常</h3>'+(records.filter(r=>r.p.changed||r.p.failed).map(({p})=>'<p><a target="_blank" rel="noopener noreferrer" href="'+h(p.urls[0])+'">'+h(p.title)+' ↗</a> · '+h(warn(p))+'</p>').join('')||'暂无记录'))
  monitor()
 }
 return {badge,info,detail,render(){
  records=projects.map(p=>({p,x:info(p)}))
  if(!el('fundTabs').childElementCount)init()
  refreshList()
 }}
})()
