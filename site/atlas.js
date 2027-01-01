const Atlas=(()=>{
 const h=escapeText, key='yx-compare-1',all='全部',country=p=>p.profile.country||'地点待定'
 const regions=[
 ['欧洲',52,20,'德国 瑞士 法国 英国 荷兰 意大利 比利时 奥地利 西班牙 冰岛 匈牙利 丹麦 法罗群岛 挪威 芬兰 列支敦士登 欧洲'],
 ['亚洲',74,33,'日本 韩国 印度 马来西亚 新加坡 老挝 印度尼西亚 阿联酋 沙特阿拉伯 阿塞拜疆 土耳其'],
 ['北美洲',22,25,'美国 加拿大'],['南美洲',34,60,'巴西'],['非洲',54,52,'非洲 南非'],['大洋洲',88,66,'澳大利亚 新西兰']]
 const group=p=>regions.find(r=>r[3].split(' ').includes(country(p)))?.[0]||'跨地区及其他'
 let zone=all,place=all,limit=6,ids=[]
 const find=id=>projects.find(p=>p.id===id)
 try{ids=[...new Set(JSON.parse(localStorage.getItem(key)))].filter(find).slice(0,4)}catch{}
 const opts=xs=>xs.map(x=>'<option>'+h(x)+'</option>').join('')
 const unique=xs=>[...new Set(xs)]
 const picker='<button data-mode="versus" class="atPrimary">查看对比<span class="vsNum"></span> →</button>'
 $('atlas').innerHTML=`<div class="atTitle"><h1>全球项目地图</h1>${picker}</div>
 <div class="atFilters"><select id="atLevel" aria-label="学段"><option value="">全部学段</option>${opts(['本科生','硕士生','博士生'])}</select>
 <select id="atKind" aria-label="类型"><option value="">全部类型</option>${opts(unique(projects.map(p=>p.kind)))}</select>
 <select id="atStatus" aria-label="状态"><option value="live">未过期 · 不含关注下届</option><option value="any">全部状态</option><option value="late">已过期</option><option value="future">关注下届</option></select>
 <label><input type="checkbox" id="atDirect"> 个人可申且不限专业</label><label><input type="checkbox" id="atFree"> 免申请费</label><button id="atReset">重置</button></div>
 <div class="atFlex"><div class="atWorld" id="atWorld"></div><section class="atSide"><div id="atZones"></div><div id="atPlaces"></div></section></div>
 <small>数字为筛选后的项目数，区域标记仅作导航。全球、多国和未分类地点归入跨地区及其他。底图 © Natural Earth</small>
 <div class="atTitle"><h2 id="atCount" aria-live="polite"></h2><button data-mode="saved">查看收藏 →</button></div><div id="atRows"></div><button id="atMore">加载更多 ↓</button>`
 const filters=['atLevel','atKind','atStatus','atDirect','atFree']
 function date(p){return p.end||p.localDate?fmt(p)+' 截止':'截止时间待确认'}
 function cost(p){
  const b=Budget.calculate(p)
  return p.late||p.future||b.group===4||!b.n?'费用待核':'约 ¥'+Math.round(b.net).toLocaleString('zh-CN')+(b.advance?' · 另垫 ¥'+Math.round(b.advance):'')
 }
 const chip=(k,x,n,sel)=>'<button data-'+k+'="'+h(x)+'" aria-pressed="'+(x===sel)+'">'+h(x)+' <b>'+n+'</b></button>'
 function map(){
  const s=$('atStatus').value
  const list=projects.filter(p=>p.group.includes($('atLevel').value)&&(!$('atKind').value||p.kind===$('atKind').value)&&(s==='any'||(s==='live'?!p.late&&!p.future:p[s]))&&(!$('atDirect').checked||p.independent)&&(!$('atFree').checked||Funding.info(p).free))
  const num=x=>list.filter(p=>group(p)===x).length
  $('atWorld').innerHTML=regions.map(([x,l,t])=>'<button data-zone="'+x+'" style="left:'+l+'%;top:'+t+'%" aria-pressed="'+(zone===x)+'" '+(num(x)?'':'disabled')+'>'+x+' <b>'+num(x)+'</b></button>').join('')
  $('atZones').innerHTML=chip('zone',all,list.length,zone)+unique(list.map(group)).map(x=>chip('zone',x,num(x),zone)).join('')
  const area=list.filter(p=>zone===all||group(p)===zone)
  $('atPlaces').innerHTML=chip('place',all,area.length,place)+unique(area.map(country)).sort((a,b)=>a.localeCompare(b,'zh')).map(x=>chip('place',x,area.filter(p=>country(p)===x).length,place)).join('')
  const rows=area.filter(p=>place===all||country(p)===place)
  $('atCount').textContent=(place===all?zone===all?'全球':zone:place)+' · '+rows.length+' 个项目'
  $('atRows').innerHTML=rows.slice(0,limit).map(p=>`<article><img alt="" loading="lazy" src="images/${p.photo}.jpg"><div><small>${h(p.place)} · ${h(p.kind)}</small><h3><button data-open="${p.id}">${h(p.title)}</button></h3><strong>${h(p.phase)} · ${h(date(p))}</strong><p>${h(p.group)} · ${h(p.age)}</p><p>${h(p.cover)}</p><small>预计自费 · ${cost(p)}</small><div class="atActions">${compareButton(p)}<button data-open="${p.id}">申请条件 →</button></div></div></article>`).join('')||'<p>暂无匹配项目，请调整条件或重置筛选。</p>'
  $('atMore').hidden=rows.length<=limit
 }
 function reset(){zone=place=all;limit=6;render()}
 filters.forEach(id=>$(id).onchange=reset)
 $('atReset').onclick=()=>{filters.forEach(id=>{const e=$(id);if(e.type==='checkbox')e.checked=false;else e.selectedIndex=0});reset()}
 $('atMore').onclick=()=>{limit+=6;render()}
 $('atlas').addEventListener('click',e=>{
  const d=e.target.closest('button')?.dataset
  if(d?.zone||d?.place){if(d.zone){zone=d.zone;place=all}else place=d.place
   limit=6;render();if(d.place)$('atCount').scrollIntoView({block:'center'})}
 })
 const fields=[
 ['所在地',p=>p.place],['招募状态',p=>p.phase+(warn(p)?' · '+warn(p):'')],['申请截止',date],
 ['活动时间',p=>[p.duration,...(p.periods||[]).slice(0,3).map(a=>a.join(' 至 ')),p.periods?.length>3?'更多场次见详情':''].filter(Boolean).join(' · ')],
 ['预计自费',cost],['申请费',p=>Funding.info(p).free?'免申请费':Funding.info(p).fee||p.fee||(Funding.info(p).charge?'有费用，请核对明细':'待确认')],
 ['机票',p=>p.flight],['住宿',p=>p.bed],['用餐',p=>p.food],['资助细则',p=>p.cover],['学段',p=>p.group],['年龄',p=>p.age],['申请条件',p=>p.eligibility],['经历方向',p=>p.kind+' · '+(fit.match(fit.majors(p.id)[0]||'',p.id)?.task||({国际志愿者:'记录服务时长、协作分工和实际成果',高校交换:'保留课程作品和跨文化合作记录',科研实习:'整理研究方法和获准公开的实验成果',文化交流:'整理跨文化访谈和活动复盘',青年论坛:'准备议题调研与英文提案'}[p.kind]||'整理项目记录与个人成果'))],['注意事项',p=>p.extra],['申请建议',p=>p.tip],['参与者评价',p=>p.reviews?.length?p.reviews.length+' 条，见详情':'暂无收录']]
 $('versus').innerHTML=`<div class="atTitle"><h1>项目对比</h1><button data-mode="atlas">从地图挑选 →</button></div>
 <p>最多同时比较 4 项。预计自费沿用预算计算器设置，未确认的资助以官网为准。手机可左右滑动表格。</p>
 <div class="atFilters"><input id="vsSearch" type="search" placeholder="搜索项目、地点或类型" aria-label="搜索对比项目"><select id="vsSelect" aria-label="待添加项目"></select><button id="vsPlus" class="atPrimary">加入对比</button><button id="vsClear">清空对比</button></div><div id="vsTable"></div>`
 function choices(){
  const q=$('vsSearch').value.trim().toLowerCase()
  const available=projects.filter(p=>!ids.includes(p.id)&&[p.title,p.place,p.kind].join(' ').toLowerCase().includes(q))
  $('vsSelect').innerHTML=available.map(p=>'<option value="'+p.id+'">'+h(p.title)+' · '+h(p.phase)+'</option>').join('')||'<option value="">没有匹配项目</option>'
  $('vsPlus').disabled=!available.length||ids.length>=4
 }
 function table(){const old=document.querySelector(".vsScroll"),x=old?.scrollLeft||0,y=old?.scrollTop||0
  choices()
  $('vsClear').disabled=!ids.length
  const ps=ids.map(find)
  $('vsTable').innerHTML=(ids.length<2?'<p class="atNote">'+(ids.length?'再选一个项目即可并排比较。':'从上方选择项目，或在项目详情中点「加入对比」。')+'</p>':'')+(!ids.length?'':`<div class="vsScroll"><table style="min-width:${88+ps.length*212}px"><thead><tr><th>已选 ${ps.length}/4</th>${ps.map(p=>'<th><button data-open="'+p.id+'">'+h(p.title)+' ↗</button><br><button data-pick="'+p.id+'">移除</button></th>').join('')}</tr></thead><tbody>${fields.map(([name,get])=>'<tr><th>'+name+'</th>'+ps.map(p=>'<td>'+h(String(get(p)||'待核实'))+'</td>').join('')+'</tr>').join('')}<tr><th>下一步</th>${ps.map(p=>'<td><button data-cost="'+p.id+'">算预算</button>　<button data-open="'+p.id+'">查看详情</button></td>').join('')}</tr></tbody></table></div>`)
  document.querySelector(".vsScroll")?.scrollTo(x,y)
 }
 $('vsSearch').oninput=choices
 $('vsPlus').onclick=()=>pick($('vsSelect').value)
 $('vsClear').onclick=()=>{ids=[];update()}
 function sync(){
  document.querySelectorAll('.vsNum').forEach(el=>el.textContent=ids.length?' ('+ids.length+')':'')
  document.querySelectorAll('.atAdd').forEach(el=>{
   const on=ids.includes(el.dataset.pick)
   if(el.getAttribute('aria-pressed')!==String(on)){el.setAttribute('aria-pressed',on);el.textContent=on?'✓ 已选 · 移除':'＋ 加入对比'}
  })
 }
 function update(){
  try{localStorage.setItem(key,JSON.stringify(ids))}catch{}
  if(mode==='versus')table()
  sync()
 }
 function pick(id){
  if(!find(id))return
  if(ids.includes(id))ids=ids.filter(x=>x!==id)
  else if(ids.length<4)ids.push(id)
  else return alert('最多比较 4 项，请先在项目对比中移除一项。')
  update()
 }
 document.addEventListener('click',e=>{const id=e.target.closest('[data-pick]')?.dataset.pick;if(id)pick(id)})
 new MutationObserver(records=>{if(records.some(r=>Array.from(r.addedNodes).some(n=>n.nodeType===1&&(n.matches('.atAdd')||n.querySelector('.atAdd')))))sync()}).observe(document.body,{subtree:true,childList:true})
 function render(){if(mode==='atlas')map();else table();sync()}
 sync()
 return {render}
})()

