window.GameModules = window.GameModules || {};

window.GameModules.Weather = (() => {
  const WEATHERS = [
    { id: "Nắng", icon: "☀️", rarityBonus: 1.0, waitMult: 1.0, skyTint: "rgba(255,255,220,0)" },
    { id: "Mưa", icon: "🌧️", rarityBonus: 1.18, waitMult: 0.9, skyTint: "rgba(30,50,80,0.22)" },
    { id: "Giông", icon: "⛈️", rarityBonus: 1.35, waitMult: 0.85, skyTint: "rgba(20,25,55,0.34)" },
    { id: "Bão", icon: "🌪️", rarityBonus: 1.55, waitMult: 0.8, skyTint: "rgba(15,20,40,0.42)" },
    { id: "Sương mù", icon: "🌫️", rarityBonus: 1.25, waitMult: 0.95, skyTint: "rgba(180,200,210,0.25)" },
    { id: "Tuyết", icon: "❄️", rarityBonus: 1.3, waitMult: 1.0, skyTint: "rgba(210,235,255,0.2)" }
  ];

  const TIMES = [
    { id: "Bình minh", icon: "🌅", overlay: "rgba(255, 160, 100, 0.14)", rarityBonus: 1.15 },
    { id: "Ban ngày", icon: "🌤️", overlay: "rgba(0, 0, 0, 0)", rarityBonus: 1.0 },
    { id: "Hoàng hôn", icon: "🌇", overlay: "rgba(255, 110, 60, 0.2)", rarityBonus: 1.2 },
    { id: "Ban đêm", icon: "🌙", overlay: "rgba(8, 16, 42, 0.45)", rarityBonus: 1.35 }
  ];

  let currentWeatherIdx = 0;
  let timeMinutes = 480; // 08:00
  let weatherTimer = 0;
  const particles = [];

  function initParticles(count = 70) {
    particles.length = 0;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * 1400,
        y: Math.random() * 900,
        vx: -1 - Math.random() * 2,
        vy: 4 + Math.random() * 6,
        size: 1.5 + Math.random() * 2.5
      });
    }
  }
  initParticles();

  function update(dt, zone) {
    timeMinutes = (timeMinutes + dt * 6) % 1440; // 1 real sec = 6 game min
    weatherTimer += dt;
    if (weatherTimer > 45) {
      weatherTimer = 0;
      const pool = (zone && zone.weathers) ? zone.weathers : ["Nắng", "Mưa", "Sương mù"];
      const pick = pool[Math.floor(Math.random() * pool.length)];
      const idx = WEATHERS.findIndex(w => w.id === pick);
      currentWeatherIdx = idx >= 0 ? idx : 0;
    }

    const w = getWeather();
    if (w.id === "Mưa" || w.id === "Giông" || w.id === "Bão" || w.id === "Tuyết") {
      const speedMult = w.id === "Tuyết" ? 0.35 : (w.id === "Bão" ? 1.8 : 1.0);
      for (const p of particles) {
        p.x += p.vx * speedMult;
        p.y += p.vy * speedMult;
        if (p.y > 900) { p.y = -10; p.x = Math.random() * 1400; }
        if (p.x < 0) p.x = 1400;
      }
    }
  }

  function getWeather() { return WEATHERS[currentWeatherIdx] || WEATHERS[0]; }

  function getTimePeriod() {
    if (timeMinutes >= 300 && timeMinutes < 480) return TIMES[0];
    if (timeMinutes >= 480 && timeMinutes < 1020) return TIMES[1];
    if (timeMinutes >= 1020 && timeMinutes < 1140) return TIMES[2];
    return TIMES[3];
  }

  function getClockString() {
    const h = Math.floor(timeMinutes / 60);
    const m = Math.floor(timeMinutes % 60);
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  }

  function setWeatherById(id) {
    const idx = WEATHERS.findIndex(w => w.id === id);
    if (idx >= 0) currentWeatherIdx = idx;
  }

  return { update, getWeather, getTimePeriod, getClockString, setWeatherById, particles };
})();
