// Batch 06 个人做题档案、踩坑复盘与 5 幕手绘讲解脚本 (#200, #994, #207, #208, #46, #78, #17, #39, #22, #79)
export default [
  {
    id: 200,
    pitfall: '入栈或入队前必须立刻标记访问，绝不能等到出栈才改状态；注意网格元素是字符 "1" 而非数字 1，用递归 DFS 配合独立 vis 时外层起点别漏先置 vis[i][j] = 1，大网格还需防递归爆栈。',
    videoOutro: '这题你用 C、C++ 到 Python3 连刷四次全一次过，非常稳！复盘只提一个小细节：外层调 dfs 前顺手先置 vis[i][j] 为 1，省去起点被邻居回头重访；大网格优先显式栈原地沉海。时空 O(mn)。',
    personal: {
      stats: {
        total: 4,
        accepted: 4,
        failed: 0,
        breakdown: {},
        langs: ['Python3', 'C++', 'C'],
        lastDate: '2025-09-02',
      },
      hasOwnComment: false,
      intuitionCue: '把网格当海面航拍图：每遇一块未插旗的陆地就岛屿加一，立刻派搜救船沿四邻把整座岛插满红旗，后续扫过绝不重复计数。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-09-02',
          runtime: '263 ms',
          memory: '20.3 MB',
          percentile: '击败 18% 时间',
          approach: '开辟等大 vis 矩阵保留原网格只读，双层扫描遇未访 "1" 即累加 ans，再用递归 dfs 配合 zip 四方向偏移标记整座连通岛屿。',
          code: "class Solution:\n    def numIslands(self, grid: List[List[str]]) -> int:\n        n, m = len(grid), len(grid[0])\n        vis = [[0 for _ in range(m)] for _ in range(n)]\n        ans = 0\n\n        def dfs(x, y):\n            for i, j in zip([-1, 0, 1, 0], [0, -1, 0, 1]):\n                nx, ny = x + i, y + j\n                if nx >= 0 and nx < n and ny >= 0 and ny < m and not vis[nx][ny] and grid[nx][ny] == '1':\n                    vis[nx][ny] = 1\n                    dfs(nx, ny)\n        \n        for i in range(n):\n            for j in range(m):\n                if not vis[i][j] and grid[i][j] == '1':\n                    ans += 1\n                    dfs(i, j)\n\n        return ans",
        },
      ],
      mistakes: [
        {
          onceAc: true,
          status: '一次通过',
          date: '2025-09-02',
          passed: '',
          testcase: '',
          whatWentWrong: '从 2022 年 C 语言到 2025 年 Python3 用时 4 分 44 秒四连 AC：你在 dfs 内先置 vis[nx][ny] = 1 再递归，严防死循环与重复扩展，且不篡改原网格 grid。',
          howFixed: '冷复习盯紧两处细节：外层调用 dfs(i, j) 前顺手补上 vis[i][j] = 1 避免起点被首邻回头重访一次；遇 300×300 蛇形全陆地改显式栈防 Python 爆栈。',
        },
      ],
      comparison: {
        myStyle: '独立 vis 数组保护原输入不被破坏，逻辑清晰直觉好，四方向用 zip 展开顺手，跨三门语言四次零失误。',
        optimalDiff: '最优解直接把访问过的陆地原地改 "0" 省掉 vis 矩阵，并用显式栈迭代 DFS 规避递归深度风险，同时省去 zip 构造开销运行更快。',
        recommendation: '面试若要求网格只读，沿用你的 vis 骨架并补上入口 vis[i][j] = 1；若允许原地改，切显式栈沉海更快更稳。',
      },
    },
    filmScript: {
      act1: {
        badge: '网格 DFS 淹没 · m, n ≤ 300',
        goal: '目标：统计四方向连通陆地 "1" 的独立岛屿块数',
        visual: {
          type: 'matrix-flow',
          grid: [
            ['1', '1', '0', '0'],
            ['1', '0', '0', '1'],
            ['0', '0', '1', '1'],
          ],
          tones: {
            '0,0': 'sage', '0,1': 'sage', '1,0': 'sage',
            '1,3': 'sky', '2,2': 'sky', '2,3': 'sky',
          },
          axes: { rows: ['r0', 'r1', 'r2'], cols: ['c0', 'c1', 'c2', 'c3'] },
        },
        bottleneck: [
          '仅看单格相邻难处理拐弯 L 形连通陆地',
          '反复全图扫合并超时，出栈才标记会重复入栈',
        ],
        brute: {
          title: '反复全图扫合并',
          hint: 'while changed: merge all 4-nbrs',
          cost: 'O((mn)²) 反复重扫超时',
          caption: '孤立看格 · 漏连又重复',
        },
        narration: [
          '第 200 题统计二维网格里四方向连通的陆地块数。如图左上角和右下角各有三格 "1" 拼成两座岛，答案是 2。',
          '如果只看单格相邻反复全图合并，拐弯陆地难处理还易超时；每座岛必须靠一次遍历整体消除。',
        ],
      },
      act2: {
        heading: '核心推导：遇 "1" 计数 + 入栈瞬间原地沉海',
        visual: {
          type: 'matrix-flow',
          grid: [
            ['1→0', '1→0', '0', '0'],
            ['1→0', '0', '0', '1'],
            ['0', '0', '1', '1'],
          ],
          tones: {
            '0,0': 'coral', '0,1': 'mustard', '1,0': 'mustard',
            '1,3': 'sky', '2,2': 'sky', '2,3': 'sky',
          },
          arrows: [
            { from: [0, 0], to: [0, 1], tone: 'coral' },
            { from: [0, 0], to: [1, 0], tone: 'coral' },
            { from: [1, 3], to: [2, 3], tone: 'sky' },
            { from: [2, 3], to: [2, 2], tone: 'sky' },
          ],
          axes: { rows: ['r0', 'r1', 'r2'], cols: ['c0', 'c1', 'c2', 'c3'] },
        },
        sideCard: {
          title: '沉海消岛三步法',
          rows: [
            { text: '① 遇 "1" 立刻 ans += 1', tone: 'sage' },
            { text: '② 入栈前原地改 "0"', tone: 'coral' },
            { text: '③ 显式栈扩四邻全沉海', tone: 'sky' },
            { text: '每格入栈至多 1 次', tone: 'mustard' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '不变量：扫到 (i, j) 若仍是 "1" 必为新岛；入栈瞬间改 "0" 整座岛一次清空',
        },
        narration: [
          '把岛屿总数转化为网格图的连通分量数：按行扫描时，前面碰过的整座岛都已经原地改成 "0" 沉海了。',
          '因此再撞见 "1" 必是新岛起点：立刻把 ans 加一，从它出发用显式栈沿四邻把整座岛沉成 "0"。',
          '关键在于压栈瞬间就改 "0"，保证每块陆地至多进栈一次，既不重算也不怕递归爆栈。',
        ],
      },
      act3Intro: '用同一张 3×4 网格，对照右侧显式栈代码逐步演示淹没。',
      act4: {
        heading: '边界压测：为什么不能等出栈再改 "0"？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：2×2 全陆地（出栈才改 "0"）',
          miniVisual: {
            type: 'matrix-flow',
            grid: [
              ['0', '1'],
              ['1', '1'],
            ],
            tones: {
              '0,0': 'sand', '0,1': 'sky', '1,0': 'coral', '1,1': 'sky',
            },
            arrows: [
              { from: [0, 0], to: [0, 1], tone: 'sky' },
              { from: [0, 1], to: [1, 1], tone: 'sky' },
              { from: [0, 0], to: [1, 0], tone: 'coral' },
              { from: [1, 1], to: [1, 0], tone: 'coral' },
            ],
          },
          failMsg: '(1,0) 被重复压栈；换 BFS 队列更会指数爆炸超时！',
          wrong: {
            tag: 'L13 出栈才改 "0"（重复压栈约 2 倍）',
            lines: [
              'x, y = stack.pop()',
              "grid[x][y] = '0'  # 邻居仍见 '1'",
              'stack.append((a, b))',
            ],
          },
          right: {
            tag: 'L16-17 正解（入栈瞬间立即改 "0"）',
            lines: [
              "if 0 <= a < m and 0 <= b < n and grid[a][b] == '1':",
              "    grid[a][b] = '0'",
              '    stack.append((a, b))',
            ],
            note: '网格存字符 "1" 非数字；只读网格改用 vis 矩阵',
          },
        },
        narration: [
          '代码走通了，但第 16 行最容易把改 "0" 拖到出栈之后。拿 2×2 全陆地压测：左下角会被压栈两次。',
          '用栈只是多压一倍；可要是换成队列写广搜，重复会成倍滚大，网格一大就超时。务必在 stack.append 前立刻置 "0"。',
        ],
      },
      act5: {
        badge: '识别信号：网格四连通块计数 · 迁移 #994',
        formula: '遇 "1" 计 +1  →  入栈即改 "0" 沉整岛',
        verdict: '时间 O(mn) · 空间 O(mn)',
        narration: [
          '看到二维网格求连通块个数，立刻想扫描配显式栈原地淹没，牢记入栈瞬间改 "0" 防重入。',
          '每格常数次访问，时间空间均为 O(mn)，网格搜索框架可顺手迁移到第 994 题。',
        ],
      },
    },
  },

  {
    id: 994,
    pitfall: '多源 BFS 务必用 while Q and fresh 控停表，否则空网格 [[0]] 返 ans - 1 会错出 -1；四邻判界别把列上界 ny < m 错写成 ny < n，非方阵会越界。',
    videoOutro: '你之前做这题踩过两个经典坑：空网格硬写 ans 减 1 错返负 1，还有列越界把 ny 小于 m 写成了 ny 小于 n。后来改成维护 fresh 并在 while 条件里判空，3 毫秒一把跑通。时间空间都是 O(mn)。',
    personal: {
      stats: {
        total: 11,
        accepted: 6,
        failed: 5,
        breakdown: { 'Runtime Error': 1, 'Wrong Answer': 4 },
        langs: ['Python3', 'C++'],
        lastDate: '2025-09-04',
      },
      hasOwnComment: false,
      intuitionCue: '把所有初始烂橘子当成同时点燃的火源，按分钟一圈圈向外烧；用 fresh 当剩余柴火计数器，柴火归零立刻停表，省去事后减一。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-09-04',
          runtime: '3 ms',
          memory: '17.4 MB',
          percentile: '击败 71% 时间',
          approach: '首遍扫描把所有初始烂橘子压入双端队列 Q 并累加 fresh；用 while Q and fresh 按 todo = len(Q) 逐层扩四邻，感染立刻改 2 扣减 fresh，结束按 fresh == 0 判返 ans 或 -1。',
          code: "class Solution:\n    def orangesRotting(self, grid: List[List[int]]) -> int:\n        Q = deque()\n        fresh = 0\n        n, m = len(grid), len(grid[0])\n        for i in range(n):\n            for j in range(m):\n                if grid[i][j] == 2:\n                    Q.append((i, j))\n                elif grid[i][j] == 1:\n                    fresh += 1\n        ans = 0\n        while Q and fresh:\n            todo = len(Q)\n            ans += 1\n            for _ in range(todo):\n                i, j = Q.popleft()\n                for dx, dy in zip([-1, 0, 1, 0], [0, 1, 0, -1]):\n                    nx, ny = i + dx, j + dy\n                    if nx >= 0 and nx < n and ny >= 0 and ny < m and grid[nx][ny] == 1:\n                        Q.append((nx, ny))\n                        fresh -= 1\n                        grid[nx][ny] = 2\n\n        return ans if fresh == 0 else -1",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2025-09-04',
          passed: '7 / 307',
          testcase: '输入: [[0]] | 输出: -1 | 预期: 0',
          whatWentWrong: '未统计 fresh，仅用 while Q 跑完后直接写 return ans - 1 抵消末层空转。遇 [[0]] 无烂橘子时 Q 为空、ans 保持 0，ans - 1 直接错返 -1（2024 年 C++ 也曾多次 WA）。',
          howFixed: '先改用 ans - 1 if ans > 0 else 0 过渡，随后在最终 AC 引入 fresh 计数器与 while Q and fresh，彻底消除末层空转与事后重扫。',
          snippet: 'while Q:\n    todo = len(Q)\n    ans += 1\n...\nreturn ans - 1',
        },
        {
          status: 'Runtime Error',
          date: '2025-09-04',
          passed: '9 / 307',
          testcase: '输入: [[1],[2]] | 预期: 1 | IndexError: list index out of range',
          whatWentWrong: '修完 [[0]] 边界后撞上 2×1 非方阵 [[1],[2]]，第 17 行把列上界 ny < m 笔误写成了 ny < n，当 j = 0 向右移到 ny = 1 时误过判界，访问 grid[nx][ny] 越界崩溃。',
          howFixed: '把 ny < n 改为 ny < m，并用 Python 链式判界 0 <= nx < n and 0 <= ny < m 核对行列配对（nx 配 n、ny 配 m）。',
          snippet: 'nx, ny = i + dx, j + dy\nif nx >= 0 and nx < n and ny >= 0 and ny < n and grid[nx][ny] == 1:\n    Q.append((nx, ny))',
        },
      ],
      comparison: {
        myStyle: '你最终重构出的 Python3 版本与标准最优多源 BFS 架构完全对齐：Q + fresh + todo 快照分层，3 毫秒击败 71%，干净利落。',
        optimalDiff: '思路与时空复杂度和最优解零差异，仅小写法可更精简：Python 支持链式判界 0 <= nx < n and 0 <= ny < m，比四段 and 更不易把 m 错敲成 n。',
        recommendation: '你的最终 AC 已是教科书级模板，复习直接默写这套 while Q and fresh 骨架，默念“nx 配 n、ny 配 m”防笔误。',
      },
    },
    filmScript: {
      act1: {
        badge: '多源按层 BFS · m, n ≤ 10',
        goal: '目标：每分钟腐烂向四邻蔓延，求全腐烂最短分钟数',
        visual: {
          type: 'matrix-flow',
          grid: [
            [2, 1, 1],
            [1, 1, 0],
            [0, 1, 1],
          ],
          tones: {
            '0,0': 'coral',
            '0,1': 'sage', '0,2': 'sage', '1,0': 'sage', '1,1': 'sage',
            '2,1': 'sage', '2,2': 'sage',
          },
          axes: { rows: ['r0', 'r1', 'r2'], cols: ['c0', 'c1', 'c2'] },
        },
        bottleneck: [
          '多个腐烂源会并行蔓延，需同步计时防连锁传染',
          '每分钟全图重扫所有格，蛇形长链会退化超时',
        ],
        brute: {
          title: '逐分钟全图模拟',
          hint: 'each min: scan m×n & mark',
          cost: 'O(m²n²) 反复扫旧格',
          caption: '重复扫已烂格 · 效率低',
        },
        narration: [
          '第 994 题中，2 是腐烂橘子、1 是新鲜橘子、0 是空格。每分钟腐烂向四邻蔓延，求全部腐烂的最短时间。',
          '如果每分钟重扫整张网格去标新烂橘子，蛇形长链下会反复扫描已烂格子，退化到 O(m²n²)。',
        ],
      },
      act2: {
        heading: '核心推导：全源入队同层扩波 + fresh 守停表',
        visual: {
          type: 'matrix-flow',
          grid: [
            ['t0', 't1', 't2'],
            ['t1', 't2', '0'],
            ['0', 't3', 't4'],
          ],
          tones: {
            '0,0': 'coral',
            '0,1': 'mustard', '1,0': 'mustard',
            '0,2': 'sky', '1,1': 'sky',
            '2,1': 'plum', '2,2': 'sage',
          },
          arrows: [
            { from: [0, 0], to: [0, 1], tone: 'coral' },
            { from: [0, 0], to: [1, 0], tone: 'coral' },
            { from: [0, 1], to: [0, 2], tone: 'mustard' },
            { from: [1, 0], to: [1, 1], tone: 'mustard' },
            { from: [1, 1], to: [2, 1], tone: 'sky' },
            { from: [2, 1], to: [2, 2], tone: 'plum' },
          ],
          axes: { rows: ['r0', 'r1', 'r2'], cols: ['c0', 'c1', 'c2'] },
        },
        sideCard: {
          title: '多源 BFS 三要素',
          rows: [
            { text: '① 全 2 入队作第 0 层', tone: 'coral' },
            { text: '② len(queue) 快照按层扩', tone: 'sky' },
            { text: '③ 感染即改 2、fresh -= 1', tone: 'sage' },
            { text: 'fresh == 0 立刻停表', tone: 'mustard' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '全部初始 2 同作第 0 层，清完一层过 1 分钟；while queue and fresh 精准停表',
        },
        narration: [
          '把所有初始腐烂橘子同时入队当作第 0 层，就像多处火源齐发，按波纹一圈圈向外扩散。第 1 分钟，左上角的 2 会染坏右边和下边两个橘子。',
          '每轮固定队列长度快照清完一层，恰好过 1 分钟；感染邻居立刻改 2 并扣减 fresh 防重复。',
          '循环条件写成 while queue and fresh，新鲜数一清零立刻停表，绝不多算末层空转。',
        ],
      },
      act3Intro: '沿同一张 3×3 网格按分钟推进，对照右侧代码核对。',
      act4: {
        heading: '边界压测：漏控 fresh 会怎样错返？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：[[2,1,0],[0,0,1]]（预期 -1）',
          miniVisual: {
            type: 'matrix-flow',
            grid: [
              ['2', '2', '0'],
              ['0', '0', '1!'],
            ],
            tones: {
              '0,0': 'sand', '0,1': 'mustard', '1,2': 'coral',
            },
            arrows: [
              { from: [0, 0], to: [0, 1], tone: 'coral' },
            ],
          },
          failMsg: '右下 1 被空格隔断，漏判 fresh == 0 错返 minutes！',
          wrong: {
            tag: 'L14/L23 漏控 fresh（曾踩 WA）',
            lines: [
              'while queue:      # 末层空转多 +1',
              '    minutes += 1',
              'return minutes    # 漏判残留 fresh',
            ],
          },
          right: {
            tag: 'L14/L23 正解（fresh 守停表与残留）',
            lines: [
              'while queue and fresh:',
              '    minutes += 1',
              'return minutes if fresh == 0 else -1',
            ],
            note: '空网格 [[0]] fresh=0 直返 0；判界盯紧 a<m、b<n',
          },
        },
        narration: [
          '代码走通了，但第 14 和 23 行常漏掉 fresh。拿被空格隔开的新鲜橘子压测：直接返回 minutes，会漏判它永远不烂。',
          '循环条件漏掉 fresh，最后一层还会空转，多算一分钟。所以循环和返回之前，都要看一眼 fresh。',
        ],
      },
      act5: {
        badge: '识别信号：网格多源同时扩散 · 迁移 #542',
        formula: '全 2 入队  →  while queue and fresh',
        verdict: '时间 O(mn) · 空间 O(mn)',
        narration: [
          '看到网格多源扩散求最短时间，上多源按层 BFS，用 fresh 守停表与残留。',
          '时间空间均为 O(mn)，同套骨架可迁移到第 542 题 01 矩阵。',
        ],
      },
    },
  },

  {
    id: 207,
    pitfall: '用 deque 写 Kahn 拓扑排序务必写 t = q.popleft() 一步出队，切勿读队头 q[0] 却误调 q.pop() 弹出队尾；且仅在入度减至恰好为 0 时才入队，否则多前驱节点重复入队会多扣计数、把环漏判为无环。',
    videoOutro: '你这题踩过两个特别隐蔽的坑：24 年 C++ 删边就入队让双前驱点重算抵消了自环，25 年 Python 读队头 q[0] 却错调 q.pop() 弹走了队尾。牢记入度归零才入队、popleft 一步出队，时空 O(n+m)。',
    personal: {
      stats: {
        total: 10,
        accepted: 6,
        failed: 4,
        breakdown: { 'Wrong Answer': 4 },
        langs: ['Python3', 'C++'],
        lastDate: '2025-04-20',
      },
      hasOwnComment: true,
      intuitionCue: '你在 2024 年 C++ 注释里一语道破 Kahn 本质：「没有入度，删除该点」——不断剥离零入度课程，只在入度恰好归零时才把后继入队。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-04-20',
          runtime: '7 ms',
          memory: '18.5 MB',
          percentile: '击败 27% 时间',
          approach: '用 defaultdict(list) 建先修课指向后续课的邻接表 g，用 Counter 维护每门课的 indegree，零入度节点入 deque 后按 Kahn 流程 popleft 剥离并扣减后继入度，最终检查是否仍有入度大于 0 的节点。',
          code: "class Solution:\n    def canFinish(self, numCourses: int, prerequisites: List[List[int]]) -> bool:\n        g = defaultdict(list)\n        indegree = Counter({i: 0 for i in range(numCourses)})\n        for e in prerequisites:\n            g[e[1]].append(e[0])\n            indegree[e[0]] += 1\n        \n        q = deque()\n        for k, v in indegree.items():\n            if v == 0:\n                q.append(k)\n\n\n        while len(q):\n            t = q[0]\n            q.popleft()\n            numCourses -= 1\n\n            for ne in g[t]:\n                indegree[ne] -= 1\n                if indegree[ne] == 0:\n                    q.append(ne)\n            \n        if any(indegree[i] > 0 for i in indegree):\n            return False\n\n        return True",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2025-04-20',
          passed: '46 / 54',
          testcase: '输入: 5, [[1,4],[2,4],[3,1],[3,2]] | 输出: false | 预期: true',
          whatWentWrong: '出队时写了 t = q[0] 后紧跟 q.pop()，在 Python deque 里 pop() 弹出的是队尾而非队头！初始队列 [0, 4] 读了 0 却把 4 扔掉，导致 4 的后继 1、2、3 永远无法解锁。',
          howFixed: '将 q.pop() 改为 q.popleft()（更推荐直接 t = q.popleft() 一步取值出队，从语法上杜绝读头删尾的错位）。',
          snippet: 'while len(q):\n    t = q[0]\n    q.pop()\n    numCourses -= 1',
        },
        {
          status: 'Wrong Answer',
          date: '2024-08-23',
          passed: '40 / 52',
          testcase: '输入: 20, [[0,10],[3,18],[5,5],[6,11],[11,14],[13,1],[15,1],[17,4]] | 输出: true | 预期: false',
          whatWentWrong: '用邻接矩阵删边时，只要 g[hh][j] 存在就无条件 Q.push(j) 而不判入度归零。节点 1 有 13、15 两条入边，先后入队两次，两份副本均通过无入度检查把 numCourses 扣了两次，恰好抵消未删除的自环 [5,5]！',
          howFixed: '改用邻接表 + 入度数组（如 2025 Python3 版），每削减一条边仅当 indegree[ne] == 0 才入队，保证每点至多入队一次且降为 O(n + m)。',
          snippet: 'for (int j = 0; j < n; j ++ )\n    if (g[hh][j]) {\n        g[hh][j] = 0;\n        Q.push(j);\n    }',
        },
      ],
      comparison: {
        myStyle: '2025 年 Python3 版已经用上标准邻接表 + 入度 Kahn 队列，建边方向 e[1] -> e[0] 精准，比早期 C++ 邻接矩阵简洁快得多。',
        optimalDiff: '最优解用定长列表 [[] for _ in range(n)] 和 [0]*n 替代哈希表，并用 t = q.popleft() 与 taken == numCourses 收尾更轻快。',
        recommendation: '继续保持你 2025 年这套邻接表 Kahn 骨架，把读头和出队合并成一行 t = q.popleft()，并用数组代入度字典提速。',
      },
    },
    filmScript: {
      act1: {
        badge: 'DAG 拓扑排序 · n ≤ 2000',
        goal: '目标：先修关系 [a, b] 表示先学 b 再学 a，判能否修完',
        visual: {
          type: 'dag-schedule',
          nodes: [
            { id: '0', label: '0', col: 0, row: 0, tone: 'sky' },
            { id: '1', label: '1', col: 1, row: 0, tone: 'sand' },
            { id: '2', label: '2', col: 1, row: 1, tone: 'sand' },
            { id: '3', label: '3', col: 2, row: 0, tone: 'sage' },
          ],
          edges: [
            { from: '0', to: '1' },
            { from: '0', to: '2' },
            { from: '1', to: '3' },
            { from: '2', to: '3' },
          ],
        },
        bottleneck: [
          '能否修完全部课 ⇔ 有向依赖图里不存在有向环',
          '枚举修课排列达 O(n!)；逐点盲搜会在汇合处兜圈',
        ],
        brute: {
          title: '枚举修课全排列',
          hint: 'check all n! orders',
          cost: 'O(n! · m) 阶乘爆炸',
          caption: '组合爆炸 · 汇合重搜',
        },
        narration: [
          '第 207 题给出课程先修关系，[a, b] 表示学 a 前必须先学 b，问能否修完全部课程。',
          '这等价于判断有向依赖图里有没有环。暴力枚举修课排列是阶乘爆炸，逐点盲搜也会在汇合点兜圈。',
        ],
      },
      act2: {
        heading: '核心推导：Kahn 剥洋葱——零入度出队，环必锁死',
        visual: {
          type: 'dag-schedule',
          nodes: [
            { id: '0', label: '0', col: 0, row: 0, tone: 'sage', badge: '入度0 剥离' },
            { id: '1', label: '1', col: 1, row: 0, tone: 'sky', badge: '1→0 入队' },
            { id: '2', label: '2', col: 1, row: 1, tone: 'sky', badge: '1→0 入队' },
            { id: '3', label: '3', col: 2, row: 0, tone: 'mustard', badge: '入度2 暂锁' },
          ],
          edges: [
            { from: '0', to: '1', cut: true },
            { from: '0', to: '2', cut: true },
            { from: '1', to: '3' },
            { from: '2', to: '3' },
          ],
        },
        sideCard: {
          title: '有环必锁死机制',
          rows: [
            { text: '建边：pre → course', mono: true, tone: 'sky' },
            { text: '剥零入度 → 删出边减入度', tone: 'sage' },
            { text: '成环点入度永 ≥ 1 剥不动', tone: 'coral' },
            { text: '队空核对 taken == n', mono: true, tone: 'mustard' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: 'Kahn 不变量：仅当 degree[course] 减至 0 才入队；队空时 taken == numCourses 即无环',
        },
        narration: [
          '把先修关系建成有向边 pre 指向 course，并统计每门课还缺几门先修课，即入度。',
          '先把入度为 0 的课 0 剥离出队，剪掉出边，让课 1 和课 2 入度归零并入队。',
          '若图里有环，环上入度永大于 0 剥不动，最后核对 taken 等于 numCourses 即可。',
        ],
      },
      act3Intro: '沿这 4 门课的菱形依赖图，对照右侧 Kahn 代码逐层剥离。',
      act4: {
        heading: '边界压测：为什么必须入度归零才入队？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：3 门课 [[1,0],[2,1],[1,2]]（有环）',
          miniVisual: {
            type: 'dag-schedule',
            nodes: [
              { id: '0', label: '0', col: 0, row: 0, tone: 'sage', badge: 'deg=0' },
              { id: '1', label: '1', col: 1, row: 0, tone: 'coral', badge: '2→1 锁' },
              { id: '2', label: '2', col: 2, row: 1, tone: 'coral', badge: 'deg=1' },
            ],
            edges: [
              { from: '0', to: '1', cut: true },
              { from: '1', to: '2' },
              { from: '2', to: '1', cycle: true },
            ],
          },
          failMsg: '1 和 2 轮流入队，死循环超时！',
          wrong: {
            tag: 'L16-18 漏判归零（死循环 TLE）',
            lines: [
              'for course in graph[pre]:',
              '    degree[course] -= 1',
              '    queue.append(course)  # 未归零!',
            ],
          },
          right: {
            tag: 'L16-18 正解（恰好归零才入队）',
            lines: [
              'degree[course] -= 1',
              'if degree[course] == 0:',
              '    queue.append(course)',
            ],
            note: '无环菱形入边也会重复入队多算 taken 致曾踩 WA；建边 pre→course',
          },
        },
        narration: [
          '代码走通了，但第 17 行易漏判归零。拿反例压测：0 指向 1，1 和 2 互为先修。剥掉 0 后，课 1 入度只从 2 降到 1。',
          '不判归零就入队，1 和 2 会轮流把对方塞回队列，循环永远停不下来。只有入度恰好归零，才能入队。',
        ],
      },
      act5: {
        badge: '识别信号：有向依赖判环与排序 · 迁移 #210',
        formula: '入度归零才入队  →  taken == numCourses',
        verdict: '时间 O(n+m) · 空间 O(n+m)',
        narration: [
          '看到依赖判环或拓扑序，直接上 Kahn 入度队列：pre 指向 course，归零才入队。',
          '时空均为 O(n+m)，把计数换列表即可迁移到第 210 题课程表 II。',
        ],
      },
    },
  },

  {
    id: 208,
    pitfall: 'Python 写 Trie 节点绝不能把可变列表 children=[None]*26 写成默认参数，否则全部节点甚至跨用例共享同一数组直接串台；插入已存在字符边必须复用绝不能新建覆盖，且提交前别忘删调试 print。',
    videoOutro: '你写这题踩中了 Python 最经典的坑：把 children 等于 None 乘 26 写进默认参数，导致跨用例串台，空树查前缀竟然返回 true，还顺手发现了插入覆盖旧子树的问题。记得字典按需开点、用井号分清词和前缀，单次 O(L)。',
    personal: {
      stats: {
        total: 5,
        accepted: 4,
        failed: 1,
        breakdown: { 'Wrong Answer': 1 },
        langs: ['Python3', 'C++'],
        lastDate: '2025-09-17',
      },
      hasOwnComment: true,
      intuitionCue: '你在 AC 代码里亲手写下血泪铁律：「children 的初始化不能使用列表作为默认参数」——每节点独享子边表，插入复用旧边绝不覆盖，查词看 end 查前缀看路径。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-09-17',
          runtime: '151 ms',
          memory: '34.5 MB',
          percentile: '击败 5% 时间',
          approach: '定义含 26 槽 children 数组和 end 布尔标记的 Node 类；insert 沿 ord(c)-ord("a") 复用已有节点或新建节点并在词尾置 end=True；search 返回终点 p.end，startsWith 只要路径不断即返 True。',
          code: "class Node:\n\n    def __init__(self, end=False):\n        self.children = [None]*26 # children 的初始化不能使用列表作为默认参数\n        self.end = end\n\n\nclass Trie:\n\n    def __init__(self):\n        self.root = Node()\n\n    def insert(self, word: str) -> None:\n        p = self.root\n        for c in word:\n            idx = ord(c) - ord('a')\n            if p.children[idx] is not None:\n                p = p.children[idx]\n                continue\n            ne = Node()\n            p.children[idx] = ne\n            p = ne\n        p.end = True\n\n    def search(self, word: str) -> bool:\n        p = self.root\n        for c in word:\n            idx = ord(c) - ord('a')\n            if p.children[idx] is not None:\n                p = p.children[idx]\n            else:\n                return False\n        return p.end\n\n    def startsWith(self, prefix: str) -> bool:\n        p = self.root\n        print(p.children)\n        for c in prefix:\n            idx = ord(c) - ord('a')\n            if p.children[idx] is None:\n                return False\n            p = p.children[idx]\n        return True\n\n\n# Your Trie object will be instantiated and called as such:\n# obj = Trie()\n# obj.insert(word)\n# param_2 = obj.search(word)\n# param_3 = obj.startsWith(prefix)",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2025-09-17',
          passed: '6 / 16',
          testcase: '输入: ["Trie","startsWith"], [[],["a"]] | 输出: [null,true] | 预期: [null,false]',
          whatWentWrong: '两连坑：① Node.__init__ 写了可变默认参数 children=[None]*26，全树与跨用例共享同表，空树查 "a" 竟返 true；② insert 未判已有子节点直接新建覆盖，插短词会抹掉长词分支。',
          howFixed: '在 __init__ 函数体内新建 self.children = [None]*26（并留下醒目注释防再踩），同时在 insert 中加 if p.children[idx] is not None 复用已有路径。',
          snippet: 'def __init__(self, val=None, children=[None]*26, end=False):\n    self.children = children\n...\nne = Node(c)\np.children[idx] = ne',
        },
      ],
      comparison: {
        myStyle: '手写独立 Node 类 + 26 叉数组结构直观，C++ 时代 37ms 一次连过三次；2025 转 Python 踩完可变默认参数坑后还总结了注释。',
        optimalDiff: '最优 Python 用嵌套 dict + setdefault + "#" 省掉 Node 和稀疏内存并抽 _find；你 151ms 主因是 startsWith 忘删调试 print。',
        recommendation: '面试用 Python 强烈推荐嵌套字典 setdefault 版（15 行零默认参数坑）；若写 Node 类，务必在函数体内建列表并删净 print。',
      },
    },
    filmScript: {
      act1: {
        badge: '多叉前缀树 · 词长 L ≤ 2000',
        goal: '目标：支持 insert / search / startsWith，查前缀不扫全库',
        visual: {
          type: 'array-tape',
          label: 'dict',
          cells: ['cat', 'car', 'dog', 'cap'],
          tones: ['sage', 'sage', 'sand', 'sage'],
          verdictTag: '查 "ca"',
          spans: [
            { from: 0, to: 1, on: 'cell', dir: 'down', text: '前缀 ca 命中', tone: 'sage' },
            { from: 3, to: 3, on: 'cell', dir: 'down', text: '也命中', tone: 'sky' },
          ],
        },
        bottleneck: [
          '哈希表查完整词 O(L)，但查前缀必须扫全部 N 词',
          '词典上万词时，每次联想退化为 O(N·L) 扛不住',
        ],
        brute: {
          title: '哈希集合逐词比前缀',
          hint: 'any(w.startswith(p) for w)',
          cost: 'O(N·L) 查前缀扫全库',
          caption: '耗时随词典规模飙升',
        },
        narration: [
          '第 208 题实现前缀树，支持插词、查完整词和查前缀。像词典里 cat、car、cap 都要命中前缀 ca。',
          '普通哈希表查完整词很快，但每次查前缀得扫整本词典，退化到 O(N·L)。',
        ],
      },
      act2: {
        heading: '核心推导：按字符建边共享前缀 + 词尾哨兵 #',
        visual: {
          type: 'tree-paths',
          nodes: ['根', '·', null, null, '·', null, null, null, null, '#', '#'],
          tones: { 0: 'sky', 1: 'sand', 4: 'mustard', 9: 'sage', 10: 'sage' },
          edgeLabels: { 1: 'c', 4: 'a', 9: 't', 10: 'r' },
          badges: { 4: '前缀 ca(无#)', 9: 'cat ✓', 10: 'car ✓' },
          paths: [{ indices: [0, 1, 4, 9], tone: 'sage' }],
        },
        sideCard: {
          title: '共享路径与哨兵',
          rows: [
            { text: 'node.setdefault(ch, {})', mono: true, tone: 'sky' },
            { text: '走通路径 ⇒ startsWith ✓', tone: 'sage' },
            { text: "含键 '#' ⇒ search ✓", mono: true, tone: 'coral' },
            { text: '耗时只看词长 O(L)', tone: 'mustard' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '不变量：根到节点路径即前缀；含哨兵 "#" 才是插过的完整词，耗时与词典规模无关',
        },
        narration: [
          '把单词拆成字符边链。用 setdefault 插入 cat，就沿 c、a、t 开三个节点，在 t 上挂一个井号。耗时只看词长，和词典多大无关。',
          '再插入 ca，不用开新节点，只在 a 上补一个井号。查词和查前缀走同一条路，区别只在最后：查词还要看到井号。',
        ],
      },
      act3Intro: '用插 cat、查 ca 再插 ca，对照右侧字典版走一遍。',
      act4: {
        heading: '边界压测：为什么 search 绝不能漏验 "#"？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：仅插 "cat"，调用 search("ca")',
          miniVisual: {
            type: 'tree-paths',
            nodes: ['根', '·', null, null, '·'],
            tones: { 0: 'sky', 1: 'sand', 4: 'coral' },
            edgeLabels: { 1: 'c', 4: 'a' },
            badges: { 4: '无 # → False' },
            paths: [{ indices: [0, 1, 4], tone: 'coral' }],
          },
          failMsg: '节点 a 非空但无 "#"，漏验会误把前缀当完整词！',
          wrong: {
            tag: 'L21 混同 startsWith（漏验 #）',
            lines: [
              'def search(self, word):',
              '    node = self._find(word)',
              '    return node is not None',
            ],
          },
          right: {
            tag: 'L21 正解（非空且必含 # 哨兵）',
            lines: [
              'def search(self, word):',
              '    node = self._find(word)',
              "    return node is not None and '#' in node",
            ],
            note: '写 Node 类禁列表默认参数；insert 勿覆盖旧子树',
          },
        },
        narration: [
          '代码走通了，但第 21 行易把 search 和 startsWith 写混。只插 cat 再查 ca，路径能走到 a，但那里没有井号。',
          '只判断节点非空，就会误返 True；还要确认井号在 node 里，ca 才算完整词。',
        ],
      },
      act5: {
        badge: '识别信号：词典前缀匹配检索 · 迁移 #212',
        formula: '走通路径 ⇒ 前缀  ·  末端见 "#" ⇒ 完整词',
        verdict: '单次 O(L) · 空间 O(S)',
        narration: [
          '看到海量单词高频查前缀，立刻上前缀树：走通即前缀，见 "#" 才算完整词。',
          '单次只看词长 O(L)，配网格回溯可直通第 212 题单词搜索 II。',
        ],
      },
    },
  },

  {
    id: 46,
    pitfall: '保存排列必须调用 nums.copy() 或 path.copy() 拷贝快照，否则回溯复原后结果全被改写；原地交换法虽省去 used 集合，但需成对对称交换还原，且不保字典序，遇重复元素变体（#47）不可直接套排序相邻判重。',
    videoOutro: '全排列你从 C++ 到 Python3 五交五中，最新一版原地交换只花 1 分 52 秒跑出 0 毫秒满分！复习只需顺手在叶节点补个 return 省掉末位空换，遇重复元素改用 used 集合。时间 O(n 乘 n 阶乘)，空间 O(n)。',
    personal: {
      stats: {
        total: 5,
        accepted: 5,
        failed: 0,
        breakdown: {},
        langs: ['Python3', 'C++'],
        lastDate: '2025-09-18',
      },
      hasOwnComment: false,
      intuitionCue: '把数组看作一排座位：第 first 个座位轮流和后面每位选手换座，坐满最后一格立刻拍照存档，退回来再把两人换回原位。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-09-18',
          runtime: '0 ms',
          memory: '17.9 MB',
          percentile: '击败 100% 时间',
          approach: '采用原地交换回溯 dfs(first)：固定前缀 [0..first-1]，循环将 nums[first] 与右侧 [first..n-1] 逐一互换递归并换回，抵达末位时 append(nums.copy()) 收集排列，省掉 path 和 used 容器。',
          code: "class Solution:\n    def permute(self, nums: List[int]) -> List[List[int]]:\n        self.ans = []\n        def dfs(first):\n            if first == len(nums) - 1:\n                self.ans.append(nums.copy())\n\n            for i in range(first, len(nums)):\n                nums[first], nums[i] = nums[i], nums[first]\n                dfs(first + 1)\n                nums[first], nums[i] = nums[i], nums[first]\n        dfs(0)\n        return self.ans",
        },
      ],
      mistakes: [
        {
          onceAc: true,
          status: '一次通过',
          date: '2025-09-18',
          passed: '',
          testcase: '',
          whatWentWrong: '五次提交零失误、Python3 仅用 1 分 52 秒跑出 0ms 击败 100%：你直接写出更省空间与容器开销的原地交换回溯，且记得 nums.copy() 深拷贝与对称换回还原现场。',
          howFixed: '冷复习注意两点：first == len(nums) - 1 收集后加 return 省掉末位空换；遇含重复数字的 #47，原地交换会打乱顺序，需每层配 seen 或切排序 + used。',
        },
      ],
      comparison: {
        myStyle: '原地交换法代码仅 12 行，省去 path 与 used 两个辅助容器，内存和常数开销极小，0 毫秒满分通过，手感极佳。',
        optimalDiff: '教学主讲版采用 path + used 集合，生成顺序严格按输入顺序且易无缝迁移到 #47 重复全排列；你的交换法不保字典序但常数更优。',
        recommendation: '无重复全排列直接背你自己的原地交换版（补上 return 更利落）；面试追问含重复数字时，主动切换排序 + used[i] 模板。',
      },
    },
    filmScript: {
      act1: {
        badge: '回溯 + 占用集合 · n ≤ 6',
        goal: '目标：返回 [1, 2, 3] 的全部 3! = 6 种排列顺序',
        visual: {
          type: 'array-tape',
          label: 'nums',
          cells: [1, 2, 3],
          tones: ['sky', 'sage', 'mustard'],
          verdictTag: '3! = 6 组',
          spans: [
            { from: 0, to: 2, on: 'cell', dir: 'down', text: '3 选 1 → 2 选 1 → 1 选 1 共 6 排列', tone: 'sky' },
          ],
        },
        bottleneck: [
          '数组长度 n 动态变化，无法写死嵌套 for 循环',
          '每层任选再过滤重复，n = 8 时 nⁿ 超 1600 万',
        ],
        brute: {
          title: '全枚举再过滤重复',
          hint: 'gen n^n seqs then filter',
          cost: 'O(nⁿ) 无效前缀爆炸',
          caption: '99% 算力耗在重复前缀',
        },
        narration: [
          '第 46 题求无重复数组的所有全排列，像 1、2、3 共有 3 的阶乘即 6 种顺序。',
          '数组长度不固定没法写死嵌套循环；若先枚举全部 n 的 n 次方个序列再过滤，无效前缀会彻底爆炸。',
        ],
      },
      act2: {
        heading: '核心推导：逐位填空决策树 + used 实时剪重',
        visual: {
          type: 'decision-tree',
          root: '[]',
          nodes: [
            { id: 'a', parent: 'root', edge: '选1', label: '[1]' },
            { id: 'b', parent: 'root', edge: '选2', label: '[2]' },
            { id: 'c', parent: 'root', edge: '选3', label: '[3]' },
            { id: 'a1', parent: 'a', edge: '已用1', label: '剪枝', state: 'pruned' },
            { id: 'a2', parent: 'a', edge: '选2→3', label: '[1,2,3]', state: 'hit' },
            { id: 'a3', parent: 'a', edge: '选3→2', label: '[1,3,2]', state: 'hit' },
            { id: 'b1', parent: 'b', edge: '选1→3', label: '[2,1,3]', state: 'hit' },
            { id: 'c1', parent: 'c', edge: '选1→2', label: '[3,1,2]', state: 'hit' },
          ],
        },
        sideCard: {
          title: '回溯三拍子',
          rows: [
            { text: '① 入栈：append + used.add', tone: 'sky' },
            { text: '② 叶满：path.copy() 快照', tone: 'sage' },
            { text: '③ 退出：remove + path.pop', tone: 'coral' },
            { text: '对称撤销 · 兄弟零污染', tone: 'mustard' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '不变量：第 k 层 path 恰含 k 个互异数且与 used 同步；退出前对称撤销还原现场',
        },
        narration: [
          '把造排列想成逐位填空：决策树第 k 层决定第 k 位，用集合 used 实时锁定已用数字。',
          '选了 1 后，下层再撞见 1 直接剪枝，只沿未用数字 2 和 3 展开，精准贴合 n 阶乘条合法路。',
          '填满时拷贝快照，返回上层前把 path 和 used 对称撤销，就能干净切到兄弟分支。',
        ],
      },
      act3Intro: '用 [1, 2, 3] 完整跑一遍 used 回溯模板，同步看代码。',
      act4: {
        heading: '边界压测：为什么 L6 绝不能直接 append(path)？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：nums = [1, 2]（预期 [[1,2],[2,1]]）',
          miniVisual: {
            type: 'hash-complement',
            items: ['原引用', 'copy()'],
            activeIdx: 0,
            buckets: [
              { key: '错', val: '[[], []]', hit: true },
              { key: '对', val: '[[1,2]…]', hit: false },
            ],
            links: [
              { itemIdx: 0, bucketIdx: 0, label: '全被pop空', hit: true },
              { itemIdx: 1, bucketIdx: 1, label: '独立快照', hit: false },
            ],
          },
          failMsg: '回溯结束 path 被全部 pop 空，ans 里全变 []！',
          wrong: {
            tag: 'L6 直接存引用（结果全为空）',
            lines: [
              'if len(path) == len(nums):',
              '    ans.append(path)',
              '    return',
            ],
          },
          right: {
            tag: 'L6 正解（拷贝独立快照）',
            lines: [
              'if len(path) == len(nums):',
              '    ans.append(path.copy())',
              '    return',
            ],
            note: 'path[:] 等价；退层时 used.remove 与 pop 必成对',
          },
        },
        narration: [
          '代码走通了，但第 6 行易漏 copy。拿 [1, 2] 压测：直接 append(path) 存的只是同一份可变列表引用。',
          '回溯结束 path 已被弹空，结果全变空数组。务必写 path.copy() 拍快照。',
        ],
      },
      act5: {
        badge: '识别信号：无重复有序全排列 · 迁移 #47',
        formula: '锁 used → 叶满 path.copy() → 对称撤销',
        verdict: '时间 O(n×n!) · 空间 O(n)',
        narration: [
          '排列看顺序，每层从头挑未用元素：锁 used、终点拷贝、回退对称撤销。',
          '时间 O(n×n!)、空间 O(n)，排序加同层去重即可迁移到第 47 题。',
        ],
      },
    },
  },

  {
    id: 78,
    pitfall: '子集不看顺序，下层递归起点必须传当前下标 idx + 1 而非上层参数 first + 1，否则选完右侧元素后仍会回头挑左侧数生成 [3,2] 这类重复子集；且单调右移后无需再维护 vis 数组。',
    videoOutro: '你之前刚做完 46 题顺手把 vis 搬进子集，又把下层起点写成 first 加 1，导致 [1,2,3] 多出重复子集 [3,2]。后来删掉 vis、改成传 idx 加 1，0 毫秒直接满分！时间 O(n 乘 2 的 n 次方)，空间 O(n)。',
    personal: {
      stats: {
        total: 4,
        accepted: 3,
        failed: 1,
        breakdown: { 'Wrong Answer': 1 },
        langs: ['Python3', 'C++'],
        lastDate: '2025-09-18',
      },
      hasOwnComment: false,
      intuitionCue: '选子集像走单向自助餐：推车只能一路往右拿菜，拿完第 idx 盘后下一层必须从 idx + 1 起步，绝不回头自然零重复。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-09-18',
          runtime: '0 ms',
          memory: '17.7 MB',
          percentile: '击败 100% 时间',
          approach: '递增起点回溯 dfs(first, current)：每次进入递归立刻拷贝保存 current（含空集），再用 idx 遍历 [first..n-1] 压入元素并向子层传递 idx + 1，回溯弹出还原现场。',
          code: "class Solution:\n    def subsets(self, nums: List[int]) -> List[List[int]]:\n        # 方法 2\n        \n        self.ans = []\n\n        def dfs(first, current):\n            self.ans.append(current.copy())\n            if first == len(nums):\n                return\n            for idx in range(first, len(nums)):\n                current.append(nums[idx])\n                dfs(idx + 1, current)\n                current.pop()\n        \n        dfs(0, [])\n        return self.ans\n",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2025-09-18',
          passed: '3 / 10',
          testcase: '输入: [1,2,3] | 输出含多余: [3,2] | 预期: 8 个不重复子集',
          whatWentWrong: '同天刚刷完 #46 全排列，把 vis 占位数组惯性带进子集，更致命的是第 9 行递归误传 first + 1 而非 i + 1：当 first = 0 选到 i = 2（元素 3）时，下层回到索引 1 继续挑走未标记的 2，生出与 [2,3] 重复的 [3,2]。',
          howFixed: '彻底删掉多余的 vis 数组，将递归调用改为 dfs(idx + 1, current) 强制下标严格递增，同日 3 分 25 秒写出 0ms 满分 AC。',
          snippet: 'for i in range(first, len(vis)):\n    if vis[i] == False:\n        current.append(nums[i])\n        dfs(first + 1, vis, current)',
        },
      ],
      comparison: {
        myStyle: '修正后的 Python3 代码 10 行不到，节点入口即收 current.copy()、下传 idx + 1，0 毫秒击败 100%，与最优解几乎逐行一致。',
        optimalDiff: '你的最终 AC 已是最优形态；仅 if first == len(nums): return 这两行可略去，因为 range(len(nums), len(nums)) 本身为空会自动返回。',
        recommendation: '记住全排列用 used 从头挑、子集组合用 idx + 1 往右挑的分水岭，别再把全排列的 vis 惯性带进子集题！',
      },
    },
    filmScript: {
      act1: {
        badge: '递增起点回溯 · n ≤ 10',
        goal: '目标：返回 [1, 2] 的全部 2² = 4 个不重复子集',
        visual: {
          type: 'array-tape',
          label: 'nums',
          cells: [1, 2],
          tones: ['sky', 'sage'],
          verdictTag: '2² = 4 个',
          spans: [
            { from: 0, to: 1, on: 'cell', dir: 'down', text: '∅、[1]、[2]、[1,2]（不看顺序）', tone: 'sage' },
          ],
        },
        bottleneck: [
          '子集不区分顺序：[1, 2] 与 [2, 1] 是同一个解',
          '照搬全排列从头挑数，会反复生出乱序重复子集',
        ],
        brute: {
          title: '按长度分批做组合',
          hint: 'for k in 0..n: comb(nums, k)',
          cost: '重复搜短前缀 · 易出重解',
          caption: '套错排列模板会乱序重复',
        },
        narration: [
          '第 78 题求数组的所有子集，像 1、2 一共有空集、[1]、[2]、[1,2] 共 4 个。',
          '它和全排列的分水岭就在顺序：1、2 和 2、1 算同一个子集，若像全排列那样回头挑数，就会蹦出大量重复。',
        ],
      },
      act2: {
        heading: '核心推导：单调起点 start 往右挑，节点即子集',
        visual: {
          type: 'decision-tree',
          root: '[] ✓',
          nodes: [
            { id: 'a', parent: 'root', edge: 'i=0 选1', label: '[1] ✓', state: 'hit' },
            { id: 'b', parent: 'root', edge: 'i=1 选2', label: '[2] ✓', state: 'hit' },
            { id: 'a1', parent: 'a', edge: 'i=1 选2', label: '[1,2]', state: 'hit' },
            { id: 'b0', parent: 'b', edge: '禁回头', label: '[2,1]', state: 'pruned' },
          ],
        },
        sideCard: {
          title: '为何零 used 去重',
          rows: [
            { text: '强制下标严格递增选数', tone: 'sky' },
            { text: '入口即收 path.copy()', tone: 'sage' },
            { text: '下层只传 dfs(i + 1)', mono: true, tone: 'coral' },
            { text: '全树恰 2ⁿ 个节点', tone: 'mustard' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '不变量：path 下标严格递增且全 < start；每个递归节点都是合法子集，绝不回头',
        },
        narration: [
          '杜绝顺序重复只需一条规矩：按下标严格往右挑，拿完第 i 个数，下层从 i 加 1 起步。',
          '选 2 后起点到末尾，绝不回头挑 1，[2, 1] 根本不产生，连 used 都省了。',
          '入口直接拷贝 path，整棵树恰好对应全部 2 的 n 次方个子集。',
        ],
      },
      act3Intro: '用 [1, 2] 对照右侧 10 行代码，看 4 个子集如何落袋。',
      act4: {
        heading: '边界压测：L8 传 start+1 或从 0 扫错在哪？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：nums = [1, 2, 3]（多出重复 [3, 2]）',
          miniVisual: {
            type: 'decision-tree',
            root: 'start=0',
            nodes: [
              { id: 'a', parent: 'root', edge: 'i=1', label: '[2]' },
              { id: 'b', parent: 'root', edge: 'i=2', label: '[3]' },
              { id: 'a1', parent: 'a', edge: '选3', label: '[2,3]', state: 'hit' },
              { id: 'b1', parent: 'b', edge: '回i=1', label: '[3,2]', state: 'pruned' },
            ],
          },
          failMsg: '选完 nums[2]=3 下层竟回到下标 1，多出重复 [3,2]！',
          wrong: {
            tag: 'L6/L8 未锁 i+1（曾踩 WA）',
            lines: [
              'for i in range(start, len(nums)):',
              '    path.append(nums[i])',
              '    dfs(start + 1)  # 从 0 重扫则爆栈!',
            ],
          },
          right: {
            tag: 'L6/L8 正解（严格推进到 i + 1）',
            lines: [
              'for i in range(start, len(nums)):',
              '    path.append(nums[i])',
              '    dfs(i + 1)',
            ],
            note: '入口 L5 立刻 path.copy() 才能收齐空集与中间子集',
          },
        },
        narration: [
          '代码走通了，但第 8 行最容易把 i 加 1 写成 start 加 1。拿 1、2、3 压测，看首层选中 3 之后会怎样。',
          '这时 start 还是 0，下层又从下标 1 挑走 2，多出重复的 3、2。务必传 i 加 1，只往右挑。',
        ],
      },
      act5: {
        badge: '识别信号：无序子集/组合去重 · 迁移 #90',
        formula: '入口收 path.copy()  →  循环下传 dfs(i + 1)',
        verdict: '时间 O(n×2ⁿ) · 空间 O(n)',
        narration: [
          '记住回溯分水岭：全排列靠 used 从头挑，子集组合传 i+1 单向往右挑。',
          '时间 O(n×2ⁿ)、空间 O(n)，排序加同层跳过即可迁移到第 90 题子集 II。',
        ],
      },
    },
  },

  {
    id: 17,
    pitfall: '手写九宫格映射表极易顺手笔误（如把 6 键 "mno" 误敲成 "mono" 导致 23/25 功亏一篑），务必按 3-3-3-3-3-4-3-4 核对 26 字母；同时开头必须特判空串返回 []，避免误返 [""]。',
    videoOutro: '你这题逻辑很稳，C++ 四连过关，Python3 却把 6 键顺手敲成 "mono" 卡在 23 过 25，删掉多余 o 立刻 0 毫秒满分！复习记住空串先特判、键表核 26 字母，时间 O(n 乘 4ⁿ)，空间 O(n)。',
    personal: {
      stats: {
        total: 6,
        accepted: 5,
        failed: 1,
        breakdown: { 'Wrong Answer': 1 },
        langs: ['Python3', 'C++'],
        lastDate: '2025-09-24',
      },
      hasOwnComment: false,
      intuitionCue: '把每位数字想象成密码锁的一圈拨轮：第 idx 圈拨过该键字母就交给下一圈，拨到尽头拍下密码，手写键表默念 3-3-3-3-3-4-3-4 验字数。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-09-24',
          runtime: '0 ms',
          memory: '17.7 MB',
          percentile: '击败 100% 时间',
          approach: '先特判 len(digits) == 0 返回 []，用字典 D 映射 2–9 按键字母，再以 dfs(idx, tep) 按数字下标逐层递归拼接 tep + c，抵达末尾收集结果。',
          code: "class Solution:\n    def letterCombinations(self, digits: str) -> List[str]:\n        if len(digits) == 0:\n            return []\n        D = {2: \"abc\", 3: \"def\", 4: \"ghi\", 5: \"jkl\", 6: \"mno\", 7: \"pqrs\", 8: \"tuv\", 9: \"wxyz\"}\n        self.res = []\n        def dfs(idx, tep):\n            if idx == len(digits):\n                self.res.append(tep)\n                return\n            for c in D[int(digits[idx])]:\n                dfs(idx + 1, tep + c)\n        dfs(0, \"\")\n        return self.res",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2025-09-24',
          passed: '23 / 25',
          testcase: '输入: "6" | 输出: ["m","o","n","o"] | 预期: ["m","n","o"]',
          whatWentWrong: '算法逻辑零缺陷，空串特判也写对了，唯独手敲九宫格字典 D 时按英文单词肌肉记忆把 6 键 "mno" 敲成了 "mono"，一路过 23 个用例却栽在单字符 "6" 上。',
          howFixed: '把字典里的 6: "mono" 改回 6: "mno"，下一秒提交即 0ms 击败 100%；手写键表后养成顺手数一遍 26 字母（7、9 为 4 字母）的习惯。',
          snippet: 'D = {2: "abc", 3: "def", 4: "ghi", 5: "jkl",\n     6: "mono", 7: "pqrs", 8: "tuv", 9: "wxyz"}',
        },
      ],
      comparison: {
        myStyle: '空串特判干脆利落，传不可变字符串 tep + c 省去显式 pop 回溯，在题目限制 len(digits) <= 4 下极简洁且 0 毫秒满分。',
        optimalDiff: '最优解用数组 keys 省去字典哈希，并用可变列表 path + 叶节点 "".join(path) 避免深层递归反复拷贝中间字符串，扩展到长串时更省内存。',
        recommendation: '面试手写键表先快速默数 7 和 9 四字母防 "mono" 类笔误；若被追问 digits 很长怎么办，顺势切回 path.append/pop + join。',
      },
    },
    filmScript: {
      act1: {
        badge: '多集合笛卡尔积 · n ≤ 4',
        goal: '目标：为 "23" 每位数字挑一个九宫格字母，输出全部组合',
        visual: {
          type: 'hash-complement',
          items: ['位0: 2', '位1: 3'],
          activeIdx: 0,
          buckets: [
            { key: '2', val: 'abc', hit: true },
            { key: '3', val: 'def', hit: false },
          ],
          links: [
            { itemIdx: 0, bucketIdx: 0, label: '3 选 1', hit: true },
            { itemIdx: 1, bucketIdx: 1, label: '3 选 1', hit: false },
          ],
        },
        bottleneck: [
          '输入长度 n 运行时才确定，无法写死嵌套 for 循环',
          '若每层拼不可变新串 cur + ch，会频繁分配拷贝',
        ],
        brute: {
          title: '手写固定层数循环',
          hint: 'for a in d0: for b in d1:',
          cost: '层数动态 · 无法写死',
          caption: '需用递归深度动态控层',
        },
        narration: [
          '第 17 题按手机九宫格映射，给每位数字挑一个字母拼出全部组合，比如 "23" 对应 abc 和 def 共 9 种。',
          '因为数字串长度运行时才给，没法写死嵌套循环，必须把动态层数交给递归深度来控制。',
        ],
      },
      act2: {
        heading: '核心推导：下标 i 控层展开笛卡尔积，叶节点 join',
        visual: {
          type: 'decision-tree',
          root: '"" (i=0)',
          nodes: [
            { id: 'a', parent: 'root', edge: '2→a', label: '"a"' },
            { id: 'b', parent: 'root', edge: '2→b', label: '"b"' },
            { id: 'c', parent: 'root', edge: '2→c', label: '"c"' },
            { id: 'ad', parent: 'a', edge: 'd', label: 'ad', state: 'hit' },
            { id: 'ae', parent: 'a', edge: 'e', label: 'ae', state: 'hit' },
            { id: 'af', parent: 'a', edge: 'f', label: 'af', state: 'hit' },
            { id: 'bd', parent: 'b', edge: 'd..f', label: 'bd..f', state: 'hit' },
            { id: 'cd', parent: 'c', edge: 'd..f', label: 'cd..f', state: 'hit' },
          ],
        },
        sideCard: {
          title: '为何无需 used 判重',
          rows: [
            { text: '第 i 层只扫 digits[i] 键', tone: 'sky' },
            { text: '各位集合独立互不冲突', tone: 'sage' },
            { text: '复用 path 列表零拷贝', tone: 'mustard' },
            { text: '叶节点 "".join(path)', mono: true, tone: 'coral' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '不变量：dfs(i) 时 path 恰含前 i 位字母；抵达 i == len(digits) 统一 join 收集',
        },
        narration: [
          '用递归参数 i 绑定当前第 i 位数字，就像拨动密码锁的第 i 圈拨轮。',
          '第 0 层枚举 abc，第 1 层展开 def，各位集合相互独立，无需 used 判重。',
          '复用可变列表 path 增删字符，到叶节点统一 join，省掉中间拷贝。',
        ],
      },
      act3Intro: '用经典输入 "23" 跟着拨轮走一遍，同步对照右侧代码。',
      act4: {
        heading: '边界压测：空串 "" 为什么必须开头特判？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：digits = ""（预期 []）',
          miniVisual: {
            type: 'decision-tree',
            root: 'dfs(0)',
            nodes: [
              { id: 'x', parent: 'root', edge: '0 == 0 命中', label: '[""]', state: 'pruned' },
            ],
          },
          failMsg: '直接跑 dfs(0) 立刻满足 i==0，错把空串收成 [""]！',
          wrong: {
            tag: 'L3-4 漏判空串（错返 [""]）',
            lines: [
              '# 漏写 if not digits: return []',
              'ans, path = [], []',
              'dfs(0)  # i == len("") 立即收 ""',
            ],
          },
          right: {
            tag: 'L3-4 正解（入口空串直接返 []）',
            lines: [
              'if not digits:',
              '    return []',
            ],
            note: '手写键表防笔误：6 是 "mno" 勿敲成 "mono"，7/9 四字母',
          },
        },
        narration: [
          '代码走通了，但第 3 行易漏判空串。拿 digits 为 "" 压测：直接跑 dfs(0) 会立刻触底，错返 [""]。',
          '开头必写 if not digits 返回 []；手写键表记得核对 6 键 mno 及 7、9 四字母。',
        ],
      },
      act5: {
        badge: '识别信号：多位映射笛卡尔积 · 迁移 #208',
        formula: '空串特判 → dfs(i) 逐位拨轮 → 叶节点 join',
        verdict: '时间 O(n×4ⁿ) · 空间 O(n)',
        narration: [
          '看到多位字符集求笛卡尔积，按位回溯，牢记空串特判与叶节点 join。',
          '时间 O(n×4ⁿ)、空间 O(n)，配前缀树可剪枝查合法词。',
        ],
      },
    },
  },

  {
    id: 39,
    pitfall: '下层递归传当前下标 i 才能允许元素复选且杜绝 [2,3,2] 乱序重复，传 i + 1 会漏解；若想在超标时直接 break 整段剪枝，必须按升序排序而非降序 greater<int>()，否则右侧仍有更小数不能提前跳出。',
    videoOutro: '组合总和你在 C++ 三次提交全一次过，注释里先定义好 dfs 语义、下层传 i 复选非常老道！只提一个提速小升级：把降序排序改成升序，超标就能直接 break 整段剪枝，不用进子层再弹回。空间 O(n+d)。',
    personal: {
      stats: {
        total: 3,
        accepted: 3,
        failed: 0,
        breakdown: {},
        langs: ['C++'],
        lastDate: '2024-09-02',
      },
      hasOwnComment: true,
      intuitionCue: '你在 C++ 注释里先锚定递归含义：「dfs 表示凑出 target 的所有不同组合」——下层传 i 允许复选又不回头，切升序排序遇超标可直接 break。',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-02',
          runtime: '3 ms',
          memory: '12.5 MB',
          percentile: '击败 59% 时间',
          approach: '先用 greater<int>() 降序排列 candidates，再用成员数组 tep 与累加和 sum 跑 dfs(candidates, target, dep)：超标 return、相等存档，循环从 dep 起步并向子层传递 i 实现可复选无重复组合。',
          code: "class Solution {\npublic:\n    vector<vector<int>> ans;\n    vector<int> tep;\n    int sum = 0;\n\n    // dfs(target) 表示 candidates 中可以使数字和为目标数 target 的 所有 不同组合\n    \n    void dfs(vector<int>& candidates, int target, int dep) {\n        if (sum > target) return;\n        if (sum == target) {ans.push_back(tep); return; }\n        for (int i = dep; i < candidates.size(); i ++ ) {\n            tep.push_back(candidates[i]);\n            sum += candidates[i];\n            dfs(candidates, target, i);\n            tep.pop_back();\n            sum -= candidates[i];\n        }\n    }\n    vector<vector<int>> combinationSum(vector<int>& candidates, int target) {\n        sort(candidates.begin(), candidates.end(), greater<int>());\n        dfs(candidates, target, 0);\n        return ans;\n    }\n};",
        },
      ],
      mistakes: [
        {
          onceAc: true,
          status: '一次通过',
          date: '2024-09-02',
          passed: '',
          testcase: '',
          whatWentWrong: 'C++ 三交三中 0 失误：动笔前先用注释明确 dfs 语义，准确把握循环从 dep 起步且下传 i（既复选当前数又杜绝顺序重复），push/pop 与 sum 加减严格对称。',
          howFixed: '冷复习优化一处：你当前按 greater<int>() 降序排序，超标只能进子层靠 if (sum > target) return 回退；改默认升序后超标直接 break 整段剪枝。',
        },
      ],
      comparison: {
        myStyle: '递归语义清晰、成员变量维护 sum 与 tep 省去传参拷贝，三次提交全部一次通过，3 毫秒表现稳定。',
        optimalDiff: '最优解按升序排序并维护剩余值 rest，循环里一见 nums[i] > rest 立即 break 省掉全部无效子调用；降序排序则无法 break，大候选集下剪枝力度稍弱。',
        recommendation: '保留你传 i 复选的清晰骨架，仅把 sort(..., greater<int>()) 改升序并加循环内 break，面试顺手还能秒答 #40 组合总和 II。',
      },
    },
    filmScript: {
      act1: {
        badge: '排序剪枝复选回溯 · target ≤ 40',
        goal: '目标：从 [2, 3, 6, 7] 可重复选数，找出和为 7 的组合',
        visual: {
          type: 'array-tape',
          label: 'nums',
          cells: [2, 3, 6, 7],
          tones: ['sky', 'sage', 'sand', 'coral'],
          verdictTag: '凑 7 ✓',
          spans: [
            { from: 0, to: 1, on: 'cell', dir: 'down', text: '① [2,2,3]=7', tone: 'sage' },
            { from: 3, to: 3, on: 'cell', dir: 'down', text: '② [7]=7', tone: 'coral' },
          ],
        },
        bottleneck: [
          '同一数可无限复用，但 [2,2,3] 与 [2,3,2] 算重复解',
          '若不升序排序，遇到超标大数也无法提前截断循环',
        ],
        brute: {
          title: '每层从 0 任选去重',
          hint: 'for x in candidates: dfs()',
          cost: '排列重复 · 死胡同深搜',
          caption: '生成大量乱序重复解',
        },
        narration: [
          '第 39 题允许无限次复用正整数凑出目标和 7，但不区分顺序。在 2、3、6、7 里只有 [2,2,3] 和 [7] 两组。',
          '每层若从头任选，同一组合会按各种排列重复生出；不排序的话超标大数也停不下循环。',
        ],
      },
      act2: {
        heading: '核心推导：升序 break 剪枝 + 下传 i 可复选',
        visual: {
          type: 'decision-tree',
          root: 'rest=7',
          nodes: [
            { id: 'n2', parent: 'root', edge: '选2(i=0)', label: '[2] 余5' },
            { id: 'n3', parent: 'root', edge: '选3(i=1)', label: '[3] 余4' },
            { id: 'n7', parent: 'root', edge: '选7', label: '[7] 余0', state: 'hit' },
            { id: 'n22', parent: 'n2', edge: '复选2→3', label: '[2,2,3]余0', state: 'hit' },
            { id: 'n26', parent: 'n2', edge: '6>5', label: 'break', state: 'pruned' },
            { id: 'n33', parent: 'n3', edge: '复选3', label: '[3,3]余1', state: 'pruned' },
          ],
        },
        sideCard: {
          title: '去重与剪枝双绝招',
          rows: [
            { text: '① 先升序 sorted(candidates)', tone: 'sky' },
            { text: '② 下传 i：可复选禁回头', tone: 'sage' },
            { text: '③ nums[i] > rest 即 break', mono: true, tone: 'coral' },
            { text: '右侧更大数整段砍光', tone: 'mustard' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '不变量：下传 i 锁定非降下标，既允许无限复用又杜绝排列重复；升序超标即 break',
        },
        narration: [
          '先对候选数组升序排序，再规定只能按非降下标选数。',
          '关键在于递归下传当前下标 i 而不是 i 加 1：留在原地能继续复用当前数，又不许回头选左侧，自然杜绝排列重复。',
          '选了 2、2 还剩 3，再往右选 3，正好凑满 7。配合升序排列，一旦 nums[i] 大于剩余值 rest，右边全更大，循环直接 break 整段剪枝。',
        ],
      },
      act3Intro: '用 [2, 3, 6, 7] 凑 7，对照右侧代码看剪枝如何生效。',
      act4: {
        heading: '边界压测：L13 传 0 而不是 i 会怎样？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：[2, 3], target = 7（预期仅 [[2,2,3]]）',
          miniVisual: {
            type: 'decision-tree',
            root: 'rest=7',
            nodes: [
              { id: 'a', parent: 'root', edge: '选2', label: '[2] 余5' },
              { id: 'b', parent: 'root', edge: '选3', label: '[3] 余4' },
              { id: 'a1', parent: 'a', edge: '2→3', label: '[2,2,3]', state: 'hit' },
              { id: 'b1', parent: 'b', edge: '回0', label: '[3,2,2]', state: 'pruned' },
            ],
          },
          failMsg: '选完 3 仍回头挑 2，重复生成 [2,3,2] 和 [3,2,2]！',
          wrong: {
            tag: 'L13 起点写死 0（产生乱序重复）',
            lines: [
              'for i in range(start, len(nums)):',
              '    path.append(nums[i])',
              '    dfs(0, rest - nums[i])',
            ],
          },
          right: {
            tag: 'L13 正解（下传 i 复选禁回头）',
            lines: [
              'for i in range(start, len(nums)):',
              '    path.append(nums[i])',
              '    dfs(i, rest - nums[i])',
            ],
            note: '降序排序无法 break；每数限用一次 (#40) 改传 i + 1',
          },
        },
        narration: [
          '代码走通了，但第 13 行若传 0，拿 [2, 3] 凑 7 压测：选完 3 又回头选 2，会重复产出 [2,3,2] 和 [3,2,2]。',
          '务必下传当前下标 i 锁定非降顺序，且须升序排序才能超标直接 break。',
        ],
      },
      act5: {
        badge: '识别信号：无序可复选凑目标和 · 迁移 #40',
        formula: '先升序 → 超标 break → 传 i 复选禁回头',
        verdict: '时间 O(d·nᵈ) · 空间 O(n+d)',
        narration: [
          '看到可复选凑目标和，记住三口诀：先升序、超标 break、下传 i 复选禁回头。',
          '最多选 d 个数，d 是 target 除以最小的数，空间 O(n+d)。',
        ],
      },
    },
  },

  {
    id: 22,
    pitfall: '放右括号的条件必须严格是 right < left 而非 right < n，一旦右括号反超前缀即不可救；另外 C++ 别写 path = path + "(" 导致每步 O(n) 拷贝，应改用原地 push_back。',
    videoOutro: '括号生成你两次 C++ 提交全一次通过，精准守住了 r 小于 l 的核心不变量。复习提一个小优化：把 path 加字符赋回自身改成 path.push_back，彻底免去每步拷贝临时串。解数是卡特兰数，时间 O(n 乘 Cₙ)，空间 O(n)。',
    personal: {
      stats: {
        total: 2,
        accepted: 2,
        failed: 0,
        breakdown: {},
        langs: ['C++'],
        lastDate: '2024-09-26',
      },
      hasOwnComment: false,
      intuitionCue: '像银行存取款：左括号是存钱最多存 n 笔，右括号是取钱，任何时刻已取必须严格少于已存（r < l），绝不透支就能零废枝出全解。',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-26',
          runtime: '4 ms',
          memory: '15.2 MB',
          percentile: '击败 41% 时间',
          approach: '用成员变量 path 与递归函数 help(n, l, r) 构造括号：当 r < l 时追加右括号，当 l < n 时追加左括号，每次递归返回后 pop_back 还原，抵达 l == n && r == n 存档。',
          code: "class Solution {\npublic:\n    vector<string> ans;\n    string path;\n\n    void help(int n, int l, int r) {\n        if (l == n && r == n) {\n            ans.push_back(path);\n            return;\n        }\n        if (r < l && r < n) {\n            path = path + ')';\n            help(n, l, r + 1);\n            path.pop_back();\n        }\n        if (l < n) {\n            path = path + '(';\n            help(n,l + 1, r);\n            path.pop_back();\n        }\n    }\n\n    vector<string> generateParenthesis(int n) {\n        help(n, 0, 0);\n        return ans;\n    }\n};",
        },
      ],
      mistakes: [
        {
          onceAc: true,
          status: '一次通过',
          date: '2024-09-26',
          passed: '',
          testcase: '',
          whatWentWrong: '两次 C++ 提交零失误一次过：准确用 l < n 与 r < l 守住任意前缀右括号不超左括号的不变量，整棵搜索树零废枝，直接生成全部卡特兰数合法串。',
          howFixed: '冷复习两处打磨：① 把 path = path + ")" 改成原地 path.push_back(\')\')，免去每步整串拷贝（4ms 主因）；② 因 l <= n，r < l && r < n 里的 r < n 可省。',
        },
      ],
      comparison: {
        myStyle: '用成员变量 path 配合 help(n, l, r) 严控 l < n 与 r < l，思路干净紧凑、零无效分支，两次 C++ 提交均一次通过。',
        optimalDiff: '最优解用可变列表原地 append/pop（C++ 对应 push_back/pop_back）且仅判 right == n 终止；你的 C++ 写了 path = path + ch 隐式多出 O(n) 串拷贝。',
        recommendation: '算法直觉已满分，C++ 复习把 path = path + ch 换成 push_back 瞬间提速；面试可主动点出结果个数是第 n 个卡特兰数加分。',
      },
    },
    filmScript: {
      act1: {
        badge: '前缀平衡剪枝 · n ≤ 8',
        goal: '目标：生成 n = 2 对括号的所有有效合法组合',
        visual: {
          type: 'array-tape',
          label: 'n=2',
          cells: ['(())', '()()', ')(()', '())('],
          tones: ['sage', 'sage', 'coral', 'coral'],
          verdictTag: '仅 2 合法',
          spans: [
            { from: 0, to: 1, on: 'cell', dir: 'down', text: '✓ 合法 (C₂=2)', tone: 'sage' },
            { from: 2, to: 3, on: 'cell', dir: 'down', text: '✕ 前缀右超左', tone: 'coral' },
          ],
        },
        bottleneck: [
          '长度 2n 任填共 2²ⁿ 种，绝大多数前缀早已右超左',
          '等拼满 2n 位再拿栈检验，白白展开指数级废分支',
        ],
        brute: {
          title: '全生成 2²ⁿ 串再检验',
          hint: 'gen 2^(2n) then check stack',
          cost: 'O(n·2²ⁿ) 指数废枝',
          caption: '前缀早已无救 · 事后筛太晚',
        },
        narration: [
          '第 22 题生成 n 对有效括号。n 等于 2 时只有两种合法解：一种嵌套，一种并排。',
          '若暴力生成 2 的 2n 次方个串再检验，开头就放右括号的串早已没救，却仍要搜到底。',
        ],
      },
      act2: {
        heading: '核心推导：双计数控平衡——左 < n 放左，右 < 左放右',
        visual: {
          type: 'decision-tree',
          root: '"" (0,0)',
          nodes: [
            { id: 'l', parent: 'root', edge: 'l<2', label: '"(" 1,0' },
            { id: 'r0', parent: 'root', edge: '0<0 假', label: '")"', state: 'pruned' },
            { id: 'll', parent: 'l', edge: 'l<2', label: '(())', state: 'hit' },
            { id: 'lr', parent: 'l', edge: 'r<l', label: '()()', state: 'hit' },
          ],
        },
        sideCard: {
          title: '银行存取不透支',
          rows: [
            { text: 'left < n → 可存 "("', mono: true, tone: 'sky' },
            { text: 'right < left → 可取 ")"', mono: true, tone: 'sage' },
            { text: '全程 0 ≤ right ≤ left ≤ n', tone: 'mustard' },
            { text: '零死胡同 · 共 Cₙ 解', tone: 'coral' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '不变量：任意前缀满足 right ≤ left ≤ n 必可合法补全，整棵树零废枝直出卡特兰数',
        },
        narration: [
          '把放括号想成银行存取：左括号最多存 n 笔，右括号取钱时必须严格少于已存。',
          'left 小于 n 就能放左括号，right 小于 left 才能放右括号。开头两个都是 0，想先放右括号会被直接拦下。',
          '留下的前缀全都能合法补全，零死胡同，解数正是第 n 个卡特兰数。',
        ],
      },
      act3Intro: '用 n = 2 跟踪 left 和 right，看代码如何零废枝出全解。',
      act4: {
        heading: '边界压测：为什么 L12 必须严格 right < left？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：n = 1（预期仅 ["()"]）',
          miniVisual: {
            type: 'decision-tree',
            root: '0,0',
            nodes: [
              { id: 'a', parent: 'root', edge: 'l<1', label: '"("' },
              { id: 'b', parent: 'root', edge: 'r<=l!', label: '误收")"', state: 'pruned' },
              { id: 'a1', parent: 'a', edge: 'r<l', label: '()', state: 'hit' },
            ],
          },
          failMsg: 'left == right == 0 就放右括号，误收残串 ")"！',
          wrong: {
            tag: 'L12 误写 right <= left（放穿透支）',
            lines: [
              'if right <= left:  # 或 right < n',
              '    path.append(")")',
              '    dfs(left, right + 1)',
            ],
          },
          right: {
            tag: 'L12 正解（严格 right < left）',
            lines: [
              'if right < left:',
              '    path.append(")")',
              '    dfs(left, right + 1)',
            ],
            note: '原地 append/pop，避免每次 path + "(" 拷贝整串',
          },
        },
        narration: [
          '代码走通了，但第 12 行易写成 right 小于等于 left 或小于 n。拿 n 等于 1 压测，左右都从 0 开始。',
          '相等也放行，第一步就放下右括号，答案里混进一个落单的右括号。必须死守 right 小于 left。',
        ],
      },
      act5: {
        badge: '识别信号：有效括号构造与平衡 · 迁移 #20',
        formula: 'left < n 放 "("  ·  right < left 放 ")"',
        verdict: '时间 O(n×Cₙ) · 空间 O(n)',
        narration: [
          '生成有效括号守住前缀平衡：左不超 n 放左，右严小于左才放右。',
          '时间 O(n×Cₙ)、空间 O(n)，平衡思想直通第 20 题。',
        ],
      },
    },
  },

  {
    id: 79,
    pitfall: '与岛屿数量永久沉海不同，单词搜索退出当前递归前必须复原 st[x][y] = false（或原地还字符），否则会封死同起点的其他合法路径；提交前务必删净调试 cout，且用短路 or/if 替代按位 |= 避免搜完正解仍空转。',
    videoOutro: '你写这题先是漏了递归回溯还原 st 导致 84 过 87，调试加的 cout 忘删又在全 A 网格触发超时；删完虽 AC 但因值传 string 和按位或耗时 1145 毫秒。记住进格占位、出格复原、命中立刻短路！时间 O(mn 乘 3 的 L 次方)。',
    personal: {
      stats: {
        total: 3,
        accepted: 1,
        failed: 2,
        breakdown: { 'Time Limit Exceeded': 1, 'Wrong Answer': 1 },
        langs: ['C++'],
        lastDate: '2024-09-03',
      },
      hasOwnComment: false,
      intuitionCue: '走迷宫留脚印但退步必擦掉：岛屿数量踩过就永久沉海，单词搜索退回必须 st[x][y] = false 还格，命中立刻短路绝不恋战。',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-03',
          runtime: '1145 ms',
          memory: '11.6 MB',
          percentile: '击败 16% 时间',
          approach: '枚举每个网格点调用 help(board, word, dep, x, y)，用全局 st[9][9] 标记当前路径占用格，匹配当前字符后向四方向递归并在返回前执行 st[x][y] = false 恢复现场。',
          code: "class Solution {\npublic:\n    int dx[4] = {0, 1, 0, -1}, dy[4] = {1, 0, -1, 0};\n    typedef pair<int, int> pii;\n    bool st[9][9];\n\n    bool help(vector<vector<char>>& board, string word, int dep, int x, int y) {\n        int n = board.size(), m = board[0].size();\n        if (dep == word.size()) return true;\n        if (x < 0 || x >= n || y < 0 || y >= m || st[x][y]) return false;\n        if (board[x][y] != word[dep]) return false;\n        st[x][y] = true;\n        bool hh = false;\n        for (int i = 0; i < 4; i ++ ) {\n            hh |= help(board, word, dep + 1, x + dx[i], y + dy[i]);\n        }\n        st[x][y] = false;\n        return hh;\n    }\n    bool exist(vector<vector<char>>& board, string word) {\n        int n = board.size(), m = board[0].size();\n        bool ans = false;\n        for (int i = 0; i < n; i ++ )\n            for (int j = 0; j < m; j ++ )\n                ans |= help(board, word, 0, i, j);\n        return ans;\n    }\n};",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2024-09-03',
          passed: '84 / 87',
          testcase: '输入: [["A","B","C","E"],["S","F","E","S"],["A","D","E","E"]], "ABCEFSADEESE" | 输出: false | 预期: true',
          whatWentWrong: '只在最外层换起点时 memset(st, 0, sizeof st)，而 help() 内部标记 st[x][y] = true 后漏了返回前还原 st[x][y] = false！同一出发点的一条失败子分支把格子永久锁死，堵死了正确绕行路径。',
          howFixed: '在 help() 返回 hh 之前补上 st[x][y] = false 撤回足迹（外层也无需再 memset），确保兄弟分支能重新走过失败路径用过的格子。',
          snippet: 'st[x][y] = true;\nfor (int i = 0; i < 4; i ++ )\n    hh |= help(board, word, dep + 1, x + dx[i], y + dy[i]);\nreturn hh; // 漏写 st[x][y] = false',
        },
        {
          status: 'Time Limit Exceeded',
          date: '2024-09-03',
          passed: '46 / 87',
          testcase: '输入: 6×6 全 "A" 网格, "AAAAAAAAAAAAAAB" | 预期: false',
          whatWentWrong: '修完 WA 后忘了删除排查用的 cout << x << " " << y << " " << dep << endl;，在 6×6 全 "A" 极端用例上指数级递归每步刷新标准输出流，瞬间触发 TLE。',
          howFixed: '删掉调试输出 cout 立刻通过全部 87 组用例；进一步把 string word 改为 const string& 且把按位 |= 改为短路 if (...) return true，可把 1145ms 大幅压缩。',
          snippet: 'bool help(vector<vector<char>>& board, string word, int dep, int x, int y) {\n    int n = board.size(), m = board[0].size();\n    cout << x << " " << y << " " << dep << endl;',
        },
      ],
      comparison: {
        myStyle: '网格四方向数组 dx/dy 配合 st[9][9] 写法典型老练，成功从 84/87 WA 和调试 TLE 一路修通 AC。',
        optimalDiff: '你的 C++ AC 耗时 1145ms（仅 16%），因三处开销：值传递 string word、按位 |= 不短路导致命中后仍搜完四向和全图、未原地占位省表；最优解原地改 None 并用短路 or 立即脱身。',
        recommendation: '下次写 C++ 务必牢记三板斧：const string& 防拷贝、命中立刻 return true 短路、返回前还原占位，耗时能从 1 秒直降毫秒级！',
      },
    },
    filmScript: {
      act1: {
        badge: '网格原地回溯 · m, n ≤ 6',
        goal: '目标：在网格沿四方向走出 "ABC"，单路径不可重踩格',
        visual: {
          type: 'matrix-flow',
          grid: [
            ['A', 'B', 'C'],
            ['B', 'D', 'A'],
          ],
          tones: {
            '0,0': 'sage', '0,1': 'sage', '0,2': 'sage', '1,0': 'mustard',
          },
          axes: { rows: ['r0', 'r1'], cols: ['c0', 'c1', 'c2'] },
        },
        bottleneck: [
          '单条路径不可折返重踩，但走错岔路不能封死他路',
          '若照搬岛屿数量永久沉海，失败分支会误杀正解',
        ],
        brute: {
          title: '每步复制整张网格',
          hint: 'copy board on every step',
          cost: 'O(mn·4ᴸ) 拷贝爆炸',
          caption: '乱用永久标记会封死正解',
        },
        narration: [
          '第 79 题要在字符网格里沿四方向走出目标单词 "ABC"，而且同一条路径不能重复踩同一个格子。',
          '它很像第 200 题岛屿数量，但如果照搬永久沉海，走错的岔路就会封死正解；每步拷贝网格又太慢。',
        ],
      },
      act2: {
        heading: '核心推导：进格置 None 占位，退步必还回原字符',
        visual: {
          type: 'matrix-flow',
          grid: [
            ['·', 'B', 'C'],
            ['B', 'D', 'A'],
          ],
          tones: {
            '0,0': 'coral', '0,1': 'sage', '0,2': 'sage', '1,0': 'mustard',
          },
          arrows: [
            { from: [0, 0], to: [1, 0], tone: 'coral' },
            { from: [0, 0], to: [0, 1], tone: 'sage' },
            { from: [0, 1], to: [0, 2], tone: 'sage' },
          ],
          axes: { rows: ['r0', 'r1'], cols: ['c0', 'c1', 'c2'] },
        },
        sideCard: {
          title: '对比 #200 岛屿数量',
          rows: [
            { text: '#200：整块永久改 "0"', tone: 'sky' },
            { text: '#79：进格暂置 None 占位', tone: 'coral' },
            { text: '四向短路 or 命中即停', tone: 'sage' },
            { text: '退出还原 board[i][j]', mono: true, tone: 'mustard' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '不变量：board 中 None 恰好是当前递归路径；无论成败返回前必还回 word[k]',
        },
        narration: [
          '岛屿数量是永久沉海，而单词搜索的占位只对当前路径生效。',
          '匹配 word[k] 后临时把当前格改 None 挡回头路，再借短路 or 向四方向深搜。',
          '一旦向下走 B 踩死胡同，退回前立刻还原原字符，向右兄弟分支就能顺畅命中 ABC。',
        ],
      },
      act3Intro: '用 2×3 网格找 "ABC"，看占位与复原如何衔接。',
      act4: {
        heading: '边界压测：L14 漏还原格子会封死哪条路？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：[["A","B","A"],["C","E","D"]] 找 "ABAC"',
          miniVisual: {
            type: 'matrix-flow',
            grid: [
              ['·', '·', '·'],
              ['C', 'E', 'D'],
            ],
            tones: {
              '0,0': 'coral', '0,1': 'coral', '0,2': 'coral', '1,0': 'sage',
            },
            arrows: [
              { from: [0, 0], to: [0, 1], tone: 'coral' },
              { from: [0, 1], to: [0, 2], tone: 'coral' },
            ],
          },
          failMsg: '起点(0,0)未还格，封死(0,2)→(0,1)→(0,0)→(1,0)！',
          wrong: {
            tag: 'L14 漏还原现场（曾踩 WA）',
            lines: [
              'board[i][j] = None',
              'ok = dfs(i+1, j, k+1) or ...',
              'return ok  # 漏写还回 word[k]',
            ],
          },
          right: {
            tag: 'L14 正解（返回前必还回原字符）',
            lines: [
              'ok = dfs(i+1, j, k+1) or ...',
              'board[i][j] = word[k]',
              'return ok',
            ],
            note: '命中即短路 or 脱身；提交前删净调试打印防 TLE',
          },
        },
        narration: [
          '代码走通了，但第 14 行漏还原是高频 WA。找 "ABAC" 时，左上走 ABA 失败若不还原，第一行会被永久锁死。',
          '正解要从右上绕回左下的 C，这下也走不通了。返回前必须还原 word[k]；四个方向用 or 连起来，找到就停。',
        ],
      },
      act5: {
        badge: '识别信号：网格不重踩路径搜索 · 迁移 #212',
        formula: '进格置 None → 短路探四邻 → 退出还 word[k]',
        verdict: '时间 O(mn×3ᴸ) · 空间 O(L)',
        narration: [
          '牢记与岛屿的分水岭：连通块永久沉海，单词搜索进格占位、出格必还格。',
          '时间 O(mn×3ᴸ)、空间 O(L)，配前缀树可迁移到第 212 题。',
        ],
      },
    },
  },
]
