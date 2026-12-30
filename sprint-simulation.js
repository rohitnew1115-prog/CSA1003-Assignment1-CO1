const fs=require('fs'), path=require('path');
const dir=path.resolve('work/sprint7'); fs.mkdirSync(dir,{recursive:true});
const stories=[
 {id:'A',name:'Order persistence',sp:5},
 {id:'B',name:'Cart & checkout UI',sp:5},
 {id:'C',name:'Inventory reservation API',sp:8},
 {id:'D',name:'Order tracking status',sp:3},
 {id:'E',name:'Support order lookup',sp:3}
].map(s=>({...s,status:'Backlog',blocked:'',start:0,end:0}));
const events=[
 ['E1', [['A','In Development'],['B','In Development'],['C','In Development']], 'A, B and C started.'],
 ['E2', [['C',null,'DBA schema approval']], 'C blocked pending DBA schema approval.'],
 ['E3', [['B','Code Review'],['D','In Development']], 'B entered review; D started.'],
 ['E4', [['C',null,''],['B','Integration Test']], 'C unblocked; B entered integration test.'],
 ['E5', [['A','In Development']], 'Mock payment timeout exposed duplicate orders. Defect linked to A; retry handling reworked.'],
 ['E6', [['B','Done'],['D','Code Review']], 'B done; D entered review.'],
 ['E7', [['D','In Development'],['C','Code Review']], 'D returned for warehouse terminology changes. C entered review (assumed transition).'],
 ['E8', [['A','Done'],['C',null,'Single reviewer wait']], 'A done after idempotency fix; C waited one day in review.'],
 ['E9', [['D','Done'],['C',null,''],['C','Integration Test']], 'D done; C review wait ended and integration started.'],
 ['E10', [['C','Done']], 'C done; E remained unstarted and moves to Sprint 2.']
];
let boards=[],changes=[],daily=[];
events.forEach(([id,ops,description],i)=>{
 let day=i+1, log=[];
 for(let [sid,status,block] of ops){
  let s=stories.find(x=>x.id===sid);
  if(status){let old=s.status; s.status=status;
   if(!s.start&&status!=='Backlog')s.start=day;
   if(status==='Done')s.end=day;
   log.push(sid+': '+old+' > '+status);
  }
  if(block!==undefined){log.push(sid+': '+(block?'blocked - '+block:'unblocked'));s.blocked=block;}
 }
 let done=stories.filter(s=>s.status==='Done').reduce((a,s)=>a+s.sp,0);
 let wip=stories.filter(s=>s.status!=='Backlog'&&s.status!=='Done').length;
 daily.push({day,remaining:24-done,wip,blocked:stories.filter(s=>s.blocked).length,ideal:24*(10-day)/10});
 changes.push({id,day,description,log});
 boards.push({id,day,description,stories:JSON.parse(JSON.stringify(stories))});
});
fs.writeFileSync(path.join(dir,'simulation.json'),JSON.stringify({boards,changes,daily,stories},null,2));
if(daily[9].remaining!==3||daily[9].wip!==0||stories.filter(s=>s.end).length!==4)throw Error('Invalid simulation');
console.log(JSON.stringify({daily,cycle:stories.map(s=>[s.id,s.end?s.end-s.start+1:null])}));
