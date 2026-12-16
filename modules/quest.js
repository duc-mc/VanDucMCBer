window.GameModules = window.GameModules || {};

window.GameModules.Quest = (() => {
  function syncProgress(state, questsData) {
    if (!questsData) return;
    const { RARITY_INFO } = window.GameModules.Utils;
    for (const q of questsData) {
      if (!state.quests[q.id]) {
        state.quests[q.id] = { status: "active", progress: 0 };
      }
      const st = state.quests[q.id];
      if (st.status === "claimed") continue;

      let val = 0;
      if (q.targetType === "catch_count") val = state.records.totalCaught;
      else if (q.targetType === "max_weight") val = Math.floor(state.records.heaviestKg);
      else if (q.targetType === "species_count") val = Object.keys(state.collection).length;
      else if (q.targetType === "zones_unlocked") val = state.unlockedZones.length;
      else if (q.targetType === "unlock_zone") val = state.unlockedZones.includes(q.targetZone) ? 1 : 0;
      else if (q.targetType === "upgrade_count") val = state.records.upgradesDone || 0;
      else if (q.targetType === "boss_count") val = state.records.bossesCaught || 0;
      else if (q.targetType === "rarity_epic_plus") {
        val = Object.values(state.collection).filter(c => (RARITY_INFO[c.rarity]?.rank || 1) >= 4).length;
      } else if (q.targetType === "rarity_legend_plus") {
        val = Object.values(state.collection).filter(c => (RARITY_INFO[c.rarity]?.rank || 1) >= 5).length;
      }

      st.progress = Math.min(q.targetVal, val);
      if (st.progress >= q.targetVal && st.status === "active") {
        st.status = "ready";
      }
    }
  }

  function claim(state, questId, questsData, grantExpFn) {
    const q = questsData.find(x => x.id === questId);
    const st = state.quests[questId];
    if (!q || !st || st.status !== "ready") return null;

    st.status = "claimed";
    const r = q.rewards || {};
    if (r.gold) state.gold += r.gold;
    if (r.diamonds) state.diamonds += r.diamonds;
    if (r.seaGems) state.seaGems += r.seaGems;
    if (r.exp && grantExpFn) grantExpFn(r.exp);
    return q;
  }

  return { syncProgress, claim };
})();
