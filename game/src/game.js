// Turkey Run — the game itself: state machine, loop, collisions, scoring.
// One clear job: take input, move the world, decide caught or escaped,
// and tell the renderer what to draw.

import {
  VIEW_W, VIEW_H, GROUND_Y, ESCAPE_DISTANCE, START_LIVES, START_GAP, MAX_GAP,
  BASE_SCROLL, SCROLL_PER_METER, MAX_SCROLL, GAP_SHRINK_BASE, GAP_SHRINK_PER_STAGE,
  HIT_GAP_LOSS, STUMBLE_SECONDS, CORN_GAP_GAIN, FEATHER_GAP_GAIN, CLEAN_DODGE_GAP_GAIN,
  HIDE_GAP_GAIN, HIDE_SECONDS, CORN_SCORE, FEATHER_SCORE, DODGE_SCORE, PIE_SCORE,
  stageIndexFor,
  stageFor,
} from './config.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { World } from './world.js';
import { Renderer } from './render.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';

export class Game {
  constructor(canvas, random = Math.random) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.random = random;
    this.input = new Input(canvas);
    this.sounds = new SoundBank();
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.world = new World(random);
    this.renderer = new Renderer();
    this.state = 'title'; // title | playing | paused | caught | escaped
    this.time = 0;
    this.score = 0;
    this.distance = 0;
    this.lives = START_LIVES;
    this.scrollSpeed = BASE_SCROLL;
    this.cornCollected = 0;
    this.feathersCollected = 0;
    this.dodges = 0;
    this.toast = '';
    this.toastTimer = 0;
    this.best = 0;
    this.bestScore = 0;
    this.newBest = false;
    this.shake = 0;
    this.lastTimestamp = 0;
    this.running = false;
    this.loadBest();
  }

  loadBest() {
    try {
      this.best = Number(window.localStorage.getItem('turkey-run-best') || 0);
      this.bestScore = Number(window.localStorage.getItem('turkey-run-best-score') || 0);
    } catch {
      this.best = 0;
      this.bestScore = 0;
    }
  }

  saveBest() {
    this.newBest = false;
    if (this.distance > this.best) {
      this.best = this.distance;
      this.newBest = true;
    }
    if (this.score > this.bestScore) this.bestScore = this.score;
    try {
      window.localStorage.setItem('turkey-run-best', String(this.best));
      window.localStorage.setItem('turkey-run-best-score', String(this.bestScore));
    } catch {
      // A browser without storage still plays fine.
    }
  }

  startRun() {
    this.turkey.reset();
    this.farmer.reset();
    this.world.reset();
    this.state = 'playing';
    this.score = 0;
    this.distance = 0;
    this.lives = START_LIVES;
    this.scrollSpeed = BASE_SCROLL;
    this.cornCollected = 0;
    this.feathersCollected = 0;
    this.dodges = 0;
    this.toast = '';
    this.toastTimer = 0;
    this.shake = 0;
    this.sounds.ensure();
    this.sounds.gobble();
  }

  endRun(escaped) {
    this.state = escaped ? 'escaped' : 'caught';
    this.saveBest();
    if (escaped) this.sounds.escaped();
    else this.sounds.caught();
  }

  showToast(text) {
    this.toast = text;
    this.toastTimer = 1.6;
  }

  loseLife(hazardKind) {
    if (this.turkey.invulnerableTimer > 0) return;
    this.lives -= 1;
    this.turkey.stumble();
    this.farmer.gap = Math.max(0, this.farmer.gap - HIT_GAP_LOSS);
    this.shake = 12;
    this.sounds.hit();
    if (hazardKind === 'oven') this.showToast('TOO HOT! The oven singed your feathers!');
    else if (hazardKind === 'knife') this.showToast('THE KNIFE! That was inches away!');
    else if (hazardKind === 'dog') this.showToast('The guard dog nipped your tail!');
    else if (hazardKind === 'trap') this.showToast('A BEAR TRAP! Ouch!');
    else this.showToast('OUCH! You stumbled — the farmer gains!');
    if (this.lives <= 0) this.endRun(false);
  }

  update(dt) {
    this.time += dt;
    if (this.toastTimer > 0) this.toastTimer -= dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 30);

    if (this.state === 'title' || this.state === 'caught' || this.state === 'escaped') {
      // Gentle idle scenery behind the menus.
      this.world.update(dt, 0, 60, 0);
      if (this.input.confirmPressed()) this.startRun();
      if (this.input.mutePressed()) this.sounds.toggleMute();
      this.input.endFrame();
      return;
    }

    if (this.state === 'paused') {
      if (this.input.pausePressed() || this.input.confirmPressed()) this.state = 'playing';
      if (this.input.mutePressed()) this.sounds.toggleMute();
      this.input.endFrame();
      return;
    }

    // --- playing ---
    if (this.input.pausePressed()) {
      this.state = 'paused';
      this.input.endFrame();
      return;
    }
    if (this.input.mutePressed()) this.sounds.toggleMute();

    const stageIdx = stageIndexFor(this.distance);
    const targetScroll = Math.min(MAX_SCROLL, BASE_SCROLL + this.distance * SCROLL_PER_METER);
    const stumbling = this.turkey.stumbleTimer > 0;
    this.scrollSpeed = stumbling ? targetScroll * 0.45 : targetScroll;

    if (this.input.jumpPressed()) this.turkey.jump(this.sounds);
    this.turkey.update(dt, this.scrollSpeed, this.input.duckHeld());

    this.distance += (this.scrollSpeed * dt) / 18;
    this.score += this.scrollSpeed * dt * 0.045;

    // Hide in a haystack when one is near and the farmer is closing in.
    if (this.input.hidePressed() && !this.turkey.hidden) {
      const near = this.world.haystacks.find((h) => Math.abs(h.x - this.turkey.x) < 130 && !h.used);
      if (near) {
        near.used = true;
        this.turkey.hide(HIDE_SECONDS);
        this.farmer.gap = Math.min(MAX_GAP, this.farmer.gap + HIDE_GAP_GAIN);
        this.showToast('Hidden in the hay! The farmer runs right past...');
        this.sounds.hide();
      }
    }

    const shrinkRate = GAP_SHRINK_BASE + stageIdx * GAP_SHRINK_PER_STAGE;
    const sprint = this.farmer.update(dt, shrinkRate, this.turkey.hidden, this.scrollSpeed);
    if (sprint === 'sprint') this.sounds.sprintWarning();

    // The farmer sometimes trips over a hay bale the turkey just cleared.
    if (this.random() < dt * 0.02 && this.farmer.state === 'chase' && this.farmer.gap < 12) {
      this.farmer.trip();
      this.showToast('HE TRIPPED! RUN!');
    }

    this.world.update(dt, this.distance, this.scrollSpeed, this.turkey.x);

    // Collisions with hazards.
    const turkeyBox = this.world.turkeyBox(this.turkey);
    for (const hazard of this.world.hazards) {
      if (hazard.hit) continue;
      const box = this.world.hazardBox(hazard);
      if (!box) continue;
      if (this.turkey.hidden) continue;
      if (World.overlaps(turkeyBox, box)) {
        hazard.hit = true;
        this.loseLife(hazard.kind);
        if (this.state !== 'playing') break;
      } else if (!hazard.passed && hazard.x + hazard.w / 2 < this.turkey.x - 40) {
        hazard.passed = true;
        this.dodges += 1;
        this.score += DODGE_SCORE;
        this.farmer.gap = Math.min(MAX_GAP, this.farmer.gap + CLEAN_DODGE_GAP_GAIN);
        if (this.dodges % 5 === 0) {
          this.showToast(`${this.dodges} clean dodges! The farmer is losing ground!`);
          this.sounds.dodge();
        }
      }
    }

    // Pickups.
    for (const pickup of this.world.pickups) {
      if (pickup.taken) continue;
      const box = { x: pickup.x - 18, y: pickup.y - 22, w: 36, h: 44 };
      if (World.overlaps(turkeyBox, box)) {
        pickup.taken = true;
        if (pickup.kind === 'corn') {
          this.cornCollected += 1;
          this.score += CORN_SCORE;
          this.farmer.gap = Math.min(MAX_GAP, this.farmer.gap + CORN_GAP_GAIN);
          this.sounds.corn();
        } else if (pickup.kind === 'feather') {
          this.feathersCollected += 1;
          this.score += FEATHER_SCORE;
          this.farmer.gap = Math.min(MAX_GAP, this.farmer.gap + FEATHER_GAP_GAIN);
          this.showToast('GOLDEN FEATHER! +50 — the farmer loses you in the leaves!');
          this.sounds.feather();
        } else {
          this.lives = Math.min(START_LIVES, this.lives + 1);
          this.score += PIE_SCORE;
          this.showToast('PUMPKIN PIE! +1 life. Sweet revenge.');
          this.sounds.pie();
        }
      }
    }

    // Caught or escaped?
    if (this.farmer.caught && this.state === 'playing') {
      this.endRun(false);
    } else if (this.distance >= ESCAPE_DISTANCE && this.state === 'playing') {
      this.endRun(true);
    }

    this.sounds.update(dt, true);
    this.input.endFrame();
  }

  draw() {
    const ctx = this.ctx;
    ctx.save();
    if (this.shake > 0) {
      ctx.translate((this.random() - 0.5) * this.shake, (this.random() - 0.5) * this.shake);
    }
    const stage = stageFor(this.distance);
    // The escape ends in the forest, not the kitchen: when the turkey is
    // free, the world behind the end screen turns green and safe.
    const shownStage = this.state === 'escaped'
      ? {
          ...stage,
          id: 'forest',
          skyTop: '#2f6b3a', skyMid: '#5d8a3a', skyBottom: '#e8a33d',
          ground: '#3a5d23', groundTop: '#5d8a3a',
        }
      : stage;
    this.renderer.drawBackground(ctx, this.world, shownStage, this.distance);

    for (const hay of this.world.haystacks) this.renderer.drawHaystack(ctx, hay);
    for (const pickup of this.world.pickups) this.renderer.drawPickup(ctx, pickup);
    for (const hazard of this.world.hazards) this.renderer.drawHazard(ctx, hazard);

    this.farmer.draw(ctx, this.time);
    this.turkey.draw(ctx, this.time);

    if (this.state === 'playing' || this.state === 'paused') {
      this.renderer.drawHud(ctx, this);
    }
    if (this.state === 'title') this.renderer.drawTitle(ctx, this);
    if (this.state === 'paused') this.renderer.drawPause(ctx);
    if (this.state === 'caught') this.renderer.drawEnd(ctx, this, false);
    if (this.state === 'escaped') this.renderer.drawEnd(ctx, this, true);
    ctx.restore();
  }

  currentStage() {
    const { stageFor } = Game.stageModule;
    return stageFor(this.distance);
  }

  frame(timestamp) {
    if (!this.running) return;
    const dt = Math.min(0.05, (timestamp - this.lastTimestamp) / 1000 || 0.016);
    this.lastTimestamp = timestamp;
    this.update(dt);
    this.draw();
    requestAnimationFrame((t) => this.frame(t));
  }

  start() {
    this.running = true;
    this.lastTimestamp = 0;
    requestAnimationFrame((t) => this.frame(t));
  }
}
