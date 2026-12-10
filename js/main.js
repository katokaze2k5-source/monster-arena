// Monster Arena — Điểm khởi động game
const speedBtn = document.getElementById('speedBtn');
function updateSpeedBtn(){ speedBtn.textContent = `⏩ x${gameSpeed}`; }
speedBtn.addEventListener('click', ()=>{
  gameSpeed = gameSpeed>=3 ? 1 : gameSpeed+1;
  try{ localStorage.setItem('monsterArena.speed', gameSpeed); }catch(e){}
  updateSpeedBtn();
});
updateSpeedBtn();

// Phím 1–4: chọn chiêu tương ứng (đấu đơn & đấu nhiều)
document.addEventListener('keydown', e=>{
  if(e.ctrlKey || e.metaKey || e.altKey) return;
  const n = parseInt(e.key);
  if(n>=1 && n<=MOVE_SLOTS){
    const btn = document.querySelector(`.move-btn[data-move="${n-1}"]:not([disabled])`);
    if(btn) btn.click();
  }
});

render();
prepareSprites().then(()=>render()); // dựng sprite pixel art xong thì vẽ lại
