// Quality-of-life add-on. Load AFTER the main <script> in index.html.
(()=>{
const css=`#qolDock{position:sticky;top:0;z-index:4;background:var(--bg);padding-top:6px;margin-bottom:14px;border-bottom:1px solid var(--line)}
#qolDock .tabs{margin:0;padding-bottom:8px}
#qolBar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding-bottom:8px;font-size:13px}
#qolBar .pill{font-size:12px;color:var(--text)}
#qolBar input,#qolBar select{background:#100e14;color:var(--text);border:1px solid var(--line);border-radius:9px;padding:6px}
#qolBar input{width:70px}#qolBar button{padding:6px 10px}#qolBar button:disabled{opacity:.4;cursor:default}
:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
form,.card{scroll-margin-top:130px}
@media(pointer:coarse){button,select{min-height:40px}}`;
document.head.insertAdjacentHTML("beforeend",`<style>${css}</style>`);
const tabs=document.getElementById("tabs"),dock=document.createElement("div");
dock.id="qolDock";tabs.before(dock);dock.append(tabs);
dock.insertAdjacentHTML("beforeend",`<div id="qolBar">
<span class="pill" id="qHp"></span><span class="pill" id="qCe"></span><span class="pill" id="qBp"></span><span class="pill" id="qRound"></span>
<select id="qRes" aria-label="Resource"><option value="hp">HP</option><option value="ce">CE</option><option value="blood">BP</option></select>
<input id="qAmt" type="number" min="1" value="5" aria-label="Amount">
<button id="qSub">− Spend</button><button id="qAdd">+ Restore</button>
<button class="primary" id="qTurn">Next turn</button><button id="qUndo" title="Ctrl+Z" disabled>Undo</button></div>`);
const $=id=>document.getElementById(id);

// Undo: remembers resources, actions, features, techniques, items, etc.
const keys=["resources","actions","round","features","techniques","combos","items","logs"];
const snap=()=>JSON.stringify(Object.fromEntries(keys.map(k=>[k,state[k]])));
let last=snap(),history=[];
function bar(){const r=state.resources;$("qHp").textContent=`HP ${r.hp}/${r.maxHp}${Number(r.tempHp)?` (+${r.tempHp})`:""}`;$("qCe").textContent=`CE ${r.ce}/${r.maxCe}`;$("qBp").textContent=`BP ${r.blood}/${r.maxBlood}`;$("qRound").textContent=`Round ${state.round}`;$("qUndo").disabled=!history.length}
const basePersist=persist;
persist=function(){const now=snap();if(now!==last){history.push(last);if(history.length>30)history.shift();last=now}basePersist();bar()};
function undo(){if(!history.length)return;last=history.pop();Object.assign(state,JSON.parse(last));persist();document.querySelectorAll("[data-path]").forEach(el=>el.value=pathGet(el.dataset.path)??"");renderAll();say("Last change undone.")}

function adjust(sign){const n=Math.floor(Number($("qAmt").value));if(!(n>0)){say("Enter an amount greater than zero.");return}changeResource($("qRes").value,sign*n)}
$("qSub").onclick=()=>adjust(-1);$("qAdd").onclick=()=>adjust(1);
$("qTurn").onclick=()=>newTurn();$("qUndo").onclick=undo;
saveNow=function(){persist();say("Saved in this browser.")};

// Remember the open tab
const baseGo=go;
go=function(page){baseGo(page);try{localStorage.setItem("qolTab",page)}catch(e){}};
try{const t=localStorage.getItem("qolTab");if(t&&$(t))baseGo(t)}catch(e){}

// Shortcuts: 1-7 tabs, Ctrl+S save, Ctrl+Z undo (not while typing)
document.addEventListener("keydown",e=>{const mod=e.ctrlKey||e.metaKey,key=e.key.toLowerCase();
if(mod&&key==="s"){e.preventDefault();saveNow();return}
if(e.target.closest("input,textarea,select"))return;
if(mod&&key==="z"){e.preventDefault();undo();return}
const b=!mod&&!e.altKey&&tabs.querySelectorAll("[data-page]")[Number(key)-1];if(b)go(b.dataset.page)});
bar();
})();
