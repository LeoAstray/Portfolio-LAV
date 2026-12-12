const picker = document.querySelector('.language-picker');

document.addEventListener('pointerdown', event => {
  if (picker.open && !picker.contains(event.target)) picker.open = false;
});

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !picker.open) return;
  picker.open = false;
  picker.querySelector('summary').focus();
});

// Conserva los enlaces ingleses que ya se habían compartido con anclas en español.
if (document.documentElement.lang === 'en') {
  const aliases = new Map(Object.entries({
    "inicio": "home",
    "contenido": "content",
    "nombre": "name",
    "proyectos": "projects",
    "titulo-proyectos": "projects-title",
    "trayectoria": "experience",
    "titulo-experiencia": "experience-title",
    "formacion": "education",
    "titulo-formacion": "education-title",
    "contacto": "contact",
    "fotos-del-barrio": "neighbourhood-photos"
  }));

  function redirectOldAnchor() {
    const id = aliases.get(location.hash.slice(1));
    if (!id) return;
    history.replaceState(history.state, '', '#' + id);
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
  }

  window.addEventListener('hashchange', redirectOldAnchor);
  redirectOldAnchor();
}
