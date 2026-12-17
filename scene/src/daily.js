// Separate, automatic eleven-second edit. The interactive score never runs
// at a different rate. A shortcut exits this edit and starts its own clock.
let dailyCue=-1;
window.abyssDaily=false;
const dailyCuts=[[0,-1],[2.42,0],[5.17,6.55],[6.11,8.7],[7.69,14.86],[8.49,15.9],[8.79,16.12]];
function startDaily(){
 if(nativeBoot.duration!=='standard'||nativeBoot.review)return;
 window.abyssDaily=true;
 button.hidden=true;
 statusText.textContent='Standard preview. X to inspect, I for instruments.';
 audio.resume();
 audio.play('bed','loop',0,0,.25,.33);
}
function renderDaily(draw){
 const t=elapsed();
 const u=t-8.79;
 let since;
 if(u<0){
   const i=dailyCuts.findIndex(([at],j)=>j>0&&at>t);
   const [a,b]=dailyCuts[i-1], [x,y]=dailyCuts[i];
   since=i===1?-1:mix(b,y,(t-a)/(x-a));
 }else{
   since=4.5+(u<.52?24.16+u*1.87:u<2.22?25.1324+3.028*(u-.52):30.28+3.79*(u-2.22));
 }
 const cue=t<2.42?0:t<5.17?1:t<7.69?2:t<8.79?3:4;
 if(cue!==dailyCue){
   dailyCue=cue;
   if(cue===1)audio.play('program','hit',0,0,.007,.85);
   if(cue===2){audio.stop('program',.25);audio.tone(0)}
   if(cue===3)audio.tone(2);
   if(cue===4){audio.stop('bed',.26);audio.play('program','fast')}
 }
 // Cut on a brief optical dip. No diagnostics are marked as performed.
 sc.style.opacity=String(1-.93*bell(u,.105));
 const st={time:t,since,t:since-4.5,phase:cue===4?'passage':'standard',path:'standard',hold:'',active:false,manual:false};
 updateDeck(st,1/60,true);
 deck.session.passed.fill(false);deck.session.last=-1;deck.session.found=false;
 if(deck.panel)deck.panel.talking=-1;
 draw(Math.min(4.32,t*1.86),since,0);
 emitProgress(st);
 if(st.t>=30.28){
   nativeClosing=true;
   if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
   tell('land',{fast:true})
 }
}
document.addEventListener('keydown',e=>{
 if(!window.abyssDaily||e.metaKey||e.altKey||e.ctrlKey||e.repeat)return;
 if(['KeyI','KeyX','KeyR'].includes(e.code)){
   window.abyssDaily=false;sc.style.opacity='';button.hidden=false;
   replay(); // Allow the same key to reach the normal handler.
 }else if(e.code==='Space'||e.key==='Enter'){
   if(nativeBoot.skip){e.stopImmediatePropagation();e.preventDefault();tell('skip')}
 }
},true);
