const fs=require('fs'),path=require('path');
const data=JSON.parse(fs.readFileSync('work/sprint7/simulation.json','utf8'));
const pages=[], images=[];let ops=[], y=0;
const navy='0.08 0.20 0.28', teal='0.00 0.43 0.48', gray='0.32 0.39 0.44', blue='0.12 0.38 0.72', orange='0.80 0.36 0.08';
const clean=s=>String(s).replace(/[\u2010-\u2015]/g,'-').replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/[^\x20-\x7e]/g,' ');
const esc=s=>clean(s).replace(/([\\()])/g,'\\$1');
function text(s,x,Y,size=11,font='F1',color=navy){ops.push(`BT /${font} ${size} Tf ${color} rg 1 0 0 1 ${x} ${Y} Tm (${esc(s)}) Tj ET`)}
function line(x1,y1,x2,y2,c=gray,w=1){ops.push(`${c} RG ${w} w ${x1} ${y1} m ${x2} ${y2} l S`)}
function rect(x,Y,w,h,c){ops.push(`${c} rg ${x} ${Y} ${w} ${h} re f`)}
function start(){ops=[];text('CSA1003  /  SOFTWARE ENGINEERING',46,800,10,'F2',teal);line(46,787,566,787,'0.72 0.80 0.83');y=757}
function end(){line(46,42,566,42,'0.72 0.80 0.83');text('Assignment 1  |  Part 7  |  Sprint 1 simulation',46,26,9,'F1',gray);text(pages.length+1,550,26,9,'F1',gray);pages.push(ops.join('\n'));start()}
function wrap(s,n=88){let out=[];for(let p of clean(s).split('\n')){while(p.length>n){let k=p.lastIndexOf(' ',n);if(k<1)k=n;out.push(p.slice(0,k));p=p.slice(k).trimStart()}out.push(p)}return out}
function heading(s){text(s,46,y,18,'F2');y-=29}
function sub(s){text(s,46,y,12,'F2',teal);y-=19}
function para(s){for(let t of wrap(s)){text(t,46,y,10.5);y-=15}y-=12}
function board(i,Y){let img=images.length+1;images.push(fs.readFileSync('work/sprint7/board-'+String(i).padStart(2,'0')+'.jpg'));ops.push(`q 520 0 0 182 46 ${Y-182} cm /Im${img} Do Q`)}
start();heading('Simulate Sprint 1 and improve the process');
para('Omnichannel Order Fulfilment Platform | CO1 | Part 7 (S3) | 7 marks');
sub('5(a) Prediction before simulation');
para('The expected bottleneck is inventory reservation. Story C depends on DBA approval and later competes for a single senior reviewer. The payment mock may also cause rework in A. With no historical velocity, the 24-point commitment is a forecast to test, not a reliable capacity baseline.');
sub('Flow-health measures');
para('Burndown = 24 committed points minus points of Done stories at each day end. Ideal = 24 - 2.4 x day. Cycle time = inclusive working days from first active state through Done. WIP = active stories, including blocked stories, at day end. Blocked time = whole-day snapshots with an explicit blocker or reviewer wait.');
sub('Scope and assumptions');
para('The supplied ten-event sequence is replayed in a local board simulator. Each board image shows the actual saved simulator state after its event. The starter Jira workspace was not available in the portal. No live Jira changes are claimed.');
para('The log does not specify every intermediate transition. C is moved into review on day 7 to support the stated day 8 reviewer wait. A remains in development at day 5 while the duplicate-order defect is linked. Review wait is counted separately from DBA blocking. Daily measurements use end-of-day snapshots.');
sub('Commitment');
para('A  Order persistence and retry handling (5 SP)     B  Cart and checkout UI (5 SP)\nC  Inventory reservation API (8 SP)                     D  Order tracking status (3 SP)\nE  Support order lookup (3 SP)                         Total 24 SP');
end();
heading('5(b) Event and state-change log');
for(let e of data.changes){text(e.id+'  |  Day '+e.day,46,y,11,'F2',teal);y-=15;for(let t of wrap(e.description,89)){text(t,46,y,10);y-=13}for(let t of wrap(e.log.join('  /  '),89)){text(t,46,y,9,'F1',gray);y-=12}y-=9}
end();
for(let i=1;i<=10;i+=2){heading('Board evidence  |  Events '+i+'-'+(i+1));for(let k=i;k<=i+1;k++){sub('E'+k+'  |  Day '+k);board(k,y);y-=196;for(let t of wrap(data.changes[k-1].description,88)){text(t,46,y,9.5,'F1',gray);y-=13}y-=22}end()}
function axes(x,Y,w,h,max,labels){for(let v=0;v<=max;v++){let yy=Y+h*v/max;line(x,yy,x+w,yy,'0.86 0.89 0.90',0.5);text(v,x-20,yy-3,8,'F1',gray)}line(x,Y,x+w,Y,gray);line(x,Y,x,Y+h,gray);for(let d of labels)text(d,x+w*d/10-4,Y-16,8,'F1',gray)}
function series(vals,x,Y,w,h,max,c){for(let j=1;j<vals.length;j++)line(x+w*(j-1)/10,Y+h*vals[j-1]/max,x+w*j/10,Y+h*vals[j]/max,c,2);for(let j=0;j<vals.length;j++)rect(x+w*j/10-2,Y+h*vals[j]/max-2,4,4,c)}
heading('5(c) Sprint burndown');
para('Ideal decreases by 2.4 points per day. Actual decreases only when a story reaches Done. Day 10 closes with 3 points remaining, representing unstarted story E.');
axes(78,345,463,280,24,[0,1,2,3,4,5,6,7,8,9,10]);
// Draw grid labels at a useful interval.
series([24,...data.daily.map(d=>d.ideal)],78,345,463,280,24,blue);
series([24,...data.daily.map(d=>d.remaining)],78,345,463,280,24,teal);
text('Story points remaining',78,642,10,'F2');text('Working day',485,313,10);
line(80,285,102,285,blue,3);text('Ideal',110,281,10);line(210,285,232,285,teal,3);text('Actual',240,281,10);
para('Day-end actual (days 1-10): 24, 24, 24, 24, 24, 19, 19, 14, 11, 3. Completed velocity is 21 SP. Forecast completion is 87.5% of committed points.');
end();
heading('5(c) Cycle time by completed story');
para('Cycle time includes both endpoints. Story D includes the return to development after stakeholder feedback. Story E has no cycle time because work never started.');
let rows=data.stories.filter(s=>s.end).sort((a,b)=>a.id.localeCompare(b.id));
text('Working days',155,638,10,'F2');
for(let i=0;i<=10;i++){let xx=155+i*36;line(xx,340,xx,618,'0.86 0.89 0.90',0.5);text(i,xx-3,325,8,'F1',gray)}
rows.forEach((s,i)=>{let yy=570-i*59, days=s.end-s.start+1;text(s.id+'  |  '+s.sp+' SP',46,yy+3,11,'F2');rect(155,yy-5,days*36,22,teal);text(days+' days',160+days*36,yy,10,'F2');});
para('A: day 1-8 = 8 days. B: day 1-6 = 6 days. C: day 1-10 = 10 days. D: day 3-9 = 7 days. Mean = 31 / 4 = 7.75 days. C has the longest elapsed time.');
end();
heading('5(c) Blocked time and daily WIP');
para('WIP counts active stories including blocked ones. Blocked counts include the DBA wait on days 2-3 and the reviewer wait on day 8. The chart uses day-end snapshots.');
axes(78,345,463,260,5,[0,1,2,3,4,5,6,7,8,9,10]);
series([0,...data.daily.map(d=>d.wip)],78,345,463,260,5,teal);
series([0,...data.daily.map(d=>d.blocked)],78,345,463,260,5,orange);
text('Active stories',78,622,10,'F2');text('Working day',485,313,10);
line(80,285,102,285,teal,3);text('WIP',110,281,10);line(210,285,232,285,orange,3);text('Blocked / waiting',240,281,10);
para('WIP days 1-10: 3, 3, 4, 4, 4, 3, 3, 2, 1, 0. Blocked counts: 0, 1, 1, 0, 0, 0, 0, 1, 0, 0. C accumulated 2 DBA-blocked story-days and 1 reviewer-wait story-day. Total explicit waiting = 3 story-days.');
end();
heading('5(d) Sprint 2 process improvement');
sub('Observed inefficiency');
para('C spent three recorded story-days waiting for approval or review and took ten days to finish. The single senior reviewer caused a full day of waiting. D also returned to development after warehouse terminology feedback. E never started and its 3 points carry over.');
sub('Concrete change');
para('Before Sprint 2, schedule a 15-minute DBA schema review and confirm warehouse status terms in the first stakeholder slot. Assign a primary and backup reviewer to C and set a one-working-day review target. The Scrum Master checks the review queue daily and escalates items older than one day.');
sub('Validation in Sprint 2');
para('Record review wait and blocked days per story, compare with the Sprint 1 baseline of 3 waiting story-days, and review the trend at the retrospective. Track completed points and carryover separately. The 21 SP result is a first observation, so capacity planning should remain conservative while the payment sandbox becomes available in week 4.');
sub('Retrospective and handoff');
para('Keep the daily blocker log and the mock-payment regression check. Change the approval and review handoff. Carry E into Sprint 2 backlog refinement with its original 3 points. Coordinate warehouse and finance clarification within the combined 90-minute weekly limit.');
para('Successfully completed. Evidence and metrics are generated from the same local simulation state.');
end();
let objs=[null,null],add=o=>{objs.push(o);return objs.length};
let f1=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'),f2=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');
let imIds=images.map(b=>add(Buffer.concat([Buffer.from(`<< /Type /XObject /Subtype /Image /Width 1200 /Height 420 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${b.length} >>\nstream\n`),b,Buffer.from('\nendstream')])));
let xobjects=imIds.map((id,i)=>'/Im'+(i+1)+' '+id+' 0 R').join(' ');
let ids=pages.map(p=>{let b=Buffer.from(p,'ascii');let c=add(Buffer.concat([Buffer.from(`<< /Length ${b.length} >>\nstream\n`),b,Buffer.from('\nendstream')]));return add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 842] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> /XObject << ${xobjects} >> >> /Contents ${c} 0 R >>`)});
objs[0]='<< /Type /Catalog /Pages 2 0 R >>';objs[1]=`<< /Type /Pages /Count ${ids.length} /Kids [${ids.map(i=>i+' 0 R').join(' ')}] >>`;
let chunks=[Buffer.from('%PDF-1.4\n')],offs=[0],len=chunks[0].length;
objs.forEach((o,i)=>{offs.push(len);let b=Buffer.concat([Buffer.from((i+1)+' 0 obj\n'),Buffer.isBuffer(o)?o:Buffer.from(o),Buffer.from('\nendobj\n')]);chunks.push(b);len+=b.length});
let tail='xref\n0 '+offs.length+'\n0000000000 65535 f \n'+offs.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<< /Size ${offs.length} /Root 1 0 R >>\nstartxref\n${len}\n%%EOF\n`;
fs.writeFileSync('outputs/Software-Engineering-Session-7.pdf',Buffer.concat([...chunks,Buffer.from(tail)]));
