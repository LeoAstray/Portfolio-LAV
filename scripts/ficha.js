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
    if (event.altKey || event.ctrlKey || event.metaKey || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const current = buttons.findIndex(button => button.matches('[aria-pressed="true"]'));
    const next = (current + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
    select(next);
    buttons[next].focus();
  });
  sheet.addEventListener('close', () => select(0));
}

// Sin diálogos o al abrir en otra pestaña se conserva el destino original.
for (const link of document.querySelectorAll('[data-sheet]')) {
  const sheet = document.getElementById(link.dataset.sheet);
  if (!sheet?.showModal) continue;
  link.setAttribute('aria-haspopup', 'dialog');
  link.setAttribute('aria-controls', sheet.id);
  const hint = link.querySelector('.sheet-hint');
  if (hint) hint.hidden = false;
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
    event.preventDefault();
    // showModal devuelve el foco al elemento activo, también si se abrió desde la galería.
    link.focus({ preventScroll: true });
    sheet.showModal();
    sheet.scrollTop = 0;
  });
}

const archive = document.querySelector('.project-archive');
const modes = archive.querySelectorAll('[data-layout]');
modes.forEach(mode => mode.addEventListener('click', () => {
  archive.dataset.view = mode.dataset.layout;
  modes.forEach(button => button.setAttribute('aria-pressed', String(button === mode)));
  archive.scrollTop = 0;
}));

// Volver al mural es la única acción que sale explícitamente del recorrido de fichas.
document.querySelector('.sheet-demo[href^="#"]').addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.currentTarget.closest('dialog').close();
  if (archive.open) archive.close();
});
