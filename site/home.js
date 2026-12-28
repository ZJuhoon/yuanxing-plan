;(()=>{
 const paths=[
 ['direct','个人申请','M20 21v-2a8 6 0 0 0-16 0v2 M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0'],
 ['allIn','旅费食宿','M2 12l20-9-7 19-4-8-9-2z M11 14L22 3'],
 ['国际志愿者','国际志愿','M12 21L3 12C-3 4 8 0 12 7 17 0 27 5 21 12Z'],
 ['文化交流','文化交流','M12 22a10 10 0 1 1 0-20 10 10 0 1 1 0 20 M2 12h20 M12 2Q3 12 12 22Q21 12 12 2'],
 ['exchange','高校交换','M2 9l10-5 10 5-10 5z M6 12v6q6 4 12 0v-6 M22 9v8'],
 ['科研实习','科研实习','M9 3h6 M10 3v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3 M8 14h8']
 ]
 $('doors').innerHTML=paths.map(([action,name,path])=>'<button data-start="'+action+'"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+path+'"/></svg>'+name+'</button>').join('')
 for(const k of new Set(projects.map(p=>p.kind)))$('interest').add(new Option(k,k))
 let slice='pick'
 window.drawHome=()=>{
  const live=projects.filter(p=>!p.late&&!p.future)
  const deadline=p=>p.localDate||(p.end?stamp(p.end):'')
  let rows
  if(slice==='soon')rows=live.filter(deadline).sort((a,b)=>deadline(a).localeCompare(deadline(b)))
  if(slice==='new')rows=live.slice().sort((a,b)=>(b.reviewed||'').localeCompare(a.reviewed||''))
  if(slice==='story')rows=projects.filter(p=>p.hasReviews)
  if(slice==='pick'){
   const top=['trailthree','gycber','seoul27','taizeweek','kindling','nyydf']
   rows=live.filter(p=>p.independent).sort((a,b)=>(top.indexOf(a.id)+1||99)-(top.indexOf(b.id)+1||99))
  }
  document.querySelectorAll('[data-slice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.slice===slice)))
  $('showcase').innerHTML=rows.slice(0,6).map(p=>{
   const text=slice==='story'?p.reviews.length+' 条往届评价':slice==='soon'?deadline(p).slice(0,10)+' 截止':slice==='new'?p.reviewed+' 核对':p.aid
   return '<article><button class="preview" data-open="'+p.id+'"><img alt="" src="images/'+(p.id==='gycber'?'meeting':p.photo)+'.jpg"><small>'+escapeText(p.place)+' · '+p.kind+'</small><strong>'+escapeText(p.title)+'</strong><span>'+escapeText(text)+'</span></button><button class="heart" data-save="'+p.id+'" aria-label="收藏 '+escapeText(p.title)+'" aria-pressed="'+saved.has(p.id)+'">'+(saved.has(p.id)?'♥':'♡')+'</button>'+(slice==='story'?'<button class="read" data-reviews="'+p.id+'">读评价 →</button>':'')+'</article>'
  }).join('')||'<p>暂时没有相关项目</p>'
 }
 function explore(action){
  level='';clearTime();reset()
  mode=action==='home'?'home':'all'
  if(action==='direct'||action==='exchange')setRoute(action)
  else if(action==='allIn')quick.add(action)
  else if(action==='find'){
   level=$('degree').value
   if($('money').value)quick.add($('money').value)
   $('kind').value=$('interest').value
  }else if(!['home','fit'].includes(action))$('kind').value=action
  $('active').checked=mode==='all'
  render()
  if(action==='fit'){picker.open=true;$('majorPanel').scrollIntoView();query.focus({preventScroll:true})}
  else if(mode==='home')scrollTo(0,0)
  else $('filters').scrollIntoView()
 }
 $('finder').onsubmit=e=>{e.preventDefault();explore('find')}
 document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(b?.dataset.start)explore(b.dataset.start)
  if(b?.dataset.slice){slice=b.dataset.slice;drawHome()}
 })
 if(location.hash==='#fund'){mode='fund';render()}else if(!route&&!location.hash){mode='home';render()}
})()
