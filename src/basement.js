// ============ 地下視聽室（主屋正下方）與二樓 AI 主機室（廁所正上方） ============
const BF=-2.9,BC=-.3,AVS={x:-3.42,y:BF+1.42,w:2.66,h:1.5};
function buildBasement(){
  seed(377);
  const dk=[.03,.032,.034],w1=[.95,.9,.82],felt=[.035,.045,.05],felt2=[.075,.05,.035];
  // 地坪與地毯
  conc.box(-W+.3,-.35,BF-.2,BF-.03,-D+.3,-REC-.3);
  for(let z=-D+.3,i=0;z<-REC-.31;z+=.16,i++){let x=-W+.3-rr(0,1.2);while(x<-.35){const L=rr(1.6,2.6),a=max(x,-W+.3),b=min(x+L-.003,-.35);if(b-a>.02){const c=rr(.5,.66);floorG.box(a,b,BF-.03,BF,z,min(z+.156,-REC-.3),1.5,[c,c*.94,c*.86],R(),R(),1)}x+=L}}
  surf(-W,0,-D,-REC,BF,'w');fabric.box(-5.0,-1.85,BF,BF+.014,-4.5,-1.75,1,[.10,.095,.085]);
  // 往下的樓梯（在原樓梯正下方）
  for(let i=0;i<14;i++){const x=-5.6+i*.26,y=-(i+1)*2.9/15;wood.box(x,x+.29,y-.05,y,-6.5,-5.5,1.5,[1,1,1],i*.17,0)}
  metal.tube([V(-5.55,.86,-6.46),V(-1.96,-2.0,-6.46)],[.02,.02],8);for(const t of[.05,.5,.95])metal.box(-5.55+3.59*t-.01,-5.55+3.59*t+.01,.80-2.86*t,.86-2.86*t,-6.53,-6.45,1);
  SURF.push({x0:-5.6,x1:-1.9,z0:-6.55,z1:-5.5,k:'w',f:x=>-clamp((x+5.6)/3.64)*2.9});
  rail(-5.55,-5.5,-2.5,-5.5,0);metal.box(-2.51,-2.49,0,.6,-6.5,-6.47,1);metal.box(-2.51,-2.49,.58,.6,-6.5,-5.5,1);
  // 樓梯隔牆、器材間門
  wall('x',-W+.3,-1.9,BF-.03,BC,-5.5,-5.4,[[-6.42,-5.68,BF,BF+2.02]]);
  // 樓梯下收納室：門往內推開靠左牆，深處隨樓梯變矮
  door('樓梯下收納室門',[-6.05,BF,-5.45],[-6.45,-5.65,BF,BF+2,-5.55,-5.45],[{swing:[-6.43,0,-5.52],a0:0,a1:90,open:[-6.5,-6.42,BF,BF+2,-6.27,-5.55],make(G){G('wood').box(0,.76,BF+.01,BF+2.0,-.0175,.0175,1.5,[.6,.55,.48],0,0,1);for(const s of[-1,1])G('metal').box(.59,.71,BF+1,BF+1.02,min(s*.0175,s*.06),max(s*.0175,s*.06),1)}}]);
  // 踢面板，擋住收納室與樓梯間的視線；倒數第二階開滿百葉，讓樓梯下的收納室當回風箱
  for(let i=0;i<14;i++){const x=-5.6+i*.26,y=-(i+1)*2.9/15,c=[.9,.9,.9],b=(a,d,z0,z1,e=.018)=>wood.box(x,x+e,a,d,z0,z1,1.5,c,i*.17,0);if(i<13){b(y-.01,y+.144,-6.5,-5.5);continue}
    b(y-.01,y+.012,-6.5,-5.5);b(y+.134,y+.144,-6.5,-5.5);b(y,y+.144,-6.5,-6.475);b(y,y+.144,-5.525,-5.5);metal.box(x-.006,x-.002,y,y+.14,-6.49,-5.51,1);for(let k=0;k<5;k++)b(y+.021+k*.0235,y+.029+k*.0235,-6.475,-5.525,.02)}
  wood.box(-1.965,-1.947,BF,-2.757,-6.5,-5.5,1.5,[.9,.9,.9]);
  for(let x=-4.1;x<-2.65;x+=.25)col(x,x+.25,BF,-(x+5.85)/3.64*2.9-.05,-6.55,-5.5);
  {const box=(x0,x1,y0,y1,z0,z1,c)=>{fabric.box(x0,x1,BF+y0,BF+y1,z0,z1,1,c);const z=(z0+z1)/2;inner.box(x0-.002,x1+.002,BF+y1,BF+y1+.002,z-.03,z+.03,1,[.34,.25,.14]);inner.box(x0-.002,x0,BF+y1-.1,BF+y1,z-.03,z+.03,1,[.34,.25,.14])};
   const kr=[.27,.17,.085],kd=[.22,.135,.065];box(-4.0,-3.5,.0,.38,-6.48,-6.02,kr);box(-3.97,-3.58,.382,.68,-6.45,-6.07,kd);box(-3.95,-3.5,0,.32,-5.96,-5.55,kd);box(-3.46,-3.05,0,.34,-6.4,-5.9,kr);
   // 後牆層板：備用線材與工具箱
   for(const y of[1.05,1.45]){wood.box(-5.15,-4.15,BF+y,BF+y+.028,-6.53,-6.31,1.5,w1);for(const x of[-5.0,-4.3])metal.box(x-.01,x+.01,BF+y-.012,BF+y,-6.53,-6.33,1)}col(-5.15,-4.15,BF+1.0,BF+1.75,-6.55,-6.36);
   inner.box(-5.08,-4.73,BF+1.078,BF+1.24,-6.51,-6.34,1,[.36,.03,.02]);metal.box(-4.98,-4.83,BF+1.275,BF+1.29,-6.435,-6.415,1);for(const x of[-4.98,-4.845])metal.box(x,x+.015,BF+1.24,BF+1.29,-6.435,-6.415,1);
   const coil=(x,y,z,c)=>{const p=[];for(let i=0;i<=96;i++){const a=i/24*2*PI;p.push(V(x+cos(a)*.085,y+.01+i*.00036,z+sin(a)*.085))}inner.tube(p,p.map(()=>.007),6,1,()=>c)};
   coil(-4.56,BF+1.078,-6.42,dk);coil(-4.32,BF+1.078,-6.42,[.3,.12,.02]);
   for(const[x,c]of[[-4.98,[.16,.17,.16]],[-4.65,[.05,.09,.1]],[-4.32,[.16,.17,.16]]])inner.box(x-.14,x+.14,BF+1.478,BF+1.64,-6.51,-6.33,1,c)}
  for(const x of[-6.45,-5.68])metal.box(x,x+.03,BF,BF+2.05,-5.4,-5.365,1);metal.box(-6.45,-5.65,BF+2.02,BF+2.05,-5.4,-5.365,1);
  // 高窗、捲簾盒
  frame('z',-4.3,-1.2,-1.1,-.4,-W+.15,3);inner.box(-6.55,-6.46,-.42,-.33,-4.4,-1.1,1,[.3,.3,.28]);fabric.box(-6.52,-6.512,-.56,-.42,-4.32,-1.18,1,[.16,.155,.14]);
  // 吸音板：前牆、右牆、左牆、隔牆
  for(let x=-6.45;x<-.5;x+=.5)if(x>-2.0||x<-5.3)fabric.box(x+.008,min(x+.492,-.4),BF+.15,BC-.15,-.84,-.8,1,felt);
  for(let i=0;i<5;i++)fabric.box(-.39,-.35,BF+(i==0||i==4?.15:1.25),BC-.15,-5.3+i*.88+.01,-5.3+i*.88+.87,1,i%2?felt2:felt);
  for(let i=1;i<5;i++)fabric.box(-6.55,-6.51,BF+.15,-1.24,-5.3+i*.88+.01,-5.3+i*.88+.87,1,i%2?felt2:felt); // 左牆高窗下，和右牆對稱
  for(let x=-5.5;x<-2;x+=.6)fabric.box(x+.008,x+.592,BF+.3,BC-.3,-5.4,-5.36,1,x>-3.8&&x<-3?felt2:felt);
  // 銀幕框、矮櫃、喇叭
  {const{x,y,w,h}=AVS;metal.box(x-w/2-.05,x+w/2+.05,y-h/2-.05,y+h/2+.05,-.84,-.8,1);
   wood.box(x-1.2,x+1.2,BF+.12,BF+.46,-1.2,-.82,1.5,[.55,.5,.44]);metal.box(x-1.15,x+1.15,BF,BF+.12,-1.15,-.85,1);for(const a of[-.4,.4])metal.box(x+a-.003,x+a+.003,BF+.12,BF+.46,-1.203,-1.199,1);
   metal.box(x-.33,x+.33,BF+.46,BF+.6,-1.12,-.86,1);inner.box(x+.55,x+.95,BF+.46,BF+.53,-1.14,-.86,1,dk);col(x-1.2,x+1.2,BF,BF+.6,-1.2,-.8);
   for(const s of[-1,1]){const c=x+s*1.72;wood.box(c-.14,c+.14,BF+.03,BF+1.12,-1.25,-.92,1,[.5,.45,.4],0,0,1);metal.box(c-.17,c+.17,BF,BF+.03,-1.28,-.89,1);
     for(const[hy,r]of[[.3,.095],[.55,.095],[.8,.06],[.97,.025]]){const g=[];for(const q of[[r,0],[r,.012],[r*.86,.012],[r*.86,.012,.07],[r*.74,.004,.07],[r*.72,.004,.04],[r*.3,.0015,.028],[r*.3,.0015,.085],[.001,.006,.1]])g.push(q);steelDisc(c,BF+hy,-1.25,g)}
     col(c-.17,c+.17,BF,BF+1.15,-1.28,-.89)}
   metal.box(-5.95,-5.5,BF+.02,BF+.46,-1.35,-.9,1);col(-5.95,-5.5,BF,BF+.5,-1.35,-.9)}
  // 沙發（面向屋前）、邊桌
  {const c=[.12,.075,.05],c2=[.135,.085,.057];fabric.box(-4.6,-2.25,BF+.08,BF+.3,-4.6,-3.68,1,c);fabric.box(-4.6,-2.25,BF+.3,BF+.86,-4.62,-4.4,1,c);
   for(const x of[-4.6,-2.43])fabric.box(x,x+.18,BF+.3,BF+.6,-4.6,-3.68,1,c);for(let i=0;i<3;i++){const a=-4.41+i*.66;fabric.box(a,a+.65,BF+.3,BF+.46,-4.38,-3.66,1,c2);fabric.box(a+.01,a+.64,BF+.46,BF+.84,-4.42,-4.24,1,c2)}
   fabric.box(-4.36,-3.98,BF+.46,BF+.8,-4.24,-4.12,1,[.3,.2,.07]);fabric.box(-2.95,-2.62,BF+.46,BF+.78,-4.24,-4.13,1,[.06,.1,.1]);col(-4.6,-2.25,BF,BF+.86,-4.62,-3.66);for(const x of[-4.085,-3.425,-2.765])seat(x,BF,-4,.46,PI,.75,true);
   wood.box(-3.85,-3.0,BF+.3,BF+.34,-3.1,-2.6,1.5,w1);for(const x of[-3.8,-3.08])for(const z of[-3.06,-2.67])metal.box(x,x+.025,BF,BF+.3,z,z+.025,1);col(-3.85,-3.0,BF,BF+.4,-3.1,-2.6);
   inner.box(-3.5,-3.45,BF+.34,BF+.355,-2.95,-2.78,1,dk);lathe(cer,-3.2,BF+.34,-2.85,[[0,0],[.035,0],[.04,.09],[.035,.09],[.03,.01],[0,.01]],1,1,[.33,.31,.26],18)}
  // 投影機
  metal.box(-3.43,-3.41,-.46,BC,-5.0,-4.98,1);inner.box(-3.62,-3.22,-.6,-.46,-5.15,-4.83,1,[.22,.22,.21]);lathe(cer,-3.42,-.53,-4.83,[[0,0]],1,1,dk,8);inner.box(-3.47,-3.37,-.575,-.485,-4.83,-4.81,1,dk);
  // 唱片櫃與唱盤
  {const x0=-.78,x1=-.39,z0=-4.05,z1=-2.35;for(const y of[0,.4,.8])wood.box(x0,x1,BF+y,BF+y+.03,z0,z1,1.5,w1);for(let i=0;i<=4;i++)wood.box(x0,x1,BF,BF+.83,z0+i*.4175,z0+i*.4175+.03,1.5,w1);
   for(let r=0;r<2;r++)for(let i=0;i<4;i++){let z=z0+i*.4175+.035;const e=z0+(i+1)*.4175-.02-R()*.1;while(z<e){const w=rr(.004,.009),c=[[.4,.38,.32],[.04,.045,.05],[.25,.05,.03],[.03,.09,.12],[.36,.24,.07],[.09,.12,.06]][floor(R()*6)];fabric.box(x0+.04,x1-.02,BF+r*.4+.03,BF+r*.4+.03+rr(.305,.315),z,z+w,1,c);z+=w+.0015}}
   wood.box(x0+.03,x1-.02,BF+.83,BF+.93,-3.6,-3.15,1.5,[.6,.5,.4]);lathe(metal,-.6,BF+.93,-3.4,[[0,.012],[.15,.012],[.15,0]].reverse(),1,1,dk,36);lathe(cer,-.6,BF+.943,-3.4,[[.05,0],[.05,.001],[0,.001]],1,1,[.4,.08,.03],20);metal.tube([V(-.45,BF+.97,-3.2),V(-.52,BF+.965,-3.33)],[.005,.004],6);col(x0,x1,BF,BF+.95,z0,z1)}
  // 除濕機：放在樓梯下收納室，離開聆聽空間；乾燥的空氣直接被冷氣機的回風帶走
  {const x=-5.05,z=-5.9;inner.box(x,x+.4,BF+.04,BF+.72,z,z+.35,1,[.4,.4,.38]);for(let i=0;i<9;i++)inner.box(x-.003,x+.002,BF+.42+i*.028,BF+.434+i*.028,z+.05,z+.3,1,dk);for(const a of[x+.03,x+.33])metal.box(a,a+.04,BF,BF+.04,z+.03,z+.32,1);col(x-.02,x+.42,BF,BF+.75,z-.02,-5.5)}

  // ======== 二樓 AI 主機室 ========
  const Z0=-9.23,Z1=-D,T1=5.6,ax=(...a)=>inner.box(...a);
  conc.box(-6.7,-4.6,2.7,F-.008,Z0,Z1);wall('z',Z0,Z1,2.9,T1,-6.7,-6.5,[]);wall('z',Z0,Z1,2.9,T1,-4.8,-4.6,[]);wall('x',-6.5,-4.8,2.9,T1,Z0,Z0+.2,[[-6.2,-5.1,F+1.6,F+2.15]]);cbox(-6.74,-4.52,T1,T1+.2,Z0-.06,Z1);
  surf(-6.5,-4.8,Z0+.2,Z1+.02,F,'c');for(let i=0;i<4;i++)for(let j=0;j<5;j++)inner.box(-6.5+i*.425+.002,-6.5+(i+1)*.425-.002,F-.02,F+.004,Z0+.2+j*.44+.002,Z0+.2+(j+1)*.44-.002,1,(i+j)%2?[.16,.165,.165]:[.18,.185,.185]);
  floorG.box(-6.45,-5.65,F-.03,F+.008,Z1,Z1+.3,1.5,[.9,.9,.9]);
  // 排熱百葉
  for(let i=0;i<8;i++)metal.box(-6.2,-5.1,F+1.62+i*.068,F+1.632+i*.068,Z0+.03,Z0+.12,1);for(const x of[-6.2,-5.13])metal.box(x,x+.03,F+1.6,F+2.15,Z0,Z0+.2,1);metal.box(-6.2,-5.1,F+2.12,F+2.15,Z0,Z0+.2,1);metal.box(-6.2,-5.1,F+1.6,F+1.63,Z0,Z0+.2,1);
  // 門框與推開的隔音拉門（收在右側牆內面）
  for(const x of[-6.45,-5.685])metal.box(x,x+.035,F,F+2.1,Z1+.08,Z1+.2,1);metal.box(-6.45,-5.65,F+2.065,F+2.1,Z1+.08,Z1+.2,1);
  metal.box(-6.48,-4.82,F+2.12,F+2.16,Z1-.06,Z1-.01,1);
  door('主機室拉門',[-6.05,F,Z1],[-6.45,-5.64,F,F+2.1,Z1-.06,Z1],[{d0:[-.82,0],d1:[0,0],make(G){G('inner').box(-5.63,-4.82,F+.02,F+2.12,Z1-.06,Z1-.015,1,[.11,.14,.125]);G('metal').box(-5.0+.1,-4.87,F+.95,F+1.2,Z1-.085,Z1-.06,1)}}]);
  // 主機櫃
  {const x0=-5.45,x1=-4.85,z0=-8.6,z1=-7.62;for(const x of[x0,x1-.03])for(const z of[z0,z1-.03])metal.box(x,x+.03,F,F+2,z,z+.03,1);metal.box(x0,x1,F+1.97,F+2,z0,z1,1);metal.box(x0,x1,F+.02,F+.06,z0,z1,1);metal.box(x0,x0+.008,F+.05,F+1.98,z0+.02,z1-.05,1);metal.box(x1-.008,x1,F+.05,F+1.98,z0+.02,z1-.05,1);inner.box(x0+.03,x1-.03,F+.06,F+1.96,z0+.05,z1-.02,1,[.02,.021,.022]);col(x0,x1,F,F+2,z0,z1);
   // 頂部線槽與線束
   for(const x of[-5.3,-5.02])metal.box(x,x+.015,F+2.22,F+2.26,Z0+.2,Z1,1);for(let z=Z0+.3;z<Z1-.1;z+=.24)metal.box(-5.3,-5.005,F+2.22,F+2.235,z,z+.015,1);
   for(let i=0;i<7;i++){const x=-5.26+i*.034,c=[[.03,.16,.3],[.3,.12,.02],[.03,.16,.3],[.25,.25,.24],[.03,.16,.3],[.04,.2,.09],[.03,.16,.3]][i];inner.tube([V(x,F+2.25,Z1-.04),V(x,F+2.25,-8.0-i*.03),V(x+.01,F+2.18,-8.05-i*.03),V(x+.01,F+1.98,-8.06-i*.03)],[.008,.008,.008,.008],6,1,()=>c)}}
  // 不斷電系統、滅火器
  ax(-6.46,-6.06,F+.03,F+.92,-8.95,-8.3,1,[.045,.048,.05]);for(let i=0;i<8;i++)ax(-6.4,-6.12,F+.12+i*.035,F+.135+i*.035,-8.3,-8.296,1,[.1,.105,.11]);col(-6.5,-6.03,F,F+.95,-9.03,-8.27);
  lathe(cer,-6.36,F,-8.05,[[0,0],[.065,0],[.065,.36],[.045,.42],[.02,.44],[.02,.48],[0,.48]],1,1,[.36,.015,.01],20);metal.box(-6.39,-6.3,F+.47,F+.5,-8.06,-8.04,1);
  // 冷氣室內機
  ax(-6.5,-6.28,F+1.95,F+2.23,-8.15,-7.25,1,[.42,.42,.41]);ax(-6.29,-6.275,F+1.965,F+1.99,-8.1,-7.3,1,dk);
  // 室外機放廚房屋頂，冷媒管跨過空隙
  outdoorUnit(-3.25,2.9,-8.05);
  inner.tube([V(-3.24,3.12,-7.9),V(-3.5,3.12,-7.9),V(-3.52,3.12,-7.9),V(-4.6,3.4,-7.9)],[.022,.022,.022,.022],10,1,()=>[.36,.36,.34]);
  // 通氣管加高到主機室屋頂以上
  inner.tube([V(-6.8,3.3,-9.0),V(-6.8,6.25,-9.0),V(-6.8,6.35,-9.06),V(-6.8,6.32,-9.16),V(-6.8,6.26,-9.17)],[.038,.038,.038,.038,.038],14,1,()=>[.13,.13,.122]);for(const y of[3.9,5.3])metal.box(-6.85,-6.7,y,y+.02,-9.045,-8.955,1)}
// 朝 −z 的喇叭單體（同心圓）
function steelDisc(x,y,z,pf){let prev=null;const n=28;for(const[r,d,c=.022]of pf){const row=[];for(let k=0;k<=n;k++){const t=k/n*2*PI;row.push(cer.v(x+cos(t)*r,y+sin(t)*r,z-d,cos(t)*.3,sin(t)*.3,-1,0,0,c,0,c*1.03,c*1.1))}if(prev)for(let k=0;k<n;k++){cer.i.push(prev[k],row[k],prev[k+1],row[k],row[k+1],prev[k+1]);cer.i.push(prev[k],prev[k+1],row[k],row[k],prev[k+1],row[k+1])}prev=row}}
function basementLive(scene){
  const glow=(r,g,b)=>new T.MeshBasicMaterial({color:new T.Color(r,g,b)}),add=(geo,m,x,y,z,ry=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.y=ry;scene.add(o);return o};
  const lm=glow(2.0,1.55,1.0);for(const[x,z]of[[-5.4,-4.9],[-1.4,-4.9],[-1.4,-2.2],[-1.2,-6.0],[-5.71,-5.63]])add(new T.CylinderGeometry(.05,.05,.012,20),lm,x,BC-.005,z);
  add(new T.CylinderGeometry(.13,.13,.035,32),glow(2.1,2.2,2.3),-5.65,5.585,-7.3);
  // 踢腳燈條
  add(new T.BoxGeometry(3.4,.012,.012),glow(1.5,.95,.45),-3.75,BF+.1,-5.352);add(new T.BoxGeometry(.012,.012,4.2),glow(1.5,.95,.45),-.385,BF+.1,-3.1);
  const V0='varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',H='float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}';
  // 銀幕：程式產生的月夜山湖，緩慢平移
  add(new T.PlaneGeometry(AVS.w,AVS.h),new T.ShaderMaterial({uniforms:{uT:U.uT,n:U.uN},vertexShader:V0,fragmentShader:`uniform float uT;uniform sampler2D n;varying vec2 v;${H}
float R(float x,float s){return texture2D(n,vec2(x*.13*s+s*.37,s*.21)).r*.7+texture2D(n,vec2(x*.5*s,s*.53)).g*.3;}
vec3 S(vec2 p){float t=uT*.012;vec3 c=mix(vec3(.85,.42,.22),vec3(.05,.10,.24),smoothstep(.36,.95,p.y));vec2 q=p-vec2(.68,.70);q.x*=1.77;float d=length(q);c+=vec3(1.,.9,.7)*smoothstep(.052,.046,d)+vec3(.5,.36,.22)*exp(-d*7.);
 c=mix(c,c*1.25+.05,smoothstep(.5,.8,texture2D(n,vec2(p.x*.5+t*.5,p.y*1.6)).g)*.5);
 for(int i=0;i<4;i++){float k=float(i),y=.60-k*.055+(R(p.x+t*(1.+k),1.+k*.7)-.5)*(.30-k*.03);c=mix(c,mix(vec3(.42,.27,.25),vec3(.018,.035,.045),k/3.),smoothstep(y+.003,y-.003,p.y));}return c;}
void main(){vec2 p=v;float b=step(.115,p.y)*step(p.y,.885);p.y=(p.y-.115)/.77;vec3 c;if(p.y>.33)c=S(p);else{float w=.33-p.y;p.x+=(texture2D(n,vec2(p.x*.6,w*7.+uT*.03)).r-.5)*.05*(.3+w*3.);c=S(vec2(p.x,.33+w*1.15))*vec3(.55,.62,.7);}gl_FragColor=vec4(c*b*1.25+.006,1.);}`}),AVS.x,AVS.y,-.846,PI);
  // 主機櫃面板：伺服器與閃爍燈號（風扇每台 4×2 顆，1.29 是單格的實際高寬比，讓風扇維持正圓）
  add(new T.PlaneGeometry(.53,1.88),new T.ShaderMaterial({uniforms:{uT:U.uT},vertexShader:V0,fragmentShader:`uniform float uT;varying vec2 v;${H}
void main(){float N=22.,y=v.y*N,u=floor(y),f=fract(y),x=v.x;vec3 c=vec3(.018,.019,.021);bool gpu=(u>=5.&&u<9.)||(u>=10.&&u<14.);
 if(gpu){float a=u<9.?5.:10.,g=(y-a)/4.;c=vec3(.035,.037,.04);vec2 k=floor(vec2(x*4.,g*2.)),q=vec2(fract(x*4.)-.5,(fract(g*2.)-.5)*1.29);float r=length(q);float an=atan(q.y,q.x)+uT*9.*(1.+.1*k.x+.05*k.y);c=mix(c,vec3(.007)+.025*step(.3,fract(an*1.114)),step(r,.42));c+=vec3(.05,.42,.95)*smoothstep(.035,.0,abs(r-.44))*(.65+.35*sin(uT*1.6+k.x+k.y*2.+a));c*=smoothstep(0.,.03,g)*smoothstep(1.,.97,g);c+=vec3(.2,1.,.4)*step(abs(x-.03),.009)*step(abs(g-.9),.03);}
 else if(u!=4.&&u!=9.&&u!=14.){float m=step(.08,f)*step(f,.94);c=mix(vec3(.004),vec3(.045,.047,.05),m);float vx=x*16.;if(x>.2&&x<.8)c*=.35+.65*step(.18,fract(vx));
  if(u>=15.&&u<17.){float p=step(.25,f)*step(f,.7)*step(.2,fract(x*24.));c=mix(c,vec3(.006),p*step(.1,x)*step(x,.9));vec2 l=vec2(floor(x*24.),u);c+=vec3(.15,1.,.3)*step(.74,f)*step(f,.86)*step(.35,fract(x*24.))*step(fract(x*24.),.6)*step(.1,x)*step(x,.9)*step(.42,h(l+floor(uT*(3.+5.*h(l)))));}
  else{for(int i=0;i<4;i++){vec2 q=vec2((x-.84-float(i)*.035)*.53/.0055,(f-.5)*.0855/.0055);float on=step(.35,h(vec2(float(i)+u*7.,floor(uT*(1.5+4.*h(vec2(u,float(i))))))));c+=(i==0?vec3(1.,.5,.08):i==1?vec3(.1,.6,1.):vec3(.15,1.,.35))*step(dot(q,q),1.)*(.15+1.4*on);}}}
 gl_FragColor=vec4(c*1.2,1.);}`}),-5.15,F+1.01,-7.612);
  add(new T.PlaneGeometry(.16,.09),glow(.12,.7,.9),-6.26,F+.72,-8.297);add(new T.PlaneGeometry(.1,.02),glow(.1,.9,.35),-6.274,F+2.17,-7.4,PI/2)}
