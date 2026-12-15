'use strict';
function drawMap(){
 const old=ctx;ctx=$('map').getContext('2d');ctx.setTransform(2,0,0,2,0,0);ctx.lineJoin='round';ctx.lineCap='round';
 box(0,0,240,165,'#ffebc1');
 at(120,84);ctx.rotate([-.25,-.15,-.785,.46,-.32][index]);
 for(let i=-6;i<6;i++)for(let j=-6;j<6;j++){
   const a=rnd(i*39+j+index*12);
   box(i*32+2,j*23+2,28,19,a>.78?'#90da95':a>.4?'#f4d8a5':'#f8cba2',3);
   if(a>.78)dot(i*32+10,j*23+10,5,'#6fc582')
 }
 for(let i=-7;i<=7;i++){
   line([i*32,-200,i*32,200],white,i%3?3:6);
   line([-200,i*23,200,i*23],white,i%3?3:6)
 }
 end();
 if(index===3)for(let j=0;j<6;j++)line([110,67,110+200*Math.sin(j*1.05),67+200*Math.cos(j*1.05)],white,5);
 if(index===4)path([0,0,240,0,240,49,178,61,150,26,101,50,44,22,0,52],'#52ceec');
 line(city.river.flat(),'#5ccced',index===4?25:16);
 if(index===2)line([107,180,260,38],'#5ccced',22);
 const park=[[75,33],[95,10],[85,15],[34,57],[128,128]][index];
 box(park[0],park[1],45,23,'#79cf87',6);
 txt(city.area,park[0]+22.5,park[1]+12,9,'#225747',900,'center',43);
 line(city.route.flat().map((v,i)=>v+(i%2?15:4)),white,4);
 let p=city.route.flat(),pt=city.route;
 line(p,white,12);line(p,'#1764aa',8);line(p,'#339bff',4.5);
 let n=Math.min(g.step,4),bounds=[0,...stops,lengthM],t=clamp((g.d-bounds[n])/(bounds[n+1]-bounds[n]),0,1);
 let [x,y]=pt[n],[u,v]=pt[n+1],px=mix(x,u,t),py=mix(y,v,t);
 line([...p.slice(0,2*n+2),px,py],'#159484',6);
 for(let i=1;i<5;i++)dot(...pt[i],4,i<=g.step?'#1bc997':'#ffb723',white,1.7);
 const [a,b]=pt[5];
 at(a,b);shape('M0 2Q-20 -17 -9 -24A13 13 0 0 1 9 -24Q20 -17 0 2','#f14546',white,2);dot(0,-16,5,white);end();
 dot(px,py,15,'#2799f748');at(px,py);ctx.rotate(Math.atan2(v-y,u-x)+pi/2);path([0,-13,10,10,0,6,-10,10],'#165bff',white,2.4);end();
 box(8,8,city.spot.length*12+18,21,'#143b5be8',9);txt(city.spot,17,19,12,white,850,'left');
 const [mx,my]=[[130,35],[142,58],[115,105],[71,66],[172,76]][index];
 dot(mx,my,14,white,'#e0733c',1.5);at(mx,my+10,index===4?.057:.073);tower(index);end();
 ctx=old
}
function mirror(){
 at(X,0,Math.min(1,W/1070));
 box(-15,-10,30,52,ink,6);
 box(-139,19,278,80,'#112038',22,'#263d57',5);
 box(-129,27,258,60,grad(28,56,'#67bce1','#d1f3ed','#ffe2ad'),15);ctx.clip();
 for(let j=-8;j<8;j++)box(j*18,36+rnd(j)*18,18,37,'#6e97b6');
 box(-140,57,280,32,'#62ac86');path([-101,89,-12,55,12,55,101,89],'#687891');
 for(let a of [-1,1]){line([a*8,55,a*79,90],white,2);line([a*3,55,a*26,90],white,1)}
 at(-34,78,12);car({front:true,c:'#ffba35'});end();
 path([-100,25,-65,25,-99,90,-134,90],'#ffffff42');path([-54,25,-41,25,-75,90,-88,90],'#ffffff42');
 end();
 at(X,0,Math.min(1,W/1070));ctx.translate(109,95);ctx.rotate(.085*Math.sin(g.time*2)+g.steer*.35);
 line([0,0,0,38],'#733a35',3);dot(0,24,5,'#ff524c',ink,1.5);star(0,52,20,'#ffbd2a',ink,2.6);star(-1,50,16,'#ffe56a');
 dot(-5,52,1.8,ink);dot(5,52,1.8,ink);shape('M-2 55Q0 58 2 55',null,ink,1.5);end()
}
function hand(side){
 at(side*172,-38,side,1);
 shape('M210 138L130 201L25 108L-3 32L48 28L74 76Z','#0095c7',ink,5);
 shape('M203 139L191 166L46 82L54 52L91 87Z','#41dafa');
 shape('M21 75L65 39L84 61L34 99Z','#fffcdf',ink,4);
 shape('M28 77Q14 48 -6 33Q-26 17 -20 -19L-15 -60Q-8 -79 9 -66L35 -45Q49 -39 49 -20L52 18L62 45Z','#f79452',ink,4);
 shape('M25 57Q-10 20 -12 -5L-10 -54Q-6 -68 7 -60L31 -41Q46 -30 42 -11L41 26Z','#ffbf7e');
 shape('M-20 12Q-36 -7 -30 -25L-27 -48Q-21 -59 -10 -48L2 -24L22 -8Q30 3 23 17', '#ffc47f',ink,4);
 shape('M-24 -43Q-19 -52 -13 -41L-8 -28Q-12 -22 -22 -28Z','#ffdfad');
 for(let j=0;j<3;j++)shape('M'+(24+j*8)+' '+(-50+j*16)+'q-10 6 -9 12',null,'#c36947',3);
 end()
}
function dashboard(){
 const y=H*(portrait?.755:.791),width=W/2;
 at(X,y);
 const dash=grad(-14,H-y,'#527997','#284867','#162b49','#10203c');
 for(const side of [-1,1]){
   at(side*width,0,-side,1);
   const a=portrait?.36:1;
   path([0,-y,81*a,-y,0,-y*.27,0,5],ink);
   path([0,-y,59*a,-y,0,-y*.49],'#36536c');
   at(0,-47,a);
   shape('M-30 38L51 36L106 -3Q114 -63 64 -60L0 -56Z','#ee4830',ink,5);
   shape('M-4 21L55 20Q90 8 90 -28Q82 -45 43 -44L0 -40Z','#8bddfa',ink,7);
   path([-3,-17,81,-10,62,13,-2,16],'#7f8ca5');line([5,8,70,-9],white,3);end();end()
 }
 ctx.beginPath();ctx.moveTo(-width,9);ctx.quadraticCurveTo(0,-80,width,9);ctx.lineTo(width,84);ctx.lineTo(-width,84);paint('#ff573d',ink,5);
 ctx.beginPath();ctx.moveTo(-width,15);ctx.quadraticCurveTo(0,-63,width,15);paint(null,'#ffba70',5);
 ctx.beginPath();ctx.moveTo(-width,-2);ctx.quadraticCurveTo(-width*.7,15,0,1);ctx.quadraticCurveTo(width*.7,15,width,-2);ctx.lineTo(width,H);ctx.lineTo(-width,H);paint(dash,ink,7);
 box(-width,70,W,6,'#ff9449');box(-width,78,W,4,'#101e39');
 let size=Math.min(1.05,W/(portrait?680:1030));
 at(0,portrait?4:0,size);
 for(let a of [-1,1]){
   at(308*a,44);box(-64,-21,128,42,ink,12,'#8299a8',4);for(let i=-1;i<2;i++)box(-55,i*10-2,110,4,'#395370',2);box(-3,-15,6,30,'#a8c8d5',3);end();
 }
 shape('M-222 150L-186 42Q-166 -8 -110 -9L110 -9Q166 -8 186 42L222 150Z','#162944',ink,9);
 shape('M-177 124L-149 43Q-133 9 -92 9H92Q133 9 149 43L177 124Z','#071c33','#4f7992',5);
 for(let a of [-1,1]){
   at(88*a,74);
   dot(0,0,51,'#1b3854','#4192ac',3);
   for(let j=0;j<27;j++){
    const k=2.46+j*.174;
    line([37*Math.cos(k),37*Math.sin(k),44*Math.cos(k),44*Math.sin(k)],j<22?'#8fe4f5':'#fe5c56',j%4===0?4:2)
   }
   ctx.rotate(2.46+(a<0?g.v/14:.35+g.v/24)*4.4);
   line([0,0,36,0],'#ff7649',4);dot(0,0,6,white);end()
 }
 const mph=index===1||index===2;
 txt(Math.round(g.v*(mph?2.237:3.6)),0,58,46,white);
 txt(mph?'MPH':'km/h',0,90,14,'#7ce6fa');
 at(0,132);
 ctx.rotate(g.steer*.54+g.turn*.53+.025*Math.sin(g.d*.15));
 dot(0,0,174,null,'#0c192e',46);dot(0,0,174,null,'#29415b',35);dot(0,0,180,null,'#47637e',7);
 line([0,-191,0,-157],'#ffae33',16);
 shape('M-174 -24L-51 -12Q0 -38 51 -12L174 -24L174 9L61 41L23 151H-23L-61 41L-174 9Z','#21314c',ink,6);
 for(let a of [-1,1]){line([a*153,-12,a*85,0,a*48,29],'#87a9c0',9);box(a*115-22,-6,46,22,ink,7);for(let j=-1;j<2;j++)dot(a*115+j*12,4,3,'#89c7dc')}
 oval(0,15,68,50,'#314d69',ink,5);star(0,7,22,'#ffc433',white,2);
 hand(-1);hand(1);end();end();end()
}
function render(){
 ctx.lineCap='round';ctx.lineJoin='round';
 at(0,g.bump*9*Math.sin(g.time*61)+Math.sin(g.d*1.5)*g.v*.03);
 sky();road();street();end();mirror();dashboard();
 if(g.flash>0)box(0,0,W,H,'rgba(255,255,255,'+g.flash*3.6+')')
}
let last=0,acc=0;
function frame(time){
 let dt=Math.min(.1,(time-last)*.001);last=time;
 if(!dialog){
   acc+=dt;while(dt>.00001){const step=Math.min(1/60,dt);tick(step);dt-=step}
   render();if(acc>=.055){acc=0;drawMap();hud()}
 }
 requestAnimationFrame(frame)
}
size();reset(0);render();window.addEventListener('resize',()=>{size();render()});requestAnimationFrame(frame);
