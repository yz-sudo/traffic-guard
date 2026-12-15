'use strict';
// A repeating, high dynamic range strip of the shop windows opposite the car.
// The shader samples it along a reflected ray, at the height of the intersection.
function boulevardMap(fronts,i){
 const {canvas,a,disk,poly,rect,ramp,rand}=artist(2048,512,5711+i);
 rect(0,0,2048,512,ramp(0,512,'#3976a9','#07162c','#040916','#190f21','#070c19'));
 const palette=['#fff6c5','#ec6342','#56eafa','#ffbc72','#f69cc1'];
 for(let j=0;j<8;j++){
  const x=j*256;
  a.drawImage(fronts,j%2*1024,(j>>1)*512,1024,512,x,365,256,136);
  let roof=94+rand()*130;
  rect(x,roof,253,365-roof,'#080e1e');
  for(let y=337;y>roof;y-=31){
   for(let u=0;u<8;u++)if(rand()<.53){
    rect(x+u*31,y,19,20,rand()<.35?palette[(j+u)%5]:'#17305b');
    rect(x+u*31+9,y,2,20,'#0c1c33')
   }
  }
  rect(x,360,251,3,palette[j%5]);
  rect(x+38,275,12,75,palette[j%5]);
  let lamp=x+rand()*230;
  rect(lamp,292,4,212,'#071521');
  rect(lamp-14,289,32,6,'#fffbe9');
  let light=a.createRadialGradient(lamp,292,2,lamp,292,67);
  light.addColorStop(0,'#ffeab6');light.addColorStop(.12,'#ffbf6baf');light.addColorStop(1,'#ff793000');
  disk(lamp,292,67,67,light)
 }
 return canvas
}
// Metal and glass are distinct from unlit light sources.
const materialsGLSL=`
uniform sampler2D boulevard;
vec3 reflectStreet(vec3 ray,vec3 point,float rough){
 float d=8./max(.17,length(ray.xz));
 vec2 tc=vec2(atan(ray.x,ray.z)/6.2831853+.5+(point.z+point.x)*.012,clamp(.923-(point.y+ray.y*d)/16.,.001,.996));
 vec3 view=textureLod(boulevard,tc,rough).rgb;
 float sky=smoothstep(.04,.88,ray.y);
 view=mix(view,vec3(.28,.51,.85)*(.68+.32*ray.z),sky);
 view=mix(view,vec3(.017,.033,.055)+view*.23,smoothstep(.08,.62,-ray.y));
 float top=dot(ray,normalize(vec3(-.33,.63,.71)));
 view+=vec3(.52,.82,1.1)*pow(max(0.,top),16.);
 return view;
}
float softStripe(float x,float b){return b*b/(b*b+x*x);}
vec3 lacquer(vec3 c,vec3 n,vec3 v,vec3 R,float rough,vec3 point){
 float ndv=clamp(abs(dot(n,v)),0.,1.);
 float F=.055+.76*pow(1.-ndv,4.);
 vec3 env=reflectStreet(R,point,rough);
 vec3 L=normalize(vec3(.74,.85,-.68));
 vec3 cold=vec3(.43,.66,1.19),amber=vec3(1.38,.64,.27);
 float lamps=.65+.33*sin((point.x+point.z)*.52);
 vec3 diffuse=c*(vec3(.245,.25,.35)+max(n.y,0.)*cold*.51+max(dot(n,L),0.)*amber*lamps*.57);
 float f=pow(max(0.,dot(R,L)),64.);
 float m=pow(max(0.,dot(R,normalize(vec3(-.68,.63,.61)))),50.);
 vec3 coat=env*(F+.236)+cold*m*.59+amber*f*.48;
 float belt=softStripe(R.y-.25+.15*R.x,.026);
 coat+=belt*mix(cold,amber,smoothstep(-.1,.1,R.x))*.37;
 float sky=softStripe(R.y-.67,.065);
 return diffuse*(1.-F*.56)+coat+sky*cold*.12;
}
`;


// Two enamel plates share an atlas. Lettering is baked only on a city change.
function enamelPlates(){
 const {canvas,a,disk,rect,ramp,rand}=artist(640,320,824);
 for(let j=0;j<2;j++){
  a.save();a.translate(0,j*160);
  const ink=j?'#122638':'#fce7ac',paper=j?'#ffecbd':'#081626';
  rect(0,0,640,160,paper);
  a.strokeStyle=ink;a.lineWidth=6;a.beginPath();a.roundRect(11,9,618,141,21);a.stroke();
  a.fillStyle=ink;a.textBaseline='middle';a.textAlign='center';
  a.font='900 28px sans-serif';a.fillText(j?city.en:'M I D N I G H T   P O S T',320,33);
  a.font='bold 109px Menlo, monospace';a.fillText(j?'A '+(52+index)+'-74':'MP·1968',320,99,466);
  for(let x of [47,593]){
    disk(x,82,13,13,ink);disk(x,78,11,11,'#b0a9a1');rect(x-8,77,16,4,'#393945')
  }
  rect(0,0,640,160,ramp(0,160,'#fff4cb55','#fff4cb00','#04203544'));
  a.restore()
 }
 return canvas
}
