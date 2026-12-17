'use strict';
const W=1920,H=1080,Dx=1026.5,Dy=707.1,pi=Math.PI,tau=2*pi,{sin,cos,abs,floor,sqrt}=Math;
const sat=x=>Math.min(1,Math.max(0,x)),mix=(a,b,u)=>a+(b-a)*u;
function s(a,b,t){let u=sat((t-a)/(b-a));return u*u*(3-2*u)}
function ease(a,b,t){let u=sat((t-a)/(b-a));return u*u*u*(10+u*(-15+6*u))}
const out=(a,b,t)=>1-(1-sat((t-a)/(b-a)))**3,bell=(u,w)=>Math.exp(-u*u/w/w);
const starts=[.52,1.94,3.36,4.78];
const cn=document.querySelector('#film'),sc=document.querySelector('#stage'),button=document.querySelector('#disc');
async function create(){
 const gl=cn.getContext('webgl2',{alpha:false,antialias:false,depth:false,preserveDrawingBuffer:rendering,preferLowPowerToHighPerformance:false});
 if(!gl)throw Error('Enable WebGL 2 in Safari or Chrome to continue.');
 const hud=document.createElement('canvas');hud.width=W;hud.height=H;
 const drawHUD=instruments(hud.getContext('2d'));
 const vertex=`#version 300 es
 precision highp float;
 out vec2 q; uniform float leftEdge,topEdge,worldW,worldH;
 void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));q=p*vec2(worldW,worldH)+vec2(leftEdge,topEdge);gl_Position=vec4(p*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}`;
 const post=`#version 300 es
 precision highp float;in vec2 q;out vec4 frag;uniform sampler2D pic,hud;uniform float t;
 float rand(vec2 p){return fract(52.982*fract(.06711*p.x+.005838*p.y));}
 void main(){
   vec2 uv=q/vec2(1920.,1080.),p=vec2(uv.x,1.-uv.y);
   vec3 c=textureLod(pic,p,0.).rgb;
   vec3 a=textureLod(pic,p,2.).rgb,b=textureLod(pic,p,4.).rgb,d=textureLod(pic,p,5.6).rgb;
   vec3 glow=max(vec3(0.),a-.25)*.305+max(vec3(0.),b-.107)*.354+max(vec3(0.),d-.071)*.22;
   c+=glow*(1.-c*.82);
   vec4 f=texture(hud,uv);
   c=mix(c,f.rgb,f.a);
   c+=.009*(rand(q+floor(t*43.)*vec2(.77,16.4))-.5);
   frag=vec4(c,1.);
 }`;
 const mote=`#version 300 es
 precision highp float;in vec3 radiance;out vec4 color;
 void main(){vec2 p=gl_PointCoord-.5;float v=dot(p,p);color=vec4(radiance*(exp(-v*16.)+.084*exp(-v*4.)),1.);}`;
 function program(vs,fs){
   const p=gl.createProgram(),loc={};
   for(const [kind,txt] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
     const sh=gl.createShader(kind);gl.shaderSource(sh,txt);gl.compileShader(sh);
     if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(p,sh);
   }
   gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
   return (values,imgs)=>{
     gl.useProgram(p);
     const key=n=>loc[n]??(loc[n]=gl.getUniformLocation(p,n));
     for(const [n,x] of Object.entries(values))gl.uniform1f(key(n),x);
     let i=0;for(const [n,tex] of Object.entries(imgs)){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(key(n),i++)}
   }
 }
 function texture(image,repeat=false,mip=true){
    const tex=gl.createTexture(),D=gl.TEXTURE_2D;gl.bindTexture(D,tex);
    if(image)gl.texImage2D(D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
    else gl.texImage2D(D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.texParameteri(D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
    for(let v of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(D,v,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);
    if(mip)gl.generateMipmap(D);return tex
 }
 const pass=program(vertex,asset.project),spray=program(asset.particles,mote),finish=program(vertex,post);
 gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
 const tex={};await Promise.all(Object.entries(asset.pictures).map(async([k,url])=>{const a=new Image();a.src=url;await a.decode();tex[k]=texture(a,k==='grainMap')}));
 const pic=texture(null),overlay=texture(hud,false,false),fb=gl.createFramebuffer();
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,pic,0);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Framebuffer error');
 gl.viewport(0,0,W,H);
 let rw=W,rh=H;
 return (t,dt,hover,demo=false)=>{
   const {bw,bh,view:v,subject:g}=R20;
   if(rw!==bw||rh!==bh){
     rw=cn.width=hud.width=bw;rh=cn.height=hud.height=bh;
     gl.viewport(0,0,bw,bh);
     for(const tx of [pic,overlay]){
       gl.bindTexture(gl.TEXTURE_2D,tx);
       gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,bw,bh,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
     }
   }
   const lens={worldW:v.w/g.s,worldH:v.h/g.s,leftEdge:(v.x-g.dx)/g.s,topEdge:(v.y-g.dy)/g.s};
   const a=asset.angles,idx=sat(dt/.45)*45;
   const angle=mix(a[floor(idx)],a[Math.ceil(idx)],idx-floor(idx))*pi/180;
   const u={t,dt,hover,angle,...lens};
   gl.bindFramebuffer(gl.FRAMEBUFFER,fb);pass(u,tex);gl.drawArrays(gl.TRIANGLES,0,3);
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
   spray({t,dt,...lens,density:bw/lens.worldW},{plate:tex.plate,body:tex.body});
   let start=t<4.45?0:126016;
   gl.drawArrays(gl.POINTS,start,126974-start);
   gl.disable(gl.BLEND);
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);
   gl.bindTexture(gl.TEXTURE_2D,pic);gl.generateMipmap(gl.TEXTURE_2D);
   drawHUD(t,dt,hover,demo);
   gl.bindTexture(gl.TEXTURE_2D,overlay);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,hud);
   finish({t,worldW:1920,worldH:1080,leftEdge:0,topEdge:0},{pic,hud:overlay});gl.drawArrays(gl.TRIANGLES,0,3);
 }
}
