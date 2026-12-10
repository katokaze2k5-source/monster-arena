// Monster Arena — Bắt quái trong trận đấu đơn
function speciesPotentialStats(fighter){
  const rec = speciesBase(fighter.def.id);
  const ivs = fighter.ivs || neutralIVs();
  const out = {};
  ['hp','atk','def','spd'].forEach(k=> out[k]=Math.round(rec[k]*ivs[k]));
  return out;
}
function upgradeStatsPreview(fighter){
  const rec = speciesBase(fighter.def.id);
  const potential = speciesPotentialStats(fighter);
  return ['hp','atk','def','spd'].filter(k=> potential[k] > rec[k]);
}

function renderCatchTab(enemyFighter){
  const chance = computeCatchChance(enemyFighter);
  const full = state.playerTeam.length >= MAX_TEAM_SIZE;
  const chanceColor = chance>=0.5 ? 'var(--cyan)' : (chance>=0.25 ? 'var(--gold)' : 'var(--danger)');
  const avgStats = computeStats(enemyFighter.def, enemyFighter.level, neutralIVs(), false);
  if(state.isBossWave) Object.keys(avgStats).forEach(k=> avgStats[k] = Math.round(avgStats[k]*BOSS_STAT_MULT)); // so với trùm "trung bình", không phải quái thường
  const willUpgrade = upgradeStatsPreview(enemyFighter);
  return `
    <div style="text-align:center;padding:6px 0;">
      <p style="font-size:12px;color:var(--muted);margin-bottom:8px;">
        Ném bóng bắt vào <b style="color:var(--gold)">${enemyFighter.def.name}</b><br>
        HP hiện tại: ${enemyFighter.curHP} / ${enemyFighter.stats.hp} (${Math.round(enemyFighter.curHP/enemyFighter.stats.hp*100)}%)
      </p>
      <div class="radar-box">
        ${renderRadarChart(enemyFighter.stats, avgStats, 92)}
        <div class="radar-legend">
          <span><span class="dot" style="background:var(--cyan)"></span>Cá thể này</span>
          <span><span class="dot dash" style="border-color:#8b85b8"></span>Mức trung bình loài</span>
        </div>
      </div>
      ${willUpgrade.length ? `<p style="font-size:11px;color:var(--cyan);margin-bottom:8px;">✨ Vượt kỷ lục loài ở: ${willUpgrade.map(s=>STAT_LABEL[s]||'HP').join(', ')} — bắt được sẽ nâng vĩnh viễn chỉ số này cho cả đội!</p>` : ''}
      <p style="font-size:13px;margin-bottom:10px;">
        Tỉ lệ thành công: <b style="color:${chanceColor};font-size:16px;">${Math.round(chance*100)}%</b>
        ${state.isBossWave?'<br><span style="color:var(--danger);font-size:10px;">Trùm kháng bắt mạnh hơn quái thường!</span>':''}
      </p>
      <p style="font-size:10px;color:var(--muted);margin-bottom:10px;">HP đối thủ càng thấp, tỉ lệ bắt càng cao. Nếu thất bại, đối thủ vẫn sẽ tấn công bạn lượt này.</p>
      ${full?`<p style="color:var(--danger);font-size:11px;margin-bottom:8px;">Đội hình đã đầy (tối đa ${MAX_TEAM_SIZE})!</p>`:''}
      <button class="btn-primary" id="catchBtn" ${state.locked||full?'disabled':''} style="padding:10px 26px;font-size:12px;">🎯 THỬ BẮT!</button>
    </div>
  `;
}

function attachCatchHandlers(){
  const btn = document.getElementById('catchBtn');
  if(btn) btn.addEventListener('click', playerChooseCatch);
}

function playerChooseCatch(){
  if(state.locked) return;
  if(state.playerTeam.length >= MAX_TEAM_SIZE) return;
  state.locked = true;
  const e = state.enemyTeam[state.enemyActive];
  const chance = computeCatchChance(e);
  const success = Math.random() < chance;
  const enemyMove = success ? null : pickEnemyMove();
  resolveCatchTurn(e, chance, success, enemyMove);
}

function resolveCatchTurn(enemyFighter, chance, success, enemyMove){
  pushLog(`Bạn ném bóng bắt vào ${enemyFighter.def.name}! (Tỉ lệ ${Math.round(chance*100)}%)`, 'sys');
  render();
  wait(()=>{
    if(success){
      enemyFighter.fainted = true;
      enemyFighter.captured = true;
      pushLog(`🎉 Bắt thành công! ${enemyFighter.def.name} đã gia nhập đội của bạn!`, 'sys');
      awardExp(state.playerTeam[state.playerActive], enemyFighter, CATCH_EXP_MULT);
      addCaughtMonsterToTeam(enemyFighter);
      state.activeTab = 'fight';
      render();
      wait(()=>{ state.locked = false; afterTurnCheck(); }, 700);
    } else {
      pushLog(`💨 Bắt thất bại! ${enemyFighter.def.name} đã thoát ra!`, 'eff');
      state.activeTab = 'fight';
      render();
      wait(()=> enemyAttacksAfterFailedCatch(enemyFighter, enemyMove), 500);
    }
  }, 600);
}

// Đối thủ ra đòn sau khi bắt hụt — dùng chung luồng xử lý chiêu của đấu đơn (hồi máu, buff nhiều chỉ số, hút máu, hồi lực...).
function enemyAttacksAfterFailedCatch(enemyFighter, move){
  playEvents([{kind:'act', side:'enemy', move}], 0);
}
