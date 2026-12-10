// Monster Arena — Danh sách quái (chỉ số gốc, hệ)
const CREATURES = [
  { id:'ember', name:'Emberfang', types:['fire'], hp:100, atk:56, def:40, spd:62, },
  { id:'thorn', name:'Thornbeast', types:['grass'], hp:112, atk:50, def:56, spd:40, },
  { id:'tide', name:'Tidecoil', types:['water'], hp:106, atk:48, def:50, spd:50, },
  { id:'volt', name:'Voltjaw', types:['electric'], hp:90, atk:60, def:36, spd:78, },
  { id:'stone', name:'Stonehide', types:['rock'], hp:122, atk:45, def:66, spd:30, },
  { id:'zephyr', name:'Zephyrwing', types:['wind'], hp:96, atk:52, def:42, spd:72, },

  { id:'blazevine', name:'Blazevine', types:['fire','grass'], hp:105, atk:58, def:45, spd:55, },
  { id:'steamkoi', name:'Steamkoi', types:['fire','water'], hp:110, atk:52, def:48, spd:58, },
  { id:'plasmafang', name:'Plasmafang', types:['fire','electric'], hp:95, atk:64, def:38, spd:72, },
  { id:'magmashell', name:'Magmashell', types:['fire','rock'], hp:125, atk:54, def:62, spd:28, },
  { id:'cinderhawk', name:'Cinderhawk', types:['fire','wind'], hp:92, atk:60, def:40, spd:75, },
  { id:'mossnaga', name:'Mossnaga', types:['grass','water'], hp:115, atk:50, def:52, spd:45, },
  { id:'thornspark', name:'Thornspark', types:['grass','electric'], hp:100, atk:55, def:48, spd:60, },
  { id:'mosstitan', name:'Mosstitan', types:['grass','rock'], hp:130, atk:48, def:68, spd:25, },
  { id:'stormfin', name:'Stormfin', types:['water','electric'], hp:98, atk:58, def:44, spd:65, },
  { id:'skyboulder', name:'Skyboulder', types:['rock','wind'], hp:108, atk:52, def:58, spd:50, },
];

function getCreature(id){ return CREATURES.find(c=>c.id===id); }
