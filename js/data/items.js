// Monster Arena — Phần thưởng, cửa hàng, vàng
/* ============ REWARD SYSTEM (PokéRogue-style) ============ */
const EXP_SHARE_ITEM = {
  id:'expshare', name:'EXP Share', icon:'🔗',
  desc:'Vật phẩm truyền: tổng EXP kiếm được +15%. Quái hạ gục đối thủ giữ 65% EXP gốc, 50% EXP gốc còn lại chia đều cho đồng đội còn sống. (Chỉ nhận HOẶC mua 1 lần)',
  rare:true, oneTime:true,
  apply(){ state.hasExpShare = true; return 'Đã nhận EXP Share — kinh nghiệm giờ được chia sẻ cho cả đội!'; }
};

const REWARD_POOL = [
  { id:'heal50', name:'Thuốc Hồi Phục', icon:'💊', desc:'Hồi 50% HP tối đa cho toàn đội (còn sống)',
    apply(){ state.playerTeam.forEach(f=>{ if(!f.fainted) f.curHP = Math.min(f.stats.hp, f.curHP + Math.round(f.stats.hp*0.5)); }); return 'Toàn đội được hồi 50% HP!'; } },
  { id:'revive', name:'Hồi Sinh', icon:'✨', desc:'Hồi sinh 1 quái đã ngất với 50% HP', requiresFainted:true,
    apply(){ const f = state.playerTeam.find(x=>x.fainted); if(!f) return ''; f.fainted=false; f.curHP=Math.round(f.stats.hp*0.5); return `${f.def.name} đã được hồi sinh!`; } },
  { id:'atkboost', name:'Đá Tăng Công', icon:'⚔️', desc:'+10% Tấn công vĩnh viễn cho cả đội',
    apply(){ state.runMods.atk = Math.round(state.runMods.atk*1.1*100)/100; return 'Sức tấn công của cả đội tăng vĩnh viễn!'; } },
  { id:'defboost', name:'Giáp Tăng Thủ', icon:'🛡️', desc:'+10% Phòng thủ vĩnh viễn cho cả đội',
    apply(){ state.runMods.def = Math.round(state.runMods.def*1.1*100)/100; return 'Khả năng phòng thủ của cả đội tăng vĩnh viễn!'; } },
  { id:'spdboost', name:'Ủng Tăng Tốc', icon:'👢', desc:'+10% Tốc độ vĩnh viễn cho cả đội',
    apply(){ state.runMods.spd = Math.round(state.runMods.spd*1.1*100)/100; return 'Tốc độ của cả đội tăng vĩnh viễn!'; } },
  { id:'expcandy', name:'Kẹo Kinh Nghiệm', icon:'🍬', desc:'Toàn đội (còn sống) nhận thêm EXP',
    apply(){
      const msgs=[];
      state.playerTeam.forEach(f=>{
        if(!f.fainted){ const lv = gainExp(f, 60); if(lv.length) msgs.push(`${f.def.name} lên cấp ${lv[lv.length-1]}!`); }
      });
      return msgs.length? msgs.join(' ') : 'Cả đội nhận thêm kinh nghiệm!';
    } },
  { id:'fullrestore', name:'Thần Dược', icon:'🌟', desc:'Hồi đầy HP & hồi sinh TOÀN BỘ đội hình', rare:true,
    apply(){ state.playerTeam.forEach(f=>{ f.fainted=false; f.curHP=f.stats.hp; }); return 'Toàn đội được hồi phục hoàn toàn!'; } },
  EXP_SHARE_ITEM,
];

function pickRewards(){
  let pool = REWARD_POOL.filter(r=> !r.requiresFainted || state.playerTeam.some(f=>f.fainted));
  pool = pool.filter(r=> !(r.id==='expshare') || !state.hasExpShare);
  pool = pool.filter(r=> !r.rare || Math.random()<0.25);
  const shuffled = [...pool].sort(()=>Math.random()-0.5);
  return shuffled.slice(0,3);
}

/* ============ SHOP SYSTEM (random items for sale, currency-based) ============ */
const SHOP_POOL = [
  { id:'shop_heal30', name:'Thuốc Hồi Nhỏ', icon:'💉', cost:15, desc:'Hồi 30% HP tối đa cho toàn đội còn sống',
    apply(){ state.playerTeam.forEach(f=>{ if(!f.fainted) f.curHP = Math.min(f.stats.hp, f.curHP + Math.round(f.stats.hp*0.3)); }); return 'Toàn đội được hồi 30% HP!'; } },
  { id:'shop_revive', name:'Bình Hồi Sinh', icon:'⚗️', cost:40, desc:'Hồi sinh 1 quái đã ngất (40% HP)', requiresFainted:true,
    apply(){ const f = state.playerTeam.find(x=>x.fainted); if(!f) return ''; f.fainted=false; f.curHP=Math.round(f.stats.hp*0.4); return `${f.def.name} đã được hồi sinh!`; } },
  { id:'shop_atk5', name:'Mảnh Đá Công', icon:'🗡️', cost:25, desc:'+5% Tấn công vĩnh viễn cho cả đội',
    apply(){ state.runMods.atk = Math.round(state.runMods.atk*1.05*100)/100; return 'Sức tấn công của cả đội tăng!'; } },
  { id:'shop_def5', name:'Mảnh Giáp Thủ', icon:'🔰', cost:25, desc:'+5% Phòng thủ vĩnh viễn cho cả đội',
    apply(){ state.runMods.def = Math.round(state.runMods.def*1.05*100)/100; return 'Khả năng phòng thủ của cả đội tăng!'; } },
  { id:'shop_spd5', name:'Mảnh Ủng Tốc', icon:'🥾', cost:25, desc:'+5% Tốc độ vĩnh viễn cho cả đội',
    apply(){ state.runMods.spd = Math.round(state.runMods.spd*1.05*100)/100; return 'Tốc độ của cả đội tăng!'; } },
  { id:'shop_expcandy_small', name:'Kẹo EXP Nhỏ', icon:'🍡', cost:20, desc:'Toàn đội còn sống nhận thêm 30 EXP',
    apply(){
      const msgs=[];
      state.playerTeam.forEach(f=>{ if(!f.fainted){ const lv=gainExp(f,30); if(lv.length) msgs.push(`${f.def.name} lên cấp ${lv[lv.length-1]}!`); } });
      return msgs.length? msgs.join(' ') : 'Cả đội nhận thêm kinh nghiệm!';
    } },
  { ...EXP_SHARE_ITEM, cost:60 },
];

function pickShopItems(){
  let pool = SHOP_POOL.filter(r=> !r.requiresFainted || state.playerTeam.some(f=>f.fainted));
  pool = pool.filter(r=> !(r.id==='expshare') || !state.hasExpShare);
  const shuffled = [...pool].sort(()=>Math.random()-0.5);
  return shuffled.slice(0,4);
}

function goldForRound(){
  let base = 15 + state.round*4;
  if(state.isTrainerWave) base = Math.round(base*2);
  else if(state.isBossWave) base = Math.round(base*1.5);
  return base;
}
