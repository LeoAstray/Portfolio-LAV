# Hoja de ruta del portfolio

El objetivo es que quien visite el sitio pueda identificar el perfil de Leo, consultar un proyecto, compartirlo y contactar desde cualquier dispositivo.

## Punto de partida

Las fases 1, 2 y 3 están completas. La [guía de continuidad](continuidad.md) explica cómo abrir el sitio, dónde está cada función y cómo ejecutar las pruebas automáticas. Las comprobaciones manuales de cada entrega se conservan para futuras revisiones.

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
