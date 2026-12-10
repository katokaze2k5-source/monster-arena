// Monster Arena — Level/EXP, IV, kỷ lục loài, tính chỉ số
/* ============ LEVEL / EXP SYSTEM ============ */
const START_LEVEL = 5;
const MAX_TEAM_SIZE = 6;

function levelScale(base, level){ return base * (1 + (level-1)*0.07); }

/* ============ SPECIES STAT RECORD (radar / "spider-web" growth system) ============
   Each species starts at its average/base stats. Wild individuals roll random IVs
   (0.85x–1.15x per stat). Catching a monster whose rolled stat beats the species'
   current record permanently raises that species' record for everyone, forever
   (for the rest of the run) — including monsters you already own. */
const IV_MIN = 0.85, IV_MAX = 1.15;
function rollIVs(){
  const r = ()=> Math.round((IV_MIN + Math.random()*(IV_MAX-IV_MIN)) * 100) / 100;
  return { hp:r(), atk:r(), def:r(), spd:r() };
}
function neutralIVs(){ return { hp:1, atk:1, def:1, spd:1 }; }

function speciesBase(defId){
  if(state.speciesRecord && state.speciesRecord[defId]) return state.speciesRecord[defId];
  const c = getCreature(defId);
  return { hp:c.hp, atk:c.atk, def:c.def, spd:c.spd };
}

// Kỷ lục loài chỉ áp dụng cho quái phe người chơi — quái hoang/địch luôn dùng chỉ số gốc.
function computeStats(def, level, ivs, isPlayer){
  ivs = ivs || neutralIVs();
  const base = isPlayer ? speciesBase(def.id) : getCreature(def.id);
  return {
    hp:  Math.round(levelScale(base.hp, level) * 1.15 * ivs.hp),
    atk: Math.round(levelScale(base.atk, level) * ivs.atk),
    def: Math.round(levelScale(base.def, level) * ivs.def),
    spd: Math.round(levelScale(base.spd, level) * ivs.spd),
  };
}

// Compares a caught individual's rolled stats against its species' recorded stats;
// any stat that's higher permanently raises the species record and is "absorbed"
// (so it isn't double-counted on recompute), then refreshes every owned monster of
// that species (preserving level/exp, adding the HP delta like a level-up).
function applySpeciesUpgrade(fighter){
  const id = fighter.def.id;
  if(!state.speciesRecord[id]) state.speciesRecord[id] = speciesBase(id);
  const rec = state.speciesRecord[id];
  const ivs = fighter.ivs || neutralIVs();
  const upgraded = [];
  ['hp','atk','def','spd'].forEach(stat=>{
    const candidate = Math.round(rec[stat] * ivs[stat]);
    if(candidate > rec[stat]){
      rec[stat] = candidate;
      ivs[stat] = 1; // absorbed into the new species baseline, avoid double-counting
      upgraded.push(stat);
    }
  });
  if(upgraded.length){
    state.playerTeam.forEach(f=>{
      if(f.def.id===id){
        const oldMaxHP = f.stats.hp;
        f.stats = computeStats(f.def, f.level, f.ivs, true);
        f.curHP = Math.min(f.stats.hp, Math.max(1, f.curHP + (f.stats.hp - oldMaxHP)));
      }
    });
  }
  return upgraded;
}

function expForLevel(level){ return level * 30; }

// Adds exp to a fighter, handles (possibly multiple) level-ups, returns array of new levels reached
function gainExp(fighter, amount){
  const levelsGained = [];
  fighter.exp += amount;
  while(fighter.exp >= fighter.expNext){
    fighter.exp -= fighter.expNext;
    fighter.level += 1;
    if(fighter.isPlayer){
      fighter.learnProgress = (fighter.learnProgress||0) + 1;
      if(fighter.learnProgress >= LEARN_EVERY){ fighter.learnProgress = 0; queueLearn(fighter); }
    }
    const oldMaxHP = fighter.stats.hp;
    fighter.stats = computeStats(fighter.def, fighter.level, fighter.ivs, fighter.isPlayer);
    const hpGain = fighter.stats.hp - oldMaxHP;
    fighter.curHP = Math.min(fighter.stats.hp, fighter.curHP + hpGain);
    fighter.expNext = expForLevel(fighter.level);
    levelsGained.push(fighter.level);
  }
  return levelsGained;
}
