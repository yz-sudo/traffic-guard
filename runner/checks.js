let checks=0;
function ok(value,name){if(!value)throw Error(name+' in city '+index);checks++}
function runFor(n){for(let k=0;k<n;k++)tick(1/60)}
function point(type,x,y=.54){
 glass.dispatchEvent(new PointerEvent('pointer'+type,{clientX:x*innerWidth,clientY:y*innerHeight,pointerId:1,button:0,pointerType:'touch',cancelable:true}))
}
for(let i=0;i<5;i++){
 cover=true;reset(i);$('rush').click();
 ok(g.started&&!cover&&g.v===24&&g.cars.length>8,'start');
 point('down',.72);point('move',.58);
 ok(g.side===-1,'swipe left');
 point('move',.69);ok(g.side===1,'swipe back');point('cancel',.69);
 ok(!finger,'cancel');
 pause();runFor(100);ok(!g.d&&dialog==='pause','pause');resume();
 runFor(130);
 ok(reel&&g.over&&reel.final.score===42&&!dialog,'automatic replay');
 const finalRun=reel.final,total=honors.runs;
 const skipBox=$('skip').getBoundingClientRect(),againBox=$('raceAgain').getBoundingClientRect();
 ok(skipBox.right<againBox.left&&skipBox.height>=44&&againBox.height>=44,'replay tap areas');
 point('down',.2);jump();ok(!finger&&!g.flight,'locked controls');
 runFor(220);
 ok(g===finalRun&&dialog==='over'&&g.score===42,'crash');
 $('panel').querySelector('[data-action=watch]').click();runFor(22);
 ok(reel&&reel.clock>reel.start,'rewatch');
 $('skip').click();ok(!reel&&g===finalRun&&honors.runs===total,'no duplicate');
 $('panel').querySelector('[data-action=board]').click();
 ok(dialog==='board'&&$('panel').querySelector('.current'),'show ranking');
 $('panel').querySelector('[data-action=history]').click();
 ok($('panel').querySelectorAll('.scores li').length===1,'history');
 closeBoard();
 const previous=g.score;runFor(20);ok(g.score===previous&&best>=previous,'frozen score');
 $('panel').querySelector('[data-action=play]').click();
 ok(!g.over&&g.score===0&&g.passes===0&&!dialog,'restart');
 point('down',.2);point('up',.2);runFor(115);
 ok(!g.over&&g.passes===1&&g.score===metres()+25,'overtake');
 point('down',.8);point('up',.8);ok(g.side===1,'right tap')
}
function go(distance,mode='manual',dt=1/60){
 for(let t=0;t<60000&&metres()<distance&&!g.over;t++){
   const c=g.cars.find(c=>!c.passed);
   if(c){
     const eta=(c.at-g.d)/g.v;
     if(c.pair){
       turn((mode==='ramp'?1:-1)*rampSide(c));
       if(mode==='manual'&&eta<.58&&!g.flight)jump()
     }else if(eta<.32)turn(-c.side)
   }
   tick(dt)
 }
}
launch();
point('down',.7,.7);point('move',.69,.57);
ok(g.flight&&!g.flight.ramp&&g.side===1,'swipe up');
point('move',.5,.56);point('up',.5,.56);
ok(g.side===-1&&!finger,'midair steer');
runFor(41);ok(g.lift>4.3&&g.lift<4.36,'apex');
const frozen=g.lift;pause();runFor(20);ok(g.lift===frozen,'pause jump');resume();
runFor(42);ok(!g.flight&&g.land>0&&g.lift===0,'touchdown');
launch();runFor(67);
window.dispatchEvent(new KeyboardEvent('keydown',{key:' ',cancelable:true}));
runFor(41);ok(g.flown===1&&g.bonus===100&&!g.over,'jump over first car');
launch();runFor(89);turn(-1);runFor(20);
ok(g.bonus===75&&g.close===1,'tight overtake');
launch();turn(-1);
for(let k=0;k<120&&!g.passes;k++)tick(1/60);
turn(1);runFor(24);ok(Math.abs(g.x-laneFor(1))<.13&&!g.over,'fast reversal');
launch();go(175,'miss');ok(g.missed&&g.over&&g.flown===0,'pair collision');
launch();go(169,'ramp');ok(g.flown===1&&g.flight?.ramp&&!g.over,'pad jump');
launch();go(169);ok(g.flown===1&&g.flight&&!g.flight.ramp&&g.bonus>=225,'manual pair jump');
go(215);hud();ok(g.boosts===1&&g.turbo>0&&$('stage').classList.contains('hot'),'turbo earned');
const timer=g.turbo;pause();runFor(100);ok(g.turbo===timer,'pause boost');resume();
go(248);const carried=g.turbo;runFor(28);
ok(g.turbo===carried&&carried>0,'boost into turn');
go(296);ok(g.turbo<carried,'boost exit');
const allShapes=new Set();
for(let i=0;i<5;i++){
 reset(i);launch();allShapes.add(g.events.map(e=>e.dir).join(','));
 const finish=routePose(lengthM);
 ok(Math.abs(finish.a)<.01&&Math.abs(finish.x)>145,'route exit');
 ok(g.cars.filter(c=>c.pair).length===2,'two ramps');
 const merge=g.cars.find(c=>c.merge);
 g.d=merge.at-55;ok(laneNow(merge)===1-merge.lane,'merge start');
 g.d=merge.at-22;ok(laneNow(merge)===merge.lane,'merge stable before encounter');
 ok(traffic().some(c=>c.front),'oncoming traffic')
}
ok(allShapes.size===5,'five different routes');
for(let trial=0;trial<8;trial++){
 launch();
 const method=trial%2===0?'manual':'ramp';
 const dt=[1/60,1/120,1/90,1/60][trial%4];
 let peak=0,valid=true,spacing=true;
 for(let target=10;target<=4480&&!g.over;target+=10){
   go(target,method,dt);
   peak=Math.max(peak,g.v);
   valid=valid&&g.score===metres()+Math.floor(g.extraDistance)+g.bonus&&traffic().length<=10;
   spacing=spacing&&g.cars.every((c,n)=>!n||c.at-g.cars[n-1].at>=27)
 }
 ok(g.legs===7&&!g.over&&g.passes>=77,'multi-city route '+method+' '+metres());
 ok(g.flown===14,'all ramps');
 ok(valid&&spacing&&g.boosts>=7,'score and spacing');
 ok(peak>42.8&&peak<=43,'top speed')
}
pause();$('panel').querySelector('[data-action=home]').click();ok(cover&&g.score===0&&!g.flight,'return');
const calls=[];
Object.defineProperty(navigator,'vibrate',{value:value=>{calls.push(value);return true},configurable:true});
haptic.hidden=false;vibration=true;
launch();jump();runFor(85);ok(calls.length===2,'jump and landing pulses');
haptic.click();const before=calls.length;buzz(15);ok(!vibration&&calls.length===before,'vibration disabled');
haptic.click();ok(vibration&&calls.length===before+1,'vibration enabled');
$('audio').click();jump();swoosh(700,80,.16,.01,.25);soundscape();
ok(AC&&AC.state!=='closed'&&!muted,'audio graph');
$('audio').click();ok(muted,'mute');
ok(honors.top.length>=5&&honors.records.length>=1,'ran real scores');
for(let i=0;i<12;i++){
 launch();runFor(2);g.score=9000+100*i;crash();crash()
}
ok(honors.top.length===10&&honors.top[0].score===10100&&honors.top[9].score===9200,'sorted cap');
ok(honors.streak>=12&&honors.records.length===10&&honors.records[0].gain===100,'personal streak');
const oldPeak=honors.longest;
launch();g.score=10100;crash();ok(!g.newBest&&!honors.streak&&honors.longest===oldPeak,'tie resets streak');
ok(JSON.stringify(loadHonors())===JSON.stringify(honors),'storage round trip');
launch();go(652,'ramp');crash();runFor(19);
ok(reel&&g.legs===0&&Math.abs(reel.end-reel.start-4)<.001&&stored<=124,'bounded clip across cities');
const destination=reel.city;
seekReel(reel.end);ok(index===destination&&g.legs===1&&g.score===reel.final.score,'restore route');
seekReel(reel.start);$('raceAgain').click();
ok(!reel&&!dialog&&index===destination&&g.started&&g.score===0&&!g.over,'instant restart');
pause();$('panel').querySelector('[data-action=home]').click();$('ranks').click();
ok(dialog==='board'&&$('panel').querySelectorAll('.scores li').length===10,'board from title');
window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));ok(!dialog&&cover&&!$('title').inert,'close');
ok(Math.round(780*1688*worldScale(780,1688,true)**2)===1000000,'mobile budget');
for(let i=0;i<48;i++)paceGPU(.033);
ok(quality<1,'lower quality');
for(let i=0;i<520;i++)paceGPU(.016);
ok(quality===1,'quality recovery');
const realSave=Storage.prototype.setItem;
Storage.prototype.setItem=()=>{throw Error('storage disabled')};
launch();runFor(130);$('skip').click();showBoard();
ok(volatileScores&&dialog==='board'&&$('panel').textContent.includes('本次会话'),'in-memory fallback');
Storage.prototype.setItem=realSave;
$('panel').querySelector('[data-action=start]').click();
ok(!dialog&&!cover&&g.started,'board restart');
runFor(130);
const p0=reel.clock;runFor(8);
ok(Math.abs(reel.clock-p0-8/60)<.001,'normal playback');
seekReel(reel.end-.7);const p1=reel.clock;runFor(8);
ok(Math.abs(reel.clock-p1-4/60)<.001,'slow-motion');
window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));ok(!reel&&dialog==='over','escape replay');
$('panel').querySelector('[data-action=home]').click();
const result=document.createElement('div');
result.style.cssText='position:fixed;top:0;left:0;z-index:2000;background:#00653c;color:white;padding:10px';
document.body.appendChild(result);result.textContent=checks+' PASSED';
