'use strict';
// The postman's companion, drawn in layers so the head, scarf and cap can move independently.
const navy='#0a1029',creamPaper='#fff1c8',postalRed='#ef4428',darkRed='#a22729',brass='#ffb82c';
function pooch(breeze){
 const D=navy,L=creamPaper,G='#f69229',C='#c75420';
 const fill=(p,c,w=4)=>shape(p,c,D,w);
 const t=g.time;
 at(0,0);
 ctx.lineJoin='round';ctx.lineCap='round';
 at(57,54);ctx.rotate(Math.sin(t*3)*.054);
 fill('M-4 5Q39 -38 103 -12C164 17 187 -49 243 -49Q233 -27 238 -22L267 -13C223 -7 213 37 144 32Q54 18 10 46Z',postalRed);
 shape('M62 9C95 -23 156 41 227 -31C169 62 129 7 62 9','#ff8a31');
 shape('M21 27Q54 -4 108 9Q175 35 216 4Q186 48 102 24Q58 16 31 37Z',darkRed);
 shape('M201 -38L216 -26L212 6L201 13L204 -20L192 -30Z',L);
 end();
 fill('M-61 56Q-92 89 -97 160L120 174Q105 75 62 42Z','#21646b');
 shape('M59 77Q82 91 113 161L26 155Z','#123946');
 fill('M-80 74L-21 91L-57 135L-81 102Z',brass,3);
 fill('M43 79L-1 96L42 137L67 83Z',brass,3);
 fill('M-79 44Q-65 96 15 99L70 76Q119 80 90 46Q11 76 -79 44Z',postalRed);
 shape('M-66 60Q-46 86 32 75Q72 69 84 63Q16 117 -66 60Z',darkRed);
 fill('M53 61Q81 42 96 57L85 87Q71 95 50 83Z',postalRed,3);
 at(0,-1+2*Math.sin(t*2.6));ctx.rotate(.033*Math.sin(t*1.6)+breeze);
 fill('M-74 -23C-89 -59 -92 -120 -73 -125Q-48 -123 -9 -80Q25 -80 43 -70Q75 -103 103 -94Q114 -77 91 -15Q110 10 105 22L116 20L101 42L110 42Q90 80 20 79Q-60 85 -87 47Q-111 28 -92 1Q-90 -13 -74 -23Z',G,5);
 shape('M-71 -97Q-82 -91 -69 -45L-32 -77Z','#9c3921');
 shape('M49 -61Q83 -92 96 -84L79 -29Z','#923629');
 shape('M63 -61Q79 -77 88 -74L81 -48Z','#fa9470');
 shape('M82 -54Q68 -28 79 -3L98 15L90 12L99 30Q82 45 51 59L3 71Q78 82 101 47L94 48L109 25L100 27Q102 8 87 -15L101 -67Z',C);
 shape('M-87 -3Q-70 -37 -46 -28Q-21 -22 -28 -4Q-24 -42 14 -51Q52 -57 71 -39Q27 -92 -48 -65Z','#d65a1e');
 shape('M-91 14Q-85 -11 -67 -10Q-63 -1 -61 10Q-39 -6 -12 10Q13 37 45 19L68 10L61 21L86 19Q79 36 63 47L79 44Q55 72 1 75Q-71 77 -87 39Z',L);
 fill('M-79 21Q-53 36 -9 23Q3 22 9 15Q-5 63 -41 62Q-67 61 -79 21Z','#502334',3);
 shape('M-61 45Q-49 37 -27 42L-17 49Q-43 72 -61 45Z','#fc7061');
 shape('M-83 19Q-65 5 -52 13Q-35 9 -19 15L-7 23Q-43 42 -83 24Z',L);
 shape('M-81 23Q-62 34 -53 21Q-39 34 -13 23M-53 18L-53 21',null,D,3);
 fill('M-74 7Q-70 -3 -47 -1Q-31 0 -36 9Q-44 23 -57 21Q-71 17 -74 7Z',D,2);
 oval(-58,5,9,2.5,'#93a899');
 for(const [x,y,s] of [[-68,-15,.8],[15,-11,1]]){
   at(x,y,s);const b=Math.sin(t*1.45)>.996?.09:1;
   oval(0,0,8,12*b,D);if(b===1){dot(-2,-5,3.3,'#ffffeb');dot(3,4,1.58,'#ffffff')}
   oval(4,-20,9,4.3,'#ffecb2');end()
 }
 oval(34,9,10.8,4.9,'#e76c3c');
 for(let j=0;j<3;j++){dot(-28+j*4,13-j%2*4,1.6,C);line([27+j*6,11,30+j*6,6],'#b64429',.9)}
 // Wool cap with gilded postal wings
 at(-14,-62);ctx.rotate(-.135);
 fill('M-61 -10Q-78 -40 -49 -55Q-4 -80 46 -54Q76 -40 68 -5Q66 9 53 12Q6 -17 -61 -10Z','#266773',4.5);
 shape('M-57 -32Q-36 -68 11 -61Q-21 -51 -26 -35Z','#57a195');
 shape('M13 -62Q45 -44 36 -20L65 -9Q76 -50 13 -62Z','#194152');
 shape('M-23 -29Q-22 -52 2 -63M36 -21Q42 -47 6 -64',null,D,2);
 oval(2,-65,10,4,D);
 fill('M-62 -26Q11 -38 65 -7L55 11Q-7 -15 -63 -7Z',D,3);
 shape('M-61 -21Q-7 -34 58 -5',null,brass,3);
 fill('M-56 -12Q-21 -18 21 -6Q-30 6 -99 2Q-115 -2 -100 -9Q-85 -13 -56 -12Z','#214651',4);
 shape('M-97 -4Q-60 1 3 -7',null,'#ebad41',2.7);
 dot(50,-2,4,brass);dot(-18,-22,16,brass,D,3);
 box(-28,-29,20,14,D,1.4);line([-28,-28,-18,-21,-8,-28],L,2);
 for(let k of [-1,1])for(let j=0;j<3;j++)line([-18+k*17,-25+j*4,-18+k*(32-j*5),-26+j*4],brass,2.4);
 end();end();end()
}

// Fine upholstery grain is baked once. Light and wear stay attached to the wheel.
let leatherTile;
function leather(){
 if(!leatherTile){
  const a=document.createElement('canvas');a.width=a.height=256;
  const b=a.getContext('2d'),f=b.createImageData(256,256),rand=splitRand(581);
  for(let i=0;i<f.data.length;i+=4){
    const val=rand(),k=val>.5?255:5;
    f.data[i]=k;f.data[i+1]=k;f.data[i+2]=k;f.data[i+3]=Math.abs(.5-val)*51
  }
  b.putImageData(f,0,0);leatherTile=a
 }
 return ctx.createPattern(leatherTile,'repeat')
}
function steelRim(x,y,r){
 dot(x,y,r+4,'#030611');
 dot(x,y,r,grad(y-r,r*2,'#e8c7a7','#493d3e','#81a2b8','#192538','#0a101c','#dda071','#261f20'));
 dot(x,y,r-2,grad(y-r,r*2,'#202a3b','#030610','#111c26','#626879','#0d1220'));
 dot(x,y,r-6,'#050916',grad(y-r,r*2,'#030916','#495466','#eed5ba'),1.3)
}
function metering(x,y,v,rpm){
 at(x,y);
 const amber='#ffbd6c',cold='#c1edf5',r=79;
 steelRim(0,0,r);
 dot(0,0,r-7,glow(4,15,81,'#0c1119','#121e29','#101824','#132337','#070b15'));
 dot(0,0,56,null,'#7987966b',.8);
 function sweep(a,b,rad,c,w){
   ctx.beginPath();ctx.arc(0,0,rad,a,b);paint(null,c,w)
 }
 const angle=t=>2.35+4.71*t;
 for(let j=0;j<=60;j++){
   const turn=angle(j/60),big=j%10===0;
   at(0,0);ctx.rotate(turn);
   line([big?55:j%5?64:60,0,69,0],j>49?'#ff6c4a':big?'#ffdfad':'#8ea6bb',big?2.2:.95);
   end();
   if(big)txt(''+(rpm?j/10:j*(index===1||index===2?2:3)),44*Math.cos(turn),44*Math.sin(turn),12,'#ffe0ae',600)
 }
 sweep(angle(0),angle(.827),71,'#7099a2',1.4);sweep(angle(.836),angle(1),71,'#ff7040',2);
 txt(rpm?'× 1000':(index===1||index===2?'MPH':'km/h'),0,31,8,'#ffd5a2',600);
 txt(rpm?'RPM':'TOURING',0,-18,7,'#a8aca2',600);
 at(0,0);ctx.rotate(angle(v));
 ctx.shadowColor='#ff4616';ctx.shadowBlur=7;path([-15,-2,66,-.8,66,1,-15,2],'#ff6329');line([11,0,65,0],'#ffde83',1.1);end();
 dot(0,0,12,grad(-12,24,'#9c99a1','#373d48','#090d15'));dot(0,0,9,'#131923');
 dot(0,0,4,grad(-4,8,'#fff7d5','#563f34','#ffca89'));
 // Curved glass picks up the bright sliver of the windscreen.
 shape('M-69 8Q-69 -70 5 -70 Q39 -70 59 -37Q2 -53 -69 8Z',grad(-71,74,'#fafaff39','#7bb9fd04'));
 sweep(3.68,4.95,73,'#c5d9fc80',1.1);sweep(.94,2.02,73,'#ffc68873',.9);
 end()
}
function vent(x,y){
 at(x,y);box(-103,-32,206,64,grad(-32,64,'#161c24','#8e8986','#090b0f','#2c3440','#949ba1'),18,'#02060b',3);
 box(-99,-28,198,56,'#03060c',15);
 for(let j=-3;j<=3;j++)box(-91,j*7.5,182,4.1,grad(j*7.5,4,'#626878','#191d24','#090b11'),1.6);
 for(let j of [-28,28])box(j,-26,2,52,'#0b0d14');
 box(-20,-4,40,11,grad(-4,10,'#afbdc3','#514746','#11141c'),4,'#060812',1);
 end()
}
function soundUnit(){
 box(-116,-43,232,86,grad(-43,86,'#c6b9a4','#433c3c','#121722','#141820','#929294'),11,'#05060b',4);
 box(-112,-39,224,78,grad(-39,78,'#303241','#12151c','#090e18'),10);
 box(-87,-31,174,40,'#060c10',6,'#60564c',1.5);
 box(-85,-29,170,36,grad(-29,36,'#362319','#231d19','#5b341f'),4);
 lightOrb(-3,-14,76,'#ff6917',.18);
 for(let j=-19;j<=19;j++)line([j*4.2,-26,j*4.2,j%4?-22:-18],'#ffd98e',.81);
 txt(city.en+'   FM',0,-6,12,'#ffca7c',700);line([47,-28,47,5],'#ff571c',1.7);
 for(let j=-2;j<=2;j++){
  box(j*24-10,15,20,16,grad(15,16,'#777678','#484347','#121621','#343035'),3,'#040508',1.5);
  if(j===index-2)box(j*24-5,17,10,1.6,'#ffa54d')
 }
 for(let i of [-1,1]){
  steelRim(83*i,21,13);dot(83*i,21,8,grad(13,16,'#585966','#131722'));line([83*i,13,83*i,17],'#ffc682',1.4)
 }
}
function cockpitArt(){
 const bounce=g.land>0?Math.sin((.32-g.land)*24)*Math.pow(g.land/.32,2):0;
 const base=H*((portrait?.752:.779)+g.lift*.0045+bounce*.018),w=X,z=Math.min(1,W/(portrait?850:1240)),angle=g.steer*.56+g.turn*.79+.004*Math.sin(g.d*.77);
 const night='#050914';
 // Interior shadows, the curved hood and its reflections.
 box(0,0,W,base,glow(X,Y,Math.hypot(X,Y),'#03081000','#03081000','#0205142d','#020418ae'));
 for(let side of [-1,1]){
  at(side>0?W:0,0,-side,1);
  const e=portrait?29:64;
  path([0,0,e,0,0,base*.8],sheen(0,0,e,0,'#030610','#111929','#252835','#61718b'));
  line([e,0,0,base*.8],'#b3caff8b',1.8);
  end()
 }
 at(X,base);
 ctx.beginPath();ctx.moveTo(-w,-3);ctx.quadraticCurveTo(0,-107,w,-3);ctx.lineTo(w,46);ctx.lineTo(-w,46);paint(grad(-55,59,'#ff8764','#931b30','#41142b','#170f19','#070b15'),night,3);
 for(let s of [-1,1]){
  at(0,0,s,1);path([w*.167,-48,w*.81,-10,w*.57,-16,w*.139,-46],sheen(80,-38,260,40,'#ffa54d5c','#ffd3819e','#ff583100'));
  line([w*.27,-38,w*.65,-16],'#491527',2);
  // Blackened wiper blades
  line([w*.83,2,w*.54,-19,w*.196,-22],'#050710',6);
  line([w*.615,-18,w*.186,-24],'#596279',1);
  end()
 }
 box(-w,-4,W,H-base+5,grad(-4,164,'#383f48','#151725','#070b12','#0b1019','#04050a'));
 box(-w,1,W,130,leather());
 box(-w,-3,W,2,'#cea18b9e');
 ctx.setLineDash([6,3]);line([-w,21,w,21],'#cc917080',1);ctx.setLineDash([]);
 box(-w,30,W,78,grad(30,78,'#09090e','#c8a686','#51342d','#432b2b','#302127','#16121c','#4c3832','#99938b','#04060b'));
 for(let j=0;j<70;j++){
  ctx.beginPath();let y=37+rnd(j+343)*62;ctx.moveTo(-w,y);
  ctx.bezierCurveTo(-w*.42,y+13*rnd(j),w*.51,y-18*rnd(j-1),w,y+1);paint(null,j%3?'#0b040c37':'#ffbb8121',rnd(j)*1.3)
 }
 box(-w,109,W,3,'#080c14');
 at(0,0,z);
 if(!portrait){
  at(-387,63);soundUnit();end();vent(386,61);
  at(450,2,.22);ctx.rotate(-.096+.02*Math.sin(g.time*2.1));at(0,-168);pooch(.034*Math.sin(g.time*2.6));end();end();
  box(417,-5,72,9,grad(-5,9,'#ffb565','#20151c','#100d1c'),4)
 }
 ctx.shadowBlur=20;ctx.shadowColor='#010513';ctx.shadowOffsetY=5;
 shape('M-302 137Q-245 -11 -198 -17C-147 -29 145 -29 200 -17Q253 -7 302 137Z',grad(-30,116,'#536178','#151e2c','#080b13','#040610'));
 ctx.shadowBlur=0;
 shape('M-271 135Q-235 -1 -188 -4Q0 -22 188 -4Q235 -1 271 135Z','#060a11','#424655',2);
 const mph=index===1||index===2,speed=g.v*(mph?2.237:3.6);
 metering(-126,76,Math.min(1,speed/(mph?120:180)),false);metering(126,76,.1+g.v/50,true);
 box(-46,21,92,76,'#070d13',13,'#222b37',2);
 lightOrb(0,72,58,'#3fb7db',.14);
 txt(String(Math.round(speed)).padStart(2,'0'),0,39,32,'#ffecd0',660);
 txt(mph?'MPH':'km/h',0,62,12,'#e7b376',650);
 for(let side of [-1,1]){
   const on=g.blink===side&&g.time%.62<.36;
   txt(side<0?'◀':'▶',side*27,15,15,on?'#4affbe':'#36434b');if(on)lightOrb(side*27,15,22,'#14ff81',.6)
 }
 syncWheel(base,z,angle);end();
 // Moving pools of light line up with the street lamps. No screen readback.
 const block=Math.min(4,Math.max(0,Math.round((g.d-27)/154)));
 const delta=g.d-(27+154*block-3.6);
 const nearest=clamp(Math.round(delta/24),-2,2)*24;
 const dist=delta-nearest;
 const amount=Math.exp(-.043*dist*dist);
 if(amount>.005){
   const side=city.side,x=side*(w*.34-dist*54+g.x*43);
   ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=amount;
   ctx.beginPath();ctx.moveTo(-w,-3);ctx.quadraticCurveTo(0,-107,w,-3);ctx.lineTo(w,H);ctx.lineTo(-w,H);ctx.clip();
   oval(x,6,445,272,glow(x,6,322,'#ffb26d45','#f1804422','#dd772100'));
   oval(x,-16,140,64,glow(x,-16,67,'#fff5c882','#ff955425','#ff944400'));
   oval(-x,24,315,220,glow(-x,24,215,'#acd9ff24','#4b85da00'));
   ctx.restore()
 }
 end()
}

