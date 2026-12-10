// Monster Arena — Trạng thái game (state), tạo quái chiến đấu, hệ số chỉ số
/* ============ STATE ============ */
function initialState(){ return {
  phase:'select', // select -> battle -> roundclear -> end
  pickedIds:[],
  round:1,
  gold:0,
  hasExpShare:false,
  runMods:{atk:1, def:1, spd:1}, // permanent run-wide multipliers from reward pickups (player only)
  speciesRecord:{}, // per-species stat "record" (radar-chart baseline), raised permanently by strong catches
  pendingLearn:[], // [{fighter, move}] chiêu mới đang chờ người chơi quyết định học
  afterLearn:null,
  playerTeam:[], // {def, level, exp, expNext, stats, curHP, fainted, stages, isPlayer, ivs}
  enemyTeam:[],
  playerActive:0,
  enemyActive:0,
  activeCount:1, // 1 = single battle, 2 = double, 3 = triple
  playerActiveMulti:[], // used when activeCount > 1
  multiActionQueue:[],
  multiActionStep:0,
  multiTargetPending:null,
  log:[],
  locked:false,
  activeTab:'fight',
  forceSwitch:false,
  isBossWave:false,
  isTrainerWave:false,
  result:null, // 'win'|'lose'
}; }
let state = initialState();

// Tốc độ hoạt ảnh lượt đấu (x1 / x2 / x3), nhớ giữa các lần chơi
let gameSpeed = 1;
try{ gameSpeed = Number(localStorage.getItem('monsterArena.speed')) || 1; }catch(e){}
function wait(fn, ms){ return setTimeout(fn, ms / gameSpeed); }

function freshFighter(def, level, isPlayer, ivs){
  // Starters begin exactly average (neutral IVs). Wild/trainer monsters roll individual variance.
  ivs = ivs || (isPlayer ? neutralIVs() : rollIVs());
  const stats = computeStats(def, level, ivs, isPlayer);
  return {
    def, level, exp:0, expNext:expForLevel(level),
    stats, curHP: stats.hp, fainted:false, isPlayer:!!isPlayer, ivs,
    moves: rollMoveset(def, level), learnProgress:0,
    stages:{atk:0, def:0, spd:0}
  };
}

// Pokemon-style stat stage multiplier table, clamped to [-3, +3]
const STAGE_MULT = { '-3':0.4, '-2':0.55, '-1':0.75, '0':1, '1':1.35, '2':1.75, '3':2.2 };
function statMultiplier(stage){
  const clamped = Math.max(-3, Math.min(3, stage||0));
  return STAGE_MULT[String(clamped)];
}
function clampStage(x){ return Math.max(-3, Math.min(3, x)); }
function effSpd(fighter){
  const runMod = fighter.isPlayer ? state.runMods.spd : 1;
  return fighter.stats.spd * statMultiplier(fighter.stages.spd) * runMod;
}

const STAT_LABEL = {atk:'Công', def:'Thủ', spd:'Tốc'};

function hpClass(cur,max){
  const pct = cur/max;
  if(pct<=0.25) return 'low';
  if(pct<=0.55) return 'mid';
  return 'on';
}
