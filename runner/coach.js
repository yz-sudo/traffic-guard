'use strict';
// Coach-built mail van. Local +z is forward. Components are instanced with the street meshes.
function mailVan(){
 const red='#c82021',claret='#691327',cream='#ffe2aa',black='#050912',gold='#ffc778',metal='#a6c5d1',nut='#965131';
 const polished=50, tyre=51, canvas=52, glass=53, paint=54;
 const chrome=(...a)=>R(...a,metal,polished);
 const stripe=(...a)=>beam(...a,metal,polished);
 put('postalBody',0,0,0,1,1,1,red,paint);
 put('postalGlass',0,0,0,1,1,1,black,glass);
 put('postalRoof',0,0,0,1,1,1,cream,paint);
 R(0,.265,0,1.86,.195,3.99,black,tyre);
 // Headlight lenses, turn indicators and grille
 for(const side of [-1,1]){
  const x=.712*side;
  O(x,.747,2.033,.515,.51,.262,red,paint);
  O(x,.747,2.092,.465,.465,.191,metal,polished);
  O(x,.747,2.113,.402,.402,.206,black,tyre);
  O(x,.747,2.154,.359,.359,.163,'#ffc965',3);
  for(let j=-3;j<=3;j++)R(x+j*.038,.742,2.234-.0029*j*j,.007,.283-.012*j*j,.007,'#ffa665',8);
  O(x,.75,2.23,.148,.146,.042,'#fff4b6',8);
  for(let m of [-1,1])beam(x-.151,.74+m*.063,2.227,x+.151,.74+m*.063,2.227,.007,'#f5bb8d',8);
  R(x,1.056,2.054,.256,.097,.102,metal,polished);
  R(x,1.055,2.077,.214,.068,.079,'#ff6f1c',8);
  R(x,.79,-2.096,.16,.386,.15,metal,polished);
  R(x,.79,-2.143,.124,.31,.096,'#ff2811',3);
  for(let i of [-1,1]){
   R(side*.637,.377,2.167*i,.109,.296,.137,black,tyre);
   R(side*.637,.377,2.202*i,.097,.276,.089,metal,polished)
  }
 }
 for(const i of [-1,1]){
  R(0,.378,2.069*i,2.07,.162,.265,cream,paint);
  chrome(0,.404,2.101*i,2.072,.047,.235);
  chrome(0,1.202,2.106*i,1.66,.039,.046);
  R(0,.389,2.225*i,.627,.168,.026,black,tyre);
  B(0,.389,2.246*i,.597,.15,.023,cream,55)
 }
 for(let j=0;j<5;j++)R(0,.561+j*.046,2.142,.672-j*.032,.023,.011,black,tyre);
 O(0,.982,2.135,.298,.297,.045,metal,polished);
 O(0,.982,2.153,.242,.242,.048,'#631325',paint);
 R(0,.982,2.179,.159,.112,.01,gold,8);
 for(let s of [-1,1]){
  beam(0,.971,2.187,.078*s,1.03,2.187,.01,claret);
  for(let j=0;j<3;j++)beam(.176*s,1.008-j*.035,2.152,(.409-.044*j)*s,1.036-j*.039,2.139,.019,gold,8);
  beam(.016*s,1.224,2.107,.016*s,1.878,1.803,.042,cream,paint);
  const X=s*.405;
  beam(s*.247,1.26,2.102,s*.677,1.314,2.041,.02,black);
  beam(s*.39,1.23,2.113,s*.564,1.323,2.081,.017,metal,polished);
  beam(s*.82,1.185,2.022,s*.757,1.878,1.725,.112,cream,paint);
  beam(s*.952,1.19,1.77,s*.888,1.879,1.469,.072,cream,paint);
  stripe(s*.996,1.191,1.37,s*1.254,1.487,1.402,.039);
  O(s*1.25,1.51,1.391,.2,.278,.14,metal,polished);
  for(const z of [-1.723,-.796,.264,1.492]){
   beam(s*1.001,1.197,z,s*.932,1.878,z*.95-.061,.081,cream,paint);
   beam(s*.998,1.256,z-.055,s*.926,1.846,z*.95-.119,.024,black,tyre)
  }
  for(let j=0;j<2;j++){
   const z=-1.29+j*1.03;
   R(s*.986,1.554,z,.053,.63,.925,cream,paint);
   R(s*1.014,1.562,z,.013,.529,.834,claret,52);
   R(s*1.023,1.562,z,.013,.494,.791,red,paint);
   if(j===0){
    for(let k=-2;k<=2;k++)R(s*1.04,1.55+k*.074,z,.031,.02,.604-Math.abs(k)*.061,gold,8)
   }else{
    R(s*1.045,1.545,z,.018,.286,.44,cream,8);
    for(let k of [-1,1])beam(s*1.057,1.53,z,s*1.057,1.678,z+.22*k,.021,red,8)
   }
  }
  R(s*1.005,1.2,0,.055,.046,3.726,metal,polished);
  R(s*1.019,1.145,0,.027,.019,3.64,gold,8);
  R(s*.934,1.89,-.112,.081,.083,3.75,cream,paint);
  stripe(s*.972,1.862,-1.906,s*.972,1.862,1.63,.021);
  for(let z of [.247,-.738]){
   beam(s*1.037,.467,z,s*1.031,1.186,z,.012,claret);
   R(s*1.058,1.031,z+.196,.053,.045,.228,metal,polished)
  }
  chrome(s*1.011,.376,.01,.064,.061,1.77);
  for(let i=0;i<6;i++)R(s*1.019,.763+i*.05,-1.83,.04,.021,.238,claret,52);
  for(const z of [-1.283,1.33]){
   // Raised fender, rubber wheel, white side wall and domed hub
   for(let j=0;j<18;j++){
    const a=j*Math.PI/18,b=(j+1)*Math.PI/18;
    for(let [r,t,w,c,m] of [[.428,1.013,.14,red,paint],[.414,1.073,.031,metal,polished]]){
     beam(s*t,.398+r*Math.sin(a),z+r*Math.cos(a),s*t,.398+r*Math.sin(b),z+r*Math.cos(b),w,c,m)
    }
   }
   const layer=(x,r,thick,c,m)=>T(s*x,.405,z,r,thick,r,c,m,0,halfPi);
   layer(.986,.806,.241,black,tyre);layer(1.095,.733,.043,'#512334',tyre);
   layer(1.117,.618,.034,cream,52);layer(1.138,.502,.026,metal,polished);
   layer(1.159,.449,.026,'#501829',paint);layer(1.18,.342,.028,metal,polished);
   O(s*1.181,.405,z,.117,.32,.32,metal,polished);
   for(let j=0;j<8;j++)O(s*1.178,.405+Math.sin(j*.785)*.193,z+.193*Math.cos(j*.785),.024,.044,.044,black,tyre)
  }
  // Chromed basket and load stops
  for(let z of [-1.46,-.32,.83])stripe(s*.886,1.966,z,s*.72,2.259,z,.041);
  for(let y of [2.212,2.35])stripe(s*.753,y,-1.59,s*.753,y,1.058,.036);
  for(let j=0;j<6;j++)stripe(s*.752,2.22,-1.56+j*.516,s*.752,2.346,-1.56+j*.516,.023);
 }
 for(let j=0;j<9;j++)stripe(-.736,2.211,-1.57+j*.327,.736,2.211,-1.57+j*.327,.041);
 function bag(x,y,z,w,h,d,c){
  R(x,y,z,w,h,d,c,52);
  for(let j of [-1,1]){
    R(x+j*w*.334,y,z,.049,h+.028,d+.02,'#3c1c1c',52);
    R(x+j*w*.334,y+.035,z+d*.51,.067,.093,.018,gold,50);
    for(let k of [-1,1])R(x+j*w*.478,y+h*.365,z+k*d*.464,.081,.081,.086,'#d48932',50);
    R(x+w*.5*j,y,z,.025,.044,d*.96,'#301520',52)
  }
  R(x,y,z+d*.527,w*.23,.046,.068,nut,52)
 }
 bag(-.04,2.394,.44,1.32,.349,.82,'#9f4526');bag(.119,2.693,.413,.89,.243,.674,'#db9044');
 bag(-.174,2.465,-.53,.902,.48,.914,'#34514f');bag(.45,2.36,-.776,.38,.28,1.176,'#805134')
}
function heroCamera(){
 const narrow=W/H<1.1;
 return {x:-3.67+Math.sin(g.time*.19)*.106,z:2.6+Math.cos(g.time*.19)*.148,a:.069+.009*Math.sin(g.time*.19)}
}
function heroScene(){
 const narrow=W/H<1.1,z=narrow?10.13:9.06;
 const x=narrow?-3.18:-3.14+Math.min(3.87,1.68*W/H);
 const r=narrow?-2.42:-2.096;
 group(x,0,z,r,mailVan);
 carShadows.push(x,z,Math.cos(r),Math.sin(r));carLamps.push(1,.58,.218,1)
}

