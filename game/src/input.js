// LullockInput: the player's hand on the wheel. Drag anywhere on the
// canvas to turn it, slowly; left and right arrows nudge it; M quiets the
// sound; R begins a fresh session. Nothing here can hurry the game: the
// wheel's speed is capped in the world, not in the hand.

export class LullockInput {
  constructor(canvas, hooks) {
    this.canvas = canvas;
    this.hooks = hooks; // { onTurn, onFirstGesture, onRestart, onMute }
    this.dragging = false;
    this.lastAngle = 0;
    this.lastX = 0;
    this.attach();
  }

  // Angle of a pointer around the canvas centre, for circular dragging.
  pointerAngle(event) {
    const rect = this.canvas.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return Math.atan2(event.clientY - cy, event.clientX - cx);
  }

  attach() {
    this.canvas.addEventListener('pointerdown', (event) => {
      this.hooks.onFirstGesture();
      this.dragging = true;
      this.lastAngle = this.pointerAngle(event);
      this.lastX = event.clientX;
      this.canvas.setPointerCapture(event.pointerId);
    });

    this.canvas.addEventListener('pointermove', (event) => {
      if (!this.dragging) return;
      const angle = this.pointerAngle(event);
      let delta = angle - this.lastAngle;
      if (delta > Math.PI) delta -= Math.PI * 2;
      if (delta < -Math.PI) delta += Math.PI * 2;
      // Near the centre the angle jumps, so fall back to horizontal travel.
      const rect = this.canvas.getBoundingClientRect();
      const dx = event.clientX - rect.left - rect.width / 2;
      const dy = event.clientY - rect.top - rect.height / 2;
      const radius = Math.hypot(dx, dy);
      if (radius < 60) delta = (event.clientX - this.lastX) / 400;
      this.lastAngle = angle;
      this.lastX = event.clientX;
      this.hooks.onTurn(delta);
    });

    const endDrag = () => {
      this.dragging = false;
    };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);

    window.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') {
        this.hooks.onFirstGesture();
        this.hooks.onTurn(-0.06);
        event.preventDefault();
      } else if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') {
        this.hooks.onFirstGesture();
        this.hooks.onTurn(0.06);
        event.preventDefault();
      } else if (event.key === 'm' || event.key === 'M') {
        this.hooks.onMute();
      } else if (event.key === 'r' || event.key === 'R') {
        this.hooks.onRestart();
      }
    });
  }
}
