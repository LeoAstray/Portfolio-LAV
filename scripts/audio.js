const soundButtons = document.querySelectorAll('.sound-toggle');
const soundStatus = document.querySelector('#sound-status');
const AudioEngine = window.AudioContext || window.webkitAudioContext;

// Grabaciones CC0 de Freesound: wolfdoctor (555112) y getwecked (764685).
const sounds = {
  spray: { path: 'assets/audio/aerosol.mp3', offset: .24, duration: .56, volume: .52 },
  shake: { path: 'assets/audio/can-rattle.mp3', offset: .895, duration: .31, volume: 2.35 }
};
const playingSounds = new Set();
let soundEnabled = false;
let soundRequest = 0;
let audio;
let audioBuffers;
let audioLoading;
let wallSpray;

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

// El aerosol del muro se reproduce en bucle y se desvanece al soltar.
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

// Cada pulsación invalida el resultado de una activación anterior todavía pendiente.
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
      else if (!document.body.classList.contains('intro-active')) playSound('shake');
    }
  } catch {
    audioLoading = undefined;
    if (request !== soundRequest) return;
    soundEnabled = false;
    reflectSound();
    soundStatus.textContent = 'No se pudo activar el sonido. Puedes volver a intentarlo.';
  }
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

export { playSound, stopSound, startWallSpray, stopWallSpray };
