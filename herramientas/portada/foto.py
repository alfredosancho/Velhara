"""Saca assets/portada.jpg de la propia escena: es lo que se ve donde no hay WebGL, y la imagen del README."""
import functools,http.server,os,threading
from playwright.sync_api import sync_playwright
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=R));threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);a=b.new_page(viewport={'width':1600,'height':1000});a.goto(f'http://127.0.0.1:{s.server_port}/');a.wait_for_timeout(6000);a.add_style_tag(content='#title{display:none!important}#ini{opacity:1!important}');a.wait_for_timeout(500);a.screenshot(path='/tmp/portada.png')
Image.open('/tmp/portada.png').convert('RGB').save(R+'/assets/portada.jpg',quality=88,optimize=True,progressive=True)
