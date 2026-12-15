from pathlib import Path
from build import inline,OUTPUT
import tempfile,sys,subprocess,concurrent.futures
s=inline()
OUTPUT.write_text(s)
def play(city, distance):
 return f"""reset({city});launch();
 for(let n=0;n<2400&&!g.over&&g.d<{distance};n++){{
    const car=g.cars.find(c=>!c.passed);
    if(car?.pair)turn(rampSide(car));
    else if(car&&(car.at-g.d)/g.v<.45)turn(-car.side);
    tick(1/60)
 }}
 if(g.over)throw Error('Unexpected collision at '+g.d);
 """
shots={
 'actual':'','mt':'','test':'','m':play(0,30),'ramp':play(0,134),'air':play(0,163),'approach':play(0,139),'high':play(0,163),
 'road':play(1,325),'city':play(3,480),'bridge':play(4,321),
 'drive': play(2,30),'boost':play(0,211),
}
collision=play(0,182)+"""
turn(g.cars.find(c=>!c.passed).side);
for(let i=0;i<350&&!reel;i++)tick(1/60);
if(!reel)throw Error('No replay');
"""
shots['replay']=collision+"seekReel(reel.end-1.77);"
shots['result']=collision+"finishReplay();"
shots['board']=''.join(play(i,d)+'crash();' for i,d in enumerate([45,92,118,138,152]))+collision+"finishReplay();showBoard();"
shots['narrow']=shots['board']+"showBoard(true);"
shots['gpu']=play(0,161)+"""
Object.defineProperty(window,'devicePixelRatio',{value:2,configurable:true});size();
const glTest=$('world').getContext('webgl2');
for(const q of [1, .86]){
 quality=q;tick(1/60);render();hud();drawMap();
 if(glTest.getError()!==glTest.NO_ERROR)throw Error('GL error');
 const pixels=$('world').width*$('world').height;
 if(Math.abs(pixels-1000000*q*q)>1600)throw Error('GPU budget '+pixels);
}
"""
def run(name):
 w={'test':'660,395','gpu':'390,844','board':'390,844','replay':'390,844','narrow':'320,568','m':'390,844','mt':'390,844','ramp':'390,844','air':'390,844','bridge':'390,844','result':'390,844'}.get(name,'1200,740')
 j=shots[name]
 if name=='test':j=Path(__file__).with_name('checks.js').read_text()
 data=s.replace('size();reset(0);render();','size();reset(0);').replace('requestAnimationFrame(frame);','').replace('<head>',"""<head><script>window.onerror=(m,f,l,c,e)=>{if(window.firstError)return;window.firstError=m;document.body.innerHTML="<pre style='position:fixed;inset:0;background:black;color:white;z-index:99999;white-space:pre-wrap;'>"+(e?.stack||m)+" @ "+l+"</pre>"}</script>""")
 with tempfile.TemporaryDirectory(dir='/tmp') as tmp:
  file=Path(tmp)/'index.html'
  file.write_text(data.replace('</body>','<script>muted=true;'+j+(';render();hud();drawMap();' if name not in ('test','gpu') else '')+'</script></body>'))
  if name=='actual':file=OUTPUT
  if w in ('390,844','320,568'):
   file=Path(tmp)/'container.html'
   file.write_text('<style>body{margin:0}iframe{display:block;border:0}</style><iframe src="index.html" width="%s" height="%s"></iframe>' % tuple(w.split(',')))
  out=Path('sky-'+name+'.png').absolute()
  cmd=['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','--headless','--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-extensions','--disable-sync','--enable-unsafe-swiftshader','--use-angle=swiftshader','--user-data-dir='+tmp+'/profile','--window-size='+w,'--hide-scrollbars','--virtual-time-budget=530','--screenshot='+str(out),file.absolute().as_uri()]
  # Child helpers can hold capture pipes open even after Chrome exits.
  with tempfile.TemporaryFile() as log:
   r=subprocess.run(cmd,timeout=260 if name=="gpu" else 125,stdout=log,stderr=log)
   if r.returncode or not out.is_file():
    log.seek(0)
    raise RuntimeError(name+' '+log.read()[-500:].decode(errors='replace'))
   print(name,r.returncode,out.stat().st_size,flush=True)
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
 list(pool.map(run,sys.argv[1:]))
