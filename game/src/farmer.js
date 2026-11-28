// Turkey Run — the farmer: a big, stubborn man with a net and a plan.
// One clear job: the chase AI (gap, sprints, trips, searching) and the
// canvas art that draws him running after the turkey.

import { GROUND_Y, MAX_GAP, SPRINT_MULTIPLIER, SPRINT_SECONDS } from './config.js';

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gap = 14; // meters behind the turkey
    this.runCycle = 0;
    this.sprintTimer = 0;
    this.nextSprintIn = 10;
    this.tripTimer = 0;
    this.searchTimer = 0;
    this.state = 'chase'; // chase | sprint | tripped | search
    this.stateLabel = '';
    this.stateLabelTimer = 0;
  }

  get x() {
    return 250 - this.gap * 24;
  }

  get caught() {
    return this.gap <= 0;
  }

  // The fifth argument is the finale: in the last 200 m the farmer stops
  // pacing himself and sprints far more often, with the dog at his heels.
  update(dt, shrinkRate, turkeyHidden, scrollSpeed, climax = false) {
    this.runCycle += dt * (scrollSpeed / 30);
    if (this.stateLabelTimer > 0) this.stateLabelTimer -= dt;
    const sprintMin = climax ? 6 : 10;
    const sprintMax = climax ? 9 : 15;

    if (this.state === 'tripped') {
      this.tripTimer -= dt;
      if (this.tripTimer <= 0) {
        this.state = 'chase';
        this.stateLabel = 'HE TRIPPED! GO! GO! GO!';
        this.stateLabelTimer = 1.4;
      }
      return;
    }

    if (this.state === 'search') {
      this.searchTimer -= dt;
      this.gap = Math.min(MAX_GAP, this.gap + dt * 2.2);
      if (this.searchTimer <= 0) {
        this.state = 'chase';
        this.stateLabel = 'HE LOST YOU... FOR NOW';
        this.stateLabelTimer = 1.4;
      }
      return;
    }

    if (turkeyHidden) {
      this.state = 'search';
      this.searchTimer = 2.6;
      this.stateLabel = 'WHERE DID THAT BIRD GO?!';
      this.stateLabelTimer = 2.0;
      return;
    }

    if (this.state === 'sprint') {
      this.sprintTimer -= dt;
      this.gap -= shrinkRate * SPRINT_MULTIPLIER * dt;
      if (this.sprintTimer <= 0) {
        this.state = 'chase';
        this.nextSprintIn = sprintMin + Math.random() * (sprintMax - sprintMin);
      }
    } else {
      this.gap -= shrinkRate * dt;
      this.nextSprintIn -= dt;
      if (this.nextSprintIn <= 0) {
        this.state = 'sprint';
        this.sprintTimer = SPRINT_SECONDS;
        this.stateLabel = climax ? 'THE FINAL CHASE — RUN!' : 'THE FARMER SPRINTS!';
        this.stateLabelTimer = 1.6;
        return 'sprint';
      }
    }

    if (this.gap < 0) this.gap = 0;
    return null;
  }

  trip() {
    if (this.state === 'tripped' || this.state === 'search') return;
    this.state = 'tripped';
    this.tripTimer = 1.6;
    this.gap = Math.min(MAX_GAP, this.gap + 2.0);
    this.stateLabel = 'HE TRIPPED OVER THE HAY!';
    this.stateLabelTimer = 1.6;
  }

  draw(ctx, time) {
    const x = this.x;
    if (x < -160) return; // too far back to see: only his footsteps echo
    const y = GROUND_Y;
    const sprinting = this.state === 'sprint';
    const tripped = this.state === 'tripped';
    const searching = this.state === 'search';

    ctx.save();
    ctx.translate(x, y);

    if (tripped) {
      // Face-down in the dirt, hat off, legs kicking.
      ctx.rotate(-0.12);
      ctx.fillStyle = '#3b5a8a';
      ctx.beginPath();
      ctx.ellipse(0, -16, 46, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8b88a';
      ctx.beginPath();
      ctx.arc(52, -14, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c9a227';
      ctx.beginPath();
      ctx.ellipse(66, -8, 16, 5, 0.4, 0, Math.PI * 2);
      ctx.fill();
      const kick = Math.sin(time * 14) * 10;
      ctx.strokeStyle = '#3b5a8a';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(-40, -12);
      ctx.lineTo(-58, -30 + kick);
      ctx.moveTo(-40, -8);
      ctx.lineTo(-56, 2 - kick);
      ctx.stroke();
      ctx.restore();
      return;
    }

    const legSwing = Math.sin(this.runCycle * 2) * (sprinting ? 22 : 15);
    const lean = sprinting ? 0.22 : 0.12;
    ctx.rotate(lean);

    // Legs: denim overalls, pumping hard.
    ctx.strokeStyle = '#2f4a6e';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -52);
    ctx.lineTo(-6 + legSwing, 0);
    ctx.moveTo(8, -52);
    ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();
    // Boots.
    ctx.fillStyle = '#4a2c14';
    ctx.beginPath();
    ctx.ellipse(-6 + legSwing, -2, 10, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(8 - legSwing, -2, 10, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body: red plaid shirt, round belly.
    ctx.fillStyle = '#a33327';
    ctx.beginPath();
    ctx.ellipse(0, -82, 30, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-28, -92);
    ctx.lineTo(28, -92);
    ctx.moveTo(-29, -74);
    ctx.lineTo(29, -74);
    ctx.moveTo(-8, -114);
    ctx.lineTo(-8, -50);
    ctx.moveTo(10, -114);
    ctx.lineTo(10, -50);
    ctx.stroke();

    // Overalls straps.
    ctx.strokeStyle = '#2f4a6e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-14, -108);
    ctx.lineTo(-12, -84);
    ctx.moveTo(14, -108);
    ctx.lineTo(12, -84);
    ctx.stroke();

    // Reaching arm, clutching a butterfly net for catching turkeys.
    const reach = sprinting ? 34 : 24;
    const armSwing = Math.sin(this.runCycle * 2) * 8;
    ctx.strokeStyle = '#e8b88a';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(16, -96);
    ctx.lineTo(16 + reach, -104 + armSwing);
    ctx.stroke();
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(16 + reach, -104 + armSwing);
    ctx.lineTo(16 + reach + 26, -112 + armSwing);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(200,220,255,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(16 + reach + 40, -116 + armSwing, 16, 12, -0.3, 0, Math.PI * 2);
    ctx.stroke();

    // Other arm pumping.
    ctx.strokeStyle = '#e8b88a';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-16, -96);
    ctx.lineTo(-30, -78 - armSwing);
    ctx.stroke();

    // Head: round, red-faced, moustached, furious.
    ctx.fillStyle = '#e8b88a';
    ctx.beginPath();
    ctx.arc(4, -128, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5d3a1a';
    ctx.beginPath();
    ctx.ellipse(4, -114, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Angry eyes.
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(10, -132, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1d0f08';
    ctx.beginPath();
    ctx.arc(12, -132, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5d3a1a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(4, -138);
    ctx.lineTo(15, -135);
    ctx.stroke();

    // Straw hat.
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.ellipse(4, -140, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(4, -146, 15, 8, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a33327';
    ctx.fillRect(-11, -148, 30, 4);

    if (searching) {
      // A big question mark over his head while he looks around.
      ctx.fillStyle = '#ffd23f';
      ctx.font = 'bold 34px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('?', 4, -172 - Math.sin(time * 4) * 4);
    }

    ctx.restore();
  }
}
