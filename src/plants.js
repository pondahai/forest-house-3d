// ============ 植物產生器（葉片取自真實掃描葉合成的圖集） ============
let C; // 圖集格位
const wander=(d,a)=>{d.x+=rn()*a;d.y+=rn()*a*.7;d.z+=rn()*a;return d.normalize()};
const perp=d=>{const q=V(rn(),rn(),rn());return q.addScaledVector(d,-q.dot(d)).normalize()};
function tree(o){
  seed(o.seed);let trunk;const wd=new GB,lf=new GB,sp=[],levels=o.levels??2;
  const bark=(t)=>{const c=(o.bark??.8)*rr(.95,1.05);return[c,c,c]};
  const grow=(p,d,L,r0,r1,lv)=>{
    const n=max(3,Math.ceil(L/((lv?.5:.55)*(o.lod?2.2:1)))),pts=[p.clone()],rad=[r0*(lv?1:1.45)],dirs=[d.clone()];
    for(let i=1;i<=n;i++){const t=i/n;wander(d,lv?.13:(o.wob??.07));d.y+=(lv?(o.trop??.05):.035);if(!lv&&o.lean){d.x+=o.lean[0]*.03;d.z+=o.lean[1]*.03}d.normalize();p=p.clone().addScaledVector(d,L/n);pts.push(p);dirs.push(d.clone());rad.push(lerp(r0,r1,t**.8)*(1+(lv?0:.35*exp(-t*14))))}
    if(!lv)trunk=pts;wd.tube(pts,rad,o.lod?(lv?3:5):lv==0?11:lv==1?5:3,1/1.3,bark,lv?1:2,t=>lv?.4*t*lv:0);
    if(lv<levels){const N=lv?o.n2??5:o.n1??9,s=lv?.25:o.start??.45;let az=R()*6.28;
      for(let k=0;k<N;k++){const t=lerp(s,.98,(k+rr(0,.6))/N),i=min(n-1,floor(t*n)),q=pts[i].clone().lerp(pts[i+1],t*n-i),e=dirs[i];az+=2.4+rn()*.4;
        const s1=perp(e),s2=e.clone().cross(s1),r=s1.multiplyScalar(cos(az)).addScaledVector(s2,sin(az)),ang=lv?rr(.6,1.0):lerp(o.a0??1.15,.45,t);
        const dd=e.clone().multiplyScalar(cos(ang)).addScaledVector(r,sin(ang)).normalize();
        const LL=L*(lv?.55:o.br??.42)*lerp(1.15,.6,t)*rr(.8,1.2);grow(q,dd,LL,min(rad[i]*.62,LL*.03+.008),.008,lv+1)}}
    if(lv>=levels-1||lv==levels){const m=lv==levels?o.cards??5:2;for(let k=0;k<m;k++){const t=lv==levels?lerp(.25,1,(k+.7)/m):rr(.75,1),i=min(n-1,floor(t*n));sp.push([pts[i].clone().lerp(pts[i+1],t*n-i),dirs[i].clone()])}}
    if(!lv)for(let k=0;k<3;k++)sp.push([pts[n].clone(),dirs[n].clone()])};
  grow(V(0,-.35,0),V((o.lean?.[0]??0)*.25,1,(o.lean?.[1]??0)*.25).normalize(),o.h*.86,o.r,o.r*.28,0);
  const c=V(0,0,0);sp.forEach(s=>c.add(s[0]));c.multiplyScalar(1/sp.length);c.y-=o.h*.05;let RR=.1;sp.forEach(s=>RR=max(RR,s[0].distanceTo(c)));
  for(const[p,d]of sp)for(let k=0;k<(o.per??2);k++){
    const out=p.clone().sub(c),q=out.length()/RR;out.normalize();const dd=d.clone().multiplyScalar(.7).addScaledVector(out,.5).add(V(rn()*.6,rn()*.4+(o.drp??-.02),rn()*.6)).normalize();
    const nor=out.clone().multiplyScalar(.75).add(V(rn()*.25,.55,rn()*.25)).normalize(),ao=lerp(.48,1.1,ss(.15,.9,q))*lerp(.8,1.08,ss(-.6,.6,(p.y-c.y)/RR));
    const cc=C[o.cells[floor(R()*o.cells.length)]];lf.card(p.clone().addScaledVector(dd,-.1),dd,perp(dd),o.size*rr(.75,1.2),cc,nor,ao,1,.13,1,o.lod?1:2)}
  return{wood:wd.geo(),leaf:lf.geo(),pts:sp,trunk}}
function bush(o){
  seed(o.seed);const lf=new GB;const h=o.h,r=o.r;
  for(let i=0;i<o.n;i++){const a=R()*6.283,q=sqrt(R()),y=R()**.8*h*(1-.45*q*q),p=V(cos(a)*q*r*.75,y*.75,sin(a)*q*r*.75),d=V(cos(a)*q*1.1+rn()*.5,rr(.25,1.1),sin(a)*q*1.1+rn()*.5).normalize();
    const nor=V(cos(a)*q,.75,sin(a)*q).normalize(),ao=lerp(.42,1.08,ss(0,.8,max(y/h,q*.8)));lf.card(p,d,perp(d),o.size*rr(.75,1.2),C[o.cells[i%o.cells.length]],nor,ao,1,.14,1,o.lod?1:2)}
  return lf.geo()}
function arch(p,az,el,L,n,droop){const pts=[p.clone()];let e=el;const h=V(cos(az),0,sin(az));for(let i=1;i<=n;i++){p=p.clone().addScaledVector(h,cos(e)*L/n).add(V(0,sin(e)*L/n,0));pts.push(p);e-=droop/n*(.5+i/n)}return pts}
const sideOf=az=>V(-sin(az),0,cos(az));
function treeFern(o){
  seed(o.seed);const wd=new GB,lf=new GB,pts=[],rad=[];let p=V(0,-.3,0),d=V(rn()*.12,1,rn()*.12).normalize();const n=9;
  for(let i=0;i<=n;i++){pts.push(p.clone());rad.push(lerp(.13,.075,i/n)*rr(.9,1.12));wander(d,.05);p=p.clone().addScaledVector(d,(o.h+.3)/n)}
  wd.tube(pts,rad,9,1.4,()=>[.50,.39,.29],3);const top=pts[n];
  // 老葉柄基部
  for(let i=0;i<46;i++){const t=rr(.15,1),k=min(n-1,floor(t*n)),q=pts[k].clone().lerp(pts[k+1],t*n-k),a=R()*6.28;const e=V(cos(a),rr(.5,1.3),sin(a)).normalize();wd.tube([q.clone().addScaledVector(V(cos(a),0,sin(a)),.06),q.clone().addScaledVector(e,rr(.12,.2))],[.014,.006],4,1,()=>[.36,.27,.19])}
  for(let i=0;i<o.n;i++){const a=i*2.4+rn()*.2,u=i/o.n,el=lerp(1.25,.12,u**.8)+rn()*.08,L=o.L*lerp(.72,1.08,min(1,u*1.8))*rr(.92,1.08),q=arch(top.clone().add(V(cos(a)*.05,.02,sin(a)*.05)),a,el,L,9,lerp(1.1,1.55,u));
    lf.strip(q,L*.5,sideOf(a),C.tfern,{fold:-.16,c0:.5,c1:lerp(1.08,.86,u),w0:.1,w1:1.5,ny:.45})}
  for(let i=0;i<5;i++){const a=R()*6.28,q=arch(top.clone(),a,1.45,.45,6,-1+2*.2);wd.tube(q,q.map((_,i)=>.017-.0018*i),5,1,()=>[.6,.75,.25])}
  return{wood:wd.geo(),leaf:lf.geo()}}
function groundFern(o){seed(o.seed);const lf=new GB;for(let i=0;i<o.n;i++){const a=i*2.4+rn()*.3,u=i/o.n,L=o.L*rr(.75,1.15),q=arch(V(cos(a)*.03,0,sin(a)*.03),a,lerp(1.35,.55,u)+rn()*.1,L,5,lerp(1.0,1.5,u));lf.strip(q,L*.25,sideOf(a),C[i%2?'fern0':'fern1'],{fold:0,c0:.35,c1:1.05,w1:.9,ny:.5})}return lf.geo()}
function nest(o){seed(o.seed);const lf=new GB;for(let i=0;i<o.n;i++){const a=i*2.4+rn()*.15,u=i/o.n,L=o.L*lerp(.7,1.05,min(1,u*1.6))*rr(.9,1.1),q=arch(V(cos(a)*.05,.02,sin(a)*.05),a,lerp(1.4,.62,u),L,8,lerp(.5,1.35,u));
    // 波狀葉緣
    q.forEach((p,k)=>{if(k>1)p.y+=sin(k*2.1+i)*.012});lf.strip(q,t=>L*.155*(.62+.5*sin(PI*min(1,t*1.02))),sideOf(a),C[i%2?'strap0':'strap1'],{fold:.24,c0:.42,c1:1.08,w1:.5,ny:.3,u0:.03,u1:.97,tint:[1.08,1.12,.95]})}return lf.geo()}
function drac(o){seed(o.seed);const wd=new GB,lf=new GB;for(let s=0;s<o.s;s++){const a0=R()*6.28,b=V(cos(a0)*.12*s,-.1,sin(a0)*.12*s),h=o.h*rr(.6,1.05),pts=[b];let d=V(cos(a0)*.2,1,sin(a0)*.2).normalize(),p=b;for(let i=0;i<5;i++){p=p.clone().addScaledVector(wander(d,.06),h/5);pts.push(p)}wd.tube(pts,pts.map((_,i)=>.032-.002*i),6,1.5,()=>[.085,.07,.045]);
    for(let i=0;i<34;i++){const a=i*2.4,u=i/34,t=p.clone();t.y-=u*.35;const L=rr(.55,.8),q=arch(t,a,lerp(1.45,.35,u),L,6,lerp(.5,1.7,u));lf.strip(q,t=>.05*(1-t*t*.94),sideOf(a),C.drac,{fold:.2,c0:.45,c1:1.02,w1:.7,u0:.25,u1:.75})}}
  return{wood:wd.geo(),leaf:lf.geo()}}
function alocasia(o){seed(o.seed);const wd=new GB,lf=new GB;for(let i=0;i<o.n;i++){const a=i*2.4+rn()*.3,u=i/o.n,L=o.h*rr(.7,1.1),q=arch(V(cos(a)*.04,0,sin(a)*.04),a,lerp(1.45,1.0,u),L,6,.7);wd.tube(q,q.map((_,k)=>.018-.0018*k),5,1,()=>[.12,.21,.05],1,t=>t);
    const e=q[6],s=o.s*rr(.8,1.15),el=rr(-.75,-.2),h=V(cos(a),0,sin(a)),dd=h.clone().multiplyScalar(cos(el)).add(V(0,sin(el),0)).normalize(),st=e.clone().addScaledVector(dd,-s*.38),pp=[];for(let k=0;k<=6;k++){const t=k/6;pp.push(st.clone().addScaledVector(dd,t*s).add(V(0,-.22*s*(t-.35)**2*2,0)))}
    lf.strip(pp,s*.92,sideOf(a),C[i%2?'alo0':'alo1'],{fold:.16,c0:.85,c1:1,w0:1,w1:1.2,ny:.4})}return{wood:wd.geo(),leaf:lf.geo()}}
function schef(o){seed(o.seed);const wd=new GB,lf=new GB;for(let s=0;s<o.s;s++){const a0=R()*6.28;let p=V(rn()*.15,-.1,rn()*.15),d=V(cos(a0)*.35,1,sin(a0)*.35).normalize();const pts=[p],n=7,h=o.h*rr(.65,1.05);for(let i=0;i<n;i++){p=p.clone().addScaledVector(wander(d,.12),h/n);pts.push(p)}wd.tube(pts,pts.map((_,i)=>.022-.002*i),5,1.5,()=>[.075,.066,.042]);
    for(let i=0;i<15;i++){const t=rr(.35,1),k=min(n-1,floor(t*n)),b=pts[k].clone().lerp(pts[k+1],t*n-k),a=i*2.4,L=rr(.2,.36),e=b.clone().add(V(cos(a)*L,L*.65,sin(a)*L));wd.tube([b,b.clone().lerp(e,.6).add(V(0,.03,0)),e],[.006,.005,.004],4,1,()=>[.15,.21,.07]);
      const S=rr(.34,.5),n0=V(cos(a)*.5+rn()*.2,1,sin(a)*.5+rn()*.2).normalize(),x=V(-sin(a),0,cos(a)),z=x.clone().cross(n0).normalize(),c=C[i%2?'pal0':'pal1'],ao=lerp(.5,1,t);
      // 掌狀葉心約在格位高度 47%
      const o0=e,g=(u,v,dy)=>{const q=o0.clone().addScaledVector(x,(u-.5)*S).addScaledVector(z,-(v-.47)*S);q.y-=dy*S;return lf.v(q.x,q.y,q.z,n0.x,n0.y,n0.z,c[0]+c[2]*u,c[1]+c[3]*v,ao,.8)};
      const G=[];for(const v of[.02,.47,.98])for(const u of[.02,.5,.98])G.push(g(u,v,hypot(u-.5,v-.47)*.5));for(const[a,b,c2,d]of[[0,1,4,3],[1,2,5,4],[3,4,7,6],[4,5,8,7]])lf.q(G[a],G[b],G[c2],G[d])}}
  return{wood:wd.geo(),leaf:lf.geo()}}
function bamboo(o){
  seed(o.seed);const wd=new GB,lf=new GB;
  for(let k=0;k<o.n;k++){const a=R()*6.28,r0=sqrt(R())*o.rad,h=o.h*rr(.7,1.1),az=rn()*1.1,b=V(cos(a)*r0,-.3,sin(a)*r0),el=rr(1.40,1.56),pts=arch(b,az,el,h,26,rr(.25,.7)),rd=rr(.028,.045);
    const col=[rr(.09,.20),rr(.17,.25),rr(.035,.06)];
    // 竹節
    const P=[],Q=[],cc=[];pts.forEach((p,i)=>{const r=rd*(1-.75*i/26);if(i&&i<26){const d=pts[i+1].clone().sub(p).normalize();P.push(p.clone().addScaledVector(d,-.018),p,p.clone().addScaledVector(d,.018));Q.push(r*.96,r*1.2,r*.96);cc.push(.95,.5,1.12)}else{P.push(p);Q.push(r);cc.push(1)}});
    let ix=0;wd.tube(P,Q,7,1,()=>{const c=cc[ix++]??1;return col.map(q=>q*c)},1,t=>t*t*2);
    for(let i=8;i<=26;i++){const t=i/26,m=i<12?1:3;for(let j=0;j<m;j++){const aa=R()*6.28,dd=V(cos(aa),rr(-.15,.5),sin(aa)).normalize(),nor=V(cos(aa)*.6,.8,sin(aa)*.6).normalize(),s=rr(.7,1.15);lf.card(pts[i].clone(),dd,perp(dd),s,C[R()<.5?'bam0':'bam1'],nor,lerp(.6,1.05,t)*rr(.85,1.08),1,.3,1.6)}}}
  return{wood:wd.geo(),leaf:lf.geo()}}
function tuft(o){seed(o.seed);const lf=new GB;for(let i=0;i<o.n;i++){const a=R()*6.28,q=arch(V(rn()*.06,0,rn()*.06),a,rr(.95,1.5),o.L*rr(.6,1.15),5,rr(.5,1.7));lf.strip(q,t=>.013*(1-t*.9),sideOf(a),C.blade,{c0:.45,c1:1.1,w1:.9,ny:.7,u0:.3,u1:.7,tint:[1.15,1.15,.9]})}return lf.geo()}
function farTree(o){seed(o.seed);const lf=new GB,s=o.s;for(let k=0;k<2;k++){const a=k*1.57+rn()*.2,e=V(cos(a),0,sin(a)),f=V(-sin(a),0,cos(a)),c=C[o.cells[k%o.cells.length]];const y0=-s*.12,y1=s*.98;
    const q=[[-1,y0,.55],[1,y0,.55],[1,y1,1.12],[-1,y1,1.12]].map(([u,y,cc])=>lf.v(e.x*u*s*.55,y,e.z*u*s*.55,e.x*u*.55+f.x*.2,y>0?.85:.25,e.z*u*.55+f.z*.2,c[0]+c[2]*(u+1)/2,c[1]+c[3]*(y>0?.995:.005),cc,0));lf.q(...q)}
  {const c=C[o.cells[0]],y=s*.55,q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>lf.v(u*s*.5,y+rn()*s*.1,v*s*.5,u*.35,.9,v*.35,c[0]+c[2]*(u+1)/2,c[1]+c[3]*clamp((v+1)/2,.005,.995),1.1,0));lf.q(...q)}
  return lf.geo()}
function hangGeo(sd){seed(sd);const lf=new GB,c=C.hang;for(let k=0;k<3;k++){const a=k*1.05,e=V(cos(a),0,sin(a));const q=[[-1,-1.5,.8],[1,-1.5,.8],[1,0,.7],[-1,0,.7]].map(([u,y,cc])=>lf.v(e.x*u*.55,y,e.z*u*.55,-e.z*.5,.5,e.x*.5,c[0]+c[2]*(u+1)/2,c[1]+c[3]*(y<0?.004:.996),cc,y<0?1.4:0));lf.q(...q)}return lf.geo()}
