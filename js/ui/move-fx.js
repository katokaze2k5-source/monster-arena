// Monster Arena — Hiệu ứng riêng cho từng chiêu, thiết kế theo tên chiêu
/* Mỗi chiêu là một "công thức" ghép từ các mảnh: hạt (hình s-* × chuyển động m-*), đạn bay từ phía người ra đòn,
   tia, cột, sóng, nanh, vuốt, thiên thạch, lốc xoáy, mắt trừng, khiên... Màu theo hệ. CSS ở phần "Hiệu ứng riêng từng chiêu". */

const FXC = { // bảng màu
  fire:['#ff8a3d','#e2362a'], ember:['#ffd166','#ff6b4a'], grass:['#4ade80','#167a45'], leaf:['#c2f7a8','#4ade80'],
  water:['#38bdf8','#1663a8'], foam:['#c4f0ff','#38bdf8'], elec:['#fff6b8','#fbbf24'], rock:['#a8a29e','#5b5550'],
  wind:['#f4f0ff','#c4b5fd'], white:['#ffffff','#c8c4e8'], buff:['#2de2c2','#0f9e86'], debuff:['#ff3d81','#a3164f'],
  heal:['#b9f7a8','#4ade80'], soul:['#d8b4fe','#7c3aed'], poison:['#c084fc','#6b21a8'], sun:['#fff3b0','#ffb347'],
  crystal:['#bff0ff','#5aa6d6'], earth:['#c8a27a','#6b4a2e'],
};
const FXDIR = {l:[-1,0], r:[1,0], u:[0,-1], d:[0,1]};

function fxKit(from){
  const [dx, dy] = FXDIR[from] || FXDIR.l;
  const L = dy ? 150 : 230; // khoảng cách tới người ra đòn: đấu nhiều (trên/dưới) gần hơn đấu đơn (trái/phải)
  const kit = { shake:false, dur:1000, style:`--sx:${dx*L}px;--sy:${dy*L}px;--ang:${Math.round(Math.atan2(dy,dx)*180/Math.PI)}deg;` };
  const T = t=>`animation-delay:${t.toFixed(2)}s;`;
  const C = ([c,c2])=>`--c:${c};--c2:${c2};`;
  const S = (cls, st, inner='')=>`<span class="mf ${cls}" style="${st}">${inner}</span>`;
  const N = (n, fn)=>Array.from({length:n}, (_,k)=>fn(k)).join('');
  const R = rnd;
  const svg = paths=>`<svg class="mf-svg" viewBox="0 0 100 100" preserveAspectRatio="none">${paths}</svg>`;
  return Object.assign(kit, {
    // --- hạt ---
    burst:(n, sh, c, t=0, d=[30,58])=>N(n, k=>S(`${sh} m-burst`, `${C(c)}--a:${k*360/n+R(-10,10)}deg;--d:${R(...d)}px;${T(t+R(0,.06))}`)),
    implode:(n, sh, c, t=0)=>N(n, k=>S(`${sh} m-implode`, `${C(c)}--a:${k*360/n}deg;--d:${R(50,75)}px;${T(t+R(0,.15))}`)),
    rain:(n, sh, c, t=0, spread=55)=>N(n, k=>S(`${sh} m-rain`, `${C(c)}--x:${R(-spread,spread)}px;--r:${R(-40,40)}deg;--du:${R(.4,.55).toFixed(2)}s;${T(t+k*0.05+R(0,.05))}`)),
    rise:(n, sh, c, t=0, h=[50,90])=>N(n, k=>S(`${sh} m-rise`, `${C(c)}--x:${R(-38,38)}px;--h:${R(...h)}px;--du:${R(.55,.8).toFixed(2)}s;${T(t+R(0,.3))}`)),
    vortex:(n, sh, c, t=0)=>N(n, k=>S(`${sh} m-vortex`, `${C(c)}--a:${k*360/n}deg;--r:${R(55,75)}px;--du:.75s;${T(t+k*0.02)}`)),
    orbit:(n, sh, c, t=0)=>N(n, k=>S(`${sh} m-orbit`, `${C(c)}--a:${k*360/n}deg;--r:${R(36,50)}px;--du:.85s;${T(t)}`)),
    proj:(n, sh, c, t=0, gap=.08, s=1)=>N(n, k=>S(`${sh} m-proj`, `${C(c)}--s:${s};--ox:${n>1?R(-14,14):0}px;--oy:${n>1?R(-14,14):0}px;--du:.34s;${T(t+k*gap)}`)),
    siphon:(n, sh, c, t=0)=>N(n, k=>S(`${sh} m-siphon`, `${C(c)}--ox:${R(-20,20)}px;--oy:${R(-20,20)}px;--du:.5s;${T(t+k*0.05)}`)),
    floaty:(n, sh, c, t=0)=>N(n, k=>S(`${sh} m-float`, `${C(c)}--x:${R(-45,45)}px;--y:${R(-30,30)}px;--du:${R(.7,1).toFixed(2)}s;${T(t+R(0,.35))}`)),
    pops:(n, sh, c, t=0, gap=.12)=>N(n, k=>S(`${sh} m-pop`, `${C(c)}--x:${R(-30,30)}px;--y:${R(-30,25)}px;--s:${R(1.2,1.8).toFixed(2)};--du:.4s;${T(t+k*gap)}`)),
    // --- mảnh lớn ---
    orb:(c, t=0, s=1.5)=>S('orb', `${C(c)}--s:${s};--du:.55s;${T(t)}`),
    ring:(c, t=0, n=1, cls='')=>N(n, k=>S(`ring ${cls}`, `${C(c)}--du:.6s;${T(t+k*0.12)}`)),
    slash:(c, rots, t=0)=>rots.map((r,k)=>S('slashx', `${C(c)}--rot:${r}deg;${T(t+k*0.1)}`)).join(''),
    claw:(c, t=0)=>N(3, k=>S('streak', `${C(c)}--y:${(k-1)*14}px;--r:-38deg;${T(t+k*0.05)}`)),
    fang:(c, t=0)=>S('jaw up', `${C(c)}${T(t)}`) + S('jaw dn', `${C(c)}${T(t)}`),
    star:(c, t=0, s=1.2)=>S('star', `${C(c)}--s:${s};${T(t)}`),
    fists:(n, c, t=0)=>N(n, k=>S('star', `${C(c)}--s:${R(.7,.95).toFixed(2)};--x:${R(-26,26)}px;--y:${R(-24,20)}px;${T(t+k*0.14)}`)),
    beamV:(c, t=0, w=30)=>S('beamv', `${C(c)}--w:${w}px;--du:.7s;${T(t)}`),
    beamH:(c, t=0, w=22)=>S('beamh', `${C(c)}--w:${w}px;--du:.75s;${T(t)}`),
    pillar:(c, t=0, w=46)=>S('pillar', `${C(c)}--w:${w}px;${T(t)}`),
    wave:(c, t=0)=>S('wave', `${C(c)}${T(t)}`),
    tornado:(c, t=0, size=1)=>N(5, k=>S('twist', `${C(c)}--w:${Math.round((34+k*14)*size)}px;--y:${Math.round((28-k*17)*size)}px;${T(t+k*0.04)}`)),
    meteor:(c, t=0)=>S('trail', `${C(FXC.fire)}${T(t)}`) + S('meteor', `${C(c)}${T(t)}`),
    boulders:(n, c, t=0)=>N(n, k=>S('boulder', `${C(c)}left:${50+(k-(n-1)/2)*20}%;--s:${R(.9,1.5).toFixed(2)};${T(t+k*0.1)}`)),
    mist:(c, t=0, n=5)=>N(n, k=>S('mist', `${C(c)}--x:${R(-35,35)}px;--y:${R(-25,25)}px;${T(t+k*0.07)}`)),
    sound:(c, t=0)=>N(3, k=>S('arc', `${C(c)}--w:${50+k*22}px;${T(t+k*0.12)}`)),
    eyes:(c, t=0)=>S('eye', `${C(c)}--x:-15px;${T(t)}`) + S('eye', `${C(c)}--x:15px;${T(t)}`),
    shield:(c, t=0)=>S('shield', `${C(c)}${T(t)}`),
    aura:(c, t=0)=>S('aura', `${C(c)}${T(t)}`),
    flash:(c, t=0)=>S('flash', `${C(c)}${T(t)}`),
    speed:(c, t=0)=>N(6, k=>S('line', `${C(c)}top:${R(25,85)}%;--y:0px;${T(t+R(0,.12))}`)),
    wings:(c, t=0)=>S('wing', `${C(c)}${T(t)}`) + S('wing r', `${C(c)}${T(t)}`),
    sun:(c, t=0)=>S('sun', `${C(c)}${T(t)}`),
    arrows:(up, c, t=0)=>N(3, k=>S(`s-arrow ${up?'m-float':'dn m-sink'}`, `${C(c)}left:${[36,50,64][k]}%;top:${up?66:30}%;--x:0px;--y:0px;--du:.75s;${T(t+k*0.1)}`)),
    plus:(c, t=0, n=6)=>N(n, k=>S('s-plus m-float', `${C(c)}--x:${R(-35,35)}px;--y:${R(0,30)}px;--du:.85s;${T(t+R(0,.35))}`)),
    zzz:(c, t=0)=>N(3, k=>S('s-z m-float', `${C(c)}--x:${10+k*8}px;--y:${-10-k*10}px;--du:.9s;${T(t+k*0.18)}`, 'z')),
    // --- đường SVG: sét, dây leo/rễ, vết nứt ---
    bolts:(n, t=0)=>svg(N(n, k=>`<path class="zap" d="${boltPath()}" style="${T(t+k*0.08)}"/>`)),
    chain:(t=0)=>{ let x=-10, d=`M${x} ${R(40,60).toFixed(1)}`; while(x<110){ x+=R(8,14); d+=` L${x.toFixed(1)} ${R(30,70).toFixed(1)}`; }
      const d2 = d.replace(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g, (m,a,b)=>`${a} ${(+b+R(-8,8)).toFixed(1)}`);
      return svg(`<path class="zap" d="${d}" style="${T(t)}"/><path class="zap" d="${d2}" style="${T(t+.1)}"/>`); },
    vines:(c, t=0, n=3, ground=false)=>svg(N(n, k=>{
      const x0 = ground ? 30+k*40/Math.max(1,n-1) : (k%2?110:-10), y0 = ground ? 100 : 25+k*22;
      const d = ground ? `M${x0} ${y0} C ${x0+R(-25,25)} 70, ${x0+R(-25,25)} 45, ${50+R(-12,12)} ${R(25,45)}`
                       : `M${x0} ${y0} C 30 ${y0-30}, 70 ${y0+40}, ${k%2?20:80} ${y0+R(-10,10)}`;
      return `<path class="draw" d="${d}" style="--c:${c[0]};--c2:${c[1]};--sw:${ground?6:4};${T(t+k*0.08)}"/>`; })),
    crack:(t=0)=>svg(N(4, k=>{ let x=50, y=92, d='M50 92'; for(let s=0;s<4;s++){ x+=(k<2?-1:1)*R(5,11); y+=R(-6,3); d+=` L${x.toFixed(1)} ${y.toFixed(1)}`; }
      return `<path class="draw" d="${d}" style="--c:#ffd166;--c2:#ff6b4a;--sw:3;--du:.6s;${T(t)}"/>`; })),
  });
}

/* Công thức từng chiêu: f = bộ mảnh ở trên. f.shake = rung sân, f.dur = thời lượng (ms) */
const MOVE_FX = {
  // ---- Thường ----
  'Húc Mạnh':           f=>f.speed(FXC.white) + f.star(FXC.white,.18,1.3) + f.ring(FXC.white,.2) + f.burst(8,'s-sq',FXC.white,.2),
  'Chớp Nhoáng':        f=>f.speed(FXC.white) + f.flash(FXC.white,.1) + f.burst(10,'s-spark',FXC.white,.12,[35,65]),
  'Đấm Liên Hoàn':      f=>f.fists(3,FXC.white,.05) + f.burst(6,'s-sq',FXC.white,.2),
  'Cú Vồ Hiểm':         f=>f.claw(FXC.white,.05) + f.star(FXC.white,.25,.8) + f.burst(6,'s-spark',FXC.debuff,.25),
  'Gặm Nuốt':           f=>f.fang(FXC.white,0) + f.siphon(8,'s-dot',['#ff8fab','#e11d48'],.35),
  'Đập Nặng':           f=>(f.shake=true, f.star(FXC.white,.1,1.6) + f.ring(FXC.white,.15,2,'flat') + f.burst(10,'s-pebble',FXC.rock,.15)),
  'Quật Đuôi':          f=>f.slash(FXC.white,[200,170]) + f.burst(6,'s-sq',FXC.white,.2),
  'Hút Hồn':            f=>f.vortex(10,'s-spore',FXC.soul) + f.eyes(FXC.soul) + f.siphon(10,'s-spore',FXC.soul,.4),
  'Húc Liều Mạng':      f=>(f.shake=true, f.speed(FXC.debuff) + f.star(FXC.white,.15,1.5) + f.burst(14,'s-sq',['#fff','#ff3d81'],.15,[40,70])),
  'Siêu Cú Đấm':        f=>(f.shake=true, f.flash(FXC.white,.05) + f.star(FXC.sun,.12,1.8) + f.ring(FXC.white,.15,2) + f.burst(12,'s-spark',FXC.sun,.15,[45,75])),
  'Gầm Thét':           f=>f.sound(FXC.white) + f.sound(FXC.debuff,.2) + f.arrows(false,FXC.debuff,.3),
  'Nhìn Trừng Trừng':   f=>f.eyes(FXC.debuff) + f.arrows(false,FXC.debuff,.35),
  'Tập Trung':          f=>f.implode(10,'s-star',FXC.white) + f.ring(FXC.buff,.3,1,'in') + f.arrows(true,FXC.buff,.4),
  'Nghỉ Ngơi':          f=>f.zzz(FXC.white) + f.plus(FXC.heal,.3,5),
  'Khởi Động':          f=>f.aura(FXC.buff) + f.orbit(8,'s-sq',FXC.buff) + f.arrows(true,FXC.buff,.25),
  'Lì Lợm':             f=>f.shield(FXC.buff) + f.ring(FXC.buff,.3,1,'flat') + f.arrows(true,FXC.buff,.35),
  'Dọa Nạt':            f=>f.eyes(FXC.debuff) + f.sound(FXC.debuff,.15) + f.arrows(false,FXC.debuff,.35),
  'Hồi Phục Toàn Diện': f=>f.beamV(FXC.heal,0,44) + f.plus(FXC.heal,.2,8) + f.rise(8,'s-star',FXC.heal,.15),

  // ---- Lửa ----
  'Tia Lửa':            f=>f.proj(3,'s-dot',FXC.ember,0,.07) + f.burst(10,'s-spark',FXC.ember,.32),
  'Vuốt Than Hồng':     f=>f.claw(FXC.fire,.05) + f.burst(10,'s-sq',FXC.ember,.2) + f.rise(5,'s-flame',FXC.fire,.2,[30,50]),
  'Quả Cầu Lửa':        f=>f.proj(1,'s-fireball',FXC.fire,0,0,1.3) + f.orb(FXC.fire,.32,1.7) + f.ring(FXC.ember,.35) + f.burst(9,'s-flame',FXC.fire,.35),
  'Vòng Xoáy Lửa':      f=>f.orbit(12,'s-flame',FXC.fire) + f.tornado(FXC.fire,.05),
  'Hơi Thở Rồng Lửa':   f=>f.beamH(FXC.fire,0,30) + f.burst(10,'s-flame',FXC.fire,.25,[30,60]) + f.floaty(6,'s-sq',FXC.ember,.35),
  'Lao Lửa':            f=>(f.shake=true, f.speed(FXC.fire) + f.star(FXC.ember,.15,1.4) + f.burst(10,'s-flame',FXC.fire,.15)),
  'Cuồng Diệm Trấn':    f=>(f.shake=true, f.dur=1200, f.pillar(FXC.fire,0,60) + f.rise(12,'s-flame',FXC.fire,.05,[60,110]) + f.ring(FXC.ember,.1,2,'flat')),
  'Siêu Tân Tinh Lửa':  f=>(f.shake=true, f.dur=1300, f.implode(12,'s-sq',FXC.ember) + f.flash(FXC.sun,.35) + f.orb(FXC.sun,.35,2.4) + f.ring(FXC.fire,.4,3) + f.burst(16,'s-flame',FXC.fire,.4,[50,90])),
  'Gầm Lửa Dữ Dội':     f=>f.sound(FXC.fire) + f.aura(FXC.fire,.1) + f.rise(6,'s-flame',FXC.fire,.1) + f.arrows(true,FXC.ember,.3),
  'Sương Mù Nóng':      f=>f.mist(['rgba(255,170,120,.75)','#e2362a'],0,6) + f.floaty(8,'s-sq',FXC.ember,.1) + f.arrows(false,FXC.debuff,.4),
  'Bùng Cháy':          f=>f.rise(14,'s-flame',FXC.fire,0,[50,100]) + f.aura(FXC.fire) + f.ring(FXC.ember,.1,1,'flat') + f.arrows(true,FXC.ember,.35),
  'Hỏa Điểu Hồi Sinh':  f=>(f.dur=1200, f.wings(FXC.fire) + f.rise(8,'s-feather',FXC.ember,.1) + f.plus(FXC.ember,.4,6)),

  // ---- Cỏ ----
  'Dây Leo Quất':       f=>f.vines(FXC.grass,0,2) + f.slash(FXC.leaf,[-20],.3) + f.burst(6,'s-leaf',FXC.grass,.35),
  'Lá Sắc Như Dao':     f=>f.proj(5,'s-leaf',FXC.grass,0,.06,1.3) + f.slash(FXC.leaf,[-30,150],.35),
  'Hút Nhựa Sống':      f=>f.vines(FXC.grass,0,3) + f.siphon(10,'s-dot',FXC.heal,.35),
  'Gai Độc Cuốn':       f=>f.vines(FXC.poison,0,3) + f.burst(10,'s-shard',FXC.poison,.3) + f.floaty(5,'s-spore',FXC.poison,.35),
  'Bão Hạt Giống':      f=>f.rain(16,'s-seed',FXC.earth) + f.pops(4,'s-leaf',FXC.grass,.3),
  'Rễ Cây Siết':        f=>f.vines(FXC.earth,0,4,true) + f.ring(FXC.grass,.3,1,'in') + f.siphon(6,'s-dot',FXC.heal,.45),
  'Rừng Rậm Nghiền':    f=>(f.shake=true, f.dur=1200, f.vines(FXC.grass,0,4,true) + f.rain(10,'s-leaf',FXC.grass) + f.star(FXC.leaf,.4,1.6) + f.ring(FXC.grass,.45,2,'flat')),
  'Tia Mặt Trời':       f=>(f.dur=1200, f.sun(FXC.sun) + f.implode(10,'s-star',FXC.sun) + f.beamH(FXC.sun,.3,34) + f.flash(FXC.sun,.4)),
  'Vỏ Gai Cứng Cáp':    f=>f.shield(FXC.grass) + f.burst(10,'s-shard',FXC.grass,.25,[40,55]) + f.arrows(true,FXC.buff,.35),
  'Hấp Thụ Ánh Sáng':   f=>f.beamV(FXC.sun,0,40) + f.implode(10,'s-star',FXC.sun,.1) + f.plus(FXC.heal,.35,6),
  'Bào Tử Làm Chậm':    f=>f.mist(['rgba(190,230,140,.7)','#4ade80'],0,5) + f.floaty(12,'s-spore',['#e2ffb0','#4ade80'],.05) + f.arrows(false,FXC.debuff,.4),
  'Phấn Hoa Độc':       f=>f.rain(14,'s-dot',['#fde68a','#c084fc'],0,50) + f.mist(['rgba(192,132,252,.6)','#6b21a8'],.25,4) + f.arrows(false,FXC.debuff,.45),

  // ---- Nước ----
  'Vẩy Nước':           f=>f.burst(12,'s-drop',FXC.foam) + f.ring(FXC.water,.05,1,'flat'),
  'Bong Bóng Nước':     f=>f.proj(5,'s-bubble',FXC.foam,0,.07) + f.pops(5,'s-bubble',FXC.foam,.35,.05),
  'Xoáy Triều':         f=>f.tornado(FXC.water) + f.vortex(12,'s-drop',FXC.foam),
  'Đuôi Nước Quật':     f=>f.slash(FXC.water,[200,20]) + f.burst(10,'s-drop',FXC.foam,.15),
  'Súng Nước Liên Thanh': f=>f.proj(8,'s-drop',FXC.foam,0,.06,1.3) + f.ring(FXC.water,.35,3),
  'Sóng Dội':           f=>f.wave(FXC.water) + f.burst(10,'s-drop',FXC.foam,.45),
  'Vòi Rồng':           f=>(f.dur=1200, f.pillar(FXC.water,0,54) + f.tornado(FXC.foam,.1,1.1) + f.burst(12,'s-drop',FXC.foam,.4,[40,70])),
  'Sóng Thần Nghiền':   f=>(f.shake=true, f.dur=1300, f.wave(FXC.water) + f.wave(FXC.foam,.2) + f.flash(['rgba(196,240,255,.9)','#38bdf8'],.45) + f.burst(16,'s-drop',FXC.foam,.5,[45,80])),
  'Dòng Chảy Linh Hoạt': f=>f.orbit(10,'s-drop',FXC.foam) + f.ring(FXC.water,.1,1,'flat') + f.arrows(true,FXC.buff,.3),
  'Hơi Nước Che Mắt':   f=>f.mist(['rgba(244,244,248,.85)','#a8b0c0'],0,7) + f.arrows(false,FXC.debuff,.45),
  'Mưa Hồi Phục':       f=>f.rain(16,'s-drop',FXC.foam,0,45) + f.plus(FXC.heal,.35,6),
  'Triều Cuồng':        f=>f.pillar(FXC.water,0,70) + f.rise(10,'s-drop',FXC.foam,.1) + f.arrows(true,FXC.buff,.35),

  // ---- Điện ----
  'Chớp Điện':          f=>f.speed(FXC.elec) + f.bolts(1,.1) + f.flash(FXC.elec,.1),
  'Nanh Sét Giật':      f=>f.fang(FXC.elec) + f.bolts(2,.2) + f.burst(8,'s-spark',FXC.elec,.25),
  'Cú Sốc Điện':        f=>f.orb(FXC.elec,.05,1.4) + f.flash(FXC.elec,.05) + f.burst(12,'s-spark',FXC.elec,.1),
  'Chuỗi Tia Sét':      f=>f.chain() + f.pops(4,'s-star',FXC.elec,.1,.1),
  'Điện Cực Mạnh':      f=>f.orbit(10,'s-spark',FXC.elec) + f.orb(FXC.elec,.35,1.6) + f.bolts(2,.4),
  'Sét Đánh Thẳng':     f=>(f.shake=true, f.beamV(FXC.elec,0,18) + f.bolts(1) + f.flash(FXC.elec,.05) + f.ring(FXC.elec,.15,2,'flat')),
  'Sấm Sét Quá Tải':    f=>(f.shake=true, f.dur=1300, f.flash(FXC.elec) + f.bolts(4) + f.chain(.25) + f.burst(16,'s-spark',FXC.elec,.3,[45,80]) + f.orb(FXC.elec,.3,2)),
  'Sốc Tê Liệt':        f=>f.orbit(8,'s-spark',FXC.elec) + f.bolts(1,.15) + f.arrows(false,FXC.debuff,.35),
  'Tích Điện':          f=>f.implode(12,'s-spark',FXC.elec) + f.aura(FXC.elec,.2) + f.arrows(true,FXC.elec,.35),
  'Tăng Áp':            f=>f.rise(10,'s-spark',FXC.elec) + f.ring(FXC.elec,.1,2) + f.arrows(true,FXC.buff,.3),
  'Nạp Năng Lượng':     f=>f.beamV(FXC.elec,0,26) + f.implode(10,'s-spark',FXC.elec,.1) + f.plus(FXC.heal,.35,6),

  // ---- Đá ----
  'Ném Đá Vụn':         f=>f.proj(4,'s-pebble',FXC.rock,0,.07,1.4) + f.burst(8,'s-sq',FXC.rock,.35) + f.mist(['rgba(200,190,175,.6)','#5b5550'],.35,3),
  'Mảnh Đá Sắc':        f=>f.proj(3,'s-shard',FXC.crystal,0,.08,1.4) + f.burst(10,'s-shard',FXC.crystal,.35),
  'Đập Tảng Đá':        f=>(f.shake=true, f.boulders(1,FXC.rock) + f.mist(['rgba(200,190,175,.7)','#5b5550'],.3,5) + f.burst(8,'s-pebble',FXC.rock,.3)),
  'Mưa Sỏi':            f=>f.rain(18,'s-pebble',FXC.rock) + f.mist(['rgba(200,190,175,.5)','#5b5550'],.4,3),
  'Cú Đấm Địa Chấn':    f=>(f.shake=true, f.star(FXC.earth,0,1.4) + f.crack(.1) + f.ring(FXC.earth,.1,2,'flat') + f.rise(8,'s-pebble',FXC.rock,.15,[30,60])),
  'Đầu Búa Đá':         f=>(f.shake=true, f.speed(FXC.rock) + f.star(FXC.rock,.15,1.6) + f.burst(10,'s-shard',FXC.rock,.15)),
  'Lở Đất Vùi Dập':     f=>(f.shake=true, f.dur=1200, f.boulders(3,FXC.rock) + f.rain(12,'s-pebble',FXC.earth,.1) + f.mist(['rgba(200,175,140,.7)','#6b4a2e'],.4,6)),
  'Thiên Thạch Rơi':    f=>(f.shake=true, f.dur=1300, f.meteor(FXC.rock) + f.flash(FXC.sun,.5) + f.orb(FXC.fire,.52,2.2) + f.ring(FXC.ember,.55,2,'flat') + f.burst(14,'s-pebble',FXC.rock,.55,[45,80])),
  'Tường Thành Đá':     f=>f.rise(10,'s-pebble',FXC.rock,0,[30,70]) + f.shield(FXC.rock,.15) + f.arrows(true,FXC.buff,.4),
  'Bụi Đá Mù Mịt':      f=>f.mist(['rgba(200,190,175,.8)','#5b5550'],0,8) + f.floaty(8,'s-sq',FXC.rock,.1) + f.arrows(false,FXC.debuff,.45),
  'Hóa Cứng':           f=>f.implode(10,'s-shard',FXC.rock) + f.shield(FXC.rock,.25) + f.arrows(true,FXC.buff,.4),
  'Hút Khoáng Chất':    f=>f.rise(8,'s-shard',FXC.crystal) + f.implode(10,'s-sq',FXC.crystal,.1) + f.plus(FXC.heal,.35,6),

  // ---- Gió ----
  'Mổ Gió Nhẹ':         f=>f.speed(FXC.wind) + f.star(FXC.wind,.12,.9) + f.burst(5,'s-feather',FXC.wind,.15),
  'Lướt Gió':           f=>f.speed(FXC.wind) + f.slash(FXC.wind,[160],.05) + f.floaty(4,'s-feather',FXC.wind,.15),
  'Lốc Xoáy Cắt':       f=>f.tornado(FXC.wind) + f.slash(FXC.wind,[-30,150],.2),
  'Cú Mổ Liên Hoàn':    f=>f.fists(4,FXC.wind) + f.burst(8,'s-feather',FXC.wind,.2),
  'Lưỡi Dao Gió':       f=>f.proj(3,'s-blade',FXC.wind,0,.09,1.3) + f.slash(FXC.wind,[-40],.35),
  'Gió Hút Sinh Khí':   f=>f.vortex(10,'s-feather',FXC.wind) + f.siphon(10,'s-dot',FXC.heal,.35),
  'Bão Táp Bổ Nhào':    f=>(f.shake=true, f.beamV(FXC.wind,0,24) + f.star(FXC.wind,.25,1.6) + f.ring(FXC.wind,.3,2,'flat') + f.burst(10,'s-feather',FXC.wind,.3)),
  'Cuồng Phong Hủy Diệt': f=>(f.shake=true, f.dur=1300, f.tornado(FXC.wind,0,1.4) + f.speed(FXC.wind,.1) + f.speed(FXC.wind,.3) + f.vortex(14,'s-feather',FXC.wind,.05) + f.flash(FXC.wind,.5)),
  'Cuốn Theo Gió Lốc':  f=>f.tornado(FXC.wind,0,.8) + f.arrows(true,FXC.buff,.35),
  'Gió Làm Chậm':       f=>f.speed(FXC.wind) + f.speed(FXC.wind,.2) + f.arrows(false,FXC.debuff,.35),
  'Vũ Điệu Gió':        f=>f.orbit(10,'s-feather',FXC.wind) + f.aura(FXC.wind,.1) + f.arrows(true,FXC.buff,.35),
  'Bay Lượn Hồi Phục':  f=>(f.dur=1150, f.wings(FXC.wind) + f.floaty(8,'s-feather',FXC.wind,.15) + f.plus(FXC.heal,.4,6)),
  'Lốc Xoáy Cản Trở':   f=>f.tornado(FXC.debuff,0,.9) + f.arrows(false,FXC.debuff,.4),
};

// Dựng hiệu ứng của một chiêu; from = phía người ra đòn so với mục tiêu ('l','r','u','d'). null nếu chiêu chưa có công thức
function buildMoveFx(move, from){
  const recipe = MOVE_FX[move.name];
  if(!recipe) return null;
  const f = fxKit(from);
  const html = recipe(f);
  return {html, style:f.style, dur:f.dur, shake:f.shake};
}
