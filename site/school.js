;(()=>{
 const rows=schoolPolicies,grants=new Map()
 const old=r=>r.end&&r.end<=today()
 const heading=r=>old(r)?'往届参考':r.end?'年度计划 · 受理待核':'政策参考 · 等当期通知'
 const schools=new Set(rows.map(r=>r.name))
 const box=document.createElement('dialog')
 box.id='schoolBox'
 box.innerHTML=`<div class="sHead"><button id="sClose" aria-label="关闭">×</button><small>远行计划　/　校内资源</small><h2>高校出国补贴</h2><p>已收录 ${schools.size} 所高校 · ${rows.length} 条记录　整理于 2026-12-29</p></div>
 <div class="sBody"><div class="sFilters">
 <input id="sQuery" placeholder="输入学校名称或简称，例如北航" aria-label="学校名称">
 <select id="sArea" aria-label="所在地区"><option value="">全部地区</option></select>
 <select id="sDegree" aria-label="学段"><option value="">全部学段</option><option>本科</option><option>硕士</option><option>博士</option></select>
 <select id="sTime" aria-label="时效"><option value="">全部记录</option><option value="ref">计划与政策</option><option value="past">往届参考</option></select>
 </div><div class="sFlex"><b id="sCount" aria-live="polite"></b><button id="sClear">清空筛选</button><button id="sPost">补充本校信息 ↗</button></div>
 <details id="sSubmit"><summary>投稿说明</summary><p>提交后内容会在 GitHub 上公开，需登录。只填学校公开信息，请勿附学号、证件、联系方式或个人申请材料。审核后才会收录。</p>
 <textarea id="sText" rows="6" aria-label="公开投稿内容"></textarea><button id="sSend" class="bGo">去 GitHub 预览投稿 ↗</button><button id="sCopy">复制内容</button></details>
 <p>政策参考不代表报名开放。学段未细分的记录仅在全部学段显示。学校未收录时，可查国际交流处、学生处或研究生院的当期通知。</p>
 <label class="sDest">用哪一个项目试算？<select id="sDest"><option value="">请选择要试算的项目</option></select></label><p id="sPrompt" role="status"></p><div id="sList"></div></div>`
 document.body.append(box)
 const area=$('sArea')
 for(const a of new Set(rows.map(r=>r.area)))area.add(new Option(a,a))
 function showRows(){
  const q=$('sQuery').value.trim().replace(/\s/g,''),time=$('sTime').value
  const found=rows.filter(r=>(r.name+r.alias).includes(q)&&(!area.value||r.area===area.value)&&r.degree.includes($('sDegree').value)&&(!time||(time==='past')===!!old(r)))
  $('sCount').textContent=new Set(found.map(r=>r.name)).size+' 所高校 · '+found.length+' 条'
  $('sList').innerHTML=found.map(r=>`<article><small>${r.area} · ${r.degree}</small><span class="${old(r)?'sOld':''}">${heading(r)}</span><h3>${r.name}</h3><b>${r.title}</b><p class="sMoney">${r.amount}</p><p>${r.rule}</p><details><summary>申请时间与叠加限制</summary><p>${r.when}</p><p>${r.stack||'未明确能否叠加，请向学校书面确认。'}</p></details><div class="sFlex"><a href="${r.url}" target="_blank" rel="noopener noreferrer">学校原文 ↗</a>${old(r)?'':`<button data-policy="${r.id}">带入预算 →</button>`}</div></article>`).join('')||'<p>暂无符合条件的政策，可以清空筛选或补充一条学校公告。</p>'
 }
 function showBox(){
  const dest=$('sDest')
  dest.length=1
  for(const p of projects.filter(p=>!p.late&&!p.future))dest.add(new Option(p.title,p.id))
  dest.value=mode==='budget'?$('bProject').value:''
  $('sPrompt').textContent=''
  showRows();box.showModal();box.scrollTop=0;$('sQuery').focus({preventScroll:true})}
 $('sClose').onclick=()=>box.close()
 box.oninput=e=>{if(e.target.closest('.sFilters'))showRows()}
 $('sClear').onclick=()=>{for(const n of box.querySelectorAll('input,select'))n.value='';showRows()}
 $('sText').value='学校名称及学院：\n资助名称、金额和学段：\n申请要求及叠加规则：\n申报日期：\n学校官网公告链接：'
 $('sPost').onclick=()=>{$('sSubmit').open=true;$('sText').focus()}
 $('sCopy').onclick=async()=>{try{await navigator.clipboard.writeText($('sText').value);$('sCopy').textContent='已复制'}catch{$('sText').select();$('sCopy').textContent='请手动复制'}}
 $('sSend').onclick=()=>window.open('https://github.com/ZJuhoon/yuanxing-plan/issues/new?title='+encodeURIComponent('高校补贴投稿')+'&body='+encodeURIComponent($('sText').value),'_blank','noopener,noreferrer')
 const panel=document.createElement('div')
 panel.id='sAid'
 panel.innerHTML=`<div class="sFlex"><b>校内补贴试算</b><button id="sPick">查学校补贴 →</button></div><p id="sCurrent"></p><div id="sFields" hidden>
 <p id="sTerms"></p><div class="sInputs"><label>确认可用金额 · 元<input type="number" min="0" step="0.01" id="sValue"></label>
 <label>到账方式<select id="sPaid"><option value="after">先垫付，后报销</option><option value="before">出发前到账或学校直付</option></select></label></div>
 <label class="sCheck"><input type="checkbox" id="sAgree">我已核对当前项目、学校资格、当期额度及叠加规则，该补贴未计入其他费用抵扣。</label>
 <div class="sFlex"><button id="sApply" class="bGo">用于当前项目</button><button id="sRemove">移除校补</button></div></div><p id="sMsg" role="status"></p>`
 $('bTotals').before(panel)
 const id=()=>$('bProject').value
 let chosen=null
 function sync(r){
  const g=grants.get(id())
  chosen=r||g?.policy
  $('sCurrent').textContent=g?'已选择 '+g.policy.name+' · '+g.amount+' 元 · '+(g.after?'事后报销':'出发前到账或直付'):'尚未计入校补。每个项目仅保留一笔校补，重新应用会替换原金额。'
  $('sFields').hidden=!chosen
  $('sMsg').textContent=''
  if(!chosen)return
  $('sTerms').textContent=chosen.name+' · '+chosen.title+'。'+chosen.amount+' '+chosen.rule+' '+chosen.when+' '+(chosen.stack||'叠加条件未明，请先书面确认。')
  $('sValue').value=r?'':g?.amount||''
  $('sPaid').value=!r&&g&&!g.after?'before':'after'
  $('sAgree').checked=false
 }
 $('sDest').onchange=()=>{$('sPrompt').textContent=''}
 $('sPick').onclick=showBox
 $('schoolGate').onclick=showBox
 $('sList').onclick=e=>{
  const v=e.target.dataset.policy
  if(v===undefined||old(rows[v]))return
  const which=$('sDest').value
  if(!which){$('sPrompt').textContent='请先选择要试算的项目。学校政策与项目是否匹配需自行确认。';$('sDest').focus();return}
  box.close()
  if(mode!=='budget'){mode='budget';render()}
  Budget.open(which)
  sync(rows[v])
  $('bCalc').scrollIntoView()
 }
 $('sApply').onclick=()=>{
  const amount=+$('sValue').value,x=Budget.calculate(projects.find(p=>p.id===id()))
  let error=!chosen||old(chosen)||x.p.late||x.p.future?'往届项目或旧政策不能计入。':!$('sAgree').checked?'请先核对并勾选确认。':!x.n||x.missing.length||x.invalid>=0?'请先补全下方费用和天数。':amount<=0||!$('sValue').validity.valid||amount>chosen.cap?'请填写有效金额，不可超过记录中的最高参考额度 '+chosen.cap+' 元。':amount>x.beforeAid?'不能超过尚需自费的 '+x.beforeAid.toFixed(2)+' 元。':''
  if(error){$('sMsg').textContent=error;return}
  grants.set(id(),{amount,after:$('sPaid').value==='after',policy:chosen})
  Budget.render();sync()
 }
 $('sRemove').onclick=()=>{grants.delete(id());Budget.render();sync()}
 $('bProject').addEventListener('change',()=>sync())
 $('bReset').addEventListener('click',()=>{grants.delete(id());sync()})
 $('bCards').addEventListener('click',e=>{if(e.target.dataset.plan!==undefined)sync()})
 document.addEventListener('click',e=>{if(e.target.closest('[data-cost]'))sync()})
 window.SchoolAid={grants,sync}
 sync()
 if(location.hash==='#schools')showBox()
 window.addEventListener('hashchange',()=>{if(location.hash==='#schools')showBox()})
})()
