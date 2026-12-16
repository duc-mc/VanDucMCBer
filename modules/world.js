window.GameModules = window.GameModules || {};

window.GameModules.World = (() => {
  const ZONES = [
    {
      id: "ho_tan_thu", name: "Hồ Tân Thủ", index: 0, unlockLevel: 1, unlockGold: 0,
      landColor: "#3a7d44", shoreColor: "#d4a373", waterColor: "#1d6fa5", waterDeep: "#134e78",
      weathers: ["Nắng", "Mưa", "Sương mù"],
      desc: "Mặt hồ yên bình dành cho những cần thủ mới bắt đầu hành trình Vạn Cân.",
      waterY: 320,
      obstacles: [
        { x: 120, y: 120, r: 28, type: "tree" },
        { x: 650, y: 130, r: 30, type: "tree" },
        { x: 180, y: 260, r: 22, type: "rock" },
        { x: 700, y: 250, r: 24, type: "rock" }
      ],
      spots: [{ x: 240, y: 315, label: "Bến Gỗ" }, { x: 460, y: 315, label: "Bờ Đá" }, { x: 640, y: 315, label: "Cầu Hồ" }]
    },
    {
      id: "song_que", name: "Sông Quê", index: 1, unlockLevel: 3, unlockGold: 500,
      landColor: "#4a8c4a", shoreColor: "#c2956e", waterColor: "#257ca3", waterDeep: "#185a7a",
      weathers: ["Nắng", "Mưa", "Giông"],
      desc: "Dòng sông phù sa hiền hòa với nhiều loài cá tra, cá hô khổng lồ.",
      waterY: 320,
      obstacles: [
        { x: 140, y: 140, r: 30, type: "tree" },
        { x: 580, y: 140, r: 28, type: "tree" },
        { x: 420, y: 220, r: 22, type: "rock" }
      ],
      spots: [{ x: 200, y: 315, label: "Bến Đò" }, { x: 480, y: 315, label: "Ngã Ba Sông" }]
    },
    {
      id: "ben_cang", name: "Bến Cảng", index: 2, unlockLevel: 6, unlockGold: 2000,
      landColor: "#5c677d", shoreColor: "#8d99ae", waterColor: "#145374", waterDeep: "#0b3650",
      weathers: ["Nắng", "Mưa", "Sương mù", "Bão"],
      desc: "Cảng biển nhộn nhịp tàu thuyền, cửa ngõ ra đại dương.",
      waterY: 320,
      obstacles: [
        { x: 160, y: 150, r: 28, type: "crate" },
        { x: 620, y: 160, r: 28, type: "crate" }
      ],
      spots: [{ x: 260, y: 315, label: "Cầu Cảng Số 1" }, { x: 560, y: 315, label: "Mũi Tàu" }]
    },
    {
      id: "bien_nhiet_doi", name: "Biển Nhiệt Đới", index: 3, unlockLevel: 10, unlockGold: 8000,
      landColor: "#e9c46a", shoreColor: "#f4d58d", waterColor: "#0096c7", waterDeep: "#005f73",
      weathers: ["Nắng", "Mưa"],
      desc: "Nước biển xanh ngọc bích với rạn san hô rực rỡ và cá ngừ tốc độ cao.",
      waterY: 320,
      obstacles: [
        { x: 130, y: 130, r: 28, type: "palm" },
        { x: 670, y: 140, r: 28, type: "palm" }
      ],
      spots: [{ x: 250, y: 315, label: "Bãi San Hô" }, { x: 540, y: 315, label: "Vịnh Ngọc" }]
    },
    {
      id: "ho_bang", name: "Hồ Băng", index: 4, unlockLevel: 14, unlockGold: 25000,
      landColor: "#cbd5e1", shoreColor: "#e2e8f0", waterColor: "#38a3d1", waterDeep: "#1d4e89",
      weathers: ["Tuyết", "Sương mù", "Nắng"],
      desc: "Vùng hồ hàn đới quanh năm tuyết phủ với những loài cá cổ đại dưới lớp băng.",
      waterY: 320,
      obstacles: [
        { x: 160, y: 150, r: 26, type: "ice" },
        { x: 610, y: 160, r: 26, type: "ice" }
      ],
      spots: [{ x: 280, y: 315, label: "Lỗ Băng Bắc" }, { x: 520, y: 315, label: "Đảo Băng" }]
    },
    {
      id: "rung_ngap_man", name: "Rừng Ngập Mặn", index: 5, unlockLevel: 18, unlockGold: 60000,
      landColor: "#2d6a4f", shoreColor: "#52796f", waterColor: "#1b4332", waterDeep: "#081c15",
      weathers: ["Mưa", "Sương mù", "Giông"],
      desc: "Hệ sinh thái đầm lầy bí ẩn nơi trú ngụ của lươn điện và Thần Ngư Đầm Lầy.",
      waterY: 320,
      obstacles: [
        { x: 150, y: 140, r: 30, type: "tree" },
        { x: 590, y: 150, r: 30, type: "tree" }
      ],
      spots: [{ x: 240, y: 315, label: "Rễ Đước" }, { x: 510, y: 315, label: "Đầm Sâu" }]
    },
    {
      id: "vuc_tham", name: "Vực Thẳm", index: 6, unlockLevel: 24, unlockGold: 150000,
      landColor: "#240046", shoreColor: "#3c096c", waterColor: "#10002b", waterDeep: "#050014",
      weathers: ["Giông", "Bão", "Sương mù"],
      desc: "Khe nứt đại dương tối tăm, nơi các thủy quái phát quang và Cá Voi Bóng Đêm ẩn nấp.",
      waterY: 320,
      obstacles: [
        { x: 170, y: 150, r: 26, type: "rock" },
        { x: 620, y: 150, r: 26, type: "rock" }
      ],
      spots: [{ x: 260, y: 315, label: "Mép Vực" }, { x: 540, y: 315, label: "Hố Đen" }]
    },
    {
      id: "dai_duong_sau", name: "Đại Dương Sâu", index: 7, unlockLevel: 30, unlockGold: 500000,
      landColor: "#334155", shoreColor: "#475569", waterColor: "#03045e", waterDeep: "#02013b",
      weathers: ["Nắng", "Bão", "Giông"],
      desc: "Biển khơi mênh mông giữa đại dương với Hải Long Cổ Đại và Kraken.",
      waterY: 320,
      obstacles: [
        { x: 150, y: 160, r: 26, type: "crate" },
        { x: 640, y: 160, r: 26, type: "crate" }
      ],
      spots: [{ x: 300, y: 315, label: "Boong Tàu" }, { x: 560, y: 315, label: "Mũi Tàu Khơi" }]
    },
    {
      id: "dao_huyen_bi", name: "Đảo Huyền Bí", index: 8, unlockLevel: 38, unlockGold: 1500000,
      landColor: "#4c1d95", shoreColor: "#a78bfa", waterColor: "#0f766e", waterDeep: "#042f2e",
      weathers: ["Nắng", "Sương mù", "Giông"],
      desc: "Hòn đảo truyền thuyết lấp lánh năng lượng cổ xưa và Thủy Thần Chi Ngư.",
      waterY: 320,
      obstacles: [
        { x: 140, y: 140, r: 28, type: "palm" },
        { x: 640, y: 140, r: 28, type: "palm" }
      ],
      spots: [{ x: 250, y: 315, label: "Đền Cổ" }, { x: 550, y: 315, label: "Vũng Tinh Vân" }]
    },
    {
      id: "long_hai_van_can", name: "Long Hải Vạn Cân", index: 9, unlockLevel: 45, unlockGold: 5000000,
      landColor: "#7f1d1d", shoreColor: "#fbbf24", waterColor: "#1e1b4b", waterDeep: "#090724",
      weathers: ["Nắng", "Bão", "Giông"],
      desc: "Thánh địa tối thượng của giới cần thủ, nơi sinh sống của Cổ Thần Ngư nặng hàng triệu tấn!",
      waterY: 320,
      obstacles: [
        { x: 160, y: 140, r: 28, type: "rock" },
        { x: 640, y: 140, r: 28, type: "rock" }
      ],
      spots: [{ x: 280, y: 315, label: "Long Đài" }, { x: 520, y: 315, label: "Huyệt Long Hải" }]
    }
  ];

  function getZone(id) {
    return ZONES.find(z => z.id === id) || ZONES[0];
  }

  return { ZONES, getZone };
})();
