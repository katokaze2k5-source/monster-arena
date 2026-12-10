// Monster Arena — Kho chiêu thức theo hệ + rút ngẫu nhiên bộ chiêu
/* ============ MOVE POOL (mỗi hệ có nhiều chiêu, mỗi chiêu một tác dụng) ============
   Chiêu hệ Thường (normal) mọi quái đều dùng được. minLv = cấp tối thiểu để xuất hiện/học.
   Hiệu ứng thêm cho chiêu đánh: priority (ra đòn trước), hits [min,max] (đánh nhiều lần), crit (tăng tỉ lệ chí mạng),
   drain (hút máu % sát thương), recoil (tự chịu % sát thương, không bao giờ tự hạ gục), secondary (đổi chỉ số, có % xảy ra).
   Chiêu hỗ trợ: buff (tăng chỉ số bản thân), debuff (giảm chỉ số đối thủ), heal (hồi % HP tối đa). */
const MOVE_POOL = {fire:[], grass:[], water:[], electric:[], rock:[], wind:[], normal:[]};
let _moveSeq = 0;
function addDmg(type, name, minLv, power, acc, extra){
  MOVE_POOL[type].push(Object.assign({id:type+'_'+(_moveSeq++), name, type, kind:'damage', minLv, power, acc}, extra||{}));
}
function addSup(type, name, minLv, kind, stats, stages, target, acc){
  MOVE_POOL[type].push({id:type+'_'+(_moveSeq++), name, type, kind, minLv, stats, stat:stats[0], stages, target, acc});
}
function addHeal(type, name, minLv, heal){
  MOVE_POOL[type].push({id:type+'_'+(_moveSeq++), name, type, kind:'heal', minLv, heal, target:'self', acc:100});
}
const sec = (stat, stages, target, chance)=>({secondary:{stat, stages, target, chance}});

// ---- Thường ----
addDmg('normal','Húc Mạnh',1,40,100);
addDmg('normal','Chớp Nhoáng',1,30,100,{priority:1});
addDmg('normal','Đấm Liên Hoàn',1,22,90,{hits:[2,3]});
addDmg('normal','Cú Vồ Hiểm',5,50,95,{crit:0.25});
addDmg('normal','Gặm Nuốt',5,45,100,{drain:0.5});
addDmg('normal','Đập Nặng',5,65,90);
addDmg('normal','Quật Đuôi',9,70,100,sec('def',-1,'enemy',0.3));
addDmg('normal','Hút Hồn',14,75,100,{drain:0.5});
addDmg('normal','Húc Liều Mạng',14,90,95,{recoil:0.25});
addDmg('normal','Siêu Cú Đấm',20,110,80);
addSup('normal','Gầm Thét',1,'debuff',['atk'],1,'enemy',100);
addSup('normal','Nhìn Trừng Trừng',1,'debuff',['def'],1,'enemy',100);
addSup('normal','Tập Trung',1,'buff',['atk'],1,'self',100);
addHeal('normal','Nghỉ Ngơi',5,0.4);
addSup('normal','Khởi Động',9,'buff',['atk','spd'],1,'self',100);
addSup('normal','Lì Lợm',9,'buff',['def'],2,'self',100);
addSup('normal','Dọa Nạt',9,'debuff',['atk','def'],1,'enemy',90);
addHeal('normal','Hồi Phục Toàn Diện',14,0.6);

// ---- Lửa ----
addDmg('fire','Tia Lửa',1,40,100,sec('def',-1,'enemy',0.2));
addDmg('fire','Vuốt Than Hồng',1,45,100,{crit:0.15});
addDmg('fire','Quả Cầu Lửa',5,60,95);
addDmg('fire','Vòng Xoáy Lửa',5,22,90,{hits:[2,3]});
addDmg('fire','Hơi Thở Rồng Lửa',9,75,90,sec('atk',-1,'enemy',0.3));
addDmg('fire','Lao Lửa',9,80,95,{recoil:0.25});
addDmg('fire','Cuồng Diệm Trấn',14,95,75);
addDmg('fire','Siêu Tân Tinh Lửa',20,115,80,sec('def',-1,'enemy',0.3));
addSup('fire','Gầm Lửa Dữ Dội',1,'buff',['atk'],1,'self',100);
addSup('fire','Sương Mù Nóng',5,'debuff',['atk'],1,'enemy',90);
addSup('fire','Bùng Cháy',9,'buff',['atk'],2,'self',100);
addHeal('fire','Hỏa Điểu Hồi Sinh',14,0.5);

// ---- Cỏ ----
addDmg('grass','Dây Leo Quất',1,40,100);
addDmg('grass','Lá Sắc Như Dao',1,45,95,{crit:0.25});
addDmg('grass','Hút Nhựa Sống',5,50,100,{drain:0.5});
addDmg('grass','Gai Độc Cuốn',5,55,95,sec('spd',-1,'enemy',0.3));
addDmg('grass','Bão Hạt Giống',9,24,90,{hits:[2,4]});
addDmg('grass','Rễ Cây Siết',9,70,95,{drain:0.3});
addDmg('grass','Rừng Rậm Nghiền',14,90,80);
addDmg('grass','Tia Mặt Trời',20,110,85,sec('def',-1,'enemy',0.3));
addSup('grass','Vỏ Gai Cứng Cáp',1,'buff',['def'],1,'self',100);
addHeal('grass','Hấp Thụ Ánh Sáng',5,0.4);
addSup('grass','Bào Tử Làm Chậm',5,'debuff',['spd'],2,'enemy',85);
addSup('grass','Phấn Hoa Độc',9,'debuff',['atk','def'],1,'enemy',90);

// ---- Nước ----
addDmg('water','Vẩy Nước',1,40,100);
addDmg('water','Bong Bóng Nước',1,35,100,sec('spd',-1,'enemy',0.3));
addDmg('water','Xoáy Triều',5,60,95);
addDmg('water','Đuôi Nước Quật',5,55,100,{crit:0.15});
addDmg('water','Súng Nước Liên Thanh',9,22,90,{hits:[2,4]});
addDmg('water','Sóng Dội',9,75,95);
addDmg('water','Vòi Rồng',14,90,85,sec('atk',-1,'enemy',0.3));
addDmg('water','Sóng Thần Nghiền',20,110,80);
addSup('water','Dòng Chảy Linh Hoạt',1,'buff',['spd'],1,'self',100);
addSup('water','Hơi Nước Che Mắt',5,'debuff',['atk'],1,'enemy',90);
addHeal('water','Mưa Hồi Phục',9,0.45);
addSup('water','Triều Cuồng',14,'buff',['atk','spd'],1,'self',100);

// ---- Điện ----
addDmg('electric','Chớp Điện',1,30,100,{priority:1});
addDmg('electric','Nanh Sét Giật',1,45,100,sec('spd',-1,'enemy',0.25));
addDmg('electric','Cú Sốc Điện',5,60,95);
addDmg('electric','Chuỗi Tia Sét',9,24,90,{hits:[2,4]});
addDmg('electric','Điện Cực Mạnh',9,75,90,sec('spd',-1,'enemy',0.3));
addDmg('electric','Sét Đánh Thẳng',14,90,85,{crit:0.2});
addDmg('electric','Sấm Sét Quá Tải',20,115,75,{recoil:0.25});
addSup('electric','Sốc Tê Liệt',1,'debuff',['spd'],1,'enemy',90);
addSup('electric','Tích Điện',5,'buff',['atk'],1,'self',100);
addSup('electric','Tăng Áp',9,'buff',['atk','spd'],1,'self',100);
addHeal('electric','Nạp Năng Lượng',9,0.4);

// ---- Đá ----
addDmg('rock','Ném Đá Vụn',1,40,100);
addDmg('rock','Mảnh Đá Sắc',1,45,95,{crit:0.2});
addDmg('rock','Đập Tảng Đá',5,60,95);
addDmg('rock','Mưa Sỏi',5,20,90,{hits:[2,3]});
addDmg('rock','Cú Đấm Địa Chấn',9,70,100,sec('def',-1,'enemy',0.3));
addDmg('rock','Đầu Búa Đá',9,80,90,{recoil:0.25});
addDmg('rock','Lở Đất Vùi Dập',14,95,80);
addDmg('rock','Thiên Thạch Rơi',20,115,75,sec('def',-1,'enemy',0.3));
addSup('rock','Tường Thành Đá',1,'buff',['def'],1,'self',100);
addSup('rock','Bụi Đá Mù Mịt',5,'debuff',['atk'],1,'enemy',90);
addSup('rock','Hóa Cứng',9,'buff',['def'],2,'self',100);
addHeal('rock','Hút Khoáng Chất',9,0.4);

// ---- Gió ----
addDmg('wind','Mổ Gió Nhẹ',1,40,100);
addDmg('wind','Lướt Gió',1,30,100,{priority:1});
addDmg('wind','Lốc Xoáy Cắt',5,55,100,{crit:0.25});
addDmg('wind','Cú Mổ Liên Hoàn',5,20,90,{hits:[2,4]});
addDmg('wind','Lưỡi Dao Gió',9,70,95,{crit:0.25});
addDmg('wind','Gió Hút Sinh Khí',9,65,95,{drain:0.5});
addDmg('wind','Bão Táp Bổ Nhào',14,90,85,{recoil:0.25});
addDmg('wind','Cuồng Phong Hủy Diệt',20,110,80);
addSup('wind','Cuốn Theo Gió Lốc',1,'buff',['spd'],1,'self',100);
addSup('wind','Gió Làm Chậm',5,'debuff',['spd'],1,'enemy',95);
addSup('wind','Vũ Điệu Gió',9,'buff',['atk','spd'],1,'self',100);
addHeal('wind','Bay Lượn Hồi Phục',9,0.4);
addSup('wind','Lốc Xoáy Cản Trở',9,'debuff',['def'],1,'enemy',90);

function getMove(id){
  for(const t in MOVE_POOL){ const m = MOVE_POOL[t].find(x=>x.id===id); if(m) return m; }
  return null;
}

const isSupportMove = m => m.kind==='buff' || m.kind==='debuff' || m.kind==='heal';
const isSelfMove = m => m.kind==='buff' || m.kind==='heal';
const moveStats = m => m.stats || (m.stat ? [m.stat] : []);
const MOVE_SLOTS = 4;
const LEARN_EVERY = 4; // cứ lên 4 cấp được học 1 chiêu

function eligibleMoves(def, level){
  const out = [];
  [...def.types, 'normal'].forEach(t=> MOVE_POOL[t].forEach(m=>{ if(m.minLv <= level) out.push(m); }));
  return out;
}
function weightedPick(list, weightFn){
  const total = list.reduce((s,x)=>s+weightFn(x), 0);
  let r = Math.random()*total;
  for(const x of list){ r -= weightFn(x); if(r<=0) return x; }
  return list[list.length-1];
}
const moveWeight = (def)=> (m)=> (m.type==='normal' ? 1 : 2) * (1 + m.minLv/10);

// 4 chiêu ngẫu nhiên theo hệ của quái (+ hệ Thường), luôn có ít nhất 2 chiêu đánh, ít nhất 1 chiêu cùng hệ
function rollMoveset(def, level){
  const pool = eligibleMoves(def, level);
  const w = moveWeight(def);
  const chosen = [];
  const ownDmg = pool.filter(m=>m.type!=='normal' && m.kind==='damage');
  if(ownDmg.length) chosen.push(weightedPick(ownDmg, w));
  let guard = 0;
  while(chosen.length < MOVE_SLOTS && guard++ < 200){
    const rest = pool.filter(m=>!chosen.includes(m));
    if(!rest.length) break;
    chosen.push(weightedPick(rest, w));
  }
  while(chosen.filter(m=>m.kind==='damage').length < 2){
    const dmgRest = pool.filter(m=>m.kind==='damage' && !chosen.includes(m));
    if(!dmgRest.length) break;
    const idx = chosen.findIndex((m,i)=>i>0 && m.kind!=='damage');
    chosen[idx>0?idx:chosen.length-1] = weightedPick(dmgRest, w);
  }
  return chosen.slice(0, MOVE_SLOTS);
}

// Chiêu có thể học khi lên cấp (không trùng chiêu đang có / đang chờ học)
function pickLearnableMove(fighter){
  const known = fighter.moves.map(m=>m.id);
  (state.pendingLearn||[]).forEach(p=>{ if(p.fighter===fighter) known.push(p.move.id); });
  const pool = eligibleMoves(fighter.def, fighter.level).filter(m=>!known.includes(m.id));
  if(!pool.length) return null;
  return weightedPick(pool, moveWeight(fighter.def));
}
