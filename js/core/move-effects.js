// Monster Arena — Hiệu ứng chiêu hỗ trợ và hiệu ứng sau đòn đánh
/* ---------- Hiệu ứng chiêu hỗ trợ / sau đòn đánh (dùng chung đấu đơn & đấu nhiều) ---------- */
function applySupportEffect(move, attacker, target){
  const logs=[];
  if(move.kind==='heal'){
    const before=attacker.curHP;
    attacker.curHP = Math.min(attacker.stats.hp, attacker.curHP + Math.round(attacker.stats.hp*move.heal));
    const gained = attacker.curHP - before;
    logs.push([gained>0 ? `${attacker.def.name} hồi ${gained} HP!` : `HP của ${attacker.def.name} đã đầy!`, 'eff']);
    return {logs, fx:'heal'};
  }
  const isBuff = move.kind==='buff';
  moveStats(move).forEach(stat=>{
    const cur = target.stages[stat];
    const ns = clampStage(cur + (isBuff ? Math.abs(move.stages) : -Math.abs(move.stages)));
    target.stages[stat] = ns;
    logs.push([ns===cur
      ? `${STAT_LABEL[stat]} của ${target.def.name} không thể ${isBuff?'tăng':'giảm'} thêm nữa!`
      : `${STAT_LABEL[stat]} của ${target.def.name} ${isBuff?'tăng lên':'giảm xuống'}!`, 'eff']);
  });
  return {logs, fx: isBuff?'buff':'debuff'};
}

function applyAftermath(move, attacker, defender, result, attackerFxId, defenderFxId){
  if(result.hits>1) pushLog(`Đánh trúng ${result.hits} lần!`, 'eff');
  if(move.drain && result.dmg>0){
    const before=attacker.curHP;
    attacker.curHP = Math.min(attacker.stats.hp, attacker.curHP + Math.max(1, Math.round(result.dmg*move.drain)));
    if(attacker.curHP>before){ pushLog(`🩸 ${attacker.def.name} hút lại ${attacker.curHP-before} HP!`, 'eff'); triggerEffect(attackerFxId,'heal'); }
  }
  if(move.recoil && result.dmg>0){
    const r = Math.min(Math.round(result.dmg*move.recoil), attacker.curHP-1); // hồi lực không bao giờ tự hạ gục
    if(r>0){ attacker.curHP -= r; pushLog(`💥 ${attacker.def.name} chịu ${r} sát thương hồi lực!`, 'dmg'); }
  }
  if(move.secondary && defender.curHP>0 && Math.random()<move.secondary.chance){
    const s=move.secondary;
    const tgt = s.target==='self' ? attacker : defender;
    const cur = tgt.stages[s.stat];
    const ns = clampStage(cur + s.stages);
    if(ns!==cur){
      tgt.stages[s.stat]=ns;
      pushLog(`✨ ${STAT_LABEL[s.stat]} của ${tgt.def.name} ${s.stages<0?'giảm xuống':'tăng lên'}!`, 'eff');
      triggerEffect(s.target==='self'?attackerFxId:defenderFxId, s.stages<0?'debuff':'buff');
    }
  }
}

function logHit(defender, result){
  pushLog(`${defender.def.name} chịu ${result.dmg} sát thương!`, 'dmg');
  if(result.mult>=4) pushLog(`Cực kỳ hiệu quả! (x4)`, 'eff');
  else if(result.mult===2) pushLog(`Hiệu quả vượt trội! (x2)`, 'eff');
  else if(result.mult===0.5) pushLog(`Hiệu quả không cao lắm... (x0.5)`, 'eff');
  else if(result.mult<=0.25) pushLog(`Hiệu quả rất thấp... (x0.25)`, 'eff');
  if(result.crit) pushLog(`Đòn chí mạng!`, 'eff');
}
