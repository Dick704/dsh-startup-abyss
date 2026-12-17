function instruments(c){
 const {white:WHT,cool:V,ice:C,edge:B,focus:A,soft:L,base:ink}=window.instrumentStyle,D='#061829';
 const mark=new Path2D(asset.mark);
 let t,dt,layout;
 // The instrument surface shares the subject's virtual viewport, but has
 // separate constraints for the two rails, the masthead and the lower action.
 function arrange(){
   const {view:v,subject:q,zones}=window.R20;
   const tall=Math.max(0,v.h-1080),wide=Math.max(0,v.w-1920);
   // Expand inward only once the upper and lower rows have cleared the
   // helmet and the disc. The knees of these curves follow the subject crop.
   const portrait=s(1380,1820,v.h),stack=s(2880,3500,v.h);
   const scale=Math.min(1.43,1+.82*tall/1080)+.42*stack;
   const type=Math.min(1.77,1+tall/1200)+Math.min(.10,wide/5400);
   const button=Math.min(2.42,1+tall/840);
   const left=mix(78,48,s(1080,1560,v.h))+210*scale-.38*wide;
   const upper=v.y+93*type+212*scale+95*s(1780,2440,v.h);
   const lower=v.y+v.h-237*scale-mix(55*scale,161*button,portrait);
   const places=[[left,upper],[1920-left,upper],[left,lower],[1920-left,lower]];
   const actionY=v.y+v.h-mix(123,104,portrait)*button;
   const cx=q.s*Dx+q.dx,cy=q.s*Dy+q.dy;
   for(let i=0;i<4;i++){
     const [x,y]=places[i];
     zones['scan'+i]=[x-192*scale,y-185*scale,384*scale,370*scale]
   }
   zones.scanMode=[960-165*button,actionY-33*button,330*button,66*button];
   return {v,q,places,scale,button,actionY,type,left,portrait,cx,cy,
     idle:Math.min(2.42,1.48+(v.h-1840)/1620),vertical:v.h>=1840,
     text:1+.16*s(1140,2090,v.h)+.17*s(2100,3270,v.h),spread:.38*wide,original:!tall&&!wide}
 }
 const opacity=(op,fn)=>{if(op<.001)return;c.save();c.globalAlpha*=sat(op);fn();c.restore()};
 function local(x,y,rot,fn,k=1){c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);fn();c.restore()}
 function label(msg,x,y,size,clr=WHT,ls=1.4,align='left',font='Menlo,monospace',weight=500){
   c.save();c.shadowColor='#02101a';c.shadowBlur=5;c.textBaseline='middle';c.textAlign=align;c.fillStyle=clr;c.font=weight+' '+size+'px '+font;c.letterSpacing=ls+'px';c.fillText(msg,x+(align==='center'?ls*.5:0),y);c.restore()
 }
 function shade(col,w=1,a=1){let b=c.globalAlpha;c.globalAlpha*=sat(a);c.strokeStyle=col;c.lineWidth=w;c.stroke();c.globalAlpha=b}
 function line(x,y,X,Y,col=C,w=1,a=1){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);shade(col,w,a)}
 function path(data,col=C,w=1,a=1,fill=false){
   c.beginPath();data.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
   if(fill){let al=c.globalAlpha;c.globalAlpha*=a;c.fillStyle=col;c.fill();c.globalAlpha=al}
   else shade(col,w,a);
 }
 function span(x,y,w,h,clr,a=1){let b=c.globalAlpha;c.globalAlpha*=a;c.fillStyle=clr;c.fillRect(x,y,w,h);c.globalAlpha=b}
 function point(x,y,r,col=WHT,a=1){if(r<.05)return;const b=c.globalAlpha;c.globalAlpha*=a;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill();c.globalAlpha=b}
 function halo(x,y,w,h,clr=C,a=.41){
   if(a<.001)return;c.save();c.translate(x,y);c.scale(w,h);
   const g=c.createRadialGradient(0,0,0,0,0,1);
   for(const [p,k] of [[0,'ff'],[.14,'a4'],[.38,'45'],[.68,'1b'],[1,'00']])g.addColorStop(p,clr+k);
   span(-1,-1,2,2,g,a);c.restore()
 }
 function arc(r,a,b,color=V,w=1,alpha=1){if(b<a+.0001||r<1)return;c.beginPath();c.arc(0,0,r,a,b);shade(color,w,alpha)}
 function oval(x,y,a,b,rot,col,w=1,op=.8,fr=0,to=tau){c.beginPath();c.ellipse(x,y,a,b,rot,fr,to);shade(col,w,op)}
 function at(r,a){return [r*cos(a),r*sin(a)]}
 function ticks(r,n,l,step,start,progress,col,alpha,th=1){
    for(let j=0;j<2;j++){
      c.beginPath();
      for(let k=0;k<floor(n*progress);k++){
        if((k%step===0)!==!!j)continue;
        let angle=start+tau*k/n,high=r+(j?l:l*.42);
        c.moveTo(...at(r,angle));c.lineTo(...at(high,angle));
      }
      shade(col,j?1.6*th:th,j?alpha:.66*alpha)
    }
 }
 function logo(x,y,w,clr){local(x,y,0,()=>{c.translate(-11.58,-8.52);c.fillStyle=clr;c.fill(mark)},w/23.16)}
 function onSubject(fn){
    const {q}=layout;
    if(q.s===1&&!q.dx&&!q.dy)fn();
    else local(q.dx,q.dy,0,fn,q.s)
 }
 function masthead(right,fn){
    const {original,v,type,left,scale}=layout;
    if(original){fn();return}
    const x=right?1920-left+188*scale:left-196*scale;
    local(x,v.y+66*type,0,()=>{c.translate(right?-1820:-92,-66);fn()},type)
 }
 function cue(hover,demo){
    // The original disc timing and idle cue sit directly on the accepted plate.
    const V='#83deff',C='#58c9ff',A='#ffba73';
    const enter=s(4.38,4.85,t),f=dt<0?1:1-s(0,.19,dt);
    const breath=.5+.5*cos(3.04*(t-4.9));
    opacity(f*enter,()=>{
      const {cx,cy,q,v,spread,vertical,idle}=layout;
      local(cx,cy,0,()=>{
        for(let i=0;i<4;i++){
          const a=i*pi*.5-.31;
          arc(135+3*breath-4*hover,a,a+.6,V,1.3,.46+.45*hover);
          arc(141+3*breath-4*hover,a+.22,a+.38,A,2.5,.55+.3*breath)
        }
      },q.s);
      let k=out(4.35,4.91,t);
      const zoom=vertical?idle:q.s;
      const x=vertical?960-109*zoom:q.dx+1426*q.s+spread*.64;
      const y=vertical?mix(1260,v.y+v.h,.36):q.dy+630*q.s;
      const guide=vertical?
        [[cx-36*q.s,cy+136*q.s],[cx-79*q.s,cy+188*q.s],[x-58*zoom,y-58*zoom],[x,y],[x+218*zoom,y]]:
        [[cx+141*q.s,cy],[x-91*q.s,cy],[x,y],[x+218*zoom,y]];
      opacity(k,()=>{
        path(guide,V,1.1*q.s,.7+.24*hover);point(...guide[0],2.9*q.s,WHT);point(x+218*zoom,y,2.86*zoom,A);
        halo(...guide[0],34*q.s,13*q.s,C,.41+.5*hover);halo(x+218*zoom,y,16*zoom,16*zoom,A,.38);
        const legend=()=>{
          label('CLICK TO WAKE',1430,600,22.5,WHT,3.14,'left','"Avenir Next",sans-serif',600);
          for(let j=0;j<16;j++)span(1431+10.6*j,648,6,2.2,j>12?A:V,.20+.76*bell(j-7-8*sin(2*t),3.9));
        };
        if(layout.original)legend();
        else local(x,y,0,()=>{c.translate(-1426,-630);legend()},zoom)
      })
    });
    if(dt>=0&&dt<.91){
      local(layout.cx,layout.cy,0,()=>{
        const a=out(0,.68,dt);
        arc(19+a*168,0,tau,V,1.86,(1-a)*.95);
        const b=out(.11,.91,dt);
        for(let i=0;i<6;i++){
          let p=i*pi/3+b*.64;
          arc(118+97*b,p,p+.79,i===1?A:V,1.44,(1-b)*.88)
        }
        halo(0,0,154,132,C,.23*bell(dt-.052,.07))
      },layout.q.s)
    }
    if(demo)onSubject(()=>opacity(s(5.01,5.27,t)*(1-s(6.1,6.41,t)),()=>{
       const u=ease(5.15,5.96,t),press=bell(t-6,.081);
       local(mix(1533,Dx+13,u),mix(821,Dy+5,u)-67*sin(u*pi),-.083,()=>{
         const a=[[0,0],[.9,32.9],[9.5,25.3],[16,38],[21.9,35.2],[15.2,22.4],[27.4,22.2],[0,0]];
         c.lineJoin='round';path(a,'#00070b',4);path(a,WHT,1,1,true);
       },.91-.21*press)
    }))
 }
 function transmission(i,age,reverse=false){
   if(age<-.51||age>.94)return;
   const ends=[[[935,609],[787,470],[620,470],[527,358],[451,358]],[[1128,621],[1275,473],[1348,473],[1433,356],[1490,356]],[[906,771],[767,850],[625,850],[518,796],[450,796]],[[1148,764],[1281,858],[1395,858],[1478,790],[1504,790]]][i];
   if(!layout.original){
     const {q,places,scale,portrait}=layout,[x,y]=places[i];
     const side=i%2?1:-1;
     const anchor=([u,v])=>[q.dx+q.s*u,q.dy+q.s*v];
     ends[0]=anchor(ends[0]);ends[1]=anchor(ends[1]);
     ends[1][0]=mix(ends[1][0],960+side*232,portrait);
     // A long portrait route first clears the visor and then follows the
     // inside shoulder of the panel. Return scans retrace this same path.
     ends[2]=[mix(anchor(ends[2])[0],960+side*278,portrait),ends[1][1]];
     const tip=x+(ends[4][0]-reference[i][0])*scale;
     const height=y+(ends[4][1]-reference[i][1])*scale;
     ends[3]=[mix(tip+(ends[3][0]-ends[4][0])*scale,960+side*278,portrait),height];
     ends[4]=[tip,height]
   }
   if(reverse)ends.reverse();
   const route=new Path2D();let total=0;
   for(let j=0;j<ends.length;j++){let [x,y]=ends[j];if(j===0)route.moveTo(x,y);else{route.lineTo(x,y);total+=Math.hypot(x-ends[j-1][0],y-ends[j-1][1])}}
   let k=ease(-.49,.126,age);
   opacity((1-s(.19,.88,age))*s(-.5,-.37,age),()=>{
     c.save();c.lineWidth=1.17;c.strokeStyle=reverse?'#8ef4dfbf':'#76c4e09c';c.setLineDash([total*k,total+8]);c.stroke(route);c.restore();
     let d=total*k,j=1;
     for(;j<ends.length;j++){
       let [X,Y]=ends[j-1],[x,y]=ends[j],len=Math.hypot(X-x,Y-y);
       if(len>0&&d<=len+.0001){
         let px=mix(X,x,d/len),py=mix(Y,y,d/len);
         halo(px,py,44,38,C,.74);halo(px,py,104,4,V,.54);point(px,py,2.8,WHT);
         break
       }
       d-=len;
     }
   })
 }

 // An unobtrusive clock sits in the empty bay opposite the wake cue.
 const digits=v=>String(v).padStart(2,'0');
 function watch(){
   const a=s(6.68,7.75,t)*(dt<0?1:1-s(0,.2,dt));
   opacity(.77*a,()=>{
     const now=new Date(),day=['SUN','MON','TUE','WED','THU','FRI','SAT'][now.getDay()];
     const month='JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')[now.getMonth()];
     const secs=now.getSeconds(),fraction=secs+now.getMilliseconds()/1000;
     const {q,v,vertical,idle,spread}=layout;
     const x=vertical?960-107*idle:q.dx+252*q.s-spread*.64;
     const y=vertical?(v.y+q.dy+67*q.s)*.5:q.dy+619*q.s;
     local(x,y+5*(1-a),0,()=>{
       halo(99,-11,268,153,ink,.79);
       label(day+'   /   '+digits(now.getDate())+' '+month,0,-49,14,V,2.85);
       label(digits(now.getHours())+':'+digits(now.getMinutes()),-3,0,54,WHT,.55);
       label(digits(secs),184,8,18.5,V,.86);
       for(let j=0;j<60;j++){
         const high=j%5===0,head=bell(fraction-j,.95);
         span(3.56*j,41,high?2:1.1,high?8:4,head>.3?A:V,j<=secs?.61+.39*head:.23)
       }
       halo(3.56*fraction,43,21,10,A,.62)
     },vertical?idle:q.s)
   })
 }
 const lifts=[0,0,0,0],good=window.instrumentStyle.ok;
 let previous=0;
 function diagnostic(age,probe,held,verified,i,px,py){
    const hit=probe<1.32?1-s(.82,1.32,probe):0;
    const attention=Math.max(held,hit),phase=s(0,.63,probe),burst=bell(probe-.056,.085);
    const newly=s(0,.21,age)*(1-s(1.05,1.46,age));
    const side=i%2?1:-1,top=i<2?-1:1;
    // Yaw the glass towards the operator. The near bevel extends beyond the
    // rear grid, while the lettering follows its own baseline on the bezel.
    const yaw=(side*.325+.068*px)*(1-.66*attention+ .45*(1-out(.04,.75,age)));
    const scale=cos(yaw),slope=sin(yaw)/1130;
    const map=([x,y])=>{
      let z=1/(1-slope*x);
      return [x*scale*z,y*z+1.4*top*py]
    };
    const locked=verified&&probe>=.63&&!window.instrumentStyle.reduced?bell(probe-.72,.104):0;
    return {attention,hit,phase,burst,newly,verified,side,top,map,scale,slope,px,py,held,locked}
 }
 function baseline(fx,y,fn){
   const {slope,scale,map}=fx;
   c.save();c.translate(...map([0,y]));c.transform(scale,slope*y,0,1,0,0);fn();c.restore()
 }
 function shell(i,age,title,fx){
   const k=out(0,.84,age),h=s(.14,.47,age);
   const {attention,hit,phase,burst,newly,verified,map,side,top,px,py,held}=fx;
   const emission=Math.max(newly*.54,attention),flash=bell(age-.972,.123);
   const scanning=hit&&phase<1;
   const accent=scanning?A:verified?good:V;
   const response=fx.locked;
   opacity(s(0,.21,age),()=>{
      const mat=[[-203,-178],[-187,-194],[66,-194],[72,-188],[189,-188],[203,-174],[203,178],[187,194],[-176,194],[-187,185],[-203,185],[-203,-178]].map(map);
      const bg=c.createLinearGradient(205*side,-165,-side*181,219);
      bg.addColorStop(0,'#0e4565');bg.addColorStop(.31,'#082539');bg.addColorStop(.63,'#041323');bg.addColorStop(1,'#0c3450');
      opacity(h,()=>{
        const depth=5+7*attention;
        // Off-axis rear reflections are confined to the two narrow edge strips.
        const lower=mat.map(([x,y])=>[x-.029*x-side*depth+px*2,y*.989-top*depth+py*2]);
        for(let n=0;n<mat.length-1;n++){
           const v=[lower[n],mat[n],mat[n+1],lower[n+1]];
           path(v,n%3===1?C:B,1,(n%2?.084:.041)*(1+attention),true)
        }
        path(lower,C,1.15,.19+.24*emission);
        path(mat,bg,1,.47+.32*emission,true);
        path(mat,accent,1.2,.28+.37*emission);
        if(attention>.005||verified){
          // A thin inset catches the light; the rear casting stays dark.
          const key=scanning?A:verified?good:C;
          const strip=c.createLinearGradient(-187,-187,189,-148);
          strip.addColorStop(0,key+'55');strip.addColorStop(.47,key+'09');strip.addColorStop(1,key+'46');
          path([[-198,-176],[-185,-189],[63,-189],[70,-183],[186,-183],[198,-171],[198,-148],[-198,-148]].map(map),strip,1,.62*attention+.31*Number(verified),true);
          path(mat,key,4.1,.10*attention+.24*response);
          path([[-198,-144],[-198,-176],[-185,-189],[-131,-189]].map(map),key,2.12,.35+.55*attention);
          path([[119,189],[185,189],[198,176],[198,132]].map(map),key,2.12,.35+.55*attention);
        }
        halo(0,17,251,193,C,.097*attention+.16*burst);
        c.beginPath();
        for(let r=-6;r<=6;r++)for(let j=-5;j<=5;j++){
          const [x,y]=map([r*28,20+j*28]);c.moveTo(x,y);c.lineTo(x+1.7,y)
        }
        shade(V,1.26,.185+.16*attention);
        const g=c.createLinearGradient(-178*side,-168,side*190,-104);
        g.addColorStop(0,'#7ddef400');g.addColorStop(.57,'#b1efff13');g.addColorStop(1,'#c0f4ff61');
        path([[-196,-177],[-184,-190],[62,-190],[70,-184],[185,-184],[198,-172],[198,-153],[-196,-153]].map(map),g,1,.28+.34*emission,true);
        const rail=side*202;
        const y=window.instrumentStyle.reduced?0:-104+197*(.5+.5*sin(t*1.02+i*1.32));
        line(...map([rail,y-24]),...map([rail,y+24]),accent,2,.55+.33*attention);
        halo(...map([rail,y]),11,49,C,.35+.15*emission);
        if(held>.002||response>.002){
          for(const a of [-1,1])for(const b of [-1,1]){
            const u=(210+5*response)*a,v=(199+5*response)*b;
            path([[u-31*a,v],[u-13*a,v],[u,v-13*b],[u,v-32*b]].map(map),verified&&!scanning?good:A,2.1,Math.max(response,held*.96))
          }
        }
      });
      line(...map([-192,-143]),...map([-192+383*k,-143]),V,1,.46);
      if(scanning)line(...map([-192,-143]),...map([-192+383*phase,-143]),A,2.53,.99);
      else line(...map([-192,-143]),...map([-192+(38+82*attention)*k,-143]),verified?good:A,2.1,.96);
      point(...map([-192+383*k,-143]),1.85,WHT);
      halo(...map([-192+383*k,-143]),33,12,C,.95-h*.88);
      baseline(fx,-170,()=>{
        label('0'+(i+1),-179,0,16.2,verified?good:A,2.2);
        opacity(h,()=>{
          label(title,-139,0,19.1*layout.text,WHT,2.5,'left','"Avenir Next",sans-serif',600);
          opacity(s(.29,.52,age)*(1-s(6.65,6.75,dt)),()=>{
            const action=scanning?'SCAN '+digits(Math.round(100*phase))+'%':verified?(held>.55&&hit<.01?'RECHECK':'VERIFIED'):'INSPECT';
            const hue=scanning?A:verified?good:attention>.5?WHT:V;
            halo(133,0,129,33,C,.44*flash+.34*attention+.37*burst);
            label(action,155,1,15.15*layout.text,hue,1.25,'right');
            if(scanning)point(169,0,3,A,.97);
            else if(verified){
              halo(171,0,30,29,good,.23+response*.64);
              path([[164,0],[169,5],[178,-5]],good,2.46);
              if(response>.001)oval(171,0,11+4*response,11+4*response,0,good,1.47,response)
            }
            else local(170+3*attention,0,0,()=>path([[-4,-5],[1,0],[-4,5]],hue,1.7))
          })
        })
      });
      for(const dir of [-1,1]){
        const dx=dir*192;
        line(...map([dx,-120]),...map([dx,-120+24*k]),V,1,.55);
        line(...map([dx,177]),...map([dx,177-24*k]),V,1,.47);
        line(...map([dx,177]),...map([dx-dir*25*k,177]),V,1,.47);
        for(let j=0;j<19;j++)if(j/19<h)line(...map([dx,9+j*2.3]),...map([dx-dir*(j%6===0?9:4),9+j*2.3]),V,.84,j%6===0?.74:.45);
      }
   })
 }
 function telemetry(i,age,fx){
   const {attention,hit,phase,verified}=fx;
   const num=[7,6,24,12][i];
   // Preserve the confirmed device tally through a repeat sweep.
   const progress=verified?1:hit?phase:i===0?ease(.025,.88,age):i===1?ease(.08,1.03,age):s(.04,1.1,age);
   const count=Math.round(num*progress);
   const reading=['CHANNELS','BANKS','SAMPLE RATE','NODES'][i];
   const value=i===2?'48 kHz':digits(count)+' / '+digits(num);
   opacity(s(.22,.68,age)*(.86+.14*attention),()=>baseline(fx,216,()=>{
     for(let j=0;j<num;j++){
       const high=12*(i===2?.65+.35*sin(j*1.6+4*t):1);
       const wave=hit*bell(phase*num-j-.44,1.17);
       span(-180+j*87/num,-high/2,87/num*.67,high,wave>.64?A:verified?good:j>=count?B:j===num-1?A:V,
         j>=count?.24:.73+.21*attention)
     }
     label(reading,-72,1,14.1*layout.text,verified?WHT:V,1.27);
     label(value,176,1,15.2*layout.text,verified?good:WHT,1.39,'right')
   }))
 }
 function scanMode(deck){
   if(window.abyssDaily)return;
   const held=deck.hold==='scan',queued=deck.scanQueued&&!held,hot=deck.target==='scanMode';
   const active=held||queued;
   const ink2=hot?A:active?good:V;
   const checked=deck.session?.checked?.filter(Boolean).length||0;

   opacity(s(.29,.61,dt)*(1-s(6.69,6.83,dt)),()=>local(960,layout.actionY,0,()=>{
      window.drawAction(c,{x:-164,y:0,width:328,key:'scanMode',active,
        label:held?'CONTINUE':queued?'HOLD ARMED':'HOLD SCAN',hint:'SPACE',mark:held?'advance':'hold'});
      if(active||checked){
        const remaining=held?Math.max(0,(deck.until||0)-t):0;
        const msg=remaining>0?(deck.pendingResume?'RESUMING':'AUTO IN '+remaining.toFixed(1)+' s'):checked?digits(checked)+' / 04 VERIFIED':held?'SELECT A DEVICE':'ACQUIRING DEVICES';
        const shadow=c.createLinearGradient(-140,0,140,0);
        shadow.addColorStop(0,ink+'00');shadow.addColorStop(.19,ink+'df');shadow.addColorStop(.81,ink+'df');shadow.addColorStop(1,ink+'00');
        span(-140,45,280,28,shadow);
        label(msg,0,59,13.6,checked===4?good:WHT,2.1,'center')
      }
   },layout.button))
 }

 function core(age,fx){
    const k=fx.hit?fx.phase:ease(.025,.88,age),p=out(.04,1.12,age),finish=s(.82,1.14,age);
    local(0,23,0,()=>{
      halo(0,0,180,180,B,.25);
      point(0,0,115,ink,.45);
      arc(128,-pi/2,-pi/2+tau*p,V,1,.34);ticks(131,144,12,6,-pi*.5,p,V,.94,1.09);
      for(let j=0;j<12;j++){
         let theta=j*pi/6+t*.126;
         arc(116,theta,theta+.483,C,2.7,.55*p);
         arc(105,theta,theta+.29,B,11,.21*p);
      }
      for(let i=0;i<4;i++){
        let a=i*pi/2+1.3*p-t*.23;
        arc(120,a,a+.19,WHT,2.2,p);
        arc(93,a,a+1.17,V,1.21,.67*p);
      }
      for(let j=0;j<64;j++){
        let a=-pi*.5+tau*j/64;
        arc(105,a,a+.083,j>59?A:V,10.2,.87*sat(k*64-j));
      }
      const head=-pi*.5+tau*k;
      halo(...at(105,head),52,36,C,(1-finish)*.84);
      for(let i=0;i<2;i++){let a=.37*t+i*pi;arc(84,a,a+2.84,V,1,.5*p);point(...at(84,a),2.3,A,p)}
      opacity(s(.18,.39,age),()=>{
        const count=Math.round(100*k);
        label(String(count), -8,-6,59,WHT,1.28,'center','"DIN Alternate","Avenir Next",sans-serif',650);
        label('%',count===100?44:32,-12,14.6,V);
        label('SCAN',0,38,11.8,V,3.85,'center')
      });
    opacity(fx.hit,()=>{
        const a=fx.phase*tau-pi*.5;
        for(let j=0;j<7;j++){
          const u=tau*j/7-pi*.5;
          arc(148,u,u+tau/7-.08,A,2.6,s(u,u+.32,a))
        }
        halo(...at(116,a),48,41,A,.67*(1-fx.phase));point(...at(148,a),3.5,WHT)
      })
    },.65+.35*p)
 }
 function memory(age,fx){
   const p=out(.01,1.04,age),m=fx.hit?fx.phase:ease(.08,1.03,age);
   local(-13,25,0,()=>{
     const rot=.704+cos(t*.47)*.089-.64*(1-p);
     const orient=(x,y,h)=>[cos(rot)*x-sin(rot)*y,(x*sin(rot)+y*cos(rot))*.391+h];
     function square(d,h){return [[-d,-d],[d,-d],[d,d],[-d,d],[-d,-d]].map(([x,y])=>orient(x,y,h))}
     for(let j=0;j<3;j++){
       const key=j+1;
       oval(0,88,113+key*13,34+key*5,0,C,1,.34*p,0,pi*p);
     }
     for(let i=0;i<6;i++){
       const k=out(.024+i*.087,.62+i*.109,age);
       opacity(k,()=>{
         const lit=fx.hit*bell(fx.phase*6-i-.45,.96);
         const h=63-i*24*p+39*(1-k)-6*lit,d=83;
         const top=square(d,h),bottom=square(d,h+7.4);
         path(bottom,V,1.11,.5);
         for(let j=0;j<2;j++){
           const s=j+1;
           const side=[top[s],bottom[s],bottom[s+1],top[s+1],top[s]];
           path(side,j?B:V,1,.24,true);
           for(let b=0;b<14;b++){
            let f=(b+1)/15;
            let [x,y]=top[s],[X,Y]=top[s+1];
            line(mix(x,X,f),mix(y,Y,f)+1,mix(x,X,f),mix(y,Y,f)+6,b%7===0?A:V,1.7,.23+.73*(.5+.5*sin(5.43*b+i+t*2)));
           }
         }
         path(top,'#07243c',1,.85,true);path(top,i===5?WHT:V,1.37,.89);
         path(square(70,h),V,.94,.52);
         if(lit>.001){path(top,A,1.9,.97*lit);halo(0,h,146,41,A,.43*lit)}
         for(let j=0;j<4;j++){
           const [x,y]=top[j];point(x,y,2.2,WHT,.87);
         }
         if(i===5){
           for(let j=-4;j<5;j++)for(let k=-4;k<5;k++){
             let [x,y]=orient(j*13,k*13,h);
             let active=sin(k*.36+j*.65-t*2.3)>.64;
             span(x-2.2,y-1.1,4.4,2.2,active?A:V,active?.92:.62);
           }
           halo(0,h,119,33,C,.35)
         }
         halo(0,h+45,101,10,V,.27*bell(age-.5-i*.091,.139))
       })
     }
     for(let i=0;i<6;i++){
       let y=62-i*24;
       span(149,y-6,22,9,V,.22);
       span(149,y-6,22*sat(6*m-i),9,i===5?A:V,.84);
       line(122,y,141,y,V,1,.38)
     }
   },.62+.38*p)
 }
 function voice(age,fx){
   const k=out(.03,.97,age),W=330;
   opacity(k,()=>{
     local(0,3,0,()=>{
       for(let j=0;j<=6;j++)line(-165,-93+j*31,-165+k*330,-93+j*31,j===3?V:C,1,j===3?.52:.16);
       for(let j=0;j<=12*k;j++)line(-165+j*27.5,-93,-165+j*27.5,93,V,.83,.18);
       c.save();c.beginPath();c.rect(-167,-129,k*336,289);c.clip();
       for(let j=0;j<4;j++){
         c.beginPath();
         for(let i=0;i<=224;i++){
           const x=i/224,u=2*x-1;
           const strength=bell(u-.35*sin(t*1.26+j*.34),.45)+.43*bell(u+.52,.21);
           const f=sin(15*u+2.2*t+.48*j)+.52*sin(26*u-3*t+j*.29)+.18*cos(46*u-2.6*t+j*.41);
           const height=f*(.08+.92*strength)*(41-j*3);
           c[i?'lineTo':'moveTo'](x*W-165,height+2*j-3)
         }
         shade(j===0?WHT:j===3?A:V,j===0?2:1.31,[.96,.84,.56,.63][j])
       }
       for(let j=0;j<59;j++){
         let u=j/58;let a=5+(.41+.59*bell(u-.5,.31))*(22+10*sin(j*.5+t*3.84)+7*sin(j*.87-t*2.4)+5*cos(j*2.9));
         span(-165+j*5.62,149-a,3.07,a,j%17===0?A:C,.79)
       }
       c.restore();
       const pos=330*mix((t*.21)%1,fx.phase,fx.hit)-165;
       line(pos,-100,pos,102,A,1.27,.75);point(pos,0,2.45,A);
       halo(pos,0,13+15*fx.hit,114,A,.275+.47*fx.hit);
       for(let j=0;j<=22;j++){let x=j*15-165;line(x,-97,x,j%2===0?-105:-100,V,1.16,.76)}
     })
   })
 }
 function network(age,fx){
   const k=out(.05,.91,age),visible=s(.62,1.09,age);
   local(-5,23,-.194,()=>{
     const R=116,spin=t*.304+.59*k;
     point(0,0,R,ink,.68);halo(0,0,181,165,B,.29);
     arc(R,-pi*.5,-pi*.5+tau*k,V,1.41,.75);
     ticks(126,96,9,8,.139*t,k,C,.62);
     let pt=(a,b,r=R)=>{
       const x=cos(b)*sin(a+spin),z=cos(b)*cos(a+spin);
       const y=sin(b)*.979+z*.203;
       return [x*r,y*r,z*.979-sin(b)*.203]
     }
     // Use the very same projection for the net, all nodes and lifted arcs.
     for(let z=0;z<2;z++){
       c.beginPath();
       const segment=(a,b)=>{if((a[2]>=0)===!!z){c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1])}};
       for(let i=0;i<16;i++){
         let a=i*tau/16,prev=pt(a,-pi/2);
         for(let j=1;j<=42*k;j++){let q=pt(a,pi*(j/42-.5));segment(prev,q);prev=q}
       }
       for(let i=-4;i<5;i++){
         let b=i*pi/10,prev=pt(0,b);
         for(let j=1;j<=72*k;j++){let q=pt(j*tau/72,b);segment(prev,q);prev=q}
       }
       shade(z?V:C,1,z?.47:.21)
     }
     const nodes=[[.04,-.82],[.84,-.53],[2.6,-.33],[3.2,.02],[4,-.69],[4.93,.43],[5.71,-.39],[2.54,.81],[3.91,.55],[.27,.31],[5.24,-.13],[1.716,.269]];
     for(let j=0;j<nodes.length;j++){
       const n=nodes[j],b=nodes[(j+1)%nodes.length];
       let x0=pt(...n),x1=pt(...b);
       let route=[];
       for(let i=0;i<=22;i++){
         let u=i/22;
         let v=[0,1,2].map(l=>mix(x0[l],x1[l],u)),len=Math.hypot(v[0],v[1],v[2]*R),r=R*(1+.22*sin(pi*u));
         route.push([v[0]*r/len,v[1]*r/len])
       }
       const light=x0[2]>.02;
       const ping=fx.hit*bell(fx.phase*12-j-.56,1.53);
       if(ping>.003){
         oval(x0[0],x0[1],17-ping*9,17-ping*9,0,A,1.68,ping);
         halo(x0[0],x0[1],45,45,A,.75*ping)
       }
       opacity(visible*(light?1:.27),()=>{
         path(route,j%4===0?A:V,1.15,.75);
         let u=((t*.6+j*.359)%1)*22,i=floor(u),f=u-i;
         let tx=mix(route[i][0],route[i+1][0],f),ty=mix(route[i][1],route[i+1][1],f);
         point(tx,ty,1.8,WHT);
         halo(x0[0],x0[1],22,22,C,.86);point(x0[0],x0[1],3.3,A);point(x0[0],x0[1],1.53,WHT)
       })
     }
     oval(0,0,166,37,-.316,V,1.12,.85,0,tau*k);
     const a=t*1.07;
     local(0,0,-.316,()=>{let x=166*cos(a),y=37*sin(a);halo(x,y,29,29,V,.76);point(x,y,3.3,WHT)});
   },.42+.58*k)
 }
 // Separate parallax for the glass and live instruments. Hit areas stay fixed.
 const modules=[['CORE',core],['MEMORY',memory],['VOICE',voice],['LINK',network]];
 const reference=[[288,305],[1632,305],[288,788],[1632,788]];
 function detected(){
    const z=s(6.12,6.36,dt);
    opacity(z,()=>{
      const flash=bell(dt-6.25,.162);
      halo(1771,67,130,46,B,.17+flash*.56);
      point(1713,65,3.1,A);halo(1713,65,21,21,A,.47);
      label('04 FOUND',1820,65,15.8,WHT,1.8,'right','"Avenir Next",sans-serif',550);
    })
 }
 return (time,since,over,demo)=>{
   t=time;dt=since;window.R20.clear(c);c.lineJoin='round';
   layout=arrange();
   cue(over,demo);
   if(!demo&&dt<.2)watch();
   if(dt<0){lifts.fill(0);previous=t;return}
   const deck=window.deck??{},gain=1-Math.exp(-Math.max(0,t-previous)*20);
   previous=t;
   const ui=s(.12,.66,dt)*(1-s(6.77,7.13,dt));
   opacity(ui,()=>masthead(false,()=>{
     logo(115,66,45,WHT);label('DEEPSEEK',155,67,20.4,WHT,3.23,'left','"Avenir Next",sans-serif',600);
     label('HARNESS',314,67,14.18,V,3.15);
   }));
   opacity(ui,()=>masthead(true,()=>{
     label('01    /    DEVICE SCAN',1436,65,13.7,V,2,'right');
     let n=starts.filter(a=>dt>a+1.10).length;
     for(let i=0;i<4;i++){
       let k=s(starts[i],starts[i]+1.11,dt),x=1466+i*60;
       span(x,64,52,3,V,.22);
       span(x,64,52*k,3,deck.session?.checked?.[i]?good:i===3?A:V,.94)
     }
     opacity(1-s(5.97,6.15,dt),()=>label(('0'+n)+' / 04',1817,65,14.6,WHT,1.92,'right'));
   }));
   const {places,scale,cx,cy,portrait}=layout;
   for(let i=0;i<4;i++){
     let age=dt-starts[i];
     transmission(i,age);
     if(age<=0)continue;
     let [x,y]=places[i],m=modules[i];
     const d=dt-6.75-[0,.09,.047,.14][i];
     const collapse=ease(0,.56,d),travel=ease(.16,.76,d),fade=1-s(0,.30,d);
     const k=1-.908*collapse;
     lifts[i]=mix(lifts[i],deck.probe===i?1:0,gain);
     const probe=deck.probeAges?.[i]??(deck.probeIndex===i?(deck.probeAge??999):999);
     const px=deck.px??0,py=deck.py??0;
     const fx=diagnostic(age,probe,lifts[i],!!deck.session?.checked?.[i],i,px,py);
     if(probe<1.36)transmission(i,probe-.50,true);
     const strength=1-s(.01,.28,d);
     const shift=(3.8+fx.attention*2.4)*strength;
     const primary=Math.max(fx.newly,fx.attention);
     const alpha=1-(1-primary)*(deck.probe>=0 ? .29 : .11)*strength;
     const head=v=>{
       const arc=sin(v*pi);
       const bend=i>1?-76:mix(126,-145,portrait);
       return [mix(x,cx,v)+(i%2?1:-1)*137*portrait*arc,mix(y,cy,v)-arc*bend]
     };
     const [xx,yy]=head(travel);
     opacity(1-s(.48,.74,d),()=>local(xx,yy,0,()=>{
       opacity(fade,()=>{
         halo(0,13,435,437,'#010911',.92);
         opacity(alpha,()=>local(-1.9*px,-1.9*py,0,()=>{
           shell(i,age,m[0],fx);
           telemetry(i,age,fx)
         }))
       });
       opacity(s(.039,.381,age)*alpha,()=>local(px*shift,py*shift,0,()=>{
         c.transform(1-.027*(1-fx.attention)*strength,.011*fx.side*fx.top*(1-fx.attention)*strength,0,1,0,0);
         m[1](age,fx)
       },1+.024*fx.attention*strength));
     },k*scale));
     opacity(s(.16,.38,d)*(1-s(.71,.89,d)),()=>{
       for(let n=0;n<23;n++){
         let r=ease(.16,.76,d-n*.006),p=head(r),prev=head(ease(.16,.76,d-(n+1)*.006));
         line(...p,...prev,V,1.75,(1-n/23)*.86);
       }
       halo(xx,yy,70,55,C,.73);halo(xx,yy,59,3.5,WHT,.84);point(xx,yy,3.6,WHT)
     })
   }
   opacity(1-s(6.77,7.11,dt),()=>masthead(true,detected));
   scanMode(deck);
   const lock=bell(dt-7.604,.134);
   opacity(lock,()=>onSubject(()=>{halo(Dx,Dy,221,205,C,.64);halo(Dx,Dy,553,6,WHT,.81);halo(Dx,Dy,56,53,WHT,.88)}))
 }
}
