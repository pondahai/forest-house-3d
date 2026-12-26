// 執行場景程式的建模部分，取出牆、門、碰撞盒與座位的實際尺寸
const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'..');
const m={exports:{}};vm.runInThisContext('(function(module,exports){'+fs.readFileSync(R+'/vendor/three.min.js','utf8')+'\n})')(m,m.exports);
let s=['world','doors','annex','storage','basement','secret','bench','hvac','plants','city','materials','desk'].map(n=>fs.readFileSync(R+'/src/'+n+'.js','utf8')).join('\n');
s=s.replace('function wall(axis,a0,a1,y0,y1,t0,t1,holes){','const WALLS=[];function wall(axis,a0,a1,y0,y1,t0,t1,holes){WALLS.push({axis,a0,a1,y0,y1,t0,t1,holes});');
// 記錄每個方塊、管件與旋轉體，畫剖面時用
s=s.replace('function buildHouse(){',`const REC3=[];{const b=GB.prototype.box,t=GB.prototype.tube;GB.prototype.box=function(...a){REC3.push({g:this,k:'b',a:a.slice(0,6)});return b.apply(this,a)};GB.prototype.tube=function(p,r,...z){REC3.push({g:this,k:'t',p:p.map(v=>[v.x,v.y,v.z]),r:[...r]});return t.call(this,p,r,...z)}}
function buildHouse(){`);
s+=`;{const l0=lathe;lathe=function(g,x,y,z,pf,sx=1,...r){REC3.push({g,k:'l',c:[x,y,z],pf,sx});return l0(g,x,y,z,pf,sx,...r)}};buildHouse();const nMain=COL.length;buildAnnex();buildStorage();buildBasement();buildSecret();buildHvac();deskGeo();
const NM=new Map(Object.entries({conc,metal,plank,floorG,glass,inner,wood,fabric,steel,cer,bam,broom:broomG}).map(([k,v])=>[v,k]));
for(const d of DOORS)for(const l of d.leaves)for(const k in l.g)NM.set(l.g[k],{k,l,d});
const SOLID=REC3.flatMap(({g,...r})=>{const m=NM.get(g);if(!m)return[];if(typeof m=='string')return[{m,...r}];if(r.k!='b')return[];const{l}=m,a=r.a;let o;if(l.d0)o=[a[0]+l.d0[0],a[1]+l.d0[0],a[2],a[3],a[4]+l.d0[1],a[5]+l.d0[1]];else if(l.lid){if(l.a0)return[];const[x,y,z]=l.swing;o=[a[0]+x,a[1]+x,a[2]+y,a[3]+y,a[4]+z,a[5]+z]}else{const t=l.a0*PI/180,c=cos(t),s=sin(t),[x,y,z]=l.swing,xs=[],zs=[];for(const p of[a[0],a[1]])for(const q of[a[4],a[5]]){xs.push(x+p*c+q*s);zs.push(z-p*s+q*c)}o=[min(...xs),max(...xs),a[2]+y,a[3]+y,min(...zs),max(...zs)]}return[{m:m.k,door:m.d.name,k:'b',a:o}]});
return{SOLID,TH,WALLS,COL,SEAT,EXTS:EXTS.map(e=>[e[0].x,e[0].z]),PATHS,BN,DOORS:DOORS.map(d=>({name:d.name,y:d.c.y,shut:d.shut,manual:!!d.manual,leaves:d.leaves.map(l=>{let a=1e9,b=-1e9,c=1e9,e=-1e9;for(const k in l.g){const p=l.g[k].p;for(let i=0;i<p.length;i+=3){a=Math.min(a,p[i]);b=Math.max(b,p[i]);c=Math.min(c,p[i+2]);e=Math.max(e,p[i+2])}}return{swing:l.swing,a0:l.a0,a1:l.a1,d0:l.d0,d1:l.d1,lid:!!l.lid,b:[a,b,c,e]}})}))}`;
module.exports=new Function('THREE','self','window','document','performance',s)(m.exports,{},{},{},{now:()=>0});
