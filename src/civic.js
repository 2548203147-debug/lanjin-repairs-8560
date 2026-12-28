'use strict';
function civic(data) {
 const DAY=1440, base=Date.parse(data.epoch+'T00:00:00Z');
 const zero=n=>String(n).padStart(2,'0');
 const h=m=>zero(Math.floor(m%DAY/60))+':'+zero(m%60);
 function stamp(m){
  const d=new Date(base+m*60000);
  return zero(d.getUTCMonth()+1)+'/'+zero(d.getUTCDate())+' 周'+'日一二三四五六'[d.getUTCDay()]+' '+h(m);
 }
 function shifts(d){
  if(Object.hasOwn(data.exceptions,d))return data.exceptions[d];
  const w=new Date(base+d*86400000).getUTCDay();
  return w===6||w===0?[]:data.shifts;
 }
 function ranges(d){return shifts(d).map(([a,b])=>[d*DAY+a,d*DAY+b]);}
 function used(a,b){
  if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||a<0||a>b)throw Error('时钟顺序无效');
  let n=0;
  for(let d=Math.floor(a/DAY);d<=Math.floor(b/DAY);d++){
   for(const [l,r] of ranges(d))n+=Math.max(0,Math.min(r,b)-Math.max(l,a));
  }
  return n;
 }
 function due(t,n){
  if(!Number.isInteger(n)||n<0||!Number.isSafeInteger(t)||t<0)throw Error('时长无效');
  if(!n)return t;
  for(let d=Math.floor(t/DAY);;d++)for(const [l,r] of ranges(d)){
   const a=Math.max(t,l);
   if(a>=r)continue;
   if(n<=r-a)return a+n;
   n-=r-a;
  }
 }
 function next(t){
  for(let d=Math.floor(t/DAY);;d++)for(const [a] of ranges(d))if(a>t)return a;
 }
 function at(id){
  const site=data.spots.find(x=>x[0]===id);
  if(!site)throw Error('未知地点');
  const [code,place,i,x,y]=site;
  return {code,place,type:data.types[i].label,faults:data.types[i].faults,x,y,area:data.districts['ABC'.indexOf(code[0])]};
 }
 const jobs={open:'待受理',wait:'待补充',sent:'已派单',check:'待验收',redo:'返修中',done:'已办结',cancel:'已撤回'};
 const allowed={open:['ask','assign','cancel'],wait:['supply','cancel'],sent:['finish'],check:['confirm','redo'],redo:['finish'],done:[],cancel:[]};
 const names={ask:'要求补充',supply:'补充位置',assign:'派单',cancel:'撤回',finish:'提交验收',confirm:'确认办结',redo:'申请返修'};
 const target={ask:'wait',supply:'open',assign:'sent',cancel:'cancel',finish:'check',confirm:'done',redo:'redo'};
 const closed=row=>['done','cancel'].includes(row.state);
 function find(s,num){const row=s.rows.find(r=>r.num===num);if(!row)throw Error('找不到记录');return row;}
 function match(s,spot,fault){return s.rows.find(r=>r.spot===spot&&r.fault===fault&&!closed(r));}
 function submit(s,spot,fault){
  const info=at(spot);
  if(!Number.isInteger(fault)||!info.faults[fault])throw Error('未知问题');
  const existing=match(s,spot,fault);
  if(existing)return {created:false,row:existing};
  const [text,total]=info.faults[fault],num='LJ-'+String(s.rows.length+1).padStart(4,'0');
  const limit=due(s.now,total);
  const row={num,spot,fault,text,state:'open',total,limit,left:total,resume:s.now,dispatched:null,paused:0,pausedAt:null,cycles:0,steps:[{t:s.now,action:'提交报修',note:text+' · '+total+' 工作分钟'}]};
  s.rows.unshift(row);
  return {created:true,row};
 }
 function clockOf(r,t){
  const suspended=r.state==='wait';
  const point=r.dispatched??(r.state==='cancel'?r.steps.at(-1).t:t);
  const left=r.resume===null?r.left:Math.max(0,r.left-used(r.resume,point));
  const late=(!suspended||r.left===0)&&point>r.limit;
  return {left,late,limit:suspended&&r.left>0?null:r.limit,paused:r.paused+(suspended?used(r.pausedAt,t):0),label:r.state==='cancel'?'已撤回':r.dispatched!==null?(late?'逾期派单':'按时派单'):(late?'派单逾期':suspended?'暂停计时':left===0?'到达时限':'等待派单')};
 }
 function move(s,num,event,extra){
  const r=find(s,num);
  if(!allowed[r.state].includes(event))throw Error('该状态不允许这项操作');
  if(event==='cancel'&&extra!==true)throw Error('请先确认撤回');
  if(event==='supply'&&!data.supply.includes(extra))throw Error('请先选择具体位置');
  const c=clockOf(r,s.now);
  let note='';
  if(event==='ask'){
   if(r.lastSupply)throw Error('已补充位置');
   r.left=c.left;r.resume=null;r.pausedAt=s.now;note='请补充具体位置，余 '+c.left+' 工作分钟';
  }
  if(event==='supply'){
   r.lastSupply=extra;r.paused=c.paused;r.pausedAt=null;r.resume=s.now;
   if(r.left>0)r.limit=due(s.now,r.left);
   note=extra+' · 派单截止 '+stamp(r.limit);
  }
  if(event==='assign'){
   r.dispatched=s.now;r.left=c.left;r.resume=null;note=c.late?'逾期派单':'按时派单';
  }
  if(event==='cancel'){r.left=c.left;r.resume=null;r.paused=c.paused;r.pausedAt=null;note='本单终止';}
  if(event==='redo'){r.cycles++;note='同一问题仍存在 · 第 '+r.cycles+' 次返修';}
  r.state=target[event];r.steps.push({t:s.now,action:names[event],note});return r;
 }
 function advance(s,n){
  if(!Number.isSafeInteger(n)||n<=0||s.now+n>DAY*365)throw Error('演练时钟限一年，请重置');
  s.now+=n;return s.now;
 }
 function initial(){
  const s={now:data.seed.at,rows:[]};submit(s,data.seed.spot,data.seed.fault);s.now=data.start;return s;
 }
 function csv(r){
  const rows=[['单号','设施','问题','序号','虚拟时刻','操作','说明'],...r.steps.map((x,i)=>[r.num,r.spot,r.text,i+1,new Date(base+x.t*60000).toISOString().slice(0,16).replace('T',' '),x.action,x.note])];
  return '\ufeff'+rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
 }
 return {at,used,due,shifts,next,h,stamp,closed,find,match,jobs,submit,clockOf,move,advance,initial,csv};
}
if(typeof module!=='undefined')module.exports=civic;
