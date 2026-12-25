// ============ 遠景：台北盆地與 101 ============
function city(scene,U){
  const dir=V(-.925,0,-.381),gx=CAM.x+dir.x*1150,gz=CAM.z+dir.z*1150,Y=-42;
  seed(77);const list=[];const n=3600;
  for(let i=0;i<n;i++){const az=lerp(20,150,R())*PI/180,r=lerp(640,1750,R()**.8),x=CAM.x-sin(az)*r,z=CAM.z-cos(az)*r;if(base(x,z)>Y+5)continue;
    const near=exp(-(((x-gx)**2+(z-gz)**2)/(260*260))),h=lerp(5,15,R())*(1+near*rr(0,1.9))*(R()<.05?1.7:1),w=rr(7,17),d=rr(7,17);if(hypot(x-gx,z-gz)<34)continue;
    const g=rr(.52,.9),t=R();list.push([x,z,w,h,d,[g*(t<.3?1.05:1),g*(t<.3?1:1),g*(t<.3?.92:t>.8?1.1:1)]])}
  const b=new T.BoxGeometry(1,1,1);b.translate(0,.5,0);
  const m=new T.MeshLambertMaterial({color:0xffffff});
  m.onBeforeCompile=s=>{s.uniforms.uCity=U.uCity;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;varying vec3 vNO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvWP=q.xyz;vNO=normal;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uCity;varying vec3 vWP;varying vec3 vNO;').replace('#include <color_fragment>','#include <color_fragment>\nif(abs(vNO.y)<.5){float a=abs(vNO.x)>.5?vWP.z:vWP.x;float f=smoothstep(.35,.5,abs(fract(vWP.y/2.1)-.5))*.5+.5;float g=smoothstep(.25,.4,abs(fract(a/3.3)-.5));diffuseColor.rgb*=mix(1.,.58,f*g);diffuseColor.rgb*=.75+.25*smoothstep(-42.,-30.,vWP.y);\nif(uCity>.01){vec2 id=vec2(floor(a/3.3),floor(vWP.y/2.1));float h=fract(sin(dot(id,vec2(127.1,311.7)))*43758.5453);totalEmissiveRadiance+=uCity*step(.6,h)*(1.-g)*mix(vec3(1.,.62,.28),vec3(.85,.93,1.),step(.86,h))*(.5+2.2*fract(h*37.));}}')};
  const im=new T.InstancedMesh(b,m,list.length),M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),cc=new T.Color();
  list.forEach(([x,z,w,h,d,c],i)=>{e.set(0,.38+floor(R()*2)*.12,0);M.compose(V(x,Y-1,z),q.setFromEuler(e),V(w,h,d));im.setMatrixAt(i,M);im.setColorAt(i,cc.setRGB(...c))});im.frustumCulled=false;scene.add(im);
  // 台北 101（比例 0.33，外形依實際層級）
  const g=new GB,S=.331;const fr=(y0,y1,a0,a1,c0,c1=c0)=>{const r=[[a0,y0,c0],[a1,y1,c1]].map(([a,y,c])=>{const k=a*.72,p=[[a,-k],[a,k],[k,a],[-k,a],[-a,k],[-a,-k],[-k,-a],[k,-a]];return p.map(q=>[q[0]*S/2,y*S,q[1]*S/2,c])});
    for(let i=0;i<8;i++){const j=(i+1)%8,A=r[0][i],B=r[0][j],Cc=r[1][j],Dd=r[1][i],nx=A[0]+B[0],nz=A[2]+B[2],l=hypot(nx,nz),id=[A,B,Cc,Dd].map(p=>g.v(p[0],p[1],p[2],nx/l,.05,nz/l,0,p[1],p[3][0],0,p[3][1],p[3][2]));g.i.push(id[0],id[2],id[1],id[0],id[3],id[2])}
    const c=g.v(0,y1*S,0,0,1,0,0,0,c1[0]*.8,0,c1[1]*.8,c1[2]*.8),t=r[1].map(p=>g.v(p[0],p[1],p[2],0,1,0,0,0,c1[0]*.8,0,c1[1]*.8,c1[2]*.8));for(let i=0;i<8;i++)g.i.push(c,t[(i+1)%8],t[i])};
  const G=[.30,.47,.47],Gd=[.2,.33,.34],Lt=[.55,.66,.65];
  fr(-10,28,104,100,[.6,.62,.6]);fr(0,112,66,50,G);fr(112,118,46,46,Gd);
  let y=118;for(let i=0;i<8;i++){fr(y,y+31,46,56,Gd,G);fr(y+31,y+33.5,58,58,Lt);y+=34}
  fr(y,y+10,38,38,G);fr(y+10,y+26,30,34,Gd,G);fr(y+26,y+30,36,36,Lt);fr(y+30,y+48,22,22,G);fr(y+48,y+58,15,12,Lt);fr(y+58,508,6,1.2,[.7,.72,.72]);
  const mt=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});mt.onBeforeCompile=s=>{s.uniforms.uC101=U.uC101;s.uniforms.uCity=U.uCity;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vL;').replace('#include <begin_vertex>','#include <begin_vertex>\nvL=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uC101;uniform float uCity;varying vec3 vL;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=.86+.22*step(.5,fract(vL.y/1.39))*smoothstep(170.,140.,vL.y);\nfloat sg=fract((vL.y/.331-118.)/34.);totalEmissiveRadiance+=uC101*(smoothstep(.72,1.,sg)*step(39.,vL.y)*1.5+.10+step(128.,vL.y)*1.3)+uCity*vec3(1.,.8,.5)*step(.5,fract(vL.y/1.39))*.14;')};
  const t=new T.Mesh(g.geo(),mt);t.position.set(gx,Y,gz);t.rotation.y=.35;scene.add(t);
  // 南山廣場等高樓
  const tw=(ang,r,h,w,d,c,tp=.8)=>{const a=ang*PI/180,k=new T.CylinderGeometry(.5*tp*1.414,.5*1.414,1,4,1);k.rotateY(PI/4);k.translate(0,.5,0);const m2=m.clone();m2.onBeforeCompile=m.onBeforeCompile;m2.color.setRGB(...c);const e=new T.Mesh(k,m2);e.scale.set(w,h,d);e.rotation.y=.4;e.position.set(CAM.x-sin(a)*r,Y,CAM.z-cos(a)*r);scene.add(e)};
  tw(63.6,1190,92,20,16,[.42,.5,.56],.72);tw(61.2,1260,58,15,15,[.6,.62,.64]);tw(66.0,1300,50,17,14,[.7,.7,.68]);tw(69.6,1240,46,15,16,[.72,.7,.66]);tw(71.3,1330,55,15,15,[.55,.6,.64]);tw(74.5,1200,44,16,15,[.74,.73,.7]);tw(59.6,1340,52,14,16,[.68,.68,.68]);tw(78,1290,57,15,15,[.6,.63,.66]);
}
