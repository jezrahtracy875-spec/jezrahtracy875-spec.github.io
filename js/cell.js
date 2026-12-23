
(function(){
const P={membrane:["Cell membrane","Controls what enters and leaves the cell.",[300,240]],cytoplasm:["Cytoplasm","The jelly-like fluid where organelles sit and many reactions happen.",[180,262]],nucleus:["Nucleus","Holds the DNA, the cell's instruction library.",[145,205]],nucleolus:["Nucleolus","Inside the nucleus, it builds the parts of ribosomes.",[135,120]],mito:["Mitochondrion","Makes most of the cell's ATP energy through cellular respiration.",[285,62]],er:["Rough ER","Studded with ribosomes, it builds and folds proteins.",[226,78]],golgi:["Golgi apparatus","Packages and labels proteins for delivery.",[280,242]],lyso:["Lysosome","Breaks down waste and worn-out cell parts.",[90,252]]};
const ORDER=["mito","membrane","golgi","nucleus","lyso","cytoplasm","er","nucleolus"];
const D={placed:[],miss:0};let S=D,sel=null;
const root=document.getElementById("wwx-cell");
const $=i=>document.getElementById("lc-"+i);
function save(){window.__cB&&window.__cB.setState(S)}
function render(){const ch=$("ch");ch.innerHTML="";ORDER.forEach(k=>{const b=document.createElement("button");b.className="chip"+(S.placed.includes(k)?" used":"")+(sel===k?" sel":"");b.textContent=P[k][0];b.onclick=()=>{sel=k;$("msg").textContent="Now tap the "+P[k][0]+".";render()};ch.appendChild(b)});
root.querySelectorAll(".part").forEach(g=>g.classList.toggle("done",S.placed.includes(g.dataset.p)));
$("pins").innerHTML=S.placed.map(k=>`<text class="pin" x="${P[k][2][0]}" y="${P[k][2][1]}" text-anchor="middle">${P[k][0]}</text>`).join("");
$("sc").textContent=S.placed.length+"/8 · misses "+S.miss;
if(S.placed.length===8){const st=S.miss<=1?"★★★":S.miss<=3?"★★☆":"★☆☆";$("msg").innerHTML=`<div class="win">Cell Master ${st}</div>`}}
root.querySelectorAll(".part").forEach(g=>g.addEventListener("click",e=>{e.stopPropagation();if(!sel)return;const p=g.dataset.p;if(p===sel){S={...S,placed:[...S.placed,p]};$("msg").textContent="Yes! "+P[p][0]+": "+P[p][1];sel=null}else{S={...S,miss:S.miss+1};g.classList.remove("bad");void g.offsetWidth;g.classList.add("bad");$("msg").textContent="Not quite, that's not the "+P[sel][0]+". Try again!"}save();render()}));
$("rs").onclick=()=>{S={placed:[],miss:0};sel=null;$("msg").textContent="Tap a name, then tap that part of the cell.";save();render()};
render();
(async()=>{if(window.__cB){S=await window.__cB.getState(D)||D}render()})();
window.addEventListener("ww-c-state",e=>{if(e.detail&&e.detail.state){S=e.detail.state;render()}});
})();
