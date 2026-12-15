'use strict';
// Pigments for the zenith, lower sky, horizon, cloud shade, silver lining and the distant hills.
const twilight=[
 ['#040c29','#174895','#ff9b96','#2e3274','#ffb4ab','#403a78','#42cef9'],
 ['#080d20','#124265','#ffad72','#223855','#fcc38a','#374669','#66e6df'],
 ['#090d35','#463794','#ff7964','#412268','#ffab8e','#55377a','#9686ff'],
 ['#140d33','#61489f','#ffa69b','#54377b','#ffc3aa','#653e78','#e285f6'],
 ['#02192f','#066396','#ffb371','#215485','#ffdda4','#106183','#60fff2']
];
const splitRand=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function lightOrb(x,y,r,c,p=1){
 ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha*=p;
 box(x-r,y-r,2*r,2*r,glow(x,y,r,c+'fb',c+'57',c+'14',c+'00'));ctx.restore()
}
function diamond(x,y,r,c){
 path([x,y-r,x+r*.135,y-r*.16,x+r*.82,y,x+r*.13,y+r*.13,x,y+r,x-r*.13,y+r*.13,x-r*.82,y,x-r*.13,y-r*.15],c)
}
function comet(x,y,d,angle,opacity){
 at(x,y);ctx.rotate(angle);ctx.globalAlpha*=opacity;ctx.globalCompositeOperation='screen';
 const c=sheen(0,0,d,0,'#fffdcf','#8feaff9b','#6897ff22','#6397ff00');
 path([0,-1.3,d,0,0,.75],c);path([0,-5,d*.97,0,0,5],sheen(0,0,d,0,'#67d3ff72','#3890ff00','#388aff00'));
 lightOrb(0,0,18,'#63d8ff');diamond(0,0,4,'#ffffdc');end()
}
function nightSky(i,w,h,mx,my,r,seed){
 const [top,mid,hz,shade,rim,far,cyan]=twilight[i],rand=splitRand(seed);
 const bg=ctx.createLinearGradient(0,0,0,h);
 for(let [y,c] of [[0,top],[.36,top],[.67,mid],[.83,far],[.94,hz],[1,'#ffcf94']])bg.addColorStop(y,c);
 box(0,0,w,h,bg);
 lightOrb(mx,my,r*4.1,cyan,.48);lightOrb(mx+r*.58,h*.93,h*.38,hz,.68);
 // A band of star dust, with torn edges and a soft core.
 at(0,0);ctx.globalCompositeOperation='screen';
 for(let j=0;j<320;j++){
  const x=rand()*w,y=h*(.54-.45*Math.sin(x/h*.97-1.15)+(rand()+rand()-1)*.19),b=(.02+rand()*.17)*h;
  ctx.globalAlpha=.018+rand()*.045;
  const c=j%2?cyan:'#9b8afe';oval(x,y,b,b,glow(x,y,b,c,c+'52',c+'00'))
 }
 for(let j=0;j<w*h/380;j++){
   const x=rand()*w,y=rand()*h*.92,k=rand()**8;
   ctx.globalAlpha=.24+rand()*.72;
   dot(x,y,.27+k*.92,j%3?'#c8f8ff':'#ffdea0');
   if(k>.91&&j%3===0){lightOrb(x,y,8,cyan,.65);diamond(x,y,rand()*4+1.8,'#fffebe')}
 }
 ctx.globalAlpha=1;
 for(let j=0;j<5;j++)comet(rand()*w,rand()*.54*h,rand()*220+86,-.4+rand()*.15,.66);
 end();
 lightOrb(mx,my,r*2.3,'#8eeaff',.55);lightOrb(mx,my,r*1.37,'#fffed0',.57);
 dot(mx,my,r,glow(mx-r*.17,my-r*.28,r*1.52,'#ffffef','#fffbcf','#ffe6ae'));
 ctx.save();ctx.beginPath();ctx.arc(mx,my,r,0,Math.PI*2);ctx.clip();
 for(let j=0;j<38;j++){
  let a=rand()*6.283,l=rand()**.48*r,x=mx+l*Math.cos(a),y=my+l*Math.sin(a),b=(.027+rand()*.21)*r;
  for(let k=0;k<16;k++)dot(x+(rand()-.5)*b*1.91,y+(rand()-.5)*b*1.62,rand()*b*.62,'#eeab7109')
 }
 ctx.restore();

}
function panorama(i){
 const hold=ctx,c=document.createElement('canvas');c.width=4096;c.height=1024;ctx=c.getContext('2d');
 const rand=splitRand(4438+i);
 nightSky(i,4096,936,1954,609,46,574+i);
 comet(2040,569,216,-.31,.94);comet(2025,538,127,-.31,.54);
 if(i===0){
  shape('M1730 896L1890 801L1978 731L2008 729Q2102 811 2270 876V941H1730Z',grad(730,188,'#485db0','#b47194'));
  path([1903,793,1979,730,2007,730,2072,781,2017,752,2022,766,1996,741,1988,763,1985,743,1950,778,1959,762],'#c4daef');
 }
 for(let k=0;k<3;k++)for(let x=0;x<4096;){
  const w=rand()*13+3,y=851+k*45-rand()**2*74,col=['#736494','#3b457b','#192951'][k];
  box(x,y,w,1024-y,col);box(x+w*.2,y-5,w*.54,5,col);
  if(rand()<.28){box(x+2,y-12,1,14,col);dot(x+2,y-12,.95,'#ff6065')}
  for(let z=0;z<10;z++)if(rand()>.62)box(x+1,y+2+4*z,w-3,1.3,z%2?'#ffcf8a':'#91ceff');
  x+=w+.37
 }
 ctx=hold;return c
}


