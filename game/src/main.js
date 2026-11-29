// Lullock main: wires the world, the renderer, the hand and the sound
// together and runs one slow loop. The canvas is fixed at 1280 by 720 and
// scaled by CSS, so the picture is the same on every desktop window.
// In screenshot mode (?shot=) the clock is frozen, so the still is exact.

import { CONFIG } from './config.js';
import { LullockWorld } from './world.js';
import { LullockRender } from './render.js';
import { LullockInput } from './input.js';
import { LullabyAudio } from './audio.js';
import { readShotParams, poseForShot } from './shots.js';

const canvas = document.getElementById('stage');
const hint = document.getElementById('hint');
const progress = document.getElementById('progress');
const soundButton = document.getElementById('sound');
const againButton = document.getElementById('again');

const { shot, seed } = readShotParams();
const world = new LullockWorld(Number.isFinite(seed) ? seed : 7);
const render = new LullockRender(canvas);
const audio = new LullabyAudio();

let frozenTime = null;
if (shot) {
  const posed = poseForShot(world, shot);
  frozenTime = posed.frozenTime;
  world.time = frozenTime;
  document.body.classList.add('shot');
}

let seedCounter = seed + 1;

function refreshHud() {
  const settled = world.settledCount;
  const total = CONFIG.moteCount;
  progress.textContent = settled === 0
    ? 'no light at rest yet'
    : settled < total
      ? `${settled} of ${total} lights at rest`
      : 'every light is at rest';
  if (world.phase === 'breathing') {
    hint.textContent = 'slow breaths now — in through the nose, out through the mouth';
  } else if (world.phase === 'goodnight') {
    hint.textContent = 'goodnight — tap or press R to begin again';
  } else if (settled === 0) {
    hint.textContent = 'drag the wheel, slowly — match each light to the hollow with its mark';
  } else {
    hint.textContent = 'gently now — the room dims as each light finds its rest';
  }
  againButton.hidden = world.phase !== 'goodnight';
}

function restart() {
  world.restart(seedCounter);
  seedCounter += 1;
  audio.setDim(0);
  refreshHud();
}

new LullockInput(canvas, {
  onTurn(delta) {
    if (world.phase === 'breathing' || world.phase === 'goodnight') return;
    world.dragTurn(delta);
  },
  onFirstGesture() {
    audio.unlock();
  },
  onRestart() {
    restart();
  },
  onMute() {
    const muted = audio.toggleMute();
    soundButton.textContent = muted ? 'sound: off (M)' : 'sound: on (M)';
  },
});

soundButton.addEventListener('click', () => {
  audio.unlock();
  const muted = audio.toggleMute();
  soundButton.textContent = muted ? 'sound: off (M)' : 'sound: on (M)';
});

againButton.addEventListener('click', () => {
  restart();
});

let lastNow = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastNow) / 1000);
  lastNow = now;
  if (frozenTime === null) {
    const settledList = world.step(dt);
    if (settledList.length > 0) {
      for (const settled of settledList) {
        audio.chime(settled.chime, world.settledCount, CONFIG.moteCount);
      }
      audio.setDim(world.progress());
      refreshHud();
    }
  }
  render.draw(world);
  requestAnimationFrame(frame);
}

refreshHud();
requestAnimationFrame(frame);

// For the curious: the live world, reachable from the console.
window.__lullock = { world, CONFIG };
