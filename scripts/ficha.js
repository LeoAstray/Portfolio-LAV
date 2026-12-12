// Sin soporte para diálogos, el cartel conserva el enlace directo al código.
for (const link of document.querySelectorAll('[data-sheet]')) {
  const sheet = document.getElementById(link.dataset.sheet);
  if (!sheet?.showModal) continue;

  const buttons = [...sheet.querySelectorAll('.district-select button')];
  const images = sheet.querySelectorAll('.sheet-prints img');
  function select(index) {
    buttons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === index));
      images[i].hidden = i !== index;
    });
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => select(i)));

  link.setAttribute('aria-haspopup', 'dialog');
  link.setAttribute('aria-controls', sheet.id);
  link.querySelector('.sheet-hint').hidden = false;
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
    event.preventDefault();
    select(0);
    sheet.showModal();
    sheet.scrollTop = 0;
  });
  sheet.addEventListener('close', () => link.focus({ preventScroll: true }));
}
