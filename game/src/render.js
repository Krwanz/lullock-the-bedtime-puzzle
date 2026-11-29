// LullockRender: everything the eye sees, drawn on one canvas. A dusk sky
// that deepens into night as lights settle; a still outer ring of hollows;
// a slow wheel carrying eight glowing lights; a veil that dims the room;
// and, at the end, one breathing circle and the word goodnight. Colours
// stay low-contrast and soft throughout, so the scene stays readable as
// it darkens and never flashes.

import { CONFIG, SKY, MOTECOLOURS } from './config.js';

const TAU = Math.PI * 2;
const CENTRE_X = 640;
const CENTRE_Y = 372;
const WHEEL_RADIUS = 208;
const HOLLOW_RADIUS = 302;
const MOTE_RADIUS = 30;

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixColour(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return `rgb(${Math.round(lerp(ca[0], cb[0], t))}, ${Math.round(lerp(ca[1], cb[1], t))}, ${Math.round(lerp(ca[2], cb[2], t))})`;
}

// One mark per light, drawn small inside its orb and faintly inside its
// hollow, so the player matches mark to mark.
function drawMark(ctx, key, x, y, size, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = colour;
  ctx.fillStyle = colour;
  ctx.lineWidth = Math.max(1.5, size * 0.09);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const s = size;
  if (key === 'moon') {
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.5, Math.PI * 0.35, Math.PI * 1.65);
    ctx.arc(s * 0.22, -s * 0.08, s * 0.42, Math.PI * 1.55, Math.PI * 0.45, true);
    ctx.closePath();
    ctx.fill();
  } else if (key === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 4; i += 1) {
      const a = -Math.PI / 2 + (i * Math.PI) / 2;
      const tipX = Math.cos(a) * s * 0.55;
      const tipY = Math.sin(a) * s * 0.55;
      if (i === 0) ctx.moveTo(tipX, tipY);
      else ctx.lineTo(tipX, tipY);
      const mid = a + Math.PI / 4;
      ctx.lineTo(Math.cos(mid) * s * 0.16, Math.sin(mid) * s * 0.16);
    }
    ctx.closePath();
    ctx.fill();
  } else if (key === 'cloud') {
    ctx.beginPath();
    ctx.arc(-s * 0.28, s * 0.08, s * 0.26, Math.PI * 0.5, Math.PI * 1.5);
    ctx.arc(-s * 0.05, -s * 0.16, s * 0.3, Math.PI * 0.9, Math.PI * 1.9);
    ctx.arc(s * 0.26, s * 0.05, s * 0.27, Math.PI * 1.5, Math.PI * 0.5);
    ctx.closePath();
    ctx.fill();
  } else if (key === 'feather') {
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.55);
    ctx.quadraticCurveTo(s * 0.5, -s * 0.1, s * 0.08, s * 0.5);
    ctx.quadraticCurveTo(-s * 0.28, s * 0.05, 0, -s * 0.55);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.4);
    ctx.lineTo(0, s * 0.42);
    ctx.strokeStyle = 'rgba(10, 14, 31, 0.55)';
    ctx.stroke();
  } else if (key === 'drop') {
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.55);
    ctx.quadraticCurveTo(s * 0.42, s * 0.05, 0, s * 0.5);
    ctx.quadraticCurveTo(-s * 0.42, s * 0.05, 0, -s * 0.55);
    ctx.fill();
  } else if (key === 'leaf') {
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.55);
    ctx.quadraticCurveTo(s * 0.5, 0, 0, s * 0.55);
    ctx.quadraticCurveTo(-s * 0.5, 0, 0, -s * 0.55);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.45);
    ctx.lineTo(0, s * 0.45);
    ctx.strokeStyle = 'rgba(10, 14, 31, 0.55)';
    ctx.stroke();
  } else if (key === 'bell') {
    ctx.beginPath();
    ctx.moveTo(-s * 0.34, s * 0.28);
    ctx.quadraticCurveTo(-s * 0.34, -s * 0.42, 0, -s * 0.42);
    ctx.quadraticCurveTo(s * 0.34, -s * 0.42, s * 0.34, s * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, s * 0.42, s * 0.12, 0, TAU);
    ctx.fill();
  } else {
    // shell: a small fan of ridges.
    ctx.beginPath();
    ctx.moveTo(0, s * 0.3);
    ctx.quadraticCurveTo(-s * 0.5, -s * 0.1, -s * 0.32, -s * 0.42);
    ctx.quadraticCurveTo(0, -s * 0.55, s * 0.32, -s * 0.42);
    ctx.quadraticCurveTo(s * 0.5, -s * 0.1, 0, s * 0.3);
    ctx.fill();
    ctx.beginPath();
    for (let i = -1; i <= 1; i += 1) {
      ctx.moveTo(0, s * 0.28);
      ctx.lineTo(i * s * 0.3, -s * 0.38);
    }
    ctx.strokeStyle = 'rgba(10, 14, 31, 0.45)';
    ctx.stroke();
  }
  ctx.restore();
}

export class LullockRender {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  draw(world) {
    const ctx = this.ctx;
    const p = world.progress();
    const { width, height } = CONFIG;
    ctx.clearRect(0, 0, width, height);

    this.drawSky(ctx, p, world);
    this.drawMoon(ctx, p);
    if (world.phase === 'breathing' || world.phase === 'goodnight') {
      this.drawBreathing(ctx, world, p);
    } else {
      this.drawRing(ctx, world, p);
      this.drawWheel(ctx, world, p);
    }
    this.drawVeil(ctx, p, world);
  }

  drawSky(ctx, p, world) {
    const { width, height } = CONFIG;
    const top = mixColour(SKY.topStart, SKY.topEnd, p);
    const bottom = mixColour(SKY.bottomStart, SKY.bottomEnd, p);
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, top);
    grad.addColorStop(1, bottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Stars wake as the room dims.
    const starAlpha = lerp(SKY.starStart, SKY.starEnd, p);
    for (const star of world.stars) {
      const twinkle = 0.55 + 0.45 * Math.sin(world.time * star.pace + star.twinkle);
      ctx.globalAlpha = starAlpha * twinkle;
      ctx.fillStyle = '#e8ecff';
      ctx.beginPath();
      ctx.arc(star.x * width, star.y * height, star.size, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  drawMoon(ctx, p) {
    const x = 1080;
    const y = 108;
    const glow = ctx.createRadialGradient(x, y, 10, x, y, 120);
    glow.addColorStop(0, `rgba(240, 228, 190, ${0.5 - p * 0.3})`);
    glow.addColorStop(1, 'rgba(240, 228, 190, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 120, y - 120, 240, 240);
    ctx.fillStyle = mixColour('#f4e8c0', '#c9c2a8', p);
    ctx.beginPath();
    ctx.arc(x, y, 42, 0, TAU);
    ctx.fill();
    ctx.fillStyle = mixColour(SKY.topStart, SKY.topEnd, p);
    ctx.beginPath();
    ctx.arc(x + 18, y - 8, 38, 0, TAU);
    ctx.fill();
  }

  drawRing(ctx, world, p) {
    // The still outer ring, with one hollow per light.
    ctx.save();
    ctx.translate(CENTRE_X, CENTRE_Y);
    ctx.strokeStyle = 'rgba(190, 200, 235, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, HOLLOW_RADIUS, 0, TAU);
    ctx.stroke();
    for (const hollow of world.hollows) {
      const x = Math.cos(hollow.angle) * HOLLOW_RADIUS;
      const y = Math.sin(hollow.angle) * HOLLOW_RADIUS;
      const mote = world.motes.find((m) => m.key === hollow.key);
      const settled = mote && mote.settled;
      ctx.globalAlpha = settled ? 0.95 : 0.55;
      ctx.strokeStyle = MOTECOLOURS.hollow;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 40, 0, TAU);
      ctx.stroke();
      drawMark(ctx, hollow.key, x, y, 30, settled ? MOTECOLOURS.rest : 'rgba(150, 165, 205, 0.8)');
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  drawWheel(ctx, world, p) {
    ctx.save();
    ctx.translate(CENTRE_X, CENTRE_Y);
    // The wheel itself: two soft rings and a hub, turning as one.
    ctx.rotate(world.wheelAngle);
    ctx.strokeStyle = 'rgba(214, 196, 150, 0.5)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 0, WHEEL_RADIUS, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(214, 196, 150, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, WHEEL_RADIUS - 34, 0, TAU);
    ctx.stroke();
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * TAU;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 52, Math.sin(a) * 52);
      ctx.lineTo(Math.cos(a) * (WHEEL_RADIUS - 8), Math.sin(a) * (WHEEL_RADIUS - 8));
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(214, 196, 150, 0.35)';
    ctx.beginPath();
    ctx.arc(0, 0, 46, 0, TAU);
    ctx.fill();
    drawMark(ctx, 'moon', 0, 0, 44, 'rgba(20, 26, 50, 0.8)');

    // The lights ride the wheel until each finds its hollow.
    for (const mote of world.motes) {
      if (mote.settled) continue;
      const sway = Math.sin(mote.drift) * 0.012;
      const a = mote.wheelAngle + sway;
      const x = Math.cos(a) * WHEEL_RADIUS;
      const y = Math.sin(a) * WHEEL_RADIUS;
      const glow = ctx.createRadialGradient(x, y, 4, x, y, 64);
      glow.addColorStop(0, 'rgba(242, 212, 146, 0.55)');
      glow.addColorStop(1, 'rgba(242, 212, 146, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 64, y - 64, 128, 128);
      ctx.fillStyle = MOTECOLOURS.core;
      ctx.beginPath();
      ctx.arc(x, y, MOTE_RADIUS, 0, TAU);
      ctx.fill();
      drawMark(ctx, mote.key, x, y, 30, '#3a3350');
    }
    ctx.restore();

    // Lights at rest glow faintly in their hollows, dim embers now.
    for (const mote of world.motes) {
      if (!mote.settled) continue;
      const home = mote.glide < 1 ? mote.glide : 1;
      const fromA = mote.wheelAngle + world.wheelAngle;
      const toA = mote.homeAngle;
      // The light settles only a breath away from home, so the glide is a
      // short easing along the shortest arc, never a swing around the wheel.
      const a = fromA + angleGap(toA, fromA) * home;
      const radius = lerp(WHEEL_RADIUS, HOLLOW_RADIUS, home);
      const x = CENTRE_X + Math.cos(a) * radius;
      const y = CENTRE_Y + Math.sin(a) * radius;
      const ember = ctx.createRadialGradient(x, y, 2, x, y, 52);
      ember.addColorStop(0, `rgba(200, 160, 100, ${0.35 + world.settleFlash * 0.3})`);
      ember.addColorStop(1, 'rgba(200, 160, 100, 0)');
      ctx.fillStyle = ember;
      ctx.fillRect(x - 52, y - 52, 104, 104);
      ctx.fillStyle = MOTECOLOURS.rest;
      ctx.beginPath();
      ctx.arc(x, y, MOTE_RADIUS - 6, 0, TAU);
      ctx.fill();
      drawMark(ctx, mote.key, x, y, 26, '#241d33');
    }
  }

  drawVeil(ctx, p, world) {
    // The dimming veil: a slow, even darkening, never a jump.
    const alpha = lerp(SKY.veilStart, SKY.veilEnd, p);
    const { width, height } = CONFIG;
    const grad = ctx.createRadialGradient(640, 372, 180, 640, 372, 720);
    grad.addColorStop(0, `rgba(4, 6, 16, ${alpha * 0.55})`);
    grad.addColorStop(1, `rgba(4, 6, 16, ${alpha})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
    // One last soft flash when a light settles, then it fades.
    if (world.settleFlash > 0) {
      ctx.fillStyle = `rgba(242, 212, 146, ${world.settleFlash * 0.05})`;
      ctx.fillRect(0, 0, width, height);
    }
  }

  drawBreathing(ctx, world, p) {
    const amount = world.breathAmount();
    // The circle grows as you breathe in and shrinks as you breathe out.
    const radius = world.breathPhase === 'in'
      ? lerp(70, 168, amount)
      : lerp(168, 70, amount);
    const glow = ctx.createRadialGradient(CENTRE_X, CENTRE_Y, 10, CENTRE_X, CENTRE_Y, radius + 90);
    glow.addColorStop(0, 'rgba(214, 196, 150, 0.5)');
    glow.addColorStop(0.6, 'rgba(150, 165, 205, 0.16)');
    glow.addColorStop(1, 'rgba(150, 165, 205, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(CENTRE_X, CENTRE_Y, radius + 90, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(232, 220, 180, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(CENTRE_X, CENTRE_Y, radius, 0, TAU);
    ctx.stroke();

    ctx.textAlign = 'center';
    if (world.phase === 'breathing') {
      ctx.fillStyle = 'rgba(235, 230, 210, 0.92)';
      ctx.font = 'italic 34px Georgia, serif';
      ctx.fillText(world.breathPhase === 'in' ? 'breathe in…' : 'breathe out…', CENTRE_X, CENTRE_Y + 12);
      ctx.font = '15px system-ui, sans-serif';
      ctx.fillStyle = 'rgba(200, 205, 225, 0.6)';
      ctx.fillText(`breath ${world.breathIndex + 1} of ${CONFIG.breathsToClose}`, CENTRE_X, CENTRE_Y + radius + 44);
    } else {
      ctx.fillStyle = 'rgba(240, 234, 214, 0.95)';
      ctx.font = 'italic 44px Georgia, serif';
      ctx.fillText('Goodnight.', CENTRE_X, CENTRE_Y - 6);
      ctx.font = '16px system-ui, sans-serif';
      ctx.fillStyle = 'rgba(200, 205, 225, 0.65)';
      ctx.fillText('every light is at rest — tap or press R to begin again', CENTRE_X, CENTRE_Y + 34);
    }
  }
}
