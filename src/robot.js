// ============ 山屋管家機器人：模型、繞屋走路、影子 ============
// 尺寸（公尺）：大腿、小腿、腳踝離地、髖寬、站立髖高、上臂、前臂
const RB={TH:.42,SH:.41,AN:.08,HW:.09,HIP:.852,UA:.265,FA:.235,CYC:.88,ST:.62,V:.7};
Object.assign(U,{uRb:{value:Array.from({length:32},()=>new T.Vector4(0,-99,0,.01))},uRbS:{value:SUN.clone()},uRbC:{value:new T.Vector4(0,-99,0,1.1)},uRbF1:{value:V(0,-99,0)},uRbF2:{value:V(0,-99,0)}});

// 斷面放樣：每個斷面 [y, 半寬 x, 半深 z, 中心 z, 方圓度]，2 是橢圓，越大越方
function rbLoft(secs){
  const N=secs.length-1,cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
  const at=v=>{const q=clamp(v)*N,i=min(N-1,floor(q)),t=q-i,S=j=>secs[clamp(j,0,N)];return[0,1,2,3,4].map(k=>cr(S(i-1)[k]??0,S(i)[k]??0,S(i+1)[k]??0,S(i+2)[k]??0,t))};
  const P=(a,v)=>{const[y,rx,rz,cz,n]=at(v),e=2/max(1.6,n),c=cos(a),s=sin(a);return V(Math.sign(c)*abs(c)**e*max(0,rx),y,cz+Math.sign(s)*abs(s)**e*max(0,rz))};
  const Nn=(a,v)=>{const h=.012,k=.05,v0=max(.004,v-h),v1=min(.996,v+h);const n=P(a+k,clamp(v,.004,.996)).sub(P(a-k,clamp(v,.004,.996))).cross(P(a,v1).sub(P(a,v0))).negate();return n.lengthSq()<1e-14?V(0,v<.5?-1:1,0):n.normalize()};
  return{P,Nn}}
function rbShell(g,secs,c,{n=32,m=20}={}){const{P,Nn}=rbLoft(secs);let pr=null;const up=secs[secs.length-1][0]>secs[0][0];
  for(let j=0;j<=m;j++){const v=j/m,row=[];for(let i=0;i<=n;i++){const a=i/n*2*PI,p=P(a,v),q=j==0?V(0,up?-1:1,0):j==m?V(0,up?1:-1,0):Nn(a,v);if(!up&&j&&j<m)q.negate();row.push(g.v(p.x,p.y,p.z,q.x,q.y,q.z,0,0,c[0],0,c[1],c[2]))}
    if(pr)for(let i=0;i<n;i++)up?g.q(pr[i],row[i],row[i+1],pr[i+1]):g.q(pr[i],pr[i+1],row[i+1],row[i]);pr=row}}
// 貼在外殼表面的圓角面板（面罩、燈帶、背後的充電座）
function rbPatch(g,secs,a0,da,v0,dv,off,c,pw=4,rim=0){const{P,Nn}=rbLoft(secs),dn=secs[secs.length-1][0]<secs[0][0],n=rim?48:28,m=rim?30:14;let pr=null;
  for(let j=0;j<=m;j++){const y=sin((j/m-.5)*PI),w=max(0,1-abs(y)**pw)**(1/pw),row=[];for(let i=0;i<=n;i++){const a=a0-(i/n*2-1)*w*da,v=v0+y*dv,e=Nn(a,v);if(dn)e.negate();const k=rim?ss(0,.09,1-max(abs(y),abs(i/n*2-1))):1,p=P(a,v).addScaledVector(e,lerp(-.002,off,k));row.push(g.v(p.x,p.y,p.z,e.x,e.y,e.z,0,0,c[0],0,c[1],c[2]))}
    if(pr)for(let i=0;i<n;i++)g.q(pr[i],pr[i+1],row[i+1],row[i]);pr=row}}
function rbBall(g,x,y,z,r,c,sx=1,sy=1,sz=1){const n=22,m=12;let pr=null;for(let j=0;j<=m;j++){const b=(j/m-.5)*PI,row=[];for(let i=0;i<=n;i++){const a=i/n*2*PI,q=V(cos(b)*cos(a),sin(b),cos(b)*sin(a)),e=V(q.x/sx,q.y/sy,q.z/sz).normalize();row.push(g.v(x+q.x*r*sx,y+q.y*r*sy,z+q.z*r*sz,e.x,e.y,e.z,0,0,c[0],0,c[1],c[2]))}if(pr)for(let i=0;i<n;i++)g.q(pr[i],row[i],row[i+1],pr[i+1]);pr=row}}
// 橫向（沿 x）的圓盤，用在關節側蓋
function rbDisc(g,x,y,z,r,w,c,s=1){const n=28,pf=[[0,w],[r*.82,w],[r*.95,w*.8],[r,w*.45],[r,0]];let pr=null;for(let j=0;j<pf.length;j++){const a=pf[max(0,j-1)],b=pf[min(pf.length-1,j+1)],nr=-(b[1]-a[1]),nx=b[0]-a[0],l=hypot(nr,nx)||1,row=[];
    for(let i=0;i<=n;i++){const t=i/n*2*PI;row.push(g.v(x+s*pf[j][1],y+sin(t)*pf[j][0],z+cos(t)*pf[j][0],s*nx/l,sin(t)*nr/l,cos(t)*nr/l,0,0,c[0],0,c[1],c[2]))}if(pr)for(let i=0;i<n;i++)g.q(pr[i],row[i],row[i+1],pr[i+1]);pr=row}}

// 讓每個三角形的正面都朝外，與頂點法線一致
function rbFix(g){const p=g.p,n=g.n,o=[];for(let t=0;t<g.i.length;t+=3){const[a,b,c]=g.i.slice(t,t+3).map(k=>k*3),e=[0,1,2].map(k=>p[b+k]-p[a+k]),f=[0,1,2].map(k=>p[c+k]-p[a+k]),x=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];if(hypot(...x)<1e-10)continue;
    const d=[0,1,2].reduce((q,k)=>q+x[k]*(n[a+k]+n[b+k]+n[c+k]),0);d<0?o.push(a/3,c/3,b/3):o.push(a/3,b/3,c/3)}g.i=o;return g}

function robotLive(scene,ground){
  const wh=[.5,.5,.48],dk=[.04,.043,.047],jt=[.016,.017,.019],bb=[.36,.235,.095],gl=[.006,.007,.008];
  const shellM=patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.44,envMapIntensity:.42}),{defs:{ROBOT:''}}),
    darkM=patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.6,envMapIntensity:.4}),{defs:{ROBOT:''}}),
    visM=patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.13,envMapIntensity:.75}),{defs:{ROBOT:''}}),
    lit=new T.MeshBasicMaterial({color:new T.Color(1.15,1.9,1.35)});
  const all=new T.Group;scene.add(all);
  const part=(par,f)=>{const G=new T.Group,s=new GB,d=new GB,v=new GB,l=new GB;f(s,d,v,l);for(const[g,m]of[[s,shellM],[d,darkM],[v,visM],[l,lit]])if(g.i.length){const o=new T.Mesh(rbFix(g).geo(),m);o.receiveShadow=true;G.add(o)}par.add(G);return G};

  // ---- 骨盆與腰 ----
  const hip=part(all,(s,d)=>{const HP=[[-.085,0,0,0,2.4],[-.08,.05,.052,0,2.4],[-.045,.1,.08,0,2.5],[.0,.128,.092,0,2.5],[.05,.12,.086,0,2.5],[.085,.104,.076,0,2.4],[.09,0,0,0,2.4]];
    rbShell(d,HP,dk,{m:24});rbPatch(s,HP,PI/2,.95,.62,.17,.006,wh,3.2,1);rbPatch(s,HP,-PI/2,.95,.62,.17,.006,wh,3.2,1);
    for(const k of[-1,1])rbBall(d,k*.088,-.012,0,.066,dk);
    for(let i=0;i<7;i++)rbShell(d,[[.066+i*.018,.09,.066,0,2.4],[.075+i*.018,.0955,.071,0,2.4],[.084+i*.018,.09,.066,0,2.4]],jt,{m:6})});
  // ---- 軀幹：深色本體，前後各一片淺色護甲 ----
  const CH=[[.03,0,0,0,2.4],[.034,.092,.068,0,2.4],[.09,.112,.082,.002,2.5],[.17,.136,.098,.006,2.6],[.26,.16,.112,.007,2.6],[.34,.168,.108,.002,2.6],[.4,.142,.088,-.006,2.4],[.44,.085,.064,-.01,2.2],[.465,.052,.05,-.008,2],[.47,0,0,-.008,2]];
  const torso=part(hip,(s,d,v,l)=>{
    rbShell(d,CH,dk,{n:44,m:40});
    rbPatch(s,CH,PI/2,1.12,.6,.165,.0075,wh,4.5,1);rbPatch(s,CH,PI/2,.8,.3,.082,.006,wh,4,1);
    rbPatch(s,CH,-PI/2,1.05,.57,.2,.0075,wh,4.5,1);
    rbPatch(v,CH,PI/2,.085,.655,.011,.0092,gl);rbPatch(l,CH,PI/2,.05,.655,.0028,.0102,[.8,.8,.8],3);
    rbPatch(v,CH,-PI/2,.3,.56,.09,.0092,gl,4);for(const k of[-1,1])rbPatch(s,CH,-PI/2+k*.1,.035,.56,.02,.0105,bb,2);
    for(const k of[-1,1]){d.tube([V(k*.12,.36,-.004),V(k*.2,.36,-.004)],[.05,.044],22,1,()=>dk);rbBall(d,k*.2,.36,-.004,.048,jt)}
    d.tube([V(0,.44,-.01),V(0,.53,0)],[.05,.043],22,1,()=>dk);for(let i=0;i<4;i++)d.tube([V(0,.466+i*.014,-.007+i*.002),V(0,.471+i*.014,-.007+i*.002),V(0,.476+i*.014,-.007+i*.002)],[.046,.05,.046],22,1,()=>jt)});
  torso.position.y=.13;
  // ---- 頭：整片黑色亮面臉，後腦淺色外殼，兩側各一道細燈 ----
  const HD=[[.0,0,0,.02,2.2],[.004,.03,.038,.022,2.2],[.03,.053,.07,.014,2.3],[.075,.068,.088,.006,2.4],[.13,.075,.097,.0,2.4],[.18,.071,.092,-.004,2.3],[.215,.052,.068,-.008,2.1],[.232,.024,.032,-.01,2],[.235,0,0,-.01,2]];
  const head=part(torso,(s,d,v,l)=>{rbShell(d,HD,dk,{n:48,m:40});rbPatch(s,HD,-PI/2,1.5,.56,.36,.005,wh,4,1);
    rbPatch(v,HD,PI/2,1.42,.5,.4,.0055,gl,3.2,1);
    for(const k of[-1,1])rbPatch(l,HD,PI/2+k*1.52,.014,.5,.1,.0042,[.8,.8,.8],3)});
  head.position.y=.505;
  // ---- 手臂 ----
  const arms=[1,-1].map(k=>{const out=k>0?0:PI;
    const up=part(torso,(s,d)=>{const U1=[[.052,0,0,0,2.2],[.048,.026,.028,0,2.2],[.02,.05,.056,0,2.2],[-.03,.053,.06,0,2.2],[-.09,.045,.052,0,2.3],[-.17,.038,.044,0,2.3],[-.225,.034,.038,0,2.3],[-.232,0,0,0,2.3]];
      rbShell(d,U1,dk,{m:30});rbPatch(s,U1,out,1.2,.29,.21,.0065,wh,3.4,1);rbPatch(s,U1,out,1.0,.68,.12,.005,wh,3.6,1);
      if(k>0)rbShell(s,[[-.222,.0352,.0392,0,2.3],[-.226,.0362,.0402,0,2.3],[-.23,.0345,.0385,0,2.3]],bb,{m:4});
      rbBall(d,0,-RB.UA,0,.036,jt);d.tube([V(0,-.21,0),V(0,-RB.UA,0)],[.028,.028],16,1,()=>dk)});
    up.position.set(k*.214,.36,-.004);
    const lo=part(up,(s,d)=>{const F1=[[-.012,0,0,0,2.3],[-.016,.029,.032,0,2.3],[-.06,.038,.043,0,2.3],[-.13,.035,.039,0,2.3],[-.2,.026,.029,0,2.3],[-.206,0,0,0,2.3]];
      rbShell(d,F1,dk);rbPatch(s,F1,out,1.35,.52,.3,.005,wh,3.6,1);d.tube([V(0,-.195,0),V(0,-RB.FA-.012,0)],[.021,.019],16,1,()=>jt);
}),hand=new T.Group;hand.position.y=-RB.FA;lo.add(hand);
    // 兩種手形：放鬆張開、握住工具
    const palm=d=>rbShell(d,[[-.002,0,0,.0,2.8],[-.006,.013,.026,.0,2.8],[-.035,.0165,.04,.0,2.8],[-.072,.015,.042,.0,2.8],[-.084,.0,.0,.0,2.8]],jt,{n:24,m:12});
    const open=part(hand,(s,d)=>{const y=0;palm(d);
      for(let i=0;i<4;i++){const z=.031-i*.0205,L=[.068,.076,.071,.056][i],p=[V(0,y-.076,z),V(-k*.004,y-.076-L*.42,z),V(-k*.015,y-.076-L*.74,z*.97),V(-k*.032,y-.076-L*.96,z*.95)];
        d.tube(p,[.0088,.0085,.0078,.0066],10,1,()=>dk);rbBall(d,p[1].x,p[1].y,p[1].z,.0094,jt);rbBall(d,p[2].x,p[2].y,p[2].z,.0085,jt);rbBall(d,p[3].x,p[3].y,p[3].z,.0067,dk)}
      const t=[V(-k*.004,y-.024,.033),V(-k*.013,y-.05,.056),V(-k*.022,y-.082,.064)];d.tube(t,[.0112,.0098,.0078],10,1,()=>dk);rbBall(d,t[1].x,t[1].y,t[1].z,.0104,jt);rbBall(d,t[2].x,t[2].y,t[2].z,.0079,dk)}),fist=part(hand,(s,d)=>{palm(d);const cx=-k*.03,cy=-.066;
      for(let i=0;i<4;i++){const z=.031-i*.0205,p=[V(0,-.07,z)];for(let j=0;j<=6;j++){const t=-.75-j/6*3.5;p.push(V(cx+k*cos(t)*.0245,cy+sin(t)*.0245,z))}d.tube(p,p.map((_,j)=>.0092-.0003*j),10,1,()=>dk);for(const j of[2,5])rbBall(d,p[j].x,p[j].y,p[j].z,.0098,jt)}
      const t=[V(-k*.006,-.024,.036),V(-k*.03,-.034,.05),V(-k*.054,-.05,.046),V(-k*.058,-.07,.034)];d.tube(t,[.0112,.01,.0088,.0075],10,1,()=>dk);rbBall(d,t[1].x,t[1].y,t[1].z,.0104,jt);rbBall(d,t[3].x,t[3].y,t[3].z,.0076,dk)});
    fist.visible=false;lo.position.y=-RB.UA;return{k,up,lo,hand,open,fist}});
  // ---- 腿：每節以上端關節為原點，向 -y 延伸 ----
  const legs=[1,-1].map((k,i)=>({k,off:i*.5,
    th:part(all,(s,d)=>{const T1=[[.03,0,0,0,2.2],[.024,.038,.042,0,2.2],[-.03,.066,.074,.002,2.3],[-.12,.067,.076,.005,2.3],[-.25,.053,.062,.005,2.3],[-.35,.045,.051,.002,2.3],[-.372,.036,.04,0,2.3],[-.376,0,0,0,2.3]];
      rbShell(d,T1,dk,{m:34});rbPatch(s,T1,PI/2-k*.4,1.25,.55,.3,.0065,wh,3.8,1);
      d.tube([V(0,-.35,0),V(0,-RB.TH,0)],[.036,.036],18,1,()=>dk);rbBall(d,0,-RB.TH,0,.045,jt);for(const e of[-1,1])rbDisc(d,e*.036,-RB.TH,0,.027,.008,dk,e)}),
    sh:part(all,(s,d)=>{const S1=[[-.028,0,0,.002,2.3],[-.033,.036,.038,.002,2.3],[-.09,.048,.056,-.006,2.3],[-.16,.047,.06,-.013,2.3],[-.27,.036,.044,-.007,2.3],[-.35,.029,.033,0,2.3],[-.356,0,0,0,2.3]];
      rbShell(d,S1,dk,{m:32});rbPatch(s,S1,PI/2,1.2,.5,.37,.006,wh,3.8,1);rbPatch(s,S1,-PI/2,.75,.42,.19,.0055,wh,3,1);
      d.tube([V(0,-.34,0),V(0,-RB.SH,0)],[.024,.024],16,1,()=>jt);rbBall(d,0,-RB.SH,0,.031,jt)}),
    ft:part(all,(s,d)=>{const y=-RB.AN,FT=[[y+.016,0,0,.045,3],[y+.017,.045,.122,.045,3],[y+.034,.044,.118,.041,2.8],[y+.054,.038,.088,.02,2.5],[y+.076,.031,.048,-.001,2.3],[y+.086,.0,.0,-.004,2.2]];
      rbShell(d,[[y,0,0,.046,3.2],[y+.001,.041,.119,.046,3.2],[y+.008,.047,.127,.046,3.2],[y+.016,.046,.125,.046,3.2],[y+.018,0,0,.046,3.2]],jt,{n:40,m:14});rbShell(d,FT,dk,{n:40,m:20});rbPatch(s,FT,PI/2,1.25,.55,.2,.004,wh,3.4,1)})}));

  // ---- 工具：竹枝掃把（收納室牆上那支）、花灑 ----
  const broom=new T.Mesh(broomG.geo(),patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.58,envMapIntensity:.35,side:T.DoubleSide}),{}));broom.receiveShadow=true;
  // 花灑：原點在提把中央，壺嘴朝 +z
  const can=new T.Group;{const g=new GB,b=new GB,gr=[.055,.115,.085],y0=-.3;
    lathe(g,0,y0,-.01,[[0,0],[.088,0],[.092,.006],[.09,.012],[.084,.17],[.087,.176],[.082,.182],[.07,.176],[.07,.16]],1,1,gr,32);g.tube([V(0,y0+.035,.075),V(0,y0+.06,.13),V(0,y0+.14,.24),V(0,y0+.225,.375)],[.021,.017,.013,.011],14,1,()=>gr);
    g.tube([V(0,y0+.115,.07),V(0,y0+.125,.215)],[.0045,.0045],8,1,()=>gr);
    const a=V(0,y0+.225,.375),d=V(0,.5,.86).normalize(),e=k=>a.clone().addScaledVector(d,k);b.tube([e(-.005),e(.012),e(.035),e(.042),e(.0425)],[.012,.016,.036,.037,.001],24,1,()=>[.42,.27,.09]);
    g.tube([V(0,y0+.17,-.085),V(0,y0+.24,-.092),V(0,y0+.29,-.075),V(0,0,-.05),V(0,0,.05),V(0,y0+.285,.068),V(0,y0+.24,.074),V(0,y0+.172,.068)],[.007,.007,.008,.009,.009,.008,.007,.007],12,1,()=>gr);b.tube([V(0,0,-.05),V(0,0,.05)],[.0125,.0125],14,1,()=>[.36,.235,.095]);
    for(const[q,m]of[[g,patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:.15,envMapIntensity:.5,side:T.DoubleSide}),{})],[b,patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.4,metalness:.3,envMapIntensity:.6,side:T.DoubleSide}),{})]]){const o=new T.Mesh(q.geo(),m);o.receiveShadow=true;can.add(o)}}
  scene.add(broom,can);
  const HUNG={p:V(-4.525,.08,-8.76),q:new T.Quaternion},SHELF={p:V(-3.53,1.1,-7.72),q:new T.Quaternion().setFromAxisAngle(V(0,1,0),PI)};
  const dockL=new T.MeshBasicMaterial({color:new T.Color(.5,1.3,.7)}),dl=new T.Mesh(new T.BoxGeometry(.004,.012,.16),dockL);dl.position.set(-3.482,1.5,-8.5);scene.add(dl);

  // ---- 書架上可以整理的書：原點在書背中央，書身朝 +x ----
  const bookM=patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.95,envMapIntensity:.3}),{}),TB=4.6,RX=r=>new T.Quaternion().setFromAxisAngle(V(1,0,0),r);
  for(const b of BOOKS){const{w,h,d,c}=b.b,g=new GB().box(0,d,-h/2,h/2,-w/2,w/2,1,c);g.box(.004,d+.001,h/2,h/2+.0008,-w/2+.003,w/2-.003,1,[.62,.58,.48]);b.o=new T.Mesh(g.geo(),bookM);b.o.receiveShadow=true;scene.add(b.o);
    for(const k of['m','n'])b[k].q=RX(b[k].r);const X=-.59-d;b.n.p.x+=0;b.out={p:V(X,b.m.p.y,b.m.p.z),q:b.m.q};b.al={p:V(X,b.n.p.y,b.n.p.z),q:b.n.q};b.off={p:b.n.p.clone().add(V(-.13,0,0)),q:b.n.q}}
  const setBook=(b,s)=>{b.o.position.copy(s.p);b.o.quaternion.copy(s.q)};
  // ---- 行程表：把走路、原地轉身、倒退、停留接成一條路線，每段長度都是半步的整數倍 ----
  const HS=RB.CYC/2,O=.06*RB.CYC,RP=.34,DS=.02,tb={x:[],z:[],a:[],w:[],f:[]},ST=[];
  const cur={x:-3.62,z:-8.5,a:-PI/2};
  const angMix=(a,b,t)=>a+(((b-a)%(2*PI)+3*PI)%(2*PI)-PI)*t;
  const piece=(len,f,g,flag=0)=>{const n=max(2,Math.ceil((len+RP)/HS-.12)),S=n*HS,I=u=>{const x=clamp(u/RP);return x<1?RP*(x**3-x**4/2):u-RP/2},N=Math.round(S/DS);
    for(let i=0;i<N;i++){const u=i*DS,t=u<S/2?I(u)/(S-RP):1-I(S-u)/(S-RP),p=f(clamp(t)),w=min(ss(0,RP,u),ss(0,RP,S-u));tb.x.push(p[0]);tb.z.push(p[1]);tb.a.push(p[2]);tb.w.push(w*g);tb.f.push(flag)}
    const e=f(1);cur.x=e[0];cur.z=e[1];cur.a=e[2]};
  const face=a=>{const a0=cur.a,d=angMix(0,a-a0,1),{x,z}=cur;if(abs(d)>.05)piece(abs(d)*.5,t=>[x,z,a0+d*t],.25)};
  const walk=(pts,flag=0)=>{const c=new T.CatmullRomCurve3([[cur.x,cur.z],...pts].map(p=>V(p[0],0,p[1])),false,'centripetal');c.arcLengthDivisions=1500;const at=t=>{const p=c.getPointAt(t),d=c.getTangentAt(t);return[p.x,p.z,atan2(d.x,d.z)]};face(at(0)[2]);piece(c.getLength(),at,1,flag)};
  const back=(x1,z1)=>{const{x,z,a}=cur;piece(hypot(x1-x,z1-z),t=>[lerp(x,x1,t),lerp(z,z1,t),a],.0)};
  const act=(n,T)=>{const{x,z,a}=cur;ST.push({n,T,s:tb.x.length*DS+HS+O});const N=Math.round(2*HS/DS);for(let i=0;i<N;i++){tb.x.push(x);tb.z.push(z);tb.a.push(a);tb.w.push(0);tb.f.push(0)}};
  const LP=PATHS[1].map(p=>[p[0]+(p[0]>1.38?.4:0),p[2]]),OUT=[[-4,-9.2],[-4.2,-9.9],[-4.95,-10.28],...LP.slice(9,18)],HOME=[...LP.slice(1,8),[-2.5,-10.35],[-3.5,-10.2],[-3.93,-9.65],[-4,-9.0]],C1=[-4,-8.5],C2=[-4,-7.95];
  // 第一圈：巡邏，在門口看蝴蝶
  act('charge',14);walk([C1]);face(-PI);walk([...OUT,[-1.1,4.1],[-.3,3.7]]);const wa=cur.a;face(-2.9);act('fly',99);face(wa);walk([[.7,3.15],...HOME,C1]);
  // 第二圈：拿掃把，到門口棧板掃兩道
  face(-PI/2);act('takeBroom',2.8);face(-PI);walk([...OUT,[-1.1,4.0],[-.4,3.1],[-.35,2.2],[-.35,.35]]);face(0);walk([[-.35,1.75]],1);walk([[-1.3,.35]]);face(0);walk([[-1.3,1.75]],1);walk([[-1.15,2.7],[-.5,3.4],[.5,3.3],...HOME,C1]);
  // 掛回掃把、換花灑；第三圈：澆門口盆栽，回去充電
  face(-PI/2);act('hangBroom',2.8);walk([C2]);face(PI/2);act('takeCan',2.8);face(PI);walk([[-4,-8.5],...OUT,[-1.1,4.0],[-.6,3.0],[-.75,2.0],[-1.25,1.25],[-1.8,.98]]);face(-1.0);act('pourA',5.2);face(-2.25);act('pourB',8.4);walk([[-.9,1.5],[-.2,2.5],[.6,3.1],...HOME,C2]);
  face(PI/2);act('putCan',2.8);
  // 第四圈：進屋整理一樓書架，回去充電
  face(PI);walk([[-4,-8.5],...OUT,[-1.1,4.0],[-.6,3.0],[-.8,1.8],[-1.13,.3],[-1.15,-.9],[-1.1,-1.6],[-1.04,SHELF_AT[0]]]);face(PI/2);act('tidyA',1);face(PI);walk([[-1.04,SHELF_AT[1]]]);face(PI/2);act('tidyB',1);
  face(0);walk([[-1.12,-1.9],[-1.15,-.9],[-1.13,.3],[-.8,1.8],[-.2,2.8],[.6,3.2],...HOME,C1]);face(1.5*PI);back(-3.62,-8.5);

  const NS=tb.x.length,LEN=NS*DS;
  const idx=(s,f)=>{const q=(((s-O)/LEN)%1+1)%1*NS,i=floor(q)%NS;return f(i,(i+1)%NS,q-floor(q))},A1=k=>s=>idx(s,(a,b,t)=>lerp(tb[k][a],tb[k][b],t));
  const X=A1('x'),Z=A1('z'),wt=A1('w'),flagAt=s=>idx(s,a=>tb.f[a]),xz=s=>[X(s),Z(s)],yawAt=s=>idx(s,(a,b,t)=>angMix(tb.a[a],tb.a[b],t));
  const gh=(x,z,y)=>{const g=ground(x,z,y+.1)[0];return g<-90?y:g},raw=tb.x.map((x,i)=>gh(x,tb.z[i],pd(x,tb.z[i])[1]));
  const lvl=raw.map((_,i)=>{let s=0,w=0;for(let k=-27;k<=27;k++){const q=1-abs(k)/28;s+=q*raw[(i+k*2+NS*2)%NS];w+=q}return s/w}),lev=s=>idx(s,(a,b,t)=>lerp(lvl[a],lvl[b],t));
  // 第 n 步的落腳點：身體經過時踩在正下方，著地期間完全不動
  const TOE=.15,HEEL=.075;
  const plant=(L,n)=>{if(L.c0?.n===n)return L.c0;if(L.c1?.n===n)return L.c1;const s=(n+RB.ST/2-L.off)*RB.CYC,[x,z]=xz(s),a=yawAt(s),y=lev(s),fx=sin(a),fz=cos(a),px=x+fz*L.k*.085,pz=z-fx*L.k*.085,h0=gh(px-fx*HEEL,pz-fz*HEEL,y),t0=gh(px+fx*TOE,pz+fz*TOE,y);let h=h0,t=t0;if(abs(t-h)>.05)h=t=max(h,t); // 踩在邊緣時以高的一側為準
    const o={n,x:px,z:pz,a,y:lerp(h,t,HEEL/(HEEL+TOE)),sl:atan2(t-h,HEEL+TOE)};L.c0=L.c1;L.c1=o;return o};
  const _x=V(0,0,0),_y=V(0,0,0),_z=V(0,0,0),_m=new T.Matrix4;
  const aim=(o,a,b,f)=>{_y.copy(a).sub(b).normalize();_z.copy(f).addScaledVector(_y,-f.dot(_y)).normalize();_x.crossVectors(_y,_z);_m.makeBasis(_x,_y,_z);o.quaternion.setFromRotationMatrix(_m);o.position.copy(a)};
  const basis=(x,y,z)=>new T.Quaternion().setFromRotationMatrix(_m.makeBasis(x,y,z)),orth=(v,n)=>v.clone().addScaledVector(n,-v.dot(n)).normalize();
  const cap=(i,a,b,r)=>{U.uRb.value[i*2].set(a.x,a.y,a.z,r);U.uRb.value[i*2+1].set(b.x,b.y,b.z,0)};
  const S={s:0,v:0,t:0,look:0,nod:0,stop:false,pause:false,k:0,lap:0,act:null,at:0,arm:0,arm2:0,broom:0,sweep:0,can:0,pour:0,lean:0,want:0,wn:.1,gait:0,bt:-1,sfx:[],messy:true,fixed:0,hp:null,grip:false,lt:0};
  const mess=m=>{S.messy=m;for(const b of BOOKS)setBook(b,m?b.m:b.n)};mess(!reduce);
  const eul=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z)),UP=V(0,1,0);
  // 握住 P 點、沿 ax 方向的握把；w 是從擺臂過渡到握持的比例
  function reach(a,P,ax,w,F,Lf){const Sh=a.up.getWorldPosition(V(0,0,0)),tq=torso.getWorldQuaternion(new T.Quaternion),z=ax.clone().normalize(),y=orth(P.clone().sub(Sh),z).negate(),x=y.clone().cross(z);
    const W=P.clone().addScaledVector(x,a.k*.03).addScaledVector(y,.066),D=W.sub(Sh),l=D.length(),d=clamp(l,.12,RB.UA+RB.FA-.003),u=D.multiplyScalar(1/l),c=(d*d+RB.UA**2-RB.FA**2)/(2*d),h=sqrt(max(0,RB.UA**2-c*c));
    const b=orth(V(0,-1,0).addScaledVector(Lf,a.k*.45).addScaledVector(F,-.35),u),E=Sh.clone().addScaledVector(u,c).addScaledVector(b,h),R=Sh.clone().addScaledVector(u,d),y1=Sh.clone().sub(E).normalize(),y2=E.clone().sub(R).normalize(),z1=orth(R.clone().sub(E),y1),x1=y1.clone().cross(z1),qU=basis(x1,y1,z1),qL=basis(x1,y2,x1.clone().cross(y2)),qH=basis(x,y,z);
    a.up.quaternion.slerp(tq.invert().multiply(qU),w);a.lo.quaternion.slerp(qU.clone().invert().multiply(qL),w);a.hand.quaternion.slerp(qL.clone().invert().multiply(qH),w);a.miss=l-d}
  const mixP=(A,B,t)=>({p:A.p.clone().lerp(B.p,t),q:A.q.clone().slerp(B.q,t)});
  // 澆水目標：左前方大盆，接著是裡側兩盆
  const POT=[V(-2.35,.46,1.42),V(-2.62,.46,.44),V(-2.2,.4,.62)],CT=.62,ROSE=V(0,-.055,.41);
  const pourAt=()=>S.act?.n=='pourB'?POT[1].clone().lerp(POT[2],ss(3.5,4.9,S.at)):POT[0];
  let tipW=V(0,-9,0);const tipV=V(0,0,0);
  function pose(P){
    const s=S.s,[x,z]=xz(s),yaw=yawAt(s),q=s/RB.CYC,fx=sin(yaw),fz=cos(yaw),F=V(fx,0,fz),Lf=V(fz,0,-fx),gt=wt(s),gb=S.gait;
    const sway=-cos(2*PI*(q-RB.ST/2+.5))*.016*(.3+.7*gb),bob=-.008*cos(4*PI*(q-.06)),tw=.075*cos(2*PI*q)*gb;
    // 腳
    for(const L of legs){const c=q+L.off,n=floor(c),p=c-n,A=plant(L,n);let b=A,lift=0,pi;
      if(p<RB.ST)pi=p<.1?-.24*(1-ss(0,.1,p)):.46*ss(.42,RB.ST,p);
      else{const u=(p-RB.ST)/(1-RB.ST),B=plant(L,n+1),e=lerp(u,ss(0,1,u),.75);b={x:lerp(A.x,B.x,e),z:lerp(A.z,B.z,e),y:lerp(A.y,B.y,e),a:angMix(A.a,B.a,e),sl:lerp(A.sl,B.sl,e)};lift=.052*sin(PI*u)**1.2;pi=lerp(.46,-.24,ss(0,.85,u))}
      pi*=gt;const pv=pi>0?TOE-.005:-HEEL,cp=cos(pi),sn=sin(pi),f=pv+(-pv)*cp+RB.AN*sn,h=pv*sn+RB.AN*cp,cs=cos(b.sl),sl=sin(b.sl),ff=f*cs-h*sl,hh=f*sl+h*cs;
      L.fw=V(sin(b.a),0,cos(b.a));L.A=V(b.x+L.fw.x*ff,b.y+hh+lift,b.z+L.fw.z*ff);L.ft.position.copy(L.A);L.ft.rotation.set(pi-b.sl,b.a,0,'YXZ')}
    // 髖：兩腳都搆得到的高度，下坡自然屈膝
    const cx=x+Lf.x*sway,cz=z+Lf.z*sway,by=lev(s);let hy=by+RB.HIP+bob-.42*abs(lev(s+.45)-lev(s-.45))/.9-.05*S.lean;const RL=RB.TH+RB.SH-.007;
    for(const L of legs){L.hx=cx+Lf.x*L.k*RB.HW;L.hz=cz+Lf.z*L.k*RB.HW;const d=hypot(L.A.x-L.hx,L.A.z-L.hz),m=L.A.y+sqrt(max(.01,RL*RL-d*d)),e=.05,w=clamp(.5+.5*(m-hy)/e);hy=lerp(m,hy,w)-e*w*(1-w)}
    S.hy=hy;hip.position.set(cx,hy,cz);hip.rotation.set(.035+S.lean*.3,yaw+tw*.5,-sway*1.1,'YXZ');
    const stroke=S.sweep*sin(S.t*2*PI/1.7);torso.rotation.set(.015+S.lean*.7,-tw*1.25+S.look*.12+stroke*.16,sway*.8,'YXZ');head.rotation.set(S.nod-S.lean*.4,S.look*.88,0,'YXZ');
    for(const L of legs){const H=V(L.hx,hy,L.hz),D=L.A.clone().sub(H),d=min(D.length(),RB.TH+RB.SH-.001),u=D.normalize(),c=(d*d+RB.TH**2-RB.SH**2)/(2*d),k=sqrt(max(0,RB.TH**2-c*c)),bf=F.clone().lerp(L.fw,.5),b=bf.addScaledVector(u,-bf.dot(u)).normalize(),K=H.clone().addScaledVector(u,c).addScaledVector(b,k);
      aim(L.th,H,K,F);aim(L.sh,K,L.A,L.fw);L.H=H;L.K=K}
    for(const a of arms){const c=cos(2*PI*(q+(a.k>0?0:.5)+.02))*gb;a.up.quaternion.copy(eul(.04+.30*c,0,a.k*.085));a.lo.quaternion.copy(eul(-.42+.16*c+.2*(1-gb),0,0));a.hand.quaternion.identity()}
    hip.updateMatrixWorld(true);
    // 工具位置：掛著／拿著／使用中，三種姿態平滑過渡
    const B=(l,u,f)=>V(cx+Lf.x*l+fx*f,by+u,cz+Lf.z*l+fz*f),swg=.02*sin(2*PI*q)*gb,GR=1.0;
    {const ax=V(0,1,0).addScaledVector(F,.06).addScaledVector(Lf,-.03).normalize(),zz=orth(F,ax),c={q:basis(ax.clone().cross(zz),ax,zz)};c.p=B(-.33,1.12,.17+swg);
      const u=.36*sin(S.t*2*PI/1.7),tip=B(u-.12,.012+.012*cos(S.t*4*PI/1.7),.72-.1*abs(u)),g=B(-.1+u*.1,1.2,.25),a2=g.sub(tip).normalize(),z2=orth(Lf,a2),w={q:basis(a2.clone().cross(z2),a2,z2),p:tip.clone().addScaledVector(a2,GR)};
      const h={q:HUNG.q,p:HUNG.p.clone().addScaledVector(UP,GR)},m=mixP(h,mixP(c,w,S.sweep),S.broom),ay=UP.clone().applyQuaternion(m.q);broom.quaternion.copy(m.q);broom.position.copy(m.p).addScaledVector(ay,-GR);
      if(S.sweep>.05)S.tip=tip;
      if(S.tool=='broom'){reach(arms[1],m.p,ay,S.arm,F,Lf);if(S.sweep>.01)reach(arms[0],m.p.clone().addScaledVector(ay,.34),ay,S.sweep,F,Lf)}}
    {const c={p:B(-.3,.835,.05+swg),q:basis(Lf,UP,F)};let w=c;
      if(S.pour>.001){const t=pourAt(),sh=arms[1].up.getWorldPosition(V(0,0,0)),d=V(t.x-sh.x,0,t.z-sh.z),r=d.length();d.normalize();const l=UP.clone().cross(d),tl=S.tilt,rz=ROSE.y*sin(tl)+ROSE.z*cos(tl),ry=ROSE.y*cos(tl)-ROSE.z*sin(tl),gy=clamp(t.y+.36-ry,.95,1.2),mx=sqrt(max(.02,.485**2-(gy+.066-sh.y)**2)),f=min(r-rz-.1,mx);
        w={p:V(sh.x+d.x*f,gy,sh.z+d.z*f),q:basis(l,UP,d).multiply(eul(tl,0,0))}}
      const m=mixP(SHELF,mixP(c,w,S.pour),S.can);can.position.copy(m.p);can.quaternion.copy(m.q);if(S.tool=='can')reach(arms[1],m.p,V(0,0,1).applyQuaternion(m.q),S.arm,F,Lf)}
    if(S.tool=='book'&&S.hp)reach(arms[1],S.hp.p,UP.clone().applyQuaternion(S.hp.q),S.arm,F,Lf);
    for(const a of arms){const g=S.tool=='book'?a.k<0&&S.grip:(a.k<0?S.arm:S.sweep)>.55;a.fist.visible=g;a.open.visible=!g}
    // 影子用的膠囊
    all.updateMatrixWorld(true);can.updateMatrixWorld(true);broom.updateMatrixWorld(true);const W=(o,x,y,z)=>V(x,y,z).applyMatrix4(o.matrixWorld);let i=0;
    cap(i++,W(torso,0,.16,0),W(torso,0,.3,0),.122);cap(i++,W(hip,0,-.01,0),W(hip,0,.17,0),.092);cap(i++,W(head,0,.085,0),W(head,0,.15,0),.082);
    for(const a of arms){cap(i++,W(a.up,0,.0,0),W(a.up,0,-RB.UA,0),.043);cap(i++,W(a.lo,0,0,0),W(a.hand,0,-.1,0),.034)}
    for(const L of legs){cap(i++,L.H,L.K,.062);cap(i++,L.K,L.A,.042)}
    cap(i++,W(torso,-.13,.35,0),W(torso,.13,.35,0),.075);for(const L of legs)cap(i++,W(L.ft,0,-.045,-.035),W(L.ft,0,-.052,.13),.035);
    if(S.tool=='broom'){cap(i++,W(broom,0,.5,0),W(broom,0,1.7,0),.016);cap(i++,W(broom,0,.08,0),W(broom,0,.6,0),.06)}else if(S.tool=='can'){cap(i++,W(can,0,-.2,0),W(can,0,-.21,0),.1);cap(i++,W(can,0,-.24,.08),W(can,0,-.06,.4),.018)}else{const n=V(0,-99,0);cap(i++,n,n,.01);cap(i++,n,n,.01)}
    U.uRbF1.value.copy(W(legs[0].ft,0,-RB.AN,.04));U.uRbF2.value.copy(W(legs[1].ft,0,-RB.AN,.04));U.uRbC.value.set(cx,hy+.02,cz,1.0)
  }

  // ---- 蝴蝶：青帶鳳蝶 ----
  const bfly=new T.Group;bfly.visible=false;bfly.scale.setScalar(1.45);scene.add(bfly);const wings=[];
  {const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
    // 前翅與後翅外形（翅根在左側中央）
    const wing=()=>{g.beginPath();g.moveTo(4,122);g.bezierCurveTo(70,60,150,14,246,8);g.bezierCurveTo(252,40,214,92,176,132);g.bezierCurveTo(196,160,190,206,150,246);g.bezierCurveTo(130,226,118,232,104,226);g.bezierCurveTo(70,204,30,168,4,134);g.closePath()};
    wing();g.fillStyle='#0c0f10';g.fill();g.save();wing();g.clip();g.fillStyle='#38d2c4';for(const[x,y,w,h,r]of[[206,38,9,7,-.6],[190,54,12,9,-.6],[172,72,15,11,-.6],[153,91,18,13,-.5],[133,112,20,15,-.4],[114,136,22,17,-.1],[100,163,21,17,.2],[88,186,14,12,.5]]){g.beginPath();g.ellipse(x,y,w,h,r+PI/2,0,7);g.fill()}for(const[x,y]of[[168,196],[156,214],[140,224]]){g.beginPath();g.arc(x,y,5,0,7);g.fill()}g.restore();
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const m=patch(new T.MeshStandardMaterial({map:t,alphaTest:.5,side:T.DoubleSide,roughness:.7,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.22,envMapIntensity:.3}),{defs:{ROBOT:''}});
    for(const k of[-1,1]){const g=new T.BufferGeometry,w=.062;g.setAttribute('position',new T.Float32BufferAttribute([0,0,-w*.52,k*w,0,-w*.52,k*w,0,w*.48,0,0,w*.48],3));g.setAttribute('normal',new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex(k>0?[0,2,1,0,3,2]:[0,1,2,0,2,3]);const o=new T.Mesh(g,m);bfly.add(o);wings.push([o,k])}
    const b=new GB;b.tube([V(0,0,-.03),V(0,0,-.012),V(0,0,.008),V(0,0,.02),V(0,0,.026)],[.001,.0032,.0042,.0034,.001],8,1,()=>[.02,.022,.02]);for(const k of[-1,1])b.tube([V(0,.002,.024),V(k*.007,.008,.036),V(k*.012,.009,.046)],[.0005,.0004,.0008],4,1,()=>[.02,.02,.02]);bfly.add(new T.Mesh(b.geo(),darkM))}
  const BP=new T.CatmullRomCurve3([[-5.2,1.5,2.6],[-3.4,1.25,2.2],[-2.3,1.05,1.9],[-1.5,1.55,2.3],[-.95,1.45,2.75],[-.35,1.72,2.65],[.2,1.5,2.75],[.05,1.68,3.0],[-.5,1.6,2.9],[.1,1.8,2.7],[.9,2.0,2.9],[2.0,2.6,3.3],[3.6,3.5,3.6],[5.6,5.0,3.6]].map(p=>V(...p))),BT=15;
  function fly(dt){if(S.bt<0)return;S.bt+=dt;const t=S.bt/BT;if(t>=1){S.bt=-1;bfly.visible=false;return}bfly.visible=true;const p=BP.getPointAt(t),d=BP.getTangentAt(t),f=S.t*2*PI;
    p.x+=.05*sin(f*.9)+.03*sin(f*2.3);p.y+=.07*sin(f*1.3)+.03*sin(f*2.9+1);p.z+=.05*cos(f*1.1);bfly.position.copy(p);bfly.rotation.set(-.25+.2*sin(f*1.3+1),atan2(d.x,d.z)+.4*sin(f*.7),.2*sin(f*.9),'YXZ');const glide=ss(.6,.9,sin(f*.37)),a=lerp(.35+.95*sin(f*7.5),.28,glide);for(const[o,k]of wings)o.rotation.z=k*a}

  // ---- 門口落葉：慢慢飄下、被掃把推走，過一陣子又落滿 ----
  const NL=70,LX=[-1.85,.2],LZ=[.35,2.2],lg=new GB;
  {const P=[[0,-.5,.0],[.17,-.25,.05],[.2,.05,.03],[.1,.33,.02],[0,.5,.09],[-.1,.33,.02],[-.2,.05,.03],[-.17,-.25,.05]],m=lg.v(0,.012,0,0,1,0,0,0,.8),v=P.map(p=>lg.v(p[0],p[2],p[1],0,1,0,0,0,1));for(let i=0;i<8;i++)lg.i.push(m,v[(i+1)%8],v[i]);lg.tube([V(0,.0,-.5),V(0,.02,-.72)],[.012,.008],4,1,()=>.6)}
  const lm=new T.InstancedMesh(lg.geo(),patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide,envMapIntensity:.25}),{}),NL);lm.receiveShadow=true;lm.frustumCulled=false;scene.add(lm);
  const rnd=(a,b)=>a+(b-a)*Math.random(),_q=new T.Quaternion,_s=V(0,0,0),LV=Array.from({length:NL},(_,i)=>{lm.setColorAt(i,new T.Color().setRGB(...[[.30,.13,.035],[.42,.25,.05],[.22,.085,.03],[.36,.30,.06],[.17,.19,.045]][i%5].map(c=>c*rnd(.8,1.25))));return{st:0,wait:rnd(9,85),p:V(0,-9,0),v:V(0,0,0),r:rnd(0,6.28),tx:0,tz:0,s:rnd(.055,.1),k:0,vr:0}});
  const gy=(x,z)=>{const g=ground(x,z,.3)[0];return g<-90?0:g};
  function leaves(dt){
    LV.forEach((l,i)=>{
      if(l.st==0){l.wait-=dt;if(l.wait<=0){l.st=1;l.k=1;l.x0=rnd(...LX);l.z0=rnd(...LZ);l.p.set(l.x0,rnd(4.4,5.6),l.z0);l.ph=rnd(0,6)}}
      else if(l.st==1){l.ph+=dt*2.6;l.p.y-=dt*(.62+.3*cos(l.ph*2));l.p.x=l.x0+.26*sin(l.ph);l.p.z=l.z0+.16*cos(l.ph*.8);l.r+=dt*1.6;l.tx=.7*cos(l.ph);l.tz=.6*sin(l.ph);const g=gy(l.p.x,l.p.z)+.006;if(l.p.y<=g){l.p.y=g;l.st=2;l.tx=rnd(-.12,.12);l.tz=rnd(-.12,.12)}}
      else if(l.st==2){
        if(S.sweep>.8&&S.tip){const dx=l.p.x-S.tip.x,dz=l.p.z-S.tip.z,d=hypot(dx,dz);if(d<.27){const w=1-d/.27;l.v.x+=(tipV.x*.8+dx*1.5-l.v.x)*w*min(1,dt*14);l.v.z+=(max(.5,tipV.z+.45)-l.v.z)*w*min(1,dt*14);l.vr=rnd(-6,6);l.sw=1}}
        const sp=hypot(l.v.x,l.v.z);if(sp>.01){l.p.x+=l.v.x*dt;l.p.z+=l.v.z*dt;l.r+=l.vr*dt;l.p.y=gy(l.p.x,l.p.z)+.006+min(.05,sp*.05)*abs(sin(S.t*11+i));const f=exp(-dt*3.2);l.v.multiplyScalar(f);l.vr*=f}
        if(l.out!=null){l.out-=dt;if(l.out<0){l.k=max(0,l.k-dt*.8);if(!l.k){l.st=0;l.out=null;l.sw=0;l.v.set(0,0,0);l.p.y=-9;l.wait=rnd(8,130)}}}}
      _q.setFromEuler(new T.Euler(l.tx,l.r,l.tz));_M.compose(l.p,_q,_s.setScalar(max(1e-4,l.s*l.k)));lm.setMatrixAt(i,_M)});lm.instanceMatrix.needsUpdate=true}
  const clearLeaves=()=>LV.forEach(l=>{if(l.st==2&&l.out==null)l.out=rnd(20,70)});

  // ---- 水珠 ----
  const ND=130,dm=new T.InstancedMesh(new T.SphereGeometry(.0032,6,5),new T.MeshBasicMaterial({color:new T.Color(1.15,1.3,1.4),transparent:true,opacity:.62,depthWrite:false}),ND);dm.frustumCulled=false;dm.renderOrder=960;scene.add(dm);const DV=Array.from({length:ND},()=>({p:V(0,-9,0),v:V(0,0,0),l:0}));let dn=0,da=0;
  function water(dt){const on=S.pour>.97&&S.tilt>CT*.9;if(on){da+=dt*260;const c=can.localToWorld(V(0,-.052,.408)),d=V(0,.5,.86).applyQuaternion(can.quaternion),l=V(1,0,0).applyQuaternion(can.quaternion),u=d.clone().cross(l),y=pourAt().y;while(da>1){da--;const o=DV[dn=(dn+1)%ND],a=rnd(0,6.28),r=.034*sqrt(Math.random());o.p.copy(c).addScaledVector(l,cos(a)*r).addScaledVector(u,sin(a)*r);o.v.copy(d).multiplyScalar(rnd(.42,.55)).addScaledVector(l,cos(a)*r*3.4).addScaledVector(u,sin(a)*r*3.4);o.l=1;o.y=y-rnd(0,.16)}}
    let any=on;DV.forEach((o,i)=>{if(o.l){any=true;o.v.y-=9.8*dt;o.p.addScaledVector(o.v,dt);if(o.p.y<o.y){o.l=0;o.p.y=-9}}_q.setFromUnitVectors(UP,o.l?_y.copy(o.v).normalize():UP);_M.compose(o.p,_q,_s.set(1,1+o.v.length()*2.2,1));dm.setMatrixAt(i,_M)});dm.visible=any;if(any)dm.instanceMatrix.needsUpdate=true;return on}

  const gaze=(p,d)=>{const h=head.getWorldPosition(V(0,0,0)),yaw=yawAt(S.s);S.want=clamp(angMix(0,atan2(p.x-h.x,p.z-h.z)-yaw,1),-1.2,1.2);S.wn=clamp(-atan2(p.y-h.y-.1,max(.3,hypot(p.x-h.x,p.z-h.z))),-.5,d||.6)};
  const to=(k,v,r,dt)=>S[k]+=clamp(v-S[k],-dt*r,dt*r);
  // 整理一本書：伸手、握住書背、抽出、扶正、推回原位、放手
  function tidy(t,s){const L=BOOKS.filter(b=>b.s==s),i=min(L.length-1,floor(t/TB)),b=L[i],u=t-i*TB,pr=L[i-1],end=L.length*TB;S.tool='book';
    const ks=[[0,pr?pr.off:b.out],[1.1,b.m],[1.35,b.m],[2.1,b.out],[2.9,b.al],[3.7,b.n],[3.95,b.n],[4.5,b.off],[9,b.off]];let j=0;while(j<ks.length-2&&u>=ks[j+1][0])j++;
    const gr=k=>pr&&!j&&k==0?pr.g:b.g,e=ss(0,1,(u-ks[j][0])/(ks[j+1][0]-ks[j][0])),c=mixP(ks[j][1],ks[j+1][1],e),g=lerp(gr(0),b.g,e);if(u>=1.2)setBook(b,u<3.7?c:b.n);
    S.hp={p:c.p.clone().add(V(.008,g,0).applyQuaternion(c.q)),q:c.q};S.grip=u>1.15&&u<3.85;S.arm=min(ss(0,1,t),1-ss(end-.6,end+.3,t));gaze(c.p,.5);
    if(u>=3.6&&S.lt<3.6&&S.lt>0){S.fixed++;S.sfx.push(['b',X(S.s),Z(S.s),1])}S.lt=u;const far=b.n.p.y+b.g<1.05?.3:.2;return lerp(.1,far,j==0?e:j<3?1-.5*(j==2?e:0):j<5?lerp(.5,1,ss(2.1,3.7,u)):1-e*.6)}
  function tick(dt,P){
    if(!reduce&&!S.messy&&S.k>0&&S.k<8&&!(P.x>-7.5&&P.x<.6&&P.z>-7&&P.z<4&&P.y<2.2&&P.y>-1))mess(true); // 沒人在附近時，書又被翻亂了
    if(reduce||S.pause){pose(P);return}
    S.t+=dt;const n=ST[S.k],a=S.act,s0=S.s;let lean=0;S.want=clamp(angMix(0,yawAt(S.s+1.1)-yawAt(S.s),1),-.5,.5)+.3*sin(S.t*.43)*ss(.2,.9,sin(S.t*.17+1));S.wn=.1+.04*sin(S.t*.6);
    if(a){S.at+=dt;const t=S.at;S.stop=false;
      if(a.n=='takeBroom'||a.n=='takeCan'){const k=a.n=='takeCan'?'can':'broom';S.tool=k;S.arm=ss(.1,1.1,t);S[k]=ss(1.2,2.6,t);lean=.16*(1-S[k]);gaze(k=='can'?SHELF.p:V(HUNG.p.x,1.1,HUNG.p.z))}
      else if(a.n=='hangBroom'||a.n=='putCan'){const k=a.n=='putCan'?'can':'broom';S[k]=1-ss(.1,1.5,t);S.arm=1-ss(1.6,2.6,t);lean=.16*ss(0,1,t)*(1-ss(1.6,2.4,t));gaze(k=='can'?SHELF.p:V(HUNG.p.x,1.1,HUNG.p.z))}
      else if(a.n=='pourA'||a.n=='pourB'){const e=min(ss(.1,1.3,t),1-ss(a.T-1.2,a.T-.05,t));S.pour=e;S.tilt=CT*min(ss(1.1,1.8,t),1-ss(a.T-1.9,a.T-1.3,t));lean=(a.n=='pourB'?lerp(.42,.12,ss(3.5,4.9,t)):.16)*e;gaze(pourAt(),.75)}
      else if(a.n=='tidyA'||a.n=='tidyB'){if(S.messy)lean=tidy(t,a.n=='tidyB'?1:0);else gaze(V(-.5,1.3+.35*sin(t*2),Z(S.s)+.3*cos(t*1.3)),.5)}
      else if(a.n=='charge'){S.want=0;S.wn=.24*min(ss(0,1.2,t),1-ss(a.T-1.4,a.T-.2,t))}
      if(a.n=='fly'?S.bt<0||S.bt>12.6:t>=a.T){if(a.n=='tidyB')S.messy=false;if(a.n!='fly'&&a.n!='charge'&&!/^(take|pour)/.test(a.n)){S.tool=null;S.arm=0}S.pour=0;S.act=null;S.k++;if(S.k==ST.length){S.k=0;S.lap++}}}
    else{
      const ts=n.s+S.lap*LEN,left=ts-S.s,[x,z]=xz(S.s),yw=yawAt(S.s),dx=P.x-x,dz=P.z-z,r=hypot(dx,dz),f=dx*sin(yw)+dz*cos(yw),sd=abs(dx*cos(yw)-dz*sin(yw)),lim=S.stop?1.6:1.25,b=!P.fly&&abs(P.y-lev(S.s))<1.2&&f>-.25&&r<lim&&sd<(S.stop?.75:.6);
      if(b&&!S.stop)S.v=min(S.v,.5);S.stop=b;
      // 前方有人就停：煞在雙腳著地的瞬間，不會單腳懸空
      if(b){const u=min(left,Math.ceil((S.s-O)/HS-1e-4)*HS+O-S.s),v=min(S.v,max(.05,u*4.5));S.v=v;S.s+=min(u,v*dt);if(u<.002)S.v=0;gaze(V(P.x,P.y+1.6,P.z))}
      else{const vm=min(flagAt(S.s)?.34:RB.V,sqrt(1.6*left)+.03);S.v+=clamp(vm-S.v,-dt*1.6,dt*.8);S.s+=min(left,S.v*dt);if(left-S.v*dt<.002){S.s=ts;S.v=0;S.act=n;S.at=0;S.lt=0;if(n.n=='tidyA')S.fixed=0;if(/^tidy/.test(n.n))n.T=S.messy?BOOKS.filter(b=>b.s==(n.n=='tidyB'?1:0)).length*TB+.4:3;if(n.n=='hangBroom')clearLeaves()}}
      if(n.n=='fly'&&left<3.4&&S.bt<0)S.bt=0}
    to('sweep',flagAt(S.s)&&!S.stop?1:0,1.5,dt);if(S.sweep>.5&&S.tip){gaze(S.tip,.75);lean=.2*S.sweep}
    fly(dt);if(S.bt>1.2&&S.bt<13.2&&n.n=='fly'&&!S.stop)gaze(bfly.position);
    const mv=(S.s-s0)/max(dt,1e-4)*wt(S.s)/RB.V;S.gait+=(clamp(mv*1.15)-S.gait)*(1-exp(-dt*5));S.lean+=(lean-S.lean)*(1-exp(-dt*4));
    const k=1-exp(-dt*3.8);S.look+=(S.want-S.look)*k;S.nod+=(S.wn-S.nod)*k;
    if(S.tip)tipW.copy(S.tip);pose(P);if(S.tip&&dt>0)tipV.copy(S.tip).sub(tipW).multiplyScalar(1/dt).clampLength(0,2.2);
    leaves(dt);const wet=water(dt);
    // 充電時燈號呼吸
    const ch=a?.n=='charge',g=ch?.55+.45*sin(S.t*2.2):1;lit.color.setRGB((ch?1.9:1.15)*g,(ch?1.35:1.9)*g,(ch?.45:1.35)*g);dockL.color.setRGB(...(ch?[1.9*g,1.2*g,.35*g]:[.5,1.3,.7]));
    // 聲音事件交給主程式播放
    const hx=X(S.s),hz=Z(S.s);if(floor((S.s-O)/HS)!=floor((s0-O)/HS)&&S.v>.1)S.sfx.push(['r',hx,hz,.5]);const sg=Math.sign(cos(S.t*2*PI/1.7));if(S.sweep>.8&&sg!=S.sg)S.sfx.push(['s',hx,hz,1]);S.sg=sg;if(wet&&(S.wt=(S.wt||0)-dt)<0){S.wt=.1;S.sfx.push(['h',hx,hz,1])}}
  // 目前狀態：給二樓電腦的狀態面板讀取。k 是動作代號，lap 是第幾圈，bat 是模擬電量
  const status=()=>{const a=S.act?.n,k=S.k,p=(((S.s-ST[0].s)/LEN)%1+1)%1,low=62,sw=k==3&&!a;if(S.sweep>.5)S.swept=1;else if(k!=3)S.swept=0;
    return{k:/^tidy/.test(a)?'tidy':a||(sw?(S.sweep>.5||flagAt(S.s)?'sweep':!S.swept?'goSweep':Z(S.s)<2.4&&Z(S.s)>.2&&X(S.s)<.2?'sweep':'swept'):['tidied','patrol','patrol2','','toCan','goPour','pourA','poured','goShelf','tidy'][k]),
      lap:k>7||k==0&&!a?4:k<2||k==2&&!a?1:k<4?2:3,books:S.fixed,stop:S.stop,bat:a=='charge'?lerp(low,100,clamp(S.at/S.act.T)):100-(100-low)*p,left:LV.filter(l=>l.st==2&&l.sw&&l.p.z>2.4).length}};
  S.tilt=0;S.s=ST[0].s;S.act=ST[0];S.at=ST[0].T-4;leaves(0);water(0);pose(null); // 一開始在屋後收納室充電，開場的照片視角維持原構圖
  return{S,ST,LEN,mess,RB,LV,all,hip,torso,head,legs,arms,broom,can,bfly,xz,yawAt,lev,pose,tick,flagAt,status}}
