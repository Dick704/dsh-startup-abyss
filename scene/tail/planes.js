import * as T from './three.module.min.js';
import {s,surface} from './util.js';
const baseView={x:0,y:0,w:1920,h:1080};
// The three glass faces keep their original drawing coordinates. Their
// housings, neighbouring instruments and hit boxes share these mounts.
const mount=(x,y,k=1)=>({x,y,k});
function consoleLayout(view){
 const {x,y,w,h}=view,right=x+w,bottom=y+h;
 const tall=h>=1880,double=h>=2520,native=w===1920&&h===1080;
 const dx=(w-1920)/2,dy=(h-1080)/2;
 const L={view:{...view},native,tall,double,historyPitch:22,sonarRise:0};
 if(!tall){
   // Let the side rails follow their respective screen edges. Reserve
   // the entire central well for the particle field and the drag surface.
   const k=1+Math.min(.116,dy*.00145)+Math.min(.048,dx*.00019);
   const gutter=102+Math.min(66,.17*dx)+.38*Math.max(0,dx-460)-58*(k-1);
   const left=x+gutter,end=right-gutter;
   const gap=h-1080-789*(k-1);
   const rail=(v,fraction)=>y+141+(v-141)*k+gap*fraction;
   L.cards=[
     mount(left,rail(273,.17),k),
     mount(end-412*k,rail(141,0),k),
     mount(end-412*k,rail(406,.28),k)
   ];
   L.history=mount(left+7*k,rail(141,0),k);
   L.historyPitch+=Math.min(21,Math.max(0,gap)*.055);
   L.bank=mount(left+8*k,rail(552,.40),k);
   L.step=26+Math.min(37,Math.max(0,gap)*.067);
   L.bus=mount(left+8*k,rail(881,.985),k);
   const inset=Math.max(0,-gap);
   L.sonar=mount(end-408*k,rail(626,.52)+.25*inset,k);
   L.sonarRise=Math.min(87,Math.max(0,gap)*.175);
   L.mode=mount(end-407*k,rail(906,.97)+.34*inset,k);
   L.enter=mount(960,944+.90*dy,1+Math.min(.50,.00138*dy)+Math.min(.074,.00032*dx));
   L.title=mount(960,126-Math.min(113,.29*dy),1+Math.min(.34,.001*dy));
   L.caption=mount(960,856+Math.min(143,.39*dy),1+Math.min(.47,.00135*dy));
 }else{
   // Portrait. Keep the voice display near its contact on the right.
   // Once there is room for a second deck, pair it with thermal history.
   const span=s(1880,3400,h),top=y+146+48*span;
   if(double){
     const k=1.84,auxY=top+504+44*span;
     const aux=Math.max(1.16,Math.min(1.84,(87-auxY)/211));
     L.cards=[mount(121,top,k),mount(1799-410*k,top,k),mount(1811-410*aux,auxY,aux)];
     L.history=mount(139,auxY+26*aux,aux);
     L.historyPitch=42;
   }else{
     const k=1.285;
     L.cards=[mount(108,top,k),mount(960-205*k,top,k),mount(1812-410*k,top+27*k,k)];
     L.history=mount(114,316,1.14);
     L.bus=mount(1370,337,1.14)
   }
   const actionK=1.72+.22*span,actionY=bottom-166-31*span;
   L.enter=mount(1393,actionY,actionK);
   L.mode=mount(527-194.5*actionK,actionY,actionK);
   const bankY=Math.min(1006,718+(h-1880)*.41);
   const free=actionY-62*actionK-bankY;
   const k=Math.min(1.95,1.285+(h-1880)*.00087,free/(double?318:266));
   L.bank=mount(110,bankY,k);
   L.step=Math.min(56,Math.max(26,(free/k-107)/6));
   const rowHeight=255+(L.step-26)*6;
   L.sonar=mount(1810-390*k,Math.max(814,bankY),k);
   const room=(actionY-actionK*60-L.sonar.y)/k;
   L.sonarRise=Math.max(0,Math.min((rowHeight-(double?304:224))*.45,(room-225)*.5));
   if(double)L.bus=mount(L.sonar.x,bankY+(rowHeight-53)*k,k);
   L.title=mount(960,double?133-140*s(2900,3400,h):133-112*s(1880,2440,h),double?1.19:1.36);
   L.caption=mount(960,899+18*span,1.37+.36*span);
 }
 const {bank,step,sonar,mode,enter}=L;
 const rect=({x,y,k},u,v,w,h)=>[x+u*k,y+v*k,w*k,h*k];
 L.zones={
   sonar:rect(sonar,-10,-10,425,235+2*L.sonarRise),
   enter:rect(enter,-185,-36,370,72),mode:rect(mode,-4,-35,405,70),
   orbit:[659,191,602,602]
 };
 for(let j=0;j<7;j++)L.zones['bank'+j]=rect(bank,194,47+(j-.5)*step,207,step);
 return L
}
// Project the live glass textures through one rectilinear lens. Hit geometry
// and the terminals of the signal paths are sampled from the same transforms.
export function instrumentPlanes(){
 const scene=new T.Scene(),pad=14,scale=1.5;
 let f=1210,layout=consoleLayout(baseView);
 const camera=new T.PerspectiveCamera(Math.atan(540/f)*360/Math.PI,1920/1080,1,3000);
 camera.position.z=f;camera.updateMatrixWorld();
 const dims=[[102,273,404,227],[1406,141,410,234],[1406,406,410,180]];
 function resize(){
   const view=window.R20?.view??baseView;
   if(view.w===layout.view.w&&view.h===layout.view.h)return;
   const {x,y,w,h}=view;
   layout=consoleLayout(view);
   // Increase the eye distance as the banks move apart. Their off-axis
   // corners then retain the same depth cues without a wide-angle stretch.
   f=1210*Math.max(w/1920,h/1080);
   camera.fov=Math.atan(540/f)*360/Math.PI;
   camera.far=3000*(f/1210);
   camera.position.z=f;
   if(layout.native)camera.clearViewOffset();
   else camera.setViewOffset(1920,1080,x,y,w,h);
   camera.updateMatrixWorld()
 }
 let visible=false;
 const v=new T.Vector3(),ray=new T.Raycaster(),hit=new T.Vector3();
 const items=dims.map(([x,y,w,h],i)=>{
   const canvas=surface(Math.ceil((w+2*pad)*scale),Math.ceil((h+2*pad)*scale));
   const ctx=canvas.getContext('2d'),tex=new T.CanvasTexture(canvas);
   tex.colorSpace=T.NoColorSpace;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
   const mat=new T.ShaderMaterial({
     transparent:true,depthWrite:false,depthTest:false,uniforms:{ink:{value:tex}},
     vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
     fragmentShader:'uniform sampler2D ink;varying vec2 st;void main(){gl_FragColor=texture2D(ink,st);}'
   });
   const mesh=new T.Mesh(new T.PlaneGeometry(w+pad*2,h+pad*2),mat);
   mesh.frustumCulled=false;scene.add(mesh);
   function map(u,vv){
     v.set(u-w/2,h/2-vv,0).applyMatrix4(mesh.matrixWorld).project(camera);
     const view=layout.view;
     return [960+view.w*.5*v.x,540-view.h*.5*v.y]
   }
   function unproject([u,vv]){
     const view=layout.view;
     ray.setFromCamera({x:2*(u-view.x)/view.w-1,y:1-2*(vv-view.y)/view.h},camera);
     const plane=new T.Plane(new T.Vector3(0,0,1),0).applyMatrix4(mesh.matrixWorld);
     if(!ray.ray.intersectPlane(plane,hit))return [w*.5,h*.5];
     mesh.worldToLocal(hit);return [w*.5+hit.x,h*.5-hit.y]
   }
   function move(d){
     const middle=layout.tall&&!layout.double&&i===1;
     const p=d.panel,a=p.heights[i],side=middle?0:i?1:-1;
     const {x,y,k}=layout.cards[i];
     const depart=s(.04*i,.34+.04*i,p.exit),rise=1-s([15.20,15.48,15.78][i],[15.68,15.96,16.26][i],p.t);
     const z=[5,-48,-16][i]+a*86-135*rise-80*depart;
     const dx=side*(-29*a-9+fadeOut())+(10+9*a)*d.px;
     function fadeOut(){return 128*depart+55*rise}
     const dy=(i===1?-6:i===2?7:0)*a+(6+6*a)*d.py+22*depart+14*rise;
     const yaw=(.306-.221*a+.18*rise+.12*depart)*(layout.tall?(middle?.10:.57):1);
     mesh.rotation.set(.029*(i===1?-1:1)*(1-a)+.023*d.py,-side*yaw+.038*d.px,side*.008*(1-a));
     const hold=(f-z)/f,base=(f-[5,-48,-16][i])/f;
     mesh.scale.set(k*base*(1-.334*yaw),k*base,1);
     mesh.position.set((x+w*k/2-960+dx)*hold,(540-y-h*k/2-dy)*hold,z);
     mesh.updateMatrixWorld(true);
     d.forms[i]=[map(0,0),map(w,0),map(w,h),map(0,h)];
     ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height);
     ctx.setTransform(scale,0,0,scale,pad*scale,pad*scale);tex.needsUpdate=true
   }
   return {map,unproject,ctx,move}
 });
 return {items,dims,get layout(){return layout},
   prepare(t,d){
     visible=!!d?.panel&&t>=14.88&&t<24.82;
     if(!visible)return;
     resize();
     for(const a of items)a.move(d)
   },
   composite(renderer){if(visible)renderer.render(scene,camera)}
 }
}
