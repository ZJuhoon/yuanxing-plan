/* Event dates are local calendar dates. Deadlines are handled separately. */
function insideMonths([start,end],months){
 if(!start||!end||end<start)return false
 const n=s=>Number(s.slice(0,4))*12+Number(s.slice(5,7))-1
 for(let m=n(start);m<=n(end);m++){
   let id=Math.floor(m/12)+'-'+String(m%12+1).padStart(2,'0')
   if(!months.has(id))return false
 }
 return true
}
function matchingSessions(p,months,today){
 return (p.periods||[]).filter(pair=>!months.size||(pair[0]>=today&&insideMonths(pair,months)))
}
function canArrange(p,months){
 if(!p.flex)return false
 if(p.id==='nao')return [...months].some(m=>{
   const start=new Date(m+'-01T00:00:00Z'),end=new Date(start)
   end.setUTCMonth(start.getUTCMonth()+3,0)
   return m>=new Date().toISOString().slice(0,7)&&insideMonths([m+'-01',end.toISOString().slice(0,10)],months)
 })
 if(p.id!=='oist')return true
 return [10,11,12].some(m=>insideMonths(['2027-'+m+'-01','2028-0'+(m-9)+'-28'],months))
}
if(typeof module!=='undefined')module.exports={insideMonths,matchingSessions,canArrange}

