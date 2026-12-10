// Monster Arena — Hệ (type), màu, nhãn và bảng khắc hệ
/* ============ DATA ============ */
const TYPE_ORDER = ['fire','grass','water','electric','rock','wind'];
const TYPE_COLOR = {
  fire:'var(--t-fire)', grass:'var(--t-grass)', water:'var(--t-water)',
  electric:'var(--t-electric)', rock:'var(--t-rock)', wind:'var(--t-wind)',
  normal:'#c8c4e6'
};
const TYPE_LABEL = {
  fire:'Lửa', grass:'Cỏ', water:'Nước', electric:'Điện', rock:'Đá', wind:'Gió', normal:'Thường'
};


/* Full type-effectiveness matrix: TYPE_CHART[attackType][defendType] = multiplier
   Each type has exactly 2 types it's strong against (x2), 2 it's weak against (x0.5),
   and 2 it's neutral against (x1, including itself). Not cyclic — designed by hand.
   For creatures with 2 types, effectiveness against EACH type is multiplied together
   (e.g. a Fire move vs a Grass/Rock creature = x2 * x0.5 = x1). */
const TYPE_CHART = {
  fire:     { fire:1,   grass:2,   water:0.5, electric:1,   rock:0.5, wind:2   },
  grass:    { fire:0.5, grass:1,   water:2,   electric:1,   rock:2,   wind:0.5 },
  water:    { fire:2,   grass:0.5, water:1,   electric:0.5, rock:2,   wind:1   },
  electric: { fire:1,   grass:0.5, water:2,   electric:1,   rock:0.5, wind:2   },
  rock:     { fire:2,   grass:0.5, water:1,   electric:2,   rock:1,   wind:0.5 },
  wind:     { fire:0.5, grass:2,   water:1,   electric:0.5, rock:2,   wind:1   },
};

// atkType: single move type ('normal' or a TYPE_ORDER type)
// defTypes: array of 1 or 2 types belonging to the defending creature
function typeMultiplier(atkType, defTypes){
  if(typeof defTypes === 'string') defTypes = [defTypes];
  if(atkType==='normal') return 1;
  let mult = 1;
  defTypes.forEach(dt=>{
    if(TYPE_CHART[atkType] && (dt in TYPE_CHART[atkType])){
      mult *= TYPE_CHART[atkType][dt];
    }
  });
  return mult;
}

// Offensive quick-reference (used on cards): which types does a SINGLE type beat/lose to
function strongWeakAgainst(type){
  const row = TYPE_CHART[type];
  const strong = [], weak = [];
  TYPE_ORDER.forEach(t=>{
    if(t===type) return;
    if(row[t]===2) strong.push(t);
    if(row[t]===0.5) weak.push(t);
  });
  return {strong, weak};
}

// Defensive profile for a creature's type combo (1 or 2 types): what hurts it more/less
function defensiveProfile(types){
  if(typeof types === 'string') types = [types];
  const weak = [], resist = [];
  TYPE_ORDER.forEach(atk=>{
    const mult = typeMultiplier(atk, types);
    if(mult>1) weak.push({type:atk, mult});
    else if(mult<1) resist.push({type:atk, mult});
  });
  return {weak, resist};
}
