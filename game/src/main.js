// Turkey Run — entry point.
// One clear job: boot the game, wire the ?shot= screenshot mode, and
// expose a small read-only debug handle the maker uses to play-test.

import { Game } from './game.js';
import { stageShot, seededRandom } from './shots.js';

const canvas = document.getElementById('game');
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 1);

const game = new Game(canvas, shot ? seededRandom(seed) : Math.random);

if (shot) {
  stageShot(game, shot, seed);
  // Hold the staged frame still: draw once, no loop, no input.
  game.draw();
  document.title = `Turkey Run — shot: ${shot}`;
} else {
  game.start();
}

// A tiny debug handle for play-testing (read the state, nudge the chase,
// or jump straight to an end screen). It changes nothing about the game.
window.TURKEY = {
  game,
  state: () => game.state,
  status: () => ({
    state: game.state,
    score: Math.floor(game.score),
    distance: Math.floor(game.distance),
    lives: game.lives,
    gap: Number(game.farmer.gap.toFixed(2)),
    farmerState: game.farmer.state,
    hazards: game.world.hazards.length,
    corn: game.cornCollected,
    dodges: game.dodges,
    combo: game.combo,
    comboMultiplier: Number(game.comboMultiplier.toFixed(2)),
    dashTimer: Number(game.dashTimer.toFixed(2)),
    dashCooldown: Number(game.dashCooldown.toFixed(2)),
    dashesUsed: game.dashesUsed,
    climax: game.climaxAnnounced,
    costume: game.costume,
    particles: game.particles.count,
    // v3: everything the play-test bot needs to see.
    turkeyY: Math.round(game.turkey.y),
    turkeyOnGround: game.turkey.onGround,
    turkeyHidden: game.turkey.hidden,
    turkeyDucking: game.turkey.ducking,
    shield: game.turkey.shield,
    shieldBlocks: game.shieldBlocks,
    magnetTimer: Number(game.turkey.magnetTimer.toFixed(2)),
    magnetsUsed: game.magnetsUsed,
    boss: game.boss.active ? {
      kind: game.boss.kind,
      wave: game.boss.wave,
      phase: game.boss.phase,
      telegraph: game.boss.telegraph ? game.boss.telegraph.type : null,
      dodge: game.boss.telegraph ? game.boss.telegraph.dodge : null,
    } : null,
    bossesBeaten: game.bossesBeaten,
    deathCause: game.deathCause,
    deathsByKind: { ...game.deathsByKind },
    untelegraphedDeaths: game.untelegraphedDeaths,
    best: game.best,
    bestScore: game.bestScore,
    hazardList: game.world.hazards.map((h) => ({
      kind: h.kind, x: Math.round(h.x), y: Math.round(h.y),
      w: h.w, h: h.h, state: h.state || null,
      warmup: h.warmupTimer != null ? Number(h.warmupTimer.toFixed(2)) : null,
    })),
    pickupList: game.world.pickups.filter((p) => !p.taken).map((p) => ({
      kind: p.kind, x: Math.round(p.x), y: Math.round(p.y),
    })),
    hayList: game.world.haystacks.map((h) => ({ x: Math.round(h.x), used: h.used })),
  }),
  start: () => game.startRun(),
  dash: () => game.tryDash(),
  setCostume: (index) => game.pickCostume(index),
  setGap: (meters) => {
    game.farmer.gap = meters;
  },
  setDistance: (meters) => {
    game.distance = meters;
  },
  setLives: (lives) => {
    game.lives = lives;
  },
};
