# Rooms in the School Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Create `lessons/rooms.html` — a 9-screen Duolingo-style English lesson on school rooms for a ~6-year-old.

**Architecture:** Single self-contained HTML file, all CSS/JS inlined, follows the same pattern as `lessons/days.html`. 8 room vocabulary words, 2 phrase recording screens (split sentence pattern), spelling 3-phase, final quiz.

**Tech Stack:** HTML/CSS/JS, speechSynthesis TTS, @xenova/transformers@2 Whisper via jsDelivr, localStorage.

## Global Constraints
- Single HTML file, no external files except jsDelivr CDN
- No Google services, no external images (emoji only)
- localStorage key: `xx_rooms_stars`
- Max 100 stars total: 10+8+8+17+17+25+15=100 ✓
- No page scrolling — all content fits one screen
- `goto(n)` debug function on window

---

### Task 1: Create lessons/rooms.html (complete implementation)

**Files:**
- Create: `lessons/rooms.html`
- Modify: `index.html` (add card)
- Modify: `AGENTS.md` (add entry)

- [ ] Write complete HTML file with all 9 screens
- [ ] Update index.html course list
- [ ] Update AGENTS.md directory listing
- [ ] git commit
- [ ] pnpm run deploy
