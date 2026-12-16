window.GameModules = window.GameModules || {};

window.GameModules.Player = (() => {
  const player = {
    x: 400,
    y: 250,
    vx: 0,
    vy: 0,
    radius: 14,
    dir: 1, // 1 right, -1 left
    anim: "idle", // idle, walk, run, cast, reel, victory, interact
    animTime: 0,
    sprint: false,
    targetX: null,
    targetY: null
  };

  function update(dt, keys, joy, zone, isFishingBusy) {
    player.animTime += dt;
    if (isFishingBusy) {
      player.vx = 0;
      player.vy = 0;
      player.targetX = null;
      player.targetY = null;
      return;
    }

    let dx = 0, dy = 0;
    if (keys["KeyW"] || keys["ArrowUp"]) dy -= 1;
    if (keys["KeyS"] || keys["ArrowDown"]) dy += 1;
    if (keys["KeyA"] || keys["ArrowLeft"]) dx -= 1;
    if (keys["KeyD"] || keys["ArrowRight"]) dx += 1;

    if (Math.abs(joy.x) > 0.1 || Math.abs(joy.y) > 0.1) {
      dx = joy.x;
      dy = joy.y;
      player.targetX = null;
      player.targetY = null;
    } else if (dx !== 0 || dy !== 0) {
      player.targetX = null;
      player.targetY = null;
    } else if (player.targetX !== null && player.targetY !== null) {
      const tx = player.targetX - player.x;
      const ty = player.targetY - player.y;
      const dist = Math.hypot(tx, ty);
      if (dist > 8) {
        dx = tx / dist;
        dy = ty / dist;
      } else {
        player.targetX = null;
        player.targetY = null;
      }
    }

    const len = Math.hypot(dx, dy);
    if (len > 0.01) {
      dx /= Math.max(1, len);
      dy /= Math.max(1, len);
      const speed = player.sprint ? 235 : 155;
      player.vx = dx * speed;
      player.vy = dy * speed;
      if (Math.abs(dx) > 0.1) player.dir = dx >= 0 ? 1 : -1;
      player.anim = player.sprint ? "run" : "walk";

      let nx = player.x + player.vx * dt;
      let ny = player.y + player.vy * dt;

      // World bounds & water line collision (cannot walk into deep water)
      nx = Math.max(24, Math.min(776, nx));
      ny = Math.max(50, Math.min((zone.waterY || 320) - 8, ny));

      // Obstacle collision
      for (const obs of (zone.obstacles || [])) {
        const ox = nx - obs.x;
        const oy = ny - obs.y;
        const d = Math.hypot(ox, oy);
        const minD = player.radius + obs.r;
        if (d < minD && d > 0.001) {
          nx = obs.x + (ox / d) * minD;
          ny = obs.y + (oy / d) * minD;
        }
      }

      player.x = nx;
      player.y = ny;
    } else {
      player.vx = 0;
      player.vy = 0;
      if (player.anim !== "victory" && player.anim !== "interact") {
        player.anim = "idle";
      }
    }
  }

  function isNearWater(zone) {
    return player.y >= (zone.waterY || 320) - 55;
  }

  function getNearestNpc(npcs, zoneId) {
    let best = null, bestD = 75;
    for (const n of npcs) {
      if (n.zone !== zoneId) continue;
      const d = Math.hypot(player.x - n.x, player.y - n.y);
      if (d < bestD) { bestD = d; best = n; }
    }
    return best;
  }

  return { player, update, isNearWater, getNearestNpc };
})();
