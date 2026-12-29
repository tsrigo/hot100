---
name: hand-drawn-course-studio
description: 构建离线/GitHub Pages 单文件交互式题库或课程复习网站，并批量渲染配套 30fps 平板白板手绘讲解 MP4 视频（含代码行同步推演、个人真实做题记录提炼、神经语音术语防误读与缓存复用、1 秒画布几何防遮挡校验及 Pages + Releases 轻量部署）时使用。
---

# Hand-Drawn Course Studio — 交互式复习网站与 30fps 平板手绘视频工坊

把一组知识点或编程题（如算法百题、系统设计、数学推导）做成**零运行时依赖的单文件交互式复习站（`index.html`）+ 逐题配套的真实 30fps 平板白板手绘讲解视频（`videos/<id>.mp4`）**，同时支持本地双击离线复习与 GitHub Pages 在线流式访问。

## 一、五条前置硬性护栏（开工前必守）

1. **真视频而非网页伪动画**：讲解视频必须是编码落盘的真实 `1280×720 @ 30fps` H.264/AAC `.mp4`（由 `@napi-rs/canvas` 逐帧渲染 RGBA 管道直推 `ffmpeg`），绝不用浏览器 `speechSynthesis` 配机械 DOM 位移充当视频。
2. **先讲懂再复盘（Z-Flow 五幕认知序）**：复习者需要先把原理看透，再对照明细坑点。严禁在讲清算法前堆砌做题次数或空洞感慨（「N 战炼成」「反复打磨」「终极收敛」一律禁用）。固定五幕顺序：
   - **第一幕（左上 Q1）题意直觉与暴力瓶颈**：只画输入与目标，绝不剧透最优辅助结构；按真实瓶颈动态标注 `✕ TLE / ✕ 空间 / ✕ WA / ✕ RE / ✕ 次优`。
   - **第二幕（右上 Q2）核心推导与直观图解**：用专有推导图 + 3–4 行关键跃迁侧卡 + 1 条正向不变量横幅，把「为什么能降维/剪枝」一眼画清。
   - **第三幕（左下 Q3）实战推演与代码联动**：便利贴代码高亮当前行，左侧手绘板同步推进状态。
   - **第四幕（右下 Q4）易错边界与反例压测**：锁定第三幕同一份代码的**完全一致变量名与 1-based 行号**，左侧画最小触发反例，右侧并排展示 `✕ 常见误写` vs `✓ 正确写法`。
   - **第五幕（正中全景）全景记忆卡片**：`0.94` 暖纸遮罩淡去背景，放大核心公式并提前闭合红圈，待末字读完后再平滑拉远至 `0.415×` 四象限全景。
3. **单一非退化算例贯穿前四幕**：第一至三幕必须共用同一组非退化具体输入（避开 `[1,-1,1]`、`[1,2,3,4]` 等下标等于数值或错写碰巧算对的退化例）。
4. **反例必须经真实代码变异实跑验证**：第四幕展示的 `wrong.lines` 替换进真实 `q.code` 并在 `caseTitle` 输入上执行后，必须**真能产出画面宣称的错误返回值或异常**（严禁脑补未实际发生的错值或把死循环写成返回 `True`）。
5. **零密钥落盘与双模轻量分发**：TTS API Key 仅通过瞬时环境变量传入，绝不写入代码、HTML、JSON 或提交历史；单文件 `index.html` 本地优先读 `videos/<id>.mp4`，在 `*.github.io`（或本地缺 MP4 时）自动指向 GitHub Releases，突破 GitHub Pages 1 GB 站点限制。

---

## 二、端到端六步构建流程

### Step 1：双层课程数据建模与力扣真实做题记录提取
将静态数据拆为两层并由加载器按 `id` 合并，避免多人/多 Agent 并行深化时互相覆盖：
- **标准精讲层（`lessons/b01..bNN.mjs`）**：题意、非退化输入输出、最优参考代码 `code`、5–8 步可视化状态 `steps`（每步含 `title`、`text`、`line` 行号区间、`views` 结构视图）、思维演进 `deep.evolution`、不变量证明、多解法对比与必测边界。
- **个人档案与导演脚本层（`lessons/p01..pNN.mjs`）**：
  - **两阶段浏览器控制台提取力扣历史记录**（避开已封禁 403 的旧 REST 接口与 `submissionDetail` 约 60 次/窗口的「HTTP 200 静默返回 `null`」限流）：第一阶段用 GraphQL `submissionList` 20 秒扫完题单全量提交统计并按代表性规则（最新/跨语言 AC + 各错误类型代表作）筛出高价值 ID；第二阶段以 `1.15s`/次温和限速、`null` 感知阶梯退避与 `localStorage` 断点续传拉取 `submissionDetail` 完整源码与报错用例，零 Cookie 外泄。完整 GraphQL 查询、限流退避代码与真实性提炼铁律见 [references/leetcode-history-extraction.md](./references/leetcode-history-extraction.md)。
  - 每题独立维护结构化 `filmScript`（`act1`、`act2`、`act3Intro`、`act4`、`act5`）。

### Step 2：单张连续白板与 12 类防越界手绘原语
整部短片绘制在同一张 `2700×1600` 暖米色纹理画布上，靠 30fps 三次缓动镜头（`sampleCamera`）在四个象限与中心卡片之间推拉平移，并用视锥裁剪（`inView`）跳过画面外象限。
- **手绘质感四要素**：确定性哈希微抖折线（`handLine` / `handRect` / `handCircle`，结果缓存防重复细分）、错位半透明马克笔水彩底（`markerWash` / `circleWash`）、不透明纸底挖空防穿字（`paperCircleKnockout` 与文本气泡 `pillText`）、Apple Pencil 笔尖实时追踪（`activeTip`）。
- **严格绘制层序**：凡使用不透明纸色挖空（柱体、圆节点），背景水彩必须在挖空前画，而跨越图形的文字标签与虚线框必须在所有挖空**之后**最后绘制。
- 12 类声明式原语的完整字段契约与坐标规范见 [references/zflow-visual-primitives.md](./references/zflow-visual-primitives.md)。

### Step 3：神经语音防误读、句子级缓存与 `-14 LUFS` 自动闪避混音
- **句子级 SHA-256 音频缓存**：以 `(model, voice, speed, instructions, normalizedText)` 的哈希命名 `.work/neural-voice/<hash>.wav`。微调某句台词或改画面排版时，未改句 100% 命中本地缓存（**重渲边际 TTS 成本趋近 $0**）；无 API Key 时自动回退免费 `edge-tts`。
- **专业术语与符号清洗（`cleanSpoken`）**：送入 TTS 前按严格先后顺序清洗计算机复合词与数学符号（如防「前缀和」被拆成连词、防 `0-1 背包` 读成 `0 减 1 背包`、防链表 `1→2→3` 与哈希 `记 7→1` 混读）。
- **呼吸保留裁切与立体声混音**：仅裁切句首句尾静音并保留 `40ms / 70ms` 自然气口（严禁裁切句中停顿），配合程序化生成的毛毡钢琴环境配乐、语音出现时自动压低配乐（Ducking）、落笔/高亮/划圈音效与 FFmpeg `loudnorm=I=-14` 响度标准化。
- 完整语音清洗规则序与混音管线见 [references/tts-and-audio-mixing.md](./references/tts-and-audio-mixing.md)。

### Step 4：`<1s` 画布几何门禁 + 代码实跑审计 + 多模型交叉打磨
渲染全量 MP4（耗时十余分钟）之前，先用毫秒级离线校验器拦截 95% 缺陷：
1. **1 秒画布几何与教学校验（`verify-visuals.mjs --strict`）**：Hook Canvas 2D `fillText`、`fillRect` 与 `arc+fill`，对每题抽样 6 个关键帧，硬查**文本越界、两两文本重叠、字号过小、横向挤压（`<78%`）、不透明纸底遮挡已有文字、Act 3↔Act 4 变量名不一致、Python 缩进错误与禁用空洞话术**。
2. **反例代码变异实跑**：把每题第四幕的 `wrong.lines` 代入参考代码执行反例输入，核对真实输出与 `failMsg` 完全一致。
3. **成片抽帧与原声抽听**：从真实编码后的 `.mp4` 用 `ffmpeg` 抽关键帧与 `.wav` 原声做跨模型视觉/听感复核。

### Step 5：单文件打包与全栈自动化回归
用 `esbuild` 将全部题单数据、交互画板、双代码切换器、视频章节联动播放器、本地收藏/笔记存储及图标许可内联打包进单个 `index.html`（约 2 MB），依次运行内容/Python 实测、交互画布过渡帧检查、FFmpeg 全帧解码 + 最弱章节 RMS 音量检查与 Playwright 无头 Chrome E2E 回归。

### Step 6：GitHub Pages + GitHub Releases 混合部署
- Git 仓库仅提交源码、`index.html`、`videos/*.webp`（封面，数 MB）与 `videos/*.json`（时长与章节清单，数十 KB），`.gitignore` 忽略 `videos/*.mp4` 与 `.work/`，使仓库保持在 **15 MB 以内**。
- 全部 `.mp4` 批量上传至同仓库的 **GitHub Release**（单文件上限 2 GB，原生支持 HTTP 302 跳转与 `Range` 拖动寻址），前端按域名自动切换本地/远端地址并附带一键离线回退。
- 完整七层质量门禁与部署命令清单见 [references/quality-gates-and-pages-deploy.md](./references/quality-gates-and-pages-deploy.md)。
