// Monster Arena — Giao diện trận đấu đơn (thanh HP, tab chiêu/đội hình)
function renderHPBar(cur,max){
  const segCount = 10;
  const filled = Math.max(0, Math.round((cur/max)*segCount));
  const cls = hpClass(cur,max);
  let segs = '';
  for(let i=0;i<segCount;i++){
    segs += `<div class="hp-seg ${i<filled?'on '+cls:''}"></div>`;
  }
  return `<div class="hp-outer">${segs}</div><div class="hp-text">${Math.max(0,cur)} / ${max} HP</div>`;
}

function renderExpBar(fighter){
  const pct = Math.min(100, Math.round((fighter.exp/fighter.expNext)*100));
  return `<div class="exp-outer"><div class="exp-fill" style="width:${pct}%"></div></div><div class="exp-text">EXP ${fighter.exp}/${fighter.expNext}</div>`;
}

function statBadges(fighter){
  const s = fighter.stages || {atk:0,def:0,spd:0};
  const parts = Object.keys(s).filter(k=>s[k]!==0).map(k=>{
    const v = s[k];
    const cls = v>0 ? 'buff' : 'debuff';
    const sign = v>0 ? '+' : '';
    return `<span class="stat-badge ${cls}">${STAT_LABEL[k]} ${sign}${v}</span>`;
  });
  return parts.length ? `<div class="stat-badges">${parts.join('')}</div>` : '';
}

function renderBattle(){
  const p = state.playerTeam[state.playerActive];
  const e = state.enemyTeam[state.enemyActive];
  const disabled = state.locked ? 'disabled' : '';

  app.innerHTML = `
    <div class="arena ${state.isBossWave?'boss-arena':''} ${state.isTrainerWave?'trainer-arena':''}">
      <div class="wave-banner ${state.isBossWave?'boss':''} ${state.isTrainerWave?'trainer':''}">
        ${state.isTrainerWave? `👤 HUẤN LUYỆN VIÊN — Vòng ${state.round} 👤` : (state.isBossWave? `🔥 VÒNG TRÙM ${state.round} 🔥` : `Vòng ${state.round}`)}
        <span class="gold-badge">💰 ${state.gold}</span>
        ${(state.runMods.atk>1||state.runMods.def>1||state.runMods.spd>1) ? `
          <span class="run-mods-inline">
            ${state.runMods.atk>1?`⚔️x${state.runMods.atk}`:''}
            ${state.runMods.def>1?`🛡️x${state.runMods.def}`:''}
            ${state.runMods.spd>1?`👢x${state.runMods.spd}`:''}
          </span>` : ''}
      </div>
      <div class="fighters">
        <div class="fighter-panel player">
          <div class="fighter-head">
            <span class="fighter-name">${p.def.name}</span>
            <span class="lv-badge">Lv.${p.level}</span>
          </div>
          <div class="fighter-lv">${p.def.types.map(t=>`<span style="color:${TYPE_COLOR[t]}">${TYPE_LABEL[t]}</span>`).join(' / ')}</div>
          ${renderHPBar(p.curHP, p.stats.hp)}
          ${renderExpBar(p)}
          ${statBadges(p)}
        </div>
        <div class="fighter-panel enemy">
          <div class="fighter-head">
            <span class="fighter-name">${e.def.name}</span>
            <span class="lv-badge">Lv.${e.level}</span>
          </div>
          <div class="fighter-lv">${e.def.types.map(t=>`<span style="color:${TYPE_COLOR[t]}">${TYPE_LABEL[t]}</span>`).join(' / ')}</div>
          ${renderHPBar(e.curHP, e.stats.hp)}
          ${statBadges(e)}
        </div>
      </div>

      <div class="stage">
        <div class="stage-slot ${p.fainted?'faint-static':''}" id="playerStage"><div class="fx-layer" id="playerFx"></div>${creatureIcon(p.def,96,true)}</div>
        <div class="stage-slot ${e.fainted?'faint-static':''}" id="enemyStage"><div class="fx-layer" id="enemyFx"></div>${creatureIcon(e.def)}</div>
      </div>

      <div class="log-box" id="logBox">
        ${state.log.slice(-8).map(l=>`<p class="${l.cls}">▸ ${l.text}</p>`).join('')}
      </div>
    </div>

    <div class="controls">
      <div class="tab-row">
        <button class="${state.activeTab==='fight'?'active':''}" id="tabFight" ${disabled}>⚔ CHIẾN ĐẤU</button>
        <button class="${state.activeTab==='team'?'active':''}" id="tabTeam" ${state.locked && !state.forceSwitch ? 'disabled':''}>🔄 ĐỘI HÌNH</button>
        ${!state.isTrainerWave ? `<button class="${state.activeTab==='catch'?'active':''}" id="tabCatch" ${state.locked && !state.forceSwitch ? 'disabled':''}>🎯 BẮT</button>` : ''}
      </div>
      <div id="tabContent"></div>
    </div>
    <button class="chart-fab" id="chartFab">📖 Bảng Hệ</button>
  `;

  const logBox = document.getElementById('logBox');
  if(logBox) logBox.scrollTop = logBox.scrollHeight;

  document.getElementById('tabFight').addEventListener('click', ()=>{ if(state.forceSwitch) return; state.activeTab='fight'; render(); });
  document.getElementById('tabTeam').addEventListener('click', ()=>{ state.activeTab='team'; render(); });
  const tabCatchBtn = document.getElementById('tabCatch');
  if(tabCatchBtn) tabCatchBtn.addEventListener('click', ()=>{ if(state.forceSwitch) return; state.activeTab='catch'; render(); });
  document.getElementById('chartFab').addEventListener('click', openTypeChart);

  const tabContent = document.getElementById('tabContent');
  if(state.forceSwitch || state.activeTab==='team'){
    tabContent.innerHTML = renderTeamTab();
    attachTeamHandlers();
  } else if(state.activeTab==='catch' && !state.isTrainerWave){
    tabContent.innerHTML = renderCatchTab(e);
    attachCatchHandlers();
  } else {
    tabContent.innerHTML = renderFightTab(p);
    attachFightHandlers();
  }
}

function renderFightTab(p){
  const enemy = state.enemyTeam[state.enemyActive];
  return `
    <div class="moves-grid">
      ${p.moves.map((m,i)=>renderMoveButton(m, i, enemy, state.locked, true)).join('')}
    </div>
  `;
}

function attachFightHandlers(){
  document.querySelectorAll('.move-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const idx = parseInt(btn.getAttribute('data-move'));
      playerChooseMove(idx);
    });
  });
}

function renderTeamTab(){
  const team = state.playerTeam;
  return `
    <div class="team-grid">
      ${team.map((f,i)=>{
        const isActive = i===state.playerActive;
        const canPick = !f.fainted && !isActive && !state.locked;
        return `
        <button class="team-card ${f.fainted?'fainted':''} ${isActive?'active-mark':''}" data-idx="${i}" ${canPick?'':'disabled'}>
          ${creatureIcon(f.def,34)}
          <div class="tc-info">
            <div class="tc-name">${f.def.name} <span class="tc-lv">Lv.${f.level}</span> ${isActive?'(Đang đấu)':''}</div>
            <div class="tc-hp">${f.fainted? 'Đã ngất' : f.curHP+' / '+f.stats.hp+' HP'}</div>
            ${movesLine(f)}
          </div>
        </button>`;
      }).join('')}
    </div>
    ${state.forceSwitch?'<p style="font-size:11px;color:var(--gold);margin-top:8px;">Quái thú của bạn đã ngất — hãy chọn quái thú tiếp theo!</p>':''}
  `;
}

function attachTeamHandlers(){
  document.querySelectorAll('.team-card').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const idx = parseInt(btn.getAttribute('data-idx'));
      if(state.forceSwitch){
        state.playerActive = idx;
        state.forceSwitch = false;
        state.activeTab = 'fight';
        pushLog(`Bạn tung ${state.playerTeam[idx].def.name} vào trận!`, 'sys');
        render();
        // enemy doesn't get a free hit for forced switch after faint
        checkEndOrContinue();
      } else {
        playerChooseSwitch(idx);
      }
    });
  });
}
