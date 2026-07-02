# Rooms in the School — 课程设计规格

**日期：** 2026-07-02  
**文件：** `lessons/rooms.html`  
**目标受众：** 郑志兴（约 6 岁）  
**主题色：** 珊瑚红 (#FF6B6B) + 金黄 (#FFD93D) + 天蓝 (#4ECDC4)  
**背景渐变：** `#FFF0E8 → #E8F8FF → #F0FFE8`

---

## 词汇数据（8 个）

| 房间 | Emoji | 中文 | 活动动词 | 活动中文 |
|------|-------|------|---------|---------|
| music room | 🎵 | 音乐室 | sing songs | 唱歌 |
| dance room | 💃 | 舞蹈室 | dance | 跳舞 |
| art room | 🎨 | 美术室 | draw pictures | 画画 |
| computer room | 🖥️ | 电脑室 | use computers | 用电脑 |
| classroom | 📖 | 教室 | learn | 学习 |
| schoolyard | 🏃 | 操场 | play | 玩耍 |
| library | 📚 | 图书馆 | read books | 读书 |
| gym | 🏋️ | 体育馆 | do exercise | 做运动 |

句型来源：课本句型「There is a music room in my school. I sing songs in the music room.」

---

## 屏幕结构（9 屏，满分 100 星）

### Screen 0 — 封面
- 标题：Rooms in the School 🏫
- 副标题：学校里有哪些房间？
- 吉祥物 🐣 + 大按钮「开始学习」

### Screen 1 — 词汇卡（+10 ⭐）
- 题型：Vocab Cards
- 8 张卡，每张：大 Emoji + 英文房间名 + 中文 + 活动词（小字）
- 点击 Emoji 或单词触发 TTS 朗读
- 看完 8 张奖励 10 星（每张 1⭐ + 2 bonus）
- 按钮：上一张 / 下一张，最后一张变「全部学完！🎉」

### Screen 2 — 听音选图（+8 ⭐）
- 题型：Listen & Choose
- TTS 播放房间名 → 4 个 Emoji 选项（含中文标注）
- 连续答对 8 次通关（streak 机制）
- 答错 2 次后高亮正确答案

### Screen 3 — 配对游戏（+8 ⭐）
- 题型：Click Match（变体：房间名 ↔ 活动词）
- 左列：4 个房间 Emoji（随机选 4 个）
- 右列：对应 4 个活动词（打乱顺序）
- 点击一左一右，匹配消除 + 动画
- 共 2 轮（每轮 4 对），每对消除 +1 星，共 8 星

### Screen 4 — 跟读①「There is a...」（+17 ⭐）
- 题型：Phrase Recording + Whisper
- 4 句，使用房间 1–4（music room / dance room / art room / computer room）：
  1. `There is a music room in my school.`（音乐室）
  2. `There is a dance room in my school.`（舞蹈室）
  3. `There is an art room in my school.`（美术室）
  4. `There is a computer room in my school.`（电脑室）
- 评分：≥0.85→3⭐+confetti，≥0.70→3⭐，≥0.55→2⭐，≥0.40→1⭐，<0.40→自动重录（3 遍兜底）
- Completion bonus：+5 星（4 句全部通过后一次性）
- 满分：4×3 + 5 = 17 ⭐ ✓

### Screen 5 — 跟读②「I ... in the ...」（+17 ⭐）
- 题型：Phrase Recording + Whisper
- 4 句，使用房间 5–8（classroom / schoolyard / library / gym）：
  1. `I learn in the classroom.`（教室）
  2. `I play in the schoolyard.`（操场）
  3. `I read books in the library.`（图书馆）
  4. `I do exercise in the gym.`（体育馆）
- 同上评分规则，Completion bonus +5 星
- 满分：4×3 + 5 = 17 ⭐ ✓

### Screen 6 — 拼写（+25 ⭐）
- 题型：Spelling Tiles 三阶段（拼写→测试→重练）
- 5 个词（按难度）：`classroom`、`library`、`computer`、`music`、`dance`
- 每词拼对 +2 星（拼写阶段 5×2=10⭐）
- 测试阶段通过每题 +3 星（5×3=15⭐）
- 合计：25 ⭐ ✓
- testOpts（易混项）：
  - classroom: `classroom / clasroom / claasroom / classroon`
  - library: `library / librery / liberry / libraray`
  - computer: `computer / compter / computter / conputer`
  - music: `music / muisc / musci / muzic`
  - dance: `dance / danse / danec / dence`

### Screen 7 — Final Quiz（+15 ⭐）
- 题型：混合
- 5 题，每题答对 +2 星 + 5 bonus = 15 ⭐
- 题目：
  1. 听音选 Emoji（TTS → 4 个房间 Emoji）
  2. 看 🎵 → 选 music room / dance room / art room / computer room
  3. 看 📚 → 选 classroom / library / schoolyard / gym
  4. 「I sing songs in the ___?」→ music room / dance room / art room / gym
  5. 「I read books in the ___?」→ classroom / library / schoolyard / computer room

### Screen 8 — 庆典
- Canvas confetti 彩带
- 显示 X / 100 ⭐
- 按钮：再玩一次（重置 localStorage）

---

## 星星总验证

| 屏 | 题型 | 星星 |
|----|------|------|
| 1 | Vocab Cards | 10 |
| 2 | Listen & Choose | 8 |
| 3 | Click Match | 8 |
| 4 | Phrase Part 1 | 17 |
| 5 | Phrase Part 2 | 17 |
| 6 | Spelling Tiles | 25 |
| 7 | Final Quiz | 15 |
| **合计** | | **100 ✓** |

---

## 技术约束

- 单 HTML 文件，CSS/JS 内嵌
- localStorage key：`xx_rooms_stars`
- 不依赖 Google 服务，不用外部图片（全 Emoji）
- Whisper 语音识别：`@xenova/transformers@2` via jsDelivr
- `speechSynthesis` TTS 朗读（注意：art room 前用 `an` 不用 `a`）
- 页面不可滚动，每屏内容适配一屏
- `goto(n)` 调试函数暴露到 `window`
- 主题色：`--coral:#FF6B6B`、`--yellow:#FFD93D`、`--teal:#4ECDC4`、`--purple:#845EC2`、`--dark:#1A2E4A`
