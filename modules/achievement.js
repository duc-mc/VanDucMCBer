window.GameModules = window.GameModules || {};

window.GameModules.Achievement = (() => {
  const LIST = [
    { id: "ach_first", name: "Cần Thủ Mới", desc: "Câu con cá đầu tiên", check: s => s.records.totalCaught >= 1, reward: { gold: 100, diamonds: 5 } },
    { id: "ach_100", name: "Bậc Thầy Kiên Nhẫn", desc: "Câu 100 con cá", check: s => s.records.totalCaught >= 100, reward: { gold: 3000, diamonds: 20 } },
    { id: "ach_1000", name: "Huyền Thoại Đại Dương", desc: "Câu 1.000 con cá", check: s => s.records.totalCaught >= 1000, reward: { gold: 50000, diamonds: 100 } },
    { id: "ach_100kg", name: "Kéo Cá Trăm Ký", desc: "Câu cá nặng trên 100 kg", check: s => s.records.heaviestKg >= 100, reward: { gold: 1500, diamonds: 10 } },
    { id: "ach_1t", name: "Thợ Săn Cá Tấn", desc: "Câu cá nặng trên 1 tấn (1.000 kg)", check: s => s.records.heaviestKg >= 1000, reward: { gold: 8000, diamonds: 25 } },
    { id: "ach_100t", name: "Kình Ngư Bách Tấn", desc: "Câu cá nặng trên 100 tấn", check: s => s.records.heaviestKg >= 100000, reward: { gold: 60000, diamonds: 80 } },
    { id: "ach_vancan", name: "Chân Mệnh Vạn Cân", desc: "Câu cá độ hiếm Vạn Cân hoặc nặng trên 1.000 tấn", check: s => s.records.heaviestKg >= 1000000 || s.records.rarestRank >= 8, reward: { gold: 500000, diamonds: 300 } },
    { id: "ach_species50", name: "Nhà Hải Dương Học", desc: "Thu thập 50 loài cá khác nhau", check: s => Object.keys(s.collection).length >= 50, reward: { gold: 40000, diamonds: 75 } },
    { id: "ach_species100", name: "Bách Khoa Thủy Tộc", desc: "Thu thập 100 loài cá khác nhau", check: s => Object.keys(s.collection).length >= 100, reward: { gold: 300000, diamonds: 300 } },
    { id: "ach_boss", name: "Kẻ Săn Boss Biển", desc: "Chinh phục ít nhất 1 Cá Boss", check: s => s.records.bossesCaught >= 1, reward: { gold: 50000, diamonds: 60 } },
    { id: "ach_zones10", name: "Chinh Phục Thế Giới", desc: "Mở khóa toàn bộ 10 khu vực", check: s => s.unlockedZones.length >= 10, reward: { gold: 250000, diamonds: 200 } }
  ];

  function evaluate(state) {
    const unlockedNow = [];
    for (const a of LIST) {
      if (!state.achievements[a.id] && a.check(state)) {
        state.achievements[a.id] = true;
        state.gold += a.reward.gold || 0;
        state.diamonds += a.reward.diamonds || 0;
        unlockedNow.push(a);
      }
    }
    return unlockedNow;
  }

  return { LIST, evaluate };
})();
