// Turkey Run — everything the player sees, drawn on one canvas.
// One clear job: the farmyard, the cornfield and the kitchen, every hazard
// and treat, the HUD, and the title and end screens.

import { VIEW_W, VIEW_H, GROUND_Y, STAGES, START_LIVES, COSTUMES, ESCAPE_DISTANCE, CLIMAX_FROM, stageFor } from './config.js';

// Layout of the story screen's costume chips and start button, shared
// with the game loop so clicks land on exactly what is drawn.
export const INTRO_CHIPS = COSTUMES.map((costume, i) => ({
  id: costume.id,
  x: 130 + i * 260,
  y: 340,
  w: 240,
  h: 120,
}));
export const INTRO_START_BUTTON = { x: VIEW_W / 2 - 170, y: 520, w: 340, h: 64 };

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCloud(ctx, x, y, s) {
  ctx.fillStyle = 'rgba(255, 244, 224, 0.9)';
  ctx.beginPath();
  ctx.arc(x, y, 22 * s, 0, Math.PI * 2);
  ctx.arc(x + 24 * s, y - 8 * s, 26 * s, 0, Math.PI * 2);
  ctx.arc(x + 52 * s, y, 20 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawTree(ctx, x, s, kind) {
  ctx.save();
  ctx.translate(x, GROUND_Y);
  ctx.scale(s, s);
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(-5, -70, 10, 70);
  if (kind === 0) {
    // A round autumn tree, leaves orange and gold.
    ctx.fillStyle = '#d95d39';
    ctx.beginPath();
    ctx.arc(0, -92, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath();
    ctx.arc(-20, -78, 20, 0, Math.PI * 2);
    ctx.arc(20, -80, 22, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 1) {
    // A pine, dark green against the sunset.
    ctx.fillStyle = '#2f5d3a';
    ctx.beginPath();
    ctx.moveTo(0, -150);
    ctx.lineTo(34, -70);
    ctx.lineTo(-34, -70);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -120);
    ctx.lineTo(26, -60);
    ctx.lineTo(-26, -60);
    ctx.closePath();
    ctx.fill();
  } else {
    // A bare-branched tree with a pumpkin at its foot.
    ctx.strokeStyle = '#4a2c14';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -80);
    ctx.moveTo(0, -60);
    ctx.lineTo(-22, -92);
    ctx.moveTo(0, -70);
    ctx.lineTo(24, -100);
    ctx.moveTo(0, -80);
    ctx.lineTo(6, -112);
    ctx.stroke();
    ctx.fillStyle = '#e07b39';
    ctx.beginPath();
    ctx.ellipse(22, -10, 13, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBarn(ctx, x) {
  ctx.save();
  ctx.translate(x, GROUND_Y);
  ctx.fillStyle = '#8e2f26';
  ctx.fillRect(-90, -150, 180, 150);
  ctx.fillStyle = '#6e231c';
  ctx.beginPath();
  ctx.moveTo(-100, -150);
  ctx.lineTo(0, -210);
  ctx.lineTo(100, -150);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-90, -150);
  ctx.lineTo(90, 0);
  ctx.moveTo(90, -150);
  ctx.lineTo(-90, 0);
  ctx.stroke();
  ctx.fillStyle = '#3a1f0e';
  ctx.fillRect(-34, -86, 68, 86);
  ctx.fillStyle = '#f7b267';
  ctx.beginPath();
  ctx.arc(0, -168, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawKitchenWall(ctx, stage) {
  // The kitchen: chequered tiles, a window with evening light, hanging pans.
  ctx.fillStyle = stage.skyTop;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let y = 0; y < GROUND_Y; y += 64) {
    for (let x = (y / 64) % 2 === 0 ? 0 : 32; x < VIEW_W; x += 64) {
      ctx.fillRect(x, y, 32, 32);
    }
  }
  // Window.
  ctx.fillStyle = '#2b1a33';
  roundRect(ctx, 880, 70, 300, 210, 10);
  ctx.fill();
  ctx.fillStyle = '#f4845f';
  roundRect(ctx, 892, 82, 276, 186, 8);
  ctx.fill();
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  ctx.arc(1090, 140, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2b1a33';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(1030, 82);
  ctx.lineTo(1030, 268);
  ctx.moveTo(892, 175);
  ctx.lineTo(1168, 175);
  ctx.stroke();
  // Hanging pans and a carving knife on the wall.
  const panX = [120, 210, 300];
  for (let i = 0; i < panX.length; i++) {
    ctx.strokeStyle = '#3a3a3a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(panX[i], 60);
    ctx.lineTo(panX[i], 92);
    ctx.stroke();
    ctx.fillStyle = '#222222';
    ctx.beginPath();
    ctx.arc(panX[i], 122, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#555555';
    ctx.beginPath();
    ctx.arc(panX[i], 122, 20, 0, Math.PI * 2);
    ctx.fill();
  }
}

// The Thanksgiving table at dusk: strings of warm lights overhead, and
// down on the tabletop — candles, plates and cutlery Tom sprints past
// while dinner waits to be served. Everything scrolls with the world.
function drawTableSetting(ctx, world) {
  // Strings of lights sagging across the dusk sky.
  ctx.strokeStyle = 'rgba(40, 20, 10, 0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 84);
  for (let x = 0; x <= VIEW_W; x += 80) {
    ctx.quadraticCurveTo(x + 40, 108, x + 80, 84);
  }
  ctx.stroke();
  const lightOffset = world.scrollX * 0.12 % 90;
  for (let x = -lightOffset; x < VIEW_W + 90; x += 90) {
    const sag = 96 + Math.sin((x + lightOffset) * 0.02) * 6;
    const glow = 0.75 + Math.sin(world.scrollX * 0.05 + x * 0.1) * 0.25;
    ctx.fillStyle = `rgba(255, 210, 63, ${glow})`;
    ctx.beginPath();
    ctx.arc(x, sag, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(255, 210, 63, ${glow * 0.25})`;
    ctx.beginPath();
    ctx.arc(x, sag, 18, 0, Math.PI * 2);
    ctx.fill();
  }

  // Candles and plates marching along the tabletop.
  const candleOffset = world.scrollX * 0.6 % 260;
  for (let x = -candleOffset + 130; x < VIEW_W + 260; x += 260) {
    // A white plate with a fork and knife waiting for a guest.
    ctx.fillStyle = '#f5f0e6';
    ctx.beginPath();
    ctx.ellipse(x, GROUND_Y + 46, 52, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath();
    ctx.ellipse(x, GROUND_Y + 44, 34, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#dfe6ee';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 66, GROUND_Y + 40);
    ctx.lineTo(x - 66, GROUND_Y + 56);
    ctx.moveTo(x + 66, GROUND_Y + 40);
    ctx.lineTo(x + 66, GROUND_Y + 56);
    ctx.stroke();
    // A tall candle, flame flickering in the dusk.
    const flame = Math.sin(world.scrollX * 0.08 + x) * 3;
    ctx.fillStyle = '#f5f0e6';
    ctx.fillRect(x + 92, GROUND_Y - 52, 10, 52);
    ctx.fillStyle = '#ff7b24';
    ctx.beginPath();
    ctx.ellipse(x + 97, GROUND_Y - 62 + flame, 5, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.ellipse(x + 97, GROUND_Y - 60 + flame, 2.5, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(255, 210, 63, ${0.10 + Math.abs(flame) * 0.02})`;
    ctx.beginPath();
    ctx.arc(x + 97, GROUND_Y - 60, 34, 0, Math.PI * 2);
    ctx.fill();
  }
}

export class Renderer {
  drawBackground(ctx, world, stage, distanceMeters) {
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, stage.skyTop);
    sky.addColorStop(0.55, stage.skyMid);
    sky.addColorStop(1, stage.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW_W, GROUND_Y);

    // Low autumn sun — or, on the Thanksgiving table at dusk, a pale moon
    // rising over the candles while the last light drains from the sky.
    if (stage.id === 'table') {
      ctx.fillStyle = '#f5f0e6';
      ctx.beginPath();
      ctx.arc(1060, 130, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(245, 240, 230, 0.25)';
      ctx.beginPath();
      ctx.arc(1060, 130, 66, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(190, 190, 180, 0.7)';
      ctx.beginPath();
      ctx.arc(1046, 120, 8, 0, Math.PI * 2);
      ctx.arc(1072, 142, 6, 0, Math.PI * 2);
      ctx.fill();
      // Early stars pricking the dusk.
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      for (let i = 0; i < 46; i++) {
        const sx = (((i * 197 + 53) % VIEW_W) - world.scrollX * 0.03 % VIEW_W + VIEW_W) % VIEW_W;
        const sy = 30 + ((i * 89) % 210);
        const tw = 1 + ((i * 7) % 3) * 0.6;
        ctx.beginPath();
        ctx.arc(sx, sy, tw, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (stage.id === 'dawn') {
      // Dawn breaking over the forest road: a low pale sun and birds
      // heading home — the finish line is close.
      ctx.fillStyle = '#fff3c9';
      ctx.beginPath();
      ctx.arc(260, 220, 40, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 243, 201, 0.3)';
      ctx.beginPath();
      ctx.arc(260, 220, 62, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(40, 40, 60, 0.8)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const bx = 500 + i * 110 - (world.scrollX * 0.05 % 660);
        const by = 90 + ((i * 53) % 90) + Math.sin(world.scrollX * 0.01 + i) * 8;
        const flap = Math.sin(world.scrollX * 0.08 + i * 2) * 4;
        ctx.beginPath();
        ctx.moveTo(bx - 12, by);
        ctx.quadraticCurveTo(bx - 4, by - 8 - flap, bx, by);
        ctx.quadraticCurveTo(bx + 4, by - 8 - flap, bx + 12, by);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(1060, 150, 52, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 233, 168, 0.35)';
      ctx.beginPath();
      ctx.arc(1060, 150, 78, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const cloud of world.clouds) drawCloud(ctx, cloud.x, cloud.y, cloud.s);
    if (stage.id === 'kitchen') drawKitchenWall(ctx, stage);
    if (stage.id === 'table') drawTableSetting(ctx, world);

    // Far hills.
    ctx.fillStyle = 'rgba(90, 40, 20, 0.45)';
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= VIEW_W; x += 40) {
      const offset = ((x * 0.7 + world.scrollX * 0.08) % 320) - 160;
      ctx.lineTo(x, GROUND_Y - 70 - Math.abs(offset) * 0.22);
    }
    ctx.lineTo(VIEW_W, GROUND_Y);
    ctx.closePath();
    ctx.fill();

    if (stage.id === 'farmyard') drawBarn(ctx, 1050 - (world.scrollX * 0.12) % 1600);
    for (const tree of world.trees) drawTree(ctx, tree.x, tree.s, tree.kind);
    if (stage.id === 'orchard') {
      // Apples hanging in the orchard trees — and the odd one dropping.
      for (const tree of world.trees) {
        ctx.fillStyle = '#c1272d';
        ctx.beginPath();
        ctx.arc(tree.x - 16 * tree.s, GROUND_Y - 96 * tree.s, 7, 0, Math.PI * 2);
        ctx.arc(tree.x + 14 * tree.s, GROUND_Y - 82 * tree.s, 7, 0, Math.PI * 2);
        ctx.arc(tree.x + 2 * tree.s, GROUND_Y - 110 * tree.s, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e63946';
        ctx.beginPath();
        ctx.arc(tree.x - 14 * tree.s, GROUND_Y - 98 * tree.s, 2.5, 0, Math.PI * 2);
        ctx.arc(tree.x + 16 * tree.s, GROUND_Y - 84 * tree.s, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Fence posts marching past.
    ctx.fillStyle = '#5d3a1a';
    const fenceOffset = world.scrollX * 0.6 % 90;
    for (let x = -fenceOffset; x < VIEW_W + 90; x += 90) {
      ctx.fillRect(x, GROUND_Y - 46, 8, 46);
    }
    ctx.fillRect(0, GROUND_Y - 44, VIEW_W, 6);
    ctx.fillRect(0, GROUND_Y - 26, VIEW_W, 6);

    // Ground.
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = stage.groundTop;
    ctx.fillRect(0, GROUND_Y, VIEW_W, 14);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    const tuftOffset = world.scrollX % 130;
    for (let x = -tuftOffset; x < VIEW_W; x += 130) {
      ctx.beginPath();
      ctx.ellipse(x, GROUND_Y + 46, 26, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Drifting autumn leaves.
    for (const leaf of world.leaves) {
      ctx.save();
      ctx.translate(leaf.x, leaf.y);
      ctx.rotate(Math.sin(leaf.phase + world.scrollX * 0.004) * 1.2);
      ctx.fillStyle = leaf.s > 5 ? '#e07b39' : '#e8a33d';
      ctx.fillRect(-leaf.s / 2, -leaf.s / 2, leaf.s, leaf.s * 0.7);
      ctx.restore();
    }
  }

  drawHaystack(ctx, hay) {
    ctx.save();
    ctx.translate(hay.x, GROUND_Y);
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.moveTo(-hay.w / 2, 0);
    ctx.quadraticCurveTo(-hay.w / 2, -hay.h, 0, -hay.h - 8);
    ctx.quadraticCurveTo(hay.w / 2, -hay.h, hay.w / 2, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b9822e';
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 16, -hay.h - 2);
      ctx.quadraticCurveTo(i * 20, -hay.h / 2, i * 14, -6);
      ctx.stroke();
    }
    if (!hay.used) {
      ctx.fillStyle = '#1d0f08';
      ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HIDE!  [E]', 0, -hay.h - 22);
    }
    ctx.restore();
  }

  drawHazard(ctx, hazard) {
    const x = hazard.x;
    const gy = GROUND_Y;
    ctx.save();
    switch (hazard.kind) {
      case 'fence': {
        ctx.fillStyle = '#6b4423';
        ctx.fillRect(x - 23, gy - 74, 10, 74);
        ctx.fillRect(x + 13, gy - 74, 10, 74);
        ctx.fillRect(x - 28, gy - 66, 56, 9);
        ctx.fillRect(x - 28, gy - 38, 56, 9);
        ctx.fillStyle = '#8a5a30';
        ctx.fillRect(x - 28, gy - 66, 56, 4);
        break;
      }
      case 'haybale': {
        ctx.fillStyle = '#d9a441';
        roundRect(ctx, x - 39, gy - 82, 78, 82, 12);
        ctx.fill();
        ctx.strokeStyle = '#b9822e';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x - 39, gy - 52);
        ctx.lineTo(x + 39, gy - 52);
        ctx.moveTo(x - 39, gy - 26);
        ctx.lineTo(x + 39, gy - 26);
        ctx.stroke();
        break;
      }
      case 'trap': {
        const snap = hazard.anim > 0.4 && hazard.hit ? 0.9 : 0.25;
        ctx.fillStyle = '#3a3a3a';
        ctx.beginPath();
        ctx.ellipse(x, gy - 6, 30, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#c0c0c0';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(x, gy - 8, 22, Math.PI * (1 + snap), Math.PI * (2 - snap));
        ctx.stroke();
        ctx.fillStyle = '#e8e8e8';
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.moveTo(x + i * 9 - 3, gy - 10);
          ctx.lineTo(x + i * 9, gy - 24);
          ctx.lineTo(x + i * 9 + 3, gy - 10);
          ctx.closePath();
          ctx.fill();
        }
        break;
      }
      case 'dog': {
        const run = Math.sin(hazard.anim * 16) * 8;
        ctx.fillStyle = '#7a5230';
        ctx.beginPath();
        ctx.ellipse(x, gy - 30, 40, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x - 42, gy - 52, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x - 52, gy - 66);
        ctx.lineTo(x - 58, gy - 84);
        ctx.lineTo(x - 44, gy - 70);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x - 36, gy - 66);
        ctx.lineTo(x - 38, gy - 84);
        ctx.lineTo(x - 28, gy - 68);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#e8b88a';
        ctx.beginPath();
        ctx.ellipse(x - 56, gy - 48, 8, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1d0f08';
        ctx.beginPath();
        ctx.arc(x - 46, gy - 56, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#7a5230';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(x - 26, gy - 14);
        ctx.lineTo(x - 26 + run, gy);
        ctx.moveTo(x - 12, gy - 14);
        ctx.lineTo(x - 12 - run, gy);
        ctx.moveTo(x + 26, gy - 14);
        ctx.lineTo(x + 26 + run, gy);
        ctx.moveTo(x + 34, gy - 14);
        ctx.lineTo(x + 34 - run, gy);
        ctx.stroke();
        ctx.strokeStyle = '#5d3a1a';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x + 38, gy - 34);
        ctx.quadraticCurveTo(x + 56, gy - 46, x + 52, gy - 62);
        ctx.stroke();
        if (hazard.barkTimer > 0) {
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('WOOF!', x - 40, gy - 96);
        }
        break;
      }
      case 'pumpkin': {
        ctx.save();
        ctx.translate(x, gy - 28);
        ctx.rotate(hazard.roll);
        ctx.fillStyle = '#e07b39';
        ctx.beginPath();
        ctx.ellipse(0, 0, 32, 27, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#b85c1e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-12, -26);
        ctx.quadraticCurveTo(-16, 0, -12, 26);
        ctx.moveTo(12, -26);
        ctx.quadraticCurveTo(16, 0, 12, 26);
        ctx.stroke();
        ctx.fillStyle = '#5d8a3a';
        ctx.fillRect(-3, -34, 6, 10);
        ctx.restore();
        break;
      }
      case 'knife': {
        const top = hazard.y;
        ctx.strokeStyle = '#8a6d3b';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x, -10);
        ctx.lineTo(x, top + 18);
        ctx.stroke();
        ctx.save();
        ctx.translate(x, top + 18);
        ctx.rotate(hazard.state === 'stuck' ? 0.06 : 0);
        ctx.fillStyle = '#5d3a1a';
        roundRect(ctx, -6, 0, 12, 46, 5);
        ctx.fill();
        ctx.fillStyle = '#dfe6ee';
        ctx.beginPath();
        ctx.moveTo(-10, 44);
        ctx.lineTo(10, 44);
        ctx.lineTo(0, 132);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(-6, 48);
        ctx.lineTo(2, 48);
        ctx.lineTo(-2, 110);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        if (hazard.state === 'hanging') {
          ctx.fillStyle = '#ffd23f';
          ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('!', x, top + 170);
        }
        break;
      }
      case 'line': {
        // Two poles, a sagging rope, and a white sheet flapping at head height.
        ctx.strokeStyle = '#6b4423';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(x - 46, gy);
        ctx.lineTo(x - 46, gy - 150);
        ctx.moveTo(x + 46, gy);
        ctx.lineTo(x + 46, gy - 150);
        ctx.stroke();
        ctx.strokeStyle = '#8a6d3b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x - 46, gy - 148);
        ctx.quadraticCurveTo(x, gy - 128, x + 46, gy - 148);
        ctx.stroke();
        const flap = Math.sin(hazard.anim * 6) * 4;
        ctx.fillStyle = '#f5f0e6';
        ctx.beginPath();
        ctx.moveTo(x - 30, gy - 140);
        ctx.quadraticCurveTo(x, gy - 132 + flap, x + 30, gy - 140);
        ctx.lineTo(x + 30, gy - 55);
        ctx.quadraticCurveTo(x, gy - 62 + flap, x - 30, gy - 55);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#d8cfc0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x - 30, gy - 140);
        ctx.lineTo(x + 30, gy - 140);
        ctx.stroke();
        ctx.fillStyle = '#e07b39';
        ctx.beginPath();
        ctx.arc(x - 14, gy - 138, 4, 0, Math.PI * 2);
        ctx.arc(x + 14, gy - 138, 4, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'oven': {
        const flame = hazard.flame;
        const warming = hazard.warmupTimer > 0;
        // The telegraph: while it warms up, the oven glows red and flashes
        // a warning — the fire is not dangerous yet, and the player can see
        // exactly where the danger will be.
        if (warming) {
          const pulse = 0.5 + Math.sin(hazard.anim * 14) * 0.3;
          ctx.fillStyle = `rgba(255, 60, 40, ${0.22 + pulse * 0.18})`;
          roundRect(ctx, x - 54, gy - 162, 108, 162, 12);
          ctx.fill();
          ctx.strokeStyle = `rgba(255, 60, 40, ${0.6 + pulse * 0.4})`;
          ctx.lineWidth = 4;
          ctx.stroke();
          ctx.fillStyle = '#ff3c28';
          ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('!', x, gy - 196);
          ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
          ctx.fillStyle = '#ffd23f';
          ctx.fillText('GET READY!', x, gy - 216);
        }
        ctx.fillStyle = '#3a3a3a';
        roundRect(ctx, x - 50, gy - 158, 100, 158, 10);
        ctx.fill();
        ctx.fillStyle = '#555555';
        roundRect(ctx, x - 50, gy - 158, 100, 26, 10);
        ctx.fill();
        ctx.fillStyle = '#c1440e';
        ctx.beginPath();
        ctx.arc(x - 36, gy - 145, 5, 0, Math.PI * 2);
        ctx.arc(x + 36, gy - 145, 5, 0, Math.PI * 2);
        ctx.fill();
        // Door window with fire inside.
        ctx.fillStyle = '#1d0f08';
        roundRect(ctx, x - 38, gy - 118, 76, 66, 8);
        ctx.fill();
        const fireScale = warming ? 0.4 : 1;
        ctx.fillStyle = '#ff7b24';
        ctx.beginPath();
        ctx.moveTo(x - 30, gy - 56);
        ctx.quadraticCurveTo(x - 16, gy - 110 - flame * 18 * fireScale, x, gy - 78);
        ctx.quadraticCurveTo(x + 16, gy - 110 - flame * 18 * fireScale, x + 30, gy - 56);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffd23f';
        ctx.beginPath();
        ctx.moveTo(x - 16, gy - 56);
        ctx.quadraticCurveTo(x - 6, gy - 92 - flame * 12 * fireScale, x, gy - 66);
        ctx.quadraticCurveTo(x + 6, gy - 92 - flame * 12 * fireScale, x + 16, gy - 56);
        ctx.closePath();
        ctx.fill();
        // Chimney with smoke.
        ctx.fillStyle = '#2b2b2b';
        ctx.fillRect(x + 24, gy - 186, 26, 30);
        ctx.fillStyle = 'rgba(220,220,220,0.5)';
        for (let i = 0; i < 3; i++) {
          const sy = gy - 200 - i * 22 - (hazard.anim * 30 % 22);
          ctx.beginPath();
          ctx.arc(x + 37 + Math.sin(hazard.anim * 2 + i) * 6, sy, 8 + i * 2, 0, Math.PI * 2);
          ctx.fill();
        }
        // A little sign: the oven is hungry.
        ctx.fillStyle = '#f7b267';
        ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('HOT! HOT!', x, gy - 168);
        break;
      }
      case 'pin': {
        // A rolling pin trundling along the ground, end caps spinning.
        const spin = Math.sin(hazard.roll) * 5;
        ctx.save();
        ctx.translate(x, gy - 17);
        ctx.fillStyle = '#c9a227';
        roundRect(ctx, -34, -11, 68, 22, 11);
        ctx.fill();
        ctx.fillStyle = '#a8841c';
        ctx.fillRect(-34, -11 + spin * 0.4, 68, 4);
        ctx.fillStyle = '#8a6d3b';
        ctx.beginPath();
        ctx.arc(-40, 0, 7, 0, Math.PI * 2);
        ctx.arc(40, 0, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#5d3a1a';
        ctx.beginPath();
        ctx.arc(-40 + Math.cos(hazard.roll) * 3, Math.sin(hazard.roll) * 3, 2.5, 0, Math.PI * 2);
        ctx.arc(40 + Math.cos(hazard.roll) * 3, Math.sin(hazard.roll) * 3, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        break;
      }
      case 'apple': {
        if (hazard.state === 'falling') {
          // The telegraph: a shadow grows on the ground where it lands.
          const fallProgress = Math.min(1, (hazard.y + 40) / (GROUND_Y - 40));
          ctx.fillStyle = `rgba(0, 0, 0, ${0.12 + fallProgress * 0.3})`;
          ctx.beginPath();
          ctx.ellipse(x, GROUND_Y + 6, 14 + fallProgress * 12, 5 + fallProgress * 2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#c1272d';
          ctx.beginPath();
          ctx.arc(x, hazard.y + 18, 17, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#e63946';
          ctx.beginPath();
          ctx.arc(x - 5, hazard.y + 12, 5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = '#c1272d';
          ctx.beginPath();
          ctx.arc(x, GROUND_Y - 16, 17, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#e63946';
          ctx.beginPath();
          ctx.arc(x - 5, GROUND_Y - 22, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#5d3a1a';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(x, GROUND_Y - 30);
          ctx.lineTo(x + 4, GROUND_Y - 40);
          ctx.stroke();
          ctx.fillStyle = '#5d8a3a';
          ctx.beginPath();
          ctx.ellipse(x + 10, GROUND_Y - 36, 7, 4, -0.5, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      default:
        break;
    }
    ctx.restore();
  }

  drawPickup(ctx, pickup) {
    const y = pickup.y + Math.sin(pickup.bob) * 6;
    ctx.save();
    ctx.translate(pickup.x, y);
    if (pickup.kind === 'corn') {
      ctx.fillStyle = '#e8a33d';
      ctx.beginPath();
      ctx.ellipse(0, 0, 12, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd23f';
      for (let row = -2; row <= 2; row++) {
        for (let col = -1; col <= 1; col++) {
          ctx.beginPath();
          ctx.arc(col * 6, row * 7, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.fillStyle = '#5d8a3a';
      ctx.beginPath();
      ctx.moveTo(-10, 14);
      ctx.lineTo(-18, 26);
      ctx.lineTo(-4, 20);
      ctx.closePath();
      ctx.fill();
    } else if (pickup.kind === 'feather') {
      ctx.rotate(Math.sin(pickup.bob * 0.7) * 0.3);
      ctx.fillStyle = '#c1440e';
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd23f';
      ctx.beginPath();
      ctx.ellipse(0, -8, 4, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#8f2f0a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.lineTo(0, 24);
      ctx.stroke();
    } else if (pickup.kind === 'shield') {
      // A golden feather ring: one free hit, worn like a halo.
      ctx.strokeStyle = '#ffd23f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#c1440e';
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd23f';
      ctx.beginPath();
      ctx.ellipse(0, -6, 3, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SHIELD', 0, 36);
    } else if (pickup.kind === 'magnet') {
      // A red horseshoe magnet, humming with pull.
      ctx.strokeStyle = '#e63946';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(0, -4, 14, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-14, -4);
      ctx.lineTo(-14, 12);
      ctx.moveTo(14, -4);
      ctx.lineTo(14, 12);
      ctx.stroke();
      ctx.fillStyle = '#dfe6ee';
      ctx.fillRect(-19, 10, 10, 7);
      ctx.fillRect(9, 10, 10, 7);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('MAGNET', 0, 36);
    } else {
      // Pumpkin pie slice: a whole heart, baked fresh.
      ctx.fillStyle = '#e07b39';
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.quadraticCurveTo(-22, -4, -14, -16);
      ctx.quadraticCurveTo(-4, -24, 0, -12);
      ctx.quadraticCurveTo(4, -24, 14, -16);
      ctx.quadraticCurveTo(22, -4, 0, 14);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffd23f';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }

  // A boss fight: the boss on the right, the telegraph zone flashing red
  // over Tom, and the wave pips up top. The zone only turns solid red
  // when the strike lands — during the warning it pulses, so the player
  // always gets to see the danger before feeling it.
  drawBoss(ctx, boss, time) {
    const bx = boss.x;
    const gy = GROUND_Y;
    ctx.save();

    // The telegraph zone, drawn first so the boss stands behind it.
    const tele = boss.telegraph;
    if (tele && (boss.phase === 'warn' || boss.phase === 'strike')) {
      const pulse = boss.phase === 'warn'
        ? 0.30 + Math.sin(time * 14) * 0.14
        : 0.55;
      ctx.fillStyle = `rgba(255, 40, 30, ${pulse})`;
      ctx.fillRect(tele.x, tele.y, tele.w, tele.h);
      ctx.strokeStyle = boss.phase === 'strike' ? '#ffffff' : '#ff3c28';
      ctx.lineWidth = boss.phase === 'strike' ? 4 : 3;
      ctx.strokeRect(tele.x, tele.y, tele.w, tele.h);
      // The cue: big, plain, impossible to miss.
      ctx.fillStyle = boss.phase === 'strike' ? '#ffffff' : '#ffd23f';
      ctx.font = 'bold 34px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(tele.label, tele.x + tele.w / 2, tele.y - 16);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 17px "Trebuchet MS", sans-serif';
      ctx.fillText(tele.hint, VIEW_W / 2, 250);
    }

    if (boss.phase === 'intro') {
      ctx.fillStyle = '#ffd23f';
      ctx.font = 'bold 44px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`BOSS — ${boss.title}`, VIEW_W / 2, 240);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
      ctx.fillText('Watch the red zones — JUMP or DUCK when they flash!', VIEW_W / 2, 278);
    }

    // Boss health: three pips, one per wave. A filled pip is a wave beaten.
    ctx.fillStyle = 'rgba(20, 10, 5, 0.6)';
    roundRect(ctx, VIEW_W / 2 - 220, 92, 440, 40, 20);
    ctx.fill();
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(boss.title, VIEW_W / 2 - 204, 118);
    // Pips: one per wave, filled once that wave is beaten.
    const beatenWaves = boss.phase === 'done' ? 3
      : boss.phase === 'rest' ? boss.wave
      : boss.phase === 'warn' || boss.phase === 'strike' ? Math.max(0, boss.wave - 1)
      : 0;
    for (let i = 0; i < 3; i++) {
      const px = VIEW_W / 2 - 10 + i * 26;
      ctx.fillStyle = i < beatenWaves ? '#ffd23f' : 'rgba(255,255,255,0.2)';
      ctx.beginPath();
      ctx.arc(px, 112, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffd23f';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`WAVE ${Math.max(1, boss.wave)}/3`, VIEW_W / 2 + 204, 118);

    // The boss himself.
    ctx.translate(bx, gy);
    const swinging = boss.phase === 'strike';
    const winding = boss.phase === 'warn';
    if (boss.kind === 'net') {
      // The farmer, bigger and angrier, net raised high.
      const lean = swinging ? 0.35 : winding ? -0.12 : 0.1;
      ctx.rotate(lean);
      ctx.strokeStyle = '#2f4a6e';
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      const stomp = Math.sin(time * 6) * 6;
      ctx.beginPath();
      ctx.moveTo(-8, -56);
      ctx.lineTo(-8 + stomp, 0);
      ctx.moveTo(10, -56);
      ctx.lineTo(10 - stomp, 0);
      ctx.stroke();
      ctx.fillStyle = '#a33327';
      ctx.beginPath();
      ctx.ellipse(0, -88, 34, 38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-32, -98);
      ctx.lineTo(32, -98);
      ctx.moveTo(-33, -78);
      ctx.lineTo(33, -78);
      ctx.stroke();
      // Head, red with fury.
      ctx.fillStyle = '#e8b88a';
      ctx.beginPath();
      ctx.arc(2, -138, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5d3a1a';
      ctx.beginPath();
      ctx.ellipse(2, -122, 13, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c9a227';
      ctx.beginPath();
      ctx.ellipse(2, -150, 29, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(2, -156, 16, 9, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      // The net: raised while warning, sweeping low while striking.
      const netAngle = swinging ? 1.15 : winding ? -0.7 : 0.15;
      const netX = swinging ? -150 : winding ? -30 : 10;
      const netY = swinging ? -60 : winding ? -210 : -150;
      ctx.save();
      ctx.translate(20, -104);
      ctx.rotate(netAngle);
      ctx.strokeStyle = '#8a6d3b';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(netX, netY);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(200,220,255,0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(netX, netY, 30, 22, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(200,220,255,0.4)';
      ctx.beginPath();
      ctx.moveTo(netX - 30, netY);
      ctx.lineTo(netX + 30, netY);
      ctx.moveTo(netX, netY - 22);
      ctx.lineTo(netX, netY + 22);
      ctx.stroke();
      ctx.restore();
    } else {
      // The chef: tall white hat, white apron, cleaver flashing.
      ctx.fillStyle = '#f5f0e6';
      ctx.beginPath();
      ctx.ellipse(0, -92, 36, 42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d8cfc0';
      ctx.fillRect(-36, -120, 72, 10);
      ctx.fillStyle = '#c1272d';
      ctx.beginPath();
      ctx.moveTo(-16, -128);
      ctx.lineTo(16, -128);
      ctx.lineTo(0, -104);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e8b88a';
      ctx.beginPath();
      ctx.arc(2, -142, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f5f0e6';
      ctx.beginPath();
      ctx.arc(-8, -168, 13, 0, Math.PI * 2);
      ctx.arc(2, -174, 14, 0, Math.PI * 2);
      ctx.arc(12, -168, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-14, -168, 30, 12);
      // Moustache, twirled with menace.
      ctx.strokeStyle = '#3a2a1a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(2, -132);
      ctx.quadraticCurveTo(-12, -128, -16, -136);
      ctx.moveTo(2, -132);
      ctx.quadraticCurveTo(16, -128, 20, -136);
      ctx.stroke();
      // The cleaver: raised while warning, arcing down while striking.
      const cleaverAngle = swinging ? 1.5 : winding ? -1.1 : 0.3;
      const cx = swinging ? -170 : winding ? -40 : 0;
      const cy = swinging ? -40 : winding ? -230 : -170;
      ctx.save();
      ctx.translate(24, -108);
      ctx.rotate(cleaverAngle);
      ctx.strokeStyle = '#e8b88a';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(cx, cy);
      ctx.stroke();
      ctx.fillStyle = '#5d3a1a';
      ctx.fillRect(cx - 6, cy - 8, 12, 22);
      ctx.fillStyle = '#dfe6ee';
      ctx.beginPath();
      ctx.moveTo(cx - 26, cy + 14);
      ctx.lineTo(cx + 26, cy + 14);
      ctx.lineTo(cx + 26, cy + 52);
      ctx.quadraticCurveTo(cx, cy + 66, cx - 26, cy + 52);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      // The arc the cleaver will fly, dashed while warning.
      if (winding && tele && tele.type === 'arc') {
        ctx.strokeStyle = 'rgba(255, 210, 63, 0.8)';
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.moveTo(-60, -260);
        ctx.quadraticCurveTo(-420, -300, -720, -140);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    ctx.restore();
  }

  drawHud(ctx, game) {
    const stage = stageFor(game.distance);
    ctx.save();
    // Top bar.
    ctx.fillStyle = 'rgba(20, 10, 5, 0.55)';
    roundRect(ctx, 16, 12, VIEW_W - 32, 64, 12);
    ctx.fill();

    ctx.fillStyle = '#f7b267';
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('SCORE', 36, 32);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
    ctx.fillText(String(Math.floor(game.score)), 36, 62);

    ctx.fillStyle = '#f7b267';
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    ctx.fillText('DISTANCE', 210, 32);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
    ctx.fillText(`${Math.floor(game.distance)} m / ${ESCAPE_DISTANCE} m`, 210, 62);

    // Lives as hearts.
    for (let i = 0; i < START_LIVES; i++) {
      const hx = 492 + i * 30;
      const hy = 44;
      ctx.fillStyle = i < game.lives ? '#e63946' : 'rgba(255,255,255,0.18)';
      ctx.beginPath();
      ctx.moveTo(hx, hy + 10);
      ctx.quadraticCurveTo(hx - 16, hy - 6, hx - 8, hy - 12);
      ctx.quadraticCurveTo(hx, hy - 18, hx, hy - 8);
      ctx.quadraticCurveTo(hx, hy - 18, hx + 8, hy - 12);
      ctx.quadraticCurveTo(hx + 16, hy - 6, hx, hy + 10);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#f7b267';
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    ctx.fillText('LIVES', 492, 32);

    // Stage label.
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(stage.name, 760, 48);

    // Escape progress: turkey running toward the forest, farmer behind.
    const barX = 880;
    const barY = 34;
    const barW = 320;
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    roundRect(ctx, barX, barY, barW, 14, 7);
    ctx.fill();
    const progress = Math.min(1, game.distance / ESCAPE_DISTANCE);
    ctx.fillStyle = '#5d8a3a';
    roundRect(ctx, barX, barY, barW * progress, 14, 7);
    ctx.fill();
    const turkeyPos = barX + barW * progress;
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath();
    ctx.arc(turkeyPos, barY + 7, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1d0f08';
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('T', turkeyPos, barY + 11);
    const farmerPos = Math.max(barX, turkeyPos - (game.farmer.gap / 30) * barW * 0.5);
    ctx.fillStyle = '#c1272d';
    ctx.beginPath();
    ctx.arc(farmerPos, barY + 7, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
    ctx.fillText('F', farmerPos, barY + 10);
    ctx.fillStyle = '#f7b267';
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('ESCAPE', barX, 66);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('🌲 FOREST', barX + barW, 66);

    // Gobble Dash meter: gold and full when ready, refilling while cooling.
    const dashReady = game.dashCooldown <= 0;
    const dashFill = dashReady ? 1 : 1 - game.dashCooldown / 6;
    ctx.fillStyle = '#f7b267';
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('DASH [SHIFT]', 36, 100);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    roundRect(ctx, 150, 90, 150, 12, 6);
    ctx.fill();
    ctx.fillStyle = game.dashTimer > 0 ? '#ff9f1c' : dashReady ? '#ffd23f' : '#8a7a5a';
    roundRect(ctx, 150, 90, 150 * dashFill, 12, 6);
    ctx.fill();
    if (dashReady) {
      ctx.fillStyle = '#ffd23f';
      ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
      ctx.fillText('READY!', 310, 100);
    }

    // Corn combo: chained corn multiplies the score, shown while it lives.
    // It sits under the dash meter on the left, clear of the warning pills
    // that pop up in the middle of the screen when the farmer closes in.
    if (game.combo >= 2) {
      ctx.fillStyle = '#ffd23f';
      ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`COMBO x${game.combo}  •  SCORE x${game.comboMultiplier.toFixed(1)}`, 36, 124);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      roundRect(ctx, 36, 130, 120 * (game.comboTimer / 3), 5, 2);
      ctx.fill();
    }

    // Power-up chips: the feather shield and the corn magnet, live.
    let chipY = 150;
    if (game.turkey.shield) {
      ctx.fillStyle = '#ffd23f';
      ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('🛡 FEATHER SHIELD — one free hit', 36, chipY);
      chipY += 22;
    }
    if (game.turkey.magnetTimer > 0) {
      ctx.fillStyle = '#ff8fa3';
      ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`🧲 CORN MAGNET — ${Math.ceil(game.turkey.magnetTimer)}s`, 36, chipY);
      chipY += 22;
    }
    // Bosses beaten so far, once the first arena is behind Tom.
    if (game.bossesBeaten > 0 && !game.boss.active) {
      ctx.fillStyle = '#ffd23f';
      ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`★ BOSSES BEATEN: ${game.bossesBeaten}/2`, 36, chipY);
    }

    // The finale gets a red banner under the toast line: the last 200 m
    // are the hardest part of the whole run.
    if (game.distance >= CLIMAX_FROM && game.state === 'playing') {
      const pulse = 0.5 + Math.sin(game.time * 8) * 0.3;
      ctx.fillStyle = 'rgba(20, 8, 4, 0.65)';
      roundRect(ctx, VIEW_W / 2 - 190, 212, 380, 30, 15);
      ctx.fill();
      ctx.fillStyle = `rgba(255, 107, 94, ${0.7 + pulse * 0.3})`;
      ctx.font = 'bold 19px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🔥 FINAL 200 m — THE FARMER + THE DOG! 🔥', VIEW_W / 2, 233);
    }

    // Farmer proximity warning, on a dark pill so it reads on any sky.
    // Hidden during a boss fight, where the boss bar owns the screen.
    if (game.farmer.gap < 6 && game.state === 'playing' && !game.boss.active) {
      const pulse = 0.5 + Math.sin(game.time * 8) * 0.3;
      ctx.fillStyle = 'rgba(20, 8, 4, 0.65)';
      roundRect(ctx, VIEW_W / 2 - 210, 92, 420, 36, 18);
      ctx.fill();
      ctx.fillStyle = `rgba(255, 107, 94, ${0.7 + pulse * 0.3})`;
      ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText("HE'S RIGHT BEHIND YOU!", VIEW_W / 2, 118);
    }

    // Farmer state shout, on a dark pill so it reads on any sky.
    if (game.farmer.stateLabelTimer > 0) {
      ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
      const labelWidth = ctx.measureText(game.farmer.stateLabel).width + 44;
      ctx.fillStyle = 'rgba(20, 8, 4, 0.65)';
      roundRect(ctx, VIEW_W / 2 - labelWidth / 2, 132, labelWidth, 34, 17);
      ctx.fill();
      ctx.fillStyle = '#ffd23f';
      ctx.textAlign = 'center';
      ctx.fillText(game.farmer.stateLabel, VIEW_W / 2, 156);
    }

    // Combo / dodge toast.
    if (game.toastTimer > 0) {
      ctx.fillStyle = `rgba(255, 210, 63, ${Math.min(1, game.toastTimer)})`;
      ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(game.toast, VIEW_W / 2, 190);
    }

    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(game.sounds.muted ? 'M: sound OFF' : 'M: sound ON', VIEW_W - 24, VIEW_H - 16);
    ctx.textAlign = 'left';
    ctx.fillText('SPACE jump ×2 • SHIFT dash • ↓ duck • E hide in hay • P pause', 24, VIEW_H - 16);
    ctx.restore();
  }

  drawTitle(ctx, game) {
    ctx.save();
    ctx.fillStyle = 'rgba(20, 8, 4, 0.45)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 84px "Trebuchet MS", sans-serif';
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    ctx.fillText('TURKEY RUN', VIEW_W / 2, 150);
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
    ctx.fillText('The Great Thanksgiving Escape', VIEW_W / 2, 196);

    ctx.fillStyle = '#f7b267';
    ctx.font = '20px "Trebuchet MS", sans-serif';
    ctx.fillText('Thanksgiving is tomorrow. The farmer has the oven on', VIEW_W / 2, 250);
    ctx.fillText('and the carving knife sharpened. Run 2000 m to the forest', VIEW_W / 2, 278);
    ctx.fillText('— past the orchard, the dawn road, and TWO BOSSES.', VIEW_W / 2, 306);

    // How to play card.
    ctx.fillStyle = 'rgba(20, 10, 5, 0.6)';
    roundRect(ctx, VIEW_W / 2 - 330, 340, 660, 176, 14);
    ctx.fill();
    ctx.strokeStyle = '#f7b267';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
    ctx.fillText('HOW TO PLAY', VIEW_W / 2, 372);
    ctx.font = '18px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ffd9a0';
    ctx.fillText('SPACE / CLICK — jump (twice for a double jump)', VIEW_W / 2, 404);
    ctx.fillText('SHIFT — Gobble Dash: a burst of speed + a short shield', VIEW_W / 2, 430);
    ctx.fillText('↓ — duck under the washing line   •   E — hide in a haystack', VIEW_W / 2, 456);
    ctx.fillText('Chain corn for a combo — dodge the oven, reach the forest!', VIEW_W / 2, 482);
    ctx.fillText('NEW: 2 bosses, feather shield + corn magnet — watch the red zones!', VIEW_W / 2, 508);

    // Start button.
    const pulse = 1 + Math.sin(game.time * 4) * 0.04;
    ctx.save();
    ctx.translate(VIEW_W / 2, 566);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#c1440e';
    roundRect(ctx, -170, -32, 340, 64, 32);
    ctx.fill();
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px "Trebuchet MS", sans-serif';
    ctx.fillText('▶  START THE RUN', 0, 10);
    ctx.restore();

    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '16px "Trebuchet MS", sans-serif';
    ctx.fillText('or press ENTER — the story begins', VIEW_W / 2, 624);
    if (game.best > 0) {
      ctx.fillStyle = '#ffd23f';
      ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
      ctx.fillText(`BEST ESCAPE: ${Math.floor(game.best)} m   •   BEST SCORE: ${Math.floor(game.bestScore)}`, VIEW_W / 2, 660);
    }
    ctx.restore();
  }

  // A small turkey portrait for a costume chip: body, tail fan, head and
  // the headgear that makes this look different from the others.
  drawMiniTurkey(ctx, x, y, costume, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    if (costume === 'hero') {
      ctx.fillStyle = '#c1272d';
      ctx.beginPath();
      ctx.moveTo(-14, -48);
      ctx.quadraticCurveTo(-44, -40, -40, -4);
      ctx.quadraticCurveTo(-26, -16, -16, -12);
      ctx.closePath();
      ctx.fill();
    }
    const featherColors = ['#c1440e', '#e07b39', '#e8a33d'];
    for (let i = 0; i < 3; i++) {
      const angle = -Math.PI / 2 + (i - 1) * 0.5;
      ctx.save();
      ctx.translate(-20, -30);
      ctx.rotate(angle + Math.PI / 2);
      ctx.fillStyle = featherColors[i];
      ctx.beginPath();
      ctx.ellipse(0, -18, 7, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.ellipse(0, -22, 24, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a4713a';
    ctx.beginPath();
    ctx.arc(20, -48, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath();
    ctx.moveTo(28, -51);
    ctx.lineTo(38, -47);
    ctx.lineTo(28, -44);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(23, -51, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1d0f08';
    ctx.beginPath();
    ctx.arc(24, -51, 1.6, 0, Math.PI * 2);
    ctx.fill();
    if (costume === 'pilgrim') {
      ctx.fillStyle = '#1d1d1d';
      ctx.beginPath();
      ctx.ellipse(20, -56, 18, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(11, -74, 18, 19);
      ctx.fillStyle = '#ffd23f';
      ctx.fillRect(17, -58, 6, 4);
    } else if (costume === 'chef') {
      ctx.fillStyle = '#f5f0e6';
      ctx.beginPath();
      ctx.arc(14, -60, 8, 0, Math.PI * 2);
      ctx.arc(22, -63, 9, 0, Math.PI * 2);
      ctx.arc(30, -60, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(12, -60, 20, 7);
    } else {
      ctx.fillStyle = '#c1272d';
      ctx.fillRect(11, -58, 19, 3);
    }
    ctx.restore();
  }

  drawIntro(ctx, game) {
    ctx.save();
    ctx.fillStyle = 'rgba(20, 8, 4, 0.55)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';

    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 58px "Trebuchet MS", sans-serif';
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;
    ctx.fillText('THE NIGHT BEFORE', VIEW_W / 2, 104);
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    ctx.fillStyle = '#ffffff';
    ctx.font = '21px "Trebuchet MS", sans-serif';
    ctx.fillText('Tom the turkey heard the oven warming up downstairs.', VIEW_W / 2, 152);
    ctx.fillText('The farmer sharpened his carving knife. Twice.', VIEW_W / 2, 182);
    ctx.fillStyle = '#ffd9a0';
    ctx.fillText('The forest is 2000 m away — past the farmyard, the cornfield,', VIEW_W / 2, 212);
    ctx.fillText('the kitchen, the Thanksgiving table, the orchard, and the dawn road.', VIEW_W / 2, 242);
    ctx.fillStyle = '#f7b267';
    ctx.font = 'bold 19px "Trebuchet MS", sans-serif';
    ctx.fillText('Two bosses guard the road — the net and the cleaver. Watch the red zones!', VIEW_W / 2, 270);
    ctx.fillText('One bird. One night. No dinner.', VIEW_W / 2, 294);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
    ctx.fillText('CHOOSE YOUR LOOK  —  keys 1-4,  ← →  or click', VIEW_W / 2, 322);

    for (let i = 0; i < INTRO_CHIPS.length; i++) {
      const chip = INTRO_CHIPS[i];
      const costume = COSTUMES[i];
      const selected = i === game.costumeIndex;
      ctx.fillStyle = selected ? 'rgba(193, 68, 14, 0.85)' : 'rgba(20, 10, 5, 0.65)';
      roundRect(ctx, chip.x, chip.y, chip.w, chip.h, 12);
      ctx.fill();
      ctx.strokeStyle = selected ? '#ffd23f' : 'rgba(247, 178, 103, 0.5)';
      ctx.lineWidth = selected ? 4 : 2;
      ctx.stroke();
      this.drawMiniTurkey(ctx, chip.x + 44, chip.y + 74, costume.id, 0.85);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 17px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(costume.name, chip.x + 84, chip.y + 44);
      ctx.fillStyle = '#ffd9a0';
      ctx.font = '14px "Trebuchet MS", sans-serif';
      ctx.fillText(costume.blurb, chip.x + 84, chip.y + 70);
      ctx.fillStyle = selected ? '#ffd23f' : 'rgba(255,255,255,0.55)';
      ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
      ctx.fillText(selected ? '★ SELECTED' : `press ${i + 1}`, chip.x + 84, chip.y + 96);
    }

    const btn = INTRO_START_BUTTON;
    const pulse = 1 + Math.sin(game.time * 4) * 0.04;
    ctx.save();
    ctx.translate(btn.x + btn.w / 2, btn.y + btn.h / 2);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#c1440e';
    roundRect(ctx, -btn.w / 2, -btn.h / 2, btn.w, btn.h, 32);
    ctx.fill();
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('▶  GOBBLE! RUN!', 0, 9);
    ctx.restore();

    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '16px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('or press ENTER  •  SHIFT — Gobble Dash  •  E — hide in hay  •  P — pause', VIEW_W / 2, 624);
    ctx.restore();
  }

  drawPause(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(20, 8, 4, 0.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 56px "Trebuchet MS", sans-serif';
    ctx.fillText('PAUSED', VIEW_W / 2, 330);
    ctx.fillStyle = '#f7b267';
    ctx.font = '22px "Trebuchet MS", sans-serif';
    ctx.fillText('The turkey catches its breath. Press P to keep running.', VIEW_W / 2, 380);
    ctx.restore();
  }

  drawEnd(ctx, game, escaped) {
    ctx.save();
    ctx.fillStyle = escaped ? 'rgba(20, 60, 20, 0.55)' : 'rgba(60, 8, 4, 0.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';

    if (escaped) {
      ctx.fillStyle = '#7ddb7d';
      ctx.font = 'bold 76px "Trebuchet MS", sans-serif';
      ctx.fillText('YOU ESCAPED!', VIEW_W / 2, 170);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px "Trebuchet MS", sans-serif';
      ctx.fillText('Tom reached the forest — and the free flock was waiting.', VIEW_W / 2, 222);
      ctx.font = '22px "Trebuchet MS", sans-serif';
      ctx.fillStyle = '#ffd9a0';
      ctx.fillText('They made him chief of the free turkeys. Next Thanksgiving,', VIEW_W / 2, 258);
      ctx.fillText('the farmer eats salad. Tom eats corn. In peace.', VIEW_W / 2, 286);
    } else {
      ctx.fillStyle = '#ff6b5e';
      ctx.font = 'bold 76px "Trebuchet MS", sans-serif';
      ctx.fillText('CAUGHT!', VIEW_W / 2, 170);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px "Trebuchet MS", sans-serif';
      ctx.fillText('The farmer got you. The oven was already warm...', VIEW_W / 2, 222);
      ctx.font = '22px "Trebuchet MS", sans-serif';
      ctx.fillStyle = '#ffd9a0';
      ctx.fillText('But every turkey deserves a second chance. Run again!', VIEW_W / 2, 258);
    }

    // Stats card.
    ctx.fillStyle = 'rgba(20, 10, 5, 0.65)';
    roundRect(ctx, VIEW_W / 2 - 300, 300, 600, 170, 14);
    ctx.fill();
    ctx.strokeStyle = '#f7b267';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#f7b267';
    ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
    ctx.fillText('SCORE', VIEW_W / 2 - 200, 340);
    ctx.fillText('DISTANCE', VIEW_W / 2, 340);
    ctx.fillText('CORN', VIEW_W / 2 + 200, 340);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px "Trebuchet MS", sans-serif';
    ctx.fillText(String(Math.floor(game.score)), VIEW_W / 2 - 200, 386);
    ctx.fillText(`${Math.floor(game.distance)} m`, VIEW_W / 2, 386);
    ctx.fillText(String(game.cornCollected), VIEW_W / 2 + 200, 386);
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
    ctx.fillText(game.newBest ? '★ NEW BEST! ★' : `BEST: ${Math.floor(game.best)} m`, VIEW_W / 2, 436);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '16px "Trebuchet MS", sans-serif';
    ctx.fillText(`DASHES: ${game.dashesUsed}   •   CLEAN DODGES: ${game.dodges}   •   FEATHERS: ${game.feathersCollected}   •   BOSSES: ${game.bossesBeaten}/2`, VIEW_W / 2, 462);

    // Restart button.
    const pulse = 1 + Math.sin(game.time * 4) * 0.04;
    ctx.save();
    ctx.translate(VIEW_W / 2, 540);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = escaped ? '#2f7d32' : '#c1440e';
    roundRect(ctx, -170, -32, 340, 64, 32);
    ctx.fill();
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px "Trebuchet MS", sans-serif';
    ctx.fillText('↻  RUN AGAIN', 0, 10);
    ctx.restore();

    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '16px "Trebuchet MS", sans-serif';
    ctx.fillText('or press ENTER', VIEW_W / 2, 612);
    ctx.restore();
  }
}
