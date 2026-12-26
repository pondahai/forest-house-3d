// ============ 會自動開關的門 ============
// 走近時若關著就自動打開；自動打開的門，人和機器人都離開後會自動關上。按 E 讓門一直開著，再按一次恢復自動
// opt：manual 只能按 E 開關（r 是按得到的距離，away 是走多遠後自動關上）；zone 是人要在的 x 範圍，避免隔牆觸發；nobot 表示機器人經過不會觸發；r 也可縮小自動門的感應範圍
// leaf：lid 是繞 z 軸掀起的蓋子；off 是清水模門片的原位，讓花紋跟著門片走
// leaf：swing 以門軸為原點、門片沿 +x，a0 關、a1 開（度）；slide 以 d0 關、d1 開的位移移動
const DOORS=[];
function door(name,c,shut,leaves,ext=false,opt={}){const d={...opt,name,c:V(...c),ext,o:0,v:0,near:false,held:false,wait:0,box:[],shut:[...shut]};COL.push(d.sc=[...shut]);
  d.leaves=leaves.map(l=>{const g={},G=k=>g[k]??=new GB;l.make(G);const oc=l.open&&[...l.open];if(oc)COL.push(oc);return{...l,g,oc,top:l.open?.[3]}});DOORS.push(d);return d}
function doorsLive(scene,M,glM,bamM,gl){
  const mats={metal:M.metal,wood:M.wood,inner:M.inner,glass:glM,bam:bamM},glass=[];
  for(const d of DOORS)for(const l of d.leaves){l.o=new T.Group;for(const k in l.g){const m=new T.Mesh(l.g[k].geo(),k=='conc'?M.concAt(l.off):mats[k]);if(k=='glass'){m.renderOrder=950;glass.push(m)}else m.castShadow=m.receiveShadow=true;l.o.add(m)}scene.add(l.o)}
  function pose(d){const e=ss(0,1,d.o);for(const l of d.leaves){if(l.swing){l.o.position.set(...l.swing);l.o.rotation[l.lid?'z':'y']=lerp(l.a0,l.a1,e)*PI/180}else l.o.position.set(lerp(l.d0[0],l.d1[0],e),0,lerp(l.d0[1],l.d1[1],e));if(l.oc)l.oc[3]=d.o>.6?l.top:-99}d.sc[3]=d.o<.6?d.shut[3]:-99}
  for(const d of DOORS)pose(d);
  let cur=null;
  return{DOORS,glass,get cur(){return cur},
    toggle(){if(!cur)return null;cur.held=!cur.held;return cur},
    // P 是人；r 是機器人的位置，走動時才會觸發感應。keep 為真時前門與兩側拉門保持打開（原圖光線）。回傳需要播放的聲音位置
    tick(dt,P,r,keep,busy){const snd=[];let bd=2.1;cur=null;
      for(const d of DOORS){const dx=P.x-d.c.x,dz=P.z-d.c.z,q=hypot(dx,dz),lv=abs(P.y-d.c.y)<1.5,rq=abs(r.y-d.c.y)<1.5?hypot(r.x-d.c.x,r.z-d.c.z):99;
        if(d.manual){const e=q-3-.6*(-sin(P.yaw)*(d.c.x-P.x)-cos(P.yaw)*(d.c.z-P.z))/(q+.05);if(lv&&q<d.r&&e<bd&&(!d.plans||sin(P.yaw)*dx+cos(P.yaw)*dz>.35*q)&&(!d.zone||P.x>d.zone[0]&&P.x<d.zone[1])){bd=e;cur=d}if(d.held&&d.away&&!busy&&(!lv||q>d.away))d.held=false}
        else if(lv&&q<min(bd,d.r??9)){bd=q;cur=d}
        const near=d.manual?false:d.r?lv&&q<(d.near?d.r+.3:d.r):lv&&q<(d.near?2.35:1.9)||rq<.65||r.v>.05&&rq<(d.near?1.9:1.5);if(near)d.wait=1;else d.wait=max(0,d.wait-dt);d.near=near;
        const want=d.held||near||d.wait>0||keep&&d.ext&&d.c.z>-6?1:0;if(want==d.o)continue;
        if(d.o==0||d.o==1)snd.push([d.c.x,d.c.z,d.c.y]);d.o=reduce?want:clamp(d.o+Math.sign(want-d.o)*dt/(want?.6:.95));pose(d);if(d.ext&&d.o==want)gl.shadowMap.needsUpdate=true}
      return snd}}}
