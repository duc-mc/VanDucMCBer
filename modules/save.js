window.GameModules = window.GameModules || {};

window.GameModules.Save = (() => {
  const SAVE_KEY = "cau_ca_van_can_save_v1";

  function defaultState() {
    return {
      saveVersion: 1,
      playerName: "Cần Thủ Tập Sự",
      level: 1,
      exp: 0,
      gold: 250,
      diamonds: 15,
      seaGems: 0,
      eventPoints: 0,
      currentZone: "ho_tan_thu",
      unlockedZones: ["ho_tan_thu"],
      currentMode: "free_world",
      equipped: {
        rod: "rod_go",
        reel: "reel_go",
        line: "line_go",
        hook: "hook_go",
        float: "float_go",
        bait: "giun",
        boat: "boat_none",
        outfit: "outfit_go",
        accessory: "acc_none",
        pet: null
      },
      ownedGear: ["rod_go", "reel_go", "line_go", "hook_go", "float_go", "boat_none", "outfit_go", "acc_none"],
      gearLevels: {},
      baits: { giun: 30, cam: 15, tom: 5 },
      materials: { go_quy: 2, sat_bien: 0, ngoc_trai: 0, tinh_the_van_can: 0 },
      fishBag: [],
      fishTank: [],
      collection: {},
      pets: {
        meo_ngu_phu: { owned: true, level: 1, exp: 0 }
      },
      quests: {
        q_main_1: { status: "active", progress: 0 }
      },
      achievements: {},
      records: {
        heaviestKg: 0,
        heaviestName: "",
        longestCm: 0,
        rarestName: "",
        rarestRank: 0,
        highestValue: 0,
        totalCaught: 0,
        totalWeightKg: 0,
        bossesCaught: 0,
        upgradesDone: 0
      },
      settings: {
        muted: false,
        volume: 0.5,
        quality: "high",
        reduceEffects: false
      },
      leaderboard: [
        { name: "Thần Ngư Vương", heaviestKg: 12000000, totalCaught: 1540, level: 55 },
        { name: "Đại Hải Tặc", heaviestKg: 850000, totalCaught: 620, level: 38 },
        { name: "Lão Ngư Ông", heaviestKg: 45000, totalCaught: 310, level: 22 }
      ]
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const def = defaultState();
      return {
        ...def,
        ...parsed,
        equipped: { ...def.equipped, ...(parsed.equipped || {}) },
        baits: { ...def.baits, ...(parsed.baits || {}) },
        materials: { ...def.materials, ...(parsed.materials || {}) },
        records: { ...def.records, ...(parsed.records || {}) },
        settings: { ...def.settings, ...(parsed.settings || {}) }
      };
    } catch (_) {
      return defaultState();
    }
  }

  function save(state) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
      return true;
    } catch (_) {
      return false;
    }
  }

  function reset() {
    try { localStorage.removeItem(SAVE_KEY); } catch (_) {}
    return defaultState();
  }

  function exportJson(state) {
    return JSON.stringify(state, null, 2);
  }

  function importJson(str) {
    const parsed = JSON.parse(str);
    if (!parsed || typeof parsed.level !== "number" || !parsed.records) {
      throw new Error("Dữ liệu sao lưu không hợp lệ!");
    }
    const def = defaultState();
    return {
      ...def,
      ...parsed,
      equipped: { ...def.equipped, ...(parsed.equipped || {}) },
      records: { ...def.records, ...(parsed.records || {}) },
      settings: { ...def.settings, ...(parsed.settings || {}) }
    };
  }

  return { defaultState, load, save, reset, exportJson, importJson };
})();
