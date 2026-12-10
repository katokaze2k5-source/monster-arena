// Monster Arena — Màn thắng vòng: chọn thưởng + cửa hàng
function renderRoundClear(){
  // Pick rewards & shop stock once per round-clear and stash on state so re-renders don't reshuffle
  if(!state._pendingRewards || state._pendingRewardsRound !== state.round){
    state._pendingRewards = pickRewards();
    state._pendingShop = pickShopItems();
    state._pendingRewardsRound = state.round;
    state._shopMsgs = [];
  }
  // Ẩn EXP Share khỏi thẻ thưởng nếu vừa mua nó ở cửa hàng
  const rewards = state._pendingRewards.filter(r=> !(r.oneTime && state.hasExpShare));
  const shopItems = state._pendingShop;
  const nextRound = state.round+1;
  const nextIsTrainer = nextRound % TRAINER_EVERY === 0;
  const nextIsBoss = !nextIsTrainer && nextRound % BOSS_EVERY === 0;

  app.innerHTML = `
    <div class="arena end-screen">
      <div class="end-title win">★ THẮNG VÒNG ${state.round}! ★</div>
      <p style="color:var(--muted);margin-bottom:6px;font-size:13px;">
        Chọn <b style="color:var(--gold)">1 phần thưởng miễn phí</b> để tiếp tục sang vòng ${nextRound}${nextIsTrainer?' <span style="color:var(--gold)">(HUẤN LUYỆN VIÊN!)</span>':(nextIsBoss?' <span style="color:var(--danger)">(VÒNG TRÙM!)</span>':'')}.
      </p>
      <p style="color:var(--muted);margin-bottom:14px;font-size:11px;">Lưu ý: quái đã ngất sẽ KHÔNG tự hồi giữa các vòng — hãy chọn hợp lý!</p>

      <div class="reward-grid">
        ${rewards.map(r=>`
          <button class="reward-card" data-id="${r.id}">
            <div class="reward-icon">${r.icon}</div>
            <div class="reward-name">${r.name}</div>
            <div class="reward-desc">${r.desc}</div>
          </button>
        `).join('')}
      </div>

      <div class="shop-section">
        <div class="shop-title">🛒 CỬA HÀNG <span class="gold-badge">💰 ${state.gold}</span></div>
        <p style="color:var(--muted);font-size:10.5px;margin:2px 0 10px;">Mua thêm vật phẩm bằng vàng — không ảnh hưởng đến lượt chọn thưởng miễn phí ở trên.</p>
        ${(state._shopMsgs||[]).map(m=>`<p class="shop-msg">🛒 ${m}</p>`).join('')}
        <div class="shop-grid" id="shopGrid">
          ${shopItems.length ? shopItems.map(it=>`
            <div class="shop-card">
              <div class="shop-icon">${it.icon}</div>
              <div class="shop-name">${it.name}</div>
              <div class="shop-desc">${it.desc}</div>
              <button class="shop-buy-btn" data-id="${it.id}" ${state.gold<it.cost?'disabled':''}>Mua — ${it.cost} 💰</button>
            </div>
          `).join('') : '<p style="color:var(--muted);font-size:11px;text-align:center;">Cửa hàng hết hàng lượt này.</p>'}
        </div>
      </div>

      ${(state.runMods.atk>1||state.runMods.def>1||state.runMods.spd>1) ? `
        <div class="run-mods">
          ${state.runMods.atk>1?`<span>⚔️ Công x${state.runMods.atk}</span>`:''}
          ${state.runMods.def>1?`<span>🛡️ Thủ x${state.runMods.def}</span>`:''}
          ${state.runMods.spd>1?`<span>👢 Tốc x${state.runMods.spd}</span>`:''}
        </div>` : ''}

      <div class="team-grid" style="max-width:640px;margin:18px auto 22px;">
        ${state.playerTeam.map(f=>`
          <div class="team-card radar-card ${f.fainted?'fainted':''}">
            ${creatureIcon(f.def,34)}
            <div class="tc-info">
              <div class="tc-name">${f.def.name} <span class="tc-lv">Lv.${f.level}</span></div>
              <div class="tc-hp">${f.fainted?'Đã ngất':f.curHP+' / '+f.stats.hp+' HP'}</div>
            ${movesLine(f)}
              ${renderExpBar(f)}
            </div>
            ${renderRadarChart(f.stats, null, 64)}
          </div>
        `).join('')}
      </div>
      <button id="stopHereBtn" style="padding:10px 20px;font-size:12px;">DỪNG LẠI TẠI ĐÂY (không nhận thưởng)</button>
    </div>
  `;
  document.querySelectorAll('.reward-card').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const id = btn.getAttribute('data-id');
      const reward = REWARD_POOL.find(r=>r.id===id);
      const msg = reward.apply();
      state._pendingRewards = null;
      state._pendingShop = null;
      if(state.pendingLearn.length){
        state.afterLearn = {msg};
        state.phase = 'learn';
        render();
      } else {
        state.round += 1;
        beginRoundBattle(msg);
      }
    });
  });
  document.querySelectorAll('.shop-buy-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const id = btn.getAttribute('data-id');
      const idx = state._pendingShop.findIndex(it=>it.id===id);
      if(idx<0) return;
      const item = state._pendingShop[idx];
      if(state.gold < item.cost) return;
      state.gold -= item.cost;
      const msg = item.apply();
      state._pendingShop.splice(idx,1); // one-time purchase per visit, removed from this shop's stock
      if(msg) state._shopMsgs.push(msg);
      render();
    });
  });
  document.getElementById('stopHereBtn').addEventListener('click', ()=>{
    state._pendingRewards = null;
    state._pendingShop = null;
    state.phase = 'end';
    state.result = 'win';
    render();
  });
}
