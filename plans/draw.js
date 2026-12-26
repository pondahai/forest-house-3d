// 產生竣工平面圖與剖面圖（A3，1:50）：node plans/draw.js
const fs=require('fs'),path=require('path'),G=require('./extract.js');
const K=20;let OX=232,OZ=284;const X=x=>+(OX+x*K).toFixed(2),Z=z=>+(OZ+z*K).toFixed(2),n=v=>+v.toFixed(2);
let o=[];const w=s=>o.push(s),E=1e-6;
const box=(x0,x1,z0,z1,c='f',r=0)=>w(`<rect class="${c}" x="${X(x0)}" y="${Z(z0)}" width="${n((x1-x0)*K)}" height="${n((z1-z0)*K)}"${r?` rx="${r}"`:''}/>`);
const line=(x0,z0,x1,z1,c='t')=>w(`<line class="${c}" x1="${X(x0)}" y1="${Z(z0)}" x2="${X(x1)}" y2="${Z(z1)}"/>`);
const poly=(p,c='f',close=true,fill)=>w(`<path class="${c}"${fill?` style="fill:${fill}"`:''} d="M${p.map(q=>X(q[0])+' '+Z(q[1])).join('L')}${close?'Z':''}"/>`);
const circ=(x,z,r,c='f')=>w(`<circle class="${c}" cx="${X(x)}" cy="${Z(z)}" r="${n(r*K)}"/>`);
const ell=(x,z,a,b,c='f')=>w(`<ellipse class="${c}" cx="${X(x)}" cy="${Z(z)}" rx="${n(a*K)}" ry="${n(b*K)}"/>`);
const text=(x,z,s,c='l',e='')=>s.split('|').forEach((q,i)=>w(`<text class="${c}" x="${X(x)}" y="${n(Z(z)+i*(c=='r'?4.6:2.9))}"${e}>${q}</text>`));
// 平面座標（mm）用的
const mt=(x,y,s,c='l',e='')=>w(`<text class="${c}" x="${n(x)}" y="${n(y)}"${e}>${s}</text>`),ml=(a,b,c,d,k='d')=>w(`<line class="${k}" x1="${n(a)}" y1="${n(b)}" x2="${n(c)}" y2="${n(d)}"/>`);
const room=(x,z,name,sub)=>{text(x,z,name,'r');if(sub)w(`<text class="s" x="${X(x)}" y="${n(Z(z)+3.6)}">${sub}</text>`)};
const area=(a,b)=>`${a.toFixed(2)} × ${b.toFixed(2)} m　${(a*b).toFixed(1)} m²`;
const arrow=(p,c='a')=>w(`<path class="${c}" marker-end="url(#ar)" d="M${p.map(q=>X(q[0])+' '+Z(q[1])).join('L')}"/>`);
// 尺寸鏈（單位公分）
const dimH=(xs,y,from)=>{ml(X(xs[0])-1.5,y,X(xs[xs.length-1])+1.5,y);xs.forEach((x,i)=>{ml(X(x),y-1.4,X(x),y+1.4,'e');ml(X(x)-.9,y+.9,X(x)+.9,y-.9,'k');if(i){const c=Math.round((x-xs[i-1])*100),m=(X(x)+X(xs[i-1]))/2,sm=(x-xs[i-1])*K<6;mt(m,y-(sm?3.4:1.1),c,'n')}})};
const dimV=(zs,x)=>{ml(x,Z(zs[0])-1.5,x,Z(zs[zs.length-1])+1.5);zs.forEach((z,i)=>{ml(x-1.4,Z(z),x+1.4,Z(z),'e');ml(x-.9,Z(z)+.9,x+.9,Z(z)-.9,'k');if(i){const c=Math.round((z-zs[i-1])*100),m=(Z(z)+Z(zs[i-1]))/2,sm=(z-zs[i-1])*K<6,q=x-(sm?3.4:1.1);mt(q,m,c,'n',` transform="rotate(-90 ${n(q)} ${n(m)})"`)}})};
// 牆：扣掉和 fl~fl+2.1 有交集的開口；門洞留空，其餘畫窗
const DOORHOLE=[[-1.83,-.55],[-6.45,-5.65],[-1.4,-.68],[-7.54,-6.94],[-6.0,-5.2],[-6.42,-5.68]];
function walls(fl){
  const wins=[];
  for(const q of G.WALLS){if(q.y0>fl+1||q.y1<fl+2)continue;const hs=q.holes.filter(h=>h[2]<fl+2.4&&h[3]>fl+.1).sort((a,b)=>a[0]-b[0]);let a=q.a0;const seg=(p,r)=>{if(r-p>E)q.axis=='x'?box(p,r,q.t0,q.t1,'w'):box(q.t0,q.t1,p,r,'w')};
    for(const h of hs){seg(a,h[0]);a=h[1];if(!DOORHOLE.some(d=>Math.abs(d[0]-h[0])+Math.abs(d[1]-h[1])<E))wins.push([q,h])}seg(a,q.a1)}
  for(const[q,h]of wins){const c=h[2]>fl+1.3?'g hi':'g',m=(q.t0+q.t1)/2,slide=q.axis=='z'&&h[0]==-4.3&&fl>-1;
    q.axis=='x'?box(h[0],h[1],q.t0,q.t1,c):box(q.t0,q.t1,h[0],h[1],c);if(slide){for(let i=0;i<3;i++)if(i!=1)line(m-.02+(i?.04:0),-4.3+i,m-.02+(i?.04:0),-3.3+i,'gl');continue}
    q.axis=='x'?line(h[0],m,h[1],m,'gl'):line(m,h[0],m,h[1],'gl')}doors(fl)}
function doors(fl,skip=[]){for(const d of G.DOORS){if(Math.abs(d.y-fl)>.1||skip.includes(d.name)||/箱/.test(d.name))continue;
  for(const l of d.leaves){if(l.lid)continue;if(l.swing){const[hx,,hz]=l.swing,L=l.b[1],P=a=>[hx+Math.cos(a*Math.PI/180)*L,hz-Math.sin(a*Math.PI/180)*L],p=P(l.a0),q=P(l.a1);
      w(`<path class="arc" d="M${X(p[0])} ${Z(p[1])}A${n(L*K)} ${n(L*K)} 0 0 ${l.a1<l.a0?1:0} ${X(q[0])} ${Z(q[1])}"/>`);line(hx,hz,q[0],q[1],'dl')}
    else{const[a,b,c,e]=l.b,s=k=>[a+k[0],b+k[0],c+k[1],e+k[1]];box(...s(l.d0),'sl');box(...s(l.d1),'sl op')}}}}
const chair=(x,z,face)=>{const a=face+Math.PI,s=Math.sin(a),c=Math.cos(a),R=(u,v)=>[x+u*c+v*s,z-u*s+v*c];poly([R(-.23,-.22),R(.23,-.22),R(.23,.22),R(-.23,.22)]);poly([R(-.23,.17),R(.23,.17),R(.23,.24),R(-.23,.24)],'f2')};
const plant=(x,z,r=.2)=>{circ(x,z,r,'pl');for(let i=0;i<6;i++){const a=i*Math.PI/3;line(x,z,x+Math.cos(a)*r,z+Math.sin(a)*r,'pl')}};
const ext=(x,z)=>{circ(x,z,.07,'ex');w(`<text class="xt" x="${X(x)}" y="${n(Z(z)+.65)}">滅</text>`)};
const sofa=(x0,x1,z0,z1,back,nn,arm=.18)=>{box(x0,x1,z0,z1,'f',1);box(x0,x1,z0,z0+back,'f2');box(x0,x0+arm,z0+back,z1);box(x1-arm,x1,z0+back,z1);for(let i=1;i<nn;i++){const x=x0+arm+(x1-x0-2*arm)*i/nn;line(x,z0+back,x,z1)}};
const bars=(x0,x1,z0,z1,nn,c='t')=>{for(let i=0;i<=nn;i++)line(x0+(x1-x0)*i/nn,z0,x0+(x1-x0)*i/nn,z1,c)};
const zig=(x,z0,z1)=>{const m=(z0+z1)/2;poly([[x+.12,z0-.06],[x+.03,m-.1],[x+.1,m-.03],[x-.1,m+.03],[x-.03,m+.1],[x-.12,z1+.06]],'brk',false)};
const level=(x,z,s)=>{const a=X(x),b=Z(z);w(`<path class="k" d="M${a} ${b}l-1.6 -2.2h3.2zM${a-1.6} ${n(b-2.2)}h13"/>`);mt(a+2.4,b-3.1,s,'lv')};

function sheet(file,no,title,fl,notes,draw,land){
  const PW=land?420:297,PH=land?297:420,R=PW-18;
  o=[];draw();if(process.env.CHECK)for(const c of G.COL)if(c[2]<fl+1.2&&c[3]>fl+.05&&c[0]>-10&&c[4]>-12)w(`<rect x="${X(c[0])}" y="${Z(c[4])}" width="${n((c[1]-c[0])*K)}" height="${n((c[5]-c[4])*K)}" fill="#e00" fill-opacity=".18" stroke="#e00" stroke-width=".25"/>`);const body=o.join('\n');o=[];
  // 標題與圖框
  mt(18,20,title,'T');mt(18,27,`山林清水模小屋　${land?'竣工剖面圖':'竣工平面圖'}`,'T2');mt(R,20,no,'T e');mt(R,27,'比例 1:50（A3 '+(land?'橫':'直')+'式）　尺寸單位：公分','T2 e');
  ml(18,31,R,31,'k');
  const y=land?257:368;ml(18,y,R,y,'k');mt(18,y+6.5,'說明','h');notes.forEach((q,i)=>mt(18,y+12+i*4.4,q,'nt'));
  // 比例尺與圖例
  const bx=R-80;mt(bx,y+6.5,'圖例','h');for(let i=0;i<4;i++)w(`<rect x="${bx+i*20}" y="${y+(land?28.5:33)}" width="20" height="1.6" fill="${i%2?'#fff':'#1f2a2c'}" stroke="#1f2a2c" stroke-width=".2"/>`);for(let i=0;i<5;i++)mt(bx+i*20,y+(land?27.6:32),i+(i==4?' m':''),'n');
  if(land){const q=[['#3b4644','剖到的清水模'],['#c9a877','剖到的木作'],['#8f9b98','剖到的其他物件'],['#eceeec','後方看到的物件'],['url(#so)','土層']];q.forEach((e,i)=>{const X0=bx+(i%2)*40,Y0=y+10+(i>>1)*5.5;w(`<rect x="${X0}" y="${Y0}" width="8" height="3" fill="${e[0]}" stroke="#5f6e6b" stroke-width=".15"/>`);mt(X0+10,Y0+2.5,e[1],'nt')})}else{
  w(`<rect class="w" x="${bx}" y="${y+10}" width="9" height="3"/><rect class="g" x="${bx}" y="${y+15.5}" width="9" height="3"/><line class="gl" x1="${bx}" x2="${bx+9}" y1="${y+17}" y2="${y+17}"/><rect class="o" x="${bx}" y="${y+21}" width="9" height="3"/><circle class="ex" cx="${bx+46}" cy="${y+11.5}" r="1.4"/><text class="xt" x="${bx+46}" y="${y+12.15}">滅</text><rect class="sl op" x="${bx+42}" y="${y+16.4}" width="8" height="1.3"/>`);
  mt(bx+11,y+12.5,'清水模牆','nt');mt(bx+11,y+18,'窗','nt');mt(bx+11,y+23.5,'上方或下方物件','nt');mt(bx+52,y+12.5,'滅火器','nt');mt(bx+52,y+18,'拉門開啟位置','nt');
  }
  mt(18,PH-10,'依 3D 場景的實際尺寸繪製，供瀏覽與設計參考，不能作為施工或建築申請用圖。','nt');mt(land?bx-10:R,PH-10,'2026-12-26','nt e');
  const css=`text{font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif;fill:#1f2a2c;text-anchor:middle}
.T{font-size:7px;font-weight:700;text-anchor:start}.T2{font-size:3.4px;text-anchor:start;fill:#55625f}.h{font-size:3.6px;font-weight:700;text-anchor:start}.nt{font-size:2.9px;text-anchor:start}.e{text-anchor:end!important}
.r{font-size:4.2px;font-weight:700}.s{font-size:2.5px;fill:#55625f}.l{font-size:2.3px;fill:#3f4c4a}.n{font-size:2.5px}.lv{font-size:2.7px;text-anchor:start}.xt{font-size:1.8px;fill:#fff}
.r,.s,.l,.lv{paint-order:stroke;stroke:#fff;stroke-width:.9px;stroke-linejoin:round}
.w{fill:#3b4644;stroke:#3b4644;stroke-width:.06}.g{fill:#fff;stroke:#1f2a2c;stroke-width:.25}.hi{stroke-dasharray:1.2 .7}.gl{stroke:#2b7a94;stroke-width:.4}
.f{fill:#fff;stroke:#5f6e6b;stroke-width:.22}.f2{fill:#e6eae7;stroke:#5f6e6b;stroke-width:.22}.t{stroke:#5f6e6b;stroke-width:.2;fill:none}.o{fill:none;stroke:#5f6e6b;stroke-width:.25;stroke-dasharray:1.4 .8}
.pl{fill:none;stroke:#5d8a5f;stroke-width:.22}.path{fill:none;stroke:#efece3;stroke-linejoin:round;stroke-linecap:round}.dk{fill:#f7f1e7;stroke:#a08a69;stroke-width:.25}.dkl{stroke:#d5c5a9;stroke-width:.15}.sb{fill:#eef0ee;stroke:#8b9794;stroke-width:.25}.rl{stroke:#1f2a2c;stroke-width:.35;fill:none}
.arc{fill:none;stroke:#1f2a2c;stroke-width:.18}.dl{stroke:#1f2a2c;stroke-width:.6}.sl{fill:#1f2a2c}.op{fill:none;stroke:#1f2a2c;stroke-width:.2;stroke-dasharray:.8 .5}.a{fill:none;stroke:#1f2a2c;stroke-width:.3}.brk{fill:none;stroke:#1f2a2c;stroke-width:.35}
.d{stroke:#55625f;stroke-width:.18}.e{stroke:#55625f;stroke-width:.18}text.e{stroke:none}.k{stroke:#1f2a2c;stroke-width:.35;fill:none}.ex{fill:#c5281c}.cl{stroke:#c5281c;stroke-width:.6}.cm{font-size:3.6px;font-weight:700;fill:#c5281c}`;
  const head=`<svg xmlns="http://www.w3.org/2000/svg" width="${PW}mm" height="${PH}mm" viewBox="0 0 ${PW} ${PH}"><title>${no} ${title}</title><style>${css}</style><defs><pattern id="so" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3" height="3" fill="#f1ebdf"/><path d="M0 0V3" stroke="#cbbb9d" stroke-width=".35"/></pattern><marker id="ar" viewBox="0 0 6 6" refX="5.4" refY="3" markerWidth="2.6" markerHeight="2.6" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 .6L6 3L0 5.4Z" fill="#1f2a2c"/></marker><clipPath id="site"><rect x="${X(-9.75)}" y="${Z(-11.7)}" width="${n(11.35*K)}" height="${n(14.3*K)}"/></clipPath></defs><rect width="${PW}" height="${PH}" fill="#fff"/>`;
  fs.writeFileSync(path.join(__dirname,file),head+'\n'+o.join('\n')+'\n'+body+'\n</svg>\n')}

// ---------- 地下層 ----------
sheet('A-01-地下層.svg','A-01','地下層平面圖',-2.9,['地坪高程 −2.90 m，樓板底 −0.30 m，室內淨高 2.60 m。','視聽室左牆高窗離地 1.80～2.50 m，外側是下坡，可採光通風。','密室有兩個出入口：樓梯下收納室後牆的暗門，以及通往屋外收納室的爬梯。','樓梯從一樓往下 15 階，踏面深 26 cm、每階高 19.3 cm。','薄型吊隱機藏在樓梯下收納室天花板，與密室各走各的通風管。'],()=>{
  walls(-2.9);box(-2.83,-1.77,-9.02,-8.98,'f2');
  // 視聽室
  box(-5,-1.85,-4.5,-1.75,'o');box(-4.8,-2.04,-.84,-.8,'sl');box(-4.62,-2.22,-1.2,-.84);text(-3.42,-.98,'矮櫃、銀幕');for(const s of[-1,1]){const c=-3.42+s*1.72;box(c-.14,c+.14,-1.25,-.92,'f2')}text(-1.7,-1.38,'喇叭');text(-5.05,-1.42,'喇叭','l',' style="text-anchor:start"');box(-5.95,-5.5,-1.35,-.9,'f2');text(-5.72,-1.08,'低音');
  sofa(-4.6,-2.25,-4.62,-3.66,.22,3);text(-3.42,-3.95,'三人沙發');box(-3.85,-3,-3.1,-2.6);text(-3.42,-2.81,'茶几');box(-3.62,-3.22,-5.15,-4.83,'o');text(-3.42,-4.96,'投影機');box(-.78,-.39,-4.05,-2.35);circ(-.6,-3.4,.15);text(-1.15,-3.15,'唱片櫃|唱盤');
  room(-3.42,-2.12,'視聽室',area(6.2,4.6));
  // 樓梯
  for(let i=0;i<=5;i++)line(-1.96-i*.26,-6.5,-1.96-i*.26,-5.5);line(-1.96,-5.5,-3.3,-5.5);zig(-3.36,-6.5,-5.5);arrow([[-1.75,-6],[-3.1,-6]]);text(-1.45,-5.97,'上 15 階');
  box(-5.05,-4.65,-5.9,-5.55);text(-4.85,-5.69,'除濕機');box(-4,-3.5,-6.48,-6.02);box(-3.95,-3.52,-5.96,-5.55);text(-3.75,-5.99,'儲物箱');box(-5.15,-4.15,-6.53,-6.31,'o');text(-4.65,-6.39,'層板');box(-6.48,-5.78,-6.35,-5.8,'o');text(-4.72,-6.12,'樓梯下收納室');text(-6.13,-6.18,'吊隱機');
  // 密室
  box(-6.48,-4.6,-9.01,-8.23);box(-6.43,-6.08,-8.91,-8.36,'f2',1);line(-5.55,-9.01,-5.55,-8.23);text(-5.2,-8.6,'臥榻');box(-4,-3.66,-8.98,-8.7);text(-3.83,-8.55,'除濕機');
  box(-3.6,-.68,-9.02,-8.43);box(-3.3,-2.55,-8.72,-8.46,'f2');text(-2.9,-8.57,'電子工作台');box(-2.05,-1.7,-8.85,-8.62,'f2');text(-1.87,-8.71,'筆電');text(-1.05,-8.71,'電腦');circ(-1.3,-8.12,.16);text(-1.3,-7.83,'圓凳');box(-2.45,-.72,-7.2,-6.84);text(-1.58,-6.98,'儲物架');
  for(const s of[-.22,.22])circ(-4.25+s,-6.95,.03,'f2');line(-4.47,-6.95,-4.03,-6.95,'rl');box(-4.55,-3.95,-7.5,-6.9,'o');text(-4.25,-7.2,'爬梯|往收納室');circ(-5.02,-8.95,.075,'o');ext(G.BN.ext.x,G.BN.ext.z-.09);
  room(-2.6,-7.65,'密室',area(5.85,2.2));
  text(-5.62,-6.42,'暗門');level(-6.35,-4.75,'FL −2.90');
  text(-7.45,-2.75,'高窗');text(-3.42,.15,'屋前');text(-3.42,-9.75,'屋後');text(-8.2,-3.9,'下坡側');
  cutMark(-9.75,.35,-7.35,.5);dimH([-6.7,-6.5,-.65,-.5],Z(-9.23)-14);dimH([-6.7,-.5],Z(-9.23)-21);dimH([-6.85,-6.55,-.35,0],Z(-.5)+22);dimH([-6.85,0],Z(-.5)+29);
  dimV([-6.83,-5.4,-4.3,-1.2,-.5],X(-6.85)-36);dimV([-9.23,-6.83,-.5],X(-6.85)-44);dimV([-9.23,-9.03,-6.83,-6.53,-5.5,-.8,-.5],X(0)+18);
});
// ---------- 一樓 ----------
sheet('A-02-一樓.svg','A-02','一樓平面圖',0,['地坪高程 ±0.00 m，樓板底 +2.94 m；廁所、廚房淨高 2.70 m。','上樓 16 階，踏面深 26 cm、每階高 20 cm。','廁所和廚房各有自己的門；廚房另有氣密窄門通往收納室。','收納室地板的虛線方框是通往密室的暗蓋。','室內面積：廁所 3.7 m²、收納室 2.8 m²、廚房 5.6 m²。右側牆向屋前多伸出 50 cm。'],()=>{
  // 步道與木平台
  w('<g clip-path="url(#site)">');for(const P of G.PATHS)for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];w(`<line class="path" style="stroke-width:${n((a[3]+b[3])*K)}" x1="${X(a[0])}" y1="${Z(a[2])}" x2="${X(b[0])}" y2="${Z(b[2])}"/>`)}w('</g>');
  poly([[-3.05,-.46],[1.3,-.46],[1.3,2.42],[-1.53,2.42],[-3.05,1.1]],'dk');for(let z=-.3;z<2.4;z+=.29)line(Math.max(-3.05,-3.05+(z-1.1)*1.15),z,1.3,z,'dkl');text(-.6,1.75,'木平台','r');
  box(-9.26,-6.85,-4.75,.21,'sb');for(const q of[[-9.21,-4.7,-9.21,.16],[-9.21,-4.7,-6.85,-4.7],[-9.21,.16,-6.85,.16]])line(...q,'rl');room(-8.05,-2.2,'露台',area(2.41,4.96));
  box(-.35,0,-.5,0,'w');box(-2.43,-.35,-.5,.3,'o');text(-1.85,.12,'雨遮');plant(-2.35,1.45);plant(-2.75,.35);plant(-2.2,.6,.17);
  conc();walls(0);
  // 客廳
  sofa(-3.9,-2.2,-5.35,-4.55,.22,2,.2);text(-3.05,-4.78,'沙發');box(-.68,-.36,-3.6,-1.5);line(-.52,-3.6,-.52,-1.5);text(-1,-2.6,'書架');box(-.65,-.36,-1.2,-.9);text(-.98,-1.02,'矮凳');
  box(-5.72,-4.98,-1.85,-1.15);circ(-5.35,-1.5,.2,'o');chair(-4.62,-1.5,-Math.PI/2-.12);chair(-6.1,-1.5,Math.PI/2+.05);text(-5.35,-2,'小桌、吊燈');plant(-4.1,-1.25,.24);box(-1.7,-.85,-6.53,-6.36,'o');text(-1.27,-6.2,'冷氣');
  room(-3.45,-3.3,'客廳',area(6.2,5.73)+'（含樓梯）');
  // 樓梯：前段往上，剖斷線後是往下的一段
  for(let i=0;i<=8;i++)line(-1.4-i*.2625,-6.5,-1.4-i*.2625,-5.55);line(-1.4,-5.53,-5.6,-5.53,'rl');zig(-3.68,-6.5,-5.55);for(let i=0;i<=6;i++)line(-5.6+i*.26,-6.5,-5.6+i*.26,-5.55);
  arrow([[-1.2,-5.85],[-3.45,-5.85]]);text(-1.02,-5.82,'上');arrow([[-5.85,-6.02],[-4.05,-6.02]]);text(-6,-5.98,'下');
  // 廁所
  line(-5.62,-8.2,-4.8,-8.2,'gl');text(-5.45,-8.75,'淋浴');box(-4.99,-4.815,-8.04,-7.68);ell(-5.23,-7.86,.245,.185);ell(-5.23,-7.86,.17,.13);box(-5.24,-4.81,-7.38,-6.85);ell(-5.03,-7.115,.15,.17);text(-5.55,-7.4,'洗手台');circ(-5.18,-8.62,.1,'o');box(-6.1,-5.8,-8.77,-8.47,'o');text(-5.95,-8.35,'排風扇');
  room(-6.0,-8.03,'廁所','1.70 × 2.20 m');
  // 廚房
  box(-2.57,-.652,-9.03,-8.37);box(-2.4,-1.76,-8.93,-8.53,'f2',1);text(-2.08,-8.7,'水槽');box(-1.42,-.82,-8.94,-8.48,'f2');for(const x of[-1.28,-.97])circ(x,-8.72,.1);text(-1.12,-8.4,'爐台');box(-3.18,-2.6,-9.01,-8.4,'f',.5);line(-3.18,-8.46,-2.6,-8.46);text(-2.89,-8.72,'冰箱');box(-.99,-.65,-8.3,-7.68,'o');text(-1.22,-8.05,'折疊|壁桌');box(-3.19,-2.96,-8.3,-7.6,'o');text(-2.74,-7.98,'層板');box(-2.46,-1.94,-6.96,-6.83,'f2');text(-2.2,-7.08,'A 字梯');ext(-1.62,-6.91);
  room(-1.98,-7.6,'廚房',area(2.55,2.2));
  // 收納室
  box(-4.2,-3.82,-7.03,-6.83,'f2');box(-3.67,-3.4,-8.2,-7.56);text(-3.54,-7.86,'層板');box(-3.82,-3.42,-8.72,-8.28,'o');text(-3.62,-8.53,'機器人|充電');box(-4.55,-3.95,-7.5,-6.9,'o');text(-4.3,-7.28,'暗蓋');ext(-4.52,-9.05);line(-4.55,-8.95,-4.55,-7.55);text(-4.38,-8.85,'工具');text(-3.6,-6.89,'熱水器');
  text(-4.08,-7.92,'收納室','r');
  level(-6.35,-3.6,'FL ±0.00');
  // 屋外
  box(-7.55,.6,-11.5,-11.15,'w');text(-3.5,-10.92,'擋土牆');box(-8.55,-7.05,-6.55,-4.95,'o');for(const[x,z,r]of[[-8.15,-6.1,.27],[-7.45,-6.1,.27],[-7.8,-5.4,.3]])circ(x,z,r);text(-7.8,-6.72,'污水處理槽');box(-.16,.52,-8.2,-7.5);bars(-.1,.46,-8.1,-7.6,8);text(.18,-7.3,'排水陰井');circ(-5.02,-9.43,.075,'f2');text(-5.35,-9.68,'排氣管');for(const x of[-.95,-6.2])circ(x,-9.38,.06,'f2');text(-6.6,-9.6,'進氣');text(-.95,-9.62,'進氣');
  text(-1.8,-10.3,'屋後山徑');text(-3.6,.75,'屋前');text(-8.05,.75,'← 遠處城市');
  cutMark(-10.9,1,-9.35,1.05);dimH([-6.7,-4.6,-3.4,-.5],Z(-9.23)-52);dimH([-6.85,-6.27,-4.51,-1.83,-.55,0],Z(2.42)+8);dimH([-9.26,-6.85,0],Z(2.42)+15);
  dimV([-9.23,-8.2,-7.68,-6.83,-4.3,-1.3,-.5],X(-9.26)-14);dimV([-9.23,-6.83,-.5],X(-9.26)-21);dimV([-9.23,-8.22,-7.6,-6.45,-5.3,-4.42,-3.74,-.0],X(1.5)+12);dimV([-9.23,0],X(1.5)+19);
});
function conc(){}
// 平面圖上的剖切線：A–A 往左看，B–B 往屋後看
function cutMark(z0,z1,x0,x1){const f=(x,z,dx,dz,t)=>{const a=X(x),b=Z(z);w(`<path class="k" d="M${a} ${b}l${dx?0:0} ${0}"/><path d="${dx?`M${a} ${b-2.4}v4.8l-4.2 -2.4z`:`M${a-2.4} ${b}h4.8l-2.4 -4.2z`}" fill="#c5281c"/>`);mt(a+(dx?2.8:0),b+(dx?1:3.6),t,'cm')};
  for(const[a,b]of[[z0,z0+.45],[z1-.45,z1]])line(-4.25,a,-4.25,b,'cl');for(const[a,b]of[[x0,x0+.45],[x1-.45,x1]])line(a,-6,b,-6,'cl');f(-4.25,z0,1,0,'A');f(-4.25,z1,1,0,'A');f(x0,-6,0,1,'B');f(x1,-6,0,1,'B')}
// ---------- 二樓 ----------
sheet('A-03-二樓.svg','A-03','二樓平面圖',3.2,['地坪高程 +3.20 m，屋頂底 +6.17 m，淨高 2.97 m；主機室淨高 2.40 m。','AI 主機室在廁所正上方，從樓梯口旁的隔音拉門進出。','主機室排熱百葉在後牆上方，離地 1.60～2.15 m。','床頭靠右側實牆；書桌面向屋前。','虛線外框是屋頂邊緣，左側出簷 181 cm。'],()=>{
  // 下方屋頂
  box(-3.48,-.5,-9.33,-6.83,'sb');text(-1.95,-8.7,'廚房屋頂');for(const x of[-3.25,-2.15]){box(x,x+.82,-8.05,-7.72);circ(x+.27,-7.885,.13);text(x+.41,-7.5,'室外機')}
  for(let i=0;i<13;i++)line(-4.545+i*.092,-9.46,-4.545+i*.092,-6.85,'dkl');text(-4.04,-8.3,'收納室|竹管屋頂');
  poly([[-9.26,-4.75],[-6.85,-4.75],[-6.85,-.5],[-4.45,-.5],[-4.45,.21],[-9.26,.21]],'sb');for(const q of[[-9.21,-4.7,-9.21,.16],[-9.21,-4.7,-6.85,-4.7],[-9.21,.16,-4.5,.16],[-4.5,.16,-4.5,-.5]])line(...q,'rl');
  box(-2.43,-.35,-.5,.3,'sb');text(-.75,.2,'雨遮');for(const x of[-2.18,-1.82,-1.28])plant(x,.02,.13);
  walls(3.2);box(-.35,0,-.5,0,'w');
  box(-8.66,0,-6.83,0,'o');
  for(let i=0;i<=12;i++)line(-5.6+i*.2625,-6.5,-5.6+i*.2625,-5.55);line(-5.55,-5.5,-2.35,-5.5,'rl');line(-2.35,-5.5,-2.35,-6.5,'rl');arrow([[-5.85,-6.02],[-2.7,-6.02]]);text(-6,-5.98,'下');
  box(-2.42,-.4,-4.75,-3.05);box(-.4,-.355,-4.8,-3,'f2');for(const z of[-4.56,-3.82])box(-.86,-.43,z,z+.58,'f2',1);line(-1.3,-4.75,-1.3,-3.05);text(-1.85,-3.85,'雙人床');
  box(-2.2,-.42,-6.53,-6.21);line(-2.2,-6.37,-.42,-6.37);text(-1.3,-6.04,'矮書架');box(-3.4,-1.9,-1.5,-.85);box(-2.88,-2.32,-1.05,-.98,'f2');text(-2.65,-1.2,'書桌、AI 電腦');chair(-3.3,-1.98,.5);plant(-1.35,-1.4,.24);
  box(-6.55,-6.35,-5.5,-4.65,'o');text(-6.12,-5.05,'冷氣');chair(-7.663,-1.997,1.4-Math.PI);chair(-7.626,-1.093,1.75-Math.PI);plant(-8.75,-3.9,.26);
  room(-4.25,-3.3,'臥室兼書房',area(6.2,5.73)+'（含樓梯口）');room(-8.05,-3.15,'陽台','深 2.41 m，轉角到前側');
  box(-5.45,-4.85,-8.6,-7.62,'f2');text(-5.15,-8.08,'主機櫃');box(-6.46,-6.06,-8.95,-8.3);text(-6.26,-8.6,'不斷電');box(-6.5,-6.28,-8.15,-7.25,'o');text(-6.05,-7.85,'冷氣');ext(-6.36,-8.05);
  room(-5.72,-7.18,'AI 主機室');w(`<text class="s" x="${X(-5.72)}" y="${n(Z(-7.18)+3)}">1.70 × 2.20 m　3.7 m²</text>`);
  level(-6.35,-3.95,'FL +3.20');circ(-5.02,-9.43,.075,'f2');text(-4.62,-9.62,'排氣管');text(-3.42,.9,'屋前');text(-8.05,.75,'← 遠處城市');text(-5.65,-9.45,'排熱百葉');
  cutMark(-9.85,.75,-9.35,.5);dimH([-6.7,-6.5,-4.8,-4.6],Z(-9.23)-17);dimH([-6.85,-6.27,-4.51,0],Z(.3)+20);dimH([-9.26,-6.85,-4.45,0],Z(.3)+27);
  dimV([-9.23,-6.83,-4.3,-1.3,-.5],X(-9.26)-14);dimV([-6.83,-4.75,.21],X(-9.26)-21);dimV([-6.83,-2.7,-1.44,0],X(0)+18);dimV([-9.23,-6.83,0],X(0)+25);
});

// ---------- 剖面 ----------
// 直接拿場景的實體來切：跨過剖切面的塗滿，後方的依遠近疊畫
const CUT={conc:'#3b4644',wood:'#c9a877',floorG:'#c9a877',plank:'#c9a877',bam:'#c9a877'},FILL={conc:'#e6e9e6',wood:'#f3e8d5',floorG:'#f3e8d5',plank:'#f3e8d5',bam:'#efe3c2',broom:'#e3cfa3',metal:'#c5ccca',steel:'#dde2e1',fabric:'#dfe5e2',inner:'#f2f4f2',cer:'#fafbfa'};
// ax：剖切面垂直的軸（0=x，2=z），at：位置；都往負方向看。h：水平軸換成圖上座標
function solids(ax,at,hs,keep,mid){
  const it=[],hx=ax?0:2,H=v=>v*hs;
  for(const s of G.SOLID){if(keep&&!keep(s))continue;
    if(s.k=='b'){const a=s.a,d0=a[ax*2],d1=a[ax*2+1];if(d0>=at-E)continue;let p=H(a[hx*2]),q=H(a[hx*2+1]);if(p>q)[p,q]=[q,p];const cut=d1>at+E,ar=(q-p)*(a[3]-a[2]);if(!cut&&(ar<.0035||Math.min(q-p,a[3]-a[2])<.008))continue;
      if(s.m=='glass'&&!cut&&q-p<.03)continue;it.push({d:cut?1e3+(s.m=='conc'?1:0):d1,cut,m:s.m,b:[p,q,a[2],a[3]],depth:at-d1})}
    else if(s.k=='t'){const f=s.p.filter(p=>p[ax]<at),r=Math.max(...s.r);if(f.length<2||r<.006||s.p.length>60&&r<.02)continue;const near=Math.max(...f.map(p=>p[ax]));it.push({d:near,m:s.m,t:f.map(p=>[H(p[hx]),p[1]]),r,flat:s.p.length==2||s.r.some(v=>Math.abs(v-r)>.004),rs:s.p.map((p,i)=>[p,s.r[i]]).filter(q=>q[0][ax]<at)})}
    else{const[x,y,z]=s.c;if((ax?z:x)>at)continue;const c=H(ax?x:z);it.push({d:(ax?z:x)+.05,m:s.m,l:[c,y,s.pf]})}}
  it.sort((a,b)=>a.d-b.d);
  // 完全被前方不透明方塊擋住的不畫
  const op=it.filter(i=>i.b&&i.m!='glass'&&(i.b[1]-i.b[0])*(i.b[3]-i.b[2])>.05);
  const bb=i=>i.b||(i.t?[Math.min(...i.t.map(p=>p[0]))-i.r,Math.max(...i.t.map(p=>p[0]))+i.r,Math.min(...i.t.map(p=>p[1]))-i.r,Math.max(...i.t.map(p=>p[1]))+i.r]:null);
  let cnt=0;for(const i of it){if(i.cut&&mid){mid();mid=null}const q=bb(i);if(q&&!i.cut&&op.some(o=>o.d>i.d+1e-4&&o.b[0]<=q[0]+E&&o.b[1]>=q[1]-E&&o.b[2]<=q[2]+E&&o.b[3]>=q[3]-E))continue;cnt++;
    if(i.b){const[a,b,c,e]=i.b,g=i.m=='glass',t=i.m=='conc'?Math.round(238-Math.max(0,3-i.depth)*3.4):0,fl=i.cut?(g?'#7fb3c4':CUT[i.m]||'#8f9b98'):g?'#cfe4ea':i.m=='conc'?`rgb(${t-2},${t},${t-2})`:FILL[i.m],st=i.cut?(i.m=='conc'||i.m=='floorG'?fl:'#1f2a2c'):i.m=='conc'||i.m=='floorG'?fl:'#7c8986';
      w(`<rect x="${X(a)}" y="${Z(-e)}" width="${n((b-a)*K)}" height="${n((e-c)*K)}" fill="${fl}"${g&&!i.cut?' fill-opacity=".55"':''} stroke="${st}" stroke-width="${i.cut?.12:.1}"/>`)}
    else if(i.t){const d=i.t.map(p=>X(p[0])+' '+Z(-p[1])).join('L'),c=FILL[i.m]||'#eee',dp=Math.abs(i.rs[0][0][ax]-i.rs[i.rs.length-1][0][ax]),horiz=dp>.003&&i.t.every(p=>Math.hypot(p[0]-i.t[0][0],p[1]-i.t[0][1])<Math.max(.004,dp*.3));
      if(horiz)circ(i.t[0][0],-i.t[0][1],i.r);else if(i.flat&&i.rs&&i.rs.some(q=>Math.abs(q[1]-i.r)>.004)){const a=i.rs.map(q=>[H(q[0][hx]),-q[0][1],q[1]]),e=a[a.length-1],L=Math.hypot(e[0]-a[0][0],e[1]-a[0][1])||1,nx=-(e[1]-a[0][1])/L,ny=(e[0]-a[0][0])/L;poly([...a.map(q=>[q[0]+nx*q[2],q[1]+ny*q[2]]),...a.map(q=>[q[0]-nx*q[2],q[1]-ny*q[2]]).reverse()],'f',true,c)}else if(i.r<.012||i.m=='broom')w(`<path d="M${d}" fill="none" stroke="${i.m=='broom'?'#c9a877':'#7c8986'}" stroke-width="${n(Math.max(.15,i.r*2*K))}"/>`);
      else w(`<path d="M${d}" fill="none" stroke="#7c8986" stroke-width="${n(i.r*2*K+.2)}" stroke-linejoin="round"/><path d="M${d}" fill="none" stroke="${c}" stroke-width="${n(i.r*2*K)}" stroke-linejoin="round"/>`)}
    else{const[c,y,pf]=i.l,L=pf.map(q=>[c+q[0],-(y+q[1])]);w(`<path d="M${[...L,...L.map(q=>[2*c-q[0],q[1]]).reverse()].map(q=>X(q[0])+' '+Z(q[1])).join('L')}Z" fill="${FILL[i.m]}" stroke="#7c8986" stroke-width=".1"/>`)}}
  return cnt}
const soil=(f,a,b,h0,h1)=>{const id='c'+Math.round(OX);w(`<clipPath id="${id}"><path clip-rule="evenodd" d="M0 0H420V297H0ZM${X(h0)} 0H${X(h1)}V${Z(3)}H${X(h0)}Z"/></clipPath><g clip-path="url(#${id})">`);const p=[];for(let u=a;u<=b+E;u+=.05)p.push([u,-f(u)]);w(`<path d="M${X(a)} ${Z(3.4)}L${p.map(q=>X(q[0])+' '+Z(q[1])).join('L')}L${X(b)} ${Z(3.4)}Z" fill="url(#so)"/><path d="M${p.map(q=>X(q[0])+' '+Z(q[1])).join('L')}" fill="none" stroke="#8a7550" stroke-width=".5"/></g>`)};
const white=(a,b,c,e)=>w(`<rect x="${X(a)}" y="${Z(-e)}" width="${n((b-a)*K)}" height="${n((e-c)*K)}" fill="#fbfcfb"/>`);
const flv=(x,y,s,w0=1.1)=>{line(x,-y,x+w0,-y,'d');level(x+.25,-y,s)};
const person=(u,y,h=1.7)=>{const k=h/1.7;w(`<g transform="translate(${X(u)} ${Z(-y)}) scale(${K*k})" fill="#8fa39c"><circle cx="0" cy="-1.58" r=".12"/><path d="M-.2 -1.4Q0 -1.48 .2 -1.4L.24 -.8L.17 -.78L.13 -1.1L.12 0H.02L0 -.75L-.02 0H-.12L-.13 -1.1L-.17 -.78L-.24 -.8Z"/></g>`)};

OX=135;OZ=181;
sheet('A-04-剖面A.svg','A-04','A–A 剖面圖（屋前到屋後）',0,['剖切面在 x＝−4.25 m，通過爬梯、樓梯和三層樓，往左側（下坡側）看。','密室在屋後側屋的正下方，和視聽室同高；中間隔著主屋後牆，暗門就開在這道牆上。','密室頂上是 30 cm 樓板，再上面依序是收納室與竹管屋頂。後方較高的量體是二樓 AI 主機室。','地形線取自場景的地面高度；看不到的土層厚度與基礎只是示意。'],()=>{
  white(.8,6.53,-2.9,-.3);white(6.83,9.03,-2.9,-.3);white(.8,6.53,0,6.17);white(6.83,9.2,0,2.95);
  solids(0,-4.25,-1,s=>s.door!='收納室竹門',()=>soil(u=>G.TH(-4.25,-u),-2.2,12.2,.5,9.23));
  person(2.6,0);person(1.35,3.2);person(2.1,-2.9);person(7.95,-2.9);
  text(3.6,2.05,'視聽室','r');text(8.15,1.15,'密室','r');text(3.6,-1.95,'客廳','r');text(3.6,-5.2,'臥室兼書房','r');text(8.35,-1.55,'收納室','r');text(8.1,-4.75,'AI 主機室（後方）','r');text(6.02,2.55,'樓梯下|收納室');text(7.35,1.9,'爬梯');text(11.33,-1.75,'擋土牆');text(10.35,-.35,'屋後山徑');text(-1.5,-.45,'屋前');text(9.95,-6.95,'通風球');text(2.75,1.75,'高窗');text(.12,-4.4,'陽台');text(.12,-1.2,'露台');text(7.2,-.12,'暗蓋');
  flv(-3.55,0,'FL ±0.00');flv(-3.55,3.2,'FL +3.20');flv(-3.55,-2.9,'FL −2.90');flv(-3.55,6.47,'屋頂 +6.47');
  dimV([-6.47,-6.17,-3.2,-2.94,0,.3,2.9],X(-3.95));dimV([-6.47,-3.2,0,2.9],X(-4.5));dimV([-6.47,2.9],X(-5.05));
  dimV([0,.3,2.9],X(12.75));
  dimH([.5,6.83,9.23],Z(3.4)+4.5);
},true);
OX=284;
sheet('A-05-剖面B.svg','A-05','B–B 剖面圖（沿樓梯）',0,['剖切面在 z＝−6.00 m，沿著樓梯切過三層，往屋後看。','上樓 16 階、每階高 20.0 cm，升 3.20 m；下樓 15 階、每階高 19.3 cm，降 2.90 m。兩段樓梯上下重疊。','紅色虛線是後牆後面的密室範圍（寬 5.85 m、淨高 2.60 m），由樓梯下收納室的暗門進入。','左側是下坡、右側靠山；看不到的土層厚度與基礎只是示意。'],()=>{
  white(-6.55,-.35,-2.9,-.3);white(-6.55,-.35,0,6.17);
  solids(2,-6,1,null,()=>soil(u=>G.TH(u,-6),-12.6,4.6,-6.85,0));box(-8.45,-7.15,.2,1.2);box(-6,-5.2,.9,2.9,'o');
  w(`<rect x="${X(-6.5)}" y="${Z(.3)}" width="${n(5.85*K)}" height="${n(2.6*K)}" fill="none" stroke="#c5281c" stroke-width=".45" stroke-dasharray="2 1.2"/>`);
  person(-1.05,-2.9);person(-6.1,0);
  text(-1.65,.75,'密室（牆後）','r',' style="fill:#c5281c"');text(-4.9,2.2,'樓梯下收納室');text(-5.6,1.95,'暗門');text(-6.05,-2.35,'廁所門');text(-1.04,-2.35,'廚房門');text(-6.05,-5.55,'主機室拉門');text(-3.9,-4.9,'臥室兼書房','r');text(-3.05,-2.62,'客廳','r');text(-9.8,.55,'下坡側');text(2.6,-.65,'靠山側');text(-7.9,-6.65,'屋簷出挑 181');text(-7.8,.75,'污水處理槽');
  flv(3.1,0,'FL ±0.00',1.4);flv(3.1,3.2,'FL +3.20',1.4);flv(3.1,-2.9,'FL −2.90',1.4);flv(3.1,6.47,'屋頂 +6.47',1.4);
  dimV([-6.47,-6.17,-3.2,-2.94,0,.3,2.9],X(5.2));dimV([-6.47,-3.2,0,2.9],X(5.8));
  dimH([-8.66,-6.85,-5.6,-1.4,0],Z(3.4)+4.5);
},true);
console.log('ok');
