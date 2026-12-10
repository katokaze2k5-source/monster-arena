// Monster Arena — Hiệu ứng hình ảnh (animation) cho chiêu thức
/* ---- Mỗi hệ / loại chiêu có một màn hiệu ứng nhiều lớp. Hạt (particle) dùng biến CSS --a (góc), --d (khoảng cách)... ---- */
const rnd = (a,b)=> a + Math.random()*(b-a);
// n phần tử cùng class, style riêng do fn(k) trả về; delay đặt inline để remount tua đúng thời điểm
function parts(n, cls, fn, inner=''){
  let out = '';
  for(let k=0;k<n;k++){ const s = fn(k); out += `<span class="${cls}" style="${s}">${inner}</span>`; }
  return out;
}
const boltPath = ()=>{ // tia sét gấp khúc ngẫu nhiên từ trên xuống
  let x = rnd(35,65), d = `M${x} -10`;
  for(let y=8; y<=100; y+=rnd(10,16)){ x += rnd(-14,14); d += ` L${x.toFixed(1)} ${y.toFixed(1)}`; }
  return d;
};

function fxInnerMarkup(key){
  switch(key){
    case 'fire': return `
      <span class="glow"></span><span class="shock"></span>
      ${parts(9,'tongue',k=>`--a:${k*40+rnd(-8,8)}deg;--d:${rnd(34,50)}px;animation-delay:${rnd(0,.08).toFixed(2)}s`)}
      ${parts(12,'ember',k=>`--x:${rnd(-45,45)}px;--y:${rnd(-80,-40)}px;left:${rnd(30,70)}%;animation-delay:${rnd(.05,.3).toFixed(2)}s`)}`;
    case 'water': return `
      <span class="spout"></span><span class="ring"></span><span class="ring" style="animation-delay:.14s"></span>
      ${parts(12,'drop',k=>`--a:${k*30+rnd(-10,10)}deg;--d:${rnd(40,62)}px;animation-delay:${rnd(.05,.18).toFixed(2)}s`)}`;
    case 'electric': return `
      <span class="flash"></span>
      <svg class="bolts" viewBox="0 0 100 100" preserveAspectRatio="none">
        ${[0,1,2].map(i=>`<path d="${boltPath()}" style="animation-delay:${(i*0.09).toFixed(2)}s"/>`).join('')}
      </svg>
      ${parts(10,'spark',k=>`--a:${k*36+rnd(-12,12)}deg;--d:${rnd(30,52)}px;animation-delay:${rnd(.1,.3).toFixed(2)}s`)}`;
    case 'grass': return `
      ${parts(12,'leaf',k=>`--a:${k*30}deg;--r:${rnd(55,75)}px;animation-delay:${(k*0.025).toFixed(3)}s`)}
      <span class="slash" style="animation-delay:.42s"></span><span class="slash two" style="animation-delay:.52s"></span>`;
    case 'rock': return `
      ${parts(3,'boulder',k=>`left:${[28,50,70][k]}%;--s:${[1,1.4,1.1][k]};animation-delay:${[0,0.1,0.2][k]}s`)}
      ${parts(7,'dust',k=>`--x:${rnd(-48,48)}px;animation-delay:${rnd(.25,.4).toFixed(2)}s`)}`;
    case 'wind': return `
      <span class="swirl"></span>
      ${parts(3,'blade',k=>`top:${[26,46,64][k]}%;animation-delay:${(k*0.09).toFixed(2)}s`)}
      ${parts(6,'gust',k=>`top:${rnd(15,85)}%;animation-delay:${rnd(0,.25).toFixed(2)}s`)}`;
    case 'buff': return `
      <span class="aura"></span><span class="floor"></span>
      ${parts(3,'arrow',k=>`left:${[32,50,68][k]}%;animation-delay:${(k*0.1).toFixed(1)}s`, '▲')}
      ${parts(6,'twinkle',k=>`left:${rnd(18,82)}%;top:${rnd(20,80)}%;animation-delay:${rnd(.1,.45).toFixed(2)}s`)}`;
    case 'debuff': return `
      <span class="veil"></span><span class="crush"></span>
      ${parts(3,'arrow',k=>`left:${[32,50,68][k]}%;animation-delay:${(k*0.1).toFixed(1)}s`, '▼')}`;
    case 'heal': return `
      <span class="aura"></span><span class="floor"></span>
      ${parts(7,'plus',k=>`left:${rnd(20,80)}%;animation-delay:${rnd(0,.4).toFixed(2)}s`, '+')}`;
    case 'impact': return `<span class="star"></span><span class="whiteout"></span>`; // đòn chí mạng / khắc hệ
    default: return `
      <span class="star"></span><span class="shock"></span>
      ${parts(8,'line',k=>`--a:${k*45+22}deg`)}`; // chiêu hệ Thường
  }
}

/* ---- FX registry: hiệu ứng sống sót qua các lần render() (render xoá DOM), gắn lại đúng thời điểm đang chạy ---- */
let activeFx = [];
let fxCounter = 0;

function mountFxEntry(entry){
  const elapsed = Date.now() - entry.start;
  if(elapsed >= entry.dur) return;
  const container = document.getElementById(entry.elId);
  if(!container) return;
  if(entry.type==='class'){
    const target = entry.cls.startsWith('lunge') || entry.cls==='shake' ? container : container.querySelector('svg.creature-svg');
    if(!target) return;
    container.classList.add(entry.cls);
    target.style.animationDelay = (-elapsed/1000)+'s';
    return;
  }
  entry.markup = entry.markup || fxInnerMarkup(entry.key); // giữ nguyên vị trí hạt ngẫu nhiên khi gắn lại
  const fx = document.createElement('div');
  fx.className = 'fx-layer fx-'+entry.key;
  if(entry.style) fx.style.cssText = entry.style;
  fx.setAttribute('data-fxid', entry.id);
  fx.innerHTML = entry.markup;
  fx.querySelectorAll('*').forEach(ch=>{
    const base = parseFloat(ch.style.animationDelay) || 0;
    ch.style.animationDelay = (base - elapsed/1000) + 's';
  });
  container.appendChild(fx);
  if((entry.key==='rock' || entry.shake) && elapsed < 600){
    const slot = container.closest('.stage-slot');
    if(slot){ slot.classList.add('shake'); slot.style.animationDelay = (0.25 - elapsed/1000)+'s'; }
  }
}

function registerFx(entry){
  entry.id = ++fxCounter;
  entry.start = Date.now();
  activeFx.push(entry);
  mountFxEntry(entry);
  setTimeout(()=>{
    activeFx = activeFx.filter(f=>f!==entry);
    document.querySelectorAll('[data-fxid="'+entry.id+'"]').forEach(n=>n.remove());
    const el = document.getElementById(entry.elId);
    if(!el) return;
    if(entry.type==='class'){
      el.classList.remove(entry.cls);
      el.style.animationDelay = '';
      const svg = el.querySelector('svg.creature-svg');
      if(svg) svg.style.animationDelay = '';
    } else if(entry.key==='rock' || entry.shake){
      const slot = el.closest('.stage-slot');
      if(slot){ slot.classList.remove('shake'); slot.style.animationDelay = ''; }
    }
  }, entry.dur);
}

function remountActiveFx(){ activeFx.forEach(mountFxEntry); }
// key: tên hiệu ứng ('fire', 'heal', 'impact'...) hoặc chính chiêu thức (hiệu ứng riêng theo tên chiêu); from: phía người ra đòn; srcId: fx-layer của người ra đòn
function triggerEffect(elId, key, from, srcId){
  if(typeof key === 'object'){
    if(window.PIXELFX && window.PIXELFX.play(elId, key, srcId)) return; // hiệu ứng pixelfx (js/ui/pixelfx-player.js)
    const fx = buildMoveFx(key, from);
    if(fx) return registerFx({type:'fx', elId, key:'move', markup:fx.html, style:fx.style, dur:fx.dur, shake:fx.shake});
    key = isSupportMove(key) ? (key.kind==='heal' ? 'heal' : key.kind) : (key.type || 'normal');
  }
  registerFx({type:'fx', elId, key, dur: key==='impact' ? 500 : 950});
}
function flashStage(stageId, cls){ registerFx({type:'class', elId:stageId, cls, dur: cls==='faint' ? 700 : (cls.startsWith('lunge') ? 420 : 350)}); }
// Quái lao về phía đối thủ khi ra đòn: dir = r/l (đấu đơn), u/d (đấu nhiều)
function lunge(stageId, dir){ if(document.getElementById(stageId)) flashStage(stageId, 'lunge-'+dir); }
