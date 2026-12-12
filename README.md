# Portfolio de Leo Astray Villanueva

Portfolio estático en HTML, CSS y JavaScript. GitHub Pages publica la raíz de la rama `main`.

## Ejecutar en local

Desde la raíz, inicia un servidor HTTP y abre **http://localhost:8000/**. Por ejemplo, si tienes Python instalado:

```sh
python -m http.server 8000
```

El servidor HTTP permite que el navegador cargue los módulos de JavaScript y los sonidos.

## Organización

- `index.html` contiene el contenido, los enlaces y los SVG que comparten la portada y los carteles.
- `styles/portfolio.css` reúne la base visual y los estilos de cada sección. `recorrido.css` y `galeria.css` controlan sus respectivas interacciones.
- `scripts/portfolio.js` carga los módulos. `intro.js`, `mural.js` y `audio.js` controlan la presentación y la pintura. `recorrido.js` gestiona las paradas. `galeria.js`, `cursor.js` y `revelado.js` cubren el visor y los efectos del sitio.
- `assets/` agrupa los recursos por tipo. Cada versión del sitio enlaza al PDF de su idioma en `assets/`. Los créditos de las fotos aparecen en el visor y las licencias tipográficas están junto a sus fuentes.

## Actualizar el portfolio

Edita los textos en español en `index.html` y su traducción en `en.html`. Ambas páginas comparten los estilos, las imágenes y los módulos de JavaScript. Si cambias el orden o la cantidad de proyectos del recorrido, revisa también las paradas, los enlaces del mapa y sus destinos en `scripts/recorrido.js`.

Aplica los cambios comunes a los dos idiomas en el mismo cambio y comprueba ambas páginas publicadas. Las reglas de mantenimiento bilingüe están en [AGENTS.md](AGENTS.md).

Antes de publicar, comprueba los enlaces y la descarga del CV, el recorrido con rueda y teclado, la pintura en el mural y la galería. Prueba también una pantalla pequeña y la preferencia de movimiento reducido. Los cambios en `main` se publican desde GitHub Pages.
