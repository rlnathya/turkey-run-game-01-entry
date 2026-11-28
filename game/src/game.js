// Turkey Run — the game itself: state machine, loop, collisions, scoring.
// One clear job: take input, move the world, decide caught or escaped,
// and tell the renderer what to draw.

import {
  VIEW_W, VIEW_H, GROUND_Y, ESCAPE_DISTANCE, START_LIVES, START_GAP, MAX_GAP,
  BASE_SCROLL, SCROLL_PER_METER, MAX_SCROLL, GAP_SHRINK_BASE, GAP_SHRINK_PER_STAGE,
  HIT_GAP_LOSS, STUMBLE_SECONDS, CORN_GAP_GAIN, FEATHER_GAP_GAIN, CLEAN_DODGE_GAP_GAIN,
  HIDE_GAP_GAIN, HIDE_SECONDS, CORN_SCORE, FEATHER_SCORE, DODGE_SCORE, PIE_SCORE,
  DASH_SECONDS, DASH_SPEED_MULTIPLIER, DASH_COOLDOWN, DASH_INVULN_SECONDS,
  COMBO_WINDOW, COMBO_STEP, COMBO_MAX_BONUS,
  CLIMAX_FROM, CLIMAX_SHRINK_MULTIPLIER,
  BOSS1_AT, BOSS2_AT, BOSS_BONUS, BOSS_GAP_GAIN,
  MAGNET_SECONDS, MAGNET_RADIUS, SHIELD_SCORE, MAGNET_SCORE,
  COSTUMES,
  stageIndexFor,
  stageFor,
} from './config.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { World } from './world.js';
import { Boss } from './boss.js';
import { Renderer, INTRO_CHIPS, INTRO_START_BUTTON } from './render.js';
import { Particles, drawParticles } from './particles.js';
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
    this.boss = new Boss();
    this.boss1Done = false;
    this.boss2Done = false;
    this.bossesBeaten = 0;
    this.deathCause = '';
    this.lastDeathCause = '';
    this.deathsByKind = {};
    this.untelegraphedDeaths = 0;
    this.shieldBlocks = 0;
    this.magnetsUsed = 0;
    this.renderer = new Renderer();
    this.particles = new Particles(random);
    this.state = 'title'; // title | intro | playing | paused | caught | escaped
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
    // Gobble Dash + corn combo + the final-200 m climax.
    this.combo = 0;
    this.comboTimer = 0;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.dashesUsed = 0;
    this.climaxAnnounced = false;
    this.dustTimer = 0;
    // Costume picked on the story screen; 'headband' is Tom's everyday look.
    this.costumeIndex = 0;
    this.costume = COSTUMES[0].id;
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

  // The story screen sits between the title and the run: one short scene
  // setter, then the player picks a costume and gobbles to begin.
  showIntro() {
    this.state = 'intro';
    this.turkey.costume = this.costume;
    this.sounds.ensure();
    this.sounds.click();
  }

  pickCostume(index) {
    const clamped = ((index % COSTUMES.length) + COSTUMES.length) % COSTUMES.length;
    this.costumeIndex = clamped;
    this.costume = COSTUMES[clamped].id;
    this.turkey.costume = this.costume;
    this.sounds.click();
  }

  startRun() {
    this.turkey.reset();
    this.turkey.costume = this.costume;
    this.farmer.reset();
    this.world.reset();
    this.particles.clear();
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
    this.combo = 0;
    this.comboTimer = 0;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.dashesUsed = 0;
    this.climaxAnnounced = false;
    this.dustTimer = 0;
    this.boss.reset();
    this.boss1Done = false;
    this.boss2Done = false;
    this.bossesBeaten = 0;
    this.deathCause = '';
    this.lastDeathCause = '';
    this.deathsByKind = {};
    this.untelegraphedDeaths = 0;
    this.shieldBlocks = 0;
    this.magnetsUsed = 0;
    this.sounds.ensure();
    this.sounds.gobble();
  }

  endRun(escaped) {
    this.state = escaped ? 'escaped' : 'caught';
    if (!escaped) {
      this.deathCause = this.farmer.caught ? 'caught-by-farmer' : (this.lastDeathCause || 'unknown');
    }
    this.saveBest();
    if (escaped) this.sounds.escaped();
    else this.sounds.caught();
  }

  showToast(text) {
    this.toast = text;
    this.toastTimer = 1.6;
  }

  loseLife(hazardKind, hazard = null) {
    if (this.turkey.invulnerableTimer > 0) return;
    // The feather shield eats exactly one hit, then pops — no life lost,
    // no stumble, the farmer gains nothing.
    if (this.turkey.shield) {
      this.turkey.shield = false;
      this.turkey.invulnerableTimer = 1.2;
      this.shieldBlocks += 1;
      this.particles.burstFeathers(this.turkey.x, this.turkey.y - 40, 10);
      this.showToast('FEATHER SHIELD! That hit bounced right off!');
      this.sounds.shieldPop();
      return;
    }
    this.lastDeathCause = hazardKind;
    this.deathsByKind[hazardKind] = (this.deathsByKind[hazardKind] || 0) + 1;
    // The fairness ledger: a hit that arrived with no warning first.
    // An oven still warming up, a knife still hanging, or a boss hit
    // outside a strike can only happen if the telegraph contract broke.
    // Every one of those is counted here; the target is zero, always.
    if (hazard) {
      if (hazardKind === 'oven' && hazard.warmupTimer > 0) this.untelegraphedDeaths += 1;
      if (hazardKind === 'knife' && hazard.state === 'hanging') this.untelegraphedDeaths += 1;
    }
    this.lives -= 1;
    this.turkey.stumble();
    this.farmer.gap = Math.max(0, this.farmer.gap - HIT_GAP_LOSS);
    this.shake = 14;
    this.particles.burstFeathers(this.turkey.x, this.turkey.y - 40, 18);
    this.combo = 0;
    this.comboTimer = 0;
    this.sounds.hit();
    if (hazardKind === 'oven') this.showToast('TOO HOT! The oven singed your feathers!');
    else if (hazardKind === 'knife') this.showToast('THE KNIFE! That was inches away!');
    else if (hazardKind === 'dog') this.showToast('The guard dog nipped your tail!');
    else if (hazardKind === 'trap') this.showToast('A BEAR TRAP! Ouch!');
    else if (String(hazardKind).startsWith('boss')) this.showToast('THE BOSS GOT YOU! Watch the red zones!');
    else this.showToast('OUCH! You stumbled — the farmer gains!');
    if (this.lives <= 0) this.endRun(false);
  }

  // A boss arena opens: the world holds still, old hazards scatter, and
  // the duel begins. The farmer himself steps aside — he IS the first
  // boss, net in hand, on the right of the arena.
  startBoss(kind) {
    this.boss.start(kind);
    this.world.hazards.length = 0;
    this.showToast(kind === 'net'
      ? "BOSS: THE FARMER'S NET — watch the red zones, then JUMP or DUCK!"
      : 'BOSS: CHEF CLEAVER — watch the red zones, then JUMP or DUCK!');
    this.sounds.warn();
  }

  finishBoss() {
    const kind = this.boss.kind;
    if (kind === 'net') this.boss1Done = true;
    else this.boss2Done = true;
    this.bossesBeaten += 1;
    this.score += BOSS_BONUS;
    this.farmer.gap = Math.min(MAX_GAP, this.farmer.gap + BOSS_GAP_GAIN);
    this.particles.burstFeathers(this.boss.x, GROUND_Y - 80, 20);
    this.shake = 10;
    this.showToast(kind === 'net'
      ? 'HE TRIPPED OVER HIS OWN NET! +500 — RUN!'
      : 'THE CHEF SLIPPED ON THE GRAVY! +500 — RUN!');
    this.sounds.bossDown();
  }

  // Gobble Dash: a burst of speed with a short shield. It only fires when
  // the cooldown is ready and Tom is actually running, not hiding.
  tryDash() {
    if (this.dashCooldown > 0 || this.turkey.hidden || this.turkey.stumbleTimer > 0) return false;
    this.dashTimer = DASH_SECONDS;
    this.dashCooldown = DASH_COOLDOWN;
    this.dashesUsed += 1;
    this.turkey.dashTimer = DASH_SECONDS;
    this.turkey.invulnerableTimer = Math.max(this.turkey.invulnerableTimer, DASH_INVULN_SECONDS);
    this.farmer.gap = Math.min(MAX_GAP, this.farmer.gap + 1.5);
    this.shake = Math.max(this.shake, 8);
    this.particles.dashSparks(this.turkey.x, this.turkey.y, 10);
    this.showToast('GOBBLE DASH! Nothing can stop this bird!');
    this.sounds.dash();
    return true;
  }

  get comboMultiplier() {
    return 1 + Math.min(this.combo, 10) * COMBO_STEP;
  }

  update(dt) {
    this.time += dt;
    if (this.toastTimer > 0) this.toastTimer -= dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 30);
    this.particles.update(dt);

    if (this.state === 'title' || this.state === 'caught' || this.state === 'escaped') {
      // Gentle idle scenery behind the menus.
      this.world.update(dt, 0, 60, 0);
      if (this.input.confirmPressed()) this.showIntro();
      if (this.input.mutePressed()) this.sounds.toggleMute();
      this.input.endFrame();
      return;
    }

    if (this.state === 'intro') {
      // The story screen: pick a costume, then gobble to start the run.
      this.world.update(dt, 0, 60, 0);
      if (this.input.costumePrevPressed()) this.pickCostume(this.costumeIndex - 1);
      if (this.input.costumeNextPressed()) this.pickCostume(this.costumeIndex + 1);
      const digit = this.input.costumeDigitPressed();
      if (digit >= 0) this.pickCostume(digit);
      const click = this.input.clickAt();
      if (click) {
        for (let i = 0; i < INTRO_CHIPS.length; i++) {
          const chip = INTRO_CHIPS[i];
          if (click.x >= chip.x && click.x <= chip.x + chip.w && click.y >= chip.y && click.y <= chip.y + chip.h) {
            this.pickCostume(i);
          }
        }
        const btn = INTRO_START_BUTTON;
        if (click.x >= btn.x && click.x <= btn.x + btn.w && click.y >= btn.y && click.y <= btn.y + btn.h) {
          this.startRun();
        }
      }
      if (this.input.pressed.has('Enter') || this.input.pressed.has('Space')) this.startRun();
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

    // Boss arenas open at fixed distances: the net at the end of the
    // kitchen, the cleaver on the dawn road. Each opens once.
    if (!this.boss.active && !this.boss1Done && this.distance >= BOSS1_AT) this.startBoss('net');
    if (!this.boss.active && !this.boss2Done && this.distance >= BOSS2_AT) this.startBoss('cleaver');

    if (this.boss.active) {
      // Boss fight: the world holds still — no scrolling, no distance,
      // no farmer chase, no new hazards. Tom jumps and ducks in place
      // while the boss walks its three telegraphed waves.
      // Boss jumps are floatier (gravity x0.55, ~1.3 s of air): a jump
      // started any time during the 0.7 s warning still clears the
      // 0.45 s strike, so the natural reaction — jump when it flashes —
      // is always the right one. Without this, an early jumper lands
      // right as the strike lands, which reads as unfair.
      if (this.input.jumpPressed()) this.turkey.jump(this.sounds);
      if (this.input.dashPressed()) this.tryDash();
      this.turkey.update(dt, 0, this.input.duckHeld(), 0.55);
      this.world.update(dt, this.distance, 0, this.turkey.x, false);
      const bossEvent = this.boss.update(dt);
      if (bossEvent === 'warn') this.sounds.warn();
      if (bossEvent === 'beaten') this.finishBoss();
      const danger = this.boss.dangerBox();
      if (danger && !this.turkey.hidden) {
        const turkeyBox = this.world.turkeyBox(this.turkey);
        if (World.overlaps(turkeyBox, danger)) {
          this.loseLife(`boss-${this.boss.kind}`);
          if (this.state !== 'playing') {
            this.sounds.update(dt, true);
            this.input.endFrame();
            return;
          }
        }
      }
      this.sounds.update(dt, true);
      this.input.endFrame();
      return;
    }

    const stageIdx = stageIndexFor(this.distance);
    const targetScroll = Math.min(MAX_SCROLL, BASE_SCROLL + this.distance * SCROLL_PER_METER);
    const stumbling = this.turkey.stumbleTimer > 0;
    this.scrollSpeed = stumbling ? targetScroll * 0.45 : targetScroll;
    if (this.dashTimer > 0) {
      this.scrollSpeed *= DASH_SPEED_MULTIPLIER;
      this.particles.dashSparks(this.turkey.x, this.turkey.y, 2);
    }
    this.dashTimer = Math.max(0, this.dashTimer - dt);
    this.dashCooldown = Math.max(0, this.dashCooldown - dt);

    // The corn combo fades if Tom stops grabbing corn for a while.
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }

    if (this.input.jumpPressed()) this.turkey.jump(this.sounds);
    if (this.input.dashPressed()) this.tryDash();
    this.turkey.update(dt, this.scrollSpeed, this.input.duckHeld());

    // Dust puffs trail Tom's feet while he runs on the ground.
    if (this.turkey.onGround && !this.turkey.hidden && !stumbling) {
      this.dustTimer -= dt;
      if (this.dustTimer <= 0) {
        this.particles.puffDust(this.turkey.x, this.turkey.y, 2);
        this.dustTimer = 0.14;
      }
    }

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

    const climax = this.distance >= CLIMAX_FROM;
    if (climax && !this.climaxAnnounced) {
      this.climaxAnnounced = true;
      this.shake = 10;
      this.showToast('FINAL 200 m — THE FARMER AND THE DOG ARE COMING!');
      this.sounds.climax();
    }
    const shrinkRate = (GAP_SHRINK_BASE + stageIdx * GAP_SHRINK_PER_STAGE)
      * (climax ? CLIMAX_SHRINK_MULTIPLIER : 1);
    const sprint = this.farmer.update(dt, shrinkRate, this.turkey.hidden, this.scrollSpeed, climax);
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
      // An oven warming up hisses its warning the moment it rolls into
      // view — the glow, the sound, and the "!" are the telegraph.
      if (hazard.kind === 'oven' && hazard.warmupTimer > 0 && !hazard.warned && hazard.x < VIEW_W) {
        hazard.warned = true;
        this.sounds.warn();
      }
      const box = this.world.hazardBox(hazard);
      if (!box) continue;
      if (this.turkey.hidden) continue;
      if (World.overlaps(turkeyBox, box)) {
        hazard.hit = true;
        this.loseLife(hazard.kind, hazard);
        if (this.state !== 'playing') break;
      } else if (!hazard.passed && hazard.x + hazard.w / 2 < this.turkey.x - 40) {
        hazard.passed = true;
        this.dodges += 1;
        this.score += DODGE_SCORE;
        this.farmer.gap = Math.min(MAX_GAP, this.farmer.gap + CLEAN_DODGE_GAP_GAIN);
        if (hazard.kind === 'oven') this.particles.ovenEmbers(hazard.x, GROUND_Y, 6);
        if (this.dodges % 5 === 0) {
          this.showToast(`${this.dodges} clean dodges! The farmer is losing ground!`);
          this.sounds.dodge();
        }
      }
    }

    // The corn magnet pulls nearby treats toward Tom.
    if (this.turkey.magnetTimer > 0) {
      for (const pickup of this.world.pickups) {
        if (pickup.taken) continue;
        const dx = this.turkey.x - pickup.x;
        const dy = (this.turkey.y - 40) - pickup.y;
        const d = Math.hypot(dx, dy);
        if (d < MAGNET_RADIUS && d > 1) {
          const pull = 520 * dt;
          pickup.x += (dx / d) * pull;
          pickup.y += (dy / d) * pull;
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
          // Corn in quick succession chains into a combo: each chained
          // cob is worth a little more, up to double score.
          this.combo = this.comboTimer > 0 ? this.combo + 1 : 1;
          this.comboTimer = COMBO_WINDOW;
          this.score += CORN_SCORE * this.comboMultiplier;
          this.farmer.gap = Math.min(MAX_GAP, this.farmer.gap + CORN_GAP_GAIN);
          if (this.combo >= 3) {
            this.showToast(`CORN COMBO x${this.combo}! Score x${this.comboMultiplier.toFixed(1)}`);
          }
          this.sounds.corn();
        } else if (pickup.kind === 'feather') {
          this.feathersCollected += 1;
          this.score += FEATHER_SCORE;
          this.farmer.gap = Math.min(MAX_GAP, this.farmer.gap + FEATHER_GAP_GAIN);
          this.showToast('GOLDEN FEATHER! +50 — the farmer loses you in the leaves!');
          this.sounds.feather();
        } else if (pickup.kind === 'shield') {
          this.turkey.shield = true;
          this.score += SHIELD_SCORE;
          this.showToast('FEATHER SHIELD! One free hit — wear it well!');
          this.sounds.feather();
        } else if (pickup.kind === 'magnet') {
          this.turkey.magnetTimer = MAGNET_SECONDS;
          this.magnetsUsed += 1;
          this.score += MAGNET_SCORE;
          this.showToast('CORN MAGNET! Treats fly to you for 8 seconds!');
          this.sounds.feather();
        } else if (pickup.kind === 'pie') {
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

    // During a boss fight the farmer steps off-screen — he IS the first
    // boss, net in hand on the right of the arena, so one farmer is enough.
    if (!this.boss.active) this.farmer.draw(ctx, this.time);
    if (this.boss.active) this.renderer.drawBoss(ctx, this.boss, this.time);
    this.turkey.draw(ctx, this.time);
    drawParticles(ctx, this.particles);

    if (this.state === 'playing' || this.state === 'paused') {
      this.renderer.drawHud(ctx, this);
    }
    if (this.state === 'title') this.renderer.drawTitle(ctx, this);
    if (this.state === 'intro') this.renderer.drawIntro(ctx, this);
    if (this.state === 'paused') this.renderer.drawPause(ctx);
    if (this.state === 'caught') this.renderer.drawEnd(ctx, this, false);
    if (this.state === 'escaped') this.renderer.drawEnd(ctx, this, true);
    ctx.restore();
  }

  currentStage() {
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
