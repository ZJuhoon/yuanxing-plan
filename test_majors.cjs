const assert=require('node:assert/strict')
require('./site/majors.js')
const {index,match,groups,majors,open}=globalThis.MajorFit
const ids=new Set(require('./projects.json').map(p=>p.id))
assert.equal(groups.flatMap(group=>group.members).length,index.size)
for(const [name,links] of index){
 assert.ok([...links].filter(([,link])=>link.rank<2).length>=2,name)
 for(const [id,link] of links){
  assert.ok(ids.has(id),id)
  assert.ok(match(name,id).task)
  assert.equal(!!open[id],link.rank===2)
 }
}
for(const id of ids)assert.ok(open[id]||majors(id).length>=2,id)
assert.equal(match('新闻学','hlf'),null)
assert.equal(match('计算机科学与技术','hlf').rank,0)
assert.equal(match('新闻学','biasca').rank,1)
assert.equal(match('新闻学','unv').rank,2)
assert.match(match('视觉传达设计','gmp').task,/门店指示牌/)
assert.match(match('市场营销','gmp').task,/橱窗/)
assert.match(match('新闻学','sonyseries').task,/组照/)
console.log('Major matching passed', index.size, 'majors,', ids.size, 'projects')
