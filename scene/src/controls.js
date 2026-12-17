// Seconds in the score and seconds in the user's session run independently.
const rendering=false,audio=createAudio(),deck=window.deck={};
const again=document.querySelector('#again'),statusText=document.querySelector('#status');
const anchors=[16.54,19.17,21.29],speech=[16.95,19.58,21.70,24.32],ends=[17.96,20.81,22.96,25.95];
const titles=['Power core','Memory index','Voice link'],keys=['core','memory','voice'];
const panels=[[102,273,404,227],[1406,141,410,234],[1406,406,410,180]];
const names=['BACKPLANE','STATOR','POWER BUS','WAVEGUIDE','OPTICS','ROTOR','OUTER SHELL'];
const delays=[.53,.71,.34],scanLengths=[.46,.65,.28];
const newSession=()=>({passed:[false,false,false],checked:[false,false,false,false],last:-1,part:-1,echo:-1,found:false,
  names,heat:[36.3,32.8,28.6],partTemp:[28.6,32.8,36.3,30.4,31.2,33.7,29.4],visits:0});
const dry=()=>({feel:{},pressKey:null,pointerDown:false,pressTime:-999,session:newSession(),manual:false,follow:false,finish:null,entry:0,held:0,lock:0,latest:-1,autoEnd:0,
  now:0,px:0,py:0,x:0,y:0,drag:null,turn:0,tilt:0,yaw:0,pitch:0,moved:0,hover:-1,hoverAt:0,
  hold:'',stopAt:0,until:0,scanQueued:false,machineQueued:false,scanReleased:false,machineReleased:false,
  probe:-1,probeIndex:-1,lastProbe:-999,probeAge:999,probeAges:[999,999,999,999],probeTimes:[-999,-999,-999,-999],
  partHover:-1,partAge:999,partTime:-999,partRects:[],sonarAt:-999,sonarAge:999,
  at:[null,null,null],delay:[.41,.41,.41],duration:[.37,.37,.37],repeat:[false,false,false],
  press:null,panel:null,envelope:[0,0,0],light:[0,0,0],muted:false,target:null,
  forms:[],inAssembly:false,gate:0,pendingResume:false,returnAt:-999,enteredAt:0,fadeTime:0});
Object.assign(deck,dry());
let start=0,clickTime=null,stopped=null,prev=0,over=0,hit=false,focus=false;
const elapsed=()=>((stopped??performance.now())-start)/1000;
const machineStop=4.5+11.14+.36*.48/.71; // exact camera pose at fully separated parts
const machineEnd=4.5+11.62;
function state(){
 const d=deck,time=elapsed(),since=clickTime==null?-1:d.hold?d.stopAt:time-clickTime;
 let t=since-4.5,phase=since<0?(time<4.85?'forming':'waiting'):since<7.5?'revealing':'assembly';
 if(d.finish){
   const age=time-d.entry;
   t=d.finish==='fast'?age<.52?24.16+age*1.87:age<2.22?25.1324+3.028*(age-.52):30.28+3.79*(age-2.22):24.16+age;
   phase=t>=33.98?'complete':'passage'
 }else if(d.manual){phase='console';t=Math.min(23.85,d.held+time-d.lock)}
 else if(t>=15.2)phase=t>=34?'complete':t>=24.16?'passage':'console';
 return {time,since,t:Math.min(33.98,t),phase,active:phase==='console',hold:d.hold,manual:d.manual,follow:d.follow,
   path:d.finish||(d.manual?d.follow?'resume':'manual':'auto'),count:starts.filter(a=>a<=since).length}
}
function say(msg){if(statusText.textContent!==msg)statusText.textContent=msg}
function bed(){audio.resume();audio.play('bed','loop',0,0,.26)}
function holdAt(type,pos,brief=false){
 const d=deck;d.pendingResume=false;d.stopAt=pos;d.hold=type;d.until=brief?elapsed()+1.95:0;
 d.scanQueued=d.machineQueued=false;audio.stop('program',.125);bed();
 say(type==='scan'?'Inspect devices':'Inspect seven layers')
}
function release(){
 const d=deck;if(!d.hold)return;
 if(d.hold==='scan'){
   const done=Math.max(...d.probeTimes)+.82;
   if(done>elapsed()){d.until=done;d.pendingResume=true;return}
   d.scanReleased=true
 }else d.machineReleased=true;
 d.pendingResume=false;d.hold='';d.until=0;d.partHover=-1;
 clickTime=elapsed()-d.stopAt;audio.stop('bed',.23);
 audio.play('program','hit',0,d.stopAt,.08);say('Continuing startup')
}
function toggleScan(){
 const d=deck;if(d.hold==='scan'){release();return}
 d.scanQueued=!d.scanQueued;d.scanReleased=!d.scanQueued;audio.tone(4,true)
}
function probe(i){
 const st=state(),d=deck;if(st.phase!=='revealing'||st.since>6.75)return;
 d.probeIndex=i;d.lastProbe=d.probeTimes[i]=st.time;d.pendingResume=false;d.until=0;
 if(!d.hold){d.scanQueued=true;d.scanReleased=false;if(st.since>=6.51)holdAt('scan',Math.min(st.since,6.65))}
 audio.tone(i,true);say((titles[i]||'Network link')+' scan')
}
function inspect(){
 const d=deck;
 if(d.hold==='machine'){release();return}
 d.machineQueued=!d.machineQueued;d.machineReleased=!d.machineQueued;audio.tone(1,true)
}
function jumpMachine(){
 const st=state(),d=deck;
 if(st.phase==='passage'||st.phase==='complete'||st.active||st.hold==='machine')return;
 d.scanReleased=true;d.machineReleased=false;d.partHover=-1;
 clickTime=st.time-machineStop;button.disabled=true;hit=focus=false;
 holdAt('machine',machineStop)
}
function part(i){
 const d=deck,st=state();
 if(st.phase==='assembly'&&st.since<=machineEnd+.05){
   if(!d.hold){
     d.machineQueued=true;d.machineReleased=false;
     if(st.since>=machineStop)holdAt('machine',machineStop)
   }
   d.until=0;
 }else if(st.active)take(st);
 else return;
 d.session.part=i;d.partTime=st.time;audio.tone(i%4,true);
 say(names[i]+' selected, '+d.session.partTemp[i].toFixed(1)+' degrees')
}
function ping(){
 const st=state();if(!st.active)return;
 take(st);const d=deck;
 d.session.echo=(d.session.echo+1)%3;d.sonarAt=st.time;audio.tone(3);
 say('Tracking '+titles[d.session.echo])
}
function commit(i){
 const r=deck.session;r.passed[i]=true;r.last=i
}
function take(st){
 const d=deck;if(!st.active)return;
 if(d.manual){d.follow=false;return}
 d.manual=true;d.lock=st.time;d.held=st.t;d.latest=-1;d.follow=false;
 d.at=anchors.map((a,i)=>{
   if(a>st.t)return null;
   d.latest=i;if(st.t-a>=d.duration[i])commit(i);
   return st.time-(st.t-a)
 });
 // Keep the real recording and its envelope until the speaking turn ends.
 const rem=d.latest<0?0:ends[d.latest]+.12-st.t;
 if(rem>0)d.autoEnd=st.time+rem;
 else {audio.stop('program',.17);bed()}
 say('Manual control')
}
function stopProgram(){
 const d=deck;
 if(d.autoEnd){d.autoEnd=0;audio.stop('program',.092);bed()}
}
function choose(i,e,scheduled=false){
 const st=state();if(!st.active)return;
 if(!scheduled)take(st);
 stopProgram();
 const d=deck,old=d.latest;
 if(old>=0&&old!==i&&!d.session.passed[old]){
   if(st.time-d.at[old]>=d.duration[old])commit(old);else d.at[old]=null
 }
 d.repeat[i]=d.session.passed[i];d.latest=i;d.at[i]=st.time;d.turn=0;d.tilt=0;
 d.duration[i]=scanLengths[i];d.delay[i]=delays[i];
 d.press=point(e,panels[i]);audio.resume();audio.tone(i);audio.play('voice',keys[i],d.delay[i]);
 say(titles[i]+(d.repeat[i]?' rechecking':' selected'))
}
function enter(fast){
 const st=state();if(!st.active)return;
 const d=deck;
 if(!d.manual)take(st);
 if(d.latest>=0&&st.time-d.at[d.latest]>=d.duration[d.latest])commit(d.latest);
 d.finish=fast?'fast':'full';d.entry=st.time;d.follow=false;d.autoEnd=0;
 d.drag=null;d.hover=-1;d.target=null;
 audio.stop('program',.1);audio.stop('bed',.3);audio.stop('voice',.085);audio.resume();audio.tone(3);
 if(fast){audio.play('program','fast');audio.play('voice','enter',.16)}
 else audio.play('program','hit',0,28.66,.087);
 say('Opening your workspace')
}
function direct(returning=false){
 const st=state();if(st.active){take(st);return}
 if((st.phase==='passage'&&!(returning&&st.t>=31.94))||(document.hidden&&!nativeBoot.review))return;
 const d=deck,r=d.session,mute=d.muted;
 audio.reset();Object.assign(d,dry(),{session:r,muted:mute});bed();
 clickTime=st.time-20.84;button.disabled=true;again.hidden=true;hit=focus=false;
 d.manual=true;d.held=16.34;d.lock=st.time;d.latest=r.last;
 if(returning||st.phase==='complete'){r.visits++;d.returnAt=st.time;beginReturn();audio.tone(1,true)}
 for(let i=0;i<3;i++)if(r.passed[i])d.at[i]=st.time-6;
 say('Instrument control')
}
function toggle(){
 const st=state(),d=deck;
 if(st.phase==='revealing'&&st.since<6.75){toggleScan();return}
 if(st.phase==='assembly'&&st.since<=machineEnd){inspect();return}
 if(!st.active)return;
 if(!d.manual||d.follow)take(st);
 else if(d.session.passed.every(Boolean))enter(false);
 else {d.follow=true;d.next=st.time+.26;say('Resuming remaining checks')}
 audio.tone(4,true)
}
function advance(st){
 const d=deck,now=st.time;
 if(d.hold){
   if(d.until&&now>=d.until)release();
 }else if(st.phase==='revealing'&&!d.scanReleased&&st.since>=6.51&&st.since<6.92&&(d.scanQueued||d.probe>=0)){
   holdAt('scan',Math.min(st.since,6.65),!d.scanQueued)
 }else if(st.phase==='assembly'&&!d.machineReleased&&st.since>=machineStop&&st.since<machineEnd+.14&&(d.machineQueued||d.partHover>=0)){
   holdAt('machine',machineStop,!d.machineQueued)
 }
 if(st.active&&d.hover>=0&&!d.manual&&now-d.hoverAt>.33)take(st);
 if(st.active&&d.autoEnd&&now>=d.autoEnd)stopProgram();
 if(st.active&&d.follow&&now>=d.next){
   const j=d.latest;
   if(j<0||now-d.at[j]>=d.delay[j]+ends[j]-speech[j]+.66){
     const i=d.session.passed.indexOf(false);
     if(i<0)enter(false);else choose(i,null,true)
   }
 }
}

function updateDeck(st,dt,film=false){
 const d=deck,t=st.t,now=st.time,r=d.session;
 if((st.since>=5.97&&st.since<7.49)||(film&&st.since>=5.97))r.found=true;
 d.now=now;d.probeAge=now-d.lastProbe;d.partAge=now-d.partTime;d.sonarAge=now-d.sonarAt;
 for(let j=0;j<4;j++){
   const a=d.probeAges[j]=now-d.probeTimes[j];if(a>=.63&&a<999)r.checked[j]=true
 }
 const held=d.manual,exit=d.finish?now-d.entry:t-24.16;
 const liveClock=held?d.held+now-d.lock:t;
 const fade=1-s(0,1.21,exit),slip=1-Math.exp(-dt*10);
 if(!film){updateFeedback(dt);d.gate=d.feel.enter.hover}
 d.px=mix(d.px,reducedMotion.matches?0:d.x,slip);d.py=mix(d.py,reducedMotion.matches?0:d.y,slip);
 d.yaw=mix(d.yaw,d.turn,slip);d.pitch=mix(d.pitch,d.tilt,slip);
 const ages=(held?d.at:anchors).map(v=>v===null?-1000:(held?now:t)-v);
 const selected=held?d.latest:ages.reduce((n,v,j)=>v>=0?j:n,-1);
 const scans=ages.map((a,i)=>s(0,d.duration[i],a));
 if(!held){
   for(let i=0;i<3;i++)if(scans[i]===1)commit(i);
 }else if(!d.finish&&selected>=0&&scans[selected]===1)commit(selected);
 const progress=scans.map((x,i)=>r.passed[i]?1:x);
 let talking=-1,lineTime=0;
 if(held){
   if(d.finish){talking=3;lineTime=exit-.16}
   else if(selected>=0){talking=selected;lineTime=ages[selected]-d.delay[selected]}
 }else for(let i=0;i<4;i++)if(t>=speech[i]-.085){talking=i;lineTime=t-speech[i]}
 if(talking!==-1&&(lineTime<-.095||lineTime>ends[talking]-speech[talking]+.28))talking=-1;
 const trace=talking<0?-1:speech[talking]+lineTime;
 // Keep the readout in focus for a beat before its energy reaches the cloud.
 const heights=ages.map((a,i)=>{
   const hover=Number(d.hover===i);
   const fired=a<0?0:held?(selected===i?1:0):1-s(ends[i]+.1,ends[i]+.63,t);
   const shape=Math.max(fired*s(.16,d.delay[i]+.13,a),hover*.085);
   d.envelope[i]=film?shape:mix(d.envelope[i],shape,1-Math.exp(-dt*12.7));
   const goal=Math.max(fired*s(0,.095,a),hover*.45);
   d.light[i]=film?goal:mix(d.light[i],goal,1-Math.exp(-dt*23));
   return d.light[i]*fade
 });
 const age=ages[selected]??-999;
 const reading=selected<0?0:s(-.03,.105,age)*(1-s(d.delay[selected]+.15,d.delay[selected]+.98,age));
 const levels=d.envelope.map(v=>v*fade);
 const conversation=s(15.05,15.91,t)*(1-s(0,1.3,exit));
 const dim=1-conversation*(.19+.55*reading);
 d.panel={t,clock:liveClock,ages,progress,scans,selected,levels,heights,dim,reading,talking,trace,lineTime,
   film,exit,fade:1-s(0,.51,exit),turn:(d.yaw+d.px*.14)*fade,tilt:(d.pitch+d.py*.11)*fade};
}

