'use strict';
const $=id=>document.getElementById(id);
const paths={
 left:'M20 12H4m7-7-7 7 7 7',right:'M4 12h16m-7-7 7 7-7 7',
 photo:'M3 7h4l2-3h6l2 3h4q1 0 1 2v10q0 1-2 1H4q-2 0-2-2V9q0-2 1-2 M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 pause:'M8 5v14M16 5v14',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 audio:'M3 9v6h4l5 4V5L7 9H3 M16 9q3 3 0 6 M19 5q6 7 0 14',
 mute:'M3 9v6h4l5 4V5L7 9H3 M16 10l5 5m-5 0 5-5',
 brake:'M5 5q-6 7 0 14M19 5q6 7 0 14 M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M12 9v3m0 3v.2',
 gas:'M6 20l6-6 6 6M6 13l6-6 6 6M6 6l6-5 6 5'
};
function icon(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(k==='pause'?4:k==='left'||k==='right'?3.5:2)+'"><path d="'+paths[k]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));
const cities=[
 {name:'东京',en:'TOKYO',spot:'东京塔',area:'芝公园',side:-1,rule:'闪红灯前必须先完全停车，再让横向来车先行，确认安全后通过。',title:'闪红灯，停稳再走',url:'https://www.police.pref.kanagawa.jp/kotsu/english3/engf1004.html',
 sky:['#219bf6','#72dafa','#fff6c4'],tree:['#d8588c','#ff91b8','#ffbdd0','#ffe5e3'],signs:['ラーメン','本  屋','寿  司','東京','喫茶店'],route:[[22,142],[75,128],[63,87],[122,70],[174,87],[213,42]],river:[[148,-10],[157,41],[190,60],[230,112],[245,164]]},
 {name:'伦敦',en:'LONDON',spot:'大本钟',area:'威斯敏斯特',side:-1,rule:'红灯和黄灯同时亮起时仍须停车。等绿灯亮起、道路畅通再出发。',title:'红黄同亮，继续等',url:'https://www.gov.uk/guidance/the-highway-code/light-signals-controlling-traffic',
 sky:['#478edb','#84d6ef','#fff1b3'],tree:['#377052','#79a73a','#c3cf3a','#ffce58'],signs:['BAKERY','COFFEE','BOOKS','TEA','LONDON'],route:[[28,130],[70,112],[61,74],[110,61],[153,98],[208,94]],river:[[-8,150],[80,144],[134,153],[175,132],[179,78],[201,42],[248,32]]},
 {name:'纽约',en:'NEW YORK',spot:'帝国大厦',area:'曼哈顿',side:1,rule:'在纽约市，除非有标志明确允许，否则红灯时禁止转弯。本路口没有允许红灯右转的标志。',title:'红灯右转，看许可标志',url:'https://dmv.ny.gov/book/export/html/1571',
 sky:['#5266c3','#ffa18d','#ffdf90'],tree:['#ad4333','#f06b31','#ff9b37','#ffdb63'],signs:['PIZZA','DELI','DINER','5TH AVE','MARKET'],route:[[56,145],[87,113],[70,96],[111,55],[144,88],[194,38]],river:[[-5,132],[48,62],[135,-10]]},
 {name:'巴黎',en:'PARIS',spot:'埃菲尔铁塔',area:'塞纳河畔',side:1,rule:'闪黄灯提示危险，仍须遵守路口的优先权规则。本关设有让行标志，请让横向来车先走。',title:'闪黄灯，注意让行',url:'https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006842155',
 sky:['#5582e0','#ffb3bf','#ffe4ac'],tree:['#387074','#679944','#a7c84a','#ffe072'],signs:['CAFÉ','FLEURS','PARIS','PAIN','HÔTEL'],route:[[25,126],[62,102],[110,117],[139,72],[181,51],[219,71]],river:[[-5,30],[65,58],[121,67],[162,97],[191,122],[251,144]]},
 {name:'悉尼',en:'SYDNEY',spot:'悉尼歌剧院',area:'环形码头',side:-1,rule:'直行绿灯不代表可以右转。右转箭头为红色时须停车等待。本关等到右转绿箭头亮起再转弯。',title:'右转要看箭头灯',url:'https://www.nsw.gov.au/driving-boating-and-transport/driving-nsw/roads-safety-and-rules/stopping-giving-way-turning/traffic-lights',
 sky:['#068be1','#60e1fa','#fffcc6'],tree:['#086d66','#1aad76','#84d449','#e6f87c'],signs:['SURF','FERRY','COFFEE','PIER','FISH'],route:[[30,142],[76,126],[68,96],[116,83],[132,119],[203,92]],river:[[-4,52],[44,22],[101,50],[150,26],[178,61],[249,49]]}
];
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>(t=clamp(t,0,1),t*t*(3-2*t));
const stops=[92,246,400,554],lengthM=640;
let index=0,city=cities[0],g,dialog='',muted=false,records={};
try{records=JSON.parse(localStorage.getItem('wd-passport-1'))||{}}catch{}
/* ---------- 音效 ---------- */
let AC = null;
function ensureAudio() {
  if (muted) return;
  try {
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
  } catch (e) {}
}
function tone(f, dur, type, vol, slide) {
  if (muted || !AC) return;
  try {
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, AC.currentTime);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), AC.currentTime + dur);
    g.gain.setValueAtTime(vol || .05, AC.currentTime);
    g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + dur);
    o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + dur + .02);
  } catch (e) {}
}
function sfx(k) {
  if (muted) return; ensureAudio(); if (!AC) return;
  if (k === 'good') { tone(860, .11, 'triangle', .06); setTimeout(() => tone(1290, .16, 'triangle', .055), 80); }
  else if (k === 'bad') { tone(190, .26, 'sawtooth', .045, -80); }
  else if (k === 'city') { [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, .16, 'triangle', .04), i * 90)); }
  else if (k === 'win') { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, .22, 'triangle', .05), i * 110)); }
  else if (k === 'lose') { [440, 349, 262].forEach((f, i) => setTimeout(() => tone(f, .3, 'sine', .045), i * 150)); }
}
const held=new Set(),buttons=[...document.querySelectorAll('[data-key]')];
function release(){held.clear();buttons.forEach(b=>b.classList.remove('down'))}
function reset(i){
 index=i;city=cities[i];release();dialog='';$('shade').hidden=true;$('stage').querySelectorAll('[inert]').forEach(el=>el.inert=false);
 g={d:0,v:0,time:0,step:0,lane:0,x:0,steer:0,score:0,shots:0,log:[],started:false,flash:0,bump:0,msg:'',until:0,turn:0,turnAt:-100,
 events:stops.map((at,n)=>({at,n,clock:0,wait:0,stopped:false,photo:false,passed:false,report:false}))};
 $('name').textContent=city.name;$('city').ariaLabel=city.name+' · 点击切换城市';hud();drawMap();
}
function eventNow(){return g.events[g.step]}
function note(msg,type='good',seconds=2){g.msg=msg;g.until=g.time+seconds;$('toast').className=type}
function log(label,points,detail){
 g.log.push({label,points,detail});g.score=Math.max(0,g.score+points);
 note(label+'  '+(points>0?'+':'')+points,points<0?'bad':'good');sfx(points<0?'bad':'good');
 if(points<0)g.bump=.26;
}
function local(e){return e.n===1||e.n===3}
function signal(e){
 if(e.n===0)return 'green';
 if(e.n===2)return e.clock<7?'red':'green';
 if(index===0)return 'blinkRed';
 if(index===3)return 'blinkYellow';
 if(index===1&&e.clock>=5&&e.clock<7)return 'both';
 if(index===4)return e.clock<7?'arrowRed':'arrowGreen';
 return e.clock<7?'red':'green';
}
function crossing(e){return local(e)&&(index===0||index===3)&&e.clock<4.7}
function canPass(e){
 const s=signal(e);
 return s==='green'||s==='arrowGreen'||(s==='blinkRed'&&e.stopped&&!crossing(e))||(s==='blinkYellow'&&!crossing(e));
}
function violation(e){
 if(!e||e.photo)return false;
 return (e.n===0&&e.clock>1.2&&e.clock<5.7)||(e.n===2&&e.clock>2.3&&e.clock<5.9);
}
function target(){return g.events.find(violation)}
function snapshot(){
 if(dialog||!g.started)return;
 const e=target();
 g.flash=.16;
 if(e){e.photo=true;g.shots++;log(e.n===0?'拍到强行加塞':'拍到闯红灯',100,e.n===0?'前车突然切入，先减速留出距离。':'前车越线时信号仍是红灯。')}
 else if(g.time>(g.lastMiss??-2)+1){g.lastMiss=g.time;note('没有发现新的违章','info',1.2)}
}
function pass(e){
 e.passed=true;
 const ok=canPass(e),special=local(e);
 const why=special?city.rule:e.n===2?'红灯时请在停止线前等候，不跟随前车闯灯。':'绿灯也要确认前方畅通，留意突然并线的车辆。';
 let label=ok?(special?['停车让行','绿灯起步','合规右转','让行通过','箭头放行'][index]:'安全通过'):
 (special?['未停稳或未让行','信号未放行','红灯右转','未让横向车','违反箭头灯'][index]:'闯红灯');
 log('路口 '+(e.n+1)+' · '+label,ok?100:-100,why);
 if(special&&(index===2||index===4))g.turnAt=g.d;
 g.step++;
}
function drive(k,down){
 if(dialog)return;
 if(!down){held.delete(k);return}
 if(k==='gas'){if(!g.started){g.started=true;g.delay=g.time;sfx('city')}if(g.v===0)g.v=4;held.add(k);return}
 if(!g.started)return;
 if(k==='brake'){held.add(k);return}
 const dir=k==='left'?-1:1;
 const lane=g.lane+dir*city.side;
 if(lane<0||lane>1){note(lane<0?'请勿驶入对向车道':'已在最外侧车道','info',1);return}
 const e=eventNow();
 if(e&&e.at-g.d<32||g.events.some(v=>v.passed&&g.d-v.at<13)){note('路口附近请保持车道','info',1);return}
 if(g.events.some(violation)||e&&e.n===0&&e.clock<5.8){note(e&&e.n===0&&!e.clock?'邻车太近，请保持车道':'旁车正在切入，先减速','info',1);return}
 if(traffic().some(a=>!a.front&&Math.abs(a.offset-city.side*lane*3.4)<2.2&&a.z<14)){note('邻车太近，稍后再变道','info',1);return}
 g.lane=lane;tone(510,.08,'triangle',.05)
}
function tick(dt){
 if(dialog)return;
 g.time+=dt;g.bump=Math.max(0,g.bump-dt);g.flash=Math.max(0,g.flash-dt);
 if(!g.started)return;
 let e=eventNow(),dist=e?e.at-g.d:Infinity;
 const brake=held.has('brake'),gas=held.has('gas');
 g.v=clamp(g.v+dt*(brake?-10:gas?6.8:0),0,13);
 if(brake&&g.v<.45)g.v=0;
 g.x=mix(g.x,g.lane,1-Math.exp(-dt*4.3));g.steer=(g.lane-g.x)*city.side;
 g.turn=Math.sin(Math.PI*clamp((g.d-g.turnAt)/24,0,1));
 for(const a of g.events){
   if(a.at-g.d<=(a.n===0?68:48)){
     if(!a.clock){a.start=g.d;a.origin=g.lane}
     a.clock+=dt;
   }
   if((a.n===0||a.n===2)&&a.clock>=6&&!a.report){
     a.report=true;if(!a.photo)g.log.push({label:a.n===0?'漏拍 · 强行加塞':'漏拍 · 闯红灯',points:0,detail:'出现黄色取景框时按 C 或点抓拍。'});
   }
 }
 if(e&&dist<=13&&g.v===0)e.stopped=true
 if(e&&e.n===0&&e.clock>1.25&&e.clock<3.7&&brake&&g.v>0&&!e.yielded){e.yielded=true;log('主动减速礼让',50,'遇到强行并线，保持距离。')}
 g.d+=g.v*dt;
 if(e&&g.d>=e.at)pass(e);
 if(g.d>=lengthM){g.d=lengthM;g.v=0;hud();drawMap();finish()}
}
function instruction(){
 let e=eventNow();
 if(!g.started)return ['start','踩下油门出发 <small>↑ / W</small>'];
 if(!e)return ['go','终点 · '+Math.ceil(lengthM-g.d)+' m'];
 let d=Math.ceil(e.at-g.d),s=signal(e),m='<small>'+d+' m</small>';
 if(e.n===0&&e.clock>1.2&&e.clock<5.7)return ['warn',e.photo?'前车切入 · 保持车距':'前车加塞 · 减速后抓拍'];
 if(e.n===2&&violation(e))return ['stop','红灯停车 · 抓拍闯灯车 '+m];
 if(d>48)return ['',(local(e)&&(index===2||index===4)?'↱ 前方右转':'↑ 前方直行')+' '+m];
 if(!canPass(e)){
   let msg=s==='blinkRed'?(e.stopped?'等待横向车通过':d>13&&g.v===0?'缓行至线前 13 m 内停车':'闪红 · 完全停车'):
     s==='blinkYellow'?'闪黄 · 让横向车先行':s==='both'?'红黄同亮 · 继续等':s==='arrowRed'?'右转红箭头 · 停车':local(e)&&index===2?'无许可标志 · 禁止红灯右转':'红灯 · 停车';
   return [s==='blinkYellow'?'warn':'stop',msg+' '+m];
 }
 return ['go',(s==='blinkRed'||s==='blinkYellow'?'确认安全后通行':local(e)&&(index===2||index===4)?'↱ 右转放行':'↑ 绿灯直行')+' '+m];
}
function hud(){
 let [k,t]=instruction();
 const e=eventNow();
 if(g.started&&g.v===0&&!held.has('brake')&&(!e||canPass(e)||e.at-g.d>48))t='踩油门继续 · '+(e?Math.ceil(e.at-g.d):Math.ceil(lengthM-g.d))+' m';
 if(g.started&&e&&e.at-g.d<=48){
   let s=signal(e),stop=s==='red'||s==='both'||s==='blinkRed',warn=s==='both'||s==='blinkYellow';
   const lamp=(on,c)=>'<i style="background:'+(on?c:'#4e6071')+'"></i>';
   t='<span class="lights">'+lamp(stop,'#ff5145')+lamp(warn,'#ffcb35')+lamp(!stop&&!warn,'#33ef9b')+(s.startsWith('arrow')?'<b style="color:'+(s==='arrowRed'?'#ff5145':'#33ef9b')+'">→</b>':'')+'</span>'+t;
 }
 if(g.lastTip!==t){$('tip').innerHTML=t;g.lastTip=t}$('tip').className=k;
 $('leg').textContent=(city.side<0?'靠左':'靠右')+' · '+Math.ceil(lengthM-g.d)+' m';
 $('points').textContent=g.score;$('count').textContent=g.shots+'/2';
 $('snap').classList.toggle('live',!!target());$('toast').textContent=g.until>g.time?g.msg:'';
 buttons.forEach(b=>b.classList.toggle('down',held.has(b.dataset.key)));
}
function finish(){
 const faults=g.log.filter(x=>x.points<0).length;
 const r=records[index]||{};records[index]={best:Math.max(g.score,r.best||0),stamp:!faults||!!r.stamp};
 try{localStorage.setItem('wd-passport-1',JSON.stringify(records))}catch{}
 sfx(faults?'lose':'win');openPanel('done')
}
function review(){return '<ul>'+g.log.map(x=>'<li class="'+(x.points<0?'fail':x.points>0?'success':'')+'">'+x.label+' '+(x.points>0?'+':'')+x.points+(x.points<0?'<br>'+x.detail:'')+'</li>').join('')+'</ul>'}
function openPanel(which){
 release();dialog=which;
 const done=which==='done',pick=which==='cities',history=which==='log';
 const faults=g.log.filter(x=>x.points<0).length;
 let html='<header>环球小司机　/　WORLD DRIVE '+(done?'':'<button data-act="close" aria-label="关闭">×</button>')+'</header>';
 const title=pick?'选择城市':done?(faults?'抵达'+city.name+' · 再练一次':'零违章！获得'+city.name+'印章'):history?'行车记录':which==='help'?'游客驾驶指南':'暂停驾驶';
 html+='<h1 id="heading">'+title+'</h1>';
 if(pick){
   html+=cities.map((c,i)=>'<button class="pick '+(i===index?'selected':'')+'" data-city="'+i+'"><canvas width="160" height="110"></canvas><span><strong>'+c.name+' · '+c.spot+'</strong><small>'+(c.side<0?'靠左':'靠右')+' · '+c.title+'</small></span><em>'+(records[i]?.stamp?'★ ':'')+(records[i]?.best??'›')+'</em></button>').join('')+'<p>选城后从起点出发。四个路口零违章，即可收集城市印章。</p><a href="classic/index.html">旧版 · 中国城市通勤</a>';
 }else{
   if(history||done)html+='<p class="note">'+g.score+' 分　·　违章 '+faults+' 次　·　抓拍 '+g.shots+'/2</p>'+(g.log.length?review():'<p>通过路口或拍到违章后，记录会出现在这里。</p>');
   html+='<h2>'+city.name+' · '+city.area+'　'+(city.side<0?'靠左行驶':'靠右行驶')+'</h2><p>'+city.rule+' <a href="'+city.url+'" target="_blank" rel="noopener">当地规则 ↗</a></p>';
   if(which==='help')html+='<p><b>↑ / W</b> 加速，松开后定速。按住 <b>↓ / S / 空格</b> 刹车，停稳后再踩油门。<b>← → / A D</b> 在同向两车道间切换，路口按路线自动转向。</p><p>距路口 48 米会显示信号提示。闪红灯请在距停止线 13 米内停稳。先顾好自己的车，再点相机或按 <b>C</b> 抓拍黄色框内的加塞和闯灯车。</p><p>安全通过、有效抓拍各得 100 分，主动减速避让加塞得 50 分，违规扣 100 分，最低 0 分。按 P 暂停，M 切换声音。</p><p>抓拍仅为游戏操作，不调用相机。真实驾驶请专心看路，切勿操作手机。路线和地图为游戏示意，距离、车速及信号时长经过简化。实际驾驶请遵循现场标志和法规。</p>';
   html+='<div class="actions"><button data-act="cities">选城市</button><button data-act="restart">重新开始</button><button class="primary" data-act="'+(done?'next':'close')+'">'+(done?'下一城 →':'继续')+'</button></div>';
 }
 $('stage').querySelectorAll(':scope > button,:scope > div:not(#shade)').forEach(el=>el.inert=true);$('panel').innerHTML=html;$('shade').hidden=false;$('panel').scrollTop=0;
 if(pick)document.querySelectorAll('.pick canvas').forEach((el,i)=>preview(el,i));
 $('panel').querySelector('button').focus({preventScroll:true})
}
function closePanel(){if(dialog==='done')return;dialog='';$('shade').hidden=true;$('stage').querySelectorAll('[inert]').forEach(el=>el.inert=false);release()}
$('panel').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.city!==undefined)return reset(+b.dataset.city);
 const a=b.dataset.act;if(a==='restart'||a==='next')reset(a==='next'?(index+1)%5:index);
 else if(a==='cities')openPanel('cities');else if(g.d>=lengthM)openPanel('done');else closePanel()
};
function pause(){if(!dialog)openPanel('pause');else if(g.d>=lengthM)openPanel('done');else closePanel()}
$('city').onclick=()=>openPanel('cities');$('score').onclick=()=>openPanel('log');$('help').onclick=()=>openPanel('help');$('pause').onclick=pause;
$('audio').innerHTML=icon('audio');$('audio').onclick=()=>{muted=!muted;$('audio').innerHTML=icon(muted?'mute':'audio');if(!muted)sfx('good')};
$('tip').onclick=()=>{if(!g.started||g.v===0&&$('tip').textContent.includes('踩油门继续')){drive('gas',true);drive('gas',false);g.v=8}else openPanel('help')};
$('snap').onclick=snapshot;
for(const b of buttons){
 const key=b.dataset.key;
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);drive(key,true)};
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>drive(key,false);
 b.oncontextmenu=e=>e.preventDefault()
}
const keys={arrowup:'gas',w:'gas',arrowdown:'brake',s:'brake',' ':'brake',arrowleft:'left',a:'left',arrowright:'right',d:'right'};
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 const k=e.key.toLowerCase();
 if(k==='p'||k==='escape'){if(!e.repeat)pause();return}
 if(dialog)return;
 if(keys[k]){e.preventDefault();if(!e.repeat)drive(keys[k],true)}
 else if(!e.repeat){if(k==='c')snapshot();if(k==='m')$('audio').click();if(k==='?')openPanel('help')}
});
window.addEventListener('keyup',e=>drive(keys[e.key.toLowerCase()],false));
window.addEventListener('blur',()=>{release();if(g?.started&&!dialog)openPanel('pause')});
