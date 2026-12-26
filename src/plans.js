// ============ 書櫃裡的竣工圖冊：抽出、攤開、翻頁、縮放 ============
// 抽出來的那段是場景裡的實物；到眼前後換成疊在畫面上的圖紙，不受曝光與調色影響，字才清楚
const PL={x:-.49,y:1.3145,z:-1.715,w:.215,h:.297,t:.022}; // 圖冊在書架上的中心與尺寸
function plansLive(scene,cam,gl){
  const DOC=JSON.parse($('#plans').textContent).map(p=>{const m=p.svg.match(/width="(\d+)mm" height="(\d+)mm"/);return{...p,w:m[1]/1000,h:m[2]/1000,mm:[+m[1],+m[2]],raw:m[0]}});
  door('竣工圖冊',[-.72,0,PL.z],[0,0,0,-99,0,0],[],false,{manual:true,r:1.25,plans:true});
  // ---- 封面 ----
  const {w,h,t}=PL,cv=document.createElement('canvas');cv.width=640;cv.height=884;const g=cv.getContext('2d'),F='"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
  g.fillStyle='#29493d';g.fillRect(0,0,640,884);g.fillStyle='#203a31';g.fillRect(0,0,44,884);g.fillStyle='#efe9d8';g.fillRect(130,150,420,270);g.strokeStyle='#29493d';g.lineWidth=3;g.strokeRect(144,164,392,242);g.fillStyle='#22302a';g.textAlign='center';g.font='700 62px '+F;g.fillText('竣工圖冊',340,268);g.font='30px '+F;g.fillText('山林清水模小屋',340,322);g.font='26px '+F;g.fillText(`${DOC[0].no} 至 ${DOC[DOC.length-1].no}`,340,372);
  const ct=new T.CanvasTexture(cv);ct.colorSpace=T.SRGBColorSpace;ct.anisotropy=8;
  const sc=document.createElement('canvas');sc.width=64;sc.height=884;{const c=sc.getContext('2d');c.fillStyle='#203a31';c.fillRect(0,0,64,884);c.fillStyle='#efe9d8';c.fillRect(6,150,52,330);c.fillStyle='#22302a';c.font='700 44px '+F;c.textAlign='center';[...'竣工圖冊'].forEach((s,i)=>c.fillText(s,32,212+i*72))}const st=new T.CanvasTexture(sc);st.colorSpace=T.SRGBColorSpace;st.anisotropy=8;
  // 盒子六面的順序是 +x -x +y -y +z -z；書背在 -x
  const lit=(o)=>patch(new T.MeshStandardMaterial({roughness:.75,envMapIntensity:.35,...o}),{}),green=lit({color:0x29493d}),page=lit({color:0xe6e0d0});
  const book=new T.Mesh(new T.BoxGeometry(w,h,t),[page,lit({map:st}),page,page,lit({map:ct,color:0xb4b4b4}),green]);book.castShadow=book.receiveShadow=true;scene.add(book);
  // ---- 眼前的圖紙 ----
  const ds=new T.Scene,dc=new T.PerspectiveCamera(50,1,.02,10),bm=(o)=>new T.MeshBasicMaterial({toneMapped:false,transparent:true,...o}),plane=(W,H,x=0,y=0)=>new T.PlaneGeometry(W,H).translate(x,y,0);
  const folder=new T.Group,cover=new T.Group,ink=[];{const add=(p,geo,m,z=0)=>{const o=new T.Mesh(geo,m);o.position.z=z;p.add(o);ink.push(m);return o};
    add(folder,plane(w,h),bm({color:0x3a5f50}),-t/2);cover.position.set(-w/2,0,t/2);add(cover,plane(w,h,w/2),bm({map:ct}));add(cover,plane(w,h,w/2),bm({color:0xd9d2bf,side:T.BackSide}));folder.add(cover);
    add(folder,new T.PlaneGeometry(t,h).rotateY(-PI/2),bm({map:st})).position.set(-w/2,0,0)}
  ds.add(folder);folder.renderOrder=0;
  // 每張圖對摺一次：橫式左右摺、直式上下摺，摺起來都是 A4 大小
  for(const p of DOC){const L=p.w>p.h,W=p.w,H=p.h,a=L?plane(W/2,H,W/4):plane(W,H/2,0,-H/4),b=L?plane(W/2,H,-W/4):plane(W,H/2,0,H/4);
    for(const[geo,s]of[[a,1],[b,0]]){const u=geo.attributes.uv;for(let i=0;i<4;i++)L?u.setX(i,(u.getX(i)+s)/2):u.setY(i,(u.getY(i)+1-s)/2)}
    p.L=L;p.g=new T.Group;p.in=new T.Group;p.g.add(p.in);p.flap=new T.Group;p.m=[bm({color:0xf4f1e8}),bm({color:0xffffff}),bm({color:0xf3f0e8,side:T.BackSide})];p.in.add(new T.Mesh(a,p.m[0]),p.flap);p.flap.add(new T.Mesh(b,p.m[1]),new T.Mesh(b,p.m[2]));p.g.visible=false;ds.add(p.g)}
  // SVG 要用到才轉成貼圖，只留目前這張和前後各一張
  const maxT=min(gl.capabilities.maxTextureSize,touch?3072:4608);
  async function load(i){const p=DOC[i];if(!p||p.tex||p.busy)return;p.busy=true;try{const k=maxT/Math.max(...p.mm),im=new Image,u=URL.createObjectURL(new Blob([p.svg.replace(p.raw,`width="${p.mm[0]*k}" height="${p.mm[1]*k}"`)],{type:'image/svg+xml'}));im.src=u;await im.decode();
      const c=document.createElement('canvas');c.width=Math.round(p.mm[0]*k);c.height=Math.round(p.mm[1]*k);const q=c.getContext('2d');q.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);if(abs(i-S.i)>1)return;
      p.tex=new T.CanvasTexture(c);p.tex.colorSpace=T.SRGBColorSpace;p.tex.anisotropy=gl.capabilities.getMaxAnisotropy();p.tex.onUpdate=()=>{c.width=c.height=1;p.tex.onUpdate=null};for(const m of[p.m[0],p.m[1]]){m.map=p.tex;m.needsUpdate=true}gl.initTexture(p.tex)}
    catch(e){console.warn('圖紙載入失敗',e)}finally{p.busy=false}}
  function trim(){DOC.forEach((p,i)=>{if(abs(i-S.i)>1&&p.tex){for(const m of[p.m[0],p.m[1]]){m.map=null;m.needsUpdate=true}p.tex.dispose();p.tex=null}})}
  // ---- 狀態：tl 是動畫時間軸，dir 是抽出或收回 ----
  const S={on:false,dir:0,tl:0,i:0,z:1,zt:1,x:0,y:0,xt:0,yt:0,flip:null},T1=.75,T2=1.6,T3=3.1,A=V(),B=V(),q0=new T.Quaternion,q1=new T.Quaternion,m4=new T.Matrix4,one=V(1,1,1);
  // 整張圖剛好放進畫面時的距離；下方留給按鈕列
  const fit=p=>{const k=Math.tan(dc.fov*PI/360);return max(p.h/(2*k)/.8,p.w/(2*k*dc.aspect)/.94)};
  // 視線可以移到圖紙邊緣為止
  function clampView(p){const k=Math.tan(dc.fov*PI/360),d=fit(p)/S.zt,rx=max(p.w*.06,p.w/2-d*k*dc.aspect*.72),ry=max(p.h*.05,p.h/2-d*k*.72);S.rx=rx;S.ry=ry;S.xt=clamp(S.xt,-rx,rx);S.yt=clamp(S.yt,-ry,ry)}
  const label=()=>{const p=DOC[S.i];$('#rt').textContent=`${p.no}　${p.name}`;$('#rn').textContent=`${S.i+1}／${DOC.length}`;$('#rp').disabled=!S.i;$('#rx').disabled=S.i==DOC.length-1};
  const ready=()=>S.on&&S.dir>0&&S.tl>=T3;
  const api={S,DOC,book,get busy(){return S.on},ready,
    open(){if(S.on)return;S.on=true;S.dir=1;S.tl=0;S.z=S.zt=1;S.x=S.y=S.xt=S.yt=0;S.flip=null;label();load(S.i).then(()=>load(S.i+1)).then(()=>load(S.i-1));document.body.classList.add('read')},
    close(){if(!S.on||S.dir<0)return false;S.dir=-1;S.flip=null;S.xt=S.yt=0;S.zt=1;document.body.classList.remove('read');return true},
    turn(d){const n=S.i+d;if(!ready()||S.flip||!DOC[n])return false;S.flip={from:S.i,to:n,d,t:0};S.i=n;S.zt=1;S.xt=S.yt=0;label();trim();load(n).then(()=>load(n+d));return true},
    // 以畫面上的位移量移動視線；px 是像素
    pan(dx,dy,k=1){if(!ready())return;const p=DOC[S.i],u=2*Math.tan(dc.fov*PI/360)*fit(p)/S.z/innerHeight*k;S.xt+=dx*u;S.yt-=dy*u;clampView(p)},
    // 滑鼠沒有鎖定時，直接用游標在畫面上的位置決定看哪裡
    aim(u,v){if(!ready())return;clampView(DOC[S.i]);S.xt=S.rx*clamp(u*1.25,-1,1);S.yt=S.ry*clamp(v*1.25,-1,1)},
    zoom(f){if(!ready())return;S.zt=clamp(S.zt*f,1,7);clampView(DOC[S.i])},
    // 回傳要播放的聲音
    tick(dt){if(!S.on)return null;let snd=null;const o=S.tl;S.tl=clamp(o+dt*(reduce?12:S.dir>0?1:1.7)*S.dir,0,T3);const past=v=>(o-v)*(S.tl-v)<=0&&o!=S.tl;if(past(.12)||past(T1+.95))snd='p';if(S.dir<0&&S.tl<=0){S.on=false;S.dir=0;book.visible=true;book.position.set(PL.x,PL.y,PL.z);book.quaternion.identity();return'b'}
      const l=S.tl,pull=ss(0,T1,l),fly=ss(T1*.85,T2,l),open=ss(T2,T2+.6,l),drop=ss(T2+.45,T3-.2,l),un=ss(T2+.45,T3,l),e=1-exp(-dt*11);
      S.z=Math.exp(lerp(Math.log(S.z),Math.log(S.zt),e));S.x=lerp(S.x,S.xt,e);S.y=lerp(S.y,S.yt,e);
      dc.fov=cam.fov;dc.aspect=cam.aspect;cam.updateMatrixWorld();
      dc.setViewOffset(innerWidth,innerHeight,0,innerHeight*.05*un,innerWidth,innerHeight);
      const p=DOC[S.i],D=lerp(h/(2*Math.tan(dc.fov*PI/360))/.6,fit(p),un);
      // 場景裡的圖冊：先往外抽，再轉正飛到眼前
      A.set(PL.x-.27*pull,PL.y,PL.z);B.set(0,0,-D).applyMatrix4(cam.matrixWorld);A.lerp(B,fly);A.y+=sin(fly*PI)*.04;q1.setFromRotationMatrix(cam.matrixWorld);q0.identity().slerp(q1,fly);book.position.copy(A);book.quaternion.copy(q0);
      const a=ss(T2-.16,T2,l);book.visible=a<1;S.a=a;S.dim=ss(T1,T2+.4,l);
      // 疊在畫面上的圖冊：封面翻開後往下退場
      m4.compose(A,q0,one).premultiply(cam.matrixWorldInverse);m4.decompose(folder.position,folder.quaternion,folder.scale);folder.position.y-=drop*1.2;folder.position.z-=drop*.1;cover.rotation.y=-open*2.75;folder.visible=a>0&&drop<1;for(const m of ink)m.opacity=a;
      for(const c of DOC)c.g.visible=false;
      const put=(c,f,x=0,z=0,r=0)=>{const s=1-f;c.g.visible=a>.99||l>=T2;c.in.position.set(c.L?-c.w/4*s:0,c.L?0:c.h/4*s,0);c.g.rotation.set(0,0,(c.L?0:-PI/2)*s+r);c.g.position.set(-S.x*f+x,-S.y*f,z-lerp(D-t*.3,fit(c)/S.z,f));c.flap.rotation.set(c.L?0:s*PI*.995,c.L?s*PI*.995:0,0);const v=1-.3*sin(s*PI);c.m[1].color.set(0xf4f1e8).multiplyScalar(v);c.m[2].color.set(0xebe6d8).multiplyScalar(v)};
      if(S.flip){const f=S.flip;f.t=min(1,f.t+dt/(reduce?.01:.62));const k=ss(0,1,f.t),top=DOC[f.d>0?f.from:f.to],un2=DOC[f.d>0?f.to:f.from],m=f.d>0?k:1-k,W=2*Math.tan(dc.fov*PI/360)*fit(top)*dc.aspect;put(un2,1,0,-.012);put(top,1,-(W*.5+top.w*.62)*m,.004,.16*m);if(f.t>=1)S.flip=null}
      else put(p,un);
      return snd},
    draw(){if(!S.on||!S.a)return;const c=gl.autoClear;gl.autoClear=false;gl.setRenderTarget(null);gl.clearDepth();gl.render(ds,dc);gl.autoClear=c}};
  book.position.set(PL.x,PL.y,PL.z);
  return api}
