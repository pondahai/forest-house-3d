"""把 src/ 與素材組成單一 index.html。用法：python build.py"""
import json,base64,glob,os
os.chdir(os.path.dirname(os.path.abspath(__file__)));A,TH='assets','vendor/three.min.js';blob=bytearray();files={}
for p in sorted(glob.glob(A+'/*.webp'))+[A+'/geo.bin']:
    b=open(p,'rb').read();files[os.path.basename(p).split('.')[0]]=[len(blob),len(b)];blob+=b+b'\0'*(-len(b)%4)
m=json.dumps({'files':files,'geo':json.load(open(A+'/geo.json')),'cells':json.load(open(A+'/cells.json'))},separators=(',',':'))
r=lambda p:open(p,encoding='utf-8').read()
h=r('src/page.html');app='\n'.join(r('src/'+n+'.js') for n in('world','doors','annex','storage','basement','secret','bench','hvac','plants','city','materials','desk','scatter','robot','sky','main'))
three=r(TH).replace('</script','<\\/script')
for k,v in(('MANIFEST',m),('PACK',base64.b64encode(blob).decode()),('THREE','(function(){var exports={},module={exports};'+three+';window.THREE=module.exports&&module.exports.Scene?module.exports:exports})();'),('APP',app)):
    a,b=h.split('/*'+k+'*/');h=a+v+b
open('index.html','w',encoding='utf-8',newline='\n').write(h);print('index.html %.1f MB'%(len(h.encode())/1e6))
