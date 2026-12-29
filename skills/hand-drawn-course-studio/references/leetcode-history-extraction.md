# 力扣（LeetCode / leetcode.cn）个人历史做题记录提取与复盘提炼指南

将用户真实的力扣过往提交（通过源码、耗时击败率、手写注释、历史 WA/TLE/RE/CE 报错用例与修补过程）安全、完整地导出为本地 JSON，并提炼进每道题的双代码对比与踩坑复盘区。

---

## 1. 三个实测必踩的接口陷阱（避坑先行）

1. **旧版 REST 列表接口已封禁（HTTP 403）**：
   - 早期教程常用的 `GET https://leetcode.cn/api/submissions/<slug>/?offset=0&limit=20` 在力扣中国站会直接返回 **`403 Forbidden`**。
   - **正解**：统一走 `POST https://leetcode.cn/graphql/`（携带浏览器同源 `credentials: 'include'` 与从 `document.cookie` 读取的 `x-csrftoken` 请求头）。
2. **`submissionDetail` 存在「HTTP 200 静默返回 `null`」的滑动窗口限流**：
   - 拉取题目提交列表的 `submissionList` 配额宽松（间隔 `140ms` 即可在 20 秒内扫完 100 题全部提交元数据）。
   - 但拉取单次提交完整源码与报错详情的 **`submissionDetail` 有严格窗口配额（约 60 次/窗口）**。触发限流时服务端往往**不返回 HTTP 429，而是返回 HTTP 200 且 `data.submissionDetail === null`**！
   - 若直接按 `140ms` 紧循环连抓几百条详情，前 ~55 条有代码、后面 90+ 题会静默全空。
3. **禁止导出或落盘用户 Cookie / Session Token**：
   - 绝不让用户复制 `LEETCODE_SESSION` 到本地脚本。所有请求脚本均设计为**在用户本人已登录的浏览器 DevTools Console 中粘贴运行**，原地筛选出纯做题数据后通过 `Blob` 自动触发浏览器下载 `.json`。

---

## 2. 两阶段零丢包浏览器控制台提取法

### 第一阶段：20 秒扫完题单全量提交列表 + 智能筛选代表性提交 ID

先用 `submissionList` 把目标题单（如 Hot 100 的 100 个 `titleSlug`）的所有历史提交元数据一次拉齐，算出每题真实的 `total / accepted / failed` 统计与各错误类型分布，同时用**代表性采样（`pickDetailIds`）**把 600+ 条原始提交收敛到约 180–220 条高价值 ID，避免无效刷爆限流：

- **必选 AC**：最新一次 AC + 最早一次 AC + 每种不同编程语言（如 C++ / Python3 / Go / Java）的最新 AC。
- **必选踩坑**：按错误类型去重优先保留（`Wrong Answer`、`Time Limit Exceeded`、`Runtime Error`、`Compile Error` 各取最近代表作），每题总详情数封顶 4–8 条。

```javascript
// 第一阶段核心 GraphQL 查询（在已登录的 https://leetcode.cn/ 控制台运行）
const csrf = (document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/) || [])[1] || '';

const Q_LIST = `
  query submissionList($offset: Int!, $limit: Int!, $lastKey: String, $questionSlug: String!) {
    submissionList(offset: $offset, limit: $limit, lastKey: $lastKey, questionSlug: $questionSlug) {
      lastKey
      hasNext
      submissions {
        id status statusDisplay lang runtime memory timestamp url
        submissionComment { comment flagType }
      }
    }
  }`;
```

> 英文国际站 `leetcode.com` 同理可用同源 `/graphql/`，但 `outputDetail` 内联片段字段略有差异（国际站报错字段直接在 `submissionDetails` 顶层如 `runtimeError`、`compileError`、`lastTestcase`、`codeOutput`、`expectedOutput`），迁移国际站时先对单条 ID 打印 schema 核对字段名。

### 第二阶段：`1.15s` 温和限速 + `null` 感知退避 + `localStorage` 断点续传抓源码详情

拿到筛选后的高价值 `submissionId` 队列（先排全部题目的最新 AC 保证 100% 题目先拿到通过源码，再排各题典型失败提交）后，粘贴第二阶段脚本拉取 `submissionDetail`：

```javascript
const Q_DETAIL = `
  query submissionDetail($submissionId: ID!) {
    submissionDetail(submissionId: $submissionId) {
      id code timestamp statusDisplay runtime memory lang langVerboseName
      passedTestCaseCnt totalTestCaseCnt runtimePercentile memoryPercentile
      submissionComment { comment flagType }
      ... on GeneralSubmissionNode {
        outputDetail {
          codeOutput expectedOutput input compileError runtimeError lastTestcase
        }
      }
    }
  }`;
```

**第二阶段稳定跑通的四条工程机制**（参考仓库 `scripts/export-leetcode-cn-details.js`）：
1. **固定步进间隔 `1,150ms`**：200 条详情约 3.8 分钟平稳跑完，刚好卡在滑动窗口安全线内。
2. **把 `HTTP 200 + null` 当作限流退避**：不仅在 `res.status === 429 || res.status >= 500` 时退避，当 `!(det && det.code)` 时同样按 `[30s, 60s, 90s, 120s]` 阶梯等待后自动重试，彻底解决静默丢源码问题。
3. **每 5 条自动写 `localStorage` 检查点**：键名如 `course_details_checkpoint_v1`。即使中途刷新页面或网络断开，再次粘贴同一脚本会自动过滤 `!saved[item.sid]` 从断点接着抓。
4. **挂载手动兜底下载函数**：在 `window` 上暴露 `downloadDetails()`，任何时刻在控制台敲一行即可把已抓到的部分立即导出为 JSON 文件。

---

## 3. 从原始提交 JSON 到个人复盘层的结构化提炼规则

拿到合并后的提交 JSON 后，可按 10 题一批分派并行子 Agent 生成 `lessons/p01..pNN.mjs` 的 `personal` 字段，但必须严守以下**四条真实性铁律**：

1. **零伪造铁律（严禁脑补代码或错题）**：
   - `acSolutions[].code` 必须与导出 JSON 中的用户原版代码**逐字符一致**（保留用户当年真实的缩进、变量命名、甚至忘删的调试注释）。
   - 若某道题在导出记录中确实只有列表计数而无源码（或历史上 0 次失败一次通过），必须如实保留 `acSolutions: []` 或 `failed: 0`（一次通过题改做「首遍 AC 亮点与面试边界追问」），绝不编造假报错用例。
2. **优先挖掘用户亲手写的原版注释（`hasOwnComment` & `intuitionCue`）**：
   - 扫描用户 AC 源码中的 `// ...` 或 `# ...` 注释以及力扣提交备注 `submissionComment.comment`。用户自己当年写下的口诀（例如「左闭右开」「初始化不能用可变列表做默认参数」）是最能唤醒肌肉记忆的复习锚点，直接提炼进 `intuitionCue`。
3. **失败提交要做「最小触发用例 + 根因对比」而非流水账**：
   - 结合 `passedTestCaseCnt / totalTestCaseCnt`、`outputDetail.lastTestcase`、`codeOutput` vs `expectedOutput` 以及该次失败代码与最终 AC 代码的逐行 diff，提炼出：
     - `whatWentWrong`：具体哪一行、漏了什么条件、在什么结构下触发了越界/死循环/漏解；
     - `howFixed`：最终 AC 代码是怎么改哪几行修好的；
     - `snippet`：保留 2–4 行最核心的真实错误代码片段。
4. **双代码对照（`comparison`：我的写法 vs 简洁最优解）**：
   - 诚实对比用户 AC 解法（如早期 C++ 手写辅助类/定长数组/两遍扫描）与站内简洁 Python 参考解在时空复杂度、可读性与语言特性上的优劣，给出面试白板实战建议（`recommendation`），并配合校验脚本 `tests/verify-personal.mjs` 逐题核对统计数字与源码完整性。
