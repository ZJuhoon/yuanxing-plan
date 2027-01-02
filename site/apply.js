const Apply=(()=>{
 const h=escapeText,root=$('apply'),key='yuanxing-apply-v1',stages=['准备中','已提交','面试中','已录取','未录取','已撤回']
 const docs=[
 ['英文简历','把最相关的经历放在前面，用行动、方法和可验证的成果描述贡献。建议控制在一页。',`[Full name]
[City, China] | [Email] | [Portfolio link]

EDUCATION
[University], [City] | [Degree and major], expected [Month Year]
Relevant coursework: [Two or three relevant courses]

PROJECTS & EXPERIENCE
[Role], [Organization or project] | [Dates]
• [Action verb] [specific task] using [method], resulting in [verified outcome].
• Collaborated with [team] to [solve a problem]. My contribution was [specific contribution].

VOLUNTEERING & LEADERSHIP
[Role], [Community] | [Dates]
• [Describe the people served, what you did, and the result.]

SKILLS
Languages: [Language and honest proficiency level]
Tools: [Relevant tools and how you used them]`],
 ['动机信','先读项目目标和字数要求。写出一个具体活动、一段真实经历和回校后的行动计划。',`Dear Selection Committee,

I am a [year and major] student at [university] applying for [program]. I became interested in [topic] when [specific experience]. It left me wondering [question].

During [project], I was responsible for [task]. When [challenge] arose, I [action]. The result was [evidence]. This taught me [lesson relevant to this program].

I am particularly interested in [specific workshop or activity] because [reason]. I would bring [skill or perspective] to the group by [concrete contribution].

After returning to campus, I plan to [specific action] with [community] by [date]. I will evaluate its impact through [measure].

Thank you for considering my application.

Sincerely,
[Full name]`],
 ['推荐信','仅供推荐人参考。请由推荐人独立核实、修改并按主办方规定签署和提交。',`Dear Selection Committee,

I am [name and position] at [institution]. I have known [student] for [duration] as their [role] in [course or project].

In [specific situation], I observed [student] [action]. Their work led to [verifiable result]. One example of their [quality] was [first-hand observation].

Based on [evidence], I believe [student] would contribute to [program] by [specific contribution]. [Include a candid assessment of readiness.]

[State your recommendation in your own words.] Please contact me at [institutional email] if further information is needed.

Sincerely,
[Recommender name, title and institution]`],
 ['邀请推荐人邮件','提前联系，附上简历、申请要求和提交链接。明确截止时间及时区，并给老师留出婉拒的空间。',`Subject: Recommendation request for [program] — due [date and time zone]

Dear Professor [name],

I took your [course] in [term] and worked on [project]. Would you feel comfortable writing a letter of recommendation for my application to [program]?

The program focuses on [focus]. I hope you could comment on [specific work you observed]. The letter is due by [deadline and time zone] via [submission method].

I have attached [CV and instructions]. I understand if your schedule does not allow it. Thank you for considering my request.

Best regards,
[Full name]`],
 ['资助确认邮件','申请前确认机票上限、食宿日期、垫付、报销以及申请费，避免把部分资助当成全包。',`Subject: Funding and eligibility questions about [program]

Dear Program Team,

I am studying [major and degree] at [university] in China. May I apply directly, or is a university nomination required?

Could you confirm the application and participation fees, if any? Does funding cover round-trip travel from [departure city]? Please let me know the reimbursement cap, required receipts and payment timeline, and whether I need approval before booking.

Which nights and meals are covered? Are visa fees, local transport and insurance included? Is a separate funding application required?

Thank you for your help.

Best regards,
[Full name]`]
 ]
 const tasks=['核对官网资格、费用、截止时间及时区','按要求准备英文简历','撰写动机信并检查字数','确认在读证明、成绩单及翻译要求','确认推荐信数量与提交方式','核对护照有效期与证件要求','确认资助是否需要单独申请','检查附件格式并保存提交回执']
 const get=id=>projects.find(p=>p.id===id)
 let data={records:[],drafts:{}},active='',doc=0,scope='',page='',storage=true
 try{const s=localStorage.getItem(key);if(s)data=JSON.parse(s)}catch{storage=false}
 const rec=()=>data.records.find(r=>r.id===active)
 const options=arr=>arr.map((x,i)=>'<option value="'+i+'">'+h(x)+'</option>').join('')
 root.innerHTML=`<div class="apHead"><div><small>远行计划　 /　 申请工作台</small><h1 id="apTitle"></h1></div><div class="apTabs"><button data-mode="materials">申请材料</button><button data-mode="tracker">我的申请</button></div></div>
 <section id="apTrack">
 <div id="apStats"></div>
 <div class="apBar"><input id="apQuery" type="search" aria-label="查找项目" placeholder="搜索项目、国家或类型"><select id="apChoose" aria-label="选择申请项目"></select><button id="apJoin" class="apMain">＋ 添加申请</button></div>
 <div class="apGrid"><section><div class="apRow"><h3 id="apTotal"></h3><select id="apFilter" aria-label="筛选进度"><option value="">全部进度</option>${options(stages)}</select></div><div id="apList"></div></section>
 <section class="apPaper" id="apDetail"></section></div></section>
 <section id="apMaterials"><div class="apGrid"><aside><h3>选择模板</h3><div id="apDocs">${docs.map(([name],i)=>'<button data-doc="'+i+'">0'+(i+1)+'　'+name+'</button>').join('')}</div>
 <div class="apPaper"><h3>提交前自查</h3><p>替换所有方括号占位符，核实姓名、项目名称和事实。按官网要求调整字数、格式与文件名。</p><button data-mode="tracker">查看项目材料清单 →</button></div></aside>
 <div class="apPaper"><label>草稿归属<select id="apScope"></select></label><h2 id="apDocTitle"></h2><p id="apHint"></p><textarea id="apText" spellcheck="true" lang="en" aria-label="英文材料草稿"></textarea><div class="apRow"><small id="apWords"></small><button id="apRestore">还原模板</button></div>
 <div class="apRow"><button id="apCopy">复制全文</button><button id="apDownload">下载 TXT</button><button class="apMain" id="apWord">下载 Word ↓</button></div></div></div></section>
 <footer><div id="apNotice" role="status"></div>资料仅保存在当前浏览器，清除网站数据后会丢失。请勿填写证件号或密码。备份含草稿和备注，请妥善保管。
 <div class="apRow"><button id="apExport">导出备份</button><button id="apImport">恢复备份</button><input hidden type="file" accept=".json" id="apFile"></div></footer>`
 function notice(text){$('apNotice').textContent=text}
 function save(){
  try{localStorage.setItem(key,JSON.stringify(data));storage=true;notice('已保存到本机')}
  catch{storage=false;notice('无法写入本机，请立即导出备份。')}
 }
 function download(name,body,type){
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([body],{type}))
  a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
 }
 const draftKey=()=>scope+':'+doc
 const title=id=>data.records.find(r=>r.id===id)?.name||'通用草稿'
 function words(){
  const t=$('apText').value
  $('apWords').textContent=(t.match(/\S+/g)||[]).length+' 词 · '+(t.match(/\[[^\]]+\]/g)||[]).length+' 个占位符'
 }
 function material(){
  $('apScope').innerHTML='<option value="">通用草稿</option>'+data.records.map(r=>'<option value="'+h(r.id)+'">'+h(r.name)+'</option>').join('')
  $('apScope').value=scope
  document.querySelectorAll('#apDocs button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.doc===doc))
  const [name,hint,base]=docs[doc]
  $('apDocTitle').textContent=name
  $('apHint').textContent=hint
  $('apText').value=data.drafts[draftKey()]??(scope?base.replaceAll('[program]',()=>title(scope)):base)
  words()
 }
 $('apScope').onchange=e=>{scope=e.target.value;material()}
 $('apText').oninput=e=>{data.drafts[draftKey()]=e.target.value;words();save()}
 $('apRestore').onclick=()=>{if(confirm('覆盖当前草稿并恢复模板？')){delete data.drafts[draftKey()];material();save()}}
 $('apCopy').onclick=async()=>{try{await navigator.clipboard.writeText($('apText').value);$('apCopy').textContent='已复制';setTimeout(()=>$('apCopy').textContent='复制全文',1800)}catch{$('apText').select();$('apCopy').textContent='已选中，请手动复制'}}
 $('apDownload').onclick=()=>download(title(scope)+'-'+docs[doc][0]+'.txt',$('apText').value,'text/plain;charset=utf-8')
 $('apWord').onclick=()=>download(title(scope)+'-'+docs[doc][0]+'.docx',applicationWord(docs[doc][0],$('apText').value),'application/vnd.openxmlformats-officedocument.wordprocessingml.document')
 function choices(){
  const q=$('apQuery').value.trim().toLowerCase()
  const list=projects.filter(p=>!data.records.some(r=>r.id===p.id)&&[p.title,p.place,p.kind].join(' ').toLowerCase().includes(q)).sort((a,b)=>Number(saved.has(b.id))-Number(saved.has(a.id))||Number(a.late)-Number(b.late))
  $('apChoose').innerHTML=list.map(p=>'<option value="'+h(p.id)+'">'+(saved.has(p.id)?'★ ':'')+h(p.title)+' · '+h(p.phase)+'</option>').join('')||'<option value="">暂无可添加项目</option>'
  $('apJoin').disabled=!list.length
 }
 function due(r){
  const p=get(r.id),d=p&&(p.end||p.localDate)?fmt(p):''
  return /^\d{4}-\d\d-\d\d/.test(d)?d.slice(0,10):''
 }
 function when(r){
  const p=get(r.id),d=due(r)
  if(r.stage===0&&p?.late)return '本届已过期'
  const day=r.stage===0?[d,r.date].filter(Boolean).sort()[0]:r.date
  if(!day||r.stage>=4)return ''
  const n=Math.round((Date.parse(day)-Date.parse(today()))/86400000)
  return (day===r.date?'计划':'截止')+' · '+(n<0?'已过 '+(-n)+' 天':n===0?'今天':'还有 '+n+' 天')
 }
 const done=r=>r.items.filter(t=>t.ok).length
 function list(){
  const rows=data.records.filter(r=>!$('apFilter').value||r.stage===+$('apFilter').value)
  $('apStats').innerHTML=[['全部申请',data.records.length],['准备中',0],['已提交 / 面试',1],['已录取',3]].map(([s,i],j)=>'<div><strong>'+(j?data.records.filter(r=>r.stage===i||j===2&&r.stage===2).length:i)+'</strong>'+s+'</div>').join('')
  $('apTotal').textContent='申请记录 · '+rows.length
  $('apList').innerHTML=rows.map(r=>'<button data-record="'+h(r.id)+'" aria-pressed="'+(active===r.id)+'"><small>'+stages[r.stage]+'　'+h(when(r))+'</small><b>'+h(r.name)+'</b><progress value="'+done(r)+'" max="'+Math.max(1,r.items.length)+'"></progress> 材料 '+done(r)+'/'+r.items.length+'</button>').join('')||'<p>暂无记录。可从上方添加，收藏项目会优先显示。</p>'
 }
 function detail(){
  const r=rec(),p=get(active)
  if(!r){$('apDetail').innerHTML='<h2>开始你的第一份申请</h2><p>选择项目后，逐项核对申请材料、设置下一步日期，再记录提交和面试进度。</p><button data-mode="atlas">去全球地图选项目 →</button>';return}
  $('apDetail').innerHTML=`<small>${p?h(p.place+' · '+p.phase):'项目已不在当前库，保留本地记录'}</small><h2>${h(r.name)}</h2>
  <div class="apRow"><strong>${p&&(p.end||p.localDate)?'截止 '+h(fmt(p))+(p.localDate?'（公告日期）':'（北京时间）'):'截止时间待核实'}</strong>${p?'<button data-open="'+h(active)+'">项目详情 ↗</button>':''}</div>
  <button class="trLink" data-trip="${h(r.id)}">打开此项目的出国准备清单 →</button><button data-grow="${h(r.id)}">记录成长 →</button><div class="apPair"><label>申请进度<select id="apStage">${options(stages)}</select></label><label>下一步日期<input type="date" id="apDate" value="${h(r.date)}"></label></div>
  <label>下一步与备注<textarea id="apMemo" maxlength="5000" placeholder="例如：周五之前联系推荐人，确认面试时区">${h(r.note)}</textarea></label>
  <div class="apRow"><h3>材料清单 · <span id="apDone"></span></h3><button id="apWrite">准备英文材料 →</button></div>
  <small>以下是通用建议，可按官网要求删改。勾选仅记录本地进度。</small>
  <div id="apTasks"></div><form id="apNew"><input required maxlength="120" aria-label="自定义任务" placeholder="添加项目专属要求"><button>＋ 添加</button></form>
  <button id="apDelete">删除这份申请及草稿</button>`
  $('apStage').value=r.stage
  $('apStage').onchange=e=>{r.stage=+e.target.value;$('apFilter').value='';save();list()}
  $('apDate').oninput=e=>{r.date=e.target.value;save();list()}
  $('apMemo').oninput=e=>{r.note=e.target.value;save()}
  $('apWrite').onclick=()=>{scope=r.id;go('materials')}
  $('apNew').onsubmit=e=>{e.preventDefault();const t=e.target.elements[0].value.trim();if(t){r.items.push({text:t,ok:false});e.target.reset();save();tasksView()}}
  $('apDelete').onclick=()=>{if(confirm('删除此项目的申请记录、清单和关联草稿？')){data.records=data.records.filter(t=>t!==r);docs.forEach((_,i)=>delete data.drafts[active+':'+i]);if(scope===active)scope='';active='';save();track()}}
  tasksView()
 }
 function tasksView(){
  const r=rec()
  $('apDone').textContent=done(r)+'/'+r.items.length
  $('apTasks').innerHTML=r.items.map((t,i)=>'<div><label><input type="checkbox" data-check="'+i+'" '+(t.ok?'checked':'')+'><span>'+h(t.text)+'</span></label><button aria-label="删除清单项" data-drop="'+i+'">×</button></div>').join('')
  list()
 }
 function track(){
  choices()
  const rows=data.records.filter(r=>!$('apFilter').value||r.stage===+$('apFilter').value)
  if(!rows.some(r=>r.id===active))active=rows[0]?.id||''
  list();detail()
 }
 function go(name){mode=name;render();scrollTo(0,0)}
 function join(id){
  const p=get(id)
  if(!p)return
  active=id;$('apFilter').value=''
  if(!rec()){
   const items=[...tasks]
   if(p.kind.includes('交换'))items.push('确认校内提名和学分转换流程')
   if(p.kind.includes('科研'))items.push('核对导师联系要求与研究计划')
   if(p.kind.includes('志愿'))items.push('核对志愿服务保险及培训要求')
   data.records.unshift({id,name:p.title,note:'',stage:0,date:'',items:items.map(text=>({text,ok:false}))});save()
  }
  if(dlg.open)dlg.close()
  if(mode!=='tracker')go('tracker')
  track();focusDetail()
 }
 function focusDetail(){if(innerWidth<=800)$('apDetail').scrollIntoView({block:'start'})}
 $('apQuery').oninput=choices
 $('apJoin').onclick=()=>join($('apChoose').value)
 $('apFilter').onchange=track
 document.addEventListener('click',e=>{
  const d=e.target.closest('button')?.dataset
  if(!d)return
  if(d.apply)join(d.apply)
  if(d.record){active=d.record;detail();focusDetail()}
  if(d.doc!==undefined){doc=+d.doc;material()}
  if(d.drop!==undefined&&confirm('移除这一项？')){rec().items.splice(+d.drop,1);save();tasksView()}
 })
 root.onchange=e=>{const i=e.target.dataset.check;if(i!==undefined){rec().items[i].ok=e.target.checked;save();$('apDone').textContent=done(rec())+'/'+rec().items.length;list()}}
 $('apExport').onclick=()=>download('远行申请-'+today()+'.json',JSON.stringify({version:1,...data},null,2),'application/json')
 $('apImport').onclick=()=>$('apFile').click()
 $('apFile').onchange=async e=>{
  const f=e.target.files[0];if(!f)return
  e.target.value=''
  try{
   const b=JSON.parse(await f.text()),str=x=>typeof x==='string'
   if(b.version!==1||!Array.isArray(b.records)||!b.drafts||Array.isArray(b.drafts)||typeof b.drafts!=='object'||!Object.values(b.drafts).every(str)||new Set(b.records.map(r=>r.id)).size!==b.records.length||!b.records.every(r=>str(r.id)&&r.id&&str(r.name)&&str(r.note)&&str(r.date)&&(!r.date||/^\d{4}-\d\d-\d\d$/.test(r.date))&&Number.isInteger(r.stage)&&stages[r.stage]&&Array.isArray(r.items)&&r.items.every(t=>str(t.text)&&typeof t.ok==='boolean')))throw Error()
   if(!confirm('用备份替换本机全部申请和草稿？'))return
   data={records:b.records,drafts:b.drafts};active=scope='';$('apFilter').value='';save();track();material()
  }catch{notice('无法读取备份，请选择本站导出的 JSON 文件。')}
 }
 function show(name){
  if(page===name&&!root.dataset.away){if(name==='tracker')list();return}
  page=name;delete root.dataset.away
  $('apTitle').textContent=name==='tracker'?'我的申请':'申请材料中心'
  $('apTrack').hidden=name!=='tracker';$('apMaterials').hidden=name!=='materials'
  if(name==='tracker')track();else material()
  notice(storage?'草稿和进度自动保存在本机。':'本机存储不可用，请及时导出备份。')
 }
 return {show,applications:()=>data.records.map(({id,name,stage})=>({id,name,stage})),button:p=>'<button class="apMain" data-apply="'+h(p.id)+'">'+(data.records.some(r=>r.id===p.id)?'查看申请进度':'＋ 加入我的申请')+'</button>'}
})()
// Minimal uncompressed OOXML package. No external converters or uploads.
function applicationWord(title,text){
 const enc=new TextEncoder(),parts=[],directory=[]
 const u16=n=>[n&255,(n>>>8)&255],u32=n=>[...u16(n),...u16(n>>>16)]
 let offset=0
 function entry(path,content){
  const name=enc.encode(path),bytes=enc.encode(content)
  let crc=-1
  for(const b of bytes){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
  const header=[...u16(20),0,0,0,0,0,0,33,0,...u32(~crc),...u32(bytes.length),...u32(bytes.length),...u16(name.length),0,0]
  const local=Uint8Array.from([80,75,3,4,...header,...name])
  parts.push(local,bytes)
  directory.push(Uint8Array.from([80,75,1,2,20,0,...header,...Array(10).fill(0),...u32(offset),...name]))
  offset+=local.length+bytes.length
 }
 entry('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>')
 entry('_rels/.rels','<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>')
 const paragraphs=text.split(/\r?\n/).map((line,i)=>{
  const heading=title==='英文简历'&&(!i||/^[A-Z &]{3,}$/.test(line))
  const safe=escapeText(line.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,''))
  return '<w:p><w:pPr><w:spacing w:after="55" w:line="265" w:lineRule="auto"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>'+(heading?'<w:b/><w:color w:val="126454"/>':'')+'<w:sz w:val="'+(heading?i?24:32:22)+'"/></w:rPr><w:t xml:space="preserve">'+safe+'</w:t></w:r></w:p>'
 }).join('')
 entry('word/document.xml','<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+paragraphs+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>')
 const size=directory.reduce((s,d)=>s+d.length,0)
 return new Blob([...parts,...directory,Uint8Array.from([80,75,5,6,0,0,0,0,...u16(directory.length),...u16(directory.length),...u32(size),...u32(offset),0,0])])
}


