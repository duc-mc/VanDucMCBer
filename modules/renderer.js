window.GameModules = window.GameModules || {};

window.GameModules.Renderer = (() => {
  const WORLD_W = 800;
  const WORLD_H = 540;
  const ambientFish = Array.from({ length: 10 }, (_, i) => ({
    x: Math.random() * WORLD_W,
    y: 350 + Math.random() * 160,
    vx: (i % 2 === 0 ? 1 : -1) * (18 + Math.random() * 25),
    size: 8 + Math.random() * 14
  }));

  function render(ctx, canvas, state, zone, player, fishingSession, npcs, weather, timePeriod, t) {
    const W = canvas.width;
    const H = canvas.height;
    const scaleX = W / WORLD_W;
    const scaleY = H / WORLD_H;

    ctx.save();
    if (fishingSession.shake > 0 && !state.settings.reduceEffects) {
      ctx.translate((Math.random() - 0.5) * fishingSession.shake, (Math.random() - 0.5) * fishingSession.shake);
    }
    ctx.scale(scaleX, scaleY);

    // 1. Land & Shore
    ctx.fillStyle = zone.landColor;
    ctx.fillRect(0, 0, WORLD_W, zone.waterY);

    ctx.fillStyle = zone.shoreColor;
    ctx.fillRect(0, zone.waterY - 14, WORLD_W, 18);

    // 2. Water Gradient
    const wGrad = ctx.createLinearGradient(0, zone.waterY, 0, WORLD_H);
    wGrad.addColorStop(0, zone.waterColor);
    wGrad.addColorStop(1, zone.waterDeep);
    ctx.fillStyle = wGrad;
    ctx.fillRect(0, zone.waterY, WORLD_W, WORLD_H - zone.waterY);

    // Animated Waves (optimized for quality)
    const waveStep = state.settings.quality === "low" ? 60 : 32;
    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.lineWidth = 2;
    for (let y = zone.waterY + 25; y < WORLD_H - 20; y += waveStep) {
      ctx.beginPath();
      for (let x = 0; x <= WORLD_W; x += 40) {
        const wy = y + Math.sin(x * 0.02 + t * 2 + y * 0.1) * 3;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }

    // Swimming Fish Silhouettes
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    const fishCount = state.settings.quality === "low" ? 4 : ambientFish.length;
    for (let i = 0; i < fishCount; i++) {
      const f = ambientFish[i];
      f.x += f.vx * 0.016;
      if (f.x > WORLD_W + 30) f.x = -30;
      if (f.x < -30) f.x = WORLD_W + 30;
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.scale(f.vx >= 0 ? 1 : -1, 1);
      ctx.beginPath();
      ctx.ellipse(0, 0, f.size, f.size * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-f.size, 0);
      ctx.lineTo(-f.size - 7, -5);
      ctx.lineTo(-f.size - 7, 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 3. Fishing Spots
    for (const sp of (zone.spots || [])) {
      ctx.fillStyle = "rgba(0, 210, 255, 0.22)";
      ctx.beginPath();
      ctx.arc(sp.x, sp.y - 12, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#90e0ef";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.font = "bold 11px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("⚓ " + sp.label, sp.x, sp.y - 40);
    }

    // 4. Obstacles
    for (const obs of (zone.obstacles || [])) {
      ctx.save();
      ctx.translate(obs.x, obs.y);
      if (obs.type === "tree" || obs.type === "palm") {
        ctx.fillStyle = "#5c4033";
        ctx.fillRect(-5, 0, 10, 18);
        ctx.fillStyle = obs.type === "palm" ? "#2a9d8f" : "#1b4332";
        ctx.beginPath();
        ctx.arc(0, -6, obs.r * 0.9, 0, Math.PI * 2);
        ctx.fill();
      } else if (obs.type === "ice") {
        ctx.fillStyle = "#bae6fd";
        ctx.beginPath();
        ctx.moveTo(-obs.r, 10);
        ctx.lineTo(0, -obs.r);
        ctx.lineTo(obs.r, 10);
        ctx.closePath();
        ctx.fill();
      } else if (obs.type === "crate") {
        ctx.fillStyle = "#9c6644";
        ctx.fillRect(-obs.r * 0.7, -obs.r * 0.7, obs.r * 1.4, obs.r * 1.4);
        ctx.strokeStyle = "#582f0e";
        ctx.strokeRect(-obs.r * 0.7, -obs.r * 0.7, obs.r * 1.4, obs.r * 1.4);
      } else {
        ctx.fillStyle = "#64748b";
        ctx.beginPath();
        ctx.arc(0, 0, obs.r * 0.85, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 5. NPCs
    for (const n of npcs) {
      if (n.zone !== zone.id) continue;
      ctx.save();
      ctx.translate(n.x, n.y);
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.beginPath();
      ctx.ellipse(0, 14, 14, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = n.color;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.font = "16px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(n.icon, 0, 1);

      ctx.fillStyle = "#ffd166";
      ctx.font = "bold 11px Inter, sans-serif";
      ctx.fillText(n.name, 0, -24);
      ctx.restore();
    }

    // 6. Player Character + Pet
    drawPlayer(ctx, player, fishingSession, state, t);

    // 7. Fishing Line & Bobber
    if (fishingSession.state !== "idle") {
      const rodTipX = player.x + player.dir * 22;
      const rodTipY = player.y - 24;
      const bx = fishingSession.bobberX;
      const by = fishingSession.bobberY + (fishingSession.state === "waiting" ? Math.sin(t * 4) * 3 : (fishingSession.state === "reeling" ? Math.sin(t * 22) * 5 : 0));

      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(rodTipX, rodTipY);
      ctx.quadraticCurveTo((rodTipX + bx) / 2, Math.min(rodTipY, by) + 18, bx, by);
      ctx.stroke();

      // Bobber
      ctx.fillStyle = "#ef476f";
      ctx.beginPath();
      ctx.arc(bx, by, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(bx, by - 3, 3, 0, Math.PI * 2);
      ctx.fill();

      if (fishingSession.state === "reeling" && fishingSession.fish) {
        ctx.fillStyle = fishingSession.fish.color || "#fbbf24";
        ctx.beginPath();
        ctx.ellipse(bx + Math.sin(t * 10) * 14, by + 8, 12, 6, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Splashes
    ctx.fillStyle = "rgba(224, 247, 250, 0.85)";
    for (const s of fishingSession.splashes) {
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 8. Weather & Day/Night Overlay
    if (!state.settings.reduceEffects) {
      if (timePeriod.overlay !== "rgba(0, 0, 0, 0)") {
        ctx.fillStyle = timePeriod.overlay;
        ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      }
      if (weather.skyTint !== "rgba(255,255,220,0)") {
        ctx.fillStyle = weather.skyTint;
        ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      }
      const pLimit = state.settings.quality === "low" ? 20 : 65;
      if (weather.id === "Mưa" || weather.id === "Giông" || weather.id === "Bão") {
        ctx.strokeStyle = "rgba(180, 220, 255, 0.45)";
        ctx.lineWidth = 1.2;
        for (let i = 0; i < pLimit; i++) {
          const p = window.GameModules.Weather.particles[i];
          if (!p) break;
          ctx.beginPath();
          ctx.moveTo(p.x % WORLD_W, p.y % WORLD_H);
          ctx.lineTo((p.x % WORLD_W) - 4, (p.y % WORLD_H) + 12);
          ctx.stroke();
        }
      } else if (weather.id === "Tuyết") {
        ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
        for (let i = 0; i < pLimit; i++) {
          const p = window.GameModules.Weather.particles[i];
          if (!p) break;
          ctx.beginPath();
          ctx.arc(p.x % WORLD_W, p.y % WORLD_H, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    ctx.restore();
  }

  function drawPlayer(ctx, player, fishingSession, state, t) {
    ctx.save();
    ctx.translate(player.x, player.y);

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.ellipse(0, 14, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pet companion
    if (state.equipped.pet && window.GameModules.Pet) {
      const pet = window.GameModules.Pet.getPet(state.equipped.pet);
      if (pet) {
        const px = -player.dir * 26;
        const py = 4 + Math.sin(t * 5) * 3;
        ctx.font = "16px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(pet.icon, px, py);
      }
    }

    const bob = (player.anim === "walk" || player.anim === "run") ? Math.sin(t * (player.anim === "run" ? 14 : 9)) * 3 : 0;

    // Body
    ctx.fillStyle = "#0077b6";
    ctx.beginPath();
    ctx.roundRect(-9, -6 + bob, 18, 18, 5);
    ctx.fill();

    // Head
    ctx.fillStyle = "#ffcdb2";
    ctx.beginPath();
    ctx.arc(0, -14 + bob, 9, 0, Math.PI * 2);
    ctx.fill();

    // Hat (Nón lá / Mũ cần thủ)
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.moveTo(-13, -18 + bob);
    ctx.lineTo(0, -28 + bob);
    ctx.lineTo(13, -18 + bob);
    ctx.closePath();
    ctx.fill();

    // Fishing Rod
    ctx.strokeStyle = "#d97706";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(player.dir * 6, -2 + bob);
    const tipY = fishingSession.state === "reeling" ? -28 + Math.sin(t * 18) * 4 : -24 + bob;
    ctx.lineTo(player.dir * 24, tipY);
    ctx.stroke();

    ctx.restore();
  }

  function renderMinimap(mCanvas, zone, player, npcs) {
    const ctx = mCanvas.getContext("2d");
    const W = mCanvas.width;
    const H = mCanvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = zone.landColor;
    ctx.fillRect(0, 0, W, H * (zone.waterY / WORLD_H));
    ctx.fillStyle = zone.waterColor;
    ctx.fillRect(0, H * (zone.waterY / WORLD_H), W, H);

    // Fishing spots
    ctx.fillStyle = "#00d2ff";
    for (const sp of (zone.spots || [])) {
      ctx.fillRect((sp.x / WORLD_W) * W - 2, (sp.y / WORLD_H) * H - 2, 4, 4);
    }

    // NPCs
    ctx.fillStyle = "#ffd166";
    for (const n of npcs) {
      if (n.zone !== zone.id) continue;
      ctx.beginPath();
      ctx.arc((n.x / WORLD_W) * W, (n.y / WORLD_H) * H, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Player
    ctx.fillStyle = "#ef476f";
    ctx.beginPath();
    ctx.arc((player.x / WORLD_W) * W, (player.y / WORLD_H) * H, 3.8, 0, Math.PI * 2);
    ctx.fill();
  }

  return { WORLD_W, WORLD_H, render, renderMinimap };
})();
