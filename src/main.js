// ============ 主程式 ============
const $=s=>document.querySelector(s),tick=()=>new Promise(r=>setTimeout(r,0));
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
let touch=matchMedia('(pointer:coarse)').matches,picked=false,run=false;try{const m=localStorage.getItem('walk-mode');if(m){touch=m=='touch';picked=true}}catch(e){}
const setRun=v=>{run=v;$('#run').setAttribute('aria-pressed',v)},menu=v=>{$('#hud').classList.toggle('open',v);$('#menu').setAttribute('aria-expanded',v);$('#menu').textContent=v?'關閉選單':'選單'};
const setMode=(t,save)=>{touch=t;if(save){picked=true;try{localStorage.setItem('walk-mode',t?'touch':'desk')}catch(e){}}document.body.classList.toggle('touch',t);$('#mk').setAttribute('aria-pressed',!t);$('#mt').setAttribute('aria-pressed',t);$('#ctl').textContent='操作：'+(t?'手機':'電腦');$('#hud').classList.remove('off');menu(false);setRun(false);if(t&&document.pointerLockElement)document.exitPointerLock()};
setMode(touch);$('#mk').onclick=()=>setMode(false,1);$('#mt').onclick=()=>setMode(true,1);$('#ctl').onclick=()=>setMode(!touch,1);$('#menu').onclick=()=>menu(!$('#hud').classList.contains('open'));$('#run').onclick=()=>setRun(!run);
addEventListener('pointerdown',e=>{if(e.pointerType=='touch'&&!touch&&!picked)setMode(true)},true);addEventListener('contextmenu',e=>{if(touch)e.preventDefault()});
if(document.fullscreenEnabled){const f=$('#full');f.hidden=false;f.onclick=()=>{const r=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();r?.catch?.(()=>{});menu(false)};document.addEventListener('fullscreenchange',()=>f.textContent=document.fullscreenElement?'離開全螢幕':'全螢幕')}
const prog=(p,t)=>{$('#bar i').style.width=p+'%';$('#stat').textContent=t};
async function boot(){
  let gl;try{gl=new T.WebGLRenderer({canvas:$('#view'),antialias:false,powerPreference:'high-performance'})}catch(e){prog(0,'這個瀏覽器無法啟用 WebGL，請改用較新的 Chrome、Edge 或 Firefox，並開啟硬體加速。');return}
  prog(4,'解開掃描素材');await tick();
  // ---- 素材包 ----
  const bin=(()=>{const s=atob($('#pack').textContent.trim()),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);$('#pack').remove();return b})(),MF=JSON.parse($('#manifest').textContent);
  const X={};let done=0;const names=Object.keys(MF.files).filter(k=>k!='geo');
  await Promise.all(names.map(async k=>{const[o,l]=MF.files[k],im=await createImageBitmap(new Blob([bin.subarray(o,o+l)],{type:'image/webp'}),{premultiplyAlpha:'none',colorSpaceConversion:'none',imageOrientation:'flipY'});
    const t=new T.Texture(im);t.flipY=false;t.premultiplyAlpha=false;t.colorSpace=k.endsWith('_n')||k=='sky'?T.NoColorSpace:T.SRGBColorSpace;t.wrapS=t.wrapT=/atlas/.test(k)?T.ClampToEdgeWrapping:T.RepeatWrapping;t.anisotropy=/atlas|sky/.test(k)?4:8;t.needsUpdate=true;X[k]=t;prog(5+30*++done/names.length,'載入葉片、樹皮與混凝土掃描')}));
  // 掃描模型
  const G={};for(const k in MF.geo){const m=MF.geo[k];let o=MF.files.geo[0]+m.o;const al=n=>n+(-n&3),b=bin.buffer;
    const take=(A,n)=>{const s=bin.slice(o,o+n*A.BYTES_PER_ELEMENT);o+=al(n*A.BYTES_PER_ELEMENT);return new A(s.buffer)};
    const pq=take(Uint16Array,m.v*3),uq=take(Uint16Array,m.v*2),nq=take(Int8Array,m.v*3),ix=take(m.w==2?Uint16Array:Uint32Array,m.i),p=new Float32Array(m.v*3),u=new Float32Array(m.v*2),n=new Float32Array(m.v*3),c=new Float32Array(m.v*3),w=new Float32Array(m.v),pl=!/^r\d|^pot|table|chair|aloP/.test(k);
    for(let i=0;i<m.v;i++){for(let a=0;a<3;a++){p[i*3+a]=m.lo[a]+pq[i*3+a]/65535*(m.hi[a]-m.lo[a]);n[i*3+a]=nq[i*3+a]/127}for(let a=0;a<2;a++)u[i*2+a]=m.ul[a]+uq[i*2+a]/65535*(m.uh[a]-m.ul[a]);u[i*2+1]=1-u[i*2+1];
      const h=(p[i*3+1]-m.lo[1])/(m.hi[1]-m.lo[1]),q=pl?lerp(.45,1.08,ss(0,.8,h)):1;c[i*3]=c[i*3+1]=c[i*3+2]=q;w[i]=pl?h*.6:0;if(pl&&n[i*3+1]<0&&k!='pacB'){n[i*3]*=-1;n[i*3+1]*=-1;n[i*3+2]*=-1}}
    const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,3));g.setAttribute('uv',new T.BufferAttribute(u,2));g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('aW',new T.BufferAttribute(w,1));g.setIndex(new T.BufferAttribute(ix,1));G[k]=g}
  C=MF.cells;for(const k in C){const c=C[k];C[k]=[c[0]+.0006,c[1]+.0012,c[2]-.0012,c[3]-.0024]}
  // ---- 場景、天光 ----
  prog(38,'架設天空與日光');await tick();
  const scene=new T.Scene,cam=new T.PerspectiveCamera(CAM.fov,1,.07,3600);cam.rotation.order='YXZ';
  const probes=[],env=skyLive(gl,scene,X,()=>probes),sky=env.sky;
  U.uN.value=noiseTex();const M=makeMats(X);
  // ---- 地形與房屋 ----
  prog(44,'堆出山坡與步道');await tick();scene.add(groundMesh(M));
  prog(52,'澆置清水模');await tick();buildHouse();buildAnnex();buildStorage();buildBasement();buildSecret();buildHvac();deskGeo();
  for(const[g,m,cs]of[[conc,M.conc,1],[metal,M.metal,1],[plank,M.plank,1],[floorG,M.floor,0],[inner,M.inner,0],[wood,M.wood,0],[fabric,M.fabric,0]]){const o=new T.Mesh(g.geo(),m);o.castShadow=!!cs;o.receiveShadow=true;scene.add(o)}
  const desk=deskLive(scene,M),annex=annexLive(scene,M,gl);const bamM=storageLive(scene);basementLive(scene);prog(58,'種下樹蕨、山蘇、竹叢與闊葉林');await tick();plantAll(scene,M,G);
  prog(84,'搭起遠方的台北盆地');await tick();city(scene,U);
  // ---- 玻璃：以現場擷取的環境做反射 ----
  const cRT=new T.WebGLCubeRenderTarget(512,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),cc=new T.CubeCamera(.3,3400,cRT);cc.position.set(-6.2,2.9,3.4);scene.add(cc);
  const glM=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{e:{value:cRT.texture},uIn:U.uIn},blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,vertexShader:'varying vec3 p,n;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:'uniform samplerCube e;uniform float uIn;varying vec3 p,n;void main(){vec3 v=normalize(p-cameraPosition),N=normalize(n);if(dot(v,N)>0.)N=-N;float f=.055+.945*pow(1.-abs(dot(v,N)),5.);vec3 r=reflect(v,N);r.xy+=vec2(sin(p.y*2.3+p.x),cos(p.x*1.7))*.004;f=min(1.,f*1.7)*mix(1.,.3,uIn);vec3 c=textureCube(e,vec3(-r.x,r.yz)).rgb;gl_FragColor=vec4(min(c,vec3(3.))*f,.05+f*.75);}'});
  const glO=new T.Mesh(glass.geo(),glM);glO.renderOrder=950;scene.add(glO);
  // ---- 後製 ----
  const quad=new T.Mesh(new T.PlaneGeometry(2,2)),qc=new T.OrthographicCamera(-1,1,1,-1,0,1),qs=new T.Scene;quad.frustumCulled=false;qs.add(quad);
  const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',sm=(u,f,d={})=>new T.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:f,depthTest:false,depthWrite:false,defines:d,toneMapped:false});
  const u1=v=>({value:v}),NF='float lz(float d){float z=d*2.-1.;return 2.*N*F/(F+N-z*(F-N));}';
  const aoM=sm({d:u1(),px:u1(new T.Vector2),k:u1(1)},`varying vec2 v;uniform sampler2D d;uniform vec2 px;uniform float k;${NF}
void main(){float z=lz(texture2D(d,v).x);if(z>160.){gl_FragColor=vec4(1.);return;}float an=6.283*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float o=0.,w=0.;
 for(int j=0;j<2;j++){float Rw=j==0?.22:.85+z*.02;float rp=clamp(k*Rw/z,2.,j==0?26.:85.);
 for(int i=0;i<5;i++){float a=an+float(i)*.6283+float(j)*.35;float r=rp*(.35+.65*fract(float(i)*.618+an));vec2 t=vec2(cos(a),sin(a))*r*px;float za=lz(texture2D(d,v+t).x),zb=lz(texture2D(d,v-t).x);
  float ia=1./za,ib=1./zb;float ra=smoothstep(3.,1.,(z-za)/Rw),rb=smoothstep(3.,1.,(z-zb)/Rw);ia=mix(1./z,ia,ra);ib=mix(1./z,ib,rb);float m=2./(ia+ib);o+=clamp((z-m)/Rw*1.9-.015,0.,1.);w+=1.;}}
 float a=1.-o/w*1.25;gl_FragColor=vec4(vec3(mix(clamp(a,0.,1.),1.,smoothstep(60.,160.,z))),1.);}`,{N:'.07',F:'3600.'});
  const brM=sm({c:u1(),px:u1(new T.Vector2)},`varying vec2 v;uniform sampler2D c;uniform vec2 px;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++)for(int j=0;j<4;j++)s+=min(texture2D(c,v+(vec2(i,j)-1.5)*px*2.).rgb,vec3(4.));s/=16.;gl_FragColor=vec4(s,1.);}`);
  const blM=sm({c:u1(),px:u1(new T.Vector2)},`varying vec2 v;uniform sampler2D c;uniform vec2 px;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-7;i<=7;i++){float g=exp(-float(i*i)/22.);s+=texture2D(c,v+float(i)*px).rgb*g;w+=g;}gl_FragColor=vec4(s/w,1.);}`);
  const coM=sm({c:u1(),a:u1(),b:u1(),d:u1(),px:u1(new T.Vector2),ap:u1(new T.Vector2),ao:u1(1),t:U.uT,ex:u1(.93),rd:u1(0)},`varying vec2 v;uniform sampler2D c,a,b,d;uniform vec2 px,ap;uniform float ao,t,ex,rd;${NF}
vec3 tm(vec3 x){x*=.62;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 k=texture2D(c,v).rgb;
 if(ao>.5){float z=lz(texture2D(d,v).x),s=0.,w=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec2 q=v+(vec2(i,j)-1.5)*ap;float zz=lz(texture2D(d,q).x);float g=.02+exp(-abs(zz-z)/(z*.02+.03));s+=texture2D(a,q).r*g;w+=g;}float o=s/w;k*=mix(vec3(o),pow(vec3(o),vec3(.82,.9,1.)),.6);}
 vec3 bl=texture2D(b,v).rgb;k=mix(k,bl,.055)+max(bl-1.1,0.)*.05;k=mix(k,bl,rd);k*=ex*(1.-.62*rd);
 k=tm(k);float l=dot(k,vec3(.3,.6,.1));k=mix(vec3(l),k,.86);k=pow(k,vec3(.4545));
 k=mix(k,k*k*(3.-2.*k),.46);k+=vec3(-.006,.0,.010)*(1.-l);k*=vec3(1.008,1.,.99);
 vec2 q=v-.5;k*=1.-dot(q,q)*.42;float n=fract(sin(dot(gl_FragCoord.xy+fract(t)*61.,vec2(12.9898,78.233)))*43758.5453)-.5;k+=n*.014;gl_FragColor=vec4(k,1.);}`,{N:'.07',F:'3600.'});
  const auto={on:true};let warm=0,acc=0,cnt=0;let rt,aoT,b1,b2,slow=/Intel|UHD|Iris|Adreno|Mali|PowerVR|Swift/i.test((()=>{const g=gl.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):''})()),ratio=min(devicePixelRatio||1,1.5,sqrt((slow?.8e6:2.6e6)/(innerWidth*innerHeight))),Q={ao:1,sm:4};const hf={type:T.HalfFloatType,depthBuffer:false};
  const paper=()=>plans?.busy?max(ratio,min(devicePixelRatio||1,2)):ratio;let plans=null;
  function size(){const w=innerWidth,h=innerHeight;gl.setPixelRatio(paper());gl.setSize(w,h,false);const pw=max(2,floor(w*ratio)),ph=max(2,floor(h*ratio));for(const r of[rt,aoT,b1,b2])r?.dispose();rt?.depthTexture?.dispose();
    rt=new T.WebGLRenderTarget(pw,ph,{type:T.HalfFloatType,samples:Q.sm,depthTexture:new T.DepthTexture(pw,ph,T.UnsignedIntType)});aoT=new T.WebGLRenderTarget(pw>>1,ph>>1,{depthBuffer:false});b1=new T.WebGLRenderTarget(pw>>3,ph>>3,hf);b2=new T.WebGLRenderTarget(pw>>3,ph>>3,hf);
    cam.aspect=w/h;cam.fov=w/h<1?74:CAM.fov;cam.updateProjectionMatrix()}
  const pass=(m,t)=>{quad.material=m;gl.setRenderTarget(t);gl.render(qs,qc)};
  function draw(){
    sky.position.copy(cam.position);gl.setRenderTarget(rt);gl.render(scene,cam);const w=rt.width,h=rt.height;
    if(Q.ao){aoM.uniforms.d.value=rt.depthTexture;aoM.uniforms.px.value.set(1/w,1/h);aoM.uniforms.k.value=h*.5/Math.tan(cam.fov*PI/360);pass(aoM,aoT)}
    brM.uniforms.c.value=rt.texture;brM.uniforms.px.value.set(1/w,1/h);pass(brM,b1);blM.uniforms.c.value=b1.texture;blM.uniforms.px.value.set(1/b1.width,0);pass(blM,b2);blM.uniforms.c.value=b2.texture;blM.uniforms.px.value.set(0,1/b1.height);pass(blM,b1);
    const q=coM.uniforms;q.c.value=rt.texture;q.a.value=aoT.texture;q.b.value=b1.texture;q.d.value=rt.depthTexture;q.ap.value.set(2/w,2/h);q.ao.value=Q.ao;q.rd.value=plans?.busy?plans.S.dim:0;pass(coM,null);plans?.draw()}
  size();addEventListener('resize',size);
  // ---- 玩家 ----
  const EYE=1.65,P={x:CAM.x,z:CAM.z,y:CAM.y-EYE,yaw:CAM.yaw,pitch:CAM.pitch,dh:0,vx:0,vz:0,bob:0};let gk='g';
  function ground(x,z,y){let b=-99,k='';const inH=x>-W&&x<0&&z>-D&&z<-REC;if(!inH){const t=TH(x,z);if(t<=y+.7){b=t;k=''}}
    for(const s of SURF)if(x>s.x0&&x<s.x1&&z>s.z0&&z<s.z1){const h=s.f?s.f(x):s.y;if(h<=y+.5&&h>b){b=h;k=s.k}}return[b,k]}
  const PR=.24;
  function hit(x,z,y){for(const c of COL)if(c[3]>y+.35&&c[2]<y+1.7&&x>c[0]-PR&&x<c[1]+PR&&z>c[4]-PR&&z<c[5]+PR)return c}
  function resolve(x,z){for(let n=0;n<4;n++){const c=hit(x,z,P.y);if(!c)break;const a=[x-(c[0]-PR),(c[1]+PR)-x,z-(c[4]-PR),(c[5]+PR)-z],m=min(...a);if(m==a[0])x=c[0]-PR-1e-4;else if(m==a[1])x=c[1]+PR+1e-4;else if(m==a[2])z=c[4]-PR-1e-4;else z=c[5]+PR+1e-4}return[x,z]}
  const LIM=.28;
  function walkable(x,z){const[g,k]=ground(x,z,P.y);if(g<-90)return 0;return k?1:pd(x,z)[0]<=LIM+1e-3&&g>P.y-.9}
  // 機器人的碰撞：只擋「越走越近」的方向，切線方向可以沿著它滑開。兩側都沒路時（例如收納室門口）頂著它約 0.8 秒就放行，不會把人關住
  const BOT=.5,bot={x:0,z:0,on:false,free:false,hold:0,touch:false};
  function track(){const s=robot.S.s;[bot.x,bot.z]=robot.xz(s);bot.on=!fly&&abs(P.y-robot.lev(s))<1.5;if(!bot.on||hypot(P.x-bot.x,P.z-bot.z)>BOT+.04){bot.free=false;if(!bot.touch)bot.hold=0}}
  function dodge(x,z){if(!bot.on||bot.free)return[x,z];const a=P.x-bot.x,b=P.z-bot.z,d0=hypot(a,b),d=hypot(x-bot.x,z-bot.z);if(d>=BOT||d>=d0)return[x,z];bot.touch=true;
    const r=min(d0,BOT)+1e-4;return d<.02?[P.x,P.z]:[bot.x+(x-bot.x)/d*r,bot.z+(z-bot.z)/d*r]}
  // 每一幀：機器人靠過來時把人輕輕推開；推不動（背後是牆）就維持原位，讓它通過
  function nudge(dt){track();if(!bot.on)return;const a=P.x-bot.x,b=P.z-bot.z,d=hypot(a,b);
    if(bot.touch){const h=atan2(b,a),open=k=>[.4,.8,1.2,1.57].every(q=>{const x=bot.x+cos(h+q*k)*(BOT+.01),z=bot.z+sin(h+q*k)*(BOT+.01);return!hit(x,z,P.y)&&walkable(x,z)});bot.hold+=dt;if(bot.hold>(open(1)||open(-1)?4:.8)){bot.free=true;bot.hold=0}}else bot.hold=max(0,bot.hold-dt*2);
    bot.touch=false;if(bot.free||d>=BOT)return;const m=min(BOT-d,dt*1.4),y=robot.yawAt(robot.S.s);if(d>.02)move(a/d*m,b/d*m);else move(cos(y)*m,-sin(y)*m)}
  function move(dx,dz){const n=max(1,Math.ceil(hypot(dx,dz)/.08));for(let i=0;i<n;i++){let x=P.x+dx/n,z=P.z+dz/n;[x,z]=dodge(...resolve(x,z));if(x==P.x&&z==P.z)return;[x,z]=resolve(x,z);
      if(!walkable(x,z)){const p=pd(x,z),d=p[0]-LIM;let ok=0;if(d<.3){const l=hypot(p[4]-x,p[5]-z)||1;let a=x+(p[4]-x)/l*d,b=z+(p[5]-z)/l*d;[a,b]=resolve(a,b);if(walkable(a,b)){x=a;z=b;ok=1}}
        if(!ok){if(walkable(x,P.z)&&!hit(x,P.z,P.y))z=P.z;else if(walkable(P.x,z)&&!hit(P.x,z,P.y))x=P.x;else return}}
      if(hit(x,z,P.y))return;if(bot.on&&!bot.free){const d=hypot(x-bot.x,z-bot.z);if(d<BOT-1e-3&&d<hypot(P.x-bot.x,P.z-bot.z)-1e-6){bot.touch=true;return}}P.x=x;P.z=z;const[g,k]=ground(x,z,P.y);if(g>-90){P.y+=clamp(g-P.y,-.05,.05);gk=k||(pd(x,z)[3]>.5?'g':'d')}}}
  const robot=robotLive(scene,ground),doors=doorsLive(scene,M,glM,bamM,gl),secret=secretLive(scene,desk,sky,gl,M),hvac=hvacLive(scene);plans=plansLive(scene,cam,gl);
  const VIEWS=[['照片視角',CAM.x,CAM.z,CAM.y-EYE,CAM.yaw,CAM.pitch],['門前棧板',-.2,2.0,0,.28,.10],['一樓客廳',-1.75,-3.5,0,.95,-.04],['二樓陽台',-8.65,-.55,F,1.22,-.03],['屋下小徑',-11.0,1.0,-1.8,-.95,.20],['屋後山徑',1.35,-6.6,.2,2.95,.12],['二樓書桌',-2.6,-1.86,F,PI,-.56],['廚房',-.95,-7.02,0,.82,-.2],['廁所',-6.2,-7.02,0,-1.02,-.36],['視聽室',-1.75,-5.05,BF,PI-.5,-.1],['AI 主機室',-6.3,-7.0,F,-.62,-.2],['收納室',-3.9,-10.86,0,PI+.07,-.2]];
  // ---- 坐下：朝椅子走近就自動坐下；放開方向後再按一次任意方向就起身。離開夠遠之前，同一張椅子不會再次觸發 ----
  let sit=null,mo=null,idle=false,from=[0,0],tip=0;
  function glide(x,z,dh,yaw,pitch,t){let w=(yaw-P.yaw)%(2*PI);if(w>PI)w-=2*PI;if(w<-PI)w+=2*PI;mo={x0:P.x,z0:P.z,h0:P.dh,x,z,dh,w,p:pitch-P.pitch,t:0,T:reduce?1e-3:t,e:0}}
  function gliding(dt){const m=mo;m.t+=dt;const e=ss(0,1,m.t/m.T),d=e-m.e;m.e=e;P.x=lerp(m.x0,m.x,e);P.z=lerp(m.z0,m.z,e);P.dh=lerp(m.h0,m.dh,e);P.yaw+=m.w*d;P.pitch=clamp(P.pitch+m.p*d,-1.45,1.45);if(m.t>=m.T)mo=null}
  function sitDown(s){sit=s;idle=false;from=[P.x,P.z];P.vx=P.vz=P.bob=0;for(const o of SEAT)o.armed=false;glide(s.x,s.z,EYE-s.h-.72,s.yaw,-.04,.9);
    $('#sit').textContent=touch?'已坐下，推搖桿就會起身':'已坐下，按任意方向鍵就會起身';document.body.classList.add('sit');clearTimeout(tip);tip=setTimeout(()=>document.body.classList.remove('sit'),4000)}
  // 起身：從想走的方向開始找站得住的位置，找不到就回到坐下前的地方
  function standUp(dx,dz){const s=sit,h=atan2(dz,dx);let to=from;
    find:for(const q of[0,.35,-.35,.7,-.7,1.05,-1.05,1.4,-1.4])for(const r of[.6,.75]){const c=cos(h+q),n=sin(h+q),x=s.x+c*r,z=s.z+n*r;if(s.front&&-sin(s.yaw)*c-cos(s.yaw)*n<.3)continue;
      let ok=walkable(x,z)&&abs(ground(x,z,P.y)[0]-P.y)<.3;for(let k=s.front?r:.1;ok&&k<=r+1e-6;k+=.1)ok=!hit(s.x+c*k,s.z+n*k,P.y);if(ok&&!hit(x,z,P.y)){to=[x,z];break find}}
    unsit();P.dh=EYE-s.h-.72;glide(to[0],to[1],0,P.yaw,P.pitch,.5)}
  function unsit(){sit=mo=null;P.dh=0;for(const o of SEAT)o.armed=false;clearTimeout(tip);document.body.classList.remove('sit')}
  function findSeat(){const v=hypot(P.vx,P.vz);let b=null,bd=9;for(const s of SEAT){const x=s.x-P.x,z=s.z-P.z,d=hypot(x,z);if(abs(P.y-s.y)>.4||d>s.r+.25){s.armed=true;continue}
      if(!s.armed||d>s.r||d>=bd||v<.3||x*P.vx+z*P.vz<.7*d*v||s.front&&sin(s.yaw)*x+cos(s.yaw)*z<.5*d)continue;b=s;bd=d}
    if(b)sitDown(b)}
  // ---- 爬梯：移到梯前、上下、離開洞口 ----
  let cl=null;
  function climb(up){unsit();hatchD.held=true;P.vx=P.vz=P.bob=0;const e=up?LAD.top:LAD.bot;cl={i:0,t:0,k:reduce?.05:1,s:[[.95,LAD.x,LAD.z,up?BF:0],[2.9,LAD.x,LAD.z,up?0:BF],[.6,...e,up?0:BF]],f:[P.x,P.z,P.y],yaw:P.yaw,w:((PI-P.yaw)%(2*PI)+3*PI)%(2*PI)-PI,p:P.pitch}}
  function climbing(dt){const s=cl.s[cl.i];cl.t+=dt;const t=clamp(cl.t/(s[0]*cl.k)),e=ss(0,1,t),o=P.y;P.x=lerp(cl.f[0],s[1],e);P.z=lerp(cl.f[1],s[2],e);P.y=cl.i==1?lerp(cl.f[2],s[3],t):lerp(cl.f[2],s[3],e);
    if(cl.i==0){P.yaw=cl.yaw+cl.w*e;P.pitch=lerp(cl.p,s[3]?.55:-.35,e)}else if(cl.i==2)P.pitch*=1-min(1,dt*5);else if(floor(o/.29)!=floor(P.y/.29))step('r',.5);
    if(t>=1){cl.f=[P.x,P.z,P.y];cl.t=0;if(++cl.i>=cl.s.length)cl=null}}
  function go(i){halt();cl=null;unsit();const v=VIEWS[i];[P.x,P.z,P.y,P.yaw,P.pitch]=v.slice(1);P.vx=P.vy=P.vz=0;const g=ground(P.x,P.z,P.y+.3)[0];if(i&&g>-90)P.y=g;document.querySelectorAll('#views button').forEach((b,j)=>b.setAttribute('aria-pressed',i==j))}
  // ---- 自由模式：可飛行、穿牆，只擋地面與場景邊緣 ----
  let fly=false;const FR=48,FH=45,under=(x,z)=>x>-W&&x<0&&z>-D&&z<-REC||x>SC.x0&&x<SC.x1&&z>SC.z0&&z<=-D?BF:TH(x,z);
  function soar(dx,dy,dz){let x=P.x+dx,z=P.z+dz;const q=hypot(x+3,z+3);if(q>FR){x=-3+(x+3)*FR/q;z=-3+(z+3)*FR/q}
    const e=P.y+EYE+dy,ok=(a,b)=>under(a,b)-e<.8;if(!ok(x,z)){if(ok(x,P.z))z=P.z;else if(ok(P.x,z))x=P.x;else{x=P.x;z=P.z}}
    P.x=x;P.z=z;P.y=clamp(e,under(x,z)+.35,FH)-EYE}
  // 回到步行：腳下能站就落在腳下，否則落到最近的步道
  function land(){const at=(x,z,y)=>{let g=ground(x,z,y)[0];if(g<-90)return 0;g=ground(x,z,g)[0];const o=P.y;P.y=g;[x,z]=resolve(x,z);if(!hit(x,z,g)&&walkable(x,z)&&abs(ground(x,z,g)[0]-g)<.3){P.x=x;P.z=z;return 1}P.y=o;return 0};
    if(at(P.x,P.z,P.y)||at(P.x,P.z,P.y+EYE))return;const p=pd(P.x,P.z),y=TH(p[4],p[5]);if(!at(p[4],p[5],y))go(0)}
  function setFly(v){if(v==fly)return;fly=v;cl=null;P.y-=P.dh;unsit();P.vx=P.vy=P.vz=P.bob=0;for(const k of['u','d'])key[k]=0;if(!v)land();for(const m of backHill)m.visible=v;document.body.classList.toggle('fly',v);const b=$('#fly');b.setAttribute('aria-pressed',v);b.textContent='自由模式：'+(v?'開':'關');$('#run').textContent=v?'加速':'快走'}
  // ---- 輸入 ----
  const key={},K={KeyW:'f',ArrowUp:'f',KeyS:'b',ArrowDown:'b',KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r',ShiftLeft:'s',ShiftRight:'s',KeyE:'u',Space:'u',KeyQ:'d',KeyC:'d'};let on=false,joy=[0,0];
  addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;if(plans.busy&&e.code!='KeyM'){readKey(e);return}if(e.code=='KeyR'&&on&&!e.repeat){shutHatch();return}if(e.code=='KeyE'&&on&&!fly){if(!e.repeat)hold();return}if(K[e.code]){if(!on||!fly&&/[ud]/.test(K[e.code]))return;key[K[e.code]]=1;e.preventDefault()}else if(/^Digit\d$/.test(e.code)&&on)go((+e.code[5]+9)%10);else if(e.code=='Minus'&&on)go(10);else if(e.code=='Equal'&&on)go(11);else if(e.code=='KeyF'&&on){if(!e.repeat)setFly(!fly)}else if(e.code=='KeyM')$('#snd').click();else if(e.code=='KeyH')$('#hud').classList.toggle('off')});
  addEventListener('keyup',e=>{if(K[e.code])key[K[e.code]]=0});addEventListener('blur',()=>{for(const k in key)key[k]=0});
  const cv=$('#view'),look=(dx,dy,s)=>{P.yaw-=dx*s;P.pitch=clamp(P.pitch-dy*s,-1.45,1.45)};
  addEventListener('mousemove',e=>{if(plans.busy){if(touch)return;if(document.pointerLockElement==cv){if(abs(e.movementX)<250)plans.pan(e.movementX,e.movementY)}else plans.aim(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);return}if(document.pointerLockElement==cv&&abs(e.movementX)<250)look(e.movementX,e.movementY,.0021)});
  const lock=()=>{if(touch)return;try{const r=cv.requestPointerLock?.();r?.catch?.(()=>{})}catch(e){}};
  // 手機拖曳：慢滑精準、快滑轉得多；快滑放手後再轉一小段，手指一碰就停。上下的加速和慣性都比左右小
  const spin={y:0,p:0},halt=()=>{spin.y=spin.p=0};
  function swipe(d,dx,dy,t){const dt=clamp(t-d.t,1,100)/1000;d.t=t;d.v+=(hypot(dx,dy)/dt-d.v)*(1-exp(-dt/.03));
    const g=lerp(.5,1,ss(60,420,d.v))+1.5*ss(420,2100,d.v),y=dx*.0042*g,p=dy*.0042*(g>1?1+(g-1)*.4:g),k=1-exp(-dt/.04);look(y,p,1);d.wy+=(y/dt-d.wy)*k;d.wp+=(p/dt-d.wp)*k}
  function release(d,t){if(reduce||t-d.t>60||d.v<500)return;const k=ss(500,1100,d.v);spin.y=clamp(d.wy,-4,4)*k;spin.p=clamp(d.wp*.5,-1.2,1.2)*k}
  function coast(dt){if(!spin.y&&!spin.p)return;if(mo||cl||plans.busy||!touch){halt();return}const e=exp(-dt*6),k=(1-e)/6;look(spin.y*k,spin.p*k,1);spin.y*=e;spin.p*=e;if(hypot(spin.y,spin.p)<.02)halt()}
  let drag=null;cv.addEventListener('pointerdown',e=>{halt();if(plans.busy)return;if(!on||drag)return;menu(false);if(e.pointerType=='mouse'&&document.pointerLockElement!=cv)lock();drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,v:0,wy:0,wp:0};try{cv.setPointerCapture(e.pointerId)}catch(e){}});
  cv.addEventListener('pointermove',e=>{if(drag&&e.pointerId==drag.id&&document.pointerLockElement!=cv){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(touch)swipe(drag,dx,dy,e.timeStamp);else look(dx,dy,.0042);drag.x=e.clientX;drag.y=e.clientY}});for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(drag&&e.pointerId==drag.id){if(touch&&n=='pointerup')release(drag,e.timeStamp);drag=null}});
  // ---- 看圖：滑鼠移動視線、滾輪縮放、A／D 翻頁；手機單指移動、雙指縮放 ----
  const flap=d=>{if(plans.turn(d))step('p',.6)},shutPlans=()=>{plans.close();drag=null;tips.clear()},tips=new Map;
  function openPlans(){for(const k in key)key[k]=0;P.vx=P.vz=0;joy=[0,0];kn.style.transform='';jid=null;drag=null;menu(false);plans.open();gl.setPixelRatio(paper());gl.setSize(innerWidth,innerHeight,false)}
  function readKey(e){const c=e.code;if(/^(KeyE|Escape)$/.test(c)){if(!e.repeat)shutPlans()}else if(/^(KeyD|ArrowRight|PageDown|Space)$/.test(c)){if(!e.repeat)flap(1)}else if(/^(KeyA|ArrowLeft|PageUp)$/.test(c)){if(!e.repeat)flap(-1)}else if(/^(KeyW|ArrowUp|Equal|NumpadAdd)$/.test(c))plans.zoom(1.15);else if(/^(KeyS|ArrowDown|Minus|NumpadSubtract)$/.test(c))plans.zoom(1/1.15);else return;e.preventDefault()}
  addEventListener('wheel',e=>{if(!plans.busy)return;e.preventDefault();plans.zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode==1?33:1),-240,240)*.0016))},{passive:false});
  // 按 Esc 時瀏覽器會先放開滑鼠，收不到按鍵，所以改看滑鼠是否被放開
  document.addEventListener('pointerlockchange',()=>{if(plans.busy&&!document.pointerLockElement)shutPlans()});
  cv.addEventListener('pointerdown',e=>{if(!plans.busy||e.pointerType=='mouse'&&!touch)return;tips.set(e.pointerId,[e.clientX,e.clientY]);try{cv.setPointerCapture(e.pointerId)}catch(x){}});
  cv.addEventListener('pointermove',e=>{const o=tips.get(e.pointerId);if(!o||!plans.busy)return;const n=[e.clientX,e.clientY],q=[...tips].find(([k])=>k!=e.pointerId)?.[1];if(q){const a=hypot(o[0]-q[0],o[1]-q[1]),b=hypot(n[0]-q[0],n[1]-q[1]);if(a>8)plans.zoom(b/a)}const k=q?.5:1;plans.pan((o[0]-n[0])*k,(o[1]-n[1])*k);tips.set(e.pointerId,n)});
  for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>tips.delete(e.pointerId));
  $('#rp').onclick=()=>{flap(-1);$('#rp').blur()};$('#rx').onclick=()=>{flap(1);$('#rx').blur()};$('#rc').onclick=()=>{shutPlans();$('#rc').blur()};
  $('#fly').onclick=()=>{setFly(!fly);$('#fly').blur();menu(false)};
  for(const[s,k]of[['#up','u'],['#down','d']]){const b=$(s);b.addEventListener('pointerdown',e=>{key[k]=1;try{b.setPointerCapture(e.pointerId)}catch(x){}});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>key[k]=0)}
  const jb=$('#joy'),kn=$('#joy i');let jid=null;const jm=e=>{const r=jb.getBoundingClientRect();let x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1;const l=max(1,hypot(x,y));x/=l;y/=l;joy=[x,y];kn.style.transform=`translate(${x*34}px,${y*34}px)`};
  jb.addEventListener('pointerdown',e=>{if(jid!=null)return;jid=e.pointerId;try{jb.setPointerCapture(jid)}catch(e){}jm(e)});jb.addEventListener('pointermove',e=>{if(e.pointerId==jid)jm(e)});for(const n of['pointerup','pointercancel'])jb.addEventListener(n,e=>{if(e.pointerId!=jid)return;jid=null;joy=[0,0];kn.style.transform=''});
  // ---- 聲音（即時合成） ----
  let A=null,snd=true;function audio(){try{const a=new(self.AudioContext||webkitAudioContext),o=a.createGain();o.gain.value=.55;o.connect(a.destination);const nb=a.createBuffer(1,a.sampleRate*4,a.sampleRate),d=nb.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.6+(Math.random()*2-1)*.4;d[i]=l}
      const w=a.createBufferSource();w.buffer=nb;w.loop=true;const f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=520;f.Q.value=.35;const g=a.createGain();g.gain.value=.05;w.connect(f).connect(g).connect(o);w.start();const lf=a.createOscillator(),lg=a.createGain();lf.frequency.value=.09;lg.gain.value=.028;lf.connect(lg).connect(g.gain);lf.start();
      const r=a.createBufferSource(),rf=a.createBiquadFilter(),rg=a.createGain();r.buffer=nb;r.loop=true;r.playbackRate.value=1.7;rf.type='lowpass';rf.frequency.value=6000;rg.gain.value=0;r.connect(rf).connect(rg).connect(o);r.start();
      A={a,o,nb,next:a.currentTime+1.2,wind:g.gain,wl:lg.gain,rain:rg.gain,rf:rf.frequency}}catch(e){}}
  function bird(){const{a,o}=A,t=a.currentTime+.05,p=a.createStereoPanner?.(),b=Math.random()*1600+2300,n=2+floor(Math.random()*5),v=.012+Math.random()*.03;if(p){p.pan.value=Math.random()*2-1;p.connect(o)}for(let i=0;i<n;i++){const s=a.createOscillator(),g=a.createGain(),q=t+i*(.11+Math.random()*.05);s.frequency.setValueAtTime(b*(1+.1*(i%2)),q);s.frequency.exponentialRampToValueAtTime(b*(.8+Math.random()*.55),q+.085);g.gain.setValueAtTime(0,q);g.gain.linearRampToValueAtTime(v,q+.015);g.gain.exponentialRampToValueAtTime(.0001,q+.1);s.connect(g).connect(p||o);s.start(q);s.stop(q+.12)}}
  // 夜裡的蟲鳴、遠處的雷聲，以及隨天氣變化的風雨聲
  function cricket(){const{a,o}=A,t=a.currentTime+.05,p=a.createStereoPanner?.(),f=3600+Math.random()*1500,n=5+floor(Math.random()*9),v=.004+Math.random()*.009;if(p){p.pan.value=Math.random()*2-1;p.connect(o)}const s=a.createOscillator(),g=a.createGain();s.frequency.value=f;g.gain.value=0;for(let i=0;i<n;i++){const q=t+i*.062;g.gain.setValueAtTime(0,q);g.gain.linearRampToValueAtTime(v,q+.012);g.gain.linearRampToValueAtTime(0,q+.04)}s.connect(g).connect(p||o);s.start(t);s.stop(t+n*.062+.05)}
  function thunder(){if(!A||!snd)return;const{a,o,nb}=A,t=a.currentTime,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=nb;s.loop=true;s.playbackRate.value=.5;f.type='lowpass';f.frequency.setValueAtTime(320,t);f.frequency.exponentialRampToValueAtTime(60,t+4);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.9,t+.12);g.gain.linearRampToValueAtTime(.35,t+.7);g.gain.linearRampToValueAtTime(.6,t+1.1);g.gain.exponentialRampToValueAtTime(.001,t+5);s.connect(f).connect(g).connect(o);s.start(t,Math.random()*3);s.stop(t+5.1)}
  let at=0;function ambience(dt){if(!A||(at-=dt)>0)return;at=.25;const t=A.a.currentTime,w=env.S.w,i=U.uIn.value,ph=env.S.ti==5,r=ph?0:w.rain,v=ph?9:w.wind;A.rain.setTargetAtTime(r*(i?.10:.22),t,.4);A.rf.setTargetAtTime(i?900:6500,t,.3);A.wind.setTargetAtTime(clamp(.02+v*.0033,.02,.2)*(i?.55:1),t,.8);A.wl.setTargetAtTime(clamp(v*.003,.008,.1)*(i?.55:1),t,.8)}
  // 左上角的時間與天氣
  let ck='';const chip=()=>{const l=env.label(),s=l.join('|');if(s!=ck){ck=s;$('#wx b').textContent=l[0];$('#wx span').textContent=l[1];$('#wx a').hidden=!!env.S.wi||env.S.ti==5||!env.S.live}};
  const setTod=i=>{env.setTime(i);$('#tod').textContent='時間：'+TIMES[i][0];$('#wxb').disabled=i==5},setWx=i=>{env.setWeather(i);$('#wxb').textContent='天氣：'+WX[i][0]};
  $('#tod').onclick=()=>{setTod((env.S.ti+1)%TIMES.length);$('#tod').blur()};$('#wxb').onclick=()=>{setWx((env.S.wi+1)%WX.length);$('#wxb').blur()};
  // 門：靠近時顯示提示，E 或按鈕切換「一直開著」
  let dk='';function hold(){const c=doors.cur;if(!c||cl||sit||fly||plans.busy)return;
    if(c.plans)return openPlans();
    if(c.ladder)return climb(true);if(c==hatchD&&c.held){if(c.o>.95)climb(false);return}
    if(c.light&&c.held){lampOn=!lampOn;step('h',.7);return}
    if(c==hatchD&&P.x>HATCH.x0-.3&&P.x<HATCH.x1+.3&&P.z>HATCH.z0-.3){const side=P.x>HATCH.x1-.05;glide(side?-3.67:LAD.top[0],side?-7.2:LAD.top[1],0,P.yaw,P.pitch,.35)}
    doors.toggle();if(A&&snd)step('h',.5)}
  // 暗蓋開著時 E 是爬下去，所以另外用 R 或第二顆按鈕關上
  const canShut=()=>on&&!fly&&!sit&&!cl&&doors.cur==hatchD&&hatchD.held;
  function shutHatch(){if(!canShut())return;hatchD.held=false;if(A&&snd)step('h',.5)}
  const ask=c=>c.plans?'看竣工圖冊':c.ladder?'爬上收納室':c==hatchD&&c.held?'爬下密室':c.light&&c.held?(lampOn?'關掉密室的燈':'打開密室的燈'):c.manual?(c.verb||['打開','關上'])[c.held?1:0]+c.name:c.held?c.name+'恢復自動開關':'讓'+c.name+'一直開著';
  function doorTick(dt){const s=robot.S.s,[x,z]=robot.xz(s);for(const[a,b,y]of doors.tick(dt,P,{x,z,y:robot.lev(s),v:robot.S.v},env.S.ti==5,!!cl)){const d=1-hypot(P.x-a,P.z-b)/9;if(d>0&&abs(P.y-y)<2)step('o',d)}
    const c=on&&!fly&&!sit&&!cl&&!plans.busy?doors.cur:null,t=c?(touch?'':'E　')+ask(c):'';$('#shut').hidden=!canShut();if(t!=dk){dk=t;$('#shut').textContent=(touch?'':'R　')+'關上地板暗蓋';const b=$('#hold');if(t)b.textContent=t;b.hidden=!t;b.setAttribute('aria-pressed',!!c?.held&&!c.manual)}}
  $('#shut').onclick=()=>{shutHatch();$('#shut').blur()};
  $('#hold').onclick=()=>{hold();$('#hold').blur()};
  function step(k,v){if(!A||!snd)return;const{a,o,nb}=A,t=a.currentTime,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=nb;const c={g:[2600,.7,.16,.13],d:[900,.6,.13,.12],w:[240,1.6,.34,.10],c:[420,1.1,.16,.07],r:[700,.8,.2,.1],s:[3000,.5,.2,.42],h:[4600,.7,.07,.2],b:[260,.9,.13,.4],p:[3400,.6,.28,.09],o:[340,.7,.2,.6]}[k]||[900,.6,.12,.1];f.type='bandpass';f.frequency.value=c[0]*(.85+Math.random()*.3);f.Q.value=c[1];g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(c[2]*v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+c[3]);s.connect(f).connect(g).connect(o);s.start(t,Math.random()*3,.45)}
  $('#snd').onclick=()=>{snd=!snd;$('#snd').textContent=snd?'聲音：開':'聲音：關';$('#snd').setAttribute('aria-pressed',snd);if(A)A.o.gain.setTargetAtTime(snd?.55:0,A.a.currentTime,.08)};
  $('#views').innerHTML=VIEWS.map((v,i)=>`<button type="button" id="v${i}"><kbd>${'1234567890-='[i]}</kbd>${v[0]}</button>`).join('');document.querySelectorAll('#views button').forEach((b,i)=>b.onclick=()=>{go(i);b.blur();menu(false)});
  $('#start').onclick=()=>{on=true;document.body.classList.add('play');if(!A&&snd)audio();else A?.a.resume?.();lock();cv.focus()};
  const best=ratio,QL=[['自動',best,1],['精細',min(devicePixelRatio||1,1.5),0],['流暢',.6,0]];let qi=0;
  $('#qual').onclick=()=>{qi=(qi+1)%3;const q=QL[qi];ratio=q[1];auto.on=!!q[2];auto.prev=0;warm=acc=cnt=0;Q.ao=qi==2?0:1;Q.sm=qi==2?2:4;size();$('#qual').textContent='畫質：'+q[0]};
  // ---- 首次繪製 ----
  prog(92,'對照台北的時間與天氣');await Promise.race([env.refresh(),new Promise(r=>setTimeout(r,2500))]);prog(94,'計算日照與樹影');await tick();
  cam.position.set(CAM.x,CAM.y,CAM.z);cam.rotation.set(CAM.pitch,CAM.yaw,0);
  env.init();const panes=[glO,...doors.glass],show=v=>{for(const o of panes)o.visible=v;robot.all.visible=v};show(false);cc.update(gl,scene);annex.shot();show(true);probes.push({rt:cRT,cc,hide:[...panes,robot.all]},{...annex.probe,hide:[annex.probe.mi,robot.all]});env.begin();draw();
  prog(100,'');document.body.classList.add('ready');$('#start').disabled=false;go(0);
  let last=performance.now();U.uW.value=reduce?0:1;
  function upd(dt){
    if(plans.busy)return;
    if(fly){const f=on?(key.f?1:0)-(key.b?1:0)-joy[1]:0,r=on?(key.r?1:0)-(key.l?1:0)+joy[0]:0,h=on?(key.u?1:0)-(key.d?1:0):0,sn=sin(P.yaw),cs=cos(P.yaw),cp=cos(P.pitch),sp=key.s||run?14:5,k=1-exp(-dt*5);
      const x=-sn*cp*f+cs*r,y=sin(P.pitch)*f+h,z=-cs*cp*f-sn*r,l=max(1,hypot(x,y,z));P.vx+=(x/l*sp-P.vx)*k;P.vy+=(y/l*sp-P.vy)*k;P.vz+=(z/l*sp-P.vz)*k;soar(P.vx*dt,P.vy*dt,P.vz*dt);return}
    const f=(key.f?1:0)-(key.b?1:0)-joy[1],r=(key.r?1:0)-(key.l?1:0)+joy[0],l=max(1,hypot(f,r)),sp=key.s||run?3.4:1.75,sn=sin(P.yaw),cs=cos(P.yaw);
    if(!f&&!r)idle=true;if(cl){climbing(dt);return}if(mo){gliding(dt);return}if(sit){if(on&&idle&&(f||r))standUp(-sn*f+cs*r,-cs*f-sn*r);return}
    const tx=on?(-sn*f+cs*r)/l*sp:0,tz=on?(-cs*f-sn*r)/l*sp:0,k=1-exp(-dt*9);P.vx+=(tx-P.vx)*k;P.vz+=(tz-P.vz)*k;
    const ox=P.x,oz=P.z;if(hypot(P.vx,P.vz)>.01)move(P.vx*dt,P.vz*dt);const mv=hypot(P.x-ox,P.z-oz),ob=P.bob;P.bob+=mv*4.3;if(floor(P.bob/PI)!=floor(ob/PI))step(gk,key.s||run?1.2:.8);
    const[g]=ground(P.x,P.z,P.y);if(g>-90)P.y+=clamp(g-P.y,-dt*4,dt*4);if(on)findSeat()}
  function pose(){const v=min(1,hypot(P.vx,P.vz)/1.7),b=reduce||fly?0:v;P.ey=fly||P.ey===undefined||abs(P.ey-P.y)>.6?P.y:lerp(P.ey,P.y,.28);cam.position.set(P.x+cos(P.yaw)*cos(P.bob*.5)*.010*b,P.ey+EYE-P.dh+sin(P.bob)*.018*b,P.z-sin(P.yaw)*cos(P.bob*.5)*.010*b);cam.rotation.set(P.pitch,P.yaw,0);
    const x=cam.position;U.uIn.value=x.x>-W+.1&&x.x<-.1&&(x.z>-D&&x.z<-REC-.15||x.y<2.7&&x.z>-9.1&&x.z<=-D||x.y>F&&x.y<5.6&&x.x<-4.6&&x.z>-9.1&&x.z<=-D)?1:0;coM.uniforms.ex.value+=(env.S.ex[U.uIn.value]-coM.uniforms.ex.value)*.05}
  function loop(n){requestAnimationFrame(loop);const raw=max(0,n-last);last=n;const dt=min(.05,raw/1000);if(document.hidden||auto.pause)return;if(!reduce)U.uT.value+=dt;coast(dt);upd(dt);doorTick(dt);{const e=env.S,h=robot.S.home,dark=e.nt>(h?.3:.5),wet=e.w.rain>(h?.04:.08),home=e.ti!=5&&(dark||wet);robot.tick(dt,{x:P.x,y:P.y,z:P.z,fly,eye:EYE+P.dh,home,why:home?dark?'night':'rain':null})}if(!sit&&!mo&&!cl&&!plans.busy)nudge(dt);for(const[k,x,z,v]of robot.S.sfx.splice(0)){const d=1-hypot(P.x-x,P.z-z)/10;if(d>0)step(k,v*d*d)}pose();const boom=env.tick(dt);if(boom)thunder();ambience(dt);chip();desk.tick(n,cam,robot);secret.tick(dt,cam,robot,env);hvac.tick(dt,env);if(plans.busy){const s=plans.tick(dt);if(s)step(s,.7);if(!plans.busy){gl.setPixelRatio(ratio);gl.setSize(innerWidth,innerHeight,false)}}draw();
    if(A&&snd&&A.a.currentTime>A.next){const d=env.S.nt,r=env.S.w.rain;if(d>.75){if(r<.5)cricket();A.next=A.a.currentTime+.5+Math.random()*1.6}else{if(r<.45)bird();A.next=A.a.currentTime+(.8+Math.random()*4.5)*(1+r*4)}}
    // 影格過慢就降解析度；若降了沒變快，還原並停止（避免白白犧牲畫質）
    if(auto.on&&raw<250&&++warm>40){acc+=raw;if(++cnt>=60){const m=acc/cnt;acc=cnt=0;
      if(auto.prev&&m>auto.prev*.93){ratio=auto.last;auto.on=false;size()}
      else if(m>37&&ratio>.62){auto.prev=m;auto.last=ratio;ratio=max(.6,ratio*.82);size();warm=0}
      else auto.prev=0}}}
  requestAnimationFrame(loop);
  self.__w={coast,spin,plans,openPlans,shutPlans,doors,hold,secret,climb,get cl(){return cl},get lampOn(){return lampOn},env,setTod,setWx,robot,SEAT,get sit(){return sit},get mo(){return mo},bot,nudge,setFly,get fly(){return fly},desk,P,cam,scene,gl,go,draw,upd,pose,key,U,Q,TH,pd,ground,move,hit,walkable,COL,SURF,VIEWS,auto,coM,setRatio:r=>{ratio=r;size()},get ratio(){return ratio},start(){on=true;document.body.classList.add('play')}};
}
boot().catch(e=>{console.error(e);prog(0,'載入時發生錯誤：'+e.message)});
