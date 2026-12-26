// ============ 密室：浴室、收納室、廚房正下方。暗門在樓梯下收納室後牆，爬梯通往屋外收納室地板 ============
const SC={x0:-6.5,x1:-.65,z0:-9.03,z1:-D,c:-.3},HATCH={x0:-4.55,x1:-3.95,z0:-7.5,z1:-6.9},LAD={x:-4.25,z:-7.2,top:[-4.08,-7.86],bot:[-4.25,-7.55]};
const DOORW=[-6.0,-5.2]; // 暗門洞口
const inSecret=(x,y,z)=>y<-.6&&x>SC.x0&&x<SC.x1&&z>SC.z0&&z<-6.6;
let hatchD=null,lampOn=true;
function buildSecret(){
  seed(619);
  const {x0,x1,z0,z1,c}=SC,dk=[.03,.032,.034],w1=[.95,.9,.82],pvc=[.36,.36,.34],grey=[.34,.345,.34];
  // ---- 結構：側屋外牆往下延伸，樓板留在原處 ----
  conc.box(-6.7,-.5,BF-.2,BF,-9.23,z1);surf(x0,x1,z0,z1+.02,BF,'c');
  wall('x',-4.8,-3.2,-3.1,c,-9.23,z0,[]);
  // ---- 暗門：與牆面同一片清水模，沒有門框與把手 ----
  {const[a,b]=DOORW,hz=-6.61;door('暗門',[(a+b)/2,BF,-6.68],[a,b,BF,BF+2,hz,-6.53],[{swing:[a,0,hz],off:V(a,0,hz),a0:0,a1:90,open:[a,a+.08,BF,BF+2,hz-.8,hz],
    make(G){G('conc').box(.002,b-a-.002,BF+.002,BF+1.998,0,.08,3.2,[1,1,1],a/3.2,0);const w=b-a,g=G('metal');for(const x of[.012,w-.03])g.box(x,x+.018,BF+.012,BF+1.988,-.006,0,1);for(const y of[BF+.012,BF+1.97])g.box(.012,w-.012,y,y+.018,-.006,0,1)}}],false,{manual:true,r:.95})} // 背面一圈氣密條
  // ---- 地板暗蓋：往廚房窄門那一側掀起，立起來時擋在門口與洞口之間 ----
  {const{x0:a,x1:b,z0:p,z1:q}=HATCH;hatchD=door('地板暗蓋',[(a+b)/2,0,(p+q)/2],[a,b,0,-99,p,q],[{lid:true,swing:[b,0,0],off:V(b,0,0),a0:0,a1:-90,open:[a,b,0,.6,p,q],
    make(G){G('conc').box(a-b+.002,-.002,-.05,0,p+.002,q-.002,3.2,[1,1,1],b/3.2,0);G('metal').box(a-b+.02,-.02,-.056,-.05,p+.02,q-.02,1)}}],false,{manual:true,r:1.05,away:1.35,zone:[-4.6,-3.4]})}
  door('爬梯',[LAD.x,BF,-6.95],[0,0,0,-99,0,0],[],false,{manual:true,r:1.1,ladder:true});
  for(const s of[-.22,.22])steel.tube([V(LAD.x+s,BF,-6.95),V(LAD.x+s,-.06,-6.95)],[.018,.018],10);
  for(let y=BF+.29;y<-.2;y+=.29)steel.tube([V(LAD.x-.22,y,-6.95),V(LAD.x+.22,y,-6.95)],[.013,.013],10);
  for(const y of[BF+.5,BF+1.5,BF+2.4])for(const s of[-.22,.22])steel.box(LAD.x+s-.012,LAD.x+s+.012,y-.012,y+.012,-6.95,z1,1);

  // ---- 汙水管：坡度約 1/100，轉彎處有清潔口，穿西牆前有逆止閥 ----
  const pipe=(a,b,r=.055)=>{inner.tube([a,b],[r,r],16,1,()=>pvc);const d=b.clone().sub(a).normalize();for(const[e,s]of[[a,1],[b,-1]])inner.tube([e,e.clone().addScaledVector(d,s*r*1.1)],[r*1.16,r*1.16],16,1,()=>pvc)},
    ball=(p,r=.055)=>lathe(cer,p.x,p.y,p.z,Array.from({length:9},(_,i)=>{const t=-PI/2+i/8*PI;return[cos(t)*r*1.16,sin(t)*r*1.16]}),1,1,pvc,16),
    my=x=>lerp(-.47,-.41,(x+6.38)/(6.38-.65)),M=-8.85,wx=-6.38;
  const P1=V(.0,-.4,-8.0),P2=V(-.76,my(-.76),-8.0),P3=V(-.76,my(-.76),M),P4=V(wx,my(wx),M),P5=V(wx,-.487,-7.2),P6=V(-6.9,-.492,-7.2),P7=V(-7.3,-.5,-6.5);
  for(const[a,b]of[[P1,P2],[P2,P3],[P3,P4],[P4,P5],[P5,P6],[P6,P7]])pipe(a,b);for(const p of[P2,P3,P4,P5,P6])ball(p);
  const drop=(x,z,y,r=.045)=>pipe(V(x,c+.02,z),V(x,y,z),r);
  drop(-2.08,-8.73,my(-2.08));pipe(V(-2.08,my(-2.08),-8.73),V(-2.08,my(-2.08),M),.045);ball(V(-2.08,my(-2.08),-8.73),.045);
  drop(-5.62,-8.65,my(-5.62));pipe(V(-5.62,my(-5.62),-8.65),V(-5.62,my(-5.62),M),.045);ball(V(-5.62,my(-5.62),-8.65),.045);
  drop(-5.23,-7.86,-.455,.055);pipe(V(-5.23,-.455,-7.86),V(wx,-.479,-7.86));ball(V(-5.23,-.455,-7.86));
  drop(-5.03,-7.1,-.43,.03);pipe(V(-5.03,-.43,-7.1),V(-5.03,-.44,-7.86),.03);pipe(V(-5.03,-.44,-7.86),V(-5.23,-.455,-7.86),.03);ball(V(-5.03,-.43,-7.1),.03);ball(V(-5.03,-.44,-7.86),.03);
  pipe(P4,V(-6.8,-.44,-9.0),.038);
  const cap=(p,d)=>{const e=p.clone().addScaledVector(d,.13);pipe(p,e);inner.tube([e,e.clone().addScaledVector(d,.022),e.clone().addScaledVector(d,.0221)],[.058,.058,.001],16,1,()=>[.30,.12,.035]);const n=e.clone().addScaledVector(d,.022);inner.box(n.x-.016,n.x+.016,n.y-.016,n.y+.016,n.z-.016,n.z+.016,1,[.26,.10,.03])};
  cap(P3,V(0,-1,0));cap(P4,V(0,-1,0));cap(P5,V(0,0,1));
  inner.box(wx-.085,wx+.085,-.565,-.385,-7.62,-7.4,1,pvc);inner.box(wx-.06,wx+.06,-.385,-.365,-7.58,-7.44,1,[.30,.12,.035]);for(const z of[-7.63,-7.39])inner.tube([V(wx,-.483,z-.012),V(wx,-.483,z+.012)],[.082,.082],18,1,()=>pvc);
  for(const x of[-1.4,-2.9,-4.4,-5.95]){const y=my(x);metal.box(x-.012,x+.012,y+.06,c,M-.003,M+.003,1);metal.tube([V(x-.012,y,M),V(x+.012,y,M)],[.062,.062],16)}
  for(const z of[-8.3,-7.75]){metal.box(wx-.003,wx+.003,-.42,c,z-.012,z+.012,1);metal.tube([V(wx,-.478,z-.012),V(wx,-.478,z+.012)],[.062,.062],16)}

  // 通風在 hvac.js：低處進氣，排氣上屋頂
  // ---- 電力：屋後外牆電表 → 收納室總開關箱 → 密室瓦時計 → 密室分路箱 ----
  const tubeC=pts=>{for(let i=1;i<pts.length;i++)metal.tube([pts[i-1],pts[i]],[.012,.012],8)},breakers=(put,n,main)=>{for(let i=0;i<n;i++)put(i,main&&i==0)};
  // 外牆電表（鏡面朝屋後）
  inner.box(-2.97,-2.73,1.2,1.62,-9.3,-9.23,1,grey);inner.tube([V(-2.85,1.47,-9.3),V(-2.85,1.47,-9.33)],[.085,.085],24,1,()=>[.22,.22,.215]);inner.tube([V(-2.85,1.47,-9.33),V(-2.85,1.47,-9.3301)],[.075,.001],24,1,()=>[.6,.6,.57]);metal.box(-2.9,-2.8,1.485,1.515,-9.333,-9.33,1);metal.box(-2.905,-2.795,1.445,1.45,-9.334,-9.33,1);
  metal.box(-3.0,-2.7,1.64,1.655,-9.38,-9.23,1);tubeC([V(-2.85,1.2,-9.26),V(-2.85,-.2,-9.26)]);tubeC([V(-2.97,1.35,-9.25),V(-3.3,1.35,-9.25),V(-3.3,1.35,-9.1)]);
  // 收納室總開關箱：防水箱、小遮雨板
  {const X=-3.4,za=-9.12,zb=-8.76,ya=1.28,yb=1.78;inner.box(X-.012,X,ya,yb,za,zb,1,grey);for(const z of[za,zb-.012])inner.box(X-.1,X,ya,yb,z,z+.012,1,grey);for(const y of[ya,yb-.012])inner.box(X-.1,X,y,y+.012,za,zb,1,grey);
   inner.box(X-.05,X-.012,ya+.05,yb-.05,za+.03,zb-.03,1,[.5,.5,.47]);breakers((i,m)=>{const z=za+.075+(i%4)*.055,y=i<4?ya+.31:ya+.13;inner.box(X-.075,X-.05,y,y+.1,z,z+.045,1,dk);inner.box(X-.088,X-.075,y+.05,y+.075,z+.014,z+.031,1,m?[.4,.03,.02]:[.5,.5,.48])},8,true);
   metal.box(X-.17,X,yb+.03,yb+.042,za-.03,zb+.03,1);tubeC([V(X-.03,ya,-8.94),V(X-.03,-.02,-8.94)]);
   door('總開關箱',[X-.3,0,(za+zb)/2],[0,0,0,-99,0,0],[{swing:[X-.1,0,za],a0:-90,a1:-190,make(G){G('inner').box(0,zb-za,ya,yb,0,.012,1,[.40,.405,.40]);G('metal').box(zb-za-.05,zb-za-.03,(ya+yb)/2-.04,(ya+yb)/2+.04,-.012,0,1);G('metal').box(zb-za-.05,zb-za-.03,(ya+yb)/2-.04,(ya+yb)/2+.04,.012,.024,1)}}],false,{manual:true,r:.62,away:1.6,zone:[-4.6,-3.4]})}
  tubeC([V(-3.43,c,-8.94),V(-3.43,-.325,-8.94),V(-3.43,-.325,-6.86),V(-4.64,-.325,-6.86),V(-4.64,BF+1.73,-6.86)]);tubeC([V(-4.64,BF+1.41,-6.86),V(-4.64,BF+1.36,-6.86),V(-4.78,BF+1.36,-6.86)]);
  // 密室瓦時計底座（玻璃罩、轉盤與數字在 secretLive）
  inner.box(-4.735,-4.545,BF+1.41,BF+1.73,z1-.05,z1,1,[.05,.055,.055]);inner.tube([V(-4.64,BF+1.6,z1-.05),V(-4.64,BF+1.6,z1-.06)],[.088,.088],28,1,()=>[.18,.18,.175]);
  // 分路箱
  {const a=-5.12,b=-4.78,ya=BF+1.28,yb=BF+1.73,Z=z1;inner.box(a,b,ya,yb,Z-.012,Z,1,grey);for(const x of[a,b-.012])inner.box(x,x+.012,ya,yb,Z-.09,Z,1,grey);for(const y of[ya,yb-.012])inner.box(a,b,y,y+.012,Z-.09,Z,1,grey);
   inner.box(a+.03,b-.03,ya+.05,yb-.05,Z-.045,Z-.012,1,[.5,.5,.47]);breakers((i,m)=>{const x=a+.055+i*.047,y=ya+.17;inner.box(x,x+.04,y,y+.11,Z-.07,Z-.045,1,dk);if(i!=4)inner.box(x+.012,x+.028,y+.06,y+.085,Z-.083,Z-.07,1,m?[.4,.03,.02]:[.5,.5,.48])},5,true);
   door('分路箱',[(a+b)/2,BF,Z-.3],[0,0,0,-99,0,0],[{swing:[a,0,Z-.09],a0:0,a1:105,make(G){G('inner').box(0,b-a,ya,yb,-.012,0,1,[.40,.405,.40]);G('metal').box(b-a-.05,b-a-.03,(ya+yb)/2-.04,(ya+yb)/2+.04,-.024,-.012,1)}}],false,{manual:true,r:.75,away:1.5,light:true})}

  // ---- 臥榻 ----
  wood.box(x0+.02,-4.6,BF+.06,BF+.26,z0+.02,-8.23,1.5,w1);for(const x of[x0+.05,-4.7])for(const z of[z0+.05,-8.32])metal.box(x,x+.05,BF,BF+.06,z,z+.05,1);
  fabric.box(x0+.04,-4.62,BF+.26,BF+.42,z0+.03,-8.25,1,[.40,.38,.33]);fabric.box(x0+.07,-6.08,BF+.42,BF+.53,z0+.12,-8.36,1,[.55,.53,.48]);fabric.box(-5.55,-4.61,BF+.415,BF+.445,z0+.025,-8.24,1,[.07,.10,.075]);col(x0,-4.6,BF,BF+.5,z0,-8.23);seat(-5.4,BF,-8.42,.42,PI,.75,true);
  // ---- 除濕機 ----
  inner.box(-4.0,-3.66,BF+.04,BF+.62,-8.98,-8.7,1,[.4,.4,.38]);for(let i=0;i<8;i++)inner.box(-3.96,-3.7,BF+.34+i*.028,BF+.352+i*.028,-8.7,-8.696,1,dk);for(const x of[-3.97,-3.73])metal.box(x,x+.04,BF,BF+.04,-8.95,-8.73,1);col(-4.0,-3.66,BF,BF+.65,z0,-8.68);
  // ---- 工作檯：螢幕掛牆、右邊角落是電腦 ----
  const Y=BF+.75,a=-3.6,b=-.68;wood.box(a,b,Y-.04,Y,z0+.01,-8.43,1.5,w1);for(const x of[a+.04,-2.2,b-.08])for(const z of[z0+.05,-8.51])metal.box(x,x+.04,BF,Y-.04,z,z+.04,1);metal.box(a+.06,b-.06,BF+.1,BF+.13,z0+.055,z0+.08,1);col(a,x1,BF,BF+.95,z0,-8.43);
  metal.box(-2.83,-1.77,BF+1.19,BF+1.81,z0+.012,z0+.05,1);metal.box(-2.4,-2.2,BF+1.4,BF+1.6,z0,z0+.012,1);
  metal.box(-1.34,-1.16,Y,Y+.012,z0+.1,z0+.28,1);metal.box(-1.265,-1.235,Y,Y+.3,z0+.14,z0+.155,1);
  inner.box(-1.46,-1.04,Y,Y+.018,-8.66,-8.53,1,[.05,.052,.055]);for(let r=0;r<4;r++)for(let i=0;i<13;i++)inner.box(-1.45+i*.0308,-1.425+i*.0308,Y+.018,Y+.024,-8.652+r*.03,-8.628+r*.03,1,[.13,.135,.14]);
  metal.box(-.92,-.72,BF+.02,BF+.46,-8.98,-8.56,1);
  // 檯面上的筆記本、筆、檯燈座、馬克杯
  {const y=BF+.75+.247;fabric.box(-2.42,-2.2,y,y+.018,z0+.03,z0+.19,1,[.12,.05,.03]);inner.box(-2.41,-2.21,y+.004,y+.015,z0+.035,z0+.192,1,[.6,.57,.48]);inner.tube([V(-2.39,y+.022,z0+.15),V(-2.25,y+.022,z0+.12)],[.004,.003],8,1,()=>dk)}buildBench(Y,z0);lathe(cer,-1.57,Y,-8.6,[[0,0],[.034,0],[.038,.09],[.034,.09],[.03,.01],[0,.01]],1,1,[.05,.10,.08],18);
  // 圓凳
  {const x=-1.3,z=-8.12;wood.tube([V(x,BF+.42,z),V(x,BF+.45,z),V(x,BF+.4501,z)],[.16,.16,.001],24,1,()=>w1);metal.tube([V(x,BF+.03,z),V(x,BF+.42,z)],[.02,.02],10);metal.tube([V(x,BF,z),V(x,BF+.03,z),V(x,BF+.0301,z)],[.15,.15,.001],24);seat(x,BF,z,.45,0,.55)}
  // ---- 儲物架：飲用水、罐頭、箱子 ----
  {const a=-2.45,b=-.72,za=-7.2,zb=z1-.01;for(const y of[.1,.65,1.2,1.7])wood.box(a,b,BF+y,BF+y+.03,za,zb,1.5,w1);for(const x of[a,b-.03])for(const z of[za,zb-.03])metal.box(x,x+.03,BF,BF+1.76,z,z+.03,1);col(a,b,BF,BF+1.8,za,z1);
   for(let i=0;i<4;i++)lathe(cer,a+.2+i*.23,BF+.13,-7.02,[[0,0],[.09,0],[.095,.03],[.095,.24],[.04,.3],[.04,.33],[0,.33]],1,1,[.14,.26,.34],20);
   for(const x of[-1.32,-1.02]){fabric.box(x-.13,x+.13,BF+.13,BF+.42,-7.17,-6.88,1,[.27,.17,.085]);inner.box(x-.132,x+.132,BF+.42,BF+.422,-7.05,-7.0,1,[.34,.25,.14])}
   for(let r=0;r<2;r++)for(let i=0;i<13;i++)if(R()<.88)lathe(cer,a+.12+i*.085,BF+.68,-7.12+r*.1,[[0,0],[.036,0],[.036,.105],[.033,.108],[0,.108]],1,1,[[.36,.05,.03],[.42,.32,.1],[.06,.16,.08],[.4,.39,.35]][floor(R()*4)],14);
   inner.box(-1.22,-.85,BF+.68,BF+.92,-7.15,-6.9,1,[.05,.10,.075]);for(let i=0;i<9;i++){const w=rr(.025,.05),x=a+.08+i*.055;fabric.box(x,x+w,BF+1.23,BF+1.23+rr(.2,.27),-7.1,-6.9,1,[[.12,.13,.13],[.05,.09,.11],[.3,.24,.14]][i%3])}inner.box(-1.7,-1.35,BF+1.23,BF+1.42,-7.15,-6.9,1,[.36,.03,.02]);metal.box(-1.6,-1.45,BF+1.45,BF+1.465,-7.035,-7.015,1);
   fabric.box(-1.2,-.8,BF+1.23,BF+1.45,-7.15,-6.88,1,[.22,.135,.065]);fabric.box(-2.3,-1.75,BF+1.73,BF+1.9,-7.15,-6.9,1,[.3,.29,.25])}
}
function secretLive(scene,desk,sky,gl,M){
  const glow=(r,g,b)=>new T.MeshBasicMaterial({color:new T.Color(r,g,b)}),add=(g,m,x,y,z,ry=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.y=ry;scene.add(o);return o};
  // ---- 吸頂燈 ----
  const lm=glow(2.2,1.9,1.4);for(const[x,z]of[[-4.7,-8.2],[-2.2,-7.9]])add(new T.CylinderGeometry(.11,.11,.03,30),lm,x,SC.c-.015,z);
  // 分路箱裡管照明的那一顆開關
  const sw=add(new T.BoxGeometry(.016,.025,.013),glow(.7,.65,.35),-4.857,BF+1.52,SC.z1-.0765);
  // ---- 瓦時計：轉盤、數字、玻璃罩 ----
  const mz=SC.z1-.06,my=BF+1.6,cv=document.createElement('canvas');cv.width=256;cv.height=256;const g=cv.getContext('2d'),tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;
  const lit=new T.MeshBasicMaterial({map:tx}),face=add(new T.CircleGeometry(.08,36),lit,-4.64,my,mz-.001,PI);
  let kwh=1384.2,shown='';const digits=()=>{const s=(kwh%1e4).toFixed(1).padStart(6,'0');if(s==shown)return;shown=s;g.fillStyle='#d9d6c8';g.fillRect(0,0,256,256);g.textAlign='center';g.textBaseline='middle';
    g.fillStyle='#222';g.font='600 21px "Noto Sans TC","Microsoft JhengHei",sans-serif';g.fillText('瓦時計',128,42);[...s.replace('.','')].forEach((c,i)=>{g.fillStyle=i==4?'#a3271c':'#191b1b';g.fillRect(48+i*33,64,29,40);g.fillStyle='#f2f0e6';g.font='600 28px monospace';g.fillText(c,62.5+i*33,85)});
    g.fillStyle='#222';g.font='15px sans-serif';g.fillText('kWh',128,120);g.fillStyle='#4b4c48';g.fillRect(36,140,184,26);g.fillStyle='#222';g.fillText('110 V   60 Hz   1500 R/kWh',128,190);tx.needsUpdate=true};digits();
  const disc=new T.Group,dm=new T.MeshBasicMaterial({color:new T.Color(.75,.75,.72)});disc.add(new T.Mesh(new T.CylinderGeometry(.046,.046,.0025,40),dm));const mk=new T.Mesh(new T.BoxGeometry(.012,.004,.003),glow(.25,.01,.01));mk.position.z=.046;disc.add(mk);disc.position.set(-4.64,my+.0+(128-153)/256*.16,mz-.022);disc.scale.z=.42;scene.add(disc);
  // 圓盤壓扁成正面看得到的薄片，所以標記的位置自己算
  disc.scale.z=1;disc.scale.multiplyScalar(.42);disc.scale.y=1.3;disc.scale.x=1.0;
  const dome=add(new T.SphereGeometry(.084,28,14,0,2*PI,0,PI/2),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.07,depthWrite:false}),-4.64,my,mz);dome.rotation.x=-PI/2;dome.scale.y=.6;
  // ---- 監視器：四支鏡頭的即時畫面，只有人在密室時才輪流更新 ----
  const CAMS=[['前門',[-.55,2.45,-.05],[-1.3,.2,2.6],78],['客廳',[-6.35,2.75,-.95],[-2.6,.5,-4.2],78],['收納室',[-4.0,2.6,-7.2],[-4.0,.2,-8.75],80],['屋後山徑',[-6.6,2.55,-9.4],[-1.8,.2,-10.5],72]].map(([n,p,t,f])=>{const cam=new T.PerspectiveCamera(f,16/9,.07,900);cam.position.set(...p);cam.lookAt(...t);
    return{n,cam,rt:new T.WebGLRenderTarget(384,216,{type:T.HalfFloatType})}});
  const lab=document.createElement('canvas');lab.width=1024;lab.height=576;const q=lab.getContext('2d'),lt=new T.CanvasTexture(lab);lt.anisotropy=8;let ck='';
  const labels=s=>{if(s==ck)return;ck=s;q.clearRect(0,0,1024,576);q.font='600 24px "Noto Sans TC","Microsoft JhengHei",sans-serif';q.textBaseline='top';CAMS.forEach((c,i)=>{const x=(i%2)*512+16,y=(i>>1)*288+14;q.fillStyle='rgba(0,0,0,.55)';q.fillRect(x-6,y-5,q.measureText(c.n).width+12,34);q.fillStyle='#fff';q.fillText(c.n,x,y);if(i==1){const w=q.measureText(s).width;q.fillStyle='rgba(0,0,0,.55)';q.fillRect(1002-w,y-5,w+12,34);q.fillStyle='#fff';q.fillText(s,1008-w,y)}});lt.needsUpdate=true};
  const scr=new T.ShaderMaterial({uniforms:{a:{value:CAMS[0].rt.texture},b:{value:CAMS[1].rt.texture},c:{value:CAMS[2].rt.texture},d:{value:CAMS[3].rt.texture},l:{value:lt},uDay:U.uDay,uT:U.uT},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform sampler2D a,b,c,d,l;uniform float uDay,uT;varying vec2 v;
void main(){vec2 k=vec2(v.x*2.,(1.-v.y)*2.),f=fract(k);vec2 u=vec2(f.x,1.-f.y);bool R=k.x>1.,B=k.y>1.;vec3 c0=B?(R?texture2D(d,u).rgb:texture2D(c,u).rgb):(R?texture2D(b,u).rgb:texture2D(a,u).rgb);
 float n=1.-smoothstep(.02,.35,uDay);float g=(R&&!B)?1.1:(B&&!R)?mix(1.1,12.,n):mix(1.,10.,n);c0*=g;float m=dot(c0,vec3(.3,.6,.1));if(!(R&&!B))c0=mix(c0,vec3(m)*vec3(.92,1.,.95),n);c0=c0/(1.+.55*c0);
 c0+=(fract(sin(dot(floor(v*vec2(768.,432.))+floor(uT*8.),vec2(12.9898,78.233)))*43758.5453)-.5)*.02;c0*=.93+.07*sin(v.y*1350.);
 vec2 e=min(f,1.-f);c0*=step(.006,e.x)*step(.01,e.y);vec4 t=texture2D(l,v);c0=mix(c0,vec3(t.rgb)*.9,t.a);gl_FragColor=vec4(max(c0,0.)*.85+.004,1.);}`});
  const wall4=add(new T.PlaneGeometry(1.02,.574),scr,-2.3,BF+1.5,SC.z0+.0515);
  // ---- 電腦：和二樓書桌共用同一張畫面 ----
  const G=new T.Group;G.position.set(-1.25,BF+.75+.37,SC.z0+.2);G.rotation.x=-.08;const bez=new T.Mesh(new GB().box(-.39,.39,-.225,.225,-.024,0,1).geo(),M.metal);const s2=new T.Mesh(new T.PlaneGeometry(.76,.428),new T.MeshBasicMaterial({map:desk.tex,color:new T.Color(1.45,1.45,1.45)}));s2.position.z=.0015;G.add(bez,s2);scene.add(G);
  const mo=new T.Mesh(new T.SphereGeometry(1,18,12,0,2*PI,0,PI/2),new T.MeshStandardMaterial({color:0x2a2d2c,roughness:.45,envMapIntensity:.4}));mo.scale.set(.031,.034,.055);mo.position.set(-.94,BF+.754,-8.6);scene.add(mo);
  add(new T.PlaneGeometry(.012,.012),glow(.3,1.4,.6),-.82,BF+.4,-8.559);
  const bench=benchLive(scene);let next=0,i=0,on=1,ang=0,last=null,warm=0;
  return{CAMS,kwh:()=>kwh,W:0,
    // 功率（瓦）是模擬值：密室的燈與設備、夜間照明、機器人充電
    tick(dt,cam,robot,env){
      on+=((lampOn?1:0)-on)*min(1,dt*9);U.uSec.value=on;lm.color.setRGB(.04+2.2*on,.04+1.9*on,.035+1.4*on);sw.position.y=BF+(lampOn?1.52:1.495);lit.color.setScalar(.10+.75*on);dm.color.setScalar(.06+.66*on);
      const ch=robot.status().k=='charge',here=inSecret(cam.position.x,cam.position.y,cam.position.z);const w=this.W=125+on*48+U.uLamp.value*420+(ch?260:0);kwh+=w*dt/3.6e6;if(!reduce)ang+=w/1000*1500/3600*2*PI*dt;disc.rotation.y=ang;
      if(!here){warm=0;return}bench(dt);digits();labels(new Date(env.S.ms+8*HOUR).toISOString().slice(11,19));
      const n=performance.now();if(n<next)return;next=n+(warm<4?0:reduce?2000:dt>.03?260:130);warm++;const c=CAMS[i++%4],p=sky.position.clone();sky.position.copy(c.cam.position);wall4.visible=false;gl.setRenderTarget(c.rt);gl.render(scene,c.cam);gl.setRenderTarget(null);wall4.visible=true;sky.position.copy(p)}}}
