# Velhara

Juego de navegador en español: ocho personas llegan a un planeta de coral y niebla con una nave que ya no volverá a despegar. Traza caminos, encadena producción, aprende y decide qué civilización crece allí.

Nombre, historia, mapas, criaturas y arte son propios. Funciona en móvil, tablet y ordenador, sin instalar nada.

![Portada de Velhara](assets/portada.jpg)

## Jugar en local

Hace falta un servidor web sencillo, porque el navegador no carga bien los archivos al abrirlos directamente:

```bash
python3 -m http.server 8000
```

Y después, abrir <http://localhost:8000>.

## Qué tiene

- **Dos pueblos para elegir:** los naiu cultivan sus edificios, comen del coral vivo y se llevan bien con el planeta; los torek los tallan en piedra, no sienten el frío ni las estaciones y hay que esculpir a cada nuevo habitante. Cada uno tiene su árbol de tecnologías, sus edificios propios y su aspecto.
- **Logística:** todo viaja en carretas por las calles que trazas, o en barcaza entre puertos.
- **Producción:** trece recursos encadenados, con rendimientos que dependen del terreno y los vecinos.
- **Civilización:** unas 60 tecnologías por pueblo, seis etapas y una decisión de gobierno en cada salto.
- **Energía:** turbinas, placas solares, geotermia y reactores que hay que refrigerar con agua. La que sobra acelera la industria.
- **Expediciones:** la nave abre la niebla por donde pasa.
- **Un planeta curvo:** nueve continentes, estaciones, tormentas y ruinas que cuentan qué pasó antes.
- **La Costra:** siete criaturas con tácticas distintas y ocho defensas que se combinan. Solo salen por grietas visibles de la costa, y cada grieta se cierra al curar su nido. También se puede desactivar.
- **Ocio y salud:** siete lugares de ocio, cuyo efecto depende de la variedad que cada hogar tiene cerca; brotes que se contagian, clínicas y hospitales.
- **Inteligencia artificial:** un núcleo que coordina la colonia, drones que reparan, defensas sin gente y un gestor que decide lo corriente. Con todo ello la colonia puede bastarse sola.
- **Sistema planetario:** al alejar el mapa del todo aparecen otros cinco planetas, cada uno con su terreno, su vegetación y sus reglas. Desde el cosmódromo se lanzan satélites, suministros y naves colonia. Las colonias autónomas siguen vivas sin que nadie las mire y solo llaman por accidentes o ataques inesperados.
- **Galaxia:** al alejar otra vez aparece una espiral con 31 estrellas más. El radiotelescopio las pone en el mapa, las sondas las visitan y las naves arca fundan colonias en sus 52 planetas. Hay yacimientos, otras civilizaciones y cinco ecos que llevan al centro.
- **Flota y travesías:** con el astillero de guerra, el cosmódromo monta naves de combate. Con ellas se sale a buscar a la Cosechadora, la nave madre del Enjambre, en otro juego dentro de este: mapas con patrullas, tiendas y facciones, y combates en tiempo real con pausa. Las naves que vuelven conservan piezas y veteranía, traen recursos, y un convoy que llegue entero funda una colonia en otra estrella.
- **Varios jugadores:** hasta cuatro, cada uno con su colonia. Quien invita pasa un código de seis letras (o el enlace, o el QR) y los demás entran con eso. Cada uno tiene su propia estrella en la galaxia, cerca de la vuestra: se puede visitar su planeta en directo, enviar recursos o drones de refuerzo y compartir el mapa de estrellas.
- **Partidas:** guardado automático en el navegador y en archivos `.json`.
- **Pantalla completa** en los navegadores que la permiten.

## Estructura

| Ruta | Contenido |
| --- | --- |
| `index.html` | Página y textos fijos |
| `css/velhara.css` | Estilos de la interfaz |
| `js/velhara.js` | El juego: datos, mundo, reglas, dibujo e interfaz, por secciones |
| `js/pueblos.js` | Los dos pueblos: qué cambia en edificios, tecnologías, recursos y textos |
| `js/piezas-n.js`, `js/piezas-t.js` | Posición de las piezas de cada pueblo (generado) |
| `js/inicio.js` | Portada viva y llegada al planeta (WebGL) |
| `js/espacio.js` | Planetas, estrellas y galaxia en 3D (WebGL 2). Lo usan Velhara y la flota |
| `js/red.js` | Conexión entre aparatos con un código, y códigos QR |
| `js/qr/` | Lector y generador de QR: jsQR (Apache 2.0) y qrcode-generator (MIT) |
| `flota/` | Las travesías: Flota Errante con las naves de cada pueblo (ver abajo) |
| `js/piezas.js` | Posición de cada pieza en la imagen (generado) |
| `assets/` | Piezas, portada e iconos |
| `herramientas/piezas/` | Modelos 3D y su conversión a imágenes |
| `herramientas/portada/` | Mapas del planeta de la portada |
| `herramientas/piezas/hipico.js` | Unicornios y picadero del centro hípico |
| `herramientas/flota/` | Modelos 3D de las naves y su conversión |
| `pruebas/partida.py` | Prueba automática básica |

No hay paso de compilación: se edita y se recarga. La única dependencia externa del juego son dos tipografías de Google Fonts.

### Dónde tocar

En `js/velhara.js`, los datos están al principio:

- `B`: edificios, con su coste, producción y descripción. `SZ` es su tamaño en casillas.
- `T`: tecnologías. `ERA` y `CIV`: etapas y decisiones.
- `GOALS`: objetivos. `EV`: sucesos. `RUIN`: la historia de las ruinas.
- `js/pueblos.js`: los pueblos, como cambios sobre `B`, `T` y los recursos. `pueblo(r)` los aplica en el sitio y `vz()` cambia las palabras de los textos. `PB` y `PT` guardan la lista completa de cada uno. Las partidas anteriores a los pueblos siguen con los colonos (`rz` vacío).
- `ENM`: criaturas de la Costra. `WAV`: tipos de oleada. `creatures()` mueve a las criaturas, `defend()` hace actuar a las defensas y `pickRift()` elige dónde se abren las grietas.
- `PLN`: planetas, con su rendimiento por edificio, su paleta y los ajustes de su mapa. `SY` guarda las demás colonias y `goTo()` cambia de una a otra.
- `INC`: imprevistos de una colonia autónoma. `selfOK()`: qué hace falta para serlo. `JOBS`: encargos del cosmódromo.
- `health()` y `care()`: salud, brotes y ocio de cada hogar.
- `SDAT`: estrellas de la galaxia y lo que hay en cada una. `SIS` les da posición y `genPL()` genera sus planetas, siempre los mismos. No cambies el orden ni las semillas: las partidas guardadas usan esos números.
- `GA`: lo explorado, común a todas las colonias. `galTick()` mueve las naves y el radiotelescopio.
- `flHtml()`, `flZarpa()`, `flAbre()` y `flFin()`: el hangar, la salida, el marco con la travesía y lo que trae al acabar. `NVS`: cascos que caben en el hangar.
- `sys3()` y `cam3()`: las vistas del sistema y de la galaxia, con una sola cámara que va del planeta a la galaxia. `sysFrame()` y `galDraw()` son la versión plana, para aparatos sin WebGL 2.
- `obra()`: animación de las construcciones.
- `reactor()`: calor, parada automática y fusión del reactor. `SOL`: rendimiento de las placas en cada estación.

El mundo mide 184×184 casillas de paisaje. Las partidas de versiones anteriores (`v` menor que 5) llevan la marca `viejo`: conservan su mapa de 152×152 en el centro, con un anillo de islas nuevas alrededor. Por eso `mkGEN` y `mkWLD` mantienen las medidas antiguas y no conviene tocarlas.

Si cambia el formato de guardado, hay que subir `v` en `newGame`, convertir las partidas antiguas en `loadObj` y revisar `clean`, que filtra los archivos que se cargan.

Al publicar cambios, sube el número `?v=` de todos los archivos en `index.html` para que ningún navegador mezcle versiones.

## La portada y la llegada

`js/inicio.js` pinta el planeta, las naves y las nubes en un lienzo aparte. Al empezar, `llegada()` prepara la partida debajo, `VelharaInicio.baja()` hace el descenso y avisa cuando la nave toca suelo. Mientras dura, `LL` tiene la simulación parada y la nave del mapa escondida. Un toque la salta. La nave de cada pueblo se modela en `herramientas/piezas/arribo.js` y es también su primer edificio: el último fotograma del tren de aterrizaje cae justo encima de la pieza del mapa. Si cambias el modelo, rehaz `naves.py` y la pieza `nave` de los dos pueblos. Sin WebGL, o si el sistema pide menos movimiento, hay un fundido.

```bash
python3 herramientas/portada/planeta.py   # suelo, relieve, nubes y ruido, en assets/portada/
python3 herramientas/portada/naves.py     # las dos naves en vuelo y su tren de aterrizaje
python3 herramientas/portada/foto.py      # assets/portada.jpg
```

## Varios jugadores

`js/red.js` no sabe nada del juego. `sala()` saca del código una clave y un canal. Los aparatos se presentan por servidores públicos de mensajes (MQTT, la lista está en `CASAS`) y después se hablan directamente con WebRTC. Si en unos segundos no lo consiguen, los mensajes siguen por el servidor. Todo lo que pasa por ahí va cifrado con la clave del código. Si alguien se cae, vuelve a buscar la partida solo.

Los servidores son de uso público y sin garantías: hay cuatro para que baste con que funcione uno. Sin internet quedan los dos códigos QR de antes.

## La flota

`flota/` es Flota Errante, un juego aparte que también se puede abrir suelto. Dentro de Velhara va en un marco (`#flo`) y se hablan con mensajes:

| Mensaje | Quién | Qué lleva |
| --- | --- | --- |
| `lista` | flota | Ya puede empezar |
| `ir` | Velhara | La travesía (`GA.tr`): naves, convoy, mapas, dificultad y la partida guardada |
| `estado` | flota | La partida entera en texto, en cada guardado. Velhara la guarda en `GA.tr.sv`, así que viaja con los archivos de la colonia |
| `fin` | flota | Cómo ha acabado y qué naves vuelven |
| `volver` | flota | Cerrar el marco y seguir con la colonia |

- `flota/flota.js`: reglas, mapas, combate e interfaz. `flota/enlace.js`: la conexión y el arranque.
- `flota/naves.js`: dibujo. Cada nave trae color, relieve y luz propia, y se ilumina en vivo según hacia dónde mira.
- `flota/lista.js`, `flota/naves/` y `flota/mini/`: generados.

Para rehacer las naves, con las dependencias de `herramientas/piezas` instaladas:

```bash
cd herramientas/flota
python3 horno.py && python3 empaca.py
```

Al publicar, sube también el `?v=` de `flota/index.html` y vuelve a ejecutar `empaca.py`, o cambia `v` en `flota/lista.js`.

## Regenerar las piezas

Los edificios, árboles, montañas y criaturas se modelan por código en `herramientas/piezas/modelos.js` con three.js.

```bash
cd herramientas/piezas
npm install
pip install playwright pillow && playwright install chromium
npm run piezas
```

Esto actualiza `assets/piezas.webp` y `js/piezas.js`. Para los edificios de un pueblo:

```bash
python3 bake.py --pueblo n && python3 pack.py n   # naiu; con t, torek
python3 vinetas.py                                # las imágenes de la pantalla de elección
```

Los modelos comunes toman la forma y los colores de cada pueblo en `style()`; los que son solo suyos están en `pueblos.js`. `formas.js` tiene las formas con detalle: tejas, escamas, hojas, sillares, gemas y la textura de cada material. Los nombres que acaban en `b` son la segunda versión de una casa.

## Probar

```bash
python3 pruebas/partida.py
```
