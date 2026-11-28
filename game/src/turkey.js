// Turkey Run — the player: a plucky turkey named Tom.
// One clear job: Tom's running, jumping, ducking, hiding and stumbling,
// plus the canvas art that draws him.

import { GRAVITY, GROUND_Y, JUMP_SPEED, DOUBLE_JUMP_SPEED, TURKEY_X } from './config.js';

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = TURKEY_X;
    this.y = GROUND_Y;
    this.vy = 0;
    this.onGround = true;
    this.jumpsUsed = 0;
    this.ducking = false;
    this.hidden = false;
    this.hideTimer = 0;
    this.stumbleTimer = 0;
    this.runCycle = 0;
    this.invulnerableTimer = 0;
    this.squash = 0;
  }

  get width() {
    return 64;
  }

  get height() {
    return this.ducking ? 44 : 72;
  }

  get top() {
    return this.y - this.height;
  }

  get bottom() {
    return this.y;
  }

  jump(sounds) {
    if (this.hidden) return false;
    if (this.onGround) {
      this.vy = -JUMP_SPEED;
      this.onGround = false;
      this.jumpsUsed = 1;
      this.ducking = false;
      this.squash = -0.18;
      if (sounds) sounds.jump();
      return true;
    }
    if (this.jumpsUsed < 2) {
      this.vy = -DOUBLE_JUMP_SPEED;
      this.jumpsUsed = 2;
      this.squash = -0.14;
      if (sounds) sounds.jump();
      return true;
    }
    return false;
  }

  stumble() {
    this.stumbleTimer = 0.85;
    this.invulnerableTimer = 1.8;
  }

  hide(seconds) {
    this.hidden = true;
    this.hideTimer = seconds;
    this.vy = 0;
    this.y = GROUND_Y;
    this.onGround = true;
  }

  update(dt, scrollSpeed, duckHeld) {
    this.invulnerableTimer = Math.max(0, this.invulnerableTimer - dt);
    if (this.stumbleTimer > 0) this.stumbleTimer -= dt;

    if (this.hidden) {
      this.hideTimer -= dt;
      if (this.hideTimer <= 0) this.hidden = false;
      return;
    }

    this.ducking = duckHeld && this.onGround;
    this.runCycle += dt * (scrollSpeed / 34);
    this.squash *= Math.pow(0.02, dt);
    if (Math.abs(this.squash) < 0.01) this.squash = 0;

    this.vy += GRAVITY * dt;
    this.y += this.vy * dt;
    if (this.y >= GROUND_Y) {
      if (!this.onGround) {
        this.squash = 0.22;
      }
      this.y = GROUND_Y;
      this.vy = 0;
      this.onGround = true;
      this.jumpsUsed = 0;
    }
  }

  draw(ctx, time) {
    if (this.hidden) return; // tucked inside the haystack: nothing to see
    if (this.invulnerableTimer > 0 && Math.floor(time * 14) % 2 === 0) return; // blink after a hit

    const bob = this.onGround ? Math.sin(this.runCycle * 2) * 3 : 0;
    const stretch = 1 + this.squash;
    const squashX = 1 - this.squash * 0.6;

    ctx.save();
    ctx.translate(this.x, this.y + bob);
    ctx.scale(squashX, stretch);

    const legSwing = this.onGround ? Math.sin(this.runCycle * 2) * 14 : 8;
    const airTuck = this.onGround ? 0 : -10;

    // Legs: two orange sticks mid-stride.
    ctx.strokeStyle = '#e8862e';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, -14);
    ctx.lineTo(-8 + legSwing, 0);
    ctx.moveTo(8, -14);
    ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();

    // Tail feathers: a fan of autumn colours behind the body.
    const featherColors = ['#c1440e', '#e07b39', '#e8a33d', '#8f5a2b', '#d95d39'];
    for (let i = 0; i < 5; i++) {
      const angle = -Math.PI / 2 + (i - 2) * 0.42;
      ctx.save();
      ctx.translate(-26, -46);
      ctx.rotate(angle + Math.PI / 2);
      ctx.fillStyle = featherColors[i];
      ctx.beginPath();
      ctx.ellipse(0, -26, 9, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.ellipse(0, -40, 4, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Body: a plump brown oval.
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.ellipse(0, -38, 34, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8f5a2b';
    ctx.beginPath();
    ctx.ellipse(4, -34, 26, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wing, flapping a little while running.
    const wingFlap = this.onGround ? Math.sin(this.runCycle * 2) * 0.12 : -0.5;
    ctx.save();
    ctx.translate(-4, -42);
    ctx.rotate(wingFlap);
    ctx.fillStyle = '#5d3a1a';
    ctx.beginPath();
    ctx.ellipse(-6, 0, 18, 11, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Neck and head.
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.ellipse(24, -62, 9, 16, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a4713a';
    ctx.beginPath();
    ctx.arc(30, -78, 15, 0, Math.PI * 2);
    ctx.fill();

    // Beak and wattle.
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath();
    ctx.moveTo(42, -82);
    ctx.lineTo(56, -76);
    ctx.lineTo(42, -71);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c1272d';
    ctx.beginPath();
    ctx.ellipse(36, -66, 4, 9, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Eye, bright and determined.
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(34, -82, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1d0f08';
    ctx.beginPath();
    ctx.arc(36, -82, 2.6, 0, Math.PI * 2);
    ctx.fill();

    // A little red headband, because heroes wear headbands.
    ctx.fillStyle = '#c1272d';
    ctx.fillRect(16, -90, 28, 5);

    if (this.stumbleTimer > 0) {
      // Dizzy stars circling the head after a hit.
      for (let i = 0; i < 3; i++) {
        const a = time * 6 + (i * Math.PI * 2) / 3;
        const sx = 30 + Math.cos(a) * 24;
        const sy = -92 + Math.sin(a) * 8;
        ctx.fillStyle = '#ffd23f';
        ctx.beginPath();
        ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }
}
