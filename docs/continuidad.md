# Retomar el portfolio desde otro equipo

El proyecto es un sitio estático de Leo Astray Villanueva. Se edita directamente en HTML, CSS y JavaScript. No hay compilación, base de datos, variables de entorno ni dependencias de npm para ver la web. El repositorio incluye las imágenes, fuentes, texturas, sonidos y los dos CV en PDF.

## Empezar

Si es tu primera vez en este equipo, abre una terminal en la carpeta donde quieras guardar el proyecto. Con Git y Python 3 puedes clonar el repositorio y arrancar la web localmente.

```sh
git clone https://github.com/LeoAstray/Portfolio-LAV.git
cd Portfolio-LAV
git status -sb
python -m http.server 8000 --bind 127.0.0.1
```

En macOS o Linux el comando puede llamarse `python3` y en Windows, `py -3`. También sirve un servidor HTTP estático del editor con la raíz del repositorio como directorio público. Abrir el HTML con doble clic puede bloquear los módulos y el audio.

Abre [español](http://127.0.0.1:8000/) e [inglés](http://127.0.0.1:8000/en.html). Con el servidor de Python, pulsa Ctrl+C para detenerlo. Si ya tenías una copia, comprueba `git status -sb` y, con el árbol limpio en `main`, usa `git pull --ff-only` antes de retomar el trabajo.

## Empezar un chat nuevo

Abre la carpeta `Portfolio-LAV` completa en el editor. El historial de la conversación, las sesiones de GitHub y las herramientas temporales del equipo anterior no viajan con Git. Puedes empezar con este mensaje.

> Lee AGENTS.md, docs/continuidad.md y docs/hoja-de-ruta.md. Revisa el estado de Git y continúa con la primera tarea pendiente de la hoja de ruta. Mantén las dos versiones del portfolio y comprueba los cambios en ambas.

Las [reglas de mantenimiento](../AGENTS.md) recogen las decisiones que conviene conservar. La [hoja de ruta](hoja-de-ruta.md) contiene el estado de las entregas y sus pruebas. Los cambios sin confirmar o sin subir desde el otro equipo solo están en aquella copia.

## Dejar el trabajo preparado para otra sesión

1. Cuando se acuerde un cambio, registra el plan y sus motivos en la entrega correspondiente de la hoja de ruta. Separa las ideas pendientes de decisión de las tareas acordadas. Indica en qué orden abordarlas y cómo verificar el resultado.
2. Si cambia un procedimiento, actualiza los pasos en esta guía. Si cambia una norma de trabajo, actualiza [AGENTS.md](../AGENTS.md).
3. Antes de parar, revisa el [punto de partida](hoja-de-ruta.md#punto-de-partida). Debe indicar desde dónde continuar y enlazar las instrucciones. En la entrega deja los resultados locales y públicos por separado, los fallos reproducibles y cualquier prueba o decisión pendiente de Leo.
4. Comprueba con `git status -sb` qué archivos quedan en este equipo. Solo Leo hace los commits. Para que el plan llegue a otra copia, incluye la documentación en el commit y comprueba que se ha subido al repositorio.

## Dónde editar

| Parte | Archivos y referencias |
| --- | --- |
| Contenido | [index.html](../index.html) y [en.html](../en.html) son páginas independientes. Contienen los textos, vínculos, SVG del mural, fichas, galerías, CV y metadatos. |
| Estética | [portfolio.css](../styles/portfolio.css) define colores, tipografías, cabecera y secciones. [portada.css](../styles/portada.css) ajusta móviles y tabletas. Las fuentes locales son Barlow Condensed y DM Sans. |
| Arranque | [portfolio.js](../scripts/portfolio.js) importa los módulos. El código de la cabecera de ambos HTML prepara el fondo antes de la animación. [intro.js](../scripts/intro.js) mueve el mismo mural entre la intro y la portada. |
| Interacciones | [mural.js](../scripts/mural.js) gestiona los trazos y el cartel LAV, [audio.js](../scripts/audio.js) el sonido, [cursor.js](../scripts/cursor.js) el bote y [revelado.js](../scripts/revelado.js) la aparición de secciones. |
| Destacados | Los artículos de `.project-grid`, [recorrido.js](../scripts/recorrido.js) y [recorrido.css](../styles/recorrido.css) definen los carteles, los fondos y el mapa. |
| Todos los proyectos | El diálogo `.project-archive` contiene el mosaico y la lista. Los enlaces `data-sheet` apuntan a las fichas. Véanse [ficha.js](../scripts/ficha.js), [ficha.css](../styles/ficha.css) y [archivo.css](../styles/archivo.css). |
| Fotos del barrio | El diálogo `.district-viewer` incluye fuentes, licencias y rutas `data-src`. [galeria.js](../scripts/galeria.js) y [galeria.css](../styles/galeria.css) controlan el visor. Es independiente del archivo de proyectos. |
| Idiomas | [idioma.js](../scripts/idioma.js) controla el selector y redirige anclas antiguas en inglés. [recorrido.js](../scripts/recorrido.js) lo importa antes de trasladar los identificadores a las paradas y actualiza los enlaces al cambiar el historial. |
| Recursos | [assets](../assets/) contiene los archivos publicados. Las tarjetas para compartir son `assets/brand/portfolio-es.jpg` y `portfolio-en.jpg`. Son imágenes estáticas y no se regeneran al editar la portada. |

## Comprobaciones rápidas

| Destino | Español | Inglés |
| --- | --- | --- |
| Portada | `/#inicio` | `/en.html#home` |
| Primer cartel | `/#proyectos` | `/en.html#projects` |
| Portfolio LAV | `/#lav` | `/en.html#lav` |
| Spring Boot | `/#spring-boot` | `/en.html#spring-boot` |
| Experiencia | `/#trayectoria` | `/en.html#experience` |
| Formación | `/#formacion` | `/en.html#education` |
| Contacto | `/#contacto` | `/en.html#contact` |

Estas rutas son relativas a la raíz del servidor local. En GitHub Pages el sitio vive bajo `/Portfolio-LAV/`.

Si una sección tiene un identificador distinto en cada idioma, su `data-alt-id` contiene el `id` de la otra página. Por ejemplo, `id="trayectoria" data-alt-id="experience"` en español y `id="experience" data-alt-id="trayectoria"` en inglés. Las anclas comunes como `lav` conservan su valor sin ese atributo. El selector conserva el destino al cambiar de idioma, no la distancia exacta en píxeles.

La intro automática se reproduce en la primera visita de la sesión sin ancla. Para verla otra vez, usa «Repetir mural» o abre una sesión nueva sin fragmento de URL. El indicador está en `sessionStorage` con la clave `lav-mural-seen`. Con movimiento reducido se omite la intro. En pantallas bajas o con texto ampliado, el recorrido puede pasar a una lista para que todo siga siendo accesible.

## Enlaces a fichas

| Proyecto | Español | Inglés |
| --- | --- | --- |
| Nodo Norte | `/#ficha-nodo-norte` | `/en.html#nodo-norte-details` |
| Portfolio LAV | `/#ficha-lav` | `/en.html#lav-details` |
| Spring Boot | `/#ficha-spring` | `/en.html#spring-details` |
| API de cine | `/#ficha-api-cine` | `/en.html#cinema-api-details` |

El fragmento es el `id` del diálogo. Su `data-alt-id` apunta al diálogo del otro idioma. Los enlaces de la galería y del cartel usan ese mismo `id` local en `data-sheet` y mantienen el destino de código o demo en `href`. La plantilla `#sheet-share` aporta el botón y los mensajes traducidos.

Al abrir una ficha desde la página, [ficha.js](../scripts/ficha.js) guarda el origen en la entrada del historial para recuperarlo tras recargar. El enlace compartido solo contiene la URL de la ficha. Al abrirlo en otra pestaña y cerrar, se vuelve al cartel correspondiente o, si no hay cartel, al proyecto en el mosaico. La copia automática requiere un contexto seguro, como HTTPS o localhost. Si el navegador no la permite, se muestra la URL seleccionada.

Ejecuta `npm test -- fichas.spec.js` para comprobar los enlaces, la copia, la recarga y el historial en los cuatro navegadores. Las pruebas simulan el portapapeles para no modificar el del equipo.

## Fotografías y texturas

En cada imagen del visor, `data-src` apunta al JPEG original. `data-bg` y `data-bg-small` indican los AVIF que se usan como fondos a tamaño completo y hasta 48 rem de ancho, respectivamente. Si se cambia la fachada, hay que revisar también las precargas de ambos HTML y `--facade` en [recorrido.css](../styles/recorrido.css). La precarga y el fondo deben seleccionar el mismo archivo. Las texturas se eligen en [portfolio.css](../styles/portfolio.css).

Los AVIF ya están en el repositorio. Se generaron con Sharp 0.35.6 fuera del proyecto a partir de los JPEG, sin recortar. Se usó `resize({ width })` a 1600 y 1280 px para las fotos y se conservó el tamaño original para las texturas. La codificación fue `avif({ quality: 50, effort: 4 })`, excepto la fachada de 1280 px, con `quality: 42, effort: 6`. No hace falta instalar Sharp para visitar la web ni para ejecutar las pruebas.

Para comprobar la carga, abre la pestaña Red sin caché, filtra por `assets/barrio/` y entra sin ancla. Debe aparecer una sola fachada y después A Falperra. Con movimiento reducido solo se descarga la fachada. Al abrir una foto desde el visor se solicita el JPEG original.

## Pruebas automáticas de navegación, idiomas y accesibilidad

Para ejecutar [las pruebas](../tests/portfolio.spec.js) instala Node.js 24 con npm y Python 3 (`python` en Windows, `python3` en macOS o Linux). Usa la misma versión principal de Node.js que en GitHub Actions. La batería completa usa Google Chrome y Microsoft Edge estables instalados en el equipo, además de las versiones de Firefox y WebKit que descarga Playwright. La web sigue funcionando sin Node.js. Desde la raíz de una copia limpia, con el puerto 8000 libre, ejecuta lo siguiente.

```sh
npm ci
npx playwright install firefox webkit
npm test
```

En PowerShell puedes usar `npm.cmd` y `npx.cmd` si están bloqueados los scripts de PowerShell. Repite `npm ci` cuando cambie el archivo de bloqueo y la instalación de los navegadores cuando cambie Playwright. La [configuración de Playwright](../playwright.config.js) inicia el servidor local de Python, abre los navegadores sin ventana y detiene el servidor al terminar.

Para una revisión rápida con el navegador de referencia basta con Chrome y `npm test -- --project=chrome` después de `npm ci`. Para aislar un fallo, sustituye `chrome` por `firefox`, `webkit` o `edge`. Añade `--headed` al final para ver la prueba en pantalla. WebKit permite comprobar el motor de Safari, pero la prueba en un dispositivo Apple sigue siendo independiente.

Las pruebas leen el HTML original por HTTP antes de comprobar la navegación con JavaScript. Al añadir carteles, el orden y las anclas se deducen de los artículos de cada página. Si cambian las anclas de sección, revisa también la tabla anterior y los destinos esperados en `idiomas` dentro de las pruebas.

Para reproducir el fallo de control, en una copia temporal cambia solo en `en.html` el atributo del cartel LAV a `data-photo="foto-ausente"`. Ejecuta `npm test -- --grep "destinos del HTML"`. Debe pasar ES y fallar EN indicando el cartel, la referencia y el destino esperado. Restaura la copia antes de repetir la batería completa.

## Integración continua

El flujo [Comprobar portfolio](../.github/workflows/portfolio.yml) se ejecuta en cada push a `main`, en las solicitudes de cambios dirigidas a esa rama y desde «Run workflow» en GitHub Actions. Las ejecuciones nuevas sustituyen a las anteriores de la misma referencia. El flujo solo necesita lectura del repositorio. La publicación de GitHub Pages sigue siendo independiente.

Hay cuatro trabajos de Playwright en Ubuntu 24.04, uno por navegador, y un quinto trabajo para Lighthouse en Chrome. Para repetir las comprobaciones en otro equipo, sigue la instalación anterior y ejecuta desde la raíz, por separado, los dos comandos siguientes.

```sh
npm test -- --forbid-only
npm run rendimiento
```

Para reproducir el trabajo de un navegador concreto, usa por ejemplo `npm test -- --project=edge --workers=1 --forbid-only --reporter=list,github`. En Linux, el flujo instala el navegador con `npx playwright install --with-deps msedge`. Los demás usan `chrome`, `firefox` o `webkit`. El resumen de cada fallo indica la prueba y el navegador. Busca el idioma y revisa el selector, la URL o el atributo y el valor esperado en el registro. Las pruebas de recursos siguen las rutas locales de los HTML, los estilos y las importaciones de módulos, incluidos fondos, fuentes, audios y CV.

[El control de rendimiento](../tests/rendimiento.mjs) abre Chrome sin ventana y sirve el sitio en un puerto local libre con gzip para los archivos de texto. Usa la mediana de tres cargas por idioma y perfil. Exige una puntuación de rendimiento de al menos 95 en móvil y 98 en escritorio, además de SEO 100. En móvil comprueba también LCP de hasta 2500 ms, transferencia de hasta 800 KiB y CLS de hasta 0,05. Si falla, revisa la métrica del perfil afectado y repite el comando sin otras pruebas pesadas en paralelo.

## Revisión de accesibilidad

Ejecuta `npm test -- accesibilidad` para aislar [estas pruebas](../tests/accesibilidad.spec.js). Con `npm test -- accesibilidad --reporter=html` puedes consultar las anotaciones «Revisión manual» de cada navegador. axe se ejecuta en las pruebas y no se descarga al visitar la web. Los fallos indican vista, regla y selector. Las comprobaciones incompletas requieren revisión, sobre todo cuando hay fotos o texturas bajo el texto.

Repite estas comprobaciones en ambos idiomas y anota navegador, dispositivo, resultado y cualquier bloqueo en la hoja de ruta.

1. Sin ratón, usa Tab y Mayús+Tab desde «Saltar al contenido». Comprueba que ves el foco completo, también al volver hacia arriba. Abre el selector y ciérralo con Escape. Prueba la intro, el sonido inicialmente apagado y la repetición del mural.
2. Selecciona tinta, mueve el aerosol con las flechas, mantén Espacio para pintar y borra los trazos. Repite con movimiento reducido y comprueba la lista de proyectos, sin giro ni intro automática.
3. Abre el visor, cambia de foto con las flechas y cierra con Escape. Prueba cada ficha desde el cartel y desde la galería cuando exista. Alterna mosaico y lista. Usa tanto la cruz como Escape y comprueba el retorno al enlace de origen y la URL.
4. Amplía la fuente predeterminada de 16 a 32 px. Por separado, con una ventana de 1280 × 800, prueba el zoom del navegador al 200 % y al 400 %. Comprueba que puedes leer sin desplazamiento horizontal, llegar a los enlaces y cerrar los diálogos sin que el encabezado tape el foco.
5. Completa la [prueba con lector de pantalla](#prueba-con-lector-de-pantalla) con NVDA en Firefox o VoiceOver en Safari.

### Prueba con lector de pantalla

En Windows, abre Firefox al 100 % de zoom y ejecuta [NVDA](https://www.nvaccess.org/download/). Puedes elegir «Continuar ejecución» para probarlo sin instalarlo. Anota la versión del lector. Repite la lista sin ratón en [español](https://leoastray.github.io/Portfolio-LAV/) y en [inglés](https://leoastray.github.io/Portfolio-LAV/en.html).

En la configuración habitual de [NVDA](https://download.nvaccess.org/documentation/userGuide.html), usa Insert como tecla NVDA. Tab y Mayús+Tab recorren controles, Intro los activa y Escape cierra diálogos. Insert+Tab anuncia el foco, Ctrl interrumpe la voz e Insert+Q seguido de Intro cierra el lector. Los atajos siguientes corresponden a NVDA.

| Zona | Qué hacer y qué debe oírse |
| --- | --- |
| Navegación | Desde el principio de la página, pulsa Tab para oír «Saltar al contenido». En modo navegación, recorre los encabezados con H y las regiones con D. Identifica el idioma actual, el selector, la descarga del CV y el estado inicial del sonido. |
| Mural | Escucha el nombre y las instrucciones. Alterna Tiza y Carbón y comprueba qué tinta se anuncia como seleccionada. Con el foco en el mural, mueve el aerosol con las flechas y mantén Espacio para pintar. Si las flechas leen texto, pulsa Insert+Espacio para cambiar al modo foco. Activa «Limpiar» y escucha «Trazos borrados». |
| Visor y galería | Abre «Ver esta foto», cambia de foto e identifica la selección. En «Ver todos», alterna Mosaico y Lista y escucha qué vista queda activa. Abre una ficha y cambia de captura. Comprueba el nombre de cada diálogo y, tras cerrar con Escape, usa Insert+Tab para confirmar la vuelta al control de origen. |
| Experiencia | En modo navegación, lee con flecha abajo. Deben entenderse los valores de antes (5 h), después (30 min) y el ahorro diario (4 h y media) sin ver las barras. |
| Inglés | Repite todo el recorrido. Comprueba también el idioma de las instrucciones, los estados y las confirmaciones que se anuncian al interactuar. |

Registra en la [hoja de ruta](hoja-de-ruta.md#punto-de-partida) la fecha, el sistema, el lector y su versión, el navegador, las páginas probadas y el resultado por idioma. Si algo falla, anota el control, las teclas pulsadas, qué se esperaba oír y qué se oyó. Deja pendiente la parte afectada hasta corregirla y repetirla.

## SEO e idiomas

Las canónicas de español e inglés son la raíz pública y `en.html`. En el `head` de cada HTML, los dos enlaces `alternate` apuntan a esas mismas URL absolutas. Los enlaces del selector siguen siendo relativos para funcionar también en local. El [sitemap](../sitemap.xml) incluye las dos páginas sin fragmentos.

El JSON-LD de cada página describe un `ProfilePage` en su idioma. Ambos identifican a Leo con el mismo `@id` de `Person`. Si cambia el perfil profesional, revisa el texto de portada, el título, las tarjetas sociales y `jobTitle` en cada idioma. Incluye en `sameAs` solo perfiles públicos verificados.

Ejecuta `npm test -- seo.spec.js` para comprobar el HTML sin JavaScript, las URL, el perfil, las imágenes de las tarjetas y el sitemap. Si cambia el dominio o la ruta de publicación, actualiza ambos HTML, el XML y la referencia de las [pruebas de SEO](../tests/seo.spec.js). Tras publicar, comprueba los metadatos de cada URL pública, las dos imágenes y la puntuación SEO en Lighthouse.

## Publicación y cambio de equipo

El [repositorio](https://github.com/LeoAstray/Portfolio-LAV) es público. Para publicar necesitas acceso de escritura con tu cuenta de GitHub en el nuevo dispositivo. La autenticación se configura allí, fuera del repositorio.

GitHub Pages publica la raíz de `main`. Antes de cambiar de equipo, `git status -sb` y `git log -1 --oneline` permiten comprobar la rama, los cambios y el último commit. Tras subirlo, compara el commit con GitHub y revisa [la portada española](https://leoastray.github.io/Portfolio-LAV/) y [la inglesa](https://leoastray.github.io/Portfolio-LAV/en.html).
