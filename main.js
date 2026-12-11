const mural = document.querySelector('#mural');
const muralPosition = mural.parentElement;
const intro = document.querySelector('#intro');
const stage = document.querySelector('#intro-stage');
const skip = document.querySelector('.intro-skip');
const replay = document.querySelector('.replay');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const soundButtons = document.querySelectorAll('.sound-toggle');
const soundStatus = document.querySelector('#sound-status');
const AudioEngine = window.AudioContext || window.webkitAudioContext;

// Grabaciones CC0 de Freesound: wolfdoctor (555112) y getwecked (764685).
const sounds = {
  spray: { path: 'assets/aerosol.mp3', offset: .24, duration: .56, volume: .52 },
  shake: { path: 'assets/can-rattle.mp3', offset: .895, duration: .31, volume: 2.35 }
};
const playingSounds = new Set();
let soundEnabled = false;
let soundRequest = 0;
let audio;
let audioBuffers;
let audioLoading;
let wallSpray;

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

function canPlaySound() {
  return soundEnabled && !document.hidden && audioBuffers && audio.state === 'running';
}

function playSound(name) {
  if (!canPlaySound()) return false;
  const { offset, duration, volume } = sounds[name];
  const source = audio.createBufferSource();
  const level = audio.createGain();
  const start = audio.currentTime;
  const stop = start + duration;

  source.buffer = audioBuffers[name];
  level.gain.setValueAtTime(0, start);
  level.gain.linearRampToValueAtTime(volume, start + .025);
  level.gain.setValueAtTime(volume, stop - .075);
  level.gain.linearRampToValueAtTime(0, stop);
  source.connect(level).connect(audio.destination);
  playingSounds.add(source);
  source.onended = () => {
    playingSounds.delete(source);
    source.disconnect();
    level.disconnect();
  };
  source.start(start, offset, duration);
  return true;
}

function stopSound() {
  stopWallSpray();
  playingSounds.forEach(source => source.stop());
  playingSounds.clear();
}

function startWallSpray() {
  if (wallSpray || !canPlaySound()) return;
  const { offset, duration, volume } = sounds.spray;
  const source = audio.createBufferSource();
  const level = audio.createGain();
  const now = audio.currentTime;
  source.buffer = audioBuffers.spray;
  source.loop = true;
  source.loopStart = offset + .05;
  source.loopEnd = offset + duration;
  level.gain.setValueAtTime(0, now);
  level.gain.linearRampToValueAtTime(volume * .84, now + .045);
  source.connect(level).connect(audio.destination);
  source.onended = () => {
    source.disconnect();
    level.disconnect();
  };
  wallSpray = { source, level };
  source.start(now, offset);
}

function stopWallSpray() {
  if (!wallSpray) return;
  const { source, level } = wallSpray;
  const now = audio.currentTime;
  wallSpray = null;
  level.gain.cancelScheduledValues(now);
  level.gain.setTargetAtTime(0, now, .015);
  source.stop(now + .065);
}

function reflectSound(busy = false) {
  soundButtons.forEach(button => {
    button.setAttribute('aria-pressed', String(soundEnabled));
    button.setAttribute('aria-busy', String(busy));
  });
}

async function toggleSound() {
  const request = ++soundRequest;
  soundEnabled = !soundEnabled;
  soundStatus.textContent = '';
  reflectSound(soundEnabled && !audioBuffers);
  if (!soundEnabled) {
    stopSound();
    return;
  }

  try {
    audio ??= new AudioEngine();
    const resumed = audio.resume();
    audioLoading ??= Promise.all(Object.entries(sounds).map(async ([name, { path }]) => {
      const response = await fetch(path);
      if (!response.ok) throw new Error('No se pudo cargar el sonido');
      return [name, await audio.decodeAudioData(await response.arrayBuffer())];
    })).then(entries => { audioBuffers = Object.fromEntries(entries); });
    await Promise.all([resumed, audioLoading]);
    if (request === soundRequest) {
      reflectSound();
      if (document.body.classList.contains('is-painting-wall')) startWallSpray();
      else if (!active) playSound('shake');
    }
  } catch {
    audioLoading = undefined;
    if (request !== soundRequest) return;
    soundEnabled = false;
    reflectSound();
    soundStatus.textContent = 'No se pudo activar el sonido. Puedes volver a intentarlo.';
  }
}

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
  if (!focusTarget && introFocus === skip) focusTarget = document.querySelector('#nombre');
  if (!focusTarget && intro.contains(introFocus)) focusTarget = soundButtons[0];

  paintedLetters.removeAttribute('mask');
  painter.setAttribute('transform', restingPainter);
  can.setAttribute('transform', restingCan);
  arm.forEach(piece => piece.setAttribute('d', restingArm));
  shadow.style.removeProperty('transform');
  mist.setAttribute('opacity', '0');
  finishMarks.forEach(mark => mark.style.removeProperty('opacity'));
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

if (AudioEngine) {
  soundButtons.forEach(button => {
    button.hidden = false;
    button.addEventListener('click', toggleSound);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopSound();
  });
}

const stopWallPainting = typeof setupWallPainting === 'function' ? setupWallPainting(startWallSpray, stopWallSpray) : null;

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
    // The animation is still available when session storage is disabled.
  }
  if (firstVisit && !location.hash) playIntro(null);
}

if ('IntersectionObserver' in window && !motion.matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      target.classList.add('in-view');
      observer.unobserve(target);
    });
  }, { threshold: .22 });
  document.querySelectorAll('.marked-heading, .project-poster, .record-list, .contact h2').forEach(element => observer.observe(element));
}

const pointer = document.querySelector('.street-pointer');
const hero = document.querySelector('.hero');
const wallLight = hero.querySelector('.wall-light');
const finePointer = matchMedia('(any-pointer: fine)');
let hoveredPoster;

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
