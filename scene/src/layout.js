// The renderer, all cameras and all pointer targets share this design space.
// The nominal 1920 x 1080 gate remains visible. Extra space is scene space.
const R20=window.R20=(()=>{
 const v={x:0,y:0,w:1920,h:1080},subject={s:1,dx:0,dy:0};
 const api={view:v,subject,zones:Object.create(null),cw:0,ch:0,bw:1920,bh:1080,revision:0};
 let changeAt=-1,first=true,settled=false;
 function measure(){
   const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight),now=performance.now();
   const dirty=api.cw!==w||api.ch!==h;
   if(dirty){
     api.cw=w;api.ch=h;api.revision++;
     const u=Math.min(w/1920,h/1080);
     v.w=w/u;v.h=h/u;v.x=960-v.w/2;v.y=540-v.h/2;
     const k=1+.23*Math.min(1,Math.max(0,v.h-1080)/360);
     Object.assign(subject,{s:k,dx:960*(1-k),dy:540+Math.min(720,v.h/2)-1080*k});
     changeAt=now;settled=false;
   }
   // Framebuffer allocations are separated from lens updates. While dragging,
   // keep the live camera and CSS stage exact; only reallocate once settled.
   if(first||(!settled&&now-changeAt>155)){
     const d=Math.min(1,Math.sqrt(2720000/(v.w*v.h)),3584/v.w,3584/v.h);
     const round=n=>Math.max(16,4*Math.round(n/4));
     // Hysteresis keeps the compositor from rebuilding its MSAA attachments
     // for a tiny adjustment of the window edge.
     const delta=Math.abs(Math.log((api.bw/api.bh)/(v.w/v.h)));
     if(first||delta>.115||v.w===1920&&v.h===1080){
       api.bw=round(v.w*d);api.bh=round(v.h*d);
     }
     settled=true;first=false;
   }
   return dirty;
 }
 function clear(c){
   c.resetTransform();c.globalAlpha=1;c.clearRect(0,0,c.canvas.width,c.canvas.height);
   const sx=c.canvas.width/v.w,sy=c.canvas.height/v.h;
   c.setTransform(sx,0,0,sy,-v.x*sx,-v.y*sy);
 }
 function camera(cam){cam.setViewOffset(1920,1080,v.x,v.y,v.w,v.h)}
 function pointer(clientX,clientY){
   return [v.x+v.w*clientX/api.cw,v.y+v.h*clientY/api.ch]
 }
 function hero(since){
   const t=since-4.5;
   const q=Math.max(0,Math.min(1,(t-3.18)/1.72)),k=1-q*q*q*(10+q*(-15+q*6));
   return [1+(subject.s-1)*k,subject.dx*k,subject.dy*k];
 }
 Object.assign(api,{measure,clear,camera,pointer,hero});
 measure();return api
})();

