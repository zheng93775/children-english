# Task 2 Report: Core JS + Vocab Screen

## Status: DONE

## What was implemented

### Step 1: STATE block
- Copied all state variables from classroom.html
- Changed localStorage read to use `LS_KEY` constant (`xx_sb_stars`)

### Step 2: AUDIO + STARS blocks
- `getAC()` — AudioContext singleton
- `playSound(t)` — Web Audio API sound effects (ok/no/star)
- `speak(txt,rate,onEnd)` — TTS via speechSynthesis
- `addStars(n,x,y)` — Increment stars, persist to localStorage using `LS_KEY`, floating star animation
- `updatePB(n)` — Progress bar update
- `showFB(msg,icon,cb)` — Feedback overlay copied verbatim from classroom.html
- `confetti()` — Canvas confetti animation copied verbatim from classroom.html
- `shuffle(a)` — Fisher-Yates shuffle copied verbatim from classroom.html

### Step 3: CLEANUP & NAVIGATION block
- `cleanupTimers()` — Clear all intervals/timeouts and stop recording
- `showScreen(n)` — Screen switching with `n>=7` mascot graduation
- `goTo(n)` — Combined cleanup + show + init dispatch
- `startLearning()` — Entry point
- `resetAll()` — Uses `LS_KEY` for localStorage removal
- `mascotTalk()` — Random messages from array (brief spec)
- `lightUp(el)` — Animation reset + confetti (brief spec)
- `window.goto` — Debug helper with schoolbag screen names

### Step 4: VOCAB CARDS block
- `initVocab()` — Initialize vocabulary card display
- `renderVocab()` — Render current card with emoji/word/zh/counter
- `speakVocab()` — TTS current word
- `vocabNext()` — Navigate forward, award 3 stars with "太棒了！学完12个单词！⭐⭐⭐" on completion
- `vocabPrev()` — Navigate backward

### Step 5: Browser testing
All tests passed:
- Screen 1 shows ruler card with TTS
- All 12 cards navigate correctly (prev/next)
- Card 12 button shows "学完了！🎉"
- Completion triggers popup → transitions to screen 2
- Star counter shows ⭐ 3 after completion
- mascotTalk shows random encouragement messages
- resetAll clears stars and returns to screen 0
- window.goto() debug helper works

### Additional: STUBS block
Added empty stub functions for `initG1`, `initG2`, `initPhrases`, `initG3`, `initFQ` and a basic `showCelebration` to allow `goTo(0)` and `resetAll()` to work without ReferenceError until Tasks 3-5 are implemented.

## Key decisions
- Used `LS_KEY` constant everywhere (addStars, resetAll, state init) instead of hardcoded strings
- `showScreen` uses `n>=7` per brief (classroom uses `n>=6`)
- `v-prev` uses `style.display` (matching schoolbag HTML) instead of `style.visibility` (classroom convention)
- `v-next` uses `btn-or` class (matching schoolbag's orange theme) instead of `btn-bl` (classroom's blue theme)
- `mascotTalk` uses `Math.random()` for random messages (brief spec) vs classroom's sequential index
- `lightUp` follows brief spec (animation reset only) vs classroom's textContent toggle + speak

## Files modified
- `lessons/schoolbag.html` — Added ~200 lines of JavaScript
