import * as T from './three.module.min.js';
import {random,TAU} from './util.js';
// Seven broken traces carry the timing of the diaphragm from the
// separation to the reply. The final signal opens like a wave front.
export function afterimage(scene){
 const n=12600,data=new Float32Array(3*n);
 for(let j=0;j<n;j++){
   const i=j%7,q=random(j+5.73);
   data[3*j]=TAU*(i+.034+q*.874)/7;
   data[3*j+1]=random(j+2.47);
   data[3*j+2]=random(j+1.39)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(data,3));
 const u={gateScale:{value:window.R20.ndc},clock:{value:0},voice:{value:0}};
 const m=new T.ShaderMaterial({uniforms:u,transparent:true,blending:T.AdditiveBlending,depthTest:false,depthWrite:false,
 vertexShader:`
 uniform float clock,voice;
 uniform vec3 gateScale;varying vec3 color;
 void main(){
   float t=clock;
   bool sea=t>22.;
   float age=t-(sea?23.96:12.18);
   float q=position.y,k=position.z;
   float u=smoothstep(.0,sea?2.:3.46,age);
   float open=smoothstep(.0,.57,age);
   float scatter=smoothstep(sea?.54:1.78,sea?1.87:3.61,age);
   float entry=smoothstep(-.12,.66,age-.21*k);
   float outflow=1.-smoothstep(.26,.98,scatter+.13*k);
   float signR=(k>.72)?-1.:1.;
   float a=position.x+signR*(.68*u+.075*age)+.037*sin(8.*q+3.*position.x)*scatter;
   float drift=sin(a*5.+age+q*.15)*.038+cos(7.*a+q*.7)*.013;
   float spread=pow(k,6.)*(.14+.14*voice)+.85*scatter;
   float f=signR*.028+(q-.5)*spread+drift;
   float radius=sea?mix(320.,961.,.13*open+.87*u):mix(126.,317.,open)+219.*scatter;
   radius*=1.+f+.031*voice;
   vec3 p=vec3(radius*cos(a),radius*sin(a),radius*(.034*cos(a*7.)+.16*signR));
   float tilt=sea?(.245+1.28*open):(.21+.78*open-.31*u);
   float roll=sea?.13-.46*u:-.19+.37*u;
   p.yz=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*p.yz;
   p.xy=mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*p.xy;
   float z=1690./(1690.-p.z);
   p.xy=p.xy*z+vec2(960.,495.+(sea?110.*u:0.));
   float head=pow(.5+.5*cos(7.*position.x-1.64*age),9.);
   float bright=(.11+.51*head+.23*voice)*entry*outflow;
   vec3 hue=k>.981?vec3(1.,.55,.19):mix(vec3(.086,.43,.69),vec3(.53,.84,1.),head);
   color=hue*bright*(sea?.94:.87)*(.51+.49*q);
   gl_PointSize=z*(1.18+1.23*q+.38*head+scatter);
   gl_PointSize*=gateScale.z;gl_Position=vec4(vec2(p.x/960.-1.,1.-p.y/540.)*gateScale.xy,0.,1.);
 }`,fragmentShader:`varying vec3 color;void main(){vec2 xy=gl_PointCoord-.5;gl_FragColor=vec4(color,exp(-13.*dot(xy,xy)));}`
 });
 const obj=new T.Points(g,m);obj.frustumCulled=false;obj.renderOrder=2;scene.add(obj);
 return (t,v)=>{obj.visible=t>=12.06&&t<15.81||t>=23.84&&t<25.86;
   u.clock.value=t;u.voice.value=v}
}

