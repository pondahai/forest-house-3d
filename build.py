"""把 src/ 與素材組成單一 index.html。用法：python build.py"""
import json,base64,glob,os
os.chdir(os.path.dirname(os.path.abspath(__file__)));A,TH='assets','vendor/three.min.js';blob=bytearray();files={}
for p in sorted(glob.glob(A+'/*.webp'))+[A+'/geo.bin']:
    b=open(p,'rb').read();files[os.path.basename(p).split('.')[0]]=[len(blob),len(b)];blob+=b+b'\0'*(-len(b)%4)
m=json.dumps({'files':files,'geo':json.load(open(A+'/geo.json')),'cells':json.load(open(A+'/cells.json'))},separators=(',',':'))
r=lambda p:open(p,encoding='utf-8').read()
h=r('src/page.html');app='\n'.join(r('src/'+n+'.js') for n in('world','doors','annex','storage','basement','secret','bench','hvac','plants','city','materials','desk','scatter','robot','sky','plans','main'))
three=r(TH).replace('</script','<\\/script')
P=[('A-01','地下層平面圖','A-01-地下層'),('A-02','一樓平面圖','A-02-一樓'),('A-03','二樓平面圖','A-03-二樓'),('A-04','A–A 剖面圖','A-04-剖面A'),('A-05','B–B 剖面圖','A-05-剖面B')]
plans=json.dumps([{'no':a,'name':b,'svg':r('plans/'+c+'.svg')} for a,b,c in P],ensure_ascii=False).replace('</','<\\/')
for k,v in(('PLANS',plans),('MANIFEST',m),('PACK',base64.b64encode(blob).decode()),('THREE','(function(){var exports={},module={exports};'+three+';window.THREE=module.exports&&module.exports.Scene?module.exports:exports})();'),('APP',app)):
    a,b=h.split('/*'+k+'*/');h=a+v+b
open('index.html','w',encoding='utf-8',newline='\n').write(h);print('index.html %.1f MB'%(len(h.encode())/1e6))
