// Monster Arena — Hình vẽ (SVG) riêng của từng quái
/* Mỗi quái dựa trên một loài vật có thật (dáng nghiêng, tỉ lệ giải phẫu, màu lông/da tự nhiên với lưng sẫm – bụng sáng),
   rồi thêm chi tiết theo hệ: lửa, lá/rêu, nước, tia điện, đá/pha lê, gió.
   Tất cả quay mặt sang TRÁI; quái phe người chơi được lật lại (creatureIcon(def, size, true)).
   Thân nằm trong <g class="cr-body"> để CSS làm nhịp thở; bóng dưới chân đứng yên. */

const PAL = { // màu hệ dùng cho chi tiết phụ & hình dự phòng
  fire:'#ff6b4a', grass:'#4ade80', water:'#38bdf8', electric:'#fbbf24', rock:'#a8a29e', wind:'#c4b5fd',
};
const ln = (c, w=1.1)=>`stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const lg = (id, stops, x2=0, y2=1)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${
  stops.map((c,i)=>`<stop offset="${(i/(stops.length-1)).toFixed(2)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const rg = (id, stops, cx=.4, cy=.35, r=.75)=>`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${
  stops.map((c,i)=>`<stop offset="${(i/(stops.length-1)).toFixed(2)}" stop-color="${c}"/>`).join('')}</radialGradient>`;
// Mắt thật: tròng màu, con ngươi tròn hoặc dọc (bò sát/dê), viền tối, điểm phản chiếu
const reye = (x, y, r, iris='#3a2414', pupil='round')=>{
  const p = pupil==='slit' ? `<ellipse cx="${x}" cy="${y}" rx="${(r*0.22).toFixed(2)}" ry="${(r*0.82).toFixed(2)}" fill="#050505"/>`
          : pupil==='bar'  ? `<ellipse cx="${x}" cy="${y}" rx="${(r*0.8).toFixed(2)}" ry="${(r*0.24).toFixed(2)}" fill="#050505"/>`
          : `<circle cx="${x}" cy="${y}" r="${(r*0.52).toFixed(2)}" fill="#050505"/>`;
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${iris}" stroke="#120a08" stroke-width="${(r*0.32).toFixed(2)}"/>${p}<circle cx="${(x-r*0.35).toFixed(2)}" cy="${(y-r*0.38).toFixed(2)}" r="${(r*0.3).toFixed(2)}" fill="#fff" opacity=".9"/>`;
};
// Ngọn lửa nhỏ mọc từ điểm (x,y), cao h, nghiêng tilt độ
let FX_FRAME = 0; // khung hình lửa (0/1) khi dựng sprite: lửa cao hơn, nghiêng khác để tạo nhịp bập bùng
const flame = (u, x, y, h=10, tilt=0)=>(h*=FX_FRAME?1.22:1, tilt+=FX_FRAME?8:0, `<path transform="rotate(${tilt} ${x} ${y})" d="M${x-h*0.38} ${y} C ${x-h*0.5} ${y-h*0.45}, ${x-h*0.08} ${y-h*0.55}, ${x} ${y-h} C ${x+h*0.16} ${y-h*0.6}, ${x+h*0.52} ${y-h*0.45}, ${x+h*0.38} ${y} Z" fill="${u('flame')}" filter="${u('glow')}"/>`);
const bolt = (pts, u, w=1.6)=>`<polyline points="${pts}" fill="none" stroke="#fff6b0" stroke-width="${w}" stroke-linejoin="round" filter="${u('glow')}"/>`;
const leaf = (x, y, len=8, rot=0, c='#5fae3e')=>`<g transform="rotate(${rot} ${x} ${y})"><path d="M${x} ${y} C ${x+len*0.3} ${y-len*0.35}, ${x+len*0.75} ${y-len*0.3}, ${x+len} ${y} C ${x+len*0.75} ${y+len*0.3}, ${x+len*0.3} ${y+len*0.35}, ${x} ${y} Z" fill="${c}" ${ln('#24521c',0.7)}/><path d="M${x} ${y} L${x+len*0.9} ${y}" stroke="#24521c" stroke-width=".5"/></g>`;

/* ---- Từng loài: defs(g) trả về gradient riêng (g(name) = id), draw(u) vẽ thân (u(name) = url(#id)) ---- */
const CREATURE_ART = {
  // Cáo đỏ — chóp đuôi là ngọn lửa, lông gáy bốc lửa
  ember: { shadow:30, defs:g=>
      lg(g('fur'),['#d8541f','#e9773a','#f2a36a']) + lg(g('tail'),['#c94a1c','#ee7a35','#f6b26b'],1,0) + lg(g('leg'),['#7a3417','#2a140c']),
    draw:u=>`
    <path d="M66 49 C 72 50, 77 49, 80 46 L 78 54 C 74 55, 70 54, 66 53 Z" fill="${u('fur')}" ${ln('#6a2410')}/>
    ${flame(u,76,54,22,58)}${flame(u,78,51,30,38)}${flame(u,80,49,22,18)}
    <path d="M67 62 L64 76 L66 90 L70 90 L69 76 L72 63 Z" fill="${u('leg')}"/>
    <path d="M39 62 L38 90 L42 90 L43 63 Z" fill="${u('leg')}"/>
    <path d="M29 50 C 33 42, 51 40, 63 42 C 74 43, 80 48, 78 58 C 76 64, 68 66, 60 64 C 50 66, 40 66, 34 62 C 30 58, 28 54, 29 50 Z" fill="${u('fur')}" ${ln('#6a2410')}/>
    <path d="M36 60 C 44 66, 56 66, 63 63 C 54 62, 44 61, 36 57 Z" fill="#f6e6d0" opacity=".9"/>
    <path d="M64 50 C 76 49, 81 58, 77 66 L73 78 L75 90 L69 91 L67 78 L64 64 Z" fill="${u('fur')}" ${ln('#6a2410')}/>
    <path d="M72.5 78 L75 90 L69 91 L67 78 Z" fill="${u('leg')}"/>
    <path d="M35 56 L33 90 L38.5 91 L41 62 Z" fill="${u('fur')}" ${ln('#6a2410')}/>
    <path d="M33.6 77 L33 90 L38.5 91 L39.6 77 Z" fill="${u('leg')}"/>
    ${flame(u,60,43,11,35)}${flame(u,53,42,14,30)}${flame(u,45,42,17,26)}${flame(u,38,41,19,22)}
    <path d="M21 40 C 26 36, 34 38, 38 46 C 38 54, 34 62, 30 62 C 25 58, 22 50, 21 40 Z" fill="#f4e3cf" ${ln('#8a5a3a',0.6)}/>
    <path d="M30 28 C 34 32, 36 40, 32 46 C 28 50, 20 50, 14 49 L5 47 C 3 46, 3 44, 5 43 C 10 41, 14 36, 16 30 C 20 26, 26 25, 30 28 Z" fill="${u('fur')}" ${ln('#6a2410')}/>
    <path d="M5 47 C 12 49, 22 50, 31 46 C 27 51, 16 52, 8 49 Z" fill="#f6e6d0"/>
    <path d="M23 28 L22 12 L30.5 25.5 Z" fill="#3a1a10"/>
    <path d="M26.5 28.5 L31 11 L36 30 Z" fill="#3a1a10" ${ln('#1a0a06',0.6)}/>
    <path d="M29 27 L31 16 L33.8 28.6 Z" fill="#f1d9be"/>
    ${flame(u,32,34,18,18)}${flame(u,29,29,12,8)}
    <path d="M14 40 C 11 42, 8 44, 6 45" stroke="#4a1a0c" stroke-width=".9" fill="none"/>
    ${reye(18.5,36.5,1.9,'#f0a020')}
    <circle cx="4.2" cy="45" r="1.5" fill="#120806"/>
    <path d="M6 48 L13 48.4" stroke="#3a1a10" stroke-width=".7"/>
    <path d="M8 46 L-1 44 M8 46.6 L-1 47.5" stroke="#fff" stroke-width=".35" opacity=".7"/>`},

  // Lợn rừng — bờm lưng hoá gai xanh, rêu và lá mọc trên lưng
  thorn: { shadow:36, defs:g=>
      lg(g('hide'),['#3e3128','#5c4837','#6f5a47']) + lg(g('head'),['#4a3a2e','#6b5644'],1,0) + lg(g('spike'),['#9fe07a','#3c8a34','#1f4d1c']),
    draw:u=>{
      const back=[[25,37],[31,33],[38,30],[45,29],[52,29],[59,30],[66,32],[73,36],[80,41]];
      return `
    <path d="M31 70 L29 90 L34 90 L36 72 Z M71 70 L73 90 L78 90 L76 70 Z" fill="#2e241d"/>
    ${back.map(([x,y],i)=>`<path d="M${x-3.5} ${y+3} L${x+1+(i%2)} ${y-9-(i%3)*1.5} L${x+4} ${y+3} Z" fill="${u('spike')}" ${ln('#163a14',0.6)}/>`).join('')}
    <path d="M18 56 C 18 40, 28 30, 40 30 C 56 30, 74 35, 84 43 C 90 49, 90 62, 84 70 C 78 74, 70 75, 62 74 L38 74 C 28 74, 18 68, 18 56 Z" fill="${u('hide')}" ${ln('#1e1712')}/>
    <path d="M30 40 C 40 34, 58 34, 72 40 C 64 42, 56 44, 50 42 C 44 45, 36 44, 30 40 Z" fill="#4f9a3a" opacity=".85"/>
    <path d="M32 40 q2 -2 4 0 q2 -2 4 0 q2 -2 4 0 q2 -2 4 0 q2 -2 4 0 q2 -2 4 0 q2 -2 4 0" stroke="#7cc95a" stroke-width=".8" fill="none"/>
    ${leaf(46,35,8,-40)}${leaf(60,36,7,-130)}${leaf(36,38,6,-70,'#78c24f')}
    <path d="M40 50 C 50 52, 62 52, 72 50 M34 60 C 46 63, 62 63, 76 60" stroke="#2a2019" stroke-width=".8" fill="none" opacity=".6"/>
    <path d="M70 56 C 80 58, 84 66, 80 72 L78 90 L72 91 L71 74 Z" fill="${u('hide')}" ${ln('#1e1712')}/>
    <path d="M30 66 L27 90 L33 91 L37 70 Z" fill="${u('hide')}" ${ln('#1e1712')}/>
    <path d="M27 88 L27 91 L33 91 L33 88 Z M72 88 L72 91 L78 90 L78 88 Z" fill="#141010"/>
    <path d="M87 50 C 92 50, 94 55, 92 60" stroke="#2a2019" stroke-width="1.3" fill="none"/>
    <path d="M26 40 C 18 42, 12 48, 8 54 L3 58 C 2 60, 2 64, 4 65 L10 66 C 16 68, 24 66, 30 62 C 34 56, 32 44, 26 40 Z" fill="${u('head')}" ${ln('#1e1712')}/>
    <ellipse cx="3.6" cy="61.5" rx="2" ry="3.6" fill="#8d6a5c" ${ln('#2a1a14',0.6)}/>
    <ellipse cx="3.4" cy="60.5" rx=".6" ry="1" fill="#1a0f0b"/><ellipse cx="3.4" cy="63" rx=".6" ry="1" fill="#1a0f0b"/>
    <path d="M25 41 L29 29 L34 42 Z" fill="#3a2d24" ${ln('#1e1712',0.7)}/>
    <path d="M27 40 L29.4 32 L32 41 Z" fill="#6a4a3c"/>
    ${reye(17,49.5,1.5,'#4a2a14')}
    <path d="M13 47.5 C 16 46.5, 19 46.8, 21 48" stroke="#1e1712" stroke-width=".7" fill="none"/>
    <path d="M8.5 64.5 C 6 60, 8 55.5, 11.5 54.5 C 10.5 58, 10.5 61, 12.5 64 Z" fill="#efe6cf" ${ln('#7a6a50',0.5)}/>
    <path d="M4 65 C 10 66.5, 17 66.5, 23 64" stroke="#1e1712" stroke-width=".8" fill="none"/>`}},

  // Rắn biển khoang — thân khoang đen xanh, đuôi mái chèo, vây nước trong suốt
  tide: { shadow:34, defs:g=>
      lg(g('skin'),['#7fb4d8','#4f86b3','#35648c']) + lg(g('head'),['#6aa3cc','#3c6e98']) + lg(g('aqua'),['rgba(196,240,255,.9)','rgba(56,189,248,.35)']),
    draw:u=>{
      const body = 'M86 86 C 70 94, 40 94, 26 87 C 14 80, 24 69, 43 70 C 62 72, 75 78, 71 66 C 67 55, 51 55, 45 45 C 41 37, 43 31, 41 26';
      return `
    <ellipse cx="54" cy="91" rx="40" ry="4" fill="none" stroke="#9fe6ff" stroke-width=".9" opacity=".55"/>
    <path d="M85 82 C 93 79, 99 85, 97 92 C 94 90, 90 90, 85 90 Z" fill="${u('skin')}" ${ln('#122434',0.8)}/>
    <path d="M89 83 L90 90 M93 84 L94 90" stroke="#162838" stroke-width="1.6"/>
    <path d="${body}" fill="none" stroke="#14202c" stroke-width="12.5" stroke-linecap="round"/>
    <path d="${body}" fill="none" stroke="${u('skin')}" stroke-width="10.5" stroke-linecap="round"/>
    <path d="${body}" fill="none" stroke="#18242f" stroke-width="10.6" stroke-dasharray="4.5 6" stroke-linecap="butt" opacity=".92"/>
    <path d="${body}" fill="none" stroke="#e6f6ff" stroke-width="2" opacity=".22" transform="translate(0 -2.4)"/>
    <path d="M45 46 C 52 39, 56 30, 53 21 C 49 28, 47 34, 42 38 Z" fill="${u('aqua')}" ${ln('#7cd9ff',0.6)}/>
    <path d="M48 41 L50 31 M46 38 L47 30" stroke="#e8fbff" stroke-width=".5" opacity=".8"/>
    <path d="M40 20 C 34 17.5, 26 19.5, 21.5 22.5 C 19.5 24.5, 21.5 27, 26 28 C 32 29, 38 30, 44 29 C 46 26, 44 21, 40 20 Z" fill="${u('head')}" ${ln('#122434',0.8)}/>
    <path d="M22 25.5 C 28 27.5, 36 28.5, 44 28.5" stroke="#dff2ff" stroke-width=".7" fill="none" opacity=".7"/>
    ${reye(29.5,22.8,1.5,'#1c2a36')}
    <path d="M21.5 24.6 L14 25.4 M16 25.3 L12.3 23.4 M16 25.3 L12.4 27.6" stroke="#e0364a" stroke-width=".8" fill="none"/>
    <circle cx="70" cy="36" r="1.6" fill="#bff0ff" opacity=".85"/><circle cx="76" cy="30" r="1.1" fill="#bff0ff" opacity=".7"/><circle cx="64" cy="28" r=".9" fill="#bff0ff" opacity=".7"/>`}},

  // Linh cẩu đốm — lưng dốc, tai tròn; bờm và chóp đuôi phát tia sét, mắt xanh điện
  volt: { shadow:32, defs:g=>
      lg(g('fur'),['#a88a5c','#c4a676','#d9c39a']) + lg(g('dark'),['#5a4630','#3a2c20']),
    draw:u=>{
      const spots=[[44,46],[50,50],[57,47],[62,53],[52,57],[44,56],[68,58],[72,52],[38,52],[58,61],[66,64],[34,60]];
      return `
    <path d="M37 64 L36 90 L40 90 L42 66 Z M66 62 L66 90 L70 90 L70 64 Z" fill="${u('dark')}"/>
    <path d="M81 58 C 88 58, 90 64, 88 71" stroke="#4a3826" stroke-width="1.6" fill="none"/>
    <path d="M86 68 L88 74 L85 73 L87 79" stroke="#fff6b0" stroke-width="1.4" fill="none" filter="${u('glow')}"/>
    <path d="M23 48 C 29 36, 46 34, 58 40 C 70 46, 80 52, 82 60 C 82 68, 74 72, 64 70 L40 70 C 30 70, 21 62, 23 48 Z" fill="${u('fur')}" ${ln('#3a2a1a')}/>
    ${spots.map(([x,y],i)=>`<ellipse cx="${x}" cy="${y}" rx="${1.6+(i%3)*0.4}" ry="${1.3+(i%2)*0.4}" fill="#4a3626" opacity=".85"/>`).join('')}
    <path d="M70 60 C 78 62, 80 68, 76 74 L74 90 L68 91 L69 74 Z" fill="${u('fur')}" ${ln('#3a2a1a')}/>
    <path d="M30 64 L28 90 L34 91 L37 66 Z" fill="${u('fur')}" ${ln('#3a2a1a')}/>
    <path d="M28.6 82 L28 90 L34 91 L34.6 82 Z M74.6 82 L74 90 L68 91 L68.8 82 Z" fill="#3a2c20"/>
    <circle cx="33" cy="76" r="1.2" fill="#4a3626"/><circle cx="72" cy="78" r="1.1" fill="#4a3626"/>
    <path d="M24 38 L28 31 L31 37 L35 30 L38 37 L43 31 L46 38 L51 33 L54 40" fill="#5a4630" opacity=".7"/>
    ${bolt('25,37 29,29 32,36 36,28 39,36 44,30 47,38 52,32 55,40',u)}
    <path d="M28 40 C 22 36, 14 38, 10 44 L4 50 C 2 52, 3 55, 6 56 L14 58 C 20 60, 28 58, 32 52 C 34 46, 32 42, 28 40 Z" fill="${u('fur')}" ${ln('#3a2a1a')}/>
    <path d="M4 50 C 2 52, 3 55, 6 56 L14 58 C 12 54, 10 50, 9 47 Z" fill="#3a2c20"/>
    <ellipse cx="25.5" cy="34" rx="3.6" ry="5.2" transform="rotate(-18 25.5 34)" fill="${u('fur')}" ${ln('#3a2a1a')}/>
    <ellipse cx="25.8" cy="34.6" rx="1.8" ry="3" transform="rotate(-18 25.8 34.6)" fill="#5a4630"/>
    ${reye(16.5,45.5,1.8,'#7fe3ff')}
    <circle cx="16.5" cy="45.5" r="3.4" fill="#7fe3ff" opacity=".25" filter="${u('glow')}"/>
    <circle cx="4.4" cy="50.6" r="1.5" fill="#0d0907"/>
    <path d="M5 55 C 10 57, 16 57.5, 21 56" stroke="#120c08" stroke-width=".8" fill="none"/>
    <path d="M9 55.5 L9.8 58 L10.8 55.8 Z" fill="#fff"/>
    ${bolt('20,24 23,28 21,29 25,33',u,1.1)}${bolt('34,22 31,26 34,27 31,31',u,1.1)}`}},

  // Rùa Galápagos — mai là các phiến đá ghép, pha lê mọc trên lưng, chân cột vảy sần
  stone: { shadow:40, defs:g=>
      rg(g('shell'),['#b5ada3','#8a8279','#57514b'],.45,.3,.8) + lg(g('skin'),['#8d8678','#6b6559','#545046']) + lg(g('crys'),['#e6fbff','#8fd8f0','#5aa6d6'],1,1),
    draw:u=>{
      const plates=[[46,38],[60,36],[72,44],[36,48],[52,50],[67,55],[80,58],[28,60],[42,62],[57,64],[72,67]];
      return `
    <path d="M27 70 L24 90 L33 90 L35 72 Z M70 70 L69 90 L78 90 L79 70 Z" fill="${u('skin')}" ${ln('#2e2a24')}/>
    <path d="M24 90 l2 -3 l2 3 l2 -3 l2 3 M69 90 l2 -3 l2 3 l2 -3 l2 3" stroke="#3a362e" stroke-width=".7" fill="none"/>
    <path d="M24 64 C 18 58, 12 54, 8 54 C 3 54, 1 58, 2 61 C 4 65, 10 66, 16 66 C 20 68, 24 70, 27 70 Z" fill="${u('skin')}" ${ln('#2e2a24')}/>
    <path d="M10 60 C 14 61, 18 62, 22 64 M12 63 C 16 64, 20 66, 24 67" stroke="#3e3a32" stroke-width=".6" fill="none" opacity=".7"/>
    <path d="M2 60.5 C 4 61.5, 6 61.5, 8 61" stroke="#1e1b16" stroke-width=".7" fill="none"/>
    ${reye(7.5,57.2,1.4,'#3a2c18')}
    <path d="M19 72 C 17 46, 37 28, 55 28 C 75 28, 90 46, 88 72 C 70 77, 38 77, 19 72 Z" fill="${u('shell')}" ${ln('#2a2622')}/>
    ${plates.map(([x,y],i)=>`<polygon points="${[0,1,2,3,4,5].map(k=>{const a=k*Math.PI/3+0.3, r=5.4+(i%3)*0.5; return (x+Math.cos(a)*r).toFixed(1)+','+(y+Math.sin(a)*r*0.82).toFixed(1);}).join(' ')}" fill="#9d958b" fill-opacity="${0.35+(i%3)*0.12}" ${ln('#4a443d',0.8)}/>`).join('')}
    <path d="M20 70 C 40 74, 68 74, 88 70" stroke="#3a352f" stroke-width="1.4" fill="none"/>
    <path d="M26 72 l2 -4 M36 73.5 l1 -4 M48 74 l0 -4 M60 74 l-1 -4 M72 73 l-2 -4 M82 71.5 l-2 -4" stroke="#3a352f" stroke-width=".8"/>
    <path d="M38 44 L42 50 M64 40 L60 47 M50 58 L54 62" stroke="#3a352f" stroke-width=".7" opacity=".7"/>
    <path d="M50 31 L53 12 L58 30 Z" fill="${u('crys')}" ${ln('#2d6a8a',0.7)}/>
    <path d="M44 34 L42 20 L50 32 Z" fill="${u('crys')}" ${ln('#2d6a8a',0.7)}/>
    <path d="M58 32 L67 18 L64 34 Z" fill="${u('crys')}" ${ln('#2d6a8a',0.7)}/>
    <path d="M53 14 L54.5 29" stroke="#fff" stroke-width=".7" opacity=".85"/>
    <circle cx="53" cy="22" r="7" fill="#bff0ff" opacity=".18" filter="${u('glow')}"/>`}},

  // Chim én — lưng xanh đen óng, họng gạch, đuôi chẻ; gió cuốn theo cánh
  zephyr: { shadow:20, float:true, defs:g=>
      lg(g('back'),['#3d5fb0','#1d2a5c','#141c3e'],1,1) + lg(g('belly'),['#f3e6d4','#e8d5bd']),
    draw:u=>`
    <path d="M60 30 C 72 24, 86 22, 98 26 M64 46 C 76 44, 88 46, 98 52 M78 60 C 86 62, 94 66, 99 72" stroke="#c4b5fd" stroke-width="1.3" fill="none" opacity=".75" stroke-linecap="round"/>
    <path d="M92 14 C 98 16, 99 22, 95 24 C 92 25, 90 22, 92 20" stroke="#e4dcff" stroke-width="1.1" fill="none" opacity=".85"/>
    <path d="M50 46 C 58 30, 72 16, 94 8 C 84 18, 75 30, 63 46 Z" fill="${u('back')}" ${ln('#0c1028',0.8)}/>
    <path d="M60 40 C 68 30, 78 20, 92 10 M56 43 C 64 34, 72 26, 84 16" stroke="#5a7cd0" stroke-width=".5" fill="none" opacity=".7"/>
    <path d="M71 54 C 81 52, 91 46, 99 39 C 93 48, 87 54, 80 57 C 88 58, 95 62, 99 67 C 90 64, 80 60, 71 57.5 Z" fill="${u('back')}" ${ln('#0c1028',0.8)}/>
    <path d="M13 46 C 21 40, 37 40, 53 45.5 C 61 48.5, 69 51.5, 75 54 C 65 56, 55 58, 45 58 C 31 58, 19 54, 13 46 Z" fill="${u('back')}" ${ln('#0c1028',0.8)}/>
    <path d="M17 50 C 27 56, 43 58, 60 55.5 C 50 57.5, 40 58.4, 32 58 C 24 57, 19 54, 17 50 Z" fill="${u('belly')}"/>
    <path d="M13 46.5 C 15 50, 19 52.6, 25 53.4 C 23 50, 19.5 47.5, 16 45 Z" fill="#b5482a"/>
    <path d="M14 43.6 C 16 42, 19 41.6, 21 42.4" stroke="#a83a20" stroke-width="1.1" fill="none"/>
    <path d="M7.5 46 L13.2 44.2 L13.4 47.2 Z" fill="#141414"/>
    ${reye(16.3,44.2,1.25,'#1a1410')}
    <path d="M46 52 C 52 62, 60 71, 75 83 C 63 80, 52 70, 42 56 Z" fill="${u('back')}" ${ln('#0c1028',0.8)}/>
    <path d="M50 58 C 56 66, 62 72, 70 79" stroke="#5a7cd0" stroke-width=".5" fill="none" opacity=".7"/>`},

  // Tắc kè hoa — thân lá xanh, mào đầu và sọc là lửa, đuôi cuộn, bám cành có lá
  blazevine: { shadow:34, defs:g=>
      lg(g('skin'),['#9fd45a','#4f9e3a','#2f6e2a']) + lg(g('head'),['#a8dc62','#4f9e3a']),
    draw:u=>`
    <path d="M2 80 C 30 76, 60 79, 98 74" stroke="#4a2e1a" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M2 80 C 30 76, 60 79, 98 74" stroke="#7a5236" stroke-width="2" fill="none" opacity=".6" transform="translate(0 -1)"/>
    ${leaf(14,79,9,30)}${leaf(86,75,10,-150)}${leaf(52,79,7,60,'#78c24f')}
    <path d="M76 62 C 88 62, 93 72, 87 79 C 82 85, 73 80, 76 73 C 78 69, 84 70, 83 75" stroke="#2a5a22" stroke-width="5.4" fill="none" stroke-linecap="round"/>
    <path d="M76 62 C 88 62, 93 72, 87 79 C 82 85, 73 80, 76 73 C 78 69, 84 70, 83 75" stroke="${u('skin')}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M34 64 L31 70 L29 78 M33 70 L35 78" stroke="#2f6e2a" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    <path d="M23 54 C 29 40, 55 36, 70 45 C 78 51, 78 61, 70 66 C 56 72, 34 70, 25 64 Z" fill="${u('skin')}" ${ln('#1e3e18')}/>
    <path d="M27 48 C 37 38, 55 36, 69 44" stroke="#ff8a3d" stroke-width="1.2" fill="none"/>
    ${[30,36,42,48,54,60,66].map((x,i)=>`<path d="M${x-2} ${44-Math.sin((x-24)/46*Math.PI)*6+1} l2 -4 l2 4 Z" fill="${u('flame')}"/>`).join('')}
    <path d="M38 46 C 40 54, 40 62, 37 68 M48 44 C 50 52, 50 62, 48 69 M58 45 C 60 53, 60 61, 58 67" stroke="#ff6b2a" stroke-width="2.2" fill="none" opacity=".75" stroke-linecap="round"/>
    <circle cx="44" cy="56" r=".9" fill="#d8f5a0"/><circle cx="53" cy="52" r=".8" fill="#d8f5a0"/><circle cx="62" cy="58" r=".9" fill="#d8f5a0"/>
    <path d="M64 64 L67 71 L68 78 M66 71 L63 78" stroke="#2f6e2a" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    <path d="M27 50 C 21 41, 15 37, 11 40 L5 49 C 4 55, 10 59, 18 59 C 24 59, 28 55, 27 50 Z" fill="${u('head')}" ${ln('#1e3e18')}/>
    <path d="M12 39.5 C 12 31, 19 26, 24 30 C 27 36, 27 44, 27 50 C 23 44, 18 40, 12 39.5 Z" fill="${u('flame')}" ${ln('#8a2a10',0.6)}/>
    ${flame(u,19,30,9,-15)}
    <path d="M5.5 52 C 10 55, 16 56, 22 55" stroke="#1e3e18" stroke-width=".8" fill="none"/>
    <circle cx="14" cy="47" r="4.6" fill="${u('skin')}" ${ln('#1e3e18',0.7)}/>
    <circle cx="14" cy="47" r="3" fill="none" stroke="#3a7a2e" stroke-width=".6"/>
    ${reye(13.2,46.6,1.3,'#e8b020')}`},

  // Cá chép koi Kohaku — thân trắng ngọc, mảng đỏ rực như than hồng, hơi nước bốc lên
  steamkoi: { shadow:30, float:true, defs:g=>
      lg(g('body'),['#ffffff','#f3ece4','#d9cfc4']) + rg(g('red'),['#ffb070','#f04a24','#a8200e'],.4,.35,.8) + lg(g('fin'),['rgba(255,240,230,.85)','rgba(255,160,120,.45)'],1,0),
    draw:u=>{
      let scales='';
      for(let y=41;y<=61;y+=3.6) for(let x=20+((y*10)%7);x<=74;x+=4.6) scales += `M${x.toFixed(1)} ${y.toFixed(1)} q2.3 -2.4 4.6 0 `;
      return `
    <defs><clipPath id="koiclip"><path d="M6 50 C 10 40, 26 34, 46 36 C 62 38, 74 44, 80 50 C 74 56, 62 62, 46 64 C 26 66, 10 60, 6 50 Z"/></clipPath></defs>
    <path d="M58 30 C 54 24, 60 20, 56 14 M66 32 C 64 26, 70 22, 67 16 M48 32 C 46 27, 50 23, 47 19" stroke="#fff" stroke-width="2.2" fill="none" opacity=".35" stroke-linecap="round"/>
    <path d="M78 50 C 86 40, 93 34, 98 29 C 96 41, 94 45, 90 50 C 94 54, 96 59, 98 71 C 93 66, 86 60, 78 50 Z" fill="${u('fin')}" ${ln('#c9b4a4',0.6)}/>
    <path d="M82 50 L95 34 M84 50 L96 66 M86 49 L97 42 M86 51 L97 58" stroke="#e8a080" stroke-width=".4" opacity=".7"/>
    <path d="M36 37 C 44 27, 58 27, 67 40 C 57 38, 46 37, 36 37 Z" fill="${u('fin')}" ${ln('#c9b4a4',0.6)}/>
    <path d="M6 50 C 10 40, 26 34, 46 36 C 62 38, 74 44, 80 50 C 74 56, 62 62, 46 64 C 26 66, 10 60, 6 50 Z" fill="${u('body')}" ${ln('#8a7a6e',0.8)}/>
    <g clip-path="url(#koiclip)">
      <path d="M22 36 C 30 34, 44 34, 50 40 C 48 46, 38 47, 30 45 C 24 43, 21 40, 22 36 Z" fill="${u('red')}"/>
      <path d="M52 38 C 60 39, 68 43, 72 48 C 66 52, 58 51, 54 47 Z" fill="${u('red')}"/>
      <path d="M8 44 C 12 40, 18 39, 20 42 C 18 46, 13 47, 9 47 Z" fill="${u('red')}"/>
      <path d="${scales}" stroke="#000" stroke-opacity=".12" stroke-width=".5" fill="none"/>
      <path d="M8 56 C 26 63, 50 63, 78 52" stroke="#fff" stroke-width="3" opacity=".5" fill="none"/>
    </g>
    <circle cx="36" cy="40" r="7" fill="#ff7a3a" opacity=".22" filter="${u('glow')}"/>
    <path d="M24 58 C 22 66, 18 72, 13 74 C 15 66, 18 61, 20 57 Z" fill="${u('fin')}" ${ln('#c9b4a4',0.6)}/>
    <path d="M50 62 C 50 68, 47 72, 44 74 C 44 68, 45 65, 46 62 Z" fill="${u('fin')}" ${ln('#c9b4a4',0.6)}/>
    <path d="M20 42 C 23 46, 23 53, 20 57" stroke="#b8a89c" stroke-width=".7" fill="none"/>
    ${reye(13.5,46.5,1.6,'#2a1a10')}
    <path d="M6 50 C 7 51.5, 8.5 52, 10 51.6" stroke="#7a6a5e" stroke-width=".7" fill="none"/>
    <path d="M7.5 51.4 C 4.5 54, 3.5 58, 5.5 61 M9 51.8 C 8 55, 8.6 57.4, 10.4 59" stroke="#b8a89c" stroke-width=".7" fill="none"/>
    <ellipse cx="44" cy="88" rx="30" ry="3" fill="none" stroke="#9fe6ff" stroke-width="1" opacity=".6"/>
    <path d="M24 86 C 28 80, 32 84, 34 80 M58 86 C 60 81, 64 84, 66 80" stroke="#9fe6ff" stroke-width="1.1" fill="none" opacity=".6"/>`}},

  // Hổ — lông cam vằn đen, một số vằn phát sáng như tia điện, nanh lộ; chóp đuôi toé lửa điện
  plasmafang: { shadow:34, defs:g=>
      lg(g('fur'),['#d9661c','#ee8a34','#f6c08a']) + lg(g('head'),['#e27824','#f2a35a'],1,0),
    draw:u=>{
      const stripes=['M40 41 C 42 47, 41 53, 38 57','M47 40 C 49 47, 48 54, 45 60','M54 40 C 56 46, 56 52, 53 58','M61 41 C 63 47, 63 54, 60 61','M68 43 C 70 49, 70 55, 68 61','M75 46 C 77 51, 77 56, 75 60'];
      return `
    <path d="M85 54 C 92 52, 96 46, 96 38 C 96 32, 93 28, 90 27" stroke="#c45a18" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    <path d="M93 46 l2 -1 M95 40 l2 0 M95 34 l2 1" stroke="#1a0e08" stroke-width="1.6"/>
    ${bolt('90,27 88,22 91,21 89,16',u,1.2)}
    <path d="M37 64 L36 90 L41 90 L43 66 Z M66 62 L67 90 L72 90 L71 64 Z" fill="#9a4a14"/>
    <path d="M26 48 C 32 38, 52 36, 66 38 C 80 40, 88 48, 86 60 C 84 68, 76 70, 66 68 L40 68 C 30 68, 24 60, 26 48 Z" fill="${u('fur')}" ${ln('#4a1e08')}/>
    <path d="M32 62 C 44 68, 62 68, 80 64 C 66 66, 48 66, 32 60 Z" fill="#fbecd8"/>
    ${stripes.map((d,i)=>`<path d="${d}" stroke="${i%2?'#1a0e08':'#fff6b0'}" stroke-width="${i%2?2.2:1.6}" fill="none" stroke-linecap="round" ${i%2?'':`filter="${u('glow')}"`}/>`).join('')}
    ${flame(u,40,41,10,28)}${flame(u,48,39,13,26)}${flame(u,56,39,14,24)}${flame(u,64,40,13,24)}${flame(u,72,43,10,30)}
    <path d="M68 58 C 78 60, 82 66, 78 72 L76 90 L69 91 L69 74 Z" fill="${u('fur')}" ${ln('#4a1e08')}/>
    <path d="M71 66 C 74 68, 76 70, 77 73 M70 74 L76 75" stroke="#1a0e08" stroke-width="1.4" fill="none"/>
    <path d="M31 60 L29 90 L36 91 L38 64 Z" fill="${u('fur')}" ${ln('#4a1e08')}/>
    <path d="M29.4 86 L29 90.5 L36 91 L36.3 86 Z M69 86 L69 91 L76 90 L76.4 86 Z" fill="#fbecd8"/>
    <path d="M32 70 L37 71 M31 76 L36 77" stroke="#1a0e08" stroke-width="1.3"/>
    <path d="M30 37 C 26 31, 16 31, 10 37 C 6 41, 4 47, 6 51 C 8 55, 14 57, 22 57 C 28 55, 32 49, 32 43 C 32 41, 31 39, 30 37 Z" fill="${u('head')}" ${ln('#4a1e08')}/>
    <path d="M22 57 C 26 56, 30 54, 33 50 C 32 56, 26 60, 20 59 Z" fill="#fbecd8"/>
    <path d="M5 50 C 8 54, 14 56, 20 55 C 16 52, 10 51, 5 50 Z" fill="#fbecd8"/>
    <path d="M24 34 C 22 28, 26 25, 30 27 C 31 30, 31 33, 29 35 Z" fill="${u('head')}" ${ln('#4a1e08')}/>
    <path d="M26 31 C 26 29, 28 28, 29 29.5" stroke="#fff" stroke-width="1" fill="none"/>
    <path d="M18 33 C 18 36, 17 38, 15 39 M22 34 C 23 37, 22 40, 20 42 M27 40 C 25 43, 25 46, 27 48" stroke="#1a0e08" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    <path d="M13 41 C 15 40, 18 40.5, 20 42" stroke="#1a0e08" stroke-width=".8" fill="none"/>
    ${reye(15.5,43.5,1.7,'#e0a020')}
    <path d="M5.5 46 C 6.5 45, 8 45, 8.6 46.4 L7 48 Z" fill="#d88a8a" ${ln('#3a1a10',0.5)}/>
    <path d="M7 48 L7.6 51 M6 52 C 9 53.5, 13 53.5, 16 52" stroke="#3a1a10" stroke-width=".7" fill="none"/>
    <path d="M9.5 52.6 L10.6 59 L12.2 52.8 Z" fill="#fffaf0" ${ln('#7a6a5a',0.4)}/>
    <path d="M12 49 L2 47 M12 50 L1 51" stroke="#fff" stroke-width=".35" opacity=".8"/>`}},

  // Ốc mượn hồn — càng và chân đỏ cam, vỏ là núi lửa đá có dung nham chảy và khói
  magmashell: { shadow:38, defs:g=>
      rg(g('shell'),['#8a8178','#5e5650','#3a3430'],.45,.3,.85) + lg(g('crab'),['#ff8a4a','#d8461e','#9a2a10']) + lg(g('lava'),['#fff2a0','#ffb347','#ff4d2e']),
    draw:u=>`
    <path d="M62 24 C 60 16, 66 12, 64 6 M68 22 C 70 14, 76 14, 74 6" stroke="#9a948e" stroke-width="2.6" fill="none" opacity=".45" stroke-linecap="round"/>
    <path d="M44 74 L52 90 M50 72 L60 90 M56 74 L70 90" stroke="#9a2a10" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M40 80 C 36 60, 46 36, 60 27 C 68 22, 76 25, 81 33 C 90 49, 90 70, 82 82 C 70 87, 50 87, 40 80 Z" fill="${u('shell')}" ${ln('#1e1a16')}/>
    <path d="M46 70 C 52 54, 66 44, 80 48 M50 78 C 58 66, 70 60, 84 64 M54 48 C 60 38, 68 32, 76 32" stroke="#2a2420" stroke-width="1" fill="none" opacity=".8"/>
    <path d="M62 32 L60 42 L64 48 L61 58 L66 66 M74 38 L76 50 L72 56" stroke="#ff4d2e" stroke-width="3.6" fill="none" stroke-linejoin="round" opacity=".5" filter="${u('glow')}"/>
    <path d="M62 32 L60 42 L64 48 L61 58 L66 66 M74 38 L76 50 L72 56" stroke="#ffd166" stroke-width="1.3" fill="none" stroke-linejoin="round"/>
    <path d="M58 28 C 62 24, 72 23, 76 27 C 72 31, 62 32, 58 28 Z" fill="${u('lava')}" ${ln('#7a1a08',0.6)} filter="${u('glow')}"/>
    <circle cx="66" cy="19" r="1.8" fill="#ffb347" filter="${u('glow')}"/><circle cx="60" cy="16" r="1.1" fill="#ffd166"/>
    <path d="M28 70 C 30 60, 38 56, 45 60 L45 80 C 38 82, 30 78, 28 70 Z" fill="${u('crab')}" ${ln('#4a1406')}/>
    <path d="M36 78 L30 86 L26 90 M40 80 L38 88 L35 91" stroke="#c83c18" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M36 78 L30 86 L26 90 M40 80 L38 88 L35 91" stroke="#4a1406" stroke-width=".5" fill="none" opacity=".6"/>
    <path d="M31 66 C 22 62, 11 63, 8 69 C 6 75, 12 79, 20 77 C 26 75, 30 71, 32 69 Z" fill="${u('crab')}" ${ln('#4a1406')}/>
    <path d="M8 69 C 4 67, 2 70, 4 72 C 6 72, 8 71, 9 70.5" fill="${u('crab')}" ${ln('#4a1406',0.7)}/>
    <path d="M9 71 C 12 72, 16 72, 19 71" stroke="#4a1406" stroke-width=".7" fill="none"/>
    <circle cx="14" cy="67" r=".7" fill="#ffd0a8"/><circle cx="18" cy="69" r=".7" fill="#ffd0a8"/><circle cx="22" cy="67" r=".6" fill="#ffd0a8"/>
    <path d="M33 61 L28 46 M36 60 L34 45" stroke="#c83c18" stroke-width="1.4"/>
    <circle cx="28" cy="45" r="1.9" fill="#120806"/><circle cx="34" cy="44" r="1.9" fill="#120806"/>
    <circle cx="27.4" cy="44.3" r=".6" fill="#fff"/><circle cx="33.4" cy="43.3" r=".6" fill="#fff"/>
    <path d="M30 58 C 20 50, 12 44, 4 42 M32 58 C 24 48, 18 40, 12 34" stroke="#c83c18" stroke-width=".6" fill="none"/>`},

  // Diều hâu đuôi đỏ — đậu trên cành, bụng sọc, đuôi và đầu cánh bốc lửa, gió xoáy quanh
  cinderhawk: { shadow:24, defs:g=>
      lg(g('wing'),['#7a5236','#5a3a24','#3a2416'],1,1) + lg(g('belly'),['#f6ead8','#e8d4b8']) + lg(g('head'),['#8a6040','#6a4630']),
    draw:u=>`
    <path d="M14 30 C 6 40, 8 54, 18 58 C 12 50, 12 40, 18 34 M84 38 C 94 46, 94 60, 84 66 C 88 58, 88 50, 82 44" stroke="#c4b5fd" stroke-width="1.3" fill="none" opacity=".75" stroke-linecap="round"/>
    <path d="M60 70 L72 93 L64 95 L55 76 Z" fill="${u('flame')}" ${ln('#7a1a08',0.6)}/>
    ${flame(u,70,94,9,150)}${flame(u,65,95,7,165)}
    <path d="M58 72 L67 92 M60 72 L69 90" stroke="#ffd166" stroke-width=".5" opacity=".8"/>
    <path d="M18 86 C 40 84, 70 86, 96 82" stroke="#4a2e1a" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    <path d="M30 40 C 40 32, 54 36, 60 48 C 66 60, 64 74, 56 80 C 48 84, 38 78, 34 68 C 30 58, 28 48, 30 40 Z" fill="${u('belly')}" ${ln('#4a3020')}/>
    <path d="M36 56 l2 2 M42 58 l2 2 M38 64 l2 2 M46 64 l2 2 M42 70 l2 2 M50 70 l2 2 M48 76 l2 2" stroke="#6a4630" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M34 60 C 40 63, 48 62, 56 58" stroke="#6a4630" stroke-width="1.6" fill="none" opacity=".55"/>
    <path d="M40 40 C 54 38, 66 48, 70 62 C 72 72, 68 80, 64 84 C 58 74, 50 62, 42 54 Z" fill="${u('wing')}" ${ln('#2a180e')}/>
    <path d="M46 48 C 54 50, 60 56, 64 64 M50 54 C 56 60, 60 66, 64 74 M44 44 C 52 44, 60 48, 66 56" stroke="#c49a70" stroke-width=".6" fill="none" opacity=".8"/>
    ${flame(u,47,41,12,-20)}${flame(u,55,44,15,10)}${flame(u,62,50,16,30)}${flame(u,67,58,14,50)}
    ${flame(u,64,84,9,170)}${flame(u,67,79,8,150)}${flame(u,69,72,7,130)}
    <path d="M38 82 l-3 5 M40 82 l0 6 M42 82 l2 5" stroke="#e8b830" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M30 40 C 26 30, 32 22, 40 22 C 46 22, 50 28, 48 36 C 44 40, 36 42, 30 40 Z" fill="${u('head')}" ${ln('#2a180e')}/>
    <path d="M30 40 C 32 36, 36 35, 40 36 C 38 39, 34 41, 30 40 Z" fill="#f6ead8"/>
    <path d="M31 30 C 27 29.5, 22.5 31.5, 22 36 C 23.6 34.4, 25.6 34, 27.6 34.8 L31.4 34 Z" fill="#2a2420" ${ln('#0a0806',0.5)}/>
    <path d="M31 29.6 L31.6 34.2 L29 34 L28.6 30 Z" fill="#f0c030"/>
    <path d="M32.5 27.4 C 35 26.2, 38 26.4, 40 27.6" stroke="#2a180e" stroke-width="1" fill="none"/>
    ${reye(35.5,29.6,1.7,'#8a4a14')}`},

  // Rắn hổ mang chúa — mang bành như chiếc lá có gân và viền rêu, thân ô-liu khoang, giọt nước quanh
  mossnaga: { shadow:34, defs:g=>
      lg(g('hood'),['#8fd05a','#4f9a3a','#2e6a26']) + lg(g('scale'),['#6a7a3a','#4a5a28','#36421e']) + lg(g('belly'),['#e8e0a8','#c8c080']),
    draw:u=>{
      const coil='M86 86 C 70 94, 34 94, 22 86 C 12 79, 24 70, 44 72 C 60 74, 70 74, 62 64 C 56 58, 48 58, 48 48';
      return `
    <ellipse cx="54" cy="91" rx="40" ry="4" fill="none" stroke="#9fe6ff" stroke-width=".9" opacity=".6"/>
    <path d="${coil}" fill="none" stroke="#1e2410" stroke-width="12" stroke-linecap="round"/>
    <path d="${coil}" fill="none" stroke="${u('scale')}" stroke-width="10" stroke-linecap="round"/>
    <path d="${coil}" fill="none" stroke="#d8d090" stroke-width="10.2" stroke-dasharray="1.4 7" opacity=".55"/>
    <path d="M30 30 C 25 40, 28 56, 40 62 C 46 64.5, 52 64.5, 58 62 C 70 56, 73 40, 66 30 C 60 21, 36 21, 30 30 Z" fill="${u('hood')}" ${ln('#1e3e18')}/>
    <path d="M48 28 L48 62 M48 36 C 42 38, 36 42, 32 48 M48 44 C 42 46, 38 50, 35 55 M48 36 C 54 38, 60 42, 64 48 M48 44 C 54 46, 58 50, 61 55" stroke="#2a5a20" stroke-width=".8" fill="none" opacity=".85"/>
    <path d="M30 30 C 25 40, 28 56, 40 62 C 46 64.5, 52 64.5, 58 62 C 70 56, 73 40, 66 30" fill="none" stroke="#7cc95a" stroke-width="2.2" stroke-dasharray="1 2.2" opacity=".9"/>
    <path d="M42 50 C 44 56, 52 56, 54 50" stroke="#e8e0a8" stroke-width="5" fill="none" opacity=".5"/>
    <path d="M38 22 C 36 14, 42 8, 48 8 C 55 8, 60 14, 58 22 C 54 26.5, 42 26.5, 38 22 Z" fill="${u('scale')}" ${ln('#1e2410')}/>
    <path d="M42 22 C 45 24.5, 51 24.5, 54 22 C 53 25, 50 26, 48 26 C 46 26, 43 25, 42 22 Z" fill="${u('belly')}"/>
    <path d="M41 13 C 44 11, 52 11, 55 13" stroke="#36421e" stroke-width=".8" fill="none"/>
    ${reye(43.2,16.2,1.6,'#d8a020','slit')}${reye(52.8,16.2,1.6,'#d8a020','slit')}
    <circle cx="46.3" cy="21" r=".45" fill="#0a0a06"/><circle cx="49.7" cy="21" r=".45" fill="#0a0a06"/>
    <path d="M48 26 L48 31 M48 30 L46 33 M48 30 L50 33" stroke="#e0364a" stroke-width=".7" fill="none"/>
    ${leaf(26,34,8,200)}${leaf(70,34,8,-20)}${leaf(30,58,6,150,'#78c24f')}
    <path d="M20 46 C 18 49, 18 51, 20 52 C 22 51, 22 49, 20 46 Z M76 50 C 74 53, 74 55, 76 56 C 78 55, 78 53, 76 50 Z" fill="#9fe6ff" ${ln('#2d8ac0',0.5)}/>`}},

  // Nhím — mặt và bụng nâu nhạt, gai xanh rêu có đầu lóe điện, hồ quang giữa các gai
  thornspark: { shadow:34, defs:g=>
      lg(g('spines'),['#5a7a3a','#3a5228','#26361a']) + lg(g('face'),['#d8bc92','#b8966c']),
    draw:u=>{
      let spines='', tips='';
      for(let k=0;k<26;k++){
        const t=k/25, a=Math.PI*(1.05+t*0.95), cx=54, cy=70;
        const r1=30-(k%2)*2, r2=r1+9+(k%3)*1.5;
        const x1=cx+Math.cos(a)*r1*1.15, y1=cy+Math.sin(a)*r1, x2=cx+Math.cos(a)*r2*1.15, y2=cy+Math.sin(a)*r2;
        spines += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="${k%2?'#c8d8a0':'#2a3a1c'}" stroke-width="${k%2?1.1:1.6}" stroke-linecap="round"/>`;
        if(k%3===0) tips += `<circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="1.3" fill="#fff6b0" filter="${u('glow')}"/>`;
      }
      return `
    <path d="M20 66 C 18 46, 34 32, 54 32 C 74 32, 88 46, 88 64 C 88 72, 80 76, 70 76 L30 76 C 24 76, 20 72, 20 66 Z" fill="${u('spines')}" ${ln('#1a2410')}/>
    ${spines}
    <path d="M26 60 q4 -8 10 -12 M40 44 q8 -6 16 -6 M60 40 q10 2 16 10" stroke="#5a7a3a" stroke-width="1" fill="none" opacity=".8"/>
    ${tips}
    ${bolt('44,32 47,26 45,25 49,19',u,1)}${bolt('74,36 78,32 76,30 81,27',u,1)}
    ${leaf(58,36,7,-60)}${leaf(70,40,6,-30,'#78c24f')}
    <path d="M70 76 L72 82 L76 82 M40 76 L38 82 L42 82" stroke="#c88a7a" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M32 77 C 22 77, 14 73, 8 67 L3 65 C 2 63, 3 61, 5 61 C 10 59, 16 56, 22 55 C 26 59, 31 66, 32 77 Z" fill="${u('face')}" ${ln('#5a4026')}/>
    <path d="M22 76 L20 82 L24 82" stroke="#c88a7a" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="3.2" cy="62.5" r="1.7" fill="#120a06"/>
    <circle cx="23" cy="55.5" r="2.6" fill="#b8966c" ${ln('#5a4026',0.6)}/><circle cx="23" cy="55.5" r="1.3" fill="#8a6848"/>
    ${reye(13.5,60.3,1.7,'#120a06')}
    <path d="M5 64 C 9 66, 13 66.6, 17 66" stroke="#5a4026" stroke-width=".6" fill="none"/>`}},

  // Khỉ đột lưng bạc — chống tay đốt ngón, phiến đá trên vai/tay, rêu và cây non trên lưng
  mosstitan: { shadow:40, defs:g=>
      lg(g('fur'),['#3a3a3e','#26262a','#1a1a1c']) + lg(g('silver'),['#b8b8bc','#8a8a90']) + lg(g('rock'),['#b5ada3','#7a736b','#57514b'],1,1),
    draw:u=>`
    <path d="M62 66 C 54 70, 52 80, 56 90 L64 90 C 62 82, 64 74, 68 70 Z" fill="#1a1a1c"/>
    <path d="M40 46 C 46 60, 46 74, 44 88 L50 90 C 52 76, 52 60, 48 46 Z" fill="#1c1c1f"/>
    <path d="M28 40 C 38 24, 64 24, 76 37 C 86 47, 88 61, 82 71 C 76 77, 66 77, 60 73 L40 72 C 32 66, 25 52, 28 40 Z" fill="${u('fur')}" ${ln('#0a0a0c')}/>
    <path d="M50 30 C 60 28, 72 32, 78 40 C 82 46, 82 54, 78 58 C 72 52, 62 46, 52 44 Z" fill="${u('silver')}" opacity=".85"/>
    <path d="M44 30 C 52 24, 64 24, 72 30 C 66 32, 60 30, 54 34 C 50 32, 46 33, 44 30 Z" fill="#4f9a3a"/>
    <path d="M44 30 q3 -3 6 0 q3 -3 6 0 q3 -3 6 0 q3 -3 6 0" stroke="#7cc95a" stroke-width=".9" fill="none"/>
    <path d="M60 27 C 60 20, 62 16, 65 12" stroke="#5a3a22" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    ${leaf(65,12,6,-30,'#78c24f')}${leaf(63,17,5,190)}${leaf(52,27,6,-110)}
    <path d="M66 66 C 74 70, 76 80, 72 90 L62 90 C 64 82, 62 74, 60 70 Z" fill="${u('fur')}" ${ln('#0a0a0c')}/>
    <path d="M29 42 C 21 50, 19 64, 21 76 L19 88 C 21 92, 30 92, 32 88 L34 74 C 38 62, 40 52, 40 44 Z" fill="${u('fur')}" ${ln('#0a0a0c')}/>
    <path d="M23 52 L30 46 L38 50 L36 60 L26 62 Z" fill="${u('rock')}" ${ln('#2a2622',0.7)}/>
    <path d="M21 68 L28 64 L34 68 L32 78 L22 78 Z" fill="${u('rock')}" ${ln('#2a2622',0.7)}/>
    <path d="M34 34 L44 30 L50 36 L44 42 L34 42 Z" fill="${u('rock')}" ${ln('#2a2622',0.7)}/>
    <path d="M28 52 L32 56 M26 70 L29 74 M40 34 L44 38" stroke="#3a352f" stroke-width=".7"/>
    <path d="M19 88 C 22 91, 29 91, 32 88" stroke="#3a3a3e" stroke-width="1" fill="none"/>
    <path d="M31 33 C 27 25, 19 25, 13 29 C 8 33, 6 39, 8 44 C 10 50, 18 52, 24 50 C 30 46, 33 40, 31 33 Z" fill="${u('fur')}" ${ln('#0a0a0c')}/>
    <path d="M24 26 C 26 22, 31 23, 32 28" fill="#2a2a2e"/>
    <path d="M9 37 C 8 42, 10 47, 16 49 C 22 50, 25 46, 24 41 C 22 37, 14 35, 9 37 Z" fill="#141416"/>
    <path d="M10 35 C 14 33, 19 33, 23 35.6" stroke="#050506" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    ${reye(17.4,37.6,1.3,'#5a3a1a')}
    <ellipse cx="9.6" cy="42" rx="1.4" ry="1" fill="#050506"/><ellipse cx="13" cy="42.6" rx="1.1" ry=".8" fill="#050506"/>
    <path d="M10 46.6 C 13 47.6, 17 47.6, 20 46.6" stroke="#050506" stroke-width=".7" fill="none"/>`},

  // Cá mập trắng — lưng xám, bụng trắng, khe mang; đường bên là tia sét, mắt lóe điện
  stormfin: { shadow:34, float:true, defs:g=>
      lg(g('skin'),['#6a7a88','#8796a4','#a8b4c0']) + lg(g('fin'),['#5a6a78','#3e4c58'],1,1),
    draw:u=>`
    <path d="M84 48 C 88 38, 94 30, 99 23 C 98 34, 96 42, 92 48 C 95 54, 97 60, 98 67 C 92 61, 88 55, 84 50 Z" fill="${u('fin')}" ${ln('#1e2832',0.8)}/>
    <path d="M40 39 C 44 30, 48 22, 56 18 C 54 26, 54 34, 58 40 Z" fill="${u('fin')}" ${ln('#1e2832',0.8)}/>
    <path d="M70 44 C 72 41, 74 40, 76 40 C 75 42, 75 44, 76 46 Z M68 58 C 70 61, 72 62, 74 62 C 73 60, 73 58, 72 57 Z" fill="${u('fin')}"/>
    <path d="M4 52 C 10 42, 28 36, 52 38 C 66 39, 78 44, 86 48 C 80 54, 66 60, 50 62 C 30 64, 12 60, 4 52 Z" fill="${u('skin')}" ${ln('#1e2832',0.8)}/>
    <path d="M5 53 C 14 58, 34 60, 52 58 C 64 57, 76 52, 85 48.6 C 76 55, 62 61, 48 62.6 C 28 64, 11 59.5, 5 53 Z" fill="#f4f6f8"/>
    <path d="M23 46 C 24 49, 24 53, 23 56 M26 45.5 C 27 49, 27 53, 26 56.5 M29 45 C 30 49, 30 53, 29 57 M32 45 C 33 49, 33 53, 32 57" stroke="#3e4c58" stroke-width=".7" fill="none"/>
    ${bolt('34,49 42,47 46,51 54,48 60,51 68,48 76,50 84,48',u,1.4)}
    <path d="M30 58 C 28 66, 24 74, 17 79 C 21 70, 23 64, 23 58 Z" fill="${u('fin')}" ${ln('#1e2832',0.8)}/>
    <path d="M6 54.5 C 11 58, 17 58.4, 22 56.4" stroke="#1e2832" stroke-width=".8" fill="none"/>
    <path d="M8 56 L9 58.4 L10.2 56.6 L11.4 58.8 L12.6 56.9 L14 58.9 L15.2 56.9 L16.6 58.6 L18 56.6" fill="none" stroke="#fff" stroke-width=".6"/>
    <circle cx="14.5" cy="48" r="3.4" fill="#9fe6ff" opacity=".25" filter="${u('glow')}"/>
    ${reye(14.5,48,1.4,'#101418')}
    <path d="M60 20 l-3 4 l2 1 l-3 5" stroke="#fff6b0" stroke-width="1" fill="none" filter="${u('glow')}"/>
    <ellipse cx="46" cy="88" rx="32" ry="3" fill="none" stroke="#9fe6ff" stroke-width="1" opacity=".55"/>`},

  // Dê núi Ibex — sừng cong có đốt bằng đá, râu bay trong gió, đứng trên tảng đá lơ lửng
  skyboulder: { shadow:22, float:true, defs:g=>
      lg(g('fur'),['#8a6a46','#a8865c','#c4a882']) + lg(g('horn'),['#c8bfb2','#8a8279','#5e5650'],1,1) + lg(g('rock'),['#b5ada3','#7a736b','#4e4842'],1,1),
    draw:u=>`
    <path d="M6 72 C 16 68, 22 76, 32 72 M70 96 C 80 92, 88 98, 98 94 M2 88 C 10 84, 16 90, 24 86" stroke="#c4b5fd" stroke-width="1.2" fill="none" opacity=".8" stroke-linecap="round"/>
    <polygon points="14,78 30,71 62,71 86,77 82,87 62,96 36,96 18,90" fill="${u('rock')}" ${ln('#2a2622',0.9)}/>
    <polygon points="30,71 62,71 56,80 34,80" fill="#d0c8bd" opacity=".55"/>
    <path d="M34 80 L36 96 M56 80 L62 96 M56 80 L82 87" stroke="#3a352f" stroke-width=".7" opacity=".8"/>
    <path d="M38 62 L37 72 L40 72 L41 63 Z M64 60 L66 72 L69 72 L67 61 Z" fill="#5a4630"/>
    <path d="M64 46 C 70 44, 74 46, 75 50" stroke="#3a2a1a" stroke-width="1.6" fill="none"/>
    <path d="M30 48 C 34 40, 54 38, 66 42 C 74 44, 78 50, 76 58 C 74 62, 66 64, 58 62 L40 62 C 32 62, 28 56, 30 48 Z" fill="${u('fur')}" ${ln('#3a2a1a')}/>
    <path d="M36 58 C 44 62, 56 62, 66 60 C 56 59, 46 58, 38 55 Z" fill="#e8dcc6" opacity=".9"/>
    <path d="M66 52 C 72 54, 74 58, 72 62 L71 72 L68 72 L67 62 Z" fill="${u('fur')}" ${ln('#3a2a1a')}/>
    <path d="M34 56 L33 72 L36.6 72 L38.6 58 Z" fill="${u('fur')}" ${ln('#3a2a1a')}/>
    <path d="M33 70 L33 72 L36.6 72 L36.8 70 Z M68 70 L68 72 L71 72 L71 70 Z" fill="#1e1610"/>
    <path d="M34 46 C 30 40, 26 34, 22 32 C 18 30, 12 32, 10 36 L8 40 C 8 42, 10 44, 12 44 C 18 44, 24 46, 28 52 Z" fill="${u('fur')}" ${ln('#3a2a1a')}/>
    <path d="M12 44 C 13 50, 15 55, 18 58 C 17 52, 18 48, 19 44 Z" fill="#e4dcff" ${ln('#7a64d6',0.5)}/>
    <path d="M18 58 C 22 60, 26 59, 30 61" stroke="#c4b5fd" stroke-width=".9" fill="none" opacity=".85"/>
    <path d="M21 32 C 20 19, 32 10, 45 14 C 52 16, 55 23, 51 28.5 C 49 22, 41 18, 33 21.6 C 28.6 24, 26.4 28, 26 32 Z" fill="${u('horn')}" ${ln('#3a352f',0.8)}/>
    <path d="M25 24 l3 1.5 M28 19.6 l2.6 2.4 M32.6 16.4 l1.6 3 M37.6 15 l.6 3.2 M42.6 15.2 l-.6 3.2 M47.4 17.6 l-1.6 2.8" stroke="#4a443d" stroke-width="1.1" stroke-linecap="round"/>
    <path d="M26 33 L31 29 L30 35 Z" fill="#7a5a3a" ${ln('#3a2a1a',0.6)}/>
    ${reye(17,36.4,1.6,'#c89030','bar')}
    <ellipse cx="9" cy="39.4" rx=".9" ry=".6" fill="#1a1008"/>
    <path d="M8.6 41.6 C 10 42.6, 12 42.8, 14 42.4" stroke="#3a2a1a" stroke-width=".6" fill="none"/>
    <circle cx="80" cy="16" r="5" fill="#fff" opacity=".85"/><circle cx="87" cy="13" r="6" fill="#fff" opacity=".85"/><circle cx="93" cy="17" r="4" fill="#fff" opacity=".85"/>`},
};

/* Hình dự phòng (một quái chưa có hình riêng) */
function typeIcon(types, size=96){
  if(typeof types === 'string') types = [types];
  return `<svg class="creature-svg" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <circle cx="50" cy="55" r="30" fill="${PAL[types[0]] || PAL.rock}" ${ln('#1a1030',2)}/></svg>`;
}

// Defs dùng chung mỗi quái: gradient lửa và bộ lọc phát sáng (hồ quang, than hồng, pha lê)
function sharedDefs(id){
  return lg(`${id}-flame`, ['#ffe9a0','#ff8a3d','#e2362a'], 0, 1).replace('x1="0" y1="0" x2="0" y2="1"','x1="0" y1="1" x2="0" y2="0"') +
    `<filter id="${id}-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.1" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
}

// Thân vector của một quái (dùng làm bản vẽ gốc để dựng pixel art, và làm hình dự phòng khi sprite chưa sẵn sàng)
function creatureVector(def){
  const art = CREATURE_ART[def.id];
  const id = 'cr-' + def.id; // id gắn với loài: nhiều con cùng loài trên màn hình dùng chung định nghĩa giống hệt nhau
  const g = name=>`${id}-${name}`, u = name=>`url(#${id}-${name})`;
  const body = art.draw(u).replace(/id="koiclip"/g, `id="${id}-clip"`).replace(/url\(#koiclip\)/g, `url(#${id}-clip)`);
  return {defs:`${sharedDefs(id)}${art.defs(g)}`, body};
}

/* ======== PIXEL ART: thân tối màu than tím, phần nguyên tố (lửa, sét, lá, nước, pha lê, gió) phát sáng ========
   Bản vẽ vector được rasterize xuống lưới 64×64, thân lượng tử hoá về dải màu tối, viền đen 1px, ánh sáng hắt từ phần phát sáng;
   phần phát sáng có 2 khung hình (lửa bập bùng) và quầng sáng pixel. */
const SPRITE_N = 64;
const SPRITES = {}; // id -> {body, glow:[url0, url1]}
// Phần tử là "chi tiết nguyên tố" nếu dùng gradient/bộ lọc phát sáng hoặc màu nguyên tố
const GLOW_RX = /url\(#[^)]*-(flame|glow|aqua|crys|lava|spike|hood|red)\)|#(c4b5fd|e4dcff|9fe6ff|bff0ff|7cd9ff|e8fbff|4f9a3a|7cc95a|78c24f|5fae3e|ffd166|ffb347|ff4d2e|fff6b0|ff8a3d|ff6b2a|ff6b4a|fff)\b/i;
const tagGlow = s=>s.replace(/<(path|circle|ellipse|polygon|polyline|rect)\b([^>]*?)(\/?)>/g, (m,t,a,c)=>GLOW_RX.test(a) ? `<${t} class="gl"${a}${c}>` : m);

function spriteSvg(def, css){
  const v = creatureVector(def);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SPRITE_N}" height="${SPRITE_N}" viewBox="0 0 100 100"><style>${css}</style><defs>${v.defs}</defs>${tagGlow(v.body)}</svg>`;
}
function rasterize(svg){
  return new Promise((res, rej)=>{
    const img = new Image();
    img.onload = ()=>{ const c = document.createElement('canvas'); c.width = c.height = SPRITE_N;
      const x = c.getContext('2d'); x.drawImage(img, 0, 0); res(x.getImageData(0, 0, SPRITE_N, SPRITE_N).data); };
    img.onerror = rej;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}
function rgb2hsl(r,g,b){
  r/=255; g/=255; b/=255; const mx=Math.max(r,g,b), mn=Math.min(r,g,b), l=(mx+mn)/2, d=mx-mn;
  if(!d) return [0,0,l];
  const s = d/(1-Math.abs(2*l-1));
  const h = mx===r ? ((g-b)/d+6)%6 : mx===g ? (b-r)/d+2 : (r-g)/d+4;
  return [h*60, s, l];
}
function hsl2rgb(h,s,l){
  const c=(1-Math.abs(2*l-1))*s, x=c*(1-Math.abs((h/60)%2-1)), m=l-c/2;
  const [r,g,b] = h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];
  return [(r+m)*255, (g+m)*255, (b+m)*255].map(Math.round);
}
const DARK_L = [.06,.1,.15,.21,.28,.36,.45];
function darkTone(r,g,b, boost){ // màu thân → dải than tím (giữ chút sắc gốc để phân biệt loài)
  let [h,s,l] = rgb2hsl(r,g,b);
  const bin = Math.max(0, Math.min(6, Math.floor(l*4.6) + 1 + boost));
  let dh = ((268 - h + 540) % 360) - 180; // kéo sắc độ về tím than 55%
  return hsl2rgb((h + dh*0.8 + 360) % 360, 0.12 + s*0.2, DARK_L[bin]);
}
const toUrl = c=>new Promise(res=>c.toBlob(b=>res(URL.createObjectURL(b))));

async function buildSprite(def){
  const N = SPRITE_N, idx = (x,y)=>y*N+x, inside = (x,y)=>x>=0&&y>=0&&x<N&&y<N;
  FX_FRAME = 0;
  const bodyP = rasterize(spriteSvg(def, '.gl{display:none}'));
  const glowP = [0,1].map(f=>{ FX_FRAME = f; return rasterize(spriteSvg(def, '*:not(.gl){fill:#000 !important;stroke:#000 !important}')); });
  FX_FRAME = 0;
  const [B, G0, G1] = await Promise.all([bodyP, ...glowP]);
  const solid = new Uint8Array(N*N);
  for(let i=0;i<N*N;i++) solid[i] = B[i*4+3] >= 120 ? 1 : 0;
  const glowMask = G=>{ const m = new Uint8Array(N*N);
    for(let i=0;i<N*N;i++) m[i] = (G[i*4+3]>=96 && G[i*4]+G[i*4+1]+G[i*4+2] > 90) ? 1 : 0; return m; };
  const gm = [glowMask(G0), glowMask(G1)];

  // --- Thân ---
  const bc = document.createElement('canvas'); bc.width = bc.height = N;
  const bx = bc.getContext('2d'), bd = bx.createImageData(N, N), o = bd.data;
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){
    const i = idx(x,y);
    if(solid[i]){
      const top = y===0 || !solid[idx(x,y-1)];          // viền trên được chiếu sáng
      const bottom = y===N-1 || !solid[idx(x,y+1)];     // mép dưới chìm trong bóng
      let [r,g,b] = darkTone(B[i*4], B[i*4+1], B[i*4+2], top ? 1 : bottom ? -1 : 0);
      let near = null; // ánh sáng hắt từ phần phát sáng gần nhất (bán kính 2)
      for(let dy=-2; dy<=2 && !near; dy++) for(let dx=-2; dx<=2 && !near; dx++){
        const j = idx(x+dx, y+dy);
        if(inside(x+dx,y+dy) && gm[0][j] && Math.abs(dx)+Math.abs(dy) <= 3) near = j;
      }
      if(near!==null){ const k = 0.42; r = r*(1-k)+G0[near*4]*k; g = g*(1-k)+G0[near*4+1]*k; b = b*(1-k)+G0[near*4+2]*k; }
      o.set([r,g,b,255], i*4);
    } else if([[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>inside(x+dx,y+dy) && solid[idx(x+dx,y+dy)])){
      o.set([11,7,18,255], i*4); // viền đen 1px
    }
  }
  bx.putImageData(bd, 0, 0);

  // --- Phần phát sáng: màu lượng tử hoá + quầng sáng pixel ---
  const glow = await Promise.all([G0, G1].map((G, f)=>{
    const c = document.createElement('canvas'); c.width = c.height = N;
    const cx = c.getContext('2d'), d = cx.createImageData(N, N), q = d.data, m = gm[f];
    const post = v=>Math.min(255, Math.round(v/40)*40 + 15);
    for(let y=0;y<N;y++) for(let x=0;x<N;x++){
      const i = idx(x,y);
      if(m[i]){ q.set([post(G[i*4]), post(G[i*4+1]), post(G[i*4+2]), 255], i*4); continue; }
      if(solid[i]) continue;
      let src = -1, dist = 9;
      for(let dy=-2; dy<=2; dy++) for(let dx=-2; dx<=2; dx++){
        const j = idx(x+dx,y+dy), dd = Math.max(Math.abs(dx),Math.abs(dy));
        if(inside(x+dx,y+dy) && m[j] && dd < dist){ dist = dd; src = j; }
      }
      if(src>=0) q.set([G[src*4], G[src*4+1], G[src*4+2], dist===1 ? 110 : 45], i*4);
    }
    cx.putImageData(d, 0, 0);
    return toUrl(c);
  }));
  SPRITES[def.id] = {body: await toUrl(bc), glow, actor: spriteActor(solid, o)};
}
/* Hình dáng quái cho pixelfx (o.actor): mặt nạ thân + màu điểm ảnh, gốc toạ độ ở chân (giữa lưới, mặt đất y≈92%).
   Hiệu ứng trạng thái/hồi máu bám theo đúng hình quái thay cho nhân vật mẫu. */
const SPRITE_FEET = [32, 59];
function spriteActor(solid, rgba){
  const N = SPRITE_N; let x0=N, y0=N, x1=-1, y1=-1;
  for(let y=0;y<N;y++) for(let x=0;x<N;x++) if(solid[y*N+x]){ x0=Math.min(x0,x); x1=Math.max(x1,x); y0=Math.min(y0,y); y1=Math.max(y1,y); }
  if(x1<0) return null;
  const w = x1-x0+1, h = y1-y0+1, data = new Uint8Array(w*h), pixels = new Uint32Array(w*h);
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    const i = (y+y0)*N + x+x0, j = y*w + x;
    if(!solid[i]) continue;
    data[j] = 1; pixels[j] = ((255<<24) | (rgba[i*4+2]<<16) | (rgba[i*4+1]<<8) | rgba[i*4]) >>> 0;
  }
  const x = x0-SPRITE_FEET[0], y = y0-SPRITE_FEET[1];
  return {mask:{w,h,data}, pixels, x, y, w, h, k:2, head:[x + Math.round(w*0.25), y], chest:[x + Math.round(w/2), y + Math.round(h*0.45)]};
}
/* Sprite vẽ bằng code (art/creatures/build_specs.py → codeart2d PixelSpec): assets/creatures/<id>/{body,g0,g1}.png.
   g0/g1 là hình đầy đủ (thân + phần phát sáng) ở hai khung lửa bập bùng, đặt chồng lên thân. */
function loadPixelSprite(def){
  const dir = `assets/creatures/${def.id}/`;
  return new Promise((res, rej)=>{
    const img = new Image();
    img.onload = ()=>{
      const N = SPRITE_N, c = document.createElement('canvas'); c.width = c.height = N;
      const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(img, 0, 0, N, N); // ảnh 96px → lưới 64 của pixelfx
      const o = x.getImageData(0, 0, N, N).data, solid = new Uint8Array(N*N);
      for(let i=0;i<N*N;i++) solid[i] = o[i*4+3] ? 1 : 0;
      SPRITES[def.id] = {body: dir+'body.png', glow:[dir+'g0.png', dir+'g1.png'], actor: spriteActor(solid, o)};
      res();
    };
    img.onerror = rej;
    img.src = dir + 'body.png';
  });
}
// Dựng sprite cho mọi quái (gọi một lần khi khởi động): ảnh pixel vẽ sẵn → sprite từ hình vector → giữ hình vector
function prepareSprites(){
  return Promise.all(CREATURES.filter(c=>CREATURE_ART[c.id]).map(c=>loadPixelSprite(c).catch(()=>buildSprite(c)).catch(()=>{})));
}

/* Hình đầy đủ của một quái. flip = true: quay mặt sang phải (quái phe người chơi). */
function creatureIcon(def, size=96, flip=false){
  const art = CREATURE_ART[def.id];
  if(!art) return typeIcon(def.types, size);
  const sp = SPRITES[def.id];
  const inner = sp
    ? `<image href="${sp.body}" width="100" height="100"/><image class="gl0" href="${sp.glow[0]}" width="100" height="100"/><image class="gl1" href="${sp.glow[1]}" width="100" height="100"/>`
    : (v=>`<defs>${v.defs}</defs>${v.body}`)(creatureVector(def));
  return `<svg class="creature-svg${sp?' pixel':''}${art.float?' floating':''}" data-cr="${def.id}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${def.name}">
    <ellipse class="cr-shadow" cx="50" cy="95" rx="${art.shadow}" ry="3.6" fill="#000" opacity=".35"/>
    <g${flip?' transform="translate(100 0) scale(-1 1)"':''}><g class="cr-body">${inner}</g></g></svg>`;
}

function typeLabel(types){
  if(typeof types === 'string') types = [types];
  return types.map(t=>TYPE_LABEL[t]).join(' / ');
}
