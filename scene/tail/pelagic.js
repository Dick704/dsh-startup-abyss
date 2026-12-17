import * as T from './three.module.min.js';
import {random,TAU,pi,cos,sin,s,mix} from './util.js';
// World units throughout this shot are nose-to-fluke lengths. X is posterior,
// Y dorsal, Z starboard. The same tail and lens equations drive all the spray.
export const travel=`
mat2 wr(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float rise(float a,float b,float v){return smoothstep(a,b,v);}
float hp(float a,float b){return exp(-a*a/(b*b));}
vec3 swim(vec3 p,float t){
 float v=t-26.7,x=p.x;
 float fin=smoothstep(.101,.286,abs(p.z))*(1.-rise(.6,.7,x));
 p.yz=wr(sign(p.z)*fin*(.25*cos(2.53*v-.4)-.04))*p.yz;
 // A pulse down the peduncle, with a lag at the trailing edge.
 float beat=3.76*(t-28.64)-5.4*(x-.89);
 float flex=rise(.33,1.11,x);
 p.y+=flex*(.152*sin(beat)+.051)+.024*sin(1.8*v-6.*x);
 p.z+=.052*flex*cos(beat*.73)+.021*sin(4.9*x-1.55*v);
 p.x-=.045*flex*pow(cos(beat),2.);
 p.x-=.427;
 float pass=rise(26.96,29.27,t),arc=rise(24.9,28.36,t);
 float tilt=.46-.81*rise(24.98,26.26,t)+.95*rise(26.08,27.61,t)-1.46*rise(27.53,28.85,t);
 p.yz=wr(tilt+.16*sin(5.*x+v*1.22))*p.yz;
 p.xz=wr(-1.21+1.57*arc-.13*pass)*p.xz;
 p.xy=wr(-.53+.42*arc+.16*pass+.145*sin(1.83*v-.74))*p.xy;
 return p;
}
vec3 lensPoint(vec3 p,float t){
 vec3 a=swim(p,t);
 float pass=rise(26.94,29.47,t),arc=rise(24.78,27.29,t);
 float d=2.25-.96*arc-.395*pass+.17*rise(28.53,29.91,t)-a.z;
 vec2 mid=vec2(1147.-223.*arc-1275.*pass,656.-219.*arc+104.*pass+36.*sin(2.08*(t-26.08)));
 // Drift back as the animal breaks through, then fall in under its
 // shoulder. Use a shared camera for the skin, spray, wake and flukes.
 float approach=hp(t-25.60,.64),under=hp(t-27.53,.64);
 d+=.323*approach-.236*under;
 mid+=vec2(64.*approach+77.*under,17.*approach-21.*under);
 a.xy=wr(.072*approach-.078*under)*a.xy;
 return vec3(mid+a.xy*vec2(2090.,-2090.)/max(.27,d),d);
}
float dissolveAt(vec3 v){
 return 27.99+.702*v.x+.079*sin(26.*v.y+7.*v.x)+.06*sin(v.x*16.+v.z*22.);
}
`;
function skeleton(){
 const verts=[],params=[],tris=[];
 function crust(n,m,fn,id){
   let start=verts.length/3;
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
     const u=i/n,v=j/m,a=start+j*(n+1)+i;
     let p=fn(u,v);
     verts.push(...p.slice(0,3));params.push(p[3]??u,p[4]??v,id);
     if(i&&j)tris.push(a-n-2,a-1,a,a,a-n-1,a-n-2)
   }
 }
 // Cubic section curves, continuously differentiable across stations.
 const stations=[
   [0,.014,.014,.024],[.008,.028,.04,.022],[.033,.045,.066,.018],
   [.085,.063,.083,.011],[.17,.084,.093,.006],[.263,.096,.098,.004],
   [.342,.098,.096,.005],[.438,.091,.083,.007],[.544,.071,.067,.007],
   [.623,.057,.051,.006],[.734,.036,.032,0],[.82,.024,.018,-.003],
   [.869,.019,.013,0],[.898,.012,.022,0],[.937,.002,.032,0]
 ];
 function sample(x,k){
   let i=0,n=stations.length;
   while(i<n-2&&stations[i+1][0]<x)i++;
   let [a,b,c,d]=[stations[Math.max(0,i-1)],stations[i],stations[i+1],stations[Math.min(n-1,i+2)]];
   let w=c[0]-b[0],u=(x-b[0])/w;
   return mix(b[k],c[k],u*u*(3-2*u))+w*u*(1-u)*((1-u)*(c[k]-a[k])/(c[0]-a[0])-u*(d[k]-b[k])/(d[0]-b[0]));
 }
 crust(280,132,(u,v)=>{
   let x=.937*(1-cos(u*pi))*.5,a=v*TAU,cy=sin(a),cz=cos(a);
   let bow=1-s(.03,.31,x),jaw=Math.max(0,-cy);
   let h=sample(x,1),z=sample(x,2);
   let nose=Math.sqrt(Math.max(.00001,1-Math.pow(1-s(0,.006,x),2)));
   let pleat=jaw*(1-s(.26,.56,x))*.00164*cos(a*32);
   let round=(r,e)=>Math.sign(r)*Math.pow(Math.abs(r),e);
   return [x,(h*(1+.108*jaw*bow)+pleat)*round(cy,1-.24*bow)*nose+sample(x,3),
      (z+pleat)*round(cz,1-.13*bow)*nose,x,a]
 },0);
 for(const sign of [-1,1]){
   // Curved flippers with scalloped leading edges and a pale swept underside.
   crust(112,44,(u,v)=>{
     let chord=.045*Math.pow(sin(pi*(.073+.927*u)),.535)*(1-.415*u),a=v*TAU;
     let edge=-.0037*Math.pow(Math.max(0,-cos(a)),4)*sin(66*u)*sin(pi*u);
     return [.271+.143*u+.057*u*u+chord*cos(a)+edge,
       -.026-.124*u-.033*sin(pi*u)+.02*u*u+.32*chord*sin(a)-chord*cos(a)*.29,
       sign*(.069+.196*u+.037*sin(pi*u)+.39*chord*cos(a))]
   },1);
   // Main flukes. V notch at the spine. Rounded leading lip and thin trailing tips.
   crust(104,40,(u,v)=>{
     let lead=.842+.065*u+.103*u*u+.004*Math.exp(-u*23),
         edge=.943+.041*Math.sin(u*pi*.8)+.044*u*u-.013*Math.exp(-u*23),a=v*TAU;
     let r=(edge-lead)*.5;
     return [lead+r*(1+cos(a)),.032*u*u-.014*sin(u*pi)+.194*r*sin(a),
       sign*(u*.176)]
   },2)
 }
 crust(66,40,(u,v)=>{
   const a=v*TAU;
   return [.622+.085*u+.042*(1-u)*cos(a),.047+.052*u-.007*cos(a)*(1-u),.010*(1-u)*sin(a)]
 },3);
 const g=new T.BufferGeometry();g.setIndex(tris);
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 g.setAttribute('skinUV',new T.Float32BufferAttribute(params,3));
 g.computeVertexNormals();
 return g;
}
function distribute(g,n){
 let p=g.getAttribute('position'),id=g.index.array,areas=new Float64Array(id.length/3),sum=0;
 let a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
 for(let j=0;j<areas.length;j++){
   a.fromBufferAttribute(p,id[j*3]);b.fromBufferAttribute(p,id[j*3+1]);c.fromBufferAttribute(p,id[j*3+2]);
   areas[j]=sum+=b.sub(a).cross(c.sub(a)).length()
 }
 let samples=new Float32Array(n*3);
 for(let i=0;i<n;i++){
   let lo=0,hi=areas.length-1,x=random(771+i*1.717)*sum;
   while(lo<hi){let j=(lo+hi)>>1;if(x>areas[j])lo=j+1;else hi=j}
   let f=Math.sqrt(random(i*2.2+.007)),h=random(3.01*i+54.4);
   a.fromBufferAttribute(p,id[lo*3]);b.fromBufferAttribute(p,id[lo*3+1]);c.fromBufferAttribute(p,id[lo*3+2]);
   a.multiplyScalar(1-f).addScaledVector(b,f*(1-h)).addScaledVector(c,f*h).toArray(samples,i*3)
 }
 return new T.BufferAttribute(samples,3)
}

export function pelagic(scene,cloud,n,u){
 const g=skeleton();
 cloud.setAttribute('swimmer',distribute(g,n));
 const common=`
 uniform vec3 gateScale;
 uniform float clock;
 varying vec3 station,vN,vP,shell; varying float rangeZ;
 ${travel}
 `;
 const water=new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,transparent:true,depthTest:true,depthWrite:true,forceSinglePass:true,
 vertexShader:common+`
 attribute vec3 skinUV;
 void main(){
   float t=clock;
   station=position; shell=skinUV;
   vec3 c=lensPoint(position,t);rangeZ=c.z;
   vP=swim(position,t);vN=normalize(swim(position+.00045*normal,t)-vP);
   gl_Position=vec4(vec2(c.x/960.-1.,1.-c.y/540.)*c.z*gateScale.xy,c.z*.45-1.,c.z);
 }
 `,
 fragmentShader:common+`
 float rnd(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
 float mist(vec3 p){
    vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    vec2 a=vec2(0.,1.);
    return mix(mix(mix(rnd(i),rnd(i+a.yxx),f.x),mix(rnd(i+a.xyx),rnd(i+a.yyx),f.x),f.y),
              mix(mix(rnd(i+a.xxy),rnd(i+a.yxy),f.x),mix(rnd(i+a.xyy),rnd(i+1.),f.x),f.y),f.z);
 }
 float trace(float x,float w){return 1.-smoothstep(0.,w+fwidth(x)*.64,abs(x));}
 void main(){
   float t=clock,x=station.x,y=station.y,z=station.z;
   vec3 n=normalize(vN);
   vec3 sight=normalize(vec3(-vP.xy,rangeZ));
   if(dot(n,sight)<0.)n=-n;
   vec3 key=normalize(vec3(-.21+sin(t*1.6)*.49,.94,-.37));
   float front=max(0.,dot(n,sight)),rim=pow(1.-front,2.72);
   float rear=pow(1.-front,1.25),top=max(dot(n,key),0.);
   float glint=pow(max(dot(n,normalize(sight+key)),0.),16.);
   vec3 pt=station*vec3(25.,41.,33.);
   float field=mist(pt+vec3(-t*.79,0.,t*.42));
   float crust=mist(pt*3.22+field*.93);
   float speck=mist(pt*12.8+field*.7);
   float caustic=trace(field-.485+(.53-crust)*.325,.078)*(.26+.74*crust);
   float born=rise(25.09,25.88,t-.13*x+.18*field-.15);
   float breakUp=rise(dissolveAt(station)-.17,dissolveAt(station)+.35,t+.296*field+.082*crust-.195);
   float alpha=born*(1.-breakUp);
   if(alpha<.015)discard;
   // Refracted sunlight travels across the curved stations independently
   // of their skin detail. The warm socket stays readable in shadow.
   vec3 ice=vec3(.68,.957,1.),sky=vec3(.092,.688,.94),deep=vec3(.014,.174,.395);
   float wave=(t-26.76)*.382;
   vec2 sea=vec2(vP.x+.39*vP.y-wave,vP.z-.41*vP.y);
   float ripple=mist(vec3(sea*vec2(4.3,8.7),t*.49));
   float swell=mist(vec3(sea*vec2(12.,18.)+ripple*.96,t*.75));
   float shaft=hp(sea.x+.083*sin(sea.y*7.1+t),.156);
   float net=trace(ripple+.218*swell-.61,.059)*(.32+.68*swell);
   float scatter=.62+.37*ripple+.68*shaft+.24*net;
   float fresnel=rim*(.29+.58*max(0.,n.y)+.33*shaft);
   vec3 c=mix(vec3(.003,.016,.042),deep,.31*field+.19*crust+.06*speck+.14*top);
   c+=vec3(.028,.216,.302)*(top*.83+rear*.23+.1+crust*.17)*(.35+field);
   c+=sky*(.13+.77*top+.34*rear)*(.55*caustic+.38*net);
   c+=vec3(.091,.232,.31)*abs(n.y)*(.32+.39*crust);
   c=c*scatter+ice*glint*(.18+field*.45+.32*shaft)+deep*speck*.12;
   float sunlit=hp(sea.x-.062+.062*sin(11.*sea.y+t),.048);
   c+=ice*(.072+.35*net)*shaft*(.21+.78*top+.47*rear);
   c+=vec3(.127,.428,.669)*sunlit*(.19+.18*top+.42*swell)*(.64+.36*net);
   float phosphor=trace(fract(1.72*crust+field*.38+speck*.128)-.5,.039);
   c+=sky*.051*phosphor;
   float phase=station.x*9.-(t-26.)*2.74;
   float running=pow(.5+.5*cos(phase+station.z*9.),5.);
   if(shell.z<.5){
     float a=atan(sin(shell.y),abs(cos(shell.y)));
     float lip=.035-.349*x+.009*sin(x*17.-.31);
     float smile=y-lip;
     float throat=(1.-rise(-.013,.001,smile))*(1.-rise(.27,.538,x));
     float groove=cos((shell.y+1.570796)*34.+.47*sin(12.*x)+.99*x);
     c=mix(c,vec3(.081,.238,.339)+ice*(.052+.11*crust+.108*groove+.13*rear)+sky*(caustic*.26+shaft*.19),throat*.84);
     c+=ice*throat*(trace(groove-1.,.14)*.22+.048);
     float chin=1.-rise(.172,.213,x);
     c*=1.-.875*trace(smile,.006)*chin;
     c+=ice*trace(smile+.0048,.00157)*chin*(.44+.29*running);
     float line=shell.y+.272*sin(x*6.)+.3*x+.038*sin(x*19.-t*.53);
     float foam=trace(fract(line*5.73)-.5,.033);
     c+=sky*foam*(.16+.44*running)*(.16+rear+crust*.56)*(1.-throat);
     float seam=trace(sin(a*1.9+.51*sin(6.*x)+x*1.39-.72),.068);
     c+=vec3(.44,.855,1.)*seam*(.115+.71*running)*rise(.168,.33,x);
     // Amber iris in a recessed socket. Tiny reflection on the cornea.
     vec2 eye=vec2(x-.196,y+.021);
     float e=length(eye*vec2(.88,1.09));
     c*=1.-.975*hp(e,.012);
     c+=vec3(1.,.54,.12)*(1.45*trace(e-.0046,.0021)+.37*hp(e,.014));
     c+=vec3(1.,.96,.75)*1.5*hp(length(eye-vec2(-.0018,.0024)),.00155);
     c+=vec3(.98,.57,.21)*hp(e-.012,.00082)*.36;
     c+=vec3(.41,.68,.92)*hp(a-.11,.16)*rise(.18,.26,x)*pow(max(0.,sin(x*284.+shell.y*1.5)),8.)*.3;
   }else{
     float edge=pow(abs(cos(shell.y*6.283185)),7.);
     float fluted=trace(fract(shell.y*29.+shell.x*.153)-.5,.061);
     c+=sky*(fluted*.28+.32*shell.x)+ice*edge*(.29+.39*field);
     c+=ice*rise(.58,1.,shell.x)*(.28+.29*caustic);
   }
   c+=sky*rear*.14+ice*fresnel*1.05+vec3(.09,.23,.36)*rear*running;
   // Extinction is evaluated in eye-space. The far flipper recedes into
   // blue as the nearer one crosses the light and eclipses the background.
   float fog=1.-exp(-max(0.,rangeZ-.97)*.61);
   c=mix(c,vec3(.016,.185,.31)*(.81+.53*top),fog*.79);
   c+=vec3(.069,.337,.563)*shaft*(.15+.14*top)*scatter;
   c+=ice*(.27+crust*.66)*4.*breakUp*(1.-breakUp);
   c*=shell.z>1.5?.56:(shell.z>.5?.76:.86);
   c=mix(c,1.-exp(-c*1.64),smoothstep(.37,1.38,c));
   gl_FragColor=vec4(c,alpha*.979);
 }
 `});
 const mesh=new T.Mesh(g,water);mesh.frustumCulled=false;mesh.renderOrder=1;scene.add(mesh);
 const wake=ribbons(scene,u),ocean=waterColumn(scene,u);
 return t=>{mesh.visible=t>24.71&&t<29.55;wake.visible=t>25.63&&t<29.05;ocean.visible=t>24.6&&t<29.42}
}


// Lagrangian wake. Particles leave both flippers, the dorsal fin and the
// fluke tips with the velocity at emission. Each strand retains its history.
function ribbons(scene,u){
 const count=39424;
 let v=new Float32Array(3*count);
 for(let i=0;i<count;i++)v.set([random(i*3.11+.22),random(i+.02),random(i+4.89)],3*i);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(v,3));
 const mat=new T.ShaderMaterial({uniforms:u,transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:false,
 vertexShader:`uniform vec3 gateScale;uniform float clock;varying vec3 light;
 ${travel}
 void main(){
    float t=clock,idx=mod(float(gl_VertexID),5.),k=position.x,v=position.y,w=position.z;
    float age=fract(k+.81*t+.13*idx);
    float rate=(1.-age)*(1.-age);
    float tail=step(2.5,idx);
    float released=t-age*(.48+.23*tail);
    float side=mod(idx,2.)*2.-1.;
    vec3 at=idx<.5?vec3(.707,.099,0.):(idx<2.5?vec3(.471,-.130,.265*side):vec3(1.007,.032,.176*side));
    vec3 then=lensPoint(at,released);
    vec2 velocity=(then.xy-lensPoint(at,released-.04).xy)*25.;
    float cut=floor(4.*w);
    float noise=pow(v,3.);
    float a=3.71*released+idx*.64+cut*.51;
    vec2 q=then.xy+.036*age*velocity+vec2(609.+139.*tail,97.+110.*cos(a))*age;
    q+=age*(vec2(58.*cos(a*.67+age*3.4),61.*sin(a+age*4.05))+
       vec2(sin(53.*w),cos(39.*v))*137.*noise);
    q+=vec2(3.*sin(k*41.),3.*cos(v*41.));
    gl_Position=vec4(vec2(q.x/960.-1.,1.-q.y/540.)*gateScale.xy,0.,1.);
    float pulse=hp(t-28.58,.215);
    float opacity=rise(25.63,26.36,t)*(1.-rise(27.98+tail*.62,28.47+tail*.57,t));
    float sparkle=pow(v,13.);
    vec3 c=mix(vec3(.023,.491,.907),vec3(.451,.936,1.),w);
    if(w<.07)c=vec3(1.,.597,.21);
    light=c*(.183+.43*sparkle+.068*sin(a*3.91+age*13.))*(.85+.71*tail+.43*pulse)*rate*opacity*rise(0.,.059,age);
    gl_PointSize=(1.16+sparkle*2.1+.67*w)*gateScale.z;
 }`,
 fragmentShader:`varying vec3 light;void main(){vec2 p=gl_PointCoord-.5;gl_FragColor=vec4(light,exp(-11.*dot(p,p)));}`});
 const r=new T.Points(g,mat);r.frustumCulled=false;r.renderOrder=2;scene.add(r);
 return r
}


// The backlight and marine snow occupy different depths. A transparent
// Group keeps the translucent draw order aligned with the existing wake.
function waterColumn(scene,u){
 const root=new T.Group();scene.add(root);
 const beam=new T.ShaderMaterial({uniforms:u,transparent:true,depthTest:false,depthWrite:false,
 vertexShader:`uniform vec3 gateScale;varying vec2 uvp,nose,fin; uniform float clock;
 ${travel}
 void main(){
   uvp=.5+(uv-.5)/gateScale.xy;
   nose=lensPoint(vec3(.115,0.,0.),clock).xy/vec2(1920.,1080.);
   fin=lensPoint(vec3(.662,0.,0.),clock).xy/vec2(1920.,1080.);
   gl_Position=vec4(position.xy,.999,1.);
 }`,
 fragmentShader:`uniform float clock;varying vec2 uvp,nose,fin;
 void main(){
   float t=clock-26.,pass=smoothstep(25.8,28.87,clock);
   vec2 q=vec2(uvp.x,1.-uvp.y);
   vec2 v=vec2((q.x-.609+.264*pass)*1.7778,q.y+.105);
   float r=length(v),a=atan(v.x,v.y);
   float bend=.041*sin(a*5.7+t*.88)+.014*cos(13.*a-t*.83);
   float l=a+bend+.06*sin(t*.85);
   float fan=.5+.5*cos(15.*l+.71*cos(9.*a+t));
   float ray=.5+.5*cos(49.*l+sin(23.*a+.61*t)+.7*cos(6.2*l-t));
   float silk=.5+.5*sin(95.*l+1.72*sin(39.*l-t));
   float cone=exp(-1.32*r*r-1.84*(a-.14)*(a-.14));
   float volume=(.26+.77*fan*fan+.12*silk)*(.52+.48*ray)*cone;
   vec3 ink=vec3(.001,.014,.036)+vec3(.006,.113,.215)*cone;
   ink+=vec3(.104,.526,.739)*volume+vec3(.24,.49,.56)*exp(-13.42*r*r);
   float shade=smoothstep(.1,.85,q.y)*.17+.27;
   // Project the trunk's widening penumbra down the water column.
   vec2 axis=fin-nose;
   float u=clamp((q.x-nose.x)/max(.001,axis.x),0.,1.);
   vec2 delta=(q-nose-u*axis)*vec2(1.78,1.);
   float hide=exp(-3.8*dot(delta,delta))*smoothstep(.04,.25,delta.y);
   hide*=smoothstep(25.52,26.23,clock)*(1.-smoothstep(27.75,28.55,clock));
   ink*=1.-.84*hide;shade+=.305*hide;
   float gate=smoothstep(24.6,25.56,clock)*(1.-smoothstep(28.24,29.42,clock));
   gl_FragColor=vec4(ink,gate*shade);
 }`});
 const back=new T.Mesh(new T.PlaneGeometry(2,2),beam);
 back.frustumCulled=false;back.renderOrder=0;root.add(back);
 // Sparse drifting particles. The projected circle of confusion and
 // lateral speed are both larger near the lens. Depth-test against skin.
 const n=5890,pos=new Float32Array(n*3);
 for(let j=0;j<n;j++)pos.set([random(11.51*j+.01),random(3.17*j+41.),random(92.91*j+9.)],3*j);
 const grid=new T.BufferGeometry();grid.setAttribute('position',new T.BufferAttribute(pos,3));
 const material=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,depthTest:true,blending:T.AdditiveBlending,
 vertexShader:`uniform float clock;varying vec3 energy;varying float blur;
 void main(){
   float t=clock-26.,pan=smoothstep(.03,2.84,t);
   float id=float(gl_VertexID),k=fract(id*1.73493);
   float z=.24+3.42*position.z-.128*pan;
   vec2 p=(position.xy-.5)*vec2(2.81,1.6);
   p.x-=.046*t+.151*pan;
   p+=.008*vec2(sin(12.61*k+t*.99),cos(id+t*.63))+.005*t;
   vec2 q=p/z;
   gl_Position=vec4(q*vec2(2.18,3.87),max(-.99,.45-1./z),1.);
   float coc=abs(.96/z-.83);
   blur=smoothstep(.34,1.62,coc);
   gl_PointSize=1.29+1.22*k+min(59.,coc*coc*(2.18+3.9*k));
   float exposure=smoothstep(24.6,25.93,clock)*(1.-smoothstep(28.21,29.33,clock));
   float lit=exp(-3.4*pow(abs(q.x+.11*pan-.067+.082*q.y),2.));
   float power=(.34+.66*lit)*(.6+.4*cos(54.*k+1.4*t));
   energy=mix(vec3(.18,.66,.88),vec3(.76,.97,.99),k*k);
   energy*=exposure*power*(.11+.39*k*k)*mix(1.,.85,blur);
 }`,
 fragmentShader:`varying vec3 energy;varying float blur;
 void main(){
   vec2 q=gl_PointCoord-.5;
   float r=dot(q,q);
   float aperture=1.-smoothstep(.028,.179,r);
   gl_FragColor=vec4(energy,mix(exp(-15.*r),aperture*.55,blur));
 }`});
 const snow=new T.Points(grid,material);snow.frustumCulled=false;snow.renderOrder=4;root.add(snow);
 return root
}
