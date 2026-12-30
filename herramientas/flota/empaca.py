"""Une los tres mapas de cada nave en flota/naves/, hace las miniaturas de flota/mini/ y escribe flota/lista.js."""
import json,os,re
import numpy as np
from PIL import Image
from horno import AQ,O,abre,sync_playwright
RAIZ=os.path.dirname(os.path.dirname(AQ));D=RAIZ+'/flota/';V=int(re.search(r'velhara\.js\?v=(\d+)',open(RAIZ+'/index.html').read()).group(1))
GR=('acorazado','nodriza','titan','soberano','estacion','cosechadora','coloso','colonia','asalto')
E={'n_corbeta':[[.085,.93]],'n_fragata':[[0,1],[.31,.97]],'n_colonia':[[.16,1.0]],'t_corbeta':[[.1,.97]],'t_fragata':[[0,1.02],[.34,1]],'t_colonia':[[.26,1.05]],'p_corbeta':[[.11,.97]],'p_fragata':[[0,1.03],[.33,1]],'e_cosechadora':[[0,.99],[.2,.99]]}
def mini(k,px=168):
    c,n,e=[np.asarray(Image.open(f'{O}{k}.{x}.png').convert('RGBA')).astype(float)/255 for x in 'cne'];N=n[...,:3]*2-1;l=np.array([-.50,.58,.64]);l/=np.linalg.norm(l);h=l+[0,0,1];h/=np.linalg.norm(h)
    d=np.clip((N*l).sum(-1),0,1);s=np.clip((N*h).sum(-1),0,1)**26;r=np.clip(1-N[...,2],0,1)**2.4;q=c[...,:3];m=q.mean(-1,keepdims=True);q=(m+(q-m)*1.28)*(.40+.98*d)[...,None]+s[...,None]*.24+r[...,None]*.13*np.array([.4,.8,1.1])+e[...,:3]
    im=Image.fromarray((np.clip(np.dstack([q,c[...,3]]),0,1)*255).astype('uint8')).resize((px,px),Image.LANCZOS);return im.crop((12,0,156,168))
for d in('naves','mini'):os.makedirs(D+d,exist_ok=True)
with sync_playwright() as p:C=abre(p).evaluate("async()=>{const m=await import('./flotas.js');return Object.fromEntries(Object.entries(m.C).map(([k,v])=>[k,v.e]))}")
l=sorted(f[:-6] for f in os.listdir(O) if f.endswith('.c.png'));tot=0
for k in l:
    p,h=k.split('_');N=512 if h in GR else 384
    if k not in E:E[k]=[] if h=='estacion' else [[x,round(z+(.03 if p=='n' else .045),3)] for x,z,r in C[h]]
    W=Image.new('RGBA',(N*3,N))
    for i,x in enumerate('cne'):W.paste(Image.open(f'{O}{k}.{x}.png').convert('RGBA').resize((N,N),Image.LANCZOS),(i*N,0))
    W.save(f'{D}naves/{k}.webp','WEBP',quality=84,method=6,alpha_quality=92);mini(k).save(f'{D}mini/{k}.webp','WEBP',quality=84,method=6);tot+=sum(os.path.getsize(f'{D}{q}/{k}.webp') for q in('naves','mini'))
open(D+'lista.js','w').write('/* Generado por herramientas/flota/empaca.py. l: naves con imagen; e: por dónde sale la llama de cada una */\nwindow.FLOTA_NAVES='+json.dumps({'v':V,'l':l,'e':E},separators=(',',':'))+';\n');print(len(l),'naves,',tot//1024,'KB')
