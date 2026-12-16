window.GameModules = window.GameModules || {};

window.GameModules.Utils = (() => {
  const RARITY_INFO = {
    "Thường":        { rank: 1, color: "#94a3b8", bg: "rgba(148,163,184,0.18)", mult: 1.0 },
    "Không phổ biến":{ rank: 2, color: "#4ade80", bg: "rgba(74,222,128,0.18)",  mult: 1.5 },
    "Hiếm":          { rank: 3, color: "#38bdf8", bg: "rgba(56,189,248,0.18)",  mult: 2.3 },
    "Sử thi":        { rank: 4, color: "#c084fc", bg: "rgba(192,132,252,0.20)", mult: 3.8 },
    "Huyền thoại":   { rank: 5, color: "#fbbf24", bg: "rgba(251,191,36,0.22)",  mult: 6.5 },
    "Thần thoại":    { rank: 6, color: "#fb7185", bg: "rgba(251,113,133,0.22)", mult: 11.0 },
    "Thượng Cổ":     { rank: 7, color: "#2dd4bf", bg: "rgba(45,212,191,0.24)",  mult: 18.0 },
    "Vạn Cân":       { rank: 8, color: "#f43f5e", bg: "rgba(244,63,94,0.28)",   mult: 32.0 }
  };

  function formatWeight(kg) {
    if (kg < 1) return `${Math.round(kg * 1000)} g`;
    if (kg < 1000) return `${kg.toLocaleString("vi-VN", { maximumFractionDigits: 1 })} kg`;
    const tons = kg / 1000;
    if (tons < 1000000) return `${tons.toLocaleString("vi-VN", { maximumFractionDigits: 1 })} tấn`;
    return `${(tons / 1000000).toLocaleString("vi-VN", { maximumFractionDigits: 2 })} triệu tấn`;
  }

  function getWeightTier(kg) {
    if (kg < 5) return "Cá nhỏ";
    if (kg < 50) return "Cá vừa";
    if (kg < 500) return "Cá lớn";
    if (kg < 5000) return "Đại ngư";
    if (kg < 50000) return "Siêu đại ngư";
    if (kg < 500000) return "Khổng lồ";
    if (kg < 5000000) return "Vạn Cân";
    if (kg < 100000000) return "Thần Ngư";
    return "Cổ Thần Ngư";
  }

  function formatNum(n) {
    return Math.floor(Number(n) || 0).toLocaleString("vi-VN");
  }

  function expForLevel(lv) {
    return Math.floor(80 * Math.pow(lv, 1.55));
  }

  function getTitle(state) {
    const maxW = state.records.heaviestKg || 0;
    if (maxW >= 1000000) return "Thần Ngư Chi Chủ";
    if (maxW >= 100000) return "Vạn Cân Ngư Vương";
    if (state.level >= 25 || maxW >= 5000) return "Đại Ngư Sư";
    if (state.level >= 12 || maxW >= 200) return "Cao Thủ";
    if (state.level >= 4 || state.records.totalCaught >= 15) return "Cần Thủ";
    return "Tân Thủ";
  }

  function toast(msg, color = "#00d2ff") {
    const c = document.getElementById("toast-container");
    if (!c) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.style.borderLeftColor = color;
    el.textContent = msg;
    c.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      setTimeout(() => el.remove(), 250);
    }, 3000);
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  return { RARITY_INFO, formatWeight, getWeightTier, formatNum, expForLevel, getTitle, toast, clamp };
})();
