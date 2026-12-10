// Monster Arena — Màn chọn đội hình
function renderSelect(){
  const picked = state.pickedIds;
  app.innerHTML = `
    <p style="text-align:center;color:var(--muted);font-size:13px;margin-bottom:10px;">
      Chọn <b style="color:var(--gold)">3 quái thú</b> để lập đội hình. Quái thú đầu tiên bạn chọn sẽ ra trận trước.<br>
      Đội bắt đầu ở <b style="color:var(--gold)">Lv.${START_LEVEL}</b>. Mỗi vòng đối thủ +1 cấp — bình thường gặp 1 quái là <b style="color:var(--cyan)">Đấu Đơn</b> (30% gặp 2 quái là <b style="color:var(--cyan)">Đấu Đôi</b>, 10% gặp 3 quái là <b style="color:var(--cyan)">Đấu Ba</b>, cùng ra trận một lúc);
      cứ <b style="color:var(--danger)">${BOSS_EVERY} vòng có 1 Vòng Trùm</b>, <b style="color:var(--gold)">${TRAINER_EVERY} vòng có 1 Huấn Luyện Viên</b> (đội 3 quái như bạn, Đấu Ba)!<br>
      Bắt quái có chỉ số vượt <b style="color:var(--cyan)">kỷ lục loài</b> (biểu đồ mạng nhện) sẽ nâng vĩnh viễn chỉ số loài đó!<br>
      Mỗi quái có <b style="color:var(--cyan)">4 chiêu ngẫu nhiên</b> theo hệ của nó (+ chiêu hệ Thường), giữ nguyên đến hết lượt chơi; cứ <b style="color:var(--cyan)">lên 4 cấp</b> được học 1 chiêu mới (thay thế chiêu cũ hoặc bỏ qua)!<br>
      Thắng vòng để nhận <b style="color:var(--gold)">vàng 💰</b> và <b style="color:var(--cyan)">chọn 1 phần thưởng</b> + mua thêm ở <b style="color:var(--gold)">cửa hàng</b> — quái ngất KHÔNG tự hồi giữa vòng!<br>
      Trong trận, dùng tab <b style="color:var(--gold)">🎯 BẮT</b> để bắt quái đối phương làm đồng đội — HP đối thủ càng thấp, tỉ lệ bắt càng cao (đội tối đa ${MAX_TEAM_SIZE} quái, không bắt được quái của Huấn Luyện Viên)!
    </p>
    <div class="squad-grid">
      ${CREATURES.map(c=>{
        const idx = picked.indexOf(c.id);
        const isPicked = idx>-1;
        return `
        <button type="button" class="creature-card selectable ${isPicked?'picked':''}" data-id="${c.id}" aria-pressed="${isPicked}">
          ${isPicked?`<div class="pick-badge">#${idx+1}</div>`:''}
          <div class="creature-icon-box">${creatureIcon(c)}</div>
          <div class="creature-name">${c.name}</div>
          <div class="type-chip-row">
            ${c.types.map(t=>`<span class="type-chip" style="background:${TYPE_COLOR[t]}22;color:${TYPE_COLOR[t]};border:1px solid ${TYPE_COLOR[t]}66;">${TYPE_LABEL[t]}</span>`).join('')}
          </div>
          <div class="radar-box" style="margin:2px 0 4px;">${renderRadarChart(computeStats(c, START_LEVEL, neutralIVs()), null, 92)}</div>
          <div class="stat-row"><span>HP</span><span>${c.hp}</span></div>
          <div class="stat-row"><span>ATK</span><span>${c.atk}</span></div>
          <div class="stat-row"><span>DEF</span><span>${c.def}</span></div>
          <div class="stat-row"><span>SPD</span><span>${c.spd}</span></div>
          ${renderStrongWeakMini(c.types)}
        </button>`;
      }).join('')}
    </div>
    <div class="squad-footer">
      <div class="squad-preview">
        ${[0,1,2].map(i=>{
          const id = picked[i];
          if(!id) return `<div class="mini empty">?</div>`;
          const c = getCreature(id);
          return `<div class="mini" title="${c.name}">${creatureIcon(c,34)}</div>`;
        }).join('')}
      </div>
      <div style="display:flex; gap:10px;">
        <button id="openChartBtn" style="padding:10px 16px;font-size:12px;">📖 BẢNG KHẮC HỆ</button>
        ${hasSave() ? `<button id="continueBtn" style="padding:10px 16px;font-size:12px;">▶ TIẾP TỤC LƯỢT CŨ</button>` : ''}
        <button class="btn-primary" id="confirmBtn" style="padding:10px 20px;font-size:13px;" ${picked.length===3?'':'disabled'}>
          BẮT ĐẦU TRẬN ĐẤU →
        </button>
      </div>
    </div>
  `;
  app.querySelectorAll('.creature-card').forEach(card=>{
    card.addEventListener('click', ()=>{
      const id = card.getAttribute('data-id');
      const i = state.pickedIds.indexOf(id);
      if(i>-1){ state.pickedIds.splice(i,1); }
      else if(state.pickedIds.length<3){ state.pickedIds.push(id); }
      render();
    });
  });
  const confirmBtn = document.getElementById('confirmBtn');
  if(confirmBtn) confirmBtn.addEventListener('click', startNewRun);
  document.getElementById('openChartBtn').addEventListener('click', openTypeChart);
  const continueBtn = document.getElementById('continueBtn');
  if(continueBtn) continueBtn.addEventListener('click', ()=>{
    const s = loadGame();
    if(!s){ clearSave(); alert('Không đọc được dữ liệu lưu (có thể do phiên bản cũ). Hãy bắt đầu lượt mới.'); render(); return; }
    state = s;
    render();
  });
}

function renderStrongWeakMini(types){
  const {weak, resist} = defensiveProfile(types);
  const dot = (item, kind) => {
    const t = item.type;
    const label = item.mult===4?'x4':item.mult===0.25?'x0.25':(item.mult===2?'x2':'x0.5');
    return `<span class="sw-dot ${kind}" title="${TYPE_LABEL[t]} ${label}" style="background:${TYPE_COLOR[t]}22;color:${TYPE_COLOR[t]};border:1px solid ${TYPE_COLOR[t]}66;">${TYPE_LABEL[t]} ${label}</span>`;
  };
  return `
    <div class="sw-line"><span class="sw-label weak">Yếu trước</span> ${weak.length? weak.map(w=>dot(w,'weak')).join(' ') : '<span class="sw-none">Không</span>'}</div>
    <div class="sw-line"><span class="sw-label strong">Kháng</span> ${resist.length? resist.map(r=>dot(r,'strong')).join(' ') : '<span class="sw-none">Không</span>'}</div>
  `;
}
