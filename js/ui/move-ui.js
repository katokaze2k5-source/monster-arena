// Monster Arena — Giao diện/mô tả chiêu thức
/* ---------- Mô tả chiêu & giao diện chiêu ---------- */
function describeMoveExtras(m){
  const out=[];
  if(m.priority) out.push('⚡ Ra đòn trước');
  if(m.hits) out.push(`🔁 Đánh ${m.hits[0]}-${m.hits[1]} lần`);
  if(m.crit) out.push('🎯 Dễ chí mạng');
  if(m.drain) out.push(`🩸 Hút ${Math.round(m.drain*100)}% sát thương`);
  if(m.recoil) out.push(`💥 Hồi lực ${Math.round(m.recoil*100)}%`);
  if(m.secondary){
    const s=m.secondary;
    out.push(`✨ ${Math.round(s.chance*100)}%: ${s.stages<0?'giảm':'tăng'} ${STAT_LABEL[s.stat]} ${s.target==='enemy'?'đối thủ':'bản thân'}`);
  }
  return out;
}
function describeSupport(m){
  const labels = moveStats(m).map(s=>STAT_LABEL[s]).join(' & ');
  if(m.kind==='buff') return `Tăng ${labels} bản thân (+${m.stages})`;
  if(m.kind==='debuff') return `Giảm ${labels} đối thủ (-${m.stages})`;
  return `Hồi ${Math.round(m.heal*100)}% HP tối đa`;
}
function moveInnerHTML(m, enemy, longTag){
  const typeTag = `<span class="move-type-tag" style="background:${TYPE_COLOR[m.type]}22;color:${TYPE_COLOR[m.type]};border:1px solid ${TYPE_COLOR[m.type]}66;">${TYPE_LABEL[m.type]}</span>`;
  if(isSupportMove(m)){
    const tag = m.kind==='buff' ? '⬆ BUFF' : (m.kind==='debuff' ? '⬇ DEBUFF' : '💚 HỒI PHỤC');
    return `
      <span class="move-name">${m.name}</span>
      <span class="move-tags">${typeTag}<span class="kind-tag ${m.kind}">${tag}</span></span>
      <span class="move-meta"><span>${describeSupport(m)}</span><span>Chính xác: ${m.acc}%</span></span>`;
  }
  let effTag='';
  if(enemy){
    const mult = typeMultiplier(m.type, enemy.def.types);
    const suffix = longTag ? ` vs ${enemy.def.name}` : '';
    if(mult>=4) effTag = `<span class="eff-tag eff-2">Cực kỳ hiệu quả x4${suffix}</span>`;
    else if(mult===2) effTag = `<span class="eff-tag eff-2">Vượt trội x2${suffix}</span>`;
    else if(mult===0.5) effTag = `<span class="eff-tag eff-05">Yếu x0.5${suffix}</span>`;
    else if(mult<=0.25) effTag = `<span class="eff-tag eff-05">Rất yếu x0.25${suffix}</span>`;
  }
  const extras = describeMoveExtras(m);
  return `
    <span class="move-name">${m.name}</span>
    ${typeTag}
    <span class="move-meta"><span>Sức mạnh: ${m.power}</span><span>Chính xác: ${m.acc}%</span></span>
    ${extras.length ? `<span class="move-extra">${extras.join(' · ')}</span>` : ''}
    ${effTag}`;
}
function renderMoveButton(m, i, enemy, disabled, longTag){
  return `<button class="move-btn" data-move="${i}" ${disabled?'disabled':''}>${moveInnerHTML(m, enemy, longTag)}</button>`;
}
function movesLine(f){
  return `<div class="tc-moves">${f.moves.map(m=>`<span style="color:${TYPE_COLOR[m.type]}">${m.name}</span>`).join(' · ')}</div>`;
}
