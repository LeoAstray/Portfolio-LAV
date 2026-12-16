# Mantenimiento del portfolio

- Al empezar en otro equipo o conversación, lee la [guía de continuidad](docs/continuidad.md) y la [hoja de ruta](docs/hoja-de-ruta.md). Comprueba la rama y los cambios locales con `git status -sb` antes de editar. Respeta las modificaciones previas.
- Antes de empezar o retomar una fase, revisa el punto de partida y los criterios de la entrega en la hoja de ruta. En cuanto se acuerde o cambie un plan, registra allí el objetivo, las decisiones y sus motivos, el orden de las tareas y cómo comprobar que están terminadas. Distingue las propuestas de los acuerdos.
- Antes de pausar o entregar trabajo, incluso a mitad de una fase, actualiza el punto de partida y la entrega afectada. Anota qué se hizo, qué se probó en local o en producción, los resultados, los bloqueos y el siguiente paso concreto. Identifica qué depende de Leo. Mantén pendientes las pruebas sin confirmar.
- Registra aquí las políticas de trabajo. Guarda en la guía de continuidad los procedimientos, herramientas y pasos para repetir las comprobaciones. Enlázalos desde la hoja de ruta para poder retomar el trabajo sin el historial del chat ni archivos temporales.
- Solo Leo, el socio principal, realiza los commits. Nunca hagas un commit en su nombre. Al entregar cambios, propón siempre un título y una descripción para el commit.

## Identidad y contenido

- Mantén la voz de Leo en primera persona, natural y concreta. Conserva la estética de la Coruña urbana, el grafiti LAV en blanco y negro, la textura de los carteles, los acentos naranjas y el retrato circular en color.
- Conserva la autoría de Leo. No añadas firmas, créditos de herramientas ni coautores automáticos. Mantén las atribuciones y licencias de los recursos de terceros.
- Mantén el sonido desactivado hasta que el visitante lo active. Conserva la alternativa sin animaciones y el avance de una parada por gesto, sin acelerar los enlaces del menú.

## Proyectos e idiomas

- En las fichas de proyectos, comprueba la autoría y los destinos disponibles. Distingue el código de la demo y verifica que al cerrar se recuperan el cartel, el foco y la URL en ambos idiomas.
- Al incorporar un proyecto público, actualiza el mosaico y la lista desde el mismo marcado en cada idioma. Los destacados deben abrir la misma ficha desde el cartel y desde la galería. Comprueba que sus repositorios siguen siendo públicos y evita incluir el repositorio de perfil.
- Prueba el bote sobre los controles y enlaces de cada diálogo, también al abrir una ficha desde la galería y volver a ella. Conserva el cursor nativo con movimiento reducido.

- Aplica en `index.html` (español) y `en.html` (inglés) cualquier cambio que afecte al contenido, la estructura o las interacciones comunes del sitio.
- Traduce también los mensajes dinámicos, los textos alternativos y los nombres accesibles. Mantén en ambas páginas las mismas rutas y versiones de los estilos y scripts compartidos.
- Localiza las anclas que aparecen en la URL de cada idioma. Comprueba los enlaces directos a las secciones y deja que el JavaScript compartido lea sus destinos del HTML.
- Si cambias la cabecera, comprueba en ambos idiomas que el desplegable queda a la derecha del botón del CV en móvil y escritorio. Revisa que la cabecera y el pie indiquen el idioma del PDF y enlacen a su descarga correspondiente.
- Antes de dar por terminado un cambio publicado, abre las dos URL públicas y verifica el resultado en ambas. Si afecta al selector, cambia de idioma en los dos sentidos.

## Desarrollo y revisión

- Sirve la raíz del proyecto por HTTP para comprobar los módulos y el audio. Si tienes Python, ejecuta `python -m http.server 8000` y abre `http://localhost:8000/`.
- Los estilos compartidos están en `styles/`, los módulos en `scripts/` y las imágenes, fuentes, sonidos y CV en `assets/`.
- Al publicar archivos con versión en la URL, actualiza el parámetro `?v=` de las referencias afectadas hasta llegar a las dos páginas. Si varios módulos importan el mismo archivo, usa la misma URL para no inicializarlo dos veces.
- El orden de los artículos de `.project-grid` define las paradas. En ambos HTML, asigna a cada cartel un `id` único, un nombre corto en `data-stop` y el identificador de una figura del visor en `data-photo`. Para centrarlo o colocarlo a la derecha usa `data-side="center"` o `data-side="right"`. Por defecto queda a la izquierda.
- La primera parada usa el ancla local de la sección de proyectos. Las demás usan el `id` del cartel. No dupliques las paradas en el mapa ni en los estilos. Al cambiar el recorrido, comprueba los enlaces directos, el orden, la foto, el avance, la vuelta y la salida hacia la experiencia.
- Incluye en el visor solo las fotos que se usan como fondos de la portada o del recorrido. Identifica al autor y enlaza la fuente y la licencia en ambos idiomas.
- Cuando un cambio afecte al recorrido, al mural o a la galería, verifica la interacción correspondiente con teclado, en una pantalla pequeña y con la preferencia de movimiento reducido.
- GitHub Pages publica la raíz de la rama `main`.
- Al modificar la vista previa para compartir, revisa en ambos HTML la URL canónica y los metadatos de Open Graph y Twitter. Usa enlaces absolutos a las imágenes de cada idioma. Verifica las dimensiones, el texto alternativo y los créditos de la foto de fondo.
