'use strict';
// Only completed runs count. Replaying, pausing, or leaving a run never saves it.
const honorKey='nightRun.honors.v1',limit=10;
const countOf=n=>Number.isSafeInteger(n)&&n>=0?n:0;
let volatileScores=false;
function loadHonors(){
 let obj;
 try{obj=JSON.parse(localStorage.getItem(honorKey))}catch{}
 function rows(list){
   return Array.isArray(list)?list.filter(r=>r&&countOf(r.score)&&countOf(r.id)&&
     Number.isInteger(r.city)&&cities[r.city]&&countOf(r.stamp)&&r.stamp<=8640000000000000)
     .slice(0,limit).map(r=>({...r,metres:countOf(r.metres),gain:countOf(r.gain)})):[]
 }
 const top=rows(obj?.top).sort((a,b)=>b.score-a.score||a.id-b.id);
 const records=rows(obj?.records);
 const streak=countOf(obj?.streak);
 return {top,records,streak,longest:Math.max(streak,countOf(obj?.longest)),
   runs:Math.max(countOf(obj?.runs),...top.map(r=>r.id))}
}
let honors=loadHonors();
best=Math.max(countOf(best),honors.top[0]?.score||0);
function recordFinish(){
 if(g.runID)return;
 const row={id:++honors.runs,score:g.score,city:index,metres:metres(),stamp:Date.now(),gain:Math.max(0,g.score-best)};
 g.runID=row.id;g.gain=row.gain;g.newBest=row.gain>0;
 honors.top.push(row);
 honors.top.sort((a,b)=>b.score-a.score||a.id-b.id);
 honors.top.length=Math.min(limit,honors.top.length);
 g.rank=honors.top.indexOf(row)+1;
 if(g.newBest){
   honors.streak++;
   honors.longest=Math.max(honors.longest,honors.streak);
   honors.records.unshift(row);honors.records.length=Math.min(limit,honors.records.length);
   best=g.score;save('flightBest',best)
 }else honors.streak=0;
 try{localStorage.setItem(honorKey,JSON.stringify(honors));volatileScores=false}
 catch{volatileScores=true}
}
function showBoard(history=false){
 dialog='board';$('top').inert=$('title').inert=true;
 const rows=history?honors.records:honors.top;
 const entries=rows.map((row,n)=>{
   const d=new Date(row.stamp),pad=v=>String(v).padStart(2,'0');
   const stamp=pad(d.getMonth()+1)+'/'+pad(d.getDate())+' '+pad(d.getHours())+':'+pad(d.getMinutes());
   const here=g.runID===row.id;
   return '<li class="'+(here?'current':'')+'"><span class="place">'+(history?'↗':pad(n+1))+'</span>'+
    '<div>'+cities[row.city].name+(here?' <em>本局</em>':'')+'<small>'+stamp+'</small></div>'+
    '<div class="num">'+row.score+'<small>'+(history?'+'+row.gain+' 分':row.metres+' 米')+'</small></div></li>'
 }).join('');
 $('panel').className='board';
 $('panel').innerHTML='<header>SKY RUN　/　'+(volatileScores?'本次会话':'本机成绩')+'<button data-action="back" aria-label="返回">×</button></header>'+
  '<h1 id="heading">排行榜</h1><div class="peaks"><div>最高分<b>'+best+'</b></div><div>连续破纪录<b>'+honors.streak+' 局</b></div><div>最长连续<b>'+honors.longest+' 局</b></div></div>'+
  '<div class="segments"><button data-action="board" aria-pressed="'+!history+'">本机前十</button><button data-action="history" aria-pressed="'+history+'">破纪录历程</button></div>'+
  (entries?'<ol class="scores">'+entries+'</ol>':'<p class="empty">'+(history?'超越最高分，就能点亮第一条纪录。':'跑完第一局，留下你的成绩。')+'</p>')+
  '<small class="footnote">'+(volatileScores?'浏览器未允许保存，关闭后本次成绩会丢失。':history?'最近 10 次突破。平分或低于最高分会中断连续纪录。':'仅记录当前浏览器的成绩，同分时先达到的排在前面。')+'</small>'+
  '<div class="actions"><button data-action="back">'+(cover?'返回首页':'返回结算')+'</button><button class="primary" data-action="start">'+(cover?'飞跃开跑':'再跑一次')+'</button></div>';
 $('panel').scrollTop=0;$('shade').hidden=false
}
function closeBoard(){
 if(!cover){panel('over');return}
 $('shade').hidden=true;dialog='';$('top').inert=$('title').inert=false
}
$('ranks').onclick=()=>showBoard();

// Keep four seconds of poses, not pixels. Traffic is reconstructed from the same
// immutable road geometry and car spawn parameters used by the live renderer.
const bufferSeconds=4, samples=Array.from({length:124},()=>({}));
const coordinates=['x','d','v','steer','turn','lift','land','surge','turbo'];
const discrete=['legs','blink','score','charge','events','cars','opposite','bonusUntil','toast','recordUntil','flight'];
let head=0,stored=0,reel=null;
const sampleAt=i=>samples[(head-stored+i+samples.length)%samples.length];
function clearReel(){
 // Release prior road and vehicle references even after a short restart.
 for(let i=0;i<samples.length;i++){
   const f=samples[i];f.cars=f.opposite=f.events=f.flight=null
 }
 reel=null;head=stored=0;
 $('replay').hidden=true;$('stage').classList.remove('replaying')
}
function rememberFrame(force=false){
 const prev=stored?sampleAt(stored-1):null;
 if(!force&&prev&&g.time-prev.time<1/30-1e-6&&index===prev.index)return;
 const frame=samples[head];
 frame.time=g.time;frame.index=index;
 for(const k of coordinates)frame[k]=g[k];
 for(const k of discrete)frame[k]=g[k];
 head=(head+1)%samples.length;stored=Math.min(samples.length,stored+1);
 while(stored>2&&sampleAt(1).time<g.time-bufferSeconds)stored--
}
function startReplay(){
 if(reel||!g.over)return;
 if(stored<2){panel('over');return}
 const end=sampleAt(stored-1).time,start=Math.max(sampleAt(0).time,end-bufferSeconds);
 reel={start,end,clock:start,cursor:0,hold:0,final:g,city:index};
 g={over:true,started:true,bump:0,flash:0};
 dialog='';$('shade').hidden=true;$('top').inert=true;
 $('stage').classList.add('replaying');$('replay').hidden=false;
 wheelAngle=wheelSpeed=0;
 seekReel(start);hud();drawMap()
}
function seekReel(clock){
 const r=reel;
 r.clock=clamp(clock,r.start,r.end);
 while(r.cursor<stored-1&&sampleAt(r.cursor+1).time<=r.clock)r.cursor++;
 while(r.cursor>0&&sampleAt(r.cursor).time>r.clock)r.cursor--;
 const a=sampleAt(r.cursor),b=sampleAt(Math.min(r.cursor+1,stored-1));
 const t=a.index===b.index&&b.time>a.time?(r.clock-a.time)/(b.time-a.time):0;
 if(index!==a.index){index=a.index;city=cities[index];writeLabel('name',city.name)}
 for(const k of coordinates)g[k]=mix(a[k],b[k],t);
 for(const k of discrete)g[k]=a[k];
 g.time=r.clock
}
function replayLabels(){
 const left=Math.max(0,reel.end-reel.clock);
 writeLabel('pace',left<=.8?'慢动作  ×0.5':'原速  ×1');
 writeLabel('timeLeft','−'+left.toFixed(1)+' s');
 $('playhead').style.transform='scaleX('+ (1-left/Math.max(.001,reel.end-reel.start))+')'
}
function advanceReplay(dt){
 if(reel.clock>=reel.end){
   reel.hold+=dt;
   if(reel.hold>=.18)finishReplay();
   return
 }
 seekReel(reel.clock+dt*(reel.end-reel.clock<=.8?.5:1))
}
function restoreFinish(){
 index=reel.city;city=cities[index];g=reel.final;reel=null;
 writeLabel('name',city.name);$('stage').classList.remove('replaying');$('replay').hidden=true
}
function finishReplay(){
 if(!reel)return;
 restoreFinish();hud();drawMap();panel('over')
}
$('skip').onclick=finishReplay;
$('raceAgain').onclick=()=>{if(reel){restoreFinish();launch()}};
