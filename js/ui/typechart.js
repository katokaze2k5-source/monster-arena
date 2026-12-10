// Monster Arena — Cửa sổ bảng khắc hệ
/* ============ TYPE CHART MODAL ============ */
function openTypeChart(){
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.id = 'typeChartOverlay';

  const headerCells = TYPE_ORDER.map(t=>`<th style="color:${TYPE_COLOR[t]}">${TYPE_LABEL[t]}</th>`).join('');
  const rows = TYPE_ORDER.map(atk=>{
    const cells = TYPE_ORDER.map(def=>{
      const m = TYPE_CHART[atk][def];
      const cls = m===2 ? 'cell-2' : (m===0.5 ? 'cell-05' : 'cell-1');
      const label = m===2 ? 'x2' : (m===0.5 ? 'x0.5' : 'x1');
      return `<td class="${cls}">${label}</td>`;
    }).join('');
    return `<tr><td class="row-head" style="color:${TYPE_COLOR[atk]}">${TYPE_LABEL[atk]}</td>${cells}</tr>`;
  }).join('');

  overlay.innerHTML = `
    <div class="modal-box">
      <div class="modal-title">BẢNG KHẮC HỆ</div>
      <div class="modal-sub">Hàng = hệ tấn công · Cột = hệ phòng thủ. Đọc theo chiều: đòn hệ HÀNG đánh vào quái thú hệ CỘT.<br>
      Quái thú <b style="color:var(--gold)">2 hệ</b>: hệ số bị nhân lại với nhau (VD: đòn Lửa vào quái Cỏ/Đá = x2 × x0.5 = x1; vào quái Cỏ/Gió = x2 × x2 = x4).</div>
      <div style="overflow-x:auto;">
        <table class="type-table">
          <thead><tr><th class="row-head">Tấn công ↓ / Phòng thủ →</th>${headerCells}</tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <div class="type-legend">
        <span><span class="legend-swatch" style="background:rgba(45,226,194,0.55);"></span>Hiệu quả vượt trội (x2)</span>
        <span><span class="legend-swatch" style="background:var(--muted);"></span>Bình thường (x1)</span>
        <span><span class="legend-swatch" style="background:rgba(255,77,94,0.55);"></span>Hiệu quả thấp (x0.5)</span>
      </div>
      <button class="modal-close btn-primary" id="closeChartBtn">ĐÓNG</button>
    </div>
  `;
  document.body.appendChild(overlay);
  overlay.addEventListener('click', (e)=>{ if(e.target===overlay) closeTypeChart(); });
  document.getElementById('closeChartBtn').addEventListener('click', closeTypeChart);
}

function closeTypeChart(){
  const el = document.getElementById('typeChartOverlay');
  if(el) el.remove();
}
