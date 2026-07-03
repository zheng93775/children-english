# Position Words — 设计规格

**文件**: `lessons/positions.html`
**主题**: Position Words（位置词）
**受众**: 郑志兴（兴兴），6岁
**屏幕数**: 9（含封面 + 庆典）
**满分**: 100 星

---

## 词汇表（10个）

| # | 英文 | 中文 | 场景 emoji |
|---|---|---|---|
| 1 | on | 在……上面 | 📦🐱（猫站在箱顶） |
| 2 | under | 在……下面 | 🐱📦（猫藏在箱底） |
| 3 | behind | 在……后面 | 📦🫣（猫躲在箱后） |
| 4 | in front of | 在……前面 | 🐱📦（猫站在箱前） |
| 5 | inside | 在……里面 | 📦😺（猫坐在箱内） |
| 6 | outside | 在……外面 | 😾📦（猫站在箱外） |
| 7 | next to | 紧挨着 | 🐱📦（猫紧靠箱旁） |
| 8 | beside | 在旁边 | 📦🐱（猫在箱侧） |
| 9 | between | 在……之间 | 📦🐱📦（猫在两箱间） |
| 10 | above | 在……上方 | 🐱⬆️📦（猫悬在上方） |

> `next to` 与 `beside` 含义相近，词汇卡上加注"很像哦！"提醒兴兴。
> `in front of` 和 `next to` 是多词短语，不进入拼写环节。

---

## 配色方案

```css
--sky:    #4DC8F0;   /* 天蓝 */
--grass:  #6BCB77;   /* 草绿 */
--orange: #FF9A3C;   /* 暖橙 */
--purple: #845EC2;   /* 紫色 */
--dark:   #1A2E4A;   /* 深蓝黑 */
```

背景：`linear-gradient(135deg, #E8F8FF 0%, #F0FFE8 100%)`（天空感）

---

## 屏幕结构 & 星星预算

| 屏 | 名称 | 题型 | 星星 |
|---|---|---|---|
| 0 | 封面 | Cover | 0 |
| 1 | 词汇卡片 | Vocab Cards | 10 |
| 2 | 看图选词 | Scene → Word (新题型) | 15 |
| 3 | 听音选图 | Listen & Choose | 10 |
| 4 | 句子跟读 A | Phrase Recording | 15 |
| 5 | 句子跟读 B | Phrase Recording | 15 |
| 6 | 拼写练习 | Spelling Tiles (三阶段) | 20 |
| 7 | 综合测验 | Final Quiz | 15 |
| 8 | 庆典 | Celebration | 0 |
| **合计** | | | **100** |

---

## 各屏详细设计

### Screen 0 — 封面

- 吉祥物：🐱 + 📦 组合动画（bounce）
- 标题：Where is the Cat?
- 副标题：学习位置词 · 10个单词
- 按钮：开始学习 →

---

### Screen 1 — 词汇卡片（10星）

- 逐张展示，每张：大场景 emoji（3行排列）+ 英文单词 + 中文释义
- 点击 emoji 或单词触发 TTS 朗读
- `next to` / `beside` 卡片底部加小提示："这两个都是'在旁边'哦 🐾"
- 看完全部 10 张 → +10⭐（每张 +1⭐）
- 导航：← 上一张 / 下一张 →

---

### Screen 2 — 看图选词（15星）【新题型】

**玩法**：
1. 屏幕上方展示 emoji 场景（如 `📦🐱` 猫在箱顶）
2. 显示问句："Where is the cat? 🐱"
3. 4个按钮选项（位置词，含1个正确）
4. 点正确 → ✅ 绿色高亮 +1⭐ + TTS 朗读正确词
5. 点错误 → ❌ 抖动，不扣星，可重试
6. 连续答对 8/10 题视为通关（streak ≥ 3 触发奖励提示）

**题目池**（共10题，每题从10个场景中随机抽取，不重复）：

| 场景 emoji | 正确答案 |
|---|---|
| 📦🐱（猫在箱顶） | on |
| 🐱📦（猫在箱底） | under |
| 📦🫣 | behind |
| 🐱📦（前） | in front of |
| 📦😺 | inside |
| 😾📦 | outside |
| 🐱📦（紧靠） | next to |
| 📦🐱（侧） | beside |
| 📦🐱📦 | between |
| 🐱⬆️📦 | above |

**星星**：答对1题 +1⭐，答完10题额外 +5⭐（通关奖励）= 最多15⭐

---

### Screen 3 — 听音选图（10星）

- TTS 播放位置词（如 "behind"）
- 4个 emoji 场景选项，点击正确场景
- 连续答对 streak 机制（≥3 连击提示 "🔥 连击！"）
- 答错 2 次后高亮正确选项
- 通关条件：答对 8/10 题
- **星星**：答对1题 +1⭐，通关 +2⭐ = 最多 10⭐

---

### Screen 4 — 句子跟读 A（15星）

**5句话**（每句最多 +3⭐）：

| 句子 | 中文 |
|---|---|
| The cat is on the box. | 猫在箱子上面。|
| The cat is under the box. | 猫在箱子下面。|
| The cat is behind the box. | 猫在箱子后面。|
| The cat is in front of the box. | 猫在箱子前面。|
| The cat is inside the box. | 猫在箱子里面。|

- 遵循 AGENTS.md 的 Phrase Recording 完整规范（6档评分、3遍兜底、自动播放流程）
- 每句显示对应 emoji 场景（辅助理解）
- 评分阈值：≥0.55→+2⭐，≥0.40→+1⭐

---

### Screen 5 — 句子跟读 B（15星）

**5句话**（每句最多 +3⭐）：

| 句子 | 中文 |
|---|---|
| The cat is outside the box. | 猫在箱子外面。|
| The cat is next to the box. | 猫紧挨着箱子。|
| The cat is beside the box. | 猫在箱子旁边。|
| The cat is between the boxes. | 猫在两个箱子之间。|
| The cat is above the box. | 猫在箱子上方。|

---

### Screen 6 — 拼写练习（20星）

**拼写词**（8个单字/短词，跳过 `in front of` / `next to`）：

on, under, behind, inside, outside, beside, between, above

**三阶段流程**（遵循 AGENTS.md Spelling Tiles 规范）：
1. 拼写阶段：按顺序拼写8个词
2. 测试阶段：易混词4选1
3. 重练阶段：出错词循环直到全过

**星星**：每词拼对 +2⭐，通关奖励 +4⭐ = 最多 20⭐

---

### Screen 7 — 综合测验（15星）

**8题混合**（每题 +2⭐，答错不得星，可重试1次）：

- 2题：听音选场景（从4个 emoji 场景选）
- 2题：看场景选词（4个词选1）
- 2题：看中文选英文（4个词选1）
- 2题：看英文选中文（4个词选1）

**星星**：8题 × 2⭐ = 最多 16⭐（取15⭐，多出1星作为容错）

> 实现时答对8题得15⭐（最后一题只+1⭐），确保上限精确 = 15。

---

### Screen 8 — 庆典

- Canvas confetti 彩带
- 显示 `🐱 你太棒了！🎉`
- 星星总数 / 100
- 重新挑战按钮

---

## 调试工具

```js
goto(n)  // 跳转到第 n 屏（0–8）
goto()   // 打印屏幕名称列表
```

---

## 新建 Checklist

- [ ] 复制 `school-actions.html` 为 `positions.html`
- [ ] 替换 VOCAB / PHRASES 数据
- [ ] 实现新题型 `initSceneChoose()`（Screen 2）
- [ ] 验证星星总和 = 100
- [ ] 更新 `index.html` 课程卡片
- [ ] 更新 `AGENTS.md` 目录表
- [ ] `git commit` + `pnpm run deploy`
