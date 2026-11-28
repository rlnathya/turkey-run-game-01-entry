// Turkey Run — the two bosses: the farmer's net and the chef's cleaver.
// One clear job: a tiny state machine per boss — warn, strike, rest —
// over three waves, where every dangerous move is telegraphed first.
//
// A wave is one telegraph type. The danger zone is a red patch on the
// ground (or at head height) that flashes for 0.7 s with a JUMP!/DUCK!
// cue; only when the flash ends does the strike land, for 0.45 s. A
// player who watches the cue can always dodge; nothing here hits
// without warning. The turkey cannot walk sideways, so every telegraph
// is answered by jumping or ducking in place:
//
//   low   — net sweeps low along the ground: JUMP over it
//   high  — net sweeps high at head height: DUCK under it
//   slam  — net slams down where Tom stands: JUMP clear
//   arc   — cleaver flies in an arc at head height: DUCK under it
//   pin   — rolling pin trundles along the ground: JUMP over it
//   rain  — cleavers rain onto Tom's patch of ground: JUMP clear
//
// The boss stands on the right of the arena while the world holds still
// (the run pauses — distance, farmer and hazards all freeze) so the
// fight is a fair duel, not a pile-up. Beat three waves and the boss
// trips (net) or slips on gravy (cleaver), and the run resumes.

import { TURKEY_X, GROUND_Y } from './config.js';

// Telegraphs are fixed screen boxes relative to the turkey, who always
// stands at TURKEY_X. The turkey's standing hit box spans roughly
// x 229–271 and y 542–600; ducking shrinks it to y 573–600; a jump lifts
// it clear above y 560 within a quarter of a second.
const TELEGRAPHS = {
  low: { label: 'JUMP!', hint: 'NET SWEEP LOW — JUMP!', x: 150, y: GROUND_Y - 40, w: 200, h: 40, dodge: 'jump' },
  high: { label: 'DUCK!', hint: 'NET SWEEP HIGH — DUCK!', x: 150, y: GROUND_Y - 120, w: 200, h: 80, dodge: 'duck' },
  slam: { label: 'JUMP!', hint: 'NET SLAM — JUMP!', x: 180, y: GROUND_Y - 60, w: 140, h: 60, dodge: 'jump' },
  arc: { label: 'DUCK!', hint: 'CLEAVER ARC — DUCK!', x: 150, y: GROUND_Y - 130, w: 200, h: 75, dodge: 'duck' },
  pin: { label: 'JUMP!', hint: 'ROLLING PIN — JUMP!', x: 150, y: GROUND_Y - 35, w: 200, h: 35, dodge: 'jump' },
  rain: { label: 'JUMP!', hint: 'CLEAVERS RAIN DOWN — JUMP!', x: 170, y: GROUND_Y - 80, w: 160, h: 80, dodge: 'jump' },
};

// The attack queue: each boss walks its three patterns in order, so a
// player who has seen one fight can learn the next one.
const PATTERNS = {
  net: ['low', 'high', 'slam'],
  cleaver: ['arc', 'pin', 'rain'],
};

export const BOSS_INFO = {
  net: { title: "THE FARMER'S NET", name: 'THE FARMER', color: '#c1272d' },
  cleaver: { title: 'CHEF CLEAVER', name: 'THE CHEF', color: '#e8e8e8' },
};

export const WARN_SECONDS = 0.7;
export const STRIKE_SECONDS = 0.45;
export const REST_SECONDS = 0.7;
export const INTRO_SECONDS = 1.2;

export class Boss {
  constructor() {
    this.reset();
  }

  reset() {
    this.active = false;
    this.kind = null; // 'net' | 'cleaver'
    this.wave = 0; // 1..3 while fighting
    this.phase = 'idle'; // idle | intro | warn | strike | rest | done
    this.timer = 0;
    this.telegraph = null; // { type, label, hint, x, y, w, h, dodge }
    this.beaten = false;
  }

  get title() {
    return this.kind ? BOSS_INFO[this.kind].title : '';
  }

  get totalWaves() {
    return 3;
  }

  start(kind) {
    this.active = true;
    this.kind = kind;
    this.wave = 0;
    this.phase = 'intro';
    this.timer = INTRO_SECONDS;
    this.telegraph = null;
    this.beaten = false;
  }

  beginWave() {
    const pattern = PATTERNS[this.kind];
    const type = pattern[(this.wave - 1) % pattern.length];
    const spec = TELEGRAPHS[type];
    this.telegraph = { type, ...spec };
    this.phase = 'warn';
    this.timer = WARN_SECONDS;
  }

  // Advance the fight one frame. Returns 'beaten' on the frame the third
  // wave ends, 'warn' on the frame a new telegraph appears (so the game
  // can play the warning sound), and null otherwise.
  update(dt) {
    if (!this.active) return null;
    this.timer -= dt;
    if (this.phase === 'intro') {
      if (this.timer <= 0) {
        this.wave = 1;
        this.beginWave();
        return 'warn';
      }
      return null;
    }
    if (this.phase === 'warn') {
      if (this.timer <= 0) {
        this.phase = 'strike';
        this.timer = STRIKE_SECONDS;
      }
      return null;
    }
    if (this.phase === 'strike') {
      if (this.timer <= 0) {
        this.phase = 'rest';
        this.timer = REST_SECONDS;
        this.telegraph = null;
      }
      return null;
    }
    if (this.phase === 'rest') {
      if (this.timer <= 0) {
        if (this.wave >= 3) {
          this.active = false;
          this.phase = 'done';
          this.beaten = true;
          return 'beaten';
        }
        this.wave += 1;
        this.beginWave();
        return 'warn';
      }
      return null;
    }
    return null;
  }

  // The danger box while a strike is landing, null at every other time.
  // Because the box only exists during 'strike' — after a full warn —
  // a boss can never hurt the turkey without warning first.
  dangerBox() {
    if (this.phase !== 'strike' || !this.telegraph) return null;
    const t = this.telegraph;
    return { x: t.x, y: t.y, w: t.w, h: t.h };
  }

  // Where the boss stands: on the right, net or cleaver raised.
  get x() {
    return 980;
  }

  get y() {
    return GROUND_Y;
  }

  // The turkey's place in the arena, for the renderer's cue arrows.
  get turkeyX() {
    return TURKEY_X;
  }
}
