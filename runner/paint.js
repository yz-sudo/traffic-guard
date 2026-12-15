'use strict';
// Printed skies and cut-paper foliage. All colours are local inks, from shadow to sun.
const prints=[
 ['#023851','#007e96','#ffcc89','#fe8757','#fff3b1','#ffb779','#eb6a57','#a04357','#2c3c57','#6b576b','#c83f57','#f77074','#ffa09b','#ffd8bc'],
 ['#202f58','#6379a4','#ffb393','#ef7357','#fff4cd','#feb283','#b46179','#65416a','#23354b','#525576','#396068','#58836f','#adbb79','#ffde89'],
 ['#5a2344','#dc4b4b','#ffb13f','#ff7d27','#ffef9b','#ffb63c','#f47834','#ab3549','#342442','#854059','#aa2837','#e74220','#ff882d','#ffdf74'],
 ['#3f4089','#8f85bd','#f8b2a3','#fc8a72','#fff3ce','#ffbea3','#ea7f93','#914d7c','#3e3956','#756293','#284d63','#37756d','#68a381','#ffdc8b'],
 ['#00486d','#009db7','#ffe196','#ffbb43','#fff6ce','#ffda95','#f59a67','#cd655b','#143c50','#317691','#15545b','#208270','#77af57','#f6de70']
];
function artist(w,h,seed){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const a=canvas.getContext('2d');
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function disk(x,y,r,s,c,ang=0){a.fillStyle=c;a.beginPath();a.ellipse(x,y,r,s,ang,0,Math.PI*2);a.fill()}
 function poly(c,...pts){a.beginPath();for(let i=0;i<pts.length;i+=2)a.lineTo(pts[i],pts[i+1]);a.closePath();a.fillStyle=c;a.fill()}
 function rect(x,y,w,h,c){a.fillStyle=c;a.fillRect(x,y,w,h)}
 function ramp(y,h,...cs){let b=a.createLinearGradient(0,y,0,y+h);cs.forEach((c,i)=>b.addColorStop(i/(cs.length-1),c));return b}
 return {canvas,a,disk,poly,rect,ramp,rand}
}
function boughs(i){
 const {canvas,a,disk,poly,rect,ramp,rand}=artist(1536,1536,9113);
 const p=prints[i],ink=p[8];
 for(let n=0;n<9;n++){
  a.save();a.translate(n%3*512+256,Math.floor(n/3)*512+256);
  const pal=n>5?['#163849','#1e6058','#499068','#96bd6a','#f9d876']:[p[8],p[10],p[11],p[12],p[13]];
  const cl=[];
  for(let j=0;j<33;j++){
    let angle=rand()*6.283,r=Math.sqrt(rand()),x=r*Math.cos(angle)*177,y=r*Math.sin(angle)*125;
    cl.push({x,y,r:31+rand()*49});
  }
  cl.sort((x,y)=>y.y-x.y);
  for(const c of cl){
   const {x,y,r}=c;
   let shade=y>57?0:y>3?1:rand()<.4?1:2;
   disk(x,y,r*.91,r*.92,pal[shade]);
   for(let k=0;k<99;k++){
     const t=rand()*6.28,b=rand()**.48,dx=Math.cos(t)*r*b,dy=Math.sin(t)*r*b;
     const f=dy/r+.32*dx/r+rand()*.42;
     let l=Math.min(4,shade+(f<-.58?2:f<.02?1:0));
     const X=x+dx,Y=y+dy,s=3+rand()*10;
     disk(X,Y,s,s*(.36+.5*rand()),pal[l],t+.67);
     if(k%6===0)disk(X+s,Y-s*.91,s*.32,s*.54,pal[Math.min(l+1,4)],t)
   }
  }
  for(let j=0;j<115;j++){
   const t=rand()*6.28,r=rand()*.28+.75;
   disk(Math.cos(t)*224*r,Math.sin(t)*169*r,1+rand()*5,2+rand()*3,pal[1+Math.floor(rand()*4)],t)
  }
  if(n>=6){
   const blooms=[['#fd9992','#e64258','#ffdab4'],['#e19b46','#ffe990','#ffaf6a'],['#987de6','#ff848f','#ffd0ca']][n-6];
   for(let j=0;j<68;j++){
    const x=rand()*348-174,y=-125+rand()*132+x*x*.0015,r=2+rand()*6;
    rect(x,y,1.5,54,'#507355');
    for(let t=0;t<5;t++)disk(x+Math.cos(t*1.257)*r,y+Math.sin(t*1.257)*r,r*.81,r*.52,blooms[(j+t)%3],t*1.257);
    disk(x,y,r*.48,r*.43,'#ffc565')
   }
  }
  a.restore()
 }
 return canvas
}

function shopArt(i){
 const {canvas,a,disk,poly,rect,ramp,rand}=artist(2048,2048,i+51);
 const names=[
  ['つばめ食堂','青山書房','珈琲と花','東京写真館','夕焼け商店','風のパン屋','手打ちそば','月見茶屋'],
  ['THE WREN','RED LETTER','BLOOM','STUDIO 16','HENRY & Co.','THE OVEN','WATERLOO','BEA’S TEA'],
  ['LUNA’S','BOOKS','FIFTH AVE.','FILM LAB','CHORDS','DAILY BREAD','PIZZA','DELI'],
  ['LE PONT','LIBRAIRIE','FLEURS','CINÉMA','LA RIVE','BOULANGERIE','CHEZ LÉO','CAFÉ'],
  ['HARBOUR','PAPERBACKS','FERN','STUDIO 8','THE WAVE','BAKERY','FISH MARKET','BEANS']
 ];
 for(let k=0;k<8;k++){
  a.save();a.translate(k%2*1024,Math.floor(k/2)*512);
  a.beginPath();a.rect(0,0,1024,512);a.clip();
  const blue='#162e3b',ivory='#fff0bc',red='#be3831',wood='#753e37';
  const frame=['#9c352b','#1a4049','#226660','#75393a','#195964','#a85033','#802e2b','#204856'][k];
  const trim=k%2?ivory:'#f7b361';
  rect(0,0,1024,512,frame);
  for(let t=0;t<6;t++){
    const x=30+t*162;
    rect(x-5,134,164,345,blue);
    rect(x+5,145,145,316,ramp(145,330,'#fa9961','#fedb88','#a64b3d'));
    rect(x+6,149,142,23,wood);
    rect(x+6,176,142,20,'#fdf3b6');
    if(t===2){
      rect(x+5,196,146,285,frame);rect(x+14,209,126,182,'#173d4a');rect(x+18,214,118,172,'#426370');
      rect(x+42,270,72,33,ivory);a.fillStyle=blue;a.font='bold 18px Georgia';a.fillText('OPEN',x+48,292);
      disk(x+134,383,6,6,trim);continue
    }
    if(k%3===1){
     for(let row=0;row<3;row++){
      for(let j=6;j<138;){let w=6+rand()*9,h=30+rand()*29;rect(x+j,262+row*63-h,w,h,[ivory,'#ee6e41','#488889','#96373a','#f9b253'][Math.floor(rand()*5)]);rect(x+j,249+row*63,w,2,ivory);j+=w+1}
      rect(x+3,262+row*63,150,6,wood)
     }
    }else{
     rect(x+78,194,3,39,blue);poly(blue,x+42,249,x+67,230,x+90,230,x+114,249);disk(x+78,251,27,7,'#fff6bb');
     for(let q=0;q<3;q++){
      const y=332+q*34;
      rect(x+5,y,144,7,wood);for(let j=0;j<7;j++){
       const u=x+10+j*19;rect(u,y-19,13,19,j%2?frame:wood);rect(u+3,y-24,7,6,blue);rect(u,y-13,11,8,trim)
      }
     }
    }
    const glow=a.createRadialGradient(x+65,243,8,x+65,251,161);
    glow.addColorStop(0,'#fff0bb5f');glow.addColorStop(.46,'#ed833403');glow.addColorStop(1,'#250f35b3');
    rect(x+6,196,143,213,glow);
    if((k+t)%3===0){
      const X=x+36+rand()*47;
      disk(X,349,19,23,'#6c3230');disk(X-3,345,18,18,'#2b2030');
      disk(X,389,33,26,'#37202a');rect(x+8,378,132,12,'#381825')
    }
    for(let j=0;j<6;j++)rect(x+12+rand()*113,210+rand()*80,1+rand()*4,50+rand()*60,'#fff8d519');
    poly('#ffffdd24',x+5,198,x+82,198,x+149,339,x+149,413,x+109,413);
    rect(x+5,402,145,62,frame);rect(x+14,415,126,37,wood);
    rect(x+1,201,152,5,blue);rect(x+76,139,5,327,blue)
  }
  for(let j=0;j<7;j++)rect(16+j*162,136,9,341,trim);
  rect(0,0,1024,122,frame);rect(8,6,1008,113,blue);rect(14,12,996,101,k===2||k===4?trim:frame);
  rect(0,121,1024,7,trim);
  a.font=i?'bold 72px Georgia':'900 72px sans-serif';a.textAlign='center';a.textBaseline='middle';a.fillStyle=k===2||k===4?blue:ivory;
  a.fillText(names[i][k],512,66,729);
  for(const x of [78,946]){disk(x,61,32,32,a.fillStyle);disk(x,61,26,26,k===2||k===4?trim:frame);disk(x,61,18,18,k===2||k===4?blue:trim)}
  rect(0,476,1024,33,blue);rect(0,493,1024,8,'#ac8268');
  for(let l=0;l<5;l++){
   let x=(l<2?60:810)+rand()*113,y=407+rand()*71;
   for(let j=0;j<25;j++){
    const t=rand()*3.1416;
    disk(x+Math.cos(t)*35,y-Math.sin(t)*rand()*95,7,18,j%3?'#246052':'#659c58',t)
   }
   poly(l%2?wood:red,x-31,y-23,x+31,y-23,x+21,y+28,x-21,y+28);rect(x-33,y-24,66,11,'#eb7551')
  }
  a.restore()
 }
 return canvas
}
