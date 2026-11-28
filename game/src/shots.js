// Turkey Run — deterministic screenshot staging.
// One clear job: when the page opens with ?shot=start|play|caught|escaped,
// arrange a real, readable scene of the game (seeded, so the same shot
// always looks the same) and hold it still for the camera.

import { GROUND_Y, ESCAPE_DISTANCE } from './config.js';

// A small seeded generator: the same seed always deals the same run.
export function seededRandom(seed) {
  let state = seed >>> 0 || 1;
  return function next() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function stageShot(game, name, seed) {
  const random = seededRandom(seed);
  game.world = new (game.world.constructor)(random);
  game.world.reset();

  if (name === 'start') {
    game.state = 'title';
    game.distance = 0;
    game.score = 0;
    game.lives = 5;
    game.turkey.reset();
    game.farmer.reset();
    game.farmer.gap = 9;
    // A few props on the lawn so the title scene reads as a farm.
    game.world.hazards.push(game.world.makeHazard('fence', 980));
    game.world.hazards.push(game.world.makeHazard('haybale', 1120));
    game.world.pickups.push(game.world.makePickup(820, GROUND_Y - 130, 'corn'));
    game.world.pickups.push(game.world.makePickup(870, GROUND_Y - 130, 'corn'));
    return;
  }

  if (name === 'play') {
    game.startRun();
    game.distance = 640;
    game.score = 1840;
    game.lives = 2;
    game.cornCollected = 7;
    game.dodges = 12;
    game.farmer.gap = 3.4;
    game.farmer.state = 'sprint';
    game.farmer.stateLabel = 'THE FARMER SPRINTS!';
    game.farmer.stateLabelTimer = 99;
    game.scrollSpeed = 480;
    // A busy mid-run frame: oven ahead, knife hanging, corn to grab.
    const oven = game.world.makeHazard('oven', 900);
    oven.flame = 0.7;
    game.world.hazards.push(oven);
    const knife = game.world.makeHazard('knife', 620);
    knife.y = 60;
    game.world.hazards.push(knife);
    game.world.hazards.push(game.world.makeHazard('fence', 1150));
    game.world.pickups.push(game.world.makePickup(760, GROUND_Y - 150, 'corn'));
    game.world.pickups.push(game.world.makePickup(810, GROUND_Y - 150, 'corn'));
    game.world.pickups.push(game.world.makePickup(860, GROUND_Y - 150, 'feather'));
    game.world.haystacks.push({ x: 420, w: 110, h: 96, used: false });
    game.turkey.y = GROUND_Y - 120;
    game.turkey.vy = -220;
    game.turkey.onGround = false;
    game.turkey.jumpsUsed = 1;
    return;
  }

  if (name === 'caught') {
    game.startRun();
    game.distance = 512;
    game.score = 1430;
    game.lives = 0;
    game.cornCollected = 5;
    game.farmer.gap = 0;
    game.farmer.state = 'chase';
    game.turkey.stumbleTimer = 0.5;
    game.endRun(false);
    return;
  }

  if (name === 'escaped') {
    game.startRun();
    game.distance = ESCAPE_DISTANCE;
    game.score = 5210;
    game.lives = 2;
    game.cornCollected = 23;
    game.feathersCollected = 4;
    game.dodges = 41;
    game.farmer.gap = 22;
    game.farmer.state = 'search';
    game.farmer.stateLabel = '';
    game.endRun(true);
    return;
  }
}
