// Metres, y up. Local +z follows the current street.
const cinema=(()=>{
const canvas=$('world'),gl=canvas.getContext('webgl2',{alpha:false,antialias:!mobileGPU,preserveDrawingBuffer:false});
if(!gl){
 document.body.innerHTML='<div style="padding:12vh 9vw;color:#fff0c7"><h1>星夜飞驰</h1><p>浏览器未能开启 WebGL 2。请开启硬件加速，或用新版 Chrome、Edge 或 Safari 打开游戏。</p></div>';
 throw Error('WebGL 2 required')
}
canvas.addEventListener('webglcontextlost',e=>{
 e.preventDefault();cancelTouches();dialog='lost';soundscape();$('shade').hidden=false;
 $('panel').innerHTML='<h1>画面已暂停</h1><p>图形设备暂时不可用。重新载入后可从城市起点出发，已保存的最高分不受影响。</p><button id="reload">重新载入</button>';
 $('reload').onclick=()=>location.reload()
});
const vs=`#version 300 es
precision highp float;
layout(location=0) in vec3 vertex;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 axisX;
layout(location=3) in vec3 axisY;
layout(location=4) in vec3 axisZ;
layout(location=5) in vec3 center;
layout(location=6) in vec4 paint;
uniform vec3 eye,sun,anchor;
uniform vec4 camera;
uniform float horizon;
uniform bool shadowPass;
out vec3 pos,norm,uv,shadowCoord;
out vec4 tint;
out float distanceZ;
void main(){
 mat3 axes=mat3(axisX,axisY,axisZ);
 pos=center+axes*vertex;
 norm=normalize(axes*(normal/vec3(dot(axisX,axisX),dot(axisY,axisY),dot(axisZ,axisZ))));
 tint=paint;uv=vertex;
 if(paint.a>9.5)uv.x=normal.z>0.?-vertex.x:vertex.x;
 vec3 side=normalize(cross(vec3(0,1,0),sun)),up=cross(sun,side);
 vec3 a=pos-anchor;
 shadowCoord=vec3(dot(side,a)/81.,dot(up,a)/81.,-dot(sun,a)/165.);
 if(shadowPass){gl_Position=vec4(shadowCoord,1.);return;}
 vec3 p=pos-eye;
 float z=dot(p.xz,camera.xy),x=dot(p.xz,vec2(camera.y,-camera.x));
 distanceZ=z;
 gl_Position=vec4(x*camera.z,p.y*camera.w+z*horizon,z*1.001-0.30,z);
}`;
const noise=`
float hash(vec2 v){vec3 p=fract(vec3(v.xyx)*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
`;
const fs=`#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 pos,norm,uv,shadowCoord;
in vec4 tint;
in float distanceZ;
uniform vec3 sun,eye,haze,warm;
uniform sampler2DShadow shadows;
uniform sampler2D badges,atlas,mirror,leaves,facades;
uniform vec2 frameSize;
uniform bool bounced;
uniform float night;
uniform vec4 cars[10];
uniform vec4 camera;
uniform float horizon;
uniform int nCars;
uniform vec4 carLamps[10];
uniform float time;
out vec4 frag;
${noise}
${materialsGLSL}
void main(){
 vec3 n=normalize(norm),v=normalize(eye-pos),c=tint.rgb;
 float m=round(tint.a);
 if(bounced && (pos.y<.18 || m==4.))discard;
 if(m>49.5){
   c=tint.rgb;
 }else if(m>39.5){
   vec2 cell=vec2(mod(m-40.,2.),floor((m-40.)/2.));
   vec2 tc=clamp(vec2(uv.x+.5,.5-uv.y),.007,.993);
   c=texture(facades,(cell+tc)/vec2(2.,4.)).rgb;
   c*=mix(vec3(.79,.84,.88),vec3(1.,1.,.94),max(0.,dot(n,sun)));
 }else if(m>29.5){
  vec2 cell=vec2(mod(m-30.,3.),floor((m-30.)/3.));
  vec4 twig=texture(leaves,(cell+clamp(vec2(uv.x+.5,.5-uv.y),.003,.997))/3.);
  if(twig.a<.42)discard;
  c=twig.rgb*tint.rgb;
 }else if(m>9.5){
   vec2 tc=vec2(uv.x+.5,.5-uv.y);
   vec2 cell=vec2(mod(m-10.,4.),floor((m-10.)/4.));
   vec4 glyph=texture(atlas,(cell+.015+.97*tc)/4.);
   if(glyph.a<.5)discard;c=glyph.rgb;
 }
 vec3 q=shadowCoord*.5+.5;
 float facing=max(0.,dot(sun,n)),shade=1.;
 if(max(abs(shadowCoord.x),abs(shadowCoord.y))<.995){
  q.z-=.00032+.00029*(1.-facing);
  vec2 off=vec2(.00034,.00013);
  shade=.25*(texture(shadows,q+vec3(off,0))+texture(shadows,q-vec3(off,0))+texture(shadows,q+vec3(off.y,-off.x,0))+texture(shadows,q-vec3(off.y,-off.x,0)));
 }
 float occl=.78+.22*smoothstep(.0,1.45,pos.y);
 float fres=pow(max(0.,1.-abs(dot(n,v))),3.);
 vec3 R=reflect(-v,n);
 vec3 ink=vec3(.024,.047,.127);
 vec3 cool=vec3(.125,.185,.32);
 float pool=shade*smoothstep(.02,.56,facing);
 vec3 blue=vec3(.27,.57,1.);
 vec3 lit=c*cool+vec3(.008,.015,.037);
 float floorLight=exp(-.42*abs(pos.y-2.));
 float lantern=.13+.87*pow(.5+.5*cos(.524*(pos.x+pos.z)+1.4),2.);
 lit+=c*vec3(1.11,.435,.21)*floorLight*lantern;
 lit+=pool*blue*(.39*c+.07);
 float spec=step(.94,dot(R,sun));
 if(m<.5){
   vec2 wall=vec2(pos.x+pos.z,pos.y);
   float stone=noise(wall*3.)*.51+noise(wall*23.)*.21+noise(wall*57.)*.28;
   float rain=noise(wall*vec2(2.7,.27));
   vec2 joint=abs(fract(wall*vec2(.84,2.4))-.5);
   float cut=smoothstep(.46,.5,max(joint.x,joint.y));
   float grout=(.88+.25*stone+.14*rain-.11*cut);
   lit*=grout*(.6+.4*occl);
   lit+=fres*.05*blue+max(n.y,0.)*.08*blue;
   if(n.y>.96&&pos.y<.26){
    float grit=noise(pos.xz*62.);
    float street=exp(-max(0.,distanceZ)*.045);
    lit=mix(lit,vec3(.52,.6,.73)*(.58+.48*grit),street*.43);
    lit+=vec3(.26,.132,.035)*floorLight*lantern;
   }
 }else if(m<1.5){
   vec3 sky=reflectStreet(R,pos,1.43);
   lit=ink*.37+c*.048+sky*(.25+.53*fres);
   lit+=vec3(.12,.22,.33)*smoothstep(-.2,.55,R.y);
   lit*=.65+.35*occl;
 }else if(m<2.5){
   lit=lacquer(c,n,v,R,1.21,pos)*(.71+.29*occl);
 }else if(m<3.5){lit=c*vec3(1.25,1.18,1.08);}
 else if(m<4.5){
  vec2 uvR=gl_FragCoord.xy/frameSize;
  uvR.y=1.+horizon-uvR.y;
  vec2 t=pos.xz;
  float texel=clamp(length(fwidth(t))*.85,0.,1.);
  float fleck=mix(noise(t*62.),.5,texel);
  vec2 grain=vec2(noise(t*vec2(8.,83.)),noise(t*vec2(4.,33.)));
  float height=noise(t*.56)*.58+noise(t*1.48)*.25+noise(t*5.)*.12+.05*fleck;
  float water=smoothstep(.44,.59,height);
  float wetness=mix(.12,.82,water);
  vec2 jitter=(vec2(fleck,grain.y*.7+grain.x*.3)-.5)*vec2(.012,.067);
  uvR+=jitter*(1.-water*.86);
  float lod=mix(2.6,.38,water);
  vec3 wet=textureLod(mirror,uvR,lod).rgb;
  vec3 spread=textureLod(mirror,uvR+vec2(0.,jitter.y*.89),2.).rgb;
  vec3 reflection=mix(wet,spread,.31-water*.27);
  float dust=.79+.36*fleck+.06*grain.x;
  vec3 road=mix(vec3(.016,.027,.051),vec3(.046,.072,.113),shade*.82)*dust;
  lit=road+reflection*(.072+.48*wetness+.124*fres)+pow(max(reflection,0.),vec3(2.4))*(.32+.21*water);
  vec2 lane=pos.xz-eye.xz;
  float beam=dot(lane,camera.xy);
  float across=dot(lane,vec2(camera.y,-camera.x));
  float head=(1.-smoothstep(3.3,21.,beam))*(1.-smoothstep(.88,2.4+beam*.18,abs(across)));
  lit+=vec3(.255,.31,.39)*head*clamp(1.25-eye.y*.15,.27,1.)*(.46+.27*fleck)*(1.-.52*water);
  for(int i=0;i<10;i++){
    if(i>=nCars)break;
    vec2 a=pos.xz-cars[i].xy;
    vec2 r=cars[i].zw;
    vec2 d=vec2(dot(a,vec2(r.x,-r.y)),dot(a,r.yx));
    if(abs(d.x)<4.8&&abs(d.y)<11.){
     float axis=abs(abs(d.x)-.695);
     float dist=d.y*carLamps[i].w;
     float cone=1.-smoothstep(.03,.39+.18*abs(dist),axis);
     float power=smoothstep(1.5,2.45,dist)*(1.-smoothstep(2.,10.,dist));
     lit+=carLamps[i].xyz*cone*power*(.24+.58*water)*(.45+.77*grain.x);
    }
    float under=length(max(abs(d)-vec2(.72,1.46),vec2(0.)));
    float footprint=length(max(abs(d+vec2(.66,.6))-vec2(.96,1.83),vec2(0.)));
    lit*=1.-.8*(1.-smoothstep(.0,1.,under));
    lit*=1.-.25*(1.-smoothstep(.04,.47,footprint));
  }
 }else if(m<5.5){
   vec2 xy=pos.xy+vec2(pos.z*.55,pos.z*.23);
   float stip=noise(xy*11.)*.6+noise(xy*5.)*.4;
   float d=smoothstep(.32,.68,stip)*.135;
   lit=mix(c*cool,c,smoothstep(.28,.36,n.y+d))*.89;
 }else if(m<6.5){lit=c*(.69+.23*n.y)+.22*spec;}
 else if(m<7.5){
   vec2 drift=vec2(.13,-.21)*time;
   float rip=noise(pos.xz*vec2(.5,7.)+drift);
   float swell=noise(pos.xz*vec2(.32,1.4)-drift);
   vec2 wave=vec2(rip-.5,swell*.45+rip*.55-.5);
   vec2 tc=gl_FragCoord.xy/frameSize;
   vec3 reflected=textureLod(mirror,vec2(tc.x,1.+horizon-tc.y)+wave*vec2(.026,.12),1.2).rgb;
   lit=vec3(.021,.066,.142)+reflected*vec3(.73,.79,.88)*(.46+.77*rip);
   lit+=smoothstep(.731,.94,rip)*vec3(.23,.27,.35);
 }else if(m<8.5)lit=c*vec3(1.02,.95,.87);
 else if(m<9.5){
   float seam=abs(fract((pos.x+.27*pos.z-.025*pos.y*pos.y)*.78)-.5);
   float joint=1.-smoothstep(.0,.043,seam);
   lit=c*(.57+.27*abs(n.y)+.12*n.x)*vec3(.84,.89,.99)+blue*.16;
   lit+=vec3(.42,.18,.02)*exp(-abs(pos.y-4.)*.26);
   lit*=1.-joint*.14;
 }
 else if(m>56.5){
   float rib=pow(abs(cos(pos.y*74.)),12.);
   float skin=.78+.18*noise(pos.xy*73.)-.23*rib;
   float core=pow(abs(dot(n,v)),2.);
   lit=mix(c*.91,vec3(1.35,.77,.28),core)*skin+vec3(.34,.046,.006);
   lit+=vec3(.38,.24,.08)*pow(core,3.);
 }else if(m>54.5){
   lit=texture(badges,vec2(clamp(uv.x+.5,.001,.999),(.5-clamp(uv.y,-.49,.49)+m-55.)*.5)).rgb;
 }else if(m>49.5){
   vec3 env=reflectStreet(R,pos,.87);
   if(m<50.5)lit=vec3(.068,.092,.128)+env*.94+vec3(.64,.67,.75)*softStripe(R.y-.34,.082);
   else if(m<51.5)lit=(.018+noise((pos.xy+pos.z)*120.)*.017)*vec3(.74,.93,1.36)+blue*(max(n.y,0.)*.055+fres*.12);
   else if(m<52.5)lit=c*(.39+.32*max(0.,n.y)+noise((pos.xy+pos.z)*87.)*.18)+blue*.16*fres;
   else if(m<53.5){
    float skyHeight=smoothstep(1.19,1.93,pos.y);
    vec2 bead=vec2(57.*(pos.x+pos.z),pos.y*94.);
    float drops=smoothstep(.774,.887,noise(bead));
    lit=env*(.255+.22*fres)+vec3(.005,.024,.058)+vec3(.067,.122,.21)*(1.-skyHeight);
    lit=mix(lit,lit*.56,skyHeight*.72);
    lit+=drops*vec3(.13,.146,.17);
    lit+=vec3(.165,.19,.25)*softStripe((R.y-.59+.26*R.x),.061);
   }else lit=lacquer(c,n,v,R,.93,pos)*.98;
 }else if(m>39.5){
   float lamp=smoothstep(.34,.74,c.r+.17*c.g);
   lit=c*mix(vec3(.4,.48,.76),vec3(1.45,1.14,.94),lamp)+ink*.19;
 }else if(m>29.5){
   float leaf=.47+.27*cos(pos.x*1.51+pos.z*.84)+.13*sin(pos.y*4.+pos.z*2.7);
   lit=c*mix(vec3(.28,.28,.58),vec3(1.08,.71,.89),leaf)+blue*.048;
 }else lit=c*vec3(1.14,1.1,1.19);
 float fog=1.-exp(-max(0.,distanceZ-7.)*mix(.012,.00185,smoothstep(4.,22.,pos.y)));
 vec3 air=mix(vec3(.108,.175,.315),haze,.17);
 air+=vec3(.15,.063,.035)*exp(-.15*pos.y);air+=vec3(.13,.066,.037)*smoothstep(68.,162.,distanceZ)*exp(-.067*pos.y);
 lit=mix(lit,air,min(fog,.93));
 frag=vec4(lit,clamp(log2(1.+max(distanceZ,0.))/8.,0.,1.));
}`;
const skyVS=`#version 300 es
out vec2 uv;
void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;gl_Position=vec4(uv,1.,1.);}
`;
const skyFS=`#version 300 es
precision highp float;
in vec2 uv;
uniform vec4 camera;
uniform float horizon;
uniform sampler2D scenery;
uniform vec3 zenith,haze;
${noise}
float cloudField(vec2 p){
 float t=0.,amp=.5;
 for(int k=0;k<6;k++){
   t+=amp*noise(p);p=mat2(1.75,-1.17,1.17,1.75)*p+5.78;amp*=.51;
 }
 return t;
}
uniform float time;
out vec4 frag;
void main(){
 vec2 xz=camera.xy+vec2(camera.y,-camera.x)*uv.x/camera.z;
 vec3 d=normalize(vec3(xz.x,(uv.y-horizon)/camera.w,xz.y));
 vec2 p=vec2(.5+atan(d.x,d.z)*.216,.907-asin(d.y)*.978);
 vec3 sky=texture(scenery,vec2(p.x,clamp(p.y,.001,.996))).rgb;
 vec2 h=vec2(p.x*4.,p.y);
 vec2 wind=h*vec2(3.51,9.7)+vec2(.006*time,0.);
 float spiral=noise(wind*1.48)*.15;
 float clouds=cloudField(wind+spiral);
 float wave=cloudField(wind*vec2(1.67,1.93)+clouds*.58+64.);
 float edge=clouds+.24*wave-.65-.11*abs(h.y-.61);
 vec2 moon=h-vec2(1.9082,.595);
 float r=length(moon);
 float silver=exp(-abs(edge)*30.);
 float upper=smoothstep(.045,.22,d.y);
 float mask=smoothstep(-.035,.066,edge)*smoothstep(.005,.13,d.y);
 float light=exp(-r*6.);
 float dawn=pow(max(0.,1.-abs(d.y-.053)),7.8);
 float warmSide=exp(-length((h-vec2(2.08,.823))*vec2(2.4,3.1)));
 vec3 strip=mix(vec3(.91,.34,.20),haze,.27);
 vec3 low=mix(.34*zenith,strip,.24+.73*warmSide);
 vec3 high=mix(vec3(.014,.028,.103),zenith,.64);
 vec3 tint=mix(high,low,dawn);
 float brightness=dot(sky,vec3(.24,.66,.1));
 vec3 twinkle=max(sky-.38,vec3(0.))*upper;
 vec3 paint=mix(tint,sky,.17+.33*upper)+twinkle;
 float rim=smoothstep(.12,.74,wave)*silver;
 vec3 body=mix(zenith*.27,strip,smoothstep(.59,.97,h.y)*.62);
 body+=mix(vec3(.16,.125,.205),strip*.3,warmSide)*wave;
 body+=silver*mix(vec3(.05,.12,.16),strip*.56,warmSide)+rim*vec3(.31,.096,.047);
 body+=vec3(.13,.39,.68)*light*(.81+silver);
 paint=mix(paint,body,mask*.88);
 paint+=light*vec3(.102,.242,.37)+.076*exp(-abs(edge)*66.)*dawn;
 // A fine band of backlit haze along the roof tops.
 paint+=vec3(.28,.074,.026)*warmSide*exp(-abs(.87-h.y)*12.);
 if(r<.059){
   float maria=cloudField(h*126.)*.52+cloudField(h*59.)*.48;
   float lunar=smoothstep(.37,.70,maria);
   paint=mix(paint,vec3(1.,.91,.79)-vec3(.21,.235,.217)*lunar,1.-smoothstep(.048,.051,r));
 }
 sky=mix(sky,paint,smoothstep(.023,.113,d.y));
 frag=vec4(sky,1.);
}`;
const grade=`#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D frame;
uniform float title,velocity;
uniform vec2 frameSize;
out vec4 frag;
${noise}
void main(){
 vec2 u=uv*.5+.5,pixel=1./frameSize;
 // Residual beads outside the swept arc of the two wipers.
 float rim=0.,spark=0.;
 if(title<.5&&abs(uv.x)>.58){
   float edge=smoothstep(.58,.94,abs(uv.x));
   vec2 aspect=vec2(frameSize.x/frameSize.y,1.);
   for(int layer=0;layer<2;layer++){
    float frequency=layer==0?31.:65.;
    vec2 coords=u*aspect*frequency;
    vec2 id=floor(coords);
    float seed=hash(id+15.);
    vec2 local=fract(coords)-.18-.64*vec2(hash(id+36.),hash(id+9.));
    local.y*=.75+.26*seed;
    float radius=.035+.118*hash(id+45.);
    vec2 p=local/radius;
    float r=length(p);
    if(r<1.&&seed<edge*.29){
      float shape=sqrt(max(0.,1.-r*r));
      u+=vec2(-p.x,.51-p.y)*shape*.027/aspect;
      rim+=.33*smoothstep(.43,.96,r);
      spark+=.68*exp(-19.*dot(p-vec2(-.32,.39),p-vec2(-.32,.39)))+.32*exp(-46.*pow(abs(r-.73),2.))*max(0.,-p.y);
    }
   }
 }
 vec4 sample0=textureLod(frame,u,0.);
 vec3 c=sample0.rgb;
 vec2 dx=vec2(pixel.x,0.),dy=vec2(0.,pixel.y);
 vec4 a=textureLod(frame,u+dx,0.),b=textureLod(frame,u-dx,0.),d=textureLod(frame,u+dy,0.),e=textureLod(frame,u-dy,0.);
 vec3 avg=(a.rgb+b.rgb+d.rgb+e.rgb)*.25;
 float delta=max(max(length(a.rgb-b.rgb),length(d.rgb-e.rgb)),length(c-avg));
 c=mix(c,avg,smoothstep(.18,.64,delta)*.32);
 // Use the logarithmic depth stored in alpha to keep the hero vehicle in focus.
 float z=sample0.a;
 float bokeh=title*smoothstep(.445,.77,z)*.94;
 float peripheral=smoothstep(.48,1.22,length(uv))*mix(.47,.28,title);
 vec3 l1=textureLod(frame,u,1.5).rgb,l2=textureLod(frame,u,3.1).rgb,l3=textureLod(frame,u,4.8).rgb;
 vec3 defocus=textureLod(frame,u,1.28+bokeh*.37).rgb;
 c=mix(c,defocus,min(.94,bokeh*.83+peripheral*.77));
 // Keep the road and targets in focus. Only peripheral lights trail at speed.
 float edgeSpeed=velocity*smoothstep(.53,1.09,length(uv*vec2(1.1,.78)));
 if(edgeSpeed>.025){
   vec2 ray=(u-vec2(.5,.54))*.036*edgeSpeed;
   vec3 trail=textureLod(frame,u-ray,1.1).rgb+textureLod(frame,u-ray*2.,1.55).rgb;
   c=mix(c,trail*.5,edgeSpeed*.36);
 }
 c+=clamp(c-avg,vec3(-.07),vec3(.07))*.28*(1.-peripheral);
 float contact=0.;
 for(int i=0;i<8;i++){
  float angle=float(i)*2.399;
  vec2 off=vec2(cos(angle),sin(angle))*(2.5+float(i)*1.29)*pixel;
  float dz=z-textureLod(frame,u+off,0.).a;
  contact+=smoothstep(.00055,.012,dz)*(1.-smoothstep(.014,.079,dz));
 }
 c*=1.-contact*.057;
 vec3 bloom=max(l1-.59,0.)*.36+max(l2-.31,0.)*.52+max(l3-.215,0.)*.48;
 vec3 streak=vec3(0.);
 for(int j=-3;j<=3;j++){
   vec2 off=vec2(float(j)*.016,0.);
   streak+=max(textureLod(frame,u+off,2.72).rgb-.66,0.)*(.16-.038*abs(float(j)));
 }
 vec3 gold=max(l2-vec3(.47,.58,.72),vec3(0.));
 c+=(bloom+streak*.55)*(1.-c*.74)*.83;
 c+=gold*vec3(.28,.092,.041);
 vec3 shadow=vec3(.63,.89,1.06);
 float y=dot(c,vec3(.24,.65,.11));
 c=mix(c*shadow,c,smoothstep(.02,.56,y));
 c=pow(max(c,0.),vec3(.993,1.022,1.042));
 c=c*(1.31+.16*c)/(1.+.51*c);
 c=mix(vec3(.006,.014,.027),vec3(1.,.996,.988),c);
 c=c*(1.-rim)+spark*vec3(.81,.89,1.);
 c*=1.-.16*dot(uv,uv);
 c+=.019*(hash(gl_FragCoord.xy)-.5);
 frag=vec4(c,1.);
}`;
function program(a,b){
 const p=gl.createProgram();
 for(const [type,src] of [[gl.VERTEX_SHADER,a],[gl.FRAGMENT_SHADER,b]]){
  const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(p,s)
 }
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 return p
}
const post=program(skyVS,grade),P=program(vs,fs),S=program(skyVS,skyFS),D=program(vs,'#version 300 es\nprecision highp float;void main(){}');
// Depth-tested translucent billboards share the emitter positions and reflection camera.
const aura=program(`#version 300 es
precision highp float;
layout(location=0) in vec3 vertex;
layout(location=2) in vec3 axisX;
layout(location=5) in vec3 center;
layout(location=6) in vec4 paint;
uniform vec3 eye;
uniform vec4 camera;
uniform float horizon;
out vec2 v;out vec3 col;
void main(){
 vec3 p=center-eye;
 float z=dot(p.xz,camera.xy),x=dot(p.xz,vec2(camera.y,-camera.x));
 v=vertex.xy*2.;float s=length(axisX)*.5;
 float depth=max(.19,z-s*.16);
 col=paint.rgb*(1.-smoothstep(34.,117.,z));
 gl_Position=vec4(x*camera.z+v.x*s*camera.z,p.y*camera.w+z*horizon+v.y*s*camera.w,z*1.001-.3*z/depth,z);
 if(z<.21)gl_Position=vec4(5.,5.,0.,1.);
}`,`#version 300 es
precision highp float;
in vec2 v;in vec3 col;out vec4 frag;
void main(){
 float k=dot(v,v);
 float power=.45*exp(-6.*k)+.48*exp(-37.*k)+.14*exp(-3.*v.x*v.x-480.*v.y*v.y);
 frag=vec4(col*power*.74,0.);
}`);
const meshes={};
function mesh(name,verts){

 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);
 meshes[name]={buffer,n:verts.length/6};
}
function geom(name,nu,nv,sample,count=1){
 const out=[];
 for(let k=0;k<count;k++)for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
  const get=(a,b)=>sample((i+a)/nu,(j+b)/nv,k);
  const a=get(0,0),b=get(1,0),c=get(1,1),d=get(0,1);out.push(...a,...b,...c,...a,...c,...d)
 }
 mesh(name,out)
}
mesh('sprig',[-.5,-.5,0,0,0,-1,.5,-.5,0,0,0,-1,.5,.5,0,0,0,-1,-.5,-.5,0,0,0,-1,.5,.5,0,0,0,-1,-.5,.5,0,0,0,-1]);
for(const [name,b] of [['box',0],['round',.135],['soft',.25],['card',0]]){
 const steps=b?[0,.07,.175,.825,.93,1]:[0,1];
 geom(name,steps.length-1,steps.length-1,(u,v,k)=>{
   const a=k%3,p=[0,0,0];p[a]=k<3?-.5:.5;
   p[(a+1)%3]=steps[Math.round(u*(steps.length-1))]-.5;p[(a+2)%3]=steps[Math.round(v*(steps.length-1))]-.5;
   const q=p.map(x=>clamp(x,-.5+b,.5-b)),n=p.map((x,i)=>x-q[i]);
   if(!b)n[a]=k<3?-1:1;else {const l=Math.hypot(...n);n.forEach((x,i)=>{n[i]=x/l;p[i]=q[i]+b*n[i]})}
   return [...p,...n]
 },6)
}
for(let [name,n] of [['ball',16],['leaf',9],['gem',6]])geom(name,n,Math.ceil(n*.67),(u,v)=>{
 const a=u*6.283185,t=(v-.5)*Math.PI,p=[Math.cos(a)*Math.cos(t),Math.sin(t),Math.sin(a)*Math.cos(t)];return [...p.map(q=>q/2),...p]
});
geom('tube',24,3,(u,v)=>{let a=u*6.283185,x=Math.cos(a),z=Math.sin(a),r=v===0||v===1?0:.5;return [x*r,v<.5?-.5:.5,z*r,...(r?[x,0,z]:[0,Math.sign(v-.5),0])]});
// Curved tiled roofs, each narrowing to a raised point.
geom('sail',32,26,(u,v)=>{
 const t=(u-.5)*Math.PI;
 const p=(a,b)=>[.83*b*b+.28*b-.59*(1-b)*Math.cos(a),b+.26*(1-b)*Math.cos(a),.61*(1.-b*b*.992)*Math.sin(a)];
 const pt=p(t,v),a=p(t+.001,v),b=p(t,v+.001);
 const [x,y,z]=a.map((q,i)=>q-pt[i]),[l,m,n]=b.map((q,i)=>q-pt[i]),N=[y*n-z*m,z*l-x*n,x*m-y*l],r=Math.hypot(...N)||1;
 return [...pt,...N.map(q=>q/r)]
});
// Continuous body and window profiles, with rounded shoulders and a raked windscreen.
function coachwork(name,rows){
 function point(u,v){
  const i=Math.min(rows.length-2,Math.floor(clamp(v,0,1)*(rows.length-1)));
  const [y,w,z,depth]=rows[i].map((n,k)=>mix(n,rows[i+1][k],clamp(v,0,1)*(rows.length-1)-i));
  const curve=t=>Math.sign(t)*Math.pow(Math.abs(t),name.startsWith('postal')?.26:.53),a=u*2*Math.PI;
  return [curve(Math.sin(a))*w,y,z+depth*curve(Math.cos(a))]
 }
 geom(name,name.startsWith('postal')?96:48,rows.length-1,(u,v)=>{
   const sub=(a,b)=>a.map((c,i)=>c-b[i]),[x,y,z]=sub(point(u+.002,v),point(u-.002,v)),[a,b,c]=sub(point(u,v+.02),point(u,v-.02));
   const n=[y*c-z*b,z*a-x*c,x*b-y*a],l=Math.hypot(...n)||1;
   return [...point(u,v),...n.map(q=>q/l)]
 })
}
coachwork('postalBody',[[.22,.05,0,.05],[.26,.84,0,1.99],[.32,.951,0,2.08],[.54,1.006,0,2.13],[.84,1.029,0,2.14],[1.1,1.018,0,2.127],[1.25,1.003,0,2.107],[1.32,.97,0,2.074],[1.33,.01,0,.01]]);
coachwork('postalGlass',[[1.19,1.005,0,2.096],[1.25,.996,0,2.083],[1.45,.97,-.039,2.03],[1.78,.935,-.097,1.95],[1.94,.923,-.134,1.9]]);
coachwork('postalRoof',[[1.852,.947,-.139,1.981],[1.92,.964,-.139,1.987],[1.942,.96,-.139,1.968],[2.022,.887,-.139,1.923],[2.114,.763,-.139,1.792],[2.153,.48,-.139,1.47],[2.17,.01,-.139,.01]]);
coachwork('chassis',[[.14,.02,0,.02],[.19,.74,0,1.61],[.27,.94,0,1.82],[.39,1.01,0,1.94],[.62,1.034,0,1.97],[.8,1.016,0,1.935],[.92,.94,0,1.87],[1.006,.826,0,1.69],[1.06,.704,0,1.31],[1.081,.04,0,.13]]);
coachwork('cabin',[[.95,.898,-.16,1.39],[1.04,.899,-.16,1.36],[1.35,.847,-.21,1.16],[1.52,.773,-.25,1.02],[1.598,.66,-.21,.884],[1.605,.06,-.21,.07]]);
coachwork('cap',[[1.464,.812,-.26,1.1],[1.531,.815,-.26,1.098],[1.58,.77,-.27,1.05],[1.64,.64,-.27,.94],[1.68,.44,-.27,.74],[1.705,.01,-.25,.01]]);
geom('blossom',13,10,(u,v)=>{
 const a=u*Math.PI*2,t=(v-.5)*Math.PI,s=Math.cos(t),x=Math.cos(a)*s,y=Math.sin(t),z=Math.sin(a)*s;
 const radius=.495+.067*Math.sin(11*x+z*8)*Math.cos(9*z-y*8)+.063*Math.sin(16*y+6*z);
 return [x*radius,y*radius,z*radius,x,y,z]
});
const fb=gl.createFramebuffer(),dep=gl.createTexture(),res=mobileGPU?1024:2048;
gl.bindTexture(gl.TEXTURE_2D,dep);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,res,res,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
for(let [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,dep,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
const plates=gl.createTexture(),envMap=gl.createTexture(),atlas=gl.createTexture(),pan=gl.createTexture(),leafTex=gl.createTexture(),shopTex=gl.createTexture();
function upload(tex,unit,source){
 gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
 gl.generateMipmap(gl.TEXTURE_2D);
}
function signs(){
 upload(plates,8,enamelPlates());const faces=shopArt(index);upload(shopTex,6,faces);upload(envMap,7,boulevardMap(faces,index));upload(pan,4,panorama(index));upload(leafTex,5,boughs(index));
 const c=document.createElement('canvas');c.width=c.height=1024;const a=c.getContext('2d');
 const names=[...city.signs,city.en,'CENTRAL','P','30',...city.signs.slice(0,3),'→','→','POST','✦'];
 names.forEach((s,i)=>{
  const x=i%4*256,y=Math.floor(i/4)*256;
  a.fillStyle=['#ad3428','#12413f','#225178','#ef992c','#842a39','#1a727a','#243860','#1d659a','#fff3db','#4e5664','#4e5664','#4e5664','#141a27','#141a27','#db4323','#274774'][i];a.fillRect(x,y,256,256);
  if(i===9||i===10||i===11){
    a.save();a.translate(x,y);
    a.fillStyle=['#261535','#16364e','#b92146'][i-9];a.fillRect(0,0,256,256);
    const neon=['#ff5267','#5efdee','#ffdf96'][i-9];
    a.strokeStyle=neon;a.shadowColor=neon;a.shadowBlur=12;a.lineWidth=5;
    a.strokeRect(13,5,230,246);a.fillStyle=neon;a.textAlign='center';a.textBaseline='middle';
    const name=s.replaceAll(' ','');
    if(!index){a.scale(2.45,1);a.font='900 '+Math.min(64,216/name.length)+'px sans-serif';
      [...name].forEach((ch,j)=>a.fillText(ch,52,20+(j+.5)*216/name.length,84))}
    else {a.translate(128,128);a.rotate(Math.PI/2);a.scale(1,2.56);a.font='900 56px sans-serif';a.fillText(name,0,0,216)}
    a.restore();return
  }
  a.fillStyle=i===8?'#122031':i===12?'#fa2233':i===13?'#24ff96':'#fff9df';
  a.textAlign='center';a.textBaseline='middle';a.font='900 '+(i<7?104:172)+'px system-ui,sans-serif';
  a.fillText(s,x+128,y+124,230);
  if(i<7){a.fillRect(x+13,y+22,230,6);a.fillRect(x+13,y+228,230,6)}
 });
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,atlas);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D)
}
let batch={},origin=[0,0,0,0];
const colors=new Map();
function rgb(hex){
 if(!colors.has(hex)){let v=parseInt(hex.slice(1),16);colors.set(hex,[(v>>16)/255,(v>>8&255)/255,(v&255)/255])}return colors.get(hex)
}
function group(x,y,z,a,fn){
 const [ox,oy,oz,r]=origin,C=Math.cos(r),s=Math.sin(r),save=origin;
 origin=[ox+x*C+z*s,oy+y,oz+z*C-x*s,r+a];fn();origin=save
}
function put(name,x,y,z,w,h,d,color,mat=0,yaw=0,tilt=0,pitch=0){
 const [ox,oy,oz,r]=origin,C=Math.cos(r),s=Math.sin(r),a=r+yaw,c=Math.cos(a),b=Math.sin(a),t=Math.cos(tilt),u=Math.sin(tilt),v=Math.cos(pitch),l=Math.sin(pitch);
 // Store lamps in the same chunk as the emitting surface.
 if(mat===57||(mat===3&&name!=='gem'&&(name==='ball'||name==='tube'||w<1.46&&h<.12&&d<.51))||(mat===8&&name==='ball'&&color==='#ff641e')){
   const size=mat===57?w*4.4:color==="#ffc965"?2.46:Math.min(4.2,Math.max(.92,Math.max(w,h)*4.4)),[r1,g1,b1]=rgb(color);
   const tint=mat===57?[.61,.156,.045]:color==='#fff8c4'?[.92,.62,.31]:[r1,g1*.76,b1*.65];
   const values=batch.aura??=[];
   values.push(size,0,0,0,size,0,0,0,1,ox+x*C+z*s,oy+y,oz+z*C-x*s,...tint,0)
 }
 const out=batch[name]??=[];
 out.push(w*c*t,w*u,-w*b*t,h*(b*l-c*u*v),h*t*v,h*(c*l+b*u*v),d*(b*v+c*u*l),-d*t*l,d*(c*v-b*u*l),ox+x*C+z*s,oy+y,oz+z*C-x*s,...rgb(color),mat)
}
function bake(old){
 const list=old||{};
 for(const k of Object.keys(list))list[k].count=0;
 for(const [k,data] of Object.entries(batch)){
   const slot=list[k]??={buf:gl.createBuffer()};slot.count=data.length/16;
   gl.bindBuffer(gl.ARRAY_BUFFER,slot.buf);
   if(old){
     if(!slot.scratch||slot.scratch.length<data.length){
       slot.scratch=new Float32Array(2**Math.ceil(Math.log2(Math.max(16,data.length))));
       gl.bufferData(gl.ARRAY_BUFFER,slot.scratch.byteLength,gl.DYNAMIC_DRAW)
     }
     slot.scratch.set(data);
     gl.bufferSubData(gl.ARRAY_BUFFER,0,slot.scratch,0,data.length)
   }else gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
   // Each instance buffer keeps its own vertex layout across passes and frames.
   if(!slot.vao){
     const mesh=meshes[k==='aura'?'sprig':k];
     slot.vao=gl.createVertexArray();slot.n=mesh.n;
     gl.bindVertexArray(slot.vao);gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer);
     for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)}
     gl.bindBuffer(gl.ARRAY_BUFFER,slot.buf);
     for(let j=0;j<5;j++){gl.enableVertexAttribArray(2+j);gl.vertexAttribPointer(j+2,j===4?4:3,gl.FLOAT,false,64,12*j);gl.vertexAttribDivisor(j+2,1)}
     gl.bindVertexArray(null)
   }
 }
 batch={};return list
}
function free(list){if(list)for(const o of Object.values(list)){gl.deleteBuffer(o.buf);gl.deleteVertexArray(o.vao)}}
let makingShadow=false;
function draw(list,lights=false){
 for(const k in list){
  const o=list[k];
  if(!o.count||k==='sprig'&&makingShadow||(k==='aura')!==lights)continue;
  gl.bindVertexArray(o.vao);
  gl.drawArraysInstanced(gl.TRIANGLES,0,o.n,o.count)
 }
 gl.bindVertexArray(null)
}
function targetBuffer(){
 const color=gl.createTexture(),depth=gl.createRenderbuffer(),f=gl.createFramebuffer();
 let width=0,height=0;
 return {color,bind(w,h){
   gl.bindFramebuffer(gl.FRAMEBUFFER,f);
   gl.viewport(0,0,w,h);
   if(width===w&&height===h)return;
   width=w;height=h;
   gl.activeTexture(gl.TEXTURE3);
   gl.bindTexture(gl.TEXTURE_2D,color);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
   for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,color,0);
   gl.bindRenderbuffer(gl.RENDERBUFFER,depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);
   gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth)
 },resolve(unit){
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE0+unit);
   gl.bindTexture(gl.TEXTURE_2D,color);gl.generateMipmap(gl.TEXTURE_2D)
 }}
}
const reflection=targetBuffer(),scene=targetBuffer();
let blocks=[],moving={},lastCity=null,anchor=[-999,0,0],camera,active=[],sun,warm,haze,zenith;
function chunk(x,z,r,fn){fn();blocks.push({x,z,r,data:bake()})}
const locations=new Map();
function uniformAt(p,k){
 let cache=locations.get(p);
 if(!cache){cache=new Map();locations.set(p,cache)}
 if(!cache.has(k))cache.set(k,gl.getUniformLocation(p,k));
 return cache.get(k)
}
function uniforms(p){
 gl.useProgram(p);const u=k=>uniformAt(p,k);
 for(const [name,val] of Object.entries({sun,eye:camera.eye,anchor,warm,haze,zenith}))gl.uniform3fv(u(name),val);
 gl.uniform4fv(u('camera'),camera.lens);gl.uniform1f(u('horizon'),camera.horizon);
 gl.uniform1f(u('time'),g.time);gl.uniform1i(u('shadowPass'),p===D?1:0);
 if(p===S)gl.uniform1i(u('scenery'),4);
 if(p===P){gl.uniform1i(u('badges'),8);gl.uniform1i(u('boulevard'),7);if(carLamps.length)gl.uniform4fv(u('carLamps[0]'),carLamps);gl.uniform1i(u('leaves'),5);gl.uniform1i(u('facades'),6);gl.uniform2f(u('frameSize'),canvas.width,canvas.height);gl.uniform1f(u('night'),[.83,.97,.72,.58,.17][index]);gl.uniform1i(u('bounced'),camera.eye[1]<0?1:0);gl.uniform1i(u('mirror'),2);gl.uniform1i(u('shadows'),0);gl.uniform1i(u('atlas'),1);gl.uniform1i(u('nCars'),carShadows.length/4);if(carShadows.length)gl.uniform4fv(u('cars[0]'),carShadows)}
}
function render(pose){
 const ratio=cover?Math.min(1.65,2550/view.width,1880/view.height):quality*worldScale(view.width,view.height,mobileGPU);
 const w=Math.max(1,Math.round(view.width*ratio)),h=Math.max(1,Math.round(view.height*ratio));
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 if(lastCity!==index){
  for(const b of blocks)free(b.data);blocks=[];lastCity=index;anchor=[-999,0,0];signs();buildCity();
  let l=[[-.38,.62,1],[.44,.51,1],[-.33,.49,1],[-.54,.56,1],[-.57,.69,1]][index];sun=l.map(x=>x/Math.hypot(...l));
  warm=rgb(['#ffad72','#e9afff','#ff9250','#ffb278','#ffdf97'][index]);
  haze=rgb(['#ff9973','#67cedd','#ff6848','#ffb57d','#76ecdf'][index]);zenith=rgb(['#252368','#092940','#57296b','#573b94','#076d9f'][index])
 }
 const f=Math.min((cover?.93:.82)*h,(cover?1.08:.80)*w)*(cover?1:1-.074*g.surge-.017*g.lift);
 const rebound=g.land>0?.17*Math.sin((.32-g.land)*24)*Math.pow(g.land/.32,2):0;
 const lift=cover?0:g.lift;
 camera={horizon:.075+.031*lift-.08*rebound,
  eye:[pose.x,cover?1.14:1.73+lift-rebound+Math.sin(g.d*.81)*Math.min(25,g.v)*.00051+g.bump*.12,pose.z],lens:[Math.sin(pose.a),Math.cos(pose.a),2*f/w,2*f/h]};
 const [x,,z]=camera.eye,[s,c]=camera.lens;
 active=blocks.filter(b=>{
  const dx=b.x-x,dz=b.z-z,d=Math.hypot(dx,dz);
  return d<b.r+194&&dx*s+dz*c> -b.r-2&&Math.abs(dx*c-dz*s)<Math.max(0,dx*s+dz*c)*w/(2*f)+b.r*2.1
 });
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 if(Math.hypot(anchor[0]-x,anchor[2]-z)>17){
  anchor=[Math.round(x/8)*8,4,Math.round(z/8)*8];gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,res,res);gl.clear(gl.DEPTH_BUFFER_BIT);
  makingShadow=true;uniforms(D);for(const b of blocks)if(Math.hypot(b.x-x,b.z-z)<b.r+118)draw(b.data);
  makingShadow=false;gl.bindFramebuffer(gl.FRAMEBUFFER,null)
 }
 movingWorld();moving=bake(moving);
 function drawStreet(mirrored){
  gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);uniforms(S);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.DEPTH_TEST);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,dep);
  uniforms(P);for(const b of active)if(!mirrored||Math.hypot(x-b.x,z-b.z)<b.r+85)draw(b.data);draw(moving);
  uniforms(aura);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);
  for(const b of active)if(Math.hypot(x-b.x,z-b.z)<b.r+90)draw(b.data,true);
  draw(moving,true);gl.depthMask(true);gl.disable(gl.BLEND);
 }
 gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,atlas);
 const reflectScale=mobileGPU&&!cover?.43:.59;
 reflection.bind(Math.ceil(w*reflectScale),Math.ceil(h*reflectScale));
 camera.eye[1]*=-1;drawStreet(true);camera.eye[1]*=-1;reflection.resolve(2);
 scene.bind(w,h);drawStreet(false);scene.resolve(3);
 gl.disable(gl.DEPTH_TEST);gl.viewport(0,0,w,h);gl.useProgram(post);
 gl.uniform1f(uniformAt(post,'velocity'),cover?0:Math.min(1,.29*g.v/43+.52*g.surge+.125*g.lift));
 gl.uniform1f(uniformAt(post,'title'),cover?1:0);gl.uniform1i(uniformAt(post,'frame'),3);gl.uniform2f(uniformAt(post,'frameSize'),w,h);
 gl.drawArrays(gl.TRIANGLES,0,3);
}
function screenPoint(x,y,z){
 const [a,b,u,v]=camera.lens,dx=x-camera.eye[0],dz=z-camera.eye[2],depth=a*dx+b*dz;
 return [W*.5*(1+u*(dx*b-dz*a)/depth),H*.5*(1-camera.horizon-v*(y-camera.eye[1])/depth),H*.5*v/depth]
}
return {put,group,chunk,render,screenPoint}
})();
