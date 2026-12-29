# AlgoStep · LeetCode 热题 100（深度个人复盘版）

[在线体验（GitHub Pages）](https://tsrigo.github.io/hot100/) · [本地首页](./index.html) · [配套制作 Skill](./skills/hand-drawn-course-studio/SKILL.md) · [力扣官方题单](https://leetcode.cn/studyplan/top-100-liked/)

在线访问直接打开 `https://tsrigo.github.io/hot100/`（网页托管于 GitHub Pages，100 部 30fps 手绘视频由本仓库 GitHub Releases 流式承载）；离线使用时将 `index.html` 与包含 MP4 的 `videos/` 目录放在一起，用 Chrome、Edge 或 Safari 直接打开 `index.html` 即可（仅克隆轻量源码仓而未下载 MP4 时，本地打开也会自动回退流式播放远端视频）。

## 怎么复习

1. **目录与错题筛选**：选择左侧 17 个专题，或按 `/` 搜索题号、题名、算法及踩坑关键词；筛选栏新增「**曾踩过坑**」，可一键聚焦 69 道历史上曾有未通过提交的重点题，目录旁标注踩坑次数。「随机一题」优先抽未掌握的题。
2. **逐步演示 + 双代码对比**：左侧「逐步演示」共 **578 步**（963 张交互图示），用左右方向键前进、后退或直接点进度点；右侧代码卡支持在「**简洁最优解（Python 3）**」与「**我的 AC 代码**（原汁原味保留你在力扣的 C++ / Python3 / C 通过源码、耗时与内存）」之间一键切换。
3. **平板手绘 30fps 五幕讲解视频**：「视频讲解」为每道题配备独立的 **1280 × 720、30 fps** Z-Flow 五幕手绘短片（题意直觉与暴力瓶颈 → 核心推导与直观图解 → 实战推演与代码联动 → 易错边界与反例压测 → 全景记忆卡片），采用 OpenAI `gpt-4o-mini-tts`（`cedar` 音色，未配置密钥时自动回退 `edge-tts`）+ 4 调性原声配乐与自动闪避 + 笔触/水流/划叉/红圈音效 + `-14 LUFS` 立体声混音，支持章节跳转、代码行联动、倍速、全屏与下载。
4. **下方深度解析与个人复盘区**：每题下方完整提供「我的力扣做题档案与踩坑逐行 diff 复盘（含原版注释/直觉口诀）」「四段思维演进与不变量证明」「多解法横向对比表」「必测边界清单、面试追问与站内关联题直达」。
5. **本地学习记录**：点星号收藏、点「标记掌握」更新进度、按 `N` 记笔记（Ctrl/Cmd + Enter 保存）。记录保存在当前浏览器本地存储。

| 快捷键 | 功能 |
| --- | --- |
| ← / → | 上一步 / 下一步 |
| Shift + ← / → | 在当前筛选结果中切题 |
| R | 回到第一步 |
| V | 切换演示和视频 |
| F / Esc | 放大 / 退出放大 |
| N | 编辑笔记 |
| / | 搜索 |
| ? | 快捷键列表 |

## 内容与实现

- **17 个专题，共 100 题**（20 简单 / 68 中等 / 12 困难），模块化拆分在 `lessons/b01.mjs`–`b10.mjs`（算法深度层与 578 步图示）与 `lessons/p01.mjs`–`p10.mjs`（基于力扣中国真实 649 条提交提炼的 106 份原版 AC 源码、124 条踩坑逐行复盘、31 题一次通过复盘与 100 份 Z-Flow 五幕导演脚本）。
- **平板手绘短片引擎**（`scripts/studio/`）：借鉴 [lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar) 的白板/平板手绘工艺，内置 12 类声明式防越界视觉原语，整片画在一张连续的 2700 × 1600 暖米色纹理白板纸上，30 fps 连续 Z 字镜头推拉平移、Apple Pencil 跟笔绘制、错位水彩填色、便利贴代码同步高亮、结尾全景拉远加核心公式红圈。
- **配套开源 Agent Skill**（[`skills/hand-drawn-course-studio/`](./skills/hand-drawn-course-studio/SKILL.md)）：完整提炼了这套交互式题库网站与 30fps 手绘讲解视频的制作方法论（力扣个人提交历史两阶段防限流提取、Z-Flow 五幕认知结构、12 类防越界原语、神经语音防误读与句子级缓存、1 秒画布几何门禁 + 错码变异实跑审计、Pages + Releases 混合部署），可直接复制到 `~/.agents/skills/` 或 `~/.claude/skills/` 复用于任意课程或题单。
- 图标使用 [Lucide](https://lucide.dev/)，许可文本已嵌入首页。

## 维护与验证

如需本机网址预览，在当前目录运行 `npm start`，访问 [http://127.0.0.1:4173/](http://127.0.0.1:4173/)（只监听本机）。

```bash
npm ci
JOBS=5 npm run films               # 增量或全量渲染 30fps 平板手绘影片
npm run build                      # 打包单文件离线 index.html
node tests/verify-visuals.mjs --strict  # 校验 100 题画布防遮挡、防越界与变量名锁定
node tests/check.mjs --deep        # 校验 100 题内容、个人档案、视频版本与 Python 实测
npm run test:visuals               # 校验交互画布 26,176 帧防遮挡与防越界
npm run test:media                 # FFmpeg 逐帧解码校验全部 100 部影片与章节音量
node tests/site.mjs                # Chrome 无头浏览器全站回归测试
```
