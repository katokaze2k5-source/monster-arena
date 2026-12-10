// Monster Arena — Màn kết thúc lượt chơi
function renderEnd(){
  const win = state.result==='win';
  clearSave();
  app.innerHTML = `
    <div class="arena end-screen">
      <div class="end-title ${win?'win':'lose'}">${win?'★ CHIẾN THẮNG! ★':'✕ THẤT BẠI ✕'}</div>
      <p style="color:var(--muted);margin-bottom:10px;font-size:13px;">
        ${win? `Bạn đã dừng lại sau khi thắng ${state.round} vòng đấu!` : `Toàn bộ quái thú của bạn đã ngất ở vòng ${state.round}. Hãy thử lại!`}
      </p>
      <div class="team-grid" style="max-width:520px;margin:0 auto 22px;">
        ${state.playerTeam.map(f=>`
          <div class="team-card">
            ${creatureIcon(f.def,34)}
            <div class="tc-info">
              <div class="tc-name">${f.def.name} <span class="tc-lv">Lv.${f.level}</span></div>
            </div>
          </div>
        `).join('')}
      </div>
      <button class="btn-primary" id="restartBtn" style="padding:12px 26px;font-size:13px;">CHƠI LẠI TỪ ĐẦU</button>
    </div>
  `;
  document.getElementById('restartBtn').addEventListener('click', ()=>{
    state = initialState();
    render();
  });
}
