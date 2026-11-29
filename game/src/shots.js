// LullockShots: the three still moments the maker photographs for the
// entry — the bright opening, a half-dimmed middle, and the closing
// breathing cue. A screenshot URL carries ?shot=start|play|end and a seed,
// and the world is put exactly into that moment with a frozen clock, so
// the same URL renders the same picture every time. Normal play never
// touches this file.

import { CONFIG } from './config.js';

export function readShotParams() {
  const params = new URLSearchParams(window.location.search);
  return {
    shot: params.get('shot') || '',
    seed: Number.parseInt(params.get('seed') || '7', 10) || 7,
  };
}

// Put a fresh world into the moment a shot asks for, and hand back the
// frozen time the renderer should use for that still.
export function poseForShot(world, shot) {
  if (shot === 'start') {
    // The bright opening: no light settled, wheel at its seeded rest.
    world.wheelAngle = 0.35;
    return { frozenTime: 1.4 };
  }
  if (shot === 'play') {
    // Halfway to sleep: four lights at rest, the room half dimmed.
    const firstFour = world.motes.slice(0, 4);
    for (const mote of firstFour) {
      mote.settled = true;
      mote.glide = 1;
    }
    world.settledCount = 4;
    world.wheelAngle = 0.9;
    world.settleFlash = 0.25;
    return { frozenTime: 2.2 };
  }
  if (shot === 'end') {
    // The close: every light home, mid-breath-in on the second breath.
    for (const mote of world.motes) {
      mote.settled = true;
      mote.glide = 1;
    }
    world.settledCount = CONFIG.moteCount;
    world.phase = 'breathing';
    world.breathIndex = 1;
    world.breathPhase = 'in';
    world.breathTime = CONFIG.breathInSeconds * 0.55;
    return { frozenTime: 3.0 };
  }
  return { frozenTime: null };
}
