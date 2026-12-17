// Bundle the second renderer as a closed graph of in-memory ES modules.
// The local file contains the textures, shaders, offline stereo mix and code.
async function createSequence(){
 window.projectMedia=asset;
 const urls={};
 for(const [file,src] of Object.entries(asset.modules)){
   const js=src.replace(/(["'])\.\/([\w.\-]+\.js)\1/g,(all,q,key)=>{
     if(!urls[key])throw new Error('Missing import: '+key);
     return JSON.stringify(urls[key]);
   });
   urls[file]=URL.createObjectURL(new Blob([js],{type:'text/javascript'}));
 }
 try{return (await import(urls['studio.js'])).draw}
 finally{for(const url of Object.values(urls))URL.revokeObjectURL(url)}
}
async function timeline(){
 const [intro,tail]=await Promise.all([create(),createSequence()]);
 const end=document.querySelector('#sequence');
 const join=document.createElement('canvas');join.width=W;join.height=H;
 const context=join.getContext('2d',{alpha:false});
 // Compile each shader family before starting the real-time clock.
 for(const time of [3.45,6.07,13.29,15.3,28.2])tail(time);
 return (time,since,over,demo=false)=>{
   const a=s(7.44,7.88,since);
   if(a<1)intro(time,since,over,demo);
   if(a>0)tail(Math.min(34-1/60,since-4.5));
   end.style.opacity=String(a);
   if(a===1)return end;
   if(a===0||!demo)return cn;
   context.globalAlpha=1;context.drawImage(cn,0,0);context.globalAlpha=a;context.drawImage(end,0,0);
   return join;
 }
}
