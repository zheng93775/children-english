# Classroom Objects 英语课 — 设计规格

**日期**: 2026-06-29  
**目标用户**: 郑志兴（兴兴，约6岁，英语初学者）  
**文件**: `lessons/classroom.html`  
**参考模板**: `lessons/birthday.html`

---

## 学习目标

- 认识并发音 8 个教室物品单词
- 听到单词能指认对应图片
- 能跟读 4 句简单教室日常对话
- 能拼写 4 个短单词（door / sink / light / floor）

---

## 词汇数据

| 单词 | Emoji | 中文 |
|------|-------|------|
| computer | 💻 | 电脑 |
| door | 🚪 | 门 |
| window | 🪟 | 窗户 |
| light | 💡 | 灯 |
| whiteboard | 📋 | 白板 |
| sink | 🫧 | 洗手池 |
| ceiling | 🔝 | 天花板 |
| floor | 🟫 | 地板 |

---

## 对话句子（Screen 4 跟读）

1. `What is this? → This is a computer.` 💻
2. `Please open the door. → OK, I open the door!` 🚪
3. `Turn on the light, please. → The light is on!` 💡
4. `Where is the window? → The window is there!` 🪟

---

## 屏幕结构（共 8 屏，Screen 0–7）

### Screen 0: 欢迎
- 浮动 emoji：💻🚪🪟💡
- 标题："兴兴的教室英语课"
- 课程模块预览列表
- "开始学习！" 按钮

### Screen 1: 词汇卡片
- 复用 birthday.html 的 `vcrd` 组件
- 8 张卡片逐一翻阅，点击 emoji/单词触发 TTS
- 看完全部 +3⭐

### Screen 2: 听音选图
- 复用 G1（Listen & Choose），streak=3
- TTS 播放单词 → 4 选 1 emoji 点击
- 连续答对 3 次过关，+3⭐

### Screen 3: 教室寻宝（新题型）
- 2×4 网格展示全部 8 个物品（emoji + 中文）
- TTS 说 "Touch the [word]!"
- 点击对应格子：正确→绿色闪烁 +1⭐，错误→抖动
- 随机出 8 道题（每题不重复），答完过关 +2⭐
- 复用 `.mo-grid` 样式，新增 `.cl-cell` 类

### Screen 4: 对话跟读
- 复用 birthday.html Phrases + Mic 模块（initPhrases / toggleRecording）
- 4 句对话，每句含：英文大字 + 可点击看中文翻译 + TTS 正常/慢速 + 麦克风录音 + Whisper 评分
- 吉祥物图标：🏫

### Screen 5: 拼写练习
- 复用 G3 Spelling（initG3）
- 词表：door / sink / light / floor（4 个，较短便于6岁儿童）
- 学习阶段（参照拼写）→ 测试阶段（选项 4 选 1）

### Screen 6: 综合测验
- 复用 FQ（Final Quiz）
- 题型混合：`listen`（听单词选 emoji）、`img-word`（选英文词）、`word-img`（选 emoji）、`fill`（填入对话空白）
- 约 10 题，随机抽取 8 题

### Screen 7: 庆典
- Canvas confetti + 总星星 + 今日所学复习卡
- 再玩一次按钮

---

## 技术约束（继承 AGENTS.md）

- 单 HTML 文件，CSS/JS 全部内嵌
- 不使用 Google 服务，TTS 仅 `speechSynthesis`
- 外部资源仅 jsDelivr（`@xenova/transformers@2`）
- 不使用外部图片，全部 emoji

## 配色

主色调沿用 birthday.html 变量，背景渐变改为蓝绿教室感：
```css
background: linear-gradient(135deg, #E8F5FF 0%, #E8FFE8 50%, #FFFFF0 100%);
```
按钮主色：`--blue: #4D96FF`（主操作）、`--green: #6BCB77`（确认）

---

## 调试

```js
goto(n)   // 跳转屏幕 0–7
goto()    // 打印屏幕名称列表
```
