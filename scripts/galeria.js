(() => {
  const viewer = document.querySelector('.district-viewer');
  if (typeof viewer.showModal !== 'function') return;
  const shots = [...viewer.querySelectorAll('.district-photo')];
  const buttons = [...viewer.querySelectorAll('.district-select button')];
  const status = viewer.querySelector('.district-status');
  let activeIndex = -1;
  let previousFocus;

  function showPhoto(index) {
    if (activeIndex === index) return;
    if (activeIndex !== -1) {
      shots[activeIndex].hidden = true;
      shots[activeIndex].classList.remove('is-entering');
      buttons[activeIndex].setAttribute('aria-pressed', 'false');
    }
    const photo = shots[index];
    const image = photo.querySelector('img');
    // Carga solo las fotos que el visitante abre.
    if (!image.hasAttribute('src')) image.src = image.dataset.src;
    photo.hidden = false;
    photo.classList.add('is-entering');
    buttons[index].setAttribute('aria-pressed', 'true');
    status.textContent = photo.querySelector('figcaption span').textContent;
    activeIndex = index;
  }

  document.querySelectorAll('.district-open').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => {
      previousFocus = button;
      showPhoto(Number(button.dataset.photo));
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
    buttons[index].focus({ preventScroll: true });
  });
  viewer.addEventListener('close', () => previousFocus?.focus({ preventScroll: true }));
})();
