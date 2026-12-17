import {afterimage} from './afterimage.js';
import {aperture} from './aperture.js';
import {instrumentPlanes} from './planes.js';
import {engineClock} from './util.js';
import {aurora} from './aurora.js';
import {voice} from './voice.js';
import * as T from './three.module.min.js';
import {s,ease,mix,unit,out,pulse,band,random,surface,pi,TAU,cos,sin} from './util.js';
import {machine} from './machine.js';
import {art} from './art.js';
const W=1920,H=1080,renderer=new T.WebGLRenderer({canvas:document.querySelector("#sequence"),antialias:false,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
renderer.setSize(W,H,false);renderer.autoClear=false;
const loader=new T.TextureLoader();
const packageData=window.projectMedia;
async function tex(n){const img=await loader.loadAsync(packageData.pictures[n]);img.colorSpace=T.NoColorSpace;return img}
const [photo,armor,stage,discMap,fog]=await Promise.all(['plate','body','stage','disc','grainMap'].map(tex));
const world=packageData.world,mark=new Path2D(packageData.mark);
fog.wrapS=fog.wrapT=T.RepeatWrapping;
const adaptive=window.R20;
adaptive.ndc=new T.Vector3(1,1,1);
const hud=surface(W,H),ctx=hud.getContext('2d'),panes=instrumentPlanes(),paint=art(ctx,mark,panes);
function makeCanvas(){
 const ct=new T.CanvasTexture(hud);ct.colorSpace=T.NoColorSpace;ct.generateMipmaps=false;ct.minFilter=T.LinearFilter;return ct
}
let canvas=makeCanvas();
const screen=new T.OrthographicCamera(-1,1,1,-1,0,1);
const view=new T.PerspectiveCamera(29,W/H,.12,40),scene=new T.Scene();
const traces=afterimage(scene),iris=aperture(),metal=machine(scene,mark),nebula=aurora(scene,mark);
const vtx='varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}';
const rt=(w,h,samp=0)=>new T.WebGLRenderTarget(w,h,{samples:samp,depthBuffer:samp>0});
const source=rt(W,H,4),mixing=rt(W,H),glint=rt(W/2,H/2),target=rt(W/2,H/2),wide=rt(W/4,H/4),rays=rt(W/4,H/4);
function page(frag,un){
 const sc=new T.Scene(),u=Object.fromEntries(Object.entries(un).map(([a,b])=>[a,{value:b}]));
 const mat=new T.ShaderMaterial({vertexShader:vtx,fragmentShader:frag,uniforms:u,depthWrite:false,depthTest:false});
 const m=new T.Mesh(new T.PlaneGeometry(2,2),mat);m.frustumCulled=false;sc.add(m);
 return (dest,newu={})=>{for(let [a,b] of Object.entries(newu))u[a].value=b;renderer.setRenderTarget(dest);renderer.clear();renderer.render(sc,screen)}
}
const gate=new T.Vector4(0,0,W,H),subject=new T.Vector3(1,0,0);
const base=page(world,{gate,subject,photo,armor,stage,discMap,fog,t:0,focus:0,rotation:0,opening:0,lens:new T.Vector2()});
const comp=page(`varying vec2 uv0;uniform sampler2D engine,graphics;
 void main(){vec4 p=texture2D(graphics,uv0);vec3 c=texture2D(engine,uv0).rgb;gl_FragColor=vec4(mix(c,p.rgb,p.a),1.);}`,{engine:source.texture,graphics:canvas});
const blur=page(`varying vec2 uv0;uniform sampler2D src;uniform vec2 off;uniform float th;
 vec3 f(float pos){
   vec3 b=texture2D(src,uv0+off*pos).rgb;
   float v=max(max(b.r,b.g),b.b);
   if(th>.0)b*=smoothstep(th,.97,v);
   return b;
 }
 void main(){
 vec3 b=f(0.)*.19648+(f(1.4118)+f(-1.4118))*.29691+(f(3.294)+f(-3.294))*.09447+(f(5.176)+f(-5.176))*.01038;
 gl_FragColor=vec4(b,1.);
 }`,{src:null,off:new T.Vector2(),th:0});
const post=page(`varying vec2 uv0;uniform sampler2D image,small,large;uniform float t,hit,power,fade;
 float rand(vec2 p){return fract(52.982*fract(.06711*p.x+.005838*p.y));}
 void main(){
 vec2 q=uv0-.5;
 vec2 d=q*(.00073+.004*hit)*dot(q,q)*2.;
 vec3 c=vec3(texture2D(image,uv0+d).r,texture2D(image,uv0).g,texture2D(image,uv0-d).b);
 vec3 b=texture2D(small,uv0).rgb,g=texture2D(large,uv0).rgb;
 c=c+((b*.32+g*.68)*(1.-smoothstep(29.95,32.12,t)*.83))*(vec3(1.)-c*.73);
 float lane=sin(uv0.y*1080.*2.094);
 c=c*(1.+(.011*lane-.132*dot(q,q))*(1.-smoothstep(29.86,32.05,t)));
 c+=hit*vec3(.65,.89,1.)*(.52+1.09*exp(-dot(q,q)*10.))*(.18+.82*smoothstep(.09,.29,uv0.y));
 c+=vec3(.17,.54,.78)*power*exp(-pow(abs(q.y)*4.,2.));
 c+=.010*(rand(gl_FragCoord.xy+floor(t*60.)*vec2(.73,17.4))-.5);
 gl_FragColor=vec4(c*fade,1.);
 }`,{image:mixing.texture,small:target.texture,large:rays.texture,t:0,hit:0,power:0,fade:1});
let bw=W,bh=H;
function align(){
 const {bw:w,bh:h,view:v}=adaptive;
 gate.set(v.x,v.y,v.w,v.h);
 adaptive.ndc.set(W/v.w,H/v.h,w/v.w);
 adaptive.camera(view);
 if(bw===w&&bh===h)return;
 renderer.setSize(w,h,false);bw=w;bh=h;
 source.setSize(w,h);mixing.setSize(w,h);
 for(const rt of [target,glint])rt.setSize(w/2,h/2);
 for(const rt of [rays,wide])rt.setSize(w/4,h/4);
 hud.width=w;hud.height=h;canvas.dispose();canvas=makeCanvas();
}
export function draw(t){
 align();
 const [zoom,dx,dy]=adaptive.hero(t+4.5);subject.set(zoom,dx,dy);
 const center=ease(3.19,4.99,t);
 const focus=1.+1.937*ease(3.17,5.18,t);
 const lens=new T.Vector2(66.5*center,167.1*center);
 const rotation=pi*.25;
 const moment=t>=15.2&&window.deck?.panel?window.deck.panel.trace:t;
 const amp=voice[Math.floor(60*moment)]||0;
 base(source,{t,lens,rotation,focus,opening:0});
 const points=metal(engineClock(t),view);
 traces(t,amp);nebula(t,points,amp);
 if(points||(t>11.65&&t<32.1))renderer.render(scene,view);
 const x=(960+(66.5-lens.x)*focus)*zoom+dx,y=(540+(167.1-lens.y)*focus)*zoom+dy;
 iris(renderer,t,x,y,focus*zoom);
 panes.prepare(t,window.deck);paint(t,x,y,focus*zoom,points,amp);canvas.needsUpdate=true;comp(mixing,{graphics:canvas});panes.composite(renderer);
 const pass=(inp,ch,ox,oy,th=0)=>blur(ch,{src:inp.texture,off:new T.Vector2(ox/gate.z,oy/gate.w),th});
 pass(mixing,glint,1.32,0,.35);pass(glint,target,0,1.86);
 pass(target,wide,7.5,0);pass(wide,rays,0,6.1);
 let hit=.014*pulse(t,2.85,.07)+.047*pulse(t,9.65,.096)+.54*pulse(t,13.525,.103)+.026*pulse(t,14.24,.22);
 post(null,{t,hit,power:.028*pulse(t,5.5,.13)+.26*pulse(t,13.51,.159)+.017*pulse(t,14.62,.42),fade:.74+.26*s(0,.44,t)});
}
