# School Actions Lesson — Design Spec
Date: 2026-07-03

## Overview
A 9-screen English lesson for 兴兴 (age 6) covering 12 school action commands.
File: `lessons/school-actions.html` — single HTML, no external dependencies except jsDelivr Whisper.

## Vocabulary (12 items)
| # | Emoji | English | Chinese |
|---|-------|---------|---------|
| 1 | 🦶 | Stomp your feet | 跺跺脚 |
| 2 | 📖 | Open the book | 打开书 |
| 3 | 📕 | Close the book | 合上书 |
| 4 | 💡 | Turn on the light | 开灯 |
| 5 | 🌑 | Turn off the light | 关灯 |
| 6 | 🚪 | Knock on the door | 敲门 |
| 7 | 😴 | Sleep | 睡觉 |
| 8 | 🧍 | Stand up | 站起来 |
| 9 | 💃 | Dance | 跳舞 |
| 10 | 👏 | Clap your hands | 拍手 |
| 11 | 🧼 | Wash your hands | 洗手 |
| 12 | 🤸 | Stretch | 伸展 |

## Screens & Star Budget (total = 100)
| Screen | Type | Stars |
|--------|------|-------|
| S0 | Cover (👩‍🏫 mascot, "老师说，我来做！") | — |
| S1 | Vocab Cards (12 cards, TTS on tap) | 12 ⭐ (1/card) |
| S2 | Simon Says (12 rounds, random order) | 14 ⭐ (12 correct + 2 completion bonus) |
| S3 | Click Match (3 rounds × 4 pairs, emoji↔phrase) | 12 ⭐ (1/pair) |
| S4 | Phrase Recording 1 (phrases 1–6) | 18 ⭐ (max 3/phrase) |
| S5 | Phrase Recording 2 (phrases 7–12) | 18 ⭐ (max 3/phrase) |
| S6 | Spelling Tiles (6 words: sleep/dance/stand/wash/clap/knock) | 12 ⭐ (2/word) |
| S7 | Final Quiz (7 mixed questions) | 14 ⭐ (2/question) |
| S8 | Celebration (confetti, total stars) | — |
| **Total** | | **100 ⭐** |

## Simon Says — New Game Mechanic
- Top: 👩‍🏫 + label "Simon Says:"
- English phrase displayed in large text + TTS auto-plays
- 4 emoji options in 2×2 grid (correct + 3 random distractors)
- Correct tap → green flash, +1⭐, auto-advance after 0.8s
- Wrong tap → red shake animation, try again (no star lost)
- 12 rounds in random order
- Completion bonus: +2⭐ after all 12 done
- State: `ssIdx` (current round), `ssOrder` (shuffled indices), `ssCorrect` (count)

## Phrase Recording Split
**Batch 1 (S4):** Stomp your feet / Open the book / Close the book / Turn on the light / Turn off the light / Knock on the door
**Batch 2 (S5):** Sleep / Stand up / Dance / Clap your hands / Wash your hands / Stretch

## Spelling Words (S6)
sleep · dance · stand · wash · clap · knock
Three-phase flow (same as rooms.html): spell → test → re-spell wrong ones.

## Color Theme
```css
--coral: #FF6B6B; --yellow: #FFD93D; --teal: #4ECDC4;
--purple: #845EC2; --green: #6BCB77; --dark: #1A2E4A;
```
Background gradient: warm orange/yellow tones (energetic, action-themed).

## Technical Notes
- Pattern: follow rooms.html exactly (top-bar, screen flip, showFB, cleanupTimers)
- Whisper integration: same script tag at body end, same phraseMatch algorithm
- `goto(n)` debug helper exposed on window
- No scrolling on any screen
