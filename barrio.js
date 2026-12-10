// El desplazamiento del documento es la única línea de tiempo. No se captura la rueda.
(() => {
  const walk = document.querySelector('.walk');
  const view = walk.querySelector('.walk-view');
  const tunnel = walk.querySelector('.tunnel');
  const camera = tunnel.querySelector('.camera');
  const wall = walk.querySelector('.hero');
  const start = walk.querySelector('.walk-start');
  const projects = walk.querySelector('.projects');
  const posters = [...projects.querySelectorAll('.project')];
  const stops = [...walk.querySelectorAll('.walk-stop')];
  const nav = walk.querySelector('.walk-nav');
  const previous = nav.querySelector('.walk-prev');
  const next = nav.querySelector('.walk-next');
  const map = [...nav.querySelectorAll('.walk-map a')];
  const header = document.querySelector('.topbar');
  const enabled = matchMedia('(min-height: 39rem) and (prefers-reduced-motion: no-preference)');
  if (!CSS.supports('transform-style', 'preserve-3d') || !CSS.supports('height', '100svh') || !CSS.supports('overflow', 'clip') ||
      !('inert' in HTMLElement.prototype) || !window.ResizeObserver) return;

  const clamp = t => Math.max(0, Math.min(t, 1));
  const ease = t => t * t * (3 - 2 * t);
  const between = (value, from, to) => ease(clamp((value - from) / (to - from)));
  const ids = ['proyectos', 'spring-boot'];
  const anchors = [projects, posters[1]];
  let width, height, step, pin, top, activeStop, drag, frame;
  let lookX = 0, lookY = 0, targetX = 0, targetY = 0;
  let running = false;
  let blockClick = false;

  function setStop(index) {
    if (activeStop === index) return;
    activeStop = index;
    if (index) stopWallPainting?.();
    wall.inert = index !== 0;
    projects.inert = nav.inert = index === 0;
    posters.forEach((poster, i) => { poster.inert = index !== i + 1; });
    map.forEach((link, i) => {
      if (index === i) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    });
    previous.href = index === 2 ? '#proyectos' : '#inicio';
    previous.setAttribute('aria-label', index === 2 ? 'Ver Nodo Norte' : 'Volver al mural');
    next.href = index === 2 ? '#trayectoria' : '#spring-boot';
    next.setAttribute('aria-label', index === 2 ? 'Ir a la trayectoria' : 'Ver Spring Boot');
  }

  function draw() {
    frame = 0;
    if (!running) return;
    const distance = (scrollY - top + pin) / step;
    if (activeStop != null && (distance > 3.6 || distance < -1)) return;
    const approach = between(distance, 0, .9);
    const turn = between(distance, 1.27, 2.12);
    const opening = Math.sin(Math.PI * turn);
    const reveal = between(distance, .25, .67);
    const station = distance < .49 ? 0 : turn < .5 ? 1 : 2;
    setStop(station);

    lookX += (targetX - lookX) * .12;
    lookY += (targetY - lookY) * .12;
    const yaw = -24 + 42 * approach + 144 * turn + lookX * (1.5 + approach * 2);
    const focal = Math.max((height - pin) * .83, width * .415) * (1.48 - .48 * approach + .25 * opening);
    camera.style.setProperty('--lens', focal + 'px');
    camera.style.setProperty('--pitch', -1.6 * lookY + 'deg');
    camera.style.setProperty('--yaw', yaw + 'deg');
    tunnel.style.setProperty('--shade', 1 - reveal);
    if (turn > .02 || drag?.moved) nav.classList.add('has-turned');

    wall.style.opacity = 1 - between(distance, .04, .48);
    wall.style.transform = approach
      ? `perspective(${width}px) translate3d(${-72 * approach}%, 0, ${-width * approach * .4}px) rotateY(${34 * approach}deg)` : '';
    wall.style.visibility = station ? 'hidden' : '';
    projects.style.opacity = nav.style.opacity = reveal;
    projects.style.visibility = nav.style.visibility = station ? '' : 'hidden';
    nav.style.setProperty('--route', (approach + turn) * .5);

    for (const [i, poster] of posters.entries()) {
      const offset = i ? 1 - turn : 1 - approach - turn;
      const abs = Math.abs(offset);
      const visible = station && abs < .47;
      poster.style.visibility = visible ? 'visible' : 'hidden';
      if (!visible) continue;
      const side = i ? -1 : 1;
      const shift = width * offset * 2.05 + lookX * width * .017;
      const depth = width * abs * .85;
      const angle = side * (width > 768 ? 11 : 3) - 53 * offset + lookX * 2.4;
      poster.style.transform = `perspective(${Math.max(920, width)}px) translate3d(${shift}px, calc(-50% + ${lookY * 8}px), ${-depth}px) rotateY(${angle}deg) rotateX(${lookY * -2}deg) rotate(var(--tilt))`;
      poster.style.opacity = 1 - between(abs, .24, .46);
    }
    if (Math.abs(targetX - lookX) + Math.abs(targetY - lookY) > .005) requestDraw();
  }

  function requestDraw() {
    if (running && !frame) frame = requestAnimationFrame(draw);
  }

  function measure() {
    if (!running) return;
    view.style.setProperty('--head', header.offsetHeight + 'px');
    height = projects.offsetHeight;
    width = view.clientWidth;
    top = walk.getBoundingClientRect().top + scrollY;
    pin = Math.min(0, height - view.offsetHeight);
    step = Math.max(660, height);
    walk.style.setProperty('--step', step + 'px');
    walk.style.setProperty('--pin', pin + 'px');
    // Con el texto ampliado damos al contenido todo el alto que necesite.
    if (posters.some(p => p.offsetHeight > height * .745)) {
      disable();
      return;
    }
    requestDraw();
  }

  function clearLook() {
    targetX = targetY = 0;
    requestDraw();
  }

  function endDrag(event) {
    if (!drag || (event.pointerId != null && event.pointerId !== drag.id)) return;
    const { moved, origin, delta } = drag;
    drag = null;
    view.classList.remove('is-dragging');
    if (!moved) return;
    blockClick = true;
    setTimeout(() => { blockClick = false; }, 0);
    const target = Math.max(0, Math.min(2, origin - (Math.abs(delta) > Math.min(90, width * .14) ? Math.sign(delta) : 0)));
    scrollTo({ top: target ? top - pin + (target === 1 ? 1 : 2.2) * step : 0, behavior: 'smooth' });
  }

  view.addEventListener('pointerdown', event => {
    blockClick = false;
    if (!running || !event.isPrimary || event.button !== 0 ||
        event.target.closest('button, .paint-surface, .hero-copy, .hero-bottom, .walk-nav, .section-head')) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, scroll: scrollY, origin: activeStop, delta: 0 };
  });
  view.addEventListener('pointermove', event => {
    if (!running) return;
    if (!drag) {
      if (event.pointerType === 'touch') return;
      targetX = event.clientX / width * 2 - 1;
      targetY = event.clientY / height * 2 - 1;
      requestDraw();
      return;
    }
    if (drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved) {
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 7) { drag = null; return; }
      if (Math.abs(dx) < 8) return;
      view.setPointerCapture(event.pointerId);
      view.classList.add('is-dragging');
      drag.moved = true;
      clearLook();
    }
    drag.delta = dx;
    const position = drag.scroll - dx / width * step * 1.8;
    scrollTo({ top: Math.max(0, Math.min(top - pin + 2.2 * step, position)), behavior: 'instant' });
  });
  view.addEventListener('click', event => {
    if (blockClick) { event.preventDefault(); event.stopPropagation(); }
  }, true);
  view.addEventListener('pointerleave', clearLook);
  // Los destinos físicos de los enlaces están fuera del escenario fijo.
  // Tras navegar con teclado, el foco sigue al cartel que entra en pantalla.
  let focusStop;
  document.addEventListener('click', event => {
    const link = event.target.closest('a');
    focusStop = running && event.detail === 0 && link ? ids.indexOf(link.hash.slice(1)) : -1;
    if (focusStop >= 0 && !posters[focusStop].inert) focusProject();
  });
  function focusProject() {
    if (focusStop >= 0 && running && !posters[focusStop].inert) {
      posters[focusStop].querySelector('a').focus({ preventScroll: true });
      focusStop = -1;
    }
  }
  window.addEventListener('scrollend', focusProject);
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  window.addEventListener('blur', endDrag);
  view.addEventListener('keydown', event => {
    if (!running || event.target.closest('.paint-surface') || event.altKey || event.metaKey || event.ctrlKey) return;
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const index = activeStop + (event.key === 'ArrowRight' ? 1 : -1);
    if (index === 3) document.querySelector('#trayectoria').scrollIntoView();
    else if (index >= 0) map[index].click();
  });

  const observer = new ResizeObserver(measure);
  function disable() {
    running = false;
    observer.disconnect();
    cancelAnimationFrame(frame);
    frame = 0;
    drag = activeStop = null;
    walk.classList.remove('is-on');
    for (const item of [wall, projects, nav, ...posters]) {
      item.inert = false;
      item.removeAttribute('style');
    }
    stops.forEach((stop, i) => {
      stop.hidden = true;
      stop.removeAttribute('id');
      anchors[i].id = ids[i];
    });
    tunnel.hidden = start.hidden = nav.hidden = true;
  }

  function setup() {
    if (!enabled.matches) { disable(); return; }
    running = true;
    walk.classList.add('is-on');
    tunnel.hidden = start.hidden = nav.hidden = false;
    stops.forEach((stop, i) => {
      anchors[i].removeAttribute('id');
      stop.id = ids[i];
      stop.hidden = false;
    });
    measure();
    if (!running) return;
    [header, view, projects, ...posters].forEach(item => observer.observe(item));
    draw();
  }
  enabled.addEventListener('change', setup);
  window.addEventListener('scroll', requestDraw, { passive: true });
  setup();
})();
