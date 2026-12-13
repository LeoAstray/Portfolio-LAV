# Hoja de ruta del portfolio

El objetivo es que quien visite el sitio pueda identificar el perfil de Leo, consultar un proyecto, compartirlo y contactar desde cualquier dispositivo.

## Punto de partida

Las fases 1, 2 y 3 están completas. La fase 4 está en curso. La [guía de continuidad](continuidad.md) explica cómo abrir el sitio, dónde está cada función y cómo ejecutar las pruebas automáticas. Las comprobaciones manuales de cada entrega se conservan para futuras revisiones.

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

Siguiente paso al modificar la web. Repetir las [pruebas automáticas](continuidad.md#pruebas-automáticas-de-navegación-e-idiomas) y las comprobaciones manuales de las interacciones afectadas. No quedan tareas pendientes en la fase 3.

## 4. En curso · Calidad, compatibilidad y posicionamiento profesional

El objetivo es que cualquier visitante pueda consultar, compartir y valorar mi trabajo desde los principales navegadores, conservando el mural, los carteles y la identidad de A Coruña.

### 4.1. Verificada en producción · Compatibilidad del recorrido

La auditoría de `0b4438b` pasó 46 de 52 pruebas. En Firefox, Enter dejaba el foco fuera de Nodo Norte y el enlace directo a `#lav` mostraba Spring Boot. El recorrido ahora reconoce la activación con teclado aunque Firefox envíe `detail=1` y alinea el enlace inicial al trasladar el identificador del cartel a su parada. Se mantienen los tiempos del menú y se respeta la restauración del historial.

Verificación local del 13 de diciembre de 2026. Pasaron 52 de 52 pruebas con `npm test`, 13 en cada navegador (Chrome, Firefox, WebKit y Edge). Se comprobó en ambos idiomas el foco de ida y vuelta a 1280 y 390 px, la URL, el mapa y el cartel. Las pruebas ahora comprueban también la alineación de las paradas y la salida con flecha derecha hacia Experiencia. Se amplió la cola del servidor local de pruebas tras reproducir rechazos de conexión al cargar módulos en paralelo.

Comprobación adicional a 390 × 680 en los cuatro navegadores y ambos idiomas. Abrir cada cartel por enlace directo, tocar el botón de la foto, verificar la imagen del visor, cerrar con Escape y comprobar la lista con movimiento reducido al entrar por `#lav`.

Verificación en producción del 13 de diciembre de 2026. Tras el [despliegue de `a53e725`](https://github.com/LeoAstray/Portfolio-LAV/actions/runs/49153082727), los dos HTML, `portfolio.js?v=11` y `recorrido.js?v=8` coincidieron con el commit. En [español](https://leoastray.github.io/Portfolio-LAV/) e [inglés](https://leoastray.github.io/Portfolio-LAV/en.html) se comprobó en Chrome, Firefox, WebKit y Edge la entrada con Enter, el foco y la ida y vuelta con flechas. Al abrir `#lav` directamente, el cartel y el paso activo correspondían a LAV y el visor cargó la foto del local pintado.

### 4.2. Verificada en local · Navegación y persistencia de la posición

La URL se actualiza al terminar el desplazamiento nativo sin añadir entradas al historial. En la auditoría, Av Pág mostraba LAV y Fin llegaba al contacto sin actualizar el ancla del primer cartel. El selector permanece accesible al bajar y conserva la sección o el cartel en ambos sentidos. Cada HTML indica las anclas del otro idioma. Al iniciar el recorrido se realinean también las secciones posteriores para que Firefox no salte de Experiencia o Formación al pie.

Verificación local del 13 de diciembre de 2026. Pasaron 92 de 92 pruebas, 23 por navegador en Chrome, Firefox, WebKit y Edge. Se añadieron Av Pág, Re Pág, Inicio, Fin, reapertura de la URL, Atrás y Adelante, ráfagas de rueda, cambio de idioma desde los siete destinos y lista móvil con movimiento reducido. Tras ajustar el margen del selector, se repitieron las 24 pruebas de idiomas y CV sin fallos.

Comprobaciones adicionales en Chrome en ambos idiomas. Al arrastrar la barra lateral hasta LAV coincidieron el mapa y la URL. En móvil emulado a 390 × 680 cada deslizamiento vertical y arrastre horizontal cambió una parada sin aumentar el historial. El selector quedó separado de los controles del recorrido a 320, 390, 820 y 1280 px y conservó LAV al cambiar de idioma.

Siguiente paso tras publicar. Abrir las dos páginas públicas, comprobar Av Pág, Fin y la barra lateral, cambiar de idioma en ambos sentidos desde un cartel y una sección y revisar Atrás y Adelante. Después, iniciar la entrega 4.3.

### 4.3. Pendiente · Rendimiento móvil

Priorizar la fachada desde el HTML, revisar cuándo se carga A Falperra y comparar tamaños adaptables, WebP y AVIF para los fondos. Evaluar las texturas de papel y hormigón. Conservar originales, créditos y calidad visual. Revisar la primera visita, la vuelta, los enlaces directos, el visor y el movimiento reducido.

Repetir Lighthouse en ambas URL en condiciones comparables y registrar medianas de al menos tres ejecuciones por perfil. La referencia inicial es de laboratorio, sin datos de usuarios reales.

| Métrica | Auditoría ES / EN | Objetivo por idioma |
| --- | --- | --- |
| Rendimiento móvil | 87 / 92 | ≥ 95 |
| Rendimiento de escritorio | 100 / 100 | ≥ 98 |
| LCP móvil | 4,1 s / 3,3 s | ≤ 2,5 s |
| Transferencia inicial | 1,11 MiB aprox. | ≤ 800 KiB |
| CLS móvil | 0 / 0 | ≤ 0,05 |

### 4.4. Pendiente · Accesibilidad y revisión WCAG 2.2 AA

Incluir ES y EN en el nombre accesible del selector y revisar la visibilidad y recuperación del foco. Integrar axe-core en las pruebas de portada, recorrido, galería, visor y fichas. Resolver o justificar cada aviso.

Documentar las comprobaciones manuales con teclado, ampliación de texto, zoom y lectores de pantalla, incluidos los gráficos y controles interactivos. Verificar las funciones esenciales sin ratón y con movimiento reducido.

### 4.5. Pendiente · SEO técnico e internacionalización

Usar URL absolutas y recíprocas en `hreflang`, localizar los títulos con el perfil profesional, añadir un sitemap y validar datos estructurados de `Person` y `ProfilePage` con información verificable. Revisar los perfiles públicos antes de incluirlos en `sameAs`.

Objetivo de Lighthouse SEO de 100 en ambos idiomas, frente a 91 en la auditoría. Comprobar sin JavaScript las canónicas, las alternativas y los metadatos. Verificar las tarjetas sociales después de publicar.

### 4.6. Pendiente · Enlaces compartibles de proyectos

Permitir abrir, copiar y recargar enlaces localizados a cada ficha, incluida la API de cine. Conservar las anclas existentes y distinguir el acceso directo, el cartel y la galería.

Comprobar Atrás, Adelante, Escape y cierre con la cruz. Recuperar el contexto, el foco y la URL de origen en ambos idiomas, con la galería en mosaico y lista.

### 4.7. Pendiente · Integración continua y control de regresiones

Configurar GitHub Actions para ejecutar las pruebas de navegación y accesibilidad y revisar recursos, metadatos, referencias internas y rendimiento en cada actualización configurada. Identificar navegador, idioma, elemento y resultado esperado en los fallos.

Documentar en la guía cómo repetir las comprobaciones desde otro equipo. Verificar una ejecución correcta y un fallo controlado. Mantener la web estática sin depender de Node.js para visitarla y sin automatizar commits ni decisiones de publicación.
