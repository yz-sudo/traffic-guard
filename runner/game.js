'use strict';
const $=id=>document.getElementById(id);
const mobileGPU=matchMedia('(pointer:coarse)').matches||Math.min(innerWidth,innerHeight)<600;
const paths={
 cup:'M6 3h12v5a6 6 0 0 1-12 0ZM6 5H2q0 6 5 6m11-6h4q0 6-5 6M12 14v6M7 21h10',
 rewind:'M4 10a8 8 0 1 1 1 7M4 4v6h6 M12 8v5l3 2',
 mail:'M2 5h20v14H2zM3 6l9 7 9-7',
 album:'M6 3h15v15H6zM3 7v14h14 M7 16l5-6 3 3 2-2 4 4 M16 7h.2',
 left:'M20 12H4m7-7-7 7 7 7',right:'M4 12h16m-7-7 7 7-7 7',
 photo:'M3 7h4l2-3h6l2 3h4q1 0 1 2v10q0 1-2 1H4q-2 0-2-2V9q0-2 1-2 M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 pause:'M8 5v14M16 5v14',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 audio:'M3 9v6h4l5 4V5L7 9H3 M16 9q3 3 0 6 M19 5q6 7 0 14',
 mute:'M3 9v6h4l5 4V5L7 9H3 M16 10l5 5m-5 0 5-5',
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
const routes=[
 ['20:24','樱雨电车街','花店的毕业照','书店的旧请柬','毕业那天，我把最后一枝樱花夹进了书里。今天打开它，花瓣落在你的请柬上。','小春'],
 ['19:06','雨巷钟声','剧院的入场券','钟楼下的约定','我们在雨棚下分吃了一块柠檬蛋糕。开场铃响了三遍，才舍得走进去。','艾拉'],
 ['21:52','霓虹第五大道','琴行的曲谱','天台的演出单','最后一首曲子刚好和夕阳一起落下。楼下等红灯的出租车都按响了喇叭。','诺亚'],
 ['20:17','河岸晚风','面包房的配方','桥边的手绘地图','我沿着你画的地图找到了那家面包房。推门的那一刻，黄油香和小时候一模一样。','卡米尔'],
 ['20:38','海湾来信','码头的船票','歌剧院的座位卡','爸爸赶上了最后一班渡轮。我在舞台上看见他穿着白衬衣，坐在第三排。','米娅']
];
let cover=true,index=0,city=cities[0],g,dialog='',muted=false;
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
let motor=null;
function soundscape(){

 if(!AC||AC.state!=='running')return;
 if(!motor){
  const master=AC.createGain(),low=AC.createOscillator(),high=AC.createOscillator(),mixHigh=AC.createGain();
  low.type='sine';high.type='triangle';mixHigh.gain.value=.2;master.gain.value=0;
  low.connect(master);high.connect(mixHigh);mixHigh.connect(master);master.connect(AC.destination);
  low.start();high.start();motor={master,low,high}
 }
 const t=AC.currentTime,rpm=32+g.v*2.45+g.surge*24+g.lift*6;
 motor.low.frequency.setTargetAtTime(rpm,t,.14);motor.high.frequency.setTargetAtTime(rpm*2.03,t,.16);
 motor.master.gain.setTargetAtTime((!muted&&g.started&&!g.over&&!dialog) ? .009+g.v*.00063 : 0,t,.08)
}

// Two same-direction lanes. Screen left/right stay consistent in every city.
const START_SPEED=24, CRUISE_LIMIT=36, TURBO_ADD=7, TURBO_TIME=4, TARGET=5;
const local=e=>!!e.dir,signal=()=>'green';
const inBend=()=>g.events.find(e=>e.dir&&g.d>=e.at&&g.d<e.at+24);
const laneFor=side=>side===city.side?1:0;
const metres=()=>Math.floor(g.legs*lengthM+g.d);
const read=(key)=>{try{return Number(localStorage.getItem('nightRun.'+key))||0}catch{return 0}};
function save(key,value){try{localStorage.setItem('nightRun.'+key,value)}catch{}}
let best=read('flightBest'),finishID=read('finish');
const finishes=['琥珀','月蓝','绯红','鎏金'];
function applyFinish(){
 $('rig').dataset.finish=String(finishID);
 $('finishPick').textContent='方向盘 · '+finishes[finishID]
}
$('finishPick').onclick=()=>{finishID=(finishID+1)%4;applyFinish();save('finish',finishID)};
applyFinish();

function enterCity(i){
 index=i;city=cities[i];
 planRoad();g.lane=g.x=laneFor(g.side);g.steer=g.turn=g.blink=g.lateral=0;g.lock=null;
 $('name').textContent=city.name;
 $('place').textContent='0'+(i+1)+' / 05　 ·　'+routes[i][1]+'　'+routes[i][0];
 $('where').innerHTML=city.name+' <small>'+city.en+'</small>';
 $('dots').innerHTML=cities.map((c,n)=>'<button aria-label="'+c.name+'" data-n="'+n+'" class="'+(n===i?'selected':'')+'"></button>').join('')
}
function reset(i){
 clearReel();$('title').inert=false;cancelTouches();wheelAngle=wheelSpeed=0;dialog='';$('shade').hidden=true;
 $('stage').classList.toggle('cover',cover);$('top').inert=false;
 g={time:0,d:0,v:0,side:1,started:false,bump:0,flash:0,score:0,passes:0,legs:0,bonus:0,extraDistance:0,charge:0,turbo:0,surge:0,boosts:0,close:0,toast:'',lock:null,flight:null,lift:0,land:0,queueJump:false,flown:0,lateral:0,over:false,bonusUntil:0,blinkUntil:0};
 enterCity(i);$('record').textContent='最高分  '+best;hud();drawMap()
}
function launch(){
 cover=false;reset(index);g.started=true;g.v=START_SPEED;rememberFrame();ensureAudio();
 $('rush').blur();tone(440,.15,'triangle',.045,190);hud()
}
function turn(side){
 if(cover||dialog||g.over||g.side===side)return;
 const car=g.cars.find(c=>!c.passed);
 if(car&&car.side===g.side&&Math.abs(g.x-car.lane)<.23&&car.at>g.d&&car.at-g.d<=g.v*.40)car.tight=true;
 g.side=side;g.lane=laneFor(side);g.blink=side;g.blinkUntil=g.time+.36;
 swoosh(840,270,.14,.045,side*.6)
}
function crash(){
 if(g.over||cover||dialog)return;
 rememberFrame(true);recordFinish();
 g.over=true;g.v=0;g.bump=.29;buzz([45,45,70]);swoosh(1250,90,.35,.22);g.flash=.07;
 cancelTouches();tone(140,.36,'sawtooth',.05,-90);hud();soundscape()
}
function passCar(car){
 car.passed=true;g.passes++;
 // Accept the next swipe immediately, but clear the car before crossing back.
 g.lock=car.flown?null:car;
 const hot=g.turbo>0;
 const value=(car.flown?(car.pair?150:100):car.tight?75:25)*(hot?2:1);
 if(car.flown)g.flown++;else if(car.tight)g.close++;
 swoosh(1460,180,.28,car.flown?.085:.13,car.flown?0:car.side*.76);
 if(car.flown||car.tight)buzz(10);
 g.bonus+=value;g.score+=value;
 g.toast=(car.flown?(car.pair?'飞越双车':'飞跃') :car.tight?'极限闪避':'超车')+'  +'+value;
 g.bonusUntil=g.time+.44;
 if(!hot)g.charge++;
 if(g.charge===TARGET){
   g.charge=0;g.turbo=TURBO_TIME;g.boosts++;buzz([12,30,28]);swoosh(260,3400,.56,.15);
   g.toast='双倍冲刺  +'+value;g.bonusUntil=g.time+.76;
   tone(260,.47,'triangle',.10,870);
   tone(523,.40,'sine',.045,1045)
 }else{
   tone(hot?1175:[440,554,659,880][g.charge-1],.17,'triangle',.06,96);
   if(car.tight)tone(1320,.24,'sine',.04,440)
 }
}
function tick(dt){
 if(dialog)return;
 if(reel){advanceReplay(dt);return}
 g.time+=dt;
 if(cover)return;
 g.bump=Math.max(0,g.bump-dt);g.flash=Math.max(0,g.flash-dt);
 if(g.over){if(!g.bump)startReplay();return}
 const bend=inBend();
 const cruise=Math.min(CRUISE_LIMIT,START_SPEED+metres()/75);
 const easing=bend||g.events.some(e=>e.dir&&e.at-g.d<19&&e.at>g.d);
 const turbo=g.turbo>0;
 const speed=easing?17:cruise+(turbo?TURBO_ADD:0);
 g.v=mix(g.v,speed,1-Math.exp(-dt*5.4));
 g.surge=mix(g.surge,turbo&&!easing?1:0,1-Math.exp(-dt*6));
 if(g.lock&&depthOf(g.lock)<.45)g.lock=null;
 const target=g.lock?1-g.lock.lane:g.lane;
 // Exact damped spring. Continuous velocity avoids camera snaps on reversal.
 const omega=27, decay=Math.exp(-omega*dt), dist=g.x-target, t=g.lateral+omega*dist;
 g.x=clamp(target+(dist+t*dt)*decay,0,1);
 g.lateral=(g.lateral-omega*t*dt)*decay;
 g.steer=mix(g.steer,clamp(g.lateral*.087,-.84,.84)*city.side,1-Math.exp(-dt*22));
 if(g.time>=g.blinkUntil)g.blink=0;
 // Carry remaining boosted seconds through automatic turns.
 if(turbo){
   g.extraDistance+=g.v*dt;
   if(!easing)g.turbo=Math.max(0,g.turbo-dt)
 }
 g.d+=g.v*dt;
 suspension(dt);
 for(const e of g.events)e.passed=g.d>=e.at;
 g.turn=bend?bend.dir*Math.sin(Math.PI*clamp((g.d-bend.at)/24,0,1)):0;
 if(g.d>=lengthM){
   g.d-=lengthM;g.legs++;enterCity((index+1)%cities.length);
   g.banner=g.time+.94;sfx('city')
 }
 g.score=metres()+Math.floor(g.extraDistance)+g.bonus;
 const c=g.cars.find(c=>!c.passed);
 if(c&&g.d>=c.at){
   if(c.pair||Math.abs(g.x-c.lane)<(c.bus?.55:.51)){
     if(g.lift<(c.bus?3.35:1.65)){g.missed=c.pair;crash();return}
     c.flown=true
   }
   passCar(c)
 }
 if(best>0&&!g.personal&&g.score>best){
   g.personal=true;g.recordUntil=g.time+1.15;
   tone(1046,.24,'triangle',.045,520)
 }
 rememberFrame()
}
function writeLabel(id,value){
 const el=$(id),str=String(value);
 if(el.textContent!==str)el.textContent=str
}
function hud(){
 writeLabel('points',g.score);
 writeLabel('leg',metres()+' m');
 const hot=g.turbo>0;
 $('stage').classList.toggle('hot',hot&&(!g.over||!!reel));
 writeLabel('power',hot?'双倍 ×2':'冲刺 '+g.charge+'/'+TARGET);
 const fuel=$('fuel'),fill=Math.round((hot?g.turbo/TURBO_TIME:g.charge/TARGET)*100)+'%';
 if(fuel.style.getPropertyValue('--fill')!==fill)fuel.style.setProperty('--fill',fill);
 const air=g.flight?(g.flight.ramp?'跳台飞跃':'腾空')+'  '+g.lift.toFixed(1)+' m':'';
 const message=g.over&&!reel?'':g.time<g.recordUntil?'刷新纪录  ·  连破 '+(reel?honors.streak:honors.streak+1)+' 局':g.time<g.bonusUntil?g.toast:air||(g.time<g.banner?'驶入 '+city.name:'');
 $('toast').classList.toggle('airborne',!!air&&message===air);
 if($('toast').textContent!==message)$('toast').textContent=message;
 const next=g.over?null:g.cars.find(c=>!c.passed);
 const hint=travelHint(next);
 if($('tip').textContent!==hint)$('tip').textContent=hint;
 const cls=next?.pair||g.flight?'liftHint':'warn';
 if($('tip').className!==cls)$('tip').className=cls;
 if(reel)replayLabels()
}
function panel(kind){
 dialog=kind;cancelTouches();soundscape();$('top').inert=true;
 const done=kind==='over';
 const title=done?(g.newBest?(honors.streak>1?'连续 '+honors.streak+' 局破纪录！':'刷新纪录！'):g.missed?'上滑飞过双车！':'本局结束'):'暂停';
 const result=done?(g.rank?'本机第 '+g.rank+' 名':'未进前十')+'　·　'+(g.newBest?'突破 +'+g.gain+' 分':'再得 '+(best-g.score+1)+' 分破纪录'):'最高分 '+best;
 $('panel').className=done?'result':'';
 $('panel').innerHTML='<header>'+city.en+'　 /　 SKY RUN</header><h1 id="heading">'+title+'</h1>'+
 '<div class="summary"><b>'+g.score+' 分</b><span>行驶 '+metres()+' 米<br>通过 '+g.passes+' 组车流</span></div>'+
 '<p>飞跃 '+g.flown+' 次　冲刺 '+g.boosts+' 次　闪避 '+g.close+' 次<br>'+result+'</p>'+
 (done?'<div class="extras"><button data-action="board">'+icon('cup')+'排行榜</button><button data-action="watch">'+icon('rewind')+'重看回放</button></div>':'')+
 '<div class="actions"><button data-action="home">首页</button><button class="primary" data-action="play">'+(done?'再跑一次':'继续')+'</button></div>';
 $('shade').hidden=false;$('panel').scrollTop=0
}
function resume(){
 if(dialog==='over'){launch();return}
 if(dialog!=='pause')return;
 dialog='';$('shade').hidden=true;$('top').inert=false;ensureAudio()
}
function pause(){
 if(cover||g.over)return;
 if(!dialog)panel('pause');else resume()
}
function browse(delta){if(cover)reset((index+delta+cities.length)%cities.length)}
$('prev').onclick=()=>browse(-1);$('next').onclick=()=>browse(1);
$('dots').onclick=e=>{if(e.target.dataset.n!=null)reset(+e.target.dataset.n)};
$('where').onclick=()=>browse(1);
$('rush').onclick=launch;$('pause').onclick=pause;
$('audio').innerHTML=icon('audio');
$('audio').onclick=()=>{muted=!muted;save('mute',Number(muted));feedbackState();$('audio').innerHTML=icon(muted?'mute':'audio');if(!muted)ensureAudio();soundscape()};
$('panel').onclick=e=>{
 const act=e.target.closest('button')?.dataset.action;
 if(act==='home'){cover=true;reset(index)}
 else if(act==='start')launch()
 else if(act==='play')resume()
 else if(act==='watch')startReplay()
 else if(act==='board'||act==='history')showBoard(act==='history')
 else if(act==='back')closeBoard()
};
