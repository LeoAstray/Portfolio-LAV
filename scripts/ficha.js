import { updateLinks } from './idioma.js?v=3';

// Las fichas se comparten entre los carteles y la galería.
for (const sheet of document.querySelectorAll('.project-sheet')) {
  const buttons = [...sheet.querySelectorAll('.district-select button')];
  const panels = sheet.querySelectorAll('.sheet-prints img, .api-case');
  function select(index) {
    buttons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === index));
      panels[i].hidden = i !== index;
    });
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => select(i)));
  sheet.addEventListener('keydown', event => {
    if (event.target.matches('input')) return;
    if (event.altKey || event.ctrlKey || event.metaKey || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const current = buttons.findIndex(button => button.matches('[aria-pressed="true"]'));
    const next = (current + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
    select(next);
    buttons[next].focus();
  });
  sheet.addEventListener('cancel', dismiss);
  sheet.querySelector('form[method="dialog"]').addEventListener('submit', dismiss);

  const share = document.querySelector('#sheet-share').content.cloneNode(true);
  const copy = share.querySelector('button');
  const status = share.querySelector('[role="status"]');
  const field = share.querySelector('input');
  sheet.querySelector('.sheet-story').append(share);
  copy.addEventListener('click', async () => {
    const url = location.href;
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = copy.dataset.copied;
      field.hidden = true;
    } catch {
      field.value = url;
      field.hidden = false;
      field.focus();
      field.select();
      status.textContent = field.getAttribute('aria-label');
    }
  });
  sheet.addEventListener('close', () => {
    select(0);
    field.hidden = true;
    status.textContent = '';
  });
}

const archive = document.querySelector('.project-archive');
const archiveLink = document.querySelector('.archive-open');
const posters = [...document.querySelectorAll('.project-link')];
const modes = archive.querySelectorAll('[data-layout]');
let active;

// Una galería reconstruida al recargar no siempre tiene un foco previo.
function dismissArchive(event) {
  event.preventDefault();
  closeDialog(archive, archiveLink);
}
archive.addEventListener('cancel', dismissArchive);
archive.querySelector('form[method="dialog"]').addEventListener('submit', dismissArchive);

function setView(view) {
  archive.dataset.view = view;
  modes.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.layout === view)));
  archive.scrollTop = 0;
}
modes.forEach(mode => mode.addEventListener('click', () => setView(mode.dataset.layout)));

function show(dialog, link) {
  link.focus({ preventScroll: true });
  dialog.showModal();
  dialog.scrollTop = 0;
}

// Sin historial local, los destacados vuelven a su cartel y el resto al mosaico.
function directOrigin(sheet) {
  const index = posters.findIndex(link => link.dataset.sheet === sheet.id);
  const position = Math.max(0, index);
  const stop = document.querySelectorAll('.walk-stop:not([hidden])')[position]
    || (position ? posters[position].closest('article') : document.querySelector('.projects'));
  return { hash: '#' + stop.id, view: index < 0 ? 'grid' : null };
}

function openSheet(sheet, origin) {
  const link = origin.view
    ? archive.querySelector(`[data-sheet="${sheet.id}"]`)
    : posters.find(item => item.dataset.sheet === sheet.id);
  if (origin.view && !archive.open) {
    show(archive, archiveLink);
    setView(origin.view);
    if (origin.top != null) archive.scrollTop = origin.top;
    else link.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }
  active = { sheet, origin, link };
  show(sheet, link);
}

function closeSheet() {
  const { sheet, link } = active;
  active = null;
  closeDialog(sheet, link);
}

function closeDialog(dialog, link) {
  dialog.close();
  // El salto inicial al fragmento puede ocurrir después de DOMContentLoaded.
  // Al recargar, deja que el recorrido active el cartel antes de enfocarlo.
  const restoreFocus = () => requestAnimationFrame(() => {
    // Firefox puede conservar brevemente el foco en el botón de la ficha cerrada.
    const focused = document.activeElement;
    if (!active && !dialog.open && (focused === document.body || focused.closest('dialog:not([open])'))) {
      link.focus({ preventScroll: true });
    }
  });
  if (document.readyState !== 'complete') {
    window.addEventListener('pageshow', restoreFocus, { once: true });
  } else if (link.closest('[inert]')) {
    restoreFocus();
  } else {
    link.focus({ preventScroll: true });
  }
}

// Solo se retrocede si la apertura creó una entrada en esta pestaña.
function dismiss(event) {
  event.preventDefault();
  if (active.origin.pushed) {
    history.back();
  } else {
    history.replaceState(null, '', active.origin.hash);
    updateLinks();
    closeSheet();
  }
}

function syncSheet() {
  const sheet = document.getElementById(location.hash.slice(1));
  if (active && active.sheet === sheet) return;
  if (active) {
    const { origin } = active;
    closeSheet();
    if (location.hash === origin.hash) return;
  }
  if (!sheet?.matches('.project-sheet') || !sheet.showModal) {
    if (archive.open) archive.close();
    return;
  }
  const saved = history.state?.project;
  const origin = saved?.id === sheet.id ? saved : directOrigin(sheet);
  if (archive.open && !origin.view) archive.close();
  if (origin.y != null) window.scrollTo({ top: origin.y, behavior: 'instant' });
  else document.getElementById(origin.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
  openSheet(sheet, origin);
}

// Ctrl/Cmd y las pestañas nuevas mantienen el destino de código o demo del HTML.
for (const link of document.querySelectorAll('[data-sheet]')) {
  const dialog = document.getElementById(link.dataset.sheet);
  if (!dialog?.showModal) continue;
  link.setAttribute('aria-haspopup', 'dialog');
  link.setAttribute('aria-controls', dialog.id);
  const hint = link.querySelector('.sheet-hint');
  if (hint) hint.hidden = false;
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
    event.preventDefault();
    if (dialog === archive) {
      show(archive, link);
      return;
    }
    const project = {
      id: dialog.id, pushed: true, hash: location.hash, y: scrollY,
      view: archive.open ? archive.dataset.view : null, top: archive.scrollTop,
    };
    history.pushState({ project }, '', '#' + dialog.id);
    updateLinks();
    openSheet(dialog, project);
  });
}

// El navegador puede reenfocar el fragmento después de popstate.
// Espera a que termine el salto antes de devolver el foco al origen.
window.addEventListener('hashchange', syncSheet);
window.addEventListener('pageshow', () => {
  if (active && document.activeElement === active.sheet) {
    active.sheet.querySelector('.district-close').focus({ preventScroll: true });
  }
});
syncSheet();

// La demo de LAV sale de ambos diálogos antes de que el recorrido vaya al mural.
document.querySelector('.sheet-demo[href^="#"]').addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  closeSheet();
  if (archive.open) archive.close();
});
