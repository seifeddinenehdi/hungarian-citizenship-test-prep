'use strict';
{
/* ---------- data and saved progress ---------- */
const $=(s,e=document)=>e.querySelector(s),app=$('#app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bold=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>');
const KEY='hungarian-course-v1',blank=()=>({v:1,done:{},cards:{},rate:{},essays:{},step:{},mocks:[],start:'',exam:''});
let D,U={},S=blank(),noSave=false;
try{const r=JSON.parse(localStorage.getItem(KEY));if(r&&r.v===1)S={...blank(),...r}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){noSave=true}};
const iso=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dn=(d=new Date())=>Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);
const addDays=(n)=>{const d=new Date();d.setDate(d.getDate()+n);return d};
const nice=d=>d.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2600)};
const nextDay=()=>{for(let i=1;i<=182;i++)if(!S.done[i])return i;return 0};

/* ---------- sound ---------- */
const PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3l15 9-15 9z"/></svg>',au=new Audio(),packs={};
let where={},curUrl,playNo=0,unlocked=false;
addEventListener('pointerdown',()=>{if(unlocked)return;unlocked=true;
  au.src='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';au.play().catch(()=>{})},{capture:true});
const pack=p=>packs[p]||(packs[p]=fetch('audio/'+p+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(e=>{delete packs[p];throw e}));
async function say(t,rate=1){
  const w=where[t];if(!w)return;const no=++playNo;
  try{const b=await pack(w[0]);if(no!==playNo)return;
    if(curUrl)URL.revokeObjectURL(curUrl);
    curUrl=URL.createObjectURL(new Blob([b.slice(w[1],w[1]+w[2])],{type:'audio/mpeg'}));
    au.src=curUrl;au.playbackRate=rate;await au.play();
    await new Promise(r=>{au.onended=au.onpause=r});
  }catch(e){if(e===0||e instanceof TypeError)toast('The sound did not load. Check the connection.')}
}
const pb=(t,big)=>where[t]?`<button type="button" class="play${big?' big':''}" data-say="${esc(t)}" aria-label="Play ${big?'the sound':esc(t)}">${PLAY}</button>`:'<span></span>';
let slow=false;
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-say]');if(b){say(b.dataset.say,slow?.72:1);return}
  const l=e.target.closest('.hideen li,.hidehu li');if(l)l.classList.toggle('show');
  const k=e.target.closest('[data-key]');if(k){const f=$('#'+k.closest('.keys').dataset.for);const a=f.selectionStart,z=f.selectionEnd;f.setRangeText(k.dataset.key,a,z,'end');f.focus();f.dispatchEvent(new Event('input'))}
});
document.addEventListener('mousedown',e=>{if(e.target.closest('[data-key]'))e.preventDefault()});
const keys=id=>`<div class="keys" data-for="${id}" role="group" aria-label="Hungarian letters">${[...'áéíóöőúüű'].map(c=>`<button type="button" data-key="${c}">${c}</button>`).join('')}</div>`;

/* ---------- shared pieces ---------- */
const line=([h,e])=>`<li>${pb(h)}<div><b lang="hu">${esc(h)}</b>${D.say[h]?`<i lang="hu">Say: ${esc(D.say[h])}</i>`:''}<span>${esc(e)}</span></div></li>`;
function lines(el,list,two){
  el.innerHTML=`<div class="row"><button type="button" data-h="hideen">Hide English</button><button type="button" data-h="hidehu">Hide Hungarian</button><button type="button" data-slow>${slow?'Normal speed':'Slow speed'}</button><button type="button" data-all>Play all</button></div><ul class="lines${two?' two':''}">${list.map(line).join('')}</ul>`;
  const ul=$('ul',el);
  el.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{const c=b.dataset.h,on=!ul.classList.contains(c);ul.classList.remove('hideen','hidehu');ul.querySelectorAll('.show').forEach(x=>x.classList.remove('show'));if(on)ul.classList.add(c);
    el.querySelectorAll('[data-h]').forEach(x=>x.textContent=(on&&x===b?'Show ':'Hide ')+(x.dataset.h==='hideen'?'English':'Hungarian'))});
  $('[data-slow]',el).onclick=e=>{slow=!slow;e.target.textContent=slow?'Normal speed':'Slow speed'};
  const all=$('[data-all]',el);let run=false;
  all.onclick=async()=>{if(run){run=false;playNo++;au.pause();all.textContent='Play all';return}run=true;all.textContent='Stop';
    for(const [h] of list){if(!run||!el.isConnected)break;await say(h,slow?.72:1);await new Promise(r=>setTimeout(r,500))}run=false;all.textContent='Play all'};
}
const words=t=>t.replace(/[„”"“.,;:!?()]/g,' ').split(/\s+/).filter(Boolean);
const norm=t=>words(t.toLowerCase().replace(/[–—]/g,'-')).join(' ');
const flat=t=>norm(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function diff(model,given){ /* mark what differs in the model answer */
  const a=[...model],b=[...given],n=a.length,m=b.length,T=Array.from({length:n+1},()=>new Uint16Array(m+1)),eq=(x,y)=>x.toLowerCase()===y.toLowerCase();
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)T[i][j]=eq(a[i],b[j])?T[i+1][j+1]+1:Math.max(T[i+1][j],T[i][j+1]);
  let i=0,j=0,o='';while(i<n){if(j<m&&eq(a[i],b[j])){o+=esc(a[i]);i++;j++}else if(j<m&&T[i][j+1]>=T[i+1][j])j++;else{o+=/[.,!?;:\s]/.test(a[i])?esc(a[i]):`<mark>${esc(a[i])}</mark>`;i++}}return o}

/* ---------- exercises ---------- */
const uniq=(right,pool,n=3)=>{const s=new Set([right]);for(const x of shuf(pool)){if(s.size>n)break;s.add(x)}return shuf([...s])};
const allW=ids=>ids.flatMap(i=>U[i].w),allS=ids=>ids.flatMap(i=>U[i].s);
function exFor(ids,kinds,n){
  const W=allW(ids),X=allS(ids),Q=ids.flatMap(i=>U[i].q||[]),out={};
  const poolE=[...new Set([...W,...U.L1.w,...U.L2.w,...U.L3.w].map(x=>x[1]))],poolH=[...W,...U.L1.w,...U.L2.w,...U.L3.w];
  const short=X.filter(x=>words(x[0]).length<=9&&words(x[0]).length>1);
  out.hear=()=>shuf(W).map(w=>({k:'mc',ask:'What did you hear?',au:w[0],opts:uniq(w[1],poolE),right:w[1],hu:w[0],en:w[1]}));
  out.pick=()=>shuf(W).map(w=>({k:'mc',ask:`How do you say “${w[1]}”?`,opts:uniq(w[0],poolH.filter(x=>x[1]!==w[1]).map(x=>x[0])),right:w[0],hu:w[0],en:w[1],lh:1}));
  out.dict=()=>shuf(W).map(w=>({k:'type',ask:'Write the word you hear',au:w[0],hu:w[0],en:w[1]}));
  out.sdict=()=>shuf(short).map(w=>({k:'type',ask:'Write the sentence you hear',au:w[0],hu:w[0],en:w[1]}));
  out.shear=()=>shuf(X).map(w=>({k:'mc',ask:'What does this sentence mean?',au:w[0],opts:uniq(w[1],X.map(x=>x[1]),2),right:w[1],hu:w[0],en:w[1]}));
  out.build=()=>shuf(short).map(w=>({k:'build',ask:w[1],hu:w[0],en:w[1]}));
  out.write=()=>shuf(short).map(w=>({k:'type',free:1,ask:w[1],hu:w[0],en:w[1]}));
  out.q=()=>shuf(Q).map(q=>({k:'mc',ask:q[0],opts:shuf(q.slice(1)),right:q[1],lh:1}));
  out.gap=()=>shuf(X).map(x=>{const c=words(x[0]).filter(y=>y.length>4);if(!c.length)return;const y=c[Math.floor(Math.random()*c.length)];
    const pool=X.flatMap(z=>words(z[0])).filter(z=>z.length>4&&!words(x[0]).includes(z));
    return{k:'mc',ask:x[0].replace(y,'_____'),sub:x[1],opts:uniq(y,pool),right:y,hu:x[0],en:x[1],lh:1}}).filter(Boolean);
  const lists=kinds.map(k=>out[k]()),res=[];
  for(let i=0;res.length<n&&lists.some(l=>l.length>i);i++)for(const l of lists)if(l[i]&&res.length<n)res.push(l[i]);
  return res;
}
function drill(el,list,next){
  let q=[...list],i=0,ok=0,again=new Set();const total=list.length;
  if(!total){next();return}
  const show=()=>{
    if(i>=q.length){el.innerHTML=`<div class="card"><p class="ask">${ok} of ${total} right first time</p><p>${ok/total>=.8?'Strong. Move on.':'Normal at this stage. These words come back in your cards and in the weekly review.'}</p><div class="row"><button class="go" type="button">Next step</button></div></div>`;$('.go',el).onclick=next;$('.go',el).focus();return}
    const x=q[i],n=no();
    el.innerHTML=`<div class="bar"><i style="width:${i/q.length*100}%"></i></div><div class="card"><p class="ask"${x.lh&&!x.sub&&!/How do you say/.test(x.ask)&&/[áéíóöőúüű]/.test(x.ask)?' lang="hu"':''}>${esc(x.ask)}</p>${x.sub?`<p class="small">${esc(x.sub)}</p>`:''}${x.k==='type'&&x.free?'<p class="small">Write this in Hungarian.</p>':x.k==='build'?'<p class="small">Put the Hungarian words in order.</p>':''}${x.au?`<div class="row">${pb(x.au,1)}<button type="button" data-sl>Slowly</button></div>`:''}<div id="x${n}"></div></div>`;
    const box=$('#x'+n);if(x.au){$('[data-sl]',el).onclick=()=>say(x.au,.7);say(x.au)}
    const finish=(good,given,note)=>{
      if(good&&!again.has(x))ok++;if(!good&&!again.has(x)){again.add(x);q.push(x)}
      const f=document.createElement('div');f.className='fb '+(good?'good':'bad');
      f.innerHTML=`<p><strong>${good?'Right':note||'Not quite'}</strong></p>${x.hu?`<p class="big" lang="hu">${given!=null&&!good?diff(x.hu,given):esc(x.hu)}</p><p>${esc(x.en)}</p>`:good?'':`<p class="big">${esc(x.right)}</p>`}<div class="row"><button type="button" class="go">Continue</button>${x.hu?`<button type="button" data-say="${esc(x.hu)}">Listen</button>`:''}${x.free&&!good?'<button type="button" data-ok>My version is also correct</button>':''}</div>${x.free&&!good?'<p class="small">Word order is flexible in Hungarian, so another version can be right too. Ask a Hungarian speaker if you are unsure.</p>':''}`;
      box.append(f);$('.go',f).onclick=()=>{i++;show()};$('.go',f).focus();
      const o=$('[data-ok]',f);if(o)o.onclick=()=>{q.splice(q.lastIndexOf(x),1);ok++;i++;show()};
      if(x.hu&&!x.au)say(x.hu)};
    if(x.k==='mc'){box.className='opts';box.innerHTML=x.opts.map(o=>`<button type="button"${x.lh?' lang="hu"':''}>${esc(o)}</button>`).join('');
      const bs=[...box.children];bs.forEach((b,j)=>b.onclick=()=>{bs.forEach((c,m)=>{c.disabled=true;if(x.opts[m]===x.right)c.classList.add('good')});const g=x.opts[j]===x.right;if(!g)b.classList.add('bad');finish(g)})}
    else if(x.k==='type'){box.innerHTML=`<form><label for="t${n}">Your answer</label><input id="t${n}" lang="hu" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"><div class="row"><button class="go">Check</button><button type="button" data-no>I don't know</button></div></form>${keys('t'+n)}`;
      const f=$('form',box),inp=$('input',box);inp.focus({preventScroll:true});
      const end=v=>{f.querySelectorAll('button,input').forEach(b=>b.disabled=true);$('.keys',box).remove();const g=norm(v)===norm(x.hu);finish(g,v,!g&&flat(v)===flat(x.hu)?'Almost: check the accents':'')};
      f.onsubmit=e=>{e.preventDefault();if(inp.value.trim())end(inp.value)};$('[data-no]',box).onclick=()=>end('')}
    else{const ws=shuf(words(x.hu)),pick=[];box.innerHTML='<div class="tiles slot" aria-label="Your sentence"></div><div class="tiles" style="margin-top:14px"></div><div class="row"><button type="button" class="go">Check</button></div>';
      const [a,b]=box.children,draw=()=>{a.innerHTML=pick.map((k,p)=>`<button type="button" data-p="${p}">${esc(ws[k])}</button>`).join('');b.innerHTML=ws.map((w,k)=>`<button type="button" data-k="${k}"${pick.includes(k)?' disabled':''}>${esc(w)}</button>`).join('')};draw();
      a.onclick=e=>{const t=e.target.closest('[data-p]');if(t){pick.splice(+t.dataset.p,1);draw()}};b.onclick=e=>{const t=e.target.closest('[data-k]');if(t&&!t.disabled){pick.push(+t.dataset.k);draw()}};
      const c=$('.go',box);c.onclick=()=>{if(pick.length<ws.length){toast('Use all the words');return}const v=pick.map(k=>ws[k]).join(' ');c.remove();b.remove();a.onclick=null;finish(norm(v)===norm(x.hu),v)}}
  };show();
}
let nn=0;const no=()=>++nn;

/* ---------- cards (spaced repetition) ---------- */
const GAP=[1,2,4,9,20,45];
const addCards=id=>{for(const [h] of U[id].w)if(!S.cards[id+'|'+h])S.cards[id+'|'+h]=[0,dn()+1];save()};
const cardOf=k=>{const [id,h]=k.split('|');const w=U[id]&&U[id].w.find(x=>x[0]===h);return w&&{k,h,e:w[1]}};
const due=()=>Object.keys(S.cards).filter(k=>S.cards[k][1]<=dn()&&cardOf(k)).sort((a,b)=>S.cards[a][1]-S.cards[b][1]);
function cards(el,keysList,next){
  let q=keysList.map(cardOf).filter(Boolean);const total=q.length;let seen=0;
  const show=()=>{if(!q.length){el.innerHTML=`<div class="card"><p class="ask">${total} card${total===1?'':'s'} done</p><p>Cards you knew come back later. Cards you missed come back tomorrow.</p><div class="row"><button class="go" type="button">Continue</button></div></div>`;$('.go',el).onclick=next;return}
    const c=q[0];el.innerHTML=`<div class="bar"><i style="width:${Math.min(100,seen/total*100)}%"></i></div><div class="card"><p class="small">Say it in Hungarian, out loud. Then look.</p><p class="ask">${esc(c.e)}</p><div id="flip" style="margin-top:auto"><button type="button" class="go">Show the answer</button></div></div>`;
    $('.go',el).onclick=()=>{say(c.h);$('#flip').innerHTML=`<div class="row">${pb(c.h)}<span class="ask" lang="hu">${esc(c.h)}</span></div><div class="row"><button type="button" data-n>Not yet</button><button type="button" class="go">I knew it</button></div>`;
      $('[data-n]',el).onclick=()=>{S.cards[c.k]=[0,dn()+1];save();q.push(q.shift());c.miss=1;show()};
      $('.go',el).onclick=()=>{const b=c.miss?0:Math.min(5,S.cards[c.k][0]+1);S.cards[c.k]=[b,dn()+GAP[b]];save();q.shift();seen++;show()};$('.go',el).focus()};$('.go',el).focus({preventScroll:true})};show()}

/* ---------- steps ---------- */
const btnNext=(el,next,t='Next step')=>{const r=document.createElement('div');r.className='row';r.innerHTML=`<button type="button" class="go">${t}</button>`;$('button',r).onclick=next;el.append(r)};
const st={
  hello:()=>['Start here',8,(el,next)=>{el.innerHTML='<h2>How your hour works</h2><p>Each day is split into short steps that add up to about one hour. Do them in order. If you run out of time, stop and continue tomorrow: the course waits for you and never skips ahead.</p><ul><li><strong>Say everything out loud.</strong> Reading silently will not prepare you for the oral exam.</li><li><strong>Write with a pen too.</strong> Your hand needs the practice for the written exam. Keep one notebook for this course.</li><li><strong>Accents count.</strong> Under every writing box there are buttons for á, é, ő, ű and the others.</li><li><strong>A mistake is useful.</strong> Whatever you miss comes back until you know it.</li></ul>';btnNext(el,next,'I am ready')}],
  warm:(ids,n,min)=>['Warm-up',min,(el,next)=>{const d=due().slice(0,n);if(d.length>=4){cards(el,d,next);return}drill(el,exFor(ids,['hear','pick','dict'],Math.min(n,12)),next)}],
  words:(id,min)=>['Words',min,(el,next)=>{el.innerHTML='<h2>New words</h2><p>Play each word and repeat it twice. Then hide the English and test yourself.</p><div></div>';lines(el.lastChild,U[id].w,1);addCards(id);btnNext(el,next)}],
  rule:(id,min)=>['How it works',min,(el,next)=>{el.innerHTML=`<h2>${esc(U[id].t)}</h2>${U[id].g.map(g=>`<p>${bold(g)}</p>`).join('')}`;btnNext(el,next)}],
  sents:(id,min)=>['Sentences',min,(el,next)=>{el.innerHTML='<h2>Real sentences</h2><p>Listen, then speak together with the voice. Copy the melody as well as the sounds.</p><div></div>';lines(el.lastChild,U[id].s);btnNext(el,next)}],
  ex:(t,ids,kinds,n,min)=>[t,min,(el,next)=>drill(el,exFor(ids,kinds,n),next)],
  speak:(ids,n,min)=>['Speaking',min,(el,next)=>{const L=shuf(allS(ids)).slice(0,n);let i=0;const SR=self===top&&(self.SpeechRecognition||self.webkitSpeechRecognition);
    const show=()=>{if(i>=L.length){el.innerHTML='<div class="card"><p class="ask">Speaking done</p><p>Your mouth is learning new positions, so a little tiredness is normal.</p></div>';btnNext(el,next);return}
      const [h,e]=L[i];el.innerHTML=`<div class="bar"><i style="width:${i/L.length*100}%"></i></div><div class="card"><p class="small">Listen twice. Say it out loud three times. Then say it once without looking.</p><p class="ask" lang="hu">${esc(h)}</p>${D.say[h]?`<p class="small" lang="hu">Say: ${esc(D.say[h])}</p>`:''}<p>${esc(e)}</p><div class="row">${pb(h,1)}<button type="button" data-sl>Slowly</button>${SR?'<button type="button" data-mic>Check my voice</button>':''}</div><p data-heard role="status"></p><div class="row"><button type="button" data-ag>Again later</button><button type="button" class="go">I said it well</button></div></div>`;
      say(h);$('[data-sl]',el).onclick=()=>say(h,.7);$('.go',el).onclick=()=>{i++;show()};$('[data-ag]',el).onclick=()=>{if(L.length<n+4)L.push(L[i]);i++;show()};
      const m=$('[data-mic]',el);if(m)m.onclick=()=>{const r=new SR(),o=$('[data-heard]',el);r.lang='hu-HU';o.textContent='Listening…';r.onresult=v=>{const t=v.results[0][0].transcript;o.textContent=(flat(t)===flat(h)||flat(t)===flat(D.say[h]||h)?'Understood: ':'It heard: ')+t};r.onerror=()=>{o.textContent='Voice check is not available here. Compare with the recording instead.'};r.start()}};show()}],
  read:(id,min)=>['Listen and read',min,(el,next)=>{const r=U[id];el.innerHTML=`<h2>${esc(r.t)}</h2><p>First listen to the whole text without reading: hide the Hungarian and the English in turn. Then read it aloud.</p><div></div>`;const b=el.lastChild;lines(b,r.s);$('[data-h=hidehu]',b).click();
    btnNext(el,()=>drill(el,exFor([id],['q'],9),next),'Answer the questions')}],
  free:(p,key,min)=>['Your own words',min,(el,next)=>{const n=no();el.innerHTML=`<h2>Write about yourself</h2><p>${esc(p)}</p><label for="f${n}">Your text</label><textarea id="f${n}" lang="hu" spellcheck="false"></textarea>${keys('f'+n)}<p class="small">This is saved on this device. The app cannot judge free writing, so show it to a Hungarian speaker when you can.</p>`;const t=$('textarea',el);t.value=S.essays[key]||'';t.oninput=()=>{S.essays[key]=t.value;save()};btnNext(el,next)}],
  key:(id,min)=>['The question',min,(el,next)=>{const u=U[id];el.innerHTML=qbox(id)+`<h3>What the examiner wants</h3><p>${bold(u.g[0])}</p>${u.note?`<div class="warn"><p><strong>Check before the exam.</strong> ${esc(u.note)}</p></div>`:''}<h3>Key words</h3><div></div>`;lines(el.lastChild,u.w,1);addCards(id);btnNext(el,next)}],
  model:(id,min)=>['Model answer',min,(el,next)=>{el.innerHTML=`<h2>A good answer</h2><p>Learn it line by line: listen, repeat, cover, say. If a day is too short for all of it, learn the first five lines well.</p><div></div>`;lines(el.lastChild,U[id].s);btnNext(el,next)}],
  essay:(id,min)=>['Write '+id,min,(el,next)=>essay(el,id,min,next)],
  oral:(id,min)=>['Say '+id,min,(el,next)=>oral(el,id,next)]
};
const qbox=id=>`<div class="pane"><p class="small">Official question ${id.slice(0,-1)} ${id.slice(-1)})</p><div class="row">${pb(U[id].o)}<strong lang="hu" style="font-size:20px;flex:1;min-width:220px">${esc(U[id].o)}</strong></div><p>${esc(U[id].t)}</p></div>`;
/* which ideas of the model answer appear in her text */
const stems=t=>words(flat(t)).filter(w=>w.length>4||/\d/.test(w)).map(w=>/^\d/.test(w)?w.replace(/-.*/,''):w.slice(0,5));
const covered=(id,txt)=>{const have=new Set(stems(txt));return U[id].s.map(s=>{const k=[...new Set(stems(s[0]))];return k.length>0&&k.filter(x=>have.has(x)).length/k.length>=.5})};
function countdown(el,min,end){let left=min*60,t=null,to=0;const f=()=>Math.floor(left/60)+':'+String(left%60).padStart(2,'0');el.innerHTML=`<div class="row"><span class="timer">${f()}</span><button type="button">Start the clock</button></div>`;const s=$('.timer',el),b=$('button',el);
  b.onclick=()=>{if(t){clearInterval(t);t=null;b.textContent='Continue';return}to=Date.now()+left*1000;b.textContent='Pause';t=setInterval(()=>{if(!el.isConnected){clearInterval(t);return}left=Math.max(0,Math.round((to-Date.now())/1000));s.textContent=f();if(!left){clearInterval(t);b.remove();end&&end()}},500)}}
function essay(el,id,min,next,opt={}){
  const n=no(),key=(opt.key||'e')+id;
  el.innerHTML=qbox(id)+`<div data-t></div><label for="e${n}">Your answer in Hungarian</label><textarea id="e${n}" lang="hu" spellcheck="false"></textarea>${keys('e'+n)}<div class="row"><button type="button" class="go">${opt.go||'Compare with the model answer'}</button></div><div data-r></div>`;
  const t=$('textarea',el);t.value=S.essays[key]||'';t.oninput=()=>{S.essays[key]=t.value;save()};
  if(!opt.noclock)countdown($('[data-t]',el),min,()=>toast('Time is up. Finish your sentence.'));
  $('.go',el).onclick=()=>{if(opt.on)opt.on(t.value);else{compare($('[data-r]',el),id,t.value);const g=$('.go',el);g.remove();btnNext(el,next)}};
}
function compare(el,id,txt){const c=covered(id,txt),y=c.filter(Boolean).length,s=txt.split(/[.!?]+\s/).filter(x=>x.trim()).length;
  el.innerHTML=`<h2>${y} of ${c.length} ideas found</h2><p>You wrote ${s} sentence${s===1?'':'s'}. This check looks for the ideas in the model answer. It does not judge grammar, so compare the lines yourself.</p>${U[id].s.map((l,i)=>`<div class="idea"><strong aria-label="${c[i]?'found':'missing'}">${c[i]?'✓':'–'}</strong><div><b lang="hu">${esc(l[0])}</b><br><span class="small">${esc(l[1])}</span></div></div>`).join('')}<div class="row"><button type="button" data-c>Copy my text to send to a teacher</button></div>`;
  $('[data-c]',el).onclick=()=>navigator.clipboard.writeText(U[id].o+'\n\n'+txt).then(()=>toast('Copied'),()=>toast('Copying is blocked here. Select the text by hand.'))}
function oral(el,id,next){
  el.innerHTML=qbox(id)+`<h3>Say your answer out loud, standing up</h3><p>Start with one sentence that says what the topic is. Speak for two to three minutes. Do not stop for small mistakes.</p><div class="row"><button type="button" class="go">I have finished speaking</button></div>`;
  $('.go',el).onclick=()=>{el.innerHTML=qbox(id)+`<h3>Which ideas did you say?</h3>${U[id].s.map((l,i)=>`<label class="tick"><input type="checkbox" id="k${i}"><span><span lang="hu">${esc(l[0])}</span><br><span class="small">${esc(l[1])}</span></span></label>`).join('')}<div class="row"><button type="button" class="go">Save</button></div>`;
    $('.go',el).onclick=()=>{const c=el.querySelectorAll('input:checked').length,r=c/U[id].s.length;S.rate[id]=r>=.7?3:r>=.4?2:1;save();toast(r>=.7?'Marked as ready':'Marked for more practice');next()}}
}
const weak=()=>D.T.map(t=>t.id).sort((a,b)=>(S.rate[a]||0)-(S.rate[b]||0));
const studied=n=>{const s=new Set();D.days.slice(0,n-1).forEach(d=>{if('LT'.includes(d.k))s.add(d.u[0])});return [...s]};
const PROMPT=['Write three greetings and your name.','Introduce yourself in four sentences: name, job, where you live.','Describe your home in five sentences. Use -ban/-ben and van.','Write what you do on a normal day, in six sentences.','Describe your family: names, ages, jobs.','Write about a journey: where from, where to, when.','Write five sentences in the past about what you did yesterday.','Write a short message to an office: you want to register for the exam.','Describe your city. Use at least two words with leg-.','Write a letter to a friend: what you do now and what you plan.','Explain in five sentences how a law is made or how an election works.','Write about one Hungarian holiday. Use mert, ezért and például.','Write your own CV in ten sentences, using the model from this week.','Answer in writing: why would you like to be a Hungarian citizen?'];
function stepsOf(n){
  const d=D.days[n-1],u=d.u,past=studied(n),r=past.length?past.slice(-8):u;
  switch(d.k){
  case'L':return[n===1?st.hello():st.warm(r,20,8),st.words(u[0],12),st.rule(u[0],8),st.sents(u[0],12),st.ex('Practice',u,['hear','pick','build','q','shear','dict'],16,20)];
  case'U':return[st.warm(r,20,10),st.ex('Dictation',u,['dict','sdict'],14,14),st.ex('Build and write',u,['build','write'],10,16),st.speak(u,8,12),st.ex('Quick quiz',u,['q','shear','pick'],10,8)];
  case'R':{const w=+u[0].slice(1),wk=Math.ceil(n/7);return[st.warm(r,30,12),st.read(d.r,15),st.ex('Weekly test',u,['shear','build','dict','q','write','pick'],20,20),st.free(PROMPT[wk-1],'w'+wk,13)]}
  case'T':return[st.warm(r,20,10),st.key(u[0],12),st.model(u[0],20),st.ex('Fill the gaps',u,['gap'],8,10),st.ex('Quiz',u,['q','hear'],8,8)];
  case'W':return[st.warm(r,15,8),st.ex('Recall',u,['gap','q'],12,10),st.essay(u[0],16),st.essay(u[1],16),st.speak(u,6,10)];
  case'X':return[st.warm(r,25,12),st.ex('Topic quiz',u,['q','gap','shear'],16,14),...u.map(i=>st.oral(i,7)),st.ex('Older topics',r,['q'],8,6)];
  case'V':return[st.warm(u,30,12),st.ex('Topic quiz',u,['q'],24,14),st.essay(u[n%8],16),st.oral(u[1],6),st.oral(u[4],6),st.oral(u[7],6)];
  case'Z':{const w=weak().slice(0,4);return[st.warm(w,30,12),st.ex('Weakest topics',w,['gap','q'],16,14),st.model(w[0],14),...w.slice(0,2).map(i=>st.oral(i,10))]}
  case'MW':return[['Written mock',60,(el,next)=>mockW(el,next)]];
  case'MO':return[['Oral mock',60,(el,next)=>mockO(el,next)]];
  case'F':return[['Written part',60,(el,next)=>mockW(el,next)],['Oral part',45,(el,next)=>mockO(el,next)]];
  default:return[['Exam-day list',20,(el,next)=>{el.innerHTML=$('#checklist').innerHTML;btnNext(el,next,'Finish the course')}]]}
}
const title=(d,i)=>{const t=x=>U[x].t;switch(d.k){case'L':return t(d.u[0]);case'U':return d.u.length>1?'Practice: the first sounds':'Use it: '+t(d.u[0]);case'R':return'Weekly review: '+t(d.r);
  case'T':return`Question ${d.u[0].slice(0,-1)}${d.u[0].slice(-1)}: ${t(d.u[0])}`;case'W':return`Write and say ${d.u[0]} and ${d.u[1]}`;case'X':return`Topics ${parseInt(d.u[0])} and ${parseInt(d.u[2])}: oral practice`;
  case'V':return`Revision: topics ${parseInt(d.u[0])} to ${parseInt(d.u[7])}`;case'Z':return'Your weakest topics';case'MW':return'Mock exam: written';case'MO':return'Mock exam: oral';case'F':return'Full rehearsal (the one long day)';default:return'Exam-day checklist'}};
function runner(head,steps,key,done){
  let i=Math.min(S.step[key]||0,steps.length-1),did=new Set([...Array(i).keys()]);
  app.innerHTML=`<div class="wrap narrow">${head}<div class="steps" role="group" aria-label="Steps"></div><section></section></div>`;
  const bar=$('.steps',app),sec=$('section',app);
  const go=k=>{playNo++;au.pause();i=k;S.step[key]=k;save();bar.innerHTML=steps.map((s,j)=>`<button type="button" class="${j===i?'on ':''}${did.has(j)?'did':''}"${j===i?' aria-current="step"':''}>${esc(s[0])} · ${s[1]} min</button>`).join('');
    [...bar.children].forEach((b,j)=>b.onclick=()=>go(j));const c=bar.children[i];bar.scrollLeft=c.offsetLeft-bar.offsetLeft-20;
    const el=document.createElement('div');sec.replaceChildren(el);steps[i][2](el,()=>{if(!el.isConnected)return;did.add(i);if(i+1<steps.length){go(i+1);scrollTo(0,0)}else{delete S.step[key];save();done(sec)}})};go(i)}

/* ---------- mock exams ---------- */
const drawT=()=>1+Math.floor(Math.random()*20);
function mockW(el,next){
  const m=S.mockW||(S.mockW={a:drawT()+'a',b:drawT()+'b'});save();
  el.innerHTML=`<h2>Written exam</h2><p>Sixty minutes, one (a) question and one (b) question, no dictionary and no phone. If you can, write on paper with a pen.</p><div data-t></div><div data-a></div><div data-b></div><div class="row"><button type="button" class="go" data-end>Hand in both answers</button></div>`;
  countdown($('[data-t]',el),60,()=>toast('Time is up. Hand in your answers.'));
  for(const h of['a','b']){const x=$(`[data-${h}]`,el);essay(x,m[h],30,()=>{},{noclock:1,key:'m'});$('.go',x).remove()}
  $('[data-end]',el).onclick=()=>{const v=['a','b'].map(h=>$(`[data-${h}] textarea`,el).value),c=['a','b'].map((h,i)=>covered(m[h],v[i]).filter(Boolean).length/U[m[h]].s.length);
    el.innerHTML='<h2>Your result</h2><p>There is no official pass mark in the public notice. In this course, aim for at least 6 of 10 ideas in each answer. If you wrote on paper, tick the ideas yourself.</p><div></div><div></div>';
    ['a','b'].forEach((h,i)=>{const x=el.children[2+i];x.innerHTML=qbox(m[h])+'<div></div>';compare(x.lastChild,m[h],v[i]);delete S.essays['m'+m[h]]});
    S.mocks.push({k:'w',d:iso(),q:[m.a,m.b],c});delete S.mockW;save();btnNext(el,next,'Finish');scrollTo(0,0)}
}
function mockO(el,next){
  el.innerHTML='<h2>Oral exam</h2><p>In the exam you draw one topic of twenty and answer both halves. You get thirty minutes to prepare a written outline.</p><div class="row"><button type="button" class="go">Draw a topic</button></div>';
  $('.go',el).onclick=()=>{const t=drawT(),a=t+'a',b=t+'b',n=no();
    el.innerHTML=`<h2>Topic ${t}</h2>${qbox(a)}${qbox(b)}<div data-t></div><label for="o${n}">Outline: key words only</label><textarea id="o${n}" lang="hu" spellcheck="false"></textarea>${keys('o'+n)}<div class="row"><button type="button" class="go">I am ready to speak</button></div>`;
    countdown($('[data-t]',el),30,()=>toast('Preparation time is over.'));
    $('.go',el).onclick=()=>oral(el,a,()=>oral(el,b,()=>{S.mocks.push({k:'o',d:iso(),q:[a,b],c:[a,b].map(x=>S.rate[x]/3)});save();el.innerHTML=`<div class="card"><p class="ask">Topic ${t} finished</p><p>${S.rate[a]===3&&S.rate[b]===3?'Both halves are ready.':'Go back to the weaker half tomorrow. It is marked in the topic list.'}</p></div>`;btnNext(el,next,'Finish')}))}
}

/* ---------- pages ---------- */
const DIM=['#8a7434','#93402f','#8fa28f','#256b55'],COL=['#f0ab3c','#e0573f','#f8ecd2','#4fa37f'];
function roof(){const w=40,h=30,now=nextDay();let s='';
  for(let r=6;r>=0;r--)for(let c=0;c<26;c++){const n=c*7+r+1,x=c*w+(r%2?w/2:0),y=r*h,p=(c+(r%2?.5:0)),a=Math.abs(((p-r/2)%4+4)%4-0),b=((p+r/2)%4+4)%4,col=COL[a<1&&b<1?1:a<1||b<1?0:(a>=2&&a<3&&b>=2&&b<3)?2:3],dn=S.done[n];
    s+=`<path d="M${x+1} ${y}h${w-2}v26a${w/2-1} 19 0 0 1-${w-2} 0z" fill="${dn?col:DIM[COL.indexOf(col)]}" stroke="${n===now?'#fff':'#0a3429'}" stroke-width="${n===now?4:2}"/>`}
  const c=now?Math.floor((now-1)/7):0,r=now?(now-1)%7:0;
  if(now)s+=`<path d="M${c*w+(r%2?w/2:0)+2} ${r*h}h${w-4}v26a${w/2-2} 18 0 0 1-${w-4} 0z" fill="none" stroke="#fff" stroke-width="4"/>`;
  return`<svg id="roof" viewBox="0 0 1060 228" role="img" aria-label="Roof with 182 tiles, one for each day. ${Object.keys(S.done).length} are glazed.">${s}</svg>`}
const PH=[[1,14,'The language, from zero'],[15,24,'The 40 exam questions'],[25,26,'Revision and mock exams']];
const pages={
  today(){const n=nextDay(),cnt=Object.keys(S.done).length,d=n&&D.days[n-1],q=due().length;
    const end=addDays(182-cnt-(S.done[n]?1:0)),ex=S.exam?new Date(S.exam+'T12:00'):null,left=ex?dn(ex)-dn():null;
    app.innerHTML=`<div class="hero"><div class="wrap"><h1>${n?esc(title(d)):'All 182 days are done'}</h1><p style="margin-top:14px">${n?`Day ${n} of 182, week ${Math.ceil(n/7)}. ${d.k==='F'?'About two hours: this is the full rehearsal.':'About one hour.'}`:'Keep practising with the mock exams until your exam date.'}</p><div class="row">${n?`<a class="btn go" href="#day-${n}">${S.step['d'+n]?'Continue today’s lesson':'Start today’s lesson'}</a>`:'<a class="btn go" href="#exam">Go to the mock exams</a>'}</div>${roof()}</div></div><div class="key"><span><b>${cnt}</b> of 182 days</span><span><b>${Object.keys(S.cards).length}</b> words learned</span><span><b>${q}</b> cards to review</span><span><b>${D.T.filter(t=>S.rate[t.id]===3).length}</b> of 40 answers ready</span></div>
    <div class="wrap"><div class="two"><section><h2>What is in today’s hour</h2>${n?`<table><tbody>${stepsOf(n).map(s=>`<tr><td>${esc(s[0])}</td><td>${s[1]} min</td></tr>`).join('')}</tbody></table>`:'<p>Nothing is left to do.</p>'}${q>0?`<p class="row"><a class="btn" href="#review">Review ${q} card${q===1?'':'s'}</a></p>`:''}</section>
    <section><h2>Your finish date</h2><p>One day at a time, you finish around <strong>${nice(end)}</strong>.</p><label for="exam">Exam date, if you have one</label><input type="date" id="exam" value="${esc(S.exam)}"><p style="margin-top:12px" id="fit">${left===null?'Do not book yet. Register when two written and two oral mocks in a row go well.':left<0?'This date has passed. Set a new one.':left>=182-cnt?`${left} days to the exam, ${182-cnt} lessons left. You are in time.`:`${left} days to the exam, but ${182-cnt} lessons left. Choose a later date, or do more than one lesson on free days.`}</p></section></div>
    <section style="margin-top:34px"><h2>Keep the progress safe</h2><p>Progress is saved only in this browser. Copy the code once a week and send it to yourself. Paste it here to continue on another device.</p><label for="code">Progress code</label><input id="code" autocomplete="off" placeholder="Paste a code here to restore"><div class="row"><button type="button" id="cp">Copy my code</button><button type="button" id="rs">Restore from code</button></div>${noSave?'<div class="warn"><p>This browser is not saving data. Turn off private mode, or copy the code after every lesson.</p></div>':''}</section></div>`;
    $('#exam').onchange=e=>{S.exam=e.target.value;save();pages.today()};
    $('#cp').onclick=()=>{const c=btoa(unescape(encodeURIComponent(JSON.stringify(S))));$('#code').value=c;navigator.clipboard.writeText(c).then(()=>toast('Code copied'),()=>{$('#code').select();toast('Select the code and copy it by hand')})};
    $('#rs').onclick=()=>{try{const o=JSON.parse(decodeURIComponent(escape(atob($('#code').value.trim()))));if(o.v!==1||typeof o.done!=='object')throw 0;S={...blank(),...o};save();pages.today();toast('Progress restored')}catch(e){toast('That code is not complete. Copy it again.')}};
  },
  plan(){const now=nextDay();app.innerHTML=`<div class="wrap"><h1>The 26-week plan</h1><p style="margin-top:14px">One hour a day. You can open any day, but the order matters: each lesson uses the words before it.</p>${PH.map(([a,b,t])=>`<h2 style="margin-top:34px">${t}</h2>${Array.from({length:b-a+1},(_,j)=>a+j).map(w=>`<div class="week"><h3>Week ${w}</h3><ol>${D.days.slice(w*7-7,w*7).map((d,j)=>{const n=w*7-6+j;return`<li class="${S.done[n]?'done':''}${n===now?' now':''}"><a href="#day-${n}"><b>${n}</b><span>${esc(title(d))}</span><em>${S.done[n]?'Done':n===now?'Today':''}</em></a></li>`}).join('')}</ol></div>`).join('')}`).join('')}</div>`;
    const e=$('.now');if(e&&now>10)e.scrollIntoView({block:'center'})},
  day(n){const d=D.days[n-1];if(!d){location.hash='plan';return}
    for(const u of d.u)pack(u).catch(()=>{});if(d.r)pack(d.r).catch(()=>{});
    runner(`<p class="small">Day ${n} of 182</p><h1 style="font-size:clamp(28px,5vw,40px);margin-bottom:16px">${esc(title(d))}</h1>`,stepsOf(n),'d'+n,sec=>{S.done[n]=iso();if(!S.start)S.start=iso();save();
      sec.innerHTML=`<div class="card"><h2>Day ${n} is done</h2><p>One more tile on the roof. ${d.k==='L'?'Tomorrow you use the same words again, so they stay.':'Rest now. Sleep is when the words settle.'}</p>${n<182?`<div class="row"><a class="btn go" href="#today">See my roof</a><a class="btn" href="#day-${n+1}">Open day ${n+1}</a></div>`:'<div class="row"><a class="btn go" href="#today">See the finished roof</a></div>'}</div>${RES(n)}`;scrollTo(0,0)})},
  review(){const d=due();const all=Object.keys(S.cards).map(cardOf).filter(Boolean);
    app.innerHTML=`<div class="wrap narrow"><h1>Word cards</h1><p style="margin-top:14px">Words from your lessons come back just before you would forget them: after 1, 2, 4, 9, 20 and 45 days.</p><section></section><h2 style="margin-top:34px">All course words</h2><label for="find">Search in Hungarian or English</label><input id="find" autocomplete="off"><div id="list"></div></div>`;
    const s=$('section');if(d.length)cards(s,d.slice(0,40),pages.review);else s.innerHTML=`<div class="card" style="min-height:0"><p class="ask">${all.length?'No cards are due today':'No cards yet'}</p><p>${all.length?'Come back tomorrow, or search the words below.':'Finish the word step of day 1 and your first ten cards appear here tomorrow.'}</p></div>`;
    const W=[...D.L,...D.T].flatMap(u=>u.w);const f=$('#find'),show=()=>{const q=flat(f.value),r=q?W.filter(w=>flat(w[0]).includes(q)||w[1].toLowerCase().includes(f.value.toLowerCase().trim())):W;$('#list').innerHTML=`<p class="small" style="margin-top:10px">${r.length} words${r.length>60?', first 60 shown':''}</p><ul class="lines two">${r.slice(0,60).map(line).join('')}</ul>`};f.oninput=show;show()},
  sounds(){app.innerHTML=`<div class="wrap"><h1>Every Hungarian sound</h1><p style="margin-top:14px">Stress the first syllable, always. Read every letter, always. Tap a letter to hear it in a word.</p><div class="letters">${D.abc.map(a=>`<button type="button" data-say="${esc(a[2])}"><strong>${a[0]}</strong><span><em lang="hu">${a[2]} (${a[3]})</em>${esc(a[1])}</span></button>`).join('')}</div><h2 style="margin-top:40px">Which one did you hear?</h2><p>These pairs differ by one sound. Beginners confuse them most.</p><div id="ears"></div><h2 style="margin-top:40px">What happens when sounds meet</h2><ul><li><strong>Voiced and voiceless letters copy the next one.</strong> The b in <span lang="hu">dobtam</span> sounds like p, the t in <span lang="hu">futball</span> like d.</li><li><strong>-tja and -dja</strong> sound like a long ty or gy: <span lang="hu">látja</span> is “láttya”, <span lang="hu">tudja</span> is “tuggya”.</li><li><strong>-tsz</strong> sounds like a long c: <span lang="hu">tetszik</span> is “teccik”.</li><li>You <strong>write</strong> the original letters, even when you hear the change.</li></ul></div>`;
    pack('ABC').catch(()=>{});const start=()=>{$('#ears').innerHTML='<div class="row"><button type="button" class="go">Start the listening test</button></div>';$('#ears .go').onclick=()=>drill($('#ears'),shuf(D.pairs).slice(0,10).map(p=>{const k=Math.random()<.5?0:2;return{k:'mc',ask:'Which word is it?',au:p[k],opts:[p[0]+' ('+p[1]+')',p[2]+' ('+p[3]+')'],right:p[k]+' ('+p[k+1]+')',hu:p[k],en:p[k+1]}}),start)};start()},
  exam(){const L=['Not studied','Weak','Shaky','Ready'];app.innerHTML=`<div class="wrap"><h1>The exam: 20 topics, 40 questions</h1><p style="margin-top:14px">These are the official questions from the Budapest government office, February 2026. The model answers were written for this course in simple Hungarian. They are not official.</p><div class="row"><a class="btn go" href="#mock-written">Written mock, 60 minutes</a><a class="btn" href="#mock-oral">Oral mock, draw a topic</a></div>${S.mocks.length?`<h2 style="margin-top:28px">Your mocks</h2><table><thead><tr><th>Date</th><th>Part</th><th>Questions</th><th>Ideas</th></tr></thead><tbody>${S.mocks.slice(-8).reverse().map(m=>`<tr><td>${esc(m.d)}</td><td>${m.k==='w'?'Written':'Oral'}</td><td>${esc(m.q.join(', '))}</td><td>${m.c.map(x=>Math.round(x*100)+'%').join(', ')}</td></tr>`).join('')}</tbody></table>`:''}<div style="margin-top:28px">${Array.from({length:20},(_,i)=>`<div class="topic"><strong>${i+1}</strong><div>${['a','b'].map(h=>{const u=U[(i+1)+h];return`<a href="#topic-${i+1}${h}"><span lang="hu">${h}) ${esc(u.o)}</span><small>${esc(u.t)} · ${L[S.rate[u.id]||0]}</small></a>`}).join('')}</div></div>`).join('')}</div></div>`},
  topic(id){if(!U[id]||!U[id].o){location.hash='exam';return}pack(id).catch(()=>{});runner(`<p class="small"><a href="#exam">All topics</a></p><h1 style="font-size:clamp(28px,5vw,40px);margin-bottom:16px">${esc(U[id].t)}</h1>`,[st.key(id,12),st.model(id,20),st.ex('Fill the gaps',[id],['gap'],8,10),st.ex('Quiz',[id],['q'],3,3),st.essay(id,25),st.oral(id,8)],'t'+id,()=>{location.hash='exam'})},
  mock(k){app.innerHTML='<div class="wrap narrow"><p class="small"><a href="#exam">All topics</a></p><section></section></div>';(k==='oral'?mockO:mockW)($('section'),()=>{location.hash='exam'})},
  guide(){app.innerHTML=$('#guidetext').innerHTML}
};
const RES=n=>{const w=Math.ceil(n/7);return w>14||n%7?'':`<div class="pane"><p><strong>Free time this week?</strong> ${w<=5?'Try one <a href="https://www.hungarianpod101.com/lesson-library/sound-like-a-native-hungarian-pronunciation/curriculum">HungarianPod101 pronunciation lesson</a>.':'Do the matching chapter in <a href="https://www.magyar-ok.hu">MagyarOK</a> A1+, or listen to one HungarianPod101 dialogue.'} It is extra, not part of the hour.</p></div>`};
function route(){
  playNo++;au.pause();const h=decodeURIComponent(location.hash.slice(1))||'today',m=h.match(/^(day|topic|mock)-(\w+)$/);
  document.querySelectorAll('nav a').forEach(a=>{const t=a.hash.slice(1),on=t===h||(m&&((m[1]==='day'&&t==='today')||(m[1]!=='day'&&t==='exam')));a.classList.toggle('on',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
  scrollTo(0,0);if(m)pages[m[1]](m[1]==='day'?+m[2]:m[2]);else if(['today','plan','review','sounds','exam','guide'].includes(h))pages[h]();else pages.today()}
fetch('data.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{D=d;for(const u of[...D.L,...D.T,...D.R])U[u.id]=u;
  for(const p in D.audio)for(const h in D.audio[p])if(!where[h])where[h]=[p,...D.audio[p][h]];
  addEventListener('hashchange',route);route()}).catch(e=>{console.error(e);app.innerHTML='<p class="wrap">The course did not load. Check the connection and reload the page.</p>'});
}
