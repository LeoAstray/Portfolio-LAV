const picker = document.querySelector('.language-picker');
const language = document.documentElement.lang;
// Leer los id antes de que el recorrido los traslade a las paradas.
const translations = new Map([...document.querySelectorAll('[data-alt-id]')]
  .map(element => [element.id, element.dataset.altId]));

// El selector sigue disponible sin tener que volver al mural para usarlo.
const header = picker.closest('.topbar');
const positionPicker = () => picker.classList.toggle('is-pinned', scrollY >= header.offsetHeight);
window.addEventListener('scroll', positionPicker, { passive: true });
window.addEventListener('resize', positionPicker);
positionPicker();

export function updateLinks() {
  const id = location.hash.slice(1);
  const alternate = translations.get(id) || id;
  for (const link of picker.querySelectorAll('a[hreflang]')) {
    link.hash = link.hreflang === language ? id : alternate;
  }
}
window.addEventListener('hashchange', updateLinks);
updateLinks();

document.addEventListener('pointerdown', event => {
  if (picker.open && !picker.contains(event.target)) picker.open = false;
});

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !picker.open) return;
  picker.open = false;
  picker.querySelector('summary').focus();
});

// Conserva los enlaces ingleses que ya se habían compartido con anclas en español.
if (language === 'en') {
  const aliases = new Map([...translations].map(([en, es]) => [es, en]));

  function redirectOldAnchor() {
    const id = aliases.get(location.hash.slice(1));
    if (!id) return;
    history.replaceState(history.state, '', '#' + id);
    updateLinks();
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
  }

  window.addEventListener('hashchange', redirectOldAnchor);
  redirectOldAnchor();
}
