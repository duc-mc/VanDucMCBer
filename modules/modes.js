window.GameModules = window.GameModules || {};

window.GameModules.Modes = (() => {
  const MODES = [
    { id: "free_world", name: "1. Thế Giới Tự Do", rule: "Khám phá tự do 10 vùng biển, làm nhiệm vụ và nâng cấp không giới hạn.", goal: "Tự do trải nghiệm", rewardMult: 1.0, rarityBonus: 0 },
    { id: "survival", name: "2. Sinh Tồn Câu Cá", rule: "Độ bền dây giảm nhanh hơn 30%, nhưng cá bán được giá +40%.", goal: "Sinh tồn & tích lũy", rewardMult: 1.4, rarityBonus: 0.1 },
    { id: "adventure", name: "3. Phiêu Lưu", rule: "Tăng tốc độ EXP +35% để mở khóa nhanh các vùng đất mới.", goal: "Mở khóa 10 khu vực", rewardMult: 1.2, rarityBonus: 0.15 },
    { id: "giant_hunt", name: "4. Săn Đại Ngư", rule: "Trọng lượng cá ngẫu nhiên được nhân 1.5x.", goal: "Câu cá trên 500 kg", rewardMult: 1.3, rarityBonus: 0.2 },
    { id: "van_can_challenge", name: "5. Thử Thách Vạn Cân", rule: "Cá nặng hơn gấp 2.5x, độ khó kéo tăng mạnh!", goal: "Chạm mốc Vạn Cân", rewardMult: 1.8, rarityBonus: 0.35 },
    { id: "boss_hunt", name: "6. Săn Boss Biển", rule: "Tăng 3x tỷ lệ chạm trán Cá Boss ở các khu vực có Boss.", goal: "Hạ gục Cá Boss", rewardMult: 1.6, rarityBonus: 0.5 },
    { id: "endless", name: "7. Câu Cá Vô Tận", rule: "Giảm 35% thời gian chờ cá cắn câu để kéo liên tục.", goal: "Chuỗi câu không ngừng", rewardMult: 1.15, rarityBonus: 0.1 },
    { id: "time_attack", name: "8. Thử Thách Thời Gian", rule: "Tăng tốc độ cá cắn, thưởng +25% Vàng mỗi con.", goal: "Câu nhanh nhất có thể", rewardMult: 1.25, rarityBonus: 0.1 },
    { id: "collection", name: "9. Sưu Tầm", rule: "Ưu tiên xuất hiện các loài cá bạn chưa từng bắt trong khu vực.", goal: "Lấp đầy Bộ Sưu Tập", rewardMult: 1.1, rarityBonus: 0.4 },
    { id: "npc_quest", name: "10. Nhiệm Vụ NPC", rule: "Tăng +25% EXP & Vàng khi hoàn thành mục tiêu.", goal: "Hoàn thành chuỗi NPC", rewardMult: 1.25, rarityBonus: 0.15 },
    { id: "auction", name: "11. Đấu Giá Cá", rule: "Giá bán mọi loài cá tăng +50% như đang trong phiên đấu giá.", goal: "Kiếm tối đa lợi nhuận", rewardMult: 1.5, rarityBonus: 0.1 },
    { id: "ocean_explore", name: "12. Khám Phá Đại Dương", rule: "Tăng tỷ lệ rơi Nguyên Liệu nâng cấp khi câu cá.", goal: "Thu thập Ngọc Biển", rewardMult: 1.2, rarityBonus: 0.2 },
    { id: "gear_challenge", name: "13. Thử Thách Trang Bị", rule: "Cần kỹ năng nhấp/thả dây chuẩn xác để giữ dây bền.", goal: "Kiểm tra bản lĩnh", rewardMult: 1.45, rarityBonus: 0.25 },
    { id: "special_event", name: "14. Sự Kiện Đặc Biệt", rule: "Mỗi con cá bắt được tặng thêm Điểm Sự Kiện và +30% cá hiếm.", goal: "Tích Điểm Sự Kiện", rewardMult: 1.35, rarityBonus: 0.3 },
    { id: "weight_record", name: "15. Kỷ Lục Cân Nặng", rule: "Cân nặng tối đa của cá mở rộng thêm +80% để phá kỷ lục.", goal: "Lập kỷ lục mới", rewardMult: 1.4, rarityBonus: 0.25 }
  ];

  function getMode(id) {
    return MODES.find(m => m.id === id) || MODES[0];
  }

  return { MODES, getMode };
})();
