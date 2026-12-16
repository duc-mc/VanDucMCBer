window.GameModules = window.GameModules || {};

window.GameModules.Equipment = (() => {
  const TIERS = ["Gỗ", "Tre", "Sắt", "Bạc", "Vàng", "Kim Cương", "Huyền Thoại", "Thần Thoại", "Thượng Cổ", "Vạn Cân"];

  const CATALOG = [
    // 1. Cần câu (Rod)
    { id: "rod_go", name: "Cần Gỗ Sơ Khai", slot: "rod", tier: "Gỗ", price: 0, power: 10, maxWeight: 50, rarityBonus: 0, desc: "Cần câu gỗ đơn giản cho người mới." },
    { id: "rod_tre", name: "Cần Tre Làng Quê", slot: "rod", tier: "Tre", price: 350, power: 22, maxWeight: 250, rarityBonus: 0.05, desc: "Dẻo dai hơn gỗ, chịu lực tốt ở sông." },
    { id: "rod_sat", name: "Cần Thép Bến Cảng", slot: "rod", tier: "Sắt", price: 1800, power: 45, maxWeight: 1200, rarityBonus: 0.1, desc: "Khung thép cứng cáp câu cá biển." },
    { id: "rod_bac", name: "Cần Bạc Nhiệt Đới", slot: "rod", tier: "Bạc", price: 8500, power: 90, maxWeight: 8000, rarityBonus: 0.18, desc: "Phản hồi nhạy bén với cá lớn." },
    { id: "rod_vang", name: "Cần Hoàng Kim", slot: "rod", tier: "Vàng", price: 32000, power: 180, maxWeight: 45000, rarityBonus: 0.28, desc: "Ánh vàng thu hút cá quý hiếm." },
    { id: "rod_kim_cuong", name: "Cần Kim Cương Băng", slot: "rod", tier: "Kim Cương", price: 120000, power: 360, maxWeight: 220000, rarityBonus: 0.4, desc: "Cứng như kim cương, kéo siêu đại ngư." },
    { id: "rod_huyen_thoai", name: "Cần Long Lân", slot: "rod", tier: "Huyền Thoại", price: 450000, power: 750, maxWeight: 1200000, rarityBonus: 0.55, desc: "Chế tác từ vảy rồng cổ đại." },
    { id: "rod_than_thoai", name: "Cần Thần Thoại Hải Vương", slot: "rod", tier: "Thần Thoại", price: 1600000, power: 1500, maxWeight: 6000000, rarityBonus: 0.75, desc: "Uy lực khuất phục thủy quái vực thẳm." },
    { id: "rod_thuong_co", name: "Cần Thượng Cổ Hỗn Độn", slot: "rod", tier: "Thượng Cổ", price: 5500000, power: 3200, maxWeight: 20000000, rarityBonus: 1.0, desc: "Bảo vật từ thuở hồng hoang." },
    { id: "rod_van_can", name: "Thần Cần Vạn Cân", slot: "rod", tier: "Vạn Cân", price: 18000000, power: 7000, maxWeight: 100000000, rarityBonus: 1.4, desc: "Đủ sức nhấc bổng Cổ Thần Ngư hàng chục triệu tấn!" },

    // 2. Máy câu (Reel)
    { id: "reel_go", name: "Máy Quay Gỗ", slot: "reel", tier: "Gỗ", price: 0, speed: 1.0, tensionReduce: 0, desc: "Máy quay cơ bản." },
    { id: "reel_sat", name: "Máy Quay Thép", slot: "reel", tier: "Sắt", price: 1200, speed: 1.25, tensionReduce: 0.1, desc: "Cuộn dây mượt mà hơn." },
    { id: "reel_vang", name: "Máy Quay Hoàng Kim", slot: "reel", tier: "Vàng", price: 24000, speed: 1.6, tensionReduce: 0.22, desc: "Giảm đáng kể áp lực dây câu." },
    { id: "reel_huyen_thoai", name: "Máy Quay Bão Tố", slot: "reel", tier: "Huyền Thoại", price: 320000, speed: 2.1, tensionReduce: 0.35, desc: "Tốc độ thu dây siêu tốc." },
    { id: "reel_van_can", name: "Máy Quay Vạn Cân", slot: "reel", tier: "Vạn Cân", price: 9000000, speed: 3.0, tensionReduce: 0.5, desc: "Không bao giờ kẹt bánh răng trước thủy quái." },

    // 3. Dây câu (Line)
    { id: "line_go", name: "Dây Cước Thường", slot: "line", tier: "Gỗ", price: 0, durability: 100, desc: "Dễ đứt khi gặp cá trên 20 kg." },
    { id: "line_bac", name: "Dây Bạc Siêu Bền", slot: "line", tier: "Bạc", price: 4500, durability: 200, desc: "Chịu lực gấp đôi dây thường." },
    { id: "line_kim_cuong", name: "Dây Sợi Kim Cương", slot: "line", tier: "Kim Cương", price: 85000, durability: 420, desc: "Khó đứt trước cá hàng trăm tấn." },
    { id: "line_van_can", name: "Dây Long Gân Vạn Cân", slot: "line", tier: "Vạn Cân", price: 6500000, durability: 1200, desc: "Sợi gân rồng bất khả xâm phạm." },

    // 4. Lưỡi câu (Hook)
    { id: "hook_go", name: "Lưỡi Câu Thô", slot: "hook", tier: "Gỗ", price: 0, biteBonus: 0, desc: "Lưỡi câu cơ bản." },
    { id: "hook_vang", name: "Lưỡi Câu Vàng", slot: "hook", tier: "Vàng", price: 18000, biteBonus: 0.15, desc: "Giữ chặt cá không tuột mồi." },
    { id: "hook_van_can", name: "Lưỡi Câu Phá Giáp", slot: "hook", tier: "Vạn Cân", price: 4800000, biteBonus: 0.45, desc: "Xuyên thủng giáp Cổ Thần Ngư." },

    // 5. Phao (Float)
    { id: "float_go", name: "Phao Lông Ngỗng", slot: "float", tier: "Gỗ", price: 0, waitReduce: 0, desc: "Phao nổi truyền thống." },
    { id: "float_than_thoai", name: "Phao Ngọc Phát Quang", slot: "float", tier: "Thần Thoại", price: 650000, waitReduce: 0.3, desc: "Giảm 30% thời gian chờ cá cắn." },

    // 7. Thuyền (Boat)
    { id: "boat_none", name: "Đứng Bờ Câu", slot: "boat", tier: "Gỗ", price: 0, castBonus: 0, desc: "Câu từ bờ hoặc cầu cảng." },
    { id: "boat_tre", name: "Thuyền Nan", slot: "boat", tier: "Tre", price: 1500, castBonus: 0.15, desc: "Tăng tầm ném và giá cá +10%." },
    { id: "boat_chien", name: "Tàu Săn Đại Ngư", slot: "boat", tier: "Kim Cương", price: 180000, castBonus: 0.4, desc: "Tăng sức kéo +25% trên biển." },
    { id: "boat_van_can", name: "Chiến Hạm Long Vương", slot: "boat", tier: "Vạn Cân", price: 12000000, castBonus: 0.8, desc: "Tàu huyền thoại chinh phục Long Hải." },

    // 8. Trang phục (Outfit)
    { id: "outfit_go", name: "Áo Bà Ba Tân Thủ", slot: "outfit", tier: "Gỗ", price: 0, expBonus: 0, desc: "Trang phục thoải mái dễ vận động." },
    { id: "outfit_bac", name: "Áo Giáp Ngư Phủ", slot: "outfit", tier: "Bạc", price: 12000, expBonus: 0.2, desc: "+20% EXP nhận được." },
    { id: "outfit_van_can", name: "Long Bào Ngư Vương", slot: "outfit", tier: "Vạn Cân", price: 7500000, expBonus: 0.6, desc: "+60% EXP & +30% Vàng bán cá." },

    // 9. Phụ kiện (Accessory)
    { id: "acc_none", name: "Không Đeo", slot: "accessory", tier: "Gỗ", price: 0, luck: 0, desc: "Chưa trang bị phụ kiện." },
    { id: "acc_ngoc", name: "Nhẫn Ngọc Biển", slot: "accessory", tier: "Huyền Thoại", price: 280000, luck: 0.25, desc: "+25% cơ hội gặp cá hiếm." },
    { id: "acc_van_can", name: "Ấn Ký Vạn Cân", slot: "accessory", tier: "Vạn Cân", price: 10000000, luck: 0.65, desc: "+65% tỷ lệ cá Vạn Cân & Boss." }
  ];

  // 6. Mồi câu (Bait)
  const BAITS = [
    { id: "giun", name: "Giun Đất", price: 5, luck: 0, waitMult: 1.0, tier: "Gỗ", desc: "Mồi cơ bản cho cá nước ngọt." },
    { id: "cam", name: "Cám Thơm", price: 8, luck: 0.05, waitMult: 0.95, tier: "Tre", desc: "Thu hút cá chép, cá linh, cá mè." },
    { id: "tom", name: "Tôm Tươi", price: 25, luck: 0.12, waitMult: 0.9, tier: "Sắt", desc: "Mồi khoái khẩu của cá sông và ven biển." },
    { id: "nhai", name: "Nhái Giả", price: 45, luck: 0.18, waitMult: 0.88, tier: "Bạc", desc: "Chuyên săn cá lóc, cá măng hung dữ." },
    { id: "muc", name: "Mực Ống Cắt Khúc", price: 90, luck: 0.25, waitMult: 0.85, tier: "Bạc", desc: "Mồi thơm nồng cho cá biển lớn." },
    { id: "moi_ca_nho", name: "Mồi Cá Nhỏ Sống", price: 180, luck: 0.35, waitMult: 0.82, tier: "Vàng", desc: "Dụ cá ngừ, cá thu, cá marlin." },
    { id: "moi_thit", name: "Mồi Thịt Đỏ", price: 320, luck: 0.45, waitMult: 0.8, tier: "Vàng", desc: "Mồi săn cá mập và quái thú ăn thịt." },
    { id: "moi_cao_cap", name: "Mồi Tổng Hợp Cao Cấp", price: 800, luck: 0.65, waitMult: 0.75, tier: "Kim Cương", desc: "Tăng mạnh tỷ lệ cá Sử thi & Khổng lồ." },
    { id: "moi_vang", name: "Mồi Hoàng Kim", price: 2500, luck: 1.0, waitMult: 0.7, tier: "Huyền Thoại", desc: "Mồi quý chuyên câu cá Huyền thoại." },
    { id: "moi_than_thoai", name: "Mồi Thần Thoại", price: 8500, luck: 1.6, waitMult: 0.65, tier: "Thần Thoại", desc: "Gọi Boss biển sâu và Thần Ngư." },
    { id: "moi_van_can", name: "Mồi Bí Truyền Vạn Cân", price: 25000, luck: 2.5, waitMult: 0.55, tier: "Vạn Cân", desc: "Tuyệt phẩm dụ Cổ Thần Ngư hàng triệu tấn!" }
  ];

  function getItem(id) { return CATALOG.find(i => i.id === id); }
  function getBait(id) { return BAITS.find(b => b.id === id) || BAITS[0]; }

  function getPlayerStats(state) {
    const rod = getItem(state.equipped.rod) || CATALOG[0];
    const reel = getItem(state.equipped.reel) || CATALOG[10];
    const line = getItem(state.equipped.line) || CATALOG[15];
    const hook = getItem(state.equipped.hook) || CATALOG[19];
    const floatItem = getItem(state.equipped.float) || CATALOG[22];
    const boat = getItem(state.equipped.boat) || CATALOG[24];
    const outfit = getItem(state.equipped.outfit) || CATALOG[28];
    const acc = getItem(state.equipped.accessory) || CATALOG[31];
    const bait = getBait(state.equipped.bait);

    const rodLv = state.gearLevels[rod.id] || 0;
    const reelLv = state.gearLevels[reel.id] || 0;
    const lineLv = state.gearLevels[line.id] || 0;

    const petBonus = window.GameModules.Pet ? window.GameModules.Pet.getActiveBonuses(state) : { luck: 0, gold: 0, wait: 0, exp: 0 };

    return {
      power: Math.round((rod.power || 10) * (1 + rodLv * 0.15) * (1 + (boat.castBonus || 0) * 0.4)),
      maxWeight: (rod.maxWeight || 50) * (1 + rodLv * 0.25),
      reelSpeed: (reel.speed || 1) * (1 + reelLv * 0.08),
      tensionReduce: Math.min(0.75, (reel.tensionReduce || 0) + reelLv * 0.02),
      lineDurability: Math.round((line.durability || 100) * (1 + lineLv * 0.2)),
      luck: (rod.rarityBonus || 0) + (hook.biteBonus || 0) + (acc.luck || 0) + (bait.luck || 0) + petBonus.luck,
      waitMult: Math.max(0.3, (1 - (floatItem.waitReduce || 0) - petBonus.wait) * (bait.waitMult || 1)),
      expMult: 1 + (outfit.expBonus || 0) + petBonus.exp,
      goldMult: 1 + (boat.id !== "boat_none" ? 0.15 : 0) + (outfit.id === "outfit_van_can" ? 0.3 : 0) + petBonus.gold
    };
  }

  return { TIERS, CATALOG, BAITS, getItem, getBait, getPlayerStats };
})();
