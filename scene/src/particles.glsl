#version 300 es
precision highp float;
uniform sampler2D plate,body;
uniform float t,dt,worldW,worldH,leftEdge,topEdge,density;
out vec3 radiance;
float hash(float n){return fract(52.982*fract(n*.06711056+.00583715*floor(n/349.)));}
float g(float x,float w){return exp(-x*x/(w*w));}
void main(){
 int id=gl_VertexID;
 float n=float(id);
 float u=hash(n),v=hash(n*1.3731+175.),w=hash(n*3.819+139.);
 vec2 p=vec2(451.,53.)+vec2(float(id%352),float(id/352))*2.88+vec2(u,v)*1.9;
 vec2 uv=p/vec2(1920.,1080.);
 vec3 m=textureLod(body,uv,0.).rgb;
 vec3 ink=textureLod(plate,uv,0.).rgb;
 float vis=m.b*smoothstep(39.,67.,length(p-vec2(1026.5,707.1)));
 float onset=.39+(1170.-p.y+21.*sin((p.x-965.)*.006+.217*t))/319.;
 float a=t-onset+.55*(v-.47);
 float phaseLead=.78+.83*u-.00028*p.y;
 float ahead=smoothstep(.05,.60,t-phaseLead)*(1.-smoothstep(-.8,-.04,a));
 float age=clamp(1.-(a+.85)/.89,0.,1.);
 if(id%3==0) age=min(age,1.-smoothstep(-.01,.88,t-phaseLead));
 float hx=(p.x-970.)/151.,hy=(p.y-251.)/203.;
 float tx=(p.x-985.)/455.,ty=(p.y-766.)/306.;
 float z=99.*sqrt(max(0.,1.-(hx*hx+hy*hy)))+170.*sqrt(max(0.,1.-(tx*tx+ty*ty)));
 vec2 axis=vec2(974.,606.);
 vec2 dir=p-axis;
 float ang=age*age*(.32+.68*u)+age*(.24-.48*w);
 vec2 plane=mat2(cos(ang),sin(ang),-sin(ang),cos(ang))*dir;
 float burst=age*age;
 plane+=vec2((u-.5)*555.*burst,age*(73.+v*329.));
 z+=burst*(w-.5)*940.;
 float lens=1450./(1450.-z*age);
 p=axis+plane*lens;
 float alpha=vis*(.019+.072*w+.16*ink.g+.18*m.r+.11*m.g);
 alpha*=smoothstep(-.89,-.19,a)*(1.-smoothstep(3.28,4.43,t))*smoothstep(.11,.61,t);
 alpha+=id%3==0?ahead*vis*(.126+.19*w):0.;
 alpha*=.74+g(a,.24)*2.6;
 float darken=1.-smoothstep(.4,1.93,a)*.76;
 radiance=mix(vec3(.057,.53,1.),vec3(.74,.955,1.),w*w)*alpha*darken;
 gl_PointSize=lens*(1.38+1.48*w+.8*age);
 if(id>=126016){
    float phase=fract(3.1*v-.054*t*(.53+.5*w));
    vec3 pos=vec3((u-.5)*2316.+sin(v*13.+.73*t)*51.,(phase-.5)*1280.,(w-.5)*1310.);
    float k=1450./(1450.-pos.z);
    p=vec2(leftEdge,topEdge)+vec2(worldW,worldH)*(.5+pos.xy*k/vec2(1920.,1080.));
    float f=.47+.53*cos(2.6*t+v*141.);
    float power=(.19+.56*f)*(.19+.81*g(t-2.32,1.46))*(1.-smoothstep(.42,.5,abs(phase-.5)));
    gl_PointSize=(1.49+v*1.68)*k;
    radiance=mix(vec3(.35,.72,1.),vec3(1.,.61,.26),step(.958,v))*power;
 }
 gl_PointSize*=density;
 gl_Position=vec4((p-vec2(leftEdge,topEdge))*vec2(2./worldW,-2./worldH)+vec2(-1.,1.),0.,1.);
}
