// Monster Arena — Biểu đồ mạng nhện (radar) chỉ số
/* ============ RADAR / "SPIDER-WEB" STAT CHART ============
   4-axis diamond chart (HP / ATK / DEF / SPD). Draws a solid polygon for `stats`,
   and optionally a dashed reference polygon for `compareStats` (e.g. the species
   record) so the player can see at a glance whether an individual beats the baseline. */
function renderRadarChart(stats, compareStats, size){
  size = size || 84;
  const axes = [
    {key:'hp',  label:'HP',  angle:0},
    {key:'atk', label:'ATK', angle:90},
    {key:'def', label:'DEF', angle:180},
    {key:'spd', label:'SPD', angle:270},
  ];
  const cx=50, cy=50, R=36;
  const allVals = axes.map(a=>stats[a.key]).concat(compareStats ? axes.map(a=>compareStats[a.key]) : []);
  const maxVal = Math.max(1, ...allVals) * 1.15;

  function pointFor(s, a){
    const r = Math.max(0.04, Math.min(1, s[a.key]/maxVal)) * R;
    const rad = (a.angle - 90) * Math.PI/180;
    return [cx + r*Math.cos(rad), cy + r*Math.sin(rad)];
  }

  const gridRings = [0.33,0.66,1].map(f=>{
    const pts = axes.map(a=>{
      const rad = (a.angle-90) * Math.PI/180;
      return (cx + f*R*Math.cos(rad)).toFixed(1) + ',' + (cy + f*R*Math.sin(rad)).toFixed(1);
    }).join(' ');
    return `<polygon points="${pts}" fill="none" stroke="#3a3070" stroke-width="1" opacity="0.6"/>`;
  }).join('');

  const axisLines = axes.map(a=>{
    const rad = (a.angle-90) * Math.PI/180;
    const x = cx + R*Math.cos(rad), y = cy + R*Math.sin(rad);
    return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#3a3070" stroke-width="1" opacity="0.6"/>`;
  }).join('');

  const axisLabels = axes.map(a=>{
    const rad = (a.angle-90) * Math.PI/180;
    const x = cx + (R+12)*Math.cos(rad), y = cy + (R+12)*Math.sin(rad);
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="9" fill="#8b85b8" text-anchor="middle" dominant-baseline="middle">${a.label}</text>`;
  }).join('');

  function polyFor(s, color, fillOpacity, dash){
    const pts = axes.map(a=>{ const [x,y]=pointFor(s,a); return x.toFixed(1)+','+y.toFixed(1); }).join(' ');
    return `<polygon points="${pts}" fill="${color}" fill-opacity="${fillOpacity}" stroke="${color}" stroke-width="2" ${dash?`stroke-dasharray="${dash}"`:''}/>`;
  }

  const comparePoly = compareStats ? polyFor(compareStats, '#8b85b8', 0.06, '3,3') : '';
  const mainPoly = polyFor(stats, 'var(--cyan)', 0.28, '');

  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" class="radar-chart">${gridRings}${axisLines}${comparePoly}${mainPoly}${axisLabels}</svg>`;
}
