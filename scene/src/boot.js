// Reopen the live console through the selected control, retaining the last
// workspace frame until the instruments have returned to their saved pose.
let curtain=null;
function closeReturn(){
 if(!curtain)return;
 curtain.layer.remove();curtain=null
}
function beginReturn(){
 closeReturn();
 const layer=document.createElement('canvas'),frame=document.createElement('canvas');
 layer.width=frame.width=W;layer.height=frame.height=H;
 layer.style.pointerEvents='none';layer.setAttribute('aria-hidden','true');
 frame.getContext('2d').drawImage(document.querySelector('#sequence'),0,0);
 const c=layer.getContext('2d');c.drawImage(frame,0,0);sc.append(layer);
 curtain={layer,c,frame}
}
function sweepReturn(t){
 if(!curtain)return;
 if(t>=.64||t<0){closeReturn();return}
 const {c,frame}=curtain,k=s(0,.64,t),a=1-s(.11,.61,t),x=1398,y=670;
 const radius=14+1580*(.37*k+.63*s(0,.69,t));
 c.clearRect(0,0,W,H);c.globalAlpha=1-.64*k;
 c.drawImage(frame,0,0);c.globalCompositeOperation='destination-out';
 const iris=c.createRadialGradient(x,y,Math.max(0,radius-135),x,y,radius+115);
 iris.addColorStop(0,'#000');iris.addColorStop(1,'#0000');
 c.fillStyle=iris;c.globalAlpha=1;c.fillRect(0,0,W,H);
 c.globalCompositeOperation='source-over';
 for(const [offset,width,alpha] of [[0,36,.033],[0,4,.24],[0,1.3,.68],[13,1,.38]]){
   c.strokeStyle='#8ceaff';c.globalAlpha=a*alpha;c.lineWidth=width;
   c.beginPath();c.arc(x,y,radius+offset,0,tau);c.stroke()
 }
 c.globalAlpha=1
}

function activate(){
 if(state().phase!=='waiting'||document.hidden)return;
 clickTime=elapsed();button.disabled=true;focus=false;hit=false;statusText.textContent='Detecting devices';
 audio.resume();audio.play('program','hit')
}
function replay(){
 closeReturn();
 audio.reset();
 button.disabled=true;again.hidden=true;focus=false;over=0;hit=false;
 clickTime=null;start=performance.now();prev=start;stopped=document.hidden?start:null;
 const muted=deck.muted;
 Object.assign(deck,dry(),{muted});
 statusText.textContent='Projecting';showControls(state());
}
function inside(e){
 let r=button.getBoundingClientRect();return Math.hypot((e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5)<=.5
}
async function boot(){
 const [draw]=await Promise.all([timeline(),audio.ready]);
 wireControls();
 button.onclick=e=>{if(!e.detail||inside(e))activate()};
 button.onpointerenter=()=>hit=true;button.onpointerleave=()=>hit=false;
 button.onfocus=()=>focus=true;button.onblur=()=>focus=false;again.onclick=replay;
 document.addEventListener('visibilitychange',()=>{
   let now=performance.now();
   if(document.hidden){stopped=now;audio.pause()}
   else if(stopped!==null){
     start+=now-stopped;stopped=null;prev=now;
     if(clickTime!==null||window.abyssDaily)audio.resume()
   }
 });
 draw(0,-1,0);replay();nativeReady();startDaily();
 window.readState=()=>({...state(),sound:audio.active(),panel:deck.panel,probe:deck.probe,hover:deck.hover,session:deck.session,partHover:deck.partHover,rects:deck.partRects,target:deck.target,forms:deck.forms,muted:deck.muted,scanQueued:deck.scanQueued,machineQueued:deck.machineQueued});
 let frozen=false,lastTarget,settleAt=0;
 function tick(){
   const now=performance.now();
   if(frozen&&lastTarget!==deck.target)settleAt=now+280;
   if(button.disabled && !window.abyssDaily && state().phase==='waiting'){
     button.disabled=false;statusText.textContent='Click the chest disc to wake'
   }
   const changed=R20.measure();
   if(changed){deck.inAssembly=false;if(!deck.drag)aim(null)}
   if(document.hidden||(!changed&&now-prev<1000/65)||(frozen&&!again.hidden&&now>=settleAt&&!deck.pointerDown)){requestAnimationFrame(tick);return}
   if(window.abyssDaily){
     renderDaily(draw);
     prev=now;
     if(!nativeClosing)requestAnimationFrame(tick);
     return;
   }
   advance(state());
   const st=state(),step=Math.min(.16,(now-prev)/1000);
   frozen=st.phase==="complete";lastTarget=deck.target;
   if(st.phase==='complete'&&again.hidden){again.hidden=false;statusText.textContent='Workspace ready'}
   over=mix(over,st.phase==='waiting'&&(focus||hit||button.matches(':hover'))?1:0,1-Math.exp(-step/.076));prev=now;
   updateDeck(st,step);deck.partRects=[];
   draw(st.time,st.t+4.5,over);sweepReturn(st.time-deck.returnAt);showControls(st);nativeFrame(st);
   if(st.t<31.92)requestAnimationFrame(tick)
 }
 requestAnimationFrame(tick)
}
boot().catch(e=>{tell('fail',{code:'boot'});document.querySelector('#error').textContent=e.message;console.error(e);throw e})

