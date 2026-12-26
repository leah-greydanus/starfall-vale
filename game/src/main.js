// Starfall Vale: cross a whole vale on foot, follow its roads and landmarks,
// talk to its villagers, dodge its slimes, and bring back the 12 Star Shards.

import { WORLD_W, WORLD_H, buildWorld, nearestLandmark, nearestShard } from './world.js';
import { drawScene } from './render.js';
import { createInput, readDirection } from './input.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const hudShards = document.getElementById('shards');
const hudHearts = document.getElementById('hearts');
const hudPlace = document.getElementById('place');
const hudQuest = document.getElementById('quest');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 20261227;
let world = buildWorld(seed);
let player = freshPlayer();
let tick = 0;
let message = '';

function freshPlayer() {
  return { x: 400, y: 450, hp: 5, shards: 0, target: null, hurtCooldown: 0 };
}

// Screenshot poses: the same seeded world, the hero standing where the shot
// needs him, so the cover shows the village and the play shot the lake road.
function poseForScreenshot() {
  const shot = params.get('shot');
  if (shot === 'play') {
    player.x = 2050; player.y = 1330; player.shards = 5;
    world.shards.slice(0, 5).forEach((shard) => { shard.got = true; });
    message = 'Shard 5/12 collected! Follow the road east, Mirror Lake glitters ahead.';
  } else if (shot === 'end') {
    player.x = 1750; player.y = 430; player.shards = 12;
    world.shards.forEach((shard) => { shard.got = true; });
    message = 'Every shard is home. The sky is restored!';
  } else if (shot === 'forest') {
    player.x = 2580; player.y = 560; player.shards = 8;
    world.shards.slice(0, 8).forEach((shard) => { shard.got = true; });
    message = 'Pip was right: sparkles deep in the pine forest.';
  }
}
poseForScreenshot();

const keys = createInput(canvas, player);

function movePlayer() {
  const speed = 4.2;
  const { dx, dy } = readDirection(keys);
  if (dx !== 0 || dy !== 0) {
    player.x += dx * speed;
    player.y += dy * speed;
    player.target = null;
  } else if (player.target) {
    const tx = player.target.x - player.x;
    const ty = player.target.y - player.y;
    const dist = Math.hypot(tx, ty);
    if (dist < 8) player.target = null;
    else {
      player.x += (tx / dist) * speed;
      player.y += (ty / dist) * speed;
    }
  }
  player.x = Math.max(24, Math.min(WORLD_W - 24, player.x));
  player.y = Math.max(24, Math.min(WORLD_H - 24, player.y));
}

function updateSlimes() {
  for (const slime of world.slimes) {
    const dist = Math.hypot(player.x - slime.x, player.y - slime.y);
    if (dist < 280) slime.angle = Math.atan2(player.y - slime.y, player.x - slime.x);
    else slime.angle += Math.sin(tick / 50 + slime.wobble) * 0.03;
    slime.x += Math.cos(slime.angle) * 1.45;
    slime.y += Math.sin(slime.angle) * 1.45;
    if (dist < 38 && player.hurtCooldown === 0 && player.shards < 12) {
      player.hp -= 1;
      player.hurtCooldown = 90;
      message = 'Ouch! A slime bumped you. Keep moving!';
      if (player.hp <= 0) {
        player.hp = 5;
        player.x = 400;
        player.y = 450;
        player.target = null;
        message = 'You woke up in Ember Village. Your shards are safe.';
      }
    }
  }
  if (player.hurtCooldown > 0) player.hurtCooldown -= 1;
}

function collectShards() {
  for (const shard of world.shards) {
    if (shard.got) continue;
    if (Math.hypot(player.x - shard.x, player.y - shard.y) < 46) {
      shard.got = true;
      player.shards += 1;
      message = player.shards >= 12
        ? 'The last shard clicks into place. The sky is restored!'
        : `Shard ${player.shards}/12 collected! The compass points to the next.`;
    }
  }
}

function talkToVillagers() {
  if (!keys.KeyE) return;
  for (const npc of world.villagers) {
    if (Math.hypot(player.x - npc.x, player.y - npc.y) < 80) {
      message = `${npc.name}: ${npc.line}`;
    }
  }
}

function restartIfAsked() {
  if (keys.KeyR && player.shards >= 12) {
    world = buildWorld(seed);
    player = freshPlayer();
    message = 'A new dawn over the vale. Find the 12 Star Shards.';
  }
}

function updateHud() {
  hudShards.textContent = String(player.shards);
  hudHearts.textContent = String(player.hp);
  hudPlace.textContent = nearestLandmark(player.x, player.y);
  if (message) hudQuest.textContent = message;
}

function loop() {
  tick += 1;
  restartIfAsked();
  movePlayer();
  updateSlimes();
  collectShards();
  talkToVillagers();
  updateHud();
  drawScene(ctx, world, player, tick, nearestShard(world.shards, player.x, player.y));
  requestAnimationFrame(loop);
}
loop();
