// Monster Arena — Học chiêu mới khi lên cấp
/* ---------- Học chiêu khi lên cấp ---------- */
function queueLearn(fighter){
  const mv = pickLearnableMove(fighter);
  if(!mv) return;
  state.pendingLearn.push({fighter, move:mv});
  pushLog(`📖 ${fighter.def.name} có thể học chiêu mới: ${mv.name}!`, 'sys');
}
function finishLearn(){
  const a = state.afterLearn;
  state.afterLearn = null;
  if(a){ state.round += 1; beginRoundBattle(a.msg); }
  else { state.phase = 'roundclear'; render(); }
}
function renderLearn(){
  const item = state.pendingLearn[0];
  if(!item){ finishLearn(); return; }
  const f=item.fighter, nm=item.move;
  const left = state.pendingLearn.length-1;
  app.innerHTML = `
    <div class="arena end-screen">
      <div class="end-title win" style="font-size:16px;">📖 HỌC CHIÊU MỚI</div>
      <div class="learn-fighter">${creatureIcon(f.def,64)}<div><b>${f.def.name}</b> <span class="tc-lv">Lv.${f.level}</span></div></div>
      <p style="color:var(--muted);font-size:12px;margin:8px 0 12px;">
        ${f.def.name} có thể học chiêu mới${left>0?` (còn ${left} chiêu chờ học sau chiêu này)`:''}. Mỗi quái chỉ giữ tối đa <b style="color:var(--gold)">${MOVE_SLOTS} chiêu</b> — chọn 1 chiêu cũ để thay thế, hoặc bỏ qua.
      </p>
      <div class="learn-label">CHIÊU MỚI</div>
      <div class="move-btn static">${moveInnerHTML(nm, null, false)}</div>
      <div class="learn-label">CHỌN CHIÊU CŨ ĐỂ THAY THẾ</div>
      <div class="moves-grid" style="max-width:640px;margin:0 auto 16px;">
        ${f.moves.map((m,i)=>`<button class="move-btn learn-replace" data-idx="${i}">${moveInnerHTML(m,null,false)}</button>`).join('')}
      </div>
      <button id="skipLearnBtn" style="padding:10px 22px;font-size:12px;">KHÔNG HỌC</button>
    </div>`;
  app.querySelectorAll('.learn-replace').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const idx = parseInt(btn.getAttribute('data-idx'));
      f.moves[idx] = nm;
      state.pendingLearn.shift();
      render();
    });
  });
  document.getElementById('skipLearnBtn').addEventListener('click', ()=>{
    state.pendingLearn.shift();
    render();
  });
}
