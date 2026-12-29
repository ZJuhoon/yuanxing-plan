// Persistent enrichment table keyed by stable project IDs. Daily builds replace data.js only.
// Amounts are {amount, currency}, flags use true / false / null (not verified).
;(()=>{
 const iceland={experienceRequired:false,languageCertificate:null,workingLanguage:'英语',interests:['自然保护','户外实践'],careers:['环境保护','户外教育'],participationFee:{amount:0,currency:'ISK'}}
 const extra={
  gldbp27:{languageCertificate:false,workingLanguage:'英语',advanceRequired:true,applicationFee:{amount:22.99,currency:'EUR'}},
  baliiy27:{workingLanguage:'英语',airfareCap:{amount:750,currency:'USD'}},
  ttkvisit:{nominationRequired:false,majorRestricted:false},
  jalvisit:{workingLanguage:'日语'},
  sfiuc27:{nominationRequired:false,majorRestricted:false,experienceRequired:false,advanceRequired:true,stipend:{amount:7000,currency:'USD'}},
  nig27:{nominationRequired:false,airfareCap:{amount:200000,currency:'JPY'}},
  cwf27:{workingLanguage:'英语',languageCertificate:false,applicationFee:{amount:17.99,currency:'USD'}},
  yeftr27:{applicationFee:{amount:18.50,currency:'USD'}},
  afsyhp:{workingLanguage:'英语',advanceRequired:true},
  trailthree:iceland,trailfour:iceland,
  glfgva:{applicationFee:{amount:17.59,currency:'USD'}},
  gycber:{applicationFee:{amount:20,currency:'USD'}},
  ydcbru:{advanceRequired:true,applicationFee:{amount:11.99,currency:'GBP'}},
  facbud:{advanceRequired:true,applicationFee:{amount:9.99,currency:'GBP'}},
  ofcswiss:{advanceRequired:true,applicationFee:{amount:17.99,currency:'USD'}},
  taizevol:{experienceRequired:true,interests:['社区服务','文化交流']}
 }
 for(const p of window.CATALOG.projects){
  const [country,city]=p.place.split(' · ')
  p.profile={
   version:2,chinaEligible:p.chinaNote||p.independent?true:null,
   eligibilitySource:p.chinaSource||(p.independent?p.urls[0]:null),
   nominationRequired:p.independent?false:null,majorRestricted:p.independent?false:null,
   languageCertificate:null,workingLanguage:null,experienceRequired:null,
   applicationFee:p.explicitFree?{amount:0,currency:null}:null,participationFee:null,
   feeNote:p.fee||null,coverage:p.cover||null,airfareCap:null,advanceRequired:null,
   stipend:null,estimatedPersonalCost:null,country,city:city||null,coordinates:null,
   interests:[p.kind],careers:[],risks:[p.fee,p.extra].filter(Boolean),
   editions:[],sources:p.urls,reviewed:p.reviewed||null,...extra[p.id]
  }
 }
})()

function profileNote(p){
 const x=p.profile
 const notes=[x.nominationRequired===false&&'可个人申请',x.majorRestricted===false&&'不限专业',x.experienceRequired===false&&'无需相关经验',x.advanceRequired&&'需先垫付旅费',x.workingLanguage&&x.workingLanguage+'协作',x.languageCertificate===false&&'无需语言证书'].filter(Boolean)
 return notes.length?'<div class="tags">'+notes.map(n=>'<span>'+escapeText(n)+'</span>').join('')+'</div>':''
}
