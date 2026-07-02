# Days of the Week — 课程设计规格

**日期：** 2026-07-02  
**文件：** `lessons/days.html`  
**目标受众：** 郑志兴（约 6 岁）  
**主题色：** 天空蓝 (#4D96FF) + 橙黄 (#FFD93D) + 薄荷绿 (#6BCB77)  
**背景渐变：** `#E8F4FF → #FFF9E8 → #E8FFE8`

---

## 词汇数据

**10 个单词**：7 个星期词 + 3 个时间词（today / yesterday / tomorrow）

| 单词 | Emoji | 中文 | 拼写难度 |
|------|-------|------|---------|
| Monday | 📅 | 周一 | ★★ |
| Tuesday | 📚 | 周二 | ★★★ |
| Wednesday | 🌿 | 周三 | ★★★★ |
| Thursday | ⛅ | 周四 | ★★★ |
| Friday | 🎉 | 周五 | ★★ |
| Saturday | ⚽ | 周六 | ★★★ |
| Sunday | ☀️ | 周日 | ★★ |
| today | 🌟 | 今天 | ★★ |
| yesterday | ⬅️ | 昨天 | ★★★ |
| tomorrow | ➡️ | 明天 | ★★★ |

词汇卡分两组展示：第一组（7 天），第二组（today / yesterday / tomorrow）

---

## 屏幕结构（共 9 屏，满分 100 星）

### Screen 0 — 封面
- 标题：Days of the Week 📅
- 副标题：一周七天，英语说！
- 吉祥物 🐣 + 大按钮"开始学习"

### Screen 1 — 词汇卡（+10 ⭐）
- 题型：Vocab Cards（两组）
- 第一组（7 天，每卡 1⭐）：Mon → Tue → Wed → Thu → Fri → Sat → Sun
- 第二组（时间词，每卡 1⭐）：today → yesterday → tomorrow
- 逐卡展示：大 Emoji + 英文单词 + 中文释义 + TTS 朗读
- 看完全部 10 张卡奖励 10 星
- 按钮：上一张 / 下一张，最后一张变"全部学完！🎉"

### Screen 2 — 听音选图（+8 ⭐）
- 题型：Listen & Choose（词库含 10 个词）
- TTS 播放单词 → 4 个 Emoji 选项（含中文标注）
- 连续答对 8 次通关（streak 机制）
- 每答对得 1 星，最多 8 星
- 答错 2 次后高亮正确答案

### Screen 3 — 一周转盘排序（+8 ⭐）
- 题型：Click-Order（自定义）
- 展示 7 个 Emoji 按钮，**随机打乱顺序**
- 用户按 Mon→Sun 顺序依次点击
- 点对：按钮变绿 + 淡出；点错：红色抖动
- 全部按顺序点对得 8 星

### Screen 4 — 跟读对话（+25 ⭐）
- 题型：Phrase Recording + Whisper
- 5 句对话，随机生成星期（每次玩不一样）：
  1. `"What day is it today? — It's [随机星期]."` （今天是哪天）
  2. `"What day is tomorrow? — Tomorrow is [随机星期+1]."` （明天是哪天）
  3. `"What day was yesterday? — Yesterday was [随机星期-1]."` （昨天是哪天）
  4. `"Is today a school day? — Yes, it is!"` 或 `"No, it isn't!"` （随机星期判断）
  5. `"What do you do on Sundays? — I rest and play!"` （周末活动固定句）
- 评分：≥0.85 → 3⭐，≥0.55 → 2⭐，≥0.40 → 1⭐，<0.40 → 自动重录（3 遍兜底）

**星星计算验证（Screen 4）：**
- 5 句 × 最高 3⭐/句（≥0.85 完美）= 15 录音星
- Completion bonus = +10 星（全部通过后一次性）
- 满分：15 + 10 = 25 ⭐ ✓

### Screen 5 — 情景选择题（+10 ⭐）
- 题型：Scenario Multiple Choice
- 4 题，随机生成星期，每题答对得 2 星，满分 10 星（含 +2 bonus）
- 题目类型：
  1. "Today is [X], what day is tomorrow?" → 选星期名
  2. "Yesterday was [X], what day is today?" → 选星期名
  3. "It's [Weekday Mon–Fri], is it a school day?" → Yes / No
  4. "What do you do on Sundays?" → 选日常活动（I sleep in / I go to the park / I watch TV / I do homework）

### Screen 6 — 拼写（+25 ⭐）
- 题型：Spelling Tiles（三阶段：拼写→测试→重练）
- 5 个词（按难度排序）：`Monday, Friday, Sunday, Tuesday, Thursday`
- 每词拼对 +2 星（拼写阶段 5×2=10⭐），测试阶段通过每题 +3 星（5×3=15⭐）= 25⭐
- testOpts（易混项）：
  - Monday: monday / Munday / Mondey / Maonday
  - Friday: Friday / Frieday / Firday / Fridey
  - Sunday: Sunday / Sunnday / Sundey / Snuday
  - Tuesday: Tuesday / Tuseday / Tuesady / Thuesday
  - Thursday: Thursday / Thurdsay / Thersday / Thurzday

### Screen 7 — Final Quiz（+15 ⭐）
- 题型：混合（听音选图 + 看 Emoji 选单词 + 填空式选择）
- 5 题，每题答对 +2 星（含 +5 bonus）= 15⭐
- 题目示例：
  1. 听音 → 选星期（Listen & Choose）
  2. 看 📅 → 选 Monday / Tuesday / Wednesday / Thursday
  3. 看 🎉 → 选 Friday / Saturday / Sunday / Monday
  4. "The day after Thursday is ___?" → 选 Friday
  5. "The day before Monday is ___?" → 选 Sunday

### Screen 8 — 庆典
- Canvas confetti 彩带
- 显示 X / 100 ⭐
- 按钮：再玩一次（重置）

---

## 星星总验证

| 屏 | 题型 | 星星 |
|----|------|------|
| 1 | Vocab Cards | 10 |
| 2 | Listen & Choose | 8 |
| 3 | Click-Order | 8 |
| 4 | Phrase Recording | 25 |
| 5 | Scenario MC | 10 |
| 6 | Spelling Tiles | 25 |
| 7 | Final Quiz | 15 |
| **合计** | | **100** ✓ |

---

## 技术约束

- 单 HTML 文件，CSS/JS 内嵌
- 不依赖 Google 服务，不用外部图片（全 Emoji）
- Whisper 语音识别：`@xenova/transformers@2` via jsDelivr
- `speechSynthesis` TTS 朗读
- `localStorage` 存储星星进度
- 页面不可滚动，每屏内容适配一屏
- `goto(n)` 调试函数暴露到 `window`

---

## 随机数据生成

```js
// 每次 genData() 调用时生成：
const todayIdx = rand(0, 6); // 随机今天星期
const tomorrowIdx = (todayIdx + 1) % 7;
const yesterdayIdx = (todayIdx + 6) % 7;
const isSchoolDay = todayIdx < 5; // Mon-Fri
PHRASES = [
  { en: `What day is it today? — It's ${DAYS[todayIdx].en}.`, zh: `今天是星期几？— 今天是${DAYS[todayIdx].zh}。`, vis: DAYS[todayIdx].emoji },
  { en: `What day is tomorrow? — Tomorrow is ${DAYS[tomorrowIdx].en}.`, zh: `明天是星期几？— 明天是${DAYS[tomorrowIdx].zh}。`, vis: '➡️' + DAYS[tomorrowIdx].emoji },
  { en: `What day was yesterday? — Yesterday was ${DAYS[yesterdayIdx].en}.`, zh: `昨天是星期几？— 昨天是${DAYS[yesterdayIdx].zh}。`, vis: '⬅️' + DAYS[yesterdayIdx].emoji },
  { en: isSchoolDay ? `Is today a school day? — Yes, it is!` : `Is today a school day? — No, it isn't!`, zh: isSchoolDay ? `今天上学吗？— 是的！` : `今天上学吗？— 不上！`, vis: isSchoolDay ? '🏫✅' : '🏖️❌' },
  { en: `What do you do on Sundays? — I rest and play!`, zh: `周日你做什么？— 我休息和玩耍！`, vis: '☀️🎮' },
];
```

---

## 新题型：Click-Order（Screen 3）

Screen 3 是本课唯一的新题型，逻辑简单：
- 渲染 7 个随机排列的 Emoji 按钮
- 维护 `orderIdx`（当前期望点击的索引，0→6）
- 点击正确（`orderIdx` 匹配）→ 按钮绿色淡出，`orderIdx++`
- 点击错误 → 按钮红色抖动，不推进
- 全部完成 → 奖励 8 星，显示"下一关"

---

## AGENTS.md 更新

```
  days.html         ← 待完成：Days of the Week（9 屏，10 个词：7星期+today/yesterday/tomorrow，3类对话）
```
