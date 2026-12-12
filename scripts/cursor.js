const motion = matchMedia('(prefers-reduced-motion: reduce)');
const pointer = document.querySelector('.street-pointer');
const hero = document.querySelector('.hero');
const wallLight = hero.querySelector('.wall-light');
const finePointer = matchMedia('(any-pointer: fine)');
let hoveredPoster;

// Los diálogos se pintan por encima del body, incluso con un z-index alto.
// Conservamos un único bote y lo movemos con la pila de ventanas abiertas.
const layers = new Set();
const watchDialogs = new MutationObserver(changes => {
  for (const { target } of changes) {
    layers.delete(target);
    if (target.open) layers.add(target);
  }
  const top = [...layers].at(-1) || document.body;
  if (pointer.parentElement !== top) top.append(pointer);
});
document.querySelectorAll('dialog').forEach(dialog => {
  watchDialogs.observe(dialog, { attributeFilter: ['open'] });
});

function resetPoster() {
  if (!hoveredPoster) return;
  hoveredPoster.style.removeProperty('--print-x');
  hoveredPoster.style.removeProperty('--print-y');
  hoveredPoster = undefined;
}

function hidePointer() {
  document.body.classList.remove('has-street-pointer');
  pointer.classList.remove('is-down', 'is-on-wall', 'is-spraying-nav');
  wallLight.classList.remove('is-tracking');
  resetPoster();
}

window.addEventListener('pointermove', ({ target, clientX, clientY, pointerType }) => {
  if (motion.matches || !finePointer.matches || pointerType === 'touch') {
    hidePointer();
    return;
  }

  pointer.style.transform = `translate3d(${clientX}px, ${clientY}px, 0)`;
  document.body.classList.add('has-street-pointer');
  pointer.classList.toggle('is-link', Boolean(target.closest('a, button')));
  pointer.classList.toggle('is-on-wall', Boolean(target.closest('.paint-surface')));
  pointer.classList.toggle('is-spraying-nav', Boolean(target.closest('.topbar nav a')));

  // La luz y el relieve usan coordenadas relativas a cada superficie.
  const poster = target.closest('.project-poster');
  if (poster !== hoveredPoster) {
    resetPoster();
    hoveredPoster = poster;
  }
  if (poster) {
    const { left, top, width, height } = poster.getBoundingClientRect();
    poster.style.setProperty('--print-x', `${((clientX - left) / width - .5) * 14}px`);
    poster.style.setProperty('--print-y', `${((clientY - top) / height - .5) * 12}px`);
  }

  const onWall = hero.contains(target);
  wallLight.classList.toggle('is-tracking', onWall);
  if (onWall) {
    const { left, top } = hero.getBoundingClientRect();
    wallLight.style.setProperty('--wall-x', `${clientX - left}px`);
    wallLight.style.setProperty('--wall-y', `${clientY - top}px`);
  }
}, { passive: true });

window.addEventListener('pointerdown', () => pointer.classList.add('is-down'), { passive: true });
window.addEventListener('pointerup', () => pointer.classList.remove('is-down'), { passive: true });
window.addEventListener('pointercancel', hidePointer);
window.addEventListener('pointerout', ({ relatedTarget }) => { if (!relatedTarget) hidePointer(); });
window.addEventListener('blur', hidePointer);
window.addEventListener('scroll', () => {
  pointer.classList.remove('is-link', 'is-spraying-nav');
  wallLight.classList.remove('is-tracking');
  resetPoster();
}, { passive: true });
document.addEventListener('keydown', ({ key }) => { if (key === 'Tab') hidePointer(); });
motion.addEventListener('change', hidePointer);
finePointer.addEventListener('change', hidePointer);
