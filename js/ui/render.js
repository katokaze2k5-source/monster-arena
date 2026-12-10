// Monster Arena — Điều phối vẽ màn hình (render)
/* ============ RENDER ============ */
const app = document.getElementById('app');

function render(){
  if(state.phase==='select') renderSelect();
  else if(state.phase==='battle'){
    if(state.activeCount>1) renderMultiBattle();
    else renderBattle();
  }
  else if(state.phase==='learn') renderLearn();
  else if(state.phase==='roundclear'){
    if(state.pendingLearn.length) renderLearn(); else renderRoundClear();
  }
  else if(state.phase==='end') renderEnd();
  remountActiveFx();
}
