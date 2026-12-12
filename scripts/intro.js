import { playSound, stopSound } from './audio.js';
import { stopWallPainting } from './mural.js';

const mural = document.querySelector('#mural');
const muralPosition = mural.parentElement;
const intro = document.querySelector('#intro');
const stage = document.querySelector('#intro-stage');
const skip = document.querySelector('.intro-skip');
const replay = document.querySelector('.replay');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const soundButtons = document.querySelectorAll('.sound-toggle');
const painter = mural.querySelector('.painter');
const shadow = mural.querySelector('.painter-shadow');
const mist = mural.querySelector('.paint-mist');
const arm = mural.querySelectorAll('.painting-arm > path');
const can = mural.querySelector('.spray-can');
const paintedLetters = mural.querySelector('.painted-letters');
const finishMarks = mural.querySelectorAll('.tag-finish, .wall-marks');
const traces = [...mural.querySelectorAll('.paint-trace')].map(path => ({ path, length: path.getTotalLength() }));
const page = document.querySelectorAll('.skip-link, .topbar, main, footer');

const restingArm = arm[0].getAttribute('d');
const restingCan = can.getAttribute('transform');
const restingPainter = painter.getAttribute('transform');
const paintTime = 2200;
const settleTime = 430;
const sessionKey = 'lav-mural-seen';
let animationFrame;
let wallFade;
let active = false;
let returnFocus;

function showMural(index, point, progress, settling) {
  const ripple = Math.sin(progress * Math.PI * 17);
  const reach = index === 2 ? 52 : 61;
  const x = Math.min(555, point.x + reach);
  const y = Math.max(281, Math.min(394, point.y + 149)) + ripple * 3;
  const painterX = x + (518 - x) * settling;
  const painterY = y + (407 - y) * settling;
  const handX = Math.max(-65, point.x - x + 12);
  const handY = Math.max(-172, Math.min(-85, point.y - y + 22));
  const sprayX = handX + (-59 - handX) * settling;
  const sprayY = handY + (-140 - handY) * settling;
  const elbowX = (sprayX - 18) / 2;
  const elbowY = (sprayY - 112) / 2 + 11;

  painter.setAttribute('transform', `translate(${painterX} ${painterY})`);
  shadow.style.transform = `translate(${painterX}px, ${painterY}px)`;
  arm.forEach(piece => piece.setAttribute('d', `M-18 -112 ${elbowX} ${elbowY} ${sprayX + 2} ${sprayY + 3}`));
  can.setAttribute('transform', `translate(${sprayX} ${sprayY}) rotate(${-31 + ripple * 9 * (1 - settling)})`);
  mist.setAttribute('transform', `translate(${point.x + 5} ${point.y + 6}) rotate(-22)`);
  mist.setAttribute('opacity', String((.64 + ripple * .2) * (1 - settling)));
}

function endIntro(transition = true) {
  if (!active) return;
  active = false;
  cancelAnimationFrame(animationFrame);
  stopSound();
  const previous = mural.getBoundingClientRect();
  const introFocus = document.activeElement;
  let focusTarget = returnFocus;
  if (!focusTarget && introFocus === skip) focusTarget = document.querySelector('.hero h1');
  if (!focusTarget && intro.contains(introFocus)) focusTarget = soundButtons[0];

  paintedLetters.removeAttribute('mask');
  painter.setAttribute('transform', restingPainter);
  can.setAttribute('transform', restingCan);
  arm.forEach(piece => piece.setAttribute('d', restingArm));
  shadow.style.removeProperty('transform');
  mist.setAttribute('opacity', '0');
  finishMarks.forEach(mark => mark.style.removeProperty('opacity'));
  // El mismo mural vuelve a la portada. Las dos medidas permiten animar el cambio de posición.
  muralPosition.append(mural);
  document.body.classList.remove('intro-active');
  page.forEach(element => { element.inert = false; });

  if (transition && !motion.matches) {
    const destination = muralPosition.getBoundingClientRect();
    intro.inert = true;
    skip.hidden = true;
    wallFade = intro.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 280, easing: 'ease-out', fill: 'forwards'
    });
    wallFade.onfinish = () => { intro.hidden = true; };
    mural.animate([
      { transform: `translate(${previous.left - destination.left}px, ${previous.top - destination.top}px) scale(${previous.width / destination.width})` },
      { transform: getComputedStyle(mural).transform }
    ], { duration: 720, easing: 'cubic-bezier(.16, 1, .3, 1)' });
    document.querySelector('.hero-copy').animate([
      { opacity: .25, transform: 'translateY(14px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ], { duration: 510, easing: 'cubic-bezier(.16, 1, .3, 1)' });
  } else intro.hidden = true;

  if (focusTarget) {
    if (focusTarget.matches('h1')) focusTarget.tabIndex = -1;
    focusTarget.focus({ preventScroll: true });
  }
}

function playIntro(origin) {
  if (active || motion.matches) return;
  stopWallPainting?.();
  active = true;
  returnFocus = origin;
  wallFade?.cancel();
  intro.inert = false;
  intro.hidden = false;
  skip.hidden = false;
  document.body.classList.add('intro-active');
  stage.append(mural);
  page.forEach(element => { element.inert = true; });
  if (origin) skip.focus({ preventScroll: true });

  // Los recorridos de la máscara revelan las letras al ritmo del aerosol.
  paintedLetters.setAttribute('mask', 'url(#paint-mask)');
  traces.forEach(({ path, length }) => {
    path.style.strokeDasharray = `${length} ${length + 150}`;
    path.style.strokeDashoffset = String(length + 65);
  });
  finishMarks.forEach(mark => { mark.style.opacity = '0'; });

  const started = performance.now();
  let soundedLetter = -1;
  playSound('shake');
  function draw(now) {
    const elapsed = Math.max(0, now - started - 150);
    const progress = Math.min(1, Math.max(0, elapsed / paintTime));
    const index = Math.min(traces.length - 1, Math.floor(progress * traces.length));
    const settling = Math.max(0, Math.min(1, (elapsed - paintTime) / settleTime));
    const { path, length } = traces[index];
    const lineProgress = Math.min(1, progress * traces.length - index);
    if (soundedLetter !== index && lineProgress >= .025 && lineProgress < .68 && playSound('spray')) soundedLetter = index;
    traces.forEach((trace, traceIndex) => {
      if (traceIndex < index) trace.path.style.strokeDashoffset = '0';
    });
    path.style.strokeDashoffset = String((length + 65) * (1 - lineProgress));
    const point = path.getPointAtLength(length * lineProgress);
    showMural(index, point, progress, settling);
    finishMarks.forEach(mark => { mark.style.opacity = String(Math.max(0, (progress - .82) / .18)); });

    if (settling === 1) endIntro();
    else animationFrame = requestAnimationFrame(draw);
  }
  draw(started);
}

if (typeof mural.animate === 'function') {
  replay.hidden = motion.matches;
  replay.addEventListener('click', () => playIntro(replay));
  skip.addEventListener('click', () => endIntro(false));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && active) endIntro(false);
  });
  motion.addEventListener('change', () => {
    replay.hidden = motion.matches;
    if (motion.matches) endIntro(false);
  });

  let firstVisit = true;
  try {
    firstVisit = sessionStorage.getItem(sessionKey) === null;
    sessionStorage.setItem(sessionKey, 'true');
  } catch {
    // La intro sigue disponible si el navegador bloquea el almacenamiento de sesión.
  }
  // Si el tiempo de espera venció, no interrumpas una portada ya visible.
  if (firstVisit && !location.hash && document.documentElement.classList.contains('preparing')) playIntro(null);
}
