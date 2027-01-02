// Each row groups majors sharing the same practice goal.
// The two ID lists describe relevance, never the provider's admissions rules.
(function(root){
'use strict'
const plans=[
['新闻传播','新闻学 传播学 网络与新媒体 广播电视学 国际新闻与传播','nomads wpp sonyseries','farm nice kindling baku tyen ayfn games biasca','经同意后采访参与者，核实事实，做一篇人物报道或视频。'],
['影像创作','摄影 影视摄影与制作 广播电视编导 戏剧影视导演 数字媒体艺术 动画','nomads sonyone sonyseries wpp','nao farm biasca turtle ayfn games','围绕一个主题设计分镜，用一组照片或短片讲清现场故事。'],
['视觉与产品','视觉传达设计 艺术设计学 产品设计 工业设计 服装与服饰设计 工艺美术','gmp','games nice nao ayfn sonyseries','比较不同受众的使用需求，做一页视觉方案和修改说明。'],
['营销与零售','市场营销 广告学 电子商务 国际商务 零售业管理','gmp sg','games ayfn seoul27 nyydf','分析受众、传播渠道和体验差异，整理一份品牌观察报告。'],
['企业管理','工商管理 企业管理 管理科学 人力资源管理 财务管理 会计学 审计学 工商管理硕士（MBA）','gmp sg','kindling games baku nyydf','记录团队分工与资源分配，复盘一次管理决策。'],
['经济与金融','经济学 金融学 国际经济与贸易 财政学 数字经济 金融工程','sg gmp','berlin nyydf parisfas','从成本、需求和激励出发，比较两种决策的利弊。'],
['物流与运营','物流管理 供应链管理 工业工程 信息管理与信息系统','gmp games','aha nice','画出物资或服务流程，标出瓶颈和改进办法。'],
['国际事务','国际关系 国际政治 外交学 政治学与行政学 国际事务与国际关系','madrid brussels hli tyen london nyydf gyis','icann baku berlin','比较各方观点，整理一份跨文化议题简报。'],
['法学与治理','法学 知识产权 公共事业管理 行政管理 公共管理 政策学','icann apng next brussels','hli london berlin sg','追踪规则如何影响参与者，写一份政策建议。'],
['外语与翻译','英语 商务英语 翻译 日语 朝鲜语 西班牙语 法语 德语 俄语 阿拉伯语 外国语言文学','tyen madrid ayfn seoul27','nice games hli brussels','记录跨文化沟通中的误解，整理双语术语和情境表达。'],
['汉语与人文','汉语言文学 汉语国际教育 中国语言文学 历史学 文物与博物馆学 考古学 哲学','nao tyen ayfn seoul27','farm nice madrid','从文化差异和地方故事入手，撰写一篇文化观察笔记。'],
['社会与教育','教育学 学前教育 小学教育 特殊教育 社会学 社会工作 人类学 思想政治教育','nice baku kindling hli','farm aha tyen london','观察社区协作和学习方式，设计一份活动复盘。'],
['心理与行为','心理学 应用心理学 认知科学','riken','hli kindling gmp nice','结合注意、决策与群体互动，整理匿名观察记录。'],
['旅游与会展','旅游管理 酒店管理 会展经济与管理 休闲体育 体育教育 运动训练 体育经济与管理','games','ayfn seoul27 baku faroe','观察现场组织与游客体验，设计服务流程和应急清单。'],
['计算与软件','计算机科学与技术 软件工程 人工智能 数据科学与大数据技术 网络工程 网络空间安全 信息安全 计算机技术 电子信息 数字媒体技术 物联网工程','hlf cern cernsum epfl apng next icann iiitam','asci kaust oist','结合技术主题做项目演示或研究海报，说明方法、数据和局限。'],
['数学与统计','数学与应用数学 数学 统计学 应用统计学 信息与计算科学 应用统计','hlf iiitam','asci kaix kaust oist','把问题转化成可检验的模型，用图表解释结果。'],
['电子与通信','电子信息工程 通信工程 电气工程及其自动化 自动化 微电子科学与工程 光电信息科学与工程 集成电路设计与集成系统','epfl cernsum','kaust asci apng','对照技术课题和课程设计，整理系统图与测试结果。'],
['机械与物理','机械工程 机械设计制造及其自动化 机器人工程 物理学 应用物理学 能源与动力工程 航空航天工程 材料科学与工程','cernsum kaust','asci oist','把课程中的建模和实验方法用于课题，记录设计取舍。'],
['化学与药学','化学 应用化学 化学工程与工艺 药学 制药工程','merck kaust','kaix oist asci','对照课题要求梳理研究经历，准备一页研究计划。'],
['生命科学','生物科学 生物技术 生物工程 生物信息学 生物医学工程 神经科学 基础医学','riken tokyoam kyotoam nusam vbcopen iiitam merck','oist kaix turtle','围绕研究主题整理文献、研究问题与海报提纲。'],
['医疗与健康','临床医学 预防医学 公共卫生与预防医学 公共卫生 护理学 口腔医学 中医学 康复治疗学','ias','riken tokyoam kyotoam nusam','比较健康传播和研究证据，尝试写面向公众的科普稿。'],
['环境与地理','环境科学 环境工程 自然地理与资源环境 地理科学 地理信息科学 测绘工程 测绘科学与技术 地球物理学 遥感科学与技术 生态学 人文地理与城乡规划','turtle ice faroe pfyn calanca biasca nyydf berlin gyis','farm grindel matona mustair naters montreux','观察人类活动与生境变化，用地图或照片做环境记录。'],
['海洋与动物','海洋科学 海洋技术 水产养殖学 动物科学 动物医学 野生动物与自然保护区管理','turtle','nao farm pfyn','了解物种与栖息环境，记录当地的保护方式。'],
['农林与食品','农学 林学 园艺 园林 草业科学 植物保护 食品科学与工程 食品质量与安全 农林经济管理','farm biasca calanca trin gallenat rellstal alpila grindel mustair montreux pfyn','naters haslen','记录生产与生态维护的关系，整理一份田野观察日志。'],
['建筑与空间','建筑学 城乡规划 土木工程 风景园林 环境设计 工程管理 道路桥梁与渡河工程 交通工程','aha haslen ice faroe matona naters','grindel gmp games','观察施工、空间布局和人流，画出场地问题与改善草图。']
]
const extra=[
 ['日语 翻译','boat','核对本航次语言组合，准备一段模拟口译。'],
 ['西班牙语','nao','结合船上讲解场景，准备西班牙语导览词。'],
 ['朝鲜语','seoul27','用韩语记录当地文化交流中的常用表达。'],
 ['新闻学 传播学 网络与新媒体 广播电视学','farm','征得农场主同意后，采访一次日常劳作，剪成短片。'],
 ['视觉传达设计','gmp','观察顾客在哪儿问路，画出动线并改进门店指示牌。'],
 ['市场营销 广告学','gmp','比较门店橱窗和陈列方式，做一份品牌体验分析。'],
 ['计算机科学与技术 数据科学与大数据技术 工商管理硕士（MBA）','merck','先核对博士或特定 MBA 通道，再准备医药创新案例。'],
 ['物理学 应用物理学','kaix','结合基础科学课题，整理实验或理论研究计划。']
]
const open={unv:'按专业技能查找志愿岗位，逐条确认工作内容与语言门槛。',turkey:'先在奖学金目录查找对应专业，再核对学位和语言要求。',erasmus:'按专业查找联合硕士课程，逐项比对先修课和学位要求。'}
const reasons={gmp:'零售企业案例',farm:'农场生活与文化交流',games:'大型赛事服务',icann:'互联网公共政策',apng:'数字普惠与网络治理',next:'互联网社群协作',turtle:'海龟与栖息地保护',riken:'脑科学研究',hlf:'数学与计算机交流',boat:'船上口译',nao:'海上博物馆志愿服务',aha:'灾后社区重建',ias:'公共卫生与社区实践',nice:'国际社区工作营',iiitam:'计算与生命科学交叉研究'}
const projectTips={
 sonyone:'从独立照片里挑选能单张讲清故事的作品，核对拍摄年份和类别。',
 sonyseries:'用 5–10 张组照讲同一个故事，练习图片编辑和说明文字写作。',
 wpp:'可用新闻图片讲述公共议题。先核对职业证明要求，仅有学生身份不够。',
 nomads:'把旅行观察做成影像作品。先确认新一届是否接受你的居住地区。',
 ias:'可关注社区健康传播。请先核实自己是否有相关学习、工作或志愿经历。',
 sg:'围绕论坛议题写一份独立论证，练习用证据解释观点。先核对研究生注册要求。',
 hlf:'从一个数学或计算问题出发，准备向研究者提问的英文摘要。',
 cern:'结合计算课程或编程项目，整理技术方案和测试结果。',
 icann:'选一个域名治理议题，比较技术社群与公众的不同诉求。',

}
// Institution-wide exchanges depend on the sending agreement. Never claim
// that a specific department is available without checking that agreement.
for(const id of 'pennex ubcex torontoex unimelbex anuex auckex uctoyo ustepg kyotoex snuex ntuex ethworld tumex helsinkiex uclx ediex aarhusex saclayex uniboex uspex suex kanazawax toyox'.split(' ')){
 open[id]='跨院系交换：先核对本校派出资格和对方开放课程，再确认学分转换。'
}
open.helsinkiex='按院系查可修课程；没有交换协议时可了解独立访学的接收条件。'
open.jassoex='需要先取得符合条件的赴日交换资格，再向学校了解资助配额。'
open.cscio='按国际组织岗位职责匹配专业，拿到合格的实习邀请后再核对资助资格。'
const science=['计算与软件','数学与统计','电子与通信','机械与物理','化学与药学','生命科学','环境与地理','海洋与动物']
const polar=['环境与地理','海洋与动物','生命科学']
const pathways=[
 [['社会与教育','新闻传播'],'apng','记录一次帮助同学或长者跨越数字使用障碍的经历，拟一份面向不同文化背景的社区培训方案。'],
 [['国际事务', '旅游与会展', '外语与翻译'],'gldbp27','用城市公共空间作案例，比较文化遗产保护与游客体验。'],
 [['社会与教育', '外语与翻译', '国际事务'],'isfit27','记录不同文化背景下的观点差异，设计一场校园跨文化工作坊。'],
 [['旅游与会展', '国际事务', '环境与地理'],'baliiy27','根据社区访谈设计一份能让当地居民受益的旅行方案。'],
 [['影像创作', '新闻传播', '外语与翻译'],'ttkvisit','从自己的真实经历提炼一个文化细节，拍摄短片并保留拍摄过程。'],
 [['外语与翻译', '环境与地理', '旅游与会展'],'jalvisit','用日语拟一份社区调研提纲，比较两地的可持续发展实践。'],
 [['数学与统计', '计算与软件', '社会与教育'],'sfiuc27','把一个校园现象转化为可测量的问题，列出数据来源与分析思路。'],
 [['医疗与健康', '生命科学'],'nig27','选择意向实验室，整理研究问题与自己的课程基础。'],
 [['国际事务', '社会与教育', '新闻传播'],'cwf27 yeftr27','用校园议题写一页英文提案，说明自己的分工和实际成果。'],
 [['医疗与健康', '环境与地理'],'afsyhp','用校园健康或气候行动的数据说明项目成效。'],
 [['环境与地理', '农林与食品', '旅游与会展'],'de018d2027 de030d2027 de038d2027 de044d2027 de045d2027 de053d2027 de070d2027 de074d2027 de081d2027 de090d2027 de097d2027 bwpbannwaldgalgenensz bwpgrabssg bwpsoazzagr bwpbregagliagr bwpvalmedelgr bwpaversgr bwphabkernbe bwpelmgl bwplutschentalbe bwpuriur bwpsumvitggr bwptrientvs bwpmattgl bwpjaunfr bwpentlebuchlu bwpbedrettoti bwphaslengl bwpststephanbe bwpdisentisgr bwpschwagalpar bwpblonaystlegiervaud bwpjuraso','记录坡度、植被与养护方法，写一份兼顾游客安全和生境保护的步道建议。'],
 [['农林与食品', '旅游与会展'],'niceozuchi niceerabu niceakame niceshiiba nicegose nicemaki nicekami','记录村落生产与社区协作过程，设计一条尊重居民生活的体验路线。'],
 [['社会与教育', '国际事务'],'nicegold niceyck nicevang','设计跨语言小组活动，记录匿名反馈并改进活动流程。'],
 [['国际事务', '新闻传播'],'efa27','围绕同一公共议题比较不同地区的观点，整理双语简报。'],
 [['机械与物理', '计算与软件', '电子与通信'],'desy27','用实验数据处理或编程作品证明你能参与具体课题。'],
 [['国际事务','企业管理','新闻传播'],'gycber ydcbru facbud ofcswiss glfgva','选择一个校园公共议题，整理各方立场并写一份可执行的合作提案。'],
 [['环境与地理','旅游与会展'],'trailthree trailfour','记录一段步道的磨损和修复方式，整理游客引导与环境保护建议。'],
 [['社会与教育','国际事务'],'taizeweek taizevol','在尊重社区意愿的前提下，记录跨文化小组的协作与分工。'],
 [science,'sakurajst ntugcf','对照课题方向梳理一份课程项目摘要，说明想在交流中解决的问题。'],
 [['计算与软件','数学与统计','电子与通信','机械与物理'],'mgrip ethssrf','把编程或建模经验整理成可演示的小项目，对照课题要求选导师。'],
 [science,'utrip istasci','按接收实验室方向核对先修课，准备一页研究兴趣说明。'],
 [['生命科学','化学与药学','医疗与健康'],'epflsv','准备与生命科学课题对应的研究经历和推荐人信息。'],
 [polar,'asigrant comnapf iaatof','与导师确认南极研究问题、接收机构和实地后勤支持，学籍本身不足以获得资助。'],
 [polar,'ccamlrs','优先了解南大洋生态与保护议题，联系本国科学委员会代表。'],
 [['新闻传播','影像创作'],'iaatof','非商业影像选题需与南极研究机构合作，说明公众教育价值。'],
 [['生命科学','环境与地理'],'whupolar','核对武大选派资格，结合极地生态或测绘方向准备联合培养计划。']
]
for(const name of ['法学','知识产权']){
 extra.push([name,'thulaw','先核清华法学院的派出限制，再比对目标校的法律课程。'])
 extra.push([name,'whupolar','可关注极地治理与国际法，先向武大中心确认学科和校内资格。'])
}
const index=new Map(),groups=[]
for(const [label,names,primary,secondary,task] of plans){
 const members=names.split(' ')
 groups.push({label,members})
 for(const name of members){
  const links=new Map()
  for(const id of secondary.split(' '))links.set(id,{rank:1,task})
  if(links.has('biasca')&&['新闻传播','影像创作'].includes(label))links.set('biasca',{rank:1,task:'记录高山牧场的一天，征得同意后用影像讲述维护工作。'})
  for(const id of primary.split(' '))links.set(id,{rank:0,task})
  for(const [fields,ids,action] of pathways)if(fields.includes(label)){
   for(const id of ids.split(' '))links.set(id,{rank:0,task:action})
  }
  for(const [majors,id,action] of extra)if(majors.split(' ').includes(name))links.set(id,{rank:links.get(id)?.rank??0,task:action})
  for(const [id,action] of Object.entries(open))links.set(id,{rank:2,task:action})
  index.set(name,links)
 }
}
function match(name,id){
 const link=index.get(name)?.get(id)
 if(!link)return null
 return {...link,task:projectTips[id]||link.task,topic:reasons[id]||'',label:['专业相关','跨专业实践','需另选方向'][link.rank]}
}
function majors(id){return [...index.keys()].filter(name=>index.get(name).has(id)&&!open[id])}
root.MajorFit={groups,match,majors,index,open}
})(globalThis)
