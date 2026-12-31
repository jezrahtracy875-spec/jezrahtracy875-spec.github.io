
(function(){
"use strict";
/* ---------- tiny vector math ---------- */
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const len=a=>Math.hypot(a[0],a[1],a[2]),norm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
function basis(yDir,zHint){const by=norm(yDir);let bz=zHint||[0,0,1];bz=norm(sub(bz,mul(by,dot(bz,by))));if(len(bz)<1e-6)bz=[1,0,0];const bx=norm(cross(by,bz));return[bx,by,bz]}

/* ---------- geometry builder ---------- */
function Geo(){this.v=[];this.i=[];this.count=0}
// grid(nu,nv,wrapU,fn(i,j)->pos) ; smooth normals per patch
Geo.prototype.grid=function(nu,nv,wrap,fn,part,shade){
 const cols=wrap?nu:nu+1,P=[];
 for(let j=0;j<=nv;j++)for(let i=0;i<cols;i++)P.push(fn(i,j));
 const N=P.map(()=>[0,0,0]),T=[];
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const i1=wrap?(i+1)%nu:i+1,a=j*cols+i,b=j*cols+i1,c=(j+1)*cols+i,d=(j+1)*cols+i1;T.push(a,c,b,b,c,d)}
 for(let k=0;k<T.length;k+=3){const a=P[T[k]],b=P[T[k+1]],c=P[T[k+2]],f=cross(sub(b,a),sub(c,a));for(let q=0;q<3;q++){const n=N[T[k+q]];n[0]+=f[0];n[1]+=f[1];n[2]+=f[2]}}
 const base=this.count;
 for(let k=0;k<P.length;k++){const n=norm(N[k]);this.v.push(P[k][0],P[k][1],P[k][2],n[0],n[1],n[2],part,shade==null?1:shade)}
 for(const t of T)this.i.push(base+t);
 this.count+=P.length;
};
// ellipsoid with basis; taper(v)->[sx,sz] multipliers along axis (v:0 top(+y) .. 1 bottom)
Geo.prototype.ell=function(c,r,part,o){o=o||{};const B=o.b||[[1,0,0],[0,1,0],[0,0,1]],nu=o.nu||20,nv=o.nv||14,tp=o.taper;
 this.grid(nu,nv,true,(i,j)=>{const th=i/nu*Math.PI*2,ph=j/nv*Math.PI,v=j/nv;let sx=1,sz=1;if(tp){const t=tp(v);sx=t[0];sz=t[1]}
  const lx=Math.sin(ph)*Math.cos(th)*r[0]*sx,ly=Math.cos(ph)*r[1],lz=Math.sin(ph)*Math.sin(th)*r[2]*sz;
  return[c[0]+B[0][0]*lx+B[1][0]*ly+B[2][0]*lz,c[1]+B[0][1]*lx+B[1][1]*ly+B[2][1]*lz,c[2]+B[0][2]*lx+B[1][2]*ly+B[2][2]*lz]},part,o.shade)};
// Catmull-Rom sampled tube with radius fn r(t); end caps as spheres
function crSample(pts,per){if(pts.length===2){const o=[];for(let k=0;k<=per;k++)o.push(lerp(pts[0],pts[1],k/per));return o}
 const out=[],n=pts.length;for(let s=0;s<n-1;s++){const p0=pts[Math.max(s-1,0)],p1=pts[s],p2=pts[s+1],p3=pts[Math.min(s+2,n-1)];
  for(let k=0;k<per;k++){const t=k/per,t2=t*t,t3=t2*t;out.push([0,1,2].map(a=>.5*(2*p1[a]+(-p0[a]+p2[a])*t+(2*p0[a]-5*p1[a]+4*p2[a]-p3[a])*t2+(-p0[a]+3*p1[a]-3*p2[a]+p3[a])*t3)))}}
 out.push(pts[n-1]);return out}
Geo.prototype.tube=function(pts,r,part,o){o=o||{};const per=o.per||(pts.length>2?8:16),S=crSample(pts,per),M=S.length,nu=o.nu||10,R=typeof r==="number"?()=>r:r;
 const Tn=S.map((p,k)=>norm(sub(S[Math.min(k+1,M-1)],S[Math.max(k-1,0)])));
 let n0=Math.abs(Tn[0][1])<.9?[0,1,0]:[1,0,0];n0=norm(sub(n0,mul(Tn[0],dot(n0,Tn[0]))));const Nn=[n0];
 for(let k=1;k<M;k++){let n=Nn[k-1];n=norm(sub(n,mul(Tn[k],dot(n,Tn[k]))));Nn.push(n)}
 const flat=o.flat||1;
 this.grid(nu,M-1,true,(i,j)=>{const th=i/nu*Math.PI*2,t=j/(M-1),rr=R(t),Bn=cross(Tn[j],Nn[j]);return add(S[j],add(mul(Nn[j],Math.cos(th)*rr*flat),mul(Bn,Math.sin(th)*rr)))},part,o.shade);
 if(o.caps!==false){const r0=R(0),r1=R(1);this.ell(S[0],[r0*flat,r0,r0].map(x=>x*.98),part,{nu:nu,nv:6,shade:o.shade,b:basis(Tn[0],Nn[0])});this.ell(S[M-1],[r1*flat,r1,r1].map(x=>x*.98),part,{nu:nu,nv:6,shade:o.shade,b:basis(Tn[M-1],Nn[M-1])})}
};
const boneR=(r0,fl,r1)=>t=>{const b=r1==null?r0:r0+(r1-r0)*t;return b*(1+fl*(Math.exp(-((t/.09)**2))+Math.exp(-(((1-t)/.09)**2))))};

/* ---------- SKELETON model (meters, standing, facing +z; patient's left = +x) ---------- */
function buildSkeleton(){
 const g=new Geo(),OTHER=15;
 const SK=0,MAN=1,CLA=2,SCA=3,STE=4,RIB=5,HUM=6,RAD=7,ULN=8,SPI=9,PEL=10,FEM=11,PAT=12,TIB=13,FIB=14;
 // spine curve z(y)
 const SZ=[[1.55,-.005],[1.45,.004],[1.38,-.022],[1.26,-.058],[1.14,-.048],[1.03,-.012],[.96,-.045],[.9,-.065]];
 const spineZ=y=>{if(y>=SZ[0][0])return SZ[0][1];for(let k=0;k<SZ.length-1;k++){const a=SZ[k],b=SZ[k+1];if(y<=a[0]&&y>=b[0]){let t=(a[0]-y)/(a[0]-b[0]);t=t*t*(3-2*t);return a[1]+(b[1]-a[1])*t}}return SZ[SZ.length-1][1]};
 // skull
 g.ell([0,1.632,-.008],[.071,.084,.09],SK,{nu:28,nv:20});
 g.ell([0,1.568,.036],[.056,.06,.054],SK,{nu:22,nv:14,taper:v=>[1-.25*v,1]});
 for(const s of[-1,1]){
  g.ell([s*.045,1.574,.058],[.015,.011,.024],SK,{nu:12,nv:8});
  g.ell([s*.029,1.598,.071],[.018,.016,.009],SK,{nu:14,nv:10,shade:.25}); // eye socket
 }
 g.ell([0,1.57,.091],[.009,.015,.008],SK,{nu:10,nv:8,shade:.3}); // nasal opening
 g.tube([[-.04,1.53,.062],[0,1.526,.086],[.04,1.53,.062]],.0055,SK,{shade:1.1,nu:8}); // upper teeth
 // mandible
 g.tube([[-.05,1.566,.0],[-.051,1.518,.004],[-.038,1.502,.05],[0,1.494,.08],[.038,1.502,.05],[.051,1.518,.004],[.05,1.566,.0]],t=>.0085*(1+.25*Math.exp(-(((t-.5)/.12)**2))),MAN,{nu:10});
 g.tube([[-.036,1.512,.056],[0,1.508,.077],[.036,1.512,.056]],.005,MAN,{shade:1.1,nu:8}); // lower teeth
 // vertebral column: 7 cervical, 12 thoracic, 5 lumbar
 const vy=[];for(let k=0;k<7;k++)vy.push([1.525-k*.019,.012+k*.0007,.0075]);
 for(let k=0;k<12;k++)vy.push([1.385-k*.0245,.016+k*.0008,.0095]);
 for(let k=0;k<5;k++)vy.push([1.085-k*.026,.026,.011]);
 vy.forEach(([y,r,h],k)=>{const z=spineZ(y);g.ell([0,y,z],[r,h,r*.82],SPI,{nu:14,nv:8});
  const sp=k<7?.012:k<19?.022:.02;g.ell([0,y-.004,z-r*.8-sp*.5],[.0045,.006,sp*.6],SPI,{nu:8,nv:6,b:basis([0,1,k<19&&k>6?.6:.15])});
  g.ell([0,y,z-r*.5],[r*1.45,.0055,.0055],SPI,{nu:8,nv:5});});
 // sacrum + coccyx
 g.ell([0,.95,-.05],[.043,.055,.016],SPI,{b:basis([0,1,-.55]),taper:v=>[1-.6*v,1]});
 g.tube([[0,.9,-.068],[0,.875,-.06],[0,.862,-.048]],t=>.008-.004*t,SPI,{nu:8});
 // ribs
 const A=[.052,.078,.098,.113,.124,.131,.136,.138,.136,.13,.12,.108],Bd=[.042,.058,.068,.077,.083,.087,.09,.09,.088,.083,.072,.06];
 const ySt=k=>1.355-k*.023,zSt=y=>.082+(1.29-y)*.22;
 for(let i=0;i<12;i++){const y0=1.385-i*.0245,a=A[i],b=Bd[i],zs=spineZ(y0),zc=zs+b*.72,drop=.035+.006*i;
  const te=i<7?.8*Math.PI:i<10?(.74-.02*(i-7))*Math.PI:(i===10?.52*Math.PI:.44*Math.PI),t0=.16*Math.PI;
  for(const s of[-1,1]){const pts=[[s*.014,y0,zs-.006]];
   for(let q=0;q<=5;q++){const th=t0+(te-t0)*q/5,u=q/5;pts.push([s*a*Math.sin(th),y0-drop*Math.pow(u,1.25),zc-b*Math.cos(th)])}
   g.tube(pts,i<10?.0052:.0045,RIB,{per:6,nu:8});
   const e=pts[pts.length-1],tg=norm(sub(e,pts[pts.length-2])),cart=(T,r)=>{const d=len(sub(T,e)),m=add(lerp(e,T,.5),mul(tg,d*.22));g.tube([e,m,T],r,RIB,{per:6,nu:8,shade:.86})};
   if(i<7){const y1=ySt(i);cart([s*.018,y1,zSt(y1)],.0048)}
   else if(i<10){const k=i-7,tx=.034+k*.02,ty=1.2-k*.024;cart([s*tx,ty,zSt(ty)-.008-k*.01],.0045)}
  }}
 // sternum
 g.ell([0,1.36,.074],[.025,.024,.008],STE,{b:basis([0,1,-.2]),taper:v=>[1.15-.45*v,1]});
 g.ell([0,1.28,.087],[.019,.075,.008],STE,{b:basis([0,1,-.22]),taper:v=>[1+.12*Math.sin(v*Math.PI),1]});
 g.ell([0,1.198,.104],[.008,.016,.005],STE,{b:basis([0,1,-.3])});
 for(const s of[-1,1]){
  // clavicle
  g.tube([[s*.022,1.392,.068],[s*.07,1.402,.072],[s*.12,1.407,.03],[s*.163,1.412,-.012]],boneR(.0075,.25),CLA,{nu:9});
  // scapula
  const Bs=basis([s*.12,1,0],[s*.38,0,-.92]);
  g.ell([s*.1,1.31,-.098],[.045,.076,.007],SCA,{b:Bs,taper:v=>[1.2-.95*v,1]});
  g.tube([[s*.07,1.352,-.106],[s*.12,1.375,-.1],[s*.168,1.405,-.05]],t=>.006+.002*t,SCA,{nu:8}); // spine of scapula + acromion
  g.ell([s*.162,1.37,-.034],[.012,.017,.012],SCA,{nu:10,nv:8}); // glenoid
  // humerus
  g.ell([s*.177,1.37,-.022],[.023,.024,.023],HUM,{nu:16,nv:12});
  g.tube([[s*.183,1.355,-.024],[s*.196,1.22,-.028],[s*.205,1.09,-.032]],boneR(.0115,.35),HUM,{nu:10,per:10});
  g.ell([s*.205,1.078,-.032],[.031,.013,.016],HUM,{nu:14,nv:8});
  // ulna (medial) and radius (lateral, thumb side) — palms forward
  g.tube([[s*.192,1.098,-.052],[s*.197,1.07,-.04],[s*.207,.95,-.02],[s*.215,.84,-.004]],t=>.0095*(1-.4*t)*(1+.3*Math.exp(-((t/.08)**2))),ULN,{nu:9});
  g.tube([[s*.222,1.064,-.02],[s*.232,.95,-.004],[s*.243,.84,.01]],t=>(.0065+.0045*t)*(1+.35*Math.exp(-((t/.08)**2))),RAD,{nu:9});
  // hand (not in this round)
  g.ell([s*.232,.8,.01],[.026,.022,.011],OTHER,{nu:12,nv:8});
  g.ell([s*.232,.765,.014],[.03,.03,.01],OTHER,{nu:12,nv:8});
  for(let f=0;f<4;f++){const x=s*(.212+f*.012);g.tube([[x,.738,.015],[x+s*.001,.705,.02],[x+s*.001,.675+f*.004*(f===3?-1:0),.018]],.0045-.0004*f,OTHER,{nu:6,per:4})}
  g.tube([[s*.255,.79,.02],[s*.268,.762,.036],[s*.275,.738,.046]],.005,OTHER,{nu:6,per:4});
  // pelvis (hip bone)
  const d=norm([s*.08,0,.11]),Bw=basis([s*.3,1,0],cross([0,1,0],d).map(x=>x*s));
  g.ell([s*.082,.985,-.018],[.074,.056,.011],PEL,{b:[d,Bw[1],norm(cross(d,Bw[1]))],taper:v=>[1.1-.55*v,1],nu:24,nv:14});
  g.tube([[s*.09,.965,-.008],[s*.096,.935,0]],.022,PEL,{nu:10});
  g.ell([s*.096,.916,.004],[.029,.028,.028],PEL,{nu:14,nv:10});
  g.tube([[s*.085,.905,.03],[s*.05,.892,.05],[s*.013,.882,.056]],.0085,PEL,{nu:8});           // superior pubic ramus
  g.tube([[s*.09,.9,-.012],[s*.078,.858,-.024],[s*.06,.85,-.012],[s*.03,.86,.035],[s*.013,.874,.054]],t=>.009+.006*Math.exp(-(((t-.3)/.15)**2)),PEL,{nu:8}); // ischium + inferior ramus
  g.tube([[s*.03,1.0,-.072],[s*.04,.975,-.068]],.014,PEL,{nu:8}); // sacroiliac region
  // femur
  g.ell([s*.094,.916,.006],[.022,.022,.022],FEM,{nu:14,nv:10});
  g.tube([[s*.1,.912,.004],[s*.135,.898,-.004]],.014,FEM,{nu:10});
  g.ell([s*.146,.905,-.01],[.018,.024,.019],FEM,{nu:12,nv:8});
  g.tube([[s*.142,.885,-.006],[s*.13,.78,.006],[s*.112,.64,.008],[s*.094,.52,.0]],boneR(.0135,.3),FEM,{nu:10,per:8});
  g.ell([s*.078,.502,-.006],[.019,.021,.024],FEM,{nu:12,nv:8});
  g.ell([s*.11,.502,-.006],[.019,.021,.024],FEM,{nu:12,nv:8});
  // patella
  g.ell([s*.095,.51,.03],[.019,.024,.0095],PAT,{nu:14,nv:10});
  // tibia
  g.ell([s*.093,.474,-.002],[.039,.014,.029],TIB,{nu:16,nv:8});
  g.tube([[s*.092,.47,.004],[s*.088,.28,.006],[s*.085,.085,-.002]],boneR(.0125,.4),TIB,{nu:10,per:10});
  g.ell([s*.071,.072,-.002],[.009,.016,.012],TIB,{nu:10,nv:8});
  // fibula
  g.tube([[s*.124,.458,-.018],[s*.122,.27,-.016],[s*.118,.08,-.012]],boneR(.0055,.9),FIB,{nu:8,per:10});
  g.ell([s*.12,.066,-.012],[.008,.016,.01],FIB,{nu:10,nv:8});
  // foot (not in this round)
  g.ell([s*.092,.045,-.008],[.024,.028,.032],OTHER,{nu:12,nv:8});
  g.ell([s*.095,.03,.06],[.036,.018,.06],OTHER,{nu:14,nv:8,b:basis([0,1,.12])});
  for(let f=0;f<5;f++){const x=s*(.072+f*.011);g.tube([[x,.022,.11],[x,.014,.135+(f===0?.012:-.004*f)]],.0055-.0005*f,OTHER,{nu:6,per:3})}
 }
 return{geo:g,target:[0,.86,0],dist:3.0,minD:.35,maxD:4.6,yaw:.35,pitch:.06};
}

/* ---------- HEART model (anterior view; patient's left = +x) ---------- */
function buildHeart(){
 const g=new Geo(),OTHER=8;const RA=0,RV=1,LA=2,LV=3,AO=4,PA=5,SVC=6,IVC=7;
 const cone=v=>{const t=1-.55*v*v;return[t,t]};
 g.ell([.2,-.3,-.12],[.37,.62,.36],LV,{b:basis(sub([.05,.15,-.28],[.47,-.95,.12]),[.2,.1,1]),taper:cone,nu:28,nv:20});
 g.ell([-.12,-.24,.2],[.4,.52,.25],RV,{b:basis(sub([-.3,.2,.12],[.22,-.82,.33]),[.1,.1,1]),taper:cone,nu:28,nv:20});
 g.ell([-.56,.15,.03],[.3,.33,.3],RA,{nu:24,nv:18});
 g.ell([-.37,.43,.27],[.14,.08,.1],RA,{nu:14,nv:10,b:basis([.3,1,.3])});           // right auricle
 g.ell([.14,.35,-.43],[.33,.24,.25],LA,{nu:24,nv:18});
 g.ell([.45,.4,-.06],[.13,.075,.1],LA,{nu:14,nv:10,b:basis([-.3,1,.4])});          // left auricle
 g.tube([[0,.15,-.06],[-.06,.55,0],[0,.96,-.06],[.25,1.1,-.26],[.45,.9,-.46],[.48,.4,-.56],[.48,-.45,-.56]],t=>.15-.035*t,AO,{nu:18,per:10});
 g.tube([[.02,1.02,-.09],[-.06,1.25,-.07],[-.12,1.47,-.05]],.058,AO,{nu:12});
 g.tube([[.15,1.1,-.17],[.15,1.3,-.19],[.16,1.5,-.2]],.044,AO,{nu:12});
 g.tube([[.29,1.07,-.29],[.34,1.28,-.31],[.39,1.47,-.33]],.046,AO,{nu:12});
 g.tube([[-.04,.1,.3],[.1,.45,.3],[.22,.68,.1]],.13,PA,{nu:16,per:10});
 g.tube([[.22,.68,.1],[.5,.74,-.05],[.85,.69,-.2]],.092,PA,{nu:14});
 g.tube([[.22,.68,.1],[0,.71,-.2],[-.4,.69,-.32],[-.75,.65,-.36]],.088,PA,{nu:14});
 g.tube([[-.55,1.27,-.1],[-.55,.78,-.05],[-.56,.42,0]],.1,SVC,{nu:16});
 g.tube([[-.46,-.08,-.05],[-.43,-.5,-.15],[-.41,-.97,-.2]],.11,IVC,{nu:16});
 for(const [a,b] of [[[.38,.45,-.52],[.8,.52,-.62]],[[.38,.25,-.52],[.8,.19,-.62]],[[-.08,.45,-.52],[-.5,.52,-.66]],[[-.08,.25,-.52],[-.5,.19,-.66]]])g.tube([a,b],.055,OTHER,{nu:10});
 return{geo:g,target:[0,.18,-.1],dist:4.6,minD:1.4,maxD:7,yaw:.25,pitch:.08};
}

/* ---------- content ---------- */
const MODELS={
 skeleton:{title:"Label the Skeleton",sub:"Human Anatomy · 3D coursework game",build:buildSkeleton,base:[.93,.89,.8],otherBase:[.86,.83,.76],
  other:"Those are the hand and foot bones (carpals, metacarpals, phalanges and tarsals) — not on this round's list.",
  parts:[
   ["Skull","Protects the brain. The bones of the cranium are locked together by wavy joints called sutures.",[0,1.7,.02]],
   ["Mandible","The lower jaw — the only skull bone that moves, and the strongest bone of the face.",[0,1.494,.088]],
   ["Clavicle","The collarbone. It works like a strut holding the shoulder out from the body, and it's one of the most commonly broken bones.",[.1,1.405,.06]],
   ["Scapula","The shoulder blade. Its shallow socket (the glenoid) holds the head of the humerus, and many shoulder muscles anchor to it.",[.13,1.29,-.1]],
   ["Sternum","The breastbone. Most ribs join it through flexible costal cartilage, so your chest can expand when you breathe.",[0,1.3,.09]],
   ["Ribs","12 pairs. Pairs 1–7 join the sternum directly (true ribs), 8–10 join it indirectly, and 11–12 'float'.",[.13,1.2,.05]],
   ["Humerus","The upper arm bone. The 'funny bone' tingle is the ulnar nerve near its elbow end.",[.195,1.22,-.028]],
   ["Radius","Forearm bone on the thumb side. It rotates around the ulna so you can turn your palm up and down.",[.235,.92,0]],
   ["Ulna","Forearm bone on the little-finger side. Its upper tip forms the point of your elbow (the olecranon).",[.205,.98,-.03]],
   ["Vertebral column","About 33 vertebrae — 24 movable ones plus the fused sacrum and coccyx — in gentle S-curves that protect the spinal cord.",[0,1.06,-.02]],
   ["Pelvis","The hip bones and sacrum form a basin that carries your upper body's weight to your legs and supports the abdominal organs.",[.1,1.03,-.01]],
   ["Femur","The thigh bone — the longest and strongest bone in the body.",[.125,.72,.01]],
   ["Patella","The kneecap. It sits inside a tendon and gives the thigh muscles extra leverage to straighten the knee.",[.095,.51,.04]],
   ["Tibia","The shinbone. It carries most of the body's weight in the lower leg.",[.088,.3,.012]],
   ["Fibula","The thin bone on the outside of the lower leg. It carries little weight but anchors muscles and steadies the ankle.",[.122,.24,-.01]]],
  colors:null,order:[11,4,8,0,12,6,14,3,9,1,13,5,2,10,7]},
 heart:{title:"Label the Heart",sub:"Human Physiology · 3D coursework game",build:buildHeart,
  other:"Those are the pulmonary veins, bringing oxygen-rich blood back from the lungs — not on this round's list.",
  parts:[
   ["Right atrium","Receives oxygen-poor blood from the body through the venae cavae. The heart's natural pacemaker (the SA node) sits in its wall.",[-.62,.2,.25]],
   ["Right ventricle","Pumps oxygen-poor blood to the lungs through the pulmonary artery.",[-.05,-.35,.42]],
   ["Left atrium","Receives oxygen-rich blood returning from the lungs through the pulmonary veins.",[.4,.42,-.3]],
   ["Left ventricle","The strongest chamber — its thick muscular wall pumps oxygen-rich blood out to the whole body.",[.45,-.55,.05]],
   ["Aorta","The body's largest artery. It arches over the heart and carries oxygen-rich blood to every organ.",[.1,1.08,-.15]],
   ["Pulmonary artery","Carries oxygen-poor blood from the right ventricle to the lungs — unusual, because most arteries carry oxygen-rich blood.",[.08,.4,.42]],
   ["Superior vena cava","Brings oxygen-poor blood from the head, neck and arms down into the right atrium.",[-.55,1.05,-.03]],
   ["Inferior vena cava","Brings oxygen-poor blood up from the legs and abdomen into the right atrium. It's the body's largest vein.",[-.43,-.7,-.08]]],
  colors:[[.62,.3,.4],[.66,.3,.36],[.76,.3,.3],[.74,.24,.24],[.84,.22,.22],[.36,.45,.78],[.32,.42,.74],[.32,.42,.74]],otherBase:[.58,.3,.34],
  order:[3,6,0,5,2,7,1,4]}
};

/* ---------- state ---------- */
const DEF={model:"skeleton",skeleton:{placed:[],miss:0},heart:{placed:[],miss:0}};
let S=JSON.parse(JSON.stringify(DEF)),sel=null,flash=-1,flashT=0;
const $=id=>document.getElementById(id);
const save=()=>{try{window.__aB&&window.__aB.setState(S)}catch(e){}};
const cur=()=>S[S.model]||(S[S.model]={placed:[],miss:0});

/* ---------- WebGL ---------- */
const cv=$("cv"),stage=$("stage");let gl=null;
try{gl=cv.getContext("webgl",{antialias:true,alpha:true,premultipliedAlpha:false})||cv.getContext("experimental-webgl")}catch(e){}
const VS=`attribute vec3 aP;attribute vec3 aN;attribute float aPart;attribute float aShade;
uniform mat4 uVP;uniform vec3 uBase[16];uniform float uSt[16];
varying vec3 vN;varying vec3 vP;varying vec3 vC;varying float vS;varying float vPart;
void main(){int k=int(aPart+.5);vC=uBase[k]*aShade;vS=uSt[k];vN=aN;vP=aP;vPart=aPart;gl_Position=uVP*vec4(aP,1.);}`;
const FS=`precision mediump float;varying vec3 vN;varying vec3 vP;varying vec3 vC;varying float vS;varying float vPart;
uniform vec3 uCam;uniform vec3 uAcc;uniform float uTime;uniform float uPick;
void main(){if(uPick>.5){gl_FragColor=vec4((vPart+1.)/255.,0.,0.,1.);return;}
vec3 n=normalize(vN);vec3 v=normalize(uCam-vP);if(dot(n,v)<0.)n=-n;
vec3 L=normalize(v+vec3(.35,.7,.1));float d=max(dot(n,L),0.);float hemi=.5+.5*n.y;
float rim=pow(1.-max(dot(n,v),0.),2.4);vec3 h=normalize(L+v);float sp=pow(max(dot(n,h),0.),36.)*.22;
vec3 col=vC*(.26+.2*hemi+.66*d)+sp;
if(vS>.5&&vS<1.5){col=mix(col,uAcc*(.55+.55*d),.42)+uAcc*rim*(1.+.35*sin(uTime*3.));}
else if(vS>1.5){col=mix(col,vec3(1.,.32,.38),.6);}
else col+=vec3(rim*.1);
gl_FragColor=vec4(col,1.);}`;
let prog,loc={},buf={},fbo=null,fboW=0,fboH=0,model=null,cam={},needs=true;
function sh(t,src){const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s}
function initGL(){prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,VS));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(prog);
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
 for(const a of["aP","aN","aPart","aShade"])loc[a]=gl.getAttribLocation(prog,a);
 for(const u of["uVP","uBase","uSt","uCam","uAcc","uTime","uPick"])loc[u]=gl.getUniformLocation(prog,u);
 loc.uBase=gl.getUniformLocation(prog,"uBase[0]");loc.uSt=gl.getUniformLocation(prog,"uSt[0]");
 gl.enable(gl.DEPTH_TEST);buf.v=gl.createBuffer();buf.i=gl.createBuffer();}
const cache={};
function loadModel(name){const M=MODELS[name];if(!cache[name])cache[name]=M.build();model=cache[name];model.name=name;
 const g=model.geo;model.u32=g.count>65535;
 if(gl){if(model.u32&&!gl.getExtension("OES_element_index_uint"))console.warn("too many vertices");
  gl.bindBuffer(gl.ARRAY_BUFFER,buf.v);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g.v),gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buf.i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,model.u32?new Uint32Array(g.i):new Uint16Array(g.i),gl.STATIC_DRAW);
  const st=32;gl.vertexAttribPointer(loc.aP,3,gl.FLOAT,false,st,0);gl.vertexAttribPointer(loc.aN,3,gl.FLOAT,false,st,12);gl.vertexAttribPointer(loc.aPart,1,gl.FLOAT,false,st,24);gl.vertexAttribPointer(loc.aShade,1,gl.FLOAT,false,st,28);
  for(const a of["aP","aN","aPart","aShade"])gl.enableVertexAttribArray(loc[a]);}
 cam={target:model.target.slice(),dist:model.dist,yaw:model.yaw,pitch:model.pitch};needs=true;}
function persp(f,a,n,fa){const t=1/Math.tan(f/2),nf=1/(n-fa);return[t/a,0,0,0,0,t,0,0,0,0,(fa+n)*nf,-1,0,0,2*fa*n*nf,0]}
function lookAt(e,c,u){const z=norm(sub(e,c)),x=norm(cross(u,z)),y=cross(z,x);return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1]}
function mm(a,b){const o=new Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o}
function eye(){const c=Math.cos(cam.pitch);return add(cam.target,mul([c*Math.sin(cam.yaw),Math.sin(cam.pitch),c*Math.cos(cam.yaw)],cam.dist))}
let VP=null,W=1,H=1,dpr=1;
function resize(){const r=stage.getBoundingClientRect();dpr=Math.min(window.devicePixelRatio||1,2);W=Math.max(1,Math.round(r.width*dpr));H=Math.max(1,Math.round(r.height*dpr));if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;needs=true}}
function accent(){const p=document.createElement("span");p.style.color="var(--hatch-widget-accent)";p.style.display="none";document.body.appendChild(p);const c=getComputedStyle(p).color;p.remove();
 const m=c.match(/[\d.]+/g);if(!m||m.length<3)return[.66,.5,1];let r=+m[0],g=+m[1],b=+m[2];if(c.indexOf("color(")===0){return[r,g,b]}return[r/255,g/255,b/255]}
let ACC=[.66,.5,1];
function uniforms(pick){const M=MODELS[model.name],st=new Float32Array(16),base=new Float32Array(48),c=cur();
 for(let k=0;k<16;k++){let col=k<M.parts.length?(M.colors?M.colors[k]:M.base):(M.otherBase||[.8,.8,.8]);base.set(col,k*3);st[k]=c.placed.indexOf(k)>=0?1:(k===flash?2:0)}
 gl.uniform3fv(loc.uBase,base);gl.uniform1fv(loc.uSt,st);gl.uniform1f(loc.uPick,pick?1:0);}
function draw(t){if(!gl||!model)return;resize();const e=eye();
 VP=mm(persp(.62,W/H,.05,30),lookAt(e,cam.target,[0,1,0]));
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniformMatrix4fv(loc.uVP,false,new Float32Array(VP));gl.uniform3fv(loc.uCam,e);gl.uniform3fv(loc.uAcc,ACC);gl.uniform1f(loc.uTime,t/1000);uniforms(false);
 gl.drawElements(gl.TRIANGLES,model.geo.i.length,model.u32?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,0);
 placeLabels();}
function pick(cx,cy){if(!gl)return-1;if(!fbo||fboW!==W||fboH!==H){fbo=fbo||gl.createFramebuffer();const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,W,H);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tx,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);fboW=W;fboH=H}
 gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);uniforms(true);
 gl.drawElements(gl.TRIANGLES,model.geo.i.length,model.u32?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,0);
 // sample a small neighbourhood so thin bones are easy to hit with a finger
 const px=Math.round(cx*dpr),py=Math.round(H-cy*dpr),R=Math.round(9*dpr),x0=Math.max(0,px-R),y0=Math.max(0,py-R),w=Math.min(W,px+R+1)-x0,h=Math.min(H,py+R+1)-y0,out=new Uint8Array(w*h*4);
 gl.readPixels(x0,y0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,out);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 let best=-1,bd=1e9;for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){const v=out[(yy*w+xx)*4];if(v>0){const dd=(x0+xx-px)**2+(y0+yy-py)**2;if(dd<bd){bd=dd;best=v-1}}}
 needs=true;return best}
function project(p){if(!VP)return null;const x=VP[0]*p[0]+VP[4]*p[1]+VP[8]*p[2]+VP[12],y=VP[1]*p[0]+VP[5]*p[1]+VP[9]*p[2]+VP[13],w=VP[3]*p[0]+VP[7]*p[1]+VP[11]*p[2]+VP[15];if(w<=0)return null;return[(x/w*.5+.5)*W/dpr,(1-(y/w*.5+.5))*H/dpr]}
function placeLabels(){const M=MODELS[model.name],L=$("labels"),c=cur();let html="";
 for(const k of c.placed){const q=project(M.parts[k][2]);if(q)html+=`<div class="lbl" style="left:${q[0].toFixed(1)}px;top:${q[1].toFixed(1)}px">${M.parts[k][0]}</div>`}
 if(L._h!==html){L.innerHTML=html;L._h=html}}

/* ---------- interaction ---------- */
const P=new Map();let g0=null,spin=true;
cv.addEventListener("pointerdown",e=>{cv.setPointerCapture(e.pointerId);P.set(e.pointerId,{x:e.clientX,y:e.clientY});spin=false;
 if(P.size===1)g0={x:e.clientX,y:e.clientY,t:Date.now(),multi:false,moved:0};else if(g0)g0.multi=true;e.preventDefault()});
cv.addEventListener("pointermove",e=>{if(!P.has(e.pointerId))return;const prev=P.get(e.pointerId),pts=[...P.values()];
 if(P.size===1){const dx=e.clientX-prev.x,dy=e.clientY-prev.y;cam.yaw-=dx*.009;cam.pitch=Math.max(-1.45,Math.min(1.45,cam.pitch+dy*.007));if(g0)g0.moved+=Math.abs(dx)+Math.abs(dy)}
 else if(P.size===2){const other=pts.find(p=>p!==prev),d0=Math.hypot(prev.x-other.x,prev.y-other.y),d1=Math.hypot(e.clientX-other.x,e.clientY-other.y);
  if(d0>0&&d1>0)cam.dist=Math.max(model.minD,Math.min(model.maxD,cam.dist*d0/d1));
  const mx=(e.clientX-prev.x)/2,my=(e.clientY-prev.y)/2,ev=eye(),f=norm(sub(cam.target,ev)),r=norm(cross(f,[0,1,0])),u=cross(r,f),k=cam.dist*.0011;
  cam.target=add(cam.target,add(mul(r,-mx*k),mul(u,my*k)))}
 P.set(e.pointerId,{x:e.clientX,y:e.clientY});needs=true});
function up(e){if(!P.has(e.pointerId))return;P.delete(e.pointerId);
 if(P.size===0&&g0){if(!g0.multi&&g0.moved<9&&Date.now()-g0.t<600){const r=cv.getBoundingClientRect();onTap(pick(e.clientX-r.left,e.clientY-r.top))}g0=null}}
cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
cv.addEventListener("wheel",e=>{e.preventDefault();cam.dist=Math.max(model.minD,Math.min(model.maxD,cam.dist*Math.exp(e.deltaY*.0015)));needs=true},{passive:false});
$("rv").onclick=()=>{loadModel(S.model)};
$("zi").onclick=()=>{cam.dist=Math.max(model.minD,cam.dist*.75);needs=true};
$("zo").onclick=()=>{cam.dist=Math.min(model.maxD,cam.dist/.75);needs=true};

function msg(h){$("msg").innerHTML=h}
function onTap(k){const M=MODELS[S.model],c=cur();
 if(k<0)return;
 if(k>=M.parts.length){msg(M.other);return}
 if(c.placed.indexOf(k)>=0&&sel===null){msg(`<b>${M.parts[k][0]}</b>: ${M.parts[k][1]}`);return}
 if(sel===null){msg("Pick a name below first, then tap that part.");return}
 if(k===sel){c.placed.push(k);msg(`Yes! <b>${M.parts[k][0]}</b>: ${M.parts[k][1]}`);sel=null}
 else{c.miss++;flash=k;flashT=performance.now();msg(`Not quite — that's not the ${M.parts[sel][0]}. Spin it around and try again!`)}
 save();render();needs=true}
function render(){const M=MODELS[S.model],c=cur(),ch=$("ch");$("ttl").textContent=M.title;$("sub").textContent=M.sub;
 document.querySelectorAll("#seg button").forEach(b=>b.classList.toggle("on",b.dataset.m===S.model));
 ch.innerHTML="";for(const k of M.order){const b=document.createElement("button");b.className="chip"+(c.placed.indexOf(k)>=0?" used":"")+(sel===k?" sel":"");b.textContent=M.parts[k][0];
  b.onclick=()=>{sel=k;msg(`Now find and tap the <b>${M.parts[k][0]}</b>.`);render()};ch.appendChild(b)}
 const n=M.parts.length;$("sc").textContent=`${c.placed.length}/${n} · misses ${c.miss}`;
 if(c.placed.length===n){const a=n>10?[1,4]:[1,3],st=c.miss<=a[0]?"★★★":c.miss<=a[1]?"★★☆":"★☆☆";msg(`<div class="win">${S.model==="heart"?"Heart":"Skeleton"} Master ${st}</div>`)}
 needs=true}
document.querySelectorAll("#seg button").forEach(b=>b.onclick=()=>{if(S.model===b.dataset.m)return;S.model=b.dataset.m;sel=null;loadModel(S.model);save();render();msg(intro())});
$("rs").onclick=()=>{S[S.model]={placed:[],miss:0};sel=null;save();render();msg(intro())};
const intro=()=>"Tap a name, then tap that part on the 3D model. Spin and zoom to find the small ones!";

function loop(t){if(flash>=0&&t-flashT>450){flash=-1;needs=true}
 if(spin&&model){cam.yaw+=.004;needs=true}
 const glow=cur().placed.length>0;if((needs||glow)&&stage.offsetWidth){needs=false;try{draw(t)}catch(e){console.error(e)}}
 requestAnimationFrame(loop)}

function apply(st){if(!st||typeof st!=="object")return;S=Object.assign(JSON.parse(JSON.stringify(DEF)),st);if(!MODELS[S.model])S.model="skeleton";
 for(const m in MODELS){if(!S[m]||!Array.isArray(S[m].placed))S[m]={placed:[],miss:0}}}
(async function start(){
 try{if(window.__aB&&window.__aB.getState){apply(await window.__aB.getState(DEF))}}catch(e){}
 if(gl){try{initGL()}catch(e){console.error(e);gl=null}}
 if(!gl){stage.insertAdjacentHTML("beforeend",'<div class="nogl">3D needs WebGL, which this view doesn\'t support. Try opening it in Safari or Chrome.</div>')}
 ACC=accent();loadModel(S.model);render();msg(intro());requestAnimationFrame(loop);
 new MutationObserver(()=>{ACC=accent();needs=true}).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme","style","class"]});
 if(window.ResizeObserver)new ResizeObserver(()=>{needs=true}).observe(stage);
})();
window.addEventListener("ww-a-state",e=>{if(e.detail&&e.detail.state){const m=S.model;apply(e.detail.state);if(S.model!==m)loadModel(S.model);render()}});
window.__ag={S:()=>S,onTap,pick,cam:()=>cam,count:n=>(cache[n]||MODELS[n].build()).geo.count,select:k=>{sel=k;render()},load:loadModel,project:p=>project(p)};
})();
