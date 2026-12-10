// Monster Arena — Lưu / tải tiến trình bằng localStorage (lưu trên trình duyệt của người chơi)
const SAVE_KEY = 'monsterArena.save.v1';

// Lưu ở đầu mỗi vòng: lúc đó không còn hàng đợi học chiêu / thưởng nên mọi thứ là dữ liệu thuần.
// shortcut: tải lại trang giữa trận sẽ đưa về đầu vòng đó; muốn chặn "chơi lại vòng" thì cần lưu theo từng lượt.
function saveGame(){
  try{
    const json = JSON.stringify(state, (k,v)=>{
      if(k==='def' && v && typeof v==='object') return v.id;       // quái -> id loài
      if(k==='moves' && Array.isArray(v)) return v.map(m=>m.id);   // chiêu -> id chiêu
      if(k.startsWith('_')) return undefined;                       // dữ liệu tạm của màn thắng vòng
      return v;
    });
    localStorage.setItem(SAVE_KEY, json);
  }catch(e){ /* hết dung lượng hoặc chế độ riêng tư: bỏ qua, game vẫn chơi được */ }
}

function loadGame(){
  try{
    const raw = localStorage.getItem(SAVE_KEY);
    if(!raw) return null;
    const s = JSON.parse(raw);
    if(!s || !Array.isArray(s.playerTeam) || !Array.isArray(s.enemyTeam) || !s.playerTeam.length) return null;
    const revive = f=>{
      f.def = getCreature(f.def);
      f.moves = (f.moves||[]).map(getMove).filter(Boolean);
      return f.def && f.moves.length;
    };
    if(![...s.playerTeam, ...s.enemyTeam].every(revive)) return null; // dữ liệu hỏng / phiên bản cũ
    return Object.assign(initialState(), s, {phase:'battle', locked:false, pendingLearn:[], afterLearn:null});
  }catch(e){ return null; }
}

function clearSave(){ try{ localStorage.removeItem(SAVE_KEY); }catch(e){} }
function hasSave(){ try{ return !!localStorage.getItem(SAVE_KEY); }catch(e){ return false; } }
