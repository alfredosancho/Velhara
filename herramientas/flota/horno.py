"""Convierte las naves modeladas en tres mapas por nave (carpeta out/): c color, n relieve y e luz propia.

python3 horno.py                 todas
python3 horno.py n_fragata       solo esa: pueblo o facción (n naiu, t torek, p corsarios, o Ohm, e Enjambre, c Cristal, f Forja) y casco

naves.js tiene las formas hechas a mano y las piezas comunes; flotas.js, el chasis de cada casco y el oficio de cada facción.
huecos.json guarda dónde van las piezas de cada casco en flota/flota.js. Antes: npm install en ../piezas.
"""
import base64,functools,http.server,json,os,sys,threading
from playwright.sync_api import sync_playwright
AQ=os.path.dirname(os.path.abspath(__file__));O=AQ+'/out/';os.makedirs(O,exist_ok=True)
SL=json.load(open(AQ+'/huecos.json'));HK=['corbeta','fragata','destructor','escolta','portanaves','crucero','asalto','acorazado','nodriza','titan','soberano'];AP=['cisterna','carguero','colonia','taller']
TODAS=[f'{p}_{h}' for p in 'nt' for h in HK+AP]+[f'{p}_{h}' for p in 'poecf' for h in HK+['estacion']]+['p_rapaz','o_dinamo','e_ninfa','c_prisma','f_coloso','e_cosechadora']
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
def sirve():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=os.path.dirname(AQ)));threading.Thread(target=s.serve_forever,daemon=True).start();return f'http://127.0.0.1:{s.server_port}/flota/horno.html'
def abre(p):
    b=p.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);a=b.new_page();a.on('pageerror',lambda e:print('ERROR',e));a.goto(sirve());a.wait_for_function('window.ok',timeout=30000);return a
if __name__=='__main__':
    with sync_playwright() as p:
        a=abre(p)
        for i,n in enumerate(sys.argv[1:] or TODAS):
            if i and i%8==0:a.reload();a.wait_for_function('window.ok',timeout=30000)
            for k,u in zip('cne',a.evaluate("([p,n,s])=>nave(p,n,512,s)",[*n.split('_'),SL[n.split('_')[1]]])):open(f'{O}{n}.{k}.png','wb').write(base64.b64decode(u.split(',')[1]))
            print(n,flush=True)
