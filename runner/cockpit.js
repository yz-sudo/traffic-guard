'use strict';
const view=$('view');
let ctx=view.getContext('2d'),W,H=800,X,Y,F,scale,portrait;
const ink='#172f4c',white='#fffef1',pi=Math.PI;
const rnd=n=>{let a=Math.sin(n*23.47+1.25)*2799;return a-Math.floor(a)};
function size(){
 portrait=innerWidth/innerHeight<.93;
 H=portrait?Math.min(1460,800*innerHeight/innerWidth):800;W=H*innerWidth/innerHeight;
 X=W/2;Y=H*(portrait?.49:.46);F=Math.min(770,W*.57);
 scale=Math.min(2,devicePixelRatio||1,2300/innerWidth)*innerHeight/H;
 view.width=Math.round(W*scale);view.height=Math.round(H*scale);ctx.setTransform(scale,0,0,scale,0,0)
}
function at(x,y,s=1,sy=s){ctx.save();ctx.translate(x,y);ctx.scale(s,sy)}
function end(){ctx.restore()}
function paint(c,l,w=1){if(c){ctx.fillStyle=c;ctx.fill()}if(l){ctx.strokeStyle=l;ctx.lineWidth=w;ctx.stroke()}}
function box(x,y,w,h,c,r=0,l=null,b=1){if(!r&&!l){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);return}ctx.beginPath();ctx.roundRect(x,y,w,h,r);paint(c,l,b)}
function oval(x,y,w,h,c,l,b){ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,pi*2);paint(c,l,b)}
function dot(x,y,r,c,l,b){oval(x,y,r,r,c,l,b)}
function path(a,c,l,w,close=true){ctx.beginPath();ctx.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)ctx.lineTo(a[i],a[i+1]);if(close)ctx.closePath();paint(c,l,w)}
function line(a,c,w=1){path(a,null,c,w,false)}
function shape(d,c,l,w=1){const p=new Path2D(d);if(c){ctx.fillStyle=c;ctx.fill(p)}if(l){ctx.lineWidth=w;ctx.strokeStyle=l;ctx.stroke(p)}}
function txt(t,x,y,s,c=white,b=900,align='center',max=999){ctx.fillStyle=c;ctx.font=b+' '+s+'px "Arial Rounded MT Bold","PingFang SC","Microsoft Yahei",sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(t,x,y,max)}
function grad(y,h,...cs){const a=ctx.createLinearGradient(0,y,0,y+h);cs.forEach((c,i)=>a.addColorStop(i/(cs.length-1),c));return a}
function star(x,y,r,c,l,b){let p=[];for(let i=0;i<10;i++){const a=i*pi/5,r1=r*(i%2?.53:1);p.push(x+Math.sin(a)*r1,y-Math.cos(a)*r1)}path(p,c,l,b)}
function cloud(x,y,s){
 at(x,y,s);
 shape('M-145 0 Q-138 -17 -104 -16 Q-99 -53 -62 -47 C-44 -126 54 -102 60 -44 Q108 -59 115 -19 Q142 -18 150 0Z','#fffcf3');
 shape('M-145 0Q-109 -14 -80 -9Q-64 -48 -30 -32Q-9 -55 16 -29Q60 -31 70 -14Q110 -20 150 0Z','#fff2d9');
 box(-176,6,140,5,'#fff9e8',3);box(33,10,74,4,'#fff9e8',2);end()
}
function tower(i){
 const red='#f04a32',shade='#ad3441',gold='#ffb535',steel='#454577';
 if(i===0||i===3){
   const tok=i===0,c=tok?red:steel,d=tok?shade:'#292d51';
   shape('M-89 0Q-21 -66 -7 -236L7 -236Q21 -66 89 0H56Q0 -91 -56 0Z',c);
   shape('M-48 -68Q-17 -134 -6 -214L6 -214Q17 -134 48 -68Z','#a1dbf1');
   for(let k=0;k<7;k++){
     let y=-66-22*k,w=4+40*Math.pow((y+226)/160,1.62),z=4+40*Math.pow((y+204)/160,1.62);
     line([-w,y,z,y-22,-z,y-22,w,y,-w,y],tok&&[1,4].includes(k)?white:c,3.6);
     for(const side of [-1,1])line([side*w,y,side*z,y-22],tok&&[1,4].includes(k)?white:d,4);
   }
   for(let a of [-1,1])line([0,-232,10*a,-155,27*a,-91,48*a,-51,84*a,0],d,3);
   for(const [y,w] of [[-64,58],[-146,31],[-225,13]]){
     box(-w,y,w*2,13,d,2);box(-w-2,y-3,w*2+4,4,c);
     box(-w+2,y+1,w*2-4,6,tok?'#ffe7cf':gold);
     for(let j=-w+5;j<w-2;j+=6)box(j,y+2,4,4,steel)
   }
   if(tok){for(let j=0;j<8;j++){let w=7-j*.7;box(-w,-234-9*j,w*2,10,j%2?white:c)}box(-1.8,-315,3.6,23,red);dot(0,-315,3,'#ff873a')}
   else{box(-5,-247,10,22,c);box(-1.5,-271,3,27,d)}
 }else if(i===1){
   for(let j=-2;j<3;j++){
     const x=j*46;box(x-20,-77,43,77,'#ce764c');path([x-21,-77,x,-117,x+21,-77],steel);
     for(let k=0;k<4;k++)box(x-17+k*11,-61,6,52,'#ffe696',3);
   }
   box(-35,-195,70,196,'#ce7b40');box(-31,-185,50,186,'#ffbf51');
   for(let j=-27;j<31;j+=9)box(j,-145,4,132,'#a25b42',2);
   for(const y of [-211,-146,-132,-82]){box(-39,y,78,9,'#8c4742');box(-41,y,82,4,'#ffe275')}
   path([-37,-211,-19,-238,-11,-242,0,-298,11,-242,20,-238,37,-211],steel);
   for(let j of [-35,35])path([j-6,-210,j,-243,j+6,-210],gold);dot(0,-297,4,gold);
   dot(0,-175,28,'#fffce0',steel,5);
   for(let k=0;k<12;k++)dot(21*Math.sin(k*pi/6),-175-21*Math.cos(k*pi/6),1.8,steel);
   line([-12,-185,0,-175,10,-192],ink,4)
 }else if(i===2){
   for(const [w,h] of [[71,112],[54,152],[46,205],[36,229],[19,248],[8,274]]){
     box(-w,-h,w*2,h,'#934863');box(-w,-h,w*1.55,h,'#ffac68');
     for(let j=-w+4;j<w-1;j+=7){box(j,-h+5,4,h-5,'#4c4b84');for(let y=10;y<h;y+=11)box(j,-h+y,4,2,rnd(j*y)>.5?'#ffdf79':'#ba6a6f')}
   }
   box(-4,-304,8,35,'#ffc681');box(-1,-320,2,25,steel);dot(0,-319,3,red)
 }else{
   shape('M-218 -16Q0 -276 218 -16M-218 -16Q0 -314 218 -16',null,steel,5);
   for(let j=-190;j<=190;j+=20)line([j,-16,j,-16-130*(1-(j/218)**2)],steel,2);
   box(-220,-23,440,9,steel);
   for(let j=-1;j<3;j++){
    at(8+j*39,0,1-Math.abs(j)*.16);
    shape('M-53 -5Q-60 -90 -125 -154 Q-15 -150 31 -5Z','#fff0c7','#d59880',2);
    shape('M-48 -5Q-58 -85 -125 -154 Q-66 -123 12 -5Z','#fffcf1');
    shape('M-9 -5Q5 -86 90 -95 Q40 -54 39 -5Z','#fcffff','#d59880',2);
    shape('M-9 -5Q29 -72 90 -95Q47 -53 39 -5Z','#aad0e4');end()
   }
   box(-150,-12,318,12,'#bb7454')
 }
}
function preview(canvas,i){const old=ctx;ctx=canvas.getContext('2d');box(0,0,160,110,grad(0,110,...twilight[i].slice(0,3)));lightOrb(44,32,30,'#82ccff');dot(44,32,14,'#ffe5a8');at(86,112,.34);tower(i);end();ctx=old}
const mapBase=document.createElement('canvas');
mapBase.width=480;mapBase.height=330;
let mapCity=-1,mapPoints=[];
function drawMap(){
 if(cover)return;
 const old=ctx;
 const endPoint=routePose(lengthM),dir=Math.sign(endPoint.x);
 const map=(x,z)=>[dir===1?39+159*x/Math.abs(endPoint.x):201+159*x/Math.abs(endPoint.x),151-z*124/endPoint.z];
 if(mapCity!==index){
   ctx=mapBase.getContext('2d');ctx.setTransform(2,0,0,2,0,0);ctx.lineJoin='round';ctx.lineCap='round';
   const rand=splitRand(300+index);
   const survey=['#324157','#183e48','#433655','#344258','#20515d'][index];
   box(0,0,240,165,grad(0,165,survey,'#0d2532'));
   // Street plans are inked in layers, beneath the gold itinerary.
   at(120,82);
   ctx.rotate([-.21,.19,-.38,.22,-.13][index]);
   for(let i=-10;i<=10;i++)for(let j=-8;j<=8;j++){
     const w=index===2?14:21,h=index===2?36:18;
     const x=i*w,y=j*h;
     box(x,y,w-2,h-2,rand()<.13?'#26514f':rand()<.4?'#142c39':'#122a36',1.4);
     if(rand()<.48)line([x+2,y+4,x+w-3,y+4],'#becad110',2);
   }
   for(let j=-1;j<=1;j++)line([-183,39+j*50, -37,9+j*50,59,13+j*50,181,-47+j*50],'#3d5661',2.1);
   end();
   line(city.river.flat(),'#092633',22);
   line(city.river.flat(),'#387e97',18);line(city.river.flat(),'#24617a',13);
   for(let j=0;j<3;j++){line([map(j*154*dir,0)[0],0,map(j*154*dir,0)[0],170],'#435968',3);line([0,map(0,104+j*154)[1],240,map(0,104+j*154)[1]],'#435968',3)}
   mapPoints=[];
   for(let d=0;d<=lengthM;d+=2){const p=routePose(d);mapPoints.push(...map(p.x,p.z))}
   line(mapPoints,'#071b25',12);line(mapPoints,'#ffda85',5.8);mapCity=index
 }
 ctx=$('map').getContext('2d');ctx.setTransform(2,0,0,2,0,0);ctx.lineJoin='round';ctx.lineCap='round';
 ctx.drawImage(mapBase,0,0,240,165);
 if(g.d>2)line(mapPoints.slice(0,Math.ceil(g.d/2)*2),'#60edd9',5);
 for(const e of g.events){const p=corner(e);dot(...map(p.x,p.z),4,g.d>=e.at?'#00966d':'#ffad21',white,1.5)}
 for(const car of g.cars)if(car.pair&&g.d<car.at){
   const q=routePose(car.at-15),[x,y]=map(q.x,q.z);
   dot(x,y,6,'#10343f','#67fff1',1.4);txt('↑',x,y-.5,10,'#98ffef')
 }
 const p=eyePose(),[px,py]=map(p.x,p.z);
 dot(px,py,17,'#52e0e955');dot(px,py,13,'#083849', '#bafaff',1.4);at(px,py);ctx.rotate(p.a);pathArrow();end();
 const pin=map(endPoint.x,endPoint.z);dot(...pin,10,'#f65740',white,2);dot(...pin,3,white);
 const labelX=120;
 txt(city.spot,labelX,21,15,'#ffebc4',650);
 txt(city.area,121,139,13,'#bdd8d9');
 at(120,119,.15);tower(index);end();
 const cx=dir>0?23:217;
 at(cx,21);line([0,-11,0,11],'#ffe7be',1.2);path([0,-12,-4,4,0,1,4,4],'#ffe7be');end();
 ctx=old
}
function pathArrow(){path([0,-10,8,8,0,5,-8,8],'#69f8f1',white,1.2)}
// Render the still city once at poster resolution. Only the air layer moves at idle.
let stillKey='',stillTime=-1;
function eveningAir(){
 const wet=index===1,coast=index===4,rand=splitRand(index+984);
 at(0,0);ctx.globalCompositeOperation='screen';
 for(let j=0;j<(wet?165:53);j++){
   const size=rand()**2,depth=.22+.78*size;
   const x0=rand()*W,y0=rand()*(H+50);
   const y=(y0+g.time*depth*(wet?516:coast?9:48))%(H+50)-25;
   const x=((x0+W+(wet?-.156*y:Math.sin(1.4*g.time+j)*19+g.time*depth*35))%(W+40))-20;
   const tone=['#ffaccd','#c5e4ff','#ffb45c','#ffd3c6','#93e6ff'][index];
   ctx.globalAlpha=(.17+.32*size)*Math.min(1,Math.max(0,(H*.79-y)*.014));
   if(wet)line([x,y,x+2*depth,y-17*depth],tone,.4+.7*depth);
   else if(j%4===0||coast){
     const r=2+size*9;
     oval(x,y,r,r,glow(x,y,r,tone+'b8',tone+'4f',tone+'00'))
   }else{
     at(x,y,depth);ctx.rotate(j+g.time*.95);
     oval(0,0,4.3,1+1.6*Math.abs(Math.sin(j+g.time)),tone);end()
   }
 }
 end()
}
let visibleTraffic=[];
function render(){
 if(cover){
   visibleTraffic.length=0;
   const key=index+'-'+view.width+'-'+view.height;
   if(key!==stillKey){cinema.render(heroCamera());stillKey=key;stillTime=-1}
   if(g.time-stillTime>=.032||g.time<stillTime){
     ctx.clearRect(0,0,W,H);eveningAir();stillTime=g.time
   }
   return
 }
 visibleTraffic=traffic();
 stillKey='';ctx.clearRect(0,0,W,H);cinema.render(eyePose());ctx.lineJoin='round';ctx.lineCap='round';
 atmosphere();
 dashboard()
}
// Leave the cockpit and interface sharp when reducing the 3D workload.
function worldScale(w,h,mobile){
 return mobile?Math.min(1.28,Math.sqrt(1000000/(w*h))):Math.min(1.36,2460/w,1740/h)
}
let last=0,acc=0,mapTime=0,quality=1,slowTime=0,fastTime=0,cooldown=0;
function paceGPU(dt){
 if(dt<=0||dt>.12)return;
 if(cooldown>0){cooldown-=dt;return}
 slowTime=Math.max(0,slowTime+(dt>.024?dt:-dt*.7));
 fastTime=Math.max(0,fastTime+(dt<.019?dt:-dt*4));
 const down=slowTime>.6&&quality>.61,up=fastTime>6&&quality<1;
 if(down||up){
   quality=clamp(Math.round((quality+(down?-.14:.14))*100)/100,.58,1);
   slowTime=fastTime=0;cooldown=down?1.1:3
 }
}
function frame(time){
 let dt=Math.min(.1,(time-last)*.001);last=time;
 if(!dialog&&!document.hidden){
   if(!cover&&!g.over)paceGPU(dt);
   acc+=dt;mapTime+=dt;
   while(dt>.00001){const step=Math.min(1/60,dt);tick(step);dt-=step}
   render();
   if(!cover&&mapTime>=.095){mapTime=0;drawMap()}
   if(!cover&&acc>=.042){acc=0;hud();soundscape()}
 }
 requestAnimationFrame(frame)
}

function glow(x,y,r,...colors){
 const gr=ctx.createRadialGradient(x,y,0,x,y,r);colors.forEach((c,i)=>gr.addColorStop(i/(colors.length-1),c));return gr
}
function sheen(x,y,w,h,...colors){
 const gr=ctx.createLinearGradient(x,y,x+w,y+h);colors.forEach((c,i)=>gr.addColorStop(i/(colors.length-1),c));return gr
}
function dashboard(){
 cockpitArt();
 if(g.flash>0)box(0,0,W,H,'rgba(255,255,255,'+g.flash*3.6+')')
}

function atmosphere(){
 const pose=eyePose();
 function halo(x,y,r,color,intensity=1){
  if(r<1||x<-r||x>W+r||y<-r||y>H+r)return;
  ctx.globalAlpha=intensity;
  box(x-r,y-r,2*r,2*r,glow(x,y,r,color+'ff',color+'41',color+'00'));ctx.globalAlpha=1
 }
 at(0,0);ctx.globalCompositeOperation='screen';
 for(const car of visibleTraffic){
   if(car.z<3||car.z>64||inBend())continue;
   const a=routePose(g.d+car.z-(car.bus?2.81:1.97),city.side*1.75+car.offset);
   for(let j of [-1,1]){
    const pos=onRoad(a,j*(car.bus?.86:.695),0),[x,y,r]=cinema.screenPoint(pos.x,car.front?.81:.775,pos.z);
    if(r<0||r>280)continue;
    const c=car.front?'#ffc679':car.blink===j&&g.time%.43<.22?'#ffab18':'#ff3024';
    halo(x,y,.67*r,c,.29);halo(x,y,.24*r,c,.41);
    oval(x,y,r*.93,1.1,c+'59');
    const [u,v]=cinema.screenPoint(pos.x,-.84,pos.z);
    at(u,v,.23,1);halo(0,0,r*1.04,c,.24);end()
   }
 }
 if(g.d<63&&!index){
   const [x,y,r]=cinema.screenPoint(24,68,158);halo(x,y,19,'#ff4731',.68);
 }
 if(!index||index===2||index===3)for(let j=0;j<21;j++){
   const speed=rnd(15+j)*.65+.35,z=rnd(j+22),y=(z*H+g.time*speed*74)%(H*.86)-32;
   const x=(rnd(j+100)*W+g.time*57+Math.sin(g.time*.75+j)*38)%(W+60)-30;
   if(y>H*.45&&Math.abs(x-X)<W*.23)continue;
   at(x,y,1.1+speed*1.44);ctx.rotate(j+g.time*1.7);
   oval(0,0,3,.7+Math.abs(Math.sin(j+g.time*1.7))*1.36,!index?'#ffc6eea3':'#ffc468a1');end()
 }
 if(index===1){
   for(let i=0;i<143;i++){
     const y=(rnd(i+9)*H+g.time*846)%(H+30);
     const x=(rnd(i+6)*W-y*.13+W)%W;
     line([x,y,x+2,y-12],'#c6deff55',1.2)
   }

 }
 end();
 if(index!==0&&Math.abs(pose.a)<.2){
  for(let k=0;k<7;k++){
   let x=W*(.64+rnd(k)*.17)-(g.time*11)%(W*1.25),y=H*(.08+.12*rnd(k*4));
   at(x,y,.54+rnd(k)*.9);const wing=Math.sin(g.time*3+k)*2;
   ctx.beginPath();ctx.moveTo(-6,wing);ctx.quadraticCurveTo(-3,wing-1,0,2);ctx.quadraticCurveTo(3,wing-2,6,wing);
   paint(null,'#251e47cc',1.36);end()
  }
 }
}
size();reset(0);render();window.addEventListener('resize',()=>{stillKey='';size();render()});requestAnimationFrame(frame);
