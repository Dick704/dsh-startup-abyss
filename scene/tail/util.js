export const pi=Math.PI,TAU=2*pi,cos=Math.cos,sin=Math.sin,abs=Math.abs;
export const unit=x=>Math.max(0,Math.min(1,x)), mix=(a,b,x)=>a+(b-a)*x;
export function s(a,b,t){let x=unit((t-a)/(b-a));return x*x*(3-2*x)}
export function ease(a,b,t){let x=unit((t-a)/(b-a));return x*x*x*(10+x*(-15+x*6))}
export function out(a,b,t){return 1-(1-unit((t-a)/(b-a)))**3}
export const band=(t,a,b,c,d)=>s(a,b,t)*(1-s(c,d,t));
export const pulse=(t,a,d)=>Math.exp(-(((t-a)/d)**2));
export const random=n=>{let x=Math.sin(n*384.329+93.273)*42746.2;return x-Math.floor(x)};
export function surface(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a}

// First act is camera time. Scanner & exploded geometry share a keyed master clock.
export function engineClock(t){
 const cuts=[[7,7],[8.36,8.94],[9.665,10.93],[9.95,11.56],[10.22,12.53],[11.14,14.31],[11.62,15.02],[12.44,16.29],[12.63,16.49]];
 if(t<7)return t;
 for(let j=1;j<cuts.length;j++){
   const [x,u]=cuts[j-1],[y,v]=cuts[j];
   if(t<y)return mix(u,v,(t-x)/(y-x))
 }
 return 16.5+t-12.63;
}
