import * as T from 'three';
export {T};
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const lerp=(a,b,k)=>a+(b-a)*k, cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const key=(t,ks)=>{ // [[t,v],...] smooth keys
  if(t<=ks[0][0])return ks[0][1];for(let i=1;i<ks.length;i++)if(t<ks[i][0]){const k=ss(ks[i-1][0],ks[i][0],t),a=ks[i-1][1],b=ks[i][1];return Array.isArray(a)?a.map((q,j)=>lerp(q,b[j],k)):lerp(a,b,k)}return ks[ks.length-1][1]};
let seed=7;export const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};export const reseed=s=>{seed=s};
const ramp=(()=>{const n=64,d=new Uint8Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1; // three passes dotNL*.5+.5
  d[i]=255*(ss(-.02,.16,x)*.62+ss(.42,.62,x)*.38)}const t=new T.DataTexture(d,n,1,T.RedFormat);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t})();
let ids=1;
export function mat(color,o={}){const m=new T.MeshToonMaterial({color,gradientMap:ramp,side:o.side??T.FrontSide,map:o.map||null,emissive:o.em||0,emissiveIntensity:o.ei??1,emissiveMap:o.emap||null,vertexColors:!!o.vc});
  const id=o.noline?0:.05+((ids++*.61803)%1)*.95;m.userData.u={value:id};
  m.onBeforeCompile=s=>{s.uniforms.uId=m.userData.u;s.fragmentShader='layout(location=1) out highp vec4 gAux;\nuniform float uId;\n'+s.fragmentShader.replace('#include <dithering_fragment>','gAux=vec4(normalize(normal).xy*.5+.5,uId,vViewPosition.z);')};
  const f=m.onBeforeCompile;m.userData.g={value:new T.Vector4(...(o.grain||[7,7,7,.10]))};
  m.onBeforeCompile=s=>{f(s);s.uniforms.uG=m.userData.g;s.vertexShader='varying vec3 vOP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvOP=position;');
   s.fragmentShader=s.fragmentShader.replace('void main() {',`varying vec3 vOP;uniform vec4 uG;float h3(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
   float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
   void main() {`).replace('#include <color_fragment>','#include <color_fragment>\nfloat gn=n3(vOP*uG.xyz)*.65+n3(vOP*uG.xyz*2.7)*.35;diffuseColor.rgb*=1.+(gn-.5)*2.*uG.w;')};
  m.customProgramCacheKey=()=>'toonaux';return m}
export function mesh(g,m,p,parent){const x=new T.Mesh(g,typeof m==='number'||typeof m==='string'?mat(m):m);if(p)x.position.set(...p);x.castShadow=x.receiveShadow=true;parent&&parent.add(x);return x}
export const box=(w,h,d)=>new T.BoxGeometry(w,h,d);
export function canvasTex(w,h,f,rep){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');f(x,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...rep)}return t}
// smooth closed tube along points; radii may be number or [rx,rz]
export class Tube{constructor(n,m,material,parent){this.n=n;this.m=m;const g=this.g=new T.BufferGeometry();this.p=new Float32Array(n*m*3);g.setAttribute('position',new T.BufferAttribute(this.p,3));const I=[];
   for(let i=0;i<n-1;i++)for(let j=0;j<m;j++){const a=i*m+j,b=i*m+(j+1)%m,c=a+m,d=b+m;I.push(a,b,c,b,d,c)}
   for(let j=1;j<m-1;j++){I.push(0,j+1,j);const o=(n-1)*m;I.push(o,o+j,o+j+1)}
   g.setIndex(I);this.mesh=mesh(g,material,null,parent);this.mesh.frustumCulled=false}
  set(pts,rad,ref=V(0,0,1)){const n=this.n,m=this.m,t=V(),u=V(),w=V();
   for(let i=0;i<n;i++){t.subVectors(pts[Math.min(n-1,i+1)],pts[Math.max(0,i-1)]).normalize();u.crossVectors(Array.isArray(ref)?ref[i]:ref,t);if(u.lengthSq()<1e-4)u.set(1,0,0);u.normalize();w.crossVectors(t,u).normalize();
    const r=rad[i],a=Array.isArray(r)?r[0]:r,b=Array.isArray(r)?r[1]:r;
    for(let j=0;j<m;j++){const q=j/m*Math.PI*2,c=Math.cos(q)*a,s=Math.sin(q)*b,k=(i*m+j)*3;this.p[k]=pts[i].x+u.x*c+w.x*s;this.p[k+1]=pts[i].y+u.y*c+w.y*s;this.p[k+2]=pts[i].z+u.z*c+w.z*s}}
   this.g.attributes.position.needsUpdate=true;this.g.computeVertexNormals()}}
export function tube(pts,rad,material,parent,m=10){const c=new T.CatmullRomCurve3(pts.map(p=>V(...p))),n=pts.length*4,P=[],R=[];for(let i=0;i<n;i++){const k=i/(n-1);P.push(c.getPoint(k));R.push(typeof rad==='function'?rad(k):rad)}const t=new Tube(n,m,material,parent);t.set(P,R);return t.mesh}
export function ik(a,b,l1,l2,pole){const d=V().subVectors(b,a);let L=d.length();const mx=(l1+l2)*.999;if(L>mx){b.copy(a).addScaledVector(d,mx/L);d.subVectors(b,a);L=mx}
  d.normalize();const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x));const p=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();return a.clone().addScaledVector(d,x).addScaledVector(p,h)}
export function limb(a,e,b,n,soft=.28){const P=[],e0=e.clone().lerp(a,soft),e1=e.clone().lerp(b,soft);for(let i=0;i<n;i++){const k=i/(n-1)*3;if(k<1)P.push(a.clone().lerp(e0,k));else if(k<2){const q=k-1;P.push(e0.clone().multiplyScalar((1-q)*(1-q)).addScaledVector(e,2*q*(1-q)).addScaledVector(e1,q*q))}else P.push(e1.clone().lerp(b,k-2))}return P}
export const prof=(k,ks)=>{for(let i=1;i<ks.length;i++)if(k<=ks[i][0]){const q=(k-ks[i-1][0])/(ks[i][0]-ks[i-1][0]),s=q*q*(3-2*q);return ks[i-1][1]+(ks[i][1]-ks[i-1][1])*s}return ks[ks.length-1][1]};
// leaves: cloud of small leaf cards whose normals point out of the blob
export function leaves(blobs,size,material,parent){const P=[],N=[],I=[],C=[];let k=0;for(const[cx,cy,cz,r,n,sq=1]of blobs)for(let i=0;i<n;i++){const u=rnd()*2-1,f=rnd()*6.283,s=Math.sqrt(1-u*u),d=V(s*Math.cos(f),u*sq,s*Math.sin(f)),q=r*(.72+rnd()*.34),c=V(cx,cy,cz).addScaledVector(d,q);
   const nn=d.clone().normalize(),a=V(rnd()-.5,rnd()-.8,rnd()-.5).cross(nn).normalize(),b=nn.clone().cross(a).addScaledVector(nn,.35).normalize(),L=size*(.7+rnd()*.7),w=L*.42;
   for(const[x,y]of[[0,-1],[1,0],[0,1.2],[-1,0]]){P.push(c.x+a.x*x*w+b.x*y*L,c.y+a.y*x*w+b.y*y*L,c.z+a.z*x*w+b.z*y*L);N.push(nn.x,nn.y,nn.z);const g=.8+.4*((i*37%10)/10);C.push(g,g,g)}
   I.push(k,k+1,k+2,k,k+2,k+3);k+=4}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);return mesh(g,material,null,parent)}
export const leafMat=c=>mat(c,{side:T.DoubleSide,noline:true,vc:true});
// soft light beam
export function beam(len,r0,r1,color,k){const g=new T.CylinderGeometry(r1,r0,len,40,1,true);g.translate(0,len/2,0);g.rotateX(Math.PI/2);
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{c:{value:new T.Color(color)},k:{value:k},L:{value:len}},
   vertexShader:'varying vec3 n,v;varying float z;void main(){z=position.z;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}',
   fragmentShader:'layout(location=1) out highp vec4 gAux;uniform vec3 c;uniform float k,L;varying vec3 n,v;varying float z;void main(){float f=abs(dot(normalize(n),normalize(v)));float a=pow(f,2.2)*pow(1.-clamp(z/L,0.,1.),1.6)*k*smoothstep(0.,.05,z/L)*smoothstep(.3,1.6,length(v));gl_FragColor=vec4(c*a,1.);gAux=vec4(0.);}'});
  const x=new T.Mesh(g,m);x.renderOrder=5;return x}
export function glow(size,color,k){const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Color(color)},k:{value:k},s:{value:size}},
   vertexShader:'varying vec2 q;uniform float s;void main(){q=position.xy;vec4 p=modelViewMatrix*vec4(0,0,0,1);p.xy+=position.xy*s;p.z+=.25;gl_Position=projectionMatrix*p;}',
   fragmentShader:'layout(location=1) out highp vec4 gAux;uniform vec3 c;uniform float k;varying vec2 q;void main(){float d=length(q);float a=pow(max(0.,1.-d),2.6)*k;gl_FragColor=vec4(c*a,1.);gAux=vec4(0.);}'});
  const x=new T.Mesh(new T.PlaneGeometry(2,2),m);x.frustumCulled=false;x.renderOrder=6;return x}
