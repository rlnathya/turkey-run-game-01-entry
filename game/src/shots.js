// Turkey Run — deterministic screenshot staging.
// One clear job: when the page opens with ?shot=start|play|caught|escaped,
// arrange a real, readable scene of the game (seeded, so the same shot
// always looks the same) and hold it still for the camera.
//
// The v2 shots add the new scenes: 'intro' (story + costume picker),
// 'dusk' (the fourth stage, the Thanksgiving table at dusk) and 'dash'
// (the final-200 m climax with a Gobble Dash firing).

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

  if (name === 'intro') {
    game.state = 'intro';
    game.distance = 0;
    game.score = 0;
    game.lives = 5;
    game.turkey.reset();
    game.turkey.costume = 'chef';
    game.costumeIndex = 2;
    game.costume = 'chef';
    game.farmer.reset();
    game.farmer.gap = 9;
    game.world.hazards.push(game.world.makeHazard('fence', 980));
    game.world.hazards.push(game.world.makeHazard('haybale', 1120));
    game.world.pickups.push(game.world.makePickup(820, GROUND_Y - 130, 'corn'));
    game.world.pickups.push(game.world.makePickup(870, GROUND_Y - 130, 'corn'));
    return;
  }

  if (name === 'boss') {
    // Boss 1: the farmer's net, mid-fight — wave 2 of 3, the high sweep
    // telegraphed in red with its DUCK! cue, Tom ready underneath.
    game.startRun();
    game.distance = 1000;
    game.score = 2900;
    game.lives = 4;
    game.cornCollected = 14;
    game.dodges = 22;
    game.farmer.gap = 7;
    game.farmer.state = 'chase';
    game.scrollSpeed = 0;
    game.boss.start('net');
    game.boss.wave = 2;
    game.boss.beginWave();
    game.turkey.costume = 'headband';
    game.costume = 'headband';
    game.particles.puffDust(game.turkey.x, GROUND_Y, 4);
    return;
  }

  if (name === 'orchard') {
    // Stage 5: the orchard at first light — an apple dropping with its
    // shadow on the ground, a rolling pin trundling in, Tom shielded and
    // magnetised after beating the first boss.
    game.startRun();
    game.distance = 1620;
    game.score = 4100;
    game.lives = 3;
    game.cornCollected = 20;
    game.dodges = 33;
    game.bossesBeaten = 1;
    game.boss1Done = true;
    game.farmer.gap = 5.5;
    game.farmer.state = 'chase';
    game.scrollSpeed = 520;
    game.turkey.shield = true;
    game.turkey.magnetTimer = 5.2;
    const apple = game.world.makeHazard('apple', 760);
    apple.y = 240;
    game.world.hazards.push(apple);
    game.world.hazards.push(game.world.makeHazard('pin', 1060));
    game.world.hazards.push(game.world.makeHazard('fence', 1200));
    game.world.pickups.push(game.world.makePickup(840, GROUND_Y - 150, 'corn'));
    game.world.pickups.push(game.world.makePickup(890, GROUND_Y - 150, 'corn'));
    game.world.pickups.push(game.world.makePickup(940, GROUND_Y - 150, 'magnet'));
    game.turkey.y = GROUND_Y - 90;
    game.turkey.vy = -260;
    game.turkey.onGround = false;
    game.turkey.jumpsUsed = 1;
    return;
  }

  if (name === 'dusk') {
    // The fourth stage: the Thanksgiving table at dusk, candles lit,
    // string lights overhead, the oven waiting down the table.
    game.startRun();
    game.distance = 1260;
    game.score = 3420;
    game.lives = 3;
    game.cornCollected = 18;
    game.dodges = 29;
    game.farmer.gap = 6.2;
    game.farmer.state = 'chase';
    game.scrollSpeed = 520;
    const oven = game.world.makeHazard('oven', 950);
    oven.flame = 0.8;
    game.world.hazards.push(oven);
    const knife = game.world.makeHazard('knife', 640);
    knife.y = 40;
    game.world.hazards.push(knife);
    game.world.hazards.push(game.world.makeHazard('pumpkin', 1180));
    game.world.pickups.push(game.world.makePickup(760, GROUND_Y - 150, 'corn'));
    game.world.pickups.push(game.world.makePickup(810, GROUND_Y - 150, 'corn'));
    game.world.pickups.push(game.world.makePickup(860, GROUND_Y - 150, 'feather'));
    game.particles.puffDust(game.turkey.x, GROUND_Y, 5);
    game.turkey.y = GROUND_Y - 90;
    game.turkey.vy = -260;
    game.turkey.onGround = false;
    game.turkey.jumpsUsed = 1;
    return;
  }

  if (name === 'dash') {
    // The climax: final 200 m, Gobble Dash firing, combo alive, the
    // farmer sprinting with the guard dog right behind him.
    game.startRun();
    game.distance = 1390;
    game.score = 4980;
    game.lives = 2;
    game.cornCollected = 24;
    game.feathersCollected = 3;
    game.dodges = 38;
    game.combo = 6;
    game.comboTimer = 2.4;
    game.dashTimer = 0.9;
    game.dashCooldown = 0;
    game.dashesUsed = 3;
    game.climaxAnnounced = true;
    game.farmer.gap = 2.1;
    game.farmer.state = 'sprint';
    game.farmer.stateLabel = 'THE FINAL CHASE — RUN!';
    game.farmer.stateLabelTimer = 99;
    game.scrollSpeed = 560;
    game.turkey.dashTimer = 0.9;
    game.turkey.costume = 'hero';
    game.costume = 'hero';
    const dog = game.world.makeHazard('dog', 560);
    game.world.hazards.push(dog);
    game.world.hazards.push(game.world.makeHazard('fence', 1050));
    game.world.pickups.push(game.world.makePickup(820, GROUND_Y - 150, 'corn'));
    game.particles.dashSparks(game.turkey.x, GROUND_Y, 12);
    game.particles.burstFeathers(560, GROUND_Y - 40, 6);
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
    game.score = 7210;
    game.lives = 2;
    game.cornCollected = 31;
    game.feathersCollected = 5;
    game.dodges = 54;
    game.bossesBeaten = 2;
    game.boss1Done = true;
    game.boss2Done = true;
    game.farmer.gap = 22;
    game.farmer.state = 'search';
    game.farmer.stateLabel = '';
    game.endRun(true);
    return;
  }
}
