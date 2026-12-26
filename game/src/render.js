// Drawing the vale: terrain, river and lake, roads, landmarks, creatures,
// the hero, and a minimap that matches the world the player is crossing.

import { WORLD_W, WORLD_H, LANDMARKS, ROADS, HOUSES } from './world.js';

export const VIEW_W = 960;
export const VIEW_H = 600;

export function cameraFor(player) {
  return {
    x: Math.max(0, Math.min(WORLD_W - VIEW_W, player.x - VIEW_W / 2)),
    y: Math.max(0, Math.min(WORLD_H - VIEW_H, player.y - VIEW_H / 2)),
  };
}

function drawTerrain(ctx, cam) {
  ctx.fillStyle = '#79b66a';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Meadow patches give the grass some geography at a glance.
  ctx.fillStyle = '#86c276';
  for (const [x, y, r] of [[900, 600, 420], [2100, 700, 520], [1200, 1750, 560], [2850, 1850, 460]]) {
    ctx.beginPath(); ctx.ellipse(x - cam.x, y - cam.y, r, r * 0.55, 0, 0, 7); ctx.fill();
  }
  // The river runs north to south; the bridge road is the dry way across.
  ctx.strokeStyle = '#5db7e8';
  ctx.lineWidth = 90;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(900 - cam.x, -cam.y);
  ctx.bezierCurveTo(1200 - cam.x, 700 - cam.y, 750 - cam.x, 1400 - cam.y, 1500 - cam.x, 2200 - cam.y);
  ctx.stroke();
  ctx.fillStyle = '#5db7e8';
  ctx.beginPath(); ctx.ellipse(2400 - cam.x, 1500 - cam.y, 430, 245, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#8fd0f2';
  ctx.beginPath(); ctx.ellipse(2320 - cam.x, 1440 - cam.y, 250, 110, -0.3, 0, 7); ctx.fill();
}

function drawRoads(ctx, cam) {
  ctx.strokeStyle = '#d9c08a';
  ctx.lineWidth = 34;
  ctx.lineJoin = 'round';
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x - cam.x, y - cam.y) : ctx.lineTo(x - cam.x, y - cam.y)));
    ctx.stroke();
  }
  // Bridge planks over the river crossing.
  ctx.fillStyle = '#9a6b43';
  ctx.fillRect(990 - cam.x, 1015 - cam.y, 130, 70);
  ctx.strokeStyle = '#6b4a2b';
  ctx.lineWidth = 4;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(1000 + i * 22 - cam.x, 1015 - cam.y);
    ctx.lineTo(1000 + i * 22 - cam.x, 1085 - cam.y);
    ctx.stroke();
  }
}

function drawBuildings(ctx, cam, tick) {
  for (const [hx, hy] of HOUSES) {
    ctx.fillStyle = '#f2e2b6';
    ctx.fillRect(hx - cam.x, hy - cam.y, 110, 90);
    ctx.fillStyle = '#b5503c';
    ctx.beginPath();
    ctx.moveTo(hx - 12 - cam.x, hy - cam.y);
    ctx.lineTo(hx + 55 - cam.x, hy - 62 - cam.y);
    ctx.lineTo(hx + 122 - cam.x, hy - cam.y);
    ctx.fill();
    ctx.fillStyle = '#6b4a2b';
    ctx.fillRect(hx + 42 - cam.x, hy + 38 - cam.y, 26, 52);
  }
  // Windmill on its hill, sails turning slowly.
  const wx = 700 - cam.x, wy = 1750 - cam.y;
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath(); ctx.moveTo(wx - 34, wy + 90); ctx.lineTo(wx, wy - 90); ctx.lineTo(wx + 34, wy + 90); ctx.fill();
  ctx.strokeStyle = '#fff7e0';
  ctx.lineWidth = 9;
  for (let i = 0; i < 4; i++) {
    const a = tick / 140 + (i * Math.PI) / 2;
    ctx.beginPath(); ctx.moveTo(wx, wy - 70);
    ctx.lineTo(wx + Math.cos(a) * 78, wy - 70 + Math.sin(a) * 78); ctx.stroke();
  }
  // Stone circle: a ring of standing stones around a fallen star.
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    ctx.fillStyle = '#9aa3ad';
    ctx.fillRect(1750 + Math.cos(a) * 120 - 13 - cam.x, 350 + Math.sin(a) * 85 - 42 - cam.y, 26, 62);
  }
}

function drawNature(ctx, world, cam) {
  const petal = ['#ff8fab', '#ffd94d', '#ffffff', '#c39bd3'];
  for (const f of world.flowers) {
    ctx.fillStyle = petal[f.hue];
    ctx.fillRect(f.x - cam.x - 3, f.y - cam.y - 3, 6, 6);
  }
  for (const tree of world.trees) {
    const x = tree.x - cam.x, y = tree.y - cam.y;
    if (x < -60 || y < -80 || x > VIEW_W + 60 || y > VIEW_H + 60) continue;
    ctx.fillStyle = '#6b4a2b';
    ctx.fillRect(x - 4, y, 8, 24);
    ctx.fillStyle = tree.pine ? '#1f6b3a' : '#2e7d46';
    if (tree.pine) {
      ctx.beginPath(); ctx.moveTo(x, y - tree.r * 2.1); ctx.lineTo(x - tree.r, y + 6); ctx.lineTo(x + tree.r, y + 6); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(x, y - 8, tree.r, 0, 7); ctx.fill();
    }
  }
}

function drawActors(ctx, world, player, cam, tick) {
  for (const shard of world.shards) {
    if (shard.got) continue;
    const bob = Math.sin(tick / 12 + shard.x) * 5;
    ctx.font = '34px serif';
    ctx.fillText('⭐', shard.x - cam.x - 17, shard.y - cam.y + bob);
  }
  for (const npc of world.villagers) {
    ctx.font = '38px serif';
    ctx.fillText('🧑', npc.x - cam.x - 19, npc.y - cam.y);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px system-ui';
    ctx.fillText(npc.name, npc.x - cam.x - 18, npc.y - cam.y - 42);
  }
  for (const slime of world.slimes) {
    const squash = 1 + Math.sin(tick / 7 + slime.wobble) * 0.12;
    ctx.font = `${Math.round(36 * squash)}px serif`;
    ctx.fillText('🟢', slime.x - cam.x - 18, slime.y - cam.y);
  }
  if (player.target) {
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(player.target.x - cam.x, player.target.y - cam.y, 14, 0, 7); ctx.stroke();
  }
  ctx.font = '44px serif';
  ctx.fillText('🧙', player.x - cam.x - 22, player.y - cam.y + 8);
}

function drawLandmarkLabels(ctx, cam) {
  ctx.font = 'bold 19px system-ui';
  for (const mark of LANDMARKS) {
    const x = mark.x - cam.x, y = mark.y - cam.y;
    if (x < -120 || y < -40 || x > VIEW_W + 120 || y > VIEW_H + 40) continue;
    ctx.fillStyle = 'rgba(16,24,39,.55)';
    const w = ctx.measureText(mark.name).width + 18;
    ctx.fillRect(x - w / 2, y - 118, w, 28);
    ctx.fillStyle = '#fff7e0';
    ctx.fillText(mark.name, x - w / 2 + 9, y - 97);
  }
}

function drawMinimap(ctx, world, player) {
  const mx = VIEW_W - 186, my = 12, mw = 174, mh = 120;
  ctx.fillStyle = 'rgba(16,24,39,.72)';
  ctx.fillRect(mx, my, mw, mh);
  ctx.strokeStyle = '#d9c08a';
  ctx.lineWidth = 2;
  ctx.strokeRect(mx, my, mw, mh);
  ctx.fillStyle = '#5db7e8';
  ctx.beginPath(); ctx.ellipse(mx + (2400 / WORLD_W) * mw, my + (1500 / WORLD_H) * mh, 23, 13, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffd94d';
  for (const shard of world.shards) {
    if (!shard.got) ctx.fillRect(mx + (shard.x / WORLD_W) * mw - 2, my + (shard.y / WORLD_H) * mh - 2, 4, 4);
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 10px system-ui';
  for (const mark of LANDMARKS) {
    ctx.fillRect(mx + (mark.x / WORLD_W) * mw - 2, my + (mark.y / WORLD_H) * mh - 2, 4, 4);
  }
  ctx.fillStyle = '#ff5d5d';
  ctx.beginPath(); ctx.arc(mx + (player.x / WORLD_W) * mw, my + (player.y / WORLD_H) * mh, 5, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff7e0';
  ctx.font = 'bold 12px system-ui';
  ctx.fillText('STARFALL VALE', mx + 8, my + mh - 8);
}

function drawCompass(ctx, player, target) {
  if (!target) return;
  const angle = Math.atan2(target.y - player.y, target.x - player.x);
  const cx = 56, cy = 56;
  ctx.fillStyle = 'rgba(16,24,39,.72)';
  ctx.beginPath(); ctx.arc(cx, cy, 38, 0, 7); ctx.fill();
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(-12, -11); ctx.lineTo(-12, 11); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#fff7e0';
  ctx.font = 'bold 11px system-ui';
  ctx.fillText('SHARD', cx - 18, cy + 52);
}

export function drawScene(ctx, world, player, tick, compassTarget) {
  const cam = cameraFor(player);
  drawTerrain(ctx, cam);
  drawRoads(ctx, cam);
  drawNature(ctx, world, cam);
  drawBuildings(ctx, cam, tick);
  drawActors(ctx, world, player, cam, tick);
  drawLandmarkLabels(ctx, cam);
  // A slow day tint so the vale breathes while you cross it.
  ctx.fillStyle = `rgba(20,20,80,${0.1 + 0.1 * Math.sin(tick / 900)})`;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawMinimap(ctx, world, player);
  drawCompass(ctx, player, compassTarget);
  if (player.shards >= 12) {
    ctx.fillStyle = 'rgba(16,24,39,.68)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 52px system-ui';
    ctx.fillText('🌟 THE SKY IS RESTORED! 🌟', 118, 285);
    ctx.fillStyle = '#ffffff';
    ctx.font = '26px system-ui';
    ctx.fillText('All 12 Star Shards shine over Starfall Vale again.', 205, 340);
    ctx.font = '20px system-ui';
    ctx.fillText('Press R to walk the vale once more.', 330, 385);
  }
}
