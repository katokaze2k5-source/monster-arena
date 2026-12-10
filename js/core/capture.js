// Monster Arena — Tỉ lệ bắt quái, thêm quái bắt được vào đội
/* ============ CAPTURE SYSTEM ============ */
// Catch chance is inversely proportional to the target's current HP%:
// low HP -> high chance, full HP -> low (but non-zero) chance. Bosses resist more.
function computeCatchChance(enemyFighter){
  const hpPct = Math.max(0, Math.min(1, enemyFighter.curHP / enemyFighter.stats.hp));
  let chance = 0.9 - 0.8 * hpPct; // 10% at full HP ... up to 90% near 0 HP
  if(state.isBossWave) chance *= 0.4; // bosses are much harder to capture
  return Math.max(0.05, Math.min(0.95, chance));
}

function addCaughtMonsterToTeam(enemyFighter){
  const hpPctBefore = enemyFighter.stats.hp>0 ? enemyFighter.curHP/enemyFighter.stats.hp : 1;
  const upgraded = applySpeciesUpgrade(enemyFighter); // may raise state.speciesRecord + refresh existing teammates
  const freshStats = computeStats(enemyFighter.def, enemyFighter.level, enemyFighter.ivs, true);
  const newFighter = {
    def: enemyFighter.def,
    level: enemyFighter.level,
    exp: enemyFighter.exp,
    expNext: enemyFighter.expNext,
    stats: freshStats,
    curHP: Math.max(1, Math.round(freshStats.hp * hpPctBefore)),
    ivs: enemyFighter.ivs || neutralIVs(),
    moves: enemyFighter.moves.slice(), learnProgress: 0,
    fainted: false,
    captured: false,
    isPlayer: true,
    stages: {atk:0, def:0, spd:0},
  };
  state.playerTeam.push(newFighter);
  if(upgraded.length){
    pushLog(`📈 Chỉ số loài ${newFighter.def.name} tăng vĩnh viễn: ${upgraded.map(s=>STAT_LABEL[s]||s.toUpperCase()).join(', ')}!`, 'sys');
  }
  return upgraded;
}
