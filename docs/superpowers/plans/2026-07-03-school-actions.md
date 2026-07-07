# School Actions Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build `lessons/school-actions.html` — a 9-screen Duolingo-style English lesson covering 12 school action commands for a 6-year-old.

**Architecture:** Single self-contained HTML file following rooms.html exactly. Screens flip via `goTo(n)`. All CSS/JS inline. New game type: Simon Says (S2).

**Tech Stack:** Vanilla HTML/CSS/JS, Web Speech API (TTS), jsDelivr Whisper (speech recognition), Canvas confetti.

## Global Constraints

- Single HTML file, zero build step, zero server required
- No Google services (no gstatic, no fonts.googleapis, no webkitSpeechRecognition)
- External resources: jsDelivr only (`@xenova/transformers@2`)
- No page scrolling on any screen — every screen fits in viewport
- 100 stars total (max achievable), stored in localStorage key `xx_school_actions_stars`
- All UI instructions in Chinese; English is the learning content
- Emoji only (no external images)
- Debug: `window.goto = goTo` exposed

## Star Budget (must sum to exactly 100)
- S1 Vocab Cards: 12 ⭐ (completion bonus when last card is advanced)
- S2 Simon Says: 14 ⭐ (12 correct × 1 + 2 completion bonus)
- S3 Click Match: 12 ⭐ (3 rounds × 4 pairs × 1)
- S4 Recording 1: 18 ⭐ (6 phrases × max 3 per phrase via Whisper score)
- S5 Recording 2: 18 ⭐ (6 phrases × max 3 per phrase via Whisper score)
- S6 Spelling: 12 ⭐ (6 words × 2: 1 spell + 1 test)
- S7 Final Quiz: 14 ⭐ (7 questions × 2)
- **Total: 100 ⭐**

---

## Task 1: Scaffold — HTML Structure, CSS, Shared Data & Utilities

**Files:**
- Create: `lessons/school-actions.html`

**Interfaces:**
- Produces: `goTo(n)`, `speak(text)`, `addStars(n,x,y)`, `showFB(msg,cb)`, `cleanupTimers()`, `beep()`, `shuffle()`, `VOCAB`, `PHRASE1`, `PHRASE2`, `SPELL_WORDS`, top-bar, FB overlay, all 9 `.screen` divs (empty placeholders), `confetti-canvas`

- [ ] **Step 1: Create the file with doctype, head, CSS variables and reset**

Create `lessons/school-actions.html` with this opening:

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0,maximum-scale=1.0,user-scalable=no">
<title>School Actions — 兴兴学英语</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
:root{
  --coral:#FF6B6B;--yellow:#FFD93D;--teal:#4ECDC4;
  --purple:#845EC2;--green:#6BCB77;--dark:#1A2E4A;
}
html,body{height:100%;overflow:hidden}
body{
  font-family:"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;
  background:linear-gradient(135deg,#FFF8E8 0%,#FFF0E8 50%,#FFFFF0 100%);
  display:flex;flex-direction:column;align-items:center;
  height:100vh;overflow:hidden;
}
```

- [ ] **Step 2: Add CSS for top-bar, screen flip, FB overlay, animations, shared components**

Continue the `<style>` block:

```css
.top-bar{
  width:100%;max-width:768px;
  display:flex;align-items:center;gap:12px;
  padding:10px 16px 6px;flex-shrink:0;
}
.prog-wrap{flex:1;height:10px;background:#e0e0e0;border-radius:5px;overflow:hidden}
.prog-fill{height:100%;border-radius:5px;background:linear-gradient(90deg,var(--coral),var(--yellow));transition:width 0.4s}
.stars-badge{
  display:flex;align-items:center;gap:4px;
  background:#fff;border-radius:20px;padding:4px 12px;
  box-shadow:0 2px 8px rgba(0,0,0,0.12);
  font-weight:700;font-size:1.1rem;color:var(--dark);white-space:nowrap;
}
.screen{
  display:none;flex-direction:column;align-items:center;
  width:100%;max-width:768px;flex:1;overflow:hidden;
  padding:6px 16px 4px;
}
.screen.active{display:flex}
#fb-overlay{
  display:none;position:fixed;inset:0;
  background:rgba(0,0,0,0.35);z-index:100;
  align-items:center;justify-content:center;
}
#fb-overlay.show{display:flex}
#fb-box{
  background:#fff;border-radius:24px;padding:28px 36px;
  text-align:center;font-size:1.7rem;font-weight:700;
  box-shadow:0 8px 32px rgba(0,0,0,0.2);
  animation:pop 0.3s ease;max-width:300px;
}
@keyframes pop{from{transform:scale(0.6);opacity:0}to{transform:scale(1);opacity:1}}
.star-pop{
  position:fixed;font-size:1.4rem;font-weight:700;
  color:var(--yellow);text-shadow:0 1px 3px rgba(0,0,0,0.3);
  pointer-events:none;z-index:200;
  animation:starFly 1s ease forwards;
}
@keyframes starFly{0%{opacity:1;transform:translateY(0) scale(1)}100%{opacity:0;transform:translateY(-60px) scale(1.6)}}
@keyframes shake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}
.shake{animation:shake 0.4s ease}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
.pulse{animation:pulse 0.9s ease infinite}
@keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
/* cover */
.cover-mascot{font-size:4.5rem;margin-bottom:6px;animation:bounce 2s ease-in-out infinite}
.cover-title{font-size:2rem;font-weight:900;color:var(--dark);text-align:center;line-height:1.2;margin-bottom:6px}
.cover-sub{font-size:1.05rem;color:#666;text-align:center;margin-bottom:16px}
.btn-start{
  background:linear-gradient(135deg,var(--coral),var(--yellow));
  color:#fff;border:none;border-radius:24px;
  padding:14px 44px;font-size:1.3rem;font-weight:700;
  cursor:pointer;box-shadow:0 4px 16px rgba(255,107,107,0.4);
  transition:transform 0.15s;
}
.btn-start:active{transform:scale(0.95)}
.btn{
  background:var(--coral);color:#fff;border:none;border-radius:16px;
  padding:11px 24px;font-size:1rem;font-weight:700;cursor:pointer;
  box-shadow:0 3px 10px rgba(0,0,0,0.15);transition:transform 0.12s;
  min-height:46px;
}
.btn:active{transform:scale(0.95)}
.btn-green{background:var(--green)}
.btn-gray{background:#aaa}
.btn-purple{background:var(--purple)}
.mascot-bottom{font-size:2rem;margin-top:auto;padding:4px 0;flex-shrink:0}
.sec-label{font-size:1rem;font-weight:700;color:var(--dark);margin-bottom:3px}
/* S1: Vocab Cards */
.vc-card{
  background:#fff;border-radius:24px;padding:20px 16px;
  box-shadow:0 4px 20px rgba(0,0,0,0.1);
  display:flex;flex-direction:column;align-items:center;
  gap:8px;width:100%;max-width:320px;cursor:pointer;
  transition:transform 0.15s;
}
.vc-card:active{transform:scale(0.97)}
.vc-emoji{font-size:4rem;line-height:1}
.vc-en{font-size:1.4rem;font-weight:800;color:var(--dark)}
.vc-zh{font-size:1rem;color:#666;font-weight:600}
.vc-counter{font-size:0.9rem;color:#999;margin-bottom:2px}
.vc-nav{display:flex;gap:14px;margin-top:8px}
/* S2: Simon Says */
.ss-teacher{font-size:3.2rem;line-height:1;animation:bounce 2s ease-in-out infinite}
.ss-says{font-size:1.1rem;font-weight:800;color:var(--purple);margin:3px 0}
.ss-round{font-size:0.85rem;color:#999;margin-bottom:4px}
.ss-phrase{
  font-size:1.25rem;font-weight:800;color:var(--dark);
  background:#fff;border-radius:16px;padding:12px 20px;
  box-shadow:0 2px 10px rgba(0,0,0,0.08);
  margin-bottom:10px;text-align:center;width:100%;max-width:380px;
  cursor:pointer;
}
.ss-grid{
  display:grid;grid-template-columns:1fr 1fr;
  gap:12px;width:100%;max-width:340px;
}
.ss-opt{
  background:#fff;border:3px solid transparent;border-radius:20px;
  padding:14px 8px;text-align:center;cursor:pointer;
  box-shadow:0 3px 10px rgba(0,0,0,0.1);
  font-size:2.4rem;line-height:1;
  transition:border-color 0.15s,transform 0.12s;
  border:none;
}
.ss-opt:active{transform:scale(0.92)}
.ss-opt.correct{border:3px solid var(--green)!important;background:#f0fff4}
.ss-opt.wrong{border:3px solid var(--coral)!important;background:#fff5f5;animation:shake 0.4s ease}
/* S3: Click Match */
.match-cols{display:flex;gap:10px;width:100%;max-width:400px}
.match-col{flex:1;display:flex;flex-direction:column;gap:8px}
.match-cell{
  background:#fff;border:3px solid transparent;border-radius:14px;
  padding:8px 6px;text-align:center;cursor:pointer;
  box-shadow:0 2px 8px rgba(0,0,0,0.08);
  transition:border-color 0.15s,transform 0.12s,opacity 0.3s;
  font-size:0.8rem;font-weight:700;color:var(--dark);min-height:52px;
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;
}
.match-cell .mc-em{font-size:1.6rem}
.match-cell:active{transform:scale(0.96)}
.match-cell.selected{border-color:var(--purple);background:#f5f0ff}
.match-cell.matched{opacity:0;pointer-events:none}
.match-cell.wrong{border-color:var(--coral);animation:shake 0.4s ease}
.match-round-lbl{font-size:0.85rem;color:#888;margin-bottom:4px}
/* S4 & S5: Phrase Recording */
.ph-sub{font-size:0.82rem;color:#888;margin-bottom:3px;background:#f8f8f8;padding:3px 10px;border-radius:10px}
.ph-idx{font-size:0.85rem;color:#999;margin-bottom:3px}
.ph-visual{font-size:2.6rem;margin-bottom:4px;line-height:1}
.ph-text{
  font-size:1.15rem;font-weight:800;color:var(--dark);
  text-align:center;line-height:1.4;margin-bottom:5px;
  background:#fff;border-radius:14px;padding:12px 16px;
  box-shadow:0 2px 10px rgba(0,0,0,0.08);width:100%;max-width:400px;cursor:pointer;
}
.ph-zh-btn{
  background:none;border:1px dashed #ccc;border-radius:10px;
  padding:3px 12px;font-size:0.82rem;color:#aaa;cursor:pointer;margin-bottom:3px;
}
.ph-zh-hint{font-size:0.9rem;color:#888;text-align:center;display:none;margin-bottom:2px}
.ph-ai-badge{font-size:0.78rem;padding:3px 10px;border-radius:10px;background:#f0f0f0;color:#888;margin-bottom:4px}
.ph-rec-btn{
  background:linear-gradient(135deg,var(--coral),#FF9671);
  color:#fff;border:none;border-radius:50%;width:64px;height:64px;
  font-size:1.8rem;cursor:pointer;box-shadow:0 4px 16px rgba(255,107,107,0.4);
  transition:transform 0.15s;display:flex;align-items:center;justify-content:center;
  margin:5px 0;flex-shrink:0;
}
.ph-rec-btn:active{transform:scale(0.92)}
.ph-result{font-size:1rem;font-weight:700;text-align:center;min-height:24px;margin:3px 0}
.ph-after{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:3px}
/* S6: Spelling */
.sp-visual{font-size:3rem;margin-bottom:3px;line-height:1}
.sp-hint{font-size:0.95rem;color:#666;margin-bottom:6px;font-weight:600}
.sp-slots{display:flex;gap:5px;flex-wrap:wrap;justify-content:center;margin-bottom:8px;min-height:50px}
.sp-slot{
  width:36px;height:44px;border-radius:10px;
  border:2px solid #ddd;background:#fff;
  display:flex;align-items:center;justify-content:center;
  font-size:1.2rem;font-weight:700;color:var(--dark);
  transition:background 0.2s;
}
.sp-slot.filled{background:#E8F4FF;border-color:var(--teal)}
.sp-slot.correct-s{background:#f0fff4;border-color:var(--green)}
.sp-tile-row{display:flex;gap:7px;flex-wrap:wrap;justify-content:center;margin-bottom:6px}
.sp-tile{
  width:38px;height:42px;border-radius:10px;
  background:linear-gradient(135deg,var(--purple),#6B4CA8);
  color:#fff;font-size:1.15rem;font-weight:700;
  border:none;cursor:pointer;box-shadow:0 3px 8px rgba(0,0,0,0.2);
  transition:transform 0.12s,opacity 0.2s;
}
.sp-tile:active{transform:scale(0.9)}
.sp-tile.used{opacity:0;pointer-events:none}
.sp-test-opts{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;max-width:340px}
.sp-test-opt{
  background:#fff;border:3px solid transparent;border-radius:14px;
  padding:11px 8px;font-size:0.88rem;font-weight:700;color:var(--dark);
  cursor:pointer;text-align:center;box-shadow:0 2px 8px rgba(0,0,0,0.08);
  transition:border-color 0.15s;
}
.sp-test-opt.correct{border-color:var(--green);background:#f0fff4}
.sp-test-opt.wrong{border-color:var(--coral);background:#fff5f5;animation:shake 0.4s ease}
.sp-phase{font-size:0.82rem;color:#999;margin-bottom:3px;text-align:center}
/* S7: Final Quiz */
.fq-progress{font-size:0.88rem;color:#999;margin-bottom:4px}
.fq-speaker{font-size:2.6rem;cursor:pointer;margin-bottom:6px}
.fq-q{font-size:1.05rem;font-weight:700;color:var(--dark);text-align:center;margin-bottom:8px;line-height:1.4}
.fq-opts{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;max-width:340px}
.fq-opt{
  background:#fff;border:3px solid transparent;border-radius:14px;
  padding:10px 6px;font-size:0.82rem;font-weight:700;color:var(--dark);
  cursor:pointer;text-align:center;box-shadow:0 2px 8px rgba(0,0,0,0.08);
  display:flex;flex-direction:column;align-items:center;gap:3px;
  transition:border-color 0.15s;
}
.fq-em{font-size:1.6rem}
.fq-opt.correct{border-color:var(--green);background:#f0fff4}
.fq-opt.wrong{border-color:var(--coral);background:#fff5f5;animation:shake 0.4s ease}
/* S8: Celebration */
#confetti-canvas{position:fixed;inset:0;pointer-events:none;z-index:50}
.cel-mascot{font-size:4.5rem;line-height:1;margin-bottom:8px}
.cel-title{font-size:1.9rem;font-weight:900;color:var(--dark);text-align:center;margin-bottom:6px}
.cel-score{font-size:2.8rem;font-weight:900;color:var(--coral);margin-bottom:16px}
</style>
</head>
```

- [ ] **Step 3: Add HTML body — top-bar, FB overlay, confetti canvas, 9 screen divs**

```html
<body>
<canvas id="confetti-canvas"></canvas>
<div class="top-bar">
  <div class="prog-wrap"><div class="prog-fill" id="prog" style="width:0%"></div></div>
  <div class="stars-badge">⭐ <span id="star-count">0</span></div>
</div>
<div id="fb-overlay"><div id="fb-box"></div></div>

<!-- S0: Cover -->
<div class="screen active" id="s0">
  <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px">
    <div class="cover-mascot">👩‍🏫</div>
    <div class="cover-title">School<br>Actions</div>
    <div class="cover-sub">老师说，我来做！</div>
    <div style="font-size:1.4rem;letter-spacing:8px;margin-bottom:18px">🦶 👏 💃 😴</div>
    <button class="btn-start" onclick="goTo(1)">开始学习 →</button>
  </div>
  <div class="mascot-bottom">🐣</div>
</div>

<!-- S1: Vocab Cards -->
<div class="screen" id="s1">
  <div class="sec-label">词汇卡片 🃏</div>
  <div class="vc-counter" id="vc-counter">1 / 12</div>
  <div class="vc-card" id="vc-card" onclick="speakVC()">
    <div class="vc-emoji" id="vc-emoji"></div>
    <div class="vc-en" id="vc-en"></div>
    <div class="vc-zh" id="vc-zh"></div>
  </div>
  <div class="vc-nav">
    <button class="btn btn-gray" id="vc-prev" onclick="vcNav(-1)">← 上一张</button>
    <button class="btn" id="vc-next" onclick="vcNav(1)">下一张 →</button>
  </div>
  <div class="mascot-bottom">🐣</div>
</div>

<!-- S2: Simon Says -->
<div class="screen" id="s2">
  <div class="sec-label">Simon Says 🎮</div>
  <div class="ss-teacher">👩‍🏫</div>
  <div class="ss-says">Simon Says:</div>
  <div class="ss-round" id="ss-round">1 / 12</div>
  <div class="ss-phrase" id="ss-phrase" onclick="ssSpeakCur()"></div>
  <div class="ss-grid" id="ss-grid"></div>
  <div class="mascot-bottom">🐣</div>
</div>

<!-- S3: Click Match -->
<div class="screen" id="s3">
  <div class="sec-label">配对游戏 🔗</div>
  <div class="match-round-lbl" id="match-lbl">第 1 轮 / 共 3 轮 — 点击左边 Emoji 再点右边动作词</div>
  <div class="match-cols" id="match-cols">
    <div class="match-col" id="match-left"></div>
    <div class="match-col" id="match-right"></div>
  </div>
  <div class="mascot-bottom">🐣</div>
</div>

<!-- S4: Phrase Recording 1 -->
<div class="screen" id="s4">
  <div class="sec-label">跟读练习① 🎤</div>
  <div class="ph-sub">School actions — part 1</div>
  <div class="ph-idx" id="ph1-idx">第 1 句 / 共 6 句</div>
  <div class="ph-visual" id="ph1-visual"></div>
  <div class="ph-text" id="ph1-text" onclick="speak1()"></div>
  <button class="ph-zh-btn" onclick="toggleZh('ph1-zh')">看中文 👁</button>
  <div class="ph-zh-hint" id="ph1-zh"></div>
  <div class="ph-ai-badge" id="ph1-badge">🤖 模型加载中…</div>
  <button class="ph-rec-btn" id="ph1-rec-btn">🎙️</button>
  <div class="ph-result" id="ph1-result"></div>
  <div class="ph-after" id="ph1-after"></div>
  <div class="mascot-bottom">🐣</div>
</div>

<!-- S5: Phrase Recording 2 -->
<div class="screen" id="s5">
  <div class="sec-label">跟读练习② 🎤</div>
  <div class="ph-sub">School actions — part 2</div>
  <div class="ph-idx" id="ph2-idx">第 1 句 / 共 6 句</div>
  <div class="ph-visual" id="ph2-visual"></div>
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
    <div class="sp-visual" id="sp-em"></div>
    <div class="sp-hint" id="sp-hint"></div>
    <div class="sp-slots" id="sp-slots"></div>
    <div class="sp-tile-row" id="sp-tiles"></div>
  </div>
  <div id="sp-test" style="display:none;flex-direction:column;align-items:center;width:100%">
    <div class="sp-visual" id="sp-test-em"></div>
    <div class="sp-hint" id="sp-test-hint"></div>
    <div class="sp-test-opts" id="sp-test-opts"></div>
  </div>
  <div class="mascot-bottom">🐣</div>
</div>

<!-- S7: Final Quiz -->
<div class="screen" id="s7">
  <div class="sec-label">综合测验 🏆</div>
  <div class="fq-progress" id="fq-progress">第 1 题 / 共 7 题</div>
  <div class="fq-speaker" id="fq-speaker" onclick="fqPlay()" style="display:none">🔊</div>
  <div class="fq-q" id="fq-q"></div>
  <div class="fq-opts" id="fq-opts"></div>
  <div class="mascot-bottom">🐣</div>
</div>

<!-- S8: Celebration -->
<div class="screen" id="s8">
  <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center">
    <div class="cel-mascot">🐔</div>
    <div class="cel-title">太棒了！<br>全部学完！</div>
    <div class="cel-score" id="cel-score">0 / 100 ⭐</div>
    <button class="btn btn-purple" onclick="resetAll()">再学一遍 🔄</button>
  </div>
</div>
```

- [ ] **Step 4: Add the `<script>` block with data arrays and shared utilities**

```html
<script>
// ── Data ──────────────────────────────────────────────────────────
// Star budget: 12+14+12+18+18+12+14 = 100 ✓
const VOCAB=[
  {em:'🦶',en:'Stomp your feet',  zh:'跺跺脚'},
  {em:'📖',en:'Open the book',    zh:'打开书'},
  {em:'📕',en:'Close the book',   zh:'合上书'},
  {em:'💡',en:'Turn on the light',zh:'开灯'},
  {em:'🌑',en:'Turn off the light',zh:'关灯'},
  {em:'🚪',en:'Knock on the door',zh:'敲门'},
  {em:'😴',en:'Sleep',            zh:'睡觉'},
  {em:'🧍',en:'Stand up',         zh:'站起来'},
  {em:'💃',en:'Dance',            zh:'跳舞'},
  {em:'👏',en:'Clap your hands',  zh:'拍手'},
  {em:'🧼',en:'Wash your hands',  zh:'洗手'},
  {em:'🤸',en:'Stretch',          zh:'伸展'},
];
const PHRASE1=VOCAB.slice(0,6);
const PHRASE2=VOCAB.slice(6,12);
const SPELL_WORDS=[
  {word:'sleep',emoji:'😴',zh:'睡觉',  opts:['sleep','slep','sleap','slaep']},
  {word:'dance',emoji:'💃',zh:'跳舞',  opts:['dance','danse','danec','dence']},
  {word:'stand',emoji:'🧍',zh:'站起来',opts:['stand','satnd','stnad','stadn']},
  {word:'wash', emoji:'🧼',zh:'洗手',  opts:['wash','wach','wush','wahs']},
  {word:'clap', emoji:'👏',zh:'拍手',  opts:['clap','clop','klap','calp']},
  {word:'knock',emoji:'🚪',zh:'敲门',  opts:['knock','nock','konck','knok']},
];

// ── State ─────────────────────────────────────────────────────────
const LS_KEY='xx_school_actions_stars';
const TOTAL=9;
let stars=0;
let _timers=[],_streams=[];

// ── Shared Utilities ──────────────────────────────────────────────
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
  ({1:initVC,2:initSS,3:initMatch,4:initPh1,5:initPh2,6:initSpell,7:initFQ,8:showCel}[n]||function(){})();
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
```

- [ ] **Step 5: Verify the file opens in browser, cover screen visible, no JS errors**

Open `lessons/school-actions.html` in Chrome. Expected: cover screen with 👩‍🏫, "School Actions", orange gradient. Console should be clean.

- [ ] **Step 6: Commit scaffold**

```bash
git add lessons/school-actions.html
git commit -m "feat: school-actions scaffold — HTML structure, CSS, shared utilities"
```

---

## Task 2: S1 Vocab Cards (12 cards, 12 ⭐)

**Files:**
- Modify: `lessons/school-actions.html` — add `initVC`, `vcNav`, `speakVC` after the shared utilities

**Interfaces:**
- Consumes: `VOCAB[i].em/en/zh`, `speak()`, `addStars()`, `showFB()`, `goTo()`
- Produces: Working S1 that flips through 12 cards and grants 12 ⭐ on completion

- [ ] **Step 1: Add S1 JS after `resetAll` and `phraseMatch`**

```javascript
// ── S1: Vocab Cards — 12 stars on completion ──────────────────────
let vcIdx=0,vcDone=false;
function initVC(){vcIdx=0;vcDone=false;renderVC();speak(VOCAB[0].en)}
function renderVC(){
  const v=VOCAB[vcIdx];
  document.getElementById('vc-emoji').textContent=v.em;
  document.getElementById('vc-en').textContent=v.en;
  document.getElementById('vc-zh').textContent=v.zh;
  document.getElementById('vc-counter').textContent=(vcIdx+1)+' / '+VOCAB.length;
  document.getElementById('vc-prev').style.display=vcIdx===0?'none':'';
  const nb=document.getElementById('vc-next');
  if(vcIdx===VOCAB.length-1){nb.textContent='全部学完！🎉';nb.className='btn btn-green'}
  else{nb.textContent='下一张 →';nb.className='btn'}
}
function speakVC(){speak(VOCAB[vcIdx].en)}
function vcNav(dir){
  if(dir===1&&vcIdx===VOCAB.length-1){
    if(!vcDone){vcDone=true;addStars(12,window.innerWidth/2,120)}
    showFB('🎉 全部看完！+12⭐',()=>goTo(2));return;
  }
  vcIdx=Math.max(0,Math.min(VOCAB.length-1,vcIdx+dir));
  renderVC();speak(VOCAB[vcIdx].en);
}
```

- [ ] **Step 2: Verify S1 in browser**

Open file, click "开始学习", flip through all 12 cards. On card 12, click "全部学完！🎉". Expected: popup "全部看完！+12⭐", star counter shows 12, S2 (Simon Says) loads.

- [ ] **Step 3: Commit**

```bash
git add lessons/school-actions.html
git commit -m "feat: S1 vocab cards — 12 words with TTS, 12 stars on completion"
```

---

## Task 3: S2 Simon Says (12 rounds, 14 ⭐)

**Files:**
- Modify: `lessons/school-actions.html` — add `initSS`, `showSSRound`, `handleSS`, `ssSpeakCur`

**Interfaces:**
- Consumes: `VOCAB`, `shuffle()`, `speak()`, `addStars()`, `showFB()`, `beep()`, `goTo()`
- Produces: Working S2 where teacher says action, child taps correct emoji from 4 options

- [ ] **Step 1: Add S2 JS**

```javascript
// ── S2: Simon Says — 12 correct ×1⭐ + 2 bonus = 14 stars ─────────
let ssOrder=[],ssIdx=0,ssLocked=false;
function initSS(){
  ssOrder=shuffle([...Array(12).keys()]);
  ssIdx=0;ssLocked=false;
  showSSRound();
}
function ssSpeakCur(){if(ssIdx<12)speak(VOCAB[ssOrder[ssIdx]].en)}
function showSSRound(){
  ssLocked=false;
  const vi=ssOrder[ssIdx];
  const v=VOCAB[vi];
  document.getElementById('ss-round').textContent=(ssIdx+1)+' / 12';
  document.getElementById('ss-phrase').textContent=v.en;
  const others=shuffle(VOCAB.filter((_,i)=>i!==vi)).slice(0,3);
  const opts=shuffle([{...v,correct:true},...others.map(o=>({...o,correct:false}))]);
  const grid=document.getElementById('ss-grid');grid.innerHTML='';
  opts.forEach(opt=>{
    const btn=document.createElement('button');
    btn.className='ss-opt';btn.textContent=opt.em;
    btn.onclick=()=>handleSS(btn,opt.correct);
    grid.appendChild(btn);
  });
  const t=setTimeout(()=>speak(v.en),200);_timers.push(t);
}
function handleSS(btn,correct){
  if(ssLocked)return;
  if(correct){
    ssLocked=true;btn.classList.add('correct');beep(880);
    addStars(1,btn.getBoundingClientRect().left+30,btn.getBoundingClientRect().top+20);
    const t=setTimeout(()=>{
      ssIdx++;
      if(ssIdx>=12){
        addStars(2,window.innerWidth/2,200);
        showFB('🎉 Simon Says 完成！+2⭐',()=>goTo(3));
      } else showSSRound();
    },700);_timers.push(t);
  } else {
    btn.classList.add('wrong');beep(220,'sawtooth',0.3);
    setTimeout(()=>btn.classList.remove('wrong'),450);
  }
}
```

- [ ] **Step 2: Verify S2 in browser**

Use `goto(2)` in console. Expected: 👩‍🏫 appears, phrase shown and spoken, 4 emoji options. Tapping correct gives green flash + star. Tapping wrong shakes. After 12 rounds popup appears, S3 loads. Stars should be 12+14=26 after both screens.

- [ ] **Step 3: Commit**

```bash
git add lessons/school-actions.html
git commit -m "feat: S2 Simon Says — new game type, 12 rounds, 14 stars"
```

---

## Task 4: S3 Click Match (3 rounds × 4 pairs, 12 ⭐)

**Files:**
- Modify: `lessons/school-actions.html` — add `initMatch`, `renderMatch`, `matchClick`

**Interfaces:**
- Consumes: `VOCAB[i].em/en`, `shuffle()`, `speak()`, `addStars()`, `showFB()`, `beep()`, `goTo()`
- Produces: 3-round match game where left = emoji, right = shuffled English phrase

- [ ] **Step 1: Add S3 JS**

```javascript
// ── S3: Click Match — 3 rounds × 4 pairs × 1⭐ = 12 stars ─────────
let matchRound=0,matchLSel=null,matchRSel=null,matchMatched=0;
const MATCH_ROUNDS=[[0,1,2,3],[4,5,6,7],[8,9,10,11]];
function initMatch(){matchRound=0;matchLSel=null;matchRSel=null;matchMatched=0;renderMatch()}
function renderMatch(){
  const ids=MATCH_ROUNDS[matchRound];
  document.getElementById('match-lbl').textContent='第'+(matchRound+1)+'轮 / 共3轮 — 点击左边 Emoji 再点右边动作';
  const left=document.getElementById('match-left'),right=document.getElementById('match-right');
  left.innerHTML='';right.innerHTML='';
  const phrases=shuffle(ids.map(i=>({idx:i,en:VOCAB[i].en})));
  ids.forEach(i=>{
    const v=VOCAB[i];
    const el=document.createElement('div');
    el.className='match-cell';el.dataset.idx=i;
    el.innerHTML='<div class="mc-em">'+v.em+'</div>';
    el.onclick=()=>matchClick(el,'L',i);
    left.appendChild(el);
  });
  phrases.forEach(p=>{
    const el=document.createElement('div');
    el.className='match-cell';el.dataset.idx=p.idx;
    el.textContent=p.en;
    el.onclick=()=>matchClick(el,'R',p.idx);
    right.appendChild(el);
  });
  matchLSel=null;matchRSel=null;matchMatched=0;
}
function matchClick(el,side,idx){
  if(el.classList.contains('matched'))return;
  if(side==='L'){
    if(matchLSel)matchLSel.classList.remove('selected');
    if(matchLSel===el){matchLSel=null;return}
    matchLSel=el;el.classList.add('selected');
    speak(VOCAB[idx].en);
  } else {
    if(matchRSel)matchRSel.classList.remove('selected');
    if(matchRSel===el){matchRSel=null;return}
    matchRSel=el;el.classList.add('selected');
  }
  if(matchLSel&&matchRSel){
    const li=parseInt(matchLSel.dataset.idx),ri=parseInt(matchRSel.dataset.idx);
    if(li===ri){
      beep(880);
      matchLSel.classList.remove('selected');matchRSel.classList.remove('selected');
      matchLSel.classList.add('matched');matchRSel.classList.add('matched');
      const cx=matchRSel.getBoundingClientRect();
      addStars(1,cx.left+30,cx.top+20);
      matchMatched++;matchLSel=null;matchRSel=null;
      if(matchMatched>=4){
        if(matchRound<2){matchRound++;showFB('🌟 第'+matchRound+'轮完成！',renderMatch)}
        else{showFB('🎉 全部配对！+12⭐',()=>goTo(4))}
      }
    } else {
      beep(220,'sawtooth',0.3);
      matchLSel.classList.add('wrong');matchRSel.classList.add('wrong');
      const ls=matchLSel,rs=matchRSel;matchLSel=null;matchRSel=null;
      const t=setTimeout(()=>{ls.classList.remove('wrong','selected');rs.classList.remove('wrong','selected')},500);
      _timers.push(t);
    }
  }
}
```

- [ ] **Step 2: Verify S3 in browser**

`goto(3)`. Complete 3 rounds of 4 pairs. Expected: emoji left, English phrase right. Matching pair disappears with star. Wrong pair shakes. After round 3 advances to S4.

- [ ] **Step 3: Commit**

```bash
git add lessons/school-actions.html
git commit -m "feat: S3 click match — 3 rounds, emoji↔phrase, 12 stars"
```

---

## Task 5: S4 & S5 Phrase Recording (6 phrases each, 18 ⭐ max per screen)

**Files:**
- Modify: `lessons/school-actions.html` — add Whisper badge updater, `initPh1`, `initPh2`, `renderPh`, `phRecord`, `phProcess`, `phAddBtn`, `phNext`, `speak1`, `speak2`, `toggleZh`

**Interfaces:**
- Consumes: `PHRASE1/PHRASE2` (VOCAB slices), `speak()`, `addStars()`, `showFB()`, `phraseMatch()`, `_streams`, `_timers`, `window._whisperPipe`
- Produces: Two recording screens using same shared `phRecord/phProcess` logic, differentiated by screen number (1 or 2)

- [ ] **Step 1: Add phrase recording JS**

```javascript
// ── S4 & S5: Phrase Recording ─────────────────────────────────────
// S4: 6×max3⭐ = 18 max; S5: 6×max3⭐ = 18 max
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
function speak1(){speak(PHRASE1[phIdx1].en,0.8)}
function speak2(){speak(PHRASE2[phIdx2].en,0.8)}
function toggleZh(id){const el=document.getElementById(id);el.style.display=el.style.display==='none'?'block':'none'}

function renderPh(sc){
  const phrases=sc===1?PHRASE1:PHRASE2;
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
  const phrases=sc===1?PHRASE1:PHRASE2;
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

- [ ] **Step 2: Verify S4 in browser**

`goto(4)`. Expected: phrase 1 auto-speaks, mic button visible, Whisper badge shows loading status. Tap mic, record, tap stop. TTS replays, recording plays, AI badge updates score. Stars awarded per score tier. "我读对了" advances to next phrase. After phrase 6 advances to S5.

- [ ] **Step 3: Verify S5 in browser**

`goto(5)`. Same as S4 but phrases 7–12 (Sleep, Stand up, Dance, Clap your hands, Wash your hands, Stretch). After phrase 6 advances to S6.

- [ ] **Step 4: Commit**

```bash
git add lessons/school-actions.html
git commit -m "feat: S4-S5 phrase recording — 6 phrases each, Whisper AI scoring, 18 stars max"
```

---

## Task 6: S6 Spelling Tiles (6 words, 12 ⭐)

**Files:**
- Modify: `lessons/school-actions.html` — add `initSpell`, `renderSpLearn`, `spTileClick`, `startSpTest`, `renderSpTest`, `spTestPick`

**Interfaces:**
- Consumes: `SPELL_WORDS[i].word/emoji/zh/opts`, `speak()`, `addStars()`, `showFB()`, `beep()`, `shuffle()`, `goTo()`
- Produces: 3-phase spelling flow: spell → test → re-spell wrong → test again, until all pass

- [ ] **Step 1: Add S6 JS**

```javascript
// ── S6: Spelling — 6×2⭐ = 12 stars ──────────────────────────────
// Phase: spell (2⭐ each) → test (verify, no stars) → re-spell wrong → repeat
let spLearnList=[],spLearnIdx=0,spCursor=0;
let spTestQueue=[],spTestIdx=0,spWrong=new Set();
let spEarned=new Set(),spTestLocked=false;

function initSpell(){
  spLearnList=[0,1,2,3,4,5];spLearnIdx=0;spCursor=0;
  spTestQueue=shuffle([0,1,2,3,4,5]);spTestIdx=0;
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
    if(spWrong.size===0){showFB('🎉 拼写全掌握！',()=>goTo(7));return}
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

`goto(6)`. Spell all 6 words by tapping letters. Each correct word awards +2⭐. Wrong letter shakes. After spelling all 6, test phase shows 4-choice quiz per word. Wrong answers go into re-spell queue. Loop until all correct, then advances to S7.

- [ ] **Step 3: Commit**

```bash
git add lessons/school-actions.html
git commit -m "feat: S6 spelling tiles — 6 words, 3-phase flow, 12 stars"
```

---

## Task 7: S7 Final Quiz + S8 Celebration

**Files:**
- Modify: `lessons/school-actions.html` — add `initFQ`, `renderFQ`, `fqPlay`, `fqPick`, `showCel`, `launchConfetti`

**Interfaces:**
- Consumes: `VOCAB`, `speak()`, `addStars()`, `showFB()`, `beep()`, `shuffle()`, `goTo()`, `stars`
- Produces: 7-question mixed quiz (14 ⭐), confetti celebration screen

- [ ] **Step 1: Add S7 Final Quiz JS**

```javascript
// ── S7: Final Quiz — 7×2⭐ = 14 stars ────────────────────────────
let fqIdx=0,fqLocked=false;
let fqQs=[];
function initFQ(){
  fqIdx=0;fqLocked=false;
  fqQs=[
    // type:'listen' → TTS plays, choose emoji+zh label
    // type:'pick'   → show emoji, choose English phrase
    // type:'fill'   → show Chinese, choose English phrase
    {type:'listen',q:'听到的是什么动作？',   target:0, opts:shuffle([0,2,9,11])},
    {type:'listen',q:'听到的是什么动作？',   target:8, opts:shuffle([6,7,8,10])},
    {type:'pick',  q:'🦶 → 是什么意思？',   target:0, opts:shuffle([0,3,5,9])},
    {type:'pick',  q:'👏 → 是什么意思？',   target:9, opts:shuffle([1,5,9,10])},
    {type:'fill',  q:'关灯是哪个？',         target:4, opts:shuffle([3,4,7,11])},
    {type:'fill',  q:'敲门是哪个？',         target:5, opts:shuffle([2,5,8,9])},
    {type:'fill',  q:'伸展是哪个？',         target:11,opts:shuffle([6,7,10,11])},
  ];
  renderFQ();
}
function renderFQ(){
  const q=fqQs[fqIdx];
  document.getElementById('fq-progress').textContent='第'+(fqIdx+1)+'题 / 共'+fqQs.length+'题';
  document.getElementById('fq-q').textContent=q.q;
  fqLocked=false;
  const sp=document.getElementById('fq-speaker');
  sp.style.display=q.type==='listen'?'block':'none';
  if(q.type==='listen'){const t=setTimeout(()=>speak(VOCAB[q.target].en),300);_timers.push(t)}
  const opts=document.getElementById('fq-opts');opts.innerHTML='';
  q.opts.forEach(vi=>{
    const v=VOCAB[vi];const b=document.createElement('button');b.className='fq-opt';
    if(q.type==='listen'){
      b.innerHTML='<div class="fq-em">'+v.em+'</div><div>'+v.zh+'</div>';
    } else {
      b.innerHTML='<div class="fq-em">'+v.em+'</div><div>'+v.en+'</div>';
    }
    b.onclick=()=>fqPick(b,vi===q.target);opts.appendChild(b);
  });
}
function fqPlay(){speak(VOCAB[fqQs[fqIdx].target].en)}
function fqPick(btn,correct){
  if(fqLocked)return;fqLocked=true;
  if(correct){
    btn.classList.add('correct');beep(880);
    addStars(2,btn.getBoundingClientRect().left+30,btn.getBoundingClientRect().top+20);
    const t=setTimeout(()=>{
      fqIdx++;
      if(fqIdx>=fqQs.length){showFB('🏆 测验完成！+14⭐',()=>showCel())}
      else renderFQ();
    },700);_timers.push(t);
  } else {
    btn.classList.add('wrong');beep(220,'sawtooth',0.2);
    setTimeout(()=>{btn.classList.remove('wrong');fqLocked=false},500);
  }
}
```

- [ ] **Step 2: Add S8 Celebration JS**

```javascript
// ── S8: Celebration ───────────────────────────────────────────────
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
  const cols=['#FF6B6B','#FFD93D','#4ECDC4','#845EC2','#6BCB77'];
  const pieces=Array.from({length:140},()=>({
    x:Math.random()*canvas.width,y:-10,
    w:7+Math.random()*10,h:4+Math.random()*8,
    c:cols[rand(0,cols.length-1)],r:Math.random()*360,
    vx:(Math.random()-0.5)*4,vy:1.5+Math.random()*3.5,vr:(Math.random()-0.5)*6,
  }));
  let raf;function draw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    pieces.forEach(p=>{
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.r*Math.PI/180);
      ctx.fillStyle=p.c;ctx.fillRect(-p.w/2,-p.h/2,p.w,p.h);
      ctx.restore();
      p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;p.vy+=0.05;
    });
    if(pieces.some(p=>p.y<canvas.height+20))raf=requestAnimationFrame(draw);
    else ctx.clearRect(0,0,canvas.width,canvas.height);
  }
  raf=requestAnimationFrame(draw);
}
</script>
```

- [ ] **Step 3: Add Whisper script tag at bottom of body (before `</body>`)**

```html
<script type="module">
import{pipeline}from'https://cdn.jsdelivr.net/npm/@xenova/transformers@2/dist/transformers.min.js';
pipeline('automatic-speech-recognition','Xenova/whisper-tiny.en')
  .then(p=>{window._whisperPipe=p;if(window._onWhisperReady)window._onWhisperReady();})
  .catch(()=>{window._whisperPipe=null;if(window._onWhisperReady)window._onWhisperReady();});
</script>
```

- [ ] **Step 4: Verify S7 + S8 in browser**

`goto(7)`. Answer all 7 questions — 2 listen, 2 pick, 3 fill. Each correct answer gives +2⭐. After Q7, popup shows "测验完成！+14⭐", then S8 loads with confetti and final star total.

- [ ] **Step 5: Commit**

```bash
git add lessons/school-actions.html
git commit -m "feat: S7 final quiz (7q, 14 stars) + S8 celebration with confetti"
```

---

## Task 8: Update index.html + Full End-to-End Test

**Files:**
- Modify: `index.html` — add School Actions lesson card

**Interfaces:**
- Consumes: existing lesson card pattern in index.html
- Produces: new card visible on home page, links to `lessons/school-actions.html`

- [ ] **Step 1: Find where to insert the new card in index.html**

Look for the last `.lesson-card` before the closing `</div>` of the lesson grid. Insert after the rooms.html card:

```html
<a class="lesson-card" href="lessons/school-actions.html">
  <span class="lesson-icon">👩‍🏫</span>
  <div class="lesson-info">
    <div class="lesson-title">School Actions</div>
    <div class="lesson-desc">老师说，我来做！12 个课堂动作</div>
  </div>
  <span class="lesson-arrow">→</span>
</a>
```

- [ ] **Step 2: Full run-through test**

From index.html, click the School Actions card. Go through all 9 screens:
- S0: Cover — click 开始学习
- S1: Flip all 12 cards, click 全部学完 — stars=12
- S2: Answer 12 Simon Says rounds — stars=26
- S3: Complete 3 rounds of click match — stars=38
- S4: Record 6 phrases (can use mic or fallback) — stars up to 56
- S5: Record 6 phrases — stars up to 74
- S6: Spell sleep/dance/stand/wash/clap/knock, complete test — stars up to 86
- S7: Answer all 7 quiz questions — stars up to 100
- S8: Celebration screen, confetti, "再学一遍" resets to S0

Check: no scrollbars appear on any screen at 768px width. Console shows `[Whisper]` logs during recording.

- [ ] **Step 3: Update AGENTS.md to add new lesson entry**

In `AGENTS.md`, find the directory table and add:
```
  school-actions.html  ← 已完成：School Actions（9 屏，12 个动作词，Simon Says 新题型）
```

- [ ] **Step 4: Commit and deploy**

```bash
git add lessons/school-actions.html index.html AGENTS.md
git commit -m "feat: School Actions lesson complete — 9 screens, Simon Says, 100 stars"
pnpm run deploy
```
