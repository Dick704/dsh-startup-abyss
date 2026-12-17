// Shared palette, states and type for the two renderers and the workspace.
window.instrumentStyle=Object.freeze({
  get reduced(){return reducedMotion.matches},
  white:'#e0f9ff',cool:'#a1e4ff',ice:'#73d6fb',edge:'#58b9ea',soft:'#97b5c7',
  focus:'#ffbd75',ok:'#8debd8',base:'#02111d',rule:'#294556',
  type:'"Avenir Next",sans-serif',scale:'Menlo,monospace'
});
const reducedMotion=nativeBoot.reduce?{matches:true}:matchMedia('(prefers-reduced-motion: reduce)');
function updateFeedback(dt){
 const d=deck;
 // Only the optical response is eased. Geometry and pointer targets stay registered.
 const layers=d.feel.layers??=Array(7).fill(0);
 const focus=d.partHover>=0?d.partHover:d.session?.part;
 for(let i=0;i<7;i++){
   const active=focus===i;
   layers[i]=mix(layers[i],Number(active),reducedMotion.matches?1:1-Math.exp(-dt*(active?27:18)))
 }
 for(const k of ['mode','enter','review','scanMode','continueMachine']){
   const f=d.feel[k]??(d.feel[k]={hover:0,down:0});
   const down=d.pressKey===k&&(d.pointerDown||d.now-d.pressTime<.086);
   f.hover=mix(f.hover,Number(d.target===k),reducedMotion.matches?1:1-Math.exp(-dt*25));
   f.down=mix(f.down,Number(down),reducedMotion.matches?1:1-Math.exp(-dt*(down?53:24)))
 }
}
// All secondary actions share the optical index, seven major divisions,
// and type hierarchy of the workspace dial. Coordinates are logical pixels.
window.drawAction=function(c,options){
 const {x,y,width:w,label,hint='',key,mark='advance',active=false,mini=false,center=false}=options;
 const d=window.deck,hot=d.target===key;
 const h=d.feel[key]?.hover??0,spin=reducedMotion.matches?0:d.now*.62,press=d.feel[key]?.down||0;
 const {ice,focus:warm,white}=window.instrumentStyle,ink=active||hot?warm:ice;
 c.save();c.translate(x+w/2,y);const m=reducedMotion.matches?1:1-.038*press;c.scale(m,m);c.translate(-w/2,0);c.textBaseline='middle';c.lineCap='butt';
 const opacity=c.globalAlpha;
 function arc(x,y,r,a,b,col,width,intensity=1){
   c.globalAlpha=intensity*opacity;c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=col;c.lineWidth=width;c.stroke()
 }
 function line(x,y,u,v,col,width,a=1){
   c.globalAlpha=a*opacity;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=width;c.stroke()
 }
 const tall=!mini&&window.R20?.view?.h>=1880;
 const size=mini?14:21,pos=mini?21:31;
 const g=c.createLinearGradient(-17,0,w+19,0);
 for(const [u,o] of [[0,'00'],[.145,'ef'],[.56,'ed'],[.87,'cb'],[1,'00']])g.addColorStop(u,'#02111d'+o);
 c.fillStyle=g;c.fillRect(-17,mini?-20:-29,w+36,mini?40:58);
 const y1=mini?17:23;
 const trim=c.createLinearGradient(pos,0,w,0);
 trim.addColorStop(0,ink+'08');trim.addColorStop(.28,ink+'9b');trim.addColorStop(.67,ice+'66');trim.addColorStop(1,ice+'00');
 line(pos,y1,w+6,y1,trim,1.1);line(pos,-y1,w+6,-y1,trim,.85,.62);
 const start=pos+size+12;
 line(start,y1,start+(w-start)*(.14+.74*h),y1,ink,1.6,.81);
 c.translate(pos,0);
 const radius=size+1.8*h;
 const rad=c.createRadialGradient(0,0,1,0,0,radius*1.68);
 rad.addColorStop(0,ink+'3f');rad.addColorStop(.64,ink+'1a');rad.addColorStop(1,ink+'00');
 c.globalAlpha=opacity;c.fillStyle=rad;c.fillRect(-40,-40,80,80);
 arc(0,0,radius-3,0,tau,ice,.83,.37);
 for(let j=0;j<2;j++){
   const mid=pi*j-pi/2,shift=.14*sin(spin)+.39*h;
   arc(0,0,radius,mid-1.38+shift,mid+1.38+shift,ink,1.51,.98);
   if(!mini){
     arc(0,0,radius+4,mid-1.17,mid+1.17,ink,1,.54);
     for(let k=-7;k<=7;k++){
       const a=mid+.101*k,u=radius+5,v=u+(k%7?1.7:4);
       line(u*cos(a),u*sin(a),v*cos(a),v*sin(a),ice,.83,k%7?.49:.88)
     }
   }
 }
 const a=-pi/2+.145*sin(spin*2)+h*pi*.5;
 arc(0,0,radius+(mini?2:4),a-.23,a+.23,warm,2.18,.97);
 if(mark==='hold')for(let j of [-3.5,3.5])line(j,-7,j,7,white,2.65);
 else if(mark==='target'){
   arc(0,0,6.5,0,tau,white,1.33);arc(0,0,1.2,0,tau,warm,1.5);
   for(let j of [-1,1]){line(j*5,0,j*10,0,white,1);line(0,j*5,0,j*10,white,1)}
 }else{
   const f=mini?.69:.88,m=mark==='back'?-1:1;
   c.save();c.scale(f*m,f);c.translate(1.5*h,0);
   line(-9,0,9,0,white,2);line(2,-7.5,10,.5,white,2);line(2,7.5,10,-.5,white,2);c.restore()
 }
 c.translate(-pos,0);c.globalAlpha=opacity;
 c.textAlign=center?'right':'left';c.fillStyle=hot?warm:white;
 c.font='600 '+(mini?13.7:tall?18.6:16.6)+'px "Avenir Next",sans-serif';c.letterSpacing=mini?'1.16px':tall?'1.35px':'1.9px';
 c.fillText(label,center?w-10:start+(mini?0:5),1);
 if(hint){
   c.textAlign=center?'left':'right';c.fillStyle=active||center?warm:ice;
   c.font='500 '+(tall?14.4:12.6)+'px Menlo,monospace';c.letterSpacing=tall?'1.25px':'1.64px';
   c.fillText(hint,center?start+6:w-14,1);
   if(!center)line(w-83,-7,w-83,8,ice,.96,.47)
 }
 c.restore()
}

