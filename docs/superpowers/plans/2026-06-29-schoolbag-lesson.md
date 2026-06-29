# Schoolbag Lesson Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create `lessons/schoolbag.html` — an 8-screen self-contained English lesson covering 12 schoolbag/stationery words for a 6-year-old, following the established classroom.html pattern.

**Architecture:** Single HTML file adapting `lessons/classroom.html` as the structural base. Key differences: 12-word dataset, orange/green color theme, "Pack Your Bag" Touch-It variant (Screen 3), 5 phrases (up from 4), 17-question quiz bank. All utility JS (audio, stars, Whisper, spelling, quiz) is copied from classroom.html with data substitutions.

**Tech Stack:** Vanilla HTML/CSS/JS · Web Speech API (TTS only) · @xenova/transformers@2 via jsDelivr (Whisper ASR) · localStorage

## Global Constraints
- Single HTML file, all CSS/JS inline — no external files
- No Google APIs; external CDN = jsDelivr only
- All visuals: emoji only, no `<img>` tags
- localStorage key: `xx_sb_stars` (never `xx_cl_stars`)
- TTS: `lang='en-US', rate=0.82, pitch=1.1`
- `window.goto(n)` debug helper exposed on `window`, valid range 0–7
- `TOTAL_SCREENS=7` (screens 0–7; progress bar = `n/7*100%`)
- No external images, no Google Fonts, no paid APIs

---

### Task 1: HTML scaffold + CSS + data constants

**Files:**
- Create: `lessons/schoolbag.html`

**Produces:** Complete file skeleton — `<head>`, full `<style>` block, all 8 `.screen` divs, wrapper elements, and all JS data constants. The `<script>` tag is present but the JS logic functions are added in later tasks.

- [ ] **Step 1: Read classroom.html to understand the full structure**

  Open and read `lessons/classroom.html` in full. Note these structural elements you will replicate:
  - `#top-bar` (progress bar + star counter, `position:fixed`)
  - `#app` (scroll container, `padding:80px 14px 30px`)
  - `#mascot` (fixed bottom-right, bouncing)
  - `#fb-overlay` (feedback popup)
  - `#confetti-canvas`
  - All CSS animation keyframes: `fadeIn`, `float`, `mascotBounce`, `shake`, `popOk`, `cardAppear`, `titlePop`, `starFloat`, `micRipple`, `micPulse`

- [ ] **Step 2: Create `lessons/schoolbag.html` with `<head>` and `<style>`**

  Copy the full `<style>` block from classroom.html. Apply these specific changes:

  **Root variables** — add `--orange` and change progress bar fill:
  ```css
  :root{
    --pink:#FF6B9D;--yellow:#FFD93D;--purple:#845EC2;
    --green:#6BCB77;--blue:#4D96FF;--orange:#FF9A3C;
    --dark:#1B3A5C;--shadow:0 8px 24px rgba(0,0,0,.15);--r:20px;
  }
  ```

  **Progress bar fill** — orange→green gradient:
  ```css
  #pb-fill{height:100%;background:linear-gradient(90deg,var(--orange),var(--green));border-radius:8px;transition:width .5s ease;width:0%;}
  ```

  **Progress bar background:**
  ```css
  #pb-wrap{flex:1;height:16px;background:#FFE8C8;border-radius:8px;overflow:hidden;}
  ```

  **Section title** — orange→green gradient:
  ```css
  .sec-title{
    background:linear-gradient(135deg,var(--orange),var(--green));color:#fff;
    border-radius:16px;padding:10px 24px;font-size:1.2rem;font-weight:bold;
    text-align:center;box-shadow:var(--shadow);
  }
  ```

  **Add schoolbag grid styles** (after existing `.cl-grid`/`.cl-cell` rules, or in place of them — `.cl-*` rules can be omitted since we use `.sb-*` instead):
  ```css
  .sb-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;width:100%;max-width:490px;}
  .sb-cell{
    background:#fff;border:3px solid #FFE8C8;border-radius:14px;
    padding:8px 3px;text-align:center;cursor:pointer;
    transition:all .2s;box-shadow:0 3px 8px rgba(0,0,0,.07);
    min-height:82px;display:flex;flex-direction:column;
    align-items:center;justify-content:center;gap:2px;
  }
  .sb-cell:active{transform:scale(.94);}
  .sb-cell.correct{background:#E8FFE8;border-color:var(--green);animation:popOk .4s;}
  .sb-cell.wrong{background:#FFE8E8;border-color:#FF6B6B;animation:shake .4s;}
  .sb-cell.done{background:#FFF5E8;border-color:#FFCCA0;opacity:.75;cursor:default;}
  .sb-emoji{font-size:2rem;}
  .sb-en{font-size:.65rem;font-weight:bold;color:var(--orange);word-break:break-word;line-height:1.3;}
  .sb-zh{font-size:.6rem;color:#aaa;}
  ```

  Keep all other CSS from classroom.html identical (`.vcrd`, `.ch-grid`, `.ph-card-new`, `.spell-box`, `.mo-ch-grid`, etc. are all reused).

- [ ] **Step 3: Write the HTML body with all 8 screen divs**

  Write the full `<body>` with `#top-bar`, `#app` containing screens 0–7, `#mascot`, `#fb-overlay`, `#confetti-canvas`. Use this content:

  **Shared body wrapper** (identical to classroom.html):
  ```html
  <div id="top-bar">
    <div id="pb-wrap"><div id="pb-fill"></div></div>
    <div id="star-counter">⭐ 0</div>
  </div>
  <div id="app">
    <!-- screens go here -->
  </div>
  <div id="mascot" onclick="mascotTalk()">🐣</div>
  <div id="fb-overlay"></div>
  <canvas id="confetti-canvas"></canvas>
  ```

  **Screen 0 — Welcome:**
  ```html
  <div class="screen active" id="screen-0">
    <div style="height:8px;"></div>
    <div class="float-emojis"><span>🎒</span><span>📏</span><span>✏️</span><span>📖</span><span>✂️</span><span>📓</span></div>
    <div class="wname">🎒 兴兴的书包英语课！</div>
    <div class="ttl-en">My Schoolbag</div>
    <p class="hint">今天我们来认识书包里的文具！</p>
    <div class="mod-list">
      <div class="mod-item"><span class="mi-ico">📚</span>文具单词 12 个</div>
      <div class="mod-item"><span class="mi-ico">🎮</span>听音选图 + 整理书包游戏</div>
      <div class="mod-item"><span class="mi-ico">💬</span>5 句日常文具对话跟读</div>
      <div class="mod-item"><span class="mi-ico">✏️</span>拼写练习 4 个单词</div>
      <div class="mod-item"><span class="mi-ico">⭐</span>收集星星，赢得大奖励！</div>
    </div>
    <button class="btn btn-or btn-lg" onclick="startLearning()">🚀 开始学习！</button>
    <p class="hint">学习时间约 20 分钟</p>
  </div>
  ```

  **Screen 1 — Vocab Cards** (copy from classroom.html screen-1, no changes needed):
  ```html
  <div class="screen" id="screen-1">
    <div class="sec-title">📚 词汇学习 — 书包文具</div>
    <div class="instr">👆 点击图片或单词听发音！</div>
    <div class="vcrd" id="vcrd">
      <span class="v-emoji" id="v-emoji" onclick="speakVocab()">📏</span>
      <div class="v-word" id="v-word" onclick="speakVocab()">ruler</div>
      <div class="v-zh" id="v-zh">尺子</div>
      <button class="btn-snd btn" onclick="speakVocab()">🔊</button>
    </div>
    <div class="card-ctr" id="v-ctr">第 1 个，共 12 个</div>
    <div class="card-nav">
      <button class="btn btn-pu" id="v-prev" onclick="vocabPrev()" style="display:none">← 上一个</button>
      <button class="btn btn-or" id="v-next" onclick="vocabNext()">下一个 →</button>
    </div>
  </div>
  ```

  **Screen 2 — Listen & Choose** (copy from classroom.html screen-2, change button color to `btn-or`):
  ```html
  <div class="screen" id="screen-2">
    <div class="sec-title">🎮 游戏一：听音选图</div>
    <div class="instr">🔊 听英文单词，点击正确图片！连续答对 3 次就过关！</div>
    <div class="g-prompt">
      <div class="score-disp" id="g1-score">连续进度：○ ○ ○</div>
      <div style="margin-top:10px;">
        <button class="btn btn-or" onclick="g1PlayAudio()" style="font-size:1.05rem;padding:12px 26px;">🔊 再听一次</button>
      </div>
    </div>
    <div class="ch-grid" id="g1-grid"></div>
  </div>
  ```

  **Screen 3 — Pack Your Bag:**
  ```html
  <div class="screen" id="screen-3">
    <div class="sec-title">🎒 游戏二：整理书包</div>
    <div class="instr">👂 听到指令，快找到那个文具！</div>
    <div class="g2-question" id="g2-question">准备好了吗？🎒</div>
    <div class="g-prompt" style="max-width:490px;width:100%;">
      <div class="score-disp" id="g2-score">答题进度：0 / 12</div>
      <div style="margin-top:10px;">
        <button class="btn btn-or" onclick="g2PlayQ()" style="font-size:1rem;padding:11px 22px;">🔊 再听一次</button>
      </div>
    </div>
    <div class="sb-grid" id="g2-grid"></div>
  </div>
  ```

  **Screen 4 — Phrase Recording** (copy from classroom.html screen-4 verbatim, change `id="ph-char"` emoji initial value to `🎒`):
  ```html
  <div class="screen" id="screen-4">
    <div class="sec-title">💬 句子跟读</div>
    <div class="ph-dots" id="ph-dots"></div>
    <div id="ph-char" style="font-size:5rem;animation:float 2.5s ease-in-out infinite;">🎒</div>
    <div class="ph-card-new" id="ph-card"></div>
    <div class="ph-speed-row">
      <button class="btn btn-or" onclick="playPhrase(.78)" style="font-size:1.05rem;padding:13px 22px;">🐰 正常语速</button>
      <button class="btn btn-pu" onclick="playPhrase(.42)" style="font-size:1.05rem;padding:13px 22px;">🐢 慢速跟读</button>
    </div>
    <div id="ph-mic-area" style="display:flex;flex-direction:column;align-items:center;gap:6px;">
      <div class="mic-wrapper">
        <div class="mic-ring"></div><div class="mic-ring"></div><div class="mic-ring"></div>
        <button class="mic-btn" id="ph-mic-btn" onclick="toggleRecording()" title="点击录音">🎤</button>
      </div>
      <div class="mic-status" id="ph-mic-status">👆 点击麦克风开始跟读</div>
      <div id="ph-ai-badge"></div>
    </div>
    <div id="ph-after" style="display:none;flex-direction:column;align-items:center;gap:12px;">
      <div id="ph-after-msg" style="font-size:1rem;color:var(--orange);font-weight:bold;text-align:center;"></div>
      <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center;">
        <button class="btn btn-gr btn-lg" id="ph-next-btn" onclick="phraseNext()">我学会了 →</button>
        <button class="btn btn-or" onclick="redoRecording()" style="font-size:1.1rem;padding:14px 24px;">重来跟读 🎤</button>
      </div>
    </div>
    <div id="ph-prog" style="font-size:.9rem;color:#aaa;"></div>
  </div>
  ```

  **Screen 5 — Spelling** (identical to classroom.html screen-5):
  ```html
  <div class="screen" id="screen-5">
    <div class="sec-title">✏️ 游戏三：拼写单词</div>
    <div class="instr" id="g3-instr">学习：参照上方单词，按顺序点击字母！</div>
    <div class="spell-box" id="spell-box"></div>
    <div class="score-disp" id="g3-score"></div>
  </div>
  ```

  **Screen 6 — Final Quiz** (identical to classroom.html screen-6, update total to 10):
  ```html
  <div class="screen" id="screen-6">
    <div class="sec-title">📝 综合小测验</div>
    <div class="instr">展示你今天学到的！加油！💪</div>
    <div class="score-disp" id="fq-prog">第 1 题，共 10 题</div>
    <div id="fq-area" style="width:100%;max-width:490px;display:flex;flex-direction:column;align-items:center;gap:14px;"></div>
  </div>
  ```

  **Screen 7 — Celebration:**
  ```html
  <div class="screen" id="screen-7" style="text-align:center;gap:22px;">
    <div style="height:16px;"></div>
    <div class="cel-ttl">🎉 兴兴超棒！</div>
    <div style="font-size:1.25rem;color:var(--dark);">你完成了书包英语课！</div>
    <div class="star-tot" id="cel-stars">⭐ 0 颗星星</div>
    <div style="font-size:6rem;cursor:pointer;animation:float 3s ease-in-out infinite;" onclick="lightUp(this)">🎒</div>
    <div class="hint">👆 点击书包庆祝吧！</div>
    <div style="background:#fff;border-radius:20px;padding:18px 20px;box-shadow:var(--shadow);max-width:390px;width:100%;text-align:center;">
      <div style="font-size:1.05rem;color:var(--dark);font-weight:bold;margin-bottom:10px;">🌟 今天学到了</div>
      <div style="font-size:.88rem;color:#555;line-height:2.3;">
        ruler 📏 &nbsp; book 📖 &nbsp; pencil ✏️ &nbsp; crayon 🖍️<br>
        pen 🖊️ &nbsp; scissors ✂️ &nbsp; eraser 🩹 &nbsp; schoolbag 🎒<br>
        pencilcase 🗃️ &nbsp; sharpener ⚙️ &nbsp; glue 🫙 &nbsp; notebook 📓<br>
        <strong>"I have a pencil."</strong><br>
        <strong>"Can I borrow your eraser?"</strong>
      </div>
    </div>
    <button class="btn btn-or btn-lg" onclick="resetAll()">再玩一次 🔄</button>
  </div>
  ```

- [ ] **Step 4: Add data constants in `<script>` tag**

  Place a `<script>` tag after `</div><!-- /app -->` (before `#mascot`). Add all data constants:

  ```js
  const VOCAB=[
    {word:'ruler',      emoji:'📏',zh:'尺子'},
    {word:'book',       emoji:'📖',zh:'书'},
    {word:'pencil',     emoji:'✏️',zh:'铅笔'},
    {word:'crayon',     emoji:'🖍️',zh:'蜡笔'},
    {word:'pen',        emoji:'🖊️',zh:'钢笔'},
    {word:'scissors',   emoji:'✂️',zh:'剪刀'},
    {word:'eraser',     emoji:'🩹',zh:'橡皮擦'},
    {word:'schoolbag',  emoji:'🎒',zh:'书包'},
    {word:'pencilcase', emoji:'🗃️',zh:'铅笔盒'},
    {word:'sharpener',  emoji:'⚙️',zh:'卷笔刀'},
    {word:'glue',       emoji:'🫙',zh:'胶水'},
    {word:'notebook',   emoji:'📓',zh:'笔记本'},
  ];
  const PHRASES=[
    {en:'This is my schoolbag.',     zh:'这是我的书包。',          tip:'介绍自己的书包',       char:'🎒'},
    {en:'I have a pencil.',          zh:'我有一支铅笔。',          tip:'说自己有什么文具',     char:'✏️'},
    {en:'Where is my ruler?',        zh:'我的尺子在哪里？',        tip:'找不到东西时这样说',   char:'📏'},
    {en:'Can I borrow your eraser?', zh:'我可以借你的橡皮擦吗？',  tip:'向同学借东西时说',     char:'🩹'},
    {en:'Put the book in your bag.', zh:'把书放进书包里。',        tip:'收拾书包时的指令',     char:'📖'},
  ];
  const SPELL_LESSONS=[
    {word:'book',  emoji:'📖',zh:'书',    testOpts:['book','look','cook','took']},
    {word:'pen',   emoji:'🖊️',zh:'钢笔',  testOpts:['pen','hen','ten','den']},
    {word:'glue',  emoji:'🫙',zh:'胶水',  testOpts:['glue','blue','clue','true']},
    {word:'ruler', emoji:'📏',zh:'尺子',  testOpts:['ruler','color','super','water']},
  ];
  const FQ_BANK=[
    {type:'img-word',emoji:'📏',correct:'ruler',      opts:['ruler','book','pencil','crayon'],           zh:'这个图片的英文是？'},
    {type:'img-word',emoji:'📖',correct:'book',       opts:['book','notebook','ruler','pen'],            zh:'这个图片的英文是？'},
    {type:'img-word',emoji:'✏️',correct:'pencil',     opts:['pencil','crayon','pen','eraser'],           zh:'这个图片的英文是？'},
    {type:'img-word',emoji:'✂️',correct:'scissors',   opts:['scissors','sharpener','glue','ruler'],      zh:'这个图片的英文是？'},
    {type:'img-word',emoji:'🎒',correct:'schoolbag',  opts:['schoolbag','pencilcase','notebook','book'], zh:'这个图片的英文是？'},
    {type:'img-word',emoji:'🫙',correct:'glue',       opts:['glue','crayon','eraser','sharpener'],       zh:'这个图片的英文是？'},
    {type:'word-img',word:'ruler',      correct:'📏',opts:['📏','📖','✏️','🖊️'],           zh:'"ruler" 对应哪个图片？'},
    {type:'word-img',word:'scissors',   correct:'✂️',opts:['✂️','🩹','⚙️','🗃️'],          zh:'"scissors" 对应哪个图片？'},
    {type:'word-img',word:'schoolbag',  correct:'🎒',opts:['🎒','📓','🫙','📏'],           zh:'"schoolbag" 对应哪个图片？'},
    {type:'word-img',word:'notebook',   correct:'📓',opts:['📓','📖','🗃️','🎒'],           zh:'"notebook" 对应哪个图片？'},
    {type:'fill',emoji:'✏️',correct:'pencil',    opts:['pencil','crayon','pen','ruler'],       zh:'I have a ___.'},
    {type:'fill',emoji:'🎒',correct:'schoolbag', opts:['schoolbag','notebook','book','bag'],   zh:'This is my ___.'},
    {type:'fill',emoji:'📏',correct:'ruler',     opts:['ruler','eraser','pen','glue'],         zh:'Where is my ___?'},
    {type:'fill',emoji:'🩹',correct:'eraser',    opts:['eraser','pencil','crayon','sharpener'],zh:'Can I borrow your ___?'},
    {type:'listen',word:'crayon',     correct:'🖍️',opts:['🖍️','✏️','🖊️','📏'],           zh:'听单词，点击对应图片'},
    {type:'listen',word:'sharpener',  correct:'⚙️',opts:['⚙️','✂️','🫙','🗃️'],           zh:'听单词，点击对应图片'},
    {type:'listen',word:'pencilcase', correct:'🗃️',opts:['🗃️','🎒','📓','📖'],           zh:'听单词，点击对应图片'},
  ];
  const TOTAL_SCREENS=7;
  ```

- [ ] **Step 5: Open in browser, verify screen 0 renders**

  Open `lessons/schoolbag.html` directly in browser. Expected: orange-gradient button "🚀 开始学习！", 🎒 floating emojis, module list. No JS errors (script has only data constants so far).

---

### Task 2: Core JS + vocab screen

**Files:**
- Modify: `lessons/schoolbag.html` — add to `<script>` block after data constants

**Produces:** All utility functions + Screen 1 (Vocab) logic

- [ ] **Step 1: Add STATE block**

  Copy verbatim from classroom.html (the section starting `// STATE`). Variables: `stars`, `vIdx`, `g1Queue`, `g1QIdx`, `g1Streak`, `g1ErrThisQ`, `G1_TARGET`, `g2Queue`, `g2QIdx`, `g2Locked`, `g2Timer`, `g3LIdx`, `g3Phase`, `g3Filled`, `g3Blanks`, `g3SpeakTimer`, `g3SpeakCount`, `g3ErrorTimer`, `phIdx`, `phRecorder`, `phAudioChunks`, `phRecordedBlob`, `phRecording`, `phMicStream`, `fqIdx`, `fqOk`, `fqQs`, `audioCtx`.

  Change only the localStorage read line:
  ```js
  let stars=parseInt(localStorage.getItem('xx_sb_stars')||'0');
  ```

- [ ] **Step 2: Add AUDIO + STARS blocks**

  Copy verbatim from classroom.html: `getAC()`, `playSound()`, `speak()`, `addStars()`, `updatePB()`, `showFB()`, `confetti()`, `shuffle()`.

  In `addStars()`, change the localStorage key:
  ```js
  function addStars(n,x,y){
    stars+=n;localStorage.setItem('xx_sb_stars',stars);
    // ... rest identical to classroom.html
  }
  ```

- [ ] **Step 3: Add CLEANUP & NAVIGATION block**

  Copy `cleanupTimers()` verbatim from classroom.html.

  Write `showScreen()`:
  ```js
  function showScreen(n){
    document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
    document.getElementById('screen-'+n).classList.add('active');
    updatePB(n);document.getElementById('app').scrollTop=0;
    if(n>=7)document.getElementById('mascot').textContent='🎓';
  }
  ```

  Write `goTo()`:
  ```js
  function goTo(n){
    cleanupTimers();showScreen(n);
    ({1:initVocab,2:initG1,3:initG2,4:initPhrases,5:initG3,6:initFQ,7:showCelebration}[n]||function(){})();
  }
  function startLearning(){getAC();goTo(1);}
  ```

  Write `resetAll()`:
  ```js
  function resetAll(){
    localStorage.removeItem('xx_sb_stars');stars=0;
    document.getElementById('star-counter').textContent='⭐ 0';
    document.getElementById('mascot').textContent='🐣';
    goTo(0);
  }
  ```

  Write `mascotTalk()` and `lightUp()`:
  ```js
  function mascotTalk(){
    const msgs=['加油！你很棒！💪','继续学！快成功了！🌟','你是英语小达人！🏆','Keep going! You can do it!'];
    showFB(msgs[Math.floor(Math.random()*msgs.length)],'🐣');
  }
  function lightUp(el){
    el.style.animation='none';void el.offsetWidth;
    el.style.animation='float 3s ease-in-out infinite';confetti();
  }
  ```

  Write `window.goto` debug helper:
  ```js
  window.goto=function(n){
    const NAMES={0:'Welcome',1:'Vocab',2:'Game1-Listen',3:'Game2-PackBag',4:'Phrases',5:'Game3-Spell',6:'FinalQuiz',7:'Celebration'};
    if(n===undefined){console.table(Object.entries(NAMES).map(([k,v])=>({screen:+k,name:v})));return'👆 run goto(n) with a screen number';}
    n=+n;if(n<0||n>7||isNaN(n))return console.error('Screen must be 0–7');
    goTo(n);return`✅ Jumped to screen ${n}: ${NAMES[n]||'?'}`;
  };
  ```

- [ ] **Step 4: Add VOCAB CARDS block**

  Copy `initVocab()`, `renderVocab()`, `speakVocab()`, `vocabPrev()` verbatim from classroom.html.

  Write `vocabNext()` with updated star message and next screen:
  ```js
  function vocabNext(){
    if(vIdx<VOCAB.length-1){vIdx++;renderVocab();}
    else{addStars(3);showFB('太棒了！学完12个单词！⭐⭐⭐','🎉',()=>goTo(2));}
  }
  ```

- [ ] **Step 5: Test Screen 1 in browser**

  Open file, click "开始学习！". Expected:
  - Screen 1 shows 📏 ruler card, TTS speaks "ruler"
  - Click through all 12 cards (prev/next buttons work)
  - After card 12, "学完了！🎉" button triggers popup → screen 2 (blank/error OK for now)
  - Star counter shows ⭐ 3 after completion

---

### Task 3: Game 1 (Listen & Choose) + Game 2 (Pack Your Bag)

**Files:**
- Modify: `lessons/schoolbag.html` — add to `<script>` block

**Produces:** `initG1()`, `renderG1()`, `g1Pick()`, `g1PlayAudio()` + `initG2()`, `renderG2Grid()`, `g2PlayQ()`, `g2Pick()`

- [ ] **Step 1: Add Game 1 — Listen & Choose**

  Copy `initG1()`, `renderG1()`, `g1Pick()`, `g1PlayAudio()` verbatim from classroom.html. No changes needed — these functions reference `VOCAB` (now 12 items) and work unchanged.

  Verify the completion callback in `renderG1()` calls `goTo(3)`:
  ```js
  if(g1Streak>=G1_TARGET){addStars(3);showFB(`连续答对 ${G1_TARGET} 次！你掌握了！🏆`,'🌟',()=>goTo(3));return;}
  ```

- [ ] **Step 2: Add Game 2 — Pack Your Bag**

  Add this complete section:
  ```js
  // ══════════════════════════════════
  // SCREEN 3: GAME 2 – PACK YOUR BAG
  // ══════════════════════════════════
  function initG2(){
    g2Queue=shuffle([...VOCAB]);g2QIdx=0;g2Locked=false;
    renderG2Grid();
    setTimeout(()=>g2PlayQ(),800);
  }
  function renderG2Grid(){
    const grid=document.getElementById('g2-grid');
    grid.innerHTML='';
    VOCAB.forEach((v,i)=>{
      const cell=document.createElement('div');
      cell.className='sb-cell';cell.id='sb-cell-'+i;
      cell.innerHTML=`<div class="sb-emoji">${v.emoji}</div><div class="sb-en">${v.word}</div><div class="sb-zh">${v.zh}</div>`;
      cell.onclick=()=>g2Pick(i);
      grid.appendChild(cell);
    });
    document.getElementById('g2-score').textContent=`答题进度：0 / ${VOCAB.length}`;
  }
  function g2PlayQ(){
    if(g2QIdx>=g2Queue.length||g2Locked)return;
    const v=g2Queue[g2QIdx];
    document.getElementById('g2-question').textContent=`👜 Put the ${v.word} in your bag!`;
    speak(`Put the ${v.word} in your bag`,0.78);
  }
  function g2Pick(idx){
    if(g2Locked)return;
    const v=g2Queue[g2QIdx];
    const cell=document.getElementById('sb-cell-'+idx);
    if(VOCAB[idx].word===v.word){
      g2Locked=true;
      cell.classList.add('correct');playSound('ok');
      setTimeout(()=>{
        cell.classList.remove('correct');cell.classList.add('done');
        g2QIdx++;g2Locked=false;
        document.getElementById('g2-score').textContent=`答题进度：${g2QIdx} / ${VOCAB.length}`;
        if(g2QIdx>=g2Queue.length){
          addStars(3);showFB('书包整理完成！太厉害了！🎒','🌟',()=>goTo(4));
        }else{
          setTimeout(()=>g2PlayQ(),600);
        }
      },600);
    }else{
      cell.classList.add('wrong');playSound('no');
      setTimeout(()=>cell.classList.remove('wrong'),450);
    }
  }
  ```

- [ ] **Step 3: Test Screen 2 in browser**

  In browser console: `goto(2)`. Expected:
  - Streak counter shows ○ ○ ○
  - TTS plays a vocab word
  - 4 emoji buttons appear in 2×2 grid
  - Correct click: green highlight + ✅ sound, streak increments
  - Wrong click: red shake + ✗ sound, streak resets
  - After 3 correct in a row: popup advances to screen 3

- [ ] **Step 4: Test Screen 3 in browser**

  In browser console: `goto(3)`. Expected:
  - 3×4 grid of 12 emoji items appears with word labels
  - TTS says "Put the ruler in your bag!" (or whatever first item is)
  - Instruction text above grid shows "👜 Put the ruler in your bag!"
  - Click correct item: turns green then fades to orange-tint, score increments
  - Click wrong item: red shake, no penalty
  - After all 12: popup +3⭐ and advances to screen 4

---

### Task 4: Phrase recording + Whisper (Screen 4)

**Files:**
- Modify: `lessons/schoolbag.html` — add to `<script>` block + add Whisper module tag

**Produces:** All phrase recording functions + Whisper integration

- [ ] **Step 1: Add phrase recording JS**

  Copy the complete phrase recording section from classroom.html verbatim. This includes:
  `initPhrases()`, `renderPhrase()`, `resetMicArea()`, `playPhrase()`, `toggleRecording()`, `onPhRecordingDone()`, `doPlayback()`, `runWhisper()`, `phraseMatch()`, `getPhraseFeedback()`, `applyFeedback()`, `updateAIBadge()`, `setMicStatus()`, `showPhraseDone()`, `redoRecording()`

  Write `phraseNext()` with 5-phrase completion and advance to screen 5:
  ```js
  function phraseNext(){
    phIdx++;
    if(phIdx>=PHRASES.length){addStars(2);showFB('对话全部学完！真棒！🌟','🌟',()=>goTo(5));return;}
    renderPhrase();setTimeout(()=>playPhrase(.78),400);
  }
  ```

- [ ] **Step 2: Add Whisper module script tag**

  After the closing `</script>` of the main script block, add at the end of `<body>`:
  ```html
  <script type="module">
  import{pipeline}from'https://cdn.jsdelivr.net/npm/@xenova/transformers@2/dist/transformers.min.js';
  pipeline('automatic-speech-recognition','Xenova/whisper-tiny.en')
    .then(p=>{window._whisperPipe=p;if(window._onWhisperReady)window._onWhisperReady();})
    .catch(()=>{window._whisperPipe=null;if(window._onWhisperReady)window._onWhisperReady();});
  </script>
  ```

- [ ] **Step 3: Test Screen 4 in browser**

  In browser console: `goto(4)`. Expected:
  - 5 dots appear at top (progress dots)
  - First phrase card shows "This is my schoolbag." in large text
  - Character emoji 🎒 floats above the card
  - TTS auto-plays the phrase
  - "🐰 正常语速" and "🐢 慢速跟读" buttons work
  - Mic button click starts recording (ripple animation, button turns red)
  - Second mic click stops recording → TTS plays standard → plays your recording
  - Console shows: `[Whisper] expected: "This is my schoolbag." | got: "..." | score: 0.xx`
  - Feedback message appears based on score
  - "我学会了 →" advances through all 5 phrases
  - After phrase 5, advances to screen 5

---

### Task 5: Spelling + Final Quiz + Celebration (Screens 5–7)

**Files:**
- Modify: `lessons/schoolbag.html` — add to `<script>` block

**Produces:** `initG3()`, `renderSpell()`, `spellClick()`, `spellTest()`, `spellTestClick()`, `startSpellTimer()`, `stopSpellTimer()` + `initFQ()`, `renderFQ()`, `fqPick()` + `showCelebration()`

- [ ] **Step 1: Add Spelling JS**

  Copy the complete spelling section from classroom.html verbatim (`startSpellTimer()`, `stopSpellTimer()`, `initG3()`, `renderSpell()`, `spellClick()`, `spellTest()`, `spellTestClick()`).

  The only change is in `spellTestClick()` where all lessons are done — change to advance to screen 6:
  ```js
  // Inside spellTestClick(), when g3LIdx >= SPELL_LESSONS.length:
  addStars(2);showFB('拼写全部完成！你好棒！✏️','🌟',()=>goTo(6));
  ```
  (Find this completion check in classroom.html's spelling section and update `goTo(5)` → `goTo(6)`.)

- [ ] **Step 2: Add Final Quiz JS**

  Copy `renderFQ()` and `fqPick()` verbatim from classroom.html.

  Write `initFQ()` with 10-question random selection:
  ```js
  function initFQ(){
    fqIdx=0;fqOk=0;
    fqQs=shuffle([...FQ_BANK]).slice(0,10);
    document.getElementById('fq-prog').textContent='第 1 题，共 10 题';
    renderFQ();
  }
  ```

  In `renderFQ()`, update the progress text format:
  ```js
  document.getElementById('fq-prog').textContent=`第 ${fqIdx+1} 题，共 10 题`;
  ```

  In `fqPick()`, when all 10 answered, advance to screen 7:
  ```js
  // When fqIdx >= fqQs.length (all answered):
  addStars(2);showFB('测验完成！你真的很棒！🏆','🎉',()=>goTo(7));
  ```

- [ ] **Step 3: Add Celebration function**

  ```js
  function showCelebration(){
    showScreen(7);
    const total=parseInt(localStorage.getItem('xx_sb_stars')||'0');
    document.getElementById('cel-stars').textContent=`⭐ ${total} 颗星星`;
    document.getElementById('mascot').textContent='🎓';
    setTimeout(()=>confetti(),400);
  }
  ```

- [ ] **Step 4: Test Screen 5 in browser**

  `goto(5)`. Expected:
  - First word "book 📖" appears with shuffled letter tiles (b, o, o, k in random order)
  - Clicking letters in correct order fills the blank slots
  - Wrong letter: slots shake red
  - Complete word: TTS speaks "book", success animation, advances to test phase
  - Test phase shows 4 word choices; correct = green, wrong = shake
  - After all 4 words: popup +2⭐, advances to screen 6

- [ ] **Step 5: Test Screen 6 in browser**

  `goto(6)`. Expected:
  - 10 questions appear one at a time
  - Mix of img→word, word→img, fill-in, and listen types
  - Correct: green highlight + ding sound + next question
  - Wrong: shake; retry allowed up to 2 times
  - Progress text updates: "第 2 题，共 10 题" etc.
  - After question 10: popup +2⭐, advances to screen 7

- [ ] **Step 6: Test Screen 7 in browser**

  `goto(7)`. Expected:
  - "🎉 兴兴超棒！" celebration title
  - Star total shown (accumulated from all screens)
  - Confetti fires after 400ms
  - Vocabulary summary shows all 12 words + 2 example sentences
  - Clicking 🎒 emoji triggers more confetti
  - "再玩一次 🔄" button resets stars to 0 and returns to screen 0

---

### Task 6: Update index.html + AGENTS.md + commit

**Files:**
- Modify: `index.html`
- Modify: `AGENTS.md`

- [ ] **Step 1: Add schoolbag course to index.html**

  Open `index.html`. Find the `courses` array in the `<script>` block. Add the schoolbag entry after the classroom entry:
  ```js
  {
    emoji: "🎒",
    en: "My Schoolbag",
    zh: "书包文具",
    href: "lessons/schoolbag.html",
    from: "#FF9A3C",
    to: "#6BCB77",
  },
  ```

- [ ] **Step 2: Update AGENTS.md directory table**

  Open `AGENTS.md`. Find the directory structure block:
  ```
  lessons/        ← 每个主题一个 HTML 文件
    birthday.html  ← 已完成：My Birthday（10 屏，约 1450 行）
    classroom.html ← 已完成：My Classroom（8 屏，教室物品 8 个单词）
  ```

  Add the schoolbag entry:
  ```
  lessons/        ← 每个主题一个 HTML 文件
    birthday.html  ← 已完成：My Birthday（10 屏，约 1450 行）
    classroom.html ← 已完成：My Classroom（8 屏，教室物品 8 个单词）
    schoolbag.html ← 已完成：My Schoolbag（8 屏，文具 12 个单词）
  ```

- [ ] **Step 3: Full end-to-end test**

  Open `index.html` in browser. Expected:
  - 3 course cards: 🎂 Birthday, 🏫 Classroom, 🎒 Schoolbag
  - Schoolbag card has orange→green gradient

  Click the schoolbag card and verify the full flow:
  - Screen 0 → "开始学习！" button → Screen 1
  - Screen 1 → flip 12 cards → Screen 2
  - Screen 2 → 3 correct answers → Screen 3
  - Screen 3 → all 12 items found → Screen 4
  - Screen 4 → read 5 phrases → Screen 5
  - Screen 5 → spell 4 words → Screen 6
  - Screen 6 → answer 10 quiz questions → Screen 7
  - Screen 7 → confetti fires, star total visible

  Verify: progress bar reaches 100% on screen 7.
  Verify: `goto()` in console prints screen name table.

- [ ] **Step 4: Commit**

  ```bash
  git add lessons/schoolbag.html index.html AGENTS.md
  git commit -m "feat: add schoolbag lesson (12 words, Pack-Your-Bag game, 5 phrases)"
  ```

---

## Self-Review

### Spec Coverage
- ✅ 12 vocab words: ruler, book, pencil, crayon, pen, scissors, eraser, schoolbag, pencilcase, sharpener, glue, notebook
- ✅ 8 screens (0–7), TOTAL_SCREENS=7
- ✅ Screen 1: Vocab cards with TTS
- ✅ Screen 2: Listen & Choose, 3-streak
- ✅ Screen 3: Pack Your Bag — 3×4 grid, "Put the [word] in your bag!" command
- ✅ Screen 4: 5 phrase sentences, Whisper ASR, 6-tier feedback
- ✅ Screen 5: Spelling — book/pen/glue/ruler
- ✅ Screen 6: Final quiz, 17-question bank, 10 random questions
- ✅ Screen 7: Celebration with confetti and vocab summary
- ✅ Orange/green color theme (`--orange:#FF9A3C`)
- ✅ localStorage key `xx_sb_stars`
- ✅ Single HTML file, emoji-only, jsDelivr CDN
- ✅ `window.goto(n)` debug helper, range 0–7
- ✅ index.html updated with schoolbag card
- ✅ AGENTS.md directory table updated

### Placeholder Scan
No TBDs. All code is explicit and complete.

### Type Consistency
- `g2Queue/g2QIdx/g2Locked` used in Task 3 Game 2 → declared in Task 2 STATE block ✅
- `g2Timer` declared in STATE, cleared in `cleanupTimers()`, not set in Pack-Your-Bag (no timers needed) — harmless ✅
- `goTo(3)` in Game 1 completion → `initG2` dispatched in `goTo()` map ✅
- `goTo(4)` in Game 2 completion → `initPhrases` in map ✅
- `goTo(5)` in phraseNext → `initG3` in map ✅
- `goTo(6)` in spelling completion → `initFQ` in map ✅
- `goTo(7)` in quiz completion → `showCelebration` in map ✅
- `FQ_BANK` (17 entries) → `initFQ()` slices to 10 ✅
- `PHRASES.length` = 5 → `phraseNext()` checks `phIdx >= PHRASES.length` ✅
