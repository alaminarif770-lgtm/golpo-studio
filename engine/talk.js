// talk.js: who speaks when, and what his mouth does.   const say=talker(LINES,STEP);  const q=say('bablu',t);  q.on, q.mouth=[open,width], q.open (0..1)
import {cl,lerp} from './lib.js';
export const talker=(L,STEP)=>(who,t)=>{for(const l of L)if(l.who===who&&t>=l.a-.02&&t<=l.z+.10){const f=(t-l.a)/STEP-.5,i=Math.floor(f),g=j=>l.m[j]||[0,.85],k=cl((f-i)*1.6-.3),a=g(i),b=g(i+1);const o=lerp(a[0],b[0],k);return{on:true,open:o,mouth:[o*.62,lerp(a[1],b[1],k)],line:l}}return{on:false,open:0,mouth:[0,.88]}};
// turn the head (and the rest with the eyes) to a point:  aim([x,z,eye height],ry,[x,y,z]) -> {head:[yaw,pitch], gaze:[x,y]}
export const aim=(p,ry,to,part=.7)=>{let a=Math.atan2(to[0]-p[0],to[2]-p[1])-ry;a=Math.atan2(Math.sin(a),Math.cos(a));const d=Math.hypot(to[0]-p[0],to[2]-p[1]),b=-Math.atan2(to[1]-p[2],d),y=cl(a*part,-1.15,1.15),q=cl(b*part,-.5,.5);return{head:[y,q],gaze:[cl((a-y)*1.6,-1,1),cl(-(b-q)*1.8,-1,1)]}};
export const blinks=(t,seed)=>{let k=0;for(let i=-1;i<2;i++){const n=Math.floor(t/3.1)+i,b=n*3.1+((Math.sin(n*12.9+seed*78.2)*43758.5)%1+1)%1*2.2;k=Math.max(k,1-Math.abs(t-b)/.085)}return cl(k)};
