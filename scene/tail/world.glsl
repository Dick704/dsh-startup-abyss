varying vec2 uv0;
uniform sampler2D photo,armor,stage,discMap,fog;
uniform float t,rotation,focus,opening;
uniform vec2 lens;
uniform vec4 gate;
uniform vec3 subject;
 /* ARENA */
float ga(float x,float r){return exp(-x*x/(r*r));}
float beat(float x,float w){return ga(t-x,w);}
float Y(vec2 uv){return dot(texture(photo,uv).rgb,vec3(.2126,.7152,.0722));}
float wHash(vec2 p){
 vec3 u=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 u+=dot(u,u.yzx+33.33);return fract((u.x+u.y)*u.z);
}
float wNoise(vec2 x){
 vec2 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
 return mix(mix(wHash(i),wHash(i+vec2(1.,0.)),f.x),mix(wHash(i+vec2(0.,1.)),wHash(i+vec2(1.,1.)),f.x),f.y);
}
float wWaves(vec2 p){
 mat2 r=mat2(1.61,1.26,-1.26,1.61);
 return wNoise(p)*.51+wNoise(r*p)*.25+wNoise(r*r*p)*.15+wNoise(r*r*r*p)*.09;
}
vec3 ocean(vec2 uv){
 float h=t-26.,bank=.14*cos(h*1.27-1.6)-.035;
 vec2 p=mat2(cos(bank),sin(bank),-sin(bank),cos(bank))*uv;
 p.y-=.053*sin(h*1.58);
 float u=smoothstep(25.8,28.87,t);
 vec2 source=vec2(.19-.91*u,-1.204-.065*cos(1.66*h));
 vec2 loc=p-source;
 float a=atan(loc.x,loc.y)*.86+.05*cos(h*1.26);
 float dist=length(loc);
 float light=.16+.94*ga(a-.28,.835);
 float rays=pow(wWaves(vec2(a*9.3,1.4+.43*h)),2.);
 float sparks=wNoise(vec2(85.*a,.66*h));
 float scattered=(.943*rays+.37*rays*sparks)*light;
 float veil=wNoise(vec2(p.x*2.-.73*h,p.y+1.96))*.58+.42*wNoise(vec2(p.x*2.,2.22*p.y+.335*h));
 vec3 blue=vec3(.013,.194,.352),sun=vec3(.42,.792,.907);
 vec3 body=vec3(.001,.014,.034)+blue*ga(dist,1.61)*(.22+.49*veil);
 body+=mix(vec3(.042,.358,.573),sun,.36*ga(dist,.84))*scattered*ga(dist,1.57)*1.06;
 body+=sun*ga(dist,.34)*.48+blue*ga(dist,.75)*.32;
 body+=vec3(.012,.09,.18)*ga(p.y-.68,.29)*ga(p.x+.48,.85)*veil;
 // Ripples above the surface are seen from below with foreshortening.
 if(p.y<-.25){
    float d=1./(.19-p.y);
    vec2 g=vec2(p.x*3.31*d-h*.72,d*18.27+h*.78);
    float cloud=wWaves(g),ch=wWaves(g*2.4+vec2(1.63*cloud,.34*h));
    float caustic=ga(.51-cloud+.29*(ch-.58),.052);
    float lip=smoothstep(.35,1.21,-p.y+.23*(ch-.5));
    body+=(.067+.27*caustic+.36*ch*cloud)*lip*light*vec3(.13,.51,.66);
 }
 // Blue plankton in multiple depth bands, with parallax through the turn.
 float speed=.12*h+.42*u;
 for(int j=0;j<4;j++){
    float k=float(j);
    vec2 g=(p+vec2(speed*(.68+k*.43),.043*h*(k+.63)))*(25.-k*6.4)+13.4*k;
    vec2 cell=floor(g),st=fract(g);
    float b=wHash(cell);
    vec2 particle=vec2(b,wHash(cell+3.439))*.8+.1+.056*vec2(cos(.51*h+b*32.),sin(.85*h+b*43.));
    float r=length((st-particle)*vec2(.7+.18*(1.-u),1.));
    float bright=(.59+.41*sin(23.*b+1.35*h))*(.39+.57*step(.74,b));
    float snow=ga(r,.018+.009*b)+.18*ga(r,.037+.023*b);
    body+=mix(vec3(.164,.783,1.),vec3(1.,.709,.271),step(.965,b))*bright*snow*(.39+.09*k);
 }
 body+=vec3(.12,.59,.83)*ga(h-2.63,.196)*ga(dist-.98,.69)*.27;
 return body;
}

// A pilot reflection remains visible through the diaphragm on both sides
// of the material change, locked to the optical axis instead of the screen.
vec3 pilot(vec2 q){
 vec2 uv=q-vec2(960.,540.);
 float r=length(uv),th=atan(uv.y,uv.x);
 float u=smoothstep(4.69,5.45,t);
 float k=smoothstep(4.31,4.88,t)*(1.-smoothstep(5.22,5.75,t));
 float radius=15.+99.*u*u;
 vec3 cool=vec3(.34,.72,1.),rim=vec3(.82,.94,1.);
 float gate=pow(.5+.5*cos(th*7.+t*3.),6.);
 vec3 light=cool*(.065*ga(r,238.)+.17*ga(r,133.)+.19*ga(r,47.));
 light+=cool*ga(r-radius,1.09+2.*u)*(.16+.58*gate);
 light+=rim*ga(r,5.3+7.*u)*.94+cool*.54*ga(r,22.);
 light+=vec3(.41,.71,.95)*ga(uv.y,1.5)*ga(uv.x,246.)*.49;
 light+=rim*ga(uv.y,9.)*ga(uv.x,96.)*.21;
 return k*light;
}
void main(){
 vec2 dim=vec2(1920.,1080.),q=gate.xy+vec2(uv0.x,1.-uv0.y)*gate.zw;
 if(t>5.08){
  float engage=smoothstep(5.2,7.95,t)*(1.-smoothstep(29.9,31.7,t));
  float core=length(q-vec2(960.,507.));
  vec3 c=vec3(.003,.011,.019)*engage;
  c+=vec3(.004,.034,.061)*ga(core,556.)*engage;
  c+=vec3(.047,.17,.231)*beat(13.43,.43)*ga(core,635.);
  c+=vec3(.01,.049,.097)*smoothstep(12.87,14.89,t)*ga(core,355.);
  if(t<5.76)c+=pilot(q);
  // Reflected spill on the inner wall keeps the housing visible beyond
  // the machined surfaces without brightening the graphics.
  if(t<15.7){
   vec2 d=q-vec2(954.,506.);
   float a=atan(d.y,d.x),r=length(d);
   float edge=.18+.82*pow(.5+.5*cos(2.*a+.42*t+.22*cos(t)),2.);
   float beam=ga(d.x+(d.y+504.)*.42-188.*sin(t*.71),210.);
   float cut=smoothstep(4.97,5.85,t)*(1.-smoothstep(12.12,14.85,t));
   vec3 fill=vec3(.042,.121,.169);
   c+=fill*cut*(beam*ga(d.y+449.,425.)*.52+edge*ga(r-437.,155.)*.46);
   c+=fill*cut*(.04+.07*edge)*ga(r-526.,7.);
  }
  float red=smoothstep(8.36,8.98,t)*(1.-smoothstep(9.3,9.78,t));
  c+=vec3(.076,.029,.026)*red*(ga(q.x-151.,232.)*ga(q.y-25.,383.)+ga(q.x-1825.,366.)*ga(q.y-947.,380.));
  c+=vec3(.017,.046,.078)*ga(core-617.,100.)*red;
  float sea=smoothstep(13.51,14.2,t)*(1.-smoothstep(24.5,27.35,t));
  vec2 p2=(q-vec2(960.,518.))/500.;
  float shaft=0.;
  for(int i=0;i<6;i++){
   float j=float(i);float a=-.54+j*.207+.06*sin(t*.81+j*7.);
   float ray=p2.x-.11+(-p2.y-1.63)*a;
   shaft+=ga(ray,.035+.064*(1.+p2.y))*(.52+.45*sin(t*.95+13.*j));
  }
  c+=sea*(vec3(.008,.041,.059)*shaft*(1.-smoothstep(-1.2,.41,p2.y))+vec3(.003,.023,.041)*ga(p2.y+.74,.31)*ga(p2.x,.99));
  c+=sea*vec3(.006,.029,.046)*ga(p2.x,.91)*ga(p2.y+.39,.94);
  if(t>24.16&&t<30.31){
    float depth=smoothstep(24.16,25.63,t)*(1.-smoothstep(28.48,30.31,t));
    c=mix(c,ocean(p2),depth);
  }
  gl_FragColor=vec4(c,1.);
  return;
 }
 q=(q-subject.yz)/subject.x;
 vec2 p=(q-.5*dim)/focus+.5*dim+lens;
 // Separate rigid transforms around the breastplate and the neck joint. Keep
 // the first 0.32s in exact plate coordinates for side-by-side inspection.
 vec2 disc=vec2(1026.5,707.1);
 float lift=smoothstep(.32,1.92,t),nod=beat(2.34,.31)*smoothstep(.64,1.24,t);
 float roll=0.;
 vec2 torso=disc+mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*(p-disc);
 float turn=0.;
 vec2 pivot=vec2(973.,416.);
 vec2 head=pivot+mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*
                 (torso-pivot);
 // Composite along the black collar seam, not across the helmet.
 float neck=441.-.0046*(head.x-974.)*(head.x-974.);
 float cap=1.-smoothstep(neck,neck+5.,head.y);
 vec2 headUV=vec2(head.x/dim.x,1.-head.y/dim.y);
 vec2 chestUV=vec2(torso.x/dim.x,1.-torso.y/dim.y);
 vec3 mask=mix(texture(armor,chestUV).rgb,texture(armor,headUV).rgb,cap);
 float body=smoothstep(.031,.91,mask.b);
 vec2 uv=cap>.5?headUV:chestUV;
 vec3 src=mix(texture(photo,chestUV).rgb,texture(photo,headUV).rgb,cap);
 vec2 cp=torso-disc;
 float r=length(cp),a=atan(cp.y,cp.x);
 float rad=rotation*smoothstep(73.,78.,r)*(1.-smoothstep(111.,120.,r));
 vec2 st=(mat2(cos(rad),-sin(rad),sin(rad),cos(rad))*cp+vec2(160.5,161.1))/320.;
 if(r<138.)src=mix(src,texture(discMap,vec2(st.x,1.-st.y)).rgb,1.-smoothstep(120.,137.,r));
 float lock=beat(2.85,.129)+beat(4.37,.18)*.36;
 float wave=ga(r-(t-2.805)*962.,85.)*smoothstep(2.8,3.,t);
 float luma=dot(src,vec3(.2126,.7152,.0722));
 vec2 b=vec2(1.15/dim.x,0),d=vec2(0,1.15/dim.y);
 vec2 slope=vec2(Y(uv+b)-Y(uv-b),Y(uv-d)-Y(uv+d));
 float edge=length(slope)*smoothstep(58.,106.,r);
 vec3 cyan=vec3(.22,.71,.98),silver=vec3(.77,.934,1.),ember=vec3(.98,.48,.201);
 float hover=smoothstep(1.26,1.83,t);
 float surface=smoothstep(2.06,2.64,t)*(1.-smoothstep(3.22,4.57,t));
 float sweep=ga(torso.y+.24*cp.x-(-136.+520.*(t-1.85)),62.);
 // The hangar sits farther from the lens. Its practical overhead and floor
 // lights retain the photographed surface detail, including specular patches.
 float z=1.+(focus-1.)*.53;
 vec2 rear=(q-.5*dim)/z+.5*dim+lens*vec2(.32,.58);
 vec2 rv=vec2(rear.x/dim.x,1.-rear.y/dim.y);
 // Reconstruct only newly visible background beyond the subject matte.
 // Extend the nearly horizontal practical at constant height behind the visor.
 vec2 safe=rv;
 float lateral=rear.x<970.?-1.:1.;
 float behind=1.-smoothstep(405.,445.,rear.y);
 float xlimit=rear.x<970.?817.:1127.;
 float extend=max(0.,(xlimit-rear.x)*lateral);
 safe.x+=lateral*extend*behind/dim.x;
 if(body<.998 && behind<.999){
   for(int i=0;i<5;i++){
     float gap=textureLod(armor,safe,0.).b;
     if(gap<.027)break;
     safe+=vec2(lateral*.0043,.0032)*smoothstep(.025,.95,gap);
   }
 }
 vec2 rg=vec2(.00115,.00207)*(1.+lift*.58);
 vec3 env=textureLod(photo,safe,0.).rgb*.4;
 env+=.15*(textureLod(photo,safe+rg,0.).rgb+textureLod(photo,safe-rg,0.).rgb+
           textureLod(photo,safe+vec2(rg.x,-rg.y),0.).rgb+textureLod(photo,safe+vec2(-rg.x,rg.y),0.).rgb);
 vec3 lamps=textureLod(stage,safe,0.).rgb;
 float ceiling=ga(rear.x-(245.+1461.*smoothstep(.08,2.41,t)),295.);
 float window=ga(rear.x-972.,716.)*ga(rear.y-365.,351.);
 float haze=texture(fog,rear/vec2(736.,515.)+vec2(-.041,.013)*t).g;
 vec3 hall=env*vec3(.49,.81,.96)*(.174+.365*window+.117*haze+.178*ceiling);
 hall+=lamps.g*(.12+.34*ceiling)*cyan+lamps.b*cyan*(.021+.111*ceiling);
 hall+=cyan*(.044+lamps.r*.21+env.b*.087)*ga(rear.x-925.,696.)*ga(rear.y-708.,326.)*haze;
 hall+=cyan*(.048+.18*ceiling)*window*haze*haze;
 float sideHUD=smoothstep(396.,684.,abs(q.x-960.))*ga(q.y-311.,213.);
 hall*=1.-.67*sideHUD;
 hall*=1.-.69*smoothstep(1.98,3.51,t);
 // Glancing light follows the existing glass seams and metal bevels. No new
 // geometry is painted onto the visor. Preserve blue and warm practicals.
 vec2 h=head-vec2(973.,247.);
 float glass=cap*(1.-smoothstep(.786,1.01,length(h/vec2(138.,195.))));
 float glide=smoothstep(.13,2.08,t);
 float glassX=h.x-.147*h.y+.00185*h.y*h.y;
 float reflection=glassX+114.-232.*glide;
 float panel=(smoothstep(-28.,-23.,reflection)-smoothstep(6.,10.,reflection));
 float louvers=ga(reflection-15.,2.1)+.57*ga(reflection-23.,1.7);
 float broad=ga(reflection,71.);
 float light=ga(h.y+64.,126.)*(.39+.61*beat(.97,.7));
 vec3 c=src*vec3(.89,1.02,1.09)*(.91+.42*surface+.13*wave);
 c+=cyan*(.07*edge+.095*mask.g+.063*mask.r);
 c+=glass*light*(vec3(.041,.126,.196)*panel+silver*.095*louvers+cyan*.063*broad);
 c+=src*glass*(.41+.78*broad)*light;
 c+=silver*(.51*edge+.65*mask.g)*ga(h.x+130.-260.*glide,38.)*cap;
 c+=cyan*mask.g*(.095+.29*ga(h.y+124.-277.*glide,41.));
 float receive=ga(torso.y-(204.+963.*(t-1.46)),69.)*ga(torso.x-997.,191.);
 c+=cyan*receive*(.046+.48*edge+.32*mask.g);
 // Light from the spinning ring grazes the collar, plate and both shoulders.
 // Derive a directional response from the source bevels rather than a flat halo.
 vec2 dir=cp/max(r,1.);
 float bevel=max(0.,-dot(slope,dir));
 float glaze=clamp(.21*edge+.52*bevel+.54*sqrt(max(.0,luma)),0.,1.);
 float cone=ga(r-158.,214.)*smoothstep(112.,176.,r);
 float falloff=cone*(.1+.34*hover+.99*lock+.4*surface+.42*wave);
 float temple=ga(abs(torso.x-959.)-296.,193.)*ga(torso.y-546.,98.);
 float lit=.62+.38*sin(4.*a-rotation*4.-t*2.7);
 c+=vec3(.061,.56,.915)*falloff*(.025+glaze*(.67+.52*lit));
 c+=silver*temple*glaze*(.28+.57*wave+.5*lock+.41*sweep);
 c+=cyan*mask.r*(.14+.42*wave+.52*lock+.33*sweep);
 c+=ember*(edge*.58+.17*luma+bevel*.44)*(sweep+wave*.79)*smoothstep(130.,220.,r);
 c+=cyan*ga(h.y-136.,58.)*glass*(.011+.11*lock+.061*surface)*ga(h.x-19.,97.);
 c=mix(hall,c,body);
 vec4 limits=vec4(gate.xy-subject.yz,gate.zw)/subject.x;
 c=blendBay(c,p,limits,t,fog);
 c*=1.-.86*smoothstep(3.31,4.58,t);
 vec3 metal=src*vec3(.77,.95,1.02)*(.69+.31*hover+wave*.14);
 metal+=cyan*(ga(r-96.,18.)*(.15+.109*sin(4.*a-4.*t)+lock*.27)+.081*lock+.036*hover);
 metal+=vec3(.015,.064,.085)*ga(r,105.);
 c=mix(c,metal,1.-smoothstep(106.,154.,r));
 float iris=1.-smoothstep(32.,45.,r);
 float irisGate=smoothstep(2.18,2.88,t);
 c=mix(c,vec3(.007,.043,.070)+cyan*.17*ga(r-30.,1.8),iris*irisGate);
 c+=cyan*ga(r-(95.-83.*smoothstep(3.57,4.8,t)),1.6)*beat(4.65,.51)*.74;
 float blackOut=smoothstep(4.15,5.04,t);
 c*=1.-blackOut;
 c+=vec3(.074,.17,.28)*ga(r,84.)*beat(4.73,.19);
 c+=vec3(.13,.42,.68)*ga(r-7.,.32)*beat(4.82,.13);
 c*=1.-.39*dot(uv0-.5,uv0-.5);
 if(t>4.29)c+=pilot(q);
 gl_FragColor=vec4(c,1.);
}
