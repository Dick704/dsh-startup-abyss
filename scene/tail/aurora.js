import {pelagic,travel} from './pelagic.js';
import * as T from './three.module.min.js';
import {surface,random,s,band} from './util.js';
// Material coordinates for three sheets of light. The final point order samples
// the icon by angle, so the streams fold inward without crossing the whole screen.
export function aurora(scene,mark){
 const tmp=surface(640,480),ct=tmp.getContext('2d');
 ct.translate(3,4);ct.scale(27.36,27.36);ct.fill(mark);
 const rgba=ct.getImageData(0,0,640,480).data;
 const dest=[];
 for(let j=1;j<479;j++)for(let i=1;i<639;i++){
   const k=(j*640+i)*4+3;if(rgba[k]<127)continue;
   const u=(i-320)/640,v=(240-j)/640;
   const rim=!rgba[k+4]||!rgba[k-4]||!rgba[k+2560]||!rgba[k-2560];
   dest.push([Math.atan2(v,u),u,v,rim?1:0])
 }
 dest.sort((a,b)=>a[0]-b[0]);const n=161280,m=new Float32Array(n*3),z=new Float32Array(n*3);
 for(let i=0;i<n;i++){
   let p=dest[Math.min(dest.length-1,Math.floor(i*dest.length/n))];
   z.set([p[1],p[2],p[3]],3*i);m.set([p[0],random(2*i+22.9),random(3*i+.917)],3*i)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(m,3));
 g.setAttribute('whale',new T.BufferAttribute(z,3));
 const u={gateScale:{value:window.R20.ndc},readGain:{value:1},intent:{value:new T.Vector3()},hand:{value:new T.Vector2()},driftT:{value:0},clock:{value:0},phrase:{value:0},p0:{value:new T.Vector2()},p1:{value:new T.Vector2()},p2:{value:new T.Vector2()},p3:{value:new T.Vector2()},p4:{value:new T.Vector2()},p5:{value:new T.Vector2()},p6:{value:new T.Vector2()}};
 const move=pelagic(scene,g,n,u);
 const mat=new T.ShaderMaterial({transparent:true,uniforms:u,depthTest:false,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`
 ${travel}
 attribute vec3 swimmer;
 uniform vec3 gateScale;uniform float clock,phrase,driftT,readGain;uniform vec3 intent;uniform vec2 hand;attribute vec3 whale;varying vec3 energy;
 uniform vec2 p0,p1,p2,p3,p4,p5,p6;
 mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
 float meter(float a,float b,float v){return smoothstep(a,b,v);}
 float spike(float t,float at){float q=(t-at)*4.;return exp(-q*q);}
 float peak(float t,float u,float d){float x=(t-u)/d;return exp(-x*x);}
 float hold(float t,float a,float b,float c,float d){return smoothstep(a,b,t)*(1.-smoothstep(c,d,t));}
 void main(){
   float t=clock,h=driftT-14.,v=position.y,k=position.z,theta=position.x;
   float id=mod(float(gl_VertexID),7.);
   float arm=mod(float(gl_VertexID),3.);
   float winds=6.283185*v;
   float form=smoothstep(11.70+id*.046,12.55+v*.235,t);
   float open=smoothstep(13.53,14.88,t);
   float core=intent.x,recall=intent.y,sound=intent.z;
   float breathe=1.+.039*sin(2.08*h)+.035*cos(3.03*h)+.05*phrase;
   float radius=(.49+.35*smoothstep(12.44,13.91,t)-.464*peak(t,14.08,.132)+.122*peak(t,14.481,.27)+.16*open);
   float sizeL=1.-.13*core;
   float spin=theta+.354*h+.523*arm;
   float b=winds+.137*sin(theta+3.*h);
   float a=spin+.18*sin(.46*h+2.*b)+.055*sin(4.*theta+h);
   float w=sin(2.*a+.66*h)+.63*cos(a*3.-1.14*h)+.30*sin(a*4.-1.05*h);
   float ridge=sin(3.*b+a*3.+h*.74)*.073+sin(2.*b+h-.3)*.084;
   float skin=1.+(.088*w+.29*cos(b+.70*w)+ridge)*sizeL;
   float outlier=pow(k,10.);
   skin+=.187*outlier*sin(48.*v+theta*152.);
   float lat=sin(b)*(.27+.13*sin(a*2.+h*.78))+.312*w+.14*sin(3.*a-h);
   vec3 p=vec3(skin*cos(a),lat,skin*sin(a));
   p.yz=turn(1.14+.354*cos(h*.61)+arm*.056)*p.yz;
   p.xz=turn(h*.409+arm*.048)*p.xz;
   p.xy=turn(h*.22+.76-.32*sin(h*.77))*p.xy;
   p+=.032*vec3(sin(a*6.+p.y*4.+h),sin(b*5.+p.x*6.-h),cos(p.z*4.+h));
   // Pressure front, memory layers, voice response all act on the same sheet.
   vec3 sphere=vec3(cos(spin),sin(spin),.084*sin(b*2.))*(.564+.255*arm+.094*cos(b)+.032*k);
   sphere.yz=turn(.405*(arm-1.)+.35*sin(h*1.43+.82*arm))*sphere.yz;
   sphere.xz=turn(.51*(arm-1.)+.26*cos(h*1.2))*sphere.xz;
   sphere.xy=turn(.58*h)*sphere.xy;
   p=mix(p,sphere,core*(.998-.115*pow(k,7.)));
   // Ordered synapses with six stations on each axis. Distribute one strand
   // between each pair of neighbours and round the nodes with a jitter term.
   float seq=floor(float(gl_VertexID)/3.);
   vec3 cell=vec3(mod(seq,6.),mod(floor(seq/6.),6.),mod(floor(seq/36.),6.));
   vec3 delta=vec3(arm==0.?1.:0.,arm==1.?1.:0.,arm==2.?1.:0.);
   float lam=.5+.5*cos(b);
   vec3 grid=(cell-2.5+lam*delta*sign(3.-step(4.5,cell)*4.))*.316;
   grid+=vec3(sin(spin*7.),cos(spin*3.),sin(k*113.))*(.004+.038*pow(k,10.));
   grid.xz=turn(.75+.67*(driftT-20.23))*grid.xz;
   grid.yz=turn(.42+.125*cos(h*1.4))*grid.yz;
   grid.xy=turn(.075*sin(h*1.74))*grid.xy;
   p=mix(p,grid,recall*(1.-.159*pow(k,12.)));
   float wave=.15*sin(a*8.+h*23.4)+.07*sin(16.*a-h*11.);
   float band=exp(-1.86*p.x*p.x);
   vec3 tail=vec3(cos(spin)*1.29,.24*sin(winds*2.+h)*cos(a)+.17*sin(a*3.+h)+(.37+phrase*.42)*sin(spin)*band,.53*cos(winds));
   tail.y+=sin(6.4*tail.x+h*3.1)*(.25+phrase*.30)*band+wave*phrase*.28;
   p=mix(p,tail,.936*sound);
   p.xz=turn(hand.x)*p.xz;
   p.yz=turn(hand.y)*p.yz;
   float beam=pow(max(0.,cos(a*2.+b*1.+h*3.81)),15.);
   float fin=pow(abs(cos(1.5*b+a*.5+h*.56)),13.);
   float tide=pow(abs(cos(b*2.-a*2.+h*1.5)),2.);
   float W=(.044+.47*beam+.33*fin+.024*tide)*(.33+.52*k);
   float spine=pow(.5+.5*cos(b*3.+6.*spin+.8*h),59.);
   W+=spine*(.34+.14*arm)*(.53+.31*sin(theta*5.+t));
   W*=1.+.055*core-.09*sound+.52*recall;
   float size=1.+1.52*pow(k,6.)+.87*beam;
   float parallax=4.45/(4.72-p.z);
   vec2 drift=vec2(960.,486.)+vec2(11.*sin(h*1.78),14.*cos(h*1.51));
   vec2 xy=drift+vec2(p.x,-p.y)*parallax*231.*radius*breathe*(1.+arm*.017+.043*phrase*wave);
   float feedbackGain=0.;
   for(int j=0;j<3;j++){
      float release=j==0?core:(j==1?recall:sound);
      float add=j==0?15.2:(j==1?15.55:15.86);
      vec2 contact=j==0?vec2(726.,424.):(j==1?vec2(1156.,348.):vec2(1181.,548.));
      float pwr=max(release,hold(t,add-.59,add-.29,add+.395,add+.72));
      vec2 d=contact-xy;
      float current=exp(-dot(d,d)/19600.)*pwr*(1.-.65*recall);
      float tip=pow(clamp(1.-length(d)/300.,0.,1.),1.32);
      xy+=d*current*(.57+.45*tip);
      if (arm==float(j) && k>.905){
         xy=mix(xy,contact+vec2(19.*cos(b*3.+h),15.*sin(spin))*abs(sin(8.*a)),pwr*pow(smoothstep(.905,1.,k),.71));
         current=max(current,pwr*(k-.905)*7.);
      }
      feedbackGain=max(feedbackGain,current);
   }
   vec2 anchor=p0;
   if(id==1.)anchor=p1;if(id==2.)anchor=p2;if(id==3.)anchor=p3;if(id==4.)anchor=p4;if(id==5.)anchor=p5;if(id>5.9)anchor=p6;
   vec2 start=anchor+turn(-.208)*vec2((.41+.39*form)*cos(theta+v),sin(theta+v))*(153.+71.*form+38.*k);
   float helix=sin(form*3.14159);
   xy=mix(start,xy,form)+vec2(62.*cos(a+v*2.+t),-174.*sin(a+k*.31+t))*helix;
   float visible=smoothstep(11.68+id*.054,12.36+id*.052,t)*(1.-smoothstep(30.08,30.94,t));
   vec3 color=mix(vec3(.075,.60,.965),vec3(.93,.989,1.),.115+.56*beam+.235*fin);
   color=mix(color,vec3(.42,.39,.99),.31*max(-p.z,0.));
   if(k>.977||((arm==1.)&&(k>.945)))color=mix(color,vec3(1.,.668,.272),.86);
   color=mix(color,vec3(1.,.738,.354),recall*.88*pow(abs(cos(b)),28.));
   float life=(1.29+.38*rise(15.95,16.63,t)+.63*phrase+.48*peak(t,14.45,.51)+.31*feedbackGain)*(.91+parallax*.54);
   life*=.72+.28*smoothstep(13.29,14.47,t);
   energy=color*W*life*(1.-.31*feedbackGain)*readGain;
   gl_PointSize=size*parallax;
   if(t>24.16){
      vec3 wh=lensPoint(swimmer,t);
      float ch=swimmer.x;
      float funnel=rise(24.16+.17*arm+.14*k,25.69+.361*v,t);
      float away=rise(dissolveAt(swimmer)-.2+.2*k,dissolveAt(swimmer)+.75+.28*k,t);
      float burst=sin(3.141593*funnel);
      // At the head the current is laminar; at the fluke it peels off
      // in helical streams, then winds back into the paths of the mark.
      float stream=pow(v,4.);
      float curl=10.*ch+theta*.53+4.39*t+arm*1.28;
      vec2 wake=vec2(1.,.201+.23*sin(curl))*(1122.*stream);
      wake+=vec2(37.*cos(curl),162.*sin(curl))*(.39+stream)*stream;
      vec2 swimming=wh.xy+wake+vec2(cos(48.*v),sin(78.*k))*(5.+115.*stream)*k;
      vec2 path=mix(xy,swimming,funnel);
      path+=vec2(478.*cos(arm*2.094+funnel*4.+b*.26),224.*sin(arm*2.094+funnel*5.+theta*.56))*burst;
      vec2 ww=turn(.28*arm+2.13*away)*vec2(1.,0.);
      float spray=sin(3.141593*away);
      vec2 oo=vec2(960.,501.)+vec2(667.*cos(theta+1.58*t+arm*2.0944),280.*sin(theta+1.58*t+arm*2.0944));
      oo+=vec2(132.*sin(b+h*1.73),115.*cos(b+2.*h))*k*k*k+ww*88.;
      oo=drift+turn(.44*sin(arm*2.094+1.54*h))*(oo-drift);
      xy=mix(path,oo,away)+vec2(508.+115.*sin(b),-278.*sin(2.*ch+arm*2.09+3.52+2.81*away)-89.)*spray;
      vec3 white=mix(vec3(.063,.51,.97),vec3(.79,.99,1.),beam+.51*fin+.23*arm);
      if(k>.943)white=vec3(1.,.619,.221);
      float strength=(.047+beam*.239+fin*.248+.21*pow(k,9.))*(1.21-.36*stream);
      strength*=.58+1.93*burst+3.23*spray+2.75*away+stream*(1.38+.82*fin);
      float plume=pow(.5+.5*cos(16.*theta+arm+sin(b*2.41)+t*2.62),8.);
      strength*=1.+(spray+away)*plume*1.73;
      energy=mix(energy,white*strength,funnel);
      gl_PointSize=mix(gl_PointSize,(1.08+2.04*pow(k,8.)+1.04*fin)*(1.+.32*spray+.23*away+.32*burst),funnel);
      float logo=smoothstep(28.94+.33*k,30.058+.054*v,t);
      float compact=clamp((t-30.48)/1.44,0.,1.);
      compact=compact*compact*compact*(compact*(compact*6.-15.)+10.);
      vec2 arrive=mix(vec2(960.,501.),vec2(984.,460.),compact);
      vec2 target=arrive+vec2(whale.x,-whale.y)*mix(402.,52.,compact);
      float pull=sin(logo*3.141593);
      vec2 arc=turn(pull*(.61+.07*sin(b)+.08*cos(theta*2.)))*(xy-drift);
      xy=mix(drift+arc,target,logo)+turn(h*.91+theta)*vec2(sin(v*9.),1.)*pull*58.;
      energy=mix(energy,vec3(.21,.72,.94)*(.37+.32*k+.25*whale.z),logo);
      gl_PointSize=mix(gl_PointSize,1.45,logo);
   }
   energy*=visible;
   gl_PointSize*=gateScale.z;gl_Position=vec4(vec2(xy.x/960.-1.,1.-xy.y/540.)*gateScale.xy,0.,1.);
 }
`,
 fragmentShader:`varying vec3 energy;void main(){vec2 q=gl_PointCoord-.5;float mask=exp(-12.*dot(q,q));gl_FragColor=vec4(energy,mask);}`
 });
 const cloud=new T.Points(g,mat);scene.add(cloud);cloud.frustumCulled=false;cloud.renderOrder=3;
 return (t,points,phrase)=>{move(t);cloud.visible=t>11.65&&t<30.95;
 if(!cloud.visible)return;u.clock.value=t;u.phrase.value=phrase;
 const a=window.deck?.panel;u.readGain.value=a?.dim??1;
 u.intent.value.set(...(a?.levels||[0,0,0]));u.hand.value.set(a?.turn||0,a?.tilt||0);u.driftT.value=a?.clock??t;
 if(points)points.forEach(([x,y],i)=>u['p'+i].value.set(x,y))}
}
