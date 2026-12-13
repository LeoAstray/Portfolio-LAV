(() => {
  const viewer = document.querySelector('.district-viewer');
  if (typeof viewer.showModal !== 'function') return;
  const buttons = [...viewer.querySelectorAll('.district-select button')];
  const shots = buttons.map(button => document.getElementById(button.getAttribute('aria-controls')));
  const status = viewer.querySelector('.district-status');
  let activeIndex = -1;

  function showPhoto(index) {
    if (activeIndex === index) return;
    // La primera apertura puede venir de cualquier cartel, no solo del mural.
    shots.forEach((shot, i) => {
      shot.hidden = i !== index;
      shot.classList.toggle('is-entering', i === index);
      buttons[i].setAttribute('aria-pressed', String(i === index));
    });
    const photo = shots[index];
    const image = photo.querySelector('img');
    // Carga solo las fotos que el visitante abre.
    if (!image.hasAttribute('src')) image.src = image.dataset.src;
    status.textContent = photo.querySelector('figcaption span').textContent;
    activeIndex = index;
  }

  document.querySelectorAll('.district-open').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => {
      // El diálogo devuelve el foco al cerrar. Un manejador de "close"
      // posterior podría quitárselo a quien ya haya pulsado otra tecla.
      button.focus({ preventScroll: true });
      const index = shots.findIndex(photo => photo.id === button.dataset.photo);
      showPhoto(index < 0 ? 0 : index);
      viewer.showModal();
    });
  });
  buttons.forEach((button, index) => button.addEventListener('click', () => showPhoto(index)));
  viewer.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key) || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    event.stopPropagation();
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    const index = (activeIndex + direction + shots.length) % shots.length;
    showPhoto(index);
    buttons[index].focus();
  });
})();
