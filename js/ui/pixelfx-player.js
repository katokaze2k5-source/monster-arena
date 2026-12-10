// Monster Arena — Hiệu ứng chiêu bằng pixelfx (vendor/pixelfx, MIT): pixel art vẽ bằng code, chạy trực tiếp
/* Một canvas phủ sân đấu, mỗi điểm ảnh hiệu ứng = một điểm ảnh sprite quái (cùng tỉ lệ). Mỗi chiêu là một chuỗi bước:
     at    — tại chân mục tiêu (bám hình quái: cháy, điện giật, hoá đá...)      self — tại chân người ra đòn
     melee — đòn cận chiến, căn vào mục tiêu                                    hit  — tia chạm tại ngực mục tiêu
     cast  — phun/bắn từ miệng người ra đòn về phía mục tiêu                   proj — đạn bay từ người ra đòn tới mục tiêu
   d = trễ (giây), len = thời lượng (hiệu ứng một lần được tua nhanh cho vừa), fly = thời gian bay, o = tuỳ chọn pixelfx.
   Nếu module không tải được (vd. mở bằng file://), game dùng hiệu ứng CSS trong move-fx.js. */
import { createFrame, clearFrame, createFx, composite, PAL } from '../../vendor/pixelfx/src/core/index.js';

const WIND = ['#120e2a','#2a2160','#4b3d9a','#7563d0','#9d8cf0','#c4b5fd','#e4dcff','#ffffff'];
const st = (kind, id, x={})=>({kind, id, ...x});
const at = (id, x)=>st('at', id, x), self = (id, x)=>st('self', id, x), melee = (id, x)=>st('melee', id, x);
const hit = (id, x)=>st('hit', id, x), cast = (id, x)=>st('cast', id, x), proj = (id, x)=>st('proj', id, x);
const P = palette=>({palette});

const MOVES = {
  // ---- Thường ----
  'Húc Mạnh':           [hit('impacts/blunt-hit')],
  'Chớp Nhoáng':        [self('status/haste',{len:.6}), hit('impacts/hit-spark',{d:.1})],
  'Đấm Liên Hoàn':      [hit('impacts/hit-spark'), hit('impacts/hit-spark',{d:.15}), hit('impacts/blunt-hit',{d:.3})],
  'Cú Vồ Hiểm':         [melee('melee/claw-swipe',{o:P(PAL.bone)})],
  'Gặm Nuốt':           [hit('impacts/blunt-hit'), melee('shadow/life-steal',{d:.1})],
  'Đập Nặng':           [melee('melee/hammer-smash')],
  'Quật Đuôi':          [melee('melee/spear-sweep',{o:P(PAL.bone)})],
  'Hút Hồn':            [melee('shadow/soul-drain',{len:1.3})],
  'Húc Liều Mạng':      [self('status/haste',{len:.5}), hit('explosions/cartoon-pow',{d:.1})],
  'Siêu Cú Đấm':        [melee('melee/uppercut'), hit('impacts/crit-hit',{d:.25})],
  'Gầm Thét':           [self('status/rage',{len:1}), at('status/cursed',{d:.25,len:1})],
  'Nhìn Trừng Trừng':   [at('shadow/hex-sigil',{len:1.3})],
  'Tập Trung':          [self('arcane/spell-charge',{len:1.1})],
  'Nghỉ Ngơi':          [self('status/sleep',{len:1.2}), self('holy/heal',{d:.4})],
  'Khởi Động':          [self('status/haste',{len:1}), self('status/rage',{len:1})],
  'Lì Lợm':             [self('holy/divine-shield',{len:1.2,o:P(PAL.metal)})],
  'Dọa Nạt':            [self('status/rage',{len:.8}), at('shadow/curse',{d:.2})],
  'Hồi Phục Toàn Diện': [self('holy/resurrection',{len:1.6,o:P(PAL.heal)})],

  // ---- Lửa ----
  'Tia Lửa':            [proj('fire/fireball',{o:{radius:2}}), hit('impacts/hit-spark',{d:.3,o:P(PAL.fire)})],
  'Vuốt Than Hồng':     [melee('melee/claw-swipe',{o:P(PAL.fire)}), at('status/burning',{d:.2,len:.9})],
  'Quả Cầu Lửa':        [proj('fire/fireball'), at('explosions/small-explosion',{d:.3,len:1.3})],
  'Vòng Xoáy Lửa':      [at('fire/fire-tornado',{len:1.3})],
  'Hơi Thở Rồng Lửa':   [cast('fire/fire-breath',{len:1.1}), at('status/burning',{d:.4,len:.9})],
  'Lao Lửa':            [self('status/haste',{len:.5,o:P(PAL.fire)}), melee('melee/thrust',{d:.1,o:P(PAL.fire)}), at('status/burning',{d:.3,len:.8})],
  'Cuồng Diệm Trấn':    [at('fire/flame-pillar',{len:1.5})],
  'Siêu Tân Tinh Lửa':  [at('explosions/big-explosion',{len:1.7})],
  'Gầm Lửa Dữ Dội':     [self('status/rage',{len:1,o:P(PAL.fire)}), self('status/burning',{len:1})],
  'Sương Mù Nóng':      [at('explosions/smoke-bomb',{len:1.4,o:P(PAL.ember)})],
  'Bùng Cháy':          [self('fire/fire-ring',{len:1.4})],
  'Hỏa Điểu Hồi Sinh':  [self('holy/resurrection',{len:1.6,o:P(PAL.fire)})],

  // ---- Cỏ ----
  'Dây Leo Quất':       [melee('nature/vine-whip',{len:1.1})],
  'Lá Sắc Như Dao':     [melee('melee/dagger-flurry',{o:P(PAL.leaf)}), at('nature/leaf-storm',{len:1})],
  'Hút Nhựa Sống':      [melee('shadow/life-steal',{o:P(PAL.leaf)})],
  'Gai Độc Cuốn':       [melee('nature/thorns',{len:1.2,o:P(PAL.poison)}), at('status/poisoned',{d:.3,len:.9})],
  'Bão Hạt Giống':      [at('arcane/star-fall',{len:1.3,o:P(PAL.wood)}), at('nature/leaf-storm',{d:.2,len:.9})],
  'Rễ Cây Siết':        [at('nature/root-snare',{len:1.3})],
  'Rừng Rậm Nghiền':    [melee('nature/thorns',{len:1.2}), at('nature/quake',{d:.2,len:1.2,o:P(PAL.leaf)})],
  'Tia Mặt Trời':       [self('holy/sunburst',{len:1.2}), cast('arcane/arcane-beam',{d:.25,len:1,o:P(PAL.holy)})],
  'Vỏ Gai Cứng Cáp':    [self('holy/divine-shield',{len:1.2,o:P(PAL.leaf)})],
  'Hấp Thụ Ánh Sáng':   [self('holy/blessing',{len:1.2}), self('holy/heal',{d:.2,o:P(PAL.leaf)})],
  'Bào Tử Làm Chậm':    [at('nature/spore-burst',{len:1.4}), at('status/slowed',{d:.3,len:1})],
  'Phấn Hoa Độc':       [at('nature/poison-cloud',{len:1.4})],

  // ---- Nước ----
  'Vẩy Nước':           [at('water/splash',{len:1.1})],
  'Bong Bóng Nước':     [proj('water/water-orb',{fly:.4}), at('water/splash',{d:.4,len:1})],
  'Xoáy Triều':         [at('water/whirlpool',{len:1.2}), at('nature/tornado',{len:1.1,o:P(PAL.water)})],
  'Đuôi Nước Quật':     [melee('melee/spear-sweep',{o:P(PAL.water)}), at('water/splash',{d:.15,len:1})],
  'Súng Nước Liên Thanh': [cast('water/water-jet',{len:1})],
  'Sóng Dội':           [melee('water/wave-crash',{len:1.3})],
  'Vòi Rồng':           [at('water/geyser',{len:1.5})],
  'Sóng Thần Nghiền':   [melee('water/wave-crash',{len:1.4}), at('water/geyser',{d:.3,len:1.3})],
  'Dòng Chảy Linh Hoạt': [self('status/haste',{len:1,o:P(PAL.water)})],
  'Hơi Nước Che Mắt':   [at('explosions/smoke-bomb',{len:1.4,o:P(PAL.ice)})],
  'Mưa Hồi Phục':       [self('holy/heal',{o:P(PAL.water)}), self('arcane/star-fall',{len:1.1,o:P(PAL.water)})],
  'Triều Cuồng':        [self('water/geyser',{len:1.3}), self('status/rage',{d:.2,len:.9,o:P(PAL.water)})],

  // ---- Điện ----
  'Chớp Điện':          [hit('lightning/zap-hit')],
  'Nanh Sét Giật':      [melee('melee/claw-swipe',{o:P(PAL.volt)}), at('lightning/electrified',{d:.2,len:.9})],
  'Cú Sốc Điện':        [hit('lightning/zap-hit'), at('lightning/electrified',{d:.1,len:1})],
  'Chuỗi Tia Sét':      [melee('lightning/chain-lightning',{len:1.2})],
  'Điện Cực Mạnh':      [proj('projectiles/plasma-shot',{o:P(PAL.volt)}), at('explosions/plasma-explosion',{d:.3,len:1.1,o:P(PAL.volt)})],
  'Sét Đánh Thẳng':     [at('lightning/lightning-strike',{len:1.5})],
  'Sấm Sét Quá Tải':    [at('lightning/lightning-strike',{len:1.4}), at('lightning/thunderclap',{d:.4,len:1.2})],
  'Sốc Tê Liệt':        [at('lightning/electrified',{len:.9}), at('status/stunned',{d:.2,len:1})],
  'Tích Điện':          [self('lightning/charge-up',{len:1.3})],
  'Tăng Áp':            [self('lightning/electrified',{len:1}), self('status/haste',{len:1,o:P(PAL.volt)})],
  'Nạp Năng Lượng':     [self('lightning/charge-up',{len:1}), self('holy/heal',{d:.4,o:P(PAL.volt)})],

  // ---- Đá ----
  'Ném Đá Vụn':         [melee('nature/boulder',{len:1.2})],
  'Mảnh Đá Sắc':        [proj('ice/ice-lance',{o:P(PAL.stone)}), hit('impacts/hit-spark',{d:.3,o:P(PAL.stone)})],
  'Đập Tảng Đá':        [melee('nature/boulder',{len:1.2}), at('nature/earth-spike',{d:.2,len:1.3})],
  'Mưa Sỏi':            [at('arcane/star-fall',{len:1.3,o:P(PAL.stone)})],
  'Cú Đấm Địa Chấn':    [at('impacts/ground-slam',{len:1.4})],
  'Đầu Búa Đá':         [melee('melee/hammer-smash',{o:P(PAL.stone)})],
  'Lở Đất Vùi Dập':     [at('nature/quake',{len:1.3}), at('explosions/dirt-explosion',{d:.2,len:1.4})],
  'Thiên Thạch Rơi':    [at('fire/meteor',{len:1.8})],
  'Tường Thành Đá':     [self('holy/divine-shield',{len:1.2,o:P(PAL.stone)})],
  'Bụi Đá Mù Mịt':      [at('explosions/smoke-bomb',{len:1.4,o:P(PAL.dust)})],
  'Hóa Cứng':           [self('status/petrified',{len:1.4})],
  'Hút Khoáng Chất':    [self('ice/ice-crystal',{len:1}), self('holy/heal',{d:.3,o:P(PAL.gold)})],

  // ---- Gió ----
  'Mổ Gió Nhẹ':         [hit('impacts/hit-spark',{o:P(WIND)})],
  'Lướt Gió':           [self('status/haste',{len:.6,o:P(WIND)}), melee('melee/thrust',{d:.1,o:P(WIND)})],
  'Lốc Xoáy Cắt':       [at('nature/tornado',{len:1.1,o:P(WIND)}), melee('melee/spin-slash',{d:.2,o:P(WIND)})],
  'Cú Mổ Liên Hoàn':    [melee('melee/dagger-flurry',{o:P(WIND)})],
  'Lưỡi Dao Gió':       [proj('projectiles/energy-disc',{o:P(WIND)}), melee('melee/sword-slash',{d:.3,o:P(WIND)})],
  'Gió Hút Sinh Khí':   [melee('shadow/soul-drain',{len:1.3,o:P(WIND)})],
  'Bão Táp Bổ Nhào':    [at('impacts/ground-slam',{len:1.3,o:P(WIND)}), at('holy/feather-burst',{d:.1,len:1.2})],
  'Cuồng Phong Hủy Diệt': [at('nature/tornado',{len:1.5}), at('ice/blizzard-vortex',{d:.15,len:1.3,o:P(WIND)})],
  'Cuốn Theo Gió Lốc':  [self('nature/leaf-storm',{len:1.1,o:P(WIND)}), self('status/haste',{len:1,o:P(WIND)})],
  'Gió Làm Chậm':       [cast('ice/frost-breath',{len:1,o:P(WIND)}), at('status/slowed',{d:.3,len:1})],
  'Vũ Điệu Gió':        [self('holy/feather-burst',{len:1.2}), self('status/haste',{len:1,o:P(WIND)})],
  'Bay Lượn Hồi Phục':  [self('holy/feather-burst',{len:1.2}), self('holy/heal',{d:.2,o:P(PAL.heal)})],
  'Lốc Xoáy Cản Trở':   [at('nature/tornado',{len:1.2,o:P(PAL.arcane)}), at('status/slowed',{d:.2,len:1})],
};

/* ---- Tải trước mọi module hiệu ứng dùng tới ---- */
const MODS = {};
const ids = [...new Set(Object.values(MOVES).flat().map(s=>s.id))];
const ready = Promise.all(ids.map(id=>import(`../../vendor/pixelfx/src/fx/${id}.js`).then(m=>{ MODS[id] = m; }).catch(e=>console.warn('pixelfx', id, e))));

/* ---- Vị trí quái trên màn hình (tính lại mỗi khung hình vì giao diện được vẽ lại liên tục) ---- */
function creatureAt(fxId){
  const svg = fxId && document.getElementById(fxId)?.closest('.stage-slot')?.querySelector('svg.creature-svg');
  if(!svg) return null;
  const r = svg.getBoundingClientRect();
  if(!r.width) return null;
  const s = r.width/64, actor = SPRITES[svg.dataset.cr]?.actor;
  const right = !!svg.querySelector(':scope > g[transform]'); // quái phe người chơi được lật, quay mặt sang phải
  const feet = [r.left + 32*s, r.top + 59*s];
  const h = actor ? actor.h : 30, w = actor ? actor.w : 36;
  return {s, actor, right, feet, chest:[feet[0], feet[1] - h*0.45*s], mouth:[feet[0] + (right?1:-1)*w*0.32*s, feet[1] - h*0.62*s]};
}

/* ---- Vòng lặp vẽ: một frame pixelfx phủ vùng sân đấu ---- */
const canvas = document.createElement('canvas');
canvas.className = 'pixelfx-layer';
canvas.style.cssText = 'position:fixed; pointer-events:none; z-index:30; image-rendering:pixelated; display:none;';
document.body.appendChild(canvas);
const ctx = canvas.getContext('2d');
let frame = null, img = null, live = [], raf = 0, last = 0;

function arena(scale){
  const slots = [...document.querySelectorAll('.stage-slot')].map(e=>e.getBoundingClientRect()).filter(r=>r.width);
  if(!slots.length) return null;
  const m = 150, L = Math.max(0, Math.min(...slots.map(r=>r.left)) - m), T = Math.max(0, Math.min(...slots.map(r=>r.top)) - m);
  const R = Math.min(innerWidth, Math.max(...slots.map(r=>r.right)) + m), B = Math.min(innerHeight, Math.max(...slots.map(r=>r.bottom)) + m);
  return {L, T, W:Math.ceil((R-L)/scale), H:Math.ceil((B-T)/scale), s:scale};
}
const toLocal = (p, a)=>[(p[0]-a.L)/a.s, (p[1]-a.T)/a.s];

function stopLoop(){ live = []; canvas.style.display = 'none'; raf = 0; }
function tick(now){
  const dt = Math.min(0.05, (now - last)/1000) * (typeof gameSpeed==='number' ? gameSpeed : 1);
  last = now;
  live = live.filter(e=>!e.dead);
  if(!live.length) return stopLoop();
  const a = arena(live[0].scale);
  if(!a) return stopLoop();
  if(!frame || frame.w !== a.W || frame.h !== a.H){ frame = createFrame(a.W, a.H); img = new ImageData(a.W, a.H); canvas.width = a.W; canvas.height = a.H; }
  Object.assign(canvas.style, {display:'block', left:a.L+'px', top:a.T+'px', width:a.W*a.s+'px', height:a.H*a.s+'px'});
  clearFrame(frame);
  for(const e of live){
    e.clock += dt;
    if(e.clock < e.d) continue;
    if(!e.fx && !e.start()){ e.dead = true; continue; }
    const lt = e.clock - e.d;
    e.fx.update(dt * e.sp);
    const pos = e.place(lt, a);
    e.fx.options.x = pos[0]; e.fx.options.y = pos[1];
    e.fx.draw(frame);
    if(e.arrive && lt >= e.arrive) e.dead = true;            // đạn tới đích: biến mất, hiệu ứng nổ tiếp quản
    else if(!e.arrive && lt >= e.len) e.fx.stop();            // hết thời lượng: mờ dần
    if(e.fx.done()) e.dead = true;
  }
  composite(frame, img.data, null);
  ctx.putImageData(img, 0, 0);
  raf = requestAnimationFrame(tick);
}

// Một bước của chiêu → một hiệu ứng đang chạy
function spawn(step, tgtId, srcId){
  const e = {clock:0, d:step.d||0, sp:1, len:step.len||1.2, fx:null, dead:false};
  e.scale = (creatureAt(tgtId) || creatureAt(srcId) || {s:1.75}).s;
  e.start = ()=>{
    const T = creatureAt(tgtId) || creatureAt(srcId), A = creatureAt(srcId) || T, mod = MODS[step.id];
    if(!T || !mod) return false;
    const meta = mod.meta || {}, D = meta.duration || 1;
    const onSelf = step.kind==='self', who = onSelf ? A : T;
    const dirRight = A===T ? who.right : T.feet[0] >= A.feet[0];       // đòn đánh hướng sang phải?
    let flip = (step.kind==='at' || onSelf) ? !who.right : !dirRight; // hiệu ứng gốc quay sang phải
    let angle = 0;
    if((step.kind==='cast' || step.kind==='proj') && A!==T){ // xoay theo đường từ miệng người ra đòn tới mục tiêu (cả đấu nhiều trên/dưới)
      const dx = T.chest[0]-A.mouth[0], dy = T.chest[1]-A.mouth[1];
      flip = dx < 0;
      angle = Math.atan2(dy, Math.abs(dx)) * (flip ? -1 : 1);
    }
    e.fx = createFx(mod, {...(step.o||{}), actor: who.actor || undefined, flip, angle, seed: 1 + Math.floor(Math.random()*999)});
    if(!meta.loop) e.sp = Math.min(2.2, Math.max(1, D / e.len)); // hiệu ứng một lần: tua nhanh (tối đa 2.2x), phần đuôi bị cắt và mờ dần
    if(step.kind==='proj') e.arrive = step.fly || .3;
    const size = meta.size || [64,64], origin = meta.origin || [size[0]/2, size[1]];
    const ground = origin[1] >= size[1]*0.75, cx = size[0]/2 - origin[0], cy = size[1]/2 - origin[1];
    e.place = (lt, a)=>{
      const T2 = creatureAt(tgtId) || T, A2 = creatureAt(srcId) || A, f = flip ? -1 : 1;
      switch(step.kind){
        case 'self': return toLocal(A2.feet, a);
        case 'at':   return toLocal(T2.feet, a);
        case 'hit':  return toLocal(T2.chest, a);
        case 'cast': return toLocal(A2.mouth, a);
        case 'proj': { const k = Math.min(1, lt/e.arrive), q = k*k*(3-2*k);
          return toLocal([A2.mouth[0] + (T2.chest[0]-A2.mouth[0])*q, A2.mouth[1] + (T2.chest[1]-A2.mouth[1])*q], a); }
        default: { const p = toLocal(ground ? T2.feet : T2.chest, a);   // melee: tâm hiệu ứng rơi vào mục tiêu
          return [p[0] - f*cx, ground ? p[1] : p[1] - cy]; }
      }
    };
    return true;
  };
  return e;
}

/* Gọi từ triggerEffect: phát hiệu ứng pixelfx của chiêu. false nếu chưa có công thức → dùng hiệu ứng CSS. */
function play(tgtId, move, srcId){
  const steps = MOVES[move.name];
  if(!steps || !steps.every(s=>MODS[s.id])) return false;
  steps.forEach(s=>live.push(spawn(s, tgtId, srcId)));
  if(!raf){ last = performance.now(); raf = requestAnimationFrame(tick); }
  return true;
}

ready.then(()=>{ window.PIXELFX = {play, MOVES}; });
