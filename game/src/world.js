// LullockWorld: the whole puzzle state. One wheel turns, slowly, under the
// player's hand. Eight lights ride on it, each with a hollow of the same
// mark on the still outer ring. When a light drifts close to its hollow it
// settles there, glows once, and dims to an ember. Every settled light
// dims the room a little more and quiets the sound a little more. When the
// last light is home, the wheel fades and a short breathing cue closes the
// session. There is no score, no timer, no fail state and no fast action.

import { CONFIG, MOTES } from './config.js';
import { makeRandom, shuffle } from './random.js';

const TAU = Math.PI * 2;

// Shortest signed distance between two angles, in (-PI, PI].
function angleGap(a, b) {
  let gap = (a - b) % TAU;
  if (gap > Math.PI) gap -= TAU;
  if (gap <= -Math.PI) gap += TAU;
  return gap;
}

export class LullockWorld {
  constructor(seed) {
    this.seed = seed;
    this.random = makeRandom(seed);
    this.phase = 'turning'; // 'turning' | 'settling' | 'breathing' | 'goodnight'
    this.wheelAngle = 0;
    this.wheelSpeed = 0;
    this.settledCount = 0;
    this.breathIndex = 0;
    this.breathTime = 0;
    this.breathPhase = 'in'; // 'in' | 'out'
    this.settleFlash = 0; // 0..1 glow left from the latest settle
    this.lastSettledKey = '';
    this.time = 0;
    this.stars = this.makeStars();
    const ring = this.makeRing();
    this.hollows = ring.hollows;
    this.motes = ring.motes;
  }

  makeStars() {
    const stars = [];
    for (let i = 0; i < 90; i += 1) {
      stars.push({
        x: this.random(),
        y: this.random() * 0.62,
        size: 0.6 + this.random() * 1.6,
        twinkle: this.random() * TAU,
        pace: 0.25 + this.random() * 0.5,
      });
    }
    return stars;
  }

  // The ring: hollows on the still outer circle, lights evenly spaced on
  // the wheel. Each hollow shows one light's mark, and the marks are dealt
  // to the hollows in a shuffled order, so every light starts far from the
  // hollow carrying its mark and one slow turn settles them in turn. The
  // player matches mark to mark; the shuffle is the puzzle. Both rings
  // keep their spacing by construction, so nothing ever crowds.
  makeRing() {
    // Eight hollow slots, near-evenly spaced with a small seeded nudge.
    const slots = MOTES.map((mote, i) => (i / MOTES.length) * TAU + (this.random() - 0.5) * 0.4);
    // Deal the marks to the slots in a shuffled order: slot j shows the
    // mark of mote dealt[j], whose home is slot j's angle.
    const dealt = shuffle(this.random, MOTES.map((mote, i) => i));
    const hollows = slots.map((angle, j) => ({
      key: MOTES[dealt[j]].key,
      label: MOTES[dealt[j]].label,
      angle,
      chime: MOTES[dealt[j]].chime,
    }));
    const motes = MOTES.map((mote, i) => {
      const homeAngle = slots[dealt.indexOf(i)];
      return {
        key: mote.key,
        label: mote.label,
        homeAngle,
        // Angle on the wheel, relative to the wheel's own rotation.
        wheelAngle: (i / MOTES.length) * TAU,
        chime: mote.chime,
        settled: false,
        glide: 0, // 0..1 while gliding into its hollow
        drift: this.random() * TAU,
      };
    });
    return { hollows, motes };
  }

  // How far the session has wound down, 0 at the bright opening, 1 at night.
  progress() {
    return this.settledCount / CONFIG.moteCount;
  }

  // The player asks the wheel to turn: a gentle target speed, capped.
  nudgeTurn(direction) {
    this.wheelSpeed += direction * 0.12;
    const cap = CONFIG.maxTurnSpeed;
    if (this.wheelSpeed > cap) this.wheelSpeed = cap;
    if (this.wheelSpeed < -cap) this.wheelSpeed = -cap;
  }

  // Dragging sets the speed directly from the pointer's travel.
  dragTurn(deltaRadians) {
    this.wheelSpeed = deltaRadians * 3;
    const cap = CONFIG.maxTurnSpeed;
    if (this.wheelSpeed > cap) this.wheelSpeed = cap;
    if (this.wheelSpeed < -cap) this.wheelSpeed = -cap;
  }

  // Where a mote sits on screen right now, wheel rotation included.
  moteAngle(mote) {
    return mote.wheelAngle + this.wheelAngle;
  }

  // One slow step: ease the wheel, let lights drift, settle what is home.
  // Returns every mote that settled on this step (usually none, sometimes
  // two at once when their hollows sit close together).
  step(dt) {
    this.time += dt;
    if (this.settleFlash > 0) this.settleFlash = Math.max(0, this.settleFlash - dt * 0.8);

    if (this.phase === 'breathing' || this.phase === 'goodnight') {
      this.stepBreath(dt);
      return [];
    }

    // The wheel coasts to a stop when the hand lets go: no sudden halt.
    this.wheelAngle += this.wheelSpeed * dt;
    this.wheelSpeed *= Math.pow(0.12, dt);
    if (Math.abs(this.wheelSpeed) < 0.001) this.wheelSpeed = 0;

    let settledNow = [];
    for (const mote of this.motes) {
      if (mote.settled) {
        if (mote.glide < 1) mote.glide = Math.min(1, mote.glide + dt / CONFIG.settleGlide);
        continue;
      }
      // Lights sway a breath's width on their own, so the player must
      // meet them gently rather than slam the wheel.
      mote.drift += dt * 0.15;
      const sway = Math.sin(mote.drift) * 0.012;
      const gap = Math.abs(angleGap(this.moteAngle(mote) + sway, mote.homeAngle));
      if (gap < CONFIG.settleArc) {
        mote.settled = true;
        mote.glide = 0;
        this.settledCount += 1;
        this.settleFlash = 1;
        this.lastSettledKey = mote.key;
        settledNow.push(mote);
      }
    }

    if (this.settledCount === CONFIG.moteCount) {
      this.phase = 'breathing';
      this.breathIndex = 0;
      this.breathTime = 0;
      this.breathPhase = 'in';
    }
    return settledNow;
  }

  stepBreath(dt) {
    this.breathTime += dt;
    const span = this.breathPhase === 'in' ? CONFIG.breathInSeconds : CONFIG.breathOutSeconds;
    if (this.breathTime >= span) {
      this.breathTime = 0;
      if (this.breathPhase === 'in') {
        this.breathPhase = 'out';
      } else {
        this.breathPhase = 'in';
        this.breathIndex += 1;
        if (this.breathIndex >= CONFIG.breathsToClose) this.phase = 'goodnight';
      }
    }
  }

  // 0..1 through the current breath: 0 at its start, 1 at its end.
  breathAmount() {
    const span = this.breathPhase === 'in' ? CONFIG.breathInSeconds : CONFIG.breathOutSeconds;
    return Math.min(1, this.breathTime / span);
  }

  // Fresh wheel, new sky, same calm: used by the restart key and button.
  restart(seed) {
    const fresh = new LullockWorld(seed);
    Object.assign(this, fresh);
  }
}
