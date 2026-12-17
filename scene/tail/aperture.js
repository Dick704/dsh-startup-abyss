import * as T from './three.module.min.js';
import {s,ease,band,mix,pi,TAU,cos,sin,pulse} from './util.js';

// Short macro insert. The inner diaphragm and the sleeve sit at different
// optical distances. The front element clears the camera before the chassis
// moves out of the same axis. All measurements are in lens-space units.
export function aperture(){
 const scene=new T.Scene(),f=1210;
 const camera=new T.PerspectiveCamera(2*Math.atan(540/f)*180/pi,16/9,.03,60);
 const mount=new T.Group();scene.add(mount);
 const uniforms={positionT:{value:0},exposure:{value:1},drive:{value:0}};
 const vertexShader=`
 varying vec3 P,N,E;
 varying vec2 ink;
 attribute vec2 finish;
 void main(){
   vec4 v=modelViewMatrix*vec4(position,1.);
   P=position;N=normalMatrix*normal;E=-v.xyz;ink=finish;
   gl_Position=projectionMatrix*v;
 }`;
 const fragmentShader=`
 varying vec3 P,N,E;varying vec2 ink;
 uniform float positionT,exposure,drive;
 float ga(float x,float w){return exp(-(x*x)/(w*w));}
 float line(float q,float w){return ga(q,w);}
 void main(){
   vec3 n=normalize(N),e=normalize(E);
   float r=length(P.xy),a=atan(P.y,P.x),u=a/6.2831853;
   float t=positionT;
   float rim=1.-abs(dot(n,e));
   vec3 ref=reflect(-e,n);float h=atan(ref.y,ref.x);
   float phi=a-.45*t;
   float key=pow(.5+.5*cos(2.*phi+.7),12.);
   float fill=pow(.5+.5*cos(3.*phi+1.3),3.);
   float stripe=ga(ref.x-.2*sin(t*1.75)+ref.y*.27,.045);
   float strip=ga(ref.y+.19*ref.x+.22*cos(2.3*t),.155);
   float brush=sin(r*1500.)*.42+sin(r*2670.+2.*a)*.19+sin(r*331.)*.27;
   float spec=.048+.21*key+.089*fill+(.28*stripe+.46*strip)*(.22+key+.45*rim)+.44*rim;
   spec*=.94+.078*brush;
   vec3 ice=vec3(.37,.77,1.),steel=vec3(.57,.708,.8),gold=vec3(1.,.615,.285);
   float k=ink.x;
   vec3 col=spec*steel*(.34+.9*k);
   col+=ice*(.012+.12*rim)*(.46+.54*fill);
   if(k>1.25) col=mix(gold*spec,gold,.19+.39*key);
   if(k>2.25) col=ice*(.43+.36*key+.18*drive)+vec3(.07,.08,.073);
   if(k>3.25) col=gold*(.71+.2*fill+.09*drive);
   if(k<-.5){
      float seam=ink.y;
      float edge=ga(seam,.014)+ga(seam-1.,.012);
      col=steel*(.052+.145*key+.047*fill+.15*strip+.006*brush);
      col*=.44+.56*smoothstep(.0,.22,seam);
      col+=ice*(.35+.54*key)*edge;
      col+=vec3(.035,.112,.17)*ga(seam-.06,.02);
   }
   gl_FragColor=vec4(col,exposure);
 }`;
 const material=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,transparent:true,depthTest:true,depthWrite:true,side:T.DoubleSide});
 // Batch all bevels, polished lands, engravings, and reference marks into one
 // lathed carrier. Normals are per face at the sharp diameter changes.
 const positions=[],normals=[],finish=[],indices=[];
 function lip(r0,z0,r1,z1,type,a=0,b=TAU,n=Math.max(3,Math.ceil((b-a)*74))){
   const len=Math.hypot(z0-z1,r1-r0),m=(z0-z1)/len,l=(r1-r0)/len;
   for(let j=0;j<=n;j++){
     const phi=mix(a,b,j/n),x=cos(phi),y=sin(phi),v=positions.length/3;
     positions.push(r0*x,r0*y,z0,r1*x,r1*y,z1);
     normals.push(x*m,y*m,l,x*m,y*m,l);
     finish.push(type,0,type,0);
     if(j<n)indices.push(v,v+1,v+2,v+2,v+1,v+3)
   }
 }
 function profile(p){for(let i=1;i<p.length;i++)lip(...p[i-1].slice(0,2),...p[i])}
 profile([[.785,-.43],[.785,-.106,.27],[.803,-.085,.97],[.839,-.085,.26],[.85,-.065,.84],[.916,-.065,.16],[.927,-.042,.9],[.966,-.042,.31],[.979,-.028,1.8],[1.008,-.028,.38],[1.026,.011,.86],[1.151,.011,.16],[1.164,.026,.69],[1.191,.026,.96],[1.204,.011,.35],[1.236,.011,.08],[1.245,.03,.59],[1.278,.03,.99],[1.285,.01,.61],[1.402,.01,.13],[1.425,-.006,.76],[1.436,-.018,.15]]);
 for(let j=0;j<7;j++){
   const a=j*TAU/7;
   lip(.81,-.084,.826,-.084,3,a+.028,a+.725);
   lip(.81,-.084,.826,-.084,4,a+.743,a+.765);
   lip(1.206,.013,1.226,.013,3,a+.02,a+.545);
   lip(1.308,.014,1.393,.014,.8,a+.781,a+.843);
   lip(1.329,.015,1.37,.015,4,a+.809,a+.823);
   for(let q=0;q<5;q++)lip(.865,-.063,.905,-.063,q===0?1.7:.86,a+.05+.16*q,a+.156+.16*q)
 }
 for(let j=0;j<168;j++){
   const a=j*TAU/168;
   lip(1.04,.012,j%6?1.075:1.135,.012,j%24?j%6?.85:3:4,a,a+(j%6?.003:.006),2)
 }
 for(let j=0;j<6;j++)lip(.783,-.141-j*.052,.785,-.123-j*.052,j===3?3:.88);
 const carrier=new T.BufferGeometry();
 for(const [attr,list,n] of [['position',positions,3],['normal',normals,3],['finish',finish,2]])carrier.setAttribute(attr,new T.Float32BufferAttribute(list,n));
 carrier.setIndex(indices);
 const rim=new T.Mesh(carrier,material);mount.add(rim);
 // A curved cut follows each blade around the iris. The edge radius changes
 // without scaling the barrel or moving the pivot of the carrier.
 const count=7,steps=28;
 const blades=new T.BufferGeometry(),pos=new Float32Array(count*(steps+1)*6);
 const no=[],data=[],ix=[];
 for(let i=0;i<count;i++)for(let j=0;j<=steps;j++){
   const v=no.length/3;
   no.push(.028,.013,.999,.028,.013,.999);data.push(-1,j/steps,-1,j/steps);
   if(j<steps)ix.push(v,v+1,v+2,v+2,v+1,v+3)
 }
 blades.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));
 blades.setAttribute('normal',new T.Float32BufferAttribute(no,3));
 blades.setAttribute('finish',new T.Float32BufferAttribute(data,2));blades.setIndex(ix);
 const diaphragm=new T.Mesh(blades,material);diaphragm.frustumCulled=false;mount.add(diaphragm);
 function bladesAt(open){
   let idx=0;
   for(let i=0;i<count;i++)for(let j=0;j<=steps;j++){
     const k=j/steps,ph=(i+k)*TAU/count-.71*open;
     const a=ph+.54*(1-open),b=ph-.276;
     const r=mix(.124,.806,open)*(1.-.073*sin(k*pi));
     const z=-.143-.045*k;
     pos[idx++]=r*cos(a);pos[idx++]=r*sin(a);pos[idx++]=z;
     pos[idx++]=.967*cos(b);pos[idx++]=.967*sin(b);pos[idx++]=z-.037;
   }
   blades.attributes.position.needsUpdate=true
 }
 const sceneDepth=new T.WebGLRenderTarget(1920,1080,{samples:4,depthBuffer:true});
 const screen=new T.OrthographicCamera(-1,1,1,-1,0,1),layer=new T.Scene();
 const blend=new T.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,premultipliedAlpha:true,
  uniforms:{plate:{value:sceneDepth.texture},gain:{value:1}},
  vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'varying vec2 st;uniform sampler2D plate;uniform float gain;void main(){gl_FragColor=texture2D(plate,st)*gain;}'
 });
 layer.add(new T.Mesh(new T.PlaneGeometry(2,2),blend));
 return function drawGlass(renderer,t,x,y,focus){
   if(t<3.62||t>5.98)return;
   const active=band(t,3.62,4.42,5.49,5.97);
   if(active<=.001)return;
   const a=window.R20;a.camera(camera);sceneDepth.setSize(a.bw,a.bh);
   const shift=ease(4.16,5.8,t),roll=ease(3.76,5.27,t);
   const size=focus*74+110*ease(4.06,4.97,t)+1120*ease(4.95,5.89,t);
   const z=f/size,offset=1-ease(4.93,5.46,t);
   camera.position.set((960-x)*z/f,(y-540)*z/f+.024*(1-offset),z);
   mount.rotation.set(.026+.106*shift,-.035*sin(pi*roll),-.42+.75*roll);
   rim.rotation.z=.065*(t-4);
   const open=.21+.615*ease(4.51,5.52,t)+.175*ease(5.11,5.82,t);
   diaphragm.rotation.z=-.59*roll;bladesAt(open);
   uniforms.positionT.value=t;uniforms.drive.value=pulse(t,5.18,.23);
   blend.uniforms.gain.value=active;
   const target=renderer.getRenderTarget(),bg=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha();
   renderer.setRenderTarget(sceneDepth);renderer.setClearColor(0x000000,0);renderer.clear();renderer.render(scene,camera);
   renderer.setClearColor(bg,alpha);renderer.setRenderTarget(target);renderer.render(layer,screen)
 }
}

