# jugando · landing de tesis

Laboratorio de Diseño VIII · UTDT 2026 · Grupo 22
Josefina Bulbarella · Josefina De Vicentis · Victoria Suárez

Landing de 1920 px que sigue el frame de Figma «Landing jugando · 1920 · v5». Es HTML, CSS y JavaScript sin build: no hay que instalar nada.

## Abrirla en Visual Studio Code

1. Descomprimí la carpeta y abrila en VS Code (Archivo → Abrir carpeta).
2. Instalá la extensión **Live Server** (de Ritwick Dey).
3. Hacé clic derecho en `index.html` y elegí **Open with Live Server**. Se abre en el navegador en `http://127.0.0.1:5500`.

Conviene abrirla con un servidor local (Live Server) para que todo cargue igual que publicada. Otra opción, desde la terminal: `python3 -m http.server` y entrás a `http://localhost:8000`.

Con la tecla **G** se ve la grilla de 12 columnas.

## Subirla a GitHub Pages

1. En github.com creá un repositorio nuevo (por ejemplo `jugando-landing`).
2. Desde VS Code: panel de Control de código fuente → «Publicar en GitHub», o desde la terminal:
   ```
   git init
   git add .
   git commit -m "Landing jugando"
   git branch -M main
   git remote add origin https://github.com/TU-USUARIO/jugando-landing.git
   git push -u origin main
   ```
3. En el repo: Settings → Pages → Source: «Deploy from a branch», branch `main`, carpeta `/ (root)` → Save.
4. En un par de minutos queda en `https://TU-USUARIO.github.io/jugando-landing/`.

Nota: GitHub Pages solo es gratis en repositorios públicos (en cuentas sin plan pago). Ver la nota de tipografías abajo.

## Estructura

```
index.html        toda la página: estructura, estilos y animaciones de scroll
js/crayon.js      trazos de crayón (camino de la portada y del recorrido)
js/glue.js        dibujo de la cuadra de la portada y del camino horizontal
js/sym3d.js       los 4 símbolos de tipología en 3D (se giran arrastrando)
js/g3dgrid (los 18 juegos en 3D).js       «Va y viene» se arma en 3D al bajar (js/vyv.json: modelo exportado del Rhino)
js/three/         three.js (librería 3D, local)
img/              fotos, renders, bichos, afiches, app y web
img/cy/           trazos de crayón escaneados
fonts/            Gotham Rounded
```

Calistoga y Shantell Sans se cargan desde Google Fonts.

## Cosas para completar

- Links que faltan: «Secuencia de imágenes», «Señalética» y «Bitácora» en la sección «Material» de `index.html` (son `<a class="lk">` sin href: agregá `href="..." target="_blank"`).
- Video: `video/jugando_audiovisual.mp4` (sección «Audiovisual»).

## Tipografías

Gotham Rounded es una fuente comercial. Si el repositorio es público, cualquiera puede descargar los `.otf` de `fonts/`. Si no tienen licencia para distribuirla en la web, dejen el repo privado o reemplácenla (la página ya cae en Nunito si falta).
