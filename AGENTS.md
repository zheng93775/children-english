# 兴兴英语学习项目 — 开发规范

## 项目简介

为郑志兴（兴兴，2019-11-05 出生，现年约 6 岁）制作的自包含英语学习网页集。
每个 HTML 文件是一个独立主题，仿 Duolingo 风格，在 笔记本电脑或iPad 浏览器中离线运行。

## 目录结构

```
index.html         ← 课程导航首页
lessons/           ← 每个主题一个 HTML 文件
  birthday.html     ← 已完成：My Birthday（10 屏，约 1450 行）
  classroom.html    ← 已完成：My Classroom（8 屏，教室物品 8 个单词）
  schoolbag.html    ← 已完成：My Schoolbag（8 屏，文具 12 个单词）
  verbs.html        ← 已完成：My Actions（8 屏，动作动词 9 个单词 + 7 句短句）
  numbers.html      ← 已完成：Let's Count!（9 屏，0-100 数字 + 随机题库 + 数水果/数字填空新玩法）
  math.html         ← 已完成：Math Words（9 屏，8 个数学词汇 + 随机加减法对话）
  days.html         ← 已完成：Days of the Week（9 屏，10 个词：7星期+today/yesterday/tomorrow，3类对话）
  rooms.html        ← 已完成：Rooms in the School（9 屏，8 个房间词+活动词，句型 There is a.../I...in the...）
  school-actions.html ← 已完成：School Actions（9 屏，12 个动作词，Simon Says 新题型，100 星）
  positions.html      ← 已完成：Position Words（9 屏，10 个位置词，看图选词新题型，100 星）
  foods.html          ← 已完成：Healthy Foods（7 屏，10 个食物词，健康分类+Smoothie 句型，100 星）
  utensils.html       ← 已完成：Utensils We Use（7 屏，4 餐具+4 食物，配对游戏+句型 I need a ___ to eat ___，100 星）
scripts/
  deploy.mjs        ← CDN 部署脚本
package.json       ← 项目配置 + 七牛 CDN 配置
```

## 部署命令

```bash
pnpm run deploy     # 上传所有 HTML 到七牛 CDN + 刷新缓存
```

部署后首页地址: `https://jtest.jiguang.cn/english/index.html`

七牛配置位于 `package.json` → `qiniu` 字段，使用 dev 环境。

---

## 技术约束（必须遵守）

| 约束 | 原因 |
|------|------|
| **单 HTML 文件**，CSS/JS 全部内嵌 | 无服务器，iPad 直接打开即用 |
| **不依赖 Google 服务**（含 Web Speech API Recognition） | 中国大陆 GFW 封锁 |
| **外部 CDN 只用 jsDelivr** | jsDelivr 在大陆有节点，速度可接受 |
| **无付费 API** | 家庭使用，无后端 |
| **不使用外部图片** | 全部用 Emoji 代替，跨设备一致 |
| **页面不可滚动** | 每屏内容完整显示在一屏内，不允许出现左右/上下滚动条 |

### 允许使用的外部资源
- `speechSynthesis`（Web Speech API TTS）— **仅朗读**，大陆可用
- `@xenova/transformers@2`（via jsDelivr）— 浏览器内 Whisper 语音识别
- `localStorage` — 星星/进度持久化

---

## 界面设计规范

### 配色（Birthday 主题，新主题可自定义但保持高对比度）
```css
--pink:   #FF6B9D;
--yellow: #FFD93D;
--purple: #845EC2;
--green:  #6BCB77;
--blue:   #4D96FF;
```

### 布局
- 全屏 flex 居中，最大宽度 768px，竖屏优化
- 字体大小：正文 1.1–1.3rem，标题 1.6–2rem，emoji 图标 3–5rem
- 按钮最小点击区域：48px 高，圆角大（16–24px），明显阴影
- 顶部常驻：进度条 + 星星计数
- 底部吉祥物（🐣 学习中 → 🐔 完成后）

### 儿童 UX 原则
- 中文操作说明 + 英文学习内容
- 正向激励为主，错误提示温和（"快到了！"而非"答错了"）
- 星星奖励随时可见，有累积感
- 每屏完成有过渡反馈（`showFB` 弹幕 + 音效）

### 星星体系（Stars）
- **每个课程的满分固定为 100 颗星**，学完全部内容时展示获得星星数 / 100
- 星星按题型分布，大致原则：
  - **词汇/认知类**（Vocab Cards、Listen & Choose、游戏模式）：~10-20 星
  - **口语跟读类**（Phrase Recording）：~20-25 星，根据 AI 评分分级获得（≥0.55→2⭐, ≥0.40→1⭐, <0.40→0⭐）
  - **拼写类**（Spelling Tiles learn + test）：~20-25 星
  - **综合测验**（Final Quiz）：~10-15 星
- 每道题答对得 1-2 星，答错不得星但可重试
- 每个关卡通关后额外获得通关奖励（completion bonus）
- 新课设计时需预先计算各题型星星总和，确保满分 100，并在代码中注释验证

---

## 已实现的题型库

每种题型有对应的 `init*` 函数，新课可直接复用模式。

### 1. 词汇卡片（Vocab Cards）
- 逐卡展示：Emoji 大图 + 英文单词 + 中文释义
- 点击 Emoji / 单词触发 TTS 朗读
- 看完全部卡片奖励星星

### 2. 听音选图（Listen & Choose）
- TTS 播放单词 → 4 个 Emoji 选项点击
- 连续答对 N 次才算通关（streak 机制）
- 答错 2 次后高亮正确答案

### 3. 网格学习（Grid Learn）
- 3×4 或类似网格展示（如十二个月）
- 点击格子触发 TTS，特殊项高亮（如生日月）

### 4. 点击配对（Click Match）
- 左列 Emoji，右列打乱的单词
- 点击两端各一个，匹配则消除 + 动画
- 分轮进行（每轮 4 对）

### 5. 句子跟读 + 语音识别（Phrase Recording + Whisper）
- 逐句展示：英文大字，中文翻译**默认隐藏**，点击按钮才显示
- **录音按钮即时反馈**：点击后立刻显示加载动画（`⏳` + `pulse` 动画），不等待系统授权完成后再变化 UI
- **录音完成后自动播放流程**：
  1. 自动播放标准发音（TTS）
  2. 等 400ms 后自动播放我的录音
  3. AI 识别与播放**并行**执行
  4. 不允许手动点击"听我的录音"或"听标准发音"按钮（避免界面按钮过多导致混乱和滚动）
- **界面按钮限制**：`#ph-after` 区域最多显示 2 个按钮（"我读对了"/"我学会了" + "重来跟读"/"再试一次"）
- **3 遍兜底机制**：每句最多自动重录 2 次（共 3 遍），第 3 遍无论 AI 评分如何都显示"我学会了"，允许进入下一句
- Whisper-tiny.en 后台推理，与回放**并行**执行
- **6 档分级反馈**（score 0–1）：
  - ≥0.85 → 🏆🌟🌟🌟 完美 +3⭐ + confetti
  - ≥0.70 → 🌟🌟🌟 太棒了 +3⭐
  - ≥0.55 → 🌟🌟 很好 +2⭐
  - ≥0.40 → 🌟 读对了 +1⭐，显示"我读对了 →"
  - ≥0.20 → 💪 快到了，**自动重录**（不显示"我读对了"）
  - <0.20 → 🎧 先听清楚，**自动重录**
- Whisper 未就绪时降级为"✅ 对比完成"，显示"我读对了 →"不阻塞
- 状态变量 `phAttempts` 跟踪每句录音次数，切换句子时重置为 0

### 6. 拼写点击（Spelling Tiles）
- 展示 Emoji + 中文提示，打乱字母砖块
- 点击字母逐个填入拼写槽
- 错误字母抖动，拼对整词飞起 + TTS
- **三阶段流程**（不复用之前的逐词交替模式）：
  1. **拼写阶段**：按顺序拼写所有单词，每个单词拼对后进入下一个
  2. **测试阶段**：所有单词拼完后，进入易混词选择题（4选1，顺序随机）
  3. **重练阶段**：选择题中有答错的单词，回到拼写阶段只拼那些出错的词，然后重新测试
  4. 循环直到所有选择题都通过，关卡结束
- 状态变量：`g3LearnList`（待拼写索引列表）、`g3TestQueue`（测试顺序队列）、`g3TestIdx`（测试进度）、`g3WrongSet`（答错集合）

### 7. 选择题（Multiple Choice Quiz）
- 题目 + 4 个选项
- 正确绿色高亮 + 音效，错误抖动
- 支持倒计时模式（可选）

### 8. 综合测验（Final Quiz）
- 混合多种题型（听音选图、看图选词、填空）
- 每题答对 +2 星，支持重试（最多 2 次）

### 9. 庆典结束（Celebration）
- Canvas confetti 彩带
- 显示总星星数，可重置重玩

---

## Whisper 语音识别集成规范

```html
<!-- body 末尾，type="module" 异步不阻塞 -->
<script type="module">
import{pipeline}from'https://cdn.jsdelivr.net/npm/@xenova/transformers@2/dist/transformers.min.js';
pipeline('automatic-speech-recognition','Xenova/whisper-tiny.en')
  .then(p=>{window._whisperPipe=p;if(window._onWhisperReady)window._onWhisperReady();})
  .catch(()=>{window._whisperPipe=null;if(window._onWhisperReady)window._onWhisperReady();});
</script>
```

- `window._whisperPipe`：`undefined`=加载中，function=就绪，`null`=失败
- `window._onWhisperReady`：模型就绪后的回调，由页面逻辑设置
- 匹配算法：关键词集合重叠率（`phraseMatch`），阈值 ≥0.40
- 识别结果**必须输出控制台**：`[Whisper] expected/got/score`
- 超时保护：20 秒后返回 null，自动降级

---

## 调试工具

每个 HTML 文件在 `window` 上暴露：

```js
goto(n)    // 跳转到第 n 屏（0–9），不带参数打印屏幕列表
goto()     // 打印屏幕名称对照表
```

控制台关键日志：
- `[Whisper] expected/got/score` — 语音识别结果
- `#ph-ai-badge` — 模型加载状态（页面内可见）

---

## 新建课程 Checklist

1. 复制 `birthday.html` 作为模板，修改主题数据（VOCAB/PHRASES 等）
2. 更新顶部标题、进度条总数、`TOTAL_SCREENS` 常量
3. 按需选用上方题型，删除不用的 `init*` 函数
4. 测试跨屏 `cleanupTimers()` 是否清理所有定时器和媒体流
5. 更新 `index.html` 的课程列表，添加新课卡片
6. 在 `CLAUDE.md` 本文件的目录表中追加新课条目
7. `git add . && git commit`
8. `pnpm run deploy` 部署到 CDN
