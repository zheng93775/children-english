# Position Words Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create `lessons/positions.html` — a 9-screen Position Words lesson (where is the cat?) with 10 vocab, a new Scene→Word game, phrase recording ×2, spelling, and final quiz totaling 100 stars.

**Architecture:** Single self-contained HTML file copied from `school-actions.html` and adapted. All CSS/JS inlined. New `initSceneChoose()` function implements the Screen 2 "看图选词" game type not present in any existing lesson.

**Tech Stack:** Vanilla JS, Web Speech API (TTS), MediaRecorder, Whisper via jsDelivr, localStorage, Canvas confetti.

## Global Constraints

- Single HTML file — no external CSS/JS files; only jsDelivr CDN allowed
- No Google services, no Web Speech API Recognition (GFW blocked)
- No emoji images — all visuals via Unicode emoji
- No page scrolling — every screen must fit in viewport without overflow
- Total star budget = exactly 100
- Whisper model: `Xenova/whisper-tiny.en` via `@xenova/transformers@2`
- Chinese UI labels, English learning content
- Debug helper: `window.goto = goTo` (jump to any screen by number)

---

## Star Budget

| Screen | Type | Stars |
|--------|------|-------|
| S1 Vocab Cards | 1⭐ per card × 10 | 10 |
| S2 Scene→Word | 10 correct × 1⭐ + 5⭐ bonus | 15 |
| S3 Listen→Scene | 8 correct × 1⭐ + 2⭐ bonus | 10 |
| S4 Phrase Rec A | 5 phrases × max 3⭐ | 15 |
| S5 Phrase Rec B | 5 phrases × max 3⭐ | 15 |
| S6 Spelling | 8 words × 2⭐ + 4⭐ bonus | 20 |
| S7 Final Quiz | 7 × 2⭐ + 1 × 1⭐ | 15 |
| **Total** | | **100** |

---

## Data Reference (copy exactly)

```js
const VOCAB = [
  {em:'📦\n🐱', en:'on',          zh:'在……上面'},
  {em:'🐱\n📦', en:'under',       zh:'在……下面'},
  {em:'📦🫣',   en:'behind',      zh:'在……后面'},
  {em:'🐾📦',   en:'in front of', zh:'在……前面'},
  {em:'📦😺',   en:'inside',      zh:'在……里面'},
  {em:'😾📦',   en:'outside',     zh:'在……外面'},
  {em:'🐱📦',   en:'next to',     zh:'紧挨着'},
  {em:'📦🐱',   en:'beside',      zh:'在旁边'},
  {em:'📦🐱📦', en:'between',     zh:'在……之间'},
  {em:'🐱⬆️\n📦',en:'above',     zh:'在……上方'},
];

const PHRASES_A = [
  {em:'📦\n🐱',   en:'The cat is on the box.',          zh:'猫在箱子上面。'},
  {em:'🐱\n📦',   en:'The cat is under the box.',       zh:'猫在箱子下面。'},
  {em:'📦🫣',     en:'The cat is behind the box.',      zh:'猫在箱子后面。'},
  {em:'🐾📦',     en:'The cat is in front of the box.', zh:'猫在箱子前面。'},
  {em:'📦😺',     en:'The cat is inside the box.',      zh:'猫在箱子里面。'},
];
const PHRASES_B = [
  {em:'😾📦',     en:'The cat is outside the box.',     zh:'猫在箱子外面。'},
  {em:'🐱📦',     en:'The cat is next to the box.',     zh:'猫紧挨着箱子。'},
  {em:'📦🐱',     en:'The cat is beside the box.',      zh:'猫在箱子旁边。'},
  {em:'📦🐱📦',  en:'The cat is between the boxes.',   zh:'猫在两个箱子之间。'},
  {em:'🐱⬆️\n📦',en:'The cat is above the box.',       zh:'猫在箱子上方。'},
];

const SPELL_WORDS = [
  {word:'on',      emoji:'📦\n🐱',   zh:'在上面', opts:['on','an','in','un']},
  {word:'under',   emoji:'🐱\n📦',   zh:'在下面', opts:['under','unded','undar','undur']},
  {word:'behind',  emoji:'📦🫣',     zh:'在后面', opts:['behind','behinde','behid','behand']},
  {word:'inside',  emoji:'📦😺',     zh:'在里面', opts:['inside','insid','insdie','insyde']},
  {word:'outside', emoji:'😾📦',     zh:'在外面', opts:['outside','outsid','outtside','outsyde']},
  {word:'beside',  emoji:'📦🐱',     zh:'在旁边', opts:['beside','besid','bside','besyde']},
  {word:'between', emoji:'📦🐱📦',  zh:'在之间', opts:['between','betwen','betwean','beetween']},
  {word:'above',   emoji:'🐱⬆️\n📦',zh:'在上方', opts:['above','abov','abuve','abouve']},
];
```

---

### Task 1: File scaffold + CSS + data

**Files:**
- Create: `lessons/positions.html`

**Interfaces:**
- Produces: complete HTML file with CSS, data constants, and screen HTML shells (S0–S8)

- [ ] **Step 1: Copy school-actions.html as starting point**

```bash
copy lessons\school-actions.html lessons\positions.html
```

- [ ] **Step 2: Replace `<title>` and CSS color variables**

In `positions.html`, replace:
```html
<title>School Actions — 兴兴学英语</title>
```
with:
```html
<title>Position Words — 兴兴学英语</title>
```

Replace the `:root` block:
```css
:root{
  --sky:#4DC8F0;--grass:#6BCB77;--orange:#FF9A3C;
  --purple:#845EC2;--dark:#1A2E4A;
  --coral:#FF9A3C;--teal:#4DC8F0;--yellow:#FFD93D;--green:#6BCB77;
}
```

Replace the `body` background:
```css
body{
  font-family:"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;
  background:linear-gradient(135deg,#E8F8FF 0%,#F0FFE8 100%);
  display:flex;flex-direction:column;align-items:center;
  height:100vh;overflow:hidden;
}
```

- [ ] **Step 3: Add CSS for the new Scene→Word game (S2)**

After `.ss-opt.wrong{...}` block, insert:
```css
/* S2: Scene → Word */
.sc-scene{
  font-size:2.8rem;line-height:1.4;text-align:center;white-space:pre-line;
  background:#fff;border-radius:20px;padding:16px 24px;
  box-shadow:0 4px 20px rgba(0,0,0,0.1);margin:6px 0;
  min-width:120px;
}
.sc-q{font-size:1rem;font-weight:700;color:var(--dark);margin-bottom:8px}
.sc-round{font-size:0.85rem;color:#999;margin-bottom:4px}
.sc-opts{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;max-width:340px;margin-top:6px}
.sc-opt{
  background:#fff;border:3px solid transparent;border-radius:16px;
  padding:12px 8px;font-size:0.95rem;font-weight:700;color:var(--dark);
  cursor:pointer;text-align:center;box-shadow:0 2px 8px rgba(0,0,0,0.08);
  transition:border-color 0.15s,transform 0.12s;min-height:48px;
}
.sc-opt:active{transform:scale(0.95)}
.sc-opt.correct{border-color:var(--green);background:#f0fff4}
.sc-opt.wrong{border-color:var(--coral);background:#fff5f5;animation:shake 0.4s ease}
```

- [ ] **Step 4: Replace all data constants**

Remove the existing `const VOCAB=`, `PHRASE1`, `PHRASE2`, `SPELL_WORDS` blocks and replace with the Data Reference above. Also update:
```js
// Star budget: 10+15+10+15+15+20+15 = 100 ✓
const TOTAL=9;
const LS_KEY='xx_position_words_stars';
```

- [ ] **Step 5: Replace screen HTML (S0–S8)**

Replace everything between `<body>` and `<script>` (the screen divs) with:

```html
<canvas id="confetti-canvas"></canvas>

<div class="top-bar">
  <div class="prog-wrap"><div class="prog-fill" id="prog" style="width:0%"></div></div>
  <div class="stars-badge">⭐ <span id="star-count">0</span></div>
</div>

<div id="fb-overlay"><div id="fb-box"></div></div>

<!-- S0: Cover -->
<div class="screen active" id="s0">
  <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px">
    <div class="cover-mascot">🐱</div>
    <div class="cover-title">Where is<br>the Cat?</div>
    <div class="cover-sub">学习位置词 · 10个单词</div>
    <div style="font-size:1.4rem;letter-spacing:8px;margin-bottom:18px">📦 🐱 📦</div>
    <button class="btn-start" onclick="goTo(1)">开始学习 →</button>
  </div>
  <div class="mascot-bottom">🐣</div>
</div>

<!-- S1: Vocab Cards -->
<div class="screen" id="s1">
  <div class="sec-label">词汇卡片 🃏</div>
  <div class="vc-counter" id="vc-counter">1 / 10</div>
  <div class="vc-card" id="vc-card" onclick="speakVC()">
    <div class="vc-emoji" id="vc-emoji" style="white-space:pre-line;font-size:3rem;line-height:1.4"></div>
    <div class="vc-en" id="vc-en"></div>
    <div class="vc-zh" id="vc-zh"></div>
    <div class="vc-zh" id="vc-tip" style="font-size:0.8rem;color:#f4a261"></div>
  </div>
  <div class="vc-nav">
    <button class="btn btn-gray" id="vc-prev" onclick="vcNav(-1)">← 上一张</button>
    <button class="btn" id="vc-next" onclick="vcNav(1)">下一张 →</button>
  </div>
  <div class="mascot-bottom">🐣</div>
</div>

<!-- S2: Scene → Word (新题型) -->
<div class="screen" id="s2">
  <div class="sec-label">看图选词 🖼️</div>
  <div class="sc-round" id="sc-round">1 / 10</div>
  <div class="sc-q">Where is the cat? 🐱</div>
  <div class="sc-scene" id="sc-scene"></div>
  <div class="sc-opts" id="sc-opts"></div>
  <div class="mascot-bottom">🐣</div>
</div>

<!-- S3: Listen → Scene -->
<div class="screen" id="s3">
  <div class="sec-label">听音选图 🔊</div>
  <div class="ss-round" id="lc-round">1 / 10</div>
  <div class="ss-teacher" style="cursor:pointer" onclick="lcSpeak()">🔊</div>
  <div style="font-size:0.9rem;color:#888;margin-bottom:6px">点🔊再听一遍</div>
  <div class="ss-grid" id="lc-grid"></div>
  <div class="mascot-bottom">🐣</div>
</div>

<!-- S4: Phrase Recording A -->
<div class="screen" id="s4">
  <div class="sec-label">跟读练习① 🎤</div>
  <div class="ph-sub">Position words — part 1</div>
  <div class="ph-idx" id="ph1-idx">第 1 句 / 共 5 句</div>
  <div class="ph-visual" id="ph1-visual" style="white-space:pre-line;font-size:2.2rem;line-height:1.4"></div>
  <div class="ph-text" id="ph1-text" onclick="speak1()"></div>
  <button class="ph-zh-btn" onclick="toggleZh('ph1-zh')">看中文 👁</button>
  <div class="ph-zh-hint" id="ph1-zh"></div>
  <div class="ph-ai-badge" id="ph1-badge">🤖 模型加载中…</div>
  <button class="ph-rec-btn" id="ph1-rec-btn">🎙️</button>
  <div class="ph-result" id="ph1-result"></div>
  <div class="ph-after" id="ph1-after"></div>
  <div class="mascot-bottom">🐣</div>
</div>

<!-- S5: Phrase Recording B -->
<div class="screen" id="s5">
  <div class="sec-label">跟读练习② 🎤</div>
  <div class="ph-sub">Position words — part 2</div>
  <div class="ph-idx" id="ph2-idx">第 1 句 / 共 5 句</div>
  <div class="ph-visual" id="ph2-visual" style="white-space:pre-line;font-size:2.2rem;line-height:1.4"></div>
  <div class="ph-text" id="ph2-text" onclick="speak2()"></div>
  <button class="ph-zh-btn" onclick="toggleZh('ph2-zh')">看中文 👁</button>
  <div class="ph-zh-hint" id="ph2-zh"></div>
  <div class="ph-ai-badge" id="ph2-badge">🤖 模型加载中…</div>
  <button class="ph-rec-btn" id="ph2-rec-btn">🎙️</button>
  <div class="ph-result" id="ph2-result"></div>
  <div class="ph-after" id="ph2-after"></div>
  <div class="mascot-bottom">🐣</div>
</div>

<!-- S6: Spelling -->
<div class="screen" id="s6">
  <div class="sec-label">拼写练习 ✏️</div>
  <div class="sp-phase" id="sp-phase">拼写阶段</div>
  <div id="sp-learn" style="display:flex;flex-direction:column;align-items:center;width:100%">
    <div class="sp-visual" id="sp-em" style="white-space:pre-line;font-size:2.5rem;line-height:1.4"></div>
    <div class="sp-hint" id="sp-hint"></div>
    <div class="sp-slots" id="sp-slots"></div>
    <div class="sp-tile-row" id="sp-tiles"></div>
  </div>
  <div id="sp-test" style="display:none;flex-direction:column;align-items:center;width:100%">
    <div class="sp-visual" id="sp-test-em" style="white-space:pre-line;font-size:2.5rem;line-height:1.4"></div>
    <div class="sp-hint" id="sp-test-hint"></div>
    <div class="sp-test-opts" id="sp-test-opts"></div>
  </div>
  <div class="mascot-bottom">🐣</div>
</div>

<!-- S7: Final Quiz -->
<div class="screen" id="s7">
  <div class="sec-label">综合测验 🏆</div>
  <div class="fq-progress" id="fq-progress">第 1 题 / 共 8 题</div>
  <div class="fq-speaker" id="fq-speaker" onclick="fqPlay()" style="display:none">🔊</div>
  <div class="fq-q" id="fq-q"></div>
  <div class="fq-opts" id="fq-opts"></div>
  <div class="mascot-bottom">🐣</div>
</div>

<!-- S8: Celebration -->
<div class="screen" id="s8">
  <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center">
    <div class="cel-mascot">🐱</div>
    <div class="cel-title">太棒了！<br>你学会啦！</div>
    <div class="cel-score" id="cel-score">0 / 100 ⭐</div>
    <button class="btn btn-purple" onclick="resetAll()">再学一遍 🔄</button>
  </div>
</div>
```

- [ ] **Step 6: Open in browser and verify S0 cover renders without scroll, cat emoji shows, star counter = 0**

Open `lessons/positions.html` in browser. Check:
- Cover screen shows 🐱 emoji with bounce
- Title "Where is the Cat?" is visible
- No horizontal or vertical scrollbar
- Star counter shows ⭐ 0

- [ ] **Step 7: Commit scaffold**

```bash
git add lessons/positions.html
git commit -m "feat: positions.html scaffold — screens, CSS, data"
```

---

### Task 2: S1 Vocab Cards + core JS utilities

**Files:**
- Modify: `lessons/positions.html` (JS section)

**Interfaces:**
- Produces: `initVC()`, `vcNav(dir)`, `speakVC()`, `goTo(n)`, `addStars(n,x,y)`, `showFB(msg,cb)`, `cleanupTimers()`, `beep(freq,type,dur)`, `speak(text,rate)`, `shuffle(a)`, `rand(a,b)`, `phraseMatch(expected,got)`, `resetAll()`

- [ ] **Step 1: Replace the entire `<script>` block with the new JS**

Remove all JS from the old school-actions script (everything between `<script>` and the closing `</script>` before the module script). Replace with:

```js
// Star budget: 10+15+10+15+15+20+15 = 100 ✓
const TOTAL=9;
const LS_KEY='xx_position_words_stars';
let stars=0;
let _timers=[],_streams=[];

// ── Utils ──────────────────────────────────────────────────────────────
function rand(a,b){return a+Math.floor(Math.random()*(b-a+1))}
function shuffle(a){const b=[...a];for(let i=b.length-1;i>0;i--){const j=rand(0,i);[b[i],b[j]]=[b[j],b[i]]}return b}

function speak(text,rate=0.85){
  return new Promise(resolve=>{
    const u=new SpeechSynthesisUtterance(text);
    u.lang='en-US';u.rate=rate;u.onend=resolve;u.onerror=resolve;
    speechSynthesis.cancel();speechSynthesis.speak(u);
  });
}

function addStars(n,x,y){
  stars=Math.min(100,stars+n);
  document.getElementById('star-count').textContent=stars;
  try{localStorage.setItem(LS_KEY,stars)}catch(e){}
  if(x!==undefined){
    const el=document.createElement('div');
    el.className='star-pop';el.textContent='+'+n+'⭐';
    el.style.cssText=`left:${x-20}px;top:${y-30}px`;
    document.body.appendChild(el);
    setTimeout(()=>el.remove(),1000);
  }
}

function beep(freq=880,type='sine',dur=0.15){
  try{
    const ctx=new(window.AudioContext||window.webkitAudioContext)();
    const o=ctx.createOscillator(),g=ctx.createGain();
    o.type=type;o.frequency.value=freq;
    g.gain.setValueAtTime(0.3,ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+dur);
    o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+dur);
  }catch(e){}
}

function showFB(msg,cb){
  const ov=document.getElementById('fb-overlay'),box=document.getElementById('fb-box');
  box.innerHTML=msg;ov.classList.add('show');
  const t=setTimeout(()=>{ov.classList.remove('show');if(cb)cb();},1600);
  _timers.push(t);
}

function cleanupTimers(){
  _timers.forEach(clearTimeout);_timers=[];
  speechSynthesis.cancel();
  _streams.forEach(s=>{try{s.getTracks().forEach(t=>t.stop())}catch(e){}});
  _streams=[];
}

function goTo(n){
  cleanupTimers();
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  document.getElementById('s'+n).classList.add('active');
  document.getElementById('prog').style.width=Math.round(n/(TOTAL-1)*100)+'%';
  ({1:initVC,2:initSC,3:initLC,4:initPh1,5:initPh2,6:initSpell,7:initFQ,8:showCel}[n]||function(){})();
}
window.goto=goTo;

function resetAll(){
  stars=0;try{localStorage.removeItem(LS_KEY)}catch(e){}
  document.getElementById('star-count').textContent='0';
  goTo(0);
}

function phraseMatch(expected,got){
  const norm=s=>s.toLowerCase().replace(/[^a-z\s]/g,'').split(/\s+/).filter(Boolean);
  const ew=new Set(norm(expected)),gw=new Set(norm(got));
  let ov=0;gw.forEach(w=>{if(ew.has(w))ov++});
  return ew.size?ov/ew.size:0;
}

// ── S1: Vocab Cards — 10 stars (1 per card) ────────────────────────────
let vcIdx=0,vcDone=false;
function initVC(){vcIdx=0;vcDone=false;renderVC();speak(VOCAB[0].en)}
function renderVC(){
  const v=VOCAB[vcIdx];
  document.getElementById('vc-emoji').textContent=v.em;
  document.getElementById('vc-en').textContent=v.en;
  document.getElementById('vc-zh').textContent=v.zh;
  document.getElementById('vc-tip').textContent=(v.en==='beside')?'💡 "next to" 和 "beside" 都是在旁边哦！':'';
  document.getElementById('vc-counter').textContent=(vcIdx+1)+' / '+VOCAB.length;
  document.getElementById('vc-prev').style.display=vcIdx===0?'none':'';
  const nb=document.getElementById('vc-next');
  if(vcIdx===VOCAB.length-1){nb.textContent='全部学完！🎉';nb.className='btn btn-green'}
  else{nb.textContent='下一张 →';nb.className='btn'}
}
function speakVC(){speak(VOCAB[vcIdx].en)}
function vcNav(dir){
  if(dir===1&&vcIdx===VOCAB.length-1){
    if(!vcDone){vcDone=true;addStars(10,window.innerWidth/2,120)}
    showFB('🎉 全部看完！+10⭐',()=>goTo(2));return;
  }
  vcIdx=Math.max(0,Math.min(VOCAB.length-1,vcIdx+dir));
  renderVC();speak(VOCAB[vcIdx].en);
}
```

- [ ] **Step 2: Verify star awarding on vocab cards**

In browser: navigate to S1 (`goto(1)`). Click through all 10 cards. After clicking past the last card:
- Stars should reach 10
- "全部看完！+10⭐" feedback overlay appears
- Screen advances to S2

- [ ] **Step 3: Commit**

```bash
git add lessons/positions.html
git commit -m "feat: S1 vocab cards — 10 words, 10 stars"
```

---

### Task 3: S2 Scene→Word game (新题型)

**Files:**
- Modify: `lessons/positions.html`

**Interfaces:**
- Produces: `initSC()` — initialises the Scene→Word game; uses `VOCAB`, `addStars`, `showFB`, `beep`, `goTo`, `speak`, `shuffle`

- [ ] **Step 1: Add `initSC()` after the S1 vcNav function**

```js
// ── S2: Scene→Word — 10 correct × 1⭐ + 5⭐ bonus = 15 ───────────────
let scOrder=[],scIdx=0,scLocked=false,scCorrect=0;
function initSC(){
  scOrder=shuffle([...Array(VOCAB.length).keys()]);
  scIdx=0;scLocked=false;scCorrect=0;
  showSCRound();
}
function showSCRound(){
  scLocked=false;
  const vi=scOrder[scIdx];
  const v=VOCAB[vi];
  document.getElementById('sc-round').textContent=(scIdx+1)+' / '+VOCAB.length;
  document.getElementById('sc-scene').textContent=v.em;
  // pick 3 distractors from different vocab items
  const others=shuffle(VOCAB.filter((_,i)=>i!==vi)).slice(0,3);
  const opts=shuffle([{...v,correct:true},...others.map(o=>({...o,correct:false}))]);
  const grid=document.getElementById('sc-opts');grid.innerHTML='';
  opts.forEach(opt=>{
    const btn=document.createElement('button');
    btn.className='sc-opt';btn.textContent=opt.en;
    btn.onclick=()=>handleSC(btn,opt.correct,vi);
    grid.appendChild(btn);
  });
}
function handleSC(btn,correct,vi){
  if(scLocked)return;
  if(correct){
    scLocked=true;btn.classList.add('correct');beep(880);
    scCorrect++;
    addStars(1,btn.getBoundingClientRect().left+30,btn.getBoundingClientRect().top+20);
    speak(VOCAB[vi].en);
    const t=setTimeout(()=>{
      scIdx++;
      if(scIdx>=VOCAB.length){
        addStars(5,window.innerWidth/2,200);
        showFB('🎉 看图选词完成！+5⭐',()=>goTo(3));
      } else showSCRound();
    },900);_timers.push(t);
  } else {
    btn.classList.add('wrong');beep(220,'sawtooth',0.3);
    setTimeout(()=>btn.classList.remove('wrong'),450);
  }
}
```

- [ ] **Step 2: Verify S2 in browser**

Run `goto(2)`. Check:
- Scene emoji (e.g., `📦\n🐱`) displays in a pre-line white card
- 4 text buttons show position words (one correct)
- Clicking correct → green border, star popup, auto-advance after ~900ms
- Clicking wrong → shake animation, can retry
- After all 10 → "+5⭐" bonus feedback, advances to S3
- No scroll appears

- [ ] **Step 3: Commit**

```bash
git add lessons/positions.html
git commit -m "feat: S2 看图选词 (Scene→Word) — new game type, 15 stars"
```

---

### Task 4: S3 Listen→Scene

**Files:**
- Modify: `lessons/positions.html`

**Interfaces:**
- Produces: `initLC()`, `lcSpeak()` — listen and choose emoji scene; uses `VOCAB`, `addStars`, `showFB`, `beep`, `goTo`, `speak`, `shuffle`

- [ ] **Step 1: Add `initLC()` after `handleSC()`**

```js
// ── S3: Listen→Scene — 10 rounds × 1⭐ + 2⭐ bonus = 10 (capped) ────
// (implementation awards 1⭐ each round × 8, then +2⭐ bonus on finish = 10)
let lcOrder=[],lcIdx=0,lcLocked=false,lcCurVI=0;
function initLC(){
  lcOrder=shuffle([...Array(VOCAB.length).keys()]);
  lcIdx=0;lcLocked=false;
  showLCRound();
}
function lcSpeak(){if(lcIdx<VOCAB.length)speak(VOCAB[lcOrder[lcIdx]].en)}
function showLCRound(){
  lcLocked=false;
  lcCurVI=lcOrder[lcIdx];
  const v=VOCAB[lcCurVI];
  document.getElementById('lc-round').textContent=(lcIdx+1)+' / '+VOCAB.length;
  const otherIdxs=shuffle(VOCAB.map((_,i)=>i).filter(i=>i!==lcCurVI)).slice(0,3);
  const optsVI=shuffle([lcCurVI,...otherIdxs]);
  const grid=document.getElementById('lc-grid');grid.innerHTML='';
  optsVI.forEach(vi=>{
    const vv=VOCAB[vi];
    const btn=document.createElement('button');
    btn.className='ss-opt';
    btn.style.cssText='font-size:1.6rem;line-height:1.5;white-space:pre-line;padding:10px 6px';
    btn.textContent=vv.em;
    btn.onclick=()=>handleLC(btn,vi===lcCurVI);
    grid.appendChild(btn);
  });
  const t=setTimeout(()=>speak(v.en),300);_timers.push(t);
}
function handleLC(btn,correct){
  if(lcLocked)return;
  if(correct){
    lcLocked=true;btn.classList.add('correct');beep(880);
    // cap: first 8 correct give 1⭐, finish bonus 2⭐ = 10 total
    if(lcIdx<8)addStars(1,btn.getBoundingClientRect().left+30,btn.getBoundingClientRect().top+20);
    const t=setTimeout(()=>{
      lcIdx++;
      if(lcIdx>=VOCAB.length){
        addStars(2,window.innerWidth/2,200);
        showFB('🎉 听音选图完成！+2⭐',()=>goTo(4));
      } else showLCRound();
    },700);_timers.push(t);
  } else {
    btn.classList.add('wrong');beep(220,'sawtooth',0.3);
    setTimeout(()=>btn.classList.remove('wrong'),450);
  }
}
```

- [ ] **Step 2: Verify S3 in browser**

Run `goto(3)`. Check:
- 🔊 icon shows; TTS plays automatically
- 4 emoji scene buttons in 2×2 grid
- Correct selection: green, star popup, auto-advance
- Wrong selection: shake, no star deduction
- After all 10 rounds → bonus feedback, advances to S4
- Stars do not exceed 10 for this screen (8 + 2 bonus)

- [ ] **Step 3: Commit**

```bash
git add lessons/positions.html
git commit -m "feat: S3 Listen→Scene — 10 stars"
```

---

### Task 5: S4 & S5 Phrase Recording

**Files:**
- Modify: `lessons/positions.html`

**Interfaces:**
- Produces: `initPh1()`, `initPh2()`, `speak1()`, `speak2()`, `phRecord(sc)`, `phProcess(sc,blob)`, `phAddBtn(sc,phrases,idx,afterEl,forced)`, `phNext(sc,phrases,idx)`, `renderPh(sc)`, `toggleZh(id)`, `updateBadge(sc)`
- Consumes: `PHRASES_A`, `PHRASES_B`, `phraseMatch`, `speak`, `addStars`, `showFB`, `_timers`, `_streams`

- [ ] **Step 1: Add phrase recording functions after `handleLC()`**

This is a direct port from school-actions.html with `PHRASE1`/`PHRASE2` renamed to `PHRASES_A`/`PHRASES_B` and the 6-phrase count changed to 5. Copy these functions exactly, replacing all references:

```js
// ── S4 & S5: Phrase Recording — 5 phrases × max 3⭐ = 15 each ──────────
let phIdx1=0,phAttempts1=0;
let phIdx2=0,phAttempts2=0;
let phRecording=false,phRecorder=null,phChunks=[];

function updateBadge(sc){
  const el=document.getElementById('ph'+sc+'-badge');if(!el)return;
  if(window._whisperPipe===undefined)el.textContent='🤖 模型加载中…';
  else if(window._whisperPipe===null)el.textContent='🤖 降级模式（✅对比）';
  else el.textContent='🤖 AI识别就绪 ✅';
}
window._onWhisperReady=()=>{updateBadge(1);updateBadge(2)};

function initPh1(){phIdx1=0;phAttempts1=0;renderPh(1);updateBadge(1)}
function initPh2(){phIdx2=0;phAttempts2=0;renderPh(2);updateBadge(2)}
function speak1(){speak(PHRASES_A[phIdx1].en,0.8)}
function speak2(){speak(PHRASES_B[phIdx2].en,0.8)}
function toggleZh(id){const el=document.getElementById(id);el.style.display=el.style.display==='none'?'block':'none'}

function renderPh(sc){
  const phrases=sc===1?PHRASES_A:PHRASES_B;
  const idx=sc===1?phIdx1:phIdx2;
  const p=phrases[idx];
  document.getElementById('ph'+sc+'-idx').textContent='第'+(idx+1)+'句 / 共'+phrases.length+'句';
  document.getElementById('ph'+sc+'-visual').textContent=p.em;
  document.getElementById('ph'+sc+'-text').textContent=p.en;
  document.getElementById('ph'+sc+'-zh').textContent=p.zh;
  document.getElementById('ph'+sc+'-zh').style.display='none';
  document.getElementById('ph'+sc+'-result').textContent='';
  document.getElementById('ph'+sc+'-after').innerHTML='';
  if(sc===1)phAttempts1=0;else phAttempts2=0;
  const rb=document.getElementById('ph'+sc+'-rec-btn');
  rb.innerHTML='🎙️';rb.classList.remove('pulse');rb.disabled=false;
  rb.onclick=()=>phRecord(sc);
  const t=setTimeout(()=>speak(p.en,0.8),400);_timers.push(t);
}

async function phRecord(sc){
  if(phRecording)return;phRecording=true;
  const rb=document.getElementById('ph'+sc+'-rec-btn');
  rb.innerHTML='⏳';rb.classList.add('pulse');rb.disabled=true;
  try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:true});
    _streams.push(stream);phChunks=[];
    phRecorder=new MediaRecorder(stream);
    phRecorder.ondataavailable=e=>phChunks.push(e.data);
    phRecorder.onstop=async()=>{
      const blob=new Blob(phChunks,{type:'audio/webm'});
      phChunks=[];stream.getTracks().forEach(t=>t.stop());
      _streams=_streams.filter(s=>s!==stream);
      phRecording=false;rb.classList.remove('pulse');rb.innerHTML='🎙️';rb.disabled=false;
      rb.onclick=()=>phRecord(sc);
      await phProcess(sc,blob);
    };
    phRecorder.start();
    rb.innerHTML='⏹️';rb.disabled=false;
    rb.onclick=()=>{if(phRecorder&&phRecorder.state==='recording')phRecorder.stop()};
    const t=setTimeout(()=>{if(phRecorder&&phRecorder.state==='recording')phRecorder.stop()},5000);
    _timers.push(t);
  }catch(e){
    phRecording=false;rb.classList.remove('pulse');rb.innerHTML='🎙️';rb.disabled=false;
    rb.onclick=()=>phRecord(sc);
    document.getElementById('ph'+sc+'-result').textContent='❌ 无法访问麦克风';
  }
}

async function phProcess(sc,blob){
  const phrases=sc===1?PHRASES_A:PHRASES_B;
  const idx=sc===1?phIdx1:phIdx2;
  const p=phrases[idx];
  if(sc===1)phAttempts1++;else phAttempts2++;
  const attempts=sc===1?phAttempts1:phAttempts2;
  const resultEl=document.getElementById('ph'+sc+'-result');
  const afterEl=document.getElementById('ph'+sc+'-after');

  await speak(p.en,0.8);
  setTimeout(()=>{const a=new Audio(URL.createObjectURL(blob));a.play().catch(()=>{})},400);

  let score=null;
  if(window._whisperPipe){
    try{
      const ab=await blob.arrayBuffer();
      const actx=new AudioContext({sampleRate:16000});
      const dec=await actx.decodeAudioData(ab);
      const ch=dec.getChannelData(0);
      const res=await Promise.race([
        window._whisperPipe({audio:ch,sampling_rate:16000}),
        new Promise(r=>setTimeout(()=>r(null),20000))
      ]);
      if(res&&res.text){
        score=phraseMatch(p.en,res.text);
        console.log('[Whisper] expected:',p.en,'got:',res.text,'score:',score.toFixed(2));
      }
    }catch(e){console.warn('[Whisper] error',e)}
  }

  afterEl.innerHTML='';
  if(score===null){
    resultEl.textContent='✅ 对比完成';
    phAddBtn(sc,phrases,idx,afterEl,false);return;
  }

  let st=0,label='';
  if(score>=0.85){st=3;label='🏆🌟🌟🌟 完美！';launchConfetti()}
  else if(score>=0.70){st=3;label='🌟🌟🌟 太棒了！'}
  else if(score>=0.55){st=2;label='🌟🌟 很好！'}
  else if(score>=0.40){st=1;label='🌟 读对了！'}
  else if(attempts>=3){label='🎧 先听清楚';resultEl.textContent=label;phAddBtn(sc,phrases,idx,afterEl,true);return}
  else if(score>=0.20){resultEl.textContent='💪 快到了，再试！';const t=setTimeout(()=>phRecord(sc),1000);_timers.push(t);return}
  else{resultEl.textContent='🎧 先听清楚，再来！';const t=setTimeout(()=>phRecord(sc),1200);_timers.push(t);return}

  resultEl.textContent=label;
  if(st>0)addStars(st,window.innerWidth/2,220);
  phAddBtn(sc,phrases,idx,afterEl,false);
}

function phAddBtn(sc,phrases,idx,afterEl,forced){
  const b1=document.createElement('button');
  b1.className='btn btn-green';b1.textContent=forced?'我学会了 →':'我读对了 →';
  b1.onclick=()=>phNext(sc,phrases,idx);afterEl.appendChild(b1);
  const b2=document.createElement('button');
  b2.className='btn btn-gray';b2.textContent='再试一次 🔄';
  b2.onclick=()=>{afterEl.innerHTML='';document.getElementById('ph'+sc+'-result').textContent='';phRecord(sc)};
  afterEl.appendChild(b2);
}
function phNext(sc,phrases,idx){
  const ni=idx+1;
  if(ni>=phrases.length){
    showFB('🎉 跟读完成！',()=>goTo(sc===1?5:6));
  } else {
    if(sc===1)phIdx1=ni;else phIdx2=ni;
    renderPh(sc);
  }
}
```

- [ ] **Step 2: Verify phrase recording in browser**

Run `goto(4)`. Check:
- Emoji scene shows (white-space:pre-line applied)
- TTS auto-plays the first sentence after 400ms
- Record button (🎙️) is tappable
- After recording: TTS plays standard → then recording plays
- "看中文 👁" button reveals Chinese translation
- After 5 sentences → advance to S5
- Run `goto(5)` and verify Part B (outside/next to/beside/between/above)

- [ ] **Step 3: Commit**

```bash
git add lessons/positions.html
git commit -m "feat: S4 & S5 phrase recording — 30 stars total"
```

---

### Task 6: S6 Spelling Tiles

**Files:**
- Modify: `lessons/positions.html`

**Interfaces:**
- Produces: `initSpell()`, `renderSpLearn()`, `spTileClick(tile,wi)`, `startSpTest()`, `renderSpTest()`, `spTestPick(btn,correct,wi)`
- Consumes: `SPELL_WORDS` (8 entries), `addStars`, `showFB`, `beep`, `speak`, `shuffle`, `goTo`, `_timers`

- [ ] **Step 1: Add `initSpell()` and related functions after `phNext()`**

Direct port from school-actions with `SPELL_WORDS` already referencing the 8-word list. Replace the star comment:

```js
// ── S6: Spelling — 8 words × 2⭐ + 4⭐ bonus = 20 ────────────────────
let spLearnList=[],spLearnIdx=0,spCursor=0;
let spTestQueue=[],spTestIdx=0,spWrong=new Set();
let spEarned=new Set(),spTestLocked=false;

function initSpell(){
  spLearnList=[0,1,2,3,4,5,6,7];spLearnIdx=0;spCursor=0;
  spTestQueue=shuffle([0,1,2,3,4,5,6,7]);spTestIdx=0;
  spWrong=new Set();spEarned=new Set();spTestLocked=false;
  document.getElementById('sp-phase').textContent='拼写阶段 ✏️';
  document.getElementById('sp-learn').style.display='flex';
  document.getElementById('sp-test').style.display='none';
  renderSpLearn();
}
function renderSpLearn(){
  spCursor=0;
  const wi=spLearnList[spLearnIdx];
  const sw=SPELL_WORDS[wi];
  document.getElementById('sp-em').textContent=sw.emoji;
  document.getElementById('sp-hint').textContent=sw.zh;
  const slots=document.getElementById('sp-slots');slots.innerHTML='';
  for(let i=0;i<sw.word.length;i++){
    const s=document.createElement('div');s.className='sp-slot';s.id='sp-s'+i;slots.appendChild(s);
  }
  const tiles=document.getElementById('sp-tiles');tiles.innerHTML='';
  shuffle(sw.word.split('')).forEach((ch,i)=>{
    const t=document.createElement('button');t.className='sp-tile';t.textContent=ch.toUpperCase();t.id='sp-t'+i;
    t._ch=ch;t.onclick=function(){spTileClick(this,wi)};tiles.appendChild(t);
  });
  speak(sw.word);
}
function spTileClick(tile,wi){
  if(tile.classList.contains('used'))return;
  const sw=SPELL_WORDS[wi];
  if(tile._ch.toLowerCase()!==sw.word[spCursor].toLowerCase()){
    beep(220,'sawtooth',0.2);tile.classList.add('shake');
    const sl=document.getElementById('sp-s'+spCursor);if(sl)sl.classList.add('shake');
    setTimeout(()=>{tile.classList.remove('shake');if(sl)sl.classList.remove('shake')},400);
    return;
  }
  tile.classList.add('used');
  const sl=document.getElementById('sp-s'+spCursor);
  sl.textContent=tile._ch.toUpperCase();sl.classList.add('filled');
  spCursor++;
  if(spCursor>=sw.word.length){
    for(let i=0;i<sw.word.length;i++)document.getElementById('sp-s'+i).classList.add('correct-s');
    beep(880);
    if(!spEarned.has(wi)){spEarned.add(wi);addStars(2,window.innerWidth/2,300)}
    speak(sw.word);
    const t=setTimeout(()=>{
      spLearnIdx++;spCursor=0;
      if(spLearnIdx>=spLearnList.length)startSpTest();
      else renderSpLearn();
    },1200);_timers.push(t);
  }
}
function startSpTest(){
  document.getElementById('sp-phase').textContent='测试阶段 🧪';
  document.getElementById('sp-learn').style.display='none';
  document.getElementById('sp-test').style.display='flex';
  spTestIdx=0;spTestLocked=false;renderSpTest();
}
function renderSpTest(){
  if(spTestIdx>=spTestQueue.length){
    if(spWrong.size===0){
      addStars(4,window.innerWidth/2,200);
      showFB('🎉 拼写全掌握！+4⭐',()=>goTo(7));return;
    }
    spLearnList=[...spWrong];spTestQueue=shuffle([...spWrong]);
    spWrong=new Set();spLearnIdx=0;spTestIdx=0;spCursor=0;
    document.getElementById('sp-phase').textContent='重练阶段 🔄';
    document.getElementById('sp-test').style.display='none';
    document.getElementById('sp-learn').style.display='flex';
    renderSpLearn();return;
  }
  const wi=spTestQueue[spTestIdx];const sw=SPELL_WORDS[wi];
  document.getElementById('sp-test-em').textContent=sw.emoji;
  document.getElementById('sp-test-hint').textContent=sw.zh+' — 选出正确的拼写';
  const opts=document.getElementById('sp-test-opts');opts.innerHTML='';
  spTestLocked=false;
  shuffle([...sw.opts]).forEach(o=>{
    const b=document.createElement('button');b.className='sp-test-opt';b.textContent=o;
    b.onclick=()=>spTestPick(b,o===sw.word,wi);opts.appendChild(b);
  });
  speak(sw.word);
}
function spTestPick(btn,correct,wi){
  if(spTestLocked)return;spTestLocked=true;
  if(correct){
    btn.classList.add('correct');beep(880);
    const t=setTimeout(()=>{spTestLocked=false;spTestIdx++;renderSpTest()},700);_timers.push(t);
  } else {
    btn.classList.add('wrong');beep(220,'sawtooth',0.2);
    spWrong.add(wi);
    document.querySelectorAll('.sp-test-opt').forEach(b=>{if(b.textContent===SPELL_WORDS[wi].word)b.classList.add('correct')});
    const t=setTimeout(()=>{spTestLocked=false;spTestIdx++;renderSpTest()},1500);_timers.push(t);
  }
}
```

- [ ] **Step 2: Verify S6 in browser**

Run `goto(6)`. Check:
- First word is "on" — only 2 letter tiles appear, easy to spell
- Correct tile click fills the slot
- Wrong tile click shakes
- After spelling all 8 words → test phase shows 4-option quiz
- Wrong answer shows correct answer highlighted
- All correct → "+4⭐ bonus" feedback, advances to S7
- Star count for S6 should not exceed 20 total (16 from words + 4 bonus)

- [ ] **Step 3: Commit**

```bash
git add lessons/positions.html
git commit -m "feat: S6 spelling tiles — 8 words, 3-phase, 20 stars"
```

---

### Task 7: S7 Final Quiz + S8 Celebration

**Files:**
- Modify: `lessons/positions.html`

**Interfaces:**
- Produces: `initFQ()`, `renderFQ()`, `fqPlay()`, `fqPick(btn,correct)`, `showCel()`, `launchConfetti()`
- Consumes: `VOCAB`, `addStars`, `showFB`, `beep`, `speak`, `shuffle`, `_timers`

- [ ] **Step 1: Add `initFQ()` and celebration functions after `spTestPick()`**

```js
// ── S7: Final Quiz — 7×2⭐ + 1×1⭐ = 15 ─────────────────────────────
let fqIdx=0,fqLocked=false,fqQs=[];
function initFQ(){
  fqIdx=0;fqLocked=false;
  // types: 'listen' (TTS→emoji scene), 'scene' (emoji→EN word), 'fill' (ZH→EN word)
  fqQs=[
    {type:'listen',q:'听到的是哪个位置？',           target:0,opts:shuffle([0,2,4,7]),stars:2},
    {type:'listen',q:'听到的是哪个位置？',           target:8,opts:shuffle([6,7,8,9]),stars:2},
    {type:'scene', q:'Where is the cat? 选正确的词', target:1,opts:shuffle([1,0,3,5]),stars:2},
    {type:'scene', q:'Where is the cat? 选正确的词', target:9,opts:shuffle([9,2,5,6]),stars:2},
    {type:'fill',  q:'在里面 — 是哪个？',            target:4,opts:shuffle([4,5,8,2]),stars:2},
    {type:'fill',  q:'在两箱之间 — 是哪个？',        target:8,opts:shuffle([7,8,6,9]),stars:2},
    {type:'fill',  q:'在后面 — 是哪个？',            target:2,opts:shuffle([2,3,1,0]),stars:2},
    {type:'fill',  q:'在上方 — 是哪个？',            target:9,opts:shuffle([0,9,4,7]),stars:1},
  ];
  renderFQ();
}
function renderFQ(){
  const q=fqQs[fqIdx];
  document.getElementById('fq-progress').textContent='第'+(fqIdx+1)+'题 / 共'+fqQs.length+'题';
  fqLocked=false;
  const sp=document.getElementById('fq-speaker');
  sp.style.display=q.type==='listen'?'block':'none';
  if(q.type==='listen'){const t=setTimeout(()=>speak(VOCAB[q.target].en),300);_timers.push(t)}
  // scene type: show the target emoji scene IN the question area
  if(q.type==='scene'){
    document.getElementById('fq-q').innerHTML=
      '<div style="font-size:2rem;white-space:pre-line;margin-bottom:4px">'+VOCAB[q.target].em+'</div>'+
      '<div>'+q.q+'</div>';
  } else {
    document.getElementById('fq-q').textContent=q.q;
  }
  const opts=document.getElementById('fq-opts');opts.innerHTML='';
  q.opts.forEach(vi=>{
    const v=VOCAB[vi];const b=document.createElement('button');b.className='fq-opt';
    if(q.type==='listen'){
      // TTS heard → pick matching emoji scene + Chinese
      b.innerHTML='<div class="fq-em" style="white-space:pre-line;font-size:1.4rem;line-height:1.4">'+v.em+'</div><div>'+v.zh+'</div>';
    } else if(q.type==='scene'){
      // emoji shown in question → pick English word
      b.innerHTML='<div style="font-size:0.95rem;font-weight:700">'+v.en+'</div><div style="font-size:0.8rem;color:#888">'+v.zh+'</div>';
    } else {
      // fill (ZH→EN): pick emoji scene + English
      b.innerHTML='<div class="fq-em" style="white-space:pre-line;font-size:1.4rem;line-height:1.4">'+v.em+'</div><div>'+v.en+'</div>';
    }
    b.onclick=()=>fqPick(b,vi===q.target,q.stars);opts.appendChild(b);
  });
}
function fqPlay(){speak(VOCAB[fqQs[fqIdx].target].en)}
function fqPick(btn,correct,starVal){
  if(fqLocked)return;fqLocked=true;
  if(correct){
    btn.classList.add('correct');beep(880);
    addStars(starVal,btn.getBoundingClientRect().left+30,btn.getBoundingClientRect().top+20);
    const t=setTimeout(()=>{
      fqIdx++;
      if(fqIdx>=fqQs.length){showFB('🏆 测验完成！',()=>showCel())}
      else renderFQ();
    },700);_timers.push(t);
  } else {
    btn.classList.add('wrong');beep(220,'sawtooth',0.2);
    setTimeout(()=>{btn.classList.remove('wrong');fqLocked=false},500);
  }
}

// ── S8: Celebration ──────────────────────────────────────────────────────
function showCel(){
  cleanupTimers();
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  document.getElementById('s8').classList.add('active');
  document.getElementById('prog').style.width='100%';
  document.getElementById('cel-score').textContent=stars+' / 100 ⭐';
  launchConfetti();
}
function launchConfetti(){
  const canvas=document.getElementById('confetti-canvas');
  const ctx=canvas.getContext('2d');
  canvas.width=window.innerWidth;canvas.height=window.innerHeight;
  const cols=['#4DC8F0','#FFD93D','#6BCB77','#845EC2','#FF9A3C'];
  const pieces=Array.from({length:140},()=>({
    x:Math.random()*canvas.width,y:-10,
    w:7+Math.random()*10,h:4+Math.random()*8,
    c:cols[rand(0,cols.length-1)],r:Math.random()*360,
    vx:(Math.random()-0.5)*4,vy:1.5+Math.random()*3.5,vr:(Math.random()-0.5)*6,
  }));
  function draw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    pieces.forEach(p=>{
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.r*Math.PI/180);
      ctx.fillStyle=p.c;ctx.fillRect(-p.w/2,-p.h/2,p.w,p.h);
      ctx.restore();
      p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;p.vy+=0.05;
    });
    if(pieces.some(p=>p.y<canvas.height+20))requestAnimationFrame(draw);
    else ctx.clearRect(0,0,canvas.width,canvas.height);
  }
  requestAnimationFrame(draw);
}
```

- [ ] **Step 2: Verify S7 in browser**

Run `goto(7)`. Check:
- 8 questions cycle correctly
- "Listen" type plays TTS automatically, 🔊 icon shows
- "Scene" type shows emoji scene in answer options
- Correct answer → green, star popup
- Wrong answer → shake, retry (no star)
- After question 8 → "🏆 测验完成！" → S8 celebration
- Star count (if answered all correctly from S1) should be at 100

- [ ] **Step 3: Verify S8 celebration**

Run `goto(8)`. Check:
- Confetti rains in theme colors (blue/green/orange)
- Shows `🐱 太棒了！你学会啦！`
- Star score displays correctly
- "再学一遍 🔄" button resets and returns to S0

- [ ] **Step 4: Commit**

```bash
git add lessons/positions.html
git commit -m "feat: S7 final quiz + S8 celebration — 15 stars, complete lesson"
```

---

### Task 8: index.html + AGENTS.md updates

**Files:**
- Modify: `index.html` (add course card)
- Modify: `AGENTS.md` (add lesson to directory table)

**Interfaces:**
- Produces: `positions.html` accessible from the home page

- [ ] **Step 1: Add course to `index.html` courses array**

In `index.html`, after the `school-actions` entry in the `courses` array, add:
```js
  {
    emoji: "📦",
    en: "Position Words",
    zh: "猫在哪里？",
    href: "lessons/positions.html",
    from: "#4DC8F0",
    to: "#6BCB77",
  },
```

- [ ] **Step 2: Add lesson to AGENTS.md directory table**

In `AGENTS.md`, find the directory listing block and add after `school-actions.html`:
```
  positions.html      ← 已完成：Position Words（9 屏，10 个位置词，看图选词新题型，100 星）
```

- [ ] **Step 3: Full end-to-end smoke test**

Open `index.html` in browser. Check:
- New "Position Words 📦" card appears in grid
- Click card → opens `lessons/positions.html`
- Run `goto()` in console → prints 9 screen names (0–8)
- Run `goto(2)` → Scene→Word game loads, no scroll
- Run `goto(6)` → Spelling loads with "on" (2 letters) as first word
- Open `goto(8)` → 🐱 celebration shows

- [ ] **Step 4: Commit**

```bash
git add index.html AGENTS.md
git commit -m "feat: add Position Words to index and AGENTS.md"
```

---

### Task 9: Deploy

**Files:**
- No code changes

- [ ] **Step 1: Deploy to CDN**

```bash
pnpm run deploy
```

Expected: uploads `lessons/positions.html`, `index.html`, refreshes CDN cache.

- [ ] **Step 2: Verify live**

Open `https://jtest.jiguang.cn/english/index.html` in browser. Confirm the Position Words card appears and the lesson loads.

- [ ] **Step 3: Save memory**

Update `C:\Users\zheng\.claude\projects\D--data-children-study-english\memory\MEMORY.md` to record the new lesson.
