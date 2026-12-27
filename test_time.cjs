const assert=require('node:assert/strict')
const {matchingSessions,insideMonths,canArrange}=require('./site/time.js')
const check=(a,b,months)=>insideMonths([a,b],new Set(months))
assert.equal(check('2027-06-29','2027-07-20',['2027-07']),false)
assert.equal(check('2027-06-29','2027-07-20',['2027-06','2027-07']),true)
assert.equal(check('2027-06-29','2027-08-20',['2027-06','2027-08']),false)
assert.equal(check('2027-12-29','2028-01-03',['2027-12','2028-01']),true)
assert.equal(check('2027-12-29','2028-01-03',['2027-12','2027-01']),false)
assert.equal(check('2035-12-31','2036-01-03',['2035-12','2036-01']),true)
let p={periods:[['2027-01-03','2027-01-07'],['2027-03-01','2027-03-04']]}
assert.equal(matchingSessions(p,new Set(['2027-03']),'2027-01-20').length,1)
assert.equal(matchingSessions(p,new Set(['2027-01']),'2027-01-20').length,0)
assert.equal(canArrange({id:'oist',flex:true},new Set(['2027-10'])),false)
global.window=global
require('./site/data.js')
require('./site/discoveries.js')
for(let r of [...CATALOG.projects,...DISCOVERY.items]){
 for(let pair of r.periods||[])assert(pair.length===2&&pair[0]<=pair[1]&&pair.every(s=>new Date(s).toISOString().startsWith(s)))
}
console.log('Checked event windows and month selection')

const independent=CATALOG.projects.filter(p=>p.independent)
for(const p of independent)assert(!p.chinaPending&&p.short&&p.public&&!p.campus,p.id)
const inJuly=id=>matchingSessions(independent.find(p=>p.id===id),new Set(['2027-07']),'2026-12-28')
assert.deepEqual(inJuly('trailthree'),[['2027-07-04','2027-07-24']])
assert.deepEqual(inJuly('trailfour'),[])
