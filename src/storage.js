// ============ 熱水器夾道的收納室：竹編門、竹管屋頂、水桶、落葉耙、竹枝掃把、畚斗 ============
const bam=new GB,broomG=new GB; // 掃把獨立一份，讓機器人拿得起來
function buildStorage(){
  seed(433);
  const X0=-4.6,X1=-3.4,ZF=-9.17,ZB=-D,DH=2.0,tan=(k=1)=>{k*=rr(.82,1.15);return[.33*k,.225*k,.10*k]},tie=[.045,.026,.012];
  // 竹竿：每隔一段有竹節
  const pole=(g,a,b,r,c=tan())=>{const L=a.distanceTo(b),n=max(1,Math.round(L/rr(.26,.34))),p=[],q=[],s=[];for(let i=0;i<=n;i++){const t=i/n,o=.007/L;for(const[d,k,e]of i==0?[[0,1,1]]:i==n?[[0,1,1]]:[[-o*1.6,1,1],[-o*.5,1.13,.5],[o*.5,1.13,.62],[o*1.6,1,1.12]]){p.push(a.clone().lerp(b,clamp(t+d)));q.push(r*k);s.push(e)}}
    const N=p.length-1;g.tube(p,q,10,1,t=>c.map(v=>v*s[Math.round(t*N)]));
    for(const[e,f]of[[a,b],[b,a]]){const d=e.clone().sub(f).normalize(),u=V(.31,.2,.93).addScaledVector(d,-d.dot(V(.31,.2,.93))).normalize(),w=d.clone().cross(u),m=g.v(e.x,e.y,e.z,d.x,d.y,d.z,0,0,.1,0,.07,.03),v=[];for(let k=0;k<=10;k++){const t=k/10*2*PI,o=e.clone().addScaledVector(u,cos(t)*r).addScaledVector(w,sin(t)*r);v.push(g.v(o.x,o.y,o.z,d.x,d.y,d.z,0,0,c[0],0,c[1],c[2]))}for(let k=0;k<10;k++)g.i.push(m,v[k],v[k+1])}};
  // 綁藤
  const lash=(g,p,ax,r,n=3)=>{for(let i=0;i<n;i++){const o=(i-(n-1)/2)*.009,a=p.clone(),b=p.clone();a[ax]+=o-.0045;b[ax]+=o+.0045;g.tube([a,p.clone().setComponent('xyz'.indexOf(ax),p[ax]+o),b],[r,r+.004,r],10,1,()=>tie)}};
  // 編織面：2/2 斜紋，經緯竹篾一上一下真的交錯
  const weave=(g,x0,x1,y0,y1)=>{const nx=Math.round((x1-x0)/.036),ny=Math.round((y1-y0)/.036),px=(x1-x0)/nx,py=(y1-y0)/ny,up=(i,j)=>((i+j)%4+4)%4<2?1:-1;
    const rib=(n,f,hw,vert)=>{const c=tan(vert?.92:1.12);let pr=null;for(let k=0;k<=n;k++){const[x,y,z]=f(k),s=rr(.93,1.06),row=[-1,0,1].map(e=>vert?g.v(x+e*hw,y,z+(e?0:.0016),e*.4,0,.92,0,0,c[0]*s,0,c[1]*s,c[2]*s):g.v(x,y+e*hw,z+(e?0:.0016),0,e*.4,.92,0,0,c[0]*s,0,c[1]*s,c[2]*s));
      if(pr)for(let e=0;e<2;e++)vert?g.q(pr[e],pr[e+1],row[e+1],row[e]):g.q(pr[e],row[e],row[e+1],pr[e+1]);pr=row}};
    for(let i=0;i<nx;i++)rib(ny+1,k=>[x0+(i+.5)*px,clamp(y0+(k-.5)*py,y0,y1),up(i,k-1)*.0032],px*.46,1);
    for(let j=0;j<ny;j++)rib(nx+1,k=>[clamp(x0+(k-.5)*px,x0,x1),y0+(j+.5)*py,-up(k-1,j)*.0032],py*.46,0)};
  const put=(g,m)=>{const o=bam.p.length/3;for(let i=0;i<g.p.length;i+=3){const p=V(g.p[i],g.p[i+1],g.p[i+2]).applyMatrix4(m),n=V(g.n[i],g.n[i+1],g.n[i+2]).transformDirection(m);bam.v(p.x,p.y,p.z,n.x,n.y,n.z,0,0,g.c[i],0,g.c[i+1],g.c[i+2])}bam.i.push(...g.i.map(k=>k+o))};

  // ---- 地坪 ----
  conc.box(X0,X1,-.5,0,-9.42,ZB);surf(X0,X1,-9.42,ZB,0,'c');
  // ---- 門框：兩柱、門楣，上方留通風竹柵 ----
  for(const x of[X0+.032,X1-.032])pole(bam,V(x,0,ZF),V(x,2.69,ZF),.03);
  for(const y of[DH+.075,2.6]){pole(bam,V(X0+.01,y,ZF-.035),V(X1-.01,y,ZF-.035),.025);for(const x of[X0+.032,X1-.032])lash(bam,V(x,y,ZF-.01),'y',.044,4)}
  for(let x=X0+.13;x<X1-.08;x+=.094)pole(bam,V(x,DH+.03,ZF),V(x,2.66,ZF),.011);
  // ---- 兩片竹編門，向外推開 ----
  const w=.53;for(const[hx,a]of[[X0+.075,138],[X1-.075,46]]){const g=new GB,r=.017;
    weave(g,r,w-r,.05,DH);for(const x of[r,w-r])pole(g,V(x,.03,0),V(x,DH+.02,0),r);
    for(const y of[.07,.72,1.36,DH-.02])for(const s of y==.07||y==DH-.02?[0]:[-1,1])pole(g,V(.005,y,s*.018),V(w-.005,y,s*.018),s?.011:r);
    for(const y of[.07,.72,1.36,DH-.02])for(const x of[r,w-r])lash(g,V(x,y,0),'y',y==.07||y==DH-.02?.03:.038,y==.07||y==DH-.02?4:6);
    put(g,new T.Matrix4().makeRotationY(a*PI/180).setPosition(hx,0,ZF-.03));
    const ex=hx+cos(a*PI/180)*w,ez=ZF-.03-sin(a*PI/180)*w;col(min(hx,ex),max(hx,ex),0,DH,ez,ZF);
    for(const y of[.3,1.75])lash(bam,V(hx-(a>90?.02:-.02),y,ZF-.018),'y',.05,4)}
  // ---- 竹管屋頂：架在兩側屋簷上，前後留縫讓熱水器排氣 ----
  for(const z of[-9.1,-8.0,-7.0])pole(bam,V(-4.58,2.926,z),V(-3.3,2.926,z),.025);
  for(let i=0;i<13;i++){const x=-4.545+i*.092;pole(bam,V(x,2.985,-9.46+rr(-.03,.03)),V(x,3.02,ZB-.02),.045)}

  // ---- 左牆掛桿 ----
  const wx=X0+.022;pole(bam,V(wx,1.3,-9.02),V(wx,1.3,-7.35),.018);
  const peg=(y,z)=>pole(bam,V(X0,y,z),V(X0+.1,y+.02,z),.009);
  // 竹枝掃把（把手朝上掛著）
  {const z=-8.76,x=X0+.075;pole(broomG,V(x,.62,z),V(x-.01,1.8,z),.015,[.34,.27,.11]);
   for(let i=0;i<150;i++){const a=rn(),b=rn(),l=rr(.62,.8)*(1-.12*a*a),c=rr(.55,1.25),y=rr(.8,.9),e=rn()*.03;broomG.tube([V(x+b*.018,y,z+a*.022),V(x+b*.026,y-l*.3,z+a*.045),V(x+b*.04+.006,y-l*.7,z+a*.13+e*.4),V(x+b*.05+.012,y-l,z+a*.205+e)],[.0032,.003,.002,.0008],4,1,()=>[.20*c,.125*c,.05*c]);
     if(i%2){const p=V(x+b*.04+.006,y-l*.62,z+a*.115);broomG.tube([p,V(p.x+rn()*.012,p.y-l*.24,p.z+rn()*.045)],[.0015,.0006],3,1,()=>[.22*c,.14*c,.055*c])}}
   for(const[y,r]of[[.85,.026],[.77,.031],[.69,.037]])lash(broomG,V(x,y,z),'y',r,4);
   broomG.tube([V(x-.01,1.75,z-.012),V(X0+.06,1.84,z),V(x-.01,1.75,z+.012)],[.003,.003,.003],5,1,()=>tie);peg(1.82,z);for(let i=0;i<broomG.p.length;i+=3){broomG.p[i]-=x;broomG.p[i+1]-=.08;broomG.p[i+2]-=z}}
  // 落葉耙（耙頭朝上靠牆）
  {const z=-8.14,x=X0+.065,y0=1.2;pole(bam,V(x+.05,.0,z),V(x,y0+.1,z),.015,[.38,.27,.11]);
   for(let i=0;i<17;i++){const t=(i-8)/8,a=t*.52,k=rr(.85,1.12),P=(d,o=0)=>V(x+.012+o,y0+d*cos(a),z+d*sin(a)+t*.012);bam.tube([P(0),P(.2),P(.42),P(.5,.006),P(.535,.03),P(.53,.062)],[.0045,.0045,.0045,.004,.0035,.0025],5,1,()=>[.42*k,.30*k,.125*k])}
   for(const d of[.2,.33]){for(const s of[-1,1]){const p=[];for(let i=0;i<=32;i++){const t=(i-16)/16,a=t*.55;p.push(V(x+.012+s*(i%4<2?1:-1)*.005,y0+d*cos(a),z+d*sin(a)+t*.012))}bam.tube(p,p.map(()=>.004),5,1,()=>[.30,.19,.07])}}
   lash(bam,V(x+.004,y0+.02,z),'y',.024,5);for(const s of[-1,1])peg(1.12,z+s*.03)}
  // 畚斗（綠漆鐵皮、木柄）
  {const z=-7.58,x=X0+.05,g=[.035,.10,.055],hw=.155,q=(...p)=>{const n=p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).normalize();bam.q(...p.map(v=>bam.v(v.x,v.y,v.z,n.x,n.y,n.z,0,0,g[0],0,g[1],g[2])))};
   const bk=x,mt=x+.27,h=.12;q(V(bk,.012,z+hw),V(mt,.004,z+hw+.02),V(mt,.004,z-hw-.02),V(bk,.012,z-hw));q(V(bk,.012,z+hw),V(bk,.012,z-hw),V(bk,h,z-hw),V(bk,h,z+hw));
   for(const s of[-1,1])q(V(bk,.012,z+s*hw),V(mt,.004,z+s*(hw+.02)),V(mt,.02,z+s*(hw+.02)),V(bk,h,z+s*hw));
   q(V(bk,h,z+hw),V(bk,h,z-hw),V(bk+.09,h,z-hw),V(bk+.09,h,z+hw));
   bam.tube([V(bk,h,z-hw),V(bk,h,z+hw)],[.005,.005],8,1,()=>g);for(const s of[-1,1])bam.tube([V(bk,h,z+s*hw),V(mt,.02,z+s*(hw+.02))],[.004,.004],8,1,()=>g);
   steel.tube([V(bk+.04,h-.01,z),V(bk+.035,h+.12,z)],[.016,.016],12);bam.tube([V(bk+.035,h+.1,z),V(bk+.01,.86,z),V(bk+.01,.875,z)],[.0125,.0125,.004],12,1,()=>[.30,.17,.075]);
   col(X0,X0+.2,0,.9,z-.17,z+.17)}
  // 水桶：鍍鋅鐵桶與藍色塑膠桶
  const pail=(g,x,z,r,h,c,a)=>{lathe(g,x,0,z,[[0,.012],[r*.72,.012],[r*.74,0],[r*.76,.012],[r*.84,h*.4],[r*.855,h*.42],[r*.86,h*.45],[r*.98,h*.96],[r*1.03,h*.975],[r*1.03,h],[r*.97,h],[r*.85,h*.45],[r*.74,.022],[0,.022]],1,1,c,36);
    const p=[],e=V(cos(a),0,sin(a)),f=V(-sin(a),0,cos(a));for(let i=0;i<=20;i++){const t=i/20*PI;p.push(V(x,h*.95+sin(t)*r*.28,z).addScaledVector(e,cos(t)*r*1.04).addScaledVector(f,sin(t)*r*.98))}steel.tube(p,p.map(()=>.0035),6);
    const m=p[10],m0=p[9],m1=p[11];wood.tube([m0,m,m1],[.011,.012,.011],10,1,()=>[.7,.55,.4]);for(const s of[-1,1])steel.box(x+s*e.x*r*1.0-.012,x+s*e.x*r*1.0+.012,h*.86,h*.99,z+s*e.z*r*1.0-.012,z+s*e.z*r*1.0+.012,1)};
  pail(steel,-3.62,-7.42,.155,.29,[1,1,1],.35);pail(cer,-3.92,-7.08,.15,.28,[.025,.10,.27],2.6);col(-4.08,X1,0,.5,-7.58,ZB);
  // ---- 右牆：放花灑的層板、機器人充電座 ----
  wood.box(X1-.27,X1,.775,.8,-8.2,-7.56,1.5,[.95,.88,.78]);for(const z of[-8.1,-7.66]){metal.box(X1-.22,X1,.755,.775,z-.01,z+.01,1);metal.box(X1-.02,X1,.6,.775,z-.01,z+.01,1)}col(X1-.27,X1,.7,.82,-8.2,-7.56);
  inner.box(X1-.08,X1,1.06,1.56,-8.65,-8.35,1,[.5,.5,.48]);metal.box(X1-.084,X1-.08,1.2,1.44,-8.59,-8.41,1);for(const k of[-1,1])steel.box(X1-.1,X1-.08,1.29,1.35,-8.5+k*.022-.006,-8.5+k*.022+.006,1);
  metal.box(X1-.02,X1,.02,1.06,-8.51,-8.49,1);inner.box(X1-.42,X1-.02,0,.012,-8.72,-8.28,1,[.06,.062,.065])}
function storageLive(scene){const m=patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.58,envMapIntensity:.35,side:T.DoubleSide}),{}),o=new T.Mesh(bam.geo(),m);o.castShadow=o.receiveShadow=true;scene.add(o)}
