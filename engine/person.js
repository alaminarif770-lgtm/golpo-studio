import {T,V,lerp,cl,ss,mat,mesh,Tube,tube,ik,limb,prof,rnd} from './lib.js';
const PI=Math.PI;
export class Person{
 constructor(s,scene){this.s=s={H:.165,W:.158,D:.156,skin:'#c98a55',shirt:'#e07b2c',pants:'#3d4a63',hair:'#1b1614',belly:0,sh:.205,...s};
  this.root=new T.Group();scene.add(this.root);const sk=this.sk=()=>mat(s.skin),R=this.root;
  this.torso=new Tube(22,28,mat(s.shirt),R);this.neck=new Tube(8,14,sk(),R);
  this.arm=[0,1].map(()=>new Tube(20,14,sk(),R));this.slv=[0,1].map(()=>new Tube(14,16,mat(s.shirt),R));
  this.leg=[0,1].map(()=>new Tube(20,16,mat(s.pants),R));this.shin=[0,1].map(()=>new Tube(6,12,sk(),R));
  this.foot=[0,1].map(i=>{const g=new T.Group();R.add(g);const f=mesh(new T.SphereGeometry(1,20,14),sk(),[0,.045,.055],g);f.scale.set(.047,.04,.125);
    for(let k=0;k<5;k++){const q=mesh(new T.SphereGeometry(1,8,6),sk(),[(k-2)*.017*(i?1:-1),.034,.165-Math.abs(k-(1))*.009],g);q.scale.set(.0105,.012,.017)}
    const so=mesh(new T.CylinderGeometry(1,1,1,24),mat('#2b211d'),[0,.009,.06],g);so.scale.set(.056,.018,.14);
    tube([[-.05,.02,.07],[-.03,.082,.075],[0,.092,.08],[.03,.082,.075],[.05,.02,.07]],.012,mat(s.strap||'#7a1f1f'),g,8);return g});
  this.hand=[0,1].map(i=>this.mkHand(i));
  this.head=new T.Group();R.add(this.head);this.mkHead();this.mkExtra()}
 mkHand(i){const g=new T.Group();this.root.add(g);const pm=mesh(new T.SphereGeometry(1,16,12),this.sk(),[0,-.045,0],g);pm.scale.set(.026,.05,.042);
  const F=[];for(let k=0;k<5;k++)F.push(new Tube(9,9,this.sk(),g));g.userData={F,i};return g}
 setHand(g,curl){const{F}=g.userData,sd=g.userData.i?1:-1;for(let k=0;k<4;k++){const z=(1.5-k)*.02,P=[V(0,-.078,z)],L=[.03,.034,.031,.024][k];let a=.12+curl*.5,p=P[0].clone();
    for(let j=0;j<8;j++){const q=j/7;p=p.clone().add(V(-sd*Math.sin(a)*L*.36,-Math.cos(a)*L*.36,0));P.push(p);a+=curl*.42}
    F[k].set(P,P.map((_,j)=>.0118*(j>7?.55:1)),V(0,0,1))}
   const P=[V(0,-.03,.03)];let a=.75,p=P[0].clone();for(let j=0;j<8;j++){p=p.clone().add(V(-sd*.0055*curl*(j>2?1.6:.4),-Math.cos(a)*.0105,Math.sin(a)*.0105));P.push(p);a-=.1+curl*.12}F[4].set(P,P.map((_,j)=>.0135*(j>7?.55:1)),V(1,0,0))}
 surf(x,y,o=0){const{W,H,D}=this.s;const yy=cl(y,-.97,.97),r=Math.sqrt(1-yy*yy),a=x/Math.max(.25,r);return V(Math.sin(a)*r*(W+o)*this.jaw(yy),yy*(H+o),Math.cos(a)*r*(D+o)*this.jaw(yy))}
 jaw(y){return 1+(this.s.jaw||0)*ss(.1,-.7,y)-.05*ss(.2,1,y)}
 mkHead(){const s=this.s,h=this.head,{W,H,D}=s;const g=new T.SphereGeometry(1,56,42),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),j=this.jaw(y);p.setXYZ(i,p.getX(i)*W*j,y*H,p.getZ(i)*D*j)}g.computeVertexNormals();
  const n=g.attributes.normal,m=57;for(let r=0;r<=42;r++){const a=r*m,b=a+m-1,q=V(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,q.x,q.y,q.z);n.setXYZ(b,q.x,q.y,q.z)}
  mesh(g,this.sk(),null,h);
  for(const x of[-1,1]){const e=new T.Group();e.position.set(x*W*.985,-.008,-.012);e.rotation.y=x*.35;h.add(e);const o=mesh(new T.SphereGeometry(1,18,14),this.sk(),null,e);o.scale.set(.018,.042,.029);const q=mesh(new T.SphereGeometry(1,14,10),mat(new T.Color(s.skin).multiplyScalar(.7)),[x*.009,.002,.004],e);q.scale.set(.012,.026,.016)}
  const np=this.surf(0,-.13);const no=mesh(new T.SphereGeometry(1,22,16),this.sk(),[0,np.y,np.z+.004],h);no.scale.set(.021*(s.nose||1),.019*(s.nose||1),.024*(s.nose||1));
  tube([[0,np.y+.05,np.z-.006],[0,np.y+.02,np.z+.006],[0,np.y,np.z+.008]],k=>.006+.008*k,this.sk(),h,10);
  // eyes
  this.eye=[-1,1].map(x=>{const g=new T.Group(),p=this.surf(x*.40,.16,-.030);g.position.copy(p);g.rotation.set(-.04,x*.33,0);h.add(g);g.scale.set(1,1.17,.92);const r=.047,cap=(rr,a,c,em)=>{const G=new T.SphereGeometry(rr,64,20,0,PI*2,0,a);G.rotateX(PI/2);const q=mesh(G,mat(c,{noline:em!==undefined&&em<0,em:em>0?c:0,ei:em>0?em:0}));q.castShadow=false;q.receiveShadow=false;return q};
    const wh=mesh(new T.SphereGeometry(r,28,20),mat('#fffaf0',{em:'#fffaf0',ei:s.eg??.10}),null,g);wh.castShadow=false;wh.receiveShadow=false;const ir=new T.Group();g.add(ir);ir.add(cap(r*1.018,.52,s.iris||'#5a3216'),cap(r*1.036,.31,'#0b0706',-1));
    const hl=cap(r*1.05,.13,'#ffffff',1);hl.rotation.set(-.24,.22,0);const h2=cap(r*1.05,.06,'#ffffff',1);h2.rotation.set(.22,-.2,0);ir.add(hl,h2);
    const lidc=new T.Color(s.skin).multiplyScalar(.93),lid=(d,rr)=>{const G=new T.SphereGeometry(rr,28,14,0,PI*2,0,PI/2);const q=mesh(G,mat(lidc,{side:T.DoubleSide}));const pv=new T.Group();pv.add(q);g.add(pv);q.castShadow=false;return pv};
    const up=lid(1,r*1.085),lo=lid(-1,r*1.075);const li=mesh(new T.TorusGeometry(r*1.085,.0034,6,36,PI),mat('#1a0f0b'));li.rotation.x=PI/2;li.castShadow=false;up.add(li);return{ir,up,lo,x}});
  this.brow=[-1,1].map(x=>new Tube(10,8,mat(s.hair,{side:T.DoubleSide}),h));
  // mouth
  const M=20;this.M=M;const mk=(c,o)=>{const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(new Float32Array(M*2*3),3));const I=[];for(let i=0;i<M-1;i++)I.push(i,i+M,i+1,i+1,i+M,i+M+1);G.setIndex(I);const q=mesh(G,mat(c,o),null,h);q.frustumCulled=false;q.castShadow=false;return q};
  this.mIn=mk('#4a1210',{side:T.DoubleSide});this.mT=mk('#fff6e6',{side:T.DoubleSide});this.mTg=mk('#c4524a',{side:T.DoubleSide});this.lipU=new Tube(M,8,mat(s.lip||new T.Color(s.skin).multiplyScalar(.62)),h);this.lipL=new Tube(M,8,mat(s.lip||new T.Color(s.skin).multiplyScalar(.68)),h);
  if(s.hairstyle!=='none')this.mkHair();if(s.mous){for(const x of[-1,1]){const P=[];for(let i=0;i<=6;i++){const k=i/6,q=this.surf(x*(.02+k*.44),-.33-.13*k*k+(k>.8?.03:0),.008);P.push([q.x,q.y,q.z])}tube(P,k=>.0185*Math.sqrt(Math.max(.02,1-k*k*.93)),mat(s.mousc||s.hair),h,10)}}
  if(s.beard){const G=new T.BufferGeometry(),P=[],I=[],A=34,B=12;for(let i=0;i<=A;i++)for(let j=0;j<=B;j++){const a=-1.45+2.9*i/A,k=j/B,top=-.50+.38*Math.pow(Math.abs(a)/1.45,2.4)-.0*k,y=lerp(top,-.985,k),q=this.surf(a*Math.max(.3,Math.sqrt(1-y*y)),y,.012*Math.sin(PI*Math.min(1,k*1.4+.12))+.006);if(k>.5)q.y-=.028*(k-.5)*2*(1-Math.abs(a)/1.8);P.push(q.x,q.y,q.z)}
    for(let i=0;i<A;i++)for(let j=0;j<B;j++){const a=i*(B+1)+j,b=a+B+1;I.push(a,a+1,b,b,a+1,b+1)}G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setIndex(I);G.computeVertexNormals();mesh(G,mat(s.beardc||s.hair,{side:T.DoubleSide}),null,h)}}
 mkHair(v){const s=this.s,A=72,B=v?26:16,P=[],I=[];for(let i=0;i<=A;i++){const f=i/A*PI*2,c=Math.cos(f)/*front*/,ab=Math.abs(Math.atan2(Math.sin(f),c));// 0 front..pi back
    const line=v?prof(ab,[[0,.70],[.55,.64],[.86,.30],[1.02,-.25],[1.12,-.80],[1.25,-.96],[PI,-.98]]):prof(ab,[[0,s.fr??.66],[.55,(s.fr??.66)+.02],[1.0,.30],[1.32,-.02],[1.5,-.06],[1.75,.12],[2.1,-.32],[PI,-.5]])+(s.flat?0:.018)*Math.sin(f*17);
    for(let j=0;j<=B;j++){const k=j/B,th=k*Math.acos(cl(line,-1,1)),y=Math.cos(th),r=Math.sin(th),o=v?.030+.005*Math.sin(f*7+k*9)-(j===B?.030:0):(s.flat?.004:.017+.007*Math.sin(f*9+k*5))*Math.pow(1-k**6,.5)+(j===B?-.006:.002)+(s.puff||0)*Math.max(0,c)*Math.sin(PI*k)*.6;
     P.push(Math.sin(f)*r*(s.W+o)*this.jaw(y),y*(s.H+o),Math.cos(f)*r*(s.D+o)*this.jaw(y))}}
   for(let i=0;i<A;i++)for(let j=0;j<B;j++){const a=i*(B+1)+j,b=a+B+1;I.push(a,a+1,b,b,a+1,b+1)}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setIndex(I);G.computeVertexNormals();mesh(G,mat(v||s.hair,{side:T.DoubleSide}),null,this.head);if(v)return;
   if(s.tuft)for(let i=0;i<13;i++){const x=(i/12-.5)*1.5,q=this.surf(x*.50,.86-.1*x*x,.012),e=this.surf(x*.72+.08,.63+.05*Math.sin(i*2.4),.020),m=this.surf(x*.62+.04,.78,.036);tube([[q.x,q.y,q.z],[m.x,m.y,m.z],[e.x,e.y,e.z]],k=>.017*(1-k*.86),mat(s.hair),this.head,8)}}
 mkExtra(){const s=this.s;if(s.veil)this.mkHair(s.veil);if(s.gamcha){this.gam=new Tube(26,12,mat('#ffffff',{map:null}),this.root);const m=mat(s.gamcha);this.gam.mesh.material=m;this.gamE=[0,1].map(()=>new Tube(12,12,mat(s.gamcha),this.root));this.gamS=[0,1].map(()=>[.3,.55,.8].map(()=>new Tube(4,12,mat(s.gamcha2||'#f3e6cf'),this.root)))}
  if(s.cap){const g=new T.Group();this.head.add(g);const c=mesh(new T.CylinderGeometry(.128,.150,.075,40),mat(s.cap),[0,.118,-.008],g);const t=mesh(new T.SphereGeometry(.128,36,10,0,PI*2,0,PI/2),mat(s.cap),[0,.155,-.008],g);t.scale.y=.22;tube([...Array(25)].map((_,i)=>{const a=i/24*PI*2;return[Math.sin(a)*.151,.084,Math.cos(a)*.151-.008]}),.005,mat('#d8c9a0'),g,6)}}
 pose(q){const s=this.s,R=this.root;q={x:0,z:0,y:0,ry:0,lean:0,twist:0,side:0,hip:.83,curl:[.35,.35],gaze:[0,0],lid:0,lidL:0,brow:[0,0],mouth:[0,1,0],head:[0,0,0],...q};this.q=q;
  R.position.set(q.x,q.y,q.z);R.rotation.y=q.ry;const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(q.lean,q.twist,q.side,'YXZ'));m.setPosition(0,q.hip,q.hz||0);const L=(x,y,z)=>V(x,y,z).applyMatrix4(m);this.L=L;
  const bl=s.belly,sh=s.sh,ks=[[-.19,.180+bl*.2,.142+bl*.4],[-.10,.168+bl*.25,.130+bl*.4],[0,.150+bl*.5,.118+bl*.8],[.12,.146+bl*.6,.118+bl],[.26,.158+bl*.3,.120+bl*.6],[.38,sh-.03,.112+bl*.15],[.45,sh-.028,.092],[.495,sh*.60,.072],[.525,.072,.06]];
  const P=[],Rr=[];for(let i=0;i<22;i++){const y=-.19+.715*i/21;const g=j=>prof(y,ks.map(k=>[k[0],k[j]]));P.push(L(0,y,bl*.35*ss(-.1,.1,y)*(1-ss(.1,.4,y))-.012*ss(.3,.5,y)));Rr.push([g(1),g(2)])}this.torso.set(P,Rr,V(0,0,1).applyMatrix4(new T.Matrix4().extractRotation(m)));
  const nb=L(0,.48,-.006),hc=L(0,.705+(q.neck||0),.022+(q.hf||0));this.head.position.copy(hc);this.head.rotation.set(q.lean*.35+q.head[1],q.twist*.5+q.head[0],q.head[2],'YXZ');
  const nt=V(0,-s.H*.62,-.02).applyEuler(this.head.rotation).add(hc);this.neck.set([...Array(8)].map((_,i)=>nb.clone().lerp(nt,i/7)),Array(8).fill(.050+(s.nk||0)));
  for(const i of[0,1]){const d=i?1:-1,S=L(d*(sh-.052),.425,-.008),W=(q.hands?.[i]||L(d*.26,-.05,.06)).clone(),pole=(q.pole?.[i]||V(d*.55,-.5,-1)),E=ik(S,W,.265,.245,pole);const A=limb(S,E,W,20,.25);this.arm[i].set(A,A.map((_,k)=>prof(k/19,[[0,.018],[.12,.040],[.4,.040],[.55,.036],[.7,.037],[1,.025]])),V(0,0,1));
    const fl=s.long?.98:.36;const C=[];for(let k=0;k<14;k++){const u=k/13*fl*19,a=Math.floor(u);C.push(A[a].clone().lerp(A[Math.min(19,a+1)],u-a))}this.slv[i].set(C,C.map((_,k)=>k===0?.030:k===1?.052:prof(k/13,[[0,.060],[.3,.063],[1,s.long?.040:.060]])),V(0,0,1));
    const h=this.hand[i],dir=V().subVectors(W,E).normalize();if(q.hdir?.[i])dir.copy(q.hdir[i]).normalize();const y=dir.clone().negate(),zz=(q.hz2?.[i]||V(0,0,1)).clone();zz.addScaledVector(y,-zz.dot(y)).normalize();const x=V().crossVectors(y,zz);h.position.copy(W);h.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,zz));this.setHand(h,q.curl[i]);
    const f=q.feet?.[i]||{x:d*.095,y:0,z:0,a:0},H=V(d*.082,q.hip-.06,q.hz||0),an=V(f.x,f.y+.075+Math.max(0,Math.sin(f.a))*.10,f.z-(f.a>0?.02:0)),an0=an.clone(),K=ik(H,an,.40,.385,V(d*.10,0,1));const Q=limb(H,K,an,20,.22);const cut=s.rolled?15:19;const G=Q.slice(0,cut+1);while(G.length<20)G.push(G[G.length-1].clone().addScaledVector(V().subVectors(Q[cut],Q[cut-1]),.02));
    this.leg[i].set(G,G.map((_,k)=>k>cut?.052:prof(k/cut,[[0,.045],[.12,.066],[.32,.080],[.55,.070],[1,s.rolled?.066:.058]])),V(0,0,1));const Z=[];for(let k=0;k<6;k++)Z.push(Q[13].clone().lerp(an.clone().add(V(0,-.03,0)),k/5));this.shin[i].set(Z,Z.map((_,k)=>[.042,.044,.042,.037,.032,.033][k]));
    this.foot[i].position.set(f.x+an.x-an0.x,f.y+an.y-an0.y,f.z+an.z-an0.z);this.foot[i].rotation.set(f.a,d*.12,0)}
  // face
  for(const e of this.eye){const gx=cl(q.gaze[0],-1,1)*.52-e.x*.10,gy=cl(q.gaze[1],-1,1)*.42;e.ir.rotation.set(-gy,gx,0);const sq=q.lid;e.up.rotation.x=lerp(-.98,.62,sq)+gy*-.12*(1-sq);e.lo.rotation.x=PI+lerp(1.08,.56,cl(q.lidL+sq*.9));e.up.rotation.z=e.x*(q.brow[1]*.20)}
  [-1,1].forEach((x,i)=>{const p=[];for(let k=0;k<10;k++){const u=k/9;p.push(this.surf(x*(.17+.42*u),.545+q.brow[0]*.12+(.5-u)*-q.brow[1]*.40+.045*Math.sin(PI*u)+(q.browA?q.browA[i]:0)*.1,.004))}this.brow[i].set(p,p.map((_,k)=>(s.bw||.0125)*Math.sin(PI*(.16+.75*k/9))),V(0,0,1))});
  const[op,wd,sm]=q.mouth,M=this.M,w=.25*wd,cy=-.47;const up=[],dn=[],te=[],tg=[];for(let k=0;k<M;k++){const u=k/(M-1)*2-1,b=Math.sqrt(Math.max(0,1-u*u)),c=sm*.10*u*u;up.push([u*w,cy+c+op*.10*b+.010*b]);dn.push([u*w,cy+c-op*.23*b-.010*b]);te.push([u*w*.86,cy+c*.8+op*.10*b-Math.min(.055,op*.16)*b]);tg.push([u*w*.62,cy+c-op*.23*b+Math.min(.09,op*.13)*b])}
  const fill=(me,a,b,o)=>{const p=me.geometry.attributes.position;for(let k=0;k<M;k++){const x=this.surf(a[k][0],a[k][1],o),y=this.surf(b[k][0],b[k][1],o);p.setXYZ(k,x.x,x.y,x.z);p.setXYZ(k+M,y.x,y.y,y.z)}p.needsUpdate=true;me.geometry.computeVertexNormals();me.visible=op>.04};
  const z0=s.beard?.0165:0;fill(this.mIn,up,dn,.0022+z0);fill(this.mT,up.map(p=>[p[0]*.86,p[1]]),te,.0036+z0);fill(this.mTg,tg,dn.map(p=>[p[0]*.62,p[1]]),.0032+z0);const lp=(t,a,r)=>t.set(a.map(p=>this.surf(p[0],p[1],.002+z0)),a.map((_,k)=>r*(.35+.65*Math.sin(PI*k/(M-1)))),V(0,0,1));lp(this.lipU,up,.0062);lp(this.lipL,dn,.0072);
  if(this.gam){const P=[];for(let i=0;i<26;i++){const a=i/25*PI*2;P.push(L(Math.sin(a)*.092,.490-.030*Math.cos(a)+.006*Math.sin(a*3),Math.cos(a)*.088+.006))}this.gam.set(P,P.map((_,i)=>.029+.004*Math.sin(i*1.7)),V(0,1,.01));const sw=q.sway||0;[0,1].forEach(i=>{const d=i?1:-1,l=i?.30:.38,P=[];for(let k=0;k<12;k++){const u=k/11;P.push(L(d*(.052+.028*u)+sw*.05*u*u,.475-l*u,.088+.040*Math.sin(PI*Math.min(1,u*1.2))*.9+bl*.7*u+Math.abs(sw)*.02*u))}const r=u=>[.024+.022*ss(0,.5,u),.012];this.gamE[i].set(P,P.map((_,k)=>r(k/11)),V(0,0,1));this.gamS[i].forEach((t,j)=>{const a=[3,6,9][j];const B=[0,1,2,3].map(k=>P[a].clone().lerp(P[a+1],k/3*.62));t.set(B,B.map(()=>{const x=r((a+.3)/11);return[x[0]+.0015,x[1]+.0015]}),V(0,0,1))})})}
  this.root.updateMatrixWorld(true)}
 handWorld(i){return this.hand[i].localToWorld(V(0,-.06,0))}
}
// planted walk: feet stay on their spot while the body passes over them (speed table of the user's own rules)
export function gait(dist,S,amt=1){const c=dist/(2*S),F=[];for(const i of[0,1]){let p=((c+i*.5)%1+1)%1,z,y=0,a=0;const st=.6;if(p<st){const k=p/st;z=lerp(.6,-.6,k)*S;a=k<.16?-.28*(1-k/.16):k>.72?.55*Math.pow((k-.72)/.28,1.5):0}else{const k=(p-st)/(1-st),e=k*k*(3-2*k);z=lerp(-.6,.6,e)*S;y=Math.sin(PI*k)*.075;a=lerp(.55,-.28,ss(0,.85,k))}F.push({x:(i?1:-1)*.085,y:y*amt,z:z*amt,a:a*amt})}
 return{feet:F,bob:-.022*amt*(.5+.5*Math.cos(c*4*PI))-.012*amt,arm:Math.sin(c*2*PI)*amt,c}}
