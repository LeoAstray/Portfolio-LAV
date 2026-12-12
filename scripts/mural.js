import { startWallSpray, stopWallSpray } from './audio.js';

function setupWallPainting(startSpray, stopSpray) {
  const surface = document.querySelector('.paint-surface');
  const tools = document.querySelector('.paint-tools');
  const canvas = surface.querySelector('canvas');
  const context = canvas.getContext('2d');
  const preview = document.querySelector('.mural-preview canvas')?.getContext('2d');
  if (!context) return;

  const mode = tools.querySelector('.paint-mode');
  const inkButtons = tools.querySelectorAll('.paint-ink');
  const hint = tools.querySelector('.paint-hint');
  const clear = tools.querySelector('.paint-clear');
  const status = document.querySelector('#wall-paint-status');
  const coarsePointer = matchMedia('(any-pointer: coarse)');
  const colors = { chalk: '243, 239, 227', carbon: '20, 20, 18' };
  const brushes = {};
  const radius = 30;
  const arrowSteps = { ArrowUp: [0, -13], ArrowDown: [0, 13], ArrowLeft: [-13, 0], ArrowRight: [13, 0] };
  let ink = 'chalk';
  let stroke;
  let frame;
  let touchPaint = false;
  const keyboardPoint = { x: canvas.width / 2, y: canvas.height / 2 };

  // La textura se genera una sola vez por tinta y se reutiliza para cada pasada.
  function makeBrush(color) {
    const stamp = document.createElement('canvas');
    stamp.width = stamp.height = radius * 2;
    const brush = stamp.getContext('2d');
    const haze = brush.createRadialGradient(radius, radius, 0, radius, radius, radius);
    haze.addColorStop(0, `rgba(${color}, .19)`);
    haze.addColorStop(.42, `rgba(${color}, .1)`);
    haze.addColorStop(1, `rgba(${color}, 0)`);
    brush.fillStyle = haze;
    brush.fillRect(0, 0, stamp.width, stamp.height);

    for (let speck = 0; speck < 390; speck++) {
      const direction = Math.random() * Math.PI * 2;
      const distance = Math.random() ** .82 * (radius - 1);
      brush.fillStyle = `rgba(${color}, ${.34 * (1 - distance / radius) + .035})`;
      const size = .42 + Math.random() * 1.24;
      brush.fillRect(radius + Math.cos(direction) * distance, radius + Math.sin(direction) * distance, size, size);
    }
    return stamp;
  }

  function sprayAt(x, y) {
    context.save();
    context.translate(x, y);
    context.rotate(Math.random() * Math.PI * 2);
    context.drawImage(stroke.brush, -radius, -radius);
    context.restore();
  }

  // Los puntos intermedios mantienen continuo el trazo aunque el puntero se mueva deprisa.
  function stampStroke(point, now) {
    const from = stroke.previous || point;
    const distance = Math.hypot(point.x - from.x, point.y - from.y);
    const steps = Math.min(20, Math.max(1, Math.ceil(distance / 10)));
    for (let step = 1; step <= steps; step++) {
      const progress = step / steps;
      sprayAt(from.x + (point.x - from.x) * progress, from.y + (point.y - from.y) * progress);
    }
    stroke.previous = point;
    stroke.lastStamp = now;
  }

  function draw(now) {
    if (!stroke) return;
    const { point, lastStamp } = stroke;
    if (point && now - lastStamp >= 27) stampStroke(point, now);
    frame = requestAnimationFrame(draw);
  }

  function setSpraying(isSpraying) {
    document.body.classList.toggle('is-painting-wall', isSpraying);
    if (isSpraying) startSpray();
    else stopSpray();
  }

  function startStroke(pointerId, point) {
    if (stroke || !point) return;
    const brush = brushes[ink] ??= makeBrush(colors[ink]);
    stroke = { pointerId, brush, point, previous: point, lastStamp: performance.now() };
    status.textContent = '';
    sprayAt(point.x, point.y);
    setSpraying(true);
    frame = requestAnimationFrame(draw);
  }

  function updateStroke(point) {
    if (Boolean(point) !== Boolean(stroke.point)) setSpraying(Boolean(point));
    if (!point) stroke.previous = null;
    stroke.point = point;
  }

  function stopStroke() {
    if (!stroke) return;
    stroke = null;
    cancelAnimationFrame(frame);
    setSpraying(false);
    preview?.clearRect(0, 0, canvas.width, canvas.height);
    preview?.drawImage(canvas, 0, 0);
  }

  function wallPoint({ clientX, clientY }) {
    const bounds = surface.getBoundingClientRect();
    const x = (clientX - bounds.left) / bounds.width;
    const y = (clientY - bounds.top) / bounds.height;
    if (x < 0 || x > 1 || y < 0 || y > 1) return null;
    return { x: x * canvas.width, y: y * canvas.height };
  }

  surface.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || stroke || (event.pointerType === 'touch' && !touchPaint)) return;
    const point = wallPoint(event);
    if (!point) return;
    event.preventDefault();
    startStroke(event.pointerId, point);
  });
  window.addEventListener('pointermove', event => {
    if (!stroke || stroke.pointerId !== event.pointerId) return;
    if (event.pointerType === 'mouse' && !(event.buttons & 1)) stopStroke();
    else updateStroke(wallPoint(event));
  });
  window.addEventListener('pointerup', event => {
    if (stroke?.pointerId !== event.pointerId) return;
    const end = wallPoint(event);
    const previous = stroke.previous;
    if (end && (!previous || Math.hypot(end.x - previous.x, end.y - previous.y) >= 1)) stampStroke(end, performance.now());
    stopStroke();
  });
  window.addEventListener('pointercancel', event => {
    if (stroke?.pointerId === event.pointerId) stopStroke();
  });
  window.addEventListener('pointerout', event => {
    if (stroke?.pointerId === event.pointerId && !event.relatedTarget) stopStroke();
  });

  surface.addEventListener('keydown', event => {
    const step = arrowSteps[event.key];
    if (step) {
      event.preventDefault();
      keyboardPoint.x = Math.min(canvas.width - 12, Math.max(12, keyboardPoint.x + step[0]));
      keyboardPoint.y = Math.min(canvas.height - 12, Math.max(12, keyboardPoint.y + step[1]));
      surface.style.setProperty('--key-x', `${100 * keyboardPoint.x / canvas.width}%`);
      surface.style.setProperty('--key-y', `${100 * keyboardPoint.y / canvas.height}%`);
      if (stroke?.pointerId === null) updateStroke({ ...keyboardPoint });
    }
    if (event.key === ' ') {
      event.preventDefault();
      if (!event.repeat) startStroke(null, { ...keyboardPoint });
    }
  });
  surface.addEventListener('keyup', event => {
    if (event.key === ' ' && stroke?.pointerId === null) stopStroke();
  });
  surface.addEventListener('blur', () => {
    if (stroke?.pointerId === null) stopStroke();
  });

  function updateTouchMode() {
    surface.classList.toggle('touch-paint', touchPaint);
    mode.setAttribute('aria-pressed', String(touchPaint));
    hint.textContent = coarsePointer.matches
      ? (touchPaint ? 'Mantén pulsado y arrastra' : 'Activa Pintar para usar el dedo')
      : 'Mantén pulsado para pintar';
  }

  mode.addEventListener('click', () => {
    stopStroke();
    touchPaint = !touchPaint;
    updateTouchMode();
  });
  coarsePointer.addEventListener('change', () => {
    stopStroke();
    touchPaint = false;
    updateTouchMode();
  });
  inkButtons.forEach(button => button.addEventListener('click', () => {
    stopStroke();
    ink = button.dataset.ink;
    inkButtons.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
  }));
  clear.addEventListener('click', () => {
    stopStroke();
    context.clearRect(0, 0, canvas.width, canvas.height);
    preview?.clearRect(0, 0, canvas.width, canvas.height);
    status.textContent = 'Trazos borrados.';
  });

  window.addEventListener('blur', stopStroke);
  window.addEventListener('resize', stopStroke);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopStroke(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') stopStroke(); });
  updateTouchMode();
  surface.hidden = false;
  tools.hidden = false;
  return stopStroke;
}

export const stopWallPainting = setupWallPainting(startWallSpray, stopWallSpray);
