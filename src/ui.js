'use strict';
(()=>{
 const $=k=>document.getElementById(k),m=civic(data),map=harbour();
 let s=m.initial(),page='map',spot='A2',fault=0,area='全部',review=false,selected=s.rows[0].num,status='全部',pending=null;
 const sites=data.spots.map(x=>m.at(x[0]));
 const btn=(label,a,key='',cls='',attrs='')=>'<button class="'+cls+'" data-action="'+a+'" data-key="'+key+'" '+attrs+'>'+label+'</button>';
 const pressed=flag=>'aria-pressed="'+flag+'"';
 const tagged=r=>'<span class="tag '+r.state+'">'+m.jobs[r.state]+'</span>';
 const tools=(title,n)=>'<h2><em>'+n+'</em>'+title+'</h2>';
 const cell=(label,value)=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>';
 function refresh(){
  $('now').textContent=m.stamp(s.now);
  $('when').innerHTML='<div class="bands">'+Array.from({length:5},(_,i)=>{
   const d=Math.floor(s.now/1440)+i;
   return '<div><strong>'+m.stamp(d*1440).slice(0,8)+'</strong><span>'+ (m.shifts(d).map(([a,b])=>m.h(a)+'–'+m.h(b)).join(' · ')||'休息')+'</span></div>';
  }).join('')+'</div><p>演练日历按分钟结算。时钟只在手动推进时变化，所有工单同步。</p>';
  $('tabs').innerHTML=btn('设施地图','map','','',pressed(page==='map'))+btn('办理记录 <span>'+s.rows.length+'</span>','records','','',pressed(page==='list'));
  $('title').textContent=page==='map'?'一处故障，一张工单':'看进度，也看时限';
  $('desc').textContent=page==='map'?'选择设施和问题，先核对有没有人报修过。':'蓝色按钮模拟窗口处理，深绿色按钮由报修人操作。';
  $('work').innerHTML=page==='map'?renderMap():renderRows();
 }
 function renderMap(){
  const site=m.at(spot),[text,n]=site.faults[fault],existing=m.match(s,spot,fault),deadline=m.due(s.now,n);
  const filtered=sites.filter(o=>area==='全部'||o.area===area);
  const plate=filtered.map(o=>{
   const flag=s.rows.some(r=>r.spot===o.code&&!m.closed(r));
   return btn(o.code,'site',o.code,'pin'+(flag?' flagged':''),pressed(o.code===spot)+' aria-label="'+o.code+' '+o.place+' '+o.type+(flag?' 有在办工单':'')+'" style="left:'+(o.x/6.5)+'%;top:'+(o.y/4.6)+'%"');
  }).join('');
  const list='<div class="alt"><label for="asset">按名称查找</label><select id="asset">'+filtered.map(o=>'<option value="'+o.code+'" '+(o.code===spot?'selected':'')+'>'+o.code+'　'+o.place+' · '+o.type+'</option>').join('')+'</select></div>';
  const terrain='<article class="card terrain"><div class="maphead">'+tools('选择设施','01')+'<div class="filters">'+['全部',...data.districts].map(t=>btn(t,'area',t,'pill',pressed(area===t))).join('')+'</div></div><div class="mapbox">'+map+plate+'</div><div class="mapfoot"><div class="legend"><i></i>已选<i></i>可选<i></i>有在办</div>'+list+'</div></article>';
  let right='<article class="card choice" id="panel" tabindex="-1">'+tools(review?'核对后提交':'说明问题','02')+'<div class="site"><span>'+spot+'</span><div><h3>'+site.place+' · '+site.type+'</h3><p>'+site.area+'片区　/　公共设施</p></div></div>';
  if(!review){
   right+='<div class="label">遇到什么问题？<small>单选</small></div><div class="choices">'+site.faults.map(([label,time],i)=>btn('<b></b><span>'+label+'</span><small>'+time+' 工作分钟</small>','fault',i,'option',pressed(i===fault))).join('')+'</div>';
  }else{
   right+='<dl class="facts">'+cell('报修问题',text)+cell('时限',n+' 工作分钟')+cell('重复检查','没有相同在办工单')+'</dl>';
  }
  if(existing)right+='<div class="duplicate"><strong>已有相同报修 · '+existing.num+'</strong><p>'+m.jobs[existing.state]+'，可以直接跟进进度，无需再提交。</p></div>'+btn('查看已有工单','open',existing.num,'primary wide');
  else{
   right+='<div class="due"><small>若现在提交，预计派单截止</small><strong>'+m.stamp(deadline)+'</strong><p>只计工作时段，补件暂停。派单后停止计时。</p></div>';
   if(review)right+='<div class="end">'+btn('返回修改','back')+btn('确认提交报修','post','','primary grow')+'</div>';
   else right+=btn('核对报修信息　→','review','','primary wide');
  }
  return '<section class="layout map-view">'+terrain+right+'</article></section>';
 }
 function visible(){return s.rows.filter(r=>status==='全部'||(status==='已结束')===m.closed(r));}
 function renderRows(){
  const rows=visible(),r=rows.find(x=>x.num===selected)??rows[0];
  const left='<aside class="card log"><h2>本页工单 <small>'+rows.length+' 条</small></h2><div class="filters">'+['全部','办理中','已结束'].map(k=>btn(k,'group',k,'pill',pressed(status===k))).join('')+'</div><div class="entries">'+rows.map(y=>btn('<div>'+y.num+tagged(y)+'</div><strong>'+y.spot+' '+m.at(y.spot).place+'</strong><span>'+y.text+'</span>','select',y.num,'entry',pressed(y===r))).join('')+'</div></aside>';
  if(!r)return '<section class="layout rows-view">'+left+'<div class="card empty"><h2>这一栏暂无工单</h2>'+btn('查看全部工单','group','全部')+'</div></section>';
  selected=r.num;
  const c=m.clockOf(r,s.now),a=m.at(r.spot);
  let actions='';
  switch(r.state){
   case 'open':
    if(!r.lastSupply)actions+=btn('模拟要求补充','move','ask','desk');
    actions+=btn('模拟派单','move','assign','desk')+btn('撤回报修','cancel','','outline');break;
   case 'wait':actions+='<label>具体位置 <select id="supp"><option value="">请选择</option>'+data.supply.map(t=>'<option>'+t+'</option>').join('')+'</select></label>'+btn('补充位置','move','supply','primary')+btn('撤回报修','cancel','','outline');break;
   case 'sent':case 'redo':actions+=btn('模拟维修完成','move','finish','desk');break;
   case 'check':actions+=btn('申请返修','move','redo')+btn('确认办结','move','confirm','primary');break;
   default:actions+=btn('回到这处设施','reopen',r.spot,'primary');
  }
  const msg={open:r.lastSupply?'已收到具体位置，可以派单。':'窗口可以要求补充具体位置，或直接派单。',wait:'请选择问题所在的位置，补交后继续计时。',sent:'已派给模拟维修组，等待维修结果。',redo:'本次返修沿用原单号与派单记录。',check:'如同一问题仍存在，可以申请返修。',done:'报修已结束，再次出现同类问题可新建工单。',cancel:'已撤回并留存历史，可以重新报修。'}[r.state];
  const audit=r.steps.map(x=>'<li><time>'+m.stamp(x.t)+'</time><div><b>'+x.action+'</b><p>'+x.note+'</p></div></li>').reverse().join('');
  return '<section class="layout rows-view">'+left+'<article class="card detail" id="panel" tabindex="-1"><div class="line"><span class="mono">'+r.num+'</span>'+tagged(r)+'</div><h2>'+r.spot+' '+a.place+' · '+a.type+'</h2><p>'+r.text+(r.lastSupply?' · '+r.lastSupply:'')+'</p><div class="due '+(c.late?'late':'')+'"><span class="timebadge">'+c.label+'</span><small>'+(r.state==='cancel'?'派单时限已终止':'派单截止')+'</small><strong>'+(r.state==='cancel'?'—':c.limit===null?'补充后重算':m.stamp(c.limit))+'</strong><p>余 '+c.left+' / '+r.total+' 工作分钟　<span>暂停 '+c.paused+' 分钟</span>　<span>返修 '+r.cycles+' 次</span></p></div><div class="actions">'+actions+'</div><p class="tip">'+msg+'</p><div class="line trail"><h3>办理轨迹</h3>'+btn('导出轨迹 CSV','download')+'</div><ol>'+audit+'</ol></article></section>';
 }
 function ask(key){
  pending=key;
  $('askTitle').textContent=key==='reset'?'重置本页演练？':'撤回 '+selected+'？';
  $('askText').textContent=key==='reset'?'本页新建的工单和演练时间都会复原。':'该工单将保留在已结束列表中，无法继续派单。';
  $('ask').showModal();
 }
 function goTo(code){spot=code;fault=0;review=false;}
 function showRecord(num){page='list';selected=num;status='全部';review=false;}
 function run(a,k){
  let message='',focus=false;
  if(a==='reset'||a==='cancel'){ask(a);return;}
  if(a==='stay'){$('ask').close();pending=null;return;}
  if(a==='agree'){
   $('ask').close();
   if(pending==='reset'){s=m.initial();page='map';area='全部';goTo('A2');status='全部';selected=s.rows[0].num;message='已复原演练。';}
   if(pending==='cancel'){m.move(s,selected,'cancel',true);status='全部';message='已撤回 '+selected+'，历史保留。';}
   pending=null;
  }
  if(!['tick','next'].includes(a))$('timebox').open=false;
  switch(a){
   case 'tick':case 'next':m.advance(s,a==='tick'?Number(k):m.next(s.now)-s.now);message='时钟已推进至 '+m.stamp(s.now)+'。';break;
   case 'map':page='map';review=false;break;
   case 'records':page='list';status='全部';selected=s.rows[0].num;break;
   case 'area':area=k;if(k!=='全部'&&k!==m.at(spot).area)goTo(sites.find(o=>o.area===k).code);review=false;break;
   case 'site':goTo(k);break;
   case 'fault':fault=Number(k);break;
   case 'review':review=true;focus=true;break;
   case 'back':review=false;focus=true;break;
   case 'post':{const result=m.submit(s,spot,fault);showRecord(result.row.num);message=(result.created?'已在本页生成工单 ':'已存在相同工单 ')+selected;focus=true;break;}
   case 'open':showRecord(k);focus=true;break;
   case 'select':selected=k;focus=true;break;
   case 'group':status=k;break;
   case 'move':{
    const r=m.move(s,selected,k,$('supp')?.value);message=r.num+' · '+m.jobs[r.state];if(m.closed(r))status='全部';focus=true;break;
   }
   case 'reopen':{const r=m.find(s,selected);page='map';area='全部';goTo(r.spot);fault=r.fault;focus=true;break;}
   case 'download':{
    const link=document.createElement('a'),href=URL.createObjectURL(new Blob([m.csv(m.find(s,selected))],{type:'text/csv;charset=utf-8'}));
    link.href=href;link.download=selected+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(href),3000);message='已请求导出 '+selected+' 的轨迹。';break;
   }
  }
  const prev=document.activeElement,wasSelect=prev===$('asset'),keep=prev?.matches('button:focus-visible');
  const chosen=$('supp')?.value;
  $('notice').textContent=message;
  refresh();
  if(chosen&&$('supp')&&['tick','next','download'].includes(a))$('supp').value=chosen;
  if(focus&&$('panel')){$('panel').focus({preventScroll:true});if(matchMedia('(max-width:820px)').matches)$('panel').scrollIntoView({block:'start'});}
  else if(wasSelect&&$('asset'))$('asset').focus({preventScroll:true});
  else if(keep&&prev.dataset.action){
   [...document.querySelectorAll('[data-action]')].find(b=>b.dataset.action===prev.dataset.action&&b.dataset.key===prev.dataset.key)?.focus({preventScroll:true});
  }
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-action]');
  if(!b){if(!e.target.closest('#timebox'))$('timebox').open=false;return;}
  try{run(b.dataset.action,b.dataset.key);}catch(ex){$('notice').textContent=ex.message;$('timebox').open=false;}
 });
 document.addEventListener('change',e=>{if(e.target.id==='asset')run('site',e.target.value);});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')$('timebox').open=false;});
 refresh();
})();
