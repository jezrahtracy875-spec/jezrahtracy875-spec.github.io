
function mdl(t){const e=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');let h='',inl=false;
 const il=s=>e(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\*(.+?)\*/g,'<i>$1</i>');
 for(const ln of t.split('\n')){let m;
  if(m=ln.match(/^(#{1,4}) (.*)/)){if(inl){h+='</ul>';inl=false}h+=`<h${m[1].length}>${il(m[2])}</h${m[1].length}>`}
  else if(m=ln.match(/^\s*(?:[-*]|\d+\.) (.*)/)){if(!inl){h+='<ul>';inl=true}h+=`<li>${il(m[1])}</li>`}
  else if(ln.trim()===''){if(inl){h+='</ul>';inl=false}}
  else if(/^---+$/.test(ln.trim()))h+='<hr>';
  else {if(inl){h+='</ul>';inl=false}h+=`<p>${il(ln)}</p>`}}
 return h}
window.WW_READ=function(k,done){const t=WW_TEXTS[k];if(!t)return;const r=document.getElementById('reader');
 const bar='<div class="rbar"><button class="rbtn" data-rtop="1">↑ Back to mandala</button><button class="rbtn" data-rclose="1">Close lesson ✕</button></div>';
 const mark='<div class="rbar rmark"><button class="go mark'+(done?' is-done':'')+'" data-mark="'+k+'" aria-pressed="'+!!done+'">'+(done?'Completed ✓ · tap to undo':'Mark lesson complete ✓')+'</button></div>';
 r.innerHTML=bar+'<div class="in">'+mdl(t)+'</div>'+mark+bar;r.classList.add('on');requestAnimationFrame(()=>r.scrollIntoView({behavior:'smooth',block:'start'}))};
document.addEventListener('click',e=>{const r=document.getElementById('reader');
 if(e.target.closest('[data-rtop]')){document.getElementById('mm').scrollIntoView({behavior:'smooth',block:'start'})}
 else if(e.target.closest('[data-rclose]')){r.classList.remove('on');r.innerHTML='';document.getElementById('mm').scrollIntoView({behavior:'smooth',block:'start'})}});

/* ---- Read aloud (natural device voices) ---- */
(function(){const SS=window.speechSynthesis;if(!SS)return;const LS=window['local'+'Storage'];
 let pref={};try{pref=JSON.parse(LS.getItem('ww-tts')||'{}')}catch(e){}
 let blocks=[],i=0,playing=false,paused=false,voices=[];
 const score=v=>{const n=v.name;let s=0;if(/premium/i.test(n))s+=6;if(/enhanced/i.test(n))s+=5;if(/siri/i.test(n))s+=4;if(/neural|natural|online/i.test(n))s+=4;if(/google/i.test(n))s+=2;if(/^(Ava|Zoe|Evan|Nathan|Samantha|Allison|Susan|Noelle|Tom|Joelle)/.test(n))s+=1;if(/compact|eloquence|novelty|bad news|bells|boing|bubbles|cellos|wobble|whisper|zarvox|trinoids|albert|organ|jester|superstar|grandpa|grandma|rocko|shelley|flo|reed|eddy|sandy/i.test(n))s-=8;if(/en-US/i.test(v.lang))s+=1;return s};
 function load(){voices=SS.getVoices().filter(v=>/^en/i.test(v.lang)).sort((a,b)=>score(b)-score(a));fill()}
 function cur(){return voices.find(v=>v.voiceURI===pref.v)||voices[0]}
 function fill(){const sel=document.getElementById('ttsv');if(!sel)return;sel.innerHTML=voices.map(v=>'<option value="'+v.voiceURI.replace(/"/g,'&quot;')+'">'+v.name+(score(v)>=4?' ★':'')+'</option>').join('');const c=cur();if(c)sel.value=c.voiceURI;const h=document.getElementById('ttsh');if(h)h.style.display=(c&&score(c)>=4)?'none':'block'}
 if(SS.onvoiceschanged!==undefined)SS.onvoiceschanged=load;
 function mark(){blocks.forEach((b,k)=>b.classList.toggle('tts-on',k===i&&playing));const b=blocks[i];if(b&&playing)b.scrollIntoView({behavior:'smooth',block:'center'})}
 function ui(){const p=document.getElementById('ttsp');if(p)p.textContent=playing&&!paused?'⏸ Pause':(paused?'▶ Resume':'▶ Listen');const n=document.getElementById('ttsn');if(n)n.textContent=blocks.length?(Math.min(i+1,blocks.length)+' / '+blocks.length):''}
 function say(){if(i>=blocks.length){stop();return}const t=(blocks[i].innerText||blocks[i].textContent||"").trim();if(!t){i++;return say()}
  const u=new SpeechSynthesisUtterance(t);const v=cur();if(v){u.voice=v;u.lang=v.lang}u.rate=+(pref.r||1);u.pitch=1;
  u.onend=()=>{if(!playing||paused)return;if(u._skip)return;i++;say()};u.onerror=()=>{};window.__ttsU=u;SS.speak(u);mark();ui()}
 function stop(){playing=false;paused=false;if(window.__ttsU)window.__ttsU._skip=true;SS.cancel();i=0;mark();ui()}
 function jump(d){if(window.__ttsU)window.__ttsU._skip=true;SS.cancel();i=Math.max(0,Math.min(blocks.length-1,i+d));if(playing){paused=false;say()}else{mark();ui()}}
 window.WW_TTS_STOP=stop;
 window.WW_TTS_INIT=function(r){stop();const box=r.querySelector('.in');blocks=[...box.querySelectorAll('h1,h2,h3,h4,p,li')].filter(b=>!/^\s*\[Illustration/i.test(b.textContent));i=0;
  const bar=document.createElement('div');bar.className='ttsbar';
  bar.innerHTML='<div class="ttsrow"><button class="rbtn" id="ttsp">▶ Listen</button><button class="rbtn" id="ttsb" aria-label="Back">⏮</button><button class="rbtn" id="ttsf" aria-label="Forward">⏭</button><button class="rbtn" id="ttss" aria-label="Stop">⏹</button><span id="ttsn"></span></div><div class="ttsrow"><select id="ttsv" aria-label="Voice"></select><select id="ttsr" aria-label="Speed"><option value="0.8">0.8×</option><option value="0.9">0.9×</option><option value="1">1×</option><option value="1.1">1.1×</option><option value="1.25">1.25×</option></select></div><p id="ttsh" class="ttshint">For the most natural voice: iPhone Settings → Accessibility → Spoken Content → Voices → English, then download an <b>Enhanced</b> or <b>Premium</b> voice (Ava, Zoe, Evan or Nathan sound great). Then reopen this page and pick it here.</p>';
  box.parentNode.insertBefore(bar,box);document.getElementById('ttsr').value=String(pref.r||1);load();ui();
  bar.addEventListener('click',e=>{const id=e.target.id;
   if(id==='ttsp'){if(!playing){playing=true;paused=false;say()}else if(!paused){paused=true;SS.pause();if(/iPhone|iPad/.test(navigator.userAgent)){if(window.__ttsU)window.__ttsU._skip=true;SS.cancel()}}else{paused=false;if(SS.paused&&SS.speaking)SS.resume();else say()}ui()}
   if(id==='ttsb')jump(-1);if(id==='ttsf')jump(1);if(id==='ttss')stop()});
  bar.addEventListener('change',e=>{if(e.target.id==='ttsv')pref.v=e.target.value;if(e.target.id==='ttsr')pref.r=e.target.value;try{LS.setItem('ww-tts',JSON.stringify(pref))}catch(x){}fill();if(playing&&!paused)jump(0)});
  box.addEventListener('click',e=>{const b=e.target.closest('p,li,h1,h2,h3,h4');const k=blocks.indexOf(b);if(k>=0&&playing){i=k;jump(0)}})};
 load();
 const orig=window.WW_READ;window.WW_READ=function(k,d){orig(k,d);const r=document.getElementById('reader');if(r&&r.classList.contains('on'))window.WW_TTS_INIT(r)};
 document.addEventListener('click',e=>{if(e.target.closest('[data-rclose]'))stop()},true);
})();
