# Schoolbag 课程设计规格

**日期：** 2026-06-29  
**目标用户：** 郑志兴（兴兴，6 岁）  
**文件路径：** `lessons/schoolbag.html`  
**参考实现：** `lessons/classroom.html`

---

## 概述

书包/文具主题英语课，12 个单词，5 句跟读，配合整理书包游戏。单文件 HTML，内嵌 CSS/JS，iPad 离线可用。

---

## 词汇数据

| 英文 | Emoji | 中文 |
|------|-------|------|
| ruler | 📏 | 尺子 |
| book | 📖 | 书 |
| pencil | ✏️ | 铅笔 |
| crayon | 🖍️ | 蜡笔 |
| pen | 🖊️ | 钢笔 |
| scissors | ✂️ | 剪刀 |
| eraser | 🩹 | 橡皮擦 |
| schoolbag | 🎒 | 书包 |
| pencilcase | 🗃️ | 铅笔盒 |
| sharpener | ⚙️ | 卷笔刀 |
| glue | 🫙 | 胶水 |
| notebook | 📓 | 笔记本 |

---

## 跟读句子（5 句）

1. "This is my schoolbag." — 这是我的书包。（介绍）
2. "I have a pencil." — 我有一支铅笔。（我有…）
3. "Where is my ruler?" — 我的尺子在哪里？（问位置）
4. "Can I borrow your eraser?" — 我可以借你的橡皮擦吗？（借东西）
5. "Put the book in your bag." — 把书放进书包里。（指令句）

---

## 屏幕结构（TOTAL_SCREENS = 7，屏幕索引 0–7）

### Screen 0：欢迎
- 标题：🎒 兴兴的书包英语课！
- 副标题：My Schoolbag
- 模块列表：12 个文具单词 / 听音选图游戏 / 整理书包游戏 / 5 句跟读 / 拼写练习
- 按钮：🚀 开始学习！

### Screen 1：词汇卡片
- 12 个词逐卡展示（复用 classroom.html vocabCard 模式）
- 点击 emoji/单词触发 TTS
- 看完 12 张 +3⭐

### Screen 2：游戏一——听音选图
- 4 格 emoji 选项，TTS 播单词，点击正确项
- 连续答对 3 次过关（streak 机制）
- 答错 2 次高亮正确答案
- 过关 +3⭐

### Screen 3：游戏二——整理书包
- 标题：🎒 整理书包游戏
- 3×4 网格显示全部 12 个文具 emoji（同 classroom Touch-It 模式）
- 指令：TTS 说 "Put the [word] in your bag!" + 屏幕显示大字提示
- 共 12 题，答对继续，答错抖动不扣分
- 全部完成 +3⭐

### Screen 4：句子跟读
- 5 句逐句展示，复用 classroom.html 句子跟读 + Whisper 评分模式
- 中文翻译默认隐藏，点击「查看中文」显示
- TTS 正常/慢速两档
- Whisper 6 档评分（同现有规格）
- 全部完成 +2⭐

### Screen 5：游戏三——拼写练习
- 4 个词：book / pen / glue / ruler（按长度从易到难）
- 两阶段：learn（参照拼写） → test（选词测试）
- 复用 classroom.html spelling 模式

| 词 | 测试选项 |
|----|---------|
| book | book / look / cook / took |
| pen | pen / hen / ten / den |
| glue | glue / blue / clue / true |
| ruler | ruler / color / super / water |

### Screen 6：综合测验
- 题库：16 题，随机抽 10 题
- 题型分布：
  - img→word（看图选词）× 5
  - word→img（词选图）× 4
  - fill（填空句子）× 4
  - listen（听音选图）× 3
- 每题答对 +2⭐，答错可重试（最多 2 次）

### Screen 7：庆典
- Canvas confetti 彩带
- 显示总星星数
- 今日学习词汇回顾
- 按钮：再玩一次 🔄

---

## 配色方案

主色：橙绿（区分 classroom 蓝绿）

```css
--orange: #FF9A3C;
--green:  #6BCB77;
--yellow: #FFD93D;
--purple: #845EC2;
--blue:   #4D96FF;
--pink:   #FF6B9D;
```

进度条：橙 → 绿渐变（`linear-gradient(90deg, var(--orange), var(--green))`）

---

## 技术约束

- 单 HTML 文件，所有 CSS/JS 内嵌
- TTS 用 `speechSynthesis`（rate=0.82, pitch=1.1, lang=en-US）
- Whisper via `@xenova/transformers@2`（jsDelivr），type="module" 异步加载
- localStorage key：`xx_sb_stars`（不与其他课程冲突）
- `window.goto(n)` 调试跳屏，屏幕名称对照表内嵌

---

## 星星总量估算

| 环节 | 星星 |
|------|------|
| 词汇卡片完成 | +3 |
| 听音选图过关 | +3 |
| 整理书包完成 | +3 |
| 句子跟读（每句 1-3⭐） | +5~15 |
| 综合测验（10 题 × 2⭐） | +20 |
| **最低总量** | **~34⭐** |
