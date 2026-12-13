import { stopWallPainting } from './mural.js';
import { updateLinks } from './idioma.js?v=3';

(() => {
  const walk = document.querySelector('.walk');
  const view = walk.querySelector('.walk-view');
  const streetScenes = walk.querySelector('.street-scenes');
  const wall = walk.querySelector('.hero');
  const start = walk.querySelector('.walk-start');
  const projects = walk.querySelector('.projects');
  const projectPhoto = projects.querySelector('.district-open');
  const posters = [...projects.querySelectorAll('.project')];
  if (!posters.length) return;
  projectPhoto.dataset.photo = posters[0].dataset.photo;
  const nav = walk.querySelector('.walk-nav');
  const previous = nav.querySelector('.walk-prev');
  const next = nav.querySelector('.walk-next');
  const route = nav.querySelector('.walk-map');
  const header = document.querySelector('.topbar');
  const enabled = matchMedia('(min-height: 39rem) and (prefers-reduced-motion: no-preference)');
  if (!CSS.supports('height', '100svh') || !CSS.supports('overflow', 'clip') ||
      !('inert' in HTMLElement.prototype) || !window.ResizeObserver) return;

  const clamp = t => Math.max(0, Math.min(t, 1));
  const ease = t => t * t * (3 - 2 * t);
  const between = (value, from, to) => ease(clamp((value - from) / (to - from)));
  // La primera parada conserva el enlace de sección de cada idioma.
  const anchors = [projects, ...posters.slice(1)];
  const ids = anchors.map(anchor => anchor.id);
  const photos = [wall.querySelector('.district-open'), ...posters].map(item =>
    document.getElementById(item.dataset.photo)?.querySelector('img[data-src]'));
  // Ante un cartel incompleto se conserva la lista estática y sus enlaces.
  if (ids.some(id => !id) || new Set(ids).size !== ids.length || photos.some(img => !img)) return;

  const scenes = photos.map(image => {
    const scene = document.createElement('div');
    scene.className = 'street-scene';
    scene.dataset.photo = image.closest('figure').id;
    streetScenes.append(scene);
    return scene;
  });

  // El visor conserva el JPEG original. Solo se preparan las escenas cercanas.
  const imageSet = CSS.supports('background-image', 'image-set(url("") type("image/avif"))');
  const url = file => `url("${new URL(file, document.baseURI).href}")`;
  function prepareScene(index) {
    const scene = scenes[index];
    if (!scene || scene.style.getPropertyValue('--photo')) return;
    const { src, bg, bgSmall } = photos[index].dataset;
    // Las variables se consumen desde styles/, pero las rutas nacen en el HTML.
    const original = url(src);
    const background = file => file && imageSet
      ? `image-set(${url(file)} type("image/avif"), ${original})` : original;
    scene.style.setProperty('--photo', background(bg));
    if (bgSmall) scene.style.setProperty('--photo-small', background(bgSmall));
  }

  walk.style.setProperty('--count', posters.length);
  const stops = posters.map((poster, i) => {
    const link = document.createElement('a');
    link.href = '#' + ids[i];
    link.textContent = poster.dataset.stop || poster.querySelector('h3').textContent;
    link.style.setProperty('--position', (i + 1) / posters.length * 100 + '%');
    route.append(link);
    const stop = document.createElement('div');
    stop.className = 'walk-stop';
    stop.style.setProperty('--index', i + 1);
    walk.append(stop);
    return stop;
  });
  const map = [...route.querySelectorAll('a')];
  let width, height, step, pin, top, activeStop, drag, frame;
  let lookX = 0, lookY = 0, targetX = 0, targetY = 0;
  let running = false;
  let blockClick = false;

  // Solo la parada activa admite foco e interacción mientras la escena queda fijada.
  function setStop(index) {
    if (activeStop === index) return;
    activeStop = index;
    prepareScene(index);
    if (index || !deferFirstPoster) prepareScene(index + 1);
    prepareScene(index - 1);
    if (index) stopWallPainting?.();
    wall.inert = index !== 0;
    projects.inert = nav.inert = index === 0;
    posters.forEach((poster, i) => { poster.inert = index !== i + 1; });
    map.forEach((link, i) => {
      if (index === i) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    });
    const back = map[Math.max(0, index - 1)];
    const forward = map[index + 1];
    projectPhoto.dataset.photo = posters[Math.max(0, index - 1)].dataset.photo;
    previous.href = back.hash;
    previous.setAttribute('aria-label', previous.dataset.label + ' ' + back.textContent);
    next.href = forward?.hash || '#' + sections[0].id;
    next.classList.toggle('walk-exit', !forward);
    next.setAttribute('aria-label', forward ? next.dataset.label + ' ' + forward.textContent : next.dataset.exit);
  }

  function draw() {
    frame = 0;
    if (!running) return;
    // La distancia normalizada sincroniza cámara, carteles y navegación.
    const distance = (scrollY - top + pin) / step;
    if (distance > 0 && activeStop === 0 && deferFirstPoster) prepareScene(1);
    if (activeStop != null && (distance > stops.length + 1.2 || distance < -1)) return;
    const approach = between(distance, 0, .9);
    // Cada tramo mantiene la misma pausa al llegar, también en sentido inverso.
    const segment = Math.max(1, Math.floor(distance));
    const turn = between(distance - segment, .04, .96);
    const crossing = Math.min(stops.length, approach + segment - 1 + turn);
    const reveal = between(distance, .25, .67);
    const station = distance < .49 ? 0 : Math.round(crossing);
    setStop(station);

    lookX += (targetX - lookX) * .12;
    lookY += (targetY - lookY) * .12;
    // Cada parada encuadra una foto local. Durante el giro se mezclan las dos contiguas.
    for (let i = 1; i < scenes.length; i++) {
      scenes[i].style.opacity = between(crossing, i === 1 ? .14 : i - .88, i - .08);
    }
    streetScenes.style.setProperty('--pan-x', (Math.sin(crossing * Math.PI) * 4 + lookX * 1.5) + '%');
    streetScenes.style.setProperty('--pan-y', (lookY * 1.5) + '%');
    streetScenes.style.setProperty('--photo-scale', 1 + Math.abs(Math.sin(crossing * Math.PI)) * .08);
    streetScenes.style.setProperty('--shade', 1 - reveal);
    if (crossing > 1.04 || drag?.moved) nav.classList.add('has-turned');

    wall.style.opacity = 1 - between(distance, .04, .48);
    wall.style.transform = approach
      ? `perspective(${width}px) translate3d(${-72 * approach}%, 0, ${-width * approach * .4}px) rotateY(${34 * approach}deg)` : '';
    wall.style.visibility = station ? 'hidden' : '';
    projects.style.opacity = nav.style.opacity = reveal;
    projects.style.visibility = nav.style.visibility = station ? '' : 'hidden';
    nav.style.setProperty('--route', crossing / stops.length);

    for (const [i, poster] of posters.entries()) {
      const offset = i + 1 - crossing;
      const abs = Math.abs(offset);
      const visible = station && abs < .78;
      poster.style.visibility = visible ? 'visible' : 'hidden';
      if (!visible) continue;
      const side = poster.dataset.side === 'center' ? 0 : poster.dataset.side === 'right' ? -1 : 1;
      const shift = width * offset * 1.08 + lookX * width * .017;
      const depth = width * abs * .85;
      const angle = side * (width > 768 ? 11 : 3) - 53 * offset + lookX * 2.4;
      poster.style.transform = `perspective(${Math.max(920, width)}px) translate3d(${shift}px, calc(-50% + ${lookY * 8}px), ${-depth}px) rotateY(${angle}deg) rotateX(${lookY * -2}deg) rotate(var(--tilt))`;
      poster.style.opacity = 1 - between(abs, .38, .77);
    }
    if (Math.abs(targetX - lookX) + Math.abs(targetY - lookY) > .005) requestDraw();
  }

  function requestDraw() {
    if (running && !frame) frame = requestAnimationFrame(draw);
  }

  // Reserva el inicio para la fachada. Si hay un gesto antes, moveTo o draw
  // preparan la primera foto sin esperar a que termine este plazo.
  let deferFirstPoster = true;
  window.addEventListener('load', () => {
    setTimeout(() => {
      deferFirstPoster = false;
      if (running && activeStop === 0) prepareScene(1);
    }, 1000);
  }, { once: true });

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

  // Una ráfaga de rueda o de trackpad solo puede iniciar un desplazamiento.
  const sections = [...document.querySelectorAll('.trajectory, .education, .contact')];
  let travel, lastWheel = -Infinity, touch;
  function destinations() {
    const max = document.documentElement.scrollHeight - innerHeight;
    // Antes del primer cartel, deja a la vista las herramientas si la portada desborda.
    const bottomOfHero = width <= 768 ? Math.min(top - pin, top + wall.offsetHeight - innerHeight) : 0;
    const points = [0, Math.max(0, bottomOfHero), ...stops.map(stop => stop.getBoundingClientRect().top + scrollY),
      ...sections.map(section => Math.min(max, section.getBoundingClientRect().top + scrollY))];
    // Si una sección es más alta que la ventana, permite leer también el final.
    const result = [];
    for (const y of points) {
      const last = result.at(-1);
      if (last != null && y - last < 3) continue;
      if (last != null && y - last > innerHeight + 12 &&
          ((last === 0 && wall.offsetHeight > innerHeight + 24) || last >= points[2 + stops.length] - 1)) {
        for (let p = last + innerHeight * .85; p < y - innerHeight; p += innerHeight * .85) result.push(p);
        result.push(y - innerHeight);
      }
      result.push(y);
    }
    return result;
  }

  function advance(direction) {
    if (travel) return;
    const points = destinations();
    // Los cambios de altura del navegador móvil pueden mover ligeramente la parada.
    const current = top - pin + activeStop * step;
    const origin = activeStop && Math.abs(scrollY - current) < step * .15 ? current : scrollY;
    const target = direction > 0 ? points.find(y => y > origin + 3)
      : points.reverse().find(y => y < origin - 3);
    if (target != null) moveTo(target);
  }

  // En la lista dos carteles pueden compartir fila. Conserva el enlace directo
  // si apunta a esa fila y usa su primer cartel al llegar por desplazamiento.
  function listHash(limit) {
    if (projects.getBoundingClientRect().top > limit) return map[0].hash;
    const row = posters.filter(poster => poster.getBoundingClientRect().top <= limit);
    if (!row.length) return map[1].hash;
    const top = row.at(-1).getBoundingClientRect().top;
    const first = row.findIndex(poster => Math.abs(poster.getBoundingClientRect().top - top) < 2);
    const current = ids.indexOf(location.hash.slice(1));
    return map[1 + (current >= first && current < row.length ? current : first)].hash;
  }

  // El desplazamiento reemplaza la entrada actual. Solo los enlaces añaden historial.
  function syncLocation() {
    if (travel || drag?.moved || document.querySelector('dialog[open]')) return;
    const max = document.documentElement.scrollHeight - innerHeight;
    const limit = innerHeight * .3;
    const section = sections.findLast(item => item.getBoundingClientRect().top <= limit);
    // En pantallas altas, Formación y Contacto pueden compartir el último píxel.
    const atBottom = scrollY >= max - 2;
    const linked = document.getElementById(location.hash.slice(1));
    if (atBottom && sections.includes(linked) && linked.getBoundingClientRect().top >= -2) return;
    if (linked?.matches('main, h1, h2') && Math.abs(linked.getBoundingClientRect().top) <= 2) return;
    const hash = atBottom ? '#' + sections.at(-1).id : section ? '#' + section.id
      : running ? map[activeStop].hash : listHash(limit);
    if (location.hash !== hash && (location.hash || hash !== map[0].hash)) {
      history.replaceState(history.state, '', hash);
      updateLinks();
    }
  }

  // Av Pág, Inicio, Fin y la barra lateral no pasan por moveTo.
  // Espera al final del desplazamiento para no guardar giros intermedios.
  let scrollTimer;
  function onScroll() {
    requestDraw();
    clearTimeout(scrollTimer);
    if (!travel && !drag?.moved) scrollTimer = setTimeout(syncLocation, 150);
  }

  function moveTo(target, navigation = false, finish) {
    if (activeStop === 0) prepareScene(1);
    const from = scrollY;
    target = Math.min(target, document.documentElement.scrollHeight - innerHeight);
    const distance = Math.abs(target - from);
    function complete() {
      if (!running || travel) return;
      if (!navigation) syncLocation();
      finish?.();
    }
    if (distance < 1) {
      requestDraw();
      requestAnimationFrame(complete);
      return;
    }
    const endOfWalk = top - pin + stops.length * step;
    const insideWalk = Math.min(from, target) < endOfWalk;
    const duration = navigation && distance > step * 1.3
      ? Math.min(1750, 1050 + distance / step * 140)
      : insideWalk
      ? Math.min(1080, 360 + distance * .8)
      : Math.min(700, 250 + distance * .45);
    const startTime = performance.now();
    function move(now) {
      const t = clamp((now - startTime) / duration);
      scrollTo({ top: from + (target - from) * ease(t), behavior: 'instant' });
      travel = t < 1 ? requestAnimationFrame(move) : 0;
      if (!travel) {
        requestDraw();
        requestAnimationFrame(complete);
      }
    }
    travel = requestAnimationFrame(move);
  }

  function cancelTravel() {
    cancelAnimationFrame(travel);
    travel = 0;
  }

  // Agrupa la inercia de la rueda o del trackpad para avanzar una parada por gesto.
  window.addEventListener('wheel', event => {
    if (!running || event.ctrlKey || event.metaKey || event.shiftKey || event.defaultPrevented ||
        !event.cancelable || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
        event.target.closest?.('dialog')) return;
    event.preventDefault();
    const now = performance.now();
    const tail = now - lastWheel < 155;
    lastWheel = now;
    if (travel || tail || drag?.moved || document.body.classList.contains('intro-active')) return;
    advance(Math.sign(event.deltaY));
  }, { passive: false });

  // Deja los gestos horizontales al giro manual y el zoom al navegador.
  window.addEventListener('touchstart', event => {
    touch = running && event.touches.length === 1 && !event.target.closest('.touch-paint, .intro, dialog')
      ? { x: event.touches[0].clientX, y: event.touches[0].clientY, consumed: !!travel } : null;
  }, { passive: true });
  window.addEventListener('touchmove', event => {
    if (!running || !touch || event.touches.length !== 1 || !event.cancelable) return;
    const dy = touch.y - event.touches[0].clientY;
    if (drag?.moved || Math.abs(touch.x - event.touches[0].clientX) > Math.abs(dy)) return;
    event.preventDefault();
    if (touch.consumed || Math.abs(dy) < 24) return;
    touch.consumed = true;
    drag = null;
    advance(Math.sign(dy));
  }, { passive: false });
  document.addEventListener('click', event => {
    if (event.target.closest('a, button')) cancelTravel();
  });
  window.addEventListener('keydown', event => {
    if (!event.defaultPrevented && ['Escape', 'Home', 'End', 'PageUp', 'PageDown', 'ArrowUp', 'ArrowDown', ' '].includes(event.key)) {
      cancelTravel();
    }
  });
  window.addEventListener('popstate', cancelTravel);
  window.addEventListener('resize', cancelTravel);

  function endDrag(event) {
    if (!drag || (event.pointerId != null && event.pointerId !== drag.id)) return;
    const { moved, origin, delta } = drag;
    drag = null;
    view.classList.remove('is-dragging');
    if (!moved) return;
    blockClick = true;
    setTimeout(() => { blockClick = false; }, 0);
    const target = Math.max(0, Math.min(stops.length, origin - (Math.abs(delta) > Math.min(90, width * .14) ? Math.sign(delta) : 0)));
    moveTo(target ? top - pin + target * step : 0);
  }

  view.addEventListener('pointerdown', event => {
    blockClick = false;
    if (!running || travel || !event.isPrimary || event.button !== 0 ||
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
    scrollTo({ top: Math.max(0, Math.min(top - pin + stops.length * step, position)), behavior: 'instant' });
  });
  view.addEventListener('click', event => {
    if (blockClick) { event.preventDefault(); event.stopPropagation(); }
  }, true);
  view.addEventListener('pointerleave', clearLook);
  // Los destinos físicos de los enlaces están fuera del escenario fijo.
  // Tras navegar con teclado, el foco sigue al cartel que entra en pantalla.
  function navigateTo(link, keyboard, focusTarget) {
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    cancelTravel();
    if (location.hash !== link.hash) {
      history.pushState(null, '', link.hash);
      updateLinks();
    }
    moveTo(scrollY + target.getBoundingClientRect().top, true, () => {
      if (!keyboard) return;
      const poster = posters[ids.indexOf(target.id)];
      const destination = focusTarget || poster?.querySelector('a') || target.querySelector('h1, h2');
      if (!destination) return;
      if (destination.matches('h1, h2')) destination.tabIndex = -1;
      destination.focus({ preventScroll: true });
    });
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!running || event.defaultPrevented ||
        !link?.matches('.topbar nav a, .walk-nav a, .walk-start, .hero-copy .button-primary, .sheet-demo[href^="#"]') ||
        event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    // Firefox también envía detail=1 al activar un enlace con Enter.
    navigateTo(link, event.pointerType === '' || event.detail === 0);
  });

  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  window.addEventListener('blur', endDrag);
  view.addEventListener('keydown', event => {
    if (!running || event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key === 'Tab') {
      // Los carteles inactivos son inert. Al cruzar de escena, mueve también el foco.
      const lastControl = wall.querySelector('.replay');
      if (!event.shiftKey && event.target === lastControl) {
        event.preventDefault();
        navigateTo(map[1], true, projectPhoto);
      } else if (event.shiftKey && event.target === projectPhoto) {
        event.preventDefault();
        navigateTo(map[0], true, lastControl);
      } else if (event.target.matches('.project-link')) {
        const index = activeStop + (event.shiftKey ? -1 : 1);
        if (index > 0 && index <= stops.length) {
          event.preventDefault();
          navigateTo(map[index], true);
        }
      }
      return;
    }

    if (event.target.closest('.paint-surface') || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    if (travel || event.repeat) return;
    const index = activeStop + (event.key === 'ArrowRight' ? 1 : -1);
    if (index >= 0) navigateTo(map[index] || next, true);
  });

  const observer = new ResizeObserver(measure);
  function disable() {
    cancelTravel();
    running = false;
    observer.disconnect();
    cancelAnimationFrame(frame);
    frame = 0;
    drag = activeStop = null;
    walk.classList.remove('is-on');
    projectPhoto.dataset.photo = posters[0].dataset.photo;
    for (const item of [wall, projects, nav, ...posters]) {
      item.inert = false;
      item.removeAttribute('style');
    }
    stops.forEach((stop, i) => {
      stop.hidden = true;
      stop.removeAttribute('id');
      anchors[i].id = ids[i];
    });
    streetScenes.hidden = start.hidden = nav.hidden = true;
  }

  function setup(initial = false) {
    if (!enabled.matches) { disable(); return; }
    running = true;
    walk.classList.add('is-on');
    streetScenes.hidden = start.hidden = nav.hidden = false;
    stops.forEach((stop, i) => {
      anchors[i].removeAttribute('id');
      stop.id = ids[i];
      stop.hidden = false;
    });
    measure();
    if (!running) return;
    // Un enlace directo puede saltarse varias paradas al restaurar el scroll.
    const id = location.hash.slice(1);
    const destination = ids.indexOf(id);
    if (destination >= 0) prepareScene(destination + 1);
    // Al fijar el recorrido también cambia la posición de las secciones posteriores.
    // Firefox puede haber saltado ya al destino con la geometría de la lista.
    if (initial && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') {
      const target = stops[destination] || sections.find(section => section.id === id);
      target?.scrollIntoView({ behavior: 'instant' });
    }
    [header, view, projects, ...posters].forEach(item => observer.observe(item));
    draw();
  }
  enabled.addEventListener('change', () => setup());
  window.addEventListener('scroll', onScroll, { passive: true });
  setup(true);
})();
