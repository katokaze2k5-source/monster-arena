// Monster Arena — Chọn hành động, tính sát thương, thứ tự lượt, trao EXP
/* ============ TURN LOGIC ============ */
function playerChooseMove(moveIdx){
  if(state.locked) return;
  state.locked = true;
  const p = state.playerTeam[state.playerActive];
  const move = p.moves[moveIdx];
  const enemyMove = pickEnemyMove();
  resolveTurn({type:'move', move}, {type:'move', move:enemyMove});
}

function playerChooseSwitch(idx){
  if(state.locked) return;
  state.locked = true;
  state.playerActive = idx;
  const enemyMove = pickEnemyMove();
  state.activeTab='fight';
  resolveTurn({type:'switch', idx}, {type:'move', move:enemyMove});
}

function pickEnemyMove(){
  return pickEnemyMoveFor(state.enemyTeam[state.enemyActive], state.playerTeam[state.playerActive]);
}

function computeDamage(attackerFighter, defenderFighter, move){
  if(Math.random()*100 > move.acc){
    return {miss:true, dmg:0, mult:1, crit:false, hits:0};
  }
  const atkRunMod = attackerFighter.isPlayer ? state.runMods.atk : 1;
  const defRunMod = defenderFighter.isPlayer ? state.runMods.def : 1;
  const atk = attackerFighter.stats.atk * statMultiplier(attackerFighter.stages.atk) * atkRunMod;
  const def = defenderFighter.stats.def * statMultiplier(defenderFighter.stages.def) * defRunMod;
  const mult = typeMultiplier(move.type, defenderFighter.def.types);
  const hits = move.hits ? move.hits[0] + Math.floor(Math.random()*(move.hits[1]-move.hits[0]+1)) : 1;
  const critChance = 0.08 + (move.crit||0);
  let total = 0, anyCrit = false;
  for(let h=0; h<hits; h++){
    const crit = Math.random() < critChance;
    let base = (atk/def) * move.power * 0.55 * mult;
    if(crit) base *= 1.5;
    base *= (0.9 + Math.random()*0.2); // small variance
    total += Math.max(1, Math.round(base));
    anyCrit = anyCrit || crit;
  }
  return {miss:false, dmg:total, mult, crit:anyCrit, hits};
}

function resolveTurn(playerAction, enemyAction){
  const events = [];
  const p = state.playerTeam[state.playerActive];
  const e = state.enemyTeam[state.enemyActive];

  const actors = [];
  if(playerAction.type==='switch'){
    events.push({kind:'switch-log', side:'player', text:`Bạn thu hồi quái thú và tung ${state.playerTeam[state.playerActive].def.name} vào trận!`});
  } else {
    actors.push({side:'player', move:playerAction.move, tie:Math.random()});
  }
  actors.push({side:'enemy', move:enemyAction.move, tie:Math.random()});

  // order by effective speed (accounts for SPD buffs/debuffs)
  actors.sort((a,b)=>{
    const pa = a.move.priority||0, pb = b.move.priority||0;
    if(pa!==pb) return pb-pa;
    const fa = a.side==='player' ? p : e;
    const fb = b.side==='player' ? p : e;
    return (effSpd(fb) - effSpd(fa)) || (a.tie - b.tie); // hoà tốc -> tung đồng xu
  });

  for(const actor of actors){
    events.push({kind:'act', side:actor.side, move:actor.move});
  }

  playEvents(events, 0);
}


const CATCH_EXP_MULT = 0.5; // bắt quái cho 50% EXP so với hạ gục
function awardExp(attackerFighter, defenderFighter, mult=1){
  const base = Math.round(defenderFighter.level * 18 * mult);
  if(state.hasExpShare){
    const killerShare = Math.round(base*0.65);
    const poolShare = Math.round(base*0.50);
    const others = state.playerTeam.filter(f=> f!==attackerFighter && !f.fainted);
    const each = others.length ? Math.floor(poolShare/others.length) : 0;
    const levels = gainExp(attackerFighter, killerShare);
    pushLog(`${attackerFighter.def.name} nhận được ${killerShare} EXP! (EXP Share)`, 'sys');
    levels.forEach(lv=> pushLog(`🎉 ${attackerFighter.def.name} đã lên cấp ${lv}!`, 'sys'));
    others.forEach(f=>{
      if(each>0){
        const lv2 = gainExp(f, each);
        pushLog(`${f.def.name} nhận được ${each} EXP chia sẻ!`, 'sys');
        lv2.forEach(lv=> pushLog(`🎉 ${f.def.name} đã lên cấp ${lv}!`, 'sys'));
      }
    });
  } else {
    const levels = gainExp(attackerFighter, base);
    pushLog(`${attackerFighter.def.name} nhận được ${base} EXP!`, 'sys');
    levels.forEach(lv=> pushLog(`🎉 ${attackerFighter.def.name} đã lên cấp ${lv}!`, 'sys'));
  }
}
