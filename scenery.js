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
function preview(canvas,i){const old=ctx;ctx=canvas.getContext('2d');box(0,0,160,110,grad(0,110,...cities[i].sky));cloud(30,68,.3);at(86,112,.34);tower(i);end();ctx=old}
function sky(){
 box(0,0,W,Y+4,grad(0,Y,...city.sky));
 const sun=X-W*.188;
 dot(sun,Y-187,76,'#fffee533');dot(sun,Y-187,57,'#fff5a1');dot(sun,Y-187,49,'#fffac9');
 for(let j=0;j<7;j++)cloud(((j*W*.227+g.time*2)%(W+400))-170,Y-90-rnd(j)*135,.56+rnd(j+5)*.74);
 if(index===0){
   at(X-W*.115,Y,Math.min(1.1,W/1120));
   path([-320,0,-139,-71,-74,-121,-40,-158,20,-158,80,-101,136,-69,306,0],'#7ba0e2');
   path([-320,0,-139,-71,-74,-121,-40,-158,6,-158,-85,-59,-175,-6],'#959ee3');
   path([-112,-91,-40,-158,20,-158,86,-94,39,-113,55,-91,9,-124,-24,-94,-15,-115,-68,-85,-47,-117],'#fffef1');end()
 }
 for(let layer=0;layer<2;layer++)for(let j=-32;j<33;j++){
   const x=X+j*44-(g.d*.07%44),h=38+rnd(j+layer*66)*94;
   if(x<-100||x>W+30)continue;
   const a=layer?'#5e98bf':'#a6d7ed',b=layer?'#a1c9e5':'#c5ecf6';
   box(x,Y-h,47,h,a);box(x,Y-h,33,h,b);box(x+8,Y-h-6,19,7,a);
   for(let y=Y-h+6;y<Y;y+=10)for(let k=0;k<3;k++)box(x+3+k*10,y,7,6,rnd(y+k)>.85?'#ffeaaf':a)
 }
 const lx=X+Math.min(W*.134,182)+Math.sin(g.d*.019)*21-g.turn*74;
 at(lx,Y+(index===4?-24:0),Math.min(1,W/780)*(index===4?1.0:1.01)+.045*Math.sin(g.d*.018));tower(index);end();
 if(index===4){box(0,Y-24,W,60,'#39bfe1');for(let j=0;j<88;j++)box(rnd(j)*W,Y-12+rnd(j*2)*27,32,2,'#b1fbfa')}
 for(let j=0;j<4;j++){const x=X-110+j*29+(g.time*6)%130,y=Y-205-18*Math.sin(j*5+g.time*.5);line([x-7,y-3,x,y,x+6,y-4],'#395e8c',1.8)}
}
function center(z){
 const bend=35*Math.sin(g.d*.026)+g.turn*155;
 return X-(1.7+g.x*3.4)*city.side*F/z+bend*z/(z+32)
}
function project(x,z){return center(z)+x*F/z}
function floorY(z){return Y+F*1.65/z}
function strip(a,b,z1,z2,c){
 z1=Math.max(1.1,z1);if(z2<=z1)return;
 path([project(a,z1),floorY(z1),project(b,z1),floorY(z1),project(b,z2),floorY(z2),project(a,z2),floorY(z2)],c)
}
function road(){
 box(0,Y,W,H-Y,'#ebcfb4');
 if(index===4){
   strip(10,400,1.1,230,'#2cc5df');
   for(let k=0;k<70;k++){
     const z=3+(k*1.2-g.d%1.2);
     strip(10+rnd(k)*8,19+rnd(k)*6,z,z+.16,'#96f3ff')
   }
 }
 for(let side of [-1,1]){
  for(let k=0;k<15;k++){
    const z=k*5-g.d%5;
    strip(side*7.4,side*10.4,z,z+.05,'#c39389')
  }
 }
 strip(-7.1,7.1,1,280,grad(Y,320,'#8898ac','#636e88','#424e6d'));
 for(let j=0;j<44;j++){
  const z=j*4-g.d%4;
  if(z<0)continue;
  for(const side of [-1,1]){
   strip(side*7.1,side*7.42,z,z+4.03,j%2?'#fff0d2':'#c0b1ad');
   strip(side*6.8,side*7.11,z,z+4.03,'#334464');
   if(!g.events.some(e=>Math.abs(e.at-g.d+8-z)<6)){
    strip(side*6.54,side*6.69,z,z+4.03,white);
    strip(side*3.33,side*3.47,z,z+1.95,white);
   }
  }
 }
 for(let a of [-.14,.06])strip(a,a+.085,1.2,240,index===2?'#ffca48':white);
 for(let e of g.events){
   const z=e.at-g.d+2.7;
   if(z< -12||z>145)continue;
   strip(-18,18,z+1.7,z+10,'#727f96');
   for(let k=-8;k<8;k++)strip(k*.85,k*.85+.51,z+1.5,z+4.1,'#fffdf0');
   strip(0,6.7*city.side,z,z+.42,white);
   strip(3.33*city.side,3.47*city.side,z-28,z,white);
   for(const j of [1.7,5.1]){
     const x=j*city.side;
     if(z>11){
       strip(x-.12,x+.12,z-10,z-7,white);
       if(local(e)&&(index===2||index===4)){
         strip(x-.12,x+.63,z-7.6,z-7,white);
         path([project(x+.53,z-8),floorY(z-8),project(x+1,z-7.3),floorY(z-7.3),project(x+.53,z-6.6),floorY(z-6.6)],white)
       }else path([project(x-.5,z-7.8),floorY(z-7.8),project(x,z-6.2),floorY(z-6.2),project(x+.5,z-7.8),floorY(z-7.8)],white);
     }
   }
 }
}
function tree(seed){
 const [dark,mid,light,top]=city.tree;
 oval(0,0,1.18,.12,'#27325244');
 line([0,0,-.08,-2.5,.45,-3.6],'#643c48',.26);line([-.01,-1.63,-.69,-2.44,-.9,-3.41],'#653f4d',.14);line([-.06,-.1,-.09,-1.9],'#d67c52',.06);
 if(index===4){
   for(let j=-3;j<4;j++){
    at(0,-3.35);ctx.rotate(j*.64);
    shape('M0 0Q-.9 -2 .2 -2.55Q.57 -1.7 0 0',j%2?mid:light,dark,.055);end()
   }return
 }
 for(let k=0;k<12;k++){
   const a=k*2.4,r=Math.sqrt(k/12),x=Math.cos(a)*r*1.68,y=-3.74+Math.sin(a)*r*1.22,s=.76+rnd(k+seed)*.53;
   dot(x,y,s,dark);dot(x+.02,y-.16,s*.92,mid)
 }
 for(let k=0;k<23;k++){
   const a=k*2.4,r=Math.sqrt(k/24),x=Math.cos(a)*r*1.89,y=-4.19+Math.sin(a)*r*1.25;
   dot(x,y,.36+rnd(seed+k)*.4,y< -4.48?top:light);
   dot(x-.27,y+.17,.15,top)
 }
 if(index===0)for(let j=0;j<28;j++)dot(rnd(j+seed)*3.8-1.9,rnd(j+5)*2.5-5.27,.045+rnd(j)*.052,'#fff5eb')
}
function lamp(side){
 line([0,0,0,-4.36,-.34*side,-4.8,-1.37*side,-4.8],'#314a64',.105);
 box(-.1,-.68,.2,.68,ink,.04);
 box(-1.23*side-.43,-4.83,.86,.17,ink,.08);box(-1.23*side-.37,-4.73,.74,.1,'#fff6bd',.04);
 box(-.04,-3.88,.08,1.35,'#ef5c44');
 box(.08*side-(side<0?.62:0),-3.88,.62,1.22,['#eb3950','#d44242','#22769b','#5844b9','#048b95'][index]);
 star(side*.38,-3.39,.25,'#fff6c1')
}
function shop(side,z,n){
 const x=side*10.3,a=project(x,z),b=project(x,z+9.8),y=floorY(z),s=F/z,s2=F/(z+9.8),h=(side===1?4.1+Math.floor(rnd(n)*2)*1.7:5.6+Math.floor(rnd(n)*4)*2.4);
 const wall=[['#ffe3a3','#fff0c9','#ff9565','#9ee1dd'],['#d06f4d','#faf0d9','#e19058','#ffb99b'],['#c77853','#ec9464','#ffe4a5','#cb6064'],['#ffdfa6','#ffeac4','#f6c796','#ffebc9'],['#fdefb5','#ff936d','#f3fdf2','#89e8de']][index][Math.abs(n)%4];
 const color=['#dd3e39','#008d91','#3767ad','#ec7338','#dc435e'][Math.abs(n)%5];
 if(Math.min(a,b)>W+30||Math.max(a,b)<-30)return;
 function panel(u,v,w,t,c){
   const x1=mix(a,b,u),x2=mix(a,b,u+w),k=mix(s,s2,u),k2=mix(s,s2,u+w);
   path([x1,Y+(1.65-v)*k,x2,Y+(1.65-v)*k2,x2,Y+(1.65-v-t)*k2,x1,Y+(1.65-v-t)*k],c)
 }
 panel(0,.08,1,h,wall);panel(0,h-.23,1,.31,'#304e6c');panel(0,h-.48,1,.17,white);
 at(a,y,s*side,s);
 box(0,-h,5,h,wall);box(0,-h,5,h,'#65406c3a');box(-.05,-h-.12,5,.38,ink);
 for(let j=3.4;j<h-1.2;j+=2.4)for(let k=0;k<3;k++){
   box(.5+1.56*k,-j-1.4,1,1.4,'#537397');box(.52+1.56*k,-j-1.38,.74,.96,'#9dddfe')
 }
 if(index===3)path([0,-h,.64,-h-2,4.8,-h-2,5,-h],'#454e6b');
 end();
 for(let j=0;j<5;j++){
  let u=j*.19+.034;panel(u,.24,.16,2.24,'#314b6e');panel(u+.01,.55,.14,1.67,'#62b9cb');panel(u+.01,1.81,.14,.32,'#b4f6fd');
  for(let k=3.5;k<h-1.3;k+=2.4){
   panel(u,k,.136,1.4,'#4a5a77');panel(u+.01,k+.44,.116,.83,'#7ac7ea');panel(u,k-.12,.14,.15,white);panel(u+.06,k,.01,1.3,wall)
  }
 }
 panel(0,2.42,1,.62,color);
 for(let j=0;j<16;j++)panel(j/16,2.21,.063,.36,j%2?white:color);
 at(a,y,s,s);
 const sign=city.signs[Math.abs(n)%5],v=index===0;
 const sx=-side*.64;
 box(sx-1.05,-4.16,2.1,1.2,color,.1,white,.07);
 txt(sign,sx,-3.54,v?.55:.44,white,950,'center',1.9);
 ctx.translate(0,1.10);if(v){box(-side*.28-.33,-3.96,.66,1.43,redPaper,.2,ink,.028);txt('祭',-side*.28,-3.23,.43)}
 else {box(-side*.25-.5,-3.8,1,1,'#095666',.5,white,.06);star(-side*.25,-3.3,.36,'#fff0a5')}
 end()
}
const redPaper='#fa4633';
function car(a){
 const front=a.front,body=a.c,glass='#203e63',bus=a.bus;
 oval(0,0,1.16,.126,'#11223969');
 for(let x of [-.76,.76])box(x-.147,-.49,.294,.5,'#142437',.069);
 if(bus){
   box(-1.09,-3.1,2.18,2.98,body,.22,ink,.04);
   for(let y of [-2.84,-1.76]){box(-.96,y,1.92,.89,glass,.08);box(-.87,y+.05,1.74,.33,'#6cb9da',.05)}
   txt('15',0,-2.02,.24,white)
 }else{
   for(let j of [-1,1])box(j*.96-.13,-1,.27,.15,body,.075,ink,.027);
   shape('M-.94 -.51L-.87 -1.04Q-.76 -1.51 -.57 -1.53Q0 -1.58 .57 -1.53Q.76 -1.51 .87 -1.04L.94 -.51Z',body,ink,.038);
   shape('M-.78 -.94L-.64 -1.33Q-.59 -1.44 -.47 -1.44H.47Q.59 -1.44 .64 -1.33L.78 -.94Z',glass);
   path([-.72,-1.02,-.58,-1.38,.5,-1.38,.63,-1.18,-.22,-1.13],'#639dc4');
   path([-.54,-1.41,-.29,-1.41,-.61,-1.06,-.7,-1.06],'#a8e9fe');
   if(index===2&&body==='#ffbd24'){box(-.25,-1.74,.5,.21,'#ffc931',.035,ink,.02);txt('TAXI',0,-1.62,.14,ink)}
 }
 box(-.985,-.94,1.97,.78,body,.18,ink,.035);
 box(-.89,-.91,1.78,.08,'#ffffff82',.04);
 box(-.94,-.46,1.88,.26,'#35305345',.09);
 box(-.83,-.33,1.66,.16,ink,.07);
 if(front)box(-.42,-.68,.84,.32,ink,.07);
 else{box(-.56,-.78,1.12,.08,'#442337',.04);dot(0,-.74,.08,'#dde3ec',ink,.018)}
 for(let k of [-1,1]){
  box(k*.71-.22,-.78,.44,.24,front?'#fff9ba':'#ce1739',.065,ink,.021);
  box(k*.71-.17,-.74,.34,.08,front?white:'#ff735c',.034);
  dot(k*.815,-.64,.043,'#ffdb45')
 }
 box(-.28,-.53,.56,.21,index===1&&!front?'#ffc238':white,.024,ink,.017);txt(a.no||'86 · 72',0,-.42,.118,ink);
}
function traffic(){
 const side=city.side,t=g.started?g.time-g.delay:0,arr=[];
 for(let k=0;k<5;k++){
   const z=((k*24+15-(g.d+t*8)%120+120)%120);
   if(z<2||g.events.some(e=>crossing(e)&&Math.abs(e.at-g.d+9-z)<6))continue;
   arr.push({front:true,z,offset:-side*(k%2?3.4:6.8),bus:index===1&&k===0,c:k===0&&index===1?'#fa3737':['#ffe8a4','#47cecb','#fff7dc','#ff7450','#387eed'][k]})
 }
 const first=g.events[0],run=g.events[2];
 const near=first.clock===0?15+g.d*.08:17+Math.max(0,first.clock-3)*8+Math.max(0,first.clock-5.8)*8;
 if(near<94)arr.push({z:near,offset:side*3.4*mix(1-(first.origin||0),first.origin||0,smooth((first.clock-.65)/1.5)),c:index===2?'#ffbd24':'#ff5243',e:first});
 if(run.at-g.d<91&&run.clock<12){
   const z=run.clock?run.start+22+run.clock*12.6-g.d:22;
   arr.push({offset:side*3.4*(1-(run.origin||0)),z,c:'#ef4556',e:run})
 }
 const lead=38+t*11-g.d;
 if(lead>22&&lead<116&&g.d<155)arr.push({c:'#ffc134',offset:0,z:lead});
 return arr
}
function trafficLight(e,z){
 const state=signal(e),s=F/z,x=project(1.7*city.side,z),y=floorY(z);
 const horizontal=index===0;
 const pole=project(7.36*city.side,z),far=project(-7.36*city.side,z);
 const h=4.98,by=Math.max(y-s*h,112+1.41*s);
 line([pole,y,pole,by,x,by],ink,.14*s);
 line([pole+.04*s,y,pole+.04*s,by,x,by],'#7397ae',.058*s);
 line([far,y,far,by+.5*s],ink,.105*s);
 const glow=state==='both'||state==='red'||state==='blinkRed';
 function light(px,py,rot){
   at(px,py,s*1.18);
   const w=rot?2.3:.87,hh=rot?.87:2.3;
   box(-w/2,-hh/2,w,hh,ink,.19,'#e6eff5',.044);
   for(let j=0;j<3;j++){
     const on=[glow,state==='both'||state==='blinkYellow',!glow&&state!=='blinkYellow'][j];
     const blink=state.startsWith('blink')&&g.time%1>.58;
     const a=rot?(1-j)*.71:0,b=rot?0:(j-1)*.71,c=['#ff3542','#ffbb12','#14efa1'][j];
     dot(a,b,.324,'#06182a');
     if(on&&!blink){dot(a,b,.39,c+'4f');dot(a,b,.27,c);dot(a-.064,b-.084,.105,'#ffffff7a')}
     else dot(a,b,.257,on?c+'66':'#364957')
   }
   if(state.startsWith('arrow')){
     box(.43,-1.13,.98,2.28,ink,.16,white,.04);
     for(let j of [-1,1]){
       dot(.92,j*.62,.43,'#071a32');
       if((j===1)===(state==='arrowGreen'))line([.61,j*.62,1.17,j*.62,.96,j*.62-.23,1.17,j*.62,.96,j*.62+.23],j>0?'#14efa1':'#ff3445',.14)
     }
   }
   end()
 }
 light(x,by,horizontal);light(far,by+.6*s,horizontal);
 if(state==='blinkYellow'){at(pole,y-s*2.4,s);path([-.5,-.42,.5,-.42,0,.46],white,'#e83237',.12);end()}
}
function street(){
 const objects=[],shops=[];
 const add=(z,fn)=>{if(z>1.8&&z<130)objects.push({z,fn})};
 for(let side of [-1,1]){
   for(let j=Math.floor(g.d/10);j<g.d/10+12;j++){
     const z=j*10+3-g.d;
     if(index===4&&side===1)continue;
     if(!g.events.some(e=>Math.abs(j*10-e.at)<13))shops.push({z,fn:()=>shop(side,z,j+side*3)})
   }
   for(let j=Math.floor(g.d/5);j<g.d/5+23;j++){
     const z=j*5+3+(side===1?1:0)-g.d;
     if(g.events.some(e=>Math.abs(j*5-e.at-5)<10))continue;
     const post=j%3===0;if(side===1&&index===4&&j%3===2)continue;
     add(z,()=>{
       const x=project(side*(post?7.55:8.85),z),y=floorY(z),r=F/z;
       if(x< -3*r||x>W+3*r)return;
       at(x,y,r);
       if(post)lamp(side);else {
         const sc=side===1?.64+rnd(j+side)*.20:.73+rnd(j+side)*.31;
         at(0,0,sc);tree(j+side);end();
         box(-1,-.56,2,.56,'#54896b',.14);
         for(let k=0;k<9;k++){dot(-.9+.22*k,-.55,.19,k%2?'#7ec34b':'#b3de59');dot(-.9+.22*k,-.6,.089,k%3?'#ff764b':white)}
       }end()
     })
   }
 }
 for(let e of g.events){
   const z=e.at-g.d+10;
   if(z>=9.2)add(z,()=>trafficLight(e,z));
   if(crossing(e)&&e.clock>0)add(z-1,()=>{
     const r=F/(z-1),x=project(-10+e.clock*4.6,z-1);
     at(x,floorY(z-1),r);box(-1.9,-1,3.8,.76,'#f96944',.23,ink,.04);
     path([-1.34,-1,-.84,-1.64,.57,-1.64,1.22,-1],'#95ecff',ink,.09);
     for(let k of [-1,1]){dot(k*1.21,-.3,.33,ink);dot(k*1.21,-.3,.16,white)}end()
   })
 }
 for(let a of traffic())add(a.z,()=>{
   let x=project(a.offset+1.7*city.side,a.z),y=floorY(a.z),r=F/a.z;
   at(x,y,r);car(a);end();
   if(a.e&&violation(a.e)){
     const w=Math.max(38,r*1.34),h=Math.max(34,r*1.16);
     at(x,y-r*.78);
     for(let l of [-1,1])for(let k of [-1,1]){
       const pts=[l*w*.64,k*h,l*w,k*h,l*w,k*h*.61];line(pts,ink,7);line(pts,'#ffdf38',4)
     }
     box(-41,-h-33,82,28,'#ffdf38',9,ink,2);txt(a.e.n?'闯红灯':'强行加塞',0,-h-18,16,ink);end()
   }
 });
 shops.sort((a,b)=>b.z-a.z);for(const o of shops)if(o.z>1.5)o.fn();
 objects.sort((a,b)=>b.z-a.z);for(const o of objects)o.fn();
 if(index===0)for(let i=0;i<48;i++){
   const x=(rnd(i)*W+g.time*18+g.d*2.5)%W,y=(rnd(i+200)*H+g.time*32+g.d*1.5)%H;
   at(x,y);ctx.rotate(i+g.time*2);oval(0,0,2+rnd(i)*4,2,'#ffdaee');end()
 }
}
