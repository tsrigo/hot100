// Batch 10 Personalized Forensics + 5-Act Tablet-Sketch FilmScripts
// Problems: #62, #64, #5, #1143, #72, #136, #169, #75, #31, #287

export default [
  // #62 不同路径
  {
    id: 62,
    pitfall: '两条来路最后一步互斥，路径数必须相加而非取最大值；用 1-based 零哨兵表时务必加 if(i!=1||j!=1) 护住起点，防止把 dp[1][1] 覆写成零，一维滚动压缩需自左向右刷新。',
    videoOutro: '你这道题两次提交全部零毫秒一遍通过，用一圈零哨兵把边界融进主循环写得很巧。记住两条互斥来路做加法，一维滚动必须从左到右刷新；二维动态规划时空 O(mn)，滚动后空间 O(n)。',
    personal: {
      stats: {
        total: 2,
        accepted: 2,
        failed: 0,
        breakdown: {},
        langs: ['C++'],
        lastDate: '2024-09-10',
      },
      hasOwnComment: false,
      intuitionCue: '把网格当单向棋盘：进每格的最后一步只能从上落下来或从左推过来，方案数直接相加；外圈围一圈 0 当墙，只把起点 (1,1) 设为 1 就能一式通吃！',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-10',
          runtime: '0 ms',
          memory: '7.9 MB',
          percentile: '击败 100% 时间',
          approach: '开 (m+1)×(n+1) 的 1-based 零哨兵表 dp，只把起点 dp[1][1] 置 1，其余格用 if(i!=1||j!=1) 统一套用 dp[i-1][j]+dp[i][j-1]，自然把首行首列边界融进主循环。',
          code: "class Solution {\npublic:\n    int uniquePaths(int m, int n) {\n        vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));\n        dp[1][1] = 1;\n        for (int i = 1; i <= m; i ++ ) \n            for (int j = 1; j <= n; j ++ ) \n                if (i != 1 || j != 1) \n                    dp[i][j] = dp[i - 1][j] + dp[i][j - 1];\n        return dp[m][n];\n    }\n};",
        },
      ],
      mistakes: [
        {
          onceAc: true,
          status: '一次通过',
          date: '2024-09-10',
          passed: '',
          testcase: '',
          whatWentWrong: '用 1-based 的 (m+1)×(n+1) 零哨兵表搭配 dp[1][1]=1 和 if(i!=1||j!=1) 护住起点，免去首行首列单独初始化且零越界风险，两次提交均 0 ms 一次通过。',
          howFixed: '隔月重刷别忘护住起点 (1,1) 防止被 0+0 覆写成零；若升级为障碍物版 #63，记得起点本身也可能有障碍，压缩为一维滚动时务必从左向右更新。',
        },
      ],
      comparison: {
        myStyle: '1-based 零哨兵表把边界与内部转移统一进单一双层循环，仅用 if(i!=1||j!=1) 护住起点，结构规整且 0 ms 击败 100%。',
        optimalDiff: '简洁 Python 解采用 0-based 全 1 初值并从 (1,1) 起算，省去内层分支判断；两者同为 O(mn) 时空，均可进一步压缩为 O(n) 滚动数组。',
        recommendation: '你这套 1-based 零哨兵骨架和 #64 高度一致，复习直接背自己这套即可；面试被追问空间优化时，补一句一维数组自左向右 dp[j]+=dp[j-1] 就能拿满分。',
      },
    },
    filmScript: {
      act1: {
        badge: '网格路径计数 · m, n ≤ 100',
        goal: '目标：3×4 网格从起点走到终点，只可向右或向下',
        visual: {
          type: 'matrix-flow',
          grid: [
            ['起', '·', '·', '·'],
            ['·', '汇', '·', '·'],
            ['·', '·', '·', '终'],
          ],
          tones: { '0,0': 'sky', '1,1': 'coral', '2,3': 'sage' },
          arrows: [
            { from: [0, 0], to: [0, 1], tone: 'sky' },
            { from: [0, 1], to: [1, 1], tone: 'sky' },
            { from: [0, 0], to: [1, 0], tone: 'mustard' },
            { from: [1, 0], to: [1, 1], tone: 'mustard' },
          ],
        },
        bottleneck: [
          '两条不同前半路径都会汇合到中间格 (1,1)',
          'DFS 反复重算同一格的后续走法 → 指数级爆炸！',
        ],
        brute: {
          title: '暴力 DFS 枚举分支',
          hint: 'return dfs(i+1, j) + dfs(i, j+1)',
          cost: 'O(2^(m+n)) 指数级超时',
          caption: '重叠子问题反复暴搜',
        },
        narration: [
          '第 62 题求 3×4 网格从左上到右下的总路径数，每步只能向右或向下。',
          '不同走法会在中间格频繁汇合，直接暴力深搜会重复计算同一格的后续路径，指数级必超时。',
        ],
      },
      act2: {
        heading: '核心推导：最后一步互斥，上格 + 左格 = 本格',
        visual: {
          type: 'matrix-flow',
          grid: [
            [1, 1, 1, 1],
            [1, 2, 3, 4],
            [1, 3, 6, 10],
          ],
          tones: {
            '0,0': 'sky', '0,1': 'sky', '0,2': 'sky', '0,3': 'sky',
            '1,0': 'sky', '2,0': 'sky',
            '1,3': 'mustard', '2,2': 'mustard', '2,3': 'sage',
          },
          arrows: [
            { from: [1, 3], to: [2, 3], tone: 'coral' },
            { from: [2, 2], to: [2, 3], tone: 'coral' },
          ],
        },
        sideCard: {
          title: '互斥加法原理',
          rows: [
            { text: '进入 (i,j) 仅两路' },
            { text: '正上方下移 4 条', tone: 'sky' },
            { text: '正左方右移 6 条', tone: 'sage' },
            { text: '4 + 6 = 10 条 ✓', tone: 'coral', mono: true },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '首行与首列只有唯一走法恒为 1；内部每格严格满足 dp[i][j] = dp[i-1][j] + dp[i][j-1]',
        },
        narration: [
          '因为只能向右或向下，网格天然无环。到达任意格子的最后一步，要么来自正上方，要么来自正左方。',
          '这两类路径最后一步方向不同，严格互斥，由加法原理直接把上格与左格相加，终点就是 4 加 6 得 10。',
          '首行首列只有唯一走法全部置 1 当边界，按行递推就能线性填满整张表。',
        ],
      },
      act3Intro: '用这组 3×4 网格，对照右侧七行代码按行填一遍。',
      act4: {
        heading: '边界压测：首行首列绝不能初始化成 0！',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：m = 2, n = 3（正确返回 3）',
          miniVisual: {
            type: 'matrix-flow',
            grid: [
              [0, 0, 0],
              [0, 0, 0],
            ],
            tones: {
              '0,0': 'coral', '0,1': 'coral', '0,2': 'coral',
              '1,0': 'coral', '1,2': 'coral',
            },
            arrows: [
              { from: [0, 2], to: [1, 2], tone: 'coral' },
              { from: [1, 1], to: [1, 2], tone: 'coral' },
            ],
          },
          failMsg: '首行首列全 0，递推 0+0 整表塌成 0！',
          wrong: {
            tag: 'L3 初值写错成全 0',
            lines: [
              'dp = [[0] * n for _ in range(m)]',
            ],
          },
          right: {
            tag: 'L3 正解（首行首列唯一路径 = 1）',
            lines: [
              'dp = [[1] * n for _ in range(m)]',
              'dp[i][j] = dp[i - 1][j] + dp[i][j - 1]',
            ],
            note: '1-based 零哨兵写法须护住起点 dp[1][1] = 1',
          },
        },
        narration: [
          '代码走通了，默写第 3 行最容易把二维表全初始化成 0。拿 2×3 网格压测：边界全是 0，内部 0 加 0 整表直接归零。',
          '首行一路向右、首列一路向下各有 1 种走法，必须先置 1 再按行递推。',
        ],
      },
      act5: {
        badge: '识别信号：单向网格计数 · 迁移 #63 / #64',
        formula: 'dp[i][j] = dp[i-1][j] + dp[i][j-1]',
        verdict: '时间 O(mn) · 空间 O(mn)→O(n)',
        narration: [
          '看到单向网格求路径数，立刻想互斥加法原理，首行首列置 1 按行填表。',
          '时间 O(mn)，滚动压缩可降到 O(n) 空间，无缝迁移 #63 障碍物版。',
        ],
      },
    },
  },

  // #64 最小路径和
  {
    id: 64,
    pitfall: 'C++ 切忌用定长栈数组 f[110][110] 写死规模，或初始化循环写成 i<=222 越界崩溃；务必按维度动态开 (n+1)×(m+1) 填正无穷哨兵，且每格比的是累计最小和而非单格原值。',
    videoOutro: '你早年写 C++ 曾连续踩坑定长数组开小和循环小于等于越界，后来改动态 vector 填正无穷才稳过。牢记比累计和而非眼前单格、哨兵必须填正无穷；时空 O(mn)，滚动可压至 O(n)。',
    personal: {
      stats: {
        total: 5,
        accepted: 3,
        failed: 2,
        breakdown: { 'Runtime Error': 2 },
        langs: ['C++'],
        lastDate: '2024-09-10',
      },
      hasOwnComment: true,
      intuitionCue: '你的原注释：「// dpi,j 从左上角到grid[i][j]的最小路径和」——给矩阵外围包一圈 INT_MAX 无穷高墙，每格只挑上、左两路累计花销更省的那条再加当前过路费！（注：1-based 下 dp[i][j] 对应 grid[i-1][j-1]）',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-10',
          runtime: '13 ms',
          memory: '14.6 MB',
          percentile: '击败 4% 时间',
          approach: '动态开 (n+1)×(m+1) 的 vector 并全表预填 INT_MAX 当外圈哨兵，起点 dp[1][1]=grid[0][0]，其余格统一取 min(dp[i-1][j], dp[i][j-1]) + grid[i-1][j-1]。',
          code: "class Solution {\npublic:\n    int minPathSum(vector<vector<int>>& grid) {\n        // dpi,j 从左上角到grid[i][j]的最小路径和\n        int n = grid.size(), m = grid[0].size();\n        vector<vector<int>> dp(n + 1, vector<int>(m + 1, INT_MAX));\n        dp[1][1] = grid[0][0];\n        for (int i = 1; i <= n; i ++ ) \n            for (int j = 1; j <= m; j ++ )\n                if (i != 1 || j != 1)\n                    dp[i][j] = min(dp[i-1][j], dp[i][j-1]) + grid[i-1][j-1];\n        return dp[n][m];\n    }\n};",
        },
      ],
      mistakes: [
        {
          status: 'Runtime Error',
          date: '2024-04-12',
          passed: '60 / 63',
          testcase: '输入: 200 列大矩阵 | 预期: 823 | runtime error: index 110 out of bounds for type \'int[110]\'',
          whatWentWrong: '误按 #62 的 100 规模开定长数组 int f[110][110] 且初始化只到 101，而本题 m、n 上限为 200，遇到 200 列大用例在第 110 列直接下标越界崩溃。',
          howFixed: '弃用硬编码栈数组，改按实际行列动态分配 vector<vector<int>> dp(n + 1, vector<int>(m + 1, INT_MAX))，彻底随输入规模自适应。',
          snippet: 'int f[110][110];\nint m = grid.size(), n = grid[0].size();\nfor (int i = 0; i <= 101; i ++ ) f[0][i] = 0x3f3f3f3f, f[i][0] = 0x3f3f3f3f;',
        },
        {
          status: 'Runtime Error',
          date: '2024-04-12',
          passed: '0 / 63',
          testcase: '输入: [[1,3,1],[1,5,1],[4,2,1]] | 预期: 7 | runtime error: index 222 out of bounds for type \'int[222]\'',
          whatWentWrong: '把数组扩到 int f[222][222] 后，边界初始化循环却写了 i <= 222 而非 i < 222，直接访问越界下标 f[0][222] 和 f[222][0]，连第一组样例都当场崩掉。',
          howFixed: '改用 vector 构造参数一次性填满正无穷哨兵，完全免写手工定长初始化循环，自然杜绝 off-by-one 越界。',
          snippet: 'int f[222][222];\nint m = grid.size(), n = grid[0].size();\nfor (int i = 0; i <= 222; i ++ ) f[0][i] = 0x3f3f3f3f, f[i][0] = 0x3f3f3f3f;',
        },
      ],
      comparison: {
        myStyle: '延续你 #62 的 1-based 哨兵习惯，动态开 (n+1)×(m+1) 并用 INT_MAX 填外圈，省掉了首行首列两段前缀和循环。',
        optimalDiff: '最优解用 0-based dp 先显式累加首行首列再填内部；两者同为 O(mn) 时空，进阶都可用一维滚动数组压到 O(n) 空间。',
        recommendation: '动态 vector 填正无穷已彻底治好定长越界顽疾；复习注意哨兵必须正无穷而非 0，面试顺带提一嘴 O(n) 滚动或原地修改 O(1) 空间即可。',
      },
    },
    filmScript: {
      act1: {
        badge: '网格最值 DP · m, n ≤ 200',
        goal: '目标：从左上到右下，使沿途格子数字总和最小',
        visual: {
          type: 'matrix-flow',
          grid: [
            [1, 3, 1],
            [1, 5, 1],
            [4, 2, 1],
          ],
          tones: {
            '0,0': 'sky', '1,0': 'coral', '2,0': 'coral', '2,1': 'coral',
            '0,1': 'sage', '0,2': 'sage', '1,2': 'sage', '2,2': 'sage',
          },
          arrows: [
            { from: [0, 0], to: [1, 0], tone: 'coral' },
            { from: [1, 0], to: [2, 0], tone: 'coral' },
            { from: [2, 0], to: [2, 1], tone: 'coral' },
            { from: [2, 1], to: [2, 2], tone: 'coral' },
          ],
        },
        bottleneck: [
          '贪心挑更小邻居：1→1 看似省 2，却被迫踩 4，总和 9 > 7！',
          '暴力 DFS 枚举全路径 → O(2^(m+n)) 指数级超时',
        ],
        brute: {
          title: '局部贪心 / 暴力 DFS',
          hint: '选 min(右格, 下格) 或深搜枚举',
          cost: '贪心错解 · DFS 指数超时',
          caption: '眼前小数字藏着高价坑',
        },
        narration: [
          '第 64 题给出一张带权网格，求从左上走到右下沿途数字总和的最小值。',
          '如果每步只挑更小的相邻格，会一路走出 1、1、4、2、1，总和 9，输给最优的 7；暴力深搜又会指数超时。',
        ],
      },
      act2: {
        heading: '核心推导：比累计最小和，绕开局部高价陷阱',
        visual: {
          type: 'matrix-flow',
          grid: [
            [1, 4, 5],
            [2, 7, 6],
            [6, 8, 7],
          ],
          tones: {
            '0,0': 'sage', '0,1': 'sage', '0,2': 'sage',
            '1,2': 'sage', '2,2': 'sage', '1,1': 'coral',
          },
          arrows: [
            { from: [0, 0], to: [0, 1], tone: 'sage' },
            { from: [0, 1], to: [0, 2], tone: 'sage' },
            { from: [0, 2], to: [1, 2], tone: 'sage' },
            { from: [1, 2], to: [2, 2], tone: 'sage' },
          ],
        },
        sideCard: {
          title: '最优子结构',
          rows: [
            { text: 'dp 存到达该格累计最小和' },
            { text: '右下角前驱：上 6 vs 左 8', tone: 'sky' },
            { text: 'min(6, 8) + 1 = 7', tone: 'sage', mono: true },
            { text: '绕开 5 → 全局最优 7 ✓', tone: 'coral' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '首行首列仅有一条来路须前缀累加；内部每格 dp[i][j] = min(上累计, 左累计) + grid[i][j]',
        },
        narration: [
          '因为只能向右或向下无回头路，到达任何格子的最优路径，必定接在上方或左方的最优累计和之后。',
          '表格记录每格累计最小代价：右走 3 看似偏贵，但到右下角前累计只要 6，胜过下路 8，成功绕开 5 拿下总和 7。',
          '首行首列仅有一条来路，必须先各自做前缀累加，再逐格比较上左取较小值。',
        ],
      },
      act3Intro: '用这组 3×3 网格，对照右侧代码逐行看清累计决策。',
      act4: {
        heading: '边界压测：首行首列漏初始化，min 误选 0！',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：grid = [[1, 3], [2, 1]]（预期 4）',
          miniVisual: {
            type: 'matrix-flow',
            grid: [
              [1, 0],
              [0, 1],
            ],
            tones: { '0,0': 'sky', '0,1': 'coral', '1,0': 'coral', '1,1': 'coral' },
            arrows: [
              { from: [0, 1], to: [1, 1], tone: 'coral' },
              { from: [1, 0], to: [1, 1], tone: 'coral' },
            ],
          },
          failMsg: '边界留 0，min(0, 0)+1 错算成 1！',
          wrong: {
            tag: 'L6-9 漏填首行首列（曾踩边界 RE）',
            lines: [
              'dp = [[0] * n for _ in range(m)]',
              'prev = min(dp[i - 1][j], dp[i][j - 1])',
            ],
          },
          right: {
            tag: 'L6-12 正解（先累加首行首列再取 min）',
            lines: [
              'dp[0][j] = dp[0][j - 1] + grid[0][j]',
              'dp[i][0] = dp[i - 1][0] + grid[i][0]',
              'dp[i][j] = prev + grid[i][j]',
            ],
            note: 'C++ 动态开 vector 填 INT_MAX，切勿定长 f[110] 越界',
          },
        },
        narration: [
          '代码走通了，默写边界最容易漏掉首行首列前缀和，或把哨兵填成 0。拿 2×2 网格压测：边界留 0 会让 min 误选 0 错算成 1。',
          '务必单独累加首行首列；若用外圈哨兵表，哨兵必须填正无穷且动态开表。',
        ],
      },
      act5: {
        badge: '识别信号：单向网格最小代价 · 迁移 #62 / #120',
        formula: 'dp[i][j] = min(上, 左) + grid[i][j]',
        verdict: '时间 O(mn) · 空间 O(mn)→O(n)',
        narration: [
          '看到单向网格求最小代价，立刻按行累计 DP，比较累计最小和而非眼前单格。',
          '时间 O(mn)，滚动压缩空间 O(n)，外圈哨兵切记填正无穷。',
        ],
      },
    },
  },

  // #5 最长回文子串
  {
    id: 5,
    pitfall: '区间 DP 绝不能只比首尾相等而漏查内层 dp[l+1][r-1]，更不能把 idx+len-1<n 写成 idx<n 导致越界，或循环内反复 substr 拖慢；改用 2n-1 个奇偶中心外扩更简且 O(1) 空间。',
    videoOutro: '你这道题曾踩坑九次，从只比首尾漏查内层到下标越界，最后区间 DP 虽通过却因反复切片耗了一千多毫秒。面试改用奇偶中心扩展，退循环后长度取右减左减一，O(n²) 时间 O(1) 空间。',
    personal: {
      stats: {
        total: 12,
        accepted: 3,
        failed: 9,
        breakdown: { 'Runtime Error': 1, 'Wrong Answer': 6, 'Compile Error': 2 },
        langs: ['C++'],
        lastDate: '2024-09-13',
      },
      hasOwnComment: true,
      intuitionCue: '你的原注释：「// dpij 表示 s[i:j] 是否为回文串」「// 边界：dp[i][i] = 1, dp[i][i+1] = s[i]==s[i+1] ? 1 : 0」——回文像洋葱，外皮相等还不够，剥开一层的内核 dp[i+1][j-1] 也必须是回文，或者干脆从洋葱芯向外对称扩！',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-13',
          runtime: '1292 ms',
          memory: '514 MB',
          percentile: '击败 5% 时间',
          approach: '开 bool dp[1010][1010] 先把长度 1 和长度 2 的回文边界打底，再按长度 len=3..n 外层递推，首尾相等时直接继承内层 dp[idx+1][idx+len-2]，命中就用 s.substr 更新 ans。',
          code: "class Solution {\npublic:\n    string longestPalindrome(string s) {\n        bool dp[1010][1010] = {0};\n        // dpij 表示 s[i:j] 是否为回文串\n        int n = s.size();\n        string ans = s.substr(0, 1);\n        for (int i = 0; i < n; i ++ ) dp[i][i] = 1;\n        for (int i = 0; i < n - 1; i ++ ) \n            if (s[i] == s[i + 1]) {\n                ans = s.substr(i, 2);\n                dp[i][i+1] = 1;\n            }\n        \n        for (int len = 3; len <= n; len ++ ) {\n            for (int idx = 0; idx + len - 1 < n; idx ++ ) {\n                if (s[idx] != s[idx + len - 1]) {\n                    dp[idx][idx + len - 1] = 0;\n                    continue;\n                }\n                dp[idx][idx + len - 1] = dp[idx + 1][idx + len - 2];\n                if (dp[idx][idx + len - 1]) {\n                    ans = s.substr(idx, len);\n                }\n            }\n        }\n        return ans;\n    }\n};",
        },
      ],
      mistakes: [
        {
          status: 'Runtime Error',
          date: '2024-09-13',
          passed: '16 / 142',
          testcase: '输入: "aacabdkacaa" | 预期: "aca" | AddressSanitizer: stack-buffer-overflow',
          whatWentWrong: '内层循环条件错写成 idx < n 而非 idx + len - 1 < n，访问 s[idx+len-1] 触发 ASan 栈越界；同时误把连续回文子串写成了不连续回文子序列的 dp[idx+1][r-1]+2 转移。',
          howFixed: '把内层上界修为 idx + len - 1 < n，改回布尔型 dp[idx][r] = dp[idx+1][r-1]，并把长度 1 和长度 2 独立初始化后从 len = 3 起递推。',
          snippet: 'for (int len = 2; len <= n; len ++ ) {\n    for (int idx = 0; idx < n; idx ++ ) {\n        if (s[idx] == s[idx + len - 1]) {\n            dp[idx][idx + len - 1] = max(dp[idx][idx + len - 1], dp[idx + 1][idx + len -2] + 2);',
        },
        {
          status: 'Wrong Answer',
          date: '2024-04-21',
          passed: '71 / 142',
          testcase: '输入: "aacabdkacaa" | 输出: "aacabdkacaa" | 预期: "aca"',
          whatWentWrong: '核心转移写成 s[idx]==s[idx+len-1] ? 1 : 0，彻底漏掉了内层子串 dp[idx+1][idx+len-2] 也必须为回文的前提，导致只要首尾同为 a 就把整串错判为回文。',
          howFixed: '先判首尾不等直接置 0，相等时必须令 dp[idx][idx+len-1] = dp[idx+1][idx+len-2]，仅在结果为 true 时才更新最长答案。',
          snippet: 'for (int len = 3; len <= s.size(); len ++ ) {\n    for (int idx = 0; idx + len - 1 < s.size(); idx ++ ) {\n        dp[idx][idx+len-1] = (s[idx] == s[idx + len - 1] ? 1: 0);',
        },
        {
          status: 'Compile Error',
          date: '2024-04-03',
          passed: '0 / 4',
          testcase: 'Compile Error: no viable conversion from \'char\' to \'string\' at string ans = s[0];',
          whatWentWrong: 'C++ 不能直接用单个 char 构造 std::string；同一草稿还暗藏三处逻辑坑：slen < s.size() 漏掉整串、idx+slen < s.size() 漏末字符、未检查 dp 值为真就更新 ans。',
          howFixed: '改用 string ans = s.substr(0, 1) 初始化，循环边界改为 len <= n 且 idx + len - 1 < n，并把 ans 更新放进 if(dp[idx][r]) 保护内。',
          snippet: 'string ans = s[0];\n...\nfor (int slen = 3; slen < s.size(); slen ++ ) {\n    for (int idx = 0; idx + slen < s.size(); idx ++ ) {',
        },
      ],
      comparison: {
        myStyle: '区间 bool DP 先打底长 1、长 2 再按 len=3..n 推进，结构清晰；但循环内每次命中都调用 s.substr 拷贝新串，拖出 1292 ms 和 514 MB 峰值。',
        optimalDiff: '简洁最优解用中心扩展双指针枚举 2n-1 个奇偶中心，只记录最优 (start, size) 末尾切片一次，同样 O(n²) 时间却把辅助空间压到 O(1) 且快几十倍。',
        recommendation: '你在这题区间 DP 上踩过 9 次坑（越界、漏内层、substr 反复拷贝）；面试强烈建议切中心扩展，代码砍半、零二维表、只需记住退出循环后长 r-l-1、起点 l+1。',
      },
    },
    filmScript: {
      act1: {
        badge: '中心扩展双指针 · n ≤ 1000',
        goal: '目标：在 "cabbad" 中找出最长的连续回文子串',
        visual: {
          type: 'array-tape',
          label: 's',
          cells: ['c', 'a', 'b', 'b', 'a', 'd'],
          tones: ['sand', 'sage', 'sage', 'sage', 'sage', 'sand'],
          verdictTag: 'abba ✓',
          spans: [
            { from: 1, to: 4, on: 'cell', dir: 'down', text: '最长连续回文 "abba"（长 4）', tone: 'sage' },
          ],
        },
        bottleneck: [
          '枚举所有子串 [l, r] 有 O(n²) 个，每段再花 O(n) 检验',
          '内层对称性被反复重验 → O(n³) ≈ 10⁹ 次超时！',
        ],
        brute: {
          title: '三层暴力枚举校验',
          hint: 'for l: for r: check_pal(s[l:r+1])',
          cost: 'O(n³) ≈ 10⁹ 次超时',
          caption: '内层回文反复重算',
        },
        narration: [
          '第 5 题要找出字符串中最长的连续回文子串，比如 cabbad 里最长的是中间的 abba。',
          '暴力枚举全部起止区间再逐个校验，内层对称段会被反复重查，时间高达 O(n³) 必然超时。',
        ],
      },
      act2: {
        heading: '核心推导：2n−1 个奇偶中心，由内向外对称扩',
        visual: {
          type: 'array-tape',
          label: '扩',
          cells: ['c', 'a', 'b', 'b', 'a', 'd'],
          tones: ['coral', 'sage', 'sky', 'sky', 'sage', 'coral'],
          pointers: { 0: 'c≠d停', 5: 'c≠d停' },
          spans: [
            { from: 2, to: 3, on: 'cell', dir: 'down', text: '偶间隙 (2,3): b=b', tone: 'sky' },
            { from: 1, to: 4, on: 'cell', dir: 'down', text: '外扩 (1,4): a=a → 有效长 5−0−1 = 4', tone: 'sage' },
          ],
        },
        sideCard: {
          title: '奇偶双中心',
          rows: [
            { text: '奇数串：中心在字符 (i, i)' },
            { text: '偶数串：中心在间隙 (i, i+1)', tone: 'sky' },
            { text: '共 2n−1 个中心，零 DP 表', tone: 'sage' },
            { text: '停机长 = right − left − 1', tone: 'coral', mono: true },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '退出 while 时左右均已多迈一步：有效回文在开区间 (left, right)，起点 left+1、长 right−left−1',
        },
        narration: [
          '回文像洋葱，去掉首尾相同字符里面依然对称。枚举全部 2n 减 1 个单字符与双字符间隙中心，由内向外同步扩张。',
          '看 cabbad 的二三间隙：先配对两个 b，再外扩配对两个 a，直到零号位 c 不等于五号位 d 才停下。',
          '停机时左右指针都多迈了一步，所以有效长度是 right 减 left 减一，起点是 left 加一。',
        ],
      },
      act3Intro: '用 cabbad 走一遍十二行中心扩展代码，看清 c 不等 d 如何收尾。',
      act4: {
        heading: '边界压测：L9-L11 写错成 right − left + 1！',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例："cabbad" 停在 left=0, right=5',
          miniVisual: {
            type: 'array-tape',
            cells: ['c', 'a', 'b', 'b', 'a', 'd'],
            tones: ['coral', 'sage', 'sage', 'sage', 'sage', 'coral'],
            pointers: { 0: 'left', 5: 'right' },
            spans: [
              { from: 1, to: 4, on: 'cell', dir: 'down', text: '仅 [1..4] 合法，0 与 5 已失配！', tone: 'coral' },
            ],
          },
          failMsg: '把已失配的 c、d 也算进去，长度错算成 6！',
          wrong: {
            tag: 'L9-11 闭区间误算（曾踩 WA）',
            lines: [
              'length = right - left + 1',
              'start, size = left, length',
            ],
          },
          right: {
            tag: 'L9-11 正解（开区间内缩两格）',
            lines: [
              'length = right - left - 1',
              'if length > size:',
              '    start, size = left + 1, length',
            ],
            note: 'L5 必同时枚举偶间隙 (i, i+1)；区间 DP 别漏内层校验',
          },
        },
        narration: [
          '代码走通了，默写第 9 到 11 行最容易把开区间算成闭区间。拿 cabbad 压测：停在 c 和 d 时若算加一，长度会错算成 6。',
          '退出循环时左右两端已经失配，务必减一算长度、left 加一当起点，且第 5 行别漏偶间隙。',
        ],
      },
      act5: {
        badge: '识别信号：连续回文子串 · 迁移 #647 / #131',
        formula: '中心 (i,i)/(i,i+1) 外扩 → 长 r−l−1',
        verdict: '时间 O(n²) · 空间 O(1)',
        narration: [
          '看到连续回文子串，首选 2n 减 1 个奇偶中心外扩，零二维表也不用反复切片。',
          '时间 O(n²)、辅助空间 O(1)，改累加计数直接通杀第 647 题。',
        ],
      },
    },
  },

  // #1143 最长公共子序列
  {
    id: 1143,
    pitfall: '公共子序列允许跳过字符，末尾不等时必须继承 max(上, 左) 而非清零（清零求的是连续子串）；注意 dp[i][j] 表示前 i、j 位前缀，滚动数组压缩空间时必须提前用 prev 备份左上角旧值。',
    videoOutro: '你这道题两次提交全一遍通过，注释里先写清两分支方程再填 1-based 零哨兵表，29 毫秒击败七成六。记住相等沿左上加一、不等取上左最大，滚动压缩别漏备份左上角；时空 O(mn)。',
    personal: {
      stats: {
        total: 2,
        accepted: 2,
        failed: 0,
        breakdown: {},
        langs: ['C++'],
        lastDate: '2024-09-13',
      },
      hasOwnComment: true,
      intuitionCue: '你的原注释：「// 如果 text1[i] == text2[j]，则 dp[i][j] = max(dp[i][j], dp[i-1][j-1]+1) / else，dp[i][j] = max(dp[i-1][j], dp[i][j-1])」——两串对齐看尾巴：同尾手拉手沿左上加一，不同就各让一步挑更大前缀！',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-13',
          runtime: '29 ms',
          memory: '11.9 MB',
          percentile: '击败 76% 时间',
          approach: '开 1-based 零哨兵表 dp[1010][1010]={0}，外层遍历 text1[i-1]、内层遍历 text2[j-1]：相等走左上 dp[i-1][j-1]+1，不等取 max(dp[i-1][j], dp[i][j-1]) 并同步维护 ans。',
          code: "class Solution {\npublic:\n    int longestCommonSubsequence(string text1, string text2) {\n        // dpij 表示以 text1[i] 结尾的字符串和以 text2[j] 结尾的字符串的最长公共子序列长度\n        // 如果 text1[i] == text2[j]，则 dp[i][j] = max(dp[i][j], dp[i-1][j-1]+1)\n        // else，dp[i][j] = max(dp[i-1][j], dp[i][j-1])\n        int n = text1.size(), m = text2.size();\n        int dp[1010][1010] = {0};\n        int ans = 0;\n        for (int i = 1; i <= n; i ++ ) {\n            for (int j = 1; j <= m; j ++ ) {\n                if (text1[i - 1] == text2[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1;\n                else dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);\n                ans = max(ans, dp[i][j]);\n            }\n        }\n        return ans;\n    }\n};",
        },
      ],
      mistakes: [
        {
          onceAc: true,
          status: '一次通过',
          date: '2024-09-13',
          passed: '',
          testcase: '',
          whatWentWrong: '先写注释敲定两分支状态转移，再用 1-based 零哨兵数组避开空前缀特判，精准执行相等走左上加一、不等继承上左最大，两次提交全一遍过（29 ms 击败 76%）。',
          howFixed: '复刷注意概念区分：dp[i][j] 实为“前 i、j 位前缀”而非“必须以末位结尾”（改最长公共子串时 else 才清零）；遇串长超 1000 记得改动态 vector 防栈数组越界。',
        },
      ],
      comparison: {
        myStyle: '注释先理清方程再落 1-based 零哨兵数组，转移精准无多余分支，29 ms 击败 76% 且两次零失误通过。',
        optimalDiff: '与简洁最优解同为 O(mn) 时空且转移方程完全一致；由于 dp[i][j] 单调不减，其实直接返回 dp[n][m] 即可省掉 ans 变量，动态开表也更安全。',
        recommendation: '你这套 LCS 骨架已非常稳固，可直接作双串 DP 模板复用；面试若追问空间优化，记住短串放列并用 prev 备份覆写前的 dp[j] 就能降到 O(min(m, n))。',
      },
    },
    filmScript: {
      act1: {
        badge: '双串前缀 DP · m, n ≤ 1000',
        goal: '目标：从 "abc" 与 "ac" 中找最长公共子序列（可跳过）',
        visual: {
          type: 'array-tape',
          label: 'text1',
          cells: ['a', 'b', 'c'],
          tones: ['sage', 'sand', 'sage'],
          verdictTag: 'LCS = 2 ✓',
          spans: [
            { from: 0, to: 2, on: 'cell', dir: 'down', text: '跳过 b 留 "ac"，与 text2="ac" 匹配', tone: 'sage' },
          ],
        },
        bottleneck: [
          '子序列可任意跳过字符，长 m 串共有 2^m 个子序列',
          '逐个双指针匹配 → O(n·2^m)，长度 30 即超时！',
        ],
        brute: {
          title: '暴力枚举所有子序列',
          hint: '枚举 2^m 个子序列逐一检验',
          cost: 'O(n·2^m) 指数级超时',
          caption: 'm=1000 远超计算极限',
        },
        narration: [
          '第 1143 题求两个字符串的最长公共子序列，允许跳过字符但须保持相对顺序，abc 与 ac 答案是 2。',
          '暴力枚举全部子序列高达 2 的 m 次方种，长度刚过三十就会直接超时。',
        ],
      },
      act2: {
        heading: '核心推导：对齐前缀末尾，相等左上 +1、不等取最大',
        visual: {
          type: 'matrix-flow',
          axes: { rows: ['∅', 'a', 'b', 'c'], cols: ['∅', 'a', 'c'] },
          grid: [
            [0, 0, 0],
            [0, 1, 1],
            [0, 1, 1],
            [0, 1, 2],
          ],
          tones: { '0,0': 'sky', '1,1': 'sage', '2,1': 'mustard', '3,2': 'sage' },
          arrows: [
            { from: [0, 0], to: [1, 1], tone: 'sage' },
            { from: [1, 1], to: [2, 1], tone: 'sky' },
            { from: [2, 1], to: [3, 2], tone: 'coral' },
          ],
        },
        sideCard: {
          title: '末尾二分支',
          rows: [
            { text: 'a == b：沿左上 +1 防复数', tone: 'sage' },
            { text: 'a != b：至少舍一端', tone: 'sky' },
            { text: 'max(上, 左) 继承已有', tone: 'sky', mono: true },
            { text: 'c = c → dp[2][1]+1 = 2 ✓', tone: 'coral' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '多开一行一列 0 哨兵表空前缀；同尾走左上 dp[i-1][j-1]+1，异尾取 max(上, 左) 切勿清零',
        },
        narration: [
          '把两串前缀放进二维表的行与列，多开一行一列零哨兵代表空前缀，每格只盯当前两前缀末尾字符。',
          '末尾相同比如两个 a 或两个 c，必须从左上角加一防重复计数；末尾不同至少舍弃一端，取上方与左方较大值继承。',
        ],
      },
      act3Intro: '拿 abc 和 ac 填一遍零哨兵表，同步对照右侧十一行代码。',
      act4: {
        heading: '边界压测：L5-L6 漏写 1-based 起点直接错位！',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：text1="a", text2="a"（预期 1）',
          miniVisual: {
            type: 'matrix-flow',
            axes: { rows: ['0', '1'], cols: ['0', '1'] },
            grid: [
              [1, 0],
              [0, 0],
            ],
            tones: { '0,0': 'coral', '1,1': 'coral' },
            arrows: [
              { from: [1, 1], to: [0, 0], tone: 'coral' },
            ],
          },
          failMsg: 'i=0 覆写哨兵且绕到 dp[-1]，表尾错留 0！',
          wrong: {
            tag: 'L5-6 漏写起始 1（0-based 错位）',
            lines: [
              'for i, a in enumerate(text1):',
              '    for j, b in enumerate(text2):',
              '        if a == b: dp[i][j] = dp[i - 1][j - 1] + 1',
            ],
          },
          right: {
            tag: 'L5-8 正解（1-based 对齐零哨兵）',
            lines: [
              'for i, a in enumerate(text1, 1):',
              '    for j, b in enumerate(text2, 1):',
              '        if a == b: dp[i][j] = dp[i - 1][j - 1] + 1',
            ],
            note: '手写下标必取 text1[i-1]；不等切勿清零（清零是子串）',
          },
        },
        narration: [
          '代码走通了，默写第 5、6 行最容易漏写 enumerate 的起始 1。拿单字符 a 与 a 压测：i 从 0 起步会覆写哨兵，表尾反留 0。',
          '务必让 dp 的 1 到 m 严格对齐字符下标 0 到 m 减一，且不等分支取最大而非清零。',
        ],
      },
      act5: {
        badge: '识别信号：双串非连续匹配 · 迁移 #72 / #516',
        formula: '同：dp[i-1][j-1]+1 ｜ 异：max(上, 左)',
        verdict: '时间 O(mn) · 空间 O(mn)→O(n)',
        narration: [
          '看到两个串找不连续的公共部分，建一张从 1 开始、外圈补 0 的表：相同走左上加一，不同取上和左的较大值。',
          '时间 O(mn)；较短的串放在列上，滚动后空间只要 O(n)。',
        ],
      },
    },
  },

  // #72 编辑距离
  {
    id: 72,
    pitfall: '编辑距离空串边界绝不是全零，而是首行 0..n 插入与首列 0..m 删除；字符相等直接抄左上角即可，无需额外比较对角距离；滚动压缩时既要每行重置 dp[0]=i，也要备份左上角 prev。',
    videoOutro: '你这道困难题三次提交全部通过，7 毫秒击败七成八，边界和三方向转移完全准确。下次精简掉相等分支的多余比较与重复项，牢记上删左插左上替与递增边界；时间 O(mn)，滚动空间 O(n)。',
    personal: {
      stats: {
        total: 3,
        accepted: 3,
        failed: 0,
        breakdown: {},
        langs: ['C++'],
        lastDate: '2024-09-13',
      },
      hasOwnComment: true,
      intuitionCue: '你的原注释：「// dpij：分别以word1[i-1]、word2[j-1]结尾的字符串的编辑距离」——把所有改字动作都押到前缀最后一位结算：删尾找正上、插尾找正左、换尾找左上，尾同就白嫖左上角！',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-13',
          runtime: '7 ms',
          memory: '12.5 MB',
          percentile: '击败 78% 时间',
          approach: '动态开 (n+1)×(m+1) 表并将空串边界初始化为 dp[i][0]=i、dp[0][j]=j、dp[0][0]=0；末尾相等沿用 dp[i-1][j-1]（附带冗余对角比较），不等则对上、左、左上三格取最小加一。',
          code: "class Solution {\npublic:\n    int minDistance(string word1, string word2) {\n        // dpij：分别以word1[i-1]、word2[j-1]结尾的字符串的编辑距离\n        int n = word1.size(), m = word2.size();\n        vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0x3f3f3f3f));\n        for (int i = 1; i <= n; i ++ ) dp[i][0] = i;\n        for (int i = 1; i <= m; i ++ ) dp[0][i] = i;\n        dp[0][0] = 0;\n        for (int i = 1; i <= n; i ++ ) {\n            for (int j = 1; j <= m; j ++ ) {\n                if (word1[i - 1] == word2[j - 1]) {\n                    dp[i][j] = dp[i-1][j-1];\n                    if (i > j) dp[i][j] = min(dp[i][j], i - j + dp[j][j]);\n                    else dp[i][j] = min(dp[i][j], j - i + dp[i][i]);\n                } else {\n                    dp[i][j] = min({dp[i-1][j-1], dp[i-1][j-1], dp[i-1][j], dp[i][j-1]}) + 1;\n                }\n            }\n        }\n        return dp[n][m];\n    }\n};",
        },
      ],
      mistakes: [
        {
          onceAc: true,
          status: '一次通过',
          date: '2024-09-13',
          passed: '',
          testcase: '',
          whatWentWrong: '牢牢把握了空串边界递增初始化（dp[i][0]=i、dp[0][j]=j）与三方向转移（删、插、替），作为困难题三次提交全部通过且最新 7 ms 击败 78%。',
          howFixed: '复刷可删掉两处笔误冗余：相等分支里 i-j+dp[j][j] 恒不优于 dp[i-1][j-1]，以及 else 中重复写了两次 dp[i-1][j-1]；切滚动数组时切记每行更新 dp[0]=i 并留 prev。',
        },
      ],
      comparison: {
        myStyle: '动态 vector 开表且边界初始化极稳，7 ms 击败 78%；只是相等分支多写了两条冗余对角比较，else 的 min 列表也重复列了一次 dp[i-1][j-1]。',
        optimalDiff: '简洁最优解在字符相等时只写 dp[i][j]=dp[i-1][j-1]，不等时对上、左、左上三格取最小加一；两者同为 O(mn) 时空，精简版更易白板口述。',
        recommendation: '你的边界与三方向核心已经完全正确，复习直接记精简版“同抄左上、异取 1+min(上删,左插,左上替)”；顺便练熟如何从 dp 表回溯输出具体编辑步骤。',
      },
    },
    filmScript: {
      act1: {
        badge: '双串编辑 DP · m, n ≤ 500',
        goal: '目标：用最少插入、删除、替换把 "cat" 变成 "cut"',
        visual: {
          type: 'array-tape',
          label: 'word1',
          cells: ['c', 'a', 't'],
          tones: ['sage', 'coral', 'sage'],
          verdictTag: '→ cut',
          spans: [
            { from: 1, to: 1, on: 'cell', dir: 'down', text: '替 a→u (1步)', tone: 'coral' },
          ],
        },
        bottleneck: [
          '每一步都能选删、插、替三种操作，位置任意',
          '递归三叉暴搜 → O(3^(m+n)) 指数级爆炸！',
        ],
        brute: {
          title: '三叉递归暴搜操作',
          hint: 'dfs 枚举删/插/替全部操作序列',
          cost: 'O(3^(m+n)) 指数超时',
          caption: '相同前缀对反复重算',
        },
        narration: [
          '第 72 题允许插入、删除或替换字符，求把 word1 变成 word2 的最少步数，比如 cat 变 cut 只需 1 步。',
          '任意位置都能试三种改动，直接三叉暴搜会呈 3 的幂次爆炸。',
        ],
      },
      act2: {
        heading: '核心推导：三类编辑精准映射到网格三个邻居',
        visual: {
          type: 'matrix-flow',
          axes: { rows: ['∅', 'c', 'a', 't'], cols: ['∅', 'c', 'u', 't'] },
          grid: [
            [0, 1, 2, 3],
            [1, 0, 1, 2],
            [2, 1, 1, 2],
            [3, 2, 2, 1],
          ],
          tones: {
            '0,0': 'sky', '0,1': 'sky', '0,2': 'sky', '0,3': 'sky',
            '1,0': 'sky', '2,0': 'sky', '3,0': 'sky',
            '1,1': 'sage', '1,2': 'mustard', '2,1': 'mustard',
            '2,2': 'coral', '3,3': 'sage',
          },
          arrows: [
            { from: [1, 2], to: [2, 2], tone: 'sky' },
            { from: [2, 1], to: [2, 2], tone: 'mustard' },
            { from: [1, 1], to: [2, 2], tone: 'coral' },
            { from: [2, 2], to: [3, 3], tone: 'sage' },
          ],
        },
        sideCard: {
          title: 'ca → cu 三选一',
          rows: [
            { text: '↑ 上格 +1 = 删 a（2 步）', tone: 'sky' },
            { text: '← 左格 +1 = 插 u（2 步）', tone: 'mustard' },
            { text: '↖ 左上 +1 = 替 u（1 步）', tone: 'coral' },
            { text: '尾同 t=t → 0 代价抄左上', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '上删 word1 尾、左插 word2 尾、左上替换尾；空串变长 j 须插 j 次，边界必为 0..n 与 0..m',
        },
        narration: [
          '拿 ca 变成 cu 来看，只盯最后一步。从上格来是删掉 a，从左格来是插入 u，从左上来是把 a 换成 u，三者取最小，只要 1 步。',
          '末尾都是 t，就直接抄左上角，不花代价。空串变成长度 3 的串要插 3 次，所以首行首列填 0 到长度。',
        ],
      },
      act3Intro: '拿 cat 变 cut 走一遍表格，对照右侧代码。',
      act4: {
        heading: '边界压测：L4-L5 切忌把空串边界全初始化成 0！',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：word1="", word2="abc"（预期 3）',
          miniVisual: {
            type: 'matrix-flow',
            axes: { rows: ['∅'], cols: ['∅', 'a', 'b', 'c'] },
            grid: [
              [0, 0, 0, 0],
            ],
            tones: { '0,0': 'sand', '0,1': 'coral', '0,2': 'coral', '0,3': 'coral' },
          },
          failMsg: '全零表未进入循环，直接错返 dp[0][3] = 0！',
          wrong: {
            tag: 'L4-5 照搬 LCS 全零初始化',
            lines: [
              'dp = [[0] * (n + 1) for _ in range(m + 1)]',
            ],
          },
          right: {
            tag: 'L4-5 正解（空串边界必为 0..m / 0..n）',
            lines: [
              'dp = [[i] + [0] * n for i in range(m + 1)]',
              'dp[0] = list(range(n + 1))',
            ],
            note: '相等直接抄左上即可；滚动压缩别忘每行更新 dp[0] = i',
          },
        },
        narration: [
          '默写第 4、5 行最容易受 LCS 影响把表全置 0。拿空串变 abc 压测：循环不进，错返 0 而非 3。',
          '牢记首行填 0 到 n、首列填 0 到 m，代表空串纯插入与纯删除代价。',
        ],
      },
      act5: {
        badge: '识别信号：双串最少改字步数 · 迁移 #1143 / #583',
        formula: '同：左上 ｜ 异：1+min(上删, 左插, 左上替)',
        verdict: '时间 O(mn) · 空间 O(mn)→O(n)',
        narration: [
          '看到两个串求最少编辑步数，记住三个方向：上格是删，左格是插，左上是替换，首行首列从 0 往上数。',
          '时间 O(mn)；较短的串放在列上，滚动后空间只要 O(n)。',
        ],
      },
    },
  },

  // #136 只出现一次的数字
  {
    id: 136,
    pitfall: '全员异或严格依赖“其余数均出现偶数次”的前提，若改为出现三次（#137）或有两个落单数（#260）直接异或会失效；此外 Python 提交前别遗留循环内调试 print，否则会把耗时拖慢几十倍。',
    videoOutro: '你从 C、C++ 到 Python3 六连一次通过，异或抵消已经炉火纯青；唯独最新代码里多留了一行调试 print 把耗时拖到 79 毫秒。删掉它就是 O(n) 时间 O(1) 空间的教科书答案。',
    personal: {
      stats: {
        total: 6,
        accepted: 6,
        failed: 0,
        breakdown: {},
        langs: ['Python3', 'C++', 'C'],
        lastDate: '2025-12-25',
      },
      hasOwnComment: false,
      intuitionCue: '把异或当成按位拨动的电灯开关：同一盏灯连按两次必回到原状，哪怕两下隔着十万八千里；全数组按完一遍，成对数字全熄灭，亮着的灯就是唯一落单的数！',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-12-25',
          runtime: '79 ms',
          memory: '18.7 MB',
          percentile: '击败 5% 时间',
          approach: '从零元 ans=0 起步遍历 nums 执行 ans = ans ^ i，借异或自反律消去全部成对元素（注：循环内遗留的一行 print(i, ans) 是 79 ms 耗时的主因）。',
          code: "class Solution:\n    def singleNumber(self, nums: List[int]) -> int:\n        ans = 0\n        for i in nums:\n            ans = ans ^ i\n            print(i, ans)\n        return ans",
        },
      ],
      mistakes: [
        {
          onceAc: true,
          status: '一次通过',
          date: '2025-12-25',
          passed: '',
          testcase: '',
          whatWentWrong: '从 2022 年 C/C++ 到 2025 年 Python3 连续 6 次全部零失误通过，牢牢锁定了 ans=0 全员异或抵消的 O(n) 时间 O(1) 空间最优骨架。',
          howFixed: '交代码前务必清理调试语句 print(i, ans)（正是逐元素标准输出把耗时拖到 79 ms）；同时牢记 #137 其余三次改按位模 3、#260 两落单数改 lowbit 分组。',
        },
      ],
      comparison: {
        myStyle: '横跨 C、C++、Python3 六连全 AC，最新 Python3 写法直接用 ans = ans ^ i 完成全员抵消，仅多留了一行调试 print(i, ans)。',
        optimalDiff: '简洁最优解去掉 print 并写作 ans ^= x，算法复杂度完全一致（O(n) 时间 O(1) 空间），去掉标准输出 I/O 后耗时能从 79 ms 降回个位数毫秒。',
        recommendation: '本题对你已是肌肉记忆，复习只需提醒自己交卷前清 print，并重点串联 #137（按位模 3 状态机）与 #260（xor & -xor 分组异或）两道面试追问。',
      },
    },
    filmScript: {
      act1: {
        badge: '位运算异或 · 限 O(n) 与 O(1)',
        goal: '目标：找出 [4, 1, 2, 1, 2] 中唯一落单的数字',
        visual: {
          type: 'array-tape',
          label: 'nums',
          cells: [4, 1, 2, 1, 2],
          tones: ['sage', 'sky', 'mustard', 'sky', 'mustard'],
          verdictTag: '唯一 4 ✓',
          spans: [
            { from: 1, to: 3, on: 'cell', dir: 'down', text: '1 成对出现', tone: 'sky' },
            { from: 2, to: 4, on: 'cell', dir: 'down', text: '2 成对出现', tone: 'mustard' },
          ],
        },
        bottleneck: [
          '哈希集合查重占 O(n) 空间 → 违背 O(1) 空间限制',
          '先排序再相邻配对耗 O(n log n) → 违背线性时间！',
        ],
        brute: {
          title: '哈希计数 / 排序配对',
          hint: 'set() 占 O(n) 或 sort() 超线性',
          cost: '无法兼顾 O(n) 与 O(1)',
          caption: '常规容器与排序双双违规',
        },
        narration: [
          '第 136 题数组里除一个数落单外其余全成对出现，要求线性时间且常数空间找出它。',
          '哈希集合要占 O(n) 空间，先排序又超出线性时间，常规容器和排序双双不达标。',
        ],
      },
      act2: {
        heading: '核心推导：异或按位模 2，成对数字隔空自动清零',
        visual: {
          type: 'hash-complement',
          items: [4, 1, 2, 1, 2],
          activeIdx: 0,
          buckets: [
            { key: '0 ⊕ 4', val: '4', hit: true },
            { key: '1 ⊕ 1', val: '0' },
            { key: '2 ⊕ 2', val: '0' },
          ],
          links: [
            { itemIdx: 0, bucketIdx: 0, label: '留 4', hit: true },
            { itemIdx: 1, bucketIdx: 1, label: '归 0' },
            { itemIdx: 3, bucketIdx: 1 },
            { itemIdx: 2, bucketIdx: 2 },
            { itemIdx: 4, bucketIdx: 2, label: '归 0' },
          ],
        },
        sideCard: {
          title: '异或三大律',
          rows: [
            { text: '自反律：a ^ a = 0', tone: 'sky', mono: true },
            { text: '零元律：a ^ 0 = a', tone: 'sage', mono: true },
            { text: '满足交换律与结合律' },
            { text: '顺序无关，成对全灭 ✓', tone: 'coral' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '从零元 ans = 0 起步全员连环异或：偶数次干扰项按位抵消归零，负数补码同样严格成立',
        },
        narration: [
          '异或本质上是二进制按位模 2 加法，同一位按两次开关必定归零，而且满足交换律和结合律。',
          '全数组连环异或等价于先让成对数字隔空抵消：1 异或 1 得 0，2 异或 2 得 0，最后 0 异或 4 只剩唯一落单的 4。',
        ],
      },
      act3Intro: '用 [4, 1, 2, 1, 2] 看二进制位如何逐个翻转再隔空抵消。',
      act4: {
        heading: '约束压测：为何绝不能用哈希集合或排序蒙混？',
        visual: {
          type: 'bug-diff',
          caseTitle: '约束例：nums = [-2, 3, 3]（结果对，但空间 O(n)）',
          miniVisual: {
            type: 'array-tape',
            label: 'nums',
            cells: [-2, 3, 3],
            tones: ['coral', 'sage', 'sage'],
            spans: [
              { from: 0, to: 2, on: 'cell', dir: 'down', text: '补码异或同样抵消：3^3=0 留 -2', tone: 'sage' },
            ],
          },
          failMsg: '哈希表空间 O(n) 违规，排序超线性且改输入！',
          wrong: {
            tag: '常见偷懒写法（违背时空双硬约束）',
            lines: [
              'seen = set()  # 空间 O(n) 超标！',
              'for x in nums: seen ^= {x}',
            ],
          },
          right: {
            tag: 'L3-5 正解（单变量 O(1) 异或）',
            lines: [
              'ans = 0',
              'for x in nums:',
              '    ans ^= x',
            ],
            note: '交卷删循环 print；其余现 3 次改按位模 3（#137）',
          },
        },
        narration: [
          '代码虽只有六行，但面试切忌图省事写哈希或排序。拿含负数的 -2、3、3 压测：哈希空间 O(n) 超标，排序超线性还改原数组。',
          '从零元 ans 等于 0 起步连环异或，正负补码同样适用，交卷别忘清理调试打印。',
        ],
      },
      act5: {
        badge: '识别信号：成对抵消找唯一 · 迁移 #137 / #260',
        formula: 'ans = 0；for x in nums: ans ^= x',
        verdict: '时间 O(n) · 空间 O(1)',
        narration: [
          '看到其余全成对出现找唯一落单数，条件反射全员异或，同数自消且顺序无关。',
          '严格 O(n) 时间 O(1) 空间，其余三次记 #137 按位模 3，两落单记 #260。',
        ],
      },
    },
  },

  // #169 多数元素
  {
    id: 169,
    pitfall: '摩尔投票中 cnt 仅是抵消净余额而非真实频次；你先投票再于 cnt==0 置 ans=x,cnt=1 在保证存在多数元素时同样成立，但标准先判零写法更易扩到 #229，且无存在保证时须补一趟核验。',
    videoOutro: '你跨三种语言四次提交全部一次通过，最新 Python3 仅 7 毫秒击败八成四。记住摩尔投票就是异值两两同归于尽，若题目不保证一定存在多数元素记得补一趟计数校验；时间 O(n)、空间 O(1)。',
    personal: {
      stats: {
        total: 4,
        accepted: 4,
        failed: 0,
        breakdown: {},
        langs: ['Python3', 'C++', 'C'],
        lastDate: '2025-12-25',
      },
      hasOwnComment: false,
      intuitionCue: '把数组当成多阵营大混战：只要两方人马不同就一换一同归于尽，因为多数派人数比其余所有阵营加起来还多，不管怎么混战，最后站在场上的唯一活口必是多数派！',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-12-25',
          runtime: '7 ms',
          memory: '18.7 MB',
          percentile: '击败 84% 时间',
          approach: '初始化 ans=nums[0], cnt=0，遍历每个 x 先按同加异减更新 cnt，每当 cnt 归零便立刻令当前 x 接棒为新 ans 并重置 cnt=1，单趟 O(n) 完成多数元素筛选。',
          code: "class Solution:\n    def majorityElement(self, nums: List[int]) -> int:\n        ans, cnt = nums[0], 0\n        for x in nums:\n            if x == ans:\n                cnt += 1\n            else:\n                cnt -= 1\n            \n            if cnt == 0:\n                ans = x\n                cnt += 1\n        return ans",
        },
      ],
      mistakes: [
        {
          onceAc: true,
          status: '一次通过',
          date: '2025-12-25',
          passed: '',
          testcase: '',
          whatWentWrong: '横跨 C、C++、Python3 四次提交全一遍 AC（最新 7 ms 击败 84%），直接手写 O(n) 时间 O(1) 空间的 Boyer-Moore 投票抵消而非退回哈希或排序。',
          howFixed: '记住 cnt 只是净余额非真实频次；你先增减再在 cnt==0 置 ans=x, cnt=1 在保证存在多数元素时恒成立，但遇到 #229（>n/3）或无存在保证时应改先判 cnt==0 再投票并追加验证趟。',
        },
      ],
      comparison: {
        myStyle: '三语言四连一遍过，最新 Python3 仅 7 ms 击败 84%，采用“先增减票数、归零立刻换当前 x 并置 cnt=1”的变体写法。',
        optimalDiff: '标准最优解把 if count == 0 放在增减之前，保证每次归零都严格对应 2k 个元素两两抵消，不重复计当前 x，更容易直接推广到 #229。',
        recommendation: '你这套写法在本题前提下完全正确且极快；面试若追问“无多数元素保证”或“求超 n/3 众数 #229”，切回先判零再投票 + 二趟验证最稳妥。',
      },
    },
    filmScript: {
      act1: {
        badge: '摩尔投票抵消 · 限 O(n) 与 O(1)',
        goal: '目标：找出 [8, 8, 5, 5, 5, 8, 8] 中出现超 n/2 的数',
        visual: {
          type: 'array-tape',
          label: 'nums',
          cells: [8, 8, 5, 5, 5, 8, 8],
          tones: ['sage', 'sage', 'sky', 'sky', 'sky', 'sage', 'sage'],
          verdictTag: '8 占 4/7',
          spans: [
            { from: 0, to: 6, on: 'cell', dir: 'down', text: '8 出现 4 次 > 7÷2（5 仅 3 次）', tone: 'sage' },
          ],
        },
        bottleneck: [
          '哈希表统计频次 → 需要 O(n) 额外空间',
          '排序取中位数 nums[n//2] → O(n log n) 且改数组',
        ],
        brute: {
          title: '哈希计数 / 排序取中',
          hint: 'Counter(nums) 或 sorted(nums)[n//2]',
          cost: '占 O(n) 空间或 O(n log n)',
          caption: '未触及 O(n)+O(1) 理论下界',
        },
        narration: [
          '第 169 题要求找出出现次数严格超过一半的数字，比如 8、8、5、5、5、8、8 里 8 占了 7 个中的 4 个。',
          '哈希统计要 O(n) 空间，排序取中位数又超线性，如何一趟扫描常数空间锁出胜者？',
        ],
      },
      act2: {
        heading: '核心推导：异值一对一抵消，过半多数绝消不光',
        visual: {
          type: 'array-tape',
          label: '对消',
          cells: [8, 8, 5, 5, 5, 8, 8],
          tones: ['sand', 'sand', 'sand', 'sand', 'sky', 'sky', 'sage'],
          pointers: { 6: '唯一活口' },
          spans: [
            { from: 0, to: 3, on: 'cell', dir: 'down', text: '2对消平(票=0)', tone: 'sand' },
            { from: 4, to: 5, on: 'cell', dir: 'down', text: '1对消平(票=0)', tone: 'sky' },
          ],
        },
        sideCard: {
          title: '1 换 1 守恒',
          rows: [
            { text: '任意两异值同归于尽' },
            { text: '每消 1 对至多损 1 个多数', tone: 'sky' },
            { text: '票数归零 → 前缀消平丢弃', tone: 'mustard' },
            { text: '残局中 8 仍严格过半 ✓', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '核心守恒：先判 count == 0 换候选 candidate = x，再同值 +1 异值 -1；count 是净余额非真实频次',
        },
        narration: [
          '多数元素的个数比其余所有数加起来还多。把任意两个不同的数一对一抵消，每次至多消耗一个多数派，残局里它依然过半。',
          '看这组数：前四个两对 8 和 5 消平归零，中间一对 5 和 8 再消平归零，最后留下的必然是多数派 8。',
          '只需维护候选值和净票数余额，先判余额归零换候选，再同加一、异减一。',
        ],
      },
      act3Intro: '用 [8, 8, 5, 5, 5, 8, 8] 对照右侧八行代码，看数值与票数清晰分工。',
      act4: {
        heading: '边界压测：L5-L7 为何必须先判 count == 0 再投票？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：nums = [8, 5, 8]（正确返回 8）',
          miniVisual: {
            type: 'array-tape',
            label: 'nums',
            cells: [8, 5, 8],
            tones: ['coral', 'coral', 'coral'],
            pointers: { 0: '票 −1', 1: '票 −2', 2: '票 −3' },
            spans: [
              { from: 0, to: 2, on: 'cell', dir: 'down', text: 'candidate 始终 None，永不归零！', tone: 'coral' },
            ],
          },
          failMsg: 'count 一路减到 −3 永不归零，最终返回 None！',
          wrong: {
            tag: 'L5-7 顺序写反（先加减后判零）',
            lines: [
              'count += 1 if x == candidate else -1',
              'if count == 0: candidate = x',
            ],
          },
          right: {
            tag: 'L5-7 正解（先判零换候选再计本票）',
            lines: [
              'if count == 0:',
              '    candidate = x',
              'count += 1 if x == candidate else -1',
            ],
            note: '无存在保证或做 #229（>n/3）须补一趟真实频次核验',
          },
        },
        narration: [
          '代码走通了，默写第 5 到 7 行最容易写反，先加减票再判零。拿 8、5、8 压测，候选起初是 None。',
          '三个数都不等于 None，票数一路减到负 3，再也回不到 0，最后返回 None。务必先判零换候选，再计票。',
        ],
      },
      act5: {
        badge: '识别信号：出现超半数众数 · 迁移 #229',
        formula: 'count==0 → candidate=x；同+1 异-1',
        verdict: '时间 O(n) · 空间 O(1)',
        narration: [
          '看到出现次数严格过半找众数，立刻用摩尔投票一对一抵消，先判零换人再加减。',
          '一趟 O(n) 时间 O(1) 空间，迁移 #229 找超 n/3 众数须补核验趟。',
        ],
      },
    },
  },

  // #75 颜色分类
  {
    id: 75,
    pitfall: '切忌用 for 循环遇 2 换右界后顺手自增 i（如 [1,2,0] 会漏查换回的 0），也别把 while idx<=rp 错写成 idx<len(nums) 或写反 1/2 分支导致 rp 不断左移越界崩溃。',
    videoOutro: '你这道题在 C++ 和 Python 上一共踩过五次坑：遇二误增指针、写反一二分流加错写循环上界，最后三指针零毫秒百分百通过。死守小于等于右界与遇二原地复查；时间 O(n)、空间 O(1)。',
    personal: {
      stats: {
        total: 9,
        accepted: 4,
        failed: 5,
        breakdown: { 'Runtime Error': 4, 'Wrong Answer': 1 },
        langs: ['Python3', 'C++'],
        lastDate: '2025-12-25',
      },
      hasOwnComment: false,
      intuitionCue: '把数组想象成三色分拣流水线：lp 左边全归 0、rp 右边全归 2、中间自然是 1；从右边换进来的包裹还没拆封验货，所以把 2 甩去右边后 idx 必须原地站定复查！',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-12-25',
          runtime: '0 ms',
          memory: '17 MB',
          percentile: '击败 100% 时间',
          approach: '用 lp、idx、rp 三指针配合 while idx <= rp 原地一趟划分：遇 0 换到 lp 并右移 lp（若 idx<lp 同步跟进），遇 1 直接 idx+=1，遇 2 换到 rp 后只缩 rp、让 idx 留原地复查。',
          code: "class Solution:\n    def sortColors(self, nums: List[int]) -> None:\n        \"\"\"\n        Do not return anything, modify nums in-place instead.\n        \"\"\"\n        idx, lp, rp = 0, 0, len(nums) - 1\n        while idx <= rp:\n            x = nums[idx]\n            if x == 0:\n                nums[lp], nums[idx] = nums[idx], nums[lp]\n                lp += 1\n                if idx < lp:\n                    idx += 1\n            elif x == 1:\n                idx += 1\n            else:\n                nums[rp], nums[idx] = nums[idx], nums[rp]\n                rp -= 1",
        },
      ],
      mistakes: [
        {
          status: 'Runtime Error',
          date: '2025-12-25',
          passed: '6 / 89',
          testcase: '输入: [1,1] | 预期: [1,1] | IndexError: list index out of range at nums[rp], nums[idx] = ...',
          whatWentWrong: '两处失误叠加：一是把 elif x == 2 和 else 分支写反，误把 1 甩去 rp 且不推进 idx；二是循环写成 idx < len(nums) 而非 idx <= rp，[1,1] 把 rp 一路减成负越界触发 IndexError。',
          howFixed: '将循环条件收紧为 while idx <= rp，改回 elif x == 1: idx += 1 让 1 留中间、else(即 2) 才与 rp 交换并缩减 rp，立刻 0 ms 击败 100%。',
          snippet: 'while idx < len(nums):\n    ...\n    elif x == 2:\n        idx += 1\n    else:\n        nums[rp], nums[idx] = nums[idx], nums[rp]\n        rp -= 1',
        },
        {
          status: 'Wrong Answer',
          date: '2024-09-10',
          passed: '45 / 88',
          testcase: '输入: [1,2,0] | 输出: [1,0,2] | 预期: [0,1,2]',
          whatWentWrong: '使用 for (int i = 0; i <= right && left < right; i++)，遇 2 与 right 交换后 for 仍强制执行 i++，导致 [1,2,0] 把末尾 0 换到下标 1 后直接跨过，输出错成 [1,0,2]。',
          howFixed: '弃用自动递增的 for 改用 while idx <= rp，并严格做到遇 2 交换后只执行 rp -= 1，让扫描指针停在原地检查换回来的未知元素。',
          snippet: 'for (int i = 0; i <= right && left < right; i ++ ) \n    if (nums[i] == 0) { swap(nums[left], nums[i]); left ++ ; }\n    else if (nums[i] == 2) { swap(nums[right], nums[i]); right -- ; }',
        },
      ],
      comparison: {
        myStyle: '最新 Python3 用 lp/idx/rp 荷兰国旗三指针和 while idx <= rp 原地一趟搞定，遇 2 只缩 rp 不动 idx，0 ms 击败 100%。',
        optimalDiff: '与简洁最优解同为 O(n) 单趟 O(1) 空间；你遇 0 时的 if idx < lp: idx += 1 其实可直接写成 idx += 1，因为 [lp, idx) 内全是已检过的 1。',
        recommendation: '你先后踩过 C++ 遇 2 误增 i 和 Python 写反分支+上界越界共 5 坑；复习死记两条铁律：while idx <= rp，以及“0 换左双移、2 换右停步复查”。',
      },
    },
    filmScript: {
      act1: {
        badge: '荷兰国旗三指针 · 原地一趟',
        goal: '目标：仅扫一趟原地把 [2, 0, 2, 1, 1, 0] 排成 0/1/2',
        visual: {
          type: 'array-tape',
          label: 'nums',
          cells: [2, 0, 2, 1, 1, 0],
          tones: ['coral', 'sky', 'coral', 'sage', 'sage', 'sky'],
          verdictTag: '001122',
          spans: [
            { from: 0, to: 5, on: 'cell', dir: 'down', text: '仅含 0 / 1 / 2 三值，要求原地单趟完成', tone: 'sky' },
          ],
        },
        bottleneck: [
          '通用排序 O(n log n) 浪费了只有三种值的结构',
          '计数覆写需扫两趟，且无法原地搬运带载荷对象',
        ],
        brute: {
          title: '排序 / 两趟计数覆写',
          hint: 'nums.sort() 或先计数再覆写两遍',
          cost: 'O(n log n) 或非单趟扫描',
          caption: '无法一趟原地交换收工',
        },
        narration: [
          '第 75 题数组里只有 0、1、2 三种颜色，要求仅扫描一趟、常数空间原地排好序。',
          '通用排序浪费了三值域结构，计数覆写又得扫两趟，必须用三指针把 0 和 2 原地甩到两端。',
        ],
      },
      act2: {
        heading: '核心推导：三指针维护四区间，遇 2 必须停步复查',
        visual: {
          type: 'array-tape',
          label: '四区',
          cells: [0, 1, 2, 0, 2, 2],
          tones: ['sky', 'sage', 'coral', 'sand', 'plum', 'plum'],
          pointers: { 1: 'left', 2: 'i(遇2)', 3: 'right' },
          spans: [
            { from: 0, to: 0, on: 'cell', dir: 'down', text: '全0', tone: 'sky' },
            { from: 1, to: 1, on: 'cell', dir: 'down', text: '全1', tone: 'sage' },
            { from: 2, to: 3, on: 'cell', dir: 'down', text: '待查', tone: 'coral' },
            { from: 4, to: 5, on: 'cell', dir: 'down', text: '全2', tone: 'plum' },
          ],
        },
        sideCard: {
          title: '为何遇 2 不进 i？',
          rows: [
            { text: '遇 0 换 left：换回已查的 1', tone: 'sky' },
            { text: '→ left += 1 且 i += 1', tone: 'sage', mono: true },
            { text: '遇 2 换 right：换回未知数', tone: 'coral' },
            { text: '→ 只缩 right，i 原地复查！', tone: 'coral' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '循环不变量：[0,left) 全 0、[left,i) 全 1、[i,right] 待查、(right,n-1] 全 2；必取 i <= right',
        },
        narration: [
          '用 left、i、right 把数组切成四段：左界前全 0，左界到 i 全 1，右界后全 2，闭区间 i 到 right 待查。',
          '为什么遇 0 能双双右移、遇 2 必须停步？从 left 换回来的，要么是查过的 1，要么就是 i 自己；从 right 换回来的还没查过，必须原地复查！',
        ],
      },
      act3Intro: '拿 [2, 0, 2, 1, 1, 0] 完整走一遍三指针一趟原地划分。',
      act4: {
        heading: '边界压测：L10-L12 遇 2 顺手 i += 1 直接漏 0！',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：nums = [1, 2, 0]（预期 [0, 1, 2]）',
          miniVisual: {
            type: 'array-tape',
            label: '换后',
            cells: [1, 0, 2],
            tones: ['sage', 'coral', 'plum'],
            pointers: { 1: '0未查!', 2: '已归位2' },
            spans: [
              { from: 0, to: 1, on: 'cell', dir: 'down', text: '跳过换回的 0，错留 [1, 0, 2]！', tone: 'coral' },
            ],
          },
          failMsg: '2 换右界后若 i += 1，直接跨过刚换回的 0！',
          wrong: {
            tag: 'L10-12 遇 2 误增 i（曾踩 WA）',
            lines: [
              'elif nums[i] == 2:',
              '    nums[i], nums[right] = nums[right], nums[i]',
              '    right -= 1; i += 1  # 漏查换回的 0!',
            ],
          },
          right: {
            tag: 'L10-12 正解（只缩 right，i 停步复查）',
            lines: [
              'elif nums[i] == 2:',
              '    nums[i], nums[right] = nums[right], nums[i]',
              '    right -= 1',
            ],
            note: '同时 L5 必写 i <= right，切勿写 i < len(nums) 越界',
          },
        },
        narration: [
          '代码走通了，默写第 10 到 12 行最容易遇 2 换右后顺手把 i 加 1。拿反例 1、2、0 压测：换回来的 0 被直接跨过，错留 1、0、2。',
          '死守两条铁律：循环条件取 i 小于等于 right，遇 2 交换后只缩 right 不动 i。',
        ],
      },
      act5: {
        badge: '识别信号：三色原地单趟划分 · 迁移 #283 / 快排',
        formula: '0换left双移 · 1进i · 2换right停步',
        verdict: '时间 O(n) · 空间 O(1)',
        narration: [
          '看到三类元素单趟原地归位，立刻画荷兰国旗四区间：0 换左双移，2 换右停步复查。',
          '单趟 O(n) 时间 O(1) 空间，正是三路快速排序的核心划分。',
        ],
      },
    },
  },

  // #31 下一个排列
  {
    id: 31,
    pitfall: '重复元素下找拐点 k 必须用 nums[k] >= nums[k+1] 带等号（漏等号会让 [5,1,1] 原地自换失败）；交换后必须反转 k+1 到末尾而非 l 到末尾（否则 [1,3,2] 会错成 [2,3,1]）。',
    videoOutro: '你两次解答错误精准踩中本题唯二魔鬼细节：重复数漏等号和把反转起点误写成 l，修正为大于等于与 k 加一后全通过。记住右找拐点、右找大值交换再翻转尾巴；时间 O(n)、原地 O(1)。',
    personal: {
      stats: {
        total: 4,
        accepted: 2,
        failed: 2,
        breakdown: { 'Wrong Answer': 2 },
        langs: ['C++'],
        lastDate: '2024-09-13',
      },
      hasOwnComment: false,
      intuitionCue: '把数字排成里程表想让它刚好大一点点：尾部降序段已经涨到顶，只能往左揪出第一个还没满格的高位 k，换上右边刚好比它大一档的 l，再把降序尾巴整个翻成最小升序！',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-13',
          runtime: '11 ms',
          memory: '14.3 MB',
          percentile: '266/266 全通过',
          approach: '标准三步法：k 从 n-2 左扫跳过 nums[k]>=nums[k+1] 找拐点（k==-1 整体反转返回），l 从 n-1 左扫跳过 nums[l]<=nums[k] 找最小严格大值，swap(k,l) 后 reverse(k+1..end)。',
          code: "class Solution {\npublic:\n    void nextPermutation(vector<int>& nums) {\n        int n = nums.size(), k = n - 2, l = n - 1;\n        while (k >= 0 && nums[k] >= nums[k + 1]) k -- ;\n        if (k == -1) {\n            reverse(nums.begin(), nums.end());\n            return;\n        }\n        while (l > k && nums[l] <= nums[k]) l -- ;\n        swap(nums[l], nums[k]);\n        reverse(nums.begin() + k + 1, nums.end());\n    }\n};",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2024-09-13',
          passed: '231 / 266',
          testcase: '输入: [5,1,1] | 输出: [5,1,1] | 预期: [1,1,5]',
          whatWentWrong: '找最右升序拐点时写成严格大于 nums[k] > nums[k+1]，漏掉了等号；遇到末尾重复的 [5,1,1] 错停在 k=1，随后 l 退到 k 原地自换，未触发整体翻转。',
          howFixed: '补上等号写成 while (k >= 0 && nums[k] >= nums[k + 1]) k -- ;，让非递增平台区全部归入极大后缀，[5,1,1] 正确退到 k=-1 整体反转。',
          snippet: 'while (k >= 0 && nums[k] > nums[k + 1]) k -- ;',
        },
        {
          status: 'Wrong Answer',
          date: '2024-09-13',
          passed: '186 / 266',
          testcase: '输入: [1,3,2] | 输出: [2,3,1] | 预期: [2,1,3]',
          whatWentWrong: '交换 nums[l] 与 nums[k] 后，后缀反转起点误写成 nums.begin() + l 而非 nums.begin() + k + 1；[1,3,2] 换得 [2,3,1] 后只反转了末尾 [1]，漏翻了降序的 [3,1]。',
          howFixed: '把反转起点修正为 reverse(nums.begin() + k + 1, nums.end())，确保拐点 k 右侧整段降序后缀全部翻成最小升序。',
          snippet: 'swap(nums[l], nums[k]);\nreverse(nums.begin()+l, nums.end());',
        },
      ],
      comparison: {
        myStyle: '10 行 C++ 极精炼，两段带等号 while 配 std::swap 与 std::reverse，与 STL std::next_permutation 底层逻辑完全同源。',
        optimalDiff: '与简洁最优解同为 O(n) 时间 O(1) 原地空间；最优解用 i+1 在 i=-1 时恰好等于 0，把全降序特判与普通后缀反转合并成同一段循环。',
        recommendation: '你两次 WA 正好踩全本题仅有的两颗雷（漏等号 >= 与反转起点误用 +l）；复习盯紧这两处再顺手记“上一个排列”镜像变体即可稳拿。',
      },
    },
    filmScript: {
      act1: {
        badge: '字典序原地构造 · 限 O(1) 空间',
        goal: '目标：原地把 [1, 3, 5, 4, 2] 调成刚好大一点的排列',
        visual: {
          type: 'bar-elevation',
          mode: 'line',
          values: [1, 3, 5, 4, 2],
          tones: ['sand', 'sky', 'coral', 'coral', 'coral'],
          pointers: { 4: '降序到顶' },
        },
        bottleneck: [
          '生成全部全排列再按字典序找下一项 → O(n!) 爆炸',
          '尾部 [5, 4, 2] 已单调递减，内部重排绝不可能变大',
        ],
        brute: {
          title: '回溯枚举全排列',
          hint: '生成全部 n! 个排列排序定位',
          cost: 'O(n!) 阶乘级爆炸',
          caption: '且严禁额外数组空间',
        },
        narration: [
          '第 31 题要求原地把数组调成字典序紧挨着的下一个更大排列，比如 1、3、5、4、2 要变成 1、4、2、3、5。',
          '生成全部 n 阶乘种排列直接爆炸，而且尾部 5、4、2 已降序到顶，只在内部重排绝不可能变大。',
        ],
      },
      act2: {
        heading: '核心推导：找最右爬坡点、换最小增量、反转降序尾',
        visual: {
          type: 'bar-elevation',
          mode: 'line',
          values: [1, 3, 5, 4, 2],
          tones: ['sand', 'coral', 'sky', 'sage', 'sky'],
          pointers: { 1: '拐点 i', 3: '最小大值 j' },
        },
        sideCard: {
          title: '三步最小增幅',
          rows: [
            { text: '① 右找首个爬坡 i：3 < 5', tone: 'coral' },
            { text: '② 右找最小大值 j：4 > 3', tone: 'sage' },
            { text: '③ 互换得 [1,4, 5,3,2]', tone: 'sky', mono: true },
            { text: '尾巴仍降序 → 直接双指针反转！', tone: 'coral' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '交换后后缀 5,3,2 依然单调不增，无需 O(n log n) 排序，直接 O(n) 原地反转 i+1..n-1 即最小后缀',
        },
        narration: [
          '想让排列变大且增幅最小，必须保住左侧高位。从右找首个打破降序的拐点 3，再在尾巴从右找首个比 3 大的 4，必是最小增量。',
          '交换 3 和 4 后最妙的是尾巴 5、3、2 依然单调降序，无需排序，直接原地双指针翻成升序 2、3、5 即得正解。',
        ],
      },
      act3Intro: '用 [1, 3, 5, 4, 2] 对照右侧代码，走完三步原地变形。',
      act4: {
        heading: '边界压测：L12 漏翻后缀或起点写错成 j！',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：[1, 3, 2] 换后 [2, 3, 1]（预期 [2, 1, 3]）',
          miniVisual: {
            type: 'array-tape',
            label: '换后',
            cells: [2, 3, 1],
            tones: ['sage', 'coral', 'coral'],
            pointers: { 0: 'i', 2: 'j' },
            spans: [
              { from: 1, to: 2, on: 'cell', dir: 'down', text: '后缀 [3,1] 未翻成升序 [1,3]！', tone: 'coral' },
            ],
          },
          failMsg: '从 j 起翻或漏翻后缀，把 [2,3,1] 留成降序！',
          wrong: {
            tag: 'L12 反转起点错写成 j（曾踩 WA）',
            lines: [
              'nums[i], nums[j] = nums[j], nums[i]',
              'left, right = j, n - 1  # 漏翻 i+1..j',
            ],
          },
          right: {
            tag: 'L12 正解（必从 i + 1 整段翻升序）',
            lines: [
              'nums[i], nums[j] = nums[j], nums[i]',
              'left, right = i + 1, n - 1',
            ],
            note: 'L5/L9 含重复数必带等号 >= 与 <=（防 [5,1,1] 自换）',
          },
        },
        narration: [
          '代码走通了，默写第 12 行最容易把起点错写成 j。拿 1、3、2 压测：换完是 2、3、1，从 j 起翻，尾巴 3、1 没翻成升序。',
          '务必固定从 i 加 1 到末尾整段翻转。两处查找都要带等号，否则遇到重复数会选错位置，甚至越界。',
        ],
      },
      act5: {
        badge: '识别信号：字典序紧邻下一排列 · 迁移 #556',
        formula: '跳过 >= 找拐点 i → 换最小大值 j → 翻 i+1..末',
        verdict: '时间 O(n) · 空间 O(1)',
        narration: [
          '看到求字典序紧邻下一排列，背稳三步曲：右找拐点、换最小大值、整段反转降序尾。',
          '时间 O(n) 原地 O(1)，两处判断必带等号防重复值，直接迁移 #556。',
        ],
      },
    },
  },

  // #287 寻找重复数
  {
    id: 287,
    pitfall: '快慢指针首次相遇点通常不是重复数，必须将一指针重置回起点 0 而非 nums[0]，第二阶段同速前移的二次相遇点才是环入口；另外重复数可能出现三次及以上，求和相减和异或法全部失效。',
    videoOutro: '你这道经典难题只提交一次就一遍 AC，先迈一步避开零等零初判再把快指针归零，写法非常利落。牢记首次相遇不是答案、二阶段必须回起点零同速相遇；不改原数组，时间 O(n)、空间 O(1)。',
    personal: {
      stats: {
        total: 1,
        accepted: 1,
        failed: 0,
        breakdown: {},
        langs: ['C++'],
        lastDate: '2024-09-13',
      },
      hasOwnComment: false,
      intuitionCue: '把每个格子当成写着下一站门牌号的藏宝图：大家指的门牌都在 1 到 n，没人指向 0 号起点，所以 0 必在环外；被两个格子同时指着的重复门牌，正好就是链表环的入口！',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-13',
          runtime: '96 ms',
          memory: '62.4 MB',
          percentile: '击败 5% 时间',
          approach: '把数组建图成静态单链表 i->nums[i]，先初始化 slow=nums[0]、fast=nums[nums[0]] 错开起步避开 0==0 初判，环内相遇后置 fast=0，双方改为每次一步再次相遇即环入口。',
          code: "class Solution {\npublic:\n    int findDuplicate(vector<int>& nums) {\n        int slow = nums[0], fast = nums[nums[0]];\n        while (fast != slow) {\n            fast = nums[nums[fast]];\n            slow = nums[slow];\n        }\n        fast = 0;\n        while (fast != slow) {\n            fast = nums[fast];\n            slow = nums[slow];\n        }\n        return fast;\n    }\n};",
        },
      ],
      mistakes: [
        {
          onceAc: true,
          status: '一次通过',
          date: '2024-09-13',
          passed: '',
          testcase: '',
          whatWentWrong: '一遍提交就精准完成“数组下标映射成有环链表”建模，用 slow=nums[0], fast=nums[nums[0]] 先迈一步省掉 do-while，二阶段 fast=0 同速锁入口一次 AC。',
          howFixed: '隔月重刷严防两坑：别把首次相遇点误当重复数直接返回，也别把二阶段起点误重置为 nums[0]（必须从 0 对齐步数）；同时牢记重数可现 ≥3 次，异或和差均无效。',
        },
      ],
      comparison: {
        myStyle: '先各迈一步起步绕开 0==0 初判，两段对称的 while(fast!=slow) 共 10 行 C++，一次提交即通过且不修改原数组。',
        optimalDiff: '与简洁最优解同为 Floyd 判圈理论下界（O(n) 时间、O(1) 只读空间）；最优解用 while True 从 0 起步再置 slow=0，你的写法在 C++ 中更干练。',
        recommendation: '代码已经挑不出毛病且一遍通过；面试重点练熟口述“为何 0 必在环外、为何重数是环口、a=kC-b 推导”，并记住 O(n log n) 值域二分作为备选解释。',
      },
    },
    filmScript: {
      act1: {
        badge: '抽屉建图 + Floyd · 只读 O(1)',
        goal: '目标：不改数组、仅 O(1) 空间找出 [1, 3, 4, 2, 2] 重复数',
        visual: {
          type: 'array-tape',
          label: 'nums',
          cells: [1, 3, 4, 2, 2],
          tones: ['sand', 'sand', 'sand', 'coral', 'coral'],
          verdictTag: '重复 2 ✓',
          spans: [
            { from: 3, to: 4, on: 'cell', dir: 'down', text: '均存 2（可现 ≥3 次）', tone: 'coral' },
          ],
        },
        bottleneck: [
          '禁改数组封死排序与置负；限 O(1) 封死哈希集合',
          '重复数可出现 ≥3 次（如 [2,2,2]）→ 求和与异或全失效！',
        ],
        brute: {
          title: '哈希 / 排序 / 异或',
          hint: 'set() 占空间 · sort() 改原数组',
          cost: '三条常规路线全部违规',
          caption: '只读 + O(1) 逼出链表建模',
        },
        narration: [
          '第 287 题长 n 加一的数组装满 1 到 n，要求不改原数组、常数空间找出唯一重复数。',
          '哈希占空间、排序改数组，又因重复数可出现三次以上，求和相减和异或也统统失效。',
        ],
      },
      act2: {
        heading: '核心推导：把 i → nums[i] 建成链表，重复数即环入口',
        visual: {
          type: 'linked-nodes',
          lanes: [
            { label: '跳表', nodes: [0, 1, 3, 2, 4], tones: ['sky', 'sand', 'sand', 'coral', 'mustard'] },
          ],
          edges: [
            { from: [0, 4], to: [0, 3], kind: 'cycle', label: 'nums[4]=2 闭环' },
          ],
          pointers: [
            { at: [0, 0], tag: '0无入度必环外' },
            { at: [0, 3], tag: '环口=重复数2' },
          ],
        },
        sideCard: {
          title: '两阶段 Floyd',
          rows: [
            { text: '值域 [1..n] → 无人指向 0', tone: 'sky' },
            { text: '3 和 4 同指 2 → 2 是环口', tone: 'coral' },
            { text: '① 快 2 慢 1 在环内 4 相遇', tone: 'mustard' },
            { text: '② 慢回 0 同速必会合入口 2', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '抽屉同构 #142：首次相遇点不是答案！把 slow 置回起点 0 后同速每次一步，二次相遇必为重复数',
        },
        narration: [
          '把下标当节点、数值当下一跳，数组立刻变成静态单链表。值域全在 1 到 n，没人指向 0，所以 0 必在环外。',
          '重复数 2 被下标 3 和 4 同时指向，拥有两个前驱正是环入口！套用第 142 题 Floyd 判圈，快慢相遇后一针回 0 同速前进必锁入口 2。',
        ],
      },
      act3Intro: '拿 [1, 3, 4, 2, 2] 追踪快慢指针，两阶段锁定环入口 2。',
      act4: {
        heading: '边界压测：L3-L4 写成 while slow != fast 直接跳过！',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：nums = [1, 3, 4, 2, 2]（预期 2）',
          miniVisual: {
            type: 'linked-nodes',
            lanes: [
              { nodes: [0, 1, 3, 2, 4], tones: ['coral', 'sand', 'sand', 'sage', 'sand'] },
            ],
            edges: [
              { from: [0, 4], to: [0, 3], kind: 'cycle', label: '环口 2' },
            ],
            pointers: [
              { at: [0, 0], tag: 'slow=fast=0' },
            ],
          },
          failMsg: '初值 0==0 直接跳过两段循环，错返 0！',
          wrong: {
            tag: 'L3-4 初值相等进不去循环',
            lines: [
              'slow = fast = 0',
              'while slow != fast:  # 0==0 直接跳过!',
            ],
          },
          right: {
            tag: 'L4-8 正解（先跳一步再判相遇）',
            lines: [
              'while True:',
              '    slow, fast = nums[slow], nums[nums[fast]]',
              '    if slow == fast: break',
            ],
            note: '也可先迈一步 slow=nums[0], fast=nums[nums[0]]；二阶段回 0',
          },
        },
        narration: [
          '代码走通了，默写第 3、4 行最容易把 slow 和 fast 设 0 后直接写 while 不相等。拿示例压测：0 等于 0 跳过循环，直接错返 0。',
          '必须用 while True 先各跳一步再判相遇，或初值先迈一步错开，二阶段再把一针归 0。',
        ],
      },
      act5: {
        badge: '识别信号：只读找重数同构判圈 · 迁移 #142',
        formula: 'i→nums[i] 成环；相遇后归 0 同速锁入口',
        verdict: '时间 O(n) · 空间 O(1)',
        narration: [
          '看到只读数组常数空间找重复数，立刻按 i 到 nums[i] 建环，用 Floyd 两阶段锁环口。',
          '时间 O(n)、空间 O(1)，直接同构迁移第 142 题环形链表 II。',
        ],
      },
    },
  },
]
