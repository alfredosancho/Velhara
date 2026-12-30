"""Prueba rápida: abre el juego, funda una colonia, construye, guarda en archivo y lo vuelve a cargar.

pip install playwright && playwright install chromium
python3 pruebas/partida.py          (CHROME=/ruta/a/chrome para usar otro navegador)
"""
import functools, http.server, os, sys, tempfile, threading
from playwright.sync_api import sync_playwright

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class Servidor(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Servidor, directory=RAIZ))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_port}/'

CONSTRUIR = """() => {
  const v = __v, hechos = [];
  v.start(11);
  for (const t of ['huerto', 'pozo', 'tala', 'cantera', 'hogar']) {
    const i = v.suggest(t);
    if (i < 0 || !v.build(t, i)) continue;
    v.layPath(v.linkPath(v.byId()[v.H[i].b]));
    hechos.push(t);
  }
  for (let s = 0; s < 90; s++) { v.sim(1); let n = 0; while (v.ask() && n++ < 9) v.pick(0); }
  return hechos;
}"""
ESTADO = "() => [__v.popN(), __v.G.bs.length, __v.RS.size, Math.floor(__v.G.t)]"

with sync_playwright() as p:
    nav = p.chromium.launch(executable_path=os.environ.get('CHROME'), args=['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pag = nav.new_context(viewport={'width': 400, 'height': 800}, accept_downloads=True).new_page()
    errores = []
    pag.on('pageerror', lambda e: errores.append(str(e)))
    pag.on('response', lambda r: r.status >= 400 and errores.append(f'{r.status} {r.url}'))
    pag.goto(URL)
    pag.wait_for_timeout(800)
    hechos = pag.evaluate(CONSTRUIR)
    pag.evaluate("document.getElementById('spd').click(),document.getElementById('spd').click(),document.getElementById('spd').click()")  # pausa
    antes = pag.evaluate(ESTADO)
    pag.evaluate("document.querySelector('[data-tab=menu]').click()")
    with pag.expect_download() as d:
        pag.evaluate("document.querySelector('[data-a=fsave]').click()")
    archivo = os.path.join(tempfile.mkdtemp(), 'partida.json')
    d.value.save_as(archivo)
    pag.evaluate('__v.start(5)')
    pag.set_input_files('#file', archivo)
    pag.wait_for_selector('[data-op="0"]')
    pag.evaluate("document.querySelector('[data-op=\"0\"]').click()")
    pag.wait_for_timeout(1500)
    despues = pag.evaluate(ESTADO)
    # vista del sistema planetario: se abre, enseña los seis planetas y se cierra
    pag.evaluate('__v.openSys()')
    pag.wait_for_function('__v.sys && __v.sys.t >= 1', timeout=30000)
    planetas = pag.locator('#sysl button').count()
    # y la de la galaxia
    pag.locator('#sysp [data-y=gal]').click()
    pag.wait_for_function('__v.sys.g >= 1', timeout=30000)
    estrellas = pag.locator('#sysl button').count()
    pag.locator('#sysp [data-y=back]').click()
    pag.wait_for_function('!__v.sys', timeout=30000)
    if len(sys.argv) > 1:
        pag.screenshot(path=sys.argv[1])
    nav.close()

fallos = errores[:]
if len(hechos) < 4:
    fallos.append(f'solo se construyó {hechos}')
if antes[:3] != despues[:3] or abs(antes[3] - despues[3]) > 1:  # al cargar avanza una décima
    fallos.append(f'la partida cargada no coincide: {antes} -> {despues}')
if estrellas != 32:
    fallos.append(f'la galaxia enseña {estrellas} estrellas')
if planetas != 6:
    fallos.append(f'el sistema enseña {planetas} planetas')
print('Construido:', ', '.join(hechos))
print('Habitantes, edificios, calles, segundos:', despues)
print('FALLOS:\n' + '\n'.join(fallos) if fallos else 'Todo correcto')
sys.exit(bool(fallos))
