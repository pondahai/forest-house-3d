// ============ 材質 ============
const U={uT:{value:0},uW:{value:1},uN:{value:null},uIn:{value:0},uAmb:{value:.42},uGap:{value:new T.Vector2(.5,.6)},uSunU:{value:V(0,0,0)},uSunV:{value:V(0,0,0)},
  // 時間與天氣（由 sky.js 更新）：uDay 天光比例、uLamp 室內燈、uWet 地面濕度、uTop 俯視高度圖、uCity 城市燈火、uC101 大樓燈色
  uDay:{value:1},uLamp:{value:0},uSec:{value:1},uWet:{value:0},uTop:{value:null},uCity:{value:0},uC101:{value:V(0,0,0)}};
const AO_GLSL=`
uniform sampler2D uN,uTop;uniform float uT,uAmb,uDay,uLamp,uSec,uWet,uCity;varying vec3 vWP;float indoor=0.;
#ifndef ROBOT
// 機器人的影子：日照陰影圖只在載入時算一次，所以會動的機器人改用膠囊解析求影
uniform vec4 uRb[32],uRbC;uniform vec3 uRbS,uRbF1,uRbF2;
float rbSun(vec3 p){vec3 q=uRbC.xyz-p;float t=dot(q,uRbS);if(t<-1.||length(q-uRbS*t)>uRbC.w)return 1.;float s=1.;
 for(int i=0;i<16;i++){vec3 a=uRb[i*2].xyz,b=uRb[i*2+1].xyz-a,o=p-a;float r=uRb[i*2].w,bb=dot(b,b),d=dot(uRbS,b),e=dot(o,b),f=dot(o,uRbS);float y=clamp((e-f*d)/max(1e-5,bb-d*d),0.,1.);vec3 c=a+b*y-p;float x=max(0.,dot(c,uRbS));float w=.004+.011*x;s*=smoothstep(r-w,r+w,length(c-uRbS*x));}
 return s;}
float rbAO(vec3 p){vec3 a=(p-uRbF1)*vec3(1.,1.6,1.),b=(p-uRbF2)*vec3(1.,1.6,1.),c=(p-uRbC.xyz)*vec3(1.,.45,1.);return(1.-.55*exp(-dot(a,a)*70.))*(1.-.55*exp(-dot(b,b)*70.))*(1.-.34*exp(-dot(c,c)*7.));}
#endif
float win(vec3 p,vec3 n,vec3 c,float s){vec3 d=c-p;float l=dot(d,d);return s*(.35+.65*max(0.,dot(n,d/sqrt(l+.01))))/(1.+l*.30);}
float houseAO(vec3 p,vec3 n){vec3 q=p+n*.06;float a=1.,s=.13;
 if(q.y<-.27&&q.y>-3.&&q.x>-6.6&&q.x<-.3&&q.z>-6.58&&q.z<-.72){indoor=1.;s=.10+(q.z<-5.45&&q.x<-2.6&&q.y<-.05-(q.x+5.6)*.797?win(q,n,vec3(-5.71,-.45,-5.63),.85):0.)+win(q,n,vec3(-6.75,-.72,-2.75),.95)+win(q,n,vec3(-3.4,-.45,-3.2),.5)+win(q,n,vec3(-1.3,-.4,-5.4),.45)+win(q,n,vec3(-3.4,-1.5,-1.),.18);return min(1.,s*.62);}
 if(q.y<-.24&&q.y>-3.&&q.x>-6.56&&q.x<-.59&&q.z>-9.09&&q.z<=-6.58){indoor=1.;s=.035+win(q,n,vec3(-2.3,-1.4,-8.7),.06)+win(q,n,vec3(-1.25,-1.8,-8.6),.05)+uSec*(.08+win(q,n,vec3(-4.7,-.45,-8.2),.5)+win(q,n,vec3(-2.2,-.45,-7.9),.5));return min(1.,s*.8);} // 密室
 if(q.z<-6.78&&q.z>-9.06&&q.x>-6.53&&q.x<-4.77&&q.y>3.18&&q.y<5.62){indoor=1.;s+=win(q,n,vec3(-5.65,5.5,-7.4),.75)+win(q,n,vec3(-6.05,4.3,-6.6),.25);return min(1.,s*.72);}
 bool in1=q.x>-6.6&&q.x<-.3&&q.z>-6.58&&q.z<-.72&&q.y>-.02&&q.y<6.2;
 if(in1){indoor=1.;
  if(q.y<3.06){s+=win(q,n,vec3(-5.4,1.4,-.6),.75)+win(q,n,vec3(-1.2,1.2,-.6),.7)+win(q,n,vec3(-6.7,1.4,-2.8),1.1)+win(q,n,vec3(-.2,1.5,-4.),.25);}
  else{s+=win(q,n,vec3(-5.4,4.5,-.6),.75)+win(q,n,vec3(-6.7,4.5,-2.8),1.1)+win(q,n,vec3(-.2,4.5,-2.),.5)+win(q,n,vec3(-1.5,5.1,-6.6),.35);}
  return min(1.,s);}

 if(q.z<-6.8&&q.z>-9.06&&q.y>-.02&&q.y<2.72){
  if(q.x>-6.53&&q.x<-4.77){indoor=1.;s+=win(q,n,vec3(-6.6,1.8,-7.94),.5)+win(q,n,vec3(-5.65,2.6,-7.6),.5)+win(q,n,vec3(-6.05,1.2,-6.6),.2);return min(1.,s*.68);}
  if(q.x>-3.23&&q.x<-.62){indoor=1.;s+=win(q,n,vec3(-2.07,1.6,-9.15),.7)+win(q,n,vec3(-.55,1.6,-7.9),.5)+win(q,n,vec3(-1.9,2.6,-7.6),.5)+win(q,n,vec3(-1.04,1.2,-6.6),.2);return min(1.,s*.68);}}
 if(q.x>-4.62&&q.x<-3.38&&q.z<-6.8&&q.z>-9.2&&q.y<2.93)a*=mix(1.15,1.4,smoothstep(-7.2,-9.3,q.z));
 if(q.z<.25&&q.z>-6.9&&q.x<.02&&q.x>-9.3){
  a*=mix(.55,1.,smoothstep(0.,1.5,6.17-q.y)+step(6.17,q.y));
  bool ub=q.x<-4.45&&q.y<2.98&&(q.x<-6.85||q.z>-.52);if(ub)a*=mix(.45,1.,smoothstep(0.,2.2,2.98-q.y))*(q.z<-.3?.8:1.);
  if(q.y<-.2&&!(q.x<-6.95&&q.z<-4.85))a*=.45;
  if(q.x>-2.43&&q.x<-.35&&q.y<2.56&&q.z>-.55)a*=mix(.55,1.,smoothstep(0.,1.3,2.56-q.y));}
 return clamp(a,0.,1.7);}

// 夜間燈光：各房間的燈與從窗戶透出去的光，照亮範圍以房間為界，不會穿牆
float pl(vec3 p,vec3 n,vec3 c,float k){vec3 d=c-p;float l=dot(d,d);return k*(.3+.7*max(0.,dot(n,d/sqrt(l+.01))))/(1.+l*.34);}
float sp(vec3 p,vec3 n,vec3 c,vec3 o,float k){vec3 d=p-c;float l=dot(d,d),q=dot(d,o)/sqrt(l+.01);return k*smoothstep(-.02,.35,q)*(.35+.65*max(0.,-dot(n,d)/sqrt(l+.01)))/(1.+l*.42);}
vec3 lampL(vec3 p,vec3 n){vec3 q=p+n*.06,w=vec3(1.,.70,.42),c=vec3(1.,.86,.66);
 if(q.y<-.27&&q.y>-3.&&q.x>-6.6&&q.x<-.3&&q.z>-6.58&&q.z<-.72)return w*(.16+pl(q,n,vec3(-5.4,-.4,-4.9),.55)+pl(q,n,vec3(-1.4,-.4,-4.9),.55)+pl(q,n,vec3(-1.4,-.4,-2.2),.5))+vec3(.5,.6,.9)*pl(q,n,vec3(-3.4,-1.5,-1.),.3);
 if(q.y<-.24&&q.y>-3.&&q.x>-6.56&&q.x<-.59&&q.z>-9.09&&q.z<=-6.58)return vec3(1.,.84,.62)*uSec*(.2+pl(q,n,vec3(-4.7,-.45,-8.2),1.)+pl(q,n,vec3(-2.2,-.45,-7.9),1.))+vec3(.9,.97,1.)*pl(q,n,vec3(-3.365,-1.83,-8.5),1.1)/(1.+22.*dot(q-vec3(-3.365,-1.83,-8.5),q-vec3(-3.365,-1.83,-8.5)))+vec3(.5,.7,.75)*(.012+pl(q,n,vec3(-2.3,-1.4,-8.7),.09)+pl(q,n,vec3(-1.25,-1.8,-8.6),.08));
 if(q.z<-6.7&&q.z>-9.06&&q.x>-6.53&&q.x<-4.77&&q.y>3.18&&q.y<5.62)return vec3(.85,.93,1.)*(.3+pl(q,n,vec3(-5.65,5.4,-7.3),1.9));
 if(q.x>-6.6&&q.x<-.3&&q.z>-6.58&&q.z<-.72&&q.y>-.02&&q.y<6.2){
  if(q.y<3.06)return w*(.26+pl(q,n,vec3(-3.6,2.8,-2.6),1.15)+pl(q,n,vec3(-1.6,2.8,-2.3),1.)+pl(q,n,vec3(-1.6,2.8,-4.6),1.)+pl(q,n,vec3(-5.35,1.75,-1.5),1.));
  return w*(.26+pl(q,n,vec3(-5.4,6.05,-2.6),1.35)+pl(q,n,vec3(-3.4,6.05,-3.6),1.35)+pl(q,n,vec3(-1.4,6.05,-2.2),1.35)+pl(q,n,vec3(-3.125,4.32,-1.19),.35));}
 if(q.z<-6.7&&q.z>-9.06&&q.y>-.05&&q.y<2.72){if(q.x>-6.53&&q.x<-4.77)return c*(.3+pl(q,n,vec3(-5.65,2.6,-7.6),1.9));if(q.x>-3.23&&q.x<-.62)return c*(.3+pl(q,n,vec3(-1.9,2.6,-7.6),1.9));}
 if(q.x>-4.62&&q.x<-3.38&&q.z<-6.8&&q.z>-9.2&&q.y<2.93)return vec3(0.);
 float s=0.;
 if(q.y<3.1&&q.z>-.62)s+=sp(q,n,vec3(-5.4,1.6,-.62),vec3(0.,0.,1.),.95)+sp(q,n,vec3(-1.2,1.4,-.62),vec3(0.,0.,1.),.7)+(q.z>-.55&&q.y<2.56?pl(q,n,vec3(-1.39,2.5,-.1),1.2):0.);
 if(q.y>2.9&&q.z>-.62)s+=sp(q,n,vec3(-5.4,4.7,-.62),vec3(0.,0.,1.),.95);
 if(q.x<-6.75){if(q.y<3.1)s+=sp(q,n,vec3(-6.75,1.5,-2.8),vec3(-1.,0.,0.),1.05)+sp(q,n,vec3(-6.75,-.72,-2.75),vec3(-1.,0.,0.),.3);if(q.y>2.9)s+=sp(q,n,vec3(-6.75,4.6,-2.8),vec3(-1.,0.,0.),1.05);}
 if(q.x>-.1)s+=sp(q,n,vec3(-.1,4.5,-2.),vec3(1.,0.,0.),.8)+sp(q,n,vec3(-.1,1.5,-4.),vec3(1.,0.,0.),.6)+sp(q,n,vec3(-.5,1.6,-7.9),vec3(1.,0.,0.),.5);
 return w*s;}
`;
const VTX_H='#include <common>\nvarying vec3 vWP;uniform float uT,uW;\n#ifdef VEG\nattribute float aW;\n#endif\n';
const VTX_B=`#include <begin_vertex>
vec4 wp4=vec4(transformed,1.);
#ifdef USE_INSTANCING
wp4=instanceMatrix*wp4;
#endif
wp4=modelMatrix*wp4;
#ifdef VEG
{float g=.55+.45*sin(uT*.31+wp4.x*.07+wp4.z*.05);float s=uW*aW*g;
 vec3 o=vec3(sin(uT*.9+wp4.x*.35+wp4.z*.2)*.05+sin(uT*2.3+wp4.y*1.7+wp4.x*2.1)*.018,sin(uT*1.9+wp4.x*1.9+wp4.z*2.3)*.016,cos(uT*.8+wp4.z*.4)*.04+sin(uT*2.7+wp4.z*2.4+wp4.y)*.016)*s;transformed+=o;}
#endif
vWP=wp4.xyz;`;
const AOFRAG='#include <aomap_fragment>\n{vec3 wn=inverseTransformDirection(normal,viewMatrix);float hao=houseAO(vWP,wn);hao*=mix(uAmb,1.,indoor);reflectedLight.indirectDiffuse*=hao;reflectedLight.indirectSpecular*=hao*hao;if(uLamp>.002)reflectedLight.indirectDiffuse+=lampL(vWP,wn)*uLamp*BRDF_Lambert(material.diffuseColor)*3.;\n#ifndef ROBOT\nif(distance(vWP,uRbC.xyz)<9.){float rs=rbSun(vWP),ra=rbAO(vWP);reflectedLight.directDiffuse*=rs;reflectedLight.directSpecular*=rs;reflectedLight.indirectDiffuse*=ra;reflectedLight.indirectSpecular*=ra;}\n#endif\nif(vWP.y<-.27&&vWP.y>-3.2&&vWP.x>-6.56&&vWP.x<-.34&&vWP.z>-6.54&&vWP.z<-.79){float wd=smoothstep(-6.4,-3.5,vWP.x);reflectedLight.indirectDiffuse*=mix(vec3(1.),vec3(1.16,.96,.74),wd);reflectedLight.directDiffuse*=.12;reflectedLight.directSpecular*=.12;}\nif(vWP.y<-.27&&vWP.y>-3.2&&vWP.x>-6.52&&vWP.x<-.63&&vWP.z>-9.05&&vWP.z<-6.54){reflectedLight.indirectDiffuse*=vec3(1.12,.98,.82);reflectedLight.directDiffuse*=0.;reflectedLight.directSpecular*=0.;}}';
function patch(m,{veg=0,atl=1024,bark=0,conc=0,ground=0,tint='',defs={}}={}){
  m.defines={...(m.defines||{}),...defs};if(veg==1)m.defines.VEG='';
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,m.userData.u||{});
    s.vertexShader=s.vertexShader.replace('#include <common>',VTX_H+(ground?'attribute float aG;varying float vG;\n':'')).replace('#include <begin_vertex>',VTX_B+(ground?'\nvG=aG;':''));
    if(conc==2)s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vCP;uniform vec3 uCO;').replace('vWP=wp4.xyz;','vWP=wp4.xyz;vCP=transformed+uCO;');
    let f=s.fragmentShader.replace('#include <common>','#include <common>\n'+AO_GLSL+(ground?'varying float vG;uniform sampler2D gA,gAn,sA,sAn,mA,mAn;\n':'')).replace('#include <aomap_fragment>',AOFRAG)
      // 淋得到雨的水平面變深、變亮滑
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
if(uWet>.01&&abs(vWP.x+2.)<29.&&abs(vWP.z)<29.){float tp=texture2D(uTop,vec2(vWP.x+2.,-vWP.z)/60.+.5).r,wt=uWet*smoothstep(tp-.22,tp-.06,vWP.y);float pu=smoothstep(.42,.7,texture2D(uN,vWP.xz*.23).g);diffuseColor.rgb*=1.-.42*wt;roughnessFactor=mix(roughnessFactor,mix(.42,.12,pu),wt*.9);}`);
    if(veg){
      f=f.replace('#include <map_fragment>',`#include <map_fragment>
{vec2 du=dFdx(vMapUv)*${atl.toFixed(1)}*vec2(${(m.userData.asp||1).toFixed(1)},1.),dv=dFdy(vMapUv)*${atl.toFixed(1)}*vec2(${(m.userData.asp||1).toFixed(1)},1.);float lod=max(0.,.5*log2(max(dot(du,du),dot(dv,dv))));diffuseColor.a*=1.+lod*.28;}`)
      .replace('#include <normal_fragment_begin>',`float faceDirection=gl_FrontFacing?1.:-1.;vec3 normal=normalize(vNormal);
#ifdef USE_NORMALMAP_TANGENTSPACE
mat3 tbn=getTangentFrame(-vViewPosition,normal,vNormalMapUv);
#endif
vec3 nonPerturbedNormal=normal;`)
      .replace('#include <lights_phong_pars_fragment>',T.ShaderChunk.lights_phong_pars_fragment.replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );','float ndl=dot(geometryNormal,directLight.direction);float dotNL=saturate(ndl*.82+.18);').replace('vec3 irradiance = dotNL * directLight.color;','vec3 irradiance=dotNL*directLight.color;vec3 trans=saturate(-ndl*.7+.32)*vec3(.90,1.,.30)*1.05*directLight.color;').replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );','reflectedLight.directDiffuse+=(irradiance+trans)*BRDF_Lambert(material.diffuseColor);'))
      .replace('#include <opaque_fragment>',`{vec3 vd=normalize(vViewPosition);float fr=pow(1.-abs(dot(vd,normal)),4.);vec3 wn=inverseTransformDirection(normal,viewMatrix);float up=clamp(wn.y*.6+.4,0.,1.);outgoingLight+=vec3(.75,.85,.95)*fr*up*.10*uDay*vColor.r*houseAO(vWP,wn);}
#include <opaque_fragment>`)}
    if(bark)f=f.replace('#include <color_fragment>',`#include <color_fragment>
{vec3 wn=normalize(cross(dFdx(vWP),dFdy(vWP)));float k=texture2D(uN,vWP.xz*.21+vWP.y*.13).g*.6+texture2D(uN,vWP.zy*.9).r*.5;float up=clamp(wn.y*.5+.5,0.,1.);float k2=texture2D(uN,vWP.xy*1.7+vWP.z).b;float ms=smoothstep(.40,.66,k*(.6+.55*up)*(.6+.8*k2));diffuseColor.rgb=mix(diffuseColor.rgb*.8,vec3(.048,.066,.02)*(.5+1.1*k2),ms*.7);}`);
    if(conc)f=f.replace('#include <map_fragment>',`#include <map_fragment>
{vec3 wn=normalize(cross(dFdx(vWP),dFdy(vWP)));float h=abs(wn.x)>.5?vWP.z:vWP.x+3.1;bool vert=abs(wn.y)<.5;
 float bl=texture2D(uN,vec2(h,vWP.y+(vert?0.:vWP.z))*.093).g,b2=texture2D(uN,vec2(h,vWP.y+(vert?0.:vWP.z))*.37+.3).r,st=texture2D(uN,vec2(h*.42,vWP.y*.035)).b,s2=texture2D(uN,vec2(h*1.3+.2,vWP.y*.05)).r;
 vec3 c=diffuseColor.rgb;c*=mix(.70,1.22,bl)*mix(.86,1.12,b2);
 bool ext=!(vWP.y<-.27&&vWP.y>-3.2&&vWP.x>-6.52&&vWP.x<-.63&&vWP.z>-9.05&&vWP.z<-6.54)&&!(vWP.x>-6.58&&vWP.x<-.32&&vWP.z>-6.56&&vWP.z<-.76&&vWP.y>-3.2&&vWP.y<6.2)&&!(vWP.z<-6.8&&vWP.z>-9.05&&vWP.y<5.61&&vWP.y>3.18&&vWP.x>-6.51&&vWP.x<-4.79)&&!(vWP.z<-6.8&&vWP.z>-9.05&&vWP.y<2.71&&vWP.y>-.05&&((vWP.x>-6.51&&vWP.x<-4.79)||(vWP.x>-3.21&&vWP.x<-.64)));
 if(ext){if(vert){float t1=smoothstep(3.2,0.,6.47-vWP.y),t2=smoothstep(2.4,0.,3.15-vWP.y)*step(vWP.y,3.15);
   float k=smoothstep(.45,.72,st)*.8+smoothstep(.5,.75,s2)*.5;c*=1.-.42*clamp(k*(t1*.9+t2*.75+.15),0.,1.);
   c=mix(c,vec3(.62,.6,.55),smoothstep(.62,.8,texture2D(uN,vec2(h*.8+.5,vWP.y*.04)).g)*.22);
   if(vWP.z<.02&&vWP.x>-6.86)c*=1.-.45*smoothstep(.022,.006,abs(vWP.y-3.03));
   float ms=smoothstep(1.3,-.1,vWP.y)*smoothstep(.36,.66,bl*.6+b2*.5);c=mix(c,vec3(.10,.115,.055),ms*.72);c*=mix(.62,1.,smoothstep(-.1,.55,vWP.y));
  }else{c*=mix(.62,1.05,b2);if(wn.y>.5)c=mix(c,vec3(.12,.13,.07),smoothstep(.5,.75,bl)*.5);}}
 else c*=1.12;
 {vec2 g=vec2(h,vWP.y+.4);vec2 q=vec2(fract(g.x/.6)-.5,fract(g.y/.8)-.5)*vec2(.6,.8);float r=length(q);float aa=fwidth(r)+.002;if(vert){c*=1.-.5*smoothstep(.019+aa,.013,r);c*=1.-.16*smoothstep(.05,.02,r)*step(.019,r);vec2 s=abs(vec2(fract(g.x/1.8+.166)-.5,fract(g.y/1.6)-.5))*vec2(1.8,1.6);float ln=min(.9-s.x,.8-s.y),wl=fwidth(ln);c*=1.-.24*smoothstep(.007+wl,.002,ln)*min(1.,.012/wl);}}
 diffuseColor.rgb=c*vec3(.66,.645,.60);}`.replace(/vWP/g,conc==2?'vCP':'vWP'));
    if(ground)f=f.replace('#include <map_fragment>',`
if(vWP.x>-6.6&&vWP.x<-.2&&vWP.z>-6.6&&vWP.z<-.7||vWP.x>-6.68&&vWP.x<-.52&&vWP.z>-9.21&&vWP.z<=-6.6)discard;
float n1=texture2D(uN,vWP.xz*.047).g,n2=texture2D(uN,vWP.xz*.31).r,n3=texture2D(uN,vWP.xz*1.3).b;
float gm=smoothstep(.42,.58,vG+(n2-.5)*.45+(n3-.5)*.35);float mm=smoothstep(.4,.62,n1+(n2-.5)*.5);float dist=length(vViewPosition);
vec3 cg=texture2D(gA,vWP.xz*.38).rgb*mix(.42,.76,n2)*vec3(.80,.78,.72);cg*=mix(.72,1.,smoothstep(.45,.75,vG+(n3-.5)*.3));
vec3 cs=mix(mix(vec3(dot(texture2D(sA,vWP.xz*.41).rgb,vec3(.4,.5,.1))),texture2D(sA,vWP.xz*.41).rgb,.55)*vec3(.50,.52,.40),mix(vec3(dot(texture2D(mA,vWP.xz*.37).rgb,vec3(.4,.5,.1))),texture2D(mA,vWP.xz*.37).rgb,.55)*vec3(.58,.58,.44),mm)*mix(.6,1.1,n2);
vec3 near=mix(cs,cg,gm);
vec2 fu=vWP.xz;float cr=texture2D(uN,fu*.021).r*.5+texture2D(uN,fu*.083).g*.5;float cr2=texture2D(uN,fu*.31).r;
vec3 can=mix(vec3(.020,.034,.012),vec3(.085,.125,.042),smoothstep(.3,.72,cr*.6+cr2*.45));
float basin=smoothstep(-39.,-41.5,vWP.y)*smoothstep(500.,700.,dist);can=mix(can,vec3(.30,.32,.32)*(.6+cr2*.8),basin);
diffuseColor.rgb=mix(near,can,smoothstep(16.,42.,dist));totalEmissiveRadiance+=uCity*basin*vec3(1.,.58,.24)*pow(cr2,4.)*.5;`)
     .replace('#include <normal_fragment_maps>',`{vec3 a=texture2D(gAn,vWP.xz*.38).xyz*2.-1.,b=mix(texture2D(sAn,vWP.xz*.41).xyz,texture2D(mAn,vWP.xz*.37).xyz,mm)*2.-1.;vec3 t=mix(b,a,gm);float fd=1.-smoothstep(10.,40.,dist);vec3 wn=inverseTransformDirection(normal,viewMatrix);wn=normalize(wn+vec3(t.x,0.,-t.y)*1.25*fd);normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}`);
    if(conc==2)f=f.replace('#include <common>','#include <common>\nvarying vec3 vCP;');
    s.fragmentShader=f};
  m.customProgramCacheKey=()=>[veg,atl,bark,conc,ground,m.userData.asp].join('_');
  return m}
// 樹冠透光：只在算陰影時替高處枝葉開出成塊的縫隙，讓陽光灑到牆面與步道，樹的外觀不變
function gapDepth(){const m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uN:U.uN,uGap:U.uGap,uSunU:U.uSunU,uSunV:U.uSunV});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vGP;').replace('#include <begin_vertex>',`#include <begin_vertex>
{vec4 q=vec4(transformed,1.);
#ifdef USE_INSTANCING
q=instanceMatrix*q;
#endif
vGP=(modelMatrix*q).xyz;}`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vGP;uniform sampler2D uN;uniform vec2 uGap;uniform vec3 uSunU,uSunV;').replace('#include <alphatest_fragment>',`#include <alphatest_fragment>
if(vGP.y>4.2){vec3 q=vGP-vec3(-2.2,2.6,.6);vec2 g=vec2(dot(q,uSunU),dot(q,uSunV));float n=texture2D(uN,g*.085+.37).r*.62+texture2D(uN,g*.33).g*.38;if(n<mix(uGap.x,uGap.y,smoothstep(8.5,3.5,length(g))))discard;}`)};
  return m}
function makeMats(X){
  const std=(o,p)=>patch(new T.MeshStandardMaterial({envMapIntensity:.3,...o}),p),M={};
  const v2=(a,b)=>new T.Vector2(a,b);
  M.conc=std({map:X.conc,normalMap:X.conc_n,normalScale:v2(1.5,1.5),roughness:.86,vertexColors:true,shadowSide:T.FrontSide},{conc:1});
  // 會動的清水模（暗門、地板暗蓋）：花紋以門片關上時的位置計算
  M.concAt=o=>{const m=std({map:X.conc,normalMap:X.conc_n,normalScale:v2(1.5,1.5),roughness:.86,vertexColors:true},{conc:2});m.userData.u={uCO:{value:o}};return m};
  M.plank=std({map:X.plank,normalMap:X.plank_n,normalScale:v2(1.2,1.2),roughness:.8,vertexColors:true,color:new T.Color(2.35,2.2,2.02)});
  M.floor=std({map:X.plank,normalMap:X.plank_n,normalScale:v2(.35,.35),roughness:.42,vertexColors:true,color:new T.Color(3.6,2.75,1.95),envMapIntensity:.6});
  M.wood=std({map:X.plank,roughness:.6,vertexColors:true,color:new T.Color(4.2,3.1,2.1)});
  M.metal=std({color:0x16181a,roughness:.42,metalness:.55,envMapIntensity:.7});
  M.inner=std({vertexColors:true,roughness:.5});M.fabric=std({vertexColors:true,roughness:.95});
  M.bark=std({map:X.bark,normalMap:X.bark_n,normalScale:v2(1.6,1.6),roughness:.95,vertexColors:true,color:0x8d857a},{bark:1,veg:0,defs:{VEG:''}});
  M.stem=std({roughness:.6,vertexColors:true},{defs:{VEG:''}});
  const veg=(map,n,o={},asp=1,atl=1024)=>{const m=new T.MeshPhongMaterial({map,normalMap:n,normalScale:v2(.8,.8),alphaTest:.42,side:T.DoubleSide,vertexColors:true,shininess:22,specular:0x1b1f18,alphaToCoverage:true,color:new T.Color(1.26,1.12,1.02),...o,calm:undefined});m.userData.asp=asp;return patch(m,{veg:o.calm?2:1,atl})};
  M.veg=veg(X.atlas,X.atlas_n,{},2,2048);M.gloss=veg(X.atlas,X.atlas_n,{shininess:42,specular:0x3a4236},2,2048);
  M.far=veg(X.atlas,X.atlas_n,{normalScale:v2(1.3,1.3),specular:0,calm:1},2,2048);
  for(const k of['fern','ant','cal','pacL','aloL','grass'])M[k]=veg(X[k],X[k+'_n'],{shininess:34,specular:0x2c3228});
  M.pacB=std({map:X.pacB,normalMap:X.pacB_n,roughness:.8,vertexColors:true},{defs:{VEG:''}});M.aloP=std({color:0x4c5a64,map:X.aloP,normalMap:X.aloP_n,roughness:.85,vertexColors:true});M.pot=std({color:0x59646c,map:X.pot,normalMap:X.pot_n,roughness:.9,vertexColors:true});
  M.rkA=std({map:X.rkA,normalMap:X.rkA_n,roughness:.92,vertexColors:true,color:0xd8dcc8});M.rkB=std({map:X.rkB,normalMap:X.rkB_n,roughness:.92,vertexColors:true,color:0xe8e8dc});
  M.table=std({map:X.table,normalMap:X.table_n,roughness:.6,vertexColors:true,color:0xd8cfc4});M.chair=std({map:X.chair,normalMap:X.chair_n,roughness:.6,vertexColors:true,color:0xd8cfc4});
  M.peb=std({color:0xffffff,roughness:.9,vertexColors:true});
  M.ground=std({roughness:.96,map:X.soil},{ground:1});M.ground.userData.u={gA:{value:X.grav},gAn:{value:X.grav_n},sA:{value:X.soil},sAn:{value:X.soil_n},mA:{value:X.mud},mAn:{value:X.mud_n}};
  for(const k of['veg','gloss','stem','bark'])M[k].userData.gap=gapDepth();
  return M}
function noiseTex(){const n=256,d=new Uint8Array(n*n*4);
  for(let c=0;c<4;c++){seed(900+c);const acc=new Float32Array(n*n);let amp=.5,tot=0;for(let per=c==2?6:4;per<=128;per*=2){const g=Array.from({length:per*per},()=>R());for(let y=0;y<n;y++)for(let x=0;x<n;x++){const fx=x/n*per,fy=y/n*per,i=floor(fx),j=floor(fy);let u=fx-i,v=fy-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const G=(a,b)=>g[(b%per)*per+a%per];acc[y*n+x]+=amp*lerp(lerp(G(i,j),G(i+1,j),u),lerp(G(i,j+1),G(i+1,j+1),u),v)}tot+=amp;amp*=.55}
    let lo=9,hi=-9;for(const v of acc){lo=min(lo,v);hi=max(hi,v)}for(let i=0;i<n*n;i++)d[i*4+c]=255*(acc[i]-lo)/(hi-lo)}
  const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
