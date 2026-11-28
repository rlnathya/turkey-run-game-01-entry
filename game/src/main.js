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
