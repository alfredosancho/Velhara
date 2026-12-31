"""Convierte los modelos 3D de modelos.js en imágenes con luz y sombras (carpeta out/).

python3 bake.py               todas las piezas
python3 bake.py nave hogar0   solo esas
python3 bake.py title         la portada (out/title.jpg)
python3 bake.py --pueblo n    los edificios de los naiu (out-n/); con t, los de los torek (out-t/)

CHROME=/ruta/a/chrome usa ese navegador en lugar del de Playwright.
"""
import sys,base64,json,os,time,http.server,threading
os.chdir(os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
PU=''
if sys.argv[1:2]==['--pueblo']:PU=sys.argv[2];del sys.argv[1:3]
OUT='out-'+PU if PU else 'out';os.makedirs(OUT,exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',int(os.environ.get('PUERTO','8123'))),Q);threading.Thread(target=sv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page();pg.on('console',lambda m:print('C',m.text[:200]) if m.type=='error' else None);pg.on('pageerror',lambda e:print('E',e))
    pg.goto(f'http://127.0.0.1:{sv.server_port}/bake.html');pg.wait_for_function('window.ready',timeout=20000)
    if sys.argv[1:]==['title']:
        pg.evaluate("one('mata0')");open('out/title.jpg','wb').write(base64.b64decode(pg.evaluate('titleImg()').split(',')[1]));os._exit(0)
    pg.evaluate('p=>pueblo(p)',PU);car=[f'car_{g}_{d}' for g in pg.evaluate('goods') for d in range(8)]+[f'uni_{d}_{f}' for d in range(8) for f in range(4)]
    ns=sys.argv[1:] or pg.evaluate('p=>names(p)',PU)+car+([] if PU else [f'abrojo_{i}' for i in range(4)]+[f'costron_{i}' for i in range(8)]+[f'velo_{i}' for i in range(3)]+[f'{k}_{i}' for k in('barco','barreno','escupidor','pinzas','madrepora') for i in range(8)])
    for n in ns:
        t=time.time()
        try:r=pg.evaluate('n=>one(n)',n)
        except Exception as e:print('FALLO',n,str(e)[:300]);continue
        open(f'{OUT}/{n}.png','wb').write(base64.b64decode(r.pop('u').split(',')[1]));e=r.pop('ue')
        if e:open(f'{OUT}/{n}.e.png','wb').write(base64.b64decode(e.split(',')[1]))
        r['e']=bool(e);json.dump(r,open(f'{OUT}/{n}.json','w'));print(n,r['W'],r['H'],round(time.time()-t,1),flush=True)
