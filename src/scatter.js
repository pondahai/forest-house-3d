// ============ 植栽配置 ============
const _M=new T.Matrix4,_Q=new T.Quaternion,_E=new T.Euler,_C=new T.Color;
function inst(scene,geo,mat,list,{cast=true,recv=true,split=0,clr=.12}={}){
  list=list.filter(o=>o.y>2.6||!rearClear(o.x,o.z,clr));if(!list.length)return;const g={};for(const o of list){const k=split?floor((atan2(o.z,o.x)+PI)/(2*PI)*split*.9999):0;(g[k]??=[]).push(o)}
  for(const k in g){const l=g[k].sort((a,b)=>hypot(a.x-1,a.z-4)-hypot(b.x-1,b.z-4)),m=new T.InstancedMesh(geo,mat,l.length);l.forEach((o,i)=>{_E.set(o.tx||0,o.ry??0,o.tz||0,'YXZ');const s=o.s??1;_M.compose(V(o.x,o.y,o.z),_Q.setFromEuler(_E),V(s*(o.sx||1),s*(o.sy||1),s*(o.sx||1)));m.setMatrixAt(i,_M);const c=o.c||[1,1,1];m.setColorAt(i,_C.setRGB(...c))});m.renderOrder=1+Math.round(l.reduce((s,o)=>s+hypot(o.x,o.z-3),0)/l.length);m.castShadow=cast;if(cast&&mat.userData.gap)m.customDepthMaterial=mat.userData.gap;m.receiveShadow=recv;m.computeBoundingSphere();scene.add(m)}}
const houseD=(x,z)=>max(-W-x,x-0,-D-z,z+REC),balcD=(x,z)=>max(-BX-x,x+W,-4.75-z,z-BZ),deckD=(x,z)=>max(-3.1-x,x-1.35,-.5-z,z-2.5);
const solid=(x,z)=>min(houseD(x,z),balcD(x,z),deckD(x,z));
const leafTint=(v=.12)=>{const b=1+rn()*v,w=rn()*v;return[b*(1+w*.9),b,b*(1-w*.8)]};
// 保留照片視角到房屋、以及兩處望向城市的視線
function topLimit(x,z){let l=99;const a=angL(x,z),r=hypot(x-CAM.x,z-CAM.z);
  if(a>4&&a<59&&r<21&&z>-.6&&x>-13)l=min(l,3.31-.262*r+(x<-3.2?.75:.12)+(r<4?-.9:0));
  if(a>(r>300?65:57.5)&&a<75&&r<620)l=min(l,3.31-.047*r-(r<9?.75:.1));
  const b=atan2(-9-x,-2-z)*180/PI,q=hypot(x+9,z+2);if(b>46&&b<98&&q<130&&x<-9)l=min(l,3.0-.07*q-(q<8?.6:0));
  return l}
function scatter(n,r0,r1,ok,cb){let k=0;for(let i=0;i<n*8&&k<n;i++){const a=R()*6.283,r=sqrt(lerp(r0*r0,r1*r1,R())),x=-1.5+cos(a)*r,z=.5+sin(a)*r;pathSet=SEG0;const y=ok(x,z,r);pathSet=SEG;if(!y)continue;cb(x,TH(x,z),z,r);k++}}
let backHill=[];
function plantAll(scene,M,G){
  const add=(k,o)=>(L[k]??=[]).push(o),L={};
  // ---- 樹種 ----
  const TY={H:tree({seed:19,h:14.5,r:.19,start:.68,lean:[-.12,.05],cells:['br0','br1','br4'],size:1.0,cards:5,n1:9,br:.30}),H2:tree({seed:29,h:13,r:.13,start:.66,cells:['br1','br3','br0'],size:.95,cards:5,n1:8,br:.28}),A:tree({seed:11,h:13,r:.19,lean:[-.25,.1],cells:['br0','br1','br4'],size:1.05,cards:5,n1:11}),A2:tree({seed:23,h:14.5,r:.2,start:.5,cells:['br0','br4','big1'],size:1.1,cards:5,n1:11}),
    B:tree({seed:31,h:10,r:.17,start:.35,cells:['br2','br3','br5'],size:.9,cards:5,n1:12,br:.5}),B2:tree({seed:37,h:11.5,r:.18,cells:['br2','br0','br5'],size:.95,cards:5,n1:11,br:.48}),
    Cc:tree({seed:41,h:8.5,r:.13,start:.4,cells:['big0','big1'],size:1.15,cards:4,n1:9}),S:tree({seed:53,h:5,r:.055,start:.3,cells:['ram0','ram1','br1'],size:.75,cards:4,n1:8,levels:1,per:3}),S2:tree({seed:59,h:6,r:.07,start:.35,cells:['br3','br5','br1'],size:.8,cards:4,n1:9,levels:1,per:3})};
  const MD=[tree({lod:1,seed:61,h:12,r:.18,levels:1,n1:10,cells:['br0','br1','br4'],size:2.0,cards:6,per:2}),tree({lod:1,seed:67,h:10,r:.16,levels:1,start:.35,n1:10,cells:['br2','br3','br5'],size:1.8,cards:6,per:2}),tree({lod:1,seed:71,h:13,r:.17,levels:1,n1:10,cells:['big1','br0','br4'],size:2.0,cards:6,per:2})];
  const FR=[farTree({seed:1,s:1,cells:['crA','crB']}),farTree({seed:2,s:1,cells:['crB','crC']}),farTree({seed:3,s:1,cells:['crC','crA']}),farTree({seed:4,s:1,cells:['crD','crB']})];
  const T_=(t,x,z,s=1,ry=0,ex={})=>{add('T'+t,{x,y:TH(x,z)-.05,z,s,ry,...ex})},used=[];
  const near=(x,z,s)=>used.some(u=>hypot(u[0]-x,u[1]-z)<s);
  // ---- 依照片定位的主樹 ----
  const hero=[['H',-8.9,4.0,1.02,.5],['H2',-11.6,2.4,.95,2.2],['A2',4.35,3.3,.95,1.2,{tz:.30,tx:-.05}],['A2',5.4,-3.5,1,2.6,{tz:.12}],['B',4.6,-8.6,1.05,.4],['A',7.2,1.2,1,3.6,{tz:.14}],['Cc',5.0,7.4,1,1,{tz:.1}],['A2',-3.2,-13.2,.95,1.9],['B',-7.2,-13.4,1.05,4],['A',1.6,-12.6,1,5],['B2',-11.4,-12.0,.88,.8],['Cc',-13.6,-9.2,.8,2],['B',7.6,8.6,1,2],['A2',6.6,12.8,1,.3],['Cc',.4,14.6,.9,2.4],['A',-4.6,14.6,.95,4.1],['B2',-9.5,13,.9,3]];
  for(const[t,x,z,s,ry,ex]of hero){T_(t,x,z,s,ry,ex);used.push([x,z])}
  seed(101);
  scatter(58,9,27,(x,z)=>{const p=pd(x,z);if(p[0]<1.5||solid(x,z)<3.1||near(x,z,3.0))return 0;const ca=angL(x,z);if(hypot(x-CAM.x,z-CAM.z)<9&&ca>-25&&ca<100)return 0;const t=TH(x,z);return t+13<topLimit(x,z)},(x,y,z)=>{used.push([x,z]);const k=['A','A2','B','B2','Cc'][floor(R()*5)];T_(k,x,z,rr(.72,1.12),R()*6.28,{c:leafTint(.13),tz:rn()*.07})});
  scatter(90,6.5,24,(x,z)=>pd(x,z)[0]>1.0&&solid(x,z)>1.5&&!near(x,z,1.5)&&TH(x,z)+3.4<topLimit(x,z),(x,y,z)=>{used.push([x,z]);T_(R()<.5?'S':'S2',x,z,rr(.6,1.05),R()*6.28,{c:leafTint(.14),tz:rn()*.12})});
  for(const k in TY){const l=L['T'+k];if(l){inst(scene,TY[k].wood,M.bark,l.map(o=>({...o,c:undefined})),{split:l.length>8?5:0,clr:.7});inst(scene,TY[k].leaf,M.veg,l,{split:l.length>8?5:0,clr:.7})}}
  // ---- 中景林 ----
  seed(103);const mid=[[],[],[]];scatter(560,26,96,(x,z)=>!near(x,z,3.6)&&TH(x,z)+12.5<topLimit(x,z)&&!(x>62||z>70),(x,y,z)=>{used.push([x,z]);mid[floor(R()*3)].push({x,y:y-.3,z,s:rr(.7,1.15),ry:R()*6.28,c:leafTint(.16)})});
  mid.forEach((l,i)=>{inst(scene,MD[i].wood,M.bark,l.map(o=>({...o,c:undefined})),{cast:false,recv:false,split:8});inst(scene,MD[i].leaf,M.veg,l,{cast:false,recv:false,split:8})});
  // ---- 遠景樹冠 ----
  seed(107);const far=[[],[],[],[]];for(let i=0;i<11500;i++){const a=rr(10,165)*PI/180,r=lerp(70,760,R()**1.55),x=CAM.x-sin(a)*r,z=CAM.z-cos(a)*r;if(x>20&&r<90)continue;const y=base(x,z);if(y<-40.6&&r>560)continue;const s=r>300?rr(6.5,11):rr(9,15);if(y+s*.9>topLimit(x,z))continue;far[floor(R()*4)].push({x,y:y-1.5,z,s,sy:rr(.75,1.05),ry:R()*3.14,c:leafTint(.2)})}
  for(let i=0;i<420;i++){const a=R()*6.283,r=sqrt(R())*92,x=-420+cos(a)*r,z=-214+sin(a)*r,y=base(x,z);if(y<-39||angL(x,z)>65.6)continue;const s=rr(6,9);far[floor(R()*4)].push({x,y:y-1.2,z,s,sy:rr(.75,1),ry:R()*3.14,c:leafTint(.2)})}
  // 背向城市的山坡：步行看不到，自由模式飛高時才會看到
  {const keep=_s,n0=scene.children.length,back=[[],[],[],[]];seed(108);for(let i=0;i<8000;i++){const a=rr(150,362)*PI/180,r=lerp(62,460,R()**1.5),x=CAM.x-sin(a)*r,z=CAM.z-cos(a)*r;if(r<92&&x<60&&z<68)continue;const s=r>220?rr(10,16):rr(8,13);back[floor(R()*4)].push({x,y:base(x,z)-1.5,z,s,sy:rr(.75,1.05),ry:R()*3.14,c:leafTint(.2)})}
    back.forEach((l,i)=>inst(scene,FR[i],M.far,l,{cast:false,recv:false,split:8}));_s=keep;for(const m of backHill=scene.children.slice(n0))m.visible=false}
  far.forEach((l,i)=>inst(scene,FR[i],M.far,l,{cast:false,recv:false,split:16}));
  // ---- 竹叢（畫面左側） ----
  const BM=[bamboo({seed:5,n:15,h:11,rad:.9}),bamboo({seed:6,n:12,h:9.5,rad:.8})];const bl=[[-6.6,10.3,0],[-9.6,9.9,1],[-8.2,11.9,0],[-4.6,12.2,1],[-12.6,11.2,0]];
  bl.forEach(([x,z,k],i)=>add('BM'+k,{x,y:TH(x,z),z,s:rr(.9,1.08),ry:[.35,.9,.2,.6,1.0][i],c:leafTint(.08)}));BM.forEach((b,i)=>{inst(scene,b.wood,M.stem,(L['BM'+i]||[]).map(o=>({...o,c:undefined})));inst(scene,b.leaf,M.veg,L['BM'+i]||[])});
  // ---- 樹蕨 ----
  const TF=[treeFern({seed:3,h:1.25,L:1.75,n:15}),treeFern({seed:4,h:2.3,L:2.0,n:17}),treeFern({seed:8,h:.5,L:1.45,n:12})],tf=[[],[],[]];
  for(const[k,x,z,s,ry]of[[0,-2.75,7.45,.92,.3],[2,-4.9,6.6,1,1],[0,-5.6,8.0,.95,2],[1,4.0,1.0,.95,.7],[0,5.0,5.8,1.0,2],[2,3.5,3.0,1.05,1.4],[1,4.4,-2.0,1,3],[0,3.9,-5.2,1.1,.2],[1,-9.9,6.5,.8,1],[0,-13.0,-3.2,.85,2],[2,-13.2,.8,.9,2],[0,-5.0,-12.7,1,1],[1,2.6,-10.8,1,2.2],[0,4.7,9.8,1,1.2],[2,.6,10.6,.9,2],[0,-8,-11.4,.9,3]])tf[k].push({x,y:TH(x,z),z,s,ry,c:leafTint(.07)});
  seed(109);scatter(46,8,30,(x,z)=>pd(x,z)[0]>1.9&&solid(x,z)>2.2&&TH(x,z)+2.6<topLimit(x,z),(x,y,z)=>tf[floor(R()*3)].push({x,y,z,s:rr(.75,1.15),ry:R()*6.28,c:leafTint(.12)}));
  TF.forEach((g,i)=>{inst(scene,g.wood,M.bark,tf[i].map(o=>({...o,c:undefined})),{clr:.75});inst(scene,g.leaf,M.veg,tf[i],{clr:.75})});
  // ---- 山蘇 ----
  const NS=[nest({seed:2,n:24,L:.95}),nest({seed:3,n:18,L:.68})],ns=[[],[]];
  ns[0].push({x:-1.72,y:TH(-1.72,7.35)+.02,z:7.35,s:.95,ry:.4,c:[1.08,1.06,1]},{x:-3.7,y:TH(-3.7,3.5),z:3.5,s:.85,ry:2},{x:3.1,y:TH(3.1,6.9),z:6.9,s:.85,ry:1});
  for(const[t,x,z,s,ry,k,q,dx,dz]of[['H',-8.9,4.0,1.02,.5,5,.62,.12,.12],['H',-8.9,4.0,1.02,.5,9,.5,-.1,.12],['H2',-11.6,2.4,.95,2.2,7,.5,.1,.1]]){const p=TY[t].trunk[k].clone().multiplyScalar(s).applyAxisAngle(V(0,1,0),ry);ns[k==5?0:1].push({x:x+p.x+dx,y:TH(x,z)+p.y,z:z+p.z+dz,s:q+.15,ry:k})}
  seed(113);scatter(34,5,22,(x,z)=>pd(x,z)[0]>.7&&solid(x,z)>1&&TH(x,z)+.9<topLimit(x,z),(x,y,z)=>ns[floor(R()*2)].push({x,y,z,s:rr(.6,1.05),ry:R()*6.28,c:leafTint(.1)}));
  NS.forEach((g,i)=>inst(scene,g,M.gloss,ns[i]));
  // ---- 灌木與地被 ----
  const cr=(pre,arr,geos,mats,o)=>geos.forEach((g,i)=>g.leaf?(inst(scene,g.wood,M.stem,arr[i].map(q=>({...q,c:undefined})),{...o,cast:false}),inst(scene,g.leaf,mats,arr[i],o)):inst(scene,g,mats,arr[i],o));
  const okL=(d,s,h)=>(x,z)=>pd(x,z)[0]>d&&solid(x,z)>s&&TH(x,z)+h<topLimit(x,z);
  const SH=[bush({seed:1,n:46,h:1.25,r:1,size:.55,cells:['ram0','ram1']}),bush({seed:2,n:46,h:1.1,r:1.05,size:.5,cells:['vine0','vine1']}),bush({seed:3,n:50,h:1.5,r:1,size:.55,cells:['br1','br5','br3']}),bush({seed:4,n:40,h:1.4,r:1,size:.7,cells:['big0','big1','br4']})],sh=[[],[],[],[]];
  seed(127);scatter(760,4,28,okL(.85,.7,1.05),(x,y,z)=>{const p=pd(x,z)[0],s=min(rr(.6,1.35),.42+p*.45);sh[floor(R()*4)].push({x,y:y-.08,z,s,ry:R()*6.28,sy:rr(.8,1.2),c:leafTint(.15)})});
  seed(128);scatter(420,4,17,okL(.42,.35,.42),(x,y,z)=>sh[floor(R()*3)].push({x,y:y-.05,z,s:rr(.28,.45),ry:R()*6.28,c:leafTint(.16)}));
  seed(129);const MB=[0,1,2,3].map(i=>bush({lod:1,seed:20+i,n:20,h:1.4,r:1.05,size:.95,cells:[['ram0','ram1'],['br1','br5','br3'],['vine0','br4'],['big0','big1','br0']][i]})),mb=[[],[],[],[]];scatter(1350,28,78,(x,z)=>TH(x,z)+2.6<topLimit(x,z)&&x<50,(x,y,z)=>mb[floor(R()*4)].push({x,y:y-.2,z,s:rr(1.5,2.9),ry:R()*6.28,c:leafTint(.16)}));
  cr('',sh,SH,M.veg,{split:7,clr:.5});cr('',mb,MB,M.veg,{split:9,cast:false,recv:false});
  // 屋前坡面：照片中低矮的蕨與灌木
  seed(130);const fr0=[];for(let i=0;i<150;i++){const x=rr(-9,-2.9),z=rr(.45,4.2);if(pd(x,z)[0]<.25||solid(x,z)<.25)continue;fr0.push([x,z])}
  for(let i=0;i<120;i++){const x=rr(-10,-6.9),z=rr(-6,1.6),y=TH(x,z);if(pd(x,z)[0]<.2||y>-.62||x>-7.05&&z<-.3)continue;fr0.push([x,z,min(.8,(-.3-y)/1.0)])}
  const inFront=[],GF=[groundFern({seed:1,n:16,L:.62}),groundFern({seed:2,n:13,L:.8}),groundFern({seed:3,n:20,L:.95})],gf=[[],[],[]];
  seed(131);scatter(520,3.5,20,okL(.18,.25,.42),(x,y,z)=>{const p=pd(x,z)[0];gf[floor(R()*3)].push({x,y:y-.02,z,s:min(rr(.6,1.25),.5+p*.5),ry:R()*6.28,tx:rn()*.15,tz:rn()*.15,c:leafTint(.13)})});fr0.forEach(([x,z,m],i)=>i%3||m?gf[m?0:i%3].push({x,y:TH(x,z)-.02,z,s:m?m*rr(.7,1.1):rr(.5,.85),ry:R()*6.28,c:leafTint(.12)}):inFront.push({x,y:TH(x,z)-.05,z,s:rr(.3,.5),ry:R()*6.28,c:leafTint(.12)}));// 處理槽下坡側、舊山徑與擋土牆兩端補上蕨類
  [[-9.1,-6.5,1],[-9.25,-5.7,1.05],[-9.0,-4.95,.9],[-8.3,-4.45,.8],[-9.7,-5.3,1.1],[-7.75,-4.35,.65],[-8.75,-7.15,.7],[-8.1,-7.3,.6],[-7.5,-7.5,.55],[-8.6,-7.9,.65],[-7.7,-8.3,.5],[-9.0,-7.7,.55],[-8.0,-11.3,1],[-8.5,-10.9,.9],[-7.75,-11.9,1.1],[1.0,-11.5,1.05],[1.55,-11.2,1],[2.1,-10.7,1.05],[1.3,-12.0,1.1],[2.3,-9.8,.9],[-6.2,-11.8,.9],[-4.3,-11.75,1],[-2.2,-11.8,.9],[-.5,-11.75,1]].forEach(([x,z,s],i)=>{const h=i*.6180339%1;gf[i%3].push({x,y:TH(x,z)-.02,z,s:s*(.85+.3*h),ry:h*6.28,tx:0,tz:0,c:[.92+.16*h,.95,.88]})});
  cr('',gf,GF,M.veg,{split:5,clr:.2});inst(scene,SH[1],M.veg,inFront);
  const AL=[alocasia({seed:1,n:8,h:.75,s:.5}),alocasia({seed:2,n:7,h:1.1,s:.68}),alocasia({seed:5,n:9,h:.5,s:.36})],al=[[],[],[]];
  for(const[k,x,z,s]of[[1,3.3,2.0,1],[1,3.0,8.4,.95],[0,-4.3,8.8,1],[0,-3.3,9.3,.9],[1,-12.7,-4,1],[0,-4.4,2.4,.8]])al[k].push({x,y:TH(x,z),z,s,ry:R()*6,c:leafTint(.08)});
  seed(137);scatter(90,4,21,okL(.7,.7,.95),(x,y,z)=>al[floor(R()*3)].push({x,y,z,s:rr(.7,1.15),ry:R()*6.28,c:leafTint(.12)}));cr('',al,AL,M.gloss,{clr:.4});
  const SC=[schef({seed:1,s:4,h:1.7}),schef({seed:2,s:3,h:1.2})],sc=[[],[]];seed(139);sc[0].push({x:3.5,y:TH(3.5,-.6),z:-.6,s:.95,ry:1},{x:3.4,y:TH(3.4,-6.6),z:-6.6,s:1.1,ry:3});scatter(74,5,23,okL(.95,1,1.5),(x,y,z)=>sc[floor(R()*2)].push({x,y,z,s:rr(.8,1.4),ry:R()*6.28,c:leafTint(.12)}));cr('',sc,SC,M.gloss,{clr:.6});
  const DR=[drac({seed:4,s:3,h:1.25}),drac({seed:7,s:2,h:.6})],dr=[[],[]];dr[0].push({x:3.15,y:TH(3.15,.4),z:.4,s:1,ry:.4});dr[1].push({x:3.0,y:TH(3.0,-3.2),z:-3.2,s:1,ry:1},{x:-4.6,y:TH(-4.6,9.9),z:9.9,s:1,ry:2});seed(141);scatter(16,6,20,okL(1,1,1.2),(x,y,z)=>dr[floor(R()*2)].push({x,y,z,s:rr(.8,1.2),ry:R()*6}));cr('',dr,DR,M.gloss,{clr:.6});
  const GT=[tuft({seed:1,n:34,L:.5}),tuft({seed:2,n:30,L:.75}),tuft({seed:3,n:22,L:.3})],gt=[[],[],[]];
  seed(149);scatter(700,3,18,okL(.02,.12,.3),(x,y,z)=>{const p=pd(x,z)[0],k=p<.5?2:floor(R()*3);gt[k].push({x,y:y-.01,z,s:rr(.6,1.15),ry:R()*6.28,c:leafTint(.18)})});gt[1].push({x:-6.0,y:TH(-6,8),z:8,s:1.7,ry:1},{x:-5.2,y:TH(-5.2,7.4),z:7.4,s:1.6,ry:2});cr('',gt,GT,M.veg,{split:5,cast:false});
  // ---- 掃描植株（近景） ----
  const S={};const sc_=(k,m,n,d,s,h,a,b,r1=11)=>{const l=S[k]=S[k]||[];scatter(n,2.5,r1,okL(d,s,h),(x,y,z)=>l.push({x,y:y-.015,z,s:rr(a,b),ry:R()*6.28,tx:rn()*.08,tz:rn()*.08,c:leafTint(.1)}));return[k,m]};
  seed(151);const jobs=[sc_('fernA','fern',70,.12,.2,.35,.7,1.3),sc_('fernB','fern',85,.25,.35,.4,.7,1.2),sc_('fernC','fern',85,.25,.35,.4,.7,1.25),sc_('antA','ant',15,.55,.6,.5,.75,1.1),sc_('antB','ant',20,.4,.5,.4,.8,1.25),sc_('calA','cal',24,.35,.4,.4,.8,1.3),sc_('grA','grass',170,-.12,.08,.2,.7,1.4),sc_('grB','grass',170,-.12,.08,.2,.7,1.4),sc_('grC','grass',120,-.08,.08,.2,.8,1.5)];
  const at=(k,x,y,z,s,ry=0)=>(S[k]??=[]).push({x,y,z,s,ry});
  // 盆栽：雨遮上三盆、門口與室內
  const pot=(x,y,z,s,k,ks,ry=0)=>{at('pot',x,y,z,s,ry);at(k,x,y+.17*s,z,ks,ry)};
  pot(-2.18,2.73,.02,.8,'fernA',.62);pot(-1.82,2.73,.05,.75,'grC',1.9,1);pot(-1.28,2.73,-.02,.95,'antB',.78,2);
  at('aloP',-2.35,.0,1.45,.85);at('fernB',-2.35,.27,1.45,.95,1);at('aloP',-2.75,0,.35,.95);at('antA',-2.75,.27,.35,.72,2.3);pot(-2.2,0,.6,1.1,'calA',.8,1);
  at('pacL',-4.1,0,-1.25,.95,1);at('pacB',-4.1,0,-1.25,.95,1);at('aloP',-4.1,0,-1.25,.8);at('aloP',-1.35,F,-1.4,.9);at('aloL',-1.35,F,-1.4,.95,1);
  at('pacL',-8.75,F,-3.9,.8,2);at('pacB',-8.75,F,-3.9,.8,2);at('aloP',-8.75,F,-3.9,.75);
  // 椅子：指定座椅中心與面向（模型原點不在中心、椅背在 +z 側）
  const chair=(cx,y,cz,face,yaw=face+PI)=>{const a=face+PI,c=cos(a),s=sin(a);seat(cx,y,cz,.45,yaw);at('chair',cx+.109*c-.564*s,y,cz-.109*s-.564*c,1,a)};
  at('table',-5.35,0,-1.5,1.1,0);chair(-4.62,0,-1.5,-PI/2-.12);chair(-6.1,0,-1.5,PI/2+.05);chair(-3.3,F,-1.98,.5,PI+.64);chair(-7.663,F,-1.997,1.4-PI);chair(-7.626,F,-1.093,1.75-PI);
  col(-5.72,-4.98,0,.75,-1.85,-1.15);
  for(const[k,m]of[...jobs,['pot','pot'],['aloP','aloP'],['aloL','aloL'],['pacL','pacL'],['pacB','pacB'],['table','table'],['chair','chair']])inst(scene,G[k],M[m],S[k]||[],{cast:!k.startsWith('gr'),split:(S[k]||[]).length>60?4:0});
  // ---- 苔石 ----
  const rk={};const ro=(k,x,z,s,ry=0,dy=-.1,sy=1)=>(rk[k]??=[]).push({x,y:TH(x,z)+dy*s*2,z,s,ry,sy,c:[1,1,1]});
  ro('r5',-1.0,5.95,.42,.4);ro('r1',-.62,6.75,.44,2);ro('r2',-.35,7.75,.5,1);ro('r3',1.95,2.95,.36,.7);ro('r4',2.75,4.35,.42,2.4);ro('r6',3.05,5.35,.4,.9);ro('r1',2.35,3.75,.4,1);ro('r2',-1.35,4.95,.36,3);ro('r5',3.35,7.6,.45,1);ro('r3',-3.6,5.7,.4,1);ro('r4',-7.0,5.9,.6,1);ro('r6',2.75,-1.2,.38,1);ro('r3',2.9,-4.6,.5,2);ro('r4',3,-7.6,.6,3);
  seed(157);const ks=['r1','r2','r3','r4','r5','r6'];scatter(95,3.5,20,(x,z)=>pd(x,z)[0]>.22&&solid(x,z)>.4&&TH(x,z)+.4<topLimit(x,z),(x,y,z)=>ro(ks[floor(R()*6)],x,z,rr(.14,.5)*(R()<.12?1.7:1),R()*6.28,-.1,rr(.8,1.1)));
  scatter(120,2,14,(x,z)=>{const d=pd(x,z)[0];return d>-.12&&d<.3&&solid(x,z)>.15},(x,y,z)=>ro(ks[floor(R()*6)],x,z,rr(.07,.17),R()*6.28,-.12));
  for(const k in rk){const m=k=='r6'?M.rkA:M.rkB;inst(scene,G[k],m,rk[k].filter(o=>o.s>.22));inst(scene,G[k+'s'],m,rk[k].filter(o=>o.s<=.22),{cast:false})}
  // ---- 立體碎石 ----
  seed(163);const pb=[0,1,2].map(j=>{const g0=new T.IcosahedronGeometry(1,0).attributes.position,ps=[],im={},id=[];for(let i=0;i<g0.count;i++){const q=[g0.getX(i),g0.getY(i),g0.getZ(i)],s=q.map(v=>v.toFixed(3)).join();if(im[s]===undefined){im[s]=ps.length/3;ps.push(...q)}id.push(im[s])}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setIndex(id);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.72+.5*vn(x*1.4+j*9+5,y*1.4+z*1.7+7);p.setXYZ(i,x*k*1.15,y*k*.62,z*k*.9)}g.computeVertexNormals();g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(p.count*3).fill(1),3));return g}),pl=[[],[],[]];
  for(let i=0,n=0;i<60000&&n<8200;i++){const s=SEG[floor(R()*SEG.length)],t=R(),x=lerp(s[0][0],s[1][0],t)+rn()*1.5,z=lerp(s[0][2],s[1][2],t)+rn()*1.5,p=pd(x,z);if(p[0]>.18||R()>p[3]*(p[0]<-.1?1:.6)||solid(x,z)<.03)continue;const g=rr(.07,.34),w=rr(.92,1.1);n++;pl[i%3].push({x,y:TH(x,z)+.002,z,s:rr(.009,.024)*(R()<.12?1.7:1),ry:R()*6.28,tx:rn()*.4,c:[g*w,g,g/w*.97]})}
  pb.forEach((g,i)=>inst(scene,g,M.peb,pl[i],{cast:false,split:8}));
  // ---- 藤蔓 ----
  const hg=[hangGeo(1),hangGeo(2)],hl=[[],[]];seed(167);
  const hv=(x,y,z,s)=>hl[floor(R()*2)].push({x,y,z,s,ry:R()*6.28,sy:rr(.8,1.4),c:leafTint(.12)});
  for(const[t,x,z,s,ry]of hero.slice(0,8)){const P=TY[t].pts;for(let i=0;i<3;i++){const p=P[floor(R()*P.length*.5)][0].clone().multiplyScalar(s).applyAxisAngle(V(0,1,0),ry);if(solid(x+p.x,z+p.z)>.6)hv(x+p.x,TH(x,z)+p.y,z+p.z,rr(.6,1.1))}}
  for(let i=0;i<9;i++){const x=rr(-7.6,-3.4),z=.35;}
  hg.forEach((g,i)=>inst(scene,g,M.veg,hl[i]));
}
function groundMesh(M){
  const N=230,p=[],g=[],ix=[],w=t=>{const a=abs(t);return Math.sign(t)*(24*a+2500*a**5)};let jw=0;while(.5+w((jw+1)/N*2-1)<-11.2)jw++;if(.5+w((jw+1)/N*2-1)+11.2<-11.2-.5-w(jw/N*2-1))jw++;
  for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const x=-1.5+w(i/N*2-1);let z=.5+w(j/N*2-1);if(j==jw)z=-11.2;if(j==jw-1)z=-11.44;p.push(x,TH(x,z),z);let m=0;if(abs(x)<22&&abs(z)<22){const q=pd(x,z);m=clamp(.5-q[0]*1.1)*q[3]*1.0;m=q[3]>.5?clamp(.55-q[0]*1.0)*min(1,q[3]+.15):m;if(x>-.1&&x<1.2&&z<.4&&z>-7.2)m=max(m,.75);if(x>-7.1&&x<-.1&&z<-6.7&&z>-9.8)m=max(m,.7)}g.push(m)}
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;(i+j)%2?ix.push(a,c,b,b,c,d):ix.push(a,c,d,a,d,b)}
  const o=new T.BufferGeometry;o.setAttribute('position',new T.Float32BufferAttribute(p,3));o.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));o.setAttribute('aG',new T.Float32BufferAttribute(g,1));o.setIndex(ix);o.computeVertexNormals();
  const m=new T.Mesh(o,M.ground);m.receiveShadow=true;m.renderOrder=60;return m}
