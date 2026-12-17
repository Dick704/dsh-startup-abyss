import {engineClock} from './util.js';
import {landing} from './landing.js';
import {voice} from './voice.js';
import {s,ease,mix,unit,out,pulse,band,random,surface,pi,TAU,cos,sin,abs} from './util.js';
const {white:W,ice:C,focus:A}=window.instrumentStyle,D='#197e9c',F='#ff4c39',K='#031421',P='#7eacbb';
const fmt=(v,n=2)=>String(Math.floor(v)).padStart(n,'0');
const clamp=unit;
export function art(c,mark,panes){
 let t,z,S,Amp;
 function grp(k,fn){if(k<.002)return;c.save();c.globalAlpha*=unit(k);fn();c.restore()}
 function local(x,y,fn,ang=0,sc=1){c.save();c.translate(x,y);c.rotate(ang);c.scale(sc,sc);fn();c.restore()}
 function stroke(col,w=1,al=1){let a=c.globalAlpha;c.globalAlpha=a*unit(al);c.strokeStyle=col;c.lineWidth=w;c.stroke();c.globalAlpha=a}
 function line(x,y,X,Y,col=C,w=1,a=1){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);stroke(col,w,a)}
 function path(p,col=C,w=1,a=1,fill=false){c.beginPath();for(let i=0;i<p.length;i+=2)c[i?'lineTo':'moveTo'](p[i],p[i+1]);if(fill)grp(a,()=>{c.fillStyle=col;c.fill()});else stroke(col,w,a)}
 function rect(x,y,w,h,color,al=1){let a=c.globalAlpha;c.globalAlpha=a*unit(al);c.fillStyle=color;c.fillRect(x,y,w,h);c.globalAlpha=a}
 function ring(x,y,r,a=0,b=TAU,color=C,w=1,al=1){if(b-a<.001||r<.1)return;c.beginPath();c.arc(x,y,r,a,b);stroke(color,w,al)}
 function ticks(x,y,r,n,l,bg,al=1,offset=0,block=5,w=1,arc=TAU){
   grp(al,()=>{for(let m=0;m<2;m++){c.beginPath();for(let j=0;j<n;j++){if((j%block===0)!==!!m)continue;let a=j*arc/n+offset,d=l*(m?1:.42);c.moveTo(x+r*cos(a),y+r*sin(a));c.lineTo(x+(r+d)*cos(a),y+(r+d)*sin(a))}stroke(bg,w*(m?1.8:1),m?1:.64)}})
 }
 function txt(str,x,y,size=16,color=W,spacing=2,a=1,align='left',style='mono'){
   if(!str||a<=.006)return;let b=c.globalAlpha;
   c.globalAlpha=b*unit(a);c.textAlign=align;c.textBaseline='middle';c.letterSpacing=spacing+'px';
   c.font=style==='mono'?'500 '+size+'px Menlo,monospace':style==='din'?'700 '+size+'px "DIN Alternate",sans-serif':style==='hero'?'600 '+size+'px "Avenir Next",sans-serif':style==='lite'?'400 '+size+'px "Avenir Next",sans-serif':'600 '+size+'px -apple-system,sans-serif';
   c.fillStyle=color;c.fillText(str,x+(align==='center'?spacing*.5:align==='right'?spacing:0),y);
   c.globalAlpha=b
 }
 function decode(text,k){let n=Math.floor(k*(text.length+2));return text.slice(0,n)+(k<.995?Array.from(text.slice(n,n+2),(a,i)=>'AE3X59FD7ZP1'[Math.floor(random(i+Math.floor(t*30)*4)*12)]).join(''):'')}
 function glow(x,y,w,h,col=C,a=.4){if(a<=.002)return;c.save();c.translate(x,y);c.scale(w,h);let g=c.createRadialGradient(0,0,0,0,0,1);for(let [n,u] of [[0,'ff'],[.14,'a4'],[.38,'56'],[.68,'19'],[1,'00']])g.addColorStop(n,col+u);rect(-1,-1,2,2,g,a);c.restore()}
 function flare(x,y,v,col=C,r=1){if(v<=.005)return;grp(v,()=>{glow(x,y,r*590,25,col,.42);glow(x,y,r*1000,2.4,W,.96);glow(x,y,136*r,85*r,col,.72);glow(x,y,43*r,32*r,W,.93);glow(x,y,8*r,242*r,col,.24)})}
 function cross(x,y,h,a=.75,col=W){line(x-h,y,x+h,y,col,1,a);line(x,y-h,x,y+h,col,1,a)}
 function corners(x,y,w,h,l,color=C,a=1,th=1.1){for(const [i,j] of [[0,0],[0,1],[1,0],[1,1]]){let u=x+i*w,v=y+j*h;path([u+(1-2*i)*l,v,u,v,u,v+(1-2*j)*l],color,th,a)}}
 function whale(x,y,w,col=W,a=1){local(x,y,()=>{c.translate(-11.58,-8.52);c.fillStyle=col;c.globalAlpha*=unit(a);c.fill(mark)},0,w/23.16)}
 function spectrum(x,y,w,h,n,k=1,col=C){c.beginPath();for(let i=0;i<n;i++){let j=i/(n-1),l=(.51+.49*sin(j*17.+t*5.))*(.32+random(i)*.47+.21*sin(52*j-18*t));let u=x+j*w;c.moveTo(u,y);c.lineTo(u,y-h*(.073+.94*l))}stroke(col,w/n*.49,k)}
 const arrive=landing(c,mark),{edge:blue,cool:cel,soft:cool,focus:orange}=window.instrumentStyle;
 const pt=(r,a)=>[r*cos(a),r*sin(a)];
 function cursor(x,y,light,click=0){
   grp(light,()=>{local(x,y,()=>{
   if(click>.001){ring(0,0,6+34*(1-click),0,TAU,'#9eeeff',1.4,click);glow(0,0,36,36,C,.5*click)}
   const p=[0,0,1,26,7.7,19.5,13,31,17,28.8,11.8,18,21.6,17,0,0];c.lineJoin='round';
   path(p,'#00080a',4,1);path(p,'#ecfaff',1,.95,true)
   },-.065,.91-.18*click)})
 }
 function disk(x,y,r,col,al=1){grp(al,()=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()})}
 function plot(x,y,w,h,fn,col=C,weight=1.4,al=.9,n=128){
    c.beginPath();for(let i=0;i<=n;i++){let q=i/n;c[i?'lineTo':'moveTo'](x+q*w,y+fn(q)*h)}stroke(col,weight,al)
 }
 function divided(x,y,w,h,n,m,a=.18){
   for(let i=0;i<=n;i++)line(x+w*i/n,y,x+w*i/n,y+h,C,1,a);
   for(let j=0;j<=m;j++)line(x,y+h*j/m,x+w,y+h*j/m,C,1,a)
 }
 function circuit(x,y,R,k=.8,offset=0){
   grp(k,()=>local(x,y,()=>{
    for(let i=0;i<7;i++){
     const r=R*(.35+.10*i),o=offset+t*(.17+.08*i)*(i%2?1:-1);
     ring(0,0,r,0,TAU,i%3===1?W:blue,.83,.47);
     for(let j=0;j<4;j++){let a=o+j*pi*.5;ring(0,0,r,a,a+(.13+random(i+j)*.82),i%3?C:W,i===5?3:1.3,.78)}
    }
    for(let i=0;i<12;i++){
      const a=i*TAU/12+offset;
      path([...pt(.36*R,a),...pt(R*.75,a),...pt(R*.92,a+.09)],P,.9,.6);cross(...pt(.95*R,a),2,.73)
    }
    ticks(0,0,R,120,R*.13,cel,.87,t*.16,10,1.1);
    ring(0,0,R*.19,0,TAU,C,2);disk(0,0,R*.084,W,.86);glow(0,0,R*.43,R*.43,C,.51)
   }))
 }
 function wire(x,y,r,dist,tilt,light,col=cel){
  local(x,y,()=>{
   for(let j=0;j<7;j++){
    let u=(j-3)*dist,v=r*(1-.055*j);
    for(let n=0;n<3;n++){
     c.beginPath();c.ellipse(u,0,v*(.39+.032*sin(.7*t))*(1-n*.07),v*(1-.052*n),0,0,TAU);
     stroke(n===1?col:C,n===1?1.14:.94,light*(n===1?.89:.46))
    }
    for(let m=0;m<54;m++){
      let a=m/54*TAU+t*(.19+.046*j),w=.40+.024*sin(.7*t);
      line(u+v*cos(a)*w,v*sin(a),u+v*cos(a)*w*.87,v*sin(a)*.87,col,1,light*(m%5?.3:.84))
    }
    if(j===0||j===6)line(u,-r-17,u,r+14,P,.7,.68);
   }
   for(let n=-1;n<2;n++)line(-3.7*dist,n*r,3.7*dist,n*.67*r,C,.7,light*.46)
   cross(0,0,7,light,C)
  },tilt)
 }
 function boot(x,y,f){
   const hover=1;
   const k=out(1.47,2.15,t),live=band(t,2.02,2.75,3.95,5.06);
   local(x,y,()=>{
     grp(k*(1-s(3.32,4.72,t)),()=>{
        let o=hover*.78+1.62*s(2.08,2.93,t)+.19*t;
        for(let i=0;i<6;i++){
          let a=o+i*TAU/6;
          ring(0,0,135,a,a+.78*k,C,1,.76);ring(0,0,139,a,a+.13*k,i%3?W:A,2);
          path([...pt(151,a),...pt(146,a-.03),...pt(146,a+.03)],A,1,.83,true)
        }
        ticks(0,0,122,144,10,cel,.7,.12*t,6,.74)
     });
     grp(live,()=>{
       let radius=28-16*s(3.21,4.78,t);
       for(let i=0;i<7;i++){let a=i*TAU/7+1.9*t;ring(0,0,radius,a,a+.62,i%2?C:W,1.59,.85)}
       ring(0,0,radius*.72,0,TAU,C,1.28,.68);
       glow(0,0,49,49,C,.38);
       for(let i=0;i<12;i++){let a=i*TAU/12-.62*t;line(...pt(36,a),...pt(65,a),W,.74,.55)}
     })
   },0,f);
   const power=band(t,2.31,2.94,4.26,4.73);
   glow(x,y,67*f,57*f,C,power*.38);
   // The click sends a single pulse to the moving ring. The lock sends its
   // light back along the existing collar bevels in the world pass.
   local(x,y,()=>{
     const hit=s(2.08,2.5,t),recoil=band(t,2.08,2.15,2.29,2.5);
     if(recoil>0)ring(0,0,11+hit*77,0,TAU,cel,1.6,recoil*.86);
     for(let i=0;i<3;i++){
       let angle=i*TAU/3+2.1+2.46*ease(2.13,2.84,t),v=band(t,2.1,2.28,2.87,3.13);
       let [px,py]=pt(94,angle);
       ring(0,0,94,angle-.32,angle,cel,1.83,v*.87);
       glow(px,py,39,29,cel,v*.75);
       disk(px,py,1.72,W,v)
     }
   },0,f);
   disk(x,y,(8+4.7*pulse(t,5.13,.21))*power,W,power);
 }
 // Orthographic auxiliary displays. Each instrument reveals in the direction of its feed line.
 function lines(points,progress,col=C,w=1.4,alpha=.78){
  if(progress<=.0001)return;
  let d=[],sum=0;for(let i=2;i<points.length;i+=2){const z=Math.hypot(points[i]-points[i-2],points[i+1]-points[i-1]);sum+=z;d.push(z)}
  let p=progress*sum,n=[points[0],points[1]];
  for(let i=2;i<points.length&&p>0;i+=2){let l=d[i/2-1];n.push(mix(points[i-2],points[i],unit(p/l)),mix(points[i-1],points[i+1],unit(p/l)));p-=l}
  path(n,col,w,alpha);
  if(progress<1){let [x,y]=n.slice(-2);disk(x,y,2.3,W);glow(x,y,26,15,C,.84)}
 }
 function widget(x,y,w,h,start,off,label,id,bright,fn,reverse=false,am=.95){
  let q=out(start,start+.57,t),l=1-s(off,off+.32,t);
  if(q===0||!l)return;
  grp((.94+.06*sin(t*3+id))*l*am,()=>local(x+(reverse?22:-22)*(1-q),y+8*(1-q),()=>{
   c.beginPath();c.rect(reverse?w-w*q-3:-4,-6,w*q+8,h+20);c.clip();
   const dark='#03101e';
   let a=bright;
   let rim=[0,h-10,0,9,9,0,w-65,0,w-56,5,w-8,5,w,12,w,h-7,w-8,h,10,h,0,h-10];
   path(rim,dark,1,.90,true);
   const lg=c.createLinearGradient(0,h,w,0);
   lg.addColorStop(0,'#061c2c');lg.addColorStop(.55,'#0c3d58');lg.addColorStop(1,'#21617a');
   path(rim,lg,1,.105+a*.48,true);path(rim,blue,1.23,.33+a*.54);
   line(11,0,w-131,0,cel,1.55,.32+a*.62);line(12,39,w-14,39,blue,.88,.36+a*.54);
   rect(16,17,5,11,a>.63?W:blue,.9);txt(fmt(id),30,23,11.3,C,1.1,.94);txt(label,65,23,14.4,W,2.08,.96,'left','hero');
   for(let i=0;i<6;i++)rect(w-19-i*5,19,2,8,cel,i<a*6?.89:.21);
   fn(w,h,a,q);
   if(q<.99)glow(reverse?w-q*w:q*w,h/2,25,h,C,.53);
   if(a>.8){glow(w-53,4,121,9,C,.59);rect(w-31,h-3,21,2,W,.82)}
  }))
 }
 function rows(x,y,span,info,spacing=24){
   info.forEach(([k,v],i)=>{
    let a=y+i*spacing;txt(k,x,a,11.6,cool,1.2,.97);
    txt(v,x+span,a,13,W,1.18,.96,'right');
    if(i<info.length-1)line(x,a+spacing*.49,x+span,a+spacing*.49,blue,.85,.31)
   })
 }
 function traceGraph(x,y,w,h,k=1,s0=1){
   divided(x,y,w,h,9,4,.123);
   for(let i=0;i<3;i++)plot(x,y+h*.51,w*k,h*.47,v=>{
    let p=v*k+(t*s0*.18)+.21*i;
    return (1-i*.18)*(.61*sin(14.3*p)*cos(6.7*p)+.17*sin(31*p)+.065*sin(74*p)*sin(141*p)+.08*cos(54*p));
   },[cel,blue,'#7b9fae'][i],i?1.12:1.77,i?.55:.95,177);
   for(let j=0;j<4;j++)txt(['0.0','0.3','0.6','0.9'][j],x+w*j/3,y+h+13,9.6,P,.7,.88,j===3?'right':'left');
   rect(x+w*(.5+.48*sin(t*1.1)),y,1,h,C,.57);
 }
 function radar(x,y,r,b){
   for(let j=1;j<5;j++)ring(x,y,r*j*.25,0,TAU,C,.95,.41);
   ticks(x,y,r+5,96,9,W,.85,.05*t,8,.88);
   for(let j=0;j<8;j++){let a=j*TAU/8;line(x,y,x+cos(a)*r,y+sin(a)*r,C,.84,.42)}
   local(x,y,()=>{
    c.save(); c.beginPath();c.arc(0,0,r,0,TAU);c.clip();
    const g=c.createConicGradient(t*1.47,0,0);g.addColorStop(0,'#49c6ff00');g.addColorStop(.75,'#49c6ff00');g.addColorStop(.9999,'#82e4ff61');
    rect(-r,-r,2*r,2*r,g,1);
    line(0,0,...pt(r,t*1.47),W,1.6,.91);c.restore();
    let prev=[0,0];
    for(let j=0;j<9;j++){
     const angle=random(j+.517)*TAU+.048*sin(t+.63*j),q=pt(r*(.16+.67*random(j+7.23)),angle);
     const lit=1-((t*1.47-angle+TAU)%TAU)/TAU;
     path([...prev,...q],C,.81,.34);prev=q;
     disk(...q,1.97,W,.8);ring(...q,3.1+4.6*(1-lit),0,TAU,cel,1.25,lit);
     if(j===4||j===8)corners(q[0]-10,q[1]-10,20,20,4,A,.86)
    }
   })
 }
 function waveform(x,y,w,h,a){
  divided(x,y,w,h,14,4,.157);
  for(let i=0;i<131;i++){
   let j=i/131,n=Math.max(0,Math.floor(t*60-j*24)),energy=voice[n]||.01;
   let z=(.04+.154*sin(6*j+3*t)**2+.68*energy+.15*a)*(.6+.38*cos(j*58+t*8))*h*.45;
   rect(x+w*j,y+h/2-z,1.75,2*z,i%8?C:W,.93)
  }
  line(x,y+h/2,x+w,y+h/2,W,1,.51)
 }
 function timeline(){
   const q=band(t,5.79,6.91,8.26,8.73)+band(t,9.33,9.98,12.37,13.15)*.82+band(t,15.09,16.47,24.16,24.65);
   grp(q,()=>{
    const V=window.R20.view;
    for(let j=0;j<2;j++)local(960,540,()=>{
     c.save();c.translate(V.x,V.y);
     path([-889,-422,-889,-463,-864,-488,-391,-488,-374,-475,-302,-475],cel,1.3,.55);
     path([-870,-444,-870,-456,-854,-471,-548,-471],C,1,.35);
     c.restore();c.save();c.translate(V.x,0);
     line(-891,-389+V.y,-891,387-V.y,C,1,.37);line(-881,-167,-881,155,C,1,.34);
     for(let i=0;i<86-2*V.y/9.1;i++)rect(-893,-385+V.y+i*9.1,i%5?4:10,1,C,.55);
     rect(-890,-354+V.y+(238-V.y)*(1+sin(.67*t+j)),3,78,cel,.69);c.restore();
     for(let i=0;i<78;i++)rect(-272+7.06*i,-475+V.y,1.1,i%5?4:11,blue,.72)
    },j*pi);
    c.save();c.translate(V.x,V.y);whale(130,84,39,W,.96);txt('DEEPSEEK',164,86,18.4,W,2.9,.98,'left','hero');txt('HARNESS',312,86,13.6,cel,2.9);
    c.restore();c.save();c.translate(-V.x,V.y);disk(1789,84,3.35,A);txt(t>15?'03    /    COGNITIVE LINK':'02    /    OPTICAL ASSEMBLY',1769,85,13.7,cel,2,.94,'right');
    c.restore();c.save();c.translate(V.x,-V.y);const tips=t>=15&&!window.deck?.panel?.film;
    txt(tips?((window.deck?.muted?'M  SOUND ON':'M  MUTE')+'    /    F  FULLSCREEN    /    R  REPLAY'):window.deck?.panel?.film?'01  •  DESKTOP    /    SESSION':'X   INSPECT    /    I   CONSOLE',126,997,11.9,P,1.65,.94);
    c.restore();c.save();c.translate(-V.x,-V.y);const clock=t>15?window.deck?.panel?.clock??t:t;txt('T + '+fmt(clock,3)+'.'+fmt((clock*100)%100),1796,990,13,W,2,.89,'right');
    for(let i=0;i<30;i++)rect(1482+6.5*i,986,4,7,i%5?blue:W,.37+.51*sin(i+t)**2);c.restore()
   })
 }
 function seabed(x,y,w,h,intensity){
  grp(intensity,()=>local(x,y,()=>{
    function point(p,z){
      const u=p*.89+z*.425,v=Math.sin(2.3*z+1.7*t+.93*p);
      let a=.27*sin(4.5*u-2.12*z+t*1.6)+.12*sin(13.*u+5.*z+.84*t)+.087*sin(27*u+10*z-1.18*t)+.041*sin(44*u-6.*z+t)+.44*exp(-3.*(p+.41)**2)*v;
      return [p*w*.441+z*w*.093,(z*.49-a*.78)*h];
    }
    const exp=Math.exp;
    for(let j=0;j<35;j++){
       const z=j/34-.5,h=point(-1,z);
       c.beginPath();c.moveTo(...h);
       for(let i=1;i<96;i++)c.lineTo(...point(i/95*2-1,z));
       stroke(j%8?blue:cel,j%8?.84:1.43,j%8?.23:.62)
    }
    for(let j=0;j<23;j++){
      let pp=j/11-1;c.beginPath();c.moveTo(...point(pp,-.50));
      for(let m=1;m<18;m++)c.lineTo(...point(pp,m/17-.5));
      stroke(C,.84,.25)
    }
    let [x0,y0]=point(.53*cos(t*1.36),.04);line(x0,y0,x0,y0-40,A,1.2,.93);disk(x0,y0,2.6,A);ring(x0,y0,6.3,0,TAU,W,1,.72)
  }))
 }

 // The flange and its terminals stay in projected camera space. The two
 // independent glass planes travel a few pixels in front of that surface.
 function glass(pose){
   const x=window.deck?.px||0,y=window.deck?.py||0;
   return [x*9+pose.yaw*8, y*7+pose.pitch*11];
 }
 function signalLead(x,y,X,Y,q,beat,strength=1){
   if(q<=0)return;
   const dx=X-x,dy=Y-y,turn=Math.sign(dx)*Math.min(abs(dx)*.5,abs(dy)*.55);
   const lead=[x,y,X-turn,y,X,Y];
   const a=abs(dx-turn),b=Math.hypot(turn,dy);
   if(a<1||b<1)return;
   grp(strength,()=>{
     lines(lead,q,cel,1.6,.83);
     ring(x,y,4.9,0,TAU,W,1.5,q);
     disk(x,y,1.7,C,q);
     if(q<.99)return;
     const f=beat-Math.floor(beat),d=f*(a+b),u=d<=a?d/a:(d-a)/b;
     const px=d<=a?mix(x,X-turn,u):mix(X-turn,X,u), py=d<=a?y:mix(y,Y,u);
     line(x+Math.sign(dx)*9,y+4,X-turn,y+4,blue,1,.42);
     glow(px,py,33,8,C,.74);disk(px,py,2.1,W,.97);
     rect(X-2,Y-6,4,12,cel,.84);glow(X,Y,54,16,C,.27+.62*pulse(f,.95,.1))
   })
 }
 function busStrip(x,y,width,fields){
   const n=fields.length, w=width/n;
   line(x,y,x+width,y,blue,1,.48);
   fields.forEach(([k,v],i)=>{
     let u=x+w*i;
     if(i)line(u-10,y+8,u-10,y+38,C,1,.24);
     txt(k,u,y+14,10.4,P,1.72,.88);
     txt(v,u,y+33,13.3,cel,.95,.96)
   });
   rect(x+width-33,y-1,33,2,C,.68)
 }
 function panelPhase(points){
   if(!points?.pose)return;
   const u=out(5.41,6.72,t),v=band(t,5.37,6.41,8.47,8.91),bounds=points.rims;
   const left=Math.min(...bounds.map(b=>b.left)),right=Math.max(...bounds.map(b=>b.right));
   const high=Math.min(...bounds.map(b=>b.top[1])),low=Math.max(...bounds.map(b=>b.bottom[1]));
   const cx=(left+right)/2,cy=(high+low)/2,r=(low-high)/2+4,hw=(right-left)/2+4;
   const [dx,dy]=glass(points.pose);
   const power=8.3+.58*sin(t*4),volts=48+.14*sin(t*3);
   const heat=window.deck?.session?.heat??[36.3,32.8,28.6],core=heat[0];
   const tilt=points.pose.pitch*180/pi,az=points.pose.yaw*180/pi;
   const gate=(start,fn,until=8.54)=>grp(band(t,start,start+.34,until,until+.35),fn);
   grp(v,()=>local(cx,cy,()=>{
    c.scale(hw/r,1);
    for(let i=0;i<2;i++){
      let a=i*pi-.885;
      ring(0,0,r+22,a,a+1.77*u,blue,1.4,.69);
      ticks(0,0,r+24,94,17,cel,.83*u,a,8,1.05,1.77);
      ring(0,0,r+47,a+.084,a+1.69*u,cel,1.06,.59);
      ring(0,0,r+49,a+.094,a+.47*u,W,2.47,.92);
      ring(0,0,r+12,a+.148,a+1.62*u,C,1.6,.67);
      const ph=a+.19+1.32*(.5+.49*sin(t*2.85));
      ring(0,0,r+15,ph-.11,ph+.11,A,3,.97);
      glow(...pt(r+15,ph),15,15,C,.43)
    }
   }));
   // Rear glass. The yaw and elevation samples follow the actual orbit.
   gate(6.31,()=>local(-dx*.48,-dy*.48,()=>{
     grp(.75,()=>{
       busStrip(116,111,371,[['DC BUS',volts.toFixed(2)+' V'],['CURRENT',(1000*power/volts).toFixed(1)+' A'],['LOAD',(power*10).toFixed(1)+' %']]);
       busStrip(1436,111,370,[['AZIMUTH',az.toFixed(1)+'°'],['ELEV',tilt.toFixed(1)+'°'],['BAND','X   /   04']]);
       busStrip(118,587,338,[['LINK','FIBER'],['PHASE','SYNC'],['LANES','07 / 07']])
     });
     // A foreshortened instrument rail comes into view as the orbit
     // opens a gap on the starboard side of the chassis.
     grp(.83*s(162,242,1414-right),()=>local(1320,502,()=>{
       const anchor=az/67,up=tilt/20;
       corners(-66,-109,130,214,10,blue,.69);
       txt('GIMBAL',0,-83,11.7,cel,1.7,.94,'center');
       for(let j=0;j<3;j++)ring(0,-14,15+j*14,0,TAU,blue,1,.5);
       ticks(0,-14,44,36,4,W,.68,0,6);
       line(-47,-14,47,-14,C,1,.33);line(0,-61,0,35,C,1,.35);
       const xx=anchor*43,yy=-14-up*43;
       line(0,-14,xx,yy,C,1.3,.92);
       ring(xx,yy,5,0,TAU,A,1.64,.96);disk(xx,yy,1.8,W,.98);
       txt(az.toFixed(1)+'°',0,67,23,W,1,.9,'center','din');
       for(let i=-5;i<=5;i++)rect(i*8.4-2,87,5,4,blue,.18+.8*pulse(i,anchor*5,1.03));
     }));
   }),8.38);
   const feeds=[[-1,-1,5.77,248,499,1],[1,-1,6.22,264,1432,.62],[-1,1,6.11,760,465,.64],[1,1,6.48,745,1432,.46]];
   for(let [dir,vert,a,y,end,k] of feeds){
     const x0=cx+dir*hw*.915,y0=cy+vert*r*.415,X=end+dx*k;
     const m=s(18,56,dir*(X-x0))*(1-s(8.46,8.88,t));
     signalLead(x0,y0,X,y+dy*k,out(a,a+.55,t),(t-a)*1.47,m)
   }
   gate(6.03,()=>{
    local(499+dx,248+dy,()=>{
     let f=out(6.03,6.67,t);
     c.transform(1,.026,0,1,0,0);
     c.beginPath();c.rect(-390*f,-110,390*f,210);c.clip();
     const box=[0,0,-17,75,-361,75,-379,57,-379,-71,-110,-71,-101,-80,-19,-80,0,0];
     const g=c.createLinearGradient(-370,-67,-5,75);
     g.addColorStop(0,'#083552');g.addColorStop(1,'#075a82');
     path(box,g,1,.83,true);path(box,blue,1.2,.77);
     line(-379,-71,-109,-71,C,2,.92);rect(-87,-82,48,4,A,.98);
     circuit(-295,2,54,1,t*.16);
     txt('POWER MATRIX',-204,-44,16,W,2,.95,'left','hero');
     rows(-204,-8,157,[['Phase','SYNC'],['Nodes','07 / 07'],['Bus','A · 17']],27);
    })
   },8.52);
   gate(6.45,()=>{
      let k=out(6.45,7.1,t);
      local(113-24*(1-k)+dx*.35,377+dy*.35,()=>{
       c.transform(1,.023,0,1,0,0);
       txt('01  /  CORE OUTPUT',0,-23,14.2,cel,2);
       line(0,-5,358,-5,C,1,.67);rect(0,-6,53,3,A,.93);
       traceGraph(3,12,258,94,k,.68);
       txt(power.toFixed(1),327,50,49,W,1,.95,'center','din');
       txt('kW',327,89,13,C,2.5,.92,'center');
       for(let j=0;j<36;j++)rect(3+j*10.1,139,7,5,j/36<power*.1?C:P,j/36<k?.74:.17);
       txt('LIMIT   /   10 kW',2,166,11.7,A,1.97);
       spectrum(213,171,145,22,35,.78,cel)
      })
   });
   gate(6.56,()=>{
     let show=out(6.54,7.34,t);
     local(278+dx*.64,775+dy*.64,()=>{
       rect(-163,-122,327,253,'#043353',.21);
       corners(-163,-122,327,253,16,blue,.65);
       wire(-2,-16,73,35*show,-.26,.86,W);
       for(let i=0;i<3;i++){ring(-1,-19,151+i*7,2.56,3.82,blue,i?1:2,i?.47:.85);ring(-1,-19,151+i*7,-.57,.74,blue,i?1:2,i?.47:.85)}
       txt('AXIAL  SECTION',-145,105,13.1,cel,1.87);
       txt('07 / 07',145,105,13.1,W,1.87,.91,'right');
       line(-150,147,149,147,blue,1,.7);
       for(let j=0;j<61;j++)rect(-149+j*5,144,j%5?1:2,j%5?6:13,C,.7)
     });
   },8.56);
   gate(6.33,()=>{
     const show=out(6.27,6.93,t);
     local(1621+47*(1-show)+dx*.62,279+dy*.62,()=>{
       c.transform(1,-.023,0,1,0,0);
       c.save();c.scale(1,.82);radar(-68,3,107*show+.01,1);c.restore();
       txt('02   /   ECHO',72,-68,14.2,W,1.55);
       rows(72,-24,104,[['Rx','7'],['Tx','7'],['dB','−18'],['Ref','01']],28);
       lines([-189,96,-137,96,-126,106,161,106,177,91],show,C,1.23,.75);
       rect(-82,105,48,3,W,.86)
     })
   },8.52);
   gate(6.59,()=>{
      local(1432+dx,423+dy,()=>{
       c.transform(1,-.02,0,1,0,0);
       const g=c.createLinearGradient(-17,0,377,130);
       g.addColorStop(0,'#095e8e');g.addColorStop(1,'#032337');
       rect(-17,0,390,197,g,.81);
       line(-17,0,373,0,C,1.1,.86);rect(-17,-1,64,3,cel,.96);
       txt('THERMAL PROFILE',0,27,14.8,W,2.25,.97,'left','hero');
       txt(core.toFixed(1)+' °C',1,79,46,W,1,.96,'left','din');
       divided(181,34,171,70,8,4,.23);
       for(let i=0;i<3;i++){
         plot(181,55+i*17,171,19,v=>sin(v*11+t*3+i*.6)*sin(v*9+t)+.13*cos(v*91+i),i?C:W,i?1.26:1.8,i?.74:.98);
         line(2+121*i,129,105+121*i,129,blue,1,.68);
         txt(['CORE','COIL','LOOP'][i],2+121*i,145,11.7,cel,2,.86);
         txt(heat[i].toFixed(1)+' °C',2+121*i,171,15.2,W,1,.97);
       }
      })
   });
   gate(6.78,()=>{
     local(1610+dx*.46,753+dy*.46,()=>{
       c.transform(1,-.032,0,1,0,0);
       txt('03   /   DEPTH RETURN',-159,-99,14,W,2.04);
       seabed(0,9,345,126,.96);
       txt('SONAR   •   ACTIVE',-154,114,12.4,C,1.95);
       spectrum(30,119,130,27,42,.95,cel);
       grp(.69,()=>busStrip(-161,139,336,[['SOURCE','ECHO'],['SAMPLE','120 kHz'],['CLOCK','48 MHz']]))
     });
   },8.46);
   const [x,y]=points.pose.window;
   flare(x,y,pulse(t,5.565,.127)*.31,C,.83);
   let q=out(8.575,9.06,t);
   ring(cx,cy,r+85*q,0,TAU,C,1.65,.63*pulse(t,8.63,.16))
 }
 function optics(points){
  if(!points?.pose)return;
  const k=band(t,9.06,9.58,11.73,12.22),v=band(t,9.11,9.61,10.28,10.62);
  const [x,y]=points.pose.window,r=2086*.927/(points.pose.z-.48);
  const acquisition=s(9.25,10.59,t),ok=t>=10.59;
  const tint=ok?'#86ffe2':'#ffa86e';
  grp(k,()=>{
   grp(1-s(10.68,11.6,t),()=>{
    for(let i=0;i<2;i++){
     let a=.34-1.2*(t-9.45)-.54*s(10.3,10.99,t)+i*pi;
     ring(x,y,r-8,a,a+1.02,F,15,.22*v);
     ring(x,y,r+5,a,a+1.26,tint,2.6,.91);
     ticks(x,y,r-17,69,17,tint,.86,a,5,1.6,1.26);
     ring(x,y,r+39,-a,-a+2.27,blue,1.4,.74);
     ticks(x,y,r+41,112,13,cel,.75,-a,8,1.06,2.25);
     glow(x+r*cos(a),y+r*sin(a),112,83,F,.33*v)
    }
    const sx=x+mix(-337,337,s(9.28,10.45,t)),sy=y+mix(-283,283,s(9.32,10.52,t));
    grp(v,()=>{
      line(sx,y-292,sx,y+292,tint,1.76,.83);
      line(x-343,sy,x+343,sy,C,1.51,.76);
      glow(sx,y,17,316,F,.41);glow(x,sy,335,11,C,.59);flare(sx,sy,.49,W,.4);
      for(let j=0;j<12;j++)line(sx-j*4,y-194,sx-j*4,y+194,tint,1,.16*(1-j/12))
    });
    corners(x-226,y-161,452,322,25,ok?tint:cel,.77,1.65);
   });
   const tone=ok?'#99ffef':C;
   const [dx,dy]=glass(points.pose);
   // The sample strip contracts to two cues as the camera pushes through.
   const q=band(t,9.39,9.83,11.14,11.71);
   grp(q*.81,()=>local(-dx*.48,-dy*.48,()=>{
     const Y=311+440*acquisition;
     for(const side of [-1,1]){
       const u=960+673*side;
       const edge=side===-1?Math.min(...points.rims.map(p=>p.left)):Math.max(...points.rims.map(p=>p.right));
       const end=mix(u,edge,.75);
       line(u,Y,end,Y,tone,1,.72);cross(end,Y,4,.9,tone);
       for(let j=0;j<17;j++)rect(u+side*(22+8*j),327,5,7,tone,j<acquisition*17?.95:.21)
     }
     const read=Math.round(256*acquisition);
     busStrip(105,249,162,[['MASK','DSH'],['ROI','256²']]);
     busStrip(1664,249,162,[['SYNC','60 Hz'],['LINES',fmt(read,3)]]);
     corners(103,750,164,74,9,blue,.76);
     corners(1663,750,160,74,9,blue,.76);
     const n=41;
     for(let i=0;i<n;i++){
       const h=10+35*(.54+.46*cos(i*.44))*random(i+4);
       rect(1675+i*3.32,786-h*.5,1.7,h,tone,.31+.67*s(i-1,i+1,acquisition*n));
     }
     txt('YAW',118,770,11.2,P,1.5,.97);
     txt((points.pose.yaw*180/pi).toFixed(1)+'°',249,770,13.1,cel,1.4,.94,'right');
     txt('PITCH',118,800,11.2,P,1.5,.97);
     txt((points.pose.pitch*180/pi).toFixed(1)+'°',249,800,13.1,cel,1.4,.94,'right');
   }));
   // Keep the gauges on their own vertical rails, clear of the moving rim.
   for(let d of [1,-1]){
    let u=960+673*d;
    line(u,303,u,761,tone,1.18,.78);
    for(let m=0;m<=40;m++)line(u,312+11*m,u+d*(m%5?6:17),312+11*m,W,1.14,.58);
    rect(u-2,300+440*acquisition,5,23,tint,.96)
   }
   txt('SPECTRAL ID',107,451,14.6,cel,2.37);
   txt(ok?'MATCH':'SCAN',104,520,48,ok?tint:W,3.2,1,'left','din');
   txt('DSH  /  OPTICS',107,592,13.6,tone,2);
   spectrum(107,691,145,58,54,.86,tone);
   txt(fmt(100*acquisition,3),1660,502,60,W,2.3,1,'left','din');txt('%',1786,512,22,tone,1);
   txt('SIGNATURE',1662,438,14.4,C,2.7,.97);
   txt(ok?'ACQUIRED':'SAMPLING',1662,569,14,tone,2.6,.95);
   for(let i=0;i<18;i++)rect(1662+8*i,613,5,17,tone,i<acquisition*18?.95:.21)
  });
  flare(x,y,.4*pulse(t,10.59,.115),C,.72)
 }
 // Shared ground glass and a narrow reflecting bevel on the three layer lists.
 function layerStrip(x,y,w,h,col,flash=0){
   const g=c.createLinearGradient(x,y,x+w,y+h*.3);
   for(const [k,a] of [[0,'44'],[.16,'26'],[.38,'31'],[.41,'21'],[1,'0b']])g.addColorStop(k,col+a);
   rect(x,y,w,h,'#031324',.84);rect(x,y,w,h,g);
   line(x,y,x+w,y,col,1.1,.72);line(x,y+h,x+w,y+h,col,1,.4);
   rect(x,y,Math.max(2.5,w*.009),h,col,.98);
   if(flash>.001)glow(x+w*.35,y,w*.51,h*.32,W,flash*.55)
 }
 // In a tall window, keep the exploded view above a two-column inspection deck.
 function verticalRack({d,targets,interactive,parts,names,focus,ink,now,hold}){
   const v=window.R20.view,grid=rack(v),{step,k}=grid;
   const alpha=band(t,12.6,13.1,16.16,16.48);
   grp(alpha,()=>{
     const y=grid.top-53*k;
     txt('INSPECTION',147,y,32*k,W,3.6,.98,'left','hero');
     const status=focus<0?'07   /   HARDWARE':fmt(focus+1)+'   /   '+(focus===d.session.part?'LOCKED':'PREVIEW');
     txt(status,1770,y,20*k,focus<0?cel:ink,2.2,.99,'right');
     line(147,y+30*k,1770,y+30*k,blue,1.6,.59);
     rect(147,y+29*k,123,3,A,.91);
   });
   for(let i=0;i<8;i++){
     const x=i%2?986:142,y=grid.top+step*Math.floor(i/2)+step*.52,w=790;
     const h=step*.84,selected=focus===i,clr=selected?ink:C;
     if(interactive&&i<7)targets.push({i,x,y:y-h/2,w,h,kind:'row'});
     grp(alpha,()=>{
       if(i===7){
         const active=focus>=0;
         const spec=['STRUCTURAL MOUNT','FIELD WINDINGS','DC DISTRIBUTION','SIGNAL ROUTING','OPTICAL RELAY','ROTARY DRIVE','PROTECTIVE RIM'];
         rect(x,y-h/2,w,h,'#082d40',.68);
         corners(x,y-h/2,w,h,16,active?ink:C,.87,1.73);
         if(active){
           txt(fmt(focus+1)+'   '+names[focus],x+32,y-13*k,20*k,W,1.15,.99,'left','hero');
           txt(spec[focus],x+32,y+14*k,15*k,ink,1.25);
           txt(d.session.partTemp[focus].toFixed(1)+' °C',x+w-35,y,27*k,W,1.5,.99,'right','din')
         }else{
           txt(hold?'SELECT A LAYER':'SYSTEM CHECK',x+32,y,18*k,cel,2.4);
           txt(fmt(parts.filter(b=>b.tested).length)+' / 07',x+w-33,y,24*k,W,1.29,.99,'right')
         }
         return
       }
       const p=parts[i],lit=selected?.42:hold?0:pulse(t,p.hit,.14);
       const pinned=i===d?.session?.part;
       if(selected)layerStrip(x,y-h/2,w,h,ink,window.instrumentStyle.reduced||!pinned?0:pulse(d.partAge,.16,.135));
       else rect(x,y-h/2,w,h,'#064771',.15+.36*lit);
       rect(x,y-h/2,5,h,pinned?A:selected?ink:p.tested?'#8debd8':C,.86);
       if(selected)corners(x,y-h/2,w,h,17,ink,.92,1.64);
       txt(fmt(i+1),x+31,y,20*k,pinned?A:clr,1.65);
       txt(names[i],x+117,y,23.7*k,selected?ink:W,1.27,.96,'left','hero');
       for(let j=0;j<10;j++)rect(x+516+j*13,y-7*k,8,14*k,clr,(j+.5)/10<p.gap?.91:.23);
       rect(x+511+130*p.gap,y-9*k,4,18*k,A,.92);
       txt(p.tested?'OK':'—',x+w-34,y,17.5*k,p.tested?'#8debd8':C,1.86,.92,'right');
       if(selected&&!window.instrumentStyle.reduced)glow(x+83+608*(now*.42%1),y+h*.47,45,12,ink,.45)
     })
   }
 }
 function rack(v){
   const k=1.14+.63*s(1880,3380,v.h),top=865+55*s(1880,3050,v.h);
   const cta=540+v.h/2-146*k;
   return {k,top,cta,step:(cta-66*k-top)/4}
 }


 // Keep this control in stage coordinates throughout the camera move.
 function machineButton(){
   const d=window.deck;
   if(!d||d.panel?.film)return;
   const hold=d.hold==='machine',queued=!hold&&d.machineQueued;
   const v=window.R20.view,portrait=v.h>=1880;
   const k=portrait?rack(v).k*1.26:1+Math.min(.42,(v.h-1080)/1000);
   const x=portrait?960:1619-v.x*.79-(k-1)*121;
   const y=portrait?rack(v).cta:930-v.y*.83;
   window.R20.zones.continueMachine=[x-159*k,y-31*k,318*k,62*k];
   local(x,y,()=>window.drawAction(c,{x:-159,y:0,width:318,key:'continueMachine',active:queued||hold,
     label:hold?'CONTINUE':queued?'INSPECT ARMED':'INSPECT',hint:queued?'':'SPACE',mark:hold?'advance':'target'}),0,k)
 }
 // Each projected rim is a conic. Top and bottom retain the horizontal
 // skew, so a highlight and its touch target both follow the orbit.
 function sectionalRim({top,bottom,left,right}){
   const skew=(bottom[0]-top[0])/2,ry=(bottom[1]-top[1])/2;
   const x=(left+right)/2,y=(top[1]+bottom[1])/2,u=Math.sqrt(Math.max(.01,((right-left)/2)**2-skew*skew));
   return {x,y,ry,skew,u}
 }
 function partTargets(targets,faces){
   // Span the visible metal, front to back. A nearer face always owns
   // the overlap. The labels and the keyboard rows take precedence.
   const high=Math.min(...faces.map(r=>r.y-r.ry)),low=Math.max(...faces.map(r=>r.y+r.ry));
   const h=(low-high)/24;
   for(let n=0;n<24;n++){
     const y=high+n*h;
     let stop=1920;
     for(let i=6;i>=0;i--){
       const r=faces[i],k=(y+h*.5-r.y)/r.ry;
       if(abs(k)>1)continue;
       const cx=r.x+r.skew*k,half=r.u*Math.sqrt(1-k*k);
       const x=cx-half-(i>4?19:14),end=Math.min(stop,cx+half+7);
       if(end>x+5)targets.push({i,x,y,w:end-x,h});
       stop=Math.min(stop,x)
     }
   }
 }
 function tracePart(faces,i,ink,now,flash){
   const r=faces[i];
   const pt=(angle,k=1)=>[r.x+k*(r.u*cos(angle)+r.skew*sin(angle)),r.y+k*r.ry*sin(angle)];
   // Clip the luminous traces at the nearer metal. Trace using unscaled
   // screen-space points so stroke width survives a grazing view.
   function arc(a,b,k,col,w,opacity){
     const count=Math.ceil((b-a)*25);
     c.beginPath();
     for(let n=0;n<=count;n++)c[n?'lineTo':'moveTo'](...pt(mix(a,b,n/count),k));
     stroke(col,w,opacity)
   }
   c.save();
   for(let j=i+1;j<faces.length;j++){
     const front=faces[j];
     const v=window.R20.view;
     c.beginPath();c.rect(v.x,v.y,v.w,v.h);
     for(let n=0;n<=120;n++){
       const a=TAU*n/120;
       c[n?'lineTo':'moveTo'](front.x-13+front.u*cos(a)+front.skew*sin(a),front.y+front.ry*sin(a))
     }
     c.closePath();c.clip('evenodd')
   }
   if(window.instrumentStyle.reduced)now=0;
   // Three registration jaws settle onto the same conic as the hit surface.
   for(let j=0;j<3;j++){
     const a=pi+(j-1)*.84,k=1.16+.072*flash;
     path([...pt(a-.042,k+.033),...pt(a,k-.025),...pt(a+.042,k+.033)],ink,2.55,.97);
     arc(a-.127,a+.127,k+.05,ink,1.19,.82)
   }
   arc(0,TAU,.977,ink,13,.12+.24*flash);
   arc(0,TAU,1.012,ink,4,.38);
   arc(0,TAU,1.012,W,1.35,.97);
   arc(0,TAU,1.074,ink,1,.53);
   arc(.51*pi,1.48*pi,.907,ink,2.3,.83);
   for(let m=0;m<80;m++){
     const a=m*TAU/80;
     line(...pt(a,1.076),...pt(a,m%5?1.101:1.15),ink,m%5?.86:1.83,m%5?.5:.97)
   }
   for(let j=0;j<2;j++){
     const a=now*1.19+j*pi;
     arc(a-.72,a,1.054,ink,3,.91);
     arc(a-.23,a,1.054,W,2.1,.98);
     glow(...pt(a,1.054),43,21,ink,.89);disk(...pt(a,1.054),2.6,W);
   }
   c.restore()
 }
 function assembly(points){
   const V=window.R20.view,portrait=V.h>=1880;
   const [dx,dy]=glass(points.pose),vx=114+dx+V.x*.73,vy=dy;
   const {scale:zoom,px,py}=window.R20.optical;
   const d=window.deck,session=d?.session,now=d?.now??t;
   const hold=d?.hold==='machine',interactive=!!d&&!d.panel?.film&&t>=13.2-1e-8&&t<=15.02+1e-8;
   const names=session?.names??['BACKPLANE','STATOR','POWER BUS','WAVEGUIDE','OPTICS','ROTOR','OUTER SHELL'];
   const selected=session?.part??-1,hover=d?.partHover??-1;
   const focus=interactive?(hover>=0?hover:selected):-1;
   const pinned=focus>=0&&focus===selected,ink=pinned?A:C;
   const flash=pinned&&!window.instrumentStyle.reduced?pulse(d.partAge??10,.12,.16):0;
   const targets=[];
   if(d)d.partRects=targets;
   if(interactive&&!portrait)for(let i=0;i<7;i++)targets.push({i,x:vx-8,y:vy+332+i*52,w:356,h:50,kind:'row'});
   const faces=interactive?points.rims.map(sectionalRim):null;
   // Use the same staggered shafts and optical test pulses as machine.js.
   // Test results stay distinct from mechanical travel. A sensor closes
   // within the final 1% of each stroke, including the carrier guide pins.
   const parts=points.map(([x,y],j)=>{
     const hit=13.02+.257*j;
     const travel=ease(12.53+abs(j-3)*.093,13.99+abs(j-3)*.114,t);
     const lock=ease(14.95+.056*j,15.97+.053*j,t);
     return {x,y,hit,gap:travel*(1-lock),tested:t>=hit,seated:lock>=.99}
   });
   if(portrait)verticalRack({d,targets,interactive,parts,names,focus,ink,now,hold});
   const inspected=parts.filter(p=>p.tested).length,seated=parts.filter(p=>p.seated).length;
   const complete=seated===7;
   const q=band(t,12.57,13.4,15.04,15.74);
   grp(q,()=>{
    grp(.94,()=>local(-dx*.53,-dy*.53,()=>{
      if(portrait){
        const cy=V.y+148;
        txt('X – X     /     EXPLODED VIEW',960,cy,23,C,4.2,.94,'center');
        for(let n=-45;n<=45;n++)rect(960+16*n,cy+62,2,n%5?7:18,n%10?blue:W,.44);
        return
      }
      for(let i=-19;i<=19;i++)for(let j=-9;j<=9;j++){
       let u=955+i*43,v=542+j*43;rect(u,v,1.15,1.15,C,.27);
       if(i%4===0&&j%4===0)cross(u,v,3,.23,C)
      }
      for(let i=0;i<112;i++){let x=606+i*10;rect(x,127,1,i%5?6:12,cel,i%5?.36:.73);rect(x,954,1,i%5?6:12,cel,.36*(1-s(14.83,15.25,t)))}
      line(606,124,1727,124,C,1,.4);line(606,970,1728,970,C,1,.36*(1-s(14.83,15.25,t)));
      txt('X – X    /    EXPLODED VIEW',1385,95,12.6,C,2.27,.99,'right');
      if(interactive){
        const hint=pinned?fmt(focus+1)+'  '+names[focus]+'  /  LOCKED':focus>=0?'CLICK TO LOCK':hold?'SELECT A LAYER':d.machineQueued?'INSPECTION ARMED':'CLICK A LAYER TO INSPECT';
        path([606,910,613,917,606,924],A,1.9,.84+.15*cos(now*4));
        txt(hint,630,917,15,pinned?A:W,1.6)
      }else txt('DS – 07     MODULE ASSEMBLY',605,917,12,C,1.9);
      let b=mix(604,1699,unit((t-13.02)/1.542));rect(b,122,28,4,A);glow(b,123,48,5,A,.7);
    }));
    const [u0,v0]=points[0],[u6,v6]=points[6];
    c.save();c.setLineDash([4,8]);line(u0-72,v0-16,u6+78,v6+15,C,1,.35);c.restore();
    if(focus>=0)tracePart(faces,focus,ink,now,flash);
    for(let j=0;j<7;j++){
     const {x,y,hit,tested}=parts[j], sign=j%2===0?-1:1;
     const active=j===focus,act=active?flash:hold?0:pulse(t,hit,.141);
     const a=active?1:out(13.09+.09*j,13.49+.09*j,t);
     let [ox,oy]=sign<0?points.rims[j].top:points.rims[j].bottom;
     // Separate alternating callouts and anchor each to its projected rim.
     const tx=([603,752,916,1085,1223,1328,1660][j]+dx*.43)*zoom+px;
     const ty=portrait?(sign<0?Math.min(oy-122,py+120*zoom):Math.min(665,Math.max(oy+93,py+820*zoom))):
                (sign<0?Math.max(161,Math.min(oy-84,168+j*14)):Math.min(922,Math.max(oy+106,771+j*23)))+dy*.43;
     const mag=portrait?1.56:1,by=ty-sign*18*mag;
     if(interactive)targets.push({i:j,x:tx-68*mag,y:ty-23*mag,w:136*mag,h:46*mag});
     const fade=a*s(13.22,13.74,t)*(1-s(15.03,15.39,t));
     grp(active?1:fade*(focus<0?1:.59),()=>{
       const col=active?ink:tested?cel:blue;
       const lead=[ox,oy,ox,oy+sign*16,tx,by];
       if(active){
         local(tx,ty,()=>{
           rect(-65,-18,130,36,'#051928',.96);
           rect(-65,-18,130,36,ink,.15);
           corners(-65,-18,130,36,8,ink,.95,1.69)
         },0,mag);
         lines(lead,1,ink,6,.21);
         if(!window.instrumentStyle.reduced)lines(lead,(now*1.29)%1,W,1.31,.8);
         disk(ox,oy,3.5,W);glow(ox,oy,35,35,ink,.82)
       }
       lines(lead,a,col,active?2:1.43,.86);
       ring(ox,oy,(active?8:4)+4*act,0,TAU,active?ink:A,1.76,.97);
       line(tx-48,by,tx+48,by,col,active?2.2:1.15,.79);
       rect(tx-49,by-2,98*act,4,A,.89);
       if(portrait){c.save();c.translate(tx,ty);c.scale(mag,mag);c.translate(-tx,-ty)}
       txt('0'+(j+1)+'  '+['BASE','STATOR','BUS','GUIDE','LENS','ROTOR','SHELL'][j],tx,ty,active?17.6:portrait?16:14.1,active?ink:tested?W:cel,1.12,.99,'center');
       if(portrait)c.restore();
       glow(ox,oy,45,45,C,act*.65)
     });
     flare(x,y,act*.34,C,.4)
    }
   });
   // Contact rail. The label, face illumination and projected terminal
   // use the same instant. No indexed lines run through the central lens.
   if(interactive)partTargets(targets,faces);
   const left=Math.min(...points.rims.map(r=>r.left));
   if(portrait){if(interactive)machineButton();return}
   const bus=vx+374;
   grp(band(t,12.76,13.27,15.69,16.16),()=>{
     const y=points.pose.cy;
     line(bus,352+vy,bus,681+vy,blue,1.15,.59);
     const route=[bus,y,left-97,y,left-72,points[0][1],left-14,points[0][1]];
     lines(route,out(12.93,13.54,t),cel,1.35,.78);
     ring(left-14,points[0][1],4,0,TAU,W,1.5,.89);
     disk(bus,y,3.4,W,.83);
     for(let j=0;j<7;j++){
       const m=parts[j],row=357+j*52+vy,wave=hold?0:pulse(t,m.hit,.145);
       if(j===focus){
         line(vx+349,row,bus,row,ink,2.3,.93);
         line(bus,row,bus,y,ink,1.54,.79);
         const k=(now*.91)%1;
         const yy=mix(row,y,k);
         glow(bus,yy,14,36,ink,.64);disk(bus,yy,2.2,W,.93);
         glow(bus,row,21,17,ink,.92);ring(bus,row,5,0,TAU,ink,1.32,.91)
       }
       line(vx+349,row,bus,row,m.tested?C:blue,1.31,.38+.56*wave);
       disk(bus,row,1.91+1.36*wave,m.tested?cel:blue,.75);
       const k=s(m.hit-.15,m.hit+.15,t);
       glow(bus,mix(row,y,k),25,28,A,.83*wave)
     }
   });
   grp(band(t,12.6,13.1,16.16,16.48),()=>local(vx,vy,()=>{
    const mint='#9bfbe7';
    txt('07   /   HARDWARE',0,213,13.8,cel,2.31);
    txt('INSPECTION',0,263,33,W,2.52,1,'left','hero');
    txt(fmt(inspected)+' / 07',340,263,19,inspected===7?mint:cel,1.19,.99,'right');
    line(0,319,345,319,blue,1,.77);rect(0,318,47,3,A,.9);
    txt('CHANNEL',0,301,11.1,P,2);
    txt('TRAVEL',248,301,11.1,P,1.64,.97,'center');
    txt('TEST',339,301,11.1,P,1.64,.97,'right');
    for(let i=0;i<7;i++){
      const y=357+i*52,active=i===focus;
      const {gap,hit,tested,seated}=parts[i],scan=active?flash:hold?0:pulse(t,hit,.174);
      const key=active?ink:seated?mint:C;
      rect(-8,y-22,356,44,'#064771',.14+.43*scan);
      if(active){
        layerStrip(-8,y-22,356,44,ink,flash);
        corners(-8,y-22,356,44,8,ink,.9,1.3)
      }
      rect(-7,y-22,3,44,i===selected?A:active?ink:seated?mint:A,active?1:i===selected?.84:scan+.65*seated);
      txt(fmt(i+1),4,y,14,i===selected?A:key,1.65,.95);txt(names[i],43,y,16.5,active?ink:W,1.32,(active||tested)?.99:.56);
      line(-6,y+26,347,y+26,blue,1,.22);
      for(let j=0;j<11;j++)rect(210+j*6.9,y-5.4,4.2,11,key,(j+.5)/11<gap?.83:.19);
      rect(207+73*gap,y-9,2.4,18,seated?mint:A,.89);
      if(tested)txt('OK',339,y,14,key,2.26,.99,'right');else line(319,y,339,y,P,1,.6)
    }
    // Seven miniature profile gauges read the axial travel, then fold
    // back into a single socket. Counters advance only on contact.
    const g=c.createLinearGradient(-9,713,348,823);
    g.addColorStop(0,'#074f75');g.addColorStop(1,'#062030');
    rect(-8,714,356,124,g,.59);
    line(-8,714,348,714,blue,1,.72);
    corners(-8,714,356,124,11,focus>=0?ink:complete?mint:C,.85);
    if(focus>=0){
      const spec=['STRUCTURAL MOUNT','FIELD WINDINGS','DC DISTRIBUTION','SIGNAL ROUTING','OPTICAL RELAY','ROTARY DRIVE','PROTECTIVE RIM'];
      const temp=session?.partTemp?.[focus];
      txt(fmt(focus+1)+' / '+names[focus],13,739,15.7,ink,1.54);
      txt(Number.isFinite(temp)?temp.toFixed(1)+' °C':'—',12,778,34,W,1.28,.99,'left','din');
      txt(spec[focus],13,813,12.1,cel,1.68);
      line(209,730,209,822,P,1,.38);
      local(278,776,()=>{
        const angle=window.instrumentStyle.reduced?0:now*.57;
        ticks(0,0,42,60,6,cel,.76,0,5,.94);
        ring(0,0,38,0,TAU,ink,1.31,.67);
        for(let j=0;j<7;j++){
          const a=j*TAU/7-pi*.5-TAU/14+.045;
          ring(0,0,32,a,a+TAU/7-.09,j===focus?ink:C,j===focus?6:2,j===focus?1:.47)
        }
        ring(0,0,24,angle,angle+pi*.92,W,1.24,.88);
        glow(0,0,50,50,ink,.29+.58*flash);
        txt(fmt(focus+1),0,1,18,W,1.3,.99,'center','din')
      });
    }else{
      txt(hold?'TESTED':'SEATED',11,742,12.1,cel,2);
      txt(fmt(hold?inspected:seated)+' / 07',11,791,30,(complete||hold)?mint:W,1.44,.99,'left','din');
      line(135,734,135,817,P,1,.32);
      line(149,777,332,777,C,.97,.4);
      for(let i=0;i<7;i++){
        let p=parts[i],xx=241+(i-3)*(3.5+21*p.gap),yy=777;
        c.beginPath();c.ellipse(xx,yy,6+3*p.gap,29+6*cos(i*1.1),0,0,TAU);
        stroke(p.seated?mint:p.tested?cel:blue,1.32,p.seated?.98:.67);
        rect(xx-1,818,2,5,p.seated?mint:A,.9);
      }
      if(hold){
        const u=150+181*((now*.31)%1);
        glow(u,777,37,54,C,.46);line(u,742,u,811,C,1.14,.75)
      }
    }
    line(-8,868,346,868,blue,1,.47);
    txt('LINK BUS',0,901,11.9,P,1.75);
    if(hold){
      const u=92+248*((now*.46)%1);
      for(let i=0;i<56;i++){
        const x=92+248*i/55,peak=.47+.44*sin(i*.32+now*3.1);
        const h=3+36*peak*(.32+random(i)*.45+.21*sin(i*.94-14*now));
        rect(x,910-h,2.2,h,abs(x-u)<12?W:C,.78)
      }
      glow(u,894,51,31,C,.31);line(u,874,u,910,cel,1.18,.81)
    }else spectrum(92,910,248,38,56,.76,C)
   }));
   if(interactive)machineButton();
   flare(960,501,.25*pulse(t,12.82,.125)+.44*pulse(t,16.12,.17),C,1.34);
 }
 function synapse(x,y,a,ready){
  local(x,y,()=>{
    let nodes=[],progress=ready;
    for(let j=0;j<5;j++)line(-93,-56+j*28,95,-56+j*28,blue,.68,.24);
    for(let i=0;i<18;i++){
     let z=i%6,level=Math.floor(i/6),v=1.79*i+t*.42;
     let u=mix(84*cos(v)*(.56+.41*sin(v*1.6)),(z-2.5)*27+7*level,progress),
     h=mix(54*sin(v*2.1),-32+level*36-8*cos(z*1.25),progress);
     let q=nodes[i]=[u,h];
     if(i>0&&z>0)line(...nodes[i-1],u,h,cel,1,.47+.36*progress);
     if(i>=6)line(...nodes[i-6],u,h,C,1,.53);
     if(i>6&&z>1)line(...nodes[i-7],u,h,blue,1,.25+.16*a)
    }
    for(let [i,pt] of nodes.entries()){
      let [x,y]=pt,focus=pulse(window.deck?.panel?.ages[1]??-1,.12+i*.021,.096);
      glow(x,y,19,19,C,.66*focus);disk(x,y,2.5+focus*1.71,i%5?W:A,.98);
      if(i%4===0||focus>.05)ring(x,y,6+focus*4,0,TAU,C,1.06,.7)
    }
    line(-91,72,97,72,blue,1.09,.64);line(-91,72,-91+188*progress,72,cel,2.4,.98);
  })
 }
 function wake(){
  // Refracted wake is emitted once with the first syllable, before the console arrives.
  if(t>14.035&&t<15.77)for(let n=0;n<3;n++){
     let a=unit((t-14.04-.173*n)/1.15);if(!a||a===1)continue;
     grp(Math.pow(1-a,1.55)*s(0,.18,a),()=>local(960,503,()=>{
       c.scale(1,.79+.21*a);
       for(let j=0;j<12;j++){
        let start=j*pi/6,rad=130+520*(1-(1-a)**2)+2*sin(t*3+start*3);
        ring(0,0,rad,start,start+pi*.164,C,j%3?1.1:1.79,.58-.12*n);
        if(j%3===0)ticks(0,0,rad+6,14,6,cel,.63,start,7,1,.42)
       }
     }))
  }
 }
 function controlRoom(){
   const D=window.deck,p=D?.panel;if(!p)return;
   const ft=t, exit=p.exit, dim=p.fade;
   const alpha=band(ft,15.15,16.02,24.18,24.65);
   const [core,mem,mic]=p.heights,[cs,ms,vs]=p.progress;
   const lift=unit(core+mem+mic), hand=D.target;
   const {cool:hi,soft,ok:armed,focus:honey}=window.instrumentStyle;
   const reach=[15.20,15.48,15.78],pivot=[[726,424],[1156,348],[1181,548]];
   const dims=panes.dims,L=panes.layout;
   const {history,bank,bus,mode,enter,sonar,title,caption,step,sonarRise}=L;
   const at=({x,y,k},fn)=>local(x,y,fn,0,k);
   const rowDrop=6*(step-26),still=window.instrumentStyle.reduced;
   const focused=i=>D.manual&&!D.follow&&p.selected===i&&!D.finish;
   const part=D.partHover>=0?D.partHover:D.session.part;
   const locked=part>=0&&part===D.session.part,layerColor=locked?honey:hi;
   if(window.R20){
     Object.assign(window.R20.zones??={},L.zones);
     window.R20.consoleCaption={x:caption.x,y:caption.y,scale:caption.k}
   }
   // The preview cursor and the pulse use the actual point on the plate.
   const filmPoints=[[275,371],[1590,268],[1610,493]];
   if(!L.native)for(let i=0;i<3;i++){
     const [x,y]=dims[i],[u,v]=filmPoints[i];
     filmPoints[i]=panes.items[i].map(u-x,v-y)
   }
   // Motion continues in the instruments and in the particle simulation during a hold.
   t=p.clock;
   function assist(i,top,heading,col){
     const age=p.ages[i],yes=p.progress[i]>.994;
     let status=age<0?'TEST':p.scans[i]<1?D.repeat[i]?'RETEST':'SCAN':['STABLE','LINKED','CLEAR'][i];
     if(D.hover===i&&age>1.95)status='RETEST';
     disk(top-117,26,3.1,yes?armed:honey,.94);
     txt(status,top-37,26,L.tall?15:13.5,yes?armed:col,1.12,.99,'right');
     path([top-26,21,top-21,26,top-26,31],D.hover===i?honey:hi,1.62,1)
   }
   function circuitPath(i){
     const [X,Y]=pivot[i],[,,w,h]=dims[i],sign=i?-1:1;
     const topPair=L.double&&i<2;
     // On a tall screen connect the upper row from below. The central
     // plate feeds the right bus around the title, leaving its type clear.
     const middle=L.tall&&!L.double&&i===1;
     const [e,f]=L.tall&&!topPair
       ?panes.items[i].map(w*(L.double?.68:middle?.85:i?.23:.77),h)
       :panes.items[i].map(i?0:w,h*.5);
     const a=p.heights[i],check=p.progress[i],age=p.ages[i],cue=pulse(age,.3,.156);
     const glowColor=i===1?honey:hi;
     const run=L.native?63:Math.min(152,Math.max(30,abs(X-e)*.24));
     let route=[e,f,e+sign*run,f,X-sign*71,Y,X,Y];
     if(topPair){
       const trunk=i?972:938;
       route=[e,f,trunk,f,trunk,227,X+sign*65,Y,X,Y]
     }else if(L.tall){
       const busX=middle?1302:i?1341:603;
       if(middle)route=[e,f,e,f+18,busX,f+58,busX,Y-77,X,Y];
       else route=[e,f,e,f+48,busX,Y-91,X,Y]
     }
     grp(s(reach[i]-.29,reach[i]+.1,ft)*dim,()=>{
       if(topPair){
         // The two vertical feeds pass behind the title and its meter.
         const v=L.view;
         c.beginPath();c.rect(v.x,v.y,v.w,v.h);
         c.rect(807,title.y-23,306,92);c.clip('evenodd')
       }
       if(focused(i)||D.hover===i){
         const ink=focused(i)?honey:hi;
         path(route,ink,6,.105);path(route,ink,1.85,.88);
         ring(e,f,11,0,TAU,ink,1.8,.95);
         ring(X,Y,16,0,TAU,ink,1.5,.94)
       }else path(route,blue,1.08,.17+a*.32+.12*check);
       c.save();c.setLineDash([3,7]);c.lineDashOffset=-t*22;
       path(route,cel,1.4,.21+.38*a);c.restore();
       if(age>0&&age<.42)lines(route,s(0,.42,age),glowColor,1.9,.96);
       if(age>.37&&age<.80){
         const back=[];
         for(let j=route.length-2;j>=0;j-=2)back.push(route[j],route[j+1]);
         lines(back,s(.37,.8,age),W,1.68,.91)
       }
       const show=Math.max(a,D.hover===i?.72:0,check*.34);
       disk(e,f,3.43,hi);ring(e,f,7,0,TAU,hi,1.19,.59+.34*show);
       grp(show,()=>{
         glow(X,Y,39,31,glowColor,.62);ring(X,Y,9+6*Amp,0,TAU,W,1.3,.87);
         for(let m=0;m<3;m++){
           const q=t*1.04+m*TAU/3;ring(X,Y,19+cue*18,q,q+1.04,C,1.74,.85)
         }
       });
       glow(X,Y,92,38,glowColor,cue*.45)
     })
   }
   function channel(i,label,paint){
     const [,,w,h]=dims[i],{x,y,k}=L.cards[i];
     const a=p.heights[i],active=D.hover===i,age=p.ages[i],reveal=out(reach[i],reach[i]+.475,ft),
       depart=s(.04*i,.34+.04*i,exit),scan=out(0,.68,age),ok=p.progress[i],
       edge=active?honey:a>.5?hi:blue;
     const intensity=.76+.24*a+.099*ok-.085*(lift-a)+(active?.3:0);
     // A recessed bracket under each optical plate stays in the housing
     // as the card tips toward the operator.
     grp(.76*reveal*(1-depart),()=>local(x+(i?6:-6)-D.px*8,y+9-D.py*7,()=>{
       const rim=[6,20,24,2,w-14,2,w,16,w,h-18,w-16,h-2,20,h-2,6,h-16,6,20];
       path(rim,'#031828',1,.25+.38*a,true);
       path(rim,blue,1,.35+.26*a);
       path([w*.26,h-2,w*.62,h-2,w*.62+7,h-9],active?honey:hi,1.34,.55+.31*a);
       for(let j=0;j<12;j++)rect((i?14:306)+j*6.5,h-7,2.4,4.3,cel,.43+.45*a)
     },0,k));
     const base=c;c=panes.items[i].ctx;
     grp(reveal*(1-depart)*intensity,()=>local(0,0,()=>{
       c.save();c.beginPath();c.rect(i?0:w*(1-reveal),-5,w*reveal+8,h+16);c.clip();
       const shell=[0,16,16,0,w-47,0,w-41,5,w-9,5,w,14,w,h-14,w-14,h,27,h,21,h-5,0,h-5,0,16];
       const g=c.createLinearGradient(0,0,w*.86,h);
       g.addColorStop(0,'#174768');g.addColorStop(.41,'#082136');g.addColorStop(.76,'#0c3046');g.addColorStop(1,'#155676');
       path(shell,'#020d19',1,.98,true);path(shell,g,1,.225+.52*a+.07*ok+(active?.094:0),true);
       const mirror=c.createLinearGradient(-40+a*135,0,w*.73+a*135,h*.51);
       mirror.addColorStop(0,'#80cdff00');mirror.addColorStop(.28,'#8ee1ff07');
       mirror.addColorStop(.46,'#b7edff24');mirror.addColorStop(.468,'#87dfff09');
       mirror.addColorStop(.58,'#bef7ff08');mirror.addColorStop(.61,'#64c7f000');
       path(shell,mirror,1,.52+.45*a,true);
       path(shell,edge,1.09,.54+.33*a);
       if(focused(i)||active){
         const rim=focused(i)?honey:hi;
         const lock=still?0:pulse(age,.18,.15);
         path(shell,rim,5.5,.11+.12*lock);
         path(shell,rim,1.8,.93);
         line(16,47,16+(w-32)*(focused(i)?p.scans[i]:.19),47,rim,2,.94);
         glow(w*.53,0,213,42,rim,.24+.26*lock)
       }
       line(13,h-6,w*.5,h-6,hi,.97,.09+.16*a);
       line(5,22,5,h-17,cel,.96,.16+.13*a);
       line(17,0,70+116*a,0,active?honey:hi,2.1,.92);
       line(w-36,h,w-14,h,edge,2.3,.73);
       rect(18,18,3.5,15,active||a>.62?honey:hi);
       txt('0'+(i+1),33,26,15.8,cel,1.2);line(67,18,67,33,cel,1,.57);
       txt(label,82,26,L.tall?18.4:16.7,W,L.tall?1:1.55,1,'left','hero');assist(i,w,label,hi);
       line(16,47,w-15,47,blue,1,.48);
       grp(.095+.13*a,()=>{
         for(let j=1;j<=42;j++)for(let l=1;l<(h-53)/12;l++)rect(7+j*9,48+l*12,1,1,C)
       });
       paint(w,h);
       if(age>=0&&age<.66){
         let q=18+scan*(w-36);glow(q,h/2,44,h,hi,.34*(1-s(.4,.68,age)));
         line(q,49,q,h-8,W,1.63,.92*(1-s(.4,.63,age)));
         const pt=p.film?filmPoints[i]:D.manual&&D.press?D.press:[x+w*k*.5,y+h*k*.5];
         if(p.selected===i){
           let [u,v]=panes.items[i].unproject(pt);
           if(!L.native&&(u<0||v<0||u>w||v>h)){u=w*.5;v=h*.5}
           ring(u,v,7+68*scan,0,TAU,W,1.75,(1-s(.09,.62,age))*.92)
         }
       }
       glow(w*reveal,h*.5,22,h,hi,.53*(1-s(.68,1,reveal)));
       c.restore();
       if(active||focused(i))corners(-6,-6,w+12,h+12,18,focused(i)?honey:hi,.93,1.95)
     }));
      c=base;
   }
   const r=D.session,n=r.passed.filter(Boolean).length;
   const track=r.echo, pinging=D.sonarAge, hotRadar=hand==='sonar';
   // Far: thermal traces drift behind the glass. Near: only a fraction of
   // the helmet reticle is in view, moving in the opposite direction.
   grp(alpha*(.79-.2*lift),()=>local(-D.px*14,-D.py*8,()=>{
     at(history,()=>{
       txt('THERMAL HISTORY',0,0,13,cel,1.92);
       txt('°C',378,0,13,honey,1.4,.98,'right');line(0,17,380,17,C,1,.55);
       for(let j=0;j<3;j++){
         const y=36+L.historyPitch*j,ink=j===0?honey:hi;
         txt(['PWR','STA','BPL'][j],0,y,12.8,cel,1.7);
         line(56,y,304,y,blue,.89,.32);
         plot(56,y,248,1,u=>-2*sin(19*u+t+j)+1.5*sin(u*37+t*1.37)-7*(.6+.4*sin(81*u+t))*pulse(u,.24+j*.247,.069),ink,1.12,.79,96);
         disk(304,y,2.32,ink,.9);txt(r.heat[j].toFixed(1),380,y,13.7,ink,1.27,.98,'right')
       }
     })
   }));
   grp(alpha*(.77-.25*lift),()=>{
     for(let k of [-1,1])local(960+k*(430+L.view.w*.5)+31*D.px,534+22*D.py,()=>{
       const a=k>0?pi:0;
       ring(0,0,457,a-.43,a+.43,blue,1.18,.35);
       ring(0,0,468,a-.39,a+.39,blue,3.25,.19);
       ticks(0,0,469,75,17,cel,.76,a-.42,6,1,.84);
       const q=a+.27*sin(t*.86);
       ring(0,0,463,q-.076,q+.076,honey,2.1,.87)
     })
   });
   // Mid depth: a reduced seven-layer assembly shares the original selection.
   grp(alpha*(part>=0?1:.87-.12*lift),()=>at(bank,()=>{
     const flash=still||!locked?0:pulse(D.partAge,.16,.15);
     txt('OPTICAL ARRAY',0,0,L.tall?16.8:14.4,part>=0?W:cel,1.69);
     txt(part>=0?'L0'+(part+1)+'  /  '+(locked?'LOCKED':'PREVIEW'):'SELECT LAYER',389,0,L.tall?15.7:13.65,part>=0?layerColor:honey,1.12,.99,'right');
     line(0,18,390,18,C,1,.52);rect(0,17,54,3,cel,.73);
     const bx=89+10*D.px,by=122+rowDrop*.5+5*D.py;
     const ry=.39+.055*D.px,tilt=-.28+.11*D.py;
     local(bx,by,()=>{
       local(0,0,()=>{
         for(let k of [-1,0,1])line(-97,k*64,97,k*47,blue,.96,.45);
         for(let j=0;j<7;j++){
           const u=22*(j-3),radius=66-j*3.35,sel=j===part;
           const ink=sel?layerColor:j===r.part?honey:cel;
           if(sel){glow(u,0,52,115,ink,.74);glow(u,0,17,90,W,flash)}
           for(let k=0;k<3;k++){
             c.beginPath();c.ellipse(u,0,ry*(radius-k*4),radius-k*4,0,0,TAU);
             stroke(ink,sel&&k===0?2.3:1,sel?.98:k===0?.59:.34)
           }
           for(let k=0;k<48;k++){
             const a=k*TAU/48+(j%2?1:-1)*t*(.23+.087*j);
             line(u+ry*cos(a)*radius,sin(a)*radius,u+ry*cos(a)*(radius-9),sin(a)*(radius-9),ink,sel?1.88:1,k%4?.33:.91)
           }
           if(sel){
             c.beginPath();c.ellipse(u,0,ry*radius,radius,0,0,TAU);
             stroke(ink,6,.19);stroke(ink,2.43,.99)
           }
         }
       },tilt);
     });
     // The leader starts on the projected layer, ending at the same row
     // across all aspect ratios. A pin remains visible during another preview.
     if(part>=0){
       const u=22*(part-3),v=(part<3?-1:1)*(66-part*3.35);
       const x=bx+u*cos(tilt)-v*sin(tilt),y=by+u*sin(tilt)+v*cos(tilt);
       const target=47+step*part;
       const route=[x,y,x+9,y+Math.sign(v)*9,178,target,194,target];
       path(route,'#010e16',4,.89);path(route,layerColor,1.75,.95);
       if(locked&&!still&&D.partAge<.45)lines(route,s(0,.45,D.partAge),W,1.52,.94);
       disk(x,y,4.32,layerColor);disk(x,y,2,W);glow(x,y,26,26,layerColor,.5+flash*.47)
     }
     for(let j=0;j<7;j++){
       const y=47+step*j,sel=j===part,ink=sel?layerColor:j===r.part?honey:cel;
       const type=L.tall?1.10:1,span=Math.min(23,step/2);
       if(sel)layerStrip(194,y-span+1,200,2*span-2,ink,flash);
       if(j===r.part)rect(393,y-6,3,12,honey);
       txt('0'+(j+1),201,y,13.1*type,ink,.51,.98);
       txt(r.names[j],225,y,13.8*type,sel?W:cel,.35,.99,'left','hero');
       txt(r.partTemp[j].toFixed(1)+'°',388,y,13.5*type,ink,.47,.99,'right')
     }
     line(0,229+rowDrop,390,229+rowDrop,C,.95,.5);
     const checks=r.checked.filter(Boolean).length;
     txt(checks?'DEVICES  /  '+fmt(checks)+' VERIFIED':r.found?'DEVICES  /  04 FOUND':'DEVICES  /  STANDBY',0,255+rowDrop,12.6,cel,1.34);
     for(let j=0;j<4;j++)rect(244+j*38,252+rowDrop,31,4,r.checked[j]?armed:blue,r.checked[j]?1:.34);
   }));
   // A low angled scan disc has a second rim, raised echo stems and an
   // independently clocked sweep. Each tap selects a different echo.
   grp(alpha*(hotRadar?1:.87-.14*lift),()=>at(sonar,()=>{
     const ping=s(0,.96,pinging),focus=pulse(pinging,.26,.28),ink=hotRadar?honey:hi;
     txt('LOCAL SONAR',0,0,13.5,cel,2.1);txt(track<0?'PING  +':'TRACK  /  '+['CORE','MEMORY','VOICE'][track],390,0,13,honey,1.67,.99,'right');
     line(0,17,390,17,ink,1,hotRadar?1:.57);
     const k=.359+.046*D.py+sonarRise/190,cx=194+10*D.px,cy=124+D.py*6+sonarRise;
     local(cx,cy,()=>{
       function ellipse(z,r,color,w,op,a=0,b=TAU){c.beginPath();c.ellipse(0,z,r,r*k,0,a,b);stroke(color,w,op)}
       glow(0,0,201,89,blue,.18+.19*focus);
       for(let j=1;j<=4;j++)ellipse(0,j*43,j===4?ink:blue,j===4?1.54:1,.55);
       ellipse(12,172,blue,1.03,.57);ellipse(14,173,hi,2,.53,.45,2.35);
       for(let j=0;j<96;j++){
         const a=j/96*TAU,x=cos(a),y=sin(a)*k,m=j%8?176:185;
         line(x*167,y*167,x*m,y*m,ink,1.2,j%8?.5:.96);
         if(!(j%8)){line(0,0,x*165,y*165,blue,.94,.37);line(x*172,y*172,x*172,12+y*172,cel,1.15,.74)}
       }
       const sweep=t*1.75;
       for(let j=0;j<41;j++){
         const a=sweep-j*.012;
         line(0,0,cos(a)*171,sin(a)*171*k,hi,2,j===0?.89:.15*(1-j/41))
       }
       if(ping<1)ellipse(-6*ping,178*ping,honey,2.14,1-ping);
       const echoes=[[-.69,.72,31],[.9,.65,23],[3.12,.64,34]];
       echoes.forEach(([a,v,h],j)=>{
         const selected=j===track,x=cos(a)*v*172,y=sin(a)*v*172*k;
         const z=h+(selected?13+focus*10:0),col=selected?honey:hi;
         line(x,y,x,y-z,col,1.25,selected?1:.75);
         disk(x,y,2.16,col);disk(x,y-z,selected?4:2.95,col);
         glow(x,y-z,24,22,col,selected?.98:.58);
         if(selected)ring(x,y-z,9+focus*10,0,TAU,col,1.38,.86);
         txt(['PWR','MEM','VOX'][j],x+12,y-z-4,11.3,col,1,.9)
       });
       ring(0,0,5.3,0,TAU,W,1.38);disk(0,0,2.4,honey)
     });
     if(hotRadar)corners(-7,-17,406,235+2*sonarRise,15,honey,.95,1.59)
   }));

   grp(alpha,()=>{
     at(bus,()=>{
       txt('BUS',0,4,12.6,soft,2.1);txt(fmt(n)+' / 03',377,4,14.1,n===3?armed:honey,1.55,.95,'right');
       for(let j=0;j<3;j++){
         const u=j*132;
         rect(u,28,112,2.6,blue,.31);rect(u,28,112*p.progress[j],2.6,armed,.95);
         txt(['CORE','MEMORY','VOICE'][j],u,53,12.8,p.progress[j]>.97?armed:cel,2,.86);
         if(p.progress[j]>.99)path([u+91,53,u+96,58,u+105,48],armed,1.7)
       }
     });
     for(let k=0;k<2;k++)local(960+7*D.px,500+D.py*5,()=>{
       const r=338+Amp*5+4*sin(t*1.34);
       ring(0,0,r,-.61,.61,C,1.14,.44);ring(0,0,r+11,-.17,.17,blue,2.45,.71);
       ticks(0,0,r+15,49,12,C,.83,-.59,6,1.12,1.18);
       line(r-14,0,r+32,0,blue,1,.86);cross(r,0,5,.93,cel);
       const a=.38*sin(t*1.21+k*.2);
       ring(0,0,r+32,a-.042,a+.042,honey,2.26,.95);
       for(let j=0;j<6;j++)ring(0,0,r+38,.66+j*.086,.72+j*.086,cel,1.2,.38)
     },pi*k);
     at(title,()=>{
       txt('DEEPSEEK',0,0,16.5,W,5.2,.98,'center','hero');
       line(-233,0,-139,0,blue,1,.76);line(139,0,233,0,blue,1,.76);
       for(let j=0;j<17;j++)rect(-56+j*7,30,2.46,4+15*(.15+Amp*.85)*(.36+.64*cos(j*1.78+t*12)**2),W,.43+Amp*.53)
     })
   });
   for(let j=0;j<3;j++)circuitPath(j);
   channel(0,'POWER CORE',(w,h)=>{
     local(105,129,()=>{
       ring(0,0,65,0,TAU,C,1.1,.55);ticks(0,0,69,84,7,cel,.89,t*.17,7,1.04);
       for(let j=0;j<3;j++){
         c.beginPath();
         for(let i=0;i<=144;i++){
           const z=i/144*TAU,dr=10*(1-cs)*sin(5*z+t*6+j*1.7)*cos(2*z+t)+1.5*Amp*sin(z*25),r=31+10*j+dr;
           c[i?'lineTo':'moveTo'](...pt(r,z))
         }stroke(j?C:W,j===2?1.96:1.15,.93)
       }
       ring(0,0,60,-pi/2,-pi/2+TAU*cs,honey,2.33,.97);
       whale(0,0,33,hi,.94);glow(0,0,39,38,blue,.5)
     });
     rows(202,80,176,[['Channel',fmt(7*cs)+' / 07'],['Drive',cs>.99?'LOCKED':cs>0?'SYNC':'CHECK'],['Output',cs>.99?'STABLE':'STANDBY']],35);
     for(let j=0;j<22;j++){
       const r=7+cs*(13+4*sin(t*3.+j*.6));rect(202+8*j,196-r,5.4,r,j>18?honey:C,j<cs*22?.97:.36)
     }
   });
   channel(1,'MEMORY INDEX',()=>{
     synapse(114,132,mem,ms);
     rows(229,78,156,[['Cache','L2'],['Nodes',fmt(18*ms)+' / 18'],['Index',ms>.98?'LINKED':'LOCAL'],['Link',ms>.98?'ONLINE':'IDLE']],36);
     for(let i=0;i<18;i++)rect(229+8.7*i,209,6.1,3.1,C,i<ms*18?.97:.27)
   });
   channel(2,'VOICE LINK',()=>{
     const tx=p.talking>=0&&p.lineTime>=0,level=tx?Amp:0;
     divided(21,60,366,65,15,4,.189);
     for(let j=0;j<119;j++){
       const k=j/118,v=tx?voice[Math.max(0,Math.floor(p.trace*60-k*13))]||0:0;
       const amp=tx?(.016+.96*v)*(.60+.40*cos(k*58+t*8))*31:0;
       rect(21+k*365,92-amp,1.96,amp*2,j%7?hi:W,.61+.37*mic)
     }
     line(20,92,385,92,W,1,.51);txt('48 kHz',266,26,11.6,cel,.71,.94,'right');
     txt(tx?'SPEAKING':vs>.99?'ONLINE':'STANDBY',20,152,13.6,tx?W:cel,1.74,.99);
     disk(134,152,3.37,tx?honey:blue);glow(134,152,20,17,C,.42);
     for(let j=0;j<15;j++)rect(171+6*j,149,3.4,7,j>11?honey:hi,j<15*level?.96:.23);
     txt(fmt(100*level)+' %',383,152,13.6,W,1.43,.97,'right')
   });
   grp(s(15.4,15.93,ft)*dim,()=>{
     const manual=D.manual&&!D.follow;
     at(mode,()=>window.drawAction(c,{x:0,y:0,width:389,key:'mode',center:true,active:manual,
       label:manual?n===3?'PLAY FINALE':'RESUME AUTO':'TAKE CONTROL',hint:manual?'MANUAL':'AUTO',mark:manual?'advance':'hold'}));
     // The workspace control uses the open rings and hairlines of the main dial.
     // The arc indexes turn inwards on approach. The copper index closes the circuit.
     const approach=p.film?s(23.80,24.09,ft):D.gate;
     const release=s(0,.31,exit),pull=approach*(1-release),flash=pulse(exit,.071,.077);
     const a=1+.03*cos(t*2.3),ink=pull>.57||flash>.34?honey:hi;
     const press=(D.feel.enter?.down||0);
     at(enter,()=>{
       glow(0,0,208,41,blue,.11+.13*pull);
       const cuts=[[-1,'ENTER'],[1,'WORKSPACE']];
       for(const [side,word] of cuts){
         const x=side*(53+pull*5-14*release);
         txt(word,x,1,16.3,flash>.52?honey:W,side<0?6.2:1.86,.96,side<0?'right':'left','hero');
         const end=side*(183+8*pull-16*release),start=side*(54+pull*5);
         const y=23-3*release;
         const g=c.createLinearGradient(start,0,end,0);g.addColorStop(0,ink+'d0');g.addColorStop(1,blue+'06');
         line(start,y,end,y,g,1.03,.78);
         const s1=side*(55+106*pull);line(start,y,s1,y,honey,1.45,pull);
         line(side*33,0,side*40,0,ink,1.1,.69);
         for(let j=0;j<3;j++)rect(side*(184+j*6)+pull*side*4,-(j===0?5:2.5),1.32,j===0?10:5,cel,(.52-.14*j)*(.73+.25*pull))
       }
       const r=25.5+pull*2.25-7*release-1.35*press;
       glow(0,0,55+31*pull,55+23*pull,ink,.26+.32*pull+.38*flash);
       disk(0,0,r-2,'#03101a',.81);ring(0,0,r-4,0,TAU,blue,1,.31);
       for(let j=0;j<2;j++){
         const mid=pi*j-pi*.5;
         ring(0,0,r+4,mid-1.02-.16*pull,mid+1.02+.16*pull,blue,1.12,.59);
         ticks(0,0,r+6,15,4,cel,.85,mid-.77,7,.94,1.65);
         const shift=.14*sin(t*.92)+.43*pull;
         ring(0,0,r,mid-1.38+shift,mid+1.38+shift,ink,1.64,.91);
         ring(0,0,r,mid-.25+shift,mid+.25+shift,W,1.74,.98)
       }
       const phase=-pi/2+.16*sin(t*1.37)+pi*.5*pull;
       ring(0,0,r+4,phase-.24,phase+.24,honey,2.47);
       glow(...pt(r+4,phase),15,15,honey,.73);
       const x=2*pull+5*release;
       line(x-10,0,x+10,0,W,2.05);path([x+2,-8.4,x+10.5,0,x+2,8.4],W,2.05,.99);
       ring(0,0,(r+7)*a,-pi*.5-1.45*pull,-pi*.5+1.45*pull,honey,1.6,pull);
       if(pull>.01)ring(0,0,(r+7)*a,pi*.5-1.45*pull,pi*.5+1.45*pull,honey,1.6,pull)
     });

     if(p.talking<0&&exit<0){
       const checking=p.selected>=0&&p.scans[p.selected]<1;
       let msg=checking?'VERIFYING '+['POWER CORE','MEMORY INDEX','VOICE LINK'][p.selected]:hand==='orbit'?'DRAG TO ROTATE':hotRadar?'PING NEXT SIGNAL':D.hover>=0?(r.passed[D.hover]?'RETEST ':'TEST ')+['POWER CORE','MEMORY INDEX','VOICE LINK'][D.hover]:n===3?'ALL SYSTEMS ONLINE':D.manual&&!D.follow?'SELECT AN INSTRUMENT':'CLICK ANY INSTRUMENT';
       const showLayer=!checking&&part>=0&&(D.partHover>=0||(locked&&D.partAge<1.48));
       if(showLayer)msg=fmt(part+1)+' '+r.names[part]+'  /  '+(locked?'LOCKED':'CLICK TO LOCK');
       at(caption,()=>txt(msg,0,4,L.tall?18.6:15.2,showLayer?layerColor:cel,2.16,.99,'center'))
     }
   });
   if(exit>=0&&exit<.57){
     const k=out(0,.56,exit);
     at(enter,()=>{
       ring(0,0,25+67*k,0,TAU,C,1.47,1-k);ring(0,0,24+33*k,0,TAU,honey,1.9,(1-k)*.96)
     });
     lines([enter.x,enter.y-31*enter.k,enter.x,enter.y-52*enter.k,1094,814,1094,759],k,C,1.5,1-k)
   }
   if(p.film){
     const track=[[15.77,680,716],[16.54,275,371],[18.03,283,369],[19.17,1590,268],[20.76,1583,264],[21.29,1610,493],[23.14,1604,490],[24.16,963,945],[24.45,963,946]];
     if(!L.native)for(let j=1;j<track.length;j++){
       const point=j<7?filmPoints[(j-1)>>1]:[enter.x,enter.y];
       track[j][1]=point[0];track[j][2]=point[1]
     }
     for(let j=1;j<track.length;j++){
       const [a,x,y]=track[j-1],[b,X,Y]=track[j];if(ft<a||ft>b)continue;
       const u=ease(a,b,ft);
       cursor(mix(x,X,u)+23*sin(u*pi),mix(y,Y,u)-sin(pi*u)*(j===3?133:19),band(ft,15.8,16.1,24.14,24.39),Math.max(pulse(exit,0,.114),...p.ages.map(z=>pulse(z,0,.115))));
       break;
     }
   }
   t=ft
 }

 const words=[
 [5.55,7.51,'Bringing systems online.'],
 [12.62,13.53,'Hey, DeepSeek.'],
 [14.04,14.92,"I’m here."],
 [16.95,17.96,'Core stable.'],
 [19.58,20.81,'Memory connected.'],
 [21.70,22.96,'Voice link clear.'],
 [24.32,25.95,'Opening your workspace.']
 ];
 function caption(){
   if(window.abyssDaily)return;
  const p=window.deck?.panel;
  for(let j=0;j<words.length;j++){
    const [a,b,en]=words[j];
    if(j>=3&&p?.talking!==j-3)continue;
    let k=band(j>=3?a+p.lineTime:t,a-.1,a+.084,b+.095,b+.265);
    grp(k,()=>{
      let y=a>=16?844:941;if(a===12.62)y=958;if(a>23)y=836+61*s(.31,.75,p.exit);if(a===14.04)y=914;
      const V=window.R20.view;
      if(a>=16&&a<=23&&window.R20.consoleCaption){
        const label=window.R20.consoleCaption;c.translate(label.x,label.y);c.scale(label.scale,label.scale);c.translate(-960,-856)
      }else if(a<16&&V.h>1080){y-=(V.h>=1880&&a>=12.62?-.21:.68)*V.y}
      glow(960,y+15,381,79,'#010710',1);
      c.shadowColor='#010305';c.shadowBlur=8;
      txt(en,960,y+12+7*(1-k),23.4,'#e3f5ff',1.02,.98,'center','lite')
    })
  }
 }
 function dust(){
  const a=.36*band(t,0,.61,3.75,4.88)+.45*band(t,5.94,8.5,24.1,25.8);
  const V=window.R20.view;
   for(let i=0;i<Math.min(612,185*V.w*V.h/(1920*1080));i++){
    let d=random(i+.42),v=random(i+.54),x=V.x+(V.w-10)*v+20*sin(i+t*d),height=V.h+60,y=V.y+(height*random(i+.19)-t*(11*d+1.7)+height)%height;
    rect(x,y,1.4*d+.52,1.4*d+.52,i%7?W:A,a*(.29+.71*sin(t*1.24+i)**2))
  }
 }
 function last(){
    const compact=ease(30.48,31.92,t),x=mix(960,984,compact),y=mix(501,460,compact);
    arrive(t-4);
    const place=s(30.08,30.46,t);
    glow(x,y,251-157*compact,175-135*compact,C,.12*band(t,29.78,30.24,30.63,31.41));
    whale(x,y,mix(402,52,compact),'#e2f6ff',place);
 }
 return (time,x,y,f,points,amp)=>{
   t=time;Amp=amp;
   window.R20.clear(c);
   if(t<5.78)boot(x,y,f);
   if(t<26)dust();
   t=engineClock(time);if(t>=5.5&&t<9.61)panelPhase(points);
   if(t>=8.9&&t<12.5)optics(points);

   if(t>=12.5&&t<16.49&&points)assembly(points);
   if(time>=3.56&&t<13.2)machineButton();
   t=time;if(t>=5.5&&t<24.8)timeline();if(t>=14&&t<15.77)wake();if(t>=14.88&&t<24.82)controlRoom();
   if(t>=28.16)last();
   caption();
 }
}
