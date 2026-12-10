// Monster Arena — Bắt đầu lượt chơi, tạo vòng đấu (thường/trùm/huấn luyện viên)
function startNewRun(){
  state.round = 1;
  state.gold = 0;
  state.hasExpShare = false;
  state.runMods = {atk:1, def:1, spd:1};
  state.speciesRecord = {};
  state.pendingLearn = [];
  state.afterLearn = null;
  CREATURES.forEach(c=>{ state.speciesRecord[c.id] = { hp:c.hp, atk:c.atk, def:c.def, spd:c.spd }; });
  state.playerTeam = state.pickedIds.map(id=>freshFighter(getCreature(id), START_LEVEL, true));
  beginRoundBattle();
}

const BOSS_EVERY = 5;
const TRAINER_EVERY = 10;
const BOSS_STAT_MULT = 1.15;

function beginRoundBattle(rewardMsg){
  // Roguelike-style: NO automatic full heal between waves — only a small passive rest,
  // fainted monsters STAY fainted until revived by a reward. Stat stages reset each wave.
  state.playerTeam.forEach(f=>{
    if(!f.fainted){
      f.curHP = Math.min(f.stats.hp, f.curHP + Math.round(f.stats.hp*0.1));
    }
    f.stages = {atk:0, def:0, spd:0};
  });

  state.isTrainerWave = (state.round % TRAINER_EVERY === 0);
  state.isBossWave = !state.isTrainerWave && (state.round % BOSS_EVERY === 0);

  // Enemy level: +1 per round (gentle curve), with a bump on special waves
  let enemyLevel = START_LEVEL + (state.round-1);
  if(state.isTrainerWave) enemyLevel += 5;
  else if(state.isBossWave) enemyLevel += 4;

  // Enemy count: Trainer = full team of 3 (like you). Boss = single powerful monster.
  // Normal wave = random: 60% one monster, 30% two, 10% three.
  let enemyCount;
  if(state.isTrainerWave) enemyCount = 3;
  else if(state.isBossWave) enemyCount = 1;
  else {
    const r = Math.random();
    enemyCount = r < 0.10 ? 3 : (r < 0.40 ? 2 : 1);
  }

  const pool = [...CREATURES];
  const enemyIds = [];
  while(enemyIds.length<enemyCount && pool.length){
    const i = Math.floor(Math.random()*pool.length);
    enemyIds.push(pool[i].id);
    pool.splice(i,1);
  }
  state.enemyTeam = enemyIds.map(id=>freshFighter(getCreature(id), enemyLevel, false));
  if(state.isBossWave){
    // Give the lone boss extra punch beyond its level
    const bf = state.enemyTeam[0];
    ['hp','atk','def','spd'].forEach(k=> bf.stats[k] = Math.round(bf.stats[k]*BOSS_STAT_MULT));
    bf.curHP = bf.stats.hp;
  }

  const aliveCount = state.playerTeam.filter(f=>!f.fainted).length;
  state.activeCount = Math.min(enemyCount, Math.max(1, aliveCount));
  state.log = [];
  state.locked = false;
  state.activeTab = 'fight';
  state.forceSwitch = false;
  state.phase = 'battle';
  if(rewardMsg) pushLog(`🎁 ${rewardMsg}`, 'sys');
  if(state.isTrainerWave) pushLog(`👤 HUẤN LUYỆN VIÊN — Vòng ${state.round} (đội hình Lv.${enemyLevel})! 👤`, 'sys');
  else if(state.isBossWave) pushLog(`🔥 VÒNG TRÙM ${state.round} — đối thủ cực mạnh (Lv.${enemyLevel})! 🔥`, 'sys');
  else pushLog(`— Vòng đấu ${state.round} (đối thủ Lv.${enemyLevel}, ${enemyCount} quái — ${enemyCount===1?'Đấu Đơn':(enemyCount===2?'Đấu Đôi':'Đấu Ba')}) —`, 'sys');

  if(state.activeCount === 1){
    state.playerActive = state.playerTeam.findIndex(f=>!f.fainted);
    if(state.playerActive<0) state.playerActive = 0;
    state.enemyActive = 0;
    pushLog(`${state.playerTeam[state.playerActive].def.name} xuất trận!`, 'sys');
    pushLog(`Đối thủ tung ra ${state.enemyTeam[0].def.name}!`, 'sys');
  } else {
    const aliveIdxs = state.playerTeam.map((f,i)=>i).filter(i=>!state.playerTeam[i].fainted);
    state.playerActiveMulti = aliveIdxs.slice(0, state.activeCount);
    state.multiActionQueue = [];
    state.multiActionStep = 0;
    state.multiTargetPending = null;
    pushLog(`Bạn tung ra: ${state.playerActiveMulti.map(i=>state.playerTeam[i].def.name).join(', ')}!`, 'sys');
    pushLog(`Đối thủ tung ra: ${state.enemyTeam.map(f=>f.def.name).join(', ')}!`, 'sys');
  }
  saveGame();
  render();
}

function pushLog(text, cls=''){
  state.log.push({text, cls});
  if(state.log.length>60) state.log.shift();
}
