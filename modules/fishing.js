window.GameModules = window.GameModules || {};

window.GameModules.Fishing = (() => {
  const session = {
    state: "idle", // idle, casting, waiting, bite, reeling
    castPower: 0.65,
    bobberX: 0,
    bobberY: 0,
    waitTimer: 0,
    biteTimer: 0,
    fish: null,
    weightKg: 0,
    lengthCm: 0,
    progress: 0,
    tension: 0,
    durability: 100,
    maxDurability: 100,
    fishStamina: 100,
    surgeDir: 1,
    surgeTimer: 0,
    isPulling: false,
    shake: 0,
    splashes: []
  };

  function addSplash(x, y, count = 8) {
    for (let i = 0; i < count; i++) {
      session.splashes.push({
        x, y,
        vx: (Math.random() - 0.5) * 90,
        vy: -40 - Math.random() * 80,
        life: 0.45 + Math.random() * 0.25
      });
    }
  }

  function pickFish(state, fishDb, zone, weather, timePeriod, mode) {
    const { RARITY_INFO } = window.GameModules.Utils;
    const stats = window.GameModules.Equipment.getPlayerStats(state);
    const pool = fishDb.filter(f => f.zones.includes(zone.id));
    if (!pool.length) return fishDb[0];

    const baitId = state.equipped.bait;
    const weights = pool.map(f => {
      const rRank = RARITY_INFO[f.rarity]?.rank || 1;
      let w = Math.pow(0.42, rRank - 1) * 100;
      w *= (1 + stats.luck * (rRank >= 3 ? 0.45 : 0.05));
      w *= weather.rarityBonus * timePeriod.rarityBonus;
      if (f.favoriteBait === baitId) w *= 2.4;
      if (f.timePref === timePeriod.id || f.timePref === "Cả ngày") w *= 1.35;
      if (f.weatherPref === weather.id || f.weatherPref === "Mọi thời tiết") w *= 1.3;
      if (mode.id === "boss_hunt" && f.isBoss) w *= 3.0;
      if (mode.id === "collection" && !state.collection[f.id]) w *= 2.8;
      w *= (1 + (mode.rarityBonus || 0) * (rRank >= 3 ? 0.5 : 0));
      return Math.max(0.05, w);
    });

    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (let i = 0; i < pool.length; i++) {
      r -= weights[i];
      if (r <= 0) return pool[i];
    }
    return pool[0];
  }

  function startCast(player, zone, state, weather, mode) {
    const Audio = window.GameModules.Audio;
    const stats = window.GameModules.Equipment.getPlayerStats(state);

    // Consume 1 bait if available (giun is infinite fallback if 0)
    const bId = state.equipped.bait;
    if ((state.baits[bId] || 0) > 0) {
      state.baits[bId] -= 1;
    } else {
      state.equipped.bait = "giun";
    }

    session.state = "casting";
    session.bobberX = Math.max(60, Math.min(740, player.x + (Math.random() - 0.5) * 60));
    session.bobberY = (zone.waterY || 320) + 55 + session.castPower * 120;
    const modeWaitMult = (mode.id === "endless" || mode.id === "time_attack") ? 0.65 : 1.0;
    session.waitTimer = (2.0 + Math.random() * 2.8) * stats.waitMult * weather.waitMult * modeWaitMult;

    Audio.playCast();
    setTimeout(() => {
      if (session.state === "casting") {
        session.state = "waiting";
        addSplash(session.bobberX, session.bobberY, 10);
        Audio.playSplash();
      }
    }, 350);
  }

  function startReeling(state, fishDb, zone, weather, timePeriod, mode, onHookCallback) {
    const Audio = window.GameModules.Audio;
    const stats = window.GameModules.Equipment.getPlayerStats(state);
    const fish = pickFish(state, fishDb, zone, weather, timePeriod, mode);

    let minW = fish.minWeightKg;
    let maxW = fish.maxWeightKg;
    if (mode.id === "giant_hunt") { minW *= 1.5; maxW *= 1.5; }
    else if (mode.id === "van_can_challenge") { minW *= 2.0; maxW *= 2.5; }
    else if (mode.id === "weight_record") { maxW *= 1.8; }

    // Skew random towards normal, with lucky spikes
    const roll = Math.pow(Math.random(), 1.6);
    const weightKg = Number((minW + (maxW - minW) * roll).toFixed(2));
    const lengthCm = Math.round(25 + Math.pow(weightKg, 0.36) * 24);

    session.fish = fish;
    session.weightKg = weightKg;
    session.lengthCm = lengthCm;
    session.progress = 22;
    session.tension = 18;
    session.maxDurability = stats.lineDurability;
    session.durability = stats.lineDurability;
    session.fishStamina = 100;
    session.surgeDir = 1;
    session.surgeTimer = 1.5;
    session.isPulling = false;
    session.state = "reeling";

    Audio.playBite();
    addSplash(session.bobberX, session.bobberY, 14);
    if (onHookCallback) onHookCallback(fish, weightKg);
  }

  function update(dt, state, fishDb, zone, weather, timePeriod, mode, callbacks) {
    // Update splashes
    for (let i = session.splashes.length - 1; i >= 0; i--) {
      const s = session.splashes[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 220 * dt;
      s.life -= dt;
      if (s.life <= 0) session.splashes.splice(i, 1);
    }
    if (session.shake > 0) session.shake = Math.max(0, session.shake - dt * 12);

    if (session.state === "waiting") {
      session.waitTimer -= dt;
      if (session.waitTimer <= 0) {
        session.state = "bite";
        session.biteTimer = 1.8;
        startReeling(state, fishDb, zone, weather, timePeriod, mode, callbacks.onBite);
      }
    } else if (session.state === "reeling") {
      const stats = window.GameModules.Equipment.getPlayerStats(state);
      const fish = session.fish;
      const weightFactor = Math.log10(Math.max(1, session.weightKg) + 1);
      const effectiveFishForce = (fish.difficulty * 6.5 + weightFactor * 5.5) * (mode.id === "van_can_challenge" ? 1.25 : 1.0);
      const playerForce = (18 + Math.sqrt(stats.power) * 4.2) * stats.reelSpeed;

      session.surgeTimer -= dt;
      if (session.surgeTimer <= 0) {
        session.surgeTimer = 1.1 + Math.random() * 1.4;
        session.surgeDir = Math.random() < 0.42 ? -1 : 1; // -1 = fish surging hard!
        if (session.surgeDir < 0) {
          addSplash(session.bobberX, session.bobberY, 6);
          session.shake = 4;
        }
      }

      const isSurging = session.surgeDir < 0;
      const tensionMult = (1 - stats.tensionReduce) * (isSurging ? 1.65 : 0.85);

      if (session.isPulling) {
        const gain = Math.max(4, (playerForce - effectiveFishForce * 0.45)) * dt;
        session.progress = Math.min(100, session.progress + gain);
        session.tension = Math.min(100, session.tension + (28 + effectiveFishForce * 0.55) * tensionMult * dt);
        session.fishStamina = Math.max(0, session.fishStamina - 14 * dt);
        if (Math.random() < 0.25) window.GameModules.Audio.playReelTick();
      } else {
        session.progress = Math.max(0, session.progress - (isSurging ? 6.5 : 2.5) * dt);
        session.tension = Math.max(0, session.tension - 36 * dt);
      }

      if (session.tension >= 92) {
        const dmg = (mode.id === "survival" ? 32 : 24) * dt;
        session.durability = Math.max(0, session.durability - dmg);
        session.shake = 5;
      }

      if (session.durability <= 0) {
        session.state = "idle";
        session.isPulling = false;
        window.GameModules.Audio.playSnap();
        if (callbacks.onEscape) callbacks.onEscape("Đứt dây câu! Hãy thả nút khi độ căng lên vùng đỏ hoặc nâng cấp dây.");
        return;
      }

      if (session.progress >= 100) {
        const caughtFish = session.fish;
        const w = session.weightKg;
        const l = session.lengthCm;
        session.state = "idle";
        session.isPulling = false;
        if (callbacks.onCatch) callbacks.onCatch(caughtFish, w, l);
      }
    }
  }

  function cancel() {
    session.state = "idle";
    session.isPulling = false;
  }

  return { session, startCast, update, cancel, addSplash };
})();
