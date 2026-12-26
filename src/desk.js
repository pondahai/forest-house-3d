// ============ 二樓書桌：電腦與循環播放的助理對話（內容為預先寫好的示範，不連線） ============
const DK={x:-2.6,y:F+.74,z:-1.04};
function deskGeo(){
  const y=DK.y,x=DK.x,k=[.045,.048,.052],key=[.30,.30,.28],hi=[.42,.52,.22];
  // 螢幕腳座
  metal.box(x-.13,x+.13,y,y+.012,-1.12,-.92,1);metal.box(x-.03,x+.03,y,y+.36,-.965,-.945,1);
  // 滑鼠墊、鍵盤、滑鼠
  fabric.box(x-.46,x+.36,y,y+.004,-1.485,-1.185,1,[.05,.058,.055]);
  inner.box(x-.2,x+.23,y+.004,y+.02,-1.41,-1.265,1,k);
  for(let r=0;r<5;r++)for(let c=0;c<15;c++){if(r==0&&c>4&&c<10)continue;const a=x-.192+c*.0276,b=-1.403+r*.0268;inner.box(a,a+.0236,y+.02,y+.0285,b,b+.0228,1,c==0&&r==1||c==14&&r==4?hi:key)}
  inner.box(x-.192+5*.0276,x-.192+10*.0276-.004,y+.02,y+.0285,-1.403,-1.3802,1,key);
  // 主機
  const t0=-2.1,t1=-1.925;metal.box(t0,t1,y+.012,y+.42,-1.3,-.9,1);for(const a of[t0+.01,t1-.04])metal.box(a,a+.03,y,y+.012,-1.28,-.92,1);
  for(let i=0;i<15;i++)inner.box(t0+.014,t1-.014,y+.035+i*.025,y+.041+i*.025,-1.304,-1.3,1,[.09,.095,.1]);
  // 檯燈
  metal.tube([V(-3.27,y,-1.02),V(-3.27,y+.014,-1.02),V(-3.27,y+.016,-1.02)],[.075,.075,.01],20);
  metal.tube([V(-3.27,y+.01,-1.02),V(-3.3,y+.27,-.99),V(-3.29,y+.29,-1.0),V(-3.16,y+.43,-1.15)],[.007,.007,.007,.007],8);
  metal.tube([V(-3.175,y+.44,-1.13),V(-3.15,y+.425,-1.165),V(-3.115,y+.375,-1.2)],[.014,.03,.062],24);
  inner.bore([V(-3.173,y+.437,-1.132),V(-3.148,y+.421,-1.166),V(-3.115,y+.375,-1.2)],[.010,.027,.0605],24,1,()=>[.62,.605,.57]);
  // 馬克杯、筆記本
  inner.tube([V(-3.09,y,-1.13),V(-3.09,y+.004,-1.13),V(-3.09,y+.095,-1.13),V(-3.09,y+.0952,-1.13)],[.001,.038,.04,.036],20,1,()=>[.34,.37,.31]);inner.bore([V(-3.09,y+.095,-1.13),V(-3.09,y+.03,-1.13)],[.036,.035],20,1,()=>[.34,.37,.31]);
  inner.tube([V(-3.128,y+.075,-1.13),V(-3.155,y+.068,-1.13),V(-3.155,y+.03,-1.13),V(-3.128,y+.022,-1.13)],[.005,.005,.005,.005],7,1,()=>[.34,.37,.31]);
  inner.tube([V(-3.09,y+.078,-1.13),V(-3.09,y+.08,-1.13)],[.036,.001],18,1,()=>[.03,.015,.008]);
  fabric.box(-3.34,-3.13,y,y+.016,-1.46,-1.31,1,[.045,.09,.08]);fabric.box(-3.337,-3.132,y+.003,y+.013,-1.463,-1.313,1,[.6,.58,.52])}

const TALK=[
 {t:'樹蕨葉尖焦枯',u:'陽台的樹蕨葉尖有點焦，幫我看看。',a:'我先看這兩天的環境紀錄。',s:[['讀取陽台溫濕度','午後濕度 58%'],['比對樹蕨照護資料','建議 70% 以上'],['調整噴霧排程','11:00、15:00']],b:'午後風大又乾，葉尖失水了。我每天加了兩次噴霧，一週後再拍照比對。'},
 {t:'朋友傍晚來訪',u:'傍晚有朋友來，山路好走嗎？',a:'我查一下天氣，也檢查步道燈。',s:[['查詢山區天氣','17:00 後起霧'],['檢查步道燈','8 盞正常，1 盞不亮'],['設定步道燈','提早到 16:30']],b:'五點後會起霧，建議四點半前上山。步道燈會提早亮，第 6 盞記得換燈泡。'},
 {t:'今天的鳥叫聲',u:'把今天的鳥叫聲整理成清單。',a:'好，我從清晨的錄音開始聽。',s:[['讀取屋外錄音','6 小時'],['辨識鳥種','找到 7 種'],['寫入觀察筆記','已存檔']],b:'今天錄到七種，最常出現的是五色鳥，清晨五點半最熱鬧。清單放進觀察筆記了。'}];
// 管家機器人的狀態：[面板顯示, 推播全文, 紀錄短句]；後兩項留空就不推播
const RBMSG={charge:['充電中','四圈都做完了，回來充電。','回來充電'],patrol:['巡邏中','充飽電了，開始第一圈巡邏。','開始巡邏'],fly:['看蝴蝶','門口飛來一隻蝴蝶，我停下來看看。','看見蝴蝶'],patrol2:['巡邏中'],
  takeBroom:['拿掃把','第一圈巡完，屋外一切正常。','巡邏完成'],goSweep:['前往門口'],sweep:['掃落葉','開始掃門口的落葉。','開始掃地'],swept:['收掃把','','掃完落葉'],hangBroom:['掛回掃把'],toCan:['去拿花灑'],takeCan:['拿花灑'],goPour:['前往澆花','拿好花灑，準備去門口澆花。','拿好花灑'],
  pourA:['澆花','正在澆門口的三盆植物。','開始澆花'],pourB:['澆花'],poured:['收花灑','三盆植物都澆好了。','澆花完成'],putCan:['放回花灑'],goShelf:['前往書架','接下來進屋整理一樓的書架。','去整理書架'],tidy:['整理書架','我在書架前，先看看哪些書放歪了。','檢查書架'],tidied:['返回充電','','書架整理好'],goIn:['進屋陪伴','','進屋陪伴'],goOut:['準備出門','天亮了，雨也停了，我準備出門工作。','恢復室外'],dropBroom:['放下掃把'],dropCan:['放下花灑'],pickBroom:['拿起掃把'],pickCan:['拿起花灑'],
  goRead:['走回書架','陽台看過了，我回一樓看書。','陽台正常'],takeBook:['挑一本書'],read:['看書','我在一樓書架前看書，想聊就過來。','開始看書'],talk:['陪你聊書'],putBook:['把書放回'],goKitchen:['前往廚房','書看到一個段落，我去屋裡巡一圈。','室內巡視'],lookKitchen:['觀察廚房'],
  goToilet:['前往廁所','廚房看過了，沒有異狀。','廚房正常'],lookToilet:['觀察廁所'],goHost:['上樓','廁所看過了，沒有異狀。','廁所正常'],lookHost:['觀察主機室'],goBalcony:['前往陽台','主機室看過了，沒有異狀。','主機正常'],lookBalcony:['觀察陽台'],stop:['停下等候','前面有人，我先停下來等。','停下等人']};
function deskLive(scene,M){
  const W2=1024,H2=576,cv=document.createElement('canvas');cv.width=W2;cv.height=H2;const g=cv.getContext('2d'),fnt=(s,w=400)=>g.font=`${w} ${s}px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif`;
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
  for(const d of TALK){let t=.8;d.k={u0:t,u1:t+=d.u.length*.12};d.k.send=t+=.5;d.k.a0=t+=1.1;d.k.a1=t+=d.a.length*.06;d.k.s=d.s.map(()=>{const a=t+=.35;t+=1.7;return[a,t]});d.k.b0=t+=.8;d.k.b1=t+=d.b.length*.07;d.k.end=t+=5.5}
  const total=TALK.reduce((s,d)=>s+d.k.end,0);
  const rr2=(x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);g.fill()},tx=(s,x,y,c)=>{g.fillStyle=c;g.fillText(s,x,y)};
  const wrap=(s,w)=>{const o=[];let l='';for(const c of s){if(g.measureText(l+c).width>w&&!'，。、？'.includes(c)){o.push(l);l=''}l+=c}o.push(l);return o};
  const part=(s,a,b,t)=>[...s].slice(0,floor(clamp((t-a)/(b-a))*s.length+1e-6)).join('');
  let busy=0,ro=null,st=null,key='',held=0,lt=0,toast=null;const log=[];
  // 每一幀都記錄事件，人不在二樓時也不會漏掉
  function watch(){st=ro.status();const now=ro.S.t,dt=now-lt;lt=now;held=st.stop?held+dt:0;
    const push=k=>{const m=RBMSG[k],s=k=='swept'?`門口掃好了，掃走 ${st.left} 片落葉。`:k=='tidied'?(st.books?`書架整理好了，排好 ${st.books} 本書。`:'書架很整齊，今天不用整理。'):k=='goIn'?(st.why=='rain'?'下雨了，我先進屋陪你。':'天黑了，我進屋陪你。'):m[1];if(!s)return;log.unshift({t:now,s:m[2]});log.length=min(log.length,3);toast={s,t:now,at:null}};
    if(st.stop){if(held>1&&held-dt<=1)push('stop')}else if(st.k!=key){if(key&&key!='talk'&&!(/^go(In|Out)$/.test(st.k)&&/^(drop|pick|hang|put)(Broom|Can)/.test(key)))push(st.k);key=st.k}}
  // 左欄：狀態、圈數、電量、最近三則紀錄
  function side(){if(!st)return;const now=ro.S.t,on=held>1,c=on?'#e8c069':'#c6e27c';g.fillStyle='#2b3f34';g.fillRect(16,264,174,2);
    fnt(16);tx('管家機器人',24,288,'#8fa08e');g.globalAlpha=.55+.45*sin(now*3);rr2(172,283,10,10,5,c);g.globalAlpha=1;
    fnt(24,700);tx(RBMSG[on?'stop':st.k][0],24,320,'#f1f6ea');fnt(17);tx(st.mode=='in'?st.k=='goOut'?'恢復室外模式':'室內陪伴模式':st.k=='charge'?'充飽後開始第 1 圈':`第 ${st.lap} 圈，共 4 圈`,24,350,'#a5b3a2');
    const b=Math.round(st.bat);rr2(24,370,112,10,5,'#2b3f34');rr2(24,370,1.12*b,10,5,st.k=='charge'?'#e8c069':'#c6e27c');g.textAlign='right';fnt(16);tx(b+'%',184,375,'#c0d0bc');g.textAlign='left';
    log.forEach((l,i)=>{const y=410+i*31,a=floor((now-l.t)/60);fnt(17);tx(l.s,24,y,i?'#a5b3a2':'#e9f0e2');g.textAlign='right';fnt(15);tx(a?a+' 分前':'剛剛',188,y,'#8fa08e');g.textAlign='left'})}
  // 右上角推播：滑入，停留約七秒後收回
  function pop(){if(!toast)return;const now=ro.S.t;toast.at??=now;const a=now-toast.at,LIFE=7;if(a>LIFE){toast=null;return}
    const e=ss(0,.35,a)*(1-ss(LIFE-.35,LIFE,a)),w=500,x=W2-(w+18)*e,y=16;g.save();g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=22;g.shadowOffsetY=6;rr2(x,y,w,88,12,'#eef3e6');g.restore();
    rr2(x+16,y+20,48,48,11,'#16200f');rr2(x+26,y+34,28,20,8,'#eef3e6');rr2(x+30,y+38,20,12,5,'#16200f');rr2(x+33,y+43,14,2.5,1,'#c6e27c');
    fnt(17,600);tx('管家機器人',x+80,y+27,'#34432f');fnt(16);g.textAlign='right';const m=floor((now-toast.t)/60);tx(m?m+' 分前':'剛剛',x+w-18,y+27,'#34432f');g.textAlign='left';fnt(23,600);tx(toast.s,x+80,y+59,'#16200f')}
  function paint(time){let t=time%total,n=0;while(t>=TALK[n].k.end){t-=TALK[n].k.end;n++}const d=TALK[n],k=d.k,spin=time*5;busy=t>k.send&&t<k.b1?1:0;g.textBaseline='middle';
    g.fillStyle='#1b2b22';g.fillRect(0,0,W2,H2);g.fillStyle='#121e18';g.fillRect(0,0,206,H2);
    fnt(23,700);tx('山屋助理',24,36,'#e9f0e2');fnt(16);tx('對話',24,84,'#8fa08e');
    TALK.forEach((q,i)=>{if(i==n)rr2(10,104+i*50,186,42,6,'#24352b');fnt(19,i==n?600:400);tx(q.t,24,126+i*50,i==n?'#f1f6ea':'#a5b3a2')});
    rr2(24,H2-41,10,10,5,busy?'#c6e27c':'#6f8570');fnt(17);tx(busy?'執行中':'待命',44,H2-35,'#a5b3a2');side();
    const X=232,R2=W2-26,ww=R2-X;let y=26;
    if(t>k.send){fnt(27);const w=g.measureText(d.u).width+36;rr2(R2-w,y,w,54,10,'#c6e27c');tx(d.u,R2-w+18,y+28,'#16200f');y+=78;
      if(t<k.a0){for(let i=0;i<3;i++){g.globalAlpha=.3+.7*max(0,sin(spin*1.2-i*.8));rr2(X+i*20,y+8,11,11,6,'#c9d6c4')}g.globalAlpha=1}
      else{fnt(27);tx(part(d.a,k.a0,k.a1,t),X,y+14,'#f2f8ec');y+=50}
      const vis=k.s.filter(s=>t>=s[0]).length;if(vis){rr2(X,y,ww,vis*50+12,8,'#263a2f');for(let i=0;i<vis;i++){const yy=y+31+i*50,ok=t>=k.s[i][1];g.lineWidth=3;g.lineCap='round';g.beginPath();
          if(ok){g.strokeStyle='#c6e27c';g.moveTo(X+18,yy);g.lineTo(X+24,yy+6);g.lineTo(X+34,yy-7)}else{g.strokeStyle='#e8c069';g.arc(X+26,yy,8,spin,spin+4.2)}g.stroke();
          fnt(24);tx(d.s[i][0],X+50,yy,ok?'#dbe5d5':'#f3e3bd');if(ok){g.textAlign='right';fnt(22);tx(d.s[i][1],R2-18,yy,'#c0d0bc');g.textAlign='left'}}y+=vis*50+34}
      if(t>=k.b0){fnt(27);const full=wrap(d.b,ww);let left=floor(clamp((t-k.b0)/(k.b1-k.b0))*d.b.length+1e-6);for(const l of full){const s=l.slice(0,left);tx(s,X,y+14,'#f3f8ee');if(left<l.length&&left>=0){rr2(X+g.measureText(s).width+4,y+3,3,23,0,'#c6e27c');break}left-=l.length;y+=42}}}
    rr2(X,H2-74,ww,50,10,'#2b3f34');fnt(24);const q=t<k.send?part(d.u,k.u0,k.u1,t):'';if(q)tx(q,X+18,H2-48,'#f1f6ea');else tx('輸入訊息',X+18,H2-48,'#8fa08e');
    if(t<k.send&&floor(time*2)%2==0)rr2(X+18+(q?g.measureText(q).width+3:-6),H2-60,2,24,0,'#c6e27c');
    pop();tex.needsUpdate=true}
  // 螢幕本體略向後仰
  const G=new T.Group;G.position.set(DK.x,DK.y+.4,DK.z);G.rotation.set(-.15,PI,0);const bez=new T.Mesh(new GB().box(-.413,.413,-.238,.238,-.024,0,1).geo(),M.metal);bez.castShadow=true;bez.receiveShadow=true;
  const scr=new T.Mesh(new T.PlaneGeometry(.804,.452),new T.MeshBasicMaterial({map:tex,color:new T.Color(1.55,1.55,1.55)}));scr.position.z=.0015;G.add(bez,scr);scene.add(G);
  // 滑鼠
  const ms=new T.Mesh(new T.SphereGeometry(1,18,12,0,2*PI,0,PI/2),new T.MeshStandardMaterial({color:0x2a2d2c,roughness:.45,envMapIntensity:.4}));ms.scale.set(.031,.034,.055);ms.position.set(DK.x-.32,DK.y+.004,-1.33);scene.add(ms);
  // 主機風扇光圈、螢幕在桌面上的柔光
  const rg=new T.MeshBasicMaterial({color:new T.Color(.5,1.1,.8)});for(const h of[.135,.3]){const o=new T.Mesh(new T.TorusGeometry(.055,.0028,6,40),rg);o.position.set(-2.0125,DK.y+h,-1.306);scene.add(o)}
  const gc=document.createElement('canvas');gc.width=gc.height=64;{const q=gc.getContext('2d'),r=q.createRadialGradient(32,64,2,32,64,62);r.addColorStop(0,'#7fa58c');r.addColorStop(1,'#000');q.fillStyle=r;q.fillRect(0,0,64,64)}
  const gl2=new T.Mesh(new T.PlaneGeometry(1.0,.42),new T.MeshBasicMaterial({map:new T.CanvasTexture(gc),blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.16,fog:false}));gl2.rotation.set(-PI/2,0,PI);gl2.rotation.set(-PI/2,0,0);gl2.scale.y=-1;gl2.material.side=T.DoubleSide;gl2.position.set(DK.x,DK.y+.0055,-1.27);gl2.renderOrder=940;scene.add(gl2);
  let next=0;paint(reduce?TALK[0].k.b1+1:0);
  return{paint,total,TALK,tex,log,get key(){return key},tick(n,cam,robot){if(reduce){if(!ro){ro=robot;st=ro.status();paint(TALK[0].k.b1+1)}return}ro=robot;watch();if(n<next)return;const p=cam.position,d=hypot(p.x-DK.x,p.z-DK.z);if(!inSecret(p.x,p.y,p.z)&&(p.y<F+.5||p.z>-.8||d>7))return;/* 密室的電腦共用這張畫面 */next=n+66;paint(n/1000);const e=busy?.75+.35*sin(n*.005):.6;rg.color.setRGB(.5*e,1.1*e,.8*e)}}}
