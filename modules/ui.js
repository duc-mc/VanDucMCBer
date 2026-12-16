window.GameModules = window.GameModules || {};

window.GameModules.UI = (() => {
  let ctxRef = null;

  function init(appCtx) {
    ctxRef = appCtx;
    document.getElementById("btn-modal-close").addEventListener("click", closeModal);
    document.getElementById("modal-backdrop").addEventListener("click", (e) => {
      if (e.target.id === "modal-backdrop") closeModal();
    });
  }

  function openModal(title, html, onBind) {
    document.getElementById("modal-title").textContent = title;
    document.getElementById("modal-body").innerHTML = html;
    document.getElementById("modal-backdrop").classList.add("active");
    if (onBind) onBind(document.getElementById("modal-body"));
  }

  function closeModal() {
    document.getElementById("modal-backdrop").classList.remove("active");
  }

  function updateHUD() {
    const { state, fishDb } = ctxRef;
    const { formatNum, expForLevel, getTitle, formatWeight } = window.GameModules.Utils;
    const zone = window.GameModules.World.getZone(state.currentZone);
    const weather = window.GameModules.Weather.getWeather();
    const timeP = window.GameModules.Weather.getTimePeriod();
    const mode = window.GameModules.Modes.getMode(state.currentMode);

    document.getElementById("hud-name").textContent = `${state.playerName} • ${getTitle(state)}`;
    document.getElementById("hud-level").textContent = `Lv.${state.level}`;
    const need = expForLevel(state.level);
    document.getElementById("hud-exp-fill").style.width = `${Math.min(100, (state.exp / need) * 100)}%`;
    document.getElementById("hud-gold").textContent = formatNum(state.gold);
    document.getElementById("hud-diamonds").textContent = formatNum(state.diamonds);
    document.getElementById("hud-zone-weather").textContent = `${zone.name} | ${weather.icon} ${weather.id} • ${timeP.icon} ${window.GameModules.Weather.getClockString()}`;
    document.getElementById("hud-mode-label").textContent = `Chế độ: ${mode.name}`;

    const activeQ = ctxRef.questsData.find(q => state.quests[q.id]?.status === "active" || state.quests[q.id]?.status === "ready");
    const qBox = document.getElementById("hud-quest-mini");
    if (activeQ) {
      const st = state.quests[activeQ.id];
      const badge = st.status === "ready" ? "✅ Sẵn sàng nhận!" : `${formatNum(st.progress)}/${formatNum(activeQ.targetVal)}`;
      qBox.innerHTML = `<div style="font-weight:700;color:#ffd166">📜 ${activeQ.title}</div><div style="color:#cbd5e1">${badge}</div>`;
    } else {
      qBox.innerHTML = `<div style="color:#94a3b8">📜 Đã xong các nhiệm vụ hiện tại</div>`;
    }

    const bait = window.GameModules.Equipment.getBait(state.equipped.bait);
    const baitCount = state.baits[bait.id] || 0;
    document.getElementById("hud-bait").textContent = `${bait.name} (${bait.id === "giun" && baitCount <= 0 ? "∞" : baitCount})`;
    document.getElementById("hud-record").textContent = state.records.heaviestKg > 0 ? `Kỷ lục: ${formatWeight(state.records.heaviestKg)}` : `Bộ sưu tập: ${Object.keys(state.collection).length}/${fishDb.length}`;
  }

  function showCatchModal(fish, weightKg, lengthCm, valueGold, expGain, isNewSpecies, isNewRecord, matDrop) {
    const { RARITY_INFO, formatWeight, formatNum, getWeightTier } = window.GameModules.Utils;
    const r = RARITY_INFO[fish.rarity] || RARITY_INFO["Thường"];
    const html = `
      <div style="text-align:center;padding:8px 4px">
        <div style="font-size:52px;margin-bottom:4px">${fish.isBoss ? "🐉" : "🐟"}</div>
        <div class="badge" style="background:${r.bg};color:${r.color};border:1px solid ${r.color};font-size:13px">${fish.rarity} • ${getWeightTier(weightKg)}</div>
        <h2 style="margin:8px 0 4px;color:${r.color}">${fish.name}</h2>
        ${isNewSpecies ? '<div style="color:#06d6a0;font-weight:800;margin-bottom:4px">✨ LOÀI CÁ MỚI TRONG BỘ SƯU TẬP!</div>' : ''}
        ${isNewRecord ? '<div style="color:#ffd166;font-weight:800;margin-bottom:6px">🏆 KỶ LỤC CÂN NẶNG MỚI!</div>' : ''}
        <p style="color:#cbd5e1;font-size:13px;margin:4px 0 12px">${fish.description}</p>
        <div class="grid-cards" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr));margin-bottom:14px">
          <div class="card"><div class="card-sub">Cân nặng</div><div class="card-title" style="color:#ffd166">${formatWeight(weightKg)}</div></div>
          <div class="card"><div class="card-sub">Chiều dài</div><div class="card-title">${formatNum(lengthCm)} cm</div></div>
          <div class="card"><div class="card-sub">Giá trị</div><div class="card-title" style="color:#4ade80">+${formatNum(valueGold)} Vàng</div></div>
          <div class="card"><div class="card-sub">Kinh nghiệm</div><div class="card-title" style="color:#38bdf8">+${formatNum(expGain)} EXP</div></div>
        </div>
        ${matDrop ? `<div style="margin-bottom:12px;color:#c084fc;font-weight:700">💎 Rơi vật liệu: +1 ${matDrop}</div>` : ''}
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
          <button class="btn-success" id="btn-catch-sell" style="padding:10px 18px;font-size:14px">💰 Bán Ngay (+${formatNum(valueGold)})</button>
          <button class="btn-primary" id="btn-catch-keep" style="padding:10px 18px;font-size:14px">🎒 Cất Vào Túi</button>
          <button class="btn-warning" id="btn-catch-tank" style="padding:10px 18px;font-size:14px">🐠 Lưu Kho Cá</button>
        </div>
      </div>`;
    openModal("🎉 THU PHỤC THÀNH CÔNG!", html, (body) => {
      const entry = { uid: Date.now() + Math.random(), fishId: fish.id, name: fish.name, rarity: fish.rarity, weightKg, lengthCm, valueGold, fav: false };
      body.querySelector("#btn-catch-sell").onclick = () => {
        ctxRef.state.gold += valueGold;
        window.GameModules.Utils.toast(`Đã bán ${fish.name} nhận +${formatNum(valueGold)} Vàng!`, "#4ade80");
        ctxRef.saveNow();
        updateHUD();
        closeModal();
      };
      body.querySelector("#btn-catch-keep").onclick = () => {
        ctxRef.state.fishBag.push(entry);
        window.GameModules.Utils.toast(`Đã cất ${fish.name} vào Túi đồ.`, "#38bdf8");
        ctxRef.saveNow();
        updateHUD();
        closeModal();
      };
      body.querySelector("#btn-catch-tank").onclick = () => {
        ctxRef.state.fishTank.push(entry);
        window.GameModules.Utils.toast(`Đã lưu ${fish.name} vào Kho Cá Kỷ Lục!`, "#ffd166");
        ctxRef.saveNow();
        updateHUD();
        closeModal();
      };
    });
  }

  function showMapModal() {
    const { state } = ctxRef;
    const { ZONES } = window.GameModules.World;
    const { formatNum } = window.GameModules.Utils;
    const html = `<div class="grid-cards">${ZONES.map(z => {
      const unlocked = state.unlockedZones.includes(z.id);
      const isCurrent = state.currentZone === z.id;
      const canUnlock = !unlocked && state.level >= z.unlockLevel && state.gold >= z.unlockGold;
      return `
        <div class="card" style="border-color:${isCurrent ? '#ffd166' : 'var(--border)'}">
          <div class="card-title">${z.index + 1}. ${z.name} ${isCurrent ? '📍' : ''}</div>
          <div class="card-sub">${z.desc}</div>
          <div style="font-size:12px;color:#94a3b8">Yêu cầu: Lv.${z.unlockLevel} • ${formatNum(z.unlockGold)} Vàng</div>
          ${unlocked
            ? `<button class="btn-primary js-travel" data-id="${z.id}" ${isCurrent ? 'disabled' : ''}>${isCurrent ? 'Đang ở đây' : '🚀 Dịch Chuyển Nhanh'}</button>`
            : `<button class="btn-warning js-unlock" data-id="${z.id}" ${canUnlock ? '' : 'disabled'}>🔓 Mở Khóa (${formatNum(z.unlockGold)} Vàng)</button>`}
        </div>`;
    }).join("")}</div>`;

    openModal("🗺️ BẢN ĐỒ THẾ GIỚI (10 KHU VỰC)", html, (body) => {
      body.querySelectorAll(".js-travel").forEach(btn => {
        btn.onclick = () => {
          ctxRef.changeZone(btn.dataset.id);
          closeModal();
        };
      });
      body.querySelectorAll(".js-unlock").forEach(btn => {
        btn.onclick = () => {
          const z = window.GameModules.World.getZone(btn.dataset.id);
          if (state.level >= z.unlockLevel && state.gold >= z.unlockGold) {
            state.gold -= z.unlockGold;
            state.unlockedZones.push(z.id);
            window.GameModules.Utils.toast(`Đã mở khóa ${z.name}!`, "#06d6a0");
            ctxRef.changeZone(z.id);
            closeModal();
          }
        };
      });
    });
  }

  function showInventoryModal(tab = "bag") {
    const { state } = ctxRef;
    const { formatWeight, formatNum, RARITY_INFO } = window.GameModules.Utils;
    const list = tab === "tank" ? state.fishTank : state.fishBag;

    const renderList = (items) => {
      if (!items.length) return `<p style="color:#94a3b8">Chưa có cá nào ở đây.</p>`;
      return `<div class="grid-cards">${items.map((item, idx) => {
        const r = RARITY_INFO[item.rarity] || RARITY_INFO["Thường"];
        return `
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span class="badge" style="background:${r.bg};color:${r.color}">${item.rarity}</span>
              <button class="tab-btn js-fav" data-idx="${idx}" style="padding:2px 7px">${item.fav ? '⭐' : '☆'}</button>
            </div>
            <div class="card-title">${item.name}</div>
            <div class="card-sub">Nặng: ${formatWeight(item.weightKg)} • Giá: ${formatNum(item.valueGold)} Vàng</div>
            <div style="display:flex;gap:6px;margin-top:4px">
              <button class="btn-success js-sell-one" data-idx="${idx}" ${item.fav ? 'disabled title="Đã khóa yêu thích"' : ''}>Bán</button>
              ${tab === "bag" ? `<button class="btn-primary js-move-tank" data-idx="${idx}">Cất Kho</button>` : ''}
            </div>
          </div>`;
      }).join("")}</div>`;
    };

    const matNames = { go_quy: "Gỗ Quý", sat_bien: "Sắt Biển", ngoc_trai: "Ngọc Trai", tinh_the_van_can: "Tinh Thể Vạn Cân" };
    const matHtml = tab === "mats" ? `<div class="grid-cards">${Object.entries(state.materials).map(([k, v]) => `
      <div class="card"><div class="card-title">🪨 ${matNames[k] || k}</div><div class="card-sub">Số lượng: <b>${v}</b> (Dùng để cường hóa trang bị)</div></div>
    `).join("")}</div>` : "";

    const html = `
      <div class="tab-bar">
        <button class="tab-btn ${tab === 'bag' ? 'active' : ''}" data-t="bag">🎒 Túi Cá (${state.fishBag.length})</button>
        <button class="tab-btn ${tab === 'tank' ? 'active' : ''}" data-t="tank">🐠 Kho Cá Kỷ Lục (${state.fishTank.length})</button>
        <button class="tab-btn ${tab === 'mats' ? 'active' : ''}" data-t="mats">🪨 Vật Liệu</button>
        ${tab === 'bag' && state.fishBag.length ? `<button class="btn-warning" id="btn-sell-common" style="margin-left:auto">💰 Bán Nhanh Cá Thường/Không Phổ Biến</button>` : ''}
      </div>
      ${tab === "mats" ? matHtml : renderList(list)}
    `;

    openModal("🎒 TÚI ĐỒ & KHO CÁ", html, (body) => {
      body.querySelectorAll(".tab-btn[data-t]").forEach(b => {
        b.onclick = () => showInventoryModal(b.dataset.t);
      });
      body.querySelectorAll(".js-fav").forEach(b => {
        b.onclick = () => {
          const it = list[Number(b.dataset.idx)];
          if (it) { it.fav = !it.fav; ctxRef.saveNow(); showInventoryModal(tab); }
        };
      });
      body.querySelectorAll(".js-sell-one").forEach(b => {
        b.onclick = () => {
          const i = Number(b.dataset.idx);
          const it = list[i];
          if (!it || it.fav) return;
          state.gold += it.valueGold;
          list.splice(i, 1);
          window.GameModules.Utils.toast(`Bán ${it.name} +${formatNum(it.valueGold)} Vàng`, "#4ade80");
          ctxRef.saveNow();
          updateHUD();
          showInventoryModal(tab);
        };
      });
      body.querySelectorAll(".js-move-tank").forEach(b => {
        b.onclick = () => {
          const i = Number(b.dataset.idx);
          const [it] = state.fishBag.splice(i, 1);
          if (it) state.fishTank.push(it);
          ctxRef.saveNow();
          showInventoryModal("bag");
        };
      });
      const sellFast = body.querySelector("#btn-sell-common");
      if (sellFast) {
        sellFast.onclick = () => {
          let earned = 0, cnt = 0;
          state.fishBag = state.fishBag.filter(it => {
            if (!it.fav && (it.rarity === "Thường" || it.rarity === "Không phổ biến")) {
              earned += it.valueGold;
              cnt++;
              return false;
            }
            return true;
          });
          state.gold += earned;
          window.GameModules.Utils.toast(`Đã bán nhanh ${cnt} con cá (+${formatNum(earned)} Vàng)`, "#4ade80");
          ctxRef.saveNow();
          updateHUD();
          showInventoryModal("bag");
        };
      }
    });
  }

  function showEquipmentModal() {
    const { state } = ctxRef;
    const Eq = window.GameModules.Equipment;
    const stats = Eq.getPlayerStats(state);
    const { formatNum, formatWeight } = window.GameModules.Utils;

    const slots = [
      { key: "rod", label: "🎣 Cần câu" },
      { key: "reel", label: "⚙️ Máy câu" },
      { key: "line", label: "🧵 Dây câu" },
      { key: "hook", label: "🪝 Lưỡi câu" },
      { key: "float", label: "🎈 Phao" },
      { key: "boat", label: "⛵ Thuyền" },
      { key: "outfit", label: "👕 Trang phục" },
      { key: "accessory", label: "💍 Phụ kiện" }
    ];

    const html = `
      <div class="card" style="margin-bottom:12px">
        <div class="card-title" style="color:#ffd166">📊 Tổng Chỉ Số Hiện Tại</div>
        <div class="card-sub">Lực kéo: <b>${formatNum(stats.power)}</b> • Tải tối đa: <b>${formatWeight(stats.maxWeight)}</b> • Độ bền dây: <b>${stats.lineDurability}</b> • May mắn: <b>+${Math.round(stats.luck * 100)}%</b> • Vàng: <b>x${stats.goldMult.toFixed(2)}</b></div>
      </div>
      <div class="grid-cards">
        ${slots.map(sl => {
          const eqId = state.equipped[sl.key];
          const item = Eq.getItem(eqId);
          const lv = state.gearLevels[eqId] || 0;
          const upgCost = Math.round(300 * Math.pow(1.65, lv));
          const ownedInSlot = Eq.CATALOG.filter(c => c.slot === sl.key && state.ownedGear.includes(c.id));
          return `
            <div class="card">
              <div class="card-sub">${sl.label}</div>
              <div class="card-title">${item ? item.name : 'Chưa có'} ${lv > 0 ? `<span style="color:#ffd166">+${lv}</span>` : ''}</div>
              <div class="card-sub">${item ? item.desc : ''}</div>
              <select class="tab-btn js-equip-sel" data-slot="${sl.key}" style="width:100%;margin-top:4px">
                ${ownedInSlot.map(o => `<option value="${o.id}" ${o.id === eqId ? 'selected' : ''}>${o.name} (${o.tier})</option>`).join("")}
              </select>
              ${(sl.key === "rod" || sl.key === "reel" || sl.key === "line") ? `
                <button class="btn-warning js-upg" data-id="${eqId}" style="margin-top:4px" ${lv >= 10 || state.gold < upgCost ? 'disabled' : ''}>
                  ${lv >= 10 ? 'Đã Tối Đa (+10)' : `⚒️ Cường Hóa +${lv + 1} (${formatNum(upgCost)} Vàng)`}
                </button>` : ''}
            </div>`;
        }).join("")}
      </div>`;

    openModal("🛡️ TRANG BỊ & CƯỜNG HÓA", html, (body) => {
      body.querySelectorAll(".js-equip-sel").forEach(sel => {
        sel.onchange = () => {
          state.equipped[sel.dataset.slot] = sel.value;
          ctxRef.saveNow();
          updateHUD();
          showEquipmentModal();
        };
      });
      body.querySelectorAll(".js-upg").forEach(btn => {
        btn.onclick = () => {
          const id = btn.dataset.id;
          const lv = state.gearLevels[id] || 0;
          const cost = Math.round(300 * Math.pow(1.65, lv));
          if (lv < 10 && state.gold >= cost) {
            state.gold -= cost;
            state.gearLevels[id] = lv + 1;
            state.records.upgradesDone = (state.records.upgradesDone || 0) + 1;
            window.GameModules.Utils.toast(`Cường hóa thành công lên +${lv + 1}!`, "#ffd166");
            window.GameModules.Quest.syncProgress(state, ctxRef.questsData);
            ctxRef.saveNow();
            updateHUD();
            showEquipmentModal();
          }
        };
      });
    });
  }

  function showShopModal(tab = "rod") {
    const { state } = ctxRef;
    const Eq = window.GameModules.Equipment;
    const { formatNum } = window.GameModules.Utils;

    const tabs = [
      { id: "rod", label: "🎣 Cần câu" },
      { id: "reel", label: "⚙️ Máy & Dây" },
      { id: "other", label: "⛵ Thuyền & Đồ" },
      { id: "bait", label: "🪱 Mồi câu" }
    ];

    let itemsHtml = "";
    if (tab === "bait") {
      itemsHtml = `<div class="grid-cards">${Eq.BAITS.map(b => {
        const owned = state.baits[b.id] || 0;
        const equipped = state.equipped.bait === b.id;
        return `
          <div class="card">
            <div class="card-title">${b.name} <span class="badge" style="background:rgba(255,255,255,0.1)">${b.tier}</span></div>
            <div class="card-sub">${b.desc}</div>
            <div style="font-size:12px;color:#38bdf8">Đang có: <b>${owned}</b> • May mắn: +${Math.round(b.luck * 100)}%</div>
            <div style="display:flex;gap:6px;margin-top:4px">
              <button class="btn-primary js-buy-bait" data-id="${b.id}" data-qty="10" ${state.gold < b.price * 10 ? 'disabled' : ''}>Mua x10 (${formatNum(b.price * 10)})</button>
              <button class="btn-success js-use-bait" data-id="${b.id}" ${equipped ? 'disabled' : ''}>${equipped ? 'Đang dùng' : 'Dùng'}</button>
            </div>
          </div>`;
      }).join("")}</div>`;
    } else {
      const list = Eq.CATALOG.filter(c => {
        if (tab === "rod") return c.slot === "rod" && c.price > 0;
        if (tab === "reel") return (c.slot === "reel" || c.slot === "line" || c.slot === "hook" || c.slot === "float") && c.price > 0;
        return (c.slot === "boat" || c.slot === "outfit" || c.slot === "accessory") && c.price > 0;
      });
      itemsHtml = `<div class="grid-cards">${list.map(c => {
        const owned = state.ownedGear.includes(c.id);
        return `
          <div class="card">
            <div class="card-title">${c.name}</div>
            <div class="card-sub">${c.desc}</div>
            <div style="font-size:12px;color:#ffd166">Cấp: ${c.tier} • Giá: ${formatNum(c.price)} Vàng</div>
            <button class="btn-primary js-buy-gear" data-id="${c.id}" ${owned || state.gold < c.price ? 'disabled' : ''}>
              ${owned ? '✅ Đã Sở Hữu' : `🛒 Mua (${formatNum(c.price)} Vàng)`}
            </button>
          </div>`;
      }).join("")}</div>`;
    }

    const html = `
      <div class="tab-bar">${tabs.map(t => `<button class="tab-btn ${tab === t.id ? 'active' : ''}" data-t="${t.id}">${t.label}</button>`).join("")}</div>
      ${itemsHtml}`;

    openModal("🏪 CỬA HÀNG CẦN THỦ", html, (body) => {
      body.querySelectorAll(".tab-btn[data-t]").forEach(b => {
        b.onclick = () => showShopModal(b.dataset.t);
      });
      body.querySelectorAll(".js-buy-gear").forEach(b => {
        b.onclick = () => {
          const item = Eq.getItem(b.dataset.id);
          if (item && state.gold >= item.price && !state.ownedGear.includes(item.id)) {
            state.gold -= item.price;
            state.ownedGear.push(item.id);
            state.equipped[item.slot] = item.id;
            window.GameModules.Utils.toast(`Đã mua và trang bị ${item.name}!`, "#06d6a0");
            ctxRef.saveNow();
            updateHUD();
            showShopModal(tab);
          }
        };
      });
      body.querySelectorAll(".js-buy-bait").forEach(b => {
        b.onclick = () => {
          const bait = Eq.getBait(b.dataset.id);
          const qty = Number(b.dataset.qty);
          const cost = bait.price * qty;
          if (state.gold >= cost) {
            state.gold -= cost;
            state.baits[bait.id] = (state.baits[bait.id] || 0) + qty;
            state.equipped.bait = bait.id;
            window.GameModules.Utils.toast(`Đã mua ${qty} ${bait.name}!`, "#06d6a0");
            ctxRef.saveNow();
            updateHUD();
            showShopModal("bait");
          }
        };
      });
      body.querySelectorAll(".js-use-bait").forEach(b => {
        b.onclick = () => {
          state.equipped.bait = b.dataset.id;
          ctxRef.saveNow();
          updateHUD();
          showShopModal("bait");
        };
      });
    });
  }

  function showQuestsModal() {
    const { state, questsData } = ctxRef;
    window.GameModules.Quest.syncProgress(state, questsData);
    const { formatNum } = window.GameModules.Utils;
    const html = `<div class="grid-cards">${questsData.map(q => {
      const st = state.quests[q.id] || { status: "active", progress: 0 };
      const pct = Math.min(100, Math.round((st.progress / q.targetVal) * 100));
      return `
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span class="badge" style="background:rgba(0,210,255,0.18);color:#38bdf8">${q.type}</span>
            <span style="font-size:12px;color:#ffd166">${pct}%</span>
          </div>
          <div class="card-title">${q.title}</div>
          <div class="card-sub">${q.desc}</div>
          <div class="progress-track" style="height:8px;margin:4px 0"><div class="progress-fill" style="width:${pct}%;background:#06d6a0"></div></div>
          <div style="font-size:12px;color:#94a3b8">Thưởng: ${formatNum(q.rewards.gold || 0)} Vàng, ${formatNum(q.rewards.exp || 0)} EXP${q.rewards.diamonds ? `, ${q.rewards.diamonds} 💎` : ''}</div>
          ${st.status === "claimed"
            ? `<button class="btn-primary" disabled>✅ Đã Nhận Thưởng</button>`
            : `<button class="btn-success js-claim" data-id="${q.id}" ${st.status === "ready" ? '' : 'disabled'}>${st.status === "ready" ? '🎁 Nhận Thưởng' : `Tiến độ: ${formatNum(st.progress)}/${formatNum(q.targetVal)}`}</button>`}
        </div>`;
    }).join("")}</div>`;

    openModal("📜 HỆ THỐNG NHIỆM VỤ", html, (body) => {
      body.querySelectorAll(".js-claim").forEach(btn => {
        btn.onclick = () => {
          const claimed = window.GameModules.Quest.claim(state, btn.dataset.id, questsData, ctxRef.grantExp);
          if (claimed) {
            window.GameModules.Audio.playVictory(true);
            window.GameModules.Utils.toast(`Hoàn thành: ${claimed.title}!`, "#ffd166");
            ctxRef.saveNow();
            updateHUD();
            showQuestsModal();
          }
        };
      });
    });
  }

  function showCollectionModal() {
    const { state, fishDb } = ctxRef;
    const { RARITY_INFO, formatWeight } = window.GameModules.Utils;
    const caughtCount = Object.keys(state.collection).length;
    const html = `
      <div style="margin-bottom:10px;font-weight:700">Đã mở khóa: <span style="color:#ffd166">${caughtCount} / ${fishDb.length}</span> loài cá</div>
      <div class="grid-cards">${fishDb.map(f => {
        const rec = state.collection[f.id];
        const r = RARITY_INFO[f.rarity] || RARITY_INFO["Thường"];
        return `
          <div class="card" style="opacity:${rec ? 1 : 0.48}">
            <div style="display:flex;justify-content:space-between">
              <span class="badge" style="background:${r.bg};color:${r.color}">${f.rarity}</span>
              <span>${f.isBoss ? '👑 BOSS' : ''}</span>
            </div>
            <div class="card-title">${rec ? f.name : '??? (' + f.category + ')'}</div>
            <div class="card-sub">${rec ? `Đã câu: ${rec.count} • Nặng nhất: ${formatWeight(rec.maxWeight)}` : 'Chưa từng câu được'}</div>
          </div>`;
      }).join("")}</div>`;
    openModal("📖 BỘ SƯU TẬP THỦY TỘC", html);
  }

  function showPetsModal() {
    const { state } = ctxRef;
    const { PETS } = window.GameModules.Pet;
    const { formatNum } = window.GameModules.Utils;
    const html = `<div class="grid-cards">${PETS.map(p => {
      const own = state.pets[p.id];
      const eq = state.equipped.pet === p.id;
      const lv = own ? own.level : 1;
      const upgCost = 1000 * lv;
      const canBuy = p.currency === "diamonds" ? state.diamonds >= p.price : state.gold >= p.price;
      return `
        <div class="card">
          <div style="font-size:30px">${p.icon}</div>
          <div class="card-title">${p.name} ${own ? `(Lv.${lv})` : ''}</div>
          <div class="card-sub">${p.desc}</div>
          <div style="font-size:12px;color:#38bdf8">+${Math.round(p.luck * 100)}% Hiếm • +${Math.round(p.gold * 100)}% Vàng • +${Math.round(p.exp * 100)}% EXP</div>
          ${!own
            ? `<button class="btn-primary js-buy-pet" data-id="${p.id}" ${canBuy ? '' : 'disabled'}>Mua (${formatNum(p.price)} ${p.currency === 'diamonds' ? '💎' : 'Vàng'})</button>`
            : `<div style="display:flex;gap:6px;margin-top:4px">
                <button class="btn-success js-eq-pet" data-id="${p.id}" ${eq ? 'disabled' : ''}>${eq ? 'Đang Đồng Hành' : 'Trang Bị'}</button>
                <button class="btn-warning js-upg-pet" data-id="${p.id}" ${state.gold < upgCost ? 'disabled' : ''}>Nâng (${formatNum(upgCost)})</button>
              </div>`}
        </div>`;
    }).join("")}</div>`;
    openModal("🐾 THÚ CƯNG ĐỒNG HÀNH", html, (body) => {
      body.querySelectorAll(".js-buy-pet").forEach(b => {
        b.onclick = () => {
          const p = window.GameModules.Pet.getPet(b.dataset.id);
          if (p.currency === "diamonds" && state.diamonds >= p.price) state.diamonds -= p.price;
          else if (p.currency === "gold" && state.gold >= p.price) state.gold -= p.price;
          else return;
          state.pets[p.id] = { owned: true, level: 1, exp: 0 };
          state.equipped.pet = p.id;
          ctxRef.saveNow(); updateHUD(); showPetsModal();
        };
      });
      body.querySelectorAll(".js-eq-pet").forEach(b => {
        b.onclick = () => { state.equipped.pet = b.dataset.id; ctxRef.saveNow(); updateHUD(); showPetsModal(); };
      });
      body.querySelectorAll(".js-upg-pet").forEach(b => {
        b.onclick = () => {
          const own = state.pets[b.dataset.id];
          const cost = 1000 * own.level;
          if (state.gold >= cost) {
            state.gold -= cost;
            own.level += 1;
            ctxRef.saveNow(); updateHUD(); showPetsModal();
          }
        };
      });
    });
  }

  function showModesModal() {
    const { state } = ctxRef;
    const { MODES } = window.GameModules.Modes;
    const html = `<div class="grid-cards">${MODES.map(m => {
      const active = state.currentMode === m.id;
      return `
        <div class="card" style="border-color:${active ? '#ffd166' : 'var(--border)'}">
          <div class="card-title">${m.name}</div>
          <div class="card-sub">${m.rule}</div>
          <div style="font-size:12px;color:#06d6a0">Mục tiêu: ${m.goal}</div>
          <button class="btn-primary js-mode" data-id="${m.id}" ${active ? 'disabled' : ''}>${active ? '✅ Đang Chơi' : 'Chọn Chế Độ'}</button>
        </div>`;
    }).join("")}</div>`;
    openModal("🎮 15 CHẾ ĐỘ CHƠI", html, (body) => {
      body.querySelectorAll(".js-mode").forEach(b => {
        b.onclick = () => {
          state.currentMode = b.dataset.id;
          window.GameModules.Utils.toast(`Đã chuyển sang chế độ: ${window.GameModules.Modes.getMode(state.currentMode).name}`, "#ffd166");
          ctxRef.saveNow(); updateHUD(); closeModal();
        };
      });
    });
  }

  function showAchievementsModal() {
    const { state } = ctxRef;
    const { LIST } = window.GameModules.Achievement;
    const { formatWeight, formatNum } = window.GameModules.Utils;
    const board = [...state.leaderboard, { name: state.playerName + " (Bạn)", heaviestKg: state.records.heaviestKg, totalCaught: state.records.totalCaught, level: state.level }]
      .sort((a, b) => b.heaviestKg - a.heaviestKg);

    const html = `
      <h3 style="margin:0 0 8px;color:#ffd166">🏆 Bảng Xếp Hạng Cân Nặng</h3>
      <div class="card" style="margin-bottom:14px">
        ${board.map((b, i) => `<div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid rgba(255,255,255,0.06)"><span>#${i + 1} <b>${b.name}</b> (Lv.${b.level})</span><span style="color:#ffd166">${formatWeight(b.heaviestKg)} • ${formatNum(b.totalCaught)} cá</span></div>`).join("")}
      </div>
      <h3 style="margin:0 0 8px;color:#38bdf8">🎖️ Thành Tựu</h3>
      <div class="grid-cards">${LIST.map(a => {
        const done = !!state.achievements[a.id];
        return `<div class="card" style="opacity:${done ? 1 : 0.6}"><div class="card-title">${done ? '✅' : '🔒'} ${a.name}</div><div class="card-sub">${a.desc}</div><div style="font-size:12px;color:#ffd166">Thưởng: ${formatNum(a.reward.gold)} Vàng, ${a.reward.diamonds} 💎</div></div>`;
      }).join("")}</div>`;
    openModal("🏆 THÀNH TỰU & BẢNG XẾP HẠNG", html);
  }

  function showNpcModal(npc) {
    const html = `
      <div style="display:flex;gap:14px;align-items:center;margin-bottom:14px">
        <div style="font-size:48px">${npc.icon}</div>
        <div>
          <div style="font-weight:800;font-size:16px;color:#ffd166">${npc.name}</div>
          <div style="font-size:12px;color:#38bdf8">${npc.role}</div>
          <p style="margin:6px 0 0;color:#e2e8f0">"${npc.greeting}"</p>
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn-primary" id="npc-act-main">💬 Mở Chức Năng (${npc.role})</button>
        <button class="btn-success" id="npc-act-quests">📜 Xem Nhiệm Vụ</button>
      </div>`;
    openModal(`💬 Trò Chuyện: ${npc.name}`, html, (body) => {
      body.querySelector("#npc-act-quests").onclick = () => showQuestsModal();
      body.querySelector("#npc-act-main").onclick = () => {
        if (npc.action === "shop_rod") showShopModal("rod");
        else if (npc.action === "shop_bait") showShopModal("bait");
        else if (npc.action === "sell_fish") showInventoryModal("bag");
        else if (npc.action === "unlock_zone") showMapModal();
        else if (npc.action === "upgrade") showEquipmentModal();
        else if (npc.action === "collection_quest") showCollectionModal();
        else showQuestsModal();
      };
    });
  }

  function showSettingsModal() {
    const { state } = ctxRef;
    const html = `
      <div class="card" style="margin-bottom:12px">
        <div class="card-title">🔊 Âm Thanh & Đồ Họa (Tối Ưu Android)</div>
        <label style="display:flex;justify-content:space-between;align-items:center;margin-top:8px">
          <span>Bật âm thanh</span>
          <input type="checkbox" id="set-sound" ${!state.settings.muted ? 'checked' : ''}>
        </label>
        <label style="display:flex;justify-content:space-between;align-items:center;margin-top:8px">
          <span>Giảm hiệu ứng (Tiết kiệm pin)</span>
          <input type="checkbox" id="set-reduce" ${state.settings.reduceEffects ? 'checked' : ''}>
        </label>
        <label style="display:flex;justify-content:space-between;align-items:center;margin-top:8px">
          <span>Chất lượng đồ họa</span>
          <select id="set-quality" class="tab-btn">
            <option value="low" ${state.settings.quality === 'low' ? 'selected' : ''}>Thấp (Máy yếu)</option>
            <option value="medium" ${state.settings.quality === 'medium' ? 'selected' : ''}>Trung bình</option>
            <option value="high" ${state.settings.quality === 'high' ? 'selected' : ''}>Cao</option>
          </select>
        </label>
      </div>
      <div class="card">
        <div class="card-title">💾 Quản Lý Dữ Liệu Lưu</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
          <button class="btn-primary" id="btn-save-now">💾 Lưu Thủ Công</button>
          <button class="btn-success" id="btn-export-save">📤 Xuất Sao Lưu JSON</button>
          <button class="btn-warning" id="btn-import-save">📥 Nhập Sao Lưu JSON</button>
          <button class="btn-danger" id="btn-reset-save">🗑️ Xóa Dữ Liệu</button>
        </div>
        <textarea id="save-json-area" rows="4" placeholder="Dán mã JSON sao lưu vào đây để khôi phục..." style="width:100%;margin-top:8px;background:#071321;color:#e2e8f0;border:1px solid var(--border);border-radius:8px;padding:8px;font-size:12px"></textarea>
      </div>`;

    openModal("⚙️ CÀI ĐẶT HỆ THỐNG", html, (body) => {
      body.querySelector("#set-sound").onchange = (e) => {
        state.settings.muted = !e.target.checked;
        window.GameModules.Audio.setConfig(state.settings.muted, state.settings.volume);
        ctxRef.saveNow();
      };
      body.querySelector("#set-reduce").onchange = (e) => {
        state.settings.reduceEffects = e.target.checked;
        ctxRef.saveNow();
      };
      body.querySelector("#set-quality").onchange = (e) => {
        state.settings.quality = e.target.value;
        ctxRef.saveNow();
      };
      body.querySelector("#btn-save-now").onclick = () => {
        ctxRef.saveNow();
        window.GameModules.Utils.toast("Đã lưu tiến trình thành công!", "#06d6a0");
      };
      body.querySelector("#btn-export-save").onclick = () => {
        body.querySelector("#save-json-area").value = window.GameModules.Save.exportJson(state);
        window.GameModules.Utils.toast("Đã xuất dữ liệu JSON!", "#38bdf8");
      };
      body.querySelector("#btn-import-save").onclick = () => {
        try {
          const imported = window.GameModules.Save.importJson(body.querySelector("#save-json-area").value);
          Object.assign(state, imported);
          ctxRef.saveNow();
          updateHUD();
          window.GameModules.Utils.toast("Khôi phục dữ liệu thành công!", "#06d6a0");
          closeModal();
        } catch (err) {
          window.GameModules.Utils.toast(err.message, "#ef476f");
        }
      };
      body.querySelector("#btn-reset-save").onclick = () => {
        if (body.dataset.confirmReset === "1") {
          const fresh = window.GameModules.Save.reset();
          Object.assign(state, fresh);
          ctxRef.changeZone("ho_tan_thu");
          updateHUD();
          window.GameModules.Utils.toast("Đã đặt lại dữ liệu mới!", "#ffd166");
          closeModal();
        } else {
          body.dataset.confirmReset = "1";
          body.querySelector("#btn-reset-save").textContent = "⚠️ Nhấn Lần Nữa Để Xác Nhận Xóa!";
        }
      };
    });
  }

  return {
    init, openModal, closeModal, updateHUD, showCatchModal,
    showMapModal, showInventoryModal, showEquipmentModal, showShopModal,
    showQuestsModal, showCollectionModal, showPetsModal, showModesModal,
    showAchievementsModal, showNpcModal, showSettingsModal
  };
})();
