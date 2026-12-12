# Hoja de ruta del portfolio

El objetivo es que quien visite el sitio pueda identificar el perfil de Leo, consultar un proyecto, compartirlo y contactar desde cualquier dispositivo.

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

## 2. En curso · Proyectos y perfil profesional

Primera entrega para revisión en [español](https://leoastray.github.io/Portfolio-LAV/#proyectos) e [inglés](https://leoastray.github.io/Portfolio-LAV/en.html#projects). La ficha de Nodo Norte muestra la portada, el alta de socio y los errores de validación. El [repositorio](https://github.com/LeoAstray/Nodo-Norte-Bootstrap) permite consultar el código. No hay una demo pública confirmada.

Pendiente tras revisar la ficha

- Decidir si se aplica el mismo formato a los otros carteles.
- Dar visibilidad al trabajo de automatización en Led-Atomant. El dato de cinco horas a treinta minutos diarios corresponde a la gestión de etiquetas y albaranes.
- Seleccionar un proyecto de Java o automatización con código o demostración pública. Vincular las tecnologías que se mencionen a ejemplos concretos.

Prueba de la ficha en móvil y escritorio. Abre el cartel, alterna las capturas y comprueba el enlace al código. Cierra con Escape y con la cruz en pruebas separadas. El foco debe volver a Nodo Norte sin cambiar de parada. Repite con movimiento reducido.

## 3. Siguientes mejoras propuestas

| Prioridad | Trabajo | Cómo comprobarlo |
| --- | --- | --- |
| Alta | Ajustar cabecera, acciones y mural en móviles pequeños y tabletas verticales | Revisar a 320, 390 y 820 px en ambos idiomas. Comprobar que los controles son legibles y alcanzables. |
| Alta | Centralizar la configuración de paradas antes de añadir otro proyecto | Probar un cuarto cartel localmente y comprobar orden, foto, enlace y navegación inversa. |
| Media | Reducir el peso inicial de las fotos | Comparar los bytes descargados en una visita sin caché y comprobar que el primer giro tiene fondo. Las cuatro fotos actuales suman unos 1,51 MB. |
| Media | Preparar la vista previa al compartir el portfolio | Verificar título, descripción, URL e imagen de cada idioma. |
| Media | Automatizar las pruebas de navegación y la comparación entre idiomas | Detectar anclas sin destino, CV intercambiados y diferencias entre la parada visible y la URL. |
