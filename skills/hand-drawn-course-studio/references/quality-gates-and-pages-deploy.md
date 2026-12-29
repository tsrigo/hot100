# 七层自动化质量门禁与 GitHub Pages + Releases 部署手册

## 1. 七层自动化质量门禁（交付前必须全部 Exit 0）

| 层级 | 命令 / 机制 | 拦截的核心问题 |
| --- | --- | --- |
| **L1 个人档案与脚本契约** | `node tests/verify-personal.mjs lessons/pXX.mjs` | 确保历史 AC 代码与踩坑记录未被意外篡改，单句口播严格落在 `8..82` 字区间 |
| **L2 `<1s` 画布几何与教学校验** | `node tests/verify-visuals.mjs --strict` | 1 秒内跑完 100 题 × 6 关键帧真实 Canvas 测量：拦截文字越界、文字重叠、横向挤压 `<78%`、字号过小、**不透明纸底遮挡已有文字**、Act 4 正解变量未出现在 `q.code`、Python 缩进漏写、Act 1=Act 2 敷衍复用及禁用空洞话术 |
| **L3 内容完整性与 Python 实测** | `node tests/check.mjs --deep` | 校验题单字段、步骤行号合法性、视频源码指纹 `studioStamp`、章节标题序列，并用 Python 实跑全部参考解与边界用例 |
| **L4 第四幕错码变异实跑审计** | 将 `act4.visual.wrong.lines` 代入 `q.code` 实跑 `caseTitle` | 拦截「错码其实仍返回正确答案」「实际报错/返回值与 `failMsg` 不符」「死循环被误写成返回错布尔值」等事实硬伤 |
| **L5 交互画布全过渡帧测试** | `npm run test:visuals` | 逐帧检验网页交互演示区全部步骤与指针跳转（26,000+ 帧）无遮挡越界 |
| **L6 FFmpeg 100% 逐帧解码与响度** | `npm run test:media` | 调用 FFmpeg 完整解码每部 `.mp4`，核验帧率恒为 `30fps`、时长与 `.json` 误差 `< 0.12s`、无损坏帧、最弱章节均方根音量达标 |
| **L7 无头浏览器全站 E2E + 脱敏扫描** | `node tests/site.mjs` + `grep` 密钥/隐私词扫描 | 在全新 Chrome 上下文中实测演示步进、视频播放与章节定位、倍速/静音、双标签页进度同步、搜索筛选、AC 代码切换；确认零 API Key 与内部路径泄漏 |

---

## 2. GitHub Pages + GitHub Releases 混合部署配方

当课程包含百部高清视频（合计 1 GB+）时，GitHub Pages 的 **1 GB 站点体积上限** 与 **Git LFS 不返回原始视频流** 会阻止全量直推。采用「**轻量代码仓上 Pages + 视频资产上 Releases**」可彻底破局：

### 第一步：前端双模地址与自动回退（`src/main.mjs`）
- 定义 `RELEASE_VIDEO_BASE = 'https://github.com/<owner>/<repo>/releases/download/videos-v1/'`。
- 若 `location.hostname` 匹配 `*.github.io`，`<video src>` 与下载按钮直接指向 `RELEASE_VIDEO_BASE + id + '.mp4'`（零 404 请求）。
- 若在本地 `file://` 或 `127.0.0.1` 打开，优先加载同级 `videos/<id>.mp4`（100% 离线可用）；同时监听 `<video>` 的 `error` 事件，若本地未放 MP4（例如仅克隆了轻量源码仓），自动无缝切换至 `RELEASE_VIDEO_BASE + id + '.mp4'`。

### 第二步：仓库瘦身与构建兼容（`< 15 MB`）
- `.gitignore` 忽略 `videos/*.mp4`、`.work/`、`node_modules/` 与离线大压缩包，**保留 `index.html`、`videos/*.webp`（封面）与 `videos/*.json`（时长章节清单）入库**，并放置空文件 `.nojekyll`。
- 构建脚本检测本地是否存在 `.mp4`：本地有 MP4 时严格要求 100 部齐全；轻量克隆仓（0 个本地 MP4）时凭入库的 `.json` 与 `.webp` 即可重新打包 `index.html`。

### 第三步：提交身份脱敏、Release 批量传视频与开启 Pages
```bash
# 1. 初始化仓库并强制使用个人 GitHub noreply 邮箱（严防全局公司邮箱混入提交历史！）
git init -b main
git config user.name "<github-login>"
git config user.email "<github-id>+<github-login>@users.noreply.github.com"

# 2. 创建公开仓库并推送轻量站点（约 12 MB）
gh repo create <owner>/<repo> --public --description "Interactive algorithm review studio with 100 30fps hand-drawn whiteboard videos"
git remote add origin https://github.com/<owner>/<repo>.git
git add .
git commit -m "feat: interactive review site, 30fps whiteboard studio engine, and companion skill"
git push -u origin main

# 3. 创建 Release 并批量上传全部 100 部 MP4（gh 自动设置 Content-Type: video/mp4，支持浏览器 302 Range 寻址）
gh release create videos-v1 --title "Studio Whiteboard Videos v1" --notes "100 30fps hand-drawn explainer MP4 videos"
gh release upload videos-v1 videos/*.mp4 --clobber

# 4. 开启 GitHub Pages（main 分支根目录直出）
gh api -X POST repos/<owner>/<repo>/pages -f build_type=legacy -f 'source[branch]=main' -f 'source[path]=/'
```

### 第四步：线上真机无头浏览器验收
Pages 构建生效后，用 Playwright 无头 Chrome 直接打开 `https://<owner>.github.io/<repo>/`，切到「视频讲解」并点击中后段章节，断言 `video.readyState >= 2 && video.videoWidth === 1280 && video.currentTime > 10`，确认跨源 302 流式播放与拖动进度条完全顺畅。
