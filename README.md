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

- **Logística:** todo viaja en carretas por las calles que trazas, o en barcaza entre puertos.
- **Producción:** trece recursos encadenados, con rendimientos que dependen del terreno y los vecinos.
- **Civilización:** 56 tecnologías, seis etapas y una decisión de gobierno en cada salto.
- **Energía:** turbinas, placas solares, geotermia y reactores que hay que refrigerar con agua. La que sobra acelera la industria.
- **Expediciones:** la nave abre la niebla por donde pasa.
- **Un planeta curvo:** nueve continentes, estaciones, tormentas y ruinas que cuentan qué pasó antes.
- **La Costra:** siete criaturas con tácticas distintas y ocho defensas que se combinan. Solo salen por grietas visibles de la costa, y cada grieta se cierra al curar su nido. También se puede desactivar.
- **Ocio y salud:** siete lugares de ocio, cuyo efecto depende de la variedad que cada hogar tiene cerca; brotes que se contagian, clínicas y hospitales.
- **Inteligencia artificial:** un núcleo que coordina la colonia, drones que reparan, defensas sin gente y un gestor que decide lo corriente. Con todo ello la colonia puede bastarse sola.
- **Sistema planetario:** al alejar el mapa del todo aparecen otros cinco planetas, cada uno con su terreno, su vegetación y sus reglas. Desde el cosmódromo se lanzan satélites, suministros y naves colonia. Las colonias autónomas siguen vivas sin que nadie las mire y solo llaman por accidentes o ataques inesperados.
- **Galaxia:** al alejar otra vez aparece una espiral con 31 estrellas más. El radiotelescopio las pone en el mapa, las sondas las visitan y las naves arca fundan colonias en sus 52 planetas. Hay yacimientos, otras civilizaciones y cinco ecos que llevan al centro.
- **Varios jugadores:** hasta cuatro en la misma wifi, cada uno con su colonia. Se conectan leyendo un código QR, sin servidores. Los planetas de los demás aparecen en el sistema: se pueden visitar en directo, enviar recursos o drones de refuerzo y compartir el mapa de estrellas.
- **Partidas:** guardado automático en el navegador y en archivos `.json`.
- **Pantalla completa** en los navegadores que la permiten.

## Estructura

| Ruta | Contenido |
| --- | --- |
| `index.html` | Página y textos fijos |
| `css/velhara.css` | Estilos de la interfaz |
| `js/velhara.js` | El juego: datos, mundo, reglas, dibujo e interfaz, por secciones |
| `js/red.js` | Conexión entre aparatos (WebRTC sin servidores) y códigos QR |
| `js/qr/` | Lector y generador de QR: jsQR (Apache 2.0) y qrcode-generator (MIT) |
| `js/piezas.js` | Posición de cada pieza en la imagen (generado) |
| `assets/` | Piezas, portada e iconos |
| `herramientas/piezas/` | Modelos 3D y su conversión a imágenes |
| `pruebas/partida.py` | Prueba automática básica |

No hay paso de compilación: se edita y se recarga. La única dependencia externa del juego son dos tipografías de Google Fonts.

### Dónde tocar

En `js/velhara.js`, los datos están al principio:

- `B`: edificios, con su coste, producción y descripción. `SZ` es su tamaño en casillas.
- `T`: tecnologías. `ERA` y `CIV`: etapas y decisiones.
- `GOALS`: objetivos. `EV`: sucesos. `RUIN`: la historia de las ruinas.
- `ENM`: criaturas de la Costra. `WAV`: tipos de oleada. `creatures()` mueve a las criaturas, `defend()` hace actuar a las defensas y `pickRift()` elige dónde se abren las grietas.
- `PLN`: planetas, con su rendimiento por edificio, su paleta y los ajustes de su mapa. `SY` guarda las demás colonias y `goTo()` cambia de una a otra.
- `INC`: imprevistos de una colonia autónoma. `selfOK()`: qué hace falta para serlo. `JOBS`: encargos del cosmódromo.
- `health()` y `care()`: salud, brotes y ocio de cada hogar.
- `SDAT`: estrellas de la galaxia y lo que hay en cada una. `SIS` les da posición y `genPL()` genera sus planetas, siempre los mismos. No cambies el orden ni las semillas: las partidas guardadas usan esos números.
- `GA`: lo explorado, común a todas las colonias. `galTick()` mueve las naves y el radiotelescopio.
- `sysFrame()` y `galDraw()`: las vistas del sistema y de la galaxia.
- `obra()`: animación de las construcciones.
- `reactor()`: calor, parada automática y fusión del reactor. `SOL`: rendimiento de las placas en cada estación.

El mundo mide 184×184 casillas de paisaje. Las partidas de versiones anteriores (`v` menor que 5) llevan la marca `viejo`: conservan su mapa de 152×152 en el centro, con un anillo de islas nuevas alrededor. Por eso `mkGEN` y `mkWLD` mantienen las medidas antiguas y no conviene tocarlas.

Si cambia el formato de guardado, hay que subir `v` en `newGame`, convertir las partidas antiguas en `loadObj` y revisar `clean`, que filtra los archivos que se cargan.

Al publicar cambios, sube el número `?v=` de los tres archivos en `index.html` para que ningún navegador mezcle versiones.

## Regenerar las piezas

Los edificios, árboles, montañas y criaturas se modelan por código en `herramientas/piezas/modelos.js` con three.js.

```bash
cd herramientas/piezas
npm install
pip install playwright pillow && playwright install chromium
npm run piezas
```

Esto actualiza `assets/piezas.webp` y `js/piezas.js`.

## Probar

```bash
python3 pruebas/partida.py
```
