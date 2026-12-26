// ============ 台北的時間與天氣：日月位置、天空、光照、雨霧 ============
// 房屋設在台北南側山區：北方朝向盆地與 101，正南剛好是原圖的太陽方位
const TPE={lat:25.03,lng:121.56},SOUTH=[cos(.44),sin(.44)],WEST=[-sin(.44),cos(.44)],HOUR=36e5,DAY=864e5,RAD=PI/180;
// 太陽、月亮的方向向量與高度（低精度天文公式，誤差遠小於一度）
function ephem(ms){const d=ms/DAY+2440587.5-2451545,e=23.4397*RAD,ph=TPE.lat*RAD,sid=(280.16+360.9856235*d+TPE.lng)*RAD;
  const at=(ra,dec)=>{const h=sid-ra,alt=Math.asin(sin(ph)*sin(dec)+cos(ph)*cos(dec)*cos(h)),az=atan2(sin(h),cos(h)*sin(ph)-Math.tan(dec)*cos(ph)),c=cos(alt);return{alt:alt/RAD,v:V(c*(cos(az)*SOUTH[0]+sin(az)*WEST[0]),sin(alt),c*(cos(az)*SOUTH[1]+sin(az)*WEST[1]))}};
  const M=(357.5291+.98560028*d)*RAD,L=M+(1.9148*sin(M)+.02*sin(2*M)+102.9372+180)*RAD,sun=at(atan2(sin(L)*cos(e),cos(L)),Math.asin(sin(L)*sin(e)));
  const m=(134.963+13.064993*d)*RAD,l=(218.316+13.176396*d)*RAD+6.289*RAD*sin(m),b=5.128*RAD*sin((93.272+13.22935*d)*RAD),moon=at(atan2(sin(l)*cos(e)-Math.tan(b)*sin(e),cos(l)),Math.asin(sin(b)*cos(e)+cos(b)*sin(e)*sin(l)));
  return{sun,moon,frac:(1-sun.v.dot(moon.v))/2}}
const midnight=ms=>floor((ms+8*HOUR)/DAY)*DAY-8*HOUR,clock=ms=>new Date(ms+8*HOUR).toISOString().slice(11,16);
const TIMES=[['台北現在'],['清晨',6,1],['正午'],['黃昏',4,-1],['夜晚'],['原圖光線']];
// 預設時段：用今天的日期推算，所以清晨與黃昏會隨季節提早或延後
function presetTime(i,now){const o=midnight(now);if(i==4)return o+21*HOUR;let best=o+12*HOUR,b=-99;const[,alt,dir]=TIMES[i];
  for(let k=0;k<1440;k+=3){const t=o+k*6e4,a=ephem(t).sun.alt;if(i==2){if(a>b){b=a;best=t}}else if(dir>0?k<720&&a<alt:k>=720&&a>alt)best=t}return best}
// 天氣：cover 雲量、rain 雨勢、fog 霧的濃度、wind 風速（km/h）、dir 風向（度，風的來向）
const FOG0=.00056,WX=[['台北現在'],['晴',{cover:.12}],['多雲',{cover:.55}],['陰',{cover:1}],['下雨',{cover:1,rain:.7,fog:.0016,wind:16}],['雷雨',{cover:1,rain:1,fog:.0022,wind:30,storm:1}],['山霧',{cover:.85,fog:.02,wind:3}]].map(([n,w])=>[n,w&&{rain:0,fog:FOG0,wind:9,dir:70,storm:0,...w}]);
const WMO={0:['晴朗'],1:['晴時多雲'],2:['多雲'],3:['陰天'],45:['有霧',0,.012],48:['有霧',0,.012],51:['毛毛雨',.22],53:['毛毛雨',.32],55:['毛毛雨',.42],56:['毛毛雨',.3],57:['毛毛雨',.4],61:['小雨',.4],63:['下雨',.65],65:['大雨',1],66:['小雨',.4],67:['大雨',.9],71:['小雪',.3],73:['下雪',.4],75:['大雪',.5],77:['霰',.3],80:['陣雨',.5],81:['陣雨',.75],82:['強陣雨',1],85:['陣雪',.3],86:['陣雪',.4],95:['雷雨',.85,0,1],96:['雷雨',1,0,1],99:['強雷雨',1,0,1]};
async function fetchWeather(){const c=new AbortController,t=setTimeout(()=>c.abort(),9000);
  try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${TPE.lat}&longitude=${TPE.lng}&current=temperature_2m,weather_code,cloud_cover_low,cloud_cover_mid,cloud_cover_high,wind_speed_10m,wind_direction_10m,visibility&timezone=Asia%2FTaipei`,{signal:c.signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw Error(r.status);
    const q=(await r.json()).current,n=v=>Number.isFinite(v)?v:0;if(!q||!Number.isFinite(q.weather_code))throw Error('格式不符');
    const[name,rain=0,fog=0,storm=0]=WMO[q.weather_code]||['多雲'],k=q.weather_code;let cover=1-(1-n(q.cloud_cover_low)/100)*(1-.85*n(q.cloud_cover_mid)/100)*(1-.4*n(q.cloud_cover_high)/100);if(rain)cover=max(cover,.9);if(k==3)cover=max(cover,.85);
    // 遠景比例約為真實的三分之一，能見度也等比例換算
    return{name,temp:Number.isFinite(q.temperature_2m)?Math.round(q.temperature_2m):null,cover,rain,storm,fog:max(fog,clamp(6/max(200,q.visibility||12000),.00028,.02)),wind:n(q.wind_speed_10m),dir:n(q.wind_direction_10m)}}
  finally{clearTimeout(t)}}
// 依太陽高度內插：[高度, 天頂色, 地平線色, 天光色, 天光強度]
const SKYK=[[-16,[.011,.017,.038],[.045,.045,.06],[.55,.68,1],.27],[-9,[.024,.042,.11],[.12,.12,.19],[.55,.66,1],.36],[-4,[.10,.17,.40],[.62,.40,.38],[.70,.76,1],.62],[1,[.26,.42,.82],[1.45,.86,.52],[.92,.84,.9],1.15],[7,[.46,.76,1.35],[1.95,1.55,1.12],[.92,.92,.97],1.85],[18,[.42,.82,1.62],[1.95,2.0,1.95],[.88,.94,1],2.45],[38,[.40,.84,1.75],[1.95,2.2,2.35],[.88,.94,1],2.7]];
function skyAt(a){let i=0;while(i<SKYK.length-2&&a>SKYK[i+1][0])i++;const p=SKYK[i],q=SKYK[i+1],t=clamp((a-p[0])/(q[0]-p[0])),m=k=>p[k].map((v,j)=>lerp(v,q[k][j],t));return{Z:m(1),H:m(2),C:m(3),I:lerp(p[4],q[4],t)}}
const lum=c=>c[0]*.3+c[1]*.6+c[2]*.1,gray=(c,k,t=[.95,1,1.06])=>{const l=lum(c);return c.map((v,i)=>lerp(v,l*t[i],k))};
function skyMat(X){const u=v=>({value:v}),c=()=>u(new T.Vector3);
  return new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{g:u(1),s:u(X.sky),r:u((.5947-.5)*2*PI-atan2(SUN.z,SUN.x)),uT:U.uT,uN:U.uN,ph:u(0),disc:u(1),uS:c(),uSc:c(),uMo:c(),uMc:u(0),uZ:c(),uHs:c(),uHa:c(),uCl:c(),uCd:c(),uF:c(),uFd:u(0),uCov:u(0),uDr:u(new T.Vector2),uSt:u(0),uGl:u(0),uFl:u(0)},
    vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform sampler2D s,uN;uniform float r,uT,g,ph,disc,uMc,uFd,uCov,uSt,uGl,uFl;uniform vec3 uS,uSc,uMo,uZ,uHs,uHa,uCl,uCd,uF;uniform vec2 uDr;varying vec3 d;
vec3 S(vec2 u){vec3 c=texture2D(s,u).rgb;c=mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));c=min(c,vec3(.955));return c/(1.-c)/1.2;}
float N(vec2 p){return texture2D(uN,p).g*.52+texture2D(uN,p*2.7+.31).r*.3+texture2D(uN,p*6.7+.17).b*.18;}
vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
void main(){vec3 n=normalize(d);
if(ph>.5){float a=(atan(n.z,n.x)+r+uT*.0004)/6.2831853+.5;vec2 u=vec2(a,asin(clamp(max(n.y,.006),-1.,1.))/3.14159265+.5);
 vec3 c=S(vec2(fract(a),u.y));float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,.52)*4.4+vec3(.75,.88,.97);float hz=exp(-max(n.y,0.)*7.5);c=mix(c,vec3(.90,.97,1.)*2.5,hz*.72);gl_FragColor=vec4(min(c*g,vec3(7.)),1.);return;}
 float y=max(n.y,0.),sd=dot(n,uS),sp=max(sd,0.);vec2 nh=normalize(n.xz+1e-5);float tw=.5+.5*dot(nh,normalize(uS.xz+1e-5));
 vec3 c=mix(mix(uHa,uHs,tw*tw),uZ,1.-exp(-y*3.4));
 if(uSt>.01){vec3 q=n*170.,id=floor(q),h=h3(id);float st=step(.988,h.x)*smoothstep(.34,.02,length(fract(q)-.5-(h-.5)*.3))*(.25+h.y*h.y*1.3);c+=mix(vec3(1.,.82,.62),vec3(.7,.84,1.),h.z)*st*uSt*smoothstep(.02,.35,y);}
 float md=dot(n,uMo);if(uMc>.001&&md>0.){vec3 p=(n-uMo*md)/.0165;float r2=dot(p,p);if(r2<1.){vec3 m=p-uMo*sqrt(1.-r2);float li=smoothstep(-.06,.2,dot(m,uS));c=mix(c,c*.6+vec3(1.,.96,.86)*uMc*(.62+.55*texture2D(uN,p.xy*.16+p.z*.1+.4).g)*li,smoothstep(1.,.86,r2)*disc);}c+=vec3(.5,.62,.85)*uMc*(pow(md,700.)*.07+pow(md,60.)*.012);}
 c+=uSc*(pow(sp,6.)*.035+pow(sp,70.)*.16+pow(sp,900.)*.5+smoothstep(.99984,.99992,sd)*9.*disc);
 float cl=0.;if(n.y>0.){vec2 p=n.xz/(n.y+.17)*.105+uDr;float a=N(p),b=N(p+normalize(uS.xz+1e-5)*.022),t=mix(.74,.2,uCov);cl=smoothstep(t,t+.2,a);float o=smoothstep(.72,1.,uCov);cl=max(cl,o*.97);
  float sh=clamp(.52+(a-b)*3.4+(1.-cl)*.25,0.,1.);sh=mix(sh,.2+.75*a*a*1.4,o);vec3 cc=mix(uCd,uCl,sh)+uSc*pow(sp,14.)*(1.-cl)*.3;cc+=vec3(.75,.85,1.)*uFl*(.35+a);cl*=smoothstep(.005,.13,n.y);c=mix(c,cc,cl);}
 c+=vec3(1.,.62,.32)*uGl*(exp(-y*7.)*.16+cl*.045)*pow(.5+.5*dot(nh,vec2(-.925,-.381)),2.);
 float f=(1.-exp(-pow(uFd*130./(y+.04),2.)))*smoothstep(.001,.006,uFd);c=mix(c,uF,f);
 gl_FragColor=vec4(min(c*g,vec3(7.)),1.);}`})}
// 俯視高度圖：哪裡有屋頂遮著，雨就不會落進去，地面也不會濕
function topMap(gl,scene){const S=60,rt=new T.WebGLRenderTarget(1024,1024,{type:T.HalfFloatType,generateMipmaps:false}),c=new T.OrthographicCamera(-S/2,S/2,S/2,-S/2,1,200);c.position.set(-2,60,0);c.up.set(0,0,-1);c.lookAt(-2,0,0);
  const hid=[];scene.traverse(o=>{if(o.visible&&(o.isInstancedMesh||o.isMesh&&o.renderOrder>=900)){o.visible=false;hid.push(o)}});
  scene.overrideMaterial=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'varying float h;void main(){vec4 w=modelMatrix*vec4(position,1.);h=w.y;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'varying float h;void main(){gl_FragColor=vec4(h,0.,0.,1.);}'});
  gl.setRenderTarget(rt);gl.clear();gl.render(scene,c);gl.setRenderTarget(null);scene.overrideMaterial.dispose();scene.overrideMaterial=null;for(const o of hid)o.visible=true;U.uTop.value=rt.texture}
const TOPG='uniform sampler2D uTop;float top(vec2 p){vec2 u=vec2(p.x+2.,-p.y)/60.+.5;return texture2D(uTop,u).r;}';
function rainLive(scene){
  const N=5200,g=new T.InstancedBufferGeometry,sd=new Float32Array(N*4);for(let i=0;i<N*4;i++)sd[i]=Math.random();
  g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('sd',new T.InstancedBufferAttribute(sd,4));g.instanceCount=0;
  const un={uTop:U.uTop,uT:U.uT,w:{value:new T.Vector2},c:{value:new T.Vector3},k:{value:0}};
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:un,vertexShader:`attribute vec4 sd;uniform float uT;uniform vec2 w;varying float a;varying vec2 v;${TOPG}
void main(){const float L=18.;vec3 vel=vec3(w.x,-(7.+sd.w*2.5),w.y),p=sd.xyz*L+vel*uT;p=cameraPosition+mod(p-cameraPosition,L)-L*.5;vec3 ax=normalize(vel),e=p-cameraPosition;float l=length(e);vec3 s=normalize(cross(ax,e+1e-4));float wd=max(.0011,l*.00055);
 a=smoothstep(.5,1.6,l)*smoothstep(9.,6.,l)*(.45+.55*sd.w);v=vec2(position.x,position.y);if(p.y<top(p.xz))a=0.;
 p+=s*position.x*wd-ax*position.y*(.22+.2*sd.w);gl_Position=a>0.?projectionMatrix*viewMatrix*vec4(p,1.):vec4(2.,2.,2.,1.);}`,
    fragmentShader:'uniform vec3 c;varying float a;varying vec2 v;void main(){gl_FragColor=vec4(c,a*(1.-v.x*v.x)*sin(v.y*3.1416)*.34);}'});
  const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=962;o.visible=false;scene.add(o);
  // 地面濺起的小水花
  const N2=900,h=new T.InstancedBufferGeometry;h.setAttribute('position',new T.Float32BufferAttribute([-1,0,-1,1,0,-1,1,0,1,-1,0,1],3));h.setIndex([0,2,1,0,3,2]);h.setAttribute('sd',new T.InstancedBufferAttribute(sd.slice(0,N2*4),4));h.instanceCount=0;
  const m2=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:un,vertexShader:`attribute vec4 sd;uniform float uT;varying float t;varying vec2 v;${TOPG}
void main(){float q=uT/(.32+.2*sd.w)+sd.z*7.,id=floor(q);t=fract(q);vec2 r=fract(sin(vec2(dot(sd.xy+id*.137,vec2(127.1,311.7)),dot(sd.yx+id*.071,vec2(269.5,183.3))))*43758.5453);const float L=15.;vec2 p=cameraPosition.xz+mod(r*L-cameraPosition.xz,L)-L*.5;float y=top(p)+.012;v=position.xz;
 gl_Position=projectionMatrix*viewMatrix*vec4(vec3(p.x,y,p.y)+position*(.012+.04*t),1.);}`,
    fragmentShader:'uniform vec3 c;varying float t;varying vec2 v;void main(){float r=length(v);float a=smoothstep(.55,.8,r)*smoothstep(1.,.85,r)+smoothstep(.35,0.,r)*step(t,.3);gl_FragColor=vec4(c,a*(1.-t)*.5);}'});
  const o2=new T.Mesh(h,m2);o2.frustumCulled=false;o2.renderOrder=961;o2.visible=false;scene.add(o2);
  return(k,col,wx,wz)=>{const on=k>.02&&!reduce;o.visible=o2.visible=on;if(!on)return;g.instanceCount=floor(N*min(1,k));h.instanceCount=floor(N2*min(1,k));un.c.value.set(...col);un.w.value.set(wx,wz)}}
// 燈具：天黑後亮起的吸頂燈、吊燈、檯燈與門廊燈（照亮範圍寫在 materials.js 的 lampL）
function lampsLive(scene){const m=new T.MeshBasicMaterial({color:0}),mb=m.clone(),add=(g,x,y,z)=>{const o=new T.Mesh(g,g==d?m:mb);o.position.set(x,y,z);scene.add(o)},d=new T.CylinderGeometry(.06,.06,.012,24),b=new T.SphereGeometry(.045,16,12);
  for(const[x,z]of[[-3.6,-2.6],[-1.6,-2.3],[-1.6,-4.6]])add(d,x,2.934,z);for(const[x,z]of[[-5.4,-2.6],[-3.4,-3.6],[-1.4,-2.2]])add(d,x,H-.306,z);add(d,-1.39,2.544,-.1);add(b,-5.35,1.8,-1.5);const q=new T.SphereGeometry(.028,12,10);add(q,-3.125,F+.74+.385,-1.19);
  return k=>{m.color.setRGB(.10+2.5*k,.10+1.95*k,.095+1.2*k);mb.color.setRGB(.24+2.36*k,.235+1.8*k,.215+1.08*k)}}

function skyLive(gl,scene,X,probes){
  const hemi=new T.HemisphereLight(0,0,1),sun=new T.DirectionalLight(0,1),mat=skyMat(X),q=mat.uniforms;X.sky.generateMipmaps=false;X.sky.minFilter=T.LinearFilter;
  scene.add(hemi);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-27,right:27,top:27,bottom:-27,near:5,far:140});sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;sun.shadow.radius=2.2;sun.shadow.intensity=.97;sun.target.position.set(-2,0,0);scene.add(sun,sun.target);
  gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.shadowMap.autoUpdate=false;scene.fog=new T.FogExp2(0,FOG0);
  const sky=new T.Mesh(new T.SphereGeometry(3000,48,24),mat);sky.renderOrder=900;sky.frustumCulled=false;scene.add(sky);
  const envS=new T.Scene,pm=new T.PMREMGenerator(gl);envS.add(new T.Mesh(new T.SphereGeometry(50,32,16),mat));let envRT=null;
  const S={ti:0,wi:0,live:null,err:false,at:-1e12,busy:false,w:{...WX[2][1],cover:.35},wet:0,flash:0,next:6,boom:[],ex:[.93,1.55],day:1,ms:Date.now()},last=V(0,0,0);let rain=null,lamps=null,ready=false,sig=null,esig=null,jobs=[],skip=0,E=null,et=-1;
  const now=()=>S.ti&&S.ti<5?S.fix:Date.now(),target=()=>S.wi?WX[S.wi][1]:S.live||{...WX[2][1],cover:.35};
  // 重新擷取反射：每次只畫一個面，避免畫面停頓
  function job(){const j=jobs[0];if(!j||++skip%3)return;jobs.shift();const[p,i]=j,was=p.hide.map(o=>o.visible);p.hide.forEach(o=>o.visible=false);const x=p.rt.texture;x.generateMipmaps=i==5;gl.setRenderTarget(p.rt,i);gl.render(scene,p.cc.children[i]);gl.setRenderTarget(null);x.generateMipmaps=true;p.hide.forEach((o,k)=>o.visible=was[k])}
  function env(){q.g.value=.6;q.disc.value=0;const r=pm.fromScene(envS,0,.1,100);q.g.value=q.disc.value=1;scene.environment=r.texture;envRT?.dispose();envRT=r}
  const set=(k,c)=>q[k].value.set(...c),far=(a,b,t)=>!a||a.some((v,i)=>abs(v-b[i])>t*max(.06,abs(v)));
  function apply(dt){
    const w=S.w,tg=target(),ph=S.ti==5,k=dt<0?1:1-exp(-dt/2.2);for(const n of['cover','rain','fog','wind','storm'])w[n]+=(tg[n]-w[n])*k;w.dir=tg.dir;
    S.wet=ph?0:dt<0?min(1,w.rain*2.5):clamp(S.wet+(w.rain>.05?dt*.12*(1+w.rain):-dt/90));
    const ms=S.ms=now();if(!E||abs(ms-et)>4000){E=ephem(ms);et=ms}
    const a=ph?41.3:E.sun.alt,ma=E.moon.alt,cv=ph?0:w.cover,rn=ph?0:w.rain,moon=a<-4.5&&!ph,dir=ph?SUN:moon?E.moon.v:E.sun.v,K=skyAt(a),oc=ss(.35,1,cv),dk=1-.32*rn-.12*(ph?0:w.storm);
    // 直射光：太陽越低越弱越紅；太陽下山後換成月光
    const s=max(.02,sin(max(a,.3)*RAD)),am=1/(s+.15*(max(a,.3)+3.885)**-1.253),pass=(1-.97*cv**2.2)*(1-.6*rn);
    let sc=[.10,.18,.36].map((e,i)=>[1,.95,.86][i]*exp(-(am-1.52)*e)),si=7*ss(-.6,3,a)*pass;if(ph){sc=[1,.95,.86];si=7}
    const mk=moon?ss(-4.5,-9,a)*ss(1,14,ma)*E.frac**1.5:0;if(moon){sc=[.55,.70,1];si=.62*mk*pass}
    const fl=S.flash*2.2;sun.color.setRGB(...sc);sun.intensity=si;
    const lk=cos(.22*RAD);if(dir.y>.004&&(last.dot(dir)<lk||dt<0&&!last.lengthSq())){last.copy(dir);sun.position.copy(dir).multiplyScalar(70);if(!ph)sun.position.x-=2;U.uSunU.value.set(dir.z,0,-dir.x).normalize();U.uSunV.value.crossVectors(dir,U.uSunU.value);U.uRbS.value.copy(dir);gl.shadowMap.needsUpdate=true}
    // 天光
    const hc=gray(K.C,oc*.6),I=(ph?2.7:K.I*(1+.55*oc)*dk+(moon?mk*.14*pass:0))+fl;hemi.color.setRGB(...hc);hemi.groundColor.setRGB(.36*hc[0]/.88,.40*hc[1]/.94,.22*hc[2]);hemi.intensity=I;
    const nt=S.nt=1-ss(-9,3,a);S.day=I/2.7;U.uDay.value=ph?1:min(1.2,S.day);U.uLamp.value=ph?0:clamp(ss(5,-1,a-7*oc-5*rn));U.uCity.value=ph?0:ss(2,-5,a-4*oc);U.uWet.value=S.wet;lamps?.(U.uLamp.value);
    // 101 每晚依星期換色：一紅、二橙、三黃、四綠、五藍、六靛、日紫；晚上六點到十點點燈
    const L=new Date(ms+8*HOUR),hr=L.getUTCHours(),wd=L.getUTCDay();U.uC101.value.set(...[[.75,.15,1],[1,.08,.06],[1,.36,.04],[1,.8,.08],[.1,1,.25],[.08,.35,1],[.25,.14,1]][wd]).multiplyScalar(ph?0:hr>=18&&hr<22?U.uCity.value:U.uCity.value*.12);
    // 天空
    const g=x=>gray(x,oc*.85).map(v=>v*lerp(1,.8*dk,oc)),Hs=g(K.H),Z=g(K.Z),low=ss(16,1,a),Ha=Hs.map((v,i)=>lerp(v,lerp(v,Z[i]*1.7,.62),low));
    const li=sc.map((v,i)=>(moon?v*si*.10:v*si*.27)+hc[i]*I*.42),da=hc.map(v=>v*I*.44*lerp(1,.86,oc)*dk);q.ph.value=ph?1:0;set('uZ',Z);set('uHs',Hs);set('uHa',Ha);set('uCl',li.map((v,i)=>lerp(v,da[i]*1.5,oc)));set('uCd',da);
    q.uS.value.copy(E.sun.v);set('uSc',moon?[0,0,0]:sc.map(v=>v*si*.32));q.uMo.value.copy(E.moon.v);q.uMc.value=ma>-1?lerp(.35,1.9,ss(4,-8,a))*(.25+.75*E.frac)*ss(-1,3,ma):0;q.uCov.value=cv;q.uSt.value=ss(-7,-14,a)*1.1;q.uGl.value=U.uCity.value*ss(0,-9,a);q.uFl.value=S.flash;
    const wa=(w.dir)*RAD,wn=[cos(wa)*SOUTH[0]+sin(wa)*WEST[0],cos(wa)*SOUTH[1]+sin(wa)*WEST[1]];if(dt>0&&!reduce){q.uDr.value.x-=wn[0]*dt*(.0002+w.wind*.00003);q.uDr.value.y-=wn[1]*dt*(.0002+w.wind*.00003)}
    // 霧：平時是遠景的空氣感，起霧時連近處都變白
    const fd=ph?FOG0:w.fog,dn=ss(.0015,.012,fd),Hm=Hs.map((v,i)=>(v+Ha[i])/2),fc=ph?[.74,.86,.96]:Hm.map((v,i)=>lerp(v*[.34,.36,.39][i]/lerp(1,.82,oc),hc[i]*I*.27,dn)+U.uCity.value*nt*[.030,.020,.012][i]);scene.fog.color.setRGB(...fc);scene.fog.density=fd;
    q.uFd.value=fd;set('uF',Hm.map((v,i)=>lerp(v,fc[i],dn)));
    // 風：葉片擺幅
    U.uW.value=reduce?0:ph?1:clamp(.55+w.wind/18,.55,2.6);rain?.(rn,fc.map((v,i)=>v*1.15+I*.05+U.uLamp.value*[.06,.045,.03][i]),wn[0]*-w.wind*.09,wn[1]*-w.wind*.09);
    S.ex=ph?[.93,1.55]:[lerp(.93,1.35,nt)*lerp(1,1.38,oc*(1-nt)),lerp(1.55*lerp(1,1.15,oc),1.12,U.uLamp.value)];
    // 反射與環境光跟著明暗更新
    const n=[...Hs,...Z,I-fl,si,U.uLamp.value];if(!S.flash){if(far(esig,n,.05)){esig=n;env()}if(ready&&!jobs.length&&far(sig,n,.14)&&(dt<0||S.calm<=0)){sig=n;for(const p of probes())for(let i=0;i<6;i++)jobs.push([p,i])}}S.calm=max(0,(S.calm||0)-dt)}
  async function refresh(){if(S.busy)return;S.busy=true;try{S.live=await fetchWeather();S.err=false;S.at=Date.now()}catch(e){S.err=true;S.at=Date.now()-13*6e4}S.busy=false}
  const label=()=>S.ti==5?['原圖光線','']:[(S.ti?TIMES[S.ti][0]:'台北')+' '+clock(S.ms),S.wi?WX[S.wi][0]:S.live?[S.live.temp==null?'':S.live.temp+'°C',S.live.name].filter(Boolean).join('　'):S.err?'暫時無法取得天氣':'讀取天氣中'];
  return{S,sky,sun,hemi,mat,label,refresh,apply,E:()=>E,jobs:()=>jobs,
    // 場景全部建好後才算：俯視高度圖、雨、燈具
    init(){lamps=lampsLive(scene);topMap(gl,scene);rain=rainLive(scene);apply(-1)},
    begin(){ready=true;sig=esig&&[...esig]},
    setTime(i){S.ti=i;if(i&&i<5)S.fix=presetTime(i,Date.now());E=null;last.set(0,0,0);apply(1e-3);S.calm=.3},
    setWeather(i){S.wi=i;S.calm=4},
    tick(dt){if(Date.now()-S.at>15*6e4)refresh();
      // 雷電：先亮再響；偏好減少動態時不閃
      S.flash=max(0,S.flash-dt*2.6);if(S.ti!=5&&S.w.storm>.5&&(S.next-=dt)<0){S.next=9+Math.random()*16;if(!reduce)S.flash=.5+.5*Math.random();S.boom.push(.6+Math.random()*3)}
      let boom=0;S.boom=S.boom.map(t=>t-dt).filter(t=>t>0||(boom=1,false));apply(dt);job();return boom}}}
