# Mantenimiento del portfolio

- Antes de empezar o retomar una fase, lee la [hoja de ruta](docs/hoja-de-ruta.md). Revisa los criterios de la entrega y actualiza su estado al terminar.
- Registra en este archivo las políticas de mantenimiento y revisión. Reserva la hoja de ruta para avances, tareas pendientes y pruebas de cada entrega.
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
- Si cambias el orden o la cantidad de proyectos, actualiza las paradas, los enlaces del mapa y sus destinos en `scripts/recorrido.js`.
- Incluye en el visor solo las fotos que se usan como fondos de la portada o del recorrido. Identifica al autor y enlaza la fuente y la licencia en ambos idiomas.
- Cuando un cambio afecte al recorrido, al mural o a la galería, verifica la interacción correspondiente con teclado, en una pantalla pequeña y con la preferencia de movimiento reducido.
- GitHub Pages publica la raíz de la rama `main`.
