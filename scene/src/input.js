const zones=new Map(),controls=document.querySelector('#controls');
function point(e,rc){
 if(e?.detail||e?.pointerType){const b=sc.getBoundingClientRect();return [R20.view.x+(e.clientX-b.left)*R20.view.w/b.width,R20.view.y+(e.clientY-b.top)*R20.view.h/b.height]}
 return [rc[0]+rc[2]*.5,rc[1]+rc[3]*.5]
}
function place(el,[x,y,w,h]){
 const v=R20.view;
 const hash=[x,y,w,h,R20.revision].join(',');
 if(el.boxKey===hash)return;
 el.boxKey=hash;
 Object.assign(el.style,{left:(x-v.x)*100/v.w+'%',top:(y-v.y)*100/v.h+'%',width:w*100/v.w+'%',height:h*100/v.h+'%'})
}
function aim(id){
 const d=deck;if(d.target===id)return;
 const now=elapsed();
 if(d.hold&&d.until&&!d.pendingResume&&/^(scan|part)\d+$/.test(id)&&now-d.moved<.12)d.until=now+1.95;
 d.target=id;d.hover=keys.indexOf(id);d.hoverAt=now;
 d.probe=/^scan\d$/.test(id)?Number(id.slice(-1)):-1;
 d.partHover=id?.startsWith('part')||id?.startsWith('bank')?+id.slice(4):-1;
}
function zone(id,rect,label,click,test,partId){
 const el=document.createElement('button');el.className='zone';el.dataset.name=id;el.id=id;
 el.setAttribute('aria-label',label);el.hidden=true;el.type='button';place(el,rect);
 const target=()=>partId==null?id:'part'+(deck.partRects[partId]?.i??-1);
 // Lock moving geometry at pointer down. A different surface may be
 // under that same pixel by pointer up.
 el.onclick=e=>{if(partId==null||!e.detail)click(e);if(e.detail>0)el.blur()};
 if(partId!=null)el.onpointerdown=e=>{if(e.button===0&&e.isPrimary)click(e)};
 const update=e=>{
   const on=!el.hidden&&(e.type==='pointermove'||e.type==='pointerdown'||(e.type==='focus'&&el.matches(':focus-visible')));
   if(on){el.aimed=target();aim(el.aimed)}
   else if(deck.target===el.aimed&&!(e.type==='blur'&&el.matches(':hover')))aim(null);
 };
 for(const evt of ['pointermove','pointerdown','pointerleave','focus','blur'])el.addEventListener(evt,update);
 controls.append(el);zones.set(id,{el,test,partId,rect});
 return el
}
let partCount=0;
function mountPart(j){
 const el=zone('part'+j,[0,0,0,0],names[j]||'Inspect layer',()=>{
   const r=deck.partRects[j];if(r)part(r.i)
 },st=>st.phase==='assembly'&&st.since<=machineEnd&&!!deck.partRects[j],j);
 if(j>=7){el.tabIndex=-1;el.setAttribute('aria-hidden','true')}
}
function wireControls(){
 controls.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return;
   deck.pressKey=e.target.id;deck.pressTime=elapsed();deck.pointerDown=true
 },true);
 for(const k of ['pointerup','pointercancel','blur'])window.addEventListener(k,()=>deck.pointerDown=false);

 for(let i=0;i<4;i++){
   zone('scan'+i,[i%2?1440:96,i<2?120:603,384,370],'Scan '+(titles[i]||'Network link'),()=>probe(i),
     st=>st.phase==='revealing'&&st.since>=starts[i]+.3&&st.since<6.75)
 }
 zone('scanMode',[795,924,330,66],'Inspect devices (Space)',toggleScan,st=>st.phase==='revealing'&&st.since>=.56&&st.since<6.75);
 while(partCount<7)mountPart(partCount++);
 zone('continueMachine',[1460,899,318,62],'Inspect components (Space)',inspect,st=>st.phase==='assembly'&&st.t>=3.56&&st.since<=machineEnd);
 panels.forEach((r,i)=>zone(keys[i],r,titles[i]+' ('+(i+1)+')',e=>choose(i,e),st=>st.active&&st.t>=[15.35,15.63,15.96][i]));
 const room=st=>st.active&&st.t>=15.64;
 for(let j=0;j<7;j++)zone('bank'+j,[304,586+j*26,207,26],names[j],()=>part(j),room);
 zone('sonar',[1400,616,425,235],'Ping and track next signal',ping,room);
 zone('enter',[775,908,370,72],'Enter workspace now (Enter)',()=>enter(true),room);
 zone('mode',[1407,871,405,70],'Take control (Space)',toggle,room);
 zone('review',[1306,645,184,50],'Review systems',()=>direct(true),st=>st.t>=31.94);
 const orb=zone('orbit',[659,191,602,602],'Rotate particle field',()=>{if(!deck.manual)take(state())},st=>st.active);
 orb.tabIndex=-1;
 orb.onpointerdown=e=>{
   if(!e.isPrimary||deck.drag||e.button!==0||!state().active)return;
   take(state());orb.setPointerCapture(e.pointerId);
   deck.drag={x:e.clientX,y:e.clientY,turn:deck.turn,tilt:deck.tilt,id:e.pointerId};audio.tone(4,true)
 };
 orb.onlostpointercapture=()=>deck.drag=null;
 sc.onpointermove=e=>{
   const rect=sc.getBoundingClientRect(),d=deck;
   d.moved=elapsed();d.x=(e.clientX-rect.left)/rect.width*2-1;d.y=(e.clientY-rect.top)/rect.height*2-1;
   [d.pointerX,d.pointerY]=R20.pointer(e.clientX,e.clientY);
   d.inAssembly=state().phase==='assembly'&&!!d.partRects.length;
   if(d.drag&&d.drag.id===e.pointerId){
     d.turn+=10*(e.clientX-d.drag.x)/rect.width;
     d.tilt=Math.max(-1.32,Math.min(1.32,d.tilt+6*(e.clientY-d.drag.y)/rect.height));d.drag.x=e.clientX;d.drag.y=e.clientY
   }
 };
 sc.onpointerleave=()=>{deck.inAssembly=false;deck.x=deck.y=0;if(!deck.drag)aim(null)};
 document.addEventListener('keydown',e=>{
   if(e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
   const st=state(),k=e.code;deck.inAssembly=false;
   if(k==='KeyR')replay();
   else if(k==='KeyI')direct(st.t>=31.94);
   else if(k==='KeyX')jumpMachine();
   else if(k==='KeyW'&&st.active)enter(false);
   else if(k==='KeyF'){(document.fullscreenElement?document.exitFullscreen?.():document.documentElement.requestFullscreen?.())?.catch(()=>{})}
   else if(k==='KeyM'){deck.muted=audio.toggle()}
   else if(/^Digit[1-7]$/.test(k)){
     if(e.target?.classList?.contains('zone'))e.target.blur();
     aim(null);const j=+k[5]-1;
     if(st.active&&j<3)choose(j);
     else if(st.phase==='assembly'&&st.since<=machineEnd)part(j);
     else if(st.phase==='revealing'&&j<4&&st.since>starts[j]+.3)probe(j);
     else return
   }else if((e.key==='Enter'||k==='Space')&&e.target!==again){
     if(k==='Space'&&(st.hold||st.active||st.phase==='revealing'||st.phase==='assembly')){
       if(e.target?.classList?.contains('zone'))e.target.blur();
       aim(null);toggle()
     }else if(e.target?.classList?.contains('zone')&&e.target.matches(':focus-visible')&&e.target.id!=='orbit')e.target.click();
     else if(st.active){if(k==='Space')toggle();else enter(true)}
     else if(st.hold)release();
     else if(st.phase==='waiting')activate();
     else if(k==='Space')toggle();
   }else return;
   e.preventDefault()
 })
}
function projectZone(el,pts){
 const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y;
 place(el,[x,y,w,h]);
 el.style.clipPath='polygon('+pts.map(([u,v])=>(u-x)*100/w+'% '+(v-y)*100/h+'%').join(',')+')'
}
function showControls(st){
 const d=deck;
 while(partCount<d.partRects.length)mountPart(partCount++);
 const {s:zoom,dx,dy}=R20.subject;
 place(button,[dx+zoom*(Dx-125),dy+zoom*(Dy-125),250*zoom,250*zoom]);
 for(const {el,test,partId,rect} of zones.values()){
   const on=test(st);if(on===el.hidden){
     el.hidden=!on;
     if(!on&&d.target===(el.aimed||el.id))aim(null)
   }
   if(!on)continue;
   const i=keys.indexOf(el.id);
   if(i>=0&&d.forms[i])projectZone(el,d.forms[i]);
   else if(partId==null)place(el,R20.zones[el.id]||rect);
   if(partId!=null){
     const {x,y,w,h}=d.partRects[partId];place(el,[x,y,w,h])
   }
 }
 if(d.inAssembly&&st.phase==='assembly'&&d.partRects.length){
   const j=d.partRects.findIndex(({x,y,w,h})=>d.pointerX>=x&&d.pointerX<x+w&&d.pointerY>=y&&d.pointerY<y+h);
   if(j>=0){
     const key='part'+d.partRects[j].i;zones.get('part'+j).el.aimed=key;aim(key)
   }else if(d.target?.startsWith('part'))aim(null)
 }else if(!d.partRects.length&&d.target?.startsWith('part'))aim(null);
 const labels={mode:d.manual&&!d.follow?d.session.passed.every(Boolean)?'Play full finale':'Resume auto':'Take control',
  scanMode:st.hold==='scan'?'Continue':d.scanQueued?'Cancel hold':'Inspect devices',
  continueMachine:st.hold==='machine'?'Continue':d.machineQueued?'Cancel hold':'Inspect components'};
 for(const [id,text] of Object.entries(labels)){
   const el=zones.get(id).el;if(el.dataset.live!==text){el.dataset.live=text;el.setAttribute('aria-label',text+' (Space)')}
 }
 const hide=st.phase==='passage'&&st.t<31.92&&st.time-d.moved>1.3;
 if(sc.dataset.pass!==String(hide))sc.dataset.pass=String(hide);
}
