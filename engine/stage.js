// stage.js: canvas, camera, light helpers and the finishing look (outline, fog, glow, colours, smooth edges). An episode never touches this file.
//   import {W,H,S,cam,light,look,expose} from '../../engine/stage.js'
//   expose(frame, END, CUTS)   frame(t) moves everything and returns the fade (1 = full picture, 0 = black)
import {T,V} from './lib.js';
export const W=window.PW||1920,H=window.PH||1080;const HH=H;
await document.fonts.load('40px Bangla','রাত');
export const R=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});R.setSize(W,HH,false);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.NoToneMapping;document.body.appendChild(R.domElement);
export const S=new T.Scene(),cam=new T.PerspectiveCamera(38,W/HH,.05,400);
export const light={
 sky:(top='#5a78c8',ground='#1c2438',k=.95)=>{const l=new T.HemisphereLight(top,ground,k);S.add(l);return l},
 // moon or sun: follows the action with aim(focus), so that the shadow stays sharp
 far:(c='#7d9fe8',k=1,dir=[-15,14,-22],half=13)=>{const m=new T.DirectionalLight(c,k);m.castShadow=true;m.shadow.mapSize.set(2048,2048);Object.assign(m.shadow.camera,{left:-half,right:half,top:half,bottom:-half,near:1,far:70});m.shadow.bias=-.0006;m.shadow.normalBias=.03;S.add(m,m.target);m.aim=f=>{m.target.position.copy(f);m.position.copy(f).add(V(...dir).multiplyScalar(1.1))};return m},
 spot:(c,k,dist,angle,soft,size=1024)=>{const l=new T.SpotLight(c,k,dist,angle,soft,1.1);l.castShadow=true;l.shadow.mapSize.set(size,size);l.shadow.bias=-.0008;l.shadow.normalBias=.02;l.shadow.camera.near=.1;S.add(l,l.target);return l},
 point:(c,k,dist,p,decay=1.2)=>{const l=new T.PointLight(c,k,dist,decay);p&&l.position.set(...p);S.add(l);return l},
 rim:(c='#86a8ff')=>{const l=new T.DirectionalLight(c,0);S.add(l,l.target);return l}};
export const look=(p,c,roll)=>{cam.position.set(...p);cam.up.set(0,1,0);cam.lookAt(...c);cam.rotateZ(roll||0)};
// ------------ composite
const rt=new T.WebGLRenderTarget(W,HH,{count:2,type:T.HalfFloatType,samples:4,depthBuffer:true});
const Q=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,uniforms:{a:{value:rt.textures[0]},b:{value:rt.textures[1]},bm:{value:null},px:{value:new T.Vector2(1/W,1/HH)},t:{value:0},f:{value:1},k:{value:HH/1080}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0,1);}',
 fragmentShader:`varying vec2 v;uniform sampler2D a,b,bm;uniform vec2 px;uniform float t,f,k;
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+t)*43758.5453);}
 float edge(vec2 u,float w){vec4 c=texture2D(b,u);float e=0.;vec2 o[4];o[0]=vec2(1,0);o[1]=vec2(0,1);o[2]=vec2(.7,.7);o[3]=vec2(-.7,.7);
  for(int i=0;i<4;i++){vec4 p=texture2D(b,u+o[i]*px*w),q=texture2D(b,u-o[i]*px*w);float d=min(c.w,min(p.w,q.w));float near=p.w<q.w?p.z:q.z;float dz=abs(p.w+q.w-2.*c.w)/(d*.035+.012);
   float n=length(p.xy-q.xy);float id=abs(p.z-q.z);float on=step(.045,min(near,c.z+step(c.w,p.w+.001)*0.+near));
   float g=max(max(smoothstep(.9,1.7,dz),smoothstep(.012,.03,id)),smoothstep(.55,.85,n)*step(abs(p.w-q.w),.3));e=max(e,g*on*(1.-smoothstep(16.,34.,d)));}return e;}
 void main(){vec3 c=texture2D(a,v).rgb;vec4 g=texture2D(b,v);float d=g.w;
  float e=edge(v,1.15*k);c=mix(c,c*.10+vec3(.004,.003,.008),e*.88);
  float fg=1.-exp(-max(0.,min(d,120.)-7.)*.014);c=mix(c,vec3(.040,.066,.125),fg*(d>800.?0.:.92));
  // soft bloom from bright places
  c+=texture2D(bm,v).rgb*.55;
  c=c*1.28;c=c/(1.+max(max(c.r,max(c.g,c.b))-.62,0.)*.62); // soft shoulder, colour stays
  float l=dot(c,vec3(.3,.55,.15));c=mix(vec3(l),c,.99);c+=vec3(.004,.007,.018);
  vec2 q=v-.5;c*=1.-dot(q,q)*.62;c=pow(max(c,0.),vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.22);c+=(h(v*900.)-.5)*.012;gl_FragColor=vec4(c*f,1.);}`}));
const qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1);qs.add(Q);Q.frustumCulled=false;
const bw=W>>2,bh=HH>>2,mk=(w,h,ty)=>new T.WebGLRenderTarget(w,h,{type:ty||T.HalfFloatType,depthBuffer:false}),b1=mk(bw,bh),b2=mk(bw,bh),ld=mk(W,HH,T.UnsignedByteType);
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0,1);}',PM=(u,f)=>new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:VS,fragmentShader:f});
const mB=PM({a:{value:rt.textures[0]},px:{value:new T.Vector2(1/W,1/HH)}},'varying vec2 v;uniform sampler2D a;uniform vec2 px;void main(){vec3 s=vec3(0);for(int i=0;i<4;i++)for(int j=0;j<4;j++)s+=max(texture2D(a,v+(vec2(i,j)-1.5)*px).rgb-.85,0.);gl_FragColor=vec4(min(s/16.,2.),1.);}');
const mG=PM({a:{value:null},d:{value:new T.Vector2()}},'varying vec2 v;uniform sampler2D a;uniform vec2 d;void main(){vec3 s=vec3(0);float w=0.;for(int i=-9;i<=9;i++){float g=exp(-float(i*i)/32.);s+=texture2D(a,v+d*float(i)).rgb*g;w+=g;}gl_FragColor=vec4(s/w,1.);}');
const mF=PM({a:{value:ld.texture},px:{value:new T.Vector2(1/W,1/HH)}},`varying vec2 v;uniform sampler2D a;uniform vec2 px;float L(vec3 c){return dot(c,vec3(.3,.59,.11));}
 void main(){vec3 m=texture2D(a,v).rgb;float nw=L(texture2D(a,v+vec2(-1,1)*px).rgb),ne=L(texture2D(a,v+vec2(1,1)*px).rgb),sw=L(texture2D(a,v+vec2(-1,-1)*px).rgb),se=L(texture2D(a,v+vec2(1,-1)*px).rgb),M=L(m);float lo=min(M,min(min(nw,ne),min(sw,se))),hi=max(M,max(max(nw,ne),max(sw,se)));
 if(hi-lo<max(.03,hi*.09)){gl_FragColor=vec4(m,1.);return;}vec2 d=vec2((sw+se)-(nw+ne),(nw+sw)-(ne+se));float r=max((nw+ne+sw+se)*.03,.008),q=1./(min(abs(d.x),abs(d.y))+r);d=clamp(d*q,-8.,8.)*px;
 vec3 A=.5*(texture2D(a,v+d*(1./3.-.5)).rgb+texture2D(a,v+d*(2./3.-.5)).rgb),B=A*.5+.25*(texture2D(a,v-d*.5).rgb+texture2D(a,v+d*.5).rgb);float l=L(B);gl_FragColor=vec4((l<lo||l>hi)?A:B,1.);}`);
const mC=Q.material;mC.uniforms.bm.value=b1.texture;const go=(m,t)=>{Q.material=m;R.setRenderTarget(t);R.render(qs,qc)};
function draw(t,fade=1){R.setRenderTarget(rt);R.setClearColor(0,1);R.clear();R.render(S,cam);mC.uniforms.t.value=t%7;mC.uniforms.f.value=fade;
 go(mB,b1);for(let k=0;k<2;k++){mG.uniforms.a.value=b1.texture;mG.uniforms.d.value.set((k+1)/bw,0);go(mG,b2);mG.uniforms.a.value=b2.texture;mG.uniforms.d.value.set(0,(k+1)/bh);go(mG,b1)}
 go(mC,ld);go(mF,null)}

export function expose(frame,END,CUTS){const go=t=>{const f=frame(t);cam.updateProjectionMatrix();draw(t,f===undefined?1:f)};
 window.frame=t=>{go(t);return R.domElement.toDataURL('image/jpeg',.96)};window.move=t=>{const f=frame(t);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);return f};window.CAMP=()=>[...cam.position.toArray(),cam.fov];window.INVIEW=(x,y,z)=>{const p=V(x,y,z).project(cam);return p.z<1&&Math.abs(p.x)<1&&Math.abs(p.y)<1};window.END=END;window.CUTS=CUTS;window.READY=true}
