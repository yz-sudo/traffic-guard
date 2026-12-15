'use strict';
let vibration=read('noBuzz')===0;
const haptic=$('haptic');
haptic.hidden=typeof navigator.vibrate!=='function';
function buzz(pattern){
 if(vibration&&!haptic.hidden&&!document.hidden){
   try{navigator.vibrate(pattern)}catch{}
 }
}
function feedbackState(){
 haptic.setAttribute('aria-pressed',String(vibration));
 haptic.setAttribute('aria-label',vibration?'关闭震动':'开启震动');
 $('audio').setAttribute('aria-pressed',String(!muted));
 $('audio').setAttribute('aria-label',muted?'开启音效':'关闭音效')
}
haptic.onclick=()=>{
 vibration=!vibration;save('noBuzz',Number(!vibration));feedbackState();
 if(vibration)buzz(25);else try{navigator.vibrate(0)}catch{}
};
muted=!!read('mute');$('audio').innerHTML=icon(muted?'mute':'audio');feedbackState();
let noiseClip;
function swoosh(from,to,length,volume,pan=0){
 if(!AC||muted||AC.state!=='running')return;
 if(!noiseClip){
   noiseClip=AC.createBuffer(1,Math.ceil(AC.sampleRate*.65),AC.sampleRate);
   const samples=noiseClip.getChannelData(0);
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 }
 const t=AC.currentTime,src=AC.createBufferSource(),filter=AC.createBiquadFilter(),gain=AC.createGain();
 src.buffer=noiseClip;filter.type='bandpass';filter.Q.value=.83;
 filter.frequency.setValueAtTime(from,t);filter.frequency.exponentialRampToValueAtTime(to,t+length);
 gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(volume,t+length*.19);
 gain.gain.exponentialRampToValueAtTime(.0001,t+length);
 src.connect(filter);filter.connect(gain);
 if(pan&&AC.createStereoPanner){
   const p=AC.createStereoPanner();p.pan.value=pan;gain.connect(p);p.connect(AC.destination)
 }else gain.connect(AC.destination);
 src.start(t);src.stop(t+length+.01)
}
