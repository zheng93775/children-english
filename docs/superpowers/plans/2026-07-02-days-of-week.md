# Days of the Week — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create `lessons/days.html` — a self-contained Duolingo-style lesson teaching 7 days of the week plus today/yesterday/tomorrow, with 9 screens and max 100 stars.

**Architecture:** Single HTML file with inlined CSS and JS, following the exact structure of `lessons/math.html`. No external dependencies except jsDelivr for Whisper. All data is JS constants + one `genData()` function that generates random phrases each session.

**Tech Stack:** Vanilla HTML/CSS/JS · Web Speech API (TTS) · `@xenova/transformers@2` (Whisper, via jsDelivr) · `localStorage` for star persistence.

## Global Constraints

- Single HTML file, all CSS and JS inlined — no external files, no imports
- No Google services (no Web Speech Recognition, no Google Fonts)
- External CDN: jsDelivr only (for Whisper)
- No images — Emoji only
- `overflow:hidden` on html/body — no scroll bars ever
- Max width 768px, flex-centered layout
- `goto(n)` debug function exposed on `window`
- localStorage key for stars: `xx_dw_stars` (dw = days of week)
- Theme colors: `--blue:#4D96FF`, `--orange:#FFD93D`, `--mint:#6BCB77`, `--purple:#845EC2`, `--red:#F44336`, `--dark:#1A2E4A`
- Background gradient: `linear-gradient(135deg,#E8F4FF 0%,#FFF9E8 50%,#E8FFE8 100%)`

---

### Task 1: HTML skeleton + CSS + data constants

**Files:**
- Create: `lessons/days.html`

**Deliverable:** File renders in browser as a blue-themed blank app with top-bar, mascot, and screens 0–8 all present (hidden). No JS logic yet. `goto(0)` shows the welcome screen with correct emoji floats.

- [ ] **Step 1: Create `lessons/days.html` with DOCTYPE, head, CSS custom properties, and layout styles**

Paste this complete CSS block inside `<style>`:

```css
:root{
  --blue:#4D96FF;--orange:#FFD93D;--mint:#6BCB77;
  --purple:#845EC2;--red:#F44336;--dark:#1A2E4A;
  --shadow:0 8px 24px rgba(0,0,0,.15);--r:20px;
}
*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;touch-action:manipulation;}
html,body{height:100%;overflow:hidden;}
body{
  font-family:'Arial Rounded MT Bold',Arial,sans-serif;
  background:linear-gradient(135deg,#E8F4FF 0%,#FFF9E8 50%,#E8FFE8 100%);
  display:flex;justify-content:center;user-select:none;
}
#app{
  width:100%;max-width:768px;height:100%;
  overflow-y:auto;overflow-x:hidden;scrollbar-width:none;-ms-overflow-style:none;
  padding:80px 14px 30px;
  display:flex;flex-direction:column;align-items:center;
}
#app::-webkit-scrollbar{width:0;}
#top-bar{
  position:fixed;top:0;left:50%;transform:translateX(-50%);
  width:100%;max-width:768px;z-index:100;
  background:rgba(255,255,255,.95);backdrop-filter:blur(10px);
  padding:10px 16px;display:flex;align-items:center;gap:12px;
  box-shadow:0 2px 12px rgba(0,0,0,.1);
}
#pb-wrap{flex:1;height:16px;background:#BFDFFF;border-radius:8px;overflow:hidden;}
#pb-fill{height:100%;background:linear-gradient(90deg,var(--blue),var(--purple));border-radius:8px;transition:width .5s ease;width:0%;}
#star-counter{font-size:1.2rem;font-weight:bold;color:var(--dark);min-width:66px;text-align:right;}
.screen{display:none;width:100%;flex-direction:column;align-items:center;gap:14px;animation:fadeIn .4s ease;}
.screen.active{display:flex;}
#mascot{position:fixed;bottom:12px;right:14px;font-size:3rem;animation:mascotBounce 2s ease-in-out infinite;cursor:pointer;z-index:50;}
.sec-title{
  background:linear-gradient(135deg,var(--blue),var(--purple));color:#fff;
  border-radius:16px;padding:10px 24px;font-size:1.2rem;font-weight:bold;
  text-align:center;box-shadow:var(--shadow);
}
.instr{
  background:rgba(255,255,255,.85);border-radius:14px;
  padding:10px 18px;font-size:1rem;color:var(--dark);
  text-align:center;border:2px solid #BFDFFF;max-width:500px;width:100%;
}
.btn{
  display:inline-flex;align-items:center;justify-content:center;gap:8px;
  padding:15px 30px;border:none;border-radius:var(--r);
  font-size:1.3rem;font-weight:bold;cursor:pointer;
  transition:transform .1s,box-shadow .1s;box-shadow:var(--shadow);
  min-height:56px;min-width:100px;
}
.btn:active{transform:scale(.93);box-shadow:none;}
.btn:disabled{opacity:.5;pointer-events:none;}
.btn-bl{background:var(--blue);color:#fff;}
.btn-or{background:var(--orange);color:var(--dark);}
.btn-mn{background:var(--mint);color:#fff;}
.btn-pu{background:var(--purple);color:#fff;}
.btn-lg{padding:20px 46px;font-size:1.6rem;border-radius:26px;}
.btn-snd{background:var(--blue);color:#fff;border-radius:50%;width:56px;height:56px;padding:0;font-size:1.5rem;min-width:56px;}

/* ── VOCAB CARD ─────────────────────── */
.vcard{
  background:#fff;border-radius:28px;padding:26px 22px;
  box-shadow:var(--shadow);text-align:center;width:100%;max-width:380px;
  animation:cardAppear .4s cubic-bezier(.34,1.56,.64,1);
}
.vc-emoji{font-size:4rem;margin-bottom:8px;cursor:pointer;}
.vc-word{font-size:2.6rem;font-weight:bold;color:var(--blue);cursor:pointer;letter-spacing:1px;}
.vc-zh{font-size:1.2rem;color:#999;margin-top:4px;}
.vc-group{font-size:.8rem;color:#bbb;margin-top:6px;}
.card-nav{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;max-width:380px;}
.card-ctr{font-size:.95rem;color:#bbb;text-align:center;}

/* ── LISTEN & CHOOSE ────────────────── */
.g-prompt{
  background:#fff;border-radius:var(--r);padding:16px 20px;
  box-shadow:var(--shadow);text-align:center;width:100%;max-width:490px;
}
.score-disp{font-size:1rem;color:var(--dark);font-weight:bold;text-align:center;}
.ch-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;width:100%;max-width:490px;}
.ch-btn{
  background:#fff;border:3px solid #BFDFFF;border-radius:20px;
  padding:18px 10px;font-size:1.4rem;font-weight:bold;cursor:pointer;
  color:var(--dark);transition:all .15s;box-shadow:0 3px 8px rgba(0,0,0,.06);
  display:flex;flex-direction:column;align-items:center;gap:3px;
}
.ch-btn:active{transform:scale(.94);}
.ch-btn.correct{background:#E8F9F0;border-color:var(--mint);}
.ch-btn.wrong{background:#FFEBEE;border-color:var(--red);animation:shake .4s;}
.ch-btn.hint-hl{background:#FFFDE7;border-color:var(--orange);}
.ch-lbl{font-size:.75rem;color:#aaa;}

/* ── CLICK-ORDER (Screen 3) ─────────── */
.order-grid{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;max-width:490px;}
.order-btn{
  background:#fff;border:3px solid #BFDFFF;border-radius:20px;
  padding:14px 16px;font-size:1.6rem;font-weight:bold;cursor:pointer;
  color:var(--dark);transition:all .2s;box-shadow:0 3px 8px rgba(0,0,0,.06);
  display:flex;flex-direction:column;align-items:center;gap:4px;min-width:90px;
}
.order-btn:active{transform:scale(.92);}
.order-btn.correct{background:#E8F9F0;border-color:var(--mint);opacity:.5;pointer-events:none;}
.order-btn.wrong{background:#FFEBEE;border-color:var(--red);animation:shake .4s;}
.order-hint{font-size:.8rem;color:#bbb;text-align:center;}
.order-lbl{font-size:.75rem;color:#aaa;}

/* ── PHRASE RECORDING ───────────────── */
.mic-btn{
  width:76px;height:76px;border-radius:50%;
  background:linear-gradient(135deg,var(--blue),var(--purple));
  color:#fff;font-size:2rem;padding:0;min-width:0;min-height:0;
  position:relative;z-index:1;
  box-shadow:0 6px 20px rgba(77,150,255,.45);
  transition:all .2s;cursor:pointer;
  display:flex;align-items:center;justify-content:center;
}
.mic-btn.recording{background:linear-gradient(135deg,#FF3B3B,var(--orange));animation:micPulse .75s ease-in-out infinite;}
@keyframes micPulse{0%,100%{transform:scale(1);}50%{transform:scale(1.07);}}
.mic-status{font-size:.9rem;color:#888;text-align:center;min-height:22px;margin-top:4px;}
.mic-wrapper{position:relative;display:inline-flex;align-items:center;justify-content:center;width:100px;height:100px;}
.mic-ring{
  position:absolute;border-radius:50%;
  border:2px solid rgba(77,150,255,.12);
  animation:ringExpand 2s ease-out infinite;
}
.mic-ring:nth-child(1){width:100%;height:100%;}
.mic-ring:nth-child(2){width:80%;height:80%;animation-delay:.7s;}
.mic-ring:nth-child(3){width:60%;height:60%;animation-delay:1.4s;}
@keyframes ringExpand{0%{transform:scale(.9);opacity:.6;}100%{transform:scale(1.35);opacity:0;}}
#ph-ai-badge{font-size:.72rem;text-align:center;min-height:14px;transition:opacity .6s,color .4s;}
.ph-card-new{
  background:#fff;border-radius:22px;padding:20px 18px;
  text-align:center;box-shadow:var(--shadow);width:100%;max-width:430px;
}
.ph-en-big{font-size:1.7rem;font-weight:bold;color:var(--dark);margin-bottom:6px;line-height:1.5;}
.ph-visual{font-size:1.5rem;background:#EBF4FF;border-radius:12px;padding:8px 14px;display:inline-block;margin:6px 0;letter-spacing:3px;}
.ph-zh-big{font-size:1.1rem;color:#888;margin-top:6px;}
.ph-zh-toggle{background:none;border:1px solid #ddd;color:#aaa;border-radius:14px;padding:4px 14px;font-size:.85rem;cursor:pointer;margin-bottom:4px;}
.ph-dots{display:flex;gap:8px;justify-content:center;margin-bottom:6px;}
.ph-dot{width:12px;height:12px;border-radius:50%;background:#DDD;transition:all .3s;}
.ph-dot.done{background:var(--mint);}
.ph-dot.active{background:var(--blue);box-shadow:0 0 8px var(--blue);}
.ph-speed-row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:4px;}

/* ── SCENARIO Q&A ───────────────────── */
.sc-card{
  background:#fff;border-radius:22px;padding:18px 16px;
  box-shadow:var(--shadow);text-align:center;width:100%;max-width:460px;
}
.sc-visual{font-size:1.6rem;line-height:2;margin:6px 0;word-break:break-word;}
.sc-q{font-size:1.05rem;color:var(--dark);font-weight:bold;margin:6px 0 8px;}
.sc-grid{display:flex;flex-direction:column;gap:9px;width:100%;max-width:460px;}
.sc-btn{
  background:#fff;border:3px solid #BFDFFF;border-radius:16px;
  padding:13px 14px;font-size:1rem;font-weight:bold;cursor:pointer;
  color:var(--dark);transition:all .15s;box-shadow:0 3px 8px rgba(0,0,0,.06);
  text-align:left;
}
.sc-btn:active{transform:scale(.98);}
.sc-btn.correct{background:#E8F9F0;border-color:var(--mint);}
.sc-btn.wrong{background:#FFEBEE;border-color:var(--red);animation:shake .4s;}
.sc-btn.hint-hl{background:#FFFDE7;border-color:var(--orange);}
.sc-prog{font-size:.9rem;color:#aaa;}

/* ── SPELLING ───────────────────────── */
.spell-box{background:#fff;border-radius:20px;padding:20px;text-align:center;box-shadow:var(--shadow);width:100%;max-width:420px;}
.sp-emoji{font-size:3.5rem;margin-bottom:4px;}
.sp-zh{font-size:1.1rem;color:#aaa;margin-bottom:8px;}
.blanks{display:flex;justify-content:center;gap:6px;margin-bottom:14px;flex-wrap:wrap;}
.blank{width:44px;height:48px;border-bottom:4px solid var(--blue);display:flex;align-items:center;justify-content:center;font-size:1.5rem;font-weight:bold;color:var(--blue);cursor:pointer;transition:color .15s,border-bottom-color .15s;}
.blank.filled{border-bottom-color:var(--purple);color:var(--purple);}
.blank.err{border-bottom-color:var(--red)!important;color:var(--red)!important;}
.ltr-bank{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;}
.ltr-tile{width:44px;height:44px;background:var(--blue);color:#fff;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:1.3rem;font-weight:bold;cursor:pointer;box-shadow:0 4px 8px rgba(77,150,255,.4);transition:all .15s;}
.ltr-tile:active{transform:scale(.88);}
.ltr-tile.used{opacity:.2;pointer-events:none;}
.sp-test-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;max-width:340px;margin:10px auto 0;}
.sp-test-btn{background:#fff;border:3px solid #BFDFFF;border-radius:14px;padding:14px 8px;font-size:1.1rem;font-weight:bold;color:var(--dark);cursor:pointer;transition:all .15s;box-shadow:0 2px 6px rgba(0,0,0,.06);}
.sp-test-btn:active{transform:scale(.94);}
.sp-test-btn.correct{background:#E8F9F0;border-color:var(--mint);}
.sp-test-btn.wrong{background:#FFEBEE;border-color:var(--red);animation:shake .4s;}
.sp-test-btn.hint-hl{background:#FFFDE7;border-color:var(--orange);}

/* ── FINAL QUIZ ─────────────────────── */
.mo-ch-btn{padding:14px 10px;border:3px solid #BFDFFF;background:#fff;border-radius:15px;font-size:1.05rem;font-weight:bold;cursor:pointer;color:var(--dark);transition:all .15s;box-shadow:0 3px 8px rgba(0,0,0,.06);word-break:break-word;min-height:52px;}
.mo-ch-btn:active{transform:scale(.94);}
.mo-ch-btn.correct{background:#E8F9F0;border-color:var(--mint);}
.mo-ch-btn.wrong{background:#FFEBEE;border-color:var(--red);animation:shake .4s;}
.mo-ch-btn.hint-hl{background:#FFFDE7;border-color:var(--orange);}

/* ── CELEBRATION ────────────────────── */
.float-emojis{font-size:2.4rem;display:flex;gap:14px;flex-wrap:wrap;justify-content:center;}
.float-emojis span{display:inline-block;animation:float 2.5s ease-in-out infinite;}
.float-emojis span:nth-child(2){animation-delay:.3s;}
.float-emojis span:nth-child(3){animation-delay:.6s;}
.float-emojis span:nth-child(4){animation-delay:.9s;}
.float-emojis span:nth-child(5){animation-delay:1.2s;}
.wname{font-size:2.2rem;font-weight:bold;background:linear-gradient(135deg,var(--blue),var(--purple));-webkit-background-clip:text;-webkit-text-fill-color:transparent;}
.cel-ttl{font-size:2.8rem;font-weight:bold;color:var(--blue);animation:titlePop .6s cubic-bezier(.34,1.56,.64,1);}
.star-tot{font-size:3rem;background:linear-gradient(135deg,var(--orange),var(--purple));-webkit-background-clip:text;-webkit-text-fill-color:transparent;font-weight:bold;}
.trophy-btn{font-size:6rem;cursor:pointer;animation:float 3s ease-in-out infinite;}
.mod-list{background:#fff;border-radius:20px;padding:14px 18px;box-shadow:var(--shadow);width:100%;max-width:410px;}
.mod-item{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #EBF4FF;font-size:.96rem;color:var(--dark);}
.mod-item:last-child{border-bottom:none;}

/* ── OVERLAY & MODALS ───────────────── */
#fb-overlay{position:fixed;top:50%;left:50%;transform:translate(-50%,-50%) scale(0);background:#fff;border-radius:24px;padding:26px 44px;font-size:1.6rem;font-weight:bold;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.22);z-index:300;pointer-events:none;transition:transform .3s cubic-bezier(.34,1.56,.64,1);}
#fb-overlay.show{transform:translate(-50%,-50%) scale(1);}
#confetti-canvas{position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:200;}
.modal-mask{position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,.35);z-index:400;display:flex;align-items:center;justify-content:center;animation:fadeIn .3s ease;}
.modal-box{background:#fff;border-radius:24px;padding:28px 22px;max-width:400px;width:90%;text-align:center;box-shadow:0 16px 48px rgba(0,0,0,.25);}
.modal-spinner{width:50px;height:50px;border:5px solid #BFDFFF;border-top-color:var(--blue);border-radius:50%;animation:spin .8s linear infinite;margin:0 auto 16px;}
@keyframes spin{to{transform:rotate(360deg);}}
.modal-title{font-size:1.2rem;font-weight:bold;color:var(--dark);margin-bottom:6px;}
.modal-sub{font-size:.9rem;color:#888;margin-bottom:4px;min-height:20px;}
.modal-err-box{background:#FFF5F5;border:1px solid #FFD0D0;border-radius:12px;padding:12px;margin:10px 0;text-align:left;font-size:.75rem;color:#C0392B;max-height:220px;overflow-y:auto;word-break:break-all;font-family:monospace;white-space:pre-wrap;line-height:1.4;}
.modal-btns{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:6px;}
.btn-sm{padding:10px 18px;font-size:.95rem;border-radius:14px;min-height:40px;}

/* ── ANIMATIONS ─────────────────────── */
@keyframes fadeIn{from{opacity:0;transform:translateY(18px);}to{opacity:1;transform:translateY(0);}}
@keyframes float{0%,100%{transform:translateY(0);}50%{transform:translateY(-11px);}}
@keyframes mascotBounce{0%,100%{transform:translateY(0) rotate(-5deg);}50%{transform:translateY(-8px) rotate(5deg);}}
@keyframes shake{0%,100%{transform:translateX(0);}20%{transform:translateX(-8px);}40%{transform:translateX(8px);}60%{transform:translateX(-6px);}80%{transform:translateX(6px);}}
@keyframes popOk{0%{transform:scale(.8);}60%{transform:scale(1.15);}100%{transform:scale(1);}}
@keyframes cardAppear{0%{transform:scale(.85) rotate(-2deg);opacity:0;}100%{transform:scale(1) rotate(0);opacity:1;}}
@keyframes titlePop{0%{transform:scale(0);}70%{transform:scale(1.12);}100%{transform:scale(1);}}
@keyframes starFloat{0%{transform:translateY(0) scale(1);opacity:1;}100%{transform:translateY(-80px) scale(.5);opacity:0;}}
```

- [ ] **Step 2: Add HTML body — top-bar, 9 screen divs, mascot, overlays**

```html
<body>
<div id="top-bar">
  <a href="../index.html" style="text-decoration:none;font-size:1.4rem;flex-shrink:0;line-height:1;" title="返回首页">🏠</a>
  <div id="pb-wrap"><div id="pb-fill"></div></div>
  <div id="star-counter">⭐ 0</div>
</div>

<div id="app">

<!-- SCREEN 0: WELCOME -->
<div class="screen active" id="screen-0">
  <div style="height:6px;"></div>
  <div class="float-emojis"><span>📅</span><span>📚</span><span>🎉</span><span>⚽</span><span>☀️</span></div>
  <div class="wname">兴兴的星期英语课！</div>
  <div style="font-size:2rem;font-weight:bold;color:var(--blue);text-align:center;">Days of the Week</div>
  <p style="font-size:1rem;color:#888;text-align:center;">学会用英文说一周七天！每次进来都有新对话哦～</p>
  <div class="mod-list">
    <div class="mod-item"><span style="font-size:1.3rem;">📖</span>认识星期一到星期日 + today / yesterday / tomorrow</div>
    <div class="mod-item"><span style="font-size:1.3rem;">🔊</span>听词选词 + 按顺序排列</div>
    <div class="mod-item"><span style="font-size:1.3rem;">🎤</span>问答对话跟读</div>
    <div class="mod-item"><span style="font-size:1.3rem;">✏️</span>情景问答 + 拼写</div>
    <div class="mod-item"><span style="font-size:1.3rem;">⭐</span>收集 100 颗星星！</div>
  </div>
  <button class="btn btn-bl btn-lg" onclick="startLearning()">🚀 开始学习！</button>
  <p style="font-size:.9rem;color:#bbb;text-align:center;">学习时间约 20 分钟 · 每次对话随机 ✨</p>
</div>

<!-- SCREEN 1: VOCAB CARDS -->
<div class="screen" id="screen-1">
  <div class="sec-title">📖 认识星期词汇</div>
  <div class="instr">👆 点击单词或图标听发音！</div>
  <div class="vcard" id="vcard">
    <div class="vc-emoji" id="vc-emoji" onclick="speakVocab()"></div>
    <div class="vc-word" id="vc-word" onclick="speakVocab()"></div>
    <div class="vc-zh" id="vc-zh"></div>
    <div class="vc-group" id="vc-group"></div>
    <button class="btn-snd btn" onclick="speakVocab()" style="margin-top:10px;">🔊</button>
  </div>
  <div class="card-ctr" id="vc-ctr">第 1 个，共 10 个</div>
  <div class="card-nav">
    <button class="btn btn-or" id="vc-prev" onclick="vcPrev()" style="visibility:hidden">← 上一个</button>
    <button class="btn btn-bl" id="vc-next" onclick="vcNext()">下一个 →</button>
  </div>
</div>

<!-- SCREEN 2: LISTEN & CHOOSE -->
<div class="screen" id="screen-2">
  <div class="sec-title">🎧 听词选词</div>
  <div class="instr">🔊 听英文单词，点击正确的选项！连续答对 8 次就过关！</div>
  <div class="g-prompt">
    <div class="score-disp" id="g2-score">连续进度：○ ○ ○ ○ ○ ○ ○ ○</div>
    <div style="margin-top:10px;">
      <button class="btn btn-bl" onclick="g2Play()" style="font-size:1rem;padding:11px 22px;">🔊 再听一次</button>
    </div>
  </div>
  <div class="ch-grid" id="g2-grid"></div>
</div>

<!-- SCREEN 3: CLICK-ORDER -->
<div class="screen" id="screen-3">
  <div class="sec-title">📅 星期排排队</div>
  <div class="instr">👆 按照 <b>Monday → Sunday</b> 的顺序，依次点击！</div>
  <div class="order-hint" id="order-hint">下一个应该是：<b id="order-next-label">Monday</b></div>
  <div class="order-grid" id="order-grid"></div>
  <div class="score-disp" id="order-prog"></div>
</div>

<!-- SCREEN 4: PHRASE RECORDING -->
<div class="screen" id="screen-4">
  <div class="sec-title">🎤 对话跟读</div>
  <div class="ph-dots" id="ph-dots"></div>
  <div id="ph-char" style="font-size:4.5rem;animation:float 2.5s ease-in-out infinite;">📅</div>
  <div class="ph-card-new" id="ph-card"></div>
  <div class="ph-speed-row">
    <button class="btn btn-bl" onclick="playPhrase(.78)" style="font-size:1rem;padding:12px 20px;">🐰 正常语速</button>
    <button class="btn btn-mn" onclick="playPhrase(.42)" style="font-size:1rem;padding:12px 20px;">🐢 慢速跟读</button>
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
    <div id="ph-after-msg" style="font-size:1rem;color:var(--mint);font-weight:bold;text-align:center;"></div>
    <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center;">
      <button class="btn btn-mn btn-lg" id="ph-next-btn" onclick="phraseNext()">我读对了！✅</button>
      <button class="btn btn-or" onclick="redoRecording()" style="font-size:1.1rem;padding:14px 24px;">再试一次 🔄</button>
    </div>
  </div>
  <div id="ph-prog" style="font-size:.9rem;color:#aaa;"></div>
</div>

<!-- SCREEN 5: SCENARIO Q&A -->
<div class="screen" id="screen-5">
  <div class="sec-title">🎯 情景问答</div>
  <div class="sc-prog" id="sc-prog">第 1 题，共 4 题</div>
  <div class="sc-card" id="sc-card"></div>
  <div class="sc-grid" id="sc-grid"></div>
</div>

<!-- SCREEN 6: SPELLING -->
<div class="screen" id="screen-6">
  <div class="sec-title">🔤 拼写星期词汇</div>
  <div class="instr" id="sp-instr">学习：参照上方单词，按顺序点击字母！</div>
  <div class="spell-box" id="spell-box"></div>
  <div class="score-disp" id="sp-score"></div>
</div>

<!-- SCREEN 7: FINAL QUIZ -->
<div class="screen" id="screen-7">
  <div class="sec-title">📝 综合小测验</div>
  <div class="instr">展示你今天学到的！加油！💪</div>
  <div class="score-disp" id="fq-prog">第 1 题，共 5 题</div>
  <div id="fq-area" style="width:100%;max-width:490px;display:flex;flex-direction:column;align-items:center;gap:12px;"></div>
</div>

<!-- SCREEN 8: CELEBRATION -->
<div class="screen" id="screen-8" style="text-align:center;gap:20px;">
  <div style="height:12px;"></div>
  <div class="cel-ttl">🎉 兴兴超棒！</div>
  <div style="font-size:1.2rem;color:var(--dark);">你学会了星期英语词汇！</div>
  <div class="star-tot" id="cel-stars">⭐ 0 / 100 颗星星</div>
  <div class="trophy-btn" onclick="celebrateClick(this)">🏆</div>
  <div style="font-size:.9rem;color:#aaa;">👆 点击奖杯庆祝！</div>
  <div style="background:#fff;border-radius:20px;padding:16px 20px;box-shadow:var(--shadow);max-width:380px;width:100%;text-align:left;">
    <div style="font-size:1rem;color:var(--dark);font-weight:bold;margin-bottom:8px;">🌟 今天学到了</div>
    <div style="font-size:.9rem;color:#555;line-height:2;">
      📅 <b>Monday</b> / 📚 <b>Tuesday</b> / 🌿 <b>Wednesday</b><br>
      ⛅ <b>Thursday</b> / 🎉 <b>Friday</b> / ⚽ <b>Saturday</b> / ☀️ <b>Sunday</b><br>
      🌟 <b>today</b> / ⬅️ <b>yesterday</b> / ➡️ <b>tomorrow</b><br>
      <span style="color:#aaa;">"What day is it today? — It's Friday!"</span>
    </div>
  </div>
  <button class="btn btn-bl btn-lg" onclick="resetAll()">再玩一次 🔄</button>
</div>

</div><!-- /app -->

<div id="mascot" onclick="mascotTalk()">🐣</div>
<div id="fb-overlay"></div>
<canvas id="confetti-canvas"></canvas>

<div id="ai-loading" class="modal-mask" style="display:none;">
  <div class="modal-box">
    <div class="modal-spinner"></div>
    <div class="modal-title">🤖 正在加载AI语音识别...</div>
    <div class="modal-sub" id="ai-load-status">正在下载模型文件</div>
  </div>
</div>

<div id="ai-error" class="modal-mask" style="display:none;">
  <div class="modal-box">
    <div style="font-size:2.5rem;margin-bottom:8px;">⚠️</div>
    <div class="modal-title">AI 模型加载失败</div>
    <div class="modal-sub" style="color:#888;">点击下方按钮复制诊断信息</div>
    <div class="modal-err-box" id="ai-err-msg"></div>
    <div class="modal-btns">
      <button class="btn btn-or btn-sm" onclick="copyAIError()">📋 复制错误信息</button>
      <button class="btn btn-mn btn-sm" onclick="skipAI()">不加载AI，继续学习 →</button>
    </div>
  </div>
</div>
```

- [ ] **Step 3: Add DATA constants in `<script>` block**

```js
// ══════════════════════════════════
// DATA
// ══════════════════════════════════
const DAYS=[
  {en:'Monday',    emoji:'📅',zh:'周一'},
  {en:'Tuesday',   emoji:'📚',zh:'周二'},
  {en:'Wednesday', emoji:'🌿',zh:'周三'},
  {en:'Thursday',  emoji:'⛅',zh:'周四'},
  {en:'Friday',    emoji:'🎉',zh:'周五'},
  {en:'Saturday',  emoji:'⚽',zh:'周六'},
  {en:'Sunday',    emoji:'☀️', zh:'周日'},
];

// All 10 vocab cards: 7 days + 3 time words
const VOCAB=[
  {word:'Monday',    emoji:'📅',zh:'周一',   group:'星期词'},
  {word:'Tuesday',   emoji:'📚',zh:'周二',   group:'星期词'},
  {word:'Wednesday', emoji:'🌿',zh:'周三',   group:'星期词'},
  {word:'Thursday',  emoji:'⛅',zh:'周四',   group:'星期词'},
  {word:'Friday',    emoji:'🎉',zh:'周五',   group:'星期词'},
  {word:'Saturday',  emoji:'⚽',zh:'周六',   group:'星期词'},
  {word:'Sunday',    emoji:'☀️', zh:'周日',  group:'星期词'},
  {word:'today',     emoji:'🌟',zh:'今天',   group:'时间词'},
  {word:'yesterday', emoji:'⬅️',zh:'昨天',   group:'时间词'},
  {word:'tomorrow',  emoji:'➡️',zh:'明天',   group:'时间词'},
];

const SPELL_WORDS=[
  {word:'Monday',   emoji:'📅',zh:'周一',   testOpts:['Monday','Munday','Mondey','Maonday']},
  {word:'Friday',   emoji:'🎉',zh:'周五',   testOpts:['Friday','Frieday','Firday','Fridey']},
  {word:'Sunday',   emoji:'☀️', zh:'周日',  testOpts:['Sunday','Sunnday','Sundey','Snuday']},
  {word:'Tuesday',  emoji:'📚',zh:'周二',   testOpts:['Tuesday','Tuseday','Tuesady','Thuesday']},
  {word:'Thursday', emoji:'⛅',zh:'周四',   testOpts:['Thursday','Thurdsay','Thersday','Thurzday']},
];

// Generated per session:
let PHRASES=[], SCENARIOS=[];

function rand(min,max){return Math.floor(Math.random()*(max-min+1))+min;}

function genData(){
  const todayIdx=rand(0,6);
  const tomorrowIdx=(todayIdx+1)%7;
  const yesterdayIdx=(todayIdx+6)%7;
  const isSchoolDay=todayIdx<5;
  PHRASES=[
    {en:`What day is it today? — It's ${DAYS[todayIdx].en}.`,    zh:`今天是星期几？— 今天是${DAYS[todayIdx].zh}。`,    vis:DAYS[todayIdx].emoji,  char:'📅'},
    {en:`What day is tomorrow? — Tomorrow is ${DAYS[tomorrowIdx].en}.`, zh:`明天是星期几？— 明天是${DAYS[tomorrowIdx].zh}。`, vis:'➡️'+DAYS[tomorrowIdx].emoji, char:'➡️'},
    {en:`What day was yesterday? — Yesterday was ${DAYS[yesterdayIdx].en}.`,zh:`昨天是星期几？— 昨天是${DAYS[yesterdayIdx].zh}。`,vis:'⬅️'+DAYS[yesterdayIdx].emoji,char:'⬅️'},
    {en:isSchoolDay?`Is today a school day? — Yes, it is!`:`Is today a school day? — No, it isn't!`,
     zh:isSchoolDay?`今天上学吗？— 是的！`:`今天上学吗？— 不上！`,
     vis:isSchoolDay?'🏫✅':'🏖️❌',char:isSchoolDay?'🏫':'🏖️'},
    {en:`What do you do on Sundays? — I rest and play!`,zh:`周日你做什么？— 我休息和玩耍！`,vis:'☀️🎮',char:'☀️'},
  ];

  const s1Idx=rand(0,4); // school day for scenario 1
  const s3Idx=rand(0,4); // Mon-Fri for school-day scenario
  SCENARIOS=[
    {
      visual:DAYS[s1Idx].emoji+' Today is '+DAYS[s1Idx].en+'.',
      question:'What day is tomorrow?',
      correct:DAYS[(s1Idx+1)%7].en,
      wrongs:shuffle(DAYS.filter((_,i)=>i!==(s1Idx+1)%7).map(d=>d.en)).slice(0,3),
    },
    {
      visual:'⬅️ Yesterday was '+DAYS[rand(0,6)].en+'.',
      question:'What day is today?',
      // dynamically set correct in renderScenario based on visual
      _yesterdayIdx:rand(0,6),
    },
    {
      visual:'🏫 It\'s '+DAYS[s3Idx].en+'.',
      question:'Is today a school day?',
      correct:'Yes, it is! 🏫',
      wrongs:['No, it isn\'t! 🏖️','Maybe... 🤔','I don\'t know 😅'],
    },
    {
      visual:'☀️ It\'s Sunday.',
      question:'What do you do on Sundays?',
      correct:'I rest and play! 🎮',
      wrongs:['I go to school 📚','I do homework ✏️','I sleep all day 😴'],
    },
  ];
  // Fix scenario 2's correct answer
  const y2=SCENARIOS[1]._yesterdayIdx;
  SCENARIOS[1].visual='⬅️ Yesterday was '+DAYS[y2].en+'.';
  SCENARIOS[1].correct=DAYS[(y2+1)%7].en;
  SCENARIOS[1].wrongs=shuffle(DAYS.filter((_,i)=>i!==(y2+1)%7).map(d=>d.en)).slice(0,3);
}
```

- [ ] **Step 4: Open in browser and verify screen-0 renders correctly, floats animate, top-bar shows**

Open `lessons/days.html` directly in browser (file:// or dev server). Should see welcome screen with blue theme, floating emoji, and "开始学习" button.

- [ ] **Step 5: Commit**

```bash
git add lessons/days.html
git commit -m "feat(days): HTML skeleton + CSS + data constants"
```

---

### Task 2: Core JS infrastructure (audio, stars, navigation, AI loading)

**Files:**
- Modify: `lessons/days.html` — add `<script>` block sections for STATE, AUDIO, STARS, CLEANUP/NAV, AI loading, debug `goto`

**Deliverable:** `startLearning()` triggers AI loading modal, `goto(1)` navigates to screen 1 (empty), `addStars(5)` updates counter and shows floating +5⭐, `speak('Monday')` plays TTS.

- [ ] **Step 1: Add STATE variables**

```js
// ══════════════════════════════════
// STATE
// ══════════════════════════════════
let stars=parseInt(localStorage.getItem('xx_dw_stars')||'0');
const TOTAL_SCREENS=8;
let vcIdx=0;
// G2: listen & choose
let g2Streak=0,g2Current='',g2ErrThisQ=0;
const G2_TARGET=8;
// Click-Order
let orderShuffled=[],orderIdx=0;
// Phrases
let phIdx=0,phAttempts=0,phCurrent={};
let phRecorder=null,phAudioChunks=[],phRecordedBlob=null,phRecording=false,phMicStream=null;
let phBonusGiven=false;
// Scenarios
let scIdx=0,scErrThisQ=0;
// Spelling
let spLearnList=[],spLearnIdx=0,spPhase='learn',spFilled=[],spBlanks=[];
let spTestQueue=[],spTestIdx=0,spWrongSet=new Set();
let spSpeakTimer=null,spErrorTimer=null;
// Final quiz
let fqIdx=0,fqOk=0,fqQs=[];
let audioCtx=null;
```

- [ ] **Step 2: Add AUDIO functions**

```js
// ══════════════════════════════════
// AUDIO
// ══════════════════════════════════
function getAC(){if(!audioCtx)audioCtx=new(window.AudioContext||window.webkitAudioContext)();return audioCtx;}
function playSound(t){
  try{
    const ac=getAC(),o=ac.createOscillator(),g=ac.createGain();
    o.connect(g);g.connect(ac.destination);
    if(t==='ok'){
      o.frequency.setValueAtTime(523,ac.currentTime);o.frequency.setValueAtTime(659,ac.currentTime+.12);o.frequency.setValueAtTime(784,ac.currentTime+.24);
      g.gain.setValueAtTime(.28,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.55);
      o.start(ac.currentTime);o.stop(ac.currentTime+.55);
    }else if(t==='no'){
      o.frequency.setValueAtTime(200,ac.currentTime);o.frequency.setValueAtTime(170,ac.currentTime+.18);
      g.gain.setValueAtTime(.25,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.38);
      o.start(ac.currentTime);o.stop(ac.currentTime+.38);
    }else if(t==='star'){
      o.frequency.setValueAtTime(880,ac.currentTime);o.frequency.setValueAtTime(1046,ac.currentTime+.09);
      g.gain.setValueAtTime(.22,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.32);
      o.start(ac.currentTime);o.stop(ac.currentTime+.32);
    }
  }catch(e){}
}
function speak(txt,rate,onEnd){
  if(!window.speechSynthesis){if(onEnd)onEnd();return;}
  window.speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(txt);
  u.lang='en-US';u.rate=rate||.82;u.pitch=1.1;
  if(onEnd)u.onend=onEnd;
  window.speechSynthesis.speak(u);
}
```

- [ ] **Step 3: Add STARS & PROGRESS functions**

```js
// ══════════════════════════════════
// STARS & PROGRESS
// ══════════════════════════════════
function addStars(n,x,y){
  stars+=n;localStorage.setItem('xx_dw_stars',stars);
  document.getElementById('star-counter').textContent='⭐ '+stars;
  playSound('star');
  const el=document.createElement('div');
  el.textContent='+'+n+'⭐';
  el.style.cssText=`position:fixed;font-size:1.35rem;font-weight:bold;color:#FFD93D;text-shadow:0 2px 4px rgba(0,0,0,.3);z-index:400;pointer-events:none;left:${(x||window.innerWidth/2)-28}px;top:${(y||window.innerHeight/2)}px;animation:starFloat 1s ease-out forwards;`;
  document.body.appendChild(el);setTimeout(()=>el.remove(),1000);
}
function updatePB(n){document.getElementById('pb-fill').style.width=(n/TOTAL_SCREENS*100)+'%';}
```

- [ ] **Step 4: Add CLEANUP, NAV, and showFB functions**

```js
// ══════════════════════════════════
// CLEANUP & NAV
// ══════════════════════════════════
function shuffle(a){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}

function showFB(msg,icon,cb){
  const o=document.getElementById('fb-overlay');
  o.innerHTML=(icon?`<div style="font-size:2.5rem">${icon}</div>`:``)+'<div>'+msg+'</div>';
  o.classList.add('show');
  setTimeout(()=>{o.classList.remove('show');if(cb)setTimeout(cb,300);},1600);
}

function cleanupTimers(){
  clearInterval(spSpeakTimer);spSpeakTimer=null;
  if(spErrorTimer){clearTimeout(spErrorTimer);spErrorTimer=null;}
  if(phRecording){
    if(phRecorder){phRecorder.ondataavailable=null;phRecorder.onstop=null;try{phRecorder.stop();}catch(e){}}
    phRecording=false;
  }
  if(phMicStream){phMicStream.getTracks().forEach(t=>t.stop());phMicStream=null;}
}

function showScreen(n){
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  document.getElementById('screen-'+n).classList.add('active');
  updatePB(n);
  document.getElementById('app').scrollTop=0;
  if(n>=8)document.getElementById('mascot').textContent='🐔✨';
}

function goTo(n){
  cleanupTimers();showScreen(n);
  ({1:initVC,2:initG2,3:initOrder,4:initPhrases,5:initScenarios,6:initSpell,7:initFQ,8:showCelebration}[n]||function(){})();
}

function startLearning(){getAC();genData();showAILoading();_doLoadWhisper();}
function mascotTalk(){speak('Let\'s learn the days of the week!');}
```

- [ ] **Step 5: Add AI loading functions** (copy verbatim from math.html lines 635–682, replacing `xx_mt` with `xx_dw` where relevant, and the goto screen names)

```js
// ── AI loading ──
function showAILoading(){document.getElementById('ai-loading').style.display='flex';document.getElementById('ai-load-status').textContent='正在下载模型文件...';}
function hideAILoading(){document.getElementById('ai-loading').style.display='none';}
function updateAILoadStatus(msg){document.getElementById('ai-load-status').textContent=msg;}
let _aiLastError='',_aiDiag=[];
function _diag(msg){_aiDiag.push(Date.now()+' '+msg);console.log('[Diag]',msg);}
async function _doLoadWhisper(){
  _aiDiag=[];
  _diag('start, ua='+navigator.userAgent.substring(0,80));
  try{
    _diag('WASM='+(typeof WebAssembly!=='undefined'));
    try{const t0=Date.now();const r=await fetch('https://jtest.jiguang.cn/english/models/Xenova/whisper-tiny.en/config.json');_diag('CDN:'+r.status+' '+(Date.now()-t0)+'ms');}catch(e2){_diag('CDN fail:'+e2.message);}
    const t1=Date.now();
    while(!window._loadWhisper){if(Date.now()-t1>8000){_diag('timeout');throw new Error('AI library import timed out');}await new Promise(r=>setTimeout(r,200));}
    _diag('_loadWhisper ready '+(Date.now()-t1)+'ms');
    updateAILoadStatus('正在下载模型文件...');
    let lastKey='';
    await window._loadWhisper((p)=>{
      if(p.status==='progress'){const k=(p.file||'')+'|'+Math.round((p.progress||0)/5)*5;if(k!==lastKey){lastKey=k;_diag('dl:'+k);updateAILoadStatus('下载: '+(p.file||'?')+' '+Math.round(p.progress||0)+'%');}}
      else if(p.status==='ready'){_diag('ready');}
    });
    _diag('pipeline ok');
    hideAILoading();
    if(window._onWhisperReady)window._onWhisperReady();
    goTo(1);
  }catch(e){
    hideAILoading();window._whisperPipe=null;
    const parts=['Error: '+(e&&e.message||String(e))];
    if(e&&e.stack)parts.push('Stack:\n'+e.stack.split('\n').slice(0,5).join('\n'));
    parts.push('\n--- Diagnostic ---',..._aiDiag,'--- End ---');
    _aiLastError=parts.join('\n');
    console.error('[Whisper] failed:',_aiLastError);
    showAIError(_aiLastError);
  }
}
function showAIError(msg){document.getElementById('ai-err-msg').textContent=msg;document.getElementById('ai-error').style.display='flex';}
function copyAIError(){navigator.clipboard.writeText(document.getElementById('ai-err-msg').textContent).then(()=>showFB('已复制！📋','✅')).catch(()=>showFB('请长按复制','📋'));}
function skipAI(){document.getElementById('ai-error').style.display='none';window._whisperPipe=null;if(window._onWhisperReady)window._onWhisperReady();goTo(1);}

// ── Debug ──
window.goto=function(n){
  const NAMES={0:'Welcome',1:'VocabCards',2:'ListenChoose',3:'ClickOrder',4:'PhraseRec',5:'Scenarios',6:'Spelling',7:'FinalQuiz',8:'Celebration'};
  if(n===undefined){console.table(Object.entries(NAMES).map(([k,v])=>({screen:+k,name:v})));return'run goto(n)';}
  n=+n;if(n<0||n>8||isNaN(n))return console.error('Screen 0-8 only');
  genData();goTo(n);return'✅ Screen '+n+': '+NAMES[n];
};

function resetAll(){
  stars=0;localStorage.setItem('xx_dw_stars',0);
  document.getElementById('star-counter').textContent='⭐ 0';
  genData();goTo(0);
}
```

- [ ] **Step 6: Add the Whisper module script tag at very end of body (after main `<script>` block)**

```html
<script type="module">
import{pipeline}from'https://cdn.jsdelivr.net/npm/@xenova/transformers@2/dist/transformers.min.js';
let _prog=null;
window._loadWhisper=async(cb)=>{
  if(!_prog)_prog=pipeline('automatic-speech-recognition','Xenova/whisper-tiny.en',{progress_callback:cb});
  const p=await _prog;window._whisperPipe=p;cb({status:'ready'});return p;
};
</script>
```

- [ ] **Step 7: Verify in browser console**

Open browser, open console, run:
```js
goto()        // should print screen table
addStars(5)   // counter → ⭐5, floating +5⭐ appears
speak('Monday') // TTS says "Monday"
```

- [ ] **Step 8: Commit**

```bash
git add lessons/days.html
git commit -m "feat(days): core JS infrastructure — audio, stars, nav, AI loading"
```

---

### Task 3: Screen 1 — Vocab Cards (+10 ⭐)

**Files:**
- Modify: `lessons/days.html`

**Deliverable:** `goto(1)` shows first card (📅 Monday 周一), clicking Next cycles through all 10 cards (7 days then 3 time words), TTS plays on each card load and on click, final card gives +10⭐ and goes to Screen 2.

- [ ] **Step 1: Add initVC, renderVC, speakVocab, vcNext, vcPrev**

```js
// ══════════════════════════════════
// SCREEN 1: VOCAB CARDS  (+10⭐)
// ══════════════════════════════════
function initVC(){vcIdx=0;renderVC();}
function renderVC(){
  const v=VOCAB[vcIdx];
  document.getElementById('vc-emoji').textContent=v.emoji;
  document.getElementById('vc-word').textContent=v.word;
  document.getElementById('vc-zh').textContent='中文：'+v.zh;
  document.getElementById('vc-group').textContent=v.group==='时间词'?'⏰ 时间词':'📅 星期词';
  document.getElementById('vc-ctr').textContent=`第 ${vcIdx+1} 个，共 ${VOCAB.length} 个`;
  const card=document.getElementById('vcard');
  card.style.animation='none';void card.offsetWidth;card.style.animation='cardAppear .4s cubic-bezier(.34,1.56,.64,1)';
  document.getElementById('vc-prev').style.visibility=vcIdx>0?'visible':'hidden';
  const nb=document.getElementById('vc-next');
  nb.textContent=vcIdx===VOCAB.length-1?'全部学完！🎉':'下一个 →';
  nb.className=vcIdx===VOCAB.length-1?'btn btn-bl btn-lg':'btn btn-bl';
  setTimeout(()=>speak(v.word),400);
}
function speakVocab(){speak(VOCAB[vcIdx].word);}
function vcNext(){
  if(vcIdx<VOCAB.length-1){vcIdx++;renderVC();}
  else{addStars(10);showFB('太棒了！10个词全认识了！⭐','🎉',()=>goTo(2));}
}
function vcPrev(){if(vcIdx>0){vcIdx--;renderVC();}}
```

- [ ] **Step 2: Test in browser**

```js
goto(1)
// Click next 9 times — last card (tomorrow ➡️) triggers +10⭐ and goTo(2)
// Click "🔊" button — TTS plays
// Click ← prev — goes back
```

- [ ] **Step 3: Commit**

```bash
git add lessons/days.html
git commit -m "feat(days): Screen 1 vocab cards — 10 words, TTS, +10⭐"
```

---

### Task 4: Screen 2 — Listen & Choose (+8 ⭐)

**Files:**
- Modify: `lessons/days.html`

**Deliverable:** `goto(2)` shows TTS + 4 emoji buttons. Correct answer → green, +1⭐, streak advances. Wrong → red shake, streak resets. After 8 consecutive → +8 bonus, goes to Screen 3.

Note: Stars awarded are: 8 per-correct (capped at 8 total), awarded via streak progression. Implementation: each correct answer in the streak gives +1⭐ with `addStars(1)`. On streak=8, also call `addStars(0)` and trigger navigation (no extra bonus — the per-correct stars already total 8).

- [ ] **Step 1: Add initG2, renderG2, g2Play, checkG2, checkG2After**

```js
// ══════════════════════════════════
// SCREEN 2: LISTEN & CHOOSE  (streak 8, +1⭐ each = 8⭐ max)
// ══════════════════════════════════
function initG2(){g2Streak=0;g2ErrThisQ=0;renderG2();}
function renderG2(){
  if(g2Streak>=G2_TARGET){
    showFB(`连续答对 ${G2_TARGET} 次！星期小达人！🏆`,'🌟',()=>goTo(3));return;
  }
  const correctV=VOCAB[Math.floor(Math.random()*VOCAB.length)];
  g2Current=correctV.word;g2ErrThisQ=0;
  const pool=shuffle(VOCAB.filter(v=>v.word!==correctV.word)).slice(0,3);
  const opts=shuffle([correctV,...pool]);
  const dots=Array.from({length:G2_TARGET},(_,i)=>
    `<span style="font-size:1.4rem;color:${i<g2Streak?'var(--orange)':'#DDD'}">${i<g2Streak?'⭐':'○'}</span>`
  ).join('');
  document.getElementById('g2-score').innerHTML=`连续进度：${dots}`;
  const grid=document.getElementById('g2-grid');grid.innerHTML='';
  opts.forEach(v=>{
    const btn=document.createElement('button');btn.className='ch-btn';
    btn.innerHTML=`<span>${v.emoji}</span><span style="font-size:1rem;">${v.word}</span><span class="ch-lbl">${v.zh}</span>`;
    btn.dataset.w=v.word;btn.onclick=()=>checkG2(btn,v.word,grid);grid.appendChild(btn);
  });
  setTimeout(()=>speak(correctV.word),400);
}
function g2Play(){if(g2Current)speak(g2Current);}
function checkG2(btn,selected,grid){
  grid.querySelectorAll('.ch-btn').forEach(b=>b.onclick=null);
  if(selected===g2Current){
    btn.classList.add('correct');playSound('ok');
    const r=btn.getBoundingClientRect();addStars(1,r.left+50,r.top);
    g2Streak++;setTimeout(()=>renderG2(),700);
  }else{
    btn.classList.add('wrong');playSound('no');g2Streak=0;g2ErrThisQ++;
    speak(g2Current);
    setTimeout(()=>{
      btn.classList.remove('wrong');
      if(g2ErrThisQ>=2)grid.querySelectorAll('.ch-btn').forEach(b=>{if(b.dataset.w===g2Current)b.classList.add('hint-hl');});
      grid.querySelectorAll('.ch-btn').forEach(b=>{b.onclick=()=>checkG2After(b,b.dataset.w,grid);});
    },700);
  }
}
function checkG2After(btn,selected,grid){
  if(selected===g2Current){
    btn.classList.add('correct');playSound('ok');
    grid.querySelectorAll('.ch-btn').forEach(b=>b.onclick=null);
    g2Streak++;setTimeout(()=>renderG2(),700);
  }else{
    btn.classList.add('wrong');playSound('no');
    setTimeout(()=>{btn.classList.remove('wrong');},600);
  }
}
```

- [ ] **Step 2: Test in browser**

```js
goto(2)
// TTS plays automatically. Click correct Emoji — green, +1⭐
// Click wrong — red shake, streak resets to 0
// After 2 wrong answers, correct option highlighted in yellow
// After 8 correct in row → celebration FB, goes to screen 3
```

- [ ] **Step 3: Commit**

```bash
git add lessons/days.html
git commit -m "feat(days): Screen 2 listen-and-choose — streak 8, +8⭐ total"
```

---

### Task 5: Screen 3 — Click-Order (+8 ⭐)

**Files:**
- Modify: `lessons/days.html`

**Deliverable:** `goto(3)` shows 7 shuffled day buttons. Clicking in Mon→Sun order turns each green and fades it out. Wrong click shakes red. Completing all 7 in order gives +8⭐ and goes to Screen 4.

- [ ] **Step 1: Add initOrder and renderOrder**

```js
// ══════════════════════════════════
// SCREEN 3: CLICK-ORDER  (+8⭐)
// ══════════════════════════════════
function initOrder(){
  orderShuffled=shuffle([...DAYS]);
  orderIdx=0;
  renderOrder();
}
function renderOrder(){
  document.getElementById('order-next-label').textContent=DAYS[orderIdx].en;
  document.getElementById('order-prog').textContent=`进度：${orderIdx} / 7`;
  const grid=document.getElementById('order-grid');
  if(orderIdx===0){
    // First render: build all buttons
    grid.innerHTML='';
    orderShuffled.forEach((d,si)=>{
      const btn=document.createElement('button');
      btn.className='order-btn';
      btn.dataset.dayIdx=DAYS.indexOf(d); // 0-6
      btn.id='order-btn-'+si;
      btn.innerHTML=`<span>${d.emoji}</span><span class="order-lbl">${d.en}</span>`;
      btn.onclick=()=>clickOrder(btn,+btn.dataset.dayIdx);
      grid.appendChild(btn);
    });
  }else{
    // Update hint only; buttons remain
    document.getElementById('order-next-label').textContent=DAYS[orderIdx].en;
  }
}
function clickOrder(btn,dayIdx){
  if(dayIdx===orderIdx){
    btn.classList.add('correct');
    btn.onclick=null;
    playSound('ok');
    speak(DAYS[dayIdx].en);
    orderIdx++;
    setTimeout(()=>{
      document.getElementById('order-next-label').textContent=orderIdx<7?DAYS[orderIdx].en:'全部完成！';
      document.getElementById('order-prog').textContent=`进度：${orderIdx} / 7`;
      if(orderIdx===7){
        addStars(8);
        showFB('太厉害！星期顺序全对！🎊','📅',()=>goTo(4));
      }
    },300);
  }else{
    btn.classList.add('wrong');
    playSound('no');
    setTimeout(()=>btn.classList.remove('wrong'),600);
  }
}
```

- [ ] **Step 2: Test in browser**

```js
goto(3)
// 7 buttons shown in random order
// Click Monday first → green+fade, hint updates to "Tuesday"
// Click out-of-order → red shake, no advance
// Complete all 7 → +8⭐, goes to screen 4
```

- [ ] **Step 3: Commit**

```bash
git add lessons/days.html
git commit -m "feat(days): Screen 3 click-order — sort Mon→Sun, +8⭐"
```

---

### Task 6: Screen 4 — Phrase Recording (+25 ⭐)

**Files:**
- Modify: `lessons/days.html`

**Deliverable:** `goto(4)` shows phrase 1, auto-plays TTS, mic button available. Recording → Whisper transcription → scoring badge. ≥0.85 → +3⭐+confetti, ≥0.55 → +2⭐, ≥0.40 → +1⭐. <0.40 → auto-retry (max 3 tries). After all 5 phrases → +10 completion bonus → Screen 5.

**Key functions to port from math.html:** `initPhrases`, `renderPhraseFull`, `updateAIBadge`, `playPhrase`, `toggleRecording`, `phraseMatch`, `phraseScore`, `redoRecording`, `phraseNext`, `autoRetryOrShow`, `confetti`.

- [ ] **Step 1: Add phraseMatch, updateAIBadge, renderPhraseFull**

```js
// ══════════════════════════════════
// SCREEN 4: PHRASE RECORDING  (+25⭐)
// 5 phrases × max 3⭐ = 15 + 10 completion bonus = 25
// ══════════════════════════════════
function phraseMatch(expected,got){
  if(!got)return 0;
  const norm=s=>s.toLowerCase().replace(/[^a-z\s]/g,'').trim();
  const words=s=>new Set(norm(s).split(/\s+/).filter(Boolean));
  const exp=words(expected),got2=words(got);
  let hits=0;exp.forEach(w=>{if(got2.has(w))hits++;});
  return hits/Math.max(exp.size,1);
}
function updateAIBadge(){
  const b=document.getElementById('ph-ai-badge');if(!b)return;
  if(window._whisperPipe===undefined)b.innerHTML='<span style="color:#bbb;">⏳ AI识别加载中...</span>';
  else if(window._whisperPipe===null)b.innerHTML='<span style="color:#aaa;">✅ 普通模式（无AI评分）</span>';
  else b.innerHTML='<span style="color:var(--mint);">🤖 AI识别就绪</span>';
}
function initPhrases(){phIdx=0;phAttempts=0;phBonusGiven=false;window._onWhisperReady=updateAIBadge;updateAIBadge();renderPhraseFull();setTimeout(()=>playPhrase(.78),550);}
function renderPhraseFull(){
  phCurrent=PHRASES[phIdx];phAttempts=0;
  document.getElementById('ph-char').textContent=phCurrent.char||'📅';
  document.getElementById('ph-prog').textContent=`第 ${phIdx+1} / ${PHRASES.length} 句`;
  document.getElementById('ph-dots').innerHTML=PHRASES.map((_,i)=>{
    const cls=i<phIdx?'ph-dot done':i===phIdx?'ph-dot active':'ph-dot';
    return`<div class="${cls}"></div>`;
  }).join('');
  const card=document.getElementById('ph-card');
  card.innerHTML=`
    <div class="ph-en-big">${phCurrent.en}</div>
    <div class="ph-visual">${phCurrent.vis||''}</div>
    <button class="ph-zh-toggle" onclick="toggleZh(this)">显示中文</button>
    <div class="ph-zh-big" id="ph-zh" style="display:none;">${phCurrent.zh}</div>`;
  document.getElementById('ph-after').style.display='none';
  const micBtn=document.getElementById('ph-mic-btn');
  micBtn.className='mic-btn';micBtn.disabled=false;micBtn.textContent='🎤';
  document.getElementById('ph-mic-status').textContent='👆 点击麦克风开始跟读';
}
function toggleZh(btn){
  const d=document.getElementById('ph-zh');
  const show=d.style.display==='none';d.style.display=show?'block':'none';
  btn.textContent=show?'隐藏中文':'显示中文';
}
```

- [ ] **Step 2: Add playPhrase, toggleRecording, and recording pipeline**

```js
function playPhrase(rate){speak(phCurrent.en,rate);}

async function toggleRecording(){
  if(phRecording){return;}
  const micBtn=document.getElementById('ph-mic-btn');
  micBtn.textContent='⏳';micBtn.classList.add('recording');
  document.getElementById('ph-mic-status').textContent='🔴 录音中...';
  phRecording=true;phAudioChunks=[];
  try{
    phMicStream=await navigator.mediaDevices.getUserMedia({audio:true});
    phRecorder=new MediaRecorder(phMicStream);
    phRecorder.ondataavailable=e=>{if(e.data.size>0)phAudioChunks.push(e.data);};
    phRecorder.onstop=async()=>{
      phRecording=false;
      const blob=new Blob(phAudioChunks,{type:'audio/webm'});
      phRecordedBlob=blob;
      phMicStream.getTracks().forEach(t=>t.stop());phMicStream=null;
      micBtn.classList.remove('recording');micBtn.textContent='🎤';
      document.getElementById('ph-mic-status').textContent='⏳ 正在分析...';
      // Auto-play TTS then my recording
      speak(phCurrent.en,.78);
      const doScore=analyzeRecording(blob);
      await new Promise(r=>setTimeout(r,1200));
      const myAudio=new Audio(URL.createObjectURL(blob));
      myAudio.play().catch(()=>{});
      await doScore;
    };
    phRecorder.start();
    setTimeout(()=>{if(phRecording&&phRecorder&&phRecorder.state==='recording')phRecorder.stop();},5000);
  }catch(e){
    phRecording=false;micBtn.classList.remove('recording');micBtn.textContent='🎤';
    document.getElementById('ph-mic-status').textContent='❌ 无法访问麦克风';
  }
}

async function analyzeRecording(blob){
  let score=0;
  if(window._whisperPipe){
    try{
      const ab=await blob.arrayBuffer();
      const ac2=new AudioContext({sampleRate:16000});
      const decoded=await ac2.decodeAudioData(ab);
      const raw=decoded.getChannelData(0);
      const result=await window._whisperPipe(raw,{language:'english',task:'transcribe'});
      const got=(result&&result.text)||'';
      score=phraseMatch(phCurrent.en,got);
      console.log('[Whisper] expected:',phCurrent.en,'got:',got,'score:',score.toFixed(2));
    }catch(e){console.warn('[Whisper] error',e);score=0.5;}
  }else if(window._whisperPipe===null){
    score=0.5; // degraded: assume ok
  }else{
    score=0.5; // still loading
  }
  phraseScore(score);
}

function phraseScore(score){
  phAttempts++;
  const after=document.getElementById('ph-after');
  const msg=document.getElementById('ph-after-msg');
  const nextBtn=document.getElementById('ph-next-btn');
  after.style.display='flex';

  let badge,stars2,autoRetry=false;
  if(score>=.85){badge='🏆🌟🌟🌟 完美！';stars2=3;launchConfetti();}
  else if(score>=.70){badge='🌟🌟🌟 太棒了！';stars2=3;}
  else if(score>=.55){badge='🌟🌟 很好！';stars2=2;}
  else if(score>=.40){badge='🌟 读对了！';stars2=1;}
  else if(score>=.20){badge='💪 快到了，再来一次！';stars2=0;autoRetry=true;}
  else{badge='🎧 先听清楚，跟着读！';stars2=0;autoRetry=true;}

  if(stars2>0){const r=document.getElementById('ph-mic-btn').getBoundingClientRect();addStars(stars2,r.left+40,r.top);}
  msg.textContent=badge;

  if(autoRetry&&phAttempts<3){
    nextBtn.style.display='none';
    document.getElementById('ph-after').querySelector('.btn-or').style.display='none';
    setTimeout(()=>{after.style.display='none';redoRecording();},1500);
  }else{
    nextBtn.style.display='';
    nextBtn.textContent=phAttempts>=3?'我学会了 →':'我读对了！✅';
    document.getElementById('ph-after').querySelector('.btn-or').style.display='';
  }
  document.getElementById('ph-mic-status').textContent='';
}

function redoRecording(){
  document.getElementById('ph-after').style.display='none';
  document.getElementById('ph-mic-btn').textContent='🎤';
  document.getElementById('ph-mic-status').textContent='👆 点击麦克风开始跟读';
}

function phraseNext(){
  if(phIdx<PHRASES.length-1){
    phIdx++;renderPhraseFull();setTimeout(()=>playPhrase(.78),550);
  }else{
    if(!phBonusGiven){phBonusGiven=true;addStars(10);}
    showFB('对话全部完成！棒极了！🎤','🌟',()=>goTo(5));
  }
}
```

- [ ] **Step 3: Add confetti helper**

```js
function launchConfetti(){
  const canvas=document.getElementById('confetti-canvas');
  const ctx=canvas.getContext('2d');
  canvas.width=window.innerWidth;canvas.height=window.innerHeight;
  const pieces=Array.from({length:60},()=>({
    x:Math.random()*canvas.width,y:Math.random()*-100,
    r:Math.random()*6+3,c:['#4D96FF','#FFD93D','#6BCB77','#845EC2','#FF6B9D'][Math.floor(Math.random()*5)],
    sp:Math.random()*3+2,sw:Math.random()*3-1.5,
  }));
  let frames=0;
  function draw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    pieces.forEach(p=>{
      ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();
      p.y+=p.sp;p.x+=p.sw;
    });
    frames++;if(frames<90)requestAnimationFrame(draw);else ctx.clearRect(0,0,canvas.width,canvas.height);
  }draw();
}
```

- [ ] **Step 4: Test in browser**

```js
goto(4)
// Auto-plays TTS for phrase 1
// Click mic → records 5s → auto-stops → TTS plays → my recording plays → score badge appears
// Try score paths: read clearly (≥0.55) → shows "我读对了 →"
// Low score (<0.40) → auto-retries, 3rd attempt → shows "我学会了 →"
// After all 5 phrases → +10 bonus stars, goes to screen 5
```

- [ ] **Step 5: Commit**

```bash
git add lessons/days.html
git commit -m "feat(days): Screen 4 phrase recording — 5 dialogues, Whisper scoring, +25⭐"
```

---

### Task 7: Screen 5 — Scenario Q&A (+10 ⭐)

**Files:**
- Modify: `lessons/days.html`

**Deliverable:** `goto(5)` shows 4 randomized scenario questions. Each correct answer → +2⭐. All 4 done → +2 bonus. Goes to Screen 6.

- [ ] **Step 1: Add initScenarios, renderScenario, checkScenario**

```js
// ══════════════════════════════════
// SCREEN 5: SCENARIOS  (4 q × 2⭐ + 2 bonus = 10⭐)
// ══════════════════════════════════
function initScenarios(){scIdx=0;scErrThisQ=0;renderScenario();}
function renderScenario(){
  if(scIdx>=SCENARIOS.length){
    addStars(2);showFB('情景全对！思维敏捷！🎯','🌟',()=>goTo(6));return;
  }
  const sc=SCENARIOS[scIdx];
  document.getElementById('sc-prog').textContent=`第 ${scIdx+1} 题，共 ${SCENARIOS.length} 题`;
  scErrThisQ=0;
  document.getElementById('sc-card').innerHTML=`
    <div class="sc-visual">${sc.visual}</div>
    <div class="sc-q">${sc.question}</div>`;
  const opts=shuffle([sc.correct,...sc.wrongs]);
  const grid=document.getElementById('sc-grid');grid.innerHTML='';
  opts.forEach(o=>{
    const btn=document.createElement('button');btn.className='sc-btn';
    btn.textContent=o;
    btn.onclick=()=>checkScenario(btn,o,sc.correct,grid);
    grid.appendChild(btn);
  });
}
function checkScenario(btn,selected,correct,grid){
  grid.querySelectorAll('.sc-btn').forEach(b=>b.onclick=null);
  if(selected===correct){
    btn.classList.add('correct');playSound('ok');
    const r=btn.getBoundingClientRect();addStars(2,r.left+60,r.top);
    scIdx++;setTimeout(()=>renderScenario(),800);
  }else{
    btn.classList.add('wrong');playSound('no');scErrThisQ++;
    setTimeout(()=>{
      btn.classList.remove('wrong');
      if(scErrThisQ>=2)grid.querySelectorAll('.sc-btn').forEach(b=>{if(b.textContent===correct)b.classList.add('hint-hl');});
      grid.querySelectorAll('.sc-btn').forEach(b=>{b.onclick=()=>checkScenario(b,b.textContent,correct,grid);});
    },700);
  }
}
```

- [ ] **Step 2: Test in browser**

```js
goto(5)
// 4 scenarios appear one by one
// Wrong → red shake, 2nd wrong → highlight correct
// Correct → +2⭐, next scenario
// After 4 → +2 bonus, goes to screen 6
```

- [ ] **Step 3: Commit**

```bash
git add lessons/days.html
git commit -m "feat(days): Screen 5 scenario Q&A — 4 questions, +10⭐"
```

---

### Task 8: Screen 6 — Spelling (+25 ⭐)

**Files:**
- Modify: `lessons/days.html`

**Deliverable:** `goto(6)` shows spelling tiles for 5 day words. 3-phase flow (learn→test→re-learn wrong ones). Learn phase: +2⭐ per word (5×2=10⭐). Test phase: +3⭐ per correct (5×3=15⭐). Total 25⭐.

- [ ] **Step 1: Add initSpell and all spelling functions** (port from math.html, adapting for SPELL_WORDS structure without `demo` field)

```js
// ══════════════════════════════════
// SCREEN 6: SPELLING  (learn +2⭐/word = 10, test +3⭐/word = 15, total 25⭐)
// ══════════════════════════════════
function initSpell(){
  spLearnList=SPELL_WORDS.map((_,i)=>i);
  spLearnIdx=0;spWrongSet=new Set();spPhase='learn';
  renderSpell();
}
function renderSpell(){
  if(spPhase==='learn'){renderSpellLearn();}
  else if(spPhase==='test'){renderSpellTest();}
}
function renderSpellLearn(){
  if(spLearnIdx>=spLearnList.length){
    spPhase='test';spTestQueue=[...spLearnList];spTestIdx=0;
    document.getElementById('sp-instr').textContent='测试：看提示，选出正确的拼写！';
    renderSpellTest();return;
  }
  const wi=spLearnList[spLearnIdx];
  const w=SPELL_WORDS[wi];
  document.getElementById('sp-score').textContent=`拼写进度：${spLearnIdx}/${spLearnList.length}`;
  spFilled=Array(w.word.length).fill('');
  const letters=shuffle(w.word.split(''));
  const box=document.getElementById('spell-box');
  box.innerHTML=`
    <div class="sp-emoji">${w.emoji}</div>
    <div style="font-size:1.4rem;font-weight:bold;color:var(--blue);margin-bottom:2px;">${w.word}</div>
    <div class="sp-zh">${w.zh}</div>
    <div class="blanks" id="sp-blanks">
      ${w.word.split('').map((_,i)=>`<div class="blank" id="bl-${i}" onclick="removeLetter(${i})"></div>`).join('')}
    </div>
    <div class="ltr-bank" id="sp-bank">
      ${letters.map((l,i)=>`<div class="ltr-tile" id="lt-${i}" onclick="addLetter('${l}',${i})">${l}</div>`).join('')}
    </div>`;
  speak(w.word);
}
function addLetter(letter,tileIdx){
  const w=SPELL_WORDS[spLearnList[spLearnIdx]];
  const nextBlank=spFilled.findIndex(c=>c==='');
  if(nextBlank===-1)return;
  spFilled[nextBlank]=letter;
  document.getElementById('bl-'+nextBlank).textContent=letter;
  document.getElementById('bl-'+nextBlank).classList.add('filled');
  document.getElementById('lt-'+tileIdx).classList.add('used');
  if(spFilled.every(c=>c!=='')){
    const typed=spFilled.join('');
    if(typed===w.word){
      document.querySelectorAll('.blank').forEach(b=>{b.style.borderBottomColor='var(--mint)';b.style.color='var(--mint)';});
      playSound('ok');speak(w.word);
      addStars(2);
      spLearnIdx++;
      setTimeout(()=>renderSpellLearn(),900);
    }else{
      document.querySelectorAll('.blank').forEach(b=>b.classList.add('err'));
      playSound('no');
      setTimeout(()=>{
        spFilled=Array(w.word.length).fill('');
        document.querySelectorAll('.blank').forEach(b=>{b.textContent='';b.className='blank';});
        document.querySelectorAll('.ltr-tile').forEach(b=>b.classList.remove('used'));
      },700);
    }
  }
}
function removeLetter(idx){
  if(!spFilled[idx])return;
  const letter=spFilled[idx];spFilled[idx]='';
  document.getElementById('bl-'+idx).textContent='';
  document.getElementById('bl-'+idx).classList.remove('filled','err');
  // Re-enable tile with this letter
  const tiles=document.querySelectorAll('.ltr-tile');
  for(const t of tiles){if(t.classList.contains('used')&&t.textContent===letter){t.classList.remove('used');break;}}
}
function renderSpellTest(){
  if(spTestIdx>=spTestQueue.length){
    // Done with test round
    if(spWrongSet.size===0){
      showFB('拼写全部掌握！🏆','🔤',()=>goTo(7));
    }else{
      // Re-learn wrong ones
      spLearnList=[...spWrongSet];spLearnIdx=0;spWrongSet=new Set();spPhase='learn';
      document.getElementById('sp-instr').textContent='再练一次：按顺序点击字母！';
      renderSpellLearn();
    }
    return;
  }
  const wi=spTestQueue[spTestIdx];
  const w=SPELL_WORDS[wi];
  speak(w.word);
  const box=document.getElementById('spell-box');
  box.innerHTML=`
    <div class="sp-emoji">${w.emoji}</div>
    <div class="sp-zh">${w.zh}</div>
    <div style="font-size:.9rem;color:#bbb;margin-bottom:8px;">选出正确的拼写：</div>
    <div class="sp-test-grid" id="sp-test-grid"></div>`;
  const opts=shuffle(w.testOpts);
  const grid=document.getElementById('sp-test-grid');
  opts.forEach(o=>{
    const btn=document.createElement('button');btn.className='sp-test-btn';btn.textContent=o;
    btn.onclick=()=>checkSpellTest(btn,o,w.word,wi,grid);
    grid.appendChild(btn);
  });
  document.getElementById('sp-score').textContent=`测试进度：${spTestIdx+1}/${spTestQueue.length}`;
}
function checkSpellTest(btn,selected,correct,wi,grid){
  grid.querySelectorAll('.sp-test-btn').forEach(b=>b.onclick=null);
  if(selected===correct){
    btn.classList.add('correct');playSound('ok');
    const r=btn.getBoundingClientRect();addStars(3,r.left+40,r.top);
    spTestIdx++;
    setTimeout(()=>renderSpellTest(),800);
  }else{
    btn.classList.add('wrong');playSound('no');spWrongSet.add(wi);
    setTimeout(()=>{
      btn.classList.remove('wrong');
      grid.querySelectorAll('.sp-test-btn').forEach(b=>{
        if(b.textContent===correct)b.classList.add('hint-hl');
        b.onclick=()=>checkSpellTest(b,b.textContent,correct,wi,grid);
      });
    },700);
  }
}
```

- [ ] **Step 2: Test in browser**

```js
goto(6)
// Word card shows emoji + word + zh hint
// Click letters in order → fill blanks → correct = green +2⭐
// Wrong word → red shake, clear, retry
// After all 5 spelled → test phase (4-option MCQ)
// Wrong MCQ → marked for re-learn, hint shown after 1 error
// All MCQ correct → goes to screen 7
```

- [ ] **Step 3: Commit**

```bash
git add lessons/days.html
git commit -m "feat(days): Screen 6 spelling tiles — 3-phase learn/test/retry, +25⭐"
```

---

### Task 9: Screen 7 Final Quiz + Screen 8 Celebration

**Files:**
- Modify: `lessons/days.html`

**Deliverable:** `goto(7)` shows 5 mixed questions (2 listen-choose, 2 emoji-choose, 1 fill-blank). Each correct +2⭐, +5 completion bonus = 15⭐. `goto(8)` shows star total with confetti.

- [ ] **Step 1: Add initFQ, renderFQ, checkFQ**

```js
// ══════════════════════════════════
// SCREEN 7: FINAL QUIZ  (5 q × 2⭐ + 5 bonus = 15⭐)
// ══════════════════════════════════
function initFQ(){
  fqIdx=0;fqOk=0;
  fqQs=shuffle([
    // Q1: Listen & Choose
    {type:'listen',word:'Wednesday',opts:shuffle(['Wednesday','Thursday','Tuesday','Monday'])},
    // Q2: Emoji → word
    {type:'emoji',emoji:'🎉',question:'这个 Emoji 代表哪一天？',correct:'Friday',opts:shuffle(['Friday','Saturday','Sunday','Monday'])},
    // Q3: Emoji → word
    {type:'emoji',emoji:'⚽',question:'这个 Emoji 代表哪一天？',correct:'Saturday',opts:shuffle(['Saturday','Friday','Sunday','Thursday'])},
    // Q4: Day-after fill blank
    {type:'fill',question:'The day after Thursday is ___?',correct:'Friday',opts:shuffle(['Friday','Saturday','Wednesday','Tuesday'])},
    // Q5: Day-before fill blank
    {type:'fill',question:'The day before Monday is ___?',correct:'Sunday',opts:shuffle(['Sunday','Saturday','Tuesday','Friday'])},
  ]).slice(0,5);
  renderFQ();
}
function renderFQ(){
  if(fqIdx>=fqQs.length){
    addStars(5);showFB(`小测验完成！答对 ${fqOk}/5 题！🏆`,'📝',()=>goTo(8));return;
  }
  const q=fqQs[fqIdx];
  document.getElementById('fq-prog').textContent=`第 ${fqIdx+1} 题，共 ${fqQs.length} 题`;
  const area=document.getElementById('fq-area');area.innerHTML='';

  let prompt='';
  if(q.type==='listen'){prompt=`<div style="font-size:1.1rem;font-weight:bold;color:var(--dark);margin-bottom:8px;">🔊 听音选词</div><button class="btn btn-bl" onclick="speak('${q.word}')" style="font-size:1rem;padding:12px 24px;margin-bottom:6px;">▶ 播放</button>`;}
  else if(q.type==='emoji'){prompt=`<div style="font-size:4rem;">${q.emoji}</div><div style="font-size:1rem;font-weight:bold;color:var(--dark);margin:6px 0;">${q.question}</div>`;}
  else{prompt=`<div style="font-size:1.1rem;font-weight:bold;color:var(--dark);margin-bottom:8px;">${q.question}</div>`;}

  const grid=document.createElement('div');grid.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;max-width:490px;';
  q.opts.forEach(o=>{
    const btn=document.createElement('button');btn.className='mo-ch-btn';btn.textContent=o;
    btn.onclick=()=>checkFQ(btn,o,q.correct,grid);
    grid.appendChild(btn);
  });

  area.innerHTML=prompt;
  area.appendChild(grid);

  if(q.type==='listen')setTimeout(()=>speak(q.word),400);
}
function checkFQ(btn,selected,correct,grid){
  grid.querySelectorAll('.mo-ch-btn').forEach(b=>b.onclick=null);
  if(selected===correct){
    btn.classList.add('correct');playSound('ok');fqOk++;
    const r=btn.getBoundingClientRect();addStars(2,r.left+40,r.top);
    fqIdx++;setTimeout(()=>renderFQ(),800);
  }else{
    btn.classList.add('wrong');playSound('no');
    setTimeout(()=>{
      btn.classList.remove('wrong');
      grid.querySelectorAll('.mo-ch-btn').forEach(b=>{
        if(b.textContent===correct)b.classList.add('hint-hl');
        b.onclick=()=>checkFQ(b,b.textContent,correct,grid);
      });
    },700);
  }
}
```

- [ ] **Step 2: Add showCelebration and celebrateClick**

```js
// ══════════════════════════════════
// SCREEN 8: CELEBRATION
// ══════════════════════════════════
function showCelebration(){
  document.getElementById('cel-stars').textContent=`⭐ ${stars} / 100 颗星星`;
  launchConfetti();
  speak('Congratulations! You learned all the days of the week!', .8);
}
function celebrateClick(el){
  el.style.animation='none';void el.offsetWidth;el.style.animation='titlePop .5s cubic-bezier(.34,1.56,.64,1)';
  launchConfetti();playSound('ok');
}
```

- [ ] **Step 3: Test in browser**

```js
goto(7)
// Q1: click ▶ → TTS plays "Wednesday", select correct → +2⭐
// Q2: emoji 🎉 → pick Friday → +2⭐
// Q3: emoji ⚽ → pick Saturday → +2⭐
// Q4: "after Thursday" → pick Friday → +2⭐
// Q5: "before Monday" → pick Sunday → +2⭐, then +5 bonus
// Goes to screen 8 with confetti

goto(8)
// Shows star total, trophy button, confetti
// Click 🏆 → confetti again
```

- [ ] **Step 4: Commit**

```bash
git add lessons/days.html
git commit -m "feat(days): Screen 7 final quiz + Screen 8 celebration — +15⭐, 100⭐ possible"
```

---

### Task 10: Update index.html + AGENTS.md + deploy

**Files:**
- Modify: `index.html` — add days.html card to lesson grid
- Modify: `AGENTS.md` — add days.html entry to directory table
- Run: `pnpm run deploy`

**Deliverable:** `https://jtest.jiguang.cn/english/index.html` shows new "Days of the Week" card; clicking it opens the lesson.

- [ ] **Step 1: Add card to index.html lesson grid**

Find the existing lesson card list in `index.html` (look for the section with birthday/classroom/schoolbag cards). Add after the last card:

```html
<a href="lessons/days.html" class="lesson-card">
  <div class="lesson-emoji">📅</div>
  <div class="lesson-title">Days of the Week</div>
  <div class="lesson-sub">星期一到星期日</div>
</a>
```

(Match the exact class names and structure used by neighboring cards.)

- [ ] **Step 2: Update AGENTS.md directory table**

In `AGENTS.md`, find the directory listing block and add:
```
  days.html         ← 已完成：Days of the Week（9 屏，10 个词：7星期+today/yesterday/tomorrow，3类对话）
```

- [ ] **Step 3: Full end-to-end smoke test in browser**

Open `index.html` locally:
- New card visible ✓
- Click card → opens `lessons/days.html` ✓
- Click "开始学习" → AI loading modal appears ✓
- `goto(1)` through `goto(8)` all work ✓
- Total stars can reach 100 ✓

- [ ] **Step 4: Commit**

```bash
git add index.html AGENTS.md lessons/days.html
git commit -m "feat: Days of the Week lesson — 9 screens, 10 words, 100 stars"
```

- [ ] **Step 5: Deploy**

```bash
pnpm run deploy
```

Expected output: files uploaded, CDN cache refreshed. Verify at `https://jtest.jiguang.cn/english/index.html`.

---

## Self-Review Checklist

**Spec coverage:**
- ✅ 10 vocab words (7 days + today/yesterday/tomorrow) — Task 1 data + Task 3
- ✅ Listen & Choose streak-8 — Task 4
- ✅ Click-Order new game type — Task 5
- ✅ Phrase Recording 5 phrases with random days — Task 6
- ✅ Scenario MC 4 questions — Task 7
- ✅ Spelling 5 words 3-phase — Task 8
- ✅ Final Quiz 5 questions — Task 9
- ✅ Celebration — Task 9
- ✅ Star budget 10+8+8+25+10+25+15=101 — Wait, let me recount:
  - Screen 1: 10 (10 cards × 1⭐ each via vcNext final trigger)
  - Screen 2: 8 (8 correct answers × 1⭐ each)
  - Screen 3: 8 (flat reward on completion)
  - Screen 4: up to 15 (Whisper) + 10 (bonus) = 25
  - Screen 5: 8 (4×2⭐) + 2 bonus = 10
  - Screen 6: 10 (5×2⭐ learn) + 15 (5×3⭐ test) = 25
  - Screen 7: 10 (5×2⭐) + 5 bonus = 15
  - **Total: 10+8+8+25+10+25+15 = 101**
  
  Off by 1! Fix: Screen 2 streak target is 8 but we award +1 per correct, so 8 answers = 8⭐ exactly. That's correct. But wait — Screen 1 vcNext gives +10 as a lump sum at the end, not per-card. So: 10+8+8+25+10+25+15 = 101. Still 101.

  Fix in Task 4: change g2 so total is 7 instead of 8, OR change Screen 1 to 9 stars, OR change Screen 3 to 7 stars. Simplest: **Screen 3 awards 7 stars** (one per day clicked correctly) instead of a flat 8. Update Task 5 so `clickOrder` awards `addStars(1)` per correct click (7 total) instead of `addStars(8)` at the end.
  
  Revised: 10+8+7+25+10+25+15 = 100 ✓

**Fix in Task 5 Step 1:** Replace the completion `addStars(8)` with per-click `addStars(1)` inside `clickOrder`, and remove the flat completion bonus. The `showFB` on completion still shows the celebration message but awards 0 extra:

In `clickOrder`, change:
```js
if(orderIdx===7){
  addStars(8);  // ← REMOVE this
  showFB(...);
}
```
To:
```js
// addStars(1) already called above on each correct click
if(orderIdx===7){
  showFB('太厉害！星期顺序全对！🎊','📅',()=>goTo(4));
}
```
And add `addStars(1)` in the correct-click branch inside `clickOrder` (before `speak(...)`).

**Placeholder scan:** No TBD/TODO in any step. ✓

**Type consistency:** 
- `DAYS[idx].en` used consistently in genData and SCENARIOS ✓
- `VOCAB[idx].word/emoji/zh` used consistently in initVC, initG2 ✓
- `SPELL_WORDS[wi].word/emoji/zh/testOpts` used consistently in renderSpellLearn/renderSpellTest ✓
- `PHRASES[phIdx].en/zh/vis/char` used consistently ✓
