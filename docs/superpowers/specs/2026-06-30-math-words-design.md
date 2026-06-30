# Math Words in English — 设计文档

**日期**：2026-06-30  
**文件**：`lessons/math.html`  
**目标用户**：郑志兴（兴兴），6 岁，已完成 Let's Count! 数字课

---

## 学习目标

学会用英文说数学场景句子，而非学数学。重点是**词汇认读、发音和用法**：

| 词 | 符号 | 中文 |
|---|---|---|
| plus | ➕ | 加 |
| minus | ➖ | 减 |
| equals | = | 等于 |
| more | > | 更多 |
| fewer | < | 更少 |
| total | — | 总共 |
| altogether | — | 一共 |
| how many | — | 多少个 |

句型：
- "X plus Y equals Z"
- "X minus Y equals Z"
- "How many [things] are there altogether?"
- "A has more / fewer [things] than B"

---

## 核心设计原则

- **英语优先**：数字只是背景，兴兴的注意力放在英文词汇和句型上
- **数字随机**：每次进入页面，所有场景/题目的具体数字重新随机生成（范围 1–10，保证结果 ≥ 0）
- **句子朗读驱动**：TTS 配合每道题读出完整英文句子，让兴兴听到正确发音
- **正向激励**：错误提示温和，不扣星

---

## 屏幕设计（共 9 屏，TOTAL_SCREENS = 8）

### Screen 0 — 封面
主题色：绿色/橙色渐变（区别于 numbers.html 的蓝紫色）  
标题：Math Words 🔢  
副标题：Learn English for numbers!  
吉祥物：🦊

### Screen 1 — 词汇卡片（Vocab Cards）⭐ 10 星
8 张词汇卡，每张：
- 大号符号/Emoji 演示（➕ ➖ = 🍎vs🍎）
- 英文单词大字
- 中文释义小字
- 点击触发 TTS 朗读
- 看完所有卡片 → 通关奖励 10 星

**词序**：plus → minus → equals → more → fewer → total → altogether → how many

### Screen 2 — 听词选符号（Listen & Choose）⭐ 15 星
- TTS 朗读一个词 → 4 个选项（符号/词卡混合）
- 10 轮，streak=3 通关
- 每答对 +1 星，错误不扣星但重置 streak

**选项池**：plus(➕) / minus(➖) / equals(=) / more(📈) / fewer(📉) / total(🔢) / altogether(✨) / how many(❓)

### Screen 3 — 句子跟读 + Whisper ⭐ 20 星
5 个随机算式句子，每次随机生成数字：
1. "**[a]** plus **[b]** equals **[a+b]**" （例：three plus two equals five）
2. "**[c]** minus **[d]** equals **[c-d]**" （例：six minus one equals five）
3. "How many apples are there **altogether**? **[e]**!" （配 emoji 图示）
4. "**[f]** is **more** than **[g]**"
5. "**[h]** is **fewer** than **[i]**"

每句流程（复用 Phrase Recording 模式）：
- 显示英文大字 + 数字展示（Emoji 点数或数字）
- 录音按钮 → Whisper 识别 → AI 评分 → 6 档反馈
- 自动播放 TTS + 录音回放
- 3 遍兜底机制

评分规则：≥0.55 → 2⭐，≥0.40 → 1⭐，每句最高 4 星，共 5 句 = 20 星上限

### Screen 4 — 生活场景 Q&A ⭐ 15 星
4 个 Emoji 图文小故事，数字全部随机，每故事选正确的英文句子（4 选 1）：

**场景模板**（数字 a/b/c 每次随机）：
1. **水果摊**：图示 a个🍎 + b个🍊，问 "Which sentence is correct?"  
   答：`[a] plus [b] equals [a+b]` vs 干扰项（错误数字/错误运算符）
2. **饼干罐**：图示 c个🍪，吃掉 d个，问同上  
   答：`[c] minus [d] equals [c-d]`
3. **气球对比**：e个🎈 vs f个🎈（e<f），问 "Who has more?"  
   答：`[name] has more balloons` / 错误选项
4. **星星总计**：g个🌟 + h个🌟，问  
   答：`[g+h] stars altogether`

每题答对 +3 星（最多答 2 次，错了高亮正确项），共 4 题 = 12 星 + 通关奖励 3 星 = 15 星

### Screen 5 — 填词游戏 ⭐ 10 星
随机数字填入句子模板，词格空白由学生选词：
- "Four ___ two equals two." → 选 **minus** / plus / equals
- "How many stars are there ___?" → 选 **altogether** / minus / more
- "Three ___ one equals four." → 选 **plus** / minus / fewer
- "Six is ___ than three." → 选 **more** / plus / equals
- "Two is ___ than five." → 选 **fewer** / total / equals

10 题（含随机数字变体），每题 +1 星 = 10 星

### Screen 6 — 拼写 Spelling Tiles ⭐ 15 星
按三阶段流程（学 → 测 → 重练）拼写 5 个词：
**plus / minus / equals / more / fewer**

- 每词拼对 → TTS 朗读 + 展示符号 + 显示例句
- 测试阶段：看符号/中文 → 拼词（4 选 1 字母砖）
- 满分 15 星

### Screen 7 — 综合测验 Final Quiz ⭐ 15 星
混合 8 道题（随机数字）：
- 2 道：听音选词（TTS 读完整句子 → 选用了哪个词）
- 2 道：看图选句（Emoji 场景 → 选正确英文句子）
- 2 道：填词（从句子空格选词）
- 2 道：判断对错（句子正确/错误）

每题答对 +2 星，共 8 题 = 16 星，溢出控制为 15 星上限

### Screen 8 — 庆典
Canvas confetti + 总星星数 / 100 展示

---

## 星星总计验证

| 屏 | 题型 | 满分 |
|---|---|---|
| 1 | Vocab Cards | 10 |
| 2 | Listen & Choose | 15 |
| 3 | Phrase Recording | 20 |
| 4 | Scenario Q&A | 15 |
| 5 | Fill in Blank | 10 |
| 6 | Spelling Tiles | 15 |
| 7 | Final Quiz | 15 |
| **合计** | | **100** ✅ |

---

## 随机数字生成规则

每次 `initScreen` 调用或页面加载时重新生成，存入模块级变量：

```js
// 生成满足约束的随机数对
function randPair(min=1, max=8) {
  const a = rand(min+1, max);       // a > b，保证减法不为负
  const b = rand(min, a-1);
  return [a, b];
}
function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
```

数字转英文用 `NUM_WORDS` 数组：`['zero','one','two',...,'ten']`

---

## 技术细节

- 文件：`lessons/math.html`（单 HTML，CSS/JS 内嵌）
- 主题色：`--green:#4CAF50; --orange:#FF9A3C; --teal:#00BCD4`（区别于 numbers.html）
- 复用 Phrase Recording 完整逻辑（含 Whisper、3 遍兜底、6 档评分）
- `goto(n)` 调试函数照常暴露
- `localStorage` key：`mathStars`（独立于其他课程）
- Whisper 加载脚本放 body 末尾（type="module"）
