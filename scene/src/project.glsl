#version 300 es
precision highp float;
uniform sampler2D plate,body,disc,grainMap,stage;
uniform float t,dt,hover,angle,leftEdge,topEdge,worldW,worldH;
/* ARENA */
in vec2 q;
out vec4 color;
const vec2 sz=vec2(1920.,1080.),hub=vec2(1026.5,707.1);
const vec3 ice=vec3(.12,.662,1.),silver=vec3(.75,.956,1.),amber=vec3(1.,.564,.191);
float bell(float a,float w){return exp(-a*a/(w*w));}
float hash(vec2 p){vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
float cloud(vec2 uv){return texture(grainMap,uv).r;}
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
float stripe(float x,float r){return bell(abs(fract(x)-.5),r);}
vec3 source(vec2 p){return textureLod(plate,p/sz,0.).rgb;}
float val(vec2 p){return lum(source(p));}

// A virtual continuation of the two gallery rails and the reflecting floor
// behind the projected figure. It is hidden by the original portrait at lock.
vec3 emptyStage(vec2 p){
 vec2 uv=p/sz;
 float x=p.x-965., y=p.y;
 float width=196.+315.*smoothstep(384.,564.,y)+102.*smoothstep(610.,1090.,y);
 float outer=smoothstep(width,width+164.,abs(x));
 float w=cloud(vec2(x/1260.+.046*t,y/845.+.042*t));
 float a=cloud(vec2(.42*x/520.-.034*t,.27*y/216.+.01*t));
 float fog=(.46*w+.54*a);
 vec3 c=vec3(.009,.024,.042)+vec3(.039,.151,.244)*bell(x,763.)*bell(y-492.,288.)*(.56+.84*fog);
 float height=y-(355.-.000170*x*x);
 float strip=bell(height,3.1)+.29*bell(height,10.)+.13*bell(height,56.);
 c+=vec3(.246,.547,.756)*strip*(.75+.15*cos(x*.095)+.38*bell(x+96.,210.));
 c+=vec3(.049,.142,.192)*bell(height+18.,11.)*(.23+stripe(x*.002,.066));
 float slot=fract((x+63.)/132.);
 c+=ice*(.07*bell(y-554.,5.)+.138*bell(y-549.,1.7))*(.24+.68*smoothstep(.05,.1,slot));
 c+=vec3(.047,.169,.251)*bell(y-577.,87.)*(.26+stripe(x/182.,.16));
 c+=ice*(.062+.042*sin(t+x*.12))*bell(abs(x)-293.,4.6)*bell(y-350.,211.);
 if(y>566.){
   vec3 curtain=c;
   float h=y-548.;
   float f=2115./h;
   float b=x*.00114*f;
   float grid=bell(abs(fract(b+.5)-.5),.0032*f)+bell(abs(fract(f+.5)-.5),.0016*f);
   float spec=.11+.74*bell(x,319.)+.42*bell(x-196.,100.);
   c=vec3(.003,.012,.022)+vec3(.007,.065,.119)*(spec+grid*.91)*(.7+fog);
   c+=ice*.16*bell(x+30.,268.)*bell(y-642.,85.)*(.51+.69*fog);
   c+=ice*(.16*bell(y-643.,3.)+.067*bell(y-643.,14.))*spec;
   c=mix(curtain,c,smoothstep(566.,674.,y));
   c+=vec3(.037,.114,.174)*bell(y-602.,6.)*stripe(x/117.,.34);
   c+=vec3(.024,.093,.139)*bell(y-620.,102.)*(.42+.58*fog);

 }
 vec3 outerColor=textureLod(plate,uv,1.64).rgb*.61;
 return mix(c,outerColor,outer);
}
void main(){
 vec2 uv=q/sz,rel=q-hub;
 float rad=length(rel),phi=atan(rel.y,rel.x);
 vec3 matte=texture(body,uv).rgb;
 float m=smoothstep(.025,.965,matte.b);
 vec3 src=source(q);
 float age=max(dt,0.);
 float engage=step(0.,dt);
 float band=smoothstep(72.,78.,rad)*(1.-smoothstep(112.,120.,rad));
 float theta=angle*band;
 vec2 st=(mat2(cos(theta),-sin(theta),sin(theta),cos(theta))*rel+vec2(160.5,161.1))/320.;
 if(rad<138.) src=mix(src,textureLod(disc,st,0.).rgb,1.-smoothstep(120.,137.,rad));
 float y=lum(src);
 vec2 edge=vec2(val(q+vec2(1.43,0.))-val(q-vec2(1.43,0.)),val(q+vec2(0.,1.43))-val(q-vec2(0.,1.43)));
 float bevel=length(edge)*smoothstep(46.,66.,rad);
 float energy=smoothstep(.0,.75,t);
 float projected=smoothstep(3.43,4.69,t);
 float idle=(1.-engage)*(.46+.54*cos((t-4.9)*3.04));
 float ignite=engage*(bell(dt-.075,.097)+.79*bell(dt-.45,.079));
 float pulse=engage*bell(rad-65.-max(0.,dt-.23)*1320.,83.);
 float x=q.x-965.;
 float smoke=cloud(uv*.84+vec2(.019*t,.022*t));
 float motes=cloud(uv*2.3-vec2(.023*t,-.061*t));
 float lamp=texture(stage,uv).r;
 float eye=bell(q.y-340.,109.);
 vec3 bg=textureLod(plate,uv,1.32).rgb*vec3(.64,.72,.81)*.78;
 bg+=ice*eye*.053*(smoke+.41*motes);
 bg*=1.-smoothstep(.18,1.36,dt)*smoothstep(448.,779.,abs(q.x-960.))*.46;
 bg+=ice*.13*lamp*bell(x-744.*sin(t*1.5),236.);
 vec3 hall=bg;
 if(t<4.78) hall=mix(emptyStage(q)*(.18+.46*energy),bg,projected);
 float projector=smoothstep(.0,.66,t)*(1.-smoothstep(3.14,4.75,t));
 float travel=t*.043;
 float beamDir=x/max(35.,1480.-q.y);
 float stream=cloud(vec2(beamDir*.63+travel,uv.y*.32+travel));
 float slit=stripe(beamDir*3.33+.1*t,.06)*.3+stripe(beamDir*11.1+.17*t,.041)*.25;
 float cone=bell(beamDir,.74)*pow(max(.01,uv.y),1.14)*(.062+.28*stream+.18*slit);
 hall+=ice*projector*cone*(.51+.92*smoke);
 hall+=ice*.32*projector*bell(x,492.)*bell(q.y-1056.,84.);
 // Fine sheen for the locked glass. R13 matte and photo remain registered.
 vec3 suit=src*vec3(.94,1.,1.025);
 float film=bell(q.x-973.,128.)*bell(q.y-231.,158.);
 float reflection=(q.x-966.)-.18*(q.y-239.)+.0019*pow(abs(q.y-239.),2.)-173.*sin(.945*t-5.);
 suit+=film*(ice*.026*bell(reflection,70.)+silver*.085*bell(reflection,10.)+.057*silver*bell(reflection-19.,1.57))*(.66+.31*cos(t*2.43));
 suit+=ice*(.086*matte.g+.06*matte.r);
 float rib=bell(rad-96.,15.);
 suit+=ice*(.032+idle*.107+hover*.22+ignite*.42)*rib;
 suit+=ice*bell(rad,65.)*(.017+.056*idle+.083*hover+.43*ignite);
 suit+=silver*(.041*bevel+.13*matte.r)*(.72+.28*cos(phi*2.1-1.81*t));
 suit+=ice*pulse*(.066+.59*bevel+.41*matte.r+.28*y);
 suit+=ice*ignite*bell(rad-127.,214.)*(.074+.85*bevel+.26*y);
 suit+=amber*bell(age-.442,.051)*engage*bell(rad-122.,28.)*.195;
 vec3 col=mix(hall,suit,m);
 if(t<4.85){
   // Moving intersection of a horizontal sheet of light and the suit depth.
   float height=1170.-(t-.39)*319.;
   float entry=height+21.*sin(x*.006+.217*t)+9.*sin(x*.012-1.66*t);
   float depth=bell(x,175.)*bell(q.y-240.,195.)+bell(rel.x,228.)*bell(rel.y,317.);
   float slice=q.y-entry-30.*depth;
   float bandNoise=hash(vec2(floor(q.x/5.),floor(q.y/12.)));
   float lead=slice+23.*(bandNoise-.5)+5.*sin(x*.137+t*4.1);
   float solid=smoothstep(-56.,83.,(t-3.31)*851.-rad+29.*(bandNoise-.5));
   float gain=smoothstep(-20.,31.,lead);
   float line=bell(slice,3.5)+.34*bell(slice,18.)+.22*bell(slice,64.);
   vec2 local=q+vec2(47.*depth,11.*depth);
   vec2 u=fract(local/vec2(4.6,4.6))-.5;
   float stud=bell(length(u),.173);
   // Short moving columns of binary glyphs follow the projection plane.
   float column=floor(local.x/9.);
   float speed=hash(vec2(column,7.));
   vec2 cell=vec2(local.x/9.,(local.y+19.*t+floor(38.*speed))/14.);
   vec2 b=abs((fract(cell)-.5)*vec2(9.,14.));
   float digitSeed=hash(floor(cell)+vec2(0.,floor(2.1*t)));
   vec2 edgeBits=b-vec2(1.91,3.8);
   float zero=1.-smoothstep(.42,1.12,abs(length(max(edgeBits,vec2(0.)))+min(max(edgeBits.x,edgeBits.y),0.)-.48));
   float one=(1.-smoothstep(.41,1.02,b.x))*(1.-smoothstep(3.89,4.65,b.y));
   float glyph=mix(zero,one,step(.5,digitSeed))*smoothstep(.33,.85,speed);
   float trail=bell(lead+26.+146.*(speed-.58),129.)*step(.26,hash(floor(cell)*.19));
   float grid=.081*stripe(local.x/43.,.027)+.126*stripe(local.y/33.,.033);
   float micro=.54+.46*cos(q.y*2.0944+.3*t);
   float flick=hash(floor(vec2(q.x/19.,q.y/5.))+vec2(0.,floor(t*10.)));
   float intensity=.044+.135*depth+.3*pow(y,.57)+.78*bevel+.23*matte.g+.22*matte.r;
   vec3 holo=hall*.565+ice*(intensity*(.42+.44*micro)+grid*.53);
   holo+=silver*(.53*bevel+stud*(.073+.39*y)+.41*matte.r+.31*matte.g);
   holo+=src*vec3(.19,.48,.76);
   holo+=ice*line*(.22+.22*flick+.46*stud)+silver*bell(lead,2.7)*.49;
   holo+=ice*bell(lead-34.,48.)*flick*.1;
   float digit=bell(lead-22.,87.)*stripe(local.y/9.,.11)*step(.71,flick);
   holo+=silver*digit*.41;
   float build=smoothstep(.44,1.93,t+q.y*.00036);
   float scatter=hash(floor(q/3.)+floor(t*3.));
   float leadIn=build*(1.-smoothstep(-110.,64.,lead));
   vec3 skeleton=hall+leadIn*(ice*(.021+grid*.45+.42*stud+.46*matte.g+.27*matte.r)+silver*(.51*bevel+(.42+.58*scatter)*y*.33));
   vec3 projectedColor=mix(skeleton,holo,gain);
   projectedColor+=vec3(.33,.695,.824)*glyph*trail*.57*build;
   projectedColor=mix(projectedColor,suit,solid);
   projectedColor+=ice*.56*bell((t-3.31)*851.-rad,32.)*(.34+bevel+.51*y)*smoothstep(3.34,3.56,t);
   col=mix(hall,projectedColor,m);
   float wipe=projector*bell(slice,26.)*bell(x,472.);
   col+=vec3(.092,.259,.437)*wipe*(1.-.69*m);
   col+=silver*.38*bell(slice,1.34)*projector*bell(x,454.);
   col+=ice*.092*bell(lead,114.)*projector*bell(x,589.);
 }
 col+=ice*bell(rad-58.-age*1206.,5.)*engage*bell(age-.215,.19)*.054;
 col+=ice*.074*bell(q.y-708.,2.+age*4.)*ignite*bell(rel.x,540.);
 col+=ice*.088*bell(q.y-655.,166.)*bell(x,477.)*ignite;
 col*=1.-.46*dot(uv-.5,uv-.5);
 vec3 extended=blendBay(col,q,vec4(leftEdge,topEdge,worldW,worldH),t,grainMap);
 color=vec4(mix(col,extended,smoothstep(.0,.66,t)),1.);
}
