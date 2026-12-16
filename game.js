window.onload = async () => {
  const M = window.GameModules;
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const minimapCanvas = document.getElementById("minimap-canvas");

  let fishDb = [];
  let npcsData = [];
  let questsData = [];

  if (window.GAME_DATA) {
    fishDb = window.GAME_DATA.fish;
    npcsData = window.GAME_DATA.npcs;
    questsData = window.GAME_DATA.quests;
  } else {
    try {
      const [fRes, nRes, qRes] = await Promise.all([
        fetch("data/fish.json"),
        fetch("data/npcs.json"),
        fetch("data/quests.json")
      ]);
      fishDb = await fRes.json();
      npcsData = await nRes.json();
      questsData = await qRes.json();
    } catch (e) {
      console.error("Failed to load JSON data:", e);
    }
  }

  const state = M.Save.load();
  M.Audio.setConfig(state.settings.muted, state.settings.volume);

  function saveNow() {
    M.Save.save(state);
  }

  function grantExp(amount) {
    state.exp += amount;
    let leveled = false;
    while (state.exp >= M.Utils.expForLevel(state.level)) {
      state.exp -= M.Utils.expForLevel(state.level);
      state.level += 1;
      state.diamonds += 5;
      leveled = true;
    }
    if (leveled) {
      M.Audio.playVictory(true);
      M.Utils.toast(`🎉 Lên cấp ${state.level}! (+5 Kim cương)`, "#ffd166");
    }
  }

  function showZoneBanner(name) {
    const el = document.getElementById("zone-toast");
    el.textContent = name;
    el.classList.add("show");
    clearTimeout(showZoneBanner._t);
    showZoneBanner._t = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function changeZone(zoneId) {
    M.Fishing.cancel();
    document.getElementById("reel-overlay").classList.remove("active");
    state.currentZone = zoneId;
    const z = M.World.getZone(zoneId);
    M.Player.player.x = 400;
    M.Player.player.y = 250;
    M.Player.player.targetX = null;
    M.Player.player.targetY = null;
    M.Audio.startAmbient(z.index);
    showZoneBanner(z.name);
    M.Quest.syncProgress(state, questsData);
    saveNow();
    M.UI.updateHUD();
  }

  const appCtx = { state, fishDb, npcsData, questsData, saveNow, grantExp, changeZone };
  M.UI.init(appCtx);

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  // Input state
  const keys = {};
  const joy = { x: 0, y: 0, active: false };

  window.addEventListener("keydown", (e) => {
    keys[e.code] = true;
    if (e.code === "KeyI") M.UI.showInventoryModal();
    else if (e.code === "KeyM") M.UI.showMapModal();
    else if (e.code === "Escape") {
      if (document.getElementById("modal-backdrop").classList.contains("active")) M.UI.closeModal();
      else M.UI.showSettingsModal();
    } else if (e.code === "KeyE") handleInteract();
    else if (e.code === "Space") {
      e.preventDefault();
      if (M.Fishing.session.state === "reeling") M.Fishing.session.isPulling = true;
      else if (M.Fishing.session.state === "idle") handleCast();
    }
  });

  window.addEventListener("keyup", (e) => {
    keys[e.code] = false;
    if (e.code === "Space" && M.Fishing.session.state === "reeling") {
      M.Fishing.session.isPulling = false;
    }
  });

  // Canvas tap-to-move or click NPC
  canvas.addEventListener("pointerdown", (e) => {
    M.Audio.ensureCtx();
    if (M.Fishing.session.state !== "idle") return;
    const rect = canvas.getBoundingClientRect();
    const wx = ((e.clientX - rect.left) / rect.width) * M.Renderer.WORLD_W;
    const wy = ((e.clientY - rect.top) / rect.height) * M.Renderer.WORLD_H;

    // Check if clicked on an NPC
    for (const n of npcsData) {
      if (n.zone === state.currentZone && Math.hypot(wx - n.x, wy - n.y) < 32) {
        M.Audio.playClick();
        M.UI.showNpcModal(n);
        return;
      }
    }
    M.Player.player.targetX = wx;
    M.Player.player.targetY = wy;
  });

  // Virtual Joystick
  const joyZone = document.getElementById("joystick-zone");
  const joyKnob = document.getElementById("joystick-knob");
  function updateJoy(clientX, clientY) {
    const r = joyZone.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const maxR = r.width * 0.38;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const d = Math.hypot(dx, dy);
    if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; }
    joyKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    joy.x = dx / maxR;
    joy.y = dy / maxR;
  }
  joyZone.addEventListener("pointerdown", (e) => {
    M.Audio.ensureCtx();
    joy.active = true;
    joyZone.setPointerCapture(e.pointerId);
    updateJoy(e.clientX, e.clientY);
  });
  joyZone.addEventListener("pointermove", (e) => { if (joy.active) updateJoy(e.clientX, e.clientY); });
  const resetJoy = () => {
    joy.active = false;
    joy.x = 0; joy.y = 0;
    joyKnob.style.transform = "translate(-50%, -50%)";
  };
  joyZone.addEventListener("pointerup", resetJoy);
  joyZone.addEventListener("pointercancel", resetJoy);

  // Action Buttons
  function handleCast() {
    M.Audio.ensureCtx();
    const zone = M.World.getZone(state.currentZone);
    if (M.Fishing.session.state !== "idle") {
      M.Fishing.cancel();
      document.getElementById("reel-overlay").classList.remove("active");
      M.Utils.toast("Đã thu cần.", "#94a3b8");
      return;
    }
    if (!M.Player.isNearWater(zone)) {
      M.Utils.toast("Hãy di chuyển lại gần mép nước để thả cần!", "#ffd166");
      return;
    }
    const mode = M.Modes.getMode(state.currentMode);
    M.Fishing.startCast(M.Player.player, zone, state, M.Weather.getWeather(), mode);
    M.UI.updateHUD();
  }

  function handleInteract() {
    M.Audio.ensureCtx();
    const near = M.Player.getNearestNpc(npcsData, state.currentZone);
    if (near) {
      M.Audio.playClick();
      M.UI.showNpcModal(near);
    } else {
      M.Utils.toast("Không có NPC nào ở gần bạn.", "#94a3b8");
    }
  }

  document.getElementById("btn-cast").addEventListener("click", handleCast);
  document.getElementById("btn-interact").addEventListener("click", handleInteract);
  const sprintBtn = document.getElementById("btn-sprint");
  sprintBtn.addEventListener("click", () => {
    M.Player.player.sprint = !M.Player.player.sprint;
    sprintBtn.classList.toggle("active", M.Player.player.sprint);
  });

  // Reeling Hold Button
  const holdBtn = document.getElementById("btn-hold-reel");
  const startPull = (e) => { e.preventDefault(); M.Fishing.session.isPulling = true; holdBtn.classList.add("pulling"); };
  const stopPull = () => { M.Fishing.session.isPulling = false; holdBtn.classList.remove("pulling"); };
  holdBtn.addEventListener("pointerdown", startPull);
  holdBtn.addEventListener("pointerup", stopPull);
  holdBtn.addEventListener("pointercancel", stopPull);
  holdBtn.addEventListener("pointerleave", stopPull);

  // Top & Bottom Menu Bindings
  document.getElementById("btn-menu-bag").onclick = () => { M.Audio.playClick(); M.UI.showInventoryModal(); };
  document.getElementById("btn-menu-equip").onclick = () => { M.Audio.playClick(); M.UI.showEquipmentModal(); };
  document.getElementById("btn-menu-shop").onclick = () => { M.Audio.playClick(); M.UI.showShopModal(); };
  document.getElementById("btn-menu-quest").onclick = () => { M.Audio.playClick(); M.UI.showQuestsModal(); };
  document.getElementById("btn-menu-map").onclick = () => { M.Audio.playClick(); M.UI.showMapModal(); };
  document.getElementById("minimap-wrap").onclick = () => { M.Audio.playClick(); M.UI.showMapModal(); };
  document.getElementById("hud-quest-mini").onclick = () => { M.Audio.playClick(); M.UI.showQuestsModal(); };
  document.getElementById("btn-menu-col").onclick = () => { M.Audio.playClick(); M.UI.showCollectionModal(); };
  document.getElementById("btn-menu-pet").onclick = () => { M.Audio.playClick(); M.UI.showPetsModal(); };
  document.getElementById("btn-menu-mode").onclick = () => { M.Audio.playClick(); M.UI.showModesModal(); };
  document.getElementById("btn-menu-ach").onclick = () => { M.Audio.playClick(); M.UI.showAchievementsModal(); };
  document.getElementById("btn-menu-set").onclick = () => { M.Audio.playClick(); M.UI.showSettingsModal(); };

  // Start Screen Bindings
  const startScreen = document.getElementById("start-screen");
  document.getElementById("btn-start-play").onclick = () => {
    M.Audio.ensureCtx();
    M.Audio.playVictory(false);
    startScreen.classList.add("hidden");
    const z = M.World.getZone(state.currentZone);
    M.Audio.startAmbient(z.index);
    showZoneBanner(z.name);
  };
  document.getElementById("btn-start-modes").onclick = () => { startScreen.classList.add("hidden"); M.UI.showModesModal(); };
  document.getElementById("btn-start-set").onclick = () => { startScreen.classList.add("hidden"); M.UI.showSettingsModal(); };

  // Auto-save every 20s
  setInterval(saveNow, 20000);

  // Initial HUD
  M.Quest.syncProgress(state, questsData);
  M.UI.updateHUD();

  let lastT = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;

    const zone = M.World.getZone(state.currentZone);
    const weather = M.Weather.getWeather();
    const timePeriod = M.Weather.getTimePeriod();
    const mode = M.Modes.getMode(state.currentMode);

    M.Weather.update(dt, zone);
    M.Player.update(dt, keys, joy, zone, M.Fishing.session.state !== "idle");

    M.Fishing.update(dt, state, fishDb, zone, weather, timePeriod, mode, {
      onBite: (fish) => {
        M.Utils.toast(`⚡ CÁ ĐÃ CẮN CÂU: ${fish.isBoss ? '👑 BOSS ' : ''}${fish.name}!`, "#ffd166");
        document.getElementById("reel-overlay").classList.add("active");
        document.getElementById("reel-fish-name").textContent = `${fish.isBoss ? '👑 ' : ''}${fish.name} (${M.Utils.formatWeight(M.Fishing.session.weightKg)})`;
      },
      onEscape: (reason) => {
        document.getElementById("reel-overlay").classList.remove("active");
        M.Utils.toast(reason, "#ef476f");
      },
      onCatch: (fish, weightKg, lengthCm) => {
        document.getElementById("reel-overlay").classList.remove("active");
        const stats = M.Equipment.getPlayerStats(state);
        const rInfo = M.Utils.RARITY_INFO[fish.rarity] || M.Utils.RARITY_INFO["Thường"];

        const weightRatio = Math.max(0.5, weightKg / Math.max(1, fish.minWeightKg));
        const valueGold = Math.round(fish.basePrice * Math.pow(weightRatio, 0.35) * stats.goldMult * (mode.rewardMult || 1));
        const expGain = Math.round(fish.exp * stats.expMult * (mode.id === "adventure" ? 1.35 : 1));

        const isNewSpecies = !state.collection[fish.id];
        if (!state.collection[fish.id]) {
          state.collection[fish.id] = { count: 0, maxWeight: 0, rarity: fish.rarity };
        }
        state.collection[fish.id].count += 1;
        state.collection[fish.id].maxWeight = Math.max(state.collection[fish.id].maxWeight, weightKg);

        const isNewRecord = weightKg > state.records.heaviestKg;
        if (isNewRecord) {
          state.records.heaviestKg = weightKg;
          state.records.heaviestName = fish.name;
        }
        if (lengthCm > state.records.longestCm) state.records.longestCm = lengthCm;
        if (rInfo.rank > state.records.rarestRank) {
          state.records.rarestRank = rInfo.rank;
          state.records.rarestName = fish.name;
        }
        if (valueGold > state.records.highestValue) state.records.highestValue = valueGold;
        state.records.totalCaught += 1;
        state.records.totalWeightKg += weightKg;
        if (fish.isBoss) state.records.bossesCaught += 1;
        if (mode.id === "special_event") state.eventPoints += 10;

        // Material drop chance
        let matDrop = null;
        if (Math.random() < (mode.id === "ocean_explore" ? 0.45 : 0.22)) {
          const matKeys = ["go_quy", "sat_bien", "ngoc_trai", "tinh_the_van_can"];
          const matLabels = { go_quy: "Gỗ Quý", sat_bien: "Sắt Biển", ngoc_trai: "Ngọc Trai", tinh_the_van_can: "Tinh Thể Vạn Cân" };
          const pick = matKeys[Math.min(matKeys.length - 1, Math.floor(Math.random() * (rInfo.rank >= 5 ? 4 : 2)))];
          state.materials[pick] = (state.materials[pick] || 0) + 1;
          matDrop = matLabels[pick];
        }

        grantExp(expGain);
        M.Audio.playVictory(rInfo.rank >= 4);
        M.Quest.syncProgress(state, questsData);
        const newAchs = M.Achievement.evaluate(state);
        for (const a of newAchs) {
          M.Utils.toast(`🏆 Mở khóa Thành Tựu: ${a.name}!`, "#ffd166");
        }
        saveNow();
        M.UI.updateHUD();
        M.UI.showCatchModal(fish, weightKg, lengthCm, valueGold, expGain, isNewSpecies, isNewRecord, matDrop);
      }
    });

    // Update Reeling Overlay Bars
    if (M.Fishing.session.state === "reeling") {
      const s = M.Fishing.session;
      document.getElementById("reel-prog-bar").style.width = `${s.progress}%`;
      document.getElementById("reel-prog-txt").textContent = `${Math.round(s.progress)}%`;
      document.getElementById("reel-tens-bar").style.width = `${s.tension}%`;
      document.getElementById("reel-tens-bar").style.background = s.tension > 85 ? "#ef476f" : (s.tension > 60 ? "#ffd166" : "#06d6a0");
      document.getElementById("reel-dur-bar").style.width = `${(s.durability / s.maxDurability) * 100}%`;
      document.getElementById("reel-surge-txt").textContent = s.surgeDir < 0 ? "⚠️ CÁ ĐANG VÙNG VẪY MẠNH! (Thả nút)" : "🔥 KÉO NGAY!";
    }

    // Update Cast Button Label
    const castBtn = document.getElementById("btn-cast");
    if (M.Fishing.session.state === "idle") castBtn.innerHTML = "🎣<br>THẢ CẦN";
    else if (M.Fishing.session.state === "waiting") castBtn.innerHTML = "⏳<br>ĐANG CHỜ";
    else castBtn.innerHTML = "🛑<br>HỦY";

    M.Renderer.render(ctx, canvas, state, zone, M.Player.player, M.Fishing.session, npcsData, weather, timePeriod, now / 1000);
    M.Renderer.renderMinimap(minimapCanvas, zone, M.Player.player, npcsData);

    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
};
