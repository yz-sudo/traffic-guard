'use strict';
const {put,group,chunk}=cinema,halfPi=Math.PI/2;
const B=(...a)=>put('box',...a),O=(...a)=>put('ball',...a),R=(...a)=>put('round',...a),T=(...a)=>put('tube',...a);
const woodTone='#5a2f2c';
const metal='#454c62',butter='#fff2cb',rubber='#1a2030';
const palette=[
 ['#ffe4bd','#fbb788','#f5d9af','#85cdd0','#fff1dd','#e69072'],
 ['#bc6449','#dd9269','#fff2d7','#a4453a','#d6ac79','#dc995e'],
 ['#ab5642','#e8a06e','#c66b53','#9b594c','#ebbe92','#995050'],
 ['#ffe0af','#f8ce96','#ffeacc','#eab781','#ffd3ab','#ffeece'],
 ['#fdba84','#ffecce','#75c5cb','#fff8df','#eda38d','#e3e6a4']
];
function beam(x,y,z,X,Y,Z,r,c,m=0){
 const dx=X-x,dy=Y-y,dz=Z-z,b=Math.atan2(dx,dz),t=Math.atan2(Math.hypot(dx,dz),dy);
 T((x+X)/2,(y+Y)/2,(z+Z)/2,r,Math.hypot(dx,dy,dz)||.01,r,c,m,b,0,t)
}
function onRoad(a,across,forward){return {x:a.x+across*Math.cos(a.a)+forward*Math.sin(a.a),z:a.z-across*Math.sin(a.a)+forward*Math.cos(a.a)}}
function routePose(d,offset=0){
 let pos={x:0,z:0,a:0},start=0;
 for(const e of g.events){
  if(d<e.at||!e.dir)continue;
  const t=clamp((d-e.at)/24,0,1),angle=t*halfPi*e.dir;
  const base=onRoad(pos,0,e.at-start),turn=onRoad({...base,a:pos.a},12*e.dir*(1-Math.cos(angle)),12*Math.sin(angle)*e.dir);
  pos={...turn,a:pos.a+angle};start=e.at+24;
  if(t<1)return {...onRoad(pos,offset,0),a:pos.a}
 }
 return {...onRoad(pos,offset,d-start),a:pos.a}
}
function eyePose(){
 const p=routePose(g.d,city.side*(1.75+3.5*g.x));
 p.a+=g.steer*.055+g.turn*.065;
 return p
}
function corner(e){const p=routePose(e.at-.001);return {...onRoad(p,0,12.001),a:p.a}}
function tree3(seed){
 const leaf=(...a)=>put(index===4?'leaf':'blossom',...a);
 const pal=city.tree;
 T(0,1.42,0,.33,2.84,.33,'#6b4133');
 if(index===4){
   T(0,3.6,0,.27,2.1,.27,'#7a5137');
   for(let j=0;j<11;j++)group(0,4.55,0,j*2.4,()=>{
     const c=pal[1+j%2],k=rnd(j+seed);
     leaf(0,.22,1,.74,.38,2.63,c,5,0,0,-.14-k*.35);
     leaf(0,.17+k*.4,2.05,.65,.27,1.37,c,5,0,0,.56)
   });return
 }
 const treeInk='#38283a';
 const Y=3.34+rnd(seed)*.89;
 beam(0,1.1,0,.27,Y,.12,.21,treeInk);
 for(let j=0;j<7;j++){
  const a=seed+j*2.4,l=.78+rnd(j+seed)*1.26;
  const x=Math.cos(a)*l,z=Math.sin(a)*l,y=Y+.38+rnd(j+seed*3)*1.3;
  beam(.06,2.5,0,x*.68,y-.95,z*.68,.136,treeInk);
  beam(x*.68,y-.95,z*.68,x,y,z,.072,treeInk);
  for(const s of [-1,1])beam(x*.68,y-.95,z*.68,x+s*.62,y+.18,z+.41*s,.064,treeInk);
  for(let k=0;k<2;k++)put('sprig',x,y,z,3.1+rnd(seed-j),2.48+rnd(j),.1,j%3?'#ffffff':'#dbc8dd',30+(Math.abs(seed+j+k)%6),k*1.54+j*.22,.23*Math.sin(a),.18)
 }
 for(let j=0;j<3;j++)put('sprig',0,Y+1.84,0,4.9,3.84,.1,'#fffce9',30+j,j*1.06,0,.15)
}
function streetlamp(side){
 T(0,2.72,0,.115,5.44,.115,metal);T(0,.39,0,.27,.78,.27,metal);
 beam(0,5.4,0,-side*.48,5.92,0,.112,metal);
 B(-side*1.09,5.91,0,1.29,.11,.11,metal);R(-side*1.8,5.88,0,1.04,.22,.4,metal);
 B(-side*1.84,5.76,0,.83,.045,.32,'#fff0b9',3);
 B(side*.46,4.72,0,.98,.05,.06,metal);
 B(side*.48,3.9,0,.82,1.58,.055,butter,25);
 if(index===0){O(0,3.42,0,.61,.85,.58,'#ff641e',57);for(let j of [-1,1])T(0,3.42+j*.39,0,.36,.1,.36,metal)}
}
function building(seed,low){
 const col=palette[index],id=Math.abs(seed),paint=col[id%6],h=low?5.3+(id%2)*1.5:7.1+Math.floor(3.8*rnd(seed))*2.95;
 const trim=index===1?'#eeceb2':'#fff0d4',roof=index===0?'#385272':'#454256',awning=['#e54b38','#068885','#3972b0','#f3a82f','#c9424d'][id%5];
 B(0,h*.5,4.8,11.76,h,9.6,paint);B(0,h+.18,4.88,12,.39,10,roof);
 B(0,h-.16,4.75,11.96,.24,9.8,trim);
 B(0,h+.88,4.2,4.2,1.5,3.56,paint);B(-2,h+1.25,3.75,.71,2.5,.76,roof);
 if(index===3||index===1){
   B(0,h+.77,4.4,11.85,1.55,9.36,roof);
   for(let n=-2;n<3;n++){
    const x=n*2.23;
    B(x,h+.71,-.32,1.37,1.28,.73,'#534343');
    B(x,h+.7,-.72,.88,1.07,.12,n%3?'#ffb46d':'#11324b',n%3?8:1);
    B(x,h+.65,-.81,.076,1.1,.087,trim);
    B(x,h+.92,-.8,.96,.057,.087,trim);
    for(let side of [-1,1])B(x+side*.41,h+1.51,-.4,1.01,.13,1.08,metal,0,0,-side*.45)
   }
 }
 for(let side of [-1,1]){
   // Return the shopfront around the exposed corners.
   group(side*5.91,1.85,4.57,-side*halfPi,()=>{
    B(0,0,0,8.93,3.63,.08,white,40+id%8);
    B(0,1.86,0,9.14,.12,.49,trim);
    B(0,.86,-.24,9.09,.06,.06,'#ffcb77',8)
   })
 }
 const kind=Math.floor(Math.abs(seed)*.73)%8;
 B(0,1.93,-.08,11.5,3.86,.2,white,40+kind);
 const edge=['#ffd57a','#7efcff','#f389ff','#ff5b73','#ffad56'][kind%5];
 B(0,2.68,-1.33,11.38,.043,.054,edge,3);
 B(0,3.85,-.23,11.48,.055,.065,edge,3);
 if(kind%2===0){for(let k=-4;k<=4;k++)O(k*1.18,2.52,-1.32,.114,.13,.11,'#fff2a5',3)}
 if(index===2||index===0){
  B(4.13,6.9,-.33,.087,5.9,.11,edge,3);
  B(4.49,6.9,-.33,.055,5.9,.11,edge,3)
 }
 for(let k=0;k<4;k++){
   const x=-4.31+k*2.88;
   for(let y=4.99;y<h-.56;y+=2.94){
    B(x,y,-.09,1.84,2.03,.22,trim);const glow=rnd(k*y+seed)>.59;
    B(x,y,-.225,1.59,1.78,.09,glow?['#ffb565','#ffdb92','#fc7a4c'][k%3]:'#416783',glow?8:1);
    if(glow){B(x,y+.37,-.3,1.61,.08,.08,roof);B(x+.52,y,-.31,.22,1.8,.08,'#b34b3d')}
    if(index===2&&k===2){B(x,y-.83,-.82,3,.09,1.6,metal);beam(x-.94,y-.7,-1.4,x+.72,y+2,-1.4,.095,metal)}
    B(x,y,-.29,.099,1.77,.06,trim);
    B(x,y-.98,-.22,2.21,.18,.5,trim);
    if(index===3||index===2){
      B(x,y-.6,-.54,2.2,.075,.064,roof);for(let j=-2;j<3;j++)B(x+j*.47,y-.79,-.54,.045,.48,.05,roof)
    }
   }
 }
 if(index===0){
   for(let j=0;j<2;j++){
    const y=j?3.98:2.76;
    B(0,y,-.66,12,.19,1.48,roof,0,0,0,-.22);
    B(0,y-.13,-1.39,12,.12,.11,'#312333');
    B(0,y+.01,-1.38,12,.04,.09,'#f39b51',8)
   }
   for(let j=0;j<13;j++)B(-5.64+.94*j,2.51,-1.07,.12,.13,.68,woodTone);
   if(kind%2===0)for(let j=0;j<5;j++){
    B(-2.19+j*.83,2.13,-.79,.796,.84,.029,kind===0?'#b7352e':'#153849');
    B(-2.19+j*.83,1.83,-.82,.81,.03,.035,butter)
   }
 }else for(let j=0;j<21;j++){
   const c=j%2===0||index===2?awning:'#fff1d8';
   B(-5.5+j*.55,2.92,-.66,.56,.15,1.26,c,0,0,0,-.33);
   B(-5.5+j*.55,2.60,-1.22,.56,.29,.12,c)
 }
 if(kind%2){
   for(let k=-2;k<=2;k++){
    const x=k*2.25;
    B(x,4.07,-.6,2.1,.37,.49,roof);
    put('sprig',x,4.42,-.84,2.37,.92,.04,white,36+Math.abs(k))
   }
 }
 if(index===0||index===2||id%4===0)group(-4.57,5.28,-1.18,halfPi,()=>{
    B(0,0,0,1.31,3.91,.24,trim,19+Math.floor(id/3)%3);
    for(let i of [-1,1])B(-.06,1.8*i,0,2.1,.08,.14,metal)
 });
 if(index===0||index===1||index===2){
   for(let j=0;j<3;j++)B(-4+j*.67,h+.8,1,.4,1.8,.42,roof);
   if(index===2||id%4===0){T(1,h+2.17,2.8,2.7,3.6,2.7,'#502f37');for(let t=0;t<4;t++)T(1,h+1.1+t*.83,2.8,2.79,.1,2.79,metal)}
 }
 
 group(4.6,4.65,-1.4,halfPi,()=>{B(0,0,0,2.76,1.29,.28,trim,10+id%5)});

 if(index===0){
   for(let j=0;j<3;j++){const x=-4.6+j*1.11;O(x,2.05,-1.43,.56,.79,.56,'#f04a20',57);for(let t of [-1,1])T(x,2.05+t*.36,-1.43,.32,.09,.32,metal);for(let k=-2;k<3;k++)T(x,2.05+k*.101,-1.43,.575-.021*k*k,.019,.575-.021*k*k,'#ad2521',8)}
 }else if(index===1){
   R(-4,.99,-1.67,.97,2.18,1,'#c92a25');B(-4,1.34,-2.19,.78,1.29,.048,'#693943',1);B(-4,2.03,-2.17,.75,.16,.05,butter)
 }
 for(let j of [-1,1]){
  B(j*5.48,1.58,-.13,.36,3.13,.64,trim);
  for(let y=4.8;y<h-1;y+=3)B(j*5.9,y,2.09,.16,1.81,1.31,'#59839b',1)
 }
}
function avenue(seed,low,water){
 overhead(seed);
 const curb='#e5d4b7';
 B(0,-.13,0,15.1,.26,108.3,'#505367',4);
 for(let side of [-1,1]){
   B(side*7.2,.014,0,.13,.026,108,butter);
   B(side*.114,.015,0,.092,.025,108,index===2?'#f7a82e':butter);
   B(side*9.68,.06,0,4.32,.17,108,curb);
   B(side*7.53,.142,0,.23,.14,108,'#f3dfbc');
   for(let i=-13;i<14;i++){
    B(side*3.5,.016,i*4,.15,.028,Math.abs(i)>8?4.005:1.97,white);
    B(side*9.68,.149,i*4,4.2,.015,.042,'#b7a28b')
   }
   if(water&&side===1){B(39,.02,0,55,.1,108,index===3?'#663e8f':'#209cb9',7);B(11.36,.84,0,.14,.12,108,metal)}
   for(let j=0;j<9;j++){
     const z=-48+j*12,n=seed*47+j*3+side*22;
     if(!water||side!==1)group(side*11.56,.15,z,side*halfPi,()=>building(n,side===1&&low));
     if((j+seed+(side>0?1:0))%3===1){
       group(side*9.8,.15,z-3.6,0,()=>{
         R(0,.94,0,1.14,1.88,.82,index===0?'#be2927':'#178079');
         B(0,1.3,-.432,1,.77,.047,'#9fe8fe',8);
         for(let i=-2;i<3;i++)for(let k=0;k<2;k++)T(i*.187,1.14+k*.31,-.49,.12,.214,.12,[butter,'#e47639','#26abc5'][Math.abs(i+k)%3]);
         B(0,.37,-.43,.81,.26,.08,rubber)
       })
     }
     if(water&&side===1)B(11.36,.5,z,.17,1,.17,metal);
     if(!(water&&side===1&&(index===3||j%2)))group(side*9.07,.15,z+2,0,()=>tree3(n));
     if(j%2===0)group(side*7.99,.14,z-3.6,0,()=>{streetlamp(side);streetDetail(side,n,j)});
     if(j%2===1&&index!==4)group(side*8.38,.2,z-1.3,0,()=>pedestrian(n));
     if(j%3!==1){
      B(side*8.69,.36,z+1.45,1.59,.48,5.69,'#b56d52');
      for(let k=0;k<6;k++){
        put('sprig',side*8.69,.79,z-.95+k*.93,2.24,1.65,.11,'#ffffff',36+k%3,k*.83);
        put('sprig',side*8.55,.84,z-.91+k*.93,2.46,1.74,.11,'#fffee8',36+k%3,1.4);

      }
     }
   }
 }
}
function junction(e){
 B(0,-.13,0,24,.26,24,'#545769',4);
 for(let sx of [-1,1])for(let sz of [-1,1]){
   B(sx*15.8,.015,sz*15.8,16,.17,16,'#ceb798');
   group(sx*12,0,sz*13,0,()=>tree3(11*sx+sz));
   R(sx*10,.47,sz*15,1.16,.75,4.3,'#678f48');
   T(sx*9.8,1.13,sz*10,.09,2.23,.09,metal);
   B(sx*9.8,2.32,sz*10,1.88,.47,.11,white,15)
 }
 for(let j=0;j<4;j++)group(0,0,0,halfPi*j,()=>{
   B(0,-.19,-21,15,.33,20,'#4d5369',4);
   for(let k=-8;k<9;k++)B(k*.84,.02,-9.16,.46,.032,2.94,white);
   B(3.59*city.side,.017,-11.71,7.08,.03,.41,white);
   if(j===0){
     const s=city.side;
     group(0,2.5,0,0,()=>{
     T(s*7.66,2.68,8.13,.18,5.36,.18,metal);
     beam(s*7.66,5.3,8.13,s*7,5.94,8.13,.18,metal);
     B(s*4.59,5.94,8.13,5,.16,.18,metal);
     B(s*3.23,5.61,8.13,.15,.74,.15,metal);
     B(s*3.95,5.3,8.18,1.67,1.06,.16,white,15);
     });T(s*7.66,1.25,8.13,.18,2.52,.18,metal);
     if(index===3&&local(e))group(s*7.66,2.7,8.13,0,()=>{
       for(let n=0;n<3;n++){let a=n*2.094;beam(Math.sin(a)*.72,-Math.cos(a)*.72,0,Math.sin(a+2.094)*.72,-Math.cos(a+2.094)*.72,0,.13,'#fd3127')}
     })
   }
 })
}
function landmark(){
 const iron=index===0?'#ff5719':'#ffa537',steel='#474863';
 if(index===0||index===3){
  for(let k=0;k<4;k++)group(0,0,0,k*halfPi,()=>{
    for(let j=0;j<13;j++){
     const y=j*4.35,r=i=>.52+10.6*Math.pow(1-i/13,2.15),a=r(j),b=r(j+1),c=index===0&&[4,7,10].includes(j)?white:iron;
     beam(-a,y,a,-b,y+4.35,b,1.12,c,8);
     beam(-a,y,a,a,y,a,.42,c,8);beam(-a,y,a,b,y+4.35,b,.28,c,8);beam(a,y,a,-b,y+4.35,b,.28,c,8)
    }
  });
  for(let [y,w] of [[14,14],[32,7],[53,3]]){
    B(0,y,0,w,2.85,w,iron);B(0,y+.28,0,w+.32,1.18,w+.32,'#ff6723',8);
    B(0,y+1.39,0,w+.85,.45,w+.85,index===0?white:iron,3)
  }
  if(index===3)for(let i=0;i<4;i++)group(0,0,0,i*halfPi,()=>{
   for(let j=0;j<22;j++){
     const h=j*2.38,r=.57+10.6*Math.pow(1-h/56.55,2.15);
     O(r,h,r,.39,.48,.39,'#ffde8a',3)
   }
   for(let j=0;j<18;j++){
     const pt=n=>[8.9*Math.cos(n*.174533),2+10.9*Math.sin(n*.174533),9.9-3.28*Math.sin(n*.174533)];
     beam(...pt(j),...pt(j+1),.29,'#ffc668',8)
   }
  });
  if(index===0)for(let j=0;j<7;j++)T(0,57+j*1.72,0,1.26-j*.161,1.83,1.26-j*.161,j%2?white:iron,8);
  else T(0,58,0,.47,7,.47,iron)
 }else if(index===1){
  B(0,22,0,10,44,10,'#cb8d41');
  for(let i=-1;i<=1;i+=2)for(let j=-1;j<=1;j+=2){
    B(i*4.94,25,j*4.94,.61,40,.61,'#fecb83',8);
    for(let n=0;n<7;n++)B(i*4.94,45+n,j*4.94,1.25-.16*n,1,1.25-.16*n,'#bf8957',8);
  }
  for(let j=0;j<4;j++)group(0,0,0,j*halfPi,()=>{
   for(let k=-3;k<=3;k++)B(k*1.3,18,-5.12,.46,34,.39,'#f4c471');
   O(0,39,-5.28,8.72,8.72,.67,steel);O(0,39,-5.63,7.86,7.86,.34,'#fff2c5',3);
   for(let k=0;k<28;k++){
    const a=2*Math.PI*k/28;
    O(4.42*Math.sin(a),39+4.42*Math.cos(a),-5.81,.31,.39,.22,'#ffc87a',3)
   }
   for(let j=-2;j<=2;j++){
    B(j*1.75,29,-5.29,.83,5.5,.12,'#ffc75b',8);
    B(j*1.75,29,-5.42,.1,5.6,.11,'#302135');
    B(j*1.75,45.3,-5.28,.87,1.16,.14,'#ff9443',3)
   }
   for(let k=0;k<12;k++)O(3.33*Math.sin(k*.524),39+3.33*Math.cos(k*.524),-5.9,.34,.45,.22,steel);
   beam(-1.79,40.66,-5.98,0,39,-5.98,.42,steel);beam(0,39,-5.98,2.49,40.67,-5.98,.32,steel)
  });
  for(let y of [21,33,44,46])B(0,y,0,11.4,1,11.4,'#865136');
  for(let j=0;j<18;j++)B(0,47+j,0,10-j*.55,1.1,10-j*.55,steel);
  T(0,65,0,.45,6,.45,'#d9b154')
 }else if(index===2){
  for(let [w,h] of [[26,23],[19,41],[15,55],[11,61],[5,66]]){
   B(0,h*.5,0,w,h,w,'#d29772');
   for(let k=0;k<4;k++)group(0,0,0,k*halfPi,()=>{
    for(let j=1;j<w;j+=1.36)B(j-w/2,h/2-.47,-w/2,.73,h-.84,.22,h>54?'#ffb766':'#373b63',h>54?8:1)
   })
  }
  T(0,70,0,1.27,13,1.27,butter);T(0,78,0,.35,9,.35,'#ff9246')
 }else{
  B(0,1.68,0,54,3.36,24,'#8a4a43');
  for(let j=0;j<5;j++)B(0,3.16+.159*j,0,54-j*.68,.134,24-j*.57,'#ebb877',8);
  for(let j=-22;j<22;j++)B(j*1.17,1.91,-12.08,.73,1.56,.18,j%4?'#ffc483':'#482c31',8);
  for(let j=0;j<4;j++){
    const h=[16,23,20,13][j];
    group(-14+j*10.3,4,j%2*4-2,.34,()=>{
      put('sail',0,0,0,9.6,h*.92,16,'#fff3d2',9);
      put('sail',0,0,0,6.96,h*.60,15,'#d9c7af',9,Math.PI);
      put('sail',0,0,-.23,6.6,h*.51,16.2,'#744f4a',1);
      for(let n=-5;n<6;n++)B(n*.9,2.01,-9.21,.28,4.2,.3,'#ab7458')
    })
  }
  for(let j=-18;j<18;j++){
    beam(20+j*3,36-j*j*.11,18,20+(j+1)*3,36-(j+1)**2*.11,18,1.1,metal);
    if(Math.abs(j)<17)B(20+j*3,18-j*j*.055,18,.2,36-j*j*.11,.2,metal)
  }
 }
}
function localColor(){
 if(index===3){
  chunk(89,93,98,()=>{
    for(let j=0;j<18;j++){
     const h=6+Math.floor(rnd(j)*3)*3;
     B(82,h/2,j*10,11,h,9.9,'#efb278');
     B(82,h+.98,j*10,11.24,2,10,'#302641');
     for(let y=2;y<h;y+=3)for(let k=-1;k<=1;k++)B(76.39,y,j*10+k*2.74,.42,1.89,1.36,(k+j)%3?'#ffb852':'#382e4c',(k+j)%3?8:1)
    }
    for(let j=0;j<28;j++){
     const a=2*Math.PI*j/28,b=2*Math.PI*(j+1)/28;
     beam(65,19+16*Math.cos(a),135+16*Math.sin(a),65,19+16*Math.cos(b),135+16*Math.sin(b),.38,butter,3);
     beam(65,19,135,65,19+16*Math.cos(a),135+16*Math.sin(a),.12,butter);
     O(65,19+16*Math.cos(a),135+16*Math.sin(a),1.3,1.4,1.4,'#e45636',8)
    }
  });
  chunk(36,71,29,()=>group(36,0,71,.55,()=>{
    R(0,.34,0,3.7,1.12,15.1,'#33283f');R(0,1.26,0,3.36,1.7,11.42,'#ffd48c');
    for(let n of [-1,1])for(let j=-4;j<=4;j++)B(n*1.704,1.5,j*1.16,.08,.75,.87,'#ffaf56',8);
    R(0,2.15,0,3.92,.25,12.3,'#822447');T(0,2.77,-4,.19,1.66,.19,metal);
    for(let j=-10;j<=10;j++)O(-1.81,2.08,j*.56,.137,.137,.137,'#ffba59',3)
  }));
 }
 if(index===2){
   for(let side of [-1,1])for(let j=0;j<7;j++){
    const x=side*(23+rnd(j+6)*9),z=38+j*24,h=21+27*rnd(j*4+side);
    if(side===1&&j>1||Math.abs(z-104)<12)continue;
    chunk(x,z,34,()=>group(x,0,z,0,()=>{
     B(0,h*.5,0,10,h,15,'#673f57');
     for(let i=0;i<9;i++)B(i-4,h*.5,-7.55,.48,h-.59,.11,i%3?'#ffab63':'#253354',i%3?8:1);
     for(let y=3;y<h;y+=2.5){B(-5*side,y,0,.16,1,13,'#352e54');B(0,y,-7.7,10,1.42,.3,'#5c455e')}
    }))
   }
 }
 if(index===4){
   for(let j=0;j<3;j++){
    chunk(22+j*13,28+j*36,11,()=>group(22+j*13,0,28+j*36,.35,()=>{
     R(0,.37,0,2.23,.79,7.7,'#faedf2');B(0,.56,0,2.28,.22,7.42,'#2a5b98');T(0,4.73,0,.082,9.52,.082,metal);
     for(let k=0;k<36;k++){const r=1-k/37;B(0,1.2+k*.22,-r*1.59,.1,.23,r*3.12,j===1?'#ffc17a':white)}
    }))
   }
 }
}
function buildCity(){
 localColor();
 const dir=g.events.find(e=>e.dir).dir;
 for(const e of g.events){
   const p=corner(e);
   chunk(p.x,p.z,26,()=>group(p.x,0,p.z,p.a,()=>junction(e)))
 }
 const finish=routePose(lengthM+5);
 chunk(finish.x,finish.z,15,()=>group(finish.x,0,finish.z,0,()=>{
  for(let j of [-1,1]){
   T(j*7.6,4,0,.28,8,.28,'#183645');
   for(let k=0;k<4;k++)O(j*7.6+Math.sin(k*2)*.51,8.25+k*.39,0,.9,1.12,.9,['#ed4b29','#ffd348','#57b3c4','#ff6656'][k],2)
  }
  B(0,8.1,0,15.4,1.1,.28,'#19354c');B(0,8.1,-.2,5.5,1.1,.23,white,15);
  for(let s of [-1,1])for(let j=0;j<12;j++)for(let k=-1;k<=1;k++)B((3+j*.4)*s,8.1+k*.36,-.18,.4,.36,.06,(j+k)%2?white:rubber)
 }));
 // The route runs along three streets. Extra arms keep every intersection open.
 const stretches=Array.from({length:5},(_,n)=>{
   const p=routePose(27+n*154);
   return [p.x,p.z,p.a]
 });
 for(const e of g.events){
   const p=corner(e);
   for(let k=0;k<4;k++){
    const a=k*halfPi,x=p.x+77*Math.sin(a),z=p.z+77*Math.cos(a);
    if(!stretches.some(s=>Math.hypot(s[0]-x,s[1]-z)<2))stretches.push([x,z,a])
   }
 }
 stretches.forEach(([x,z,a],j)=>{
  chunk(x,z,64,()=>group(x,0,z,a,()=>{
   B(0,-.25,0,15,.46,131,'#505367',4);
   if(j<5){
     avenue(j,true,((index===4||index===3)&&j<2)||(index===4&&j===3));
     if(j===2||j===3&&index===2)raceGates(j);
   }
   else for(let k=-3;k<4;k++)for(let side of [-1,1]){
    if((index===3||index===4)&&z<112&&x>15&&x<145)continue;
    const h=5+12*rnd(k+j);
    B(side*17,h*.5,k*14,12,h,13,palette[index][Math.abs(k+j)%6]);
    for(let y=2;y<h;y+=3){
      for(let t=-2;t<=2;t++)B(side*17+t*2.2,y,k*14+6.54,1.36,1.68,.23,rnd(k+t+y)>.5?'#f4a944':'#323256',rnd(k+t+y)>.5?8:1);
      for(let t=-2;t<=2;t++)B(side*23.05,y,k*14+t*2.24,.23,1.56,1.38,rnd(k+t+y)>.5?'#ffac58':'#3d4061',rnd(k+t+y)>.5?8:1);
      B(side*10.94,y,k*14,.22,1.46,11,'#425d77',1);
      for(let t=-2;t<=2;t++)B(side*17+t*2.2,y,k*14-6.54,1.32,1.59,.23,'#3f596b',1)
    }
    if(k%2===0)group(side*9,0,k*14,0,()=>tree3(k+j))
   }
  }))
 });
 for(let [x,z,a] of [[index===4?43:index===3?34:index===0?24:32,index===4?73:index===2?161:index===3?148:index===0?158:144,0],[finish.x+(index===4?62:28),finish.z+92,0]])chunk(x,z,59,()=>group(x,0,z,a,landmark));
 for(let k=0;k<5;k++){
   const [x,z,a]=stretches[k];
   chunk(x,z,95,()=>group(x,0,z,a,()=>{
    for(let j=-4;j<=4;j++)for(let side of [-1,1]){
      if(k===0&&side===1||k===1&&side===1||k===4&&side===1)continue;
      const y=11+30*rnd(j*32+k*57+side*9),xx=side*(39+rnd(j)*18);
      B(xx,y/2,j*14,11,y,12,'#869bbb');B(xx,y,j*14,7,4,7,'#a3afc9');
      for(let i=2;i<y;i+=2.7)B(xx,i,j*14,11.22,1.49,12.13,'#396484',1)
    }
   }))
 }
 chunk(145*dir,200,420,()=>{
  for(let i=0;i<55;i++){
    const h=13+rnd(i+57)*45,x=-215+i*8.6,z=305+rnd(i)*32;
    if(stretches.some(([a,b])=>Math.abs(a-x)<24&&Math.abs(b-z)<93))continue;
    B(x,h/2,z,8,h,8,'#372952');B(x+1,h+1,z,5,2,6,'#49355a');
    if(i%4===1){T(x,h+3,z,.36,8,.36,metal);O(x,h+7,z,.9,.9,.9,'#ff3534',3)}
    for(let t=2;t<h;t+=3.4)B(x,t,z-4.12,6.6,1,.1,rnd(t+i)>.7?'#ff974b':'#712f6e',8)
  }
  B(0,-.45,200,1600,.35,1400,'#94a580');
  for(let j=0;j<48;j++){
   const x=(rnd(j)*660-163)*dir,z=rnd(j+11)*530,h=11+rnd(j)*29;
   if(stretches.some(([a,b])=>Math.hypot(a-x,b-z)<82))continue;
   B(x,h/2,z,11,h,13,'#8c9eb0')
  }
 })
}
// Open overhead sections retain sightlines to the traffic and the jump.
function raceGates(section){
 const tint=['#f98642','#ffb955','#47d6ff','#f7a4be','#54f8d1'][index];
 const bridge=index===1||index===4;
 for(let z=-48;z<=48;z+=bridge?16:24){
   for(const d of [-1,1]){
     const x=7.78*d;
     B(x,4.67,z,.35,9.45,.48,metal,2);
     B(x,1.02,z,.59,2.06,.72,'#18283b',2);
     beam(x,6.25,z,d*5.23,9.16,z,.32,metal,2);
     B(x,4.24,z-.25,.07,3.86,.05,tint,3);
     if(bridge&&z!==48)beam(x,9.2,z,x,6.23,z+16,.13,metal,2)
   }
   B(0,9.28,z,15.9,.54,.69,'#2b3d54',2);
   B(0,9.02,z-.32,15.24,.09,.11,tint,3);
   for(const d of [-1,1])B(4.22*d,8.91,z,2.25,.13,.35,'#fff5c4',3)
 }
 if(bridge)for(const d of [-1,1])B(d*7.76,9.31,0,.48,.48,97,metal,2)
}
function launchPad(car){
 const a=routePose(car.at-19,city.side*(1.75+car.rampLane*3.5));
 group(a.x,0,a.z,a.a,()=>{
   const slope=-Math.atan(.85/8);
   B(0,.42,0,3.22,.14,8.05,'#0b2638',51,0,0,slope);
   for(const d of [-1,1]){
     B(d*1.56,.526,0,.115,.087,8.04,'#4effe5',3,0,0,slope);
     for(let k=-3;k<=3;k++)B(d*1.5,.206+k*.053,k,.19,.39+k*.105,.98,metal,2);
     for(const z of [-2.65,-.47,1.71]){
       beam(d*1.13,.53+z*.106,z,0,.63+z*.106,z+.9,.185,'#42e5cc',8);
       beam(d*1.13,.535+z*.106,z-.45,0,.635+z*.106,z+.45,.08,'#a8ffe5',8)
     }
   }
   B(0,.46,3.92,3.18,.88,.12,metal,2);
   B(0,.95,3.89,3.19,.08,.1,'#b5fff3',3)
 })
}
function vehicle(c,bus=false,blink=0){
 for(const i of [-1,1])for(const j of [-1,1]){
  const x=i*.91,z=j*1.21;
  T(x,.35,z,.71,.29,.71,rubber,0,0,halfPi);T(x*1.155,.35,z,.46,.034,.46,'#a4aab6',2,0,halfPi);
  T(x*1.18,.35,z,.23,.042,.23,'#363650',2,0,halfPi)
 }
 if(bus){
  R(0,1.78,0,2.22,3.16,5.56,c,2);
  for(let h of [1.52,2.68])R(0,h,0,2.27,1,5.59,'#1a3448',1);
  B(0,2.06,2.82,1.07,.38,.1,white,15);
  for(let s of [-1,1]){
    R(.8*s,.68,2.76,.41,.25,.15,butter,3);
    R(.88*s,.74,-2.79,.23,.49,.07,'#fc311b',3);
    B(.88*s,.95,-2.84,.19,.08,.05,'#ffab52',3);
    for(let k=-2;k<=2;k++)B(s*1.14,2.04,k,.054,2.23,.093,c,2)
  }
  R(0,2.78,-2.83,1.48,.58,.09,'#132034');
  B(0,2.78,-2.89,1.35,.47,.055,white,15);
  B(0,.76,-2.84,.54,.19,.05,butter,56);
  R(0,.41,-2.81,2,.14,.13,metal,2);
  for(let j=0;j<4;j++)B(0,1.89+.072*j,-2.82,1.8,.036,.07,metal);
  return
 }
 const ivory=cover?'#fff3cb':'#ded2b7',chrome='#f6e0af',dark='#112534';
 put('chassis',0,0,0,1,1,1,c,2);
 put('cabin',0,0,0,1,1,1,dark,53);
 put('cap',0,0,0,1,1,1,ivory,2);
 for(let i of [-1,1]){
   for(let j of [-1,1]){
    O(i*.855,.62,j*1.17,.49,.71,1.36,c,2);
    T(i*1.008,.345,j*1.18,.735,.19,.735,rubber,0,0,halfPi);
    T(i*1.112,.345,j*1.18,.524,.035,.524,ivory,8,0,halfPi);
    T(i*1.135,.345,j*1.18,.396,.036,.396,dark,0,0,halfPi);
    O(i*1.167,.345,j*1.18,.14,.315,.315,chrome,2)
   }
   beam(i*.74,.963,-1.45,i*.61,1.532,-1.196,.098,c,2);
   beam(i*.746,.968,1.044,i*.626,1.535,.682,.084,ivory,2);
   beam(i*.903,.951,-.31,i*.81,1.49,-.33,.095,c,2);
   R(i*.97,.939,-.087,.056,.049,2.07,chrome,8);
   R(i*1.035,.682,0,.035,.086,1.86,ivory,8);
   R(i*1.04,.345,0,.081,.07,1.91,metal,2);
   R(i*1.018,.819,-.14,.071,.051,.26,ivory,8);
   beam(i*.87,1.02,.69,i*1.11,1.13,.66,.047,chrome,8);
   O(i*1.133,1.164,.67,.232,.217,.16,c,2);
   O(i*.712,.78,1.674,.5,.5,.45,c,2);
   O(i*.712,.786,1.826,.42,.42,.24,dark);
   O(i*.712,.786,1.887,.365,.365,.17,chrome,8);
   O(i*.712,.786,1.925,.302,.302,.142,'#fff8c4',3);
   O(i*.706,.755,-1.822,.32,.4,.26,dark);
   O(i*.706,.755,-1.87,.29,.38,.22,chrome,8);
   O(i*.706,.765,-1.936,.234,.311,.148,'#ff1517',3);
   O(i*.708,.828,-1.994,.164,.12,.094,'#ff8550',3);
   O(i*.706,.544,-1.86,.22,.032,.118,c,2)
 }
 for(let j of [-1,1]){
   R(0,.352,j*1.91,1.81,.147,.248,dark);
   R(0,.399,j*1.939,1.81,.082,.212,chrome,50);
   for(let i of [-1,1])R(.488*i,.374,1.994*j,.117,.268,.166,dark);
 }
 R(0,.67,1.945,.94,.398,.101,dark);
 for(let j=-2;j<3;j++)R(0,.666+j*.066,2.002,.837,.022,.024,ivory,8);
 R(0,.648,-1.979,.563,.207,.055,dark);
 B(0,.648,-2.014,.525,.153,.014,ivory,56);
 for(let j of [-1,1]){
   O(0,.937,j*1.858,.18,.16,.09,chrome,8);
   R(0,.943,j*1.851,.654,.033,.051,chrome,8)
 }
 if(c==='#e53327'||c==='#12b8bc'){
   for(let j of [-1,1])R(0,1.726,-.271+j*.509,1.54,.076,.08,dark);
   R(0,1.914,-.259,1.21,.345,1.19,'#9b503e',52);
   for(let side of [-1,1]){
    R(side*.59,1.93,-.259,.07,.063,1.19,chrome,50);
    R(side*.378,1.91,-.873,.154,.11,.049,'#331922',52);
    R(side*.378,1.91,-.9,.111,.071,.01,'#e7ad51',8)
   }
   for(let i of [-1,1])R(i*.382,1.92,-.259,.09,.369,1.203,'#523022',52);
   R(0,1.936,-.866,.27,.076,.047,dark)
 }
 if(c==='#ffbb1f'){
   R(0,1.785,0,.69,.26,.37,'#ffda38',3);
   for(let d of [-1,1])for(let j=-5;j<=5;j++)B(1.035*d,.81,j*.156,.04,.094,.151,j%2?rubber:ivory)
 }
 if(blink&&g.time%.43<.22)O(blink*.79,.845,-2.051,.29,.18,.1,'#ffab18',3)
}
function signalHead(e){
 const s=signal(e),horizontal=index===0;
 const on=[s==='red'||s==='both'||s==='blinkRed',s==='both'||s==='blinkYellow',s==='green'||s.startsWith('arrow')];
 const blink=s.startsWith('blink')&&g.time%1>.57;
 const x=city.side*1.86,y=5.08;
 R(x,y,7.92,horizontal?2.56:.99,horizontal?.96:2.54,.52,index===2?'#e79024':'#22283a');
 for(let j=0;j<3;j++){
  const a=x+(horizontal?1-j:0)*.78,b=y+(horizontal?0:1-j)*.78;
  O(a,b,7.626,.704,.704,.28,'#151422');O(a,b,7.53,.569,.569,.21,on[j]&&!blink?['#ff2313','#ffae17','#00ee86'][j]:'#372e39',on[j]&&!blink?3:0)
 }
 if(s.startsWith('arrow')){R(x+1.05,y,7.92,1.14,1.03,.49,rubber);B(x+1.05,y,7.61,1,1,.08,white,s==='arrowRed'?22:23)}
}
let carShadows=[],carLamps=[];
function movingWorld(){
 drift();airship();
 carShadows.length=0;carLamps.length=0;if(cover)heroScene();

 for(let e of g.events){
  if(Math.abs(e.at-g.d)>126)continue;
  const p=corner(e);
  group(p.x,0,p.z,p.a,()=>{
    group(0,2.5,0,0,()=>signalHead(e));
  })
 }
 if(!cover)for(const car of g.cars){
   if(car.pair&&car.at-g.d<120&&car.at-g.d>8)launchPad(car)
 }
 for(const a of visibleTraffic){
  if(a.z>112||a.z< -4)continue;
  const p=routePose(g.d+a.z,city.side*1.75+a.offset);
  carShadows.push(p.x,p.z,Math.cos(p.a),Math.sin(p.a));carLamps.push(...(a.front?[.81,.487,.18,-1]:[.74,.04,.016,-1]));
  group(p.x,0,p.z,p.a+(a.front?Math.PI:0)+(a.slip||0),()=>vehicle(a.c,a.bus,a.blink));

 }
 if(index===0||index===2){
  const p=eyePose();
  for(let j=0;j<75;j++){
   const y=8-((rnd(j)*8+g.time*.95)%8),x=p.x+Math.floor(-p.x/26)*26,z=p.z+Math.floor(-p.z/32)*32;
   const u=(rnd(j+3)*26-x+39)%26-13,v=(rnd(j+8)*32-z+48)%32-16;
   put('gem',p.x+u+Math.sin(g.time+j),y,p.z+v,.105,.032,.065,index?'#ffa043':'#ffbdd7',3,g.time+j,g.time*2+j)
  }
 }
}
// Shop interiors, strings of bulbs and street furniture
function streetDetail(side,n,j){
 if(index===0||index===2){
   const y=7.4+rnd(n);
   T(.31*side,y/2,0,.14,y,.14,'#422e43');B(.31*side,y-.27,0,1.99,.095,.1,metal);
   for(let i=-1;i<2;i++){
     const a=i*.64;
     B(a,y-.19,0,.1,.45,.11,metal);
     if(j<8)for(let k=0;k<6;k++){
       const f=t=>y-.11-.87*Math.sin(t*Math.PI/6)+t/6*(rnd(n+6)-rnd(n));
       beam(a,f(k),4*k,a,f(k+1),4*k+4,.036,'#241c3b')
     }
   }
   T(.75*side,y-1.05,0,.49,.98,.49,'#444461');
   if(j===2 && side===1)for(let k=0;k<11;k++){
     const f=i=>y-.35-1.13*Math.sin(i*Math.PI/11);
     beam(-k*1.45,f(k),0,-(k+1)*1.45,f(k+1),0,.048,metal)
   }
 }
 if(j<8&&index===0){
    const f=k=>4.76-.79*Math.sin(k*Math.PI/16);
    for(let k=0;k<16;k++){
     const z=k*1.5,y=f(k);
     beam(0,y,z,0,f(k+1),z+1.5,.03,metal);
     O(0,y-.14,z,.17,.24,.17,'#ffd486',3);
     if(k%4===2){
      O(0,y-.39,z,.39,.57,.39,'#ff5423',57);
      T(0,y-.12,z,.26,.069,.26,rubber);T(0,y-.67,z,.22,.049,.22,rubber)
     }
    }
 }
 if(index===3||index===1){
  T(0,3.25,0,.1,6.5,.1,metal);R(0,6.28,0,.49,.82,.49,butter,3);T(0,6.76,0,.74,.14,.74,metal);O(0,6.92,0,.31,.37,.31,metal);
  if(j<8)for(let k=0;k<12;k++){
   const f=t=>5.6-.81*Math.sin(t*Math.PI/12);
   beam(0,f(k),k*2,0,f(k+1),k*2+2,.025,metal);
   O(0,f(k)-.08,k*2,.145,.2,.145,'#ffce6b',3)
  }
 }
}
function pedestrian(n){
 const h=1.51+.27*rnd(n),c=['#d26e21','#ce4b60','#227c78','#575187'][Math.abs(n)%4];
 const v=(rnd(n+14)-.5)*.24;
 for(let x of [-1,1]){
   const foot=x*v;
   beam(.092*x,.74,0,.104*x,.36,foot*.5,.147,'#242137');
   beam(.104*x,.36,foot*.5,.104*x,.089,foot,.123,rubber);
   O(.104*x,.049,foot-.043,.144,.11,.29,'#392c34',51);
   beam(.221*x,h*.747,0,.276*x,h*.57,-foot,.143,c,52);
   O(.276*x,h*.53,-foot,.12,.153,.126,'#bd8165',52)
 }
 O(0,h*.595,0,.515,h*.493,.388,c,52);
 R(0,h*.505,0,.456,h*.243,.345,c,52);
 T(0,h*.783,0,.169,.183,.169,'#d48e71',52);
 O(0,h*.888,0,.314,.392,.312,'#f1ae85',52);
 O(0,h*.931,.028,.357,.329,.368,'#291626',52);
 O(0,h*.789,0,.36,.094,.355,'#edb468',52);
 if(n%2)R(0,h*.656,.196,.333,.415,.183,'#592c20',52);
 if(index===1||n%4===0){
   const y=h+.26;
   T(.235,y-.476,-.116,.023,.974,.023,metal,50);
   O(.235,y,-.116,1.55,.43,1.55,c,52);
   T(.235,y+.197,-.116,.034,.134,.034,metal);
   for(let k=0;k<8;k++)beam(.235,y+.21,-.116,.235+.75*Math.sin(k*.785),y+.03,-.116+.75*Math.cos(k*.785),.011,'#482239')
 }
}
// Lanterns are modelled at street scale. The same forms reflect in the wet road.
function silkLamp(x,y,z,size,shade='#ed2d14'){
 const r=size;
 O(x,y,z,r,r*1.26,r,shade,57);
 for(let k of [-1,1]){
   T(x,y+r*.592*k,z,r*.45,r*.092,r*.45,'#321120');
   T(x,y+r*.548*k,z,r*.526,r*.027,r*.526,'#ffab56',8)
 }
 T(x,y-r*.753,z,.023,.241*r,.023,'#ff7350',8);
 T(x,y-r*.92,z,.082*r,.233*r,.082*r,'#ca2333',8)
}
function overhead(seed){
 if(index!==0)return;
 for(let side of [-1,1]){
   const offset=side===-1?0:5;
   for(let j=-2;j<=2;j++){
    const z=j*20+offset;
    const height=8.96+.78*rnd(seed+17*j+side);
    const X=t=>side*(8.6-t*4.3),Z=t=>z+4.83*t,Y=t=>height-1.15*Math.sin(t*2.7);
    T(X(0),height*.5,z,.115,height,.115,metal);
    beam(X(0),height-1.4,z,X(1),Y(1),Z(1),.044,'#201728');
    beam(X(0),height,z,X(1),Y(1),Z(1),.058,'#201728');
    for(let k=1;k<=5;k++){
     const t=k/5,x=X(t),y=Y(t),u=Z(t);
     beam(X(t-.2),Y(t-.2),Z(t-.2),x,y,u,.024,'#161321');
     const r=k===5?.53:.4+(k%2)*.068;
     T(x,y-.115,u,.018,.31,.018,metal);
     silkLamp(x,y-.68*r-.18,u,r,k%2?'#f03819':'#ff8545')
    }
   }
 }
}
function drift(){
 if(index!==0)return;
 for(let j=0;j<58;j++){
   const seed=152*index+j*3.17,wind=g.time*(.37+rnd(j)*.74);
   const x=rnd(seed+4)*110-55,z=34+128*rnd(seed+5);
   const y=9+((rnd(seed+2)*48+wind)%50);
   const a=rnd(seed+7)*6.28;
   {
    const r=.28+rnd(seed+3)**3*1.27;
    const fade=clamp((59-y)*.2,0,1);
    group(x+Math.sin(a+wind*.12)*3,y,z,0,()=>{
     if(fade<.045)return;
     const d=r*fade;
     R(0,0,0,d,1.33*d,d,'#fa5626',57,a,.14*Math.sin(a+wind*.42));
     O(0,-.35*d,-.44*d,.46*d,.47*d,.19*d,'#ffd569',3)
    })
   }
 }
}
// A ribbed copper airship on the evening parcel route.
function airship(){
 if(index===0||index===1||index===3)return;
 const z=125;
 const x=-6+16*Math.sin(g.time*.055);
 group(x,34+Math.cos(g.time*.17),z,1.29,()=>{
   O(0,0,0,6.7,6.75,22.5,'#ffc277',2);
   for(let k=-4;k<=4;k++){
     const r=6.79*Math.sqrt(1-(k*2.21/11.25)**2);
     T(0,0,k*2.21,r,.19,r,'#742e33',52,0,0,halfPi)
   }
   for(let side of [-1,1]){
    O(0,side*2.3,-8,1.13,4.37,4.75,'#9a3634',2);
    O(side*2.3,0,-8,5,.62,5,'#94292b',2);
    beam(side*1.41,-2,2,side*.85,-3.91,2,.18,metal);
    O(0,side*4.37,-8,.38,.37,.44,'#ff8a46',3)
   }
   R(0,-4,0,1.9,1.59,6.64,'#863925');
   for(let k=-3;k<=3;k++)B(0,-3.91,k*.837,1.99,.61,.59,'#ffe491',3);
   R(0,-5.1,0,1.2,.61,4.45,'#502830')
 })
}
