// ============ 基礎工具 ============
const T=THREE,{sin,cos,abs,min,max,PI,sqrt,exp,floor,atan2,hypot}=Math;
const V=(x,y,z)=>new T.Vector3(x,y,z),lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
let _s=1;const seed=n=>{_s=n>>>0},R=()=>{_s=_s+0x6D2B79F5|0;let t=Math.imul(_s^_s>>>15,1|_s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},rr=(a,b)=>a+(b-a)*R(),rn=()=>rr(-1,1);
const h2=(x,y)=>{const s=sin(x*127.1+y*311.7)*43758.5453;return s-floor(s)};
const vn=(x,y)=>{const i=floor(x),j=floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return lerp(lerp(h2(i,j),h2(i+1,j),u),lerp(h2(i,j+1),h2(i+1,j+1),u),v)};
const fbm=(x,y,o=4)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*vn(x,y);x=x*2.03+17;y=y*2.03+9;a*=.5}return s};
// 尺寸由照片反推（公尺）：正面朝 +z，右側牆在 x=0，城市在 -x
const W=6.85,D=6.83,H=6.47,F=3.2,REC=.5,BX=9.26,BZ=.21;
const CAM={x:3.296,y:3.31,z:11.204,yaw:.672,pitch:-.023,fov:56.36};
const SUN=V(.68,.66,.32).normalize();

// ============ 幾何累加器 ============
class GB{
  constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.w=[];this.i=[]}
  v(x,y,z,nx,ny,nz,u,v,c=1,w=0,g=c,b=c){this.p.push(x,y,z);this.n.push(nx,ny,nz);this.u.push(u,v);this.c.push(c,g,b);this.w.push(w);return this.p.length/3-1}
  q(a,b,c,d){this.i.push(a,b,c,a,c,d)}
  box(x0,x1,y0,y1,z0,z1,s=3.2,col=[1,1,1],uo=0,vo=0,swap=0){
    const f=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],q=[[[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],[[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],[[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]]];
    for(let k=0;k<6;k++){const n=f[k],r=q[k].map(p=>{let a=k<2?p[2]:p[0],b=k==2||k==3?p[2]:p[1];if(swap)[a,b]=[b,a];return this.v(...p,...n,a/s+uo,b/s+vo,col[0],0,col[1],col[2])});this.q(...r)}
    return this}
  tube(pts,rad,sides=7,vs=1,col=()=>1,us=1,wf=()=>0){
    let up=V(.31,.2,.93),prev=null,len=0;const n=pts.length;
    for(let i=0;i<n;i++){const d=pts[min(i+1,n-1)].clone().sub(pts[max(i-1,0)]).normalize();if(i)len+=pts[i].distanceTo(pts[i-1]);
      const a=up.clone().addScaledVector(d,-up.dot(d)).normalize(),b=d.clone().cross(a);up=a;const row=[];
      for(let k=0;k<=sides;k++){const t=k/sides*2*PI,cx=cos(t),sy=sin(t),nx=a.x*cx+b.x*sy,ny=a.y*cx+b.y*sy,nz=a.z*cx+b.z*sy,r=rad[i],cc=col(i/(n-1),len),c=typeof cc=='number'?[cc,cc,cc]:cc;row.push(this.v(pts[i].x+nx*r,pts[i].y+ny*r,pts[i].z+nz*r,nx,ny,nz,k/sides*us,len*vs,c[0],wf(i/(n-1)),c[1],c[2]))}
      if(prev)for(let k=0;k<sides;k++)this.q(prev[k],prev[k+1],row[k+1],row[k]);prev=row}
    return this}
  // 內壁：和 tube 一樣，但面朝裡（燈罩、杯子這類看得到內側的東西）
  bore(...a){const k=this.i.length,m=this.n.length;this.tube(...a);for(let j=k;j<this.i.length;j+=3)[this.i[j+1],this.i[j+2]]=[this.i[j+2],this.i[j+1]];for(let j=m;j<this.n.length;j++)this.n[j]*=-1;return this}
  // 沿中線展開的葉片帶；fold 為葉面 V 形摺角
  strip(pts,wid,side,cell,{fold=0,c0=.45,c1=1,w0=0,w1=1,u0=0,u1=1,ny=.35,tint=[1,1,1]}={}){
    const n=pts.length;let prev=null;
    for(let i=0;i<n;i++){const t=i/(n-1),d=pts[min(i+1,n-1)].clone().sub(pts[max(i-1,0)]).normalize(),s=side.clone().addScaledVector(d,-side.dot(d)).normalize(),nn=s.clone().cross(d);if(nn.y<0)nn.negate();
      const w=typeof wid=='function'?wid(t):wid,c=lerp(c0,c1,t),wt=lerp(w0,w1,t*t),row=[];
      for(const k of fold?[-1,0,1]:[-1,1]){const q=pts[i].clone().addScaledVector(s,k*w*.5).addScaledVector(nn,fold*abs(k)*w*.5),m=nn.clone().addScaledVector(s,-k*fold*.8);m.y+=ny;m.normalize();row.push(this.v(q.x,q.y,q.z,m.x,m.y,m.z,cell[0]+cell[2]*lerp(u0,u1,(k+1)/2),cell[1]+cell[3]*clamp(t,.004,.996),c*tint[0],wt,c*tint[1],c*tint[2]))}
      if(prev)for(let k=0;k<row.length-1;k++)this.q(prev[k],prev[k+1],row[k+1],row[k]);prev=row}
    return this}
  // 枝叶卡：底部中央在 p，沿 d 生長
  card(p,d,side,s,cell,nor,c=1,asp=1,bend=.12,w=1,N=2){
    const e=side.clone().addScaledVector(d,-side.dot(d)).normalize(),f=e.clone().cross(d);let pr=null;
    for(let i=0;i<=N;i++){const t=i/N,o=p.clone().addScaledVector(d,t*s).addScaledVector(f,-bend*s*t*t),row=[];o.y-=bend*s*t*t*.6;
      for(const k of[-1,1]){const cc=c*lerp(.78,1.06,t);row.push(this.v(o.x+e.x*k*s*asp*.5,o.y+e.y*k*s*asp*.5,o.z+e.z*k*s*asp*.5,nor.x,nor.y,nor.z,cell[0]+cell[2]*(k+1)/2,cell[1]+cell[3]*clamp(t,.004,.996),cc,w*(.5+t*.7)))}
      if(pr)this.q(pr[0],pr[1],row[1],row[0]);pr=row}
    return this}
  geo(){const g=new T.BufferGeometry(),A=(n,a,s)=>g.setAttribute(n,new T.Float32BufferAttribute(a,s));A('position',this.p,3);A('normal',this.n,3);A('uv',this.u,2);A('color',this.c,3);A('aW',this.w,1);g.setIndex(this.i);return g}
}

// ============ 步道與地形 ============
// 每點：x, 高度, z, 半寬, 碎石量
const PATHS=[
 [[3.4,1.70,11.9,1.1,1],[3.2,1.62,11.0,1.1,1],[2.5,1.22,9.2,1.05,1],[1.5,.72,7.2,1.05,1],[.6,.24,5.2,1.1,1],[0,.0,3.8,1.25,1],[-.3,-.04,2.7,1.2,1]],
 [[.4,-.03,3.4,1.1,1],[1.5,.0,2.4,1.0,1],[1.45,.04,0,.95,1],[1.4,.10,-3,.95,1],[1.35,.2,-6,.95,1],[1.2,.26,-8.2,.9,.9],[.5,.26,-9.85,.8,.75],[-.8,.2,-10.35,.76,.65],[-3.5,.04,-10.35,.76,.5],[-6.4,-.36,-10.3,.76,.4],[-8.9,-.95,-9.3,.78,.3],[-10.3,-1.4,-7.3,.8,.2],[-10.8,-1.7,-4.6,.8,.2],[-11.3,-1.92,-1.5,.8,.2],[-10.7,-1.75,1.6,.8,.2],[-8.5,-1.2,3.9,.8,.25],[-5.6,-.6,4.8,.8,.35],[-2.6,-.1,4.6,.85,.7],[-.4,.02,4.1,1,1]]];
const segs=PP=>PP.flatMap(P=>P.slice(1).map((q,i)=>[P[i],q])),SEG=segs(PATHS);
// 屋後改道前的步道：種植時沿用它來決定位置，其他地方的植物才不會跟著重排
const SEG0=segs([PATHS[0],[...PATHS[1].slice(0,4),[1.35,.2,-6,.95,1],[1.1,.26,-8,.95,.9],[-.8,.22,-8.6,.8,.6],[-3.5,.05,-8.6,.75,.35],[-6.4,-.4,-8.5,.75,.25],[-9,-1.05,-7.3,.8,.2],...PATHS[1].slice(-7)]]);let pathSet=SEG;
function pd(x,z){let b=99,o=null;
  for(const[a,c]of pathSet){const dx=c[0]-a[0],dz=c[2]-a[2],t=clamp(((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz)),px=a[0]+dx*t,pz=a[2]+dz*t,hw=lerp(a[3],c[3],t),d=hypot(x-px,z-pz)-hw;
    if(d<b){b=d;o=[d,lerp(a[1],c[1],t),hw,lerp(a[4],c[4],t),px,pz]}}
  return o}
const angL=(x,z)=>atan2(CAM.x-x,CAM.z-z)*180/PI;
function base(x,z){
  let h=0,d=-7.4-x;if(d>0)h-=43*(1-exp(-d*.5/43));
  d=x-2.3;if(d>0)h+=46*(1-exp(-d*.8/46));
  d=-9.3-z;if(d>0)h+=42*(1-exp(-d*.62/42))*ss(-46,-7,x);
  d=z-3.2;if(d>0&&x>-14)h+=min(d,16)*.19*ss(-14,-3,x)+max(0,d-16)*.3*ss(-30,6,x);
  const r=hypot(x,z);
  h+=(fbm(x*.35+5,z*.35)-.47)*.7*ss(3,9,r);
  h+=(fbm(x*.021+40,z*.021+7)-.47)*30*ss(28,150,r)*ss(-1500,-420,-r)*lerp(1,1.4,ss(0,60,x));
  if(r>200){const g=(cx,cz,a,q)=>{const e=((x-cx)**2+(z-cz)**2)/(q*q);return a*exp(-e)};
    h+=g(-420,-214,45,50)+g(-300,95,36,105)+g(-470,-470,26,120)+g(-230,-275,46,90);
    if(r>800)h=lerp(h,-42,ss(620,900,r)*ss(200,-200,x));
    if(r>1650)h+=(60+190*fbm(x*.0021+3,z*.0021+8,4))*ss(1650,2350,r)}
  return h}
function TH(x,z){
  let h=base(x,z);if(abs(x)<24&&abs(z)<24){const p=pd(x,z);if(p){const cut=ss(-11.22,-11.42,z)*ss(-7.9,-7.2,x)*ss(1.0,.45,x),w=(1-ss(0,2.6,p[0]))*(1-cut);h=lerp(h,p[1]+(vn(x*3,z*3)-.5)*.04,w);
      if(p[0]>0&&p[0]<3)h+=.10*ss(0,.5,p[0])*ss(3,1,p[0])*vn(x*1.7+3,z*1.7)}
    const f=max(-7.6-x,x-.35,-7.3-z,z-.35);if(f<.5)h=min(h,lerp(-.22,h,ss(0,.5,f)));
    const e=max(-7.05-x,x+.45,-9.38-z,z+6.8);if(e<.4)h=min(h,lerp(-.12,h,ss(0,.4,e)));
    const q=max(-9.7-x,x+6.5,-4.75-z,z+.75);if(q<.9)h=min(h,lerp(-1.2+.05*(x+6.85),h,ss(0,.9,q))); // 露台下方挖低，讓地下室高窗通往下坡
    const k=max(-3.3-x,x-1.45,z-2.62,-.5-z);if(k<.25)h=min(h,-.09)}
  return h}

// ============ 建材容器 ============
const conc=new GB,metal=new GB,plank=new GB,floorG=new GB,glass=new GB,inner=new GB,wood=new GB,fabric=new GB;
const COL=[];const col=(x0,x1,y0,y1,z0,z1)=>COL.push([x0,x1,y0,y1,z0,z1]);
// 座位：座椅中心、樓板高度、椅面高度、坐下後的視線方向；r 是觸發距離，front 表示只能從正面坐（沙發）
const SEAT=[];const seat=(x,y,z,h,yaw,r=.6,front=false)=>SEAT.push({x,y,z,h,yaw,r,front,armed:false});
const SURF=[];const surf=(x0,x1,z0,z1,y,k='c')=>SURF.push({x0,x1,z0,z1,y,k});
const cbox=(...a)=>{conc.box(...a);col(...a.slice(0,6))};
// 牆：axis='x' 沿 x 展開；holes=[a0,a1,y0,y1]
function wall(axis,a0,a1,y0,y1,t0,t1,holes){
  const as=[...new Set([a0,a1,...holes.flatMap(h=>[h[0],h[1]])])].sort((a,b)=>a-b);
  for(let i=0;i<as.length-1;i++){const A=as[i],B=as[i+1],m=(A+B)/2;let ys=[[y0,y1]];
    for(const h of holes)if(m>h[0]&&m<h[1])ys=ys.flatMap(([a,b])=>[[a,min(b,h[2])],[max(a,h[3]),b]].filter(q=>q[1]-q[0]>.001));
    for(const[a,b]of ys)axis=='x'?cbox(A,B,a,b,t0,t1):cbox(t0,t1,a,b,A,B)}}
function frame(axis,a0,a1,y0,y1,t,n,open=-1){
  const w=.05,d=.09,b=(A,B,y,Y,e=d,o=0)=>axis=='x'?metal.box(A,B,y,Y,t-e/2+o,t+e/2+o,1):metal.box(t-e/2+o,t+e/2+o,y,Y,A,B,1);
  b(a0,a1,y1-w,y1);b(a0,a1,y0,y0+.035);b(a0,a0+w,y0,y1);b(a1-w,a1,y0,y1);
  const s=(a1-a0)/n;
  // 可拉開的那一片改由 doors.js 控制
  if(open>=0){const A=a0+open*s,B=A+s,x=t+.05;door(y0<1?'露台拉門':'陽台拉門',[t,y0-.02,(A+B)/2],[t-.04,t+.08,y0,y1,A,B],[{d0:[0,0],d1:[0,-s*.93],make(G){const m=G('metal'),b=(p,q,y,Y)=>m.box(x-.02,x+.02,y,Y,p,q,1);b(A,A+.04,y0,y1);b(B-.04,B,y0,y1);b(A,B,y0+.03,y0+.09);b(A,B,y1-.09,y1-.04);m.box(x+.02,x+.045,y0+.95,y0+1.2,A+.012,A+.028,1);G('glass').box(x-.006,x+.006,y0+.08,y1-.08,A+.04,B-.04,1)}}],true)}
  for(let i=0;i<n;i++){if(i==open)continue;const A=a0+i*s,B=A+s,o=(i%2?.02:-.02);
    b(A,A+.04,y0,y1,.04,o);b(B-.04,B,y0,y1,.04,o);b(A,B,y0+.03,y0+.09,.04,o);b(A,B,y1-.09,y1-.04,.04,o);
    axis=='x'?glass.box(A+.04,B-.04,y0+.08,y1-.08,t+o-.006,t+o+.006,1):glass.box(t+o-.006,t+o+.006,y0+.08,y1-.08,A+.04,B-.04,1);
    axis=='x'?col(a0+i*s,a0+i*s+s,y0,y1,t-.04,t+.04):col(t-.04,t+.04,y0,y1,a0+i*s,a0+i*s+s)}}
function rail(x0,z0,x1,z1,y){const L=hypot(x1-x0,z1-z0),n=max(1,Math.round(L/1.15)),ax=abs(x1-x0)>abs(z1-z0),lo=min(x0,x1),hi=max(x0,x1),l2=min(z0,z1),g2=max(z0,z1);
  for(let i=0;i<=n;i++){const x=lerp(x0,x1,i/n),z=lerp(z0,z1,i/n);metal.box(x-.016,x+.016,y,y+1.02,z-.016,z+.016,1)}
  for(const[h,r]of[[1.02,.02],[.8,.007],[.6,.007],[.4,.007],[.2,.007]])ax?metal.box(lo-.016,hi+.016,y+h-r,y+h+r,z0-r,z0+r,1):metal.box(x0-r,x0+r,y+h-r,y+h+r,l2-.016,g2+.016,1);
  col(lo-.04,hi+.04,y,y+1.2,l2-.04,g2+.04)}

// 一樓書架上可以被機器人整理的書。每本有「歸位」與「凌亂」兩種姿態：平躺在別的書上、歪倒、凸出來
const SHELF_AT=[-2.1,-3.0],READ_AT=-2.5,BOOKS=[];let READ=null; // READ：機器人在室內模式時拿來看的那本
function pickBooks(L,x1,z0,z1){
  const e=(b,k)=>{const n=L.filter(o=>o!=b&&o.i==b.i&&(k>0?o.a>=b.a:o.a<b.a)).map(o=>k>0?o.a-b.a-b.w:b.a-o.a-o.w);return min(...n,k>0?z1-.03-b.a-b.w:b.a-z0-.03)},used=new Set;
  SHELF_AT.forEach((st,s)=>{const sh=V(-.94,1.3,st+.214),tiers=new Set;
    for(const type of['flat','lean','out']){let best=null;for(const b of L){if(used.has(b)||b.i<2||b.i>4||tiers.has(b.i)||b.w<.02||b.w>.038)continue;
        const x=x1-.02-b.d,z=b.a+b.w/2,y=b.y+b.h/2,g=clamp(sh.y-y,-b.h/2+.055,b.h/2-.055),D=hypot(x-sh.x,y+g-sh.y,z-sh.z);if(D>.54)continue;let m=null;
        if(type=='flat'){for(let q=-10;q<=10&&!m;q++){const c=z+q*.02,a0=c-b.h/2,a1=c+b.h/2,un=L.filter(o=>o!=b&&o.i==b.i&&o.a<a1&&o.a+o.w>a0),t=max(0,...un.map(o=>o.h)),cov=un.reduce((v,o)=>v+min(a1,o.a+o.w)-max(a0,o.a),0)/b.h;if(cov>.75&&un.every(o=>t-o.h<.09)&&t+b.w<.33&&a0>z0+.04&&a1<z1-.04&&abs(c-sh.z)<.2)m={p:V(x-.02,b.y+t+b.w/2,c),r:-PI/2}}}
        else if(type=='lean'){for(const k of[1,-1]){const G=e(b,k);if(G<.05||m)continue;const t=min(.42,Math.asin(min(1,G*.94/b.h))),cy=-b.h/2*cos(t)-b.w/2*sin(t),cz=-b.h/2*sin(t)+b.w/2*cos(t);m={p:V(x,b.y-cy,z+k*(b.w/2-cz)),r:k*t}}}
        else m={p:V(x-.085,y,z),r:0};
        if(m&&(!best||D<best.D))best={D,b,g,s,m,type,n:{p:V(x,y,z),r:0}}}
      if(best){used.add(best.b);tiers.add(best.b.i);BOOKS.push(best)}}});
  for(const b of L){if(used.has(b)||b.i<3||b.i>4||b.w<.022||b.w>.045||b.d<.145||b.h<.19)continue;const z=b.a+b.w/2,y=b.y+b.h/2,x=x1-.02-b.d;if(BOOKS.some(o=>o.b.i==b.i&&abs(o.m.p.z-z)<o.b.h/2+.04))continue;
    const g=clamp(1.3-y,-b.h/2+.055,b.h/2-.055),D=hypot(x+.94,y+g-1.3,z-READ_AT-.214);if(D<.55&&(!READ||D<READ.D))READ={D,b,g,n:{p:V(x,y,z),q:new T.Quaternion},out:{p:V(-.59-b.d,y,z),q:new T.Quaternion}}}
  used.add(READ.b);return used}
function buildHouse(){
  seed(5);
  // 結構
  wall('z',-D,0,-3.1,H-.3,-.35,0,[[-2.7,-1.44,3.25,5.72],[-4.42,-3.74,.3,2.72],[-6.45,-5.3,1.35,1.92]]);
  wall('x',-W,-.35,-3.1,H-.3,-REC-.3,-REC,[[-6.27,-4.51,.02,2.75],[-1.83,-.55,0,2.45],[-6.27,-4.51,F+.02,5.72]]);
  wall('z',-D+.3,-REC-.3,-3.1,H-.3,-W,-W+.3,[[-4.3,-1.2,-1.1,-.4],[-4.3,-1.3,.02,2.7],[-4.3,-1.3,F+.02,5.8]]);
  wall('x',-W,-.35,-3.1,H-.3,-D,-D+.3,[[-6.45,-5.65,F,F+2.1],[-2.1,-.9,4.6,5.6],[-6.45,-5.65,0,2.1],[-1.4,-.68,0,2.1],[...DOORW,BF,BF+2]]);
  cbox(-W-1.81,0.0,H-.3,H,-D,0);
  for(const[a,b,c]of[[-W+.3,-5.6,-D+.3],[-5.6,-2.5,-5.53],[-2.5,-.35,-D+.3]])conc.box(a,b,-.3,0,c,-REC-.3);
  cbox(-2.4,-.35,2.94,F,-D+.3,-REC-.3);cbox(-W+.3,-5.6,2.94,F,-D+.3,-REC-.3);cbox(-5.6,-2.4,2.94,F,-5.53,-REC-.3);
  // 陽台與雨遮
  conc.box(-BX,-W,F-.22,F,-4.75,BZ);conc.box(-W,-4.45,F-.22,F,-REC,BZ);conc.box(-BX,-W,-.24,0,-4.75,BZ);
  conc.box(-2.43,-.35,2.55,2.73,-REC,.3);
  surf(-BX,-W+.3,-4.75,BZ,F);surf(-W,-4.45,-REC,BZ,F);surf(-BX,-W+.3,-4.75,BZ,0);
  for(const y of[0,F]){rail(-BX+.05,-4.7,-BX+.05,BZ-.05,y);rail(-BX+.05,-4.7,-W,-4.7,y)}
  rail(-BX+.05,BZ-.05,-W,BZ-.05,0);rail(-BX+.05,BZ-.05,-4.5,BZ-.05,F);rail(-4.5,BZ-.05,-4.5,-REC,F);
  // 開口
  frame('x',-6.27,-4.51,.02,2.75,-REC-.16,2);frame('x',-6.27,-4.51,F+.02,5.72,-REC-.16,2);
  frame('z',-4.3,-1.3,.02,2.7,-W+.15,3,1);frame('z',-4.3,-1.3,F+.02,5.8,-W+.15,3,1);
  frame('z',-2.7,-1.44,3.25,5.72,-.17,2);frame('z',-4.42,-3.74,.3,2.72,-.17,1);frame('z',-6.45,-5.3,1.35,1.92,-.17,1);frame('x',-2.1,-.9,4.6,5.6,-D+.15,1);
  // 門框與開啟的玻璃門
  for(const x of[-1.83,-.59])metal.box(x,x+.04,0,2.45,-REC-.24,-REC-.1,1);metal.box(-1.83,-.55,2.41,2.45,-REC-.24,-REC-.1,1);
  door('前門',[-1.19,0,-.65],[-1.83,-.55,0,2.4,-.71,-.63],[{swing:[-1.77,0,-.67],a0:0,a1:90,open:[-1.8,-1.74,0,2.4,-1.86,-.8],make(G){const m=G('metal'),w=1.175;m.box(-.02,.03,.02,2.4,-.02,.02,1);m.box(w-.05,w,.02,2.4,-.02,.02,1);m.box(.03,w-.05,.02,.12,-.02,.02,1);m.box(.03,w-.05,2.32,2.4,-.02,.02,1);G('glass').box(.03,w-.05,.12,2.32,-.006,.006,1);for(const s of[-1,1])m.box(w-.19,w-.03,1.0,1.03,min(s*.02,s*.07),max(s*.02,s*.07),1)}}],true);
  // 室內地坪、二樓木地板
  const boards=(x0,x1,z0,z1,y,g,w=.16)=>{let i=0;for(let z=z0;z<z1-.01;z+=w){let x=x0-rr(0,1.2);while(x<x1){const L=rr(1.6,2.6),a=max(x,x0),b=min(x+L-.003,x1);if(b-a>.02){const c=rr(.82,1.12);g.box(a,b,y-.03,y,z,min(z+w-.004,z1),1.5,[c,c*rr(.96,1),c*rr(.9,1)],R(),R(),1)}x+=L}i++}};
  for(const[a,b,c]of[[-W+.3,-5.6,-D+.3],[-5.6,-2.5,-5.53],[-2.5,-.35,-D+.3]])boards(a,b,c,-REC-.3,.006,floorG);boards(-W+.3,-5.6,-D+.3,-REC-.3,F+.006,floorG);boards(-5.6,-2.4,-5.53,-REC-.3,F+.006,floorG);boards(-2.4,-.35,-D+.3,-REC-.3,F+.006,floorG);
  floorG.box(-1.83,-.55,-.03,.004,-REC-.3,-REC,1.5,[.9,.9,.9]);
  surf(-W,-5.6,-D,-REC,0,'w');surf(-5.6,-2.5,-5.53,-REC,0,'w');surf(-2.5,0,-D,-REC,0,'w');surf(-W,-5.6,-D,-REC,F,'w');surf(-5.6,-2.4,-5.53,-REC,F,'w');surf(-2.4,0,-D,-REC,F,'w');
  // 樓梯（沿後牆）
  for(let i=0;i<16;i++){const x=-1.4-i*.2625,y=(i+1)*.2;wood.box(x-.29,x,y-.05,y,-6.5,-5.55,1.5,[1,1,1],i*.13,0)}
  metal.box(-5.6,-1.4,-.01,0,-5.54,-5.52,1);
  {const n=17;for(let i=0;i<n;i++){const x=-1.5-i*.255,y=max(0,(-1.4-x)/4.2*F);metal.box(x-.008,x+.008,y,min(y+1,F+1.0),-5.535,-5.519,1)}
   metal.tube([V(-1.4,1,-5.527),V(-5.6,4.2,-5.527)],[.02,.02],6);metal.tube([V(-1.4,.02,-5.527),V(-5.6,3.2,-5.527)],[.03,.03],6)}
  SURF.push({x0:-5.62,x1:-1.4,z0:-6.55,z1:-5.5,k:'w',f:x=>clamp((-1.4-x)/4.2)*F});
  col(-5.6,-2.0,.6,2.9,-5.56,-5.5);rail(-5.55,-5.5,-2.35,-5.5,F);rail(-2.35,-5.5,-2.35,-6.5,F);
  // 一樓家具：書架、沙發、吊燈
  const W1=[.95,.9,.82],sh=(x0,x1,z0,z1,y0,y1,n,pick)=>{const L=[];if(x1-x0>z1-z0){wood.box(x0,x0+.03,y0,y1,z0,z1,1.5,W1);wood.box(x1-.03,x1,y0,y1,z0,z1,1.5,W1);wood.box(x0,x1,y0,y1,z0,z0+.012,1.5,W1)}else{wood.box(x0,x1,y0,y1,z0,z0+.03,1.5,W1);wood.box(x0,x1,y0,y1,z1-.03,z1,1.5,W1);wood.box(x1-.012,x1,y0,y1,z0,z1,1.5,W1)}for(let i=0;i<=n;i++){const y=lerp(y0,y1-.03,i/n);wood.box(x0,x1,y,y+.03,z0,z1,1.5,W1)}
    const ax=x1-x0>z1-z0;for(let i=0;i<n;i++){let a=(ax?x0:z0)+.05;const e=(ax?x1:z1)-.05,y=lerp(y0,y1-.03,i/n)+.03;while(a<e-.05){if(R()<.16){a+=rr(.08,.3);continue}const w=rr(.018,.045),h=rr(.17,.27),d=rr(.13,.19),c=[[.5,.47,.4],[.05,.06,.065],[.25,.06,.035],[.035,.09,.11],[.45,.35,.2],[.1,.14,.07]][floor(R()*6)];ax?fabric.box(a,a+w,y,y+h,z0+.02,z0+.02+d,1,c):L.push({i,a,w,h,d,y,c});a+=w+.002}}
    const loose=pick?pickBooks(L,x1,z0,z1):new Set;for(const b of L)if(!loose.has(b))fabric.box(x1-.02-b.d,x1-.02,b.y,b.y+b.h,b.a,b.a+b.w,1,b.c);
    col(x0,x1,y0,y1,z0,z1)};
  sh(-.68,-.36,-3.6,-1.5,0,2.3,6,true);
  // 門內角落的矮凳：天黑或下雨時，機器人把還拿在手上的花灑放在這裡
  wood.box(-.65,-.36,.47,.5,-1.2,-.9,1.5,W1);for(const x of[-.63,-.4])for(const z of[-1.18,-.95])metal.box(x,x+.025,0,.47,z,z+.025,1);col(-.65,-.36,0,.5,-1.2,-.9);
  fabric.box(-3.9,-2.2,.1,.4,-5.35,-4.55,1,[.17,.18,.165]);fabric.box(-3.9,-2.2,.4,.78,-5.35,-5.13,1,[.16,.17,.155]);fabric.box(-3.9,-3.7,.4,.58,-5.35,-4.55,1,[.16,.17,.155]);fabric.box(-2.4,-2.2,.4,.58,-5.35,-4.55,1,[.16,.17,.155]);col(-3.95,-2.15,0,.8,-5.4,-4.5);for(const x of[-3.38,-2.72])seat(x,0,-4.82,.4,PI,.75,true);
  metal.box(-5.355,-5.345,1.95,2.94,-1.505,-1.495,1);metal.tube([V(-5.35,1.75,-1.5),V(-5.35,1.92,-1.5),V(-5.35,1.97,-1.5)],[.2,.07,.02],32);
  // 吊燈內側：白色內壁、燈罩下緣、燈座
  inner.bore([V(-5.35,1.75,-1.5),V(-5.35,1.914,-1.5),V(-5.35,1.958,-1.5)],[.195,.067,.012],32,1,()=>[.62,.605,.57]);metal.tube([V(-5.35,1.7502,-1.5),V(-5.35,1.75,-1.5)],[.2,.195],32);metal.tube([V(-5.35,1.96,-1.5),V(-5.35,1.835,-1.5)],[.021,.021],18);
  // 二樓：床、書架、書桌
  // 床頭靠右側實牆，書架在後牆小窗下
  wood.box(-2.42,-.4,F,F+.24,-4.75,-3.05,1.5,W1);wood.box(-.4,-.355,F,F+1.02,-4.8,-3.0,1.5,W1);
  fabric.box(-2.37,-.41,F+.24,F+.44,-4.7,-3.1,1,[.62,.61,.57]);for(const z of[-4.56,-3.82])fabric.box(-.86,-.43,F+.44,F+.56,z,z+.58,1,[.66,.65,.62]);
  fabric.box(-2.43,-1.3,F+.2,F+.47,-4.76,-3.04,1,[.055,.075,.05]);col(-2.43,-.35,F,F+.6,-4.8,-3.0);
  sh(-2.2,-.42,-6.53,-6.21,F,F+1.3,3);wood.box(-3.4,-1.9,F+.7,F+.74,-1.5,-.85,1.5,W1);for(const x of[-3.36,-1.96])metal.box(x,x+.03,F,F+.7,-1.48,-.88,1);col(-3.4,-1.9,F,F+.8,-1.5,-.8);
  // 木棧板：左前方斜切
  for(let z=-.46;z<2.42;z+=.145){const x0=-3.05+max(0,z-1.1)*1.15,c=rr(.8,1.15);let x=x0;while(x<1.3){const L=rr(1.5,2.7),b=min(1.3,x+L-.004),k=c*rr(.92,1.08);plank.box(x,b,-.035,0,z,z+.137,1.1,[k,k*.985,k*.96],R(),R(),1);x+=L}}
  for(const x of[-2.7,-1.6,-.4,.7,1.2])plank.box(x,x+.07,-.2,-.036,-.45,max(.6,min(2.4,1.1+(x+3.0)/1.15)),1.1,[.6,.6,.6]);
  surf(-3.05,1.32,-REC,2.45,0,'w');
  // 步道枕木
  for(const[x,y,z,a,w]of[[.52,.24,5.05,.42,1.95],[.74,.34,5.46,.42,1.95],[.95,.45,5.87,.44,1.95],[1.75,.86,7.75,.42,1.9],[2.5,1.24,9.25,.4,1.9]]){const g=new GB,c=rr(.75,.95);g.box(-w/2,w/2,-.1,.055,-.11,.11,1.1,[c,c*.97,c*.93],R(),R());const M=new T.Matrix4().makeRotationY(a-.05*R()).setPosition(x,y,z),o=plank.p.length/3;for(let i=0;i<g.p.length;i+=3){const p=V(g.p[i],g.p[i+1],g.p[i+2]).applyMatrix4(M),n=V(g.n[i],g.n[i+1],g.n[i+2]).transformDirection(M);plank.v(p.x,p.y,p.z,n.x,n.y,n.z,g.u[i/3*2],g.u[i/3*2+1],g.c[i],0,g.c[i+1],g.c[i+2])}plank.i.push(...g.i.map(k=>k+o))}
  // 右側矮木樁
  for(let i=0;i<9;i++){const z=1.9-i*.9,x=2.42+.08*sin(i*2);const h=TH(x,z);plank.box(x-.07,x+.07,h-.3,h+rr(.1,.2),z-.44,z+.44,1.1,[.62,.6,.56],R(),R(),1)}
}
