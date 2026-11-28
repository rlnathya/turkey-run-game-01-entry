// Turkey Run — particles and juice.
// One clear job: the little bursts that sell every moment — feathers when
// Tom gets hit, dust puffs kicked up while he runs, golden sparks on a
// Gobble Dash — plus the screen-shake kick the game asks for.
//
// Particles are plain data (position, velocity, life, colour, size) kept
// in one list, updated with the frame delta and drawn as simple shapes.
// Nothing here allocates per frame beyond the bursts themselves, and the
// list is capped so a chaotic run can never grow it without bound.

const MAX_PARTICLES = 240;

function makeParticle(list, spec) {
  if (list.length >= MAX_PARTICLES) list.shift();
  list.push({
    x: spec.x,
    y: spec.y,
    vx: spec.vx,
    vy: spec.vy,
    life: spec.life,
    maxLife: spec.life,
    size: spec.size,
    color: spec.color,
    gravity: spec.gravity || 0,
    drag: spec.drag || 0,
    spin: spec.spin || 0,
    angle: spec.angle || 0,
    shape: spec.shape || 'dot',
  });
}

export class Particles {
  constructor(random = Math.random) {
    this.random = random;
    this.list = [];
  }

  get count() {
    return this.list.length;
  }

  clear() {
    this.list.length = 0;
  }

  // A cloud of brown and cream feathers exploding off the turkey.
  burstFeathers(x, y, amount = 16) {
    const colors = ['#7a4a21', '#8f5a2b', '#e8a33d', '#f5f0e6', '#c1440e'];
    for (let i = 0; i < amount; i++) {
      const angle = this.random() * Math.PI * 2;
      const speed = 90 + this.random() * 260;
      makeParticle(this.list, {
        x: x + (this.random() - 0.5) * 30,
        y: y - 20 - this.random() * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 140,
        life: 0.7 + this.random() * 0.7,
        size: 4 + this.random() * 6,
        color: colors[i % colors.length],
        gravity: 620,
        drag: 1.6,
        spin: (this.random() - 0.5) * 12,
        angle: this.random() * Math.PI * 2,
        shape: 'feather',
      });
    }
  }

  // Dust kicked up by running feet: small, pale, quick to fade.
  puffDust(x, y, amount = 3) {
    for (let i = 0; i < amount; i++) {
      makeParticle(this.list, {
        x: x - 18 + (this.random() - 0.5) * 14,
        y: y - 2 - this.random() * 6,
        vx: -40 - this.random() * 70,
        vy: -14 - this.random() * 46,
        life: 0.35 + this.random() * 0.3,
        size: 3 + this.random() * 5,
        color: '#d9c9a8',
        gravity: -60,
        drag: 2.2,
        shape: 'dot',
      });
    }
  }

  // Golden sparks trailing a Gobble Dash.
  dashSparks(x, y, amount = 5) {
    const colors = ['#ffd23f', '#ff9f1c', '#fff3b0'];
    for (let i = 0; i < amount; i++) {
      makeParticle(this.list, {
        x: x - 26 + (this.random() - 0.5) * 10,
        y: y - 34 - this.random() * 44,
        vx: -160 - this.random() * 140,
        vy: (this.random() - 0.5) * 120,
        life: 0.3 + this.random() * 0.35,
        size: 3 + this.random() * 4,
        color: colors[i % colors.length],
        gravity: 0,
        drag: 1.2,
        shape: 'spark',
      });
    }
  }

  // A few warm embers drifting up off the oven when Tom dodges past it.
  ovenEmbers(x, y, amount = 6) {
    for (let i = 0; i < amount; i++) {
      makeParticle(this.list, {
        x: x + (this.random() - 0.5) * 70,
        y: y - 60 - this.random() * 40,
        vx: (this.random() - 0.5) * 40,
        vy: -70 - this.random() * 90,
        life: 0.5 + this.random() * 0.5,
        size: 2 + this.random() * 3,
        color: i % 2 === 0 ? '#ff7b24' : '#ffd23f',
        gravity: -140,
        drag: 0.4,
        shape: 'dot',
      });
    }
  }

  update(dt) {
    for (const p of this.list) {
      p.life -= dt;
      p.vy += p.gravity * dt;
      const dragFactor = Math.max(0, 1 - p.drag * dt);
      p.vx *= dragFactor;
      p.vy *= dragFactor;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.angle += p.spin * dt;
    }
    this.list = this.list.filter((p) => p.life > 0);
  }
}

// Drawing lives on the particle list itself so the renderer only has to
// call one method: every particle fades out over its remaining life, and
// feathers tumble as they fall while sparks stay sharp and bright.
export function drawParticles(ctx, particles) {
  for (const p of particles.list) {
    const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    if (p.shape === 'feather') {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.shape === 'spark') {
      ctx.translate(p.x, p.y);
      ctx.fillRect(-p.size / 2, -1.2, p.size, 2.4);
      ctx.fillRect(-1.2, -p.size / 2, 2.4, p.size);
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.5 + alpha * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
