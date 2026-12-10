// Monster Arena — Đấu đơn: xử lý chuỗi sự kiện của một lượt
function playEvents(events, i){
  if(i>=events.length){
    state.locked = false;
    afterTurnCheck();
    return;
  }
  const ev = events[i];

  if(ev.kind==='switch-log'){
    pushLog(ev.text, 'sys');
    render();
    wait(()=>playEvents(events, i+1), 650);
    return;
  }

  const attackerSide = ev.side;
  const attackerFighter = attackerSide==='player' ? state.playerTeam[state.playerActive] : state.enemyTeam[state.enemyActive];
  const defenderSide = attackerSide==='player' ? 'enemy':'player';
  const defenderFighter = defenderSide==='player' ? state.playerTeam[state.playerActive] : state.enemyTeam[state.enemyActive];

  if(attackerFighter.fainted || attackerFighter.curHP<=0){
    playEvents(events, i+1);
    return;
  }
  if(defenderFighter.fainted || defenderFighter.curHP<=0){
    playEvents(events, i+1);
    return;
  }

  const move = ev.move;
  pushLog(`${attackerFighter.def.name} sử dụng ${move.name}!`, '');
  render();
  if(!isSelfMove(move)) lunge(attackerSide==='player' ? 'playerStage' : 'enemyStage', attackerSide==='player' ? 'r' : 'l');

  wait(()=>{
    if(isSupportMove(move)){
      resolveSupportMove(move, attackerFighter, defenderFighter, attackerSide, defenderSide, events, i);
      return;
    }

    const result = computeDamage(attackerFighter, defenderFighter, move);
    const targetElId = defenderSide==='player' ? 'playerFx':'enemyFx';
    const stageEl = document.getElementById(defenderSide==='player' ? 'playerStage':'enemyStage');

    if(result.miss){
      pushLog(`${defenderFighter.def.name} đã né được đòn tấn công!`, 'eff');
      render();
      wait(()=>playEvents(events, i+1), 550);
      return;
    }

    triggerEffect(targetElId, move, attackerSide==='player' ? 'l' : 'r', attackerSide==='player' ? 'playerFx' : 'enemyFx');
    if(result.crit || result.mult>=2) triggerEffect(targetElId, 'impact');
    defenderFighter.curHP = Math.max(0, defenderFighter.curHP - result.dmg);
    if(stageEl) flashStage(stageEl.id,'hit');
    logHit(defenderFighter, result);
    applyAftermath(move, attackerFighter, defenderFighter, result, attackerSide==='player'?'playerFx':'enemyFx', targetElId);
    render();

    wait(()=>{
      if(defenderFighter.curHP<=0 && !defenderFighter.fainted){
        defenderFighter.fainted = true;
        pushLog(`${defenderFighter.def.name} đã ngất xỉu!`, 'sys');
        const stage2 = document.getElementById(defenderSide==='player' ? 'playerStage':'enemyStage');
        if(stage2) flashStage(stage2.id,'faint');

        // Award EXP to the player's attacker when an enemy faints
        if(defenderSide==='enemy'){
          awardExp(attackerFighter, defenderFighter);
        }

        render();
        wait(()=>playEvents(events, i+1), 700);
      } else {
        playEvents(events, i+1);
      }
    }, 500);
  }, 500);
}

function resolveSupportMove(move, attackerFighter, defenderFighter, attackerSide, defenderSide, events, i){
  const self = isSelfMove(move);
  const targetFighter = self ? attackerFighter : defenderFighter;
  const targetSide = self ? attackerSide : defenderSide;
  const targetElId = targetSide==='player' ? 'playerFx':'enemyFx';

  if(Math.random()*100 > move.acc){
    pushLog(`${attackerFighter.def.name} dùng ${move.name} nhưng thất bại!`, 'eff');
    render();
    wait(()=>playEvents(events, i+1), 550);
    return;
  }
  const r = applySupportEffect(move, attackerFighter, targetFighter);
  triggerEffect(targetElId, move, attackerSide==='player' ? 'l' : 'r', attackerSide==='player' ? 'playerFx' : 'enemyFx');
  r.logs.forEach(l=>pushLog(l[0], l[1]));
  render();
  wait(()=>playEvents(events, i+1), 650);
}

function afterTurnCheck(){
  const p = state.playerTeam[state.playerActive];
  const e = state.enemyTeam[state.enemyActive];

  const playerAllFainted = state.playerTeam.every(f=>f.fainted);
  const enemyAllFainted = state.enemyTeam.every(f=>f.fainted);

  if(playerAllFainted){
    state.result = 'lose';
    state.phase = 'end';
    render();
    return;
  }
  if(enemyAllFainted){
    const goldGain = goldForRound();
    state.gold += goldGain;
    pushLog(`💰 Nhận được ${goldGain} vàng!`, 'sys');
    state.result = 'win';
    state.phase = 'roundclear';
    render();
    return;
  }

  if(e.fainted){
    const nextIdx = state.enemyTeam.findIndex(f=>!f.fainted);
    state.enemyActive = nextIdx;
    pushLog(`Đối thủ tung ra ${state.enemyTeam[nextIdx].def.name}!`, 'sys');
  }

  if(p.fainted){
    state.forceSwitch = true;
    state.activeTab = 'team';
  }

  render();
}

function checkEndOrContinue(){
  const playerAllFainted = state.playerTeam.every(f=>f.fainted);
  const enemyAllFainted = state.enemyTeam.every(f=>f.fainted);
  if(playerAllFainted){
    state.result='lose'; state.phase='end'; render(); return;
  }
  if(enemyAllFainted){
    const goldGain = goldForRound();
    state.gold += goldGain;
    pushLog(`💰 Nhận được ${goldGain} vàng!`, 'sys');
    state.result='win'; state.phase='roundclear'; render(); return;
  }
  render();
}
