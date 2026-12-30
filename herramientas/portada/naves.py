"""Las naves en vuelo de la portada y la llegada, con el mismo modelo que el edificio (../piezas/arribo.js).

python3 naves.py n    o t. Deja en assets/portada/:
  nave-n.webp        recogida, grande
  nave-n-tren.webp   ocho fotogramas del tren de aterrizaje al abrirse, el último igual que la pieza del mapa
  nave-n-luz.webp    el brillo de ventanas y motores
"""
import base64,functools,http.server,io,os,sys,threading
from playwright.sync_api import sync_playwright
from PIL import Image,ImageFilter
AQ=os.path.dirname(os.path.abspath(__file__));SAL=AQ+'/../../assets/portada/';GR,PE,N=170,112,8
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=AQ+'/../piezas'));threading.Thread(target=s.serve_forever,daemon=True).start()
im=lambda u:Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for P in sys.argv[1:] or 'nt':
        a=b.new_page();a.on('pageerror',lambda e:print('E',e));a.goto(f'http://127.0.0.1:{s.server_port}/bake.html');a.wait_for_function('window.ready',timeout=30000)
        f=lambda k,x:a.evaluate('([p,k,x])=>vuelo(p,k,x)',[P,k,x])
        r=f(0,GR);im(r['u']).save(f'{SAL}nave-{P}.webp',quality=90,method=6)
        e=im(r['ue']);z=Image.new('RGB',e.size);z.paste(e,(0,0),e);z=z.resize((e.width//3,e.height//3),Image.LANCZOS);g=z.filter(ImageFilter.GaussianBlur(7));q=Image.eval(g,lambda v:min(255,int(v*2.2)));Image.blend(z,q,.6).save(f'{SAL}nave-{P}-luz.webp',quality=80,method=6)
        L=[]
        for i in range(1,N+1):L.append(im(f(i/N,PE)['u']));print(P,i,flush=True)
        w,h=L[0].size;W=Image.new('RGBA',(w*4,h*2))
        for i,q in enumerate(L):W.paste(q,(i%4*w,i//4*h))
        W.save(f'{SAL}nave-{P}-tren.webp',quality=88,method=6);print(P,(w,h),r['W'],r['H'],r['ox'],r['oy'])
