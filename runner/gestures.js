'use strict';
let wheelAngle=0,wheelSpeed=0,wheelTime=0,geometry=null;
const glass=$('view');
let finger=null;
function cancelTouches(){finger=null}
// All measurements use CSS pixels, independent of render resolution.
function syncWheel(base,z,angle){
 const unit=innerHeight/H*z*(portrait?1.04:.86);
 const cy=(base+(portrait?168:142)*z)*innerHeight/H;
 if(!geometry||geometry.unit!==unit||geometry.cx!==innerWidth/2){
   geometry={unit,cy,cx:innerWidth/2};
   $('rig').style.width=570*unit+'px';$('rig').style.top=cy+'px'
 }
 $('rig').style.transform='translate3d(-50%,calc(-50% + '+(cy-geometry.cy)+'px),0)';
 const now=performance.now(),dt=clamp((now-wheelTime)/1000,0,.065);wheelTime=now;
 // A critically damped spring keeps release time independent of display Hz.
 const target=clamp(angle,-.76,.76);
 const rate=23;
 const offset=wheelAngle-target,impulse=wheelSpeed+rate*offset,damp=Math.exp(-rate*dt);
 wheelAngle=target+(offset+impulse*dt)*damp;
 wheelSpeed=(wheelSpeed-rate*impulse*dt)*damp;
 positionWheel(wheelAngle)
}
function positionWheel(a){
 $('rim').style.transform='rotate('+a+'rad)';
 for(const side of [-1,1]){
   const hand=$(side===-1?'lh':'rh');
   const theta=side*1.135+a*.93;
   const x=234*Math.sin(theta),y=-234*Math.cos(theta);
   const wrist=-side*.245+.38*a+.035*Math.sin(a*3);
   hand.style.transform='translate3d('+(x/270*100)+'%,'+(y/440*100)+'%,0) rotate('+wrist+'rad) scale('+(side*.955)+',.955)'
 }
}

// Resolve taps on release so a swipe never starts by steering the wrong way.
glass.addEventListener('pointerdown',e=>{
 if(dialog||cover||g.over||e.button!==0||finger)return;
 e.preventDefault();
 finger={id:e.pointerId,x:e.clientX,y:e.clientY,edge:e.clientX,anchorY:e.clientY,jumped:false,dir:0,slop:clamp(Math.min(innerWidth,innerHeight)*.035,11,21)};
 if(e.isTrusted)try{glass.setPointerCapture(e.pointerId)}catch{cancelTouches()}
});
function swipe(e){
 const f=finger;if(!f||f.id!==e.pointerId)return;
 const dx=e.clientX-f.edge, up=f.anchorY-e.clientY;
 // Each segment has its own axis. A horizontal drag may turn into a jump,
 // then into a midair dodge, without lifting the thumb.
 if(!f.jumped&&up>f.slop*1.55&&up>Math.abs(dx)*1.16){
   f.jumped=true;f.dir=0;f.edge=e.clientX;f.anchorY=e.clientY;
   jump();return
 }
 if(Math.abs(dx)>=f.slop&&Math.abs(dx)>=Math.abs(up)*.88&&Math.sign(dx)!==f.dir){
   f.dir=Math.sign(dx);f.edge=e.clientX;f.anchorY=e.clientY;turn(f.dir)
 }else if(dx*f.dir>0||f.jumped&&Math.abs(up)>f.slop){
   f.edge=e.clientX;f.anchorY=e.clientY
 }
 if(up<0)f.anchorY=e.clientY;
}
glass.addEventListener('pointermove',swipe);
glass.addEventListener('pointerup',e=>{
 const f=finger;if(!f||f.id!==e.pointerId)return;
 swipe(e);
 if(!f.dir&&!f.jumped&&Math.hypot(e.clientX-f.x,e.clientY-f.y)<f.slop)turn(f.x<innerWidth/2?-1:1);
 cancelTouches()
});
for(const type of ['pointercancel','lostpointercapture'])glass.addEventListener(type,e=>{if(finger?.id===e.pointerId)cancelTouches()});
glass.oncontextmenu=e=>e.preventDefault();
window.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.key.toLowerCase();
 if(dialog==='board'){if(k==='escape')closeBoard();return}
 if(reel){
   if(k==='escape'||k===' '||k==='enter'){
     if(k!=='escape'&&e.target.tagName==='BUTTON')return;
     e.preventDefault();finishReplay()
   }
   return
 }
 if(k==='p'||k==='escape'){pause();return}
 if(k==='m'){$('audio').click();return}
 if((k==='arrowup'||k==='w'||k===' ')&&!cover&&!dialog){
   e.preventDefault();jump();return
 }
 if(k==='enter'||k===' '){
   if(e.target.tagName==='BUTTON'&&e.target.offsetWidth)return;
   e.preventDefault();if(cover)launch();else if(dialog)resume();return
 }
 const side=k==='arrowleft'||k==='a'?-1:k==='arrowright'||k==='d'?1:0;
 if(side&&!dialog){e.preventDefault();if(cover)browse(side);else turn(side)}
});
function autoPause(){cancelTouches();if(g?.started&&!dialog&&!g.over)pause()}
window.addEventListener('blur',autoPause);
window.addEventListener('resize',cancelTouches);
document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause()});
