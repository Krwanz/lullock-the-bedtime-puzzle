// A tiny seeded random source, so a screenshot seed replays the same sky
// and the same wheel every time. No library, no network, just mulberry32.

export function makeRandom(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick a whole number in [min, max) from a seeded source.
export function pickInt(random, min, max) {
  return min + Math.floor(random() * (max - min));
}

// Shuffle a list in place with a seeded source (Fisher-Yates).
export function shuffle(random, list) {
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const held = list[i];
    list[i] = list[j];
    list[j] = held;
  }
  return list;
}
