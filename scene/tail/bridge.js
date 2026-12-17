// A continuous projection of the two lower instruments. No full-frame fill here.
// Their settled silhouettes remain on the empty workspace as faint watermarks.
import {s,ease,mix,random,pi,TAU,cos,sin} from './util.js';

export function bridge(c){
 const C='#65dff9',P='#a4e6ff',W='#e4f7ff',B='#459dcf',A='#ffba6a';
 let t,deploy,settle,detail,scan,session,selected;
 const phase=j=>s(24.63+j*.218,24.96+j*.218,t);
 const tint=(p,q,r)=>mix(mix(p,q,deploy),r,settle);
 function group(alpha,draw,x=0,y=0,angle=0){
   if(alpha<.0005)return;
   c.save();c.globalAlpha*=Math.min(alpha,1);
   c.translate(x,y);if(angle)c.rotate(angle);draw();c.restore()
 }
 function stroke(col,w,a){
   const g=c.globalAlpha;c.globalAlpha*=a;c.lineWidth=w;c.strokeStyle=col;c.stroke();c.globalAlpha=g
 }
 function run(p,col=C,w=1,a=1){
   c.beginPath();c.moveTo(p[0],p[1]);
   for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
   stroke(col,w,a)
 }
 const line=(x,y,X,Y,col,w,a)=>run([x,y,X,Y],col,w,a);
 function spot(x,y,r,col=W,a=1){
   const g=c.globalAlpha;c.globalAlpha*=a;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.globalAlpha=g
 }
 function ellipse(x,y,r,ratio=1,u=0,v=TAU,col=C,w=1,a=1){
   if(v-u<.0001)return;
   c.beginPath();c.ellipse(x,y,r,r*ratio,0,u,v);stroke(col,w,a)
 }
 function light(x,y,w,h,col,a){
   group(a,()=>{
     c.scale(w,h);const g=c.createRadialGradient(0,0,0,0,0,1);
     g.addColorStop(0,col+'ff');g.addColorStop(.29,col+'67');g.addColorStop(.63,col+'1e');g.addColorStop(1,col+'00');
     c.fillStyle=g;c.fillRect(-1,-1,2,2)
   },x,y)
 }
 function label(str,x,y,size=12,col=P,a=.91,align='left',ls=1.42){
   const g=c.globalAlpha;c.globalAlpha*=a;c.textBaseline='middle';c.textAlign=align;
   c.font='500 '+size+'px Menlo, monospace';c.letterSpacing=ls+'px';
   c.fillStyle=col;c.fillText(str,x,y);c.globalAlpha=g
 }
 function plus(x,y,h=5,col=W,a=.8){
   line(x-h,y,x+h,y,col,1.2,a);line(x,y-h,x,y+h,col,1.2,a)
 }
 function trace(points,q,col=C,w=1,alpha=1){
   if(q<=0)return;
   let len=0,segments=[];
   for(let i=2;i<points.length;i+=2){
     const d=Math.hypot(points[i]-points[i-2],points[i+1]-points[i-1]);
     len+=d;segments.push(d)
   }
   let x=points[0],y=points[1],rem=len*q;c.beginPath();c.moveTo(x,y);
   for(let i=0;i<segments.length;i++){
     const v=Math.min(rem/segments[i],1);
     x=mix(x,points[2*i+2],v);y=mix(y,points[2*i+3],v);c.lineTo(x,y);
     rem-=segments[i];if(rem<=0)break
   }
   stroke(col,w,alpha);spot(x,y,2.2,W,.98);
   if(q<1)light(x,y,56,11,C,.68)
 }

 // Foreshortened optical rings turn edge-on, separate, then close again behind the sidebar.
 function optics(){
   const close=ease(26.27,27.23,t);
   const x=mix(mix(290,342,deploy),539,close),y=tint(688,442,505);
   const slide=s(24.48,25.63,t),width=mix(mix(24,50,deploy),34,close);
   const angle=tint(-.28,-.39+.11*sin((t-25.43)*1.92),-.28);
   group(1,()=>{
     const rad=tint(70,132,95),frac=.39+.032*sin(.7*t)+.059*deploy-.114*settle;
     light(0,0,349,226,'#096293',.46*detail);
     light(0,0,315,39,C,.31*detail);
     const sweep=(t-24.795)/.218;
     const rings=Array.from({length:7},(_,j)=>{
       const r=rad*(1-.055*j)+deploy*([0,8,-16,7,-9,6,16][j]);
       const focal=1+(j-3)*.028*detail;
       const center=width*(j-3)*focal;
       return {x:center,r,hit:Math.max(Math.exp(-((sweep-j)**2)*2.7),selected===j?.83:0)}
     });
     for(let k=-1;k<2;k++){
       line(-width*3.7,k*rad,width*3.7,k*.67*rad,k===0?W:C,.9,k===0?.85:.33)
     }
     for(let i=0;i<12;i++){
       let a=TAU*i/12+.18*t;
       const p=rings.map(({x,r})=>[x+frac*r*cos(a),r*sin(a)]).flat();
       run(p,B,.84,(i%3?.25:.46)*detail)
     }
     // Back-to-front ordering and gradient glass prevent the projected rims merging.
     for(let j=0;j<7;j++){
       const {x:u,r,hit}=rings[j],f=frac+.022*detail*(j-3),v=r*f,k=j===selected?A:P;
       const theta=t*(.19+.046*j),power=(.3+.7*hit)*detail;
       if(j===0||j===6)line(u,-rad-17,u,rad+14,P,.8,.57);
       group(detail,()=>{
          const fill=c.createLinearGradient(u-v,0,u+v,0);
          fill.addColorStop(0,'#2190c27b');fill.addColorStop(.26,'#041429ad');fill.addColorStop(.71,'#07152898');fill.addColorStop(1,'#50d0f075');
          c.beginPath();c.ellipse(u,0,v,r,0,0,TAU);
          c.ellipse(u,0,.61*v,.61*r,0,0,TAU,true);c.fillStyle=fill;c.fill('evenodd');
          ellipse(u-6,0,v,1/f,.5*pi,1.5*pi,B,1.32,.64);
          ellipse(u,0,v*.61,1/f,0,TAU,C,1,.69);
          ellipse(u,0,v*.58,1/f,theta,theta+3.1,W,2,.78);
          for(let i=0;i<6;i++){
            const a=i*TAU/6+theta;
            ellipse(u,0,v*.84,1/f,a+.12,a+.73,i===0?A:k,2.9,.7);
            line(u+v*.61*cos(a),r*.61*sin(a),u+v*.83*cos(a),r*.83*sin(a),k,1,.78);
            spot(u+v*.85*cos(a),r*.85*sin(a),1.65,W,.84)
          }
       });
       for(let n=0;n<3;n++){
         const rr=v*(1-n*.07);
         ellipse(u,0,rr,r*(1-.052*n)/rr,0,TAU,n===1?k:C,n===1?1.55:1,n===1?.93:.51)
       }
       for(let set=0;set<2;set++){
         c.beginPath();
         for(let m=0;m<54;m++){
           if((m%5===0)!==!!set)continue;
           const a=m/54*TAU+theta,n=set?.86:.93;
           c.moveTo(u+v*cos(a),r*sin(a));c.lineTo(u+v*cos(a)*n,r*sin(a)*n)
         }
         stroke(k,set?1.6:1,set?.94:.52)
       }
       group(power,()=>{
         ellipse(u,0,v,1/f,0,TAU,W,1.85,.93);
         light(u,0,v*2.1,r*1.32,j===selected?A:C,.37);
         light(u,-r,33,19,W,.92);light(u,r,38,27,W,.68);
         spot(u,r,2.5,W,.92)
       });
       group(detail*(1-s(26.33,26.83,t)),()=>{
         const off=-rad-40-r*.03;
         line(u,-r-4,u,off+11,k,.92,.7);
         label('0'+(j+1),u,off,10.7,j===selected?A:W,.93,'center',.5)
       })
     }
     plus(0,0,6,W,.81);
     const w=width*3.85;
     group(detail,()=>{
       trace([-w,rad+36,w,rad+36],slide,B,.98,.8);
       for(const {x:u,hit} of rings){
         line(u,rad+29,u,rad+43,P,1.45,.8);
         spot(u,rad+36,2+hit*1.9,hit>.33?W:C,.73)
       }
       light(mix(-w,w,s(24.67,26.39,t)),0,110,9,W,.9)
     })
   },x,y,angle)
 }

 // Every rim, tick and range gate is projected from the same tilted plane.
 // The raised contacts and lower rim keep their separation during the pullback.
 function sonar(){
   const k=ease(26.47,27.53,t),r=mix(427-53*s(25.53,26.58,t),113,k);
   const x=mix(1724-42*s(25.55,26.60,t),1718,k),y=mix(909-108*s(25.48,26.41,t),489,k);
   const tilt=mix(.57,.42,k),f=.23-.13*k;
   function xy(u,v,h=0){const d=r/(1-f*v);return [d*u,d*(v*tilt-.82*h)]}
   const point=(a,l,h)=>xy(l*cos(a),l*sin(a),h);
   function ring(l,h,col,w,alpha,start=0,end=TAU){
     c.beginPath();const n=Math.ceil((end-start)*34);
     for(let i=0;i<=n;i++){const [u,v]=point(start+(end-start)*i/n,l,h);c.lineTo(u,v)}
     stroke(col,w,alpha)
   }
   group(1,()=>{
     light(0,0,r*1.25,r*.83,'#11639d',.49);
     // Visible thickness along the camera-facing edge.
     ring(1.028,-.061,B,1.6,.76,-.23,pi+.23);
     ring(1.028,-.044,P,1.1,.6,-.23,pi+.23);
     for(let j=0;j<90;j++){
       const a=mix(-.21,pi+.21,j/90);
       run([...point(a,1.027,0),...point(a,1.027,-.062)],P,j%5===0?2:1,j%5===0?.56:.16)
     }
     ring(1.027,0,C,2.1,.89);ring(.996,0,P,1.35,.78);
     ring(.872,0,C,1.82,.79);ring(.854,0,B,1.25,.94);
     for(let j=1;j<=4;j++)ring(.17*j,0,C,1.1,.56);
     for(let j=0;j<12;j++){
       const a=j*TAU/12;
       run([...point(a,.072),...point(a,.85)],C,j%3?1.05:1.71,j%3?.32:.63);
       ring(1.044,0,j===5?A:P,j%3?1.25:3.4,.83,a+.018,a+(j%3?.36:.49));
       if(k<.66)label(String(j*30).padStart(3,'0'),...point(a,.932),13.5,W,.93*(1-s(.05,.66,k)),'center',.71)
     }
     for(let j=0;j<180;j++){
       const a=j*TAU/180;
       if(j%15===0)continue;
       run([...point(a,.995),...point(a,j%5?.971:.948)],P,j%5?1.24:2,j%5?.63:.97)
     }
     // The fading fan follows the scan head in projected space.
     for(let j=0;j<58;j++){
       const a=scan-j*.0134;
       c.beginPath();c.moveTo(0,0);c.lineTo(...point(a,.852));c.lineTo(...point(a-.016,.852));
       c.closePath();c.fillStyle='rgba(38,191,249,'+(.34*(1-j/58)**2)+')';c.fill()
     }
     const head=point(scan,.873);
     run([0,0,...head],W,2.5,.86);light(...head,44,21,C,.84);
     ring(.077,0,P,2,.89);spot(0,0,4,W,.96);light(0,0,48,16,C,.96);
     for(let j=0;j<7;j++){
       const angle=j*2.4+1.72+.245*(t-26),l=.3+.49*random(j+14),hot=j===selected;
       const base=point(angle,l),tip=point(angle,l,hot?.24:.076+.084*random(j+25));
       const col=hot?A:C;
       run([...base,...tip],col,hot?2:1.16,.92);
       ellipse(...base,hot?13:8,.54,0,TAU,col,1.4,.72);
       spot(...tip,hot?4.2:2.5,W,.93);light(...tip,hot?44:21,hot?21:11,col,.95);
       if(hot)ellipse(...tip,10,1,0,TAU,A,1.64,.91)
     }
   },x,y,-.33+.1*s(25.57,26.75,t))
 }
 function instruments(){
   const chosen=session.part,reading=session.partTemp?.[chosen];
   const passed=session.passed,n=passed.filter(Boolean).length;
   function title(x,y,txt,width){
     line(x,y,x+width,y,C,.96,.66);line(x,y,x+46,y,W,2.83,.98);
     label(txt,x,y+29,15.1,P,.97,'left',2.8);plus(x+width,y,5,P,.85)
   }
   title(152,132,'01   OPTICAL STACK',351);
   title(1414,132,'02   SYSTEM CHECK',350);
   for(let j=0;j<3;j++){
     const y=236+j*62,ok=passed[j],active=ok&&j===session.last;
     const col=active?A:ok?C:B;
     ellipse(1424,y,8,1,0,TAU,col,1.4,.92);
     if(ok)spot(1424,y,3.7,col);else line(1420,y,1428,y,P,1.52,.83);
     label(['POWER CORE','MEMORY INDEX','VOICE LINK'][j],1455,y,18,W,.94,'left',1.8);
     label(ok?'PASSED':'SKIPPED',1763,y,15.4,col,.99,'right');
     line(1414,y+30,1764,y+30,B,.87,.45)
   }
   label(n+' / 3',1414,443,27,W,.96);
   label(n===3?'VERIFIED':n?'PARTIAL':'BYPASSED',1764,443,14.8,n?C:P,.88,'right',2.3);
   const picked=Number.isFinite(reading);
   title(152,746,picked?'SELECTED COMPONENT':'ASSEMBLY',351);
   label(picked?session.names[chosen]:'OPTICAL ARRAY',152,831,24,W,.96,'left',1.56);
   label(picked?reading.toFixed(1)+' '+String.fromCharCode(176)+'C':'07 PARTS',503,831,19,A,.94,'right',1);
   for(let j=0;j<7;j++){
     const x=152+j*51,on=j===selected;
     line(x,884,x+44,884,on?A:C,on?5:2.1,on?.96:.54);
     if(on)light(x+22,884,81,13,A,.47)
   }
 }
 function rails(){
   const q=s(24.36,25.13,t),x=12*(1-deploy);
   // Mirrored instrument rails grow out of the previous HUD's frame.
   for(let i=0;i<2;i++)group(1,()=>{
     if(i){c.translate(1920,0);c.scale(-1,1)}
     trace([775,101,605,101,553,49,188,49,115,65,66,114,43,212],q,P,1.64,.84);
     trace([493,66,222,66,157,81,83,155,66,274],q,B,1.1,.79);
     trace([768,960,628,960,579,1009,235,1009,147,987,62,881,37,738],q,C,1.3,.77);
     run([34,296,44,312,44,647,33,669],C,1.05,.66);
     for(let j=0;j<61;j++){
       let y=317+j*5.42;line(47,y,47+(j%5?4:12),y,P,1.16,j%5?.52:.94)
     }
     const cy=327+301*s(24.67,26.48,t);
     line(44,cy,60,cy,A,2.7,.94);light(51,cy,17,48,C,.6);
     for(let j=0;j<27;j++){
       const u=259+j*8.3;line(u,997,u,997-(j%4===0?9:4),j===13?A:P,1.38,.72)
     }
     for(let j=0;j<22;j++){
       const u=611+j*7.1;line(u,94,u,94-(j%5===0?8:4),P,1.35,.75)
     }
     plus(605,101,6,P);plus(628,960,6,P);
     line(199,49,327,49,C,3.5,.92);
     line(453,1009,571,1009,W,2.45,.86);
     const u=2.66-.077*deploy;
     group(q,()=>{
       ellipse(960,501,344+x,1,u,TAU-u,C,1.23,.54);
       ellipse(960,501,349+x,1,2.78,3.48,P,2.94,.74);
       for(let j=-19;j<=19;j++){
         const a=pi+j*.023,h=j%5===0?11:5;
         line(960+(357+x)*cos(a),501+(357+x)*sin(a),960+(357+h+x)*cos(a),501+(357+h+x)*sin(a),P,.98,.71)
       }
     })
   });
   group(q,()=>{
     label('DEEPSEEK',960,95,16.3,W,.97,'center',6.1);
     for(let i=-3;i<=3;i++)spot(960+i*10,965,i===0?2.7:1.9,i===0?A:P,.91);
     for(let i=0;i<13;i++){
       const px=960+(i-6)*24,py=161+(i-6)**2*1.5;
       line(px,py,px,py+((i%3===0)?11:5),C,1.4,.7)
     }
   })
 }

 return function(tAbs){
   t=tAbs;
   if(t<24.16)return;
   session=window.deck?.session??{passed:[false,false,false],part:-1,last:-1};
   selected=session.part;
   deploy=ease(24.46,25.42,t);settle=ease(26.43,27.72,t);
   detail=deploy*(1-settle);scan=-3.79+(t-25.84)*1.46;
   const open=s(25.46,26.05,t),drop=s(26.33,27.04,t);
   group(.48*open*(1-drop),rails);
   group(.95*s(25.65,26.12,t)*(1-drop),instruments,0,17*(1-open)-18*drop);
   group(.83*open*(1-.92*s(26.30,27.48,t)),optics);
   group(.93*s(25.56,26.14,t)*(1-.93*s(26.40,27.48,t)),sonar)
 }
}
