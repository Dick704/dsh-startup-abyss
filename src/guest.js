// The parent supplies only a one-shot id, presentation settings and a small numeric snapshot.
const nativeBoot=/*__ABYSS_OPTIONS__*/null;
// The guest is a sandbox document. Opening it without its DSH host is unsupported.
if(!nativeBoot){
 document.querySelector('#error').textContent='ABYSS  /  Launch from the DSH desktop app. See INSTALL.md.';
 throw Error('Missing DSH host');
}
const tell=(event,data={})=>parent.postMessage({id:nativeBoot.id,event,...data},'*');
let nativeClosing=false,snapshotKey='';
function snapshot(){
 const {passed,checked,last,part,echo,found,visits}=deck.session;
 return {passed,checked,last,part,echo,found,visits}
}
function emitProgress(st){
 const saved=snapshot(),key=JSON.stringify([st.phase,st.hold,st.path,saved,deck.muted]);
 if(key!==snapshotKey){
   snapshotKey=key;
   tell('state',{phase:st.phase,hold:st.hold,path:st.path,saved,muted:deck.muted});
 }
}
function nativeReady(){
 audio.volume(nativeBoot.volume);
 if(nativeBoot.muted)deck.muted=audio.toggle();
 if(nativeBoot.review){
   Object.assign(deck.session,nativeBoot.saved||{});
   deck.session.visits++;
   direct();
 }
 emitProgress(state());tell('ready');
}
function nativeFrame(st){
 if(nativeClosing)return;
 emitProgress(st);
 if(st.t<30.28)return;
 nativeClosing=true;
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 tell('land',{fast:st.path==='fast'});
}
document.addEventListener('keydown',e=>{
 if(nativeClosing){e.stopImmediatePropagation();return}
 if(e.key==='Escape'&&!document.fullscreenElement&&nativeBoot.skip){
   e.preventDefault();e.stopImmediatePropagation();
   emitProgress(state());audio.reset();tell('skip');
 }
},true);
document.addEventListener('webglcontextlost',()=>tell('fail',{code:'webgl'}),true);
window.addEventListener('error',()=>tell('fail',{code:'renderer'}));
window.addEventListener('unhandledrejection',()=>tell('fail',{code:'module'}));
window.addEventListener('pagehide',()=>audio.dispose(),{once:true});

