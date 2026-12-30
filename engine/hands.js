// hands.js: the hands. Fingers really close round a thing, by its thickness. Nobody "stands beside" a thing any more.
//   pose({hold:[{at:V, axis:V, palm:V, r:.014}, null]})   the hand goes TO a fixed thing (steering wheel, pole, door bolt, bag on the floor, somebody's hand). at/axis/palm in world space:
//        without palm the wrist turns by itself the easy way and the thumb goes to the +axis side (pole: axis up; torch: axis to the light)
//        at = middle of the grip, axis = direction of the bar, palm = where the palm looks to (from the hand to the thing), r = thickness (radius)
//   pose({grip:[{r:.016}, null], hands:.., hdir:.., palm:..})  the hand moves freely and has a thing in it; afterwards p.put(object, 0, {rot, off}) lays the thing INTO the hand
//   grip/hold kind:'pinch' = key, note, needle, ticket between thumb and finger · kind:'flat' = plate, tray on the open palm
//   shapes for the empty hand: shape:['open'|'relax'|'fist'|'point'|'one'|'two'|'three'|'spread'|'soft', ..]
//   ready gestures: {...G.point(0,dir), ...} see G below. p.miss[i] = metres the hand is short of the thing (tools/hands.py reads it)
import {T,V,lerp,cl,ss,Tube,mesh} from './lib.js';
const LEN=[.066,.072,.068,.055],FR=.0128,PT=.019,YC=-.070,N=12;
export const SHAPE={relax:{c:[.34,.42,.50,.58],t:.35},soft:{c:[.16,.24,.32,.42],t:.25},open:{c:[.02,.02,.04,.08],t:.0,s:.35},spread:{c:[0,0,0,.02],t:-.25,s:1},fist:{c:[1.5,1.55,1.58,1.6],t:1.25},point:{c:[.0,1.45,1.55,1.6],t:1.2},one:{c:[.0,1.5,1.55,1.6],t:1.25},two:{c:[.02,.02,1.55,1.6],t:1.3,s:.8},three:{c:[.02,.02,.04,1.6],t:1.35,s:.7},four:{c:[.02,.02,.04,.06],t:1.35,s:.7},thumb:{c:[1.5,1.55,1.58,1.6],t:-1}};
export function mkHand(i,m,parent){const g=new T.Group();parent.add(g);const pm=new Tube(12,18,m,g);const Y=[.012,.002,-.010,-.022,-.034,-.046,-.056,-.066,-.075,-.082,-.087,-.0895],A=[.0215,.0215,.022,.0225,.0225,.0215,.020,.0185,.017,.0145,.010,.004],B=[.0245,.026,.030,.035,.039,.0415,.0425,.0425,.0415,.039,.033,.018];
 pm.set(Y.map(y=>V(0,y,0)),A.map((a,k)=>[a,B[k]]),V(0,0,1));const F=[];for(let k=0;k<5;k++)F.push(new Tube(N,12,m,g));
 const md=mesh(new T.SphereGeometry(1,16,12),m,[(i?-1:1)*.007,-.034,.022],g);md.scale.set(.019,.030,.021);g.userData={F,i};return g}
const tipR=(k,r)=>k<.80?r*lerp(1.04,.93,k/.8):r*.93*Math.sqrt(Math.max(.03,1-Math.pow((k-.80)/.205,2)));
const line=(t,P,r)=>t.set(P,P.map((_,j)=>tipR(j/(N-1),r)),V(0,0,1));
const bez=(a,b,c,d,n)=>[...Array(n)].map((_,i)=>{const t=i/(n-1),u=1-t;return a.clone().multiplyScalar(u*u*u).addScaledVector(b,3*u*u*t).addScaledVector(c,3*u*t*t).addScaledVector(d,t*t*t)});
// middle of the thing in the hand's own space
export const gripAt=(i,g)=>{const n=i?-1:1;return g.kind==='pinch'?V(n*.046,-.112,.020):g.kind==='flat'?V(n*(PT+.004),-.075,.0):V(n*(PT-.001+g.r),YC,0)};
export function setHand(g,spec){const{F,i}=g.userData,n=i?-1:1;
 if(typeof spec==='number')spec={c:[.92,1,1.06,1.12].map(k=>spec*k),t:cl(spec*.9,-.2,1.25)};if(typeof spec==='string')spec=SHAPE[spec];
 const base=k=>V(n*.001,-.074-[.004,.008,.006,0][k],(1.5-k)*.0207);
 if(spec.kind==='flat')spec={c:[.10,.08,.10,.16],t:-.1,s:.4};
 if(spec.kind==='pinch'){const f=(k,c)=>finger(F[k],base(k),LEN[k],c,0,n);f(1,.95);f(2,1.15);f(3,1.3);const tip=V(n*.050,-.117,.020),b=base(0);line(F[0],bez(b,b.clone().add(V(n*.004,-.034,0)),V(n*.026,-.134,.020),tip,N),FR);const a=V(n*.006,-.030,.030);line(F[4],bez(a,V(n*.022,-.040,.052),V(n*.040,-.070,.040),V(n*.042,-.103,.020),N),FR*1.12);return}
 if(spec.r!==undefined){const r=spec.r,C=gripAt(i,spec),R=r+FR*.94,k0=Math.asin(cl(.010/R));
  for(let k=0;k<4;k++){const L=LEN[k]*1.04,z=base(k).z*.95,P=[base(k)];for(let j=1;j<N;j++){const f=k0+Math.min(L/R,4.9)*j/(N-1);P.push(V(C.x-n*Math.cos(f)*R,C.y-Math.sin(f)*R,z))}line(F[k],P,FR)}
  const Rt=r+FR*1.08,a=V(n*.004,-.026,.029),top=f=>V(C.x-n*Math.cos(f)*Rt,C.y+Math.sin(f)*Rt,.026),L=.070,P=[],arc=cl((L-.030)/Rt,.35,2.3),f0=1.05,q=bez(a,V(n*.012,-.030,.040),top(f0-.5).add(V(0,.004,.008)),top(f0),6);for(let j=0;j<6;j++)P.push(q[j]);for(let j=1;j<=N-6;j++){const k=j/(N-6);const p=top(f0+arc*k);p.z=lerp(.026,.013,k);P.push(p)}line(F[4],P,FR*1.12);return}
 const s=spec.s||0;for(let k=0;k<4;k++)finger(F[k],base(k),LEN[k],spec.c[k],(1.5-k)*.12*s,n);
 // thumb: t -1 straight up, 0 beside the palm, 1.25 laid over the fist
 const t=spec.t??.3,a=V(n*.004,-.024,.030);let P;if(t>.9){const x=n*(.050+.004*(1.6-spec.c[1]));P=bez(a,V(n*.024,-.034,.050),V(x,-.056,.040),V(x-n*.002,-.074,-.004),N)}
 else{const u=cl(t,0,.9)/.9,o=cl(-t);const e=V(n*lerp(.012,.040,u),lerp(-.074,-.078,u),lerp(.066,.036,u)).lerp(V(n*.004,.022,.076),o);P=bez(a,V(n*lerp(.008,.020,u),-.034+.02*o,.048),V(n*lerp(.010,.032,u),lerp(-.054,-.058,u)+.055*o,lerp(.064,.048,u)),e,N)}line(F[4],P,FR*1.12)}
function finger(t,b,L,c,sp,n){const P=[b.clone()];let p=b.clone();const M=4;for(let j=1;j<N;j++){for(let q=0;q<M;q++){const u=(j-1+(q+.5)/M)/(N-1),a=.05+c*(.92*ss(-.03,.14,u)+1.05*ss(.34,.56,u)+.72*ss(.66,.84,u)),d=L/(N-1)/M;p=p.clone().add(V(n*Math.sin(a)*d,-Math.cos(a)*Math.cos(sp)*d,Math.sin(sp)*Math.cos(a)*d))}P.push(p)}line(t,P,FR)}
// side of the thumb from the direction of the fingers and the way the palm looks
export const thumbSide=(i,dir,palm)=>{const y=dir.clone().normalize().negate(),x=palm.clone().multiplyScalar(i?-1:1);x.addScaledVector(y,-x.dot(y)).normalize();return x.cross(y)};
// where must the wrist be, so that the grip is exactly on the thing: all in the person's own space
export function aimHand(i,h,near){const z=h.axis.clone().normalize(),n=i?-1:1;if(h.free||!h.palm){const el=near.clone().add(V(i?.06:-.06,-.26,-.02)),y0=V().subVectors(el,h.at);y0.addScaledVector(z,-y0.dot(z)).normalize();h={...h,keep:true,palm:V().crossVectors(y0,z).multiplyScalar(n)}}
 const x=h.palm.clone().addScaledVector(z,-h.palm.dot(z)).normalize().multiplyScalar(n);let y=V().crossVectors(z,x);
 if(!h.keep&&y.dot(V().subVectors(near,h.at))<0){z.negate();y.negate()}const c=gripAt(i,h);return{W:h.at.clone().addScaledVector(x,-c.x).addScaledVector(y,-c.y).addScaledVector(z,-c.z),dir:y.clone().negate(),z}}
// a hand on a ring: steering wheel, pot rim, hoop. o = the ring (lies in its own x-y plane), R its radius, r thickness, a = angle from the top; the thumb points up
export const ring=(o,R,r,a)=>{o.updateWorldMatrix(true,false);const f=b=>o.localToWorld(V(Math.sin(b)*R,Math.cos(b)*R,0)),p=f(a),ax=f(a+.02).sub(p);if(ax.y<0)ax.negate();return{at:p,axis:ax,r}};
// a thing that points somewhere (torch, stick, gun of water): the hand of the pose stays about where it is, the thing looks to "to"
export const aimAt=(p,i,q,to,r)=>{const w=q.hands[i].clone().multiplyScalar(p.s.k||1).applyAxisAngle(V(0,1,0),q.ry||0).add(V(q.x||0,q.y||0,q.z||0)),ax=to.clone().sub(w).normalize(),h=[null,null];h[i]={at:w.addScaledVector(ax,.05),axis:ax,r};return h};
// ---------- ready gestures. i: 0 right hand, 1 left hand. k 0..1 raises it. Heights fit everybody (the body is scaled as a whole).
const two=(i,o)=>{const r={};for(const k in o){r[k]=[null,null];r[k][i]=o[k]}if(o.hands)o.hands.rel=true;return r},d=i=>i?1:-1;
const rest=i=>V(d(i)*.25,.80,.06),up=(i,p,k)=>rest(i).lerp(p,ss(0,1,k));
export const G={
 both:(a,b)=>{const r={};for(const k of new Set([...Object.keys(a),...Object.keys(b)]))r[k]=[a[k]?.[0]??b[k]?.[0]??null,a[k]?.[1]??b[k]?.[1]??null];return r},
 rest:(i,s=0)=>two(i,{hands:V(d(i)*.235,.765,.045+s*.16),hdir:V(d(i)*.04,-1,.10+s*.3),palm:V(-d(i),0,-.25),shape:'relax'}),
 point:(i,dir,k=1)=>{const u=dir.clone().normalize(),S=V(d(i)*.15,1.245,0);return two(i,{hands:up(i,S.addScaledVector(u,.455),k),hdir:k>.5?u:V(0,-1,.3),palm:V(-d(i),-.25,0),pole:V(d(i)*.6,-1,-.3),shape:k>.4?'point':'relax'})},
 stop:(i,k=1)=>two(i,{hands:up(i,V(d(i)*.215,1.20,.36),k),hdir:V(d(i)*.10,1,.02),palm:V(0,0,1),pole:V(d(i)*.7,-1,-.2),shape:'open'}),
 count:(i,n,k=1)=>two(i,{hands:up(i,V(d(i)*.255,1.27,.27),k),hdir:V(d(i)*.12,1,0),palm:V(0,0,1),pole:V(d(i)*.6,-1,-.2),shape:['fist','one','two','three','four','spread'][n]}),
 shush:(i,k=1)=>two(i,{hands:up(i,V(d(i)*.030,1.350,.232),k),hdir:V(-d(i)*.13,1,.0),palm:V(-d(i),0,-.35),pole:V(d(i)*.9,-.8,.1),shape:'one'}),
 tell:(i,k=1)=>two(i,{hands:up(i,V(d(i)*.27,1.02,.30),k),hdir:V(d(i)*.30,.30,1),palm:V(-d(i)*.25,1,-.15),pole:V(d(i)*.5,-1,-.5),shape:'soft'}),
 hip:i=>two(i,{hands:V(d(i)*.196,.90,.045),hdir:V(-d(i)*.55,-.35,.75),palm:V(-d(i),0,-.45),pole:V(d(i),.1,-.7),shape:'soft'}),
 mouth:(i,k=1)=>two(i,{hands:up(i,V(d(i)*.088,1.395,.222),k),hdir:V(-d(i)*.86,.52,.02),palm:V(-.0,0,-1),pole:V(d(i)*.8,-1,.1),shape:'soft'}),
 head:(i,k=1)=>two(i,{hands:up(i,V(d(i)*.235,1.60,.045),k),hdir:V(-d(i)*.35,.9,-.12),palm:V(-d(i),0,-.1),pole:V(d(i),.1,-.1),shape:'soft'}),
 chest:(i,k=1)=>two(i,{hands:up(i,V(d(i)*.085,1.155,.180),k),hdir:V(-d(i)*.92,.38,.02),palm:V(0,0,-1),pole:V(d(i),-.7,-.1),shape:'soft'})};
