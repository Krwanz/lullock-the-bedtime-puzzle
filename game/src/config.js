// Lullock tuning and art direction: one calm palette, one gentle pace.
// Everything the session needs to feel unhurried lives here, so the rest
// of the game only reads numbers, never invents them.

export const CONFIG = {
  // Eight lights to settle, one slow turn at a time.
  moteCount: 8,
  // The wheel never spins fast: radians per second at full drag.
  maxTurnSpeed: 0.45,
  // How close a mote must drift to its hollow before it settles (radians).
  settleArc: 0.07,
  // How long a settling mote glides home (seconds).
  settleGlide: 0.7,
  // Breathing cue: slow breaths in and out, then goodnight.
  breathInSeconds: 4,
  breathOutSeconds: 6,
  breathsToClose: 3,
  // Canvas play area.
  width: 1280,
  height: 720,
};

// Dusk at the start of a session, deep night by its end. The veil deepens
// with every light that finds its rest; nothing ever jumps.
export const SKY = {
  topStart: '#2c3560',
  topEnd: '#070a18',
  bottomStart: '#6b5570',
  bottomEnd: '#0d1126',
  veilStart: 0.12,
  veilEnd: 0.78,
  starStart: 0.25,
  starEnd: 1.0,
};

// The eight lights. Each has a hollow with the same mark, so the player
// matches mark to mark while the wheel turns.
export const MOTES = [
  { key: 'moon', label: 'moon', chime: 523.25 },
  { key: 'star', label: 'star', chime: 493.88 },
  { key: 'cloud', label: 'cloud', chime: 466.16 },
  { key: 'feather', label: 'feather', chime: 440.0 },
  { key: 'drop', label: 'drop', chime: 415.3 },
  { key: 'leaf', label: 'leaf', chime: 392.0 },
  { key: 'bell', label: 'bell', chime: 369.99 },
  { key: 'shell', label: 'shell', chime: 349.23 },
];

// Soft gold for the lights, dim ember for lights at rest.
export const MOTECOLOURS = {
  glow: '#f2d492',
  core: '#fff6dd',
  rest: '#8a6f4d',
  hollow: '#5d6a94',
};
