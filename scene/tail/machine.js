import * as T from './three.module.min.js';
import {s,ease,mix,unit,out,pulse,band,random,surface,pi,TAU,cos,sin} from './util.js';
// A machined, axial stack. Each groove, bezel, aperture and light guide has its own closed profile.
const vert=`
attribute vec4 ink; attribute float stretch; uniform float unfold,instant;
float ramp(float a,float b,float x){
 float u=clamp((x-a)/(b-a),0.,1.);
 return u*u*u*(10.+u*(-15.+6.*u));
}
varying vec4 attr;
varying vec3 N,P,L,spindle,axis;
void main(){
 vec3 localP=position;
 // Guide pins seat in opposing end caps. Inner shaft finishes behind the optical window.
 if(stretch>.5){
  float i=position.z<0.?0.:length(position.xy)<.41?4.:6.;
  float h=abs(i-3.);
  float travel=ramp(12.53+h*.093,13.99+h*.114,instant)*(1.-ramp(14.95+.056*i,15.97+.053*i,instant));
  float z0=i==4.?.145:.411;
  float zMax=i==4.?.922:2.691;
  localP.z*=(z0+(1.644+sin(instant*2.+i)*.028)*travel*h*.477)/zMax;
 }
 vec4 p=modelViewMatrix*vec4(localP,1.);
 axis=normalMatrix*vec3(0.,0.,1.);
 spindle=normalMatrix*vec3(-position.y,position.x,.00001);
 attr=ink;N=normalMatrix*normal;P=p.xyz;L=position;
 gl_Position=projectionMatrix*p;
}`;
const frag=`
varying vec4 attr;
varying vec3 N,P,L,spindle,axis;
uniform vec2 lip;
uniform vec4 inspection; // key, negative fill, warm lock, confirmation sweep
uniform float t,lumin,instant,verify,heat,scan,schematic,activity,unfold;
float g(float x,float r){return exp(-x*x/(r*r));}
void main(){
 vec3 n=normalize(N);if(dot(n,-P)<0.)n=-n;
 vec3 eye=-normalize(P),r=reflect(-eye,n);
 float k=clamp(dot(n,eye),0.,1.);
 float radius=length(L.xy),a=atan(L.y,L.x);

 float spin=t*.94;float f=pow(1.-k,3.);
 float ring=pow(max(0.,dot(normalize(vec3(-.47,.7,.53)),n)),3.);
 // A lathe leaves concentric cuts on the face, axial ones on the wall.
 // Both are low-passed in screen space before modulating the reflection.
 float steel=smoothstep(.22,.79,attr.g);
 float wall=1.-abs(dot(n,normalize(axis)));
 float cut=mix(radius,L.z,wall*wall);
 float phase=cut*1040.+.55*sin(radius*284.+sin(a*3.));
 float footprint=fwidth(phase);
 float grain=.59*sin(phase)*(1.-smoothstep(.35,3.3,footprint))
            +.28*sin(phase*.247+sin(a*9.))*(1.-smoothstep(2.,12.,footprint))+.13*sin(cut*87.);
 float rough=.221-.126*steel+.035*grain;
 vec3 tangent=normalize(spindle),across=cross(tangent,n);
 vec3 refl=normalize(r+across*grain*.052);
 vec3 worldRay=refl*mat3(viewMatrix);
 // Reflected light cards. A slit between the strip and the large silk
 // gives the polished edges a black break, even when viewed edge-on.
 float card=worldRay.x+.54-.24*worldRay.y;
 float key=g(card,.053+rough)*g(worldRay.y-.42,.64);
 float ceiling=g(worldRay.y+.18*worldRay.x-.74,.045+.45*rough);
 float slash=g(worldRay.y-.34*worldRay.x-.136,.013+.28*rough)*g(worldRay.x-.36,.56);
 float kick=g(worldRay.x-.82,.035+rough*.42)*g(worldRay.y+.19,.6);
 float copper=g(worldRay.x+.775,.082+rough*.41)*g(worldRay.y+.32,.41);
 float low=g(worldRay.y+.63-.23*worldRay.x,.038+.38*rough);
 float pearl=g(card+.229,.013+rough*.14)*g(worldRay.y-.25,.48);
 float windowBar=g(worldRay.y+.21*worldRay.x-.39,.024+rough*.20)*g(worldRay.x-.13,.47);
 float spec=key*.84+ceiling*.84+slash*.69+kick*.9+low*.55;
 vec3 room=vec3(.86,.925,1.)*(key+.78*slash+pearl+.66*windowBar)
           +vec3(.23,.54,.95)*(low*.69+ceiling)
           +vec3(.57,.91,1.)*kick+vec3(1.,.59,.29)*copper*.86;
 // Axial contact shadow from the neighbouring slab, and recesses at
 // the two retaining shoulders. Only the contact shadow lifts with travel.
 float cover=smoothstep(lip.x-.066,lip.x+.035,radius)*(1.-smoothstep(lip.y-.04,lip.y+.025,radius));
 float groove=g(radius-.79,.024)+g(radius-.653,.018)+g(radius-1.146,.023)+g(radius-1.013,.024);
 float seat=1.-.56*groove;
 float cavity=smoothstep(-.051,.106,L.z);
 float ao=seat*(.59+.41*cavity)*(1.-cover*(1.-unfold)*(.56-.18*cavity));
 float slot=g(L.z-.005,.005)+.65*g(L.z+.029,.004);
 float indent=wall*smoothstep(.91,1.03,radius);
 ao*=1.-.68*indent*slot;
 float tick=smoothstep(.76,.99,cos(a*96.))*(1.-smoothstep(.52,3.1,fwidth(a)*96.));
 float etched=g(radius-1.219,.013)*tick+.71*g(radius-.756,.010)*tick;
 ao*=1.-.65*etched;
 vec3 keyDir=normalize(vec3(-.49,.74,.46));
 float skylight=max(0.,dot(n,keyDir));
 float rear=max(0.,dot(n,normalize(vec3(.84,-.34,.31))));
 float edgeSpec=pow(max(0.,dot(n,normalize(eye+keyDir))),48.);
 float keyFill=.079+.27*skylight+.13*rear+.092*steel;
 vec3 metal=mix(attr.rgb,vec3(.8,.889,.95),.092+.64*f);
 vec3 col=attr.rgb*(keyFill+.066*grain)+room*metal*(.72+.57*steel+.21*f);
 col+=vec3(.15,.36,.6)*(.20*f+.12*ring);
 col+=vec3(.74,.88,1.)*edgeSpec*(.11+.68*steel);
 col+=vec3(.09,.53,.84)*(.18*g(radius-.85,.035)+.16*g(radius-.637,.021))*heat;
 col+=vec3(.13,.38,.57)*(.1*g(n.z,.18)+.065*ring)*schematic;
 // A narrow inspection light travels across real view-space geometry.
 float lightPath=P.x-.39*P.y+.23*(P.z+6.6);
 float sweep=lightPath-mix(-2.9,2.7,smoothstep(10.94,13.58,instant));
 float trace=pow(max(0.,cos(a*2.-spin*3.+radius*.42)),34.);
 float shoulder=(g(sweep,.275)+.75*g(sweep+.174,.028))*smoothstep(10.87,11.34,instant)*(1.-smoothstep(13.38,13.58,instant));
 col+=vec3(.79,.93,1.)*shoulder*(.074+.39*steel+.19*f)*(.35+.65*skylight);
 col+=vec3(.89,.75,.59)*indent*g(L.z+.024,.0026)*(.068+.17*skylight);
 col*=ao;
 float arc2=smoothstep(.54,.98,sin(a*4.-spin*2.6));
 if(attr.w>0.){
   float m=attr.w*(.75+.11*arc2+.22*trace+.23*activity);
   col=attr.rgb*m*(.86+.14*ao);
 }
 if(attr.w<-.1&&attr.w> -1.5){
   col=vec3(.012,.046,.072)+vec3(.088,.30,.38)*pow(radius/.70,4.)*.54+spec*.081;
   col+=.028*vec3(.33,1.,1.)*cos(16.*radius-.9*t);
   col+=vec3(.25,.68,.8)*(.15*g(P.x+P.y*.28-.9*sin(t*1.31),.12));
 }

 if(attr.w>2.){
   float caustic=g(radius-.878,.026)+.65*g(radius-.963,.01);
   float groove=sin(radius*498.)*.024;
   float gain=1.055+.072*arc2+trace*.086+caustic*.11+groove+.064*activity;
   gain*=.78+.209*smoothstep(-.63,.73,sin(a+1.8))+.063*key;
   gain*=1.-.22*g(radius-.892,.004)-.14*g(radius-.951,.003);
   gain*=.87+.13*smoothstep(.84,.917,radius);
   gain*=1.-.15*smoothstep(11.,13.,instant);
   col=mix(attr.rgb,vec3(.16,.69,1.),.68*(1.-k))*gain*(1.-.25*smoothstep(8.1,9.18,instant));
 }
 if(attr.w< -1.5){
   float pulse=g(L.z+2.82-mod(instant*3.,5.8),.155);
   col=attr.rgb*(.309+.40*ring+.59*spec+.21*f+.44*pulse)+vec3(1.,.86,.52)*(.32*spec+.18*f);
 }
 if(attr.w<-.1&&attr.w> -1.5){
   col+=vec3(.07,.54,.87)*(.25*g(radius-.589,.038)+.022*sin(radius*45.)+.34*f);
   col+=vec3(.24,.56,.74)*g(P.x+P.y*.45+.23,.173)*(.12+.24*g(radius-.521,.16));
 }
 float strip=g(P.y-scan,.033);
 col+=(vec3(.4,.89,1.)*(.18+f*.62+(.24+attr.w*.12)*activity))*(g(P.y-scan,.24)+strip*1.12)*verify;
 col+=vec3(.2,.81,1.)*activity*.35*(.23+f);
 col+=vec3(.6,.23,.087)*pow(max(0.,-r.x),7.)*.07;
 // Tissue of fine section lines during the flat, front-on signal scan.
 float spectral=smoothstep(5.57,5.84,t)*(1.-smoothstep(7.1,7.32,t));
 if(spectral>.001){
   float ang=atan(P.y,P.x),rr=length(L.xy);
   float beam=smoothstep(.953,1.,cos(2.*(ang-.1+t*1.3)))*.80*verify;
   vec3 red=vec3(.97,.162,.064),ink1=mix(vec3(.066,.43,.68),red,beam);
   float contour=.35*smoothstep(.9,.998,sin(141.*rr))+.17*smoothstep(.84,.99,cos(247.*ang));
   vec3 lineArt=ink1*(.064+f*.6+contour)+col*vec3(.56,.52,.55);
   if (attr.w<-.1&&attr.w> -1.5)lineArt=col*.65+vec3(.07,.23,.31)*(.21+.34*g(radius-.623,.012));
   lineArt+=ink1*strip*.76;
   col=mix(col,lineArt,spectral);
 }
 float l=(1.-smoothstep(8.1,9.18,instant))*.229;
 col*=1.-l*vec3(.99,.89,.67);
 float burn=smoothstep(.1,.96,lumin);if(instant>15.22&&lumin<.035)discard;
 float edge=pow(1.-k,2.);
 col=mix(col*(.46+.8*edge),col,burn);
 col*=lumin*(.71+.29*smoothstep(.32,.96,abs(n.z)));
 // Grazing reflection on the actual mesh. The moving slit lies in local
 // coordinates, so occluded or recessed parts cannot shine through the front.
 col*=1.-inspection.y;
 if(inspection.x>.001){
   vec3 key=mix(vec3(.12,.68,1.),vec3(1.,.49,.14),inspection.z);
   float mirrorKey=pow(max(0.,dot(refl,normalize(vec3(-.56,.41,.72)))),6.);
   float edgeKey=.052+.25*f+.19*mirrorKey+.065*ring+.055*steel;
   float slit=g(L.y+.27*L.x-1.95+3.9*inspection.w,.113);
   float slitGain=slit*sin(3.141593*inspection.w);
   col+=inspection.x*(key*edgeKey+mix(key,vec3(1.),.56)*(.18+.17*steel)*slitGain)*(.97+.13*grain);
 }
 if(instant>15.22){
   float core=length(gl_FragCoord.xy-vec2(960.,573.));
   vec3 atmosphere=vec3(.003,.011,.019)+vec3(.004,.034,.061)*g(core,556.)+vec3(.01,.049,.097)*smoothstep(15.2,16.91,instant)*g(core,355.);
   float edgeLight=g(lumin-.3,.214)*smoothstep(15.47,15.83,instant);
   col+=vec3(.014,.126,.23)*edgeLight*(.56+.38*sin(radius*276.)+.39*f);
   col+=atmosphere*(1.-smoothstep(.01,.62,lumin));
  }
  // Hue-preserving soft shoulder before the compositing bloom pass.
  float peak=max(col.r,max(col.g,col.b));
  if(peak>.74)col*=(.74+.233*(1.-exp(-4.29*(peak-.74))))/peak;
  gl_FragColor=vec4(col,1.);
}`;
const iron=[.25,.415,.535,0],titanium=[.43,.56,.63,0],black=[.056,.104,.146,0],deep=[.10,.215,.30,0],rubber=[.048,.075,.097,0],
 cyan=[.14,.83,1,1.17],ice=[.68,.958,1,1.28],signal=[1,.42,.16,1.1],quiet=[.18,.77,.94,.65],glass=[.15,.3,.39,-1],gold=[.72,.39,.16,0];
const inkgold=[1.,.535,.155,-2],alloy=[.68,.78,.89,0],guide=[.84,.99,1.,3],crystal=[.12,.88,1.,1.26];
function makeGeo(build){
 const pos=[],normal=[],ink=[],index=[];
 function quad(a,b,c,d,C){
   const i=pos.length/3;pos.push(...a,...b,...c,...d);
   const A=new T.Vector3(...a),B=new T.Vector3(...b),D=new T.Vector3(...d),N=B.sub(A).cross(D.sub(A)).normalize();
   for(let k=0;k<4;k++){ink.push(...C);normal.push(N.x,N.y,N.z)}
   index.push(i,i+1,i+2,i,i+2,i+3);
 }
 function arc(inner,outer,depth,z,C,start=0,angle=TAU,bv=.006){
   const b=Math.min(bv,(outer-inner)*.42,depth*.35),h=depth/2;
   const profile=b>0?[[inner+b,z+h],[outer-b,z+h],[outer,z+h-b],[outer,z-h+b],[outer-b,z-h],[inner+b,z-h],[inner,z-h+b],[inner,z+h-b]]:[[inner,z+h],[outer,z+h],[outer,z-h],[inner,z-h]];
   function side(a){const c=cos(a),s=sin(a);return profile.map(([r,l])=>[r*c,r*s,l])}
   const n=Math.max(1,Math.ceil(angle*outer*49));let u=side(start);
   // Smooth the circular sweep, retaining sharp profile and sector edges.
   function cap(v){if(angle>=TAU-.0001)return; const last=v.length-1;for(let q=0;q<v.length/2-1;q++)quad(v[q],v[q+1],v[last-q-1],v[last-q],C)}
   cap(u);
   for(let i=1;i<=n;i++){
     let v=side(start+angle*i/n);
     const q=angle/(2*n),cs=cos(q),sn=sin(q);
     for(let j=0;j<u.length;j++){
       let k=(j+1)%u.length;quad(u[j],u[k],v[k],v[j],C);
       const row=normal.length-12,x=normal[row],y=normal[row+1];
       for(let p=0;p<4;p++){
         const h=p<2?-sn:sn;
         normal[row+p*3]=cs*x-h*y;normal[row+p*3+1]=h*x+cs*y
       }
     }
     u=v
   }cap(u)
 }
 function sectors(n,r,R,d,z,C,frac=.78,offset=0,b=.003){
  for(let i=0;i<n;i++)arc(r,R,d,z,typeof C==='function'?C(i):C,offset+TAU*i/n,TAU*frac/n,b)
 }
  // Short conical and cylindrical details. Bevels, sleeves, hex fasteners, channels.
 function spindle(x,y,z0,z1,r0,r1,C,n=12,theta=0){
   let prev=null;
   for(let i=0;i<=n;i++){
     const t=theta+TAU*i/n,c=cos(t),s=sin(t);
     let next=[[x+r0*c,y+r0*s,z0],[x+r1*c,y+r1*s,z1]];
     if(prev)quad(prev[0],next[0],next[1],prev[1],C);
     prev=next
   }
 }
 function bolt(rad,av,z,s=.031){
  const x=rad*cos(av),y=rad*sin(av);
  spindle(x,y,z,z+s*.27,s*1.24,s,black,12,av);
  spindle(x,y,z+s*.27,z+s*.59,s,s*.79,titanium,12,av);
  spindle(x,y,z+s*.59,z+s*.59,s*.79,s*.46,alloy,12,av);
  spindle(x,y,z+s*.59,z+s*.48,s*.46,0,black,6,av);
 }
 function tube(at,r,C,steps=30,n=6){
   let prev;
   for(let j=0;j<=steps;j++){
    const a=j/steps,b=at(a),v0=at(a-.001),v1=at(a+.001);
    const normal=new T.Vector3(...v1).sub(new T.Vector3(...v0)).normalize();
    const radial=new T.Vector3(b[0],b[1],0).normalize();
    const u=normal.clone().cross(radial).normalize(),v=u.clone().cross(normal).normalize();
    let loop=[];
    for(let i=0;i<n;i++){
      let ang=TAU*i/n,p=r*cos(ang),q=r*sin(ang);
      loop.push([b[0]+u.x*p+v.x*q,b[1]+u.y*p+v.y*q,b[2]+u.z*p+v.z*q])
    }
    if(prev)for(let i=0;i<n;i++){let k=(i+1)%n;quad(prev[i],prev[k],loop[k],loop[i],C)}
    prev=loop
   }
 }
 // Positive and negative segments interpolate independently from the central hub.
 function extend(fn){
   const i=pos.length;fn();for(let j=i+2;j<pos.length;j+=3){extended[j/3|0]=1}
 }
 const extended=[];
 build(arc,sectors,spindle,bolt,tube,extend);
const g=new T.BufferGeometry();
 for(const [N,B,K] of [['position',pos,3],['normal',normal,3],['ink',ink,4]])g.setAttribute(N,new T.Float32BufferAttribute(B,K));g.setAttribute("stretch",new T.Float32BufferAttribute(Array.from({length:pos.length/3},(_,i)=>extended[i]||0),1));g.setIndex(index);return g
}
// Dolly in camera space, with world-space orbit. Coordinates specify the projected
// hub and not the optical window, which shifts with parallax above it.
const poses=[
 // clock, lateral, vertical, distance, pan, tilt, bank
 [5.20,960,510,11.82,.095,-.10,.01],
 [5.58,1008,505,8.74,.52,-.22,.08],
 [6.12,1108,505,7.62,.975,-.29,.17],
 [6.52,1029,498,7.92,.52,-.14,.087],
 [7.07,904,494,8.50,-.215,.096,-.048],
 [7.66,896,508,8.22,-.665,.22,-.125],
 [8.34,942,511,8.43,-.327,.14,-.087],
 [8.82,996,500,8.11,.19,-.03,.009],
 [9.41,978,516,5.71,.195,-.121,.052],
 [9.95,943,542,5.10,-.017,.004,0],
 [10.56,926,549,5.51,-.157,.05,-.033],
 [11.06,975,530,5.69,.082,-.037,.011],
 [11.85,1056,549,5.92,.747,-.223,.14],
 [12.51,1114,532,6.88,1.166,-.253,.205],
 [13.19,1098,515,8.94,1.277,-.168,.083],
 [13.88,1091,518,11.84,1.17,.029,-.163],
 [14.54,1097,494,12.43,1.028,.107,-.245],
 [15.04,1096,502,12.08,.905,.014,-.239],
 [15.55,1021,502,11.12,.684,-.211,-.189],
 [16.13,960,507,8.81,.072,-.048,-.022],
 [16.49,960,507,7.83,0,0,0]
];
function orbit(t){
 let b=1;while(b<poses.length-1&&poses[b][0]<t)b++;
 let i=poses[b-1],j=poses[b],h=j[0]-i[0],u=unit((t-i[0])/h);
 const tangent=(p,k)=>{
  if(!p||p===poses.length-1)return 0;
  const a=poses[p-1],b=poses[p],c=poses[p+1];
  let v=(b[k]-a[k])/(b[0]-a[0]),w=(c[k]-b[k])/(c[0]-b[0]);
  return v*w<=0?0:2*v*w/(v+w)
 };
 return i.map((v,k)=>mix(v,j[k],u*u*(3-2*u))+h*u*(1-u)*((1-u)*tangent(b-1,k)-u*tangent(b,k)))
}
export function machine(scene,mark){
 const group=new T.Group();scene.add(group);
 const slabs=[];let tally=0,baseFov;
 function slab(z,speed,build){
  const geom=makeGeo(build),u={};
  const lips=[[.692,1.225],[.137,.993],[.552,1.117],[0,.794],[.781,1.17],[1.136,1.273],[2.,3.]];
  u.inspection={value:new T.Vector4()};
  u.lip={value:new T.Vector2(...lips[slabs.length])};
  for(const k of ['lumin','instant','t','verify','heat','scan','schematic','activity','unfold'])u[k]={value:0};
  const m=new T.Mesh(geom,new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,uniforms:u,side:T.DoubleSide}));group.add(m);
  slabs.push({z,speed,u,m});tally+=geom.index.count/3;return m;
 }
 // 01 · Backplane. Capped ceramic insulator, heatsink, separate brush banks.
 slab(-.254,-.14,(a,r,d,b,l)=>{
   a(.026,.694,.107,-.027,black);a(.094,.202,.127,-.009,titanium);a(.195,.266,.123,-.004,inkgold);
   a(.244,.332,.092,.004,deep);r(24,.267,.332,.013,.058,quiet,.53);
   a(.334,.509,.102,.004,iron);r(8,.343,.49,.038,.071,gold,.93);
   a(.38,.421,.014,.096,cyan);r(32,.447,.489,.016,.094,rubber,.66);
   a(.45,1.075,.111,-.014,deep);a(.502,.549,.07,.046,titanium);a(.542,.917,.027,.048,black);
   r(120,.554,.905,.028,.066,i=>i%4?iron:gold,.68);
   a(.91,.942,.04,.06,cyan);a(.95,1.03,.044,.062,rubber);r(80,.957,1.028,.027,.09,titanium,.56);
   r(32,1.048,1.139,.138,.004,iron,.91); r(32,1.08,1.135,.018,.079,black,.71,.01);
   r(12,.951,1.127,.044,.111,alloy,.155);
   for(let j=0;j<12;j++)b(1.057,j*TAU/12+.041,.129,.035);
   for(let j=0;j<6;j++){
     let h=TAU*j/6;
     for(let k=0;k<4;k++) l(u=>{
      let rr=.527+.404*u,aa=h+.16+.038*k+.27*s(0,1,u);
      return [rr*cos(aa),rr*sin(aa),.076+.046*sin(pi*u)]
     },.011,k===2?quiet:inkgold,14);
   }
 });
 // 02 · Wound stator and its split ferromagnetic jacket.
 slab(-.118,.25,(a,r,d,b,l)=>{
   a(.73,1.201,.105,0,black);a(.692,.773,.121,0,iron);a(1.164,1.225,.15,0,iron);
   r(12,1.09,1.209,.046,.08,alloy,.963);r(72,1.132,1.191,.012,.11,black,.47);
   r(12,.799,1.089,.048,.074,deep,.91);
   for(let j=0;j<12;j++){
     const p=j*TAU/12+.026;
     b(1.126,p,.107,.024);
     for(let k=0;k<7;k++){
      const an=p+.061*k;
      l(u=>{
       const z=.086+.043*sin(pi*u),rr=.78+u*.338,th=an+.027*Math.cos(pi*u);
       return [rr*cos(th),rr*sin(th),z]
      },.016,k===6?ice:k%2?gold:inkgold,9)
     }
   }
   // Rear collar and front lift tabs remain visible through the side pass.
   r(12,1.223,1.229,.016,-.028,alloy,.962,.024,.001);
   r(48,1.223,1.228,.059,.018,black,.47,.035,.001);
   r(12,1.104,1.145,.017,.113,black,.52,.12,.002);
   r(12,1.115,1.134,.01,.123,alloy,.34,.132,.002);
   a(1.196,1.223,.018,.088,quiet);r(24,.703,.732,.017,.079,ice,.74);
   a(.701,.747,.014,-.072,inkgold);r(36,.777,1.109,.026,-.063,deep,.95);
 });
 // 03 · Slotted power bus with a stepped hollow spindle.
 slab(.011,-.4,(a,r,d,b,l)=>{
   a(.139,.245,.125,.0,iron);a(.137,.167,.02,.068,cyan);
   a(.224,.974,.061,-.005,black);a(.246,.375,.084,.019,deep);a(.256,.27,.012,.072,cyan);
   r(24,.368,.875,.063,.02,deep,.94);
   r(120,.423,.787,.022,.059,i=>i%10===0?cyan:titanium,.46);
   a(.793,.824,.018,.076,ice);r(6,.849,.993,.082,.038,iron,.87);
   r(12,.891,.945,.012,.09,signal,.22);r(24,.825,.85,.032,.064,black,.91);
   for(let j=0;j<12;j++){
     let p=j*TAU/12;b(.345,p,.056,.034);
     a(.381,.805,.033,.083,inkgold,p-.016,.035,.003)
   }
 });
 // 04 · The interconnect carrier. Motion passed through the centre of the stack.
 slab(.157,.147,(a,r,d,b,l,ext)=>{
   a(.56,1.117,.094,-.011,rubber);a(.552,.71,.123,0,iron);
   a(.584,.647,.021,.07,cyan);r(12,.657,.749,.021,.063,titanium,.94);
   a(.748,.924,.045,.039,black);r(72,.766,.91,.033,.072,i=>i%3?iron:deep,.72);
   r(24,.93,1.106,.096,.019,titanium,.95);r(12,1.012,1.033,.012,.078,cyan,.82);
   for(let i=0;i<3;i++)a(.951+i*.013,.958+i*.013,.005,.074,black);
   for(let j=0;j<6;j++){
     const angle=j*TAU/6+.22;
     a(.075,.569,.053,.023,deep,angle-.073,.146);
     a(.126,.562,.008,.054,inkgold,angle-.033,.066);
   }
   r(24,1.039,1.094,.008,.074,black,.57,.013,.001);
   r(24,1.048,1.081,.01,.079,iron,.43,.026,.0015);
   // Telescoping central axle, braided fibre and axial guide pins.
   ext(()=>{
     d(0,0,-2.67,.849,.077,.077,alloy,24);
     d(0,0,-2.65,.812,.059,.059,cyan,14);
     for(let [z0,z1,R] of [[-2.695,-2.26,.136],[-1.876,-1.601,.125],[-1.025,-.75,.137],[-.168,.21,.169],[.687,.882,.132]]){
       d(0,0,z0,z1,R,R,deep,20);
       d(0,0,z0-.04,z0,R*.62,R,inkgold,20);
       d(0,0,z1,z1+.04,R,R*.63,alloy,20);
       for(let j=0;j<3;j++){
         const z=z0+.04+.046*j;d(0,0,z,z+.023,R+.008,R+.008,j===1?cyan:gold,16)
       }
     }
     for(let j=0;j<7;j++){
       let p=j*TAU/7;
       l(u=>{let z=-2.594+3.394*u,ph=p+3.9*u,rr=.183+.045*sin(pi*u);return [rr*cos(ph),rr*sin(ph),z]},.014,j%3?inkgold:quiet,34);
     }
     for(let j=0;j<5;j++){
       let p=j*TAU/5+1.002;
       let x=1.143*cos(p),y=1.143*sin(p);
       d(x,y,-2.691,2.691,.011,.011,titanium,8);
       for(let k=-3;k<3;k++) {
          let z=k*.892;
          d(x,y,z+.03,z+.217,.027,.027,iron,10);d(x,y,z+.061,z+.133,.030,.030,inkgold,8);
          d(x,y,z+.185,z+.23,.027,.014,quiet,8);
       }
       l(u=>{let z=-2.64+5.29*u,rr=1.145-.067*sin(6*pi*u)**2,ph=p+.035+.049*sin(6*pi*u);return [rr*cos(ph),rr*sin(ph),z]},.011,inkgold,60)
     }
   })
 });
 // 05 · Laminated lens and paired contact tracks.
 const lens=slab(.313,0,(a,r,d,b)=>{
   a(.0001,.659,.088,.0,glass);a(.638,.794,.101,.005,iron);
   a(.63,.653,.025,.059,crystal);a(.671,.68,.018,.056,cyan);
   a(.689,.725,.013,.062,black);r(144,.691,.728,.006,.073,i=>i%6===0?ice:quiet,.43);
   a(.745,.792,.021,.061,titanium);r(16,.75,.767,.012,.081,inkgold,.86);
   r(12,.665,.683,.01,.074,quiet,.32);
   for(let j=0;j<12;j++)b(.738,j*TAU/12,.067,.014)
 });
 // 06 · White light-guide segments mounted beneath a serrated bezel.
 slab(.457,-.23,(a,r,d,b,l)=>{
   a(.794,1.157,.122,-.016,black);
   a(.781,.818,.102,.006,titanium);a(.81,.833,.012,.062,quiet);
   r(8,.837,1.021,.053,.05,iron,.979);r(8,.847,.999,.015,.081,black,.96,.004);
   r(8,.858,.981,.035,.095,guide,.847,.041,.009);
   r(8,.85,.987,.022,.09,quiet,.052,.73);
   r(8,.99,1.025,.027,.091,titanium,.966);
   r(8,1.002,1.011,.006,.106,black,.744,.079,.001);
   r(32,.843,.855,.006,.094,alloy,.51,.062,.001);
   r(24,1.019,1.127,.037,.062,deep,.962);
   r(144,1.045,1.091,.017,.083,i=>i%6===0?ice:iron,.49);
   r(24,1.099,1.151,.032,.086,titanium,.95);
   r(8,1.109,1.127,.015,.106,signal,.126);a(1.15,1.17,.051,.02,iron);
   for(let j=0;j<8;j++){
    const p=j*pi/4;
    a(.817,1.037,.043,.102,deep,p-.021,.058);
    a(.836,1.025,.018,.125,alloy,p-.014,.043);
    b(.935,p+.007,.134,.018);
   }
 });
 // 07 · A segmented pressure case with radial standoffs, retaining clips and ferrules.
 slab(.569,.251,(a,r,d,b,l)=>{
   r(6,1.136,1.255,.117,.016,deep,.962);
   r(6,1.164,1.259,.048,.089,titanium,.68,.04);
   r(6,1.177,1.246,.037,.104,black,.61,.057);
   r(6,1.182,1.204,.012,.13,cyan,.52,.107);
   r(72,1.211,1.237,.008,.131,quiet,.47);
   r(6,1.003,1.248,.071,.093,iron,.194,.76);
   r(6,1.031,1.184,.035,.132,deep,.158,.778);
   r(6,1.038,1.059,.012,.154,ice,.14,.787);
   r(6,1.126,1.252,.028,.136,alloy,.158,.778);
   r(12,1.248,1.272,.089,.011,iron,.684,.038);
   r(12,1.267,1.276,.019,.024,inkgold,.593,.065);
   // Machined split retaining tracks on the outer wall.
   r(12,1.251,1.273,.014,-.026,titanium,.67,.042,.002);
   r(48,1.268,1.273,.026,.015,deep,.26,.055,.001);
   r(24,1.269,1.275,.016,-.007,iron,.52,.069,.001);
   r(12,1.258,1.273,.012,.053,black,.674,.038,.002);
   r(36,1.241,1.254,.011,.115,alloy,.35,.028,.001);
   r(6,1.068,1.10,.008,.134,black,.127,.807,.001);
   for(let i=0;i<6;i++){
     const p=i*TAU/6;
     b(1.191,p+.858,.148,.04);
     b(1.204,p+.027,.073,.022);
     for(let j=0;j<3;j++){
       a(1.081,1.123,.009,.153,inkgold,p+.801+j*.044,.022)
     }
   }
 });
 const surf=surface(768,580),c=surf.getContext('2d');c.translate(4,8);c.scale(760/23.16,760/23.16);c.fillStyle='white';c.fill(mark);
 const tex=new T.CanvasTexture(surf);tex.anisotropy=8;
 const emblem=new T.Mesh(new T.PlaneGeometry(.78,.589),new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,
   uniforms:{lit:{value:0},mapW:{value:tex},inst:{value:0},spark:{value:0}},
   vertexShader:'varying vec2 V;void main(){V=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform sampler2D mapW;uniform float inst,spark,lit;varying vec2 V;
    void main(){
     float s=smoothstep(5.52,5.69,inst)*(1.-smoothstep(6.70,6.895,inst));
     float x=smoothstep(5.77,6.33,inst)*1.9-.43;
     float fall=1.-smoothstep(x-.008,x+.017,V.x);
     float a=texture2D(mapW,V).a;
     float line=.21+.75*smoothstep(-.28,.21,sin((V.y*51.-inst*.26)*6.28318));
     float dots=.19+.57*smoothstep(.5,.82,sin(V.x*252.)*sin(V.y*185.));
     float outline=0.;
     for(int j=0;j<8;j++){float p=float(j)*.785398;outline=max(outline,1.-texture2D(mapW,V+.011*vec2(cos(p),sin(p))).a);}
     vec3 c=mix(vec3(.57,.89,.986),vec3(.72,.967,1.),spark);
     c=mix(c,mix(vec3(.32,.63,.71),vec3(.085,.89,1.),fall)*mix(mix(dots,line,fall),1.,outline),s);
     gl_FragColor=vec4(c*lit,a);
    }`
 }));
 lens.add(emblem);emblem.position.z=.051;
 // Slightly domed optical cover, catching two softbox reflections above the recessed mark.
 const coverGeo=new T.CircleGeometry(.628,96);
 const cover=new T.Mesh(coverGeo,new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   uniforms:{brightness:slabs[4].u.lumin,scanMode:slabs[4].u.verify},
   vertexShader:`varying vec3 V,N;
    void main(){
     vec4 p=modelViewMatrix*vec4(position,1.);
     V=-p.xyz;N=normalMatrix*vec3(position.xy*.64,1.);
     gl_Position=projectionMatrix*p;
    }`,
   fragmentShader:`uniform float brightness,scanMode;varying vec3 V,N;
    void main(){
     vec3 r=reflect(-normalize(V),normalize(N));
     float h=r.y-.56*r.x;
     float glint=.127*exp(-pow(abs(h-.58)*7.,2.))+.047*exp(-pow(abs(h-.36)*22.,2.));
     glint+=.115*exp(-pow(abs(h+.786)*21.,2.));
     glint+=.083*exp(-pow(abs(h-.398)*93.,2.))*smoothstep(-.52,.47,r.x);
     gl_FragColor=vec4(.46,.87,1.,glint*brightness*(1.-.74*scanMode));
    }`
 }));
 cover.position.z=.06;cover.renderOrder=1;lens.add(cover);
 const edge=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({transparent:true,opacity:.25,color:0x6ad7fe,depthWrite:false,blending:T.AdditiveBlending}));
 const l=[];for(let i=0;i<18;i++){let an=i*TAU/18;for(let j=-70;j<70;j++)l.push(.901*cos(an),.901*sin(an),j*.05,.901*cos(an),.901*sin(an),j*.05+.020)}
 edge.geometry.setAttribute('position',new T.Float32BufferAttribute(l,3));group.add(edge);
 console.log('chassis triangles: '+tally);
 return (t,camera)=>{
  // The double-eased pass is local to the scan / reveal cut. Always
  // restore the camera on a seek; later particle scenes share this lens.
  if(baseFov===undefined)baseFov=camera.fov;
  const arc=ease(10.81,12.4,t)*(1.-ease(12.4,13.19,t));
  const lensFov=baseFov-4.6*arc;
  if(camera.fov!==lensFov){camera.fov=lensFov;camera.updateProjectionMatrix()}
  group.visible=t>5.23&&t<16.49;
  if(!group.visible)return;
  const exp=ease(12.39,14.21,t), close=ease(14.96,16.29,t);
  const scan=ease(8.87,9.87,t),through=ease(10.86,13.45,t);
  const iris=band(t,9.12,9.61,10.69,10.98), v=band(t,11.45,12.19,12.23,12.56)*.035;
  const shine=pulse(t,5.56,.082)+pulse(t,6.26,.11)*.54+pulse(t,8.63,.125)*.4+pulse(t,10.94,.15)*.76+pulse(t,12.78,.14)+pulse(t,15.62,.155)*.57;
  const separation=exp*(1-close);
  const frame=window.R20.view, tall=frame.h>=1880;
  const opening=ease(12.34,13.55,t)*(1-ease(15.13,16.36,t));
  // Offset the real perspective frustum, then project the metal hit surfaces
  // with that exact camera. The camera orbit and all seven tracks stay intact.
  const full=tall?1.28+.12*s(2100,3300,frame.h):1+Math.min(.064,(frame.h-1080)/4500)+Math.min(.07,(frame.w-1920)/4600);
  const scale=1+(full-1)*opening;
  const panX=tall?-199:Math.max(-157,frame.x*.41);
  const panY=tall?-272-157*s(1880,3350,frame.h):0;
  const px=1150*(1-scale)+panX*opening,py=525*(1-scale)+panY*opening;
  camera.setViewOffset(1920,1080,(frame.x-px)/scale,(frame.y-py)/scale,frame.w/scale,frame.h/scale);
  window.R20.optical={scale,px,py};
  const centre=band(t,12.23,13.92,14.99,16.08);
  const [,x0,y0,z0,pan,tilt,bank]=orbit(t);
  const cx=x0-144*arc,cy=y0+70*arc,z=z0*(1.-.262*arc);
  const yaw=pan+.204*arc,pitch=tilt-.117*arc,roll=bank+.166*arc;
  const f=540/Math.tan(camera.fov*pi/360);
  camera.quaternion.setFromEuler(new T.Euler(pitch,yaw,roll,'ZXY')).invert();
  camera.position.set(0,0,z).applyQuaternion(camera.quaternion);
  group.position.set((cx-960)*z/f,(540-cy)*z/f,0).applyQuaternion(camera.quaternion);
  camera.updateMatrixWorld();
  edge.visible=separation>.08;edge.scale.z=.21+separation*.665;edge.material.opacity=.26*separation;
  const tau=5.57+1.455*unit((t-9.125)/1.465)+.5*s(10.54,11.09,t);
  const deck=window.deck;
  const inspect=deck&&!deck.panel?.film&&t>=13.2-1e-8&&t<=15.02+1e-8;
  const layers=inspect&&deck.feel?.layers;
  const attention=layers?Math.max(...layers):0;
  const locked=deck?.session?.part??-1;
  const sweep=inspect&&!window.instrumentStyle.reduced?s(0,.44,deck.partAge??99):0;
  slabs.forEach(({m,z,u,speed},i)=>{
    const gain=layers?layers[i]:0;
    u.inspection.value.set(gain,.27*(attention-gain),Number(i===locked),i===locked&&sweep<1?sweep:0);
    const q=ease(12.53+Math.abs(i-3)*.093,13.99+Math.abs(i-3)*.114,t)*(1-ease(14.95+.056*i,15.97+.053*i,t));
    const h=ease(15.52+i*.058,16.22+i*.042,t);
    const stagger=[5.52,5.66,5.31,5.59,5.245,5.36,5.73][i];
    const lighting=out(stagger,stagger+.39,t)*(1-h);
    const grow=.55+.45*out(stagger,stagger+.48,t);
    m.scale.setScalar(grow*(1+.09*s(11.6,12.18,t)*(1-through)*(i>4?1:0))*(1-h*.48));
    m.position.z=z+(1.644+sin(t*2.+i)*.028)*q*(i-3)*.477-(1-grow)*1.09;
    const power=8.31*(1-out(stagger,stagger+.78,t))+1.05*t+2.06*ease(7.7,8.57,t)+2.46*scan+5.71*q+5.2*close;
    if(i!==4)m.rotation.z=speed*power;
    const active=pulse(t,13.02+.257*i,.134);
    const p=[.89,1,.79,1.08,.88,.83,1.01][i];
    for(const [k,x] of Object.entries({t:tau,lumin:lighting*p*(1+.20*centre),instant:t,heat:.86+shine,unfold:q,schematic:separation,activity:shine*.33+active,verify:iris,scan:mix(1.65,-1.65,s(9.34,10.75,t))}))u[k].value=x;
  });
  emblem.visible=t<15.90;emblem.material.uniforms.inst.value=tau;emblem.material.uniforms.spark.value=shine;
  emblem.material.uniforms.lit.value=(.875+shine*.032)*out(5.23,5.64,t)*(1-s(15.24,15.91,t))*(1-.77*v);
  group.updateMatrixWorld();
  // Analytical screen-space silhouettes. The callouts stay registered through
  // the dolly and orbit without tweening a second, approximate screen-space rig.
  const project=(m,x=0,y=0,z=0)=>{
    const a=m.localToWorld(new T.Vector3(x,y,z)).project(camera);
    const v=window.R20.view;
    return [v.x+(a.x+1)*v.w/2,v.y+(1-a.y)*v.h/2]
  };
  const points=slabs.map(({m})=>project(m));
  const R=[1.137,1.224,.99,1.112,.792,1.17,1.273];
  points.rims=slabs.map(({m},j)=>{
    const sample=t=>{
      let r=R[j]*m.scale.x;
      return project(group,r*cos(t),r*sin(t),m.position.z+.057*m.scale.z)
    };
    // Interpolate the silhouette extremum. Selecting the closest rotating
    // polygon vertex instead would introduce a small visible sawtooth.
    const step=pi/16,edge=Array.from({length:32},(_,i)=>sample(i*step));
    const extremum=(axis,sign)=>{
      const w=edge.map(v=>v[axis]*sign);
      const n=w.indexOf(Math.max(...w)),l=w[(n+31)%32],r=w[(n+1)%32];
      return sample(step*(n+.5*(l-r)/(l+r-2*w[n]||1)))
    };
    return {top:extremum(1,-1),bottom:extremum(1,1),left:extremum(0,-1)[0],right:extremum(0,1)[0]}
  });
  points.pose={pitch,yaw,roll,cx,cy,z,window:project(slabs[4].m,0,0,.051)};
  return points;

 }
}
