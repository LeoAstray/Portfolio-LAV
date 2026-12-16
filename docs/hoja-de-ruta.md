# Hoja de ruta del portfolio

El objetivo es que quien visite el sitio pueda identificar el perfil de Leo, consultar un proyecto, compartirlo y contactar desde cualquier dispositivo.

## Punto de partida

Las fases 1, 2 y 3 están completas. En la fase 4 ya se verificaron en producción las entregas 4.1 a 4.7 salvo la escucha manual de la 4.4. La revisión de zoom está terminada.

**Siguiente paso de Leo** — Realizar la [prueba con lector de pantalla](continuidad.md#prueba-con-lector-de-pantalla) en español e inglés y comunicar el entorno y los resultados. La guía incluye los atajos y lo que debe anunciar cada control.

**Al recibir el resultado** — Registrarlo en la 4.4. Si hay incidencias, reproducirlas, corregirlas y repetir las pruebas afectadas en producción. Cuando ambas versiones estén comprobadas sin incidencias pendientes, cerrar la 4.4 y la fase 4 y actualizar este apartado.

## 1. Navegación del recorrido

La primera entrega corrige las flechas de teclado, el paso entre la portada y los carteles con Tab y la URL que queda al terminar un gesto. Las reglas generales de publicación están en [AGENTS.md](../AGENTS.md).

### Pruebas de regresión

Repetir en [español](https://leoastray.github.io/Portfolio-LAV/) e [inglés](https://leoastray.github.io/Portfolio-LAV/en.html).

| Acción | Resultado esperado |
| --- | --- |
| Activar «Ver proyectos» con Enter | Nodo Norte recibe el foco. La URL termina en `#proyectos` o `#projects`. |
| Pulsar → dos veces, esperando a que termine cada giro | Aparecen LAV y Spring Boot en orden. El foco y la URL acompañan al cartel. |
| Pulsar Tab tras «Repetir mural» | El foco entra en los controles de proyectos. Mayús + Tab permite volver. |
| Avanzar con Tab desde el enlace de Nodo Norte | Se pueden visitar los tres carteles y salir hacia la navegación inferior. |
| Usar rueda, deslizar o arrastrar y copiar la URL | Al pegarla en otra pestaña se abre el cartel elegido. |
| Abrir `en.html#proyectos` | Se muestra Nodo Norte y la URL pasa a `en.html#projects`. |
| Abrir la portada en móvil y pintar sobre el grafiti | Se pinta sobre el mural. Deslizar fuera permite avanzar. |
| Activar movimiento reducido | Los tres proyectos se pueden consultar y abrir en una lista. |

## 2. Proyectos y perfil profesional

Disponibles en [español](https://leoastray.github.io/Portfolio-LAV/#proyectos) e [inglés](https://leoastray.github.io/Portfolio-LAV/en.html#projects) las fichas de Nodo Norte, Portfolio LAV y Spring Boot. «Ver todos» abre la galería de seis proyectos públicos en mosaico o lista. La ficha de Nodo Norte enlaza al código, la de LAV vuelve al mural y la de Spring Boot permite abrir la guía.

En [Trayectoria](https://leoastray.github.io/Portfolio-LAV/#trayectoria) y [Experience](https://leoastray.github.io/Portfolio-LAV/en.html#experience) se compara el tiempo diario dedicado a etiquetas y albaranes en Led-Atomant antes y después de la automatización vía API. Pasó de 5 horas a 30 minutos, con un ahorro de 4 horas y media al día.

La ficha «API de cine» de la galería enlaza el controlador de Spring Boot y las pruebas de Java con MockMvc. Comprueba los casos 201, 404 y 409 con las flechas y los botones. Son ejemplos de las pruebas, sin servidor en vivo.

Al probar la primera visita, retrasa la carga de los módulos y comprueba que el muro aparece antes de la animación sin mostrar la portada estática. Si falla la descarga debe quedar accesible el contenido.

Prueba en móvil y escritorio. Abre cada cartel, alterna las capturas con los botones y las flechas y comprueba los enlaces. Cierra con Escape y con la cruz en pruebas separadas. Desde «Ver todos», cambia a lista y abre una ficha. Al cerrarla debes volver al mismo proyecto de la lista. Al cerrar la galería se recupera el botón de acceso. Repite con movimiento reducido.

## 3. Adaptación móvil y mantenimiento

Primera entrega. La cabecera mantiene el selector a la derecha del CV, las acciones comparten fila y el mural tiene su propio espacio en tabletas verticales. En móviles pequeños, el lienzo se adapta a la altura disponible sin reducir el ancho de los controles.

Prueba en ambos idiomas a 320 × 568, 390 × 680 y 820 × 1180. Comprueba que se puede pintar, cambiar de tinta y limpiar, y que los botones no se superponen. Repite con teclado y movimiento reducido. Revisa el selector y ambas descargas de CV también en escritorio.

Segunda entrega. El recorrido genera las paradas, el mapa, los fondos y el progreso a partir de los carteles. El visor muestra solo la foto elegida desde la primera apertura.

Prueba de ampliación local. Añade un cuarto cartel temporal con una foto ya utilizada en otra parada. Recorre los cuatro con el teclado, abre la foto del último, comprueba su enlace y vuelve con las flechas del mapa. Verifica el enlace directo y activa y desactiva el movimiento reducido. La web publicada mantiene tres destacados.

Tercera entrega. La portada prepara la fachada y A Falperra. Al llegar a Nodo Norte se carga el local pintado y al llegar a LAV, las columnas. Cada parada conserva el original para la vuelta. Los enlaces directos también preparan el fondo de destino.

Medición en Chrome sin caché en español e inglés. Al entrar por la portada, los cuerpos de las imágenes de `assets/barrio/` pasan de 1.514.916 a 743.732 bytes (50,9 % menos). Con movimiento reducido se descarga solo la fachada (358.497 bytes). El recorrido completo sigue usando los cuatro originales sin recomprimir.

Para repetir la prueba, desactiva la caché en la pestaña Red, filtra por `assets/barrio/` y recarga sin ancla. Comprueba que se ven dos peticiones al inicio, tres al llegar al primer cartel y cuatro en el segundo. Verifica el fondo durante el primer giro, vuelve atrás y abre la foto en el visor.

Cuarta entrega. Las tarjetas para compartir usan el mural LAV y la fachada de A Coruña. Cada idioma tiene una imagen JPEG de 1200 × 630 en `assets/brand/`. Comprueba sin JavaScript que cada URL pública devuelve su propio título, descripción, URL canónica e imagen, y que los valores de Open Graph y Twitter coinciden.

### Quinta entrega · Pruebas automáticas de navegación e idiomas

La [batería de Playwright](../tests/portfolio.spec.js) cubre los siguientes casos en español e inglés.

- Detectar enlaces internos sin destino, identificadores duplicados y referencias rotas de fichas o fotos. Distinguir las anclas del HTML de las que cambia el recorrido al iniciarse.
- Comprobar que cabecera y pie descargan el mismo PDF del idioma correcto, que el selector funciona en ambos sentidos y que las rutas y versiones de hojas de estilo y módulos coinciden.
- En un navegador, recorrer los carteles con teclado en ambos sentidos. Tras cada transición deben coincidir el cartel visible, el paso activo del mapa y la URL. Abrir también los enlaces directos y comprobar la lista con movimiento reducido.
- Comprobar que un fallo deliberado en una copia temporal se detecta e identifica el idioma, el elemento y el resultado esperado. Documentar los requisitos y el comando de ejecución.

Verificación local en una copia limpia con `npm ci` y `npm test`. Pasaron las 13 pruebas en Chrome, incluido el recorrido de ida y vuelta a 1280 × 900 y 390 × 680, la redirección de `en.html#proyectos` y la recuperación del foco al cerrar cada ficha con movimiento reducido. Al sustituir la foto de LAV por `foto-ausente` en la copia inglesa, solo falló EN y el mensaje identificó el cartel `lav`, su atributo `data-photo` y la figura con imagen que faltaba.

Al modificar la web, repetir las [pruebas automáticas](continuidad.md#pruebas-automáticas-de-navegación-idiomas-y-accesibilidad) y las comprobaciones manuales de las interacciones afectadas. No quedan tareas pendientes en la fase 3.

## 4. En curso · Calidad, compatibilidad y posicionamiento profesional

El objetivo es que cualquier visitante pueda consultar, compartir y valorar mi trabajo desde los principales navegadores, conservando el mural, los carteles y la identidad de A Coruña.

### 4.1. Verificada en producción · Compatibilidad del recorrido

La auditoría de `0b4438b` pasó 46 de 52 pruebas. En Firefox, Enter dejaba el foco fuera de Nodo Norte y el enlace directo a `#lav` mostraba Spring Boot. El recorrido ahora reconoce la activación con teclado aunque Firefox envíe `detail=1` y alinea el enlace inicial al trasladar el identificador del cartel a su parada. Se mantienen los tiempos del menú y se respeta la restauración del historial.

Verificación local del 13 de diciembre de 2026. Pasaron 52 de 52 pruebas con `npm test`, 13 en cada navegador (Chrome, Firefox, WebKit y Edge). Se comprobó en ambos idiomas el foco de ida y vuelta a 1280 y 390 px, la URL, el mapa y el cartel. Las pruebas ahora comprueban también la alineación de las paradas y la salida con flecha derecha hacia Experiencia. Se amplió la cola del servidor local de pruebas tras reproducir rechazos de conexión al cargar módulos en paralelo.

Comprobación adicional a 390 × 680 en los cuatro navegadores y ambos idiomas. Abrir cada cartel por enlace directo, tocar el botón de la foto, verificar la imagen del visor, cerrar con Escape y comprobar la lista con movimiento reducido al entrar por `#lav`.

Verificación en producción del 13 de diciembre de 2026. Tras el [despliegue de `a53e725`](https://github.com/LeoAstray/Portfolio-LAV/actions/runs/49153082727), los dos HTML, `portfolio.js?v=11` y `recorrido.js?v=8` coincidieron con el commit. En [español](https://leoastray.github.io/Portfolio-LAV/) e [inglés](https://leoastray.github.io/Portfolio-LAV/en.html) se comprobó en Chrome, Firefox, WebKit y Edge la entrada con Enter, el foco y la ida y vuelta con flechas. Al abrir `#lav` directamente, el cartel y el paso activo correspondían a LAV y el visor cargó la foto del local pintado.

### 4.2. Verificada en producción · Navegación y persistencia de la posición

La URL se actualiza al terminar el desplazamiento nativo sin añadir entradas al historial. En la auditoría, Av Pág mostraba LAV y Fin llegaba al contacto sin actualizar el ancla del primer cartel. El selector permanece accesible al bajar y conserva la sección o el cartel en ambos sentidos. Cada HTML indica las anclas del otro idioma. Al iniciar el recorrido se realinean también las secciones posteriores para que Firefox no salte de Experiencia o Formación al pie.

Verificación local del 13 de diciembre de 2026. Pasaron 92 de 92 pruebas, 23 por navegador en Chrome, Firefox, WebKit y Edge. Se añadieron Av Pág, Re Pág, Inicio, Fin, reapertura de la URL, Atrás y Adelante, ráfagas de rueda, cambio de idioma desde los siete destinos y lista móvil con movimiento reducido. Tras ajustar el margen del selector, se repitieron las 24 pruebas de idiomas y CV sin fallos.

Comprobaciones adicionales en Chrome en ambos idiomas. Al arrastrar la barra lateral hasta LAV coincidieron el mapa y la URL. En móvil emulado a 390 × 680 cada deslizamiento vertical y arrastre horizontal cambió una parada sin aumentar el historial. El selector quedó separado de los controles del recorrido a 320, 390, 820 y 1280 px y conservó LAV al cambiar de idioma.

Verificación en producción del 13 de diciembre de 2026. Tras el [despliegue de `add75e7`](https://github.com/LeoAstray/Portfolio-LAV/actions/runs/49155074693), los dos HTML, los estilos `portfolio.css` y `recorrido.css` y los módulos de arranque, recorrido e idioma coincidieron con el commit. En [español](https://leoastray.github.io/Portfolio-LAV/) e [inglés](https://leoastray.github.io/Portfolio-LAV/en.html) se probaron Av Pág, Re Pág, Inicio, Fin, Atrás, Adelante y el cambio de idioma desde LAV y Experiencia en Chrome, Firefox, WebKit y Edge. En Chrome también se arrastró la barra lateral hasta LAV en ambos idiomas.

### 4.3. Verificada en producción · Rendimiento móvil

Las dos páginas priorizan la fachada desde el HTML. Las cuatro fotografías tienen versiones AVIF de 1280 y 1600 px de ancho. En la prueba de la fachada a 1280 px, WebP a calidad 78 ocupó 173.464 bytes y el AVIF elegido, 63.282 bytes. Las texturas de hormigón y papel pasan de 215.630 a 107.298 bytes en conjunto. El visor conserva los JPEG originales y sus créditos. Los navegadores sin soporte AVIF siguen usando los JPEG.

A Falperra se prepara un segundo después de la carga de la portada o antes si empieza el recorrido. En Chrome a 390 y 1280 px se comparó la portada con la anterior y se comprobó el primer giro antes de ese segundo. La vuelta reutilizó las cuatro fotos. En ambos idiomas se abrió cada cartel por enlace directo y se recorrieron los cuatro originales del visor con teclado. Sin JavaScript se descargó solo la fachada entre las fotos del barrio.

Medianas ES / EN de Lighthouse 13.8.0 con Chrome 158. Se hicieron tres cargas sin ancla por idioma y perfil para cada versión en el mismo servidor HTTP local con gzip para HTML, CSS, JS y SVG. La auditoría inicial se hizo sobre GitHub Pages. Para comparar cambios se usan las dos columnas locales. Son datos de laboratorio.

| Métrica | Auditoría inicial | Local `add75e7` | Local 4.3 | Objetivo por idioma |
| --- | --- | --- | --- | --- |
| Rendimiento móvil | 87 / 92 | 82 / 81 | 98 / 98 | ≥ 95 |
| Rendimiento de escritorio | 100 / 100 | 99 / 99 | 100 / 100 | ≥ 98 |
| LCP móvil | 4,1 s / 3,3 s | 5,04 s / 5,11 s | 2,33 s / 2,33 s | ≤ 2,5 s |
| Transferencia móvil | 1,11 MiB aprox. | 1135 KiB / 1135 KiB | 459 KiB / 459 KiB | ≤ 800 KiB |
| CLS móvil | 0 / 0 | 0 / 0,002 | 0,002 / 0,002 | ≤ 0,05 |

En escritorio la transferencia quedó en 588 KiB por idioma. En móvil el tiempo total de bloqueo subió de 0 / 4 ms a 37 / 34 ms.

Pasaron las 100 pruebas de Playwright en Chrome, Firefox, WebKit y Edge. Se comprobó la selección de fondos en móvil, la apertura del original en el visor y la carga con movimiento reducido en los dos idiomas.

Verificación en GitHub Pages del 13 de diciembre de 2026. Los HTML en [español](https://leoastray.github.io/Portfolio-LAV/) e [inglés](https://leoastray.github.io/Portfolio-LAV/en.html) coincidieron con `5dcd46b`. En Chrome a 390 × 680 se comprobó el primer giro, la entrada directa a los tres carteles, las cuatro fotos originales del visor y la carga exclusiva de la fachada con movimiento reducido.

Medianas públicas de tres ejecuciones de Lighthouse por idioma y perfil. En móvil se obtuvo 100 / 100 de rendimiento, LCP de 1,83 / 1,69 s, transferencia de 460 / 460 KiB y CLS de 0 / 0. En escritorio se obtuvo 100 / 100 y LCP de 0,46 / 0,46 s. Se cumplieron todos los objetivos de laboratorio.

### 4.4. Pruebas automáticas verificadas en producción · Accesibilidad WCAG 2.2 AA

El nombre accesible del selector empieza por ES o EN. El foco de los botones de los diálogos tiene un contorno oscuro con separación clara. Al cambiar de foto con flechas el botón activo puede desplazarse hasta quedar visible. El visor usa la devolución de foco nativa del diálogo, como las fichas. Se ajustaron los carteles y los diálogos para texto grande y las cabeceras dejan de ser fijas cuando queda poco espacio.

Las [pruebas de accesibilidad](../tests/accesibilidad.spec.js) ejecutan axe-core en portada, recorrido, visor, mosaico, lista, las cuatro fichas y la página con movimiento reducido. Comprueban también la interacción por teclado con el selector y el mural, las cifras del gráfico, las flechas y la recuperación del foco.

El aviso de contraste del visor se produjo durante el fundido inicial. Se mide al terminar las animaciones finitas. Para los casos que axe deja sin determinar por el fondo se muestreó en Chrome el color bajo las letras visibles de la portada, los tres carteles, la galería y las fichas en ambos idiomas. La muestra no detectó problemas de contraste. Se conservan las anotaciones para revisar otros tamaños y estados.

En Firefox con fuente predeterminada de 32 px se comprobó el ancho de la página, el visor, la galería y la primera ficha a 320 y 390 px en los dos idiomas. En Chrome se verificó el bote sobre 40 controles y enlaces por idioma, incluido el regreso desde las fichas a la galería y el cursor nativo con movimiento reducido.

En Chrome se simuló el espacio disponible al 200 % y al 400 % de zoom con 640 × 400 y 320 × 200 píxeles CSS. El salto al contenido llevó a la acción principal y todos los diálogos permitieron cerrar con teclado sin desplazamiento horizontal. En Firefox con la fuente duplicada el selector quedó a la derecha del CV a 320, 390 y 1280 px.

La ejecución final de Playwright pasó las 116 pruebas en Chrome, Firefox, WebKit y Edge, sin infracciones detectadas por las reglas de axe ejecutadas. La primera ejecución completa detectó en Edge una pérdida de foco al pasar del visor al primer cartel. Tras retirar la segunda asignación de foco al cerrar, la secuencia rápida pasó cinco veces por idioma. En el árbol de accesibilidad se comprobaron el nombre del muro, las etiquetas y valores del gráfico y el ahorro diario.

Después del [despliegue de 827ee7b](https://github.com/LeoAstray/Portfolio-LAV/actions/runs/49161007766) se compararon los dos HTML, los cinco estilos y los dos módulos modificados con el commit. Pasaron 20 pruebas en producción entre Chrome, Firefox, WebKit y Edge. Se comprobó el teclado, el movimiento reducido, el foco, las vistas con axe y el cambio de idioma en ambos sentidos.

Leo revisó el zoom en producción y detectó que el subrayado de Proyectos casi tocaba el botón de la foto al 400 % y que el cartel de Portfolio LAV era más pequeño. En la segunda captura el selector de idioma también tapaba parte de «Ver todos». En local se igualaron las columnas, se separaron los controles del título y se reservó sitio para el selector en la vista estática de ambos idiomas.

Pasaron las 60 pruebas seleccionadas de teclado, movimiento reducido, accesibilidad y versiones compartidas. La nueva prueba compara los carteles y la posición de los controles a 956 × 474, 478 × 237 y 320 × 200 píxeles CSS. Tras medir el título y el botón en el mismo fotograma, pasó dos veces por idioma en Chrome, Firefox, WebKit y Edge.

Tras publicar [4875d06](https://github.com/LeoAstray/Portfolio-LAV/commit/4875d06), se compararon los dos HTML y la versión 9 de portfolio.css con el commit. Pasaron 32 comprobaciones en producción en Chrome, Firefox, WebKit y Edge, en ambos idiomas y con anchos de 320, 478, 640 y 956 píxeles CSS. Los tres carteles tienen las mismas dimensiones y el selector deja libre el enlace a la galería.

En Chrome de escritorio en Windows se revisaron las capturas de Proyectos en ambos idiomas con zoom nativo al 200 % y al 400 % sobre un área de 1280 × 800. El subrayado queda separado de los controles. La página, el visor y la galería no presentaron desplazamiento horizontal. Al cerrar ambos diálogos con Escape, el foco volvió al botón o enlace de origen.

Queda registrar la [prueba con lector de pantalla](continuidad.md#prueba-con-lector-de-pantalla) en producción. Las pruebas automáticas por sí solas no acreditan la conformidad WCAG 2.2 AA.

| Idioma | Fecha, sistema, lector, versión y navegador | Resultado e incidencias |
| --- | --- | --- |
| Español | Por confirmar | Pendiente |
| Inglés | Por confirmar | Pendiente |

### 4.5. Verificada en producción · SEO técnico e internacionalización

Las dos páginas incluyen el perfil profesional en el título y las mismas alternativas absolutas y recíprocas en `hreflang`. El [sitemap](../sitemap.xml) recoge las dos canónicas. El JSON-LD identifica cada página como `ProfilePage` y comparte la misma entidad `Person` con el nombre, el cargo localizado, el retrato y los perfiles públicos de Leo.

Se contrastaron los tipos y propiedades con el vocabulario de Schema.org. El perfil de [GitHub](https://github.com/LeoAstray) enlaza al mismo identificador que figura en el [perfil público de LinkedIn](https://es.linkedin.com/in/l-a-villanueva), cuyo nombre se comprobó en la versión indexada. Ambos enlaces están en `sameAs`.

Lighthouse 13.8.0 obtuvo 100 en SEO en las dos páginas locales, tanto en móvil como en escritorio, frente a los 91 de la auditoría inicial. Pasaron las 40 pruebas seleccionadas de SEO, recursos, destinos, cambio de idioma y CV en Chrome, Firefox, WebKit y Edge. Las [pruebas sin JavaScript](../tests/seo.spec.js) comprueban sitemap, canónicas, alternativas, títulos, perfil, Open Graph, Twitter y las imágenes de 1200 × 630 px.

Tras el [despliegue de 05850a5](https://github.com/LeoAstray/Portfolio-LAV/actions/runs/49161942404), las dos páginas y el [sitemap público](https://leoastray.github.io/Portfolio-LAV/sitemap.xml) coincidieron con el commit. Pasaron 12 pruebas sin JavaScript en Chrome, Firefox, WebKit y Edge, incluidas las tarjetas sociales y sus imágenes. Se contrastaron los dos JSON-LD publicados con Schema.org. Lighthouse SEO dio 100 en ambos idiomas y perfiles, móvil y escritorio.

### 4.6. Verificada en producción · Enlaces compartibles de proyectos

Las cuatro fichas tienen [enlaces localizados](continuidad.md#enlaces-a-fichas) y un botón para copiarlos. Si el navegador bloquea la copia, la URL queda seleccionada. Se conservan las anclas de las secciones y los carteles. Al recargar se recupera el origen de la ficha. En una visita directa, al cerrar se muestra el cartel o la entrada de la API de cine en el mosaico.

Pasaron las 168 pruebas en Chrome, Firefox, WebKit y Edge. Las 40 de [fichas](../tests/fichas.spec.js) cubren la apertura directa, la recarga, la copia con portapapeles simulado y su alternativa manual, Atrás, Adelante, Escape y la cruz. Se verificó el foco y la URL de regreso al cartel y a la galería en mosaico y lista, también con movimiento reducido.

En Chrome a 390 × 680 se probaron los ocho enlaces con y sin movimiento reducido, la correspondencia entre idiomas y la vuelta al mural. Se comprobó el bote sobre 44 controles y enlaces por idioma y el cursor nativo con movimiento reducido. Se verificaron los cuatro repositorios públicos, la participación de Leo y los destinos de la guía de Spring y del código de la API de cine.

Tras el [despliegue de 0f867bb](https://github.com/LeoAstray/Portfolio-LAV/actions/runs/49168056325), los dos HTML, los módulos y el estilo de las fichas coincidieron con el commit. Se comprobó la copia real por HTTPS en Chrome para los ocho enlaces. Pasaron 39 de las 40 pruebas públicas. En Edge se reprodujo una pérdida intermitente de foco al cerrar LAV inmediatamente después de recargar. La corrección y su prueba de regresión se incluyen en la 4.7.

Tras publicar `f5fffe5`, las ocho pruebas de enlaces directos y cierre inmediato de LAV pasaron en las dos páginas públicas con Edge y Firefox.

### 4.7. Verificada en producción · Integración continua y control de regresiones

El [flujo de GitHub Actions](../.github/workflows/portfolio.yml) ejecuta las pruebas de navegación, fichas, accesibilidad y SEO en Chrome, Firefox, WebKit y Edge. Se amplió la comprobación de referencias ARIA y recursos locales. Un trabajo separado comprueba el rendimiento y el SEO con Lighthouse. Las instrucciones para repetirlos están en la [guía de continuidad](continuidad.md#integración-continua).

Se reprodujo la pérdida de foco de la 4.6 en los dos idiomas cerrando LAV durante la carga. El cierre espera a que el cartel pueda recibir el foco y respeta cualquier cambio de foco del visitante. La prueba de cierre inmediato y la de referencias pasaron en los cuatro navegadores.

Validación local del 14 de diciembre de 2026. Se comprobó el flujo con actionlint 1.7.12. En una copia temporal se instalaron las dependencias con `npm ci` y se cambió únicamente la referencia de la foto de LAV en inglés a `foto-ausente`. Chrome pasó ES y falló EN con código 1. El informe identificó el cartel, el atributo y la figura que faltaba. Después se restauró el HTML.

Con el HTML restaurado y la corrección final de foco, pasaron las 176 pruebas en la copia limpia. Se comprobó el cierre inmediato 25 veces en Firefox. En Chrome se verificó el bote sobre 44 controles y enlaces por idioma, y el cursor nativo con movimiento reducido.

Medianas de tres cargas locales por idioma y perfil con Lighthouse 13.8.0. Rendimiento móvil de 97 / 98 en ES / EN y 100 / 100 en escritorio. LCP móvil de 2,41 / 2,33 s, transferencia de unos 460 KiB y CLS inferior a 0,002 en ambos idiomas. SEO de 100 en los cuatro casos.

El [despliegue de Pages](https://github.com/LeoAstray/Portfolio-LAV/actions/runs/49232616431) terminó correctamente. En la [primera ejecución de integración continua](https://github.com/LeoAstray/Portfolio-LAV/actions/runs/49232619559) pasaron Chrome, Firefox y Lighthouse. Hubo dos fallos.

- En Edge, la prueba inglesa con movimiento reducido esperaba volver a la sección inicial incluso al llegar a Spring Boot. Ahora verifica el ancla de cada cartel antes de abrir la ficha y al cerrarla, con enlaces directos en escritorio y desplazamiento en móvil.
- En WebKit, el botón de la galería perdía el foco al cerrar después de recargar. La galería y las fichas comparten la devolución de foco cuando la parada ya admite interacción. La nueva prueba reproduce el cierre inmediato de los dos diálogos en ambos idiomas.

Con estos cambios pasaron las 192 pruebas locales en los cuatro navegadores. En WebKit también pasaron 12 comprobaciones de cierre y recarga sobre las páginas públicas sustituyendo únicamente el módulo de fichas por la copia local en el navegador de prueba.

Tras el [despliegue de 5eaf513](https://github.com/LeoAstray/Portfolio-LAV/actions/runs/49316256713) pasaron los [cinco trabajos de GitHub Actions](https://github.com/LeoAstray/Portfolio-LAV/actions/runs/49316259383). Leo confirmó manualmente la recuperación del foco y el cierre rápido en español e inglés, en mosaico y lista, en un navegador. Las 32 pruebas automáticas de galería en producción pasaron en Chrome, Firefox, WebKit y Edge. Cubrieron el cierre inmediato, la vuelta al cartel tras recargar y el historial en ambas vistas e idiomas.

Tras el ajuste de zoom de 4875d06 pasaron los [cinco trabajos de GitHub Actions](https://github.com/LeoAstray/Portfolio-LAV/actions/runs/49372710501), incluidos los cuatro navegadores y Lighthouse.

El [punto de partida](#punto-de-partida) recoge el siguiente paso y el criterio de cierre de la fase.
