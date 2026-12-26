// ============ 通風與空調：密室排氣直管、屋外進氣口、一二樓冷氣 ============
const TURB={x:-5.02,y:6.9,z:-9.43}; // 通風球，高過主屋屋頂才吃得到風
// 折線管：轉角自動修圓
function pipeRun(g,pts,r,c=[1,1,1],b=.07){const p=[];pts.forEach((q,i)=>{if(!i||i==pts.length-1){p.push(q);return}const u=pts[i-1].clone().sub(q),w=pts[i+1].clone().sub(q),k=min(b,u.length()*.45,w.length()*.45),A=q.clone().addScaledVector(u.normalize(),k),B=q.clone().addScaledVector(w.normalize(),k);for(const t of[0,.25,.5,.75,1])p.push(A.clone().lerp(q,t).lerp(q.clone().lerp(B,t),t))});g.tube(p,p.map(()=>r),16,1,()=>c)}
// 鵝頸管：管口朝下防雨，口上有防蟲網；(dx,dz) 是彎出去的方向
function gooseneck(x,z,y0,y1,r,dx,dz){const R=r*1.35,p=[V(x,y0,z),V(x,y1,z)];for(let i=1;i<=10;i++){const a=i/10*PI;p.push(V(x+dx*R*(1-cos(a)),y1+R*sin(a),z+dz*R*(1-cos(a))))}const e=p[p.length-1].clone();e.y-=.05;p.push(e);steel.tube(p,p.map(()=>r),18);
  metal.tube([V(e.x,e.y+.012,e.z),V(e.x,e.y+.011,e.z)],[r*.97,.001],18);metal.tube([V(e.x,e.y+.022,e.z),V(e.x,e.y,e.z)],[r*1.06,r*1.06],18)}
// 分離式室外機：散熱面朝 -z
function outdoorUnit(x,y,z){inner.box(x,x+.82,y+.08,y+.7,z,z+.33,1,[.38,.38,.365]);for(const a of[x+.1,x+.65])metal.box(a,a+.05,y,y+.08,z-.03,z+.36,1);const cx=x+.27,cy=y+.39,n=24;
  for(let i=1;i<6;i++){const p=[];for(let k=0;k<=n;k++)p.push(V(cx+cos(k/n*2*PI)*.045*i,cy+sin(k/n*2*PI)*.045*i,z-.008));metal.tube(p,p.map(()=>.004),5)}
  for(let k=0;k<4;k++)metal.box(cx-(k%2?.004:.23),cx+(k%2?.004:.23),cy-(k%2?.23:.004),cy+(k%2?.23:.004),z-.006,z,1)}
// 壁掛室內機：ax 是牆的走向，w 是牆面位置，往正方向吹
function indoorUnit(ax,w,a,b,y){const B=(p,q,y0,y1,d0,d1,c)=>ax=='x'?inner.box(p,q,y+y0,y+y1,w+d0,w+d1,1,c):inner.box(w+d0,w+d1,y+y0,y+y1,p,q,1,c),wh=[.45,.45,.44],dk=[.03,.032,.034];
  B(a,b,.02,.29,0,.17,wh);B(a,b,.082,.286,.17,.2,[.5,.5,.49]);B(a,b,0,.02,0,.13,wh);B(a+.03,b-.03,.024,.074,.166,.172,dk);B(a+.035,b-.035,.044,.052,.172,.196,wh);B(b-.13,b-.09,.105,.112,.2,.2015,[.1,.35,.2]);for(let i=0;i<12;i++)B(a+.04,b-.04,.29,.294,.02+i*.012,.026+i*.012,dk)}
function buildHvac(){
  const pale=[.36,.36,.34],grey=[.42,.42,.4],dk=[.03,.032,.034],{x,z}=TURB;
  // ---- 密室排氣：排風扇 → 逆止風門 → 15 公分直管沿後牆上屋頂 → 通風球 ----
  inner.box(x-.16,x+.16,BF+1.85,BF+2.17,SC.z0,SC.z0+.05,1,grey);
  // 三通：排風扇前接 15 公分三通，左端是可調的室內回風口，右端縮成 10 公分管接到工作檯的抽煙罩
  {const y=BF+2.01,Z=-8.84,h=-2.95,st=[1,1,1];steel.tube([V(x,y,SC.z0+.05),V(x,y,Z)],[.075,.075],24);steel.tube([V(x-.2,y,Z),V(x+.19,y,Z),V(x+.27,y,Z),V(x+.31,y,Z)],[.078,.078,.052,.052],24);steel.tube([V(x,y,SC.z0+.05),V(x,y,SC.z0+.065)],[.088,.088],24);
   for(const q of[x-.2,x+.165])metal.tube([V(q,y,Z),V(q+.022,y,Z)],[.081,.081],24);steel.bore([V(x-.2,y,Z),V(x-.14,y,Z)],[.074,.074],24);inner.tube([V(x-.14,y,Z),V(x-.1401,y,Z)],[.075,.0001],24,1,()=>dk);
   inner.tube([V(x-.199,y,Z),V(x-.2,y,Z),V(x-.212,y,Z),V(x-.2121,y,Z)],[.078,.1,.096,.074],28,1,()=>grey);inner.tube([V(x-.2,y,Z),V(x-.226,y,Z),V(x-.2261,y,Z)],[.03,.058,.0001],28,1,()=>grey);inner.tube([V(x-.2,y,Z),V(x-.1999,y,Z)],[.03,.0001],20,1,()=>grey);metal.tube([V(x-.14,y,Z),V(x-.2,y,Z)],[.004,.004],8);
   pipeRun(steel,[V(x+.3,y,Z),V(h,y,Z),V(h,y-.2,Z)],.05,st,.11);for(const q of[-4.15,-3.35]){metal.tube([V(q-.012,y,Z),V(q+.012,y,Z)],[.053,.053],20);metal.box(q-.012,q+.012,y-.012,y+.012,SC.z0,Z-.045,1);metal.box(q-.02,q+.02,y-.045,y+.045,SC.z0,SC.z0+.005,1)}
   // 風門：用不到抽煙罩時關上，全部改抽室內空氣
   steel.tube([V(-4.52,y,Z),V(-4.42,y,Z)],[.054,.054],24);metal.tube([V(-4.47,y,Z+.05),V(-4.47,y,Z+.07)],[.008,.008],10);inner.box(-4.52,-4.462,y-.005,y+.005,Z+.066,Z+.072,1,[.42,.05,.03]);
   // 可彎伸縮管與抽煙罩
   const k=new T.CatmullRomCurve3([V(h,y-.18,Z),V(h,y-.26,Z),V(h,y-.36,Z+.02),V(h,y-.5,Z+.085),V(h,y-.58,Z+.11),V(h,y-.63,Z+.11)]).getPoints(150);steel.tube(k,k.map((_,i)=>i%3==1?.0535:.0485),20,1,()=>[.75,.76,.77]);metal.tube([V(h,y-.185,Z),V(h,y-.205,Z)],[.057,.057],20);
   lathe(steel,h,y-.77,Z+.11,[[.115,0],[.113,.025],[.05,.09],[.05,.16],[.046,.16],[.046,.088],[.109,.024],[.111,0],[.115,0]],1,1,[1,1,1],32);lathe(inner,h,y-.685,Z+.11,[[0,0],[.05,0]],1,1,dk,20)}
  steel.tube([V(x,-.4,z),V(x,TURB.y-.02,z)],[.075,.075],24);for(const y of[.9,3.5])steel.tube([V(x,y,z),V(x,y+.05,z)],[.079,.079],24);
  for(const y of[.35,2.35,4.4,5.45]){metal.tube([V(x,y,z),V(x,y+.03,z)],[.081,.081],24);metal.box(x-.012,x+.012,y,y+.03,z+.075,-9.23,1);metal.box(x-.04,x+.04,y-.03,y+.06,-9.238,-9.23,1)}
  metal.tube([V(x,.06,z-.07),V(x,.05,z-.1)],[.009,.009],8);steel.tube([V(x,TURB.y-.06,z),V(x,TURB.y,z),V(x,TURB.y+.001,z)],[.1,.1,.001],24);col(x-.09,x+.09,-.3,2.6,z-.09,-9.23);
  // ---- 密室進氣：屋後靠廚房那端的鵝頸管，從工作檯下方低處送進來 ----
  gooseneck(-.95,-9.33,-.4,.55,.06,0,-1);metal.box(-.962,-.938,.3,.325,-9.27,-9.23,1);metal.tube([V(-.95,.3,-9.33),V(-.95,.325,-9.33)],[.065,.065],18);col(-1.02,-.88,-.3,.7,-9.56,-9.23);
  inner.box(-1.75,-1.45,BF+.22,BF+.44,SC.z0,SC.z0+.03,1,grey);for(let i=0;i<5;i++)inner.box(-1.72,-1.48,BF+.25+i*.034,BF+.262+i*.034,SC.z0+.03,SC.z0+.036,1,dk);
  // ---- 視聽室新風：屋後進氣，貼著密室天花板經過（不抽密室的空氣），穿牆接進收納室的吊隱機 ----
  gooseneck(-6.2,-9.33,-.65,.55,.06,0,-1);metal.box(-6.212,-6.188,.3,.325,-9.27,-9.23,1);metal.tube([V(-6.2,.3,-9.33),V(-6.2,.325,-9.33)],[.065,.065],18);col(-6.27,-6.13,-.6,.7,-9.56,-9.23);
  pipeRun(steel,[V(-6.2,-.61,-9.1),V(-6.2,-.61,-7.12),V(-6.2,-.46,-6.95),V(-6.2,-.46,-6.33)],.05,[1,1,1],.08);
  inner.box(-6.29,-6.11,-.69,-.53,-8.42,-8.16,1,grey);metal.box(-6.11,-6.1,-.63,-.59,-8.31,-8.27,1);inner.box(-6.1,-6.092,-.625,-.545,-8.297,-8.283,1,[.36,.03,.02]); // 濾網與風量調節風門
  for(const z of[-8.65,-7.5]){metal.box(-6.206,-6.194,-.56,-.3,z-.01,z+.01,1);metal.tube([V(-6.2,-.61,z-.01),V(-6.2,-.61,z+.01)],[.054,.054],18)}
  // ---- 一樓冷氣：廚房門上方，往客廳吹；管線穿牆後從廚房角落上屋頂 ----
  indoorUnit('x',-D+.3,-1.7,-.85,2.5);inner.box(-1.68,-1.54,2.46,2.7,-6.91,-D,1,pale);outdoorUnit(-2.15,2.9,-8.05);
  pipeRun(inner,[V(-1.61,2.88,-6.93),V(-1.61,3.14,-6.93),V(-1.45,3.14,-7.2),V(-1.45,3.14,-7.73)],.026,pale,.06);
  pipeRun(inner,[V(-1.56,2.49,-6.87),V(-.47,2.465,-6.87),V(-.47,-.15,-6.87)],.013,pale,.04);
  // ---- 二樓冷氣：露台窗旁的左牆；室外機在主機室屋頂 ----
  indoorUnit('z',-W+.3,-5.5,-4.65,5.72);outdoorUnit(-6.6,5.8,-8.35);
  pipeRun(inner,[V(-W+.05,5.86,-5.35),V(-W-.045,5.86,-5.35),V(-W-.045,5.9,-7.35),V(-5.86,5.9,-7.35),V(-5.86,5.98,-8.03)],.026,pale,.06);
  pipeRun(inner,[V(-W+.05,5.74,-5.45),V(-W-.03,5.735,-5.45),V(-W-.03,-.3,-5.45)],.013,pale,.04);for(const y of[1,2.6,4.2])metal.box(-W-.045,-W,y,y+.02,-5.47,-5.43,1);
  // ---- 視聽室冷氣：薄型吊隱機藏在樓梯下收納室的天花板下，機器底部離地約 2.34 公尺 ----
  {const a=-6.48,b=-5.78,za=-6.35,zb=-5.8,y0=-.56,y1=-.36,sil=[.33,.335,.33];
   inner.box(a,b,y0,y1,za,zb,1,grey);inner.box(a+.06,b-.06,y0-.004,y0,za+.06,zb-.06,1,[.36,.36,.345]);for(const x of[a+.03,b-.03])for(const z of[za+.05,zb-.05]){metal.tube([V(x,y1,z),V(x,BC,z)],[.006,.006],8);metal.box(x-.02,x+.02,y1,y1+.006,z-.02,z+.02,1)}
   // 排水泵：冷凝水先往上抽再排到屋外
   inner.box(b,b+.05,y0+.01,y0+.09,za+.04,za+.16,1,dk);
   // 出風：消音箱穿過隔牆，從收納室門上方的格柵往銀幕方向吹；葉片微微朝上，不直吹沙發
   inner.box(-6.44,-5.8,-.57,-.35,zb,-5.5,1,sil);
   {const g0=-6.44,g1=-5.8,h0=-.575,h1=-.345,Z=-5.4;metal.box(g0,g1,h0,h1,Z,Z+.004,1);for(const y of[h0,h1-.016])inner.box(g0,g1,y,y+.016,Z,Z+.018,1,grey);for(const x of[g0,g1-.016])inner.box(x,x+.016,h0,h1,Z,Z+.018,1,grey);
    for(let k=0;k<7;k++)inner.box(g0+.016,g1-.016,h0+.03+k*.027,h0+.041+k*.027,Z+.004,Z+.016,1,grey);for(const x of[-6.225,-6.01])inner.box(x-.004,x+.004,h0+.016,h1-.016,Z+.004,Z+.013,1,grey)}
   // 回風：空氣從樓梯踢面的百葉進收納室，再由機器側面的濾網口吸入，不需要回風管
   inner.box(b,b+.02,y0+.01,y1-.01,-6.16,-5.82,1,grey);metal.box(b+.02,b+.022,y0+.025,y1-.025,-6.145,-5.835,1);for(let i=0;i<6;i++)inner.box(b+.022,b+.028,y0+.03+i*.025,y0+.04+i*.025,-6.145,-5.835,1,grey);
   // 溫控面板
   inner.box(-5.612,-5.532,BF+1.28,BF+1.4,-5.4,-5.385,1,[.45,.45,.44]);inner.box(-5.602,-5.542,BF+1.335,BF+1.385,-5.385,-5.383,1,[.03,.07,.06]);
   // 冷媒管：穿牆進密室，沿天花板到收納室角落往上，接到廚房屋頂與一樓共用的室外機
   {const R=.02,X=-4.574,Z=-6.96;pipeRun(inner,[V(-5.95,-.42,-6.33),V(-5.95,-.42,Z),V(X,-.42,Z),V(X,2.7,Z),V(-3.54,2.7,Z),V(-3.54,3.17,Z),V(-1.75,3.17,Z),V(-1.75,3.17,-7.73)],R,pale,.05);
    for(const y of[.25,1.1,1.95])metal.box(-4.6,X+.024,y,y+.018,Z-.024,Z+.024,1);for(const x of[-5.5,-4.95])metal.box(x-.008,x+.008,-.445,SC.c,Z-.024,Z+.024,1);
    metal.tube([V(-3.54,3.0,Z),V(-3.54,3.1,Z),V(-3.54,3.101,Z)],[.045,.034,.02],16);for(const x of[-3.0,-2.3]){metal.box(x-.02,x+.02,2.9,3.15,Z-.008,Z+.008,1);metal.box(x-.06,x+.06,2.9,2.915,Z-.05,Z+.05,1)}}
   // 冷凝水另走：排水泵抽到左牆外，彎向砂礫地
   pipeRun(inner,[V(a,-.4,-6.02),V(-W-.05,-.4,-6.02),V(-W-.05,.15,-6.02),V(-W-.16,.15,-6.02),V(-W-.16,-.02,-6.02)],.012,pale,.03)}
}
// 通風球：弧形葉片繞著直管轉，風愈大轉得愈快
function hvacLive(scene){const g=new GB,n=18,m=9,c=[.8,.81,.82];
  for(let i=0;i<n;i++){let pr=null;for(let k=0;k<=m;k++){const t=k/m,y=.015+t*.25,r=.1+.06*sin(PI*min(1,t*1.02)),a=i/n*2*PI+t*.35,P=(q,o)=>{const A=a+o;return[cos(A)*q,y,sin(A)*q,cos(A-.6)]},row=[P(r,0),P(r*.97,.17),P(r*.84,.3)].map(([X,Y,Z],j)=>{const A=a+j*.15;return g.v(X,Y,Z,cos(A)*.95,t*.6-.3,sin(A)*.95,0,0,c[0],0,c[1],c[2])});if(pr)for(let j=0;j<2;j++)g.q(pr[j],row[j],row[j+1],pr[j+1]);pr=row}}
  lathe(g,0,0,0,[[0,.29],[.05,.285],[.1,.268],[.108,.255]],1,1,c,24);lathe(g,0,0,0,[[.1,0],[.112,.008],[.106,.02]],1,1,c,24);
  const o=new T.Mesh(g.geo(),patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.38,metalness:.55,side:T.DoubleSide}),{}));o.position.set(TURB.x,TURB.y,TURB.z);o.castShadow=true;scene.add(o);
  return{turb:o,tick(dt,env){if(!reduce)o.rotation.y+=min(14,.5+env.S.w.wind*.32)*dt}}}
