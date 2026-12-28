'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),D=require('../input/bay.json'),m=require('../src/civic.js')(D);
const file=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const out=file('index.html');
assert.ok(out.includes(file('src/civic.js'))&&out.includes(file('src/ui.js')));
new Function(out.split('<script>')[1].split('</script>')[0]);
assert.ok(!/https?:\/\/(?!www.w3.org\/2000\/svg)|\bsrc=|fetch\s*\(|localStorage|XMLHttpRequest/.test(out));
const working=t=>{
 const day=Math.floor(t/1440),x=t%1440,w=(day+5)%7;
 if(day===1)return x>=540&&x<660;
 if(day===3||w===0||w===6)return false;
 return x>=540&&x<720||x>=780&&x<1020;
};
const manual=(start,n)=>{let t=start;while(n>0){if(working(t))n--;t++;}return t;};
let cases=0;
for(let d=0;d<15;d++)for(const a of [0,539,540,680,719,720,765,779,780,969,970,1019,1020,1420])for(const n of [0,1,50,90,120,180,240,420,860]){
 const start=d*1440+a,target=manual(start,n);
 assert.equal(m.due(start,n),target);
 assert.equal(m.used(start,target),n);
 if(n)assert.equal(m.used(start,target-1),n-1);
 cases++;
}
assert.equal(m.stamp(m.due(D.start,180)),'04/14 周二 09:10');
assert.equal(m.stamp(m.due(D.start,90)),'04/11 周六 09:40');
assert.equal(m.stamp(m.due(D.start,240)),'04/14 周二 10:10');
assert.equal(m.stamp(m.next(D.start)),'04/11 周六 09:00');
assert.equal(m.stamp(m.next(m.next(D.start))),'04/14 周二 09:00');
assert.equal(new Set(D.spots.map(x=>x[0])).size,12);
let combos=0;
for(const [code]of D.spots){
 const asset=m.at(code);assert.ok(asset.area&&asset.x>0&&asset.x<650&&asset.y>0&&asset.y<460);
 const s={now:D.start,rows:[]};
 for(const i of [0,1,2]){
  const a=m.submit(s,code,i),b=m.submit(s,code,i);
  assert.ok(a.created&&!b.created);
  assert.equal(a.row,b.row);assert.equal(a.row.limit,manual(s.now,asset.faults[i][1]));combos++;
 }
 assert.equal(s.rows.length,3);
}
const s=m.initial();
assert.equal(m.clockOf(s.rows[0],s.now).label,'派单逾期');
const r=m.submit(s,'A2',0).row,move=(event,x)=>m.move(s,r.num,event,x),clock=()=>m.clockOf(r,s.now);
assert.equal(r.num,'LJ-0002');
assert.throws(()=>move('cancel'));assert.throws(()=>move('confirm'));assert.throws(()=>move('supply','左侧边缘'));
m.advance(s,30);move('ask');assert.equal(clock().left,150);
assert.equal(clock().limit,null);
assert.throws(()=>move('supply','地址'));assert.throws(()=>move('assign'));
m.advance(s,90);assert.equal(clock().paused,20);
m.advance(s,m.next(s.now)-s.now);m.advance(s,30);
assert.equal(clock().paused,50);
move('supply','左侧边缘');assert.equal(m.stamp(r.limit),'04/14 周二 10:00');assert.equal(clock().left,150);
assert.throws(()=>move('ask'));
m.advance(s,r.limit-s.now);assert.equal(clock().label,'到达时限');move('assign');assert.equal(clock().label,'按时派单');
m.advance(s,66);assert.equal(clock().label,'按时派单');assert.throws(()=>move('cancel',true));
move('finish');move('redo');assert.equal(r.cycles,1);assert.equal(m.submit(s,'A2',0).created,false);move('finish');move('confirm');
assert.equal(r.steps.length,8);assert.equal(r.state,'done');assert.throws(()=>move('redo'));
assert.equal(m.csv(r).split('\r\n').length,9);
const n=m.submit(s,'A2',0);assert.ok(n.created);
m.move(s,n.row.num,'ask');m.advance(s,5);m.move(s,n.row.num,'cancel',true);assert.ok(m.closed(n.row));assert.equal(m.clockOf(n.row,s.now+360).paused,5);
assert.notEqual(m.submit(s,'A2',0).row.num,n.row.num);
const t=m.initial(),v=m.submit(t,'A2',0).row;
m.advance(t,v.limit+1-t.now);m.move(t,v.num,'ask');m.advance(t,1);m.move(t,v.num,'supply','正面靠上');m.move(t,v.num,'assign');assert.equal(m.clockOf(v,t.now).label,'逾期派单');
assert.throws(()=>m.advance(t,-1));assert.throws(()=>m.advance(t,365*1440));
assert.throws(()=>m.submit(t,'A9',1));assert.throws(()=>m.submit(t,'A2',-1));
console.log('PASS · '+cases+' 组工作分钟边界 · '+combos+' 处故障组合去重 · 8 步补件返修闭环 · 撤回、逾期、CSV 与离线入口');
