// Monster Arena — Đấu đôi / đấu ba
/* ============ MULTI-BATTLE ENGINE (Đấu Đôi / Đấu Ba) ============ */

function renderMultiBattle(){
  if(state.multiTargetPending){ renderMultiTargetPicker(); return; }

  const disabled = state.locked ? 'disabled' : '';
  const activeIdx = state.playerActiveMulti[state.multiActionStep];
  const activeFighter = activeIdx!==undefined ? state.playerTeam[activeIdx] : null;

  app.innerHTML = `
    <div class="arena ${state.isBossWave?'boss-arena':''} ${state.isTrainerWave?'trainer-arena':''}">
      <div class="wave-banner ${state.isBossWave?'boss':''} ${state.isTrainerWave?'trainer':''}">
        ${state.isTrainerWave? `👤 HUẤN LUYỆN VIÊN — Vòng ${state.round} 👤` : `Vòng ${state.round} — ${state.activeCount===2?'Đấu Đôi':'Đấu Ba'}`}
        <span class="gold-badge">💰 ${state.gold}</span>
        ${(state.runMods.atk>1||state.runMods.def>1||state.runMods.spd>1) ? `
          <span class="run-mods-inline">
            ${state.runMods.atk>1?`⚔️x${state.runMods.atk}`:''}
            ${state.runMods.def>1?`🛡️x${state.runMods.def}`:''}
            ${state.runMods.spd>1?`👢x${state.runMods.spd}`:''}
          </span>` : ''}
      </div>

      <div class="multi-row">
        ${state.playerActiveMulti.map((idx,slot)=>{
          const f = state.playerTeam[idx];
          return `
          <div class="multi-panel ${slot===state.multiActionStep && !state.locked ? 'acting':''}">
            <div class="fighter-head"><span class="fighter-name">${f.def.name}</span><span class="lv-badge">Lv.${f.level}</span></div>
            ${renderHPBar(f.curHP, f.stats.hp)}
            ${renderExpBar(f)}
            ${statBadges(f)}
            <div class="multi-stage stage-slot" id="pStage${slot}"><div class="fx-layer" id="pFx${slot}"></div>${creatureIcon(f.def,64,true)}</div>
          </div>`;
        }).join('')}
      </div>

      <div class="multi-row enemy-row">
        ${state.enemyTeam.map((f,idx)=>`
          <div class="multi-panel ${f.fainted?'ko':''}">
            <div class="fighter-head"><span class="fighter-name">${f.def.name}</span><span class="lv-badge">Lv.${f.level}</span></div>
            ${f.fainted? (f.captured? '<div class="ko-label" style="color:var(--gold)">🎯 Đã bắt!</div>' : '<div class="ko-label">Đã ngất</div>') : renderHPBar(f.curHP, f.stats.hp)}
            <div class="multi-stage stage-slot" id="eStage${idx}"><div class="fx-layer" id="eFx${idx}"></div>${f.fainted?'':creatureIcon(f.def,64)}</div>
          </div>
        `).join('')}
      </div>

      <div class="log-box" id="logBox">
        ${state.log.slice(-8).map(l=>`<p class="${l.cls}">▸ ${l.text}</p>`).join('')}
      </div>
    </div>

    <div class="controls">
      ${activeFighter ? `
        <p style="text-align:center;font-size:11px;color:var(--gold);margin:0 0 8px;">Chọn hành động cho ${activeFighter.def.name} (${state.multiActionStep+1}/${state.playerActiveMulti.length})</p>
        <div class="tab-row">
          <button class="${state.activeTab==='fight'?'active':''}" id="tabFight" ${disabled}>⚔ CHIẾN ĐẤU</button>
          <button class="${state.activeTab==='team'?'active':''}" id="tabTeam" ${disabled}>🔄 ĐỔI QUÁI</button>
          ${!state.isTrainerWave ? `<button class="${state.activeTab==='catch'?'active':''}" id="tabCatch" ${disabled}>🎯 BẮT</button>` : ''}
        </div>
        <div id="tabContent"></div>
      ` : `<p style="text-align:center;color:var(--muted);font-size:12px;padding:20px 0;">Đang xử lý lượt đấu...</p>`}
    </div>
    <button class="chart-fab" id="chartFab">📖 Bảng Hệ</button>
  `;
  document.getElementById('chartFab').addEventListener('click', openTypeChart);
  const logBox = document.getElementById('logBox');
  if(logBox) logBox.scrollTop = logBox.scrollHeight;
  if(!activeFighter) return;

  document.getElementById('tabFight').addEventListener('click', ()=>{ state.activeTab='fight'; render(); });
  document.getElementById('tabTeam').addEventListener('click', ()=>{ state.activeTab='team'; render(); });
  const tabCatchBtn = document.getElementById('tabCatch');
  if(tabCatchBtn) tabCatchBtn.addEventListener('click', ()=>{ state.activeTab='catch'; render(); });
  const tabContent = document.getElementById('tabContent');
  if(state.activeTab==='team'){
    tabContent.innerHTML = renderMultiTeamTab();
    attachMultiTeamHandlers();
  } else if(state.activeTab==='catch' && !state.isTrainerWave){
    tabContent.innerHTML = renderMultiCatchTab();
    attachMultiCatchHandlers();
  } else {
    const aliveEnemies = state.enemyTeam.filter(f=>!f.fainted);
    tabContent.innerHTML = renderMultiFightTab(activeFighter, aliveEnemies[0]);
    attachMultiFightHandlers();
  }
}

function renderMultiCatchTab(){
  const full = state.playerTeam.length >= MAX_TEAM_SIZE;
  const aliveEnemyIdxs = state.enemyTeam.map((f,i)=>i).filter(i=>!state.enemyTeam[i].fainted);
  return `
    <div style="text-align:center;">
      <p style="font-size:10.5px;color:var(--muted);margin-bottom:8px;">Chọn mục tiêu để ném bóng bắt. HP càng thấp, tỉ lệ càng cao. Nếu thất bại, mục tiêu vẫn tấn công bạn lượt này.</p>
      ${full?`<p style="color:var(--danger);font-size:11px;margin-bottom:8px;">Đội hình đã đầy (tối đa ${MAX_TEAM_SIZE})!</p>`:''}
      <div class="target-grid">
        ${aliveEnemyIdxs.map(i=>{
          const f = state.enemyTeam[i];
          const chance = computeCatchChance(f);
          const chanceColor = chance>=0.5 ? 'var(--cyan)' : (chance>=0.25 ? 'var(--gold)' : 'var(--danger)');
          return `
          <button class="target-card" data-idx="${i}" ${full?'disabled':''}>
            ${creatureIcon(f.def,40)}
            <div class="tc-name">${f.def.name} Lv.${f.level}</div>
            <div class="tc-hp">${f.curHP}/${f.stats.hp} HP</div>
            <div class="radar-box" style="margin:4px 0 0;">${renderRadarChart(f.stats, computeStats(f.def, f.level, neutralIVs(), false), 70)}</div>
            <div style="font-size:12px;font-weight:700;color:${chanceColor};margin-top:4px;">🎯 ${Math.round(chance*100)}%</div>
            ${upgradeStatsPreview(f).length ? `<div style="font-size:9px;color:var(--cyan);margin-top:2px;">✨ Vượt kỷ lục!</div>` : ''}
          </button>`;
        }).join('')}
      </div>
    </div>
  `;
}

function attachMultiCatchHandlers(){
  document.querySelectorAll('.target-card:not([disabled])').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const targetIdx = parseInt(btn.getAttribute('data-idx'));
      const activeIdx = state.playerActiveMulti[state.multiActionStep];
      queueMultiAction({ side:'player', fighterIdx: activeIdx, type:'catch', targetIdx });
    });
  });
}

function renderMultiFightTab(fighter, previewEnemy){
  return `
    <div class="moves-grid">
      ${fighter.moves.map((m,i)=>renderMoveButton(m, i, previewEnemy, false, true)).join('')}
    </div>
  `;
}

function attachMultiFightHandlers(){
  document.querySelectorAll('.move-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const moveIdx = parseInt(btn.getAttribute('data-move'));
      const activeIdx = state.playerActiveMulti[state.multiActionStep];
      const fighter = state.playerTeam[activeIdx];
      const move = fighter.moves[moveIdx];
      const aliveEnemyIdxs = state.enemyTeam.map((f,i)=>i).filter(i=>!state.enemyTeam[i].fainted);
      const needsTarget = !isSelfMove(move) && aliveEnemyIdxs.length>1;
      if(needsTarget){
        state.multiTargetPending = { fighterIdx: activeIdx, move };
        render();
        return;
      }
      const targetIdx = isSelfMove(move) ? null : aliveEnemyIdxs[0];
      queueMultiAction({ side:'player', fighterIdx: activeIdx, move, targetIdx });
    });
  });
}

function renderMultiTargetPicker(){
  const aliveEnemyIdxs = state.enemyTeam.map((f,i)=>i).filter(i=>!state.enemyTeam[i].fainted);
  app.innerHTML = `
    <div class="arena">
      <p style="text-align:center;color:var(--gold);font-size:12px;margin-bottom:12px;">Chọn mục tiêu cho <b>${state.multiTargetPending.move.name}</b></p>
      <div class="target-grid">
        ${aliveEnemyIdxs.map(i=>{
          const f = state.enemyTeam[i];
          const mv = state.multiTargetPending.move;
          const mult = mv.kind==='damage' ? typeMultiplier(mv.type, f.def.types) : 1;
          const eff = mult>1 ? `<div class="eff-tag eff-2">x${mult}</div>` : (mult<1 ? `<div class="eff-tag eff-05">x${mult}</div>` : '');
          return `
          <button class="target-card" data-idx="${i}">
            ${creatureIcon(f.def,44)}${eff}
            <div class="tc-name">${f.def.name} <span class="tc-lv">Lv.${f.level}</span></div>
            <div class="tc-hp">${f.curHP} / ${f.stats.hp} HP</div>
          </button>`;
        }).join('')}
      </div>
      <button id="cancelTargetBtn" style="display:block;margin:16px auto 0;padding:8px 18px;font-size:11px;">← Quay lại chọn chiêu</button>
    </div>
  `;
  document.querySelectorAll('.target-card').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const targetIdx = parseInt(btn.getAttribute('data-idx'));
      const { fighterIdx, move } = state.multiTargetPending;
      state.multiTargetPending = null;
      queueMultiAction({ side:'player', fighterIdx, move, targetIdx });
    });
  });
  document.getElementById('cancelTargetBtn').addEventListener('click', ()=>{
    state.multiTargetPending = null;
    render();
  });
}

function renderMultiTeamTab(){
  return `
    <div class="team-grid">
      ${state.playerTeam.map((f,i)=>{
        const isActive = state.playerActiveMulti.includes(i);
        const canPick = !f.fainted && !isActive;
        return `
        <button class="team-card ${f.fainted?'fainted':''} ${isActive?'active-mark':''}" data-idx="${i}" ${canPick?'':'disabled'}>
          ${creatureIcon(f.def,34)}
          <div class="tc-info">
            <div class="tc-name">${f.def.name} <span class="tc-lv">Lv.${f.level}</span> ${isActive?'(Đang đấu)':''}</div>
            <div class="tc-hp">${f.fainted?'Đã ngất':f.curHP+' / '+f.stats.hp+' HP'}</div>
            ${movesLine(f)}
          </div>
        </button>`;
      }).join('')}
    </div>
  `;
}

function attachMultiTeamHandlers(){
  document.querySelectorAll('.team-card:not([disabled])').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const benchIdx = parseInt(btn.getAttribute('data-idx'));
      const slot = state.multiActionStep;
      const oldIdx = state.playerActiveMulti[slot];
      state.playerActiveMulti[slot] = benchIdx;
      pushLog(`Bạn thu hồi ${state.playerTeam[oldIdx].def.name} và tung ${state.playerTeam[benchIdx].def.name} vào trận!`, 'sys');
      state.activeTab = 'fight';
      state.multiActionStep += 1;
      if(state.multiActionStep >= state.playerActiveMulti.length){
        resolveMultiTurn();
      } else {
        render();
      }
    });
  });
}

function queueMultiAction(action){
  state.multiActionQueue.push(action);
  state.multiActionStep += 1;
  state.activeTab = 'fight';
  if(state.multiActionStep >= state.playerActiveMulti.length){
    resolveMultiTurn();
  } else {
    render();
  }
}

function pickEnemyMoveFor(enemy, target){
  const hpPct = enemy.curHP/enemy.stats.hp;
  const scored = enemy.moves.map(m=>{
    let score;
    if(m.kind==='buff') score = (hpPct>0.35 && !moveStats(m).every(s=>enemy.stages[s]>=3)) ? 30 : 0;
    else if(m.kind==='debuff') score = (hpPct>0.35 && !moveStats(m).every(s=>target.stages[s]<=-3)) ? 30 : 0;
    else if(m.kind==='heal') score = hpPct<0.5 ? 90 : (hpPct<0.75 ? 20 : 0);
    else {
      const mult = typeMultiplier(m.type, target.def.types);
      const avgHits = m.hits ? (m.hits[0]+m.hits[1])/2 : 1;
      score = m.power*mult*(m.acc/100)*avgHits*(1+(m.drain||0)*0.3)*(1-(m.recoil||0)*0.3);
    }
    return {m, score};
  });
  const best = scored.reduce((a,b)=> b.score>a.score ? b : a);
  if(Math.random()<0.7) return best.m;
  const usable = scored.filter(s=>s.score>0);
  return usable[Math.floor(Math.random()*usable.length)].m;
}

function resolveMultiTurn(){
  state.locked = true;

  // Catch attempts resolve first, like an item throw with priority — instant, no separate turn slot.
  const catchActions = state.multiActionQueue.filter(a=>a.type==='catch');
  const moveActions = state.multiActionQueue.filter(a=>a.type!=='catch');
  catchActions.forEach(ca=>{
    const enemyFighter = state.enemyTeam[ca.targetIdx];
    const attacker = state.playerTeam[ca.fighterIdx];
    if(!enemyFighter || enemyFighter.fainted || !attacker) return;
    if(state.playerTeam.length >= MAX_TEAM_SIZE){
      pushLog(`Đội hình đã đầy, không thể bắt thêm ${enemyFighter.def.name}!`, 'eff');
      return;
    }
    const chance = computeCatchChance(enemyFighter);
    const success = Math.random() < chance;
    pushLog(`Bạn ném bóng bắt vào ${enemyFighter.def.name}! (Tỉ lệ ${Math.round(chance*100)}%)`, 'sys');
    if(success){
      enemyFighter.fainted = true;
      enemyFighter.captured = true;
      pushLog(`🎉 Bắt thành công! ${enemyFighter.def.name} đã gia nhập đội của bạn!`, 'sys');
      awardExp(attacker, enemyFighter, CATCH_EXP_MULT);
      addCaughtMonsterToTeam(enemyFighter);
    } else {
      pushLog(`💨 Bắt thất bại! ${enemyFighter.def.name} đã thoát ra!`, 'eff');
    }
  });

  const enemyActions = [];
  state.enemyTeam.forEach((ef, ei)=>{
    if(ef.fainted) return;
    const aliveTargets = state.playerActiveMulti.filter(idx=>!state.playerTeam[idx].fainted);
    if(!aliveTargets.length) return;
    const targetIdx = aliveTargets[Math.floor(Math.random()*aliveTargets.length)];
    const move = pickEnemyMoveFor(ef, state.playerTeam[targetIdx]);
    enemyActions.push({ side:'enemy', fighterIdx: ei, move, targetIdx });
  });

  const allActions = [...moveActions, ...enemyActions];
  allActions.forEach(a=> a.tie = Math.random());
  allActions.sort((a,b)=>{
    const pa = a.move.priority||0, pb = b.move.priority||0;
    if(pa!==pb) return pb-pa;
    const fa = a.side==='player'? state.playerTeam[a.fighterIdx] : state.enemyTeam[a.fighterIdx];
    const fb = b.side==='player'? state.playerTeam[b.fighterIdx] : state.enemyTeam[b.fighterIdx];
    return (effSpd(fb) - effSpd(fa)) || (a.tie - b.tie); // hoà tốc -> tung đồng xu
  });

  state.multiActionQueue = [];
  render();
  wait(()=> playMultiEvents(allActions, 0), 600);
}

function multiStageId(side, teamIdx){
  if(side==='player'){
    const slot = state.playerActiveMulti.indexOf(teamIdx);
    return { stageId:'pStage'+(slot>-1?slot:0), fxId:'pFx'+(slot>-1?slot:0) };
  }
  return { stageId:'eStage'+teamIdx, fxId:'eFx'+teamIdx };
}

function playMultiEvents(events, i){
  if(i>=events.length){
    const playerAlive = state.playerTeam.some(f=>!f.fainted);
    const enemyAlive = state.enemyTeam.some(f=>!f.fainted);
    state.locked = false;
    if(!playerAlive){
      state.result='lose'; state.phase='end'; render(); return;
    }
    if(!enemyAlive){
      const goldGain = goldForRound();
      state.gold += goldGain;
      pushLog(`💰 Nhận được ${goldGain} vàng!`, 'sys');
      state.result='win'; state.phase='roundclear'; render(); return;
    }
    state.multiActionStep = 0;
    state.multiActionQueue = [];
    render();
    return;
  }

  const ev = events[i];
  const attackerFighter = ev.side==='player' ? state.playerTeam[ev.fighterIdx] : state.enemyTeam[ev.fighterIdx];
  if(!attackerFighter || attackerFighter.fainted){ playMultiEvents(events, i+1); return; }

  let defenderFighter, defenderSide, defenderIdx;
  if(isSelfMove(ev.move)){
    defenderFighter = attackerFighter; defenderSide = ev.side; defenderIdx = ev.fighterIdx;
  } else {
    defenderSide = ev.side==='player' ? 'enemy' : 'player';
    defenderIdx = ev.targetIdx;
    defenderFighter = defenderSide==='player' ? state.playerTeam[defenderIdx] : state.enemyTeam[defenderIdx];
    if(!defenderFighter || defenderFighter.fainted){
      const pool = defenderSide==='player'
        ? state.playerActiveMulti.filter(idx=>!state.playerTeam[idx].fainted)
        : state.enemyTeam.map((f,idx)=>idx).filter(idx=>!state.enemyTeam[idx].fainted);
      if(!pool.length){ playMultiEvents(events, i+1); return; }
      defenderIdx = pool[Math.floor(Math.random()*pool.length)];
      defenderFighter = defenderSide==='player' ? state.playerTeam[defenderIdx] : state.enemyTeam[defenderIdx];
    }
  }

  pushLog(`${attackerFighter.def.name} sử dụng ${ev.move.name}!`, '');
  render();

  const { stageId: attackerStageId, fxId: attackerFxId } = multiStageId(ev.side, ev.fighterIdx);
  if(!isSelfMove(ev.move)) lunge(attackerStageId, ev.side==='player' ? 'd' : 'u');
  const { stageId: defenderStageId, fxId: defenderFxId } = multiStageId(defenderSide, defenderIdx);

  wait(()=>{
    if(isSupportMove(ev.move)){
      resolveMultiSupportMove(ev.move, attackerFighter, defenderFighter, attackerFxId, defenderFxId, events, i);
      return;
    }
    const result = computeDamage(attackerFighter, defenderFighter, ev.move);
    if(result.miss){
      pushLog(`${defenderFighter.def.name} đã né được đòn tấn công!`, 'eff');
      render();
      wait(()=>playMultiEvents(events, i+1), 550);
      return;
    }
    triggerEffect(defenderFxId, ev.move, ev.side==='player' ? 'd' : 'u', attackerFxId);
    if(result.crit || result.mult>=2) triggerEffect(defenderFxId, 'impact');
    defenderFighter.curHP = Math.max(0, defenderFighter.curHP - result.dmg);
    const stageEl = document.getElementById(defenderStageId);
    if(stageEl) flashStage(stageEl.id,'hit');
    logHit(defenderFighter, result);
    applyAftermath(ev.move, attackerFighter, defenderFighter, result, attackerFxId, defenderFxId);
    render();

    wait(()=>{
      if(defenderFighter.curHP<=0 && !defenderFighter.fainted){
        defenderFighter.fainted = true;
        pushLog(`${defenderFighter.def.name} đã ngất xỉu!`, 'sys');
        const stage2 = document.getElementById(defenderStageId);
        if(stage2) flashStage(stage2.id,'faint');

        if(defenderSide==='enemy'){
          awardExp(attackerFighter, defenderFighter);
        } else {
          const slot = state.playerActiveMulti.indexOf(defenderIdx);
          const benchIdx = state.playerTeam.map((f,idx)=>idx).find(idx=> !state.playerTeam[idx].fainted && !state.playerActiveMulti.includes(idx));
          if(slot>-1){
            if(benchIdx!==undefined){
              state.playerActiveMulti[slot] = benchIdx;
              pushLog(`${state.playerTeam[benchIdx].def.name} được tung vào thay thế!`, 'sys');
            } else {
              state.playerActiveMulti.splice(slot,1);
            }
          }
        }
        render();
        wait(()=>playMultiEvents(events, i+1), 700);
      } else {
        playMultiEvents(events, i+1);
      }
    }, 500);
  }, 500);
}

function resolveMultiSupportMove(move, attackerFighter, targetFighter, attackerFxId, targetFxId, events, i){
  if(Math.random()*100 > move.acc){
    pushLog(`${attackerFighter.def.name} dùng ${move.name} nhưng thất bại!`, 'eff');
    render();
    wait(()=>playMultiEvents(events, i+1), 550);
    return;
  }
  const self = isSelfMove(move);
  const r = applySupportEffect(move, attackerFighter, self ? attackerFighter : targetFighter);
  triggerEffect(self ? attackerFxId : targetFxId, move, 'd', attackerFxId);
  r.logs.forEach(l=>pushLog(l[0], l[1]));
  render();
  wait(()=>playMultiEvents(events, i+1), 650);
}
