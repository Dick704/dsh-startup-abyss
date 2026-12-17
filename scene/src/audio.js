// One audio graph. The clock, UI, voice envelopes and particle cues share
// the same relative seconds. A new gesture retires only the superseded buses.
function createAudio(){
 const buffers={},playing=new Map();
 let ac=null,outBus=null,mute=false,volume=1;
 if(!rendering && asset.sfx && window.AudioContext){
   ac=new AudioContext({latencyHint:'interactive'});outBus=ac.createGain();outBus.connect(ac.destination);
 }
 const ready=ac?Promise.all(Object.entries(asset.sfx).map(async ([k,url])=>{
   const data=Uint8Array.from(atob(url.split(',')[1]),ch=>ch.charCodeAt(0));
   buffers[k]=await ac.decodeAudioData(data.buffer)
 })).catch(e=>console.warn('Audio unavailable',e)):Promise.resolve();
 function gainTo(g,to,d=.045){
   const now=ac.currentTime;
   if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(now);
   else{g.cancelScheduledValues(now);g.setValueAtTime(g.value,now)}
   g.linearRampToValueAtTime(to,now+d);
 }
 function stop(key,fade=.065){
   const v=playing.get(key);if(!v)return;
   gainTo(v.g.gain,0,fade);v.src.stop(ac.currentTime+fade+.005);playing.delete(key)
 }
 function play(key,name,when=0,offset=0,fade=.004,gain=1){
   if(!ac||!buffers[name])return;
   stop(key);
   const src=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime;
   src.buffer=buffers[name];src.loop=name==='loop';
   src.connect(g);g.connect(outBus);g.gain.setValueAtTime(0,t);
   g.gain.linearRampToValueAtTime(gain,t+when+fade);
   playing.set(key,{src,g});src.onended=()=>{
     if(playing.get(key)?.src===src)playing.delete(key);
     src.disconnect();g.disconnect()
   };
   src.start(t+when,offset)
 }
 function tone(i,small=false){
   if(!ac||mute)return;
   const f=[369.99,554.37,739.99,493.88,830.61][i]||440;
   for(const [n,delay,peak,decay] of [[1,0,.047,.122],[1.501,.027,.024,.166],[3.01,0,.013,.043],[.25,0,.066,.097]]){
     const t=ac.currentTime+delay*(small?.5:1),o=ac.createOscillator(),g=ac.createGain();
     o.frequency.setValueAtTime(n*f*1.055,t);o.frequency.exponentialRampToValueAtTime(n*f,t+.023);
     g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(peak*(small?.41:1),t+.005);
     g.gain.exponentialRampToValueAtTime(.00001,t+decay*(small?.56:1));o.connect(g);g.connect(outBus);
     o.start(t);o.stop(t+decay+.01);o.onended=()=>{o.disconnect();g.disconnect()};
   }
 }
 return {ready,tone,play,stop,
   volume(v){volume=v;if(ac)outBus.gain.value=mute?0:v},
   dispose(){if(ac&&ac.state!=='closed')ac.close().catch(()=>{})},
   clock:()=>ac?.state==='running'?ac.currentTime:null,
   pause(){if(ac)ac.suspend().catch(()=>{})},
   resume(){if(ac&&ac.state!=='running')ac.resume().catch(()=>{})},
   toggle(){mute=!mute;if(ac)gainTo(outBus.gain,mute?0:volume);return mute},
   reset(){for(const k of playing.keys())stop(k,.04)},
   active:()=>[...playing].map(([k,v])=>[k,v.src.buffer.duration])
 }
}
