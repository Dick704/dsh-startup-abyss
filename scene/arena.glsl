// Procedural outer bays of the hangar. All coordinates are plate coordinates.
// The suit stays on the approved photo and its registered light mattes.
float softR(float n,float width){return exp(-abs(n)/width);}
float train(float n,float period,float width){
 return softR((fract(n/period+.5)-.5)*period,width);
}
vec3 outsideBay(vec2 p,float time,sampler2D fogMap){
 float x=p.x-960.,a=abs(x),y=p.y;
 float u=a-960.;
 vec3 cold=vec3(.14,.68,1.),white=vec3(.66,.91,1.);
 float n=texture(fogMap,p/vec2(1011.,574.)+vec2(.013*time,.023*time)).r;
 float haze=texture(fogMap,p/vec2(447.,353.)-vec2(.031*time,0.)).g;
 float back=softR(y-492.,370.);
 vec3 c=vec3(.005,.016,.029)+vec3(.036,.139,.207)*back*(.29+.54*n+.33*haze);
 float lane=x+(x>0.?1.:-1.)*(y-307.)*.242;
 float frame=abs(fract((lane+118.)/350.)-.5)*350.;
 float tile=step(.14,fract(x/179.));
 float spire=softR(frame-46.,2.3)+.21*softR(frame-50.,18.);
 c+=cold*(.023+.26*spire)*back;
 c*=.49+.51*smoothstep(31.,53.,frame);
 c+=cold*(.031+.123*n)*train(x+23.,217.,8.)*back;
 float light=softR(y-537.,2.1)+.21*softR(y-537.,15.);
 c+=white*light*(.12+tile*.65)*(.54+.45*n);
 float cap=52.-.000066*x*x;
 c+=cold*(.45*softR(y-cap+54.,2.)+.07*softR(y-cap+54.,21.))*(.26+.53*tile);
 c+=cold*.39*train(x+46.,375.,3.5)*softR(y+16.,101.);
 c+=white*.18*train(x-12.,372.,3.)*softR(y+13.,84.);
 if(y>561.){
    float d=max(y-483.,28.),z=2530./d;
    float stripe=train(x*2.74/d,2.42,.018)+train(z,1.13,.009);
    float glint=train(x+12.*haze,193.,11.)+train(x+n*14.,557.,32.);
    vec3 floorC=vec3(.003,.018,.031)+cold*(.092*n+.14*stripe+(.39*haze+.05)*glint)*(.28+.76*softR(y-671.,453.));
    floorC+=cold*.32*softR(y-618.,3.);
    c=mix(c,floorC,smoothstep(561.,642.,y));
 }
 c*=.51+.49*softR(max(0.,u),850.);
 // In tall windows the unpainted space below the bust becomes the light emitter.
 if(y>905.){
    float h=(y-1101.)/177.;
    float projected=exp(-x*x/175000.);
    float arc=abs(length(vec2(x/519.,h*2.44))-1.);
    float sparks=train(arc,.083,.003)*exp(-arc*3.);
    float strands=train(x+h*2.,12.3,.73)*(.26+.74*fract(haze*17.));
    c+=cold*(.17+.16*n+.48*strands)*projected*softR(h,.43);
    c+=cold*(.43*softR(arc,.017)+.17*sparks+.068*softR(arc,.42));
    c+=white*.4*projected*softR(h,.037);
 }
 return c;
}
vec3 blendBay(vec3 c,vec2 p,vec4 limits,float time,sampler2D fogMap){
 float side=max(-p.x,p.x-1920.);
 float shift=max(-limits.x,limits.x+limits.z-1920.);
 float lower=limits.y+limits.w-1080.;
 float high=max(smoothstep(-21.,16.,-p.y)*smoothstep(0.,36.,-limits.y),
                smoothstep(0.,33.,-p.y));
 float outer=max(smoothstep(-22.,43.,side)*smoothstep(0.,53.,shift),smoothstep(0.,28.,side));
 float depth=max(smoothstep(961.,1080.,p.y)*smoothstep(0.,85.,lower),smoothstep(1080.,1112.,p.y));
 float k=max(max(high,outer),depth);
 if(k<.0001)return c;
 vec3 bay=outsideBay(p,time,fogMap);
 float bar=smoothstep(0.,85.,lower)*softR(p.y-1066.,39.)*softR(p.x-960.,451.);
 return mix(c,bay,k)+vec3(.08,.43,.69)*bar*(.27+.28*train(p.x,6.,.8));
}
