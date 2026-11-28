// Turkey Run — the world the turkey runs through.
// One clear job: spawning hazards and treats, moving them, telling the
// game when one is dodged or collected, and remembering the scenery.

import { GROUND_Y, VIEW_W, STAGES, stageFor, stageIndexFor, SPAWN_EVERY_START, SPAWN_EVERY_END, CLIMAX_FROM } from './config.js';

function pickWeighted(list, weights, random) {
  let total = 0;
  for (const w of weights) total += w;
  let roll = random() * total;
  for (let i = 0; i < list.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return list[i];
  }
  return list[list.length - 1];
}

export class World {
  constructor(random = Math.random) {
    this.random = random;
    this.reset();
  }

  reset() {
    this.hazards = [];
    this.pickups = [];
    this.haystacks = [];
    this.spawnTimer = 1.1;
    this.pickupTimer = 1.6;
    this.hayTimer = 7;
    this.scrollX = 0;
    this.clouds = [];
    this.trees = [];
    for (let i = 0; i < 6; i++) {
      this.clouds.push({ x: this.random() * VIEW_W, y: 50 + this.random() * 110, s: 0.6 + this.random() * 0.9, v: 8 + this.random() * 14 });
    }
    for (let i = 0; i < 9; i++) {
      this.trees.push({ x: this.random() * VIEW_W, kind: Math.floor(this.random() * 3), s: 0.8 + this.random() * 0.5 });
    }
    this.leaves = [];
    for (let i = 0; i < 26; i++) {
      this.leaves.push({
        x: this.random() * VIEW_W,
        y: this.random() * 560,
        s: 3 + this.random() * 4,
        phase: this.random() * Math.PI * 2,
        speed: 30 + this.random() * 50,
      });
    }
  }

  makeHazard(kind, x) {
    const base = { kind, x, passed: false, hit: false, anim: 0 };
    switch (kind) {
      case 'fence':
        return { ...base, w: 46, h: 74, y: GROUND_Y };
      case 'haybale':
        return { ...base, w: 78, h: 82, y: GROUND_Y, hideSpot: true };
      case 'trap':
        return { ...base, w: 56, h: 26, y: GROUND_Y };
      case 'dog':
        return { ...base, w: 92, h: 56, y: GROUND_Y, speed: 100, barkTimer: 0 };
      case 'pumpkin':
        return { ...base, w: 62, h: 56, y: GROUND_Y, speed: 60, roll: 0 };
      case 'knife':
        // A carving knife on a rope: it drops and sticks in the dirt when
        // you get close — jump clean over the stuck blade.
        return { ...base, w: 34, h: 150, y: 0, state: 'hanging', dropTimer: 0, stuckTimer: 0 };
      case 'line':
        // A washing line with a sheet flapping at head height: duck under
        // it, or jump over the whole thing.
        return { ...base, w: 60, h: 140, y: GROUND_Y };
      case 'oven':
        return { ...base, w: 128, h: 158, y: GROUND_Y, flame: 0 };
      default:
        return { ...base, w: 50, h: 60, y: GROUND_Y };
    }
  }

  makePickup(x, y, kind) {
    return { kind, x, y, taken: false, bob: this.random() * Math.PI * 2 };
  }

  spawn(distanceMeters, scrollSpeed) {
    const stage = stageFor(distanceMeters);
    const kind = pickWeighted(stage.hazards, stage.weights, this.random);
    const x = VIEW_W + 120 + this.random() * 160;
    this.hazards.push(this.makeHazard(kind, x));

    // A second, smaller hazard sometimes trails the first late in the run,
    // always far enough behind that a landing turkey can jump again.
    if (distanceMeters > 700 && this.random() < 0.16) {
      const kind2 = pickWeighted(stage.hazards, stage.weights, this.random);
      this.hazards.push(this.makeHazard(kind2, x + 400 + this.random() * 140));
    }

    // The finale: in the last 200 m the farmer sics the guard dog on Tom,
    // so a dog sometimes charges in right behind the regular hazard.
    if (distanceMeters >= CLIMAX_FROM && this.random() < 0.30) {
      this.hazards.push(this.makeHazard('dog', x + 260 + this.random() * 120));
    }
  }

  update(dt, distanceMeters, scrollSpeed, turkeyX) {
    this.scrollX += scrollSpeed * dt;
    const stageIdx = stageIndexFor(distanceMeters);
    const progress = Math.min(1, distanceMeters / 1500);
    const spawnEvery = SPAWN_EVERY_START - (SPAWN_EVERY_START - SPAWN_EVERY_END) * progress;

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawn(distanceMeters, scrollSpeed);
      this.spawnTimer = spawnEvery * (0.85 + this.random() * 0.4);
    }

    this.pickupTimer -= dt;
    if (this.pickupTimer <= 0) {
      const roll = this.random();
      const kind = roll < 0.58 ? 'corn' : roll < 0.85 ? 'feather' : 'pie';
      const y = kind === 'corn' && this.random() < 0.5
        ? GROUND_Y - 40
        : GROUND_Y - 130 - this.random() * 90;
      this.pickups.push(this.makePickup(VIEW_W + 80, y, kind));
      this.pickupTimer = 2.4 * (0.8 + this.random() * 0.5);
    }

    this.hayTimer -= dt;
    if (this.hayTimer <= 0) {
      this.haystacks.push({ x: VIEW_W + 100, w: 110, h: 96, used: false });
      this.hayTimer = 11 + this.random() * 7;
    }

    for (const cloud of this.clouds) {
      cloud.x -= (cloud.v + scrollSpeed * 0.05) * dt;
      if (cloud.x < -140) {
        cloud.x = VIEW_W + 120;
        cloud.y = 50 + this.random() * 110;
      }
    }
    for (const tree of this.trees) {
      tree.x -= scrollSpeed * 0.25 * dt;
      if (tree.x < -90) {
        tree.x = VIEW_W + 60 + this.random() * 120;
        tree.kind = Math.floor(this.random() * 3);
      }
    }
    for (const leaf of this.leaves) {
      leaf.x -= (leaf.speed + scrollSpeed * 0.55) * dt;
      leaf.y += Math.sin(leaf.phase + this.scrollX * 0.004) * 22 * dt + 12 * dt;
      if (leaf.x < -12) {
        leaf.x = VIEW_W + 10;
        leaf.y = this.random() * 420;
      }
      if (leaf.y > 620) leaf.y = 40;
    }

    for (const hazard of this.hazards) {
      hazard.anim += dt;
      let speed = scrollSpeed;
      if (hazard.kind === 'dog') speed += hazard.speed;
      if (hazard.kind === 'pumpkin') {
        speed += hazard.speed;
        hazard.roll += dt * 6;
      }
      if (hazard.kind === 'knife') {
        if (hazard.state === 'hanging') {
          hazard.dropTimer += dt;
          const near = hazard.x - turkeyX;
          if (near < 320 && near > -40) {
            hazard.state = 'dropping';
          }
        } else if (hazard.state === 'dropping') {
          hazard.y += 1500 * dt;
          if (hazard.y >= GROUND_Y - hazard.h) {
            hazard.y = GROUND_Y - hazard.h;
            hazard.state = 'stuck';
            hazard.stuckTimer = 0;
          }
        } else if (hazard.state === 'stuck') {
          hazard.stuckTimer += dt;
          if (hazard.stuckTimer > 1.2) {
            hazard.state = 'rising';
          }
        } else if (hazard.state === 'rising') {
          hazard.y -= 420 * dt;
          if (hazard.y <= -160) {
            hazard.state = 'gone';
          }
        }
      }
      if (hazard.kind === 'oven') hazard.flame = Math.sin(hazard.anim * 11) * 0.5 + 0.5;
      hazard.x -= speed * dt;
    }
    this.hazards = this.hazards.filter((h) => h.x > -220 && h.state !== 'gone');

    for (const pickup of this.pickups) {
      pickup.x -= scrollSpeed * dt;
      pickup.bob += dt * 4;
    }
    this.pickups = this.pickups.filter((p) => p.x > -60 && !p.taken);

    for (const hay of this.haystacks) hay.x -= scrollSpeed * dt;
    this.haystacks = this.haystacks.filter((h) => h.x > -160);

    return stageIdx;
  }

  // Hit box of a hazard in screen coordinates. Returns null when the
  // hazard is not dangerous right now (a knife still hanging, for example).
  hazardBox(hazard) {
    if (hazard.kind === 'knife') {
      if (hazard.state !== 'dropping' && hazard.state !== 'stuck') return null;
      return { x: hazard.x - 14, y: hazard.y, w: 28, h: hazard.h };
    }
    if (hazard.kind === 'line') {
      // The sheet hangs at head height: a running turkey's head (box top
      // 542) catches it, a ducking turkey's (box top 565) slips under.
      return { x: hazard.x - 30, y: GROUND_Y - 140, w: 60, h: 85 };
    }
    if (hazard.kind === 'trap') {
      return { x: hazard.x - 24, y: GROUND_Y - 18, w: 48, h: 18 };
    }
    if (hazard.kind === 'oven') {
      // The oven's mouth breathes fire: its danger zone is wider than its body.
      return { x: hazard.x - 58, y: GROUND_Y - hazard.h, w: 116, h: hazard.h };
    }
    return { x: hazard.x - hazard.w / 2, y: GROUND_Y - hazard.h, w: hazard.w, h: hazard.h };
  }

  turkeyBox(turkey) {
    const shrink = turkey.ducking ? 0.62 : 0.8;
    return {
      x: turkey.x - turkey.width * 0.32,
      y: turkey.top + turkey.height * (1 - shrink),
      w: turkey.width * 0.64,
      h: turkey.height * shrink,
    };
  }

  static overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }
}
