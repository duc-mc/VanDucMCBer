window.GameModules = window.GameModules || {};

window.GameModules.Pet = (() => {
  const PETS = [
    { id: "meo_ngu_phu", name: "Mèo Ngư Phủ", icon: "🐱", rarity: "Thường", price: 0, currency: "gold", luck: 0.05, gold: 0.05, wait: 0.05, exp: 0.05, desc: "Bạn đồng hành trung thành của mọi cần thủ." },
    { id: "rai_ca_may_man", name: "Rái Cá May Mắn", icon: "🦦", rarity: "Không phổ biến", price: 3500, currency: "gold", luck: 0.12, gold: 0.1, wait: 0.08, exp: 0.08, desc: "Đánh hơi cực nhạy các đàn cá lớn." },
    { id: "cua_vang", name: "Cua Hoàng Kim", icon: "🦀", rarity: "Hiếm", price: 18000, currency: "gold", luck: 0.18, gold: 0.25, wait: 0.08, exp: 0.1, desc: "Tăng mạnh tiền vàng khi bán cá." },
    { id: "ca_heo_xanh", name: "Cá Heo Xanh", icon: "🐬", rarity: "Sử thi", price: 50, currency: "diamonds", luck: 0.25, gold: 0.2, wait: 0.15, exp: 0.2, desc: "Giảm thời gian chờ cá cắn câu rõ rệt." },
    { id: "rua_co_dai", name: "Rùa Cổ Đại", icon: "🐢", rarity: "Huyền thoại", price: 150, currency: "diamonds", luck: 0.35, gold: 0.3, wait: 0.15, exp: 0.3, desc: "Mang lại phúc khí câu cá khổng lồ." },
    { id: "tieu_long_vuong", name: "Tiểu Long Vương", icon: "🐲", rarity: "Thần thoại", price: 400, currency: "diamonds", luck: 0.55, gold: 0.45, wait: 0.22, exp: 0.45, desc: "Con cháu Long Vương giúp triệu hồi cá Vạn Cân." }
  ];

  function getPet(id) { return PETS.find(p => p.id === id); }

  function getActiveBonuses(state) {
    const pid = state.equipped.pet;
    if (!pid || !state.pets[pid] || !state.pets[pid].owned) {
      return { luck: 0, gold: 0, wait: 0, exp: 0 };
    }
    const base = getPet(pid);
    const lv = state.pets[pid].level || 1;
    const mult = 1 + (lv - 1) * 0.15;
    return {
      luck: base.luck * mult,
      gold: base.gold * mult,
      wait: Math.min(0.45, base.wait * mult),
      exp: base.exp * mult
    };
  }

  return { PETS, getPet, getActiveBonuses };
})();
