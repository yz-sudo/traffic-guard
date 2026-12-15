'use strict';
// The map, intersections, scenery and automatic steering share this itinerary.
const layouts=[
 [0,-1,0,1], [0,1,-1,0], [0,0,1,-1], [0,-1,1,0], [0,1,0,-1]
];
function planRoad(){
 const layout=layouts[index];
 g.events=stops.map((at,n)=>({at,n,dir:layout[n],passed:false}));
 const paints=['#ff4525','#f4be28','#17cccc','#f9efd2','#b62461','#4989fb','#12b8bc','#e53327'];
 const flow=[];
 const density=clamp(g.legs/2,0,1);
 const pattern=Math.floor(Math.random()*3);
 function add(at,kind='car',jitter=0){
   const k=flow.length,prev=flow[k-1];
   const change=k<3||prev.side===flow[k-2].side||Math.random()<.70;
   const side=k===0?g.side:change?-prev.side:prev.side;
   const pair=kind==='pair',bus=kind==='bus',merge=kind==='merge';
   const c=bus?['#2697a5','#d52a21','#447ed8','#498873','#259fc9'][index]:
     index===2&&k%3===1?'#ffbb1f':paints[(k+index+pattern)%paints.length];
   const contact=at+Math.random()*jitter;
   flow.push({at:contact,side,lane:laneFor(side),bus,merge,pair,c,passed:false,
     rate:pair?.8:bus?.87:.70+.13*Math.random(),
     rampLane:pair?laneFor((k+pattern+index)%2?1:-1):null})
 }
 add(42);add(77,'car',3);add(111,pattern===0?'bus':'merge',4);
 add(168,'pair');add(207,pattern===1?'bus':'car',6);
 // Fast inner-city slaloms alternate with clear approaches to the two ramps.
 if(!layout[1]){add(245,'merge',3);add(278,'car',2)}
 add(312,'car',3);
 const gap=36-6*density;
 add(312+gap,pattern===2?'bus':'merge',3);
 add(312+2*gap,layout[2]?'car':'bus',2);
 if(!layout[2])add(312+3*gap,'merge',3);
 add(480,'pair');add(518,pattern===0?'merge':'car',6);
 if(!layout[3]){add(553,'bus',2);add(585,'car',2)}
 add(619,'car');
 g.cars=flow;
 g.opposite=Array.from({length:12},(_,k)=>({at:22+k*54+Math.random()*18,
    side:k%2,c:paints[(index+3*k)%paints.length],bus:k%6===index}));
}
// Only the approach phase is lateral. The lane is settled well before contact.
function laneNow(car){
 return car.merge?mix(1-car.lane,car.lane,smooth((54-(car.at-g.d))/31)):car.lane
}
function depthOf(car){return (car.bus?5.2:4.35)+(car.at-g.d)*car.rate}
function traffic(){
 if(cover)return [];
 const cars=[];
 for(const car of g.cars){
   const z=depthOf(car);
   if(z< -3||z>101)continue;
   const lane=laneNow(car),across=3.5*city.side;
   const signaling=car.merge&&car.at-g.d<68&&car.at-g.d>22;
   cars.push({z,offset:across*lane,c:car.c,bus:car.bus,
     blink:signaling?car.side:0,slip:signaling?car.side*.13*Math.sin(Math.PI*lane):0});
   if(car.pair)cars.push({z,offset:across*(1-lane),c:'#ffb627'})
 }
 // Vehicles travelling the other way stay beyond the centre stripes.
 for(const car of g.opposite){
   const z=(car.at-g.d)*1.37;
   if(z>100||z< -4||cars.length>=10)continue;
   cars.push({z,offset:-city.side*3.5*(1+car.side),front:true,c:car.c,bus:car.bus})
 }
 return cars
}
function rampSide(car){return car.rampLane===1?city.side:-city.side}
function jump(ramp=false){
 if(!g.started||g.over||dialog||cover)return;
 if(g.flight){
   if(!ramp&&g.flight.left<.13)g.queueJump=true;
   return
 }
 const duration=ramp?1.52:1.36;
 g.flight={duration,left:duration,peak:ramp?4.65:4.35,start:g.lift,ramp};
 g.lock=null;g.land=0;g.queueJump=false;
 swoosh(260,2100,.34,.09);tone(195,.21,'triangle',.045,350);
 buzz(ramp?[16,26,16]:12)
}
function suspension(dt){
 g.land=Math.max(0,g.land-dt);
 const pair=g.cars.find(c=>c.pair&&!c.passed);
 g.lift=0;
 if(pair){
   const ahead=pair.at-g.d;
   if(ahead/g.v<1.13&&!pair.warned){
     pair.warned=true;
     if(!g.flight){tone(784,.14,'sine',.049,220);tone(1175,.18,'triangle',.035,210)}
   }
   if(ahead<23&&ahead>15-g.v*dt&&Math.abs(g.x-pair.rampLane)<.49&&!g.flight){
     g.lift=clamp((23-ahead)/8,0,1)*.85;
     if(ahead<=15)jump(true)
   }
 }
 const f=g.flight;
 if(!f)return;
 f.left=Math.max(0,f.left-dt);
 const t=1-f.left/f.duration;
 g.lift=4*f.peak*t*(1-t)+f.start*(1-t);
 if(!f.left){
   g.flight=null;g.land=.32;g.lift=0;
   tone(115,.22,'sine',.13,-76);swoosh(400,72,.15,.15);buzz([19,24,9]);
   if(g.queueJump)jump()
 }
}
function travelHint(car){
 if(!car||g.over)return '';
 const eta=(car.at-g.d)/Math.max(1,g.v);
 if(car.pair&&eta<1.48){
   if(g.flight&&g.flight.left>eta+.13)return '';
   if(eta>1.02)return rampSide(car)<0?'左侧跳台　·　准备上滑':'右侧跳台　·　准备上滑';
   return '↑ 上滑飞跃'
 }
 if(g.flight)return '';
 if(g.passes<2&&car.side===g.side)return car.side===1?'← 向左躲开':'向右躲开 →';
 if(car.merge&&eta<1.32&&eta>.48)return car.side===1?'前车向右并线 →':'← 前车向左并线';
 return ''
}
