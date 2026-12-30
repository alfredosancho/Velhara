"""Junta las piezas de out/ en assets/piezas.webp y escribe sus posiciones en js/piezas.js."""
import json,glob,os
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__)))
RAIZ='../../'
rs=[json.load(open(f)) for f in sorted(glob.glob('out/*.json'))]
items=[]
for r in rs:
    im=Image.open(f"out/{r['name']}.png").convert('RGBA');items.append((r,'',im))
    if r['e']:items.append((r,'e',Image.open(f"out/{r['name']}.e.png").convert('RGBA')))
PX=rs[0]['px'];assert all(r['px']==PX for r in rs),'hay piezas de resoluciones distintas: vuelve a hacerlas todas'
FIN=80;q=FIN/PX  # se hacen a PX y se guardan a FIN: bordes más limpios y una lámina que cabe en la memoria de un móvil
out={};its=[]
for r,k,im in items:
    im=im.resize((round(im.width*q),round(im.height*q)),Image.LANCZOS)
    bb=im.getchannel('A').point(lambda v:255 if v>5 else 0).getbbox()
    im=im.crop(bb);its.append((im,r,k,bb))
its.sort(key=lambda t:-t[0].height)
W=4096;x=y=rh=0;pos=[]
for im,r,k,bb in its:
    if x+im.width+4>W:x=0;y+=rh+4;rh=0
    pos.append((x,y));rh=max(rh,im.height);x+=im.width+4
A=Image.new('RGBA',(W,y+rh+4))
for (im,r,k,bb),(x,y) in zip(its,pos):
    A.paste(im,(x,y));out[r['name']+('*' if k else '')]=[x,y,im.width,im.height,round(r['ox']*q-bb[0],1),round(r['oy']*q-bb[1],1)]
print(A.size,len(out));A.save(RAIZ+'assets/piezas.webp',quality=88,method=6,exact=False)
open(RAIZ+'js/piezas.js','w').write('/* Generado por herramientas/piezas/pack.py. No editar a mano. */\nwindow.VELHARA_PX='+str(FIN)+';/* píxeles por casilla */\nwindow.VELHARA_PIEZAS='+json.dumps(out,separators=(',',':'))+';\n')
