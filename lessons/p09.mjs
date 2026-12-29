// Batch 09 personalized forensics & 5-Act tablet-sketch film scripts:
// #70, #118, #198, #279, #322, #139, #300, #152, #416, #32
export default [
  {
    id: 70,
    pitfall: '切忌无记忆化纯递归（n=45 直接超时），也别在开 dp(n+1) 后硬写 dp[2] = 2（n=1 立刻堆越界）；设 dp[0]=dp[1]=1 并从 i=2 起同步滚动更新最稳。',
    videoOutro: '你之前既踩过纯递归超时，也在写数组时因为硬赋 dp 下标二，在 n 等于一时堆越界崩溃。后来改成零级一级都设为一，从第二级起用三变量滚动递推就零毫秒满分，时间 O(n)，空间 O(1)。',
    personal: {
      stats: {
        total: 6,
        accepted: 4,
        failed: 2,
        breakdown: { 'Runtime Error': 1, 'Time Limit Exceeded': 1 },
        langs: ['C++'],
        lastDate: '2024-09-09',
      },
      hasOwnComment: true,
      intuitionCue: '你的原注释：「f[i] 表示爬到第 i 阶的方案数」与「dp[i] = dp[i-1] + dp[i-2]」——按最后一步跨 1 阶还是 2 阶互斥拆分，再把整张 dp 表压成 x、y、z 三个滚动变量。',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-09',
          runtime: '0 ms',
          memory: '7.2 MB',
          percentile: '击败 100% 时间',
          approach: '先按注释里的递推关系 dp[i] = dp[i-1] + dp[i-2] 定好状态，再将数组压成 x、y、z 三个滚动变量，从 i = 2 循环到 n，n = 1 时直接返回初值 z = 1。',
          code: "class Solution {\npublic:\n    int climbStairs(int n) {\n        // vector<int> dp(n+1);\n        int x = 1, y = 1, z = 1;\n        for (int i = 2; i <= n; i ++ ) {\n            // dp[i] = dp[i-1] + dp[i - 2];\n            z = x + y;\n            y = x;\n            x = z;\n        }\n        return z;\n    }\n};",
        },
      ],
      mistakes: [
        {
          status: 'Runtime Error',
          date: '2024-09-09',
          passed: '2 / 45',
          testcase: '输入: 1 | AddressSanitizer: heap-buffer-overflow (solution.cpp:5)',
          whatWentWrong: '开了长度 n + 1 的 vector<int> dp 后无条件赋值 dp[0] = 1; dp[1] = 1; dp[2] = 2;，当 n = 1 时容器只有下标 0 和 1，写入 dp[2] 直接触发堆越界崩溃。',
          howFixed: '去掉硬编码的 dp[2] = 2，统一从 i = 2 开始递推，并进一步压成滚动变量 x = y = z = 1，使 n = 1 跳过循环安全返回 1。',
          snippet: 'vector<int> dp(n+1);\ndp[0] = 1; dp[1] = 1; dp[2] = 2;\nfor (int i = 3; i <= n; i ++ ) {',
        },
        {
          status: 'Time Limit Exceeded',
          date: '2024-03-13',
          passed: '31 / 45',
          testcase: '输入: 45 | 预期: 1836311903',
          whatWentWrong: '直接按数学定义写无记忆化纯递归 climbStairs(n-1) + climbStairs(n-2)，同一台阶被不同分支指数级重复展开（O(2^n)），在 n = 45 时超时。',
          howFixed: '改为自底向上线性递推，仅用三个滚动变量 x、y、z 记录最近两阶方案数，将复杂度降至 O(n) 时间与 O(1) 空间。',
          snippet: 'if (n == 1) return 1;\nif (n == 2) return 2;\nreturn climbStairs(n-1)+climbStairs(n-2);',
        },
      ],
      comparison: {
        myStyle: '最新 C++ AC（0ms 击败 100%）已把一维 dp 压成 x、y、z 三个滚动变量，从 i = 2 起步，同时避开 n = 1 越界并做到 O(1) 空间。',
        optimalDiff: '时空复杂度与简洁最优解完全等价（同为 O(n)/O(1)）；Python 3 借助元组同步赋值 a, b = b, a + b，省去中间变量 z 与手写赋值顺序。',
        recommendation: '你的三变量滚动 C++ 骨架已是 0ms 满分版，复习直接沿用；切记从 i = 2 统一推起，绝不再写死 dp[2] = 2 导致 n = 1 越界。',
      },
    },
    filmScript: {
      act1: {
        badge: '线性 DP · 1 ≤ n ≤ 45',
        goal: '目标：每次跨 1 或 2 级，求到达第 5 阶的走法数',
        visual: {
          type: 'decision-tree',
          root: 'f(5)',
          nodes: [
            { id: 'a', parent: 'root', edge: '跨1', label: 'f(4)' },
            { id: 'b', parent: 'root', edge: '跨2', label: 'f(3)' },
            { id: 'a1', parent: 'a', edge: '跨1', label: 'f(3)重', state: 'pruned' },
            { id: 'a2', parent: 'a', edge: '跨2', label: 'f(2)重', state: 'pruned' },
            { id: 'b1', parent: 'b', edge: '跨1', label: 'f(2)重', state: 'pruned' },
            { id: 'b2', parent: 'b', edge: '跨2', label: 'f(1)=1', state: 'hit' },
          ],
        },
        bottleneck: [
          '先跨 1 再跨 2 与先跨 2 再跨 1 撞上同一级台阶',
          'f(3)、f(2) 被指数级重复展开，n = 45 直接超时！',
        ],
        brute: {
          title: '无缓存纯递归展开',
          hint: 'return climb(n-1) + climb(n-2)',
          cost: 'O(2ⁿ) ≈ 3.5×10¹³ 超时',
          caption: '重复子问题爆炸 · 必超时',
        },
        narration: [
          '第 70 题爬楼梯，每次跨一级或两级，求走到第 5 阶有多少种走法。',
          '直接纯递归展开，像 f(3) 和 f(2) 会被不同路径反复计算，时间飙到 O(2ⁿ)，45 阶直接超时。',
        ],
      },
      act2: {
        heading: '核心推导：按「最后一步」互斥拆分，双变量滚动',
        visual: {
          type: 'array-tape',
          label: 'dp',
          cells: [1, 1, 2, 3, 5, 8],
          tones: ['sand', 'sand', 'sand', 'sky', 'sky', 'sage'],
          verdictTag: 'dp[5]=8',
          spans: [
            { from: 3, to: 4, on: 'cell', dir: 'up', text: '滚动留两项：a=3, b=5', tone: 'coral' },
            { from: 3, to: 5, on: 'cell', dir: 'down', text: '最后跨 2 级：来自 dp[3] = 3', tone: 'sky' },
            { from: 4, to: 5, on: 'cell', dir: 'down', text: '最后跨 1 级：dp[4] = 5 → 3+5 = 8', tone: 'sage' },
          ],
        },
        sideCard: {
          title: '最后一步二分类',
          rows: [
            { text: '互斥且完备，不重不漏' },
            { text: 'dp[i] = dp[i-1] + dp[i-2]', tone: 'sky', mono: true },
            { text: '只回看最近两项 a、b', tone: 'sage' },
            { text: '空间 O(n) → O(1)', tone: 'coral' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '窗口宽度恒为 2：设 a=dp[0]=1, b=dp[1]=1，从第 2 阶起同步滚推 a, b = b, a + b',
        },
        narration: [
          '把视角转到终点：到达第 i 阶的最后一步，要么从 i 减 1 跨一级，要么从 i 减 2 跨两级。',
          '两类方案互斥且完备，所以第 5 阶就是第 3 阶的 3 加上第 4 阶的 5 等于 8。',
          '每次只依赖前两项，不必存整张数组，用 a 和 b 两个变量同步滚动，空间直接压到 O(1)。',
        ],
      },
      act3Intro: '用 n 等于 5 对照右侧六行代码，看 a、b 如何一步步滚动出 8。',
      act4: {
        heading: '边界压测：为什么 L3 必须把第 0 阶设成 1？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：n = 2（正确返回 2：1+1 或 2）',
          miniVisual: {
            type: 'array-tape',
            label: 'dp',
            cells: [0, 1, 1],
            tones: ['coral', 'sand', 'coral'],
            spans: [
              { from: 0, to: 0, on: 'cell', dir: 'up', text: '错设 dp[0]=0', tone: 'coral' },
              { from: 0, to: 2, on: 'cell', dir: 'down', text: '跨 2 级到第 2 阶：0 + 1 = 1 ≠ 2', tone: 'coral' },
            ],
          },
          failMsg: 'dp[0]=0 漏掉从起点直接跨 2 级，n=2 错返 1！',
          wrong: {
            tag: 'L3 初值错位（漏算第 0 阶空步）',
            lines: [
              'a, b = 0, 1  # 误设 dp[0] = 0',
              'for _ in range(2, n + 1):',
              '    a, b = b, a + b',
            ],
          },
          right: {
            tag: 'L3-5 正解（dp[0] = dp[1] = 1）',
            lines: [
              'a, b = 1, 1  # dp[0] = dp[1] = 1',
              'for _ in range(2, n + 1):',
              '    a, b = b, a + b',
            ],
            note: 'C++ 数组勿硬写 dp[2]=2，n=1 曾踩堆越界 RE',
          },
        },
        narration: [
          '代码走通了，但默写第 3 行最容易把第 0 阶设成 0。拿 n 等于 2 压测：a 等于 0 会漏掉直接跨两级的方案，错算成 1。',
          '把 a、b 都设成 1 并从 2 滚推，既覆盖空步又兼顾 n 等于 1，也避免数组硬写下标 2 越界。',
        ],
      },
      act5: {
        badge: '识别信号：固定步长线性递推 · 迁移 #198/#746',
        formula: 'a, b = b, a + b   (a = 1, b = 1)',
        verdict: '时间 O(n) · 空间 O(1)',
        narration: [
          '看到每步只依赖前两项的线性递推，立刻想「最后一步分类 + 双变量滚动」。',
          '时间 O(n)、空间 O(1)，同类滚动骨架直接迁移到第 198 题打家劫舍。',
        ],
      },
    },
  },

  {
    id: 118,
    pitfall: '内层循环必须严格限定在 1 到 i-1（j < i），误写 j <= i 会立刻读取上一行越界位置；每行须新建独立容器再写入，切勿复用同一引用覆盖历史行。',
    videoOutro: '你在这题三次提交全部零失误通过，预开二维数组并把两端先设死为一非常利落。隔久重刷只需盯紧内层小于 i 别越界，总元素呈三角增长，时间复杂度 O(n²)，辅助空间 O(1)。',
    personal: {
      stats: {
        total: 3,
        accepted: 3,
        failed: 0,
        breakdown: {},
        langs: ['C++'],
        lastDate: '2024-09-09',
      },
      hasOwnComment: false,
      intuitionCue: '把杨辉三角想象成搭积木金字塔：每层左右外墙固定砌死 1，中间每块砖恰好扛起上一层肩上两块砖之和，内层只刷 1 到 i-1 天然零特判。',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-09',
          runtime: '0 ms',
          memory: '7.9 MB',
          percentile: '击败 100% 时间',
          approach: '预分配外层 ans(numRows)，每行构造长度 i + 1 的向量并先设死首尾 ans[i][0] = ans[i][i] = 1，再用 1 <= j < i 填入上一行左上与正上两项之和。',
          code: "class Solution {\npublic:\n    vector<vector<int>> generate(int numRows) {\n        vector<vector<int>> ans(numRows);\n        for (int i = 0; i < numRows; i ++ ) {\n            ans[i] = vector<int>(i + 1);\n            ans[i][0] = ans[i][i] = 1;\n            for (int j = 1; j < i ; j ++ ) {\n                ans[i][j] = ans[i-1][j-1] + ans[i-1][j];\n            }\n        }\n        return ans;\n    }\n};",
        },
      ],
      mistakes: [
        {
          onceAc: true,
          status: '一次通过',
          date: '2024-09-09',
          passed: '',
          testcase: '',
          whatWentWrong: '你预分配了外层 ans(numRows) 并逐行锁死首尾 ans[i][0] = ans[i][i] = 1，内层严格用 1 <= j < i 自动跳过前两行，零特判零越界，3 次提交全部 0ms 一遍过。',
          howFixed: '隔几个月重刷切记内层条件是严格小于 j < i 而非 j <= i，否则访问 ans[i-1][j] 会越界；若遇到只返回第 k 行（LC 119），要切换成单行数组从右向左倒序累加。',
        },
      ],
      comparison: {
        myStyle: 'C++ 代码非常利落，预开 vector<vector<int>> ans(numRows) 避免动态扩容，每行先赋首尾 1 再用 1 <= j < i 填内部，0ms 击败 100%。',
        optimalDiff: '与 Python 3 简洁最优解思路完全同构（同为 O(n²) 时间）；区别仅在于你先建空行再赋首尾 1，Python 直接用 [1] * (i + 1) 一步铺平边界。',
        recommendation: '你的 C++ 写法已是教科书级零特判模板，复习只需记住 j < i 严格开区间；面试若追问空间压到 O(k)，顺手接出单行倒序滚动写法即可。',
      },
    },
    filmScript: {
      act1: {
        badge: '二维递推 · 1 ≤ numRows ≤ 30',
        goal: '目标：生成前 5 行，两端为 1，内部由肩上两数相加',
        visual: {
          type: 'matrix-flow',
          grid: [
            [1],
            [1, 1],
            [1, 2, 1],
            [1, 3, 3, 1],
          ],
          tones: {
            '0,0': 'sand', '1,0': 'sand', '1,1': 'sand',
            '2,0': 'sand', '2,1': 'mustard', '2,2': 'sand',
            '3,0': 'sand', '3,1': 'mustard', '3,2': 'mustard', '3,3': 'sand',
          },
        },
        bottleneck: [
          '每格按组合数公式 C(i, j) = i! / (j!(i-j)!) 现算',
          '既重复算阶乘耗时 O(n³)，n > 20 阶乘还会直接溢出！',
        ],
        brute: {
          title: '逐格阶乘算组合数',
          hint: 'row[j] = fact(i) // ...  # O(n)',
          cost: 'O(n³) 且 21! 直接溢出',
          caption: '乘除既慢又易整型溢出',
        },
        narration: [
          '第 118 题生成前 n 行杨辉三角，每行两端固定为 1，中间数等于肩上两数之和。',
          '若每格按组合数阶乘现算，不仅重复乘法耗时 O(n³)，超过 21 行阶乘还会瞬间溢出。',
        ],
      },
      act2: {
        heading: '核心推导：左对齐矩阵，左上 + 正上 = 当前格',
        visual: {
          type: 'matrix-flow',
          grid: [
            [1, 1],
            [1, 2, 1],
            [1, 3, 3, 1],
            [1, 4, 6, 4, 1],
          ],
          axes: {
            rows: ['i=1', 'i=2', 'i=3', 'i=4'],
            cols: ['j=0', 'j=1', 'j=2', 'j=3', 'j=4'],
          },
          tones: {
            '0,0': 'sky', '0,1': 'sky',
            '1,0': 'sky', '1,2': 'sky',
            '2,0': 'sky', '2,1': 'mustard', '2,2': 'mustard', '2,3': 'sky',
            '3,0': 'sky', '3,2': 'coral', '3,4': 'sky',
          },
          arrows: [
            { from: [2, 1], to: [3, 2], tone: 'coral' },
            { from: [2, 2], to: [3, 2], tone: 'coral' },
          ],
        },
        sideCard: {
          title: '帕斯卡恒等式',
          rows: [
            { text: '先用 [1]*(i+1) 铺满全行', tone: 'sky' },
            { text: '两端 j=0 和 j=i 已锁死' },
            { text: 'row[j] = prev[j-1]+prev[j]', tone: 'coral', mono: true },
            { text: '仅刷 1 ≤ j < i，零特判', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '预填全 1 + 内层严格 1 ≤ j < i：前两行自动跳过，j-1 与 j 必落于上一行合法区间',
        },
        narration: [
          '把杨辉三角左对齐放进二维列表，每个内部位置只依赖上一行的左上 j 减 1 和正上 j 两格。',
          '每行先用全 1 列表铺平，两端边界立刻就位。再看第 5 行，也就是 i 等于 4：中点 6 由上一行的两个 3 相加得到。',
          '内层下标限定在 1 到 i 减 1，前两行区间为空自动跳过，彻底消除边界特判和阶乘溢出。',
        ],
      },
      act3Intro: '用 numRows 等于 5，对照右侧九行代码逐行构造一遍。',
      act4: {
        heading: '边界压测：为什么 L6 必须是 range(1, i)？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：numRows = 2，i = 1 时写错范围碰到 j = 1',
          miniVisual: {
            type: 'matrix-flow',
            grid: [
              [1, '越界'],
              [1, '✕'],
            ],
            axes: {
              rows: ['上行', 'i=1'],
              cols: ['j=0', 'j=1'],
            },
            tones: {
              '0,0': 'sky', '0,1': 'coral',
              '1,0': 'sky', '1,1': 'coral',
            },
            arrows: [
              { from: [0, 1], to: [1, 1], tone: 'coral' },
            ],
          },
          failMsg: 'j=1 读 rows[-1][1] 立刻 IndexError 越界！',
          wrong: {
            tag: 'L6 右端点多写 +1（越界 RE）',
            lines: [
              'for j in range(1, i + 1):',
              '    row[j] = rows[-1][j-1] + rows[-1][j]',
            ],
          },
          right: {
            tag: 'L6-7 正解（j 只取 1..i−1 闭区间）',
            lines: [
              'for j in range(1, i):',
              '    row[j] = rows[-1][j-1] + rows[-1][j]',
            ],
            note: 'j=0 会读 [-1] 错位，仅 1 ≤ j < i 永不越界',
          },
        },
        narration: [
          '代码走通了，但默写第 6 行最容易把终点错写成 i 加 1。只生成 2 行就会崩：i 等于 1 时，上一行只有下标 0。',
          'j 却走到 1，去读上一行的下标 1，当场越界。严守 range(1, i)，前两行的内层循环都是空的。',
        ],
      },
      act5: {
        badge: '识别信号：肩上相加三角表 · 迁移 #119/#62',
        formula: 'row[j] = rows[-1][j-1] + rows[-1][j]',
        verdict: '时间 O(n²) · 辅助空间 O(1)',
        narration: [
          '生成杨辉三角牢记「先铺全 1 定边界，内层 1 到 i 减 1 填肩上和」。',
          '时间 O(n²)、辅助空间 O(1)，若只要第 k 行可迁移第 119 题单行倒序滚动。',
        ],
      },
    },
  },

  {
    id: 198,
    pitfall: '奇偶位分别求和是错的，正向深搜在 idx == n-2 时早停返回同样会漏掉 [2,1,1,2] 这类连跳两间的最优解；且入口绝不能无条件调 dfs(1, 0) 导致单元素越界。',
    videoOutro: '你之前写正向深搜时，既因单元素调用下标一触发越界，又在倒数第二间强行结算返回，错失二一一二连跳两间的答案四。改用前 i 间最大收益后迎刃而解，滚成两变量就是时间 O(n)、空间 O(1)。',
    personal: {
      stats: {
        total: 9,
        accepted: 5,
        failed: 4,
        breakdown: { 'Wrong Answer': 3, 'Runtime Error': 1 },
        langs: ['Python3', 'C++'],
        lastDate: '2025-03-04',
      },
      hasOwnComment: true,
      intuitionCue: '你的原注释：「# 从 0 到 i 能获得的最大价值」——关键在状态允许第 i 间不偷，每步在 dfs(i-1) 与 dfs(i-2)+nums[i] 里取大，连跳两间自然覆盖。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-03-04',
          runtime: '3 ms',
          memory: '17.7 MB',
          percentile: '击败 4% 时间',
          approach: '用 @cache 记忆化递归实现纯返回值 dfs(i)，以 i < 0 返回 0 统一收口边界，每步取不偷 dfs(i-1) 与偷当前房 dfs(i-2) + nums[i] 的较大值。',
          code: "class Solution:\n    def rob(self, nums: List[int]) -> int:\n        \n        @cache\n        def dfs(i): # 从 0 到 i 能获得的最大价值\n            if i < 0:\n                return 0\n            return max(dfs(i-1), dfs(i-2)+nums[i])\n            \n        return dfs(len(nums) - 1)",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2025-03-04',
          passed: '61 / 70',
          testcase: '输入: [2,1,1,2] | 输出: 3 | 预期: 4',
          whatWentWrong: '正向搜索在 idx == len(nums) - 2 时直接累加 nums[idx] 并 return，强行偷倒数第二间而切断了“连跳两间跳过 n-2、改偷末房 n-1”的路径（此外把累计 money 放进 @cache 键还会让状态爆炸）。',
          howFixed: '彻底抛弃传参累加写法，改写为纯返回值记忆化 dfs(i) 定义“前 0..i 间最大价值”，边界只写 if i < 0: return 0，一次涵盖所有连跳方案。',
          snippet: 'if idx == len(nums) - 1 or idx == len(nums) - 2:\n    ans = max(ans, money + nums[idx])\n    return',
        },
        {
          status: 'Runtime Error',
          date: '2025-03-04',
          passed: '2 / 70',
          testcase: '输入: [0] | IndexError: list index out of range (Line 12)',
          whatWentWrong: '入口无条件同时启动 dfs(0, 0) 和 dfs(1, 0) 且函数头未拦截 idx >= len(nums)；当只有 1 间房 [0] 时，dfs(1, 0) 跳过终止判断并直接访问 nums[1] 越界崩溃。',
          howFixed: '改为从末尾下标 len(nums) - 1 倒推并以 i < 0 返回 0 兜底（或改用迭代双零哨兵 prev, best = 0, 0），彻底消除单间房越界。',
          snippet: 'dfs(idx + 2, money + nums[idx])\ndfs(idx + 1, money)\ndfs(0, 0)\ndfs(1, 0)',
        },
      ],
      comparison: {
        myStyle: '最新 Python3 AC 用 @cache 记忆化递归 dfs(i)，7 行就精准表达“选或不选”递推，从正向传参版 1141ms/240MB 一举瘦身到 3ms/17.7MB。',
        optimalDiff: '你的写法时间已是 O(n)，但 @cache 哈希表与递归栈占 O(n) 空间；简洁最优解改为双变量滚动 prev, best = best, max(best, prev + money)，空间压至 O(1)。',
        recommendation: '面试先写出你的 dfs(i) 一分钟讲清状态定义与无后效性，再顺手翻译成 4 行 prev、best 滚动递推拿空间满分；切忌再把累计和 money 放进递归参数。',
      },
    },
    filmScript: {
      act1: {
        badge: '选或不选 DP · n ≤ 100',
        goal: '目标：不能连偷相邻两间，求最大总金额（最优 12）',
        visual: {
          type: 'array-tape',
          label: 'nums',
          cells: [2, 7, 9, 3, 1],
          tones: ['sage', 'coral', 'sage', 'sand', 'sage'],
          verdictTag: '2+9+1=12',
          spans: [
            { from: 1, to: 2, on: 'cell', dir: 'down', text: '7 与 9 相邻冲突，不能同时选！', tone: 'coral' },
            { from: 0, to: 4, on: 'cell', dir: 'down', text: '选 0、2、4 号房：2 + 9 + 1 = 12', tone: 'sage' },
          ],
        },
        bottleneck: [
          '奇偶位分别求和看似聪明，遇 [2, 1, 1, 2] 必漏连跳两间',
          '暴力枚举每间房「偷或不偷」共 2ⁿ 种，n = 100 直接超时！',
        ],
        brute: {
          title: '枚举每房偷或不偷',
          hint: 'dfs(i): max(dfs(i-1), dfs(i-2)+x)',
          cost: 'O(2ⁿ) 指数爆炸超时',
          caption: '奇偶贪心错 · 暴搜超时',
        },
        narration: [
          '第 198 题打家劫舍，相邻两间不能同时偷。在 2、7、9、3、1 中，7 和 9 冲突，最优是选 2、9、1 得 12。',
          '暴力枚举所有选法有 2ⁿ 种直接超时，而奇偶分别求和又会漏掉连续跳过两间房的方案。',
        ],
      },
      act2: {
        heading: '核心推导：不强制偷当前房，双状态二选一滚动',
        visual: {
          type: 'array-tape',
          label: 'dp',
          cells: [2, 7, 11, 11, 12],
          tones: ['sand', 'sand', 'sky', 'mustard', 'sage'],
          spans: [
            { from: 2, to: 3, on: 'cell', dir: 'up', text: '滚动双变量：prev = 11, best = 11', tone: 'coral' },
            { from: 2, to: 4, on: 'cell', dir: 'down', text: '偷末房 1：接隔一间 prev=11 → 12 ✓', tone: 'sage' },
            { from: 3, to: 4, on: 'cell', dir: 'down', text: '不偷末房：沿用 best=11', tone: 'sky' },
          ],
        },
        sideCard: {
          title: '到当前房二选一',
          rows: [
            { text: 'dp[i] = 前 i 间最优（可不偷）' },
            { text: '不偷：沿用 best', tone: 'sky' },
            { text: '偷它：prev + money', tone: 'coral', mono: true },
            { text: '双零哨兵免单房特判', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '状态允许当前房不偷就能连跳：prev, best = best, max(best, prev + money)',
        },
        narration: [
          '破局关键在于把状态定义为前 i 间房的最大收益，且不强制偷第 i 间。',
          '来到每间房只有两选：不偷就沿用 best，偷它就接 prev 加现金。比如到 9 这间：不偷是 7，偷是 2 加 9 等于 11，取 11。',
          '因为只回看前两项，开两个零哨兵 prev 和 best 同步滚动，空间直接压成 O(1)。',
        ],
      },
      act3Intro: '用 2、7、9、3、1 对照右侧六行代码，看双变量如何一步步滚出 12。',
      act4: {
        heading: '边界压测：奇偶求和与早停为何败给 [2,1,1,2]？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：nums = [2, 1, 1, 2]（正确返回 4）',
          miniVisual: {
            type: 'array-tape',
            label: 'nums',
            cells: [2, 1, 1, 2],
            tones: ['sage', 'coral', 'coral', 'sage'],
            spans: [
              { from: 1, to: 2, on: 'cell', dir: 'down', text: '中间连跳两间不偷！', tone: 'coral' },
              { from: 0, to: 3, on: 'cell', dir: 'down', text: '首尾 2 + 2 = 4（奇偶仅得 3）', tone: 'sage' },
            ],
          },
          failMsg: '奇偶各算 2+1=3，漏掉连跳两间取首尾得 4！',
          wrong: {
            tag: '奇偶贪心 / 倒数第二间早停（曾踩 WA）',
            lines: [
              'return max(sum(nums[::2]), sum(nums[1::2]))',
              '# 或在 i==n-2 强行偷完返回 → 错算 3',
            ],
          },
          right: {
            tag: 'L3-5 正解（同步滚推覆盖连跳）',
            lines: [
              'prev, best = 0, 0',
              'for money in nums:',
              '  prev, best = best, max(best, prev+money)',
            ],
            note: '双零哨兵兼顾单房 [0]，同步赋值防先覆盖 prev',
          },
        },
        narration: [
          '代码走通了，拿经典反例 2、1、1、2 压测：奇偶分别求和，或者在倒数第二间强行偷完返回，都会错算成 3。',
          '只有允许连续跳过两间并同步更新 prev 与 best，才能拿满首尾的 4，同时免去单间房越界。',
        ],
      },
      act5: {
        badge: '识别信号：相邻互斥最值 · 迁移 #213/#337',
        formula: 'prev, best = best, max(best, prev+money)',
        verdict: '时间 O(n) · 空间 O(1)',
        narration: [
          '看到一排元素相邻不能同选，立刻想「选或不选 + 双零哨兵滚动 DP」。',
          '时间 O(n)、空间 O(1)，首尾成环或二叉树直接迁移到第 213 和 337 题。',
        ],
      },
    },
  },

  {
    id: 279,
    pitfall: '切忌贪心每次拿最大平方数（n=12 最优是 4+4+4 仅 3 项而非 9+1+1+1）；此外提交前务必删掉嵌套打印整张 dp 表的调试 printf，否则 O(n√n) 算法也会因 I/O 直接 TLE。',
    videoOutro: '你之前早已推导出正确的完全背包转移，却因为忘记删掉打印整张二维表的调试输出，在一千五百五十八处超时。后来压成一维数组并清掉调试输出就稳稳通过，记住别贪心，时间 O(n 乘根号 n)，空间 O(n)。',
    personal: {
      stats: {
        total: 7,
        accepted: 6,
        failed: 1,
        breakdown: { 'Time Limit Exceeded': 1 },
        langs: ['C++'],
        lastDate: '2024-09-18',
      },
      hasOwnComment: true,
      intuitionCue: '你的原注释：「在前 i 个物品中选，体积（数值之和）恰好为 j 时的最小价格（最少数量）」——平方数即物品体积、个数即代价，完全背包内层正序即可无限复用。',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-18',
          runtime: '74 ms',
          memory: '11.3 MB',
          percentile: '击败 16% 时间',
          approach: '预处理不超过 n 的所有平方数存入 choice，初始化一维 dp 为 0x3f3f3f3f 且 dp[0] = 0，外层枚举平方数、内层正序扫描 j = 0..n 完成完全背包最小件数递推。',
          code: "class Solution {\npublic:\n    const int N = 10010;\n    int numSquares(int n) {\n        vector<int> choice;\n        for (int i = 1; i * i <= n; i ++ ) choice.push_back(i * i);\n        int m = choice.size();\n        vector<int> dp(n + 1, 0x3f3f3f3f);\n        // dpij: 在前 i 个物品中选，体积（数值之和）恰好为 j 时的最小价格（最少数量）\n        dp[0] = 0;\n        for (int i = 1; i <= m; i ++ ) {\n            for (int j = 0; j <= n; j ++ ) {\n                if (j-choice[i - 1] >= 0) dp[j] = min(dp[j], dp[j-choice[i - 1]] + 1);\n            }\n        }\n        return dp[n];\n    }\n};",
        },
      ],
      mistakes: [
        {
          status: 'Time Limit Exceeded',
          date: '2024-03-13',
          passed: '507 / 589',
          testcase: '输入: 1558 | 预期: 3',
          whatWentWrong: '完全背包转移 f[i][j] = min(f[i-1][j], f[i][j-w[i]]+1) 本身正确，但提交忘删末尾双层 printf 打印整张二维表，n=1558 输出六万余个数直接拖超时。',
          howFixed: '删除全部调试 printf，并利用完全背包一维滚动优化把二维 f[i][j] 压缩成一维 vector<int> dp(n + 1, 0x3f3f3f3f)，内层正序松弛后稳过。',
          snippet: 'for (int i = 0; i <= m; i ++ ){\n    for (int j = 0; j <= n; j ++ ) {\n        printf("%d ", f[i][j]);\n    }\n    printf("\\n");\n}',
        },
      ],
      comparison: {
        myStyle: 'C++ 完全背包模板功底扎实，预处理平方数列表 choice，用 0x3f3f3f3f 设哨兵防溢出，再外物品、内正序把二维 f[i][j] 压成一维 dp[j]。',
        optimalDiff: '与简洁最优解同为 O(n√n) 时间、O(n) 空间；你外层枚举平方数省去了每次调用 isqrt(i)，若把内层起点从 j = 0 改成 j = choice[i-1] 还能省掉大量无效 if 判断。',
        recommendation: '你的完全背包骨架和 #322 零钱兑换完全同源，复习直接绑定记忆；提交前务必清掉调试 printf，顺手把内层循环起点设为 choice[i-1] 常数更快。',
      },
    },
    filmScript: {
      act1: {
        badge: '完全背包最值 · n ≤ 10⁴',
        goal: '目标：用最少个完全平方数（1, 4, 9…）相加凑出 12',
        visual: {
          type: 'decision-tree',
          root: 'n = 12',
          nodes: [
            { id: 'g', parent: 'root', edge: '-9', label: '余 3' },
            { id: 'o', parent: 'root', edge: '-4', label: '余 8' },
            { id: 'g1', parent: 'g', edge: '-1×3', label: '9+1×3', state: 'pruned' },
            { id: 'o1', parent: 'o', edge: '-4×2', label: '4+4+4', state: 'hit' },
            { id: 'o2', parent: 'o', edge: '-1×8', label: '4+1×8', state: 'pruned' },
          ],
        },
        bottleneck: [
          '贪心优先拿最大平方 9 → 9+1+1+1 要 4 项（错！）',
          '最优是 4+4+4 仅 3 项；无缓存递归又会指数级超时！',
        ],
        brute: {
          title: '贪心失手 / 暴搜超时',
          hint: 'dfs(rem) = 1 + min(dfs(rem-k²))',
          cost: 'O(√n^d) 重复拆分超时',
          caption: '最大项贪心错 · 暴搜超时',
        },
        narration: [
          '第 279 题要把整数 12 拆成尽量少的完全平方数之和，每个平方数都能重复用。',
          '贪心先拿最大平方 9，9 加三个 1 要 4 项，不如三个 4 只要 3 项；暴力深搜又会重复拆解余数超时。',
        ],
      },
      act2: {
        heading: '核心推导：平方数即无限硬币，正序填表复用',
        visual: {
          type: 'array-tape',
          label: 'dp',
          cells: ['0→0', '3→3', '4→1', '8→2', '9→1', '12→3'],
          tones: ['sand', 'coral', 'sand', 'sage', 'sand', 'sage'],
          spans: [
            { from: 0, to: 5, on: 'cell', dir: 'up', text: '目标 i → 最少项数 dp[i]（正序填表允许重复选 4）', tone: 'sky' },
            { from: 3, to: 5, on: 'cell', dir: 'down', text: '选 4：dp[8] + 1 = 3 ✓（4+4+4）', tone: 'sage' },
            { from: 1, to: 5, on: 'cell', dir: 'down', text: '选 9：dp[3] + 1 = 4 ✕（9+1+1+1）', tone: 'coral' },
          ],
        },
        sideCard: {
          title: '完全背包转移',
          rows: [
            { text: '去掉末尾 k²，余量仍最优' },
            { text: 'dp[i] = min(dp[i-k²] + 1)', tone: 'coral', mono: true },
            { text: '初值 dp[i] = i（全 1 上界）', tone: 'sky' },
            { text: '正序扫描天然复用平方数', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '把 1、4、9… 看作无限硬币，枚举所有 1 ≤ k ≤ ⌊√i⌋ 取 min，全局打败最大项贪心',
        },
        narration: [
          '把 1、4、9 这些平方数看成无限供应的硬币，去掉最后一项 k 平方，余量也一定是最少项拆分。',
          '算 12 时枚举所有不超过它的平方数：拿 9 接 dp[3] 要 4 项，拿 4 接正序算好的 dp[8] 只要 3 项！',
          '从 1 到 n 正序填表天然允许重复选用 4，再以全 1 拆分作初值上界即可一次填完。',
        ],
      },
      act3Intro: '用 n 等于 12 对照右侧代码，看正序填表如何打败减 9 贪心。',
      act4: {
        heading: '边界压测：为什么 L7 上界绝不能漏写 + 1？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：n = 4（本身是平方数，应返回 1）',
          miniVisual: {
            type: 'array-tape',
            label: 'dp',
            cells: [0, 1, 2, 3, 4],
            tones: ['sage', 'sand', 'sand', 'sand', 'coral'],
            spans: [
              { from: 4, to: 4, on: 'cell', dir: 'up', text: 'i=4 漏试 k=2!', tone: 'coral' },
              { from: 0, to: 4, on: 'cell', dir: 'down', text: 'range(1, 2) 只试 k=1 → 错返 4！', tone: 'coral' },
            ],
          },
          failMsg: 'Python 右开区间漏 +1，k=2 被切掉，dp[4] 错成 4！',
          wrong: {
            tag: 'L7 漏写 +1（漏掉 k = √i）',
            lines: [
              'for k in range(1, isqrt(i)):',
              '    dp[i] = min(dp[i], dp[i - k*k] + 1)',
            ],
          },
          right: {
            tag: 'L7-8 正解（右闭包含 isqrt(i)）',
            lines: [
              'for k in range(1, isqrt(i) + 1):',
              '    dp[i] = min(dp[i], dp[i - k*k] + 1)',
            ],
            note: 'C++ 写 k*k <= i；交卷清掉调试 printf（曾踩 TLE）',
          },
        },
        narration: [
          '代码走通了，默写第 7 行最容易漏写加 1。拿完全平方数 n 等于 4 压测：右开区间直接把 k 等于 2 切掉，只试 k 等于 1 错返 4。',
          '务必写全 isqrt(i) 加 1 包含自身，交卷前也记得清净调试输出防止超时。',
        ],
      },
      act5: {
        badge: '识别信号：无限平方凑最小数 · 迁移 #322',
        formula: 'dp[i] = min(dp[i], dp[i - k*k] + 1)',
        verdict: '时间 O(n√n) · 空间 O(n)',
        narration: [
          '看到无限复用物品求最少件数，立刻想「正序完全背包」，彻底避开最大项贪心。',
          '时间 O(n√n)、空间 O(n)，同一套骨架直接迁移到第 322 题零钱兑换。',
        ],
      },
    },
  },

  {
    id: 322,
    pitfall: '非规范币制下大面额贪心必错（如 [1,3,4] 凑 6 应选 3+3）；更要警惕别用 INT_MAX 初始化 dp 数组，否则执行 dp[j-c] + 1 立刻触发有符号整数溢出，且收尾别忘将不可达状态转为 -1。',
    videoOutro: '你之前在这题唯一一次踩坑，就是把不可达初值设成 INT_MAX，加一时立刻有符号溢出崩溃，还忘了把无解转成负一。后来换成安全哨兵零 x 三 f 并从面额起步正序刷表，时间 O(n 乘 amount)，空间 O(amount)。',
    personal: {
      stats: {
        total: 6,
        accepted: 5,
        failed: 1,
        breakdown: { 'Runtime Error': 1 },
        langs: ['C++'],
        lastDate: '2024-09-18',
      },
      hasOwnComment: true,
      intuitionCue: '你的原注释：「体积：面值。价值：个数。最小化价值。」——三词定死完全背包建模，用 0x3f3f3f3f（或 amount+1）当不可达哨兵，既防 +1 溢出又方便收尾判 -1。',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-18',
          runtime: '17 ms',
          memory: '15.9 MB',
          percentile: '击败 85% 时间',
          approach: '初始化 dp 为 0x3f3f3f3f 且 dp[0] = 0，外层枚举硬币 coins[i]、内层直接从 j = coins[i] 正序扫到 amount 松弛最小枚数，末尾若仍等于哨兵则返回 -1。',
          code: "class Solution {\npublic:\n    int coinChange(vector<int>& coins, int amount) {\n        // dp[j]: 凑成金额为 j 的最少的硬币个数\n        // 体积：面值。价值：个数。最小化价值。\n        vector<int> dp(amount + 1, 0x3f3f3f3f);\n        dp[0] = 0;\n        int n = coins.size();\n        for (int i = 0; i < n; i ++ ) {\n            for (int j = coins[i]; j <= amount; j ++ ) {\n                dp[j] = min(dp[j], dp[j - coins[i]] + 1);\n            }\n        }\n        return dp[amount]==0x3f3f3f3f? -1: dp[amount];\n    }\n};",
        },
      ],
      mistakes: [
        {
          status: 'Runtime Error',
          date: '2024-03-17',
          passed: '1 / 189',
          testcase: '输入: coins=[2], amount=3 | signed integer overflow: 2147483647 + 1 (Line 11)',
          whatWentWrong: '用 INT_MAX 初始化不可达状态，遇 coins=[2] 凑奇数 3 时 f[j-coins[i]] 仍为 INT_MAX，直接执行 +1 触发 UBSan 有符号整数溢出；且末尾 return f[amount] 也漏了无解返回 -1 的判断。',
          howFixed: '将哨兵改为安全的 0x3f3f3f3f（+1 不溢出），内层直接从 j = coins[i] 正序扫描，并在收尾用 dp[amount] == 0x3f3f3f3f ? -1 : dp[amount] 正确拦截无解。',
          snippet: 'vector<int> f(amount+1, INT_MAX);\nif (j-coins[i]>=0) f[j] = min(f[j], f[j-coins[i]]+1);\nreturn f[amount];',
        },
      ],
      comparison: {
        myStyle: 'C++ 一维完全背包极其精炼：外层硬币、内层从 coins[i] 正序扫到 amount，用 0x3f3f3f3f 哨兵兼顾防溢出与 -1 判定，17ms 击败 85%。',
        optimalDiff: '与简洁最优解时空复杂度完全相同（O(n×amount) / O(amount)）；你把硬币放外层并从 j = coins[i] 起步，少了一层内循环 if 判断，常数甚至更优。',
        recommendation: '你这套 C++ 模板已经是最快最稳的实战版本，复习直接背这套；记住求最小值的 DP 哨兵绝不用 INT_MAX，选 0x3f3f3f3f 或 amount + 1 一步防溢出与漏判 -1。',
      },
    },
    filmScript: {
      act1: {
        badge: '完全背包最值 · amount ≤ 10⁴',
        goal: '目标：coins = [1, 3, 4] 无限供应，最少几枚凑出 6',
        visual: {
          type: 'decision-tree',
          root: '凑 6 元',
          nodes: [
            { id: 'g', parent: 'root', edge: '-4', label: '余 2' },
            { id: 'o', parent: 'root', edge: '-3', label: '余 3' },
            { id: 'g1', parent: 'g', edge: '-1×2', label: '4+1+1', state: 'pruned' },
            { id: 'o1', parent: 'o', edge: '-3', label: '3+3', state: 'hit' },
            { id: 'o2', parent: 'o', edge: '-1×3', label: '3+1×3', state: 'pruned' },
          ],
        },
        bottleneck: [
          '大面额贪心先拿 4 元 → 4+1+1 要 3 枚（翻车！）',
          '真正最优是 3+3 仅 2 枚；暴力递归穷举余量呈指数超时！',
        ],
        brute: {
          title: '贪心翻车 / 暴搜超时',
          hint: 'dfs(x) = 1 + min(dfs(x - c))',
          cost: 'O(n^amount) 指数超时',
          caption: '非规范币制贪心必错',
        },
        narration: [
          '第 322 题零钱兑换，用无限供应的 1、3、4 元硬币凑 6 元，求最少枚数。',
          '按习惯先拿最大面额 4 元要 3 枚，反不如两枚 3 元；直接递归穷举又会指数级超时。',
        ],
      },
      act2: {
        heading: '核心推导：安全哨兵 amount+1，正序松弛复用硬币',
        visual: {
          type: 'array-tape',
          label: 'dp',
          cells: [0, 1, 2, 1, 1, 2, 2],
          tones: ['sky', 'sand', 'coral', 'sage', 'sand', 'sand', 'sage'],
          verdictTag: '哨兵=7',
          spans: [
            { from: 3, to: 6, on: 'cell', dir: 'down', text: '拿 3 元：dp[3] + 1 = 2 ✓（3+3）', tone: 'sage' },
            { from: 2, to: 6, on: 'cell', dir: 'down', text: '拿 4 元：dp[2] + 1 = 3 ✕（4+1+1）', tone: 'coral' },
          ],
        },
        sideCard: {
          title: '哨兵与正序复用',
          rows: [
            { text: '全用 1 元至多 amount 枚' },
            { text: 'limit = amount + 1', tone: 'coral', mono: true },
            { text: '不可达 +1 仍 ≥ limit', tone: 'sky' },
            { text: '正序查 dp[x-c] 复用硬币', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: 'dp[0]=0 其余设哨兵 amount+1，正序枚举硬币取 min，末尾 < limit 才有解',
        },
        narration: [
          '哪怕全用 1 元硬币也至多 amount 枚，所以设 amount 加 1 为不可达哨兵，加 1 绝不溢出。',
          '凑 6 元时正序查前面算好的结果：拿 4 元接 dp[2] 要 3 枚，拿 3 元接 dp[3] 只要 2 枚。',
          '按金额从小到大刷表天然支持同面额复用，最后检查 dp[amount] 小于哨兵即可判无解。',
        ],
      },
      act3Intro: '用硬币 1、3、4 凑 6 元，对照右侧代码逐步填表。',
      act4: {
        heading: '边界压测：为什么哨兵不能乱设且收尾必判 -1？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：coins = [2], amount = 3（无解返 -1）',
          miniVisual: {
            type: 'array-tape',
            label: 'dp',
            cells: [0, 4, 1, 4],
            tones: ['sage', 'coral', 'sage', 'coral'],
            spans: [
              { from: 1, to: 3, on: 'cell', dir: 'up', text: '奇数 1、3 不可达，维持哨兵 4', tone: 'coral' },
              { from: 1, to: 3, on: 'cell', dir: 'down', text: 'dp[1]=哨兵，+1 恐溢出且必返 -1', tone: 'coral' },
            ],
          },
          failMsg: '直接返 dp[3] 吐出哨兵 4，C++ 设 INT_MAX 还溢出！',
          wrong: {
            tag: 'L9 漏判 -1（L3 设 INT_MAX 曾踩 RE）',
            lines: [
              'return dp[amount]  # 无解误吐哨兵 4!',
              '# C++ 的 L3 若写 INT_MAX，+1 直接溢出',
            ],
          },
          right: {
            tag: 'L3/L9 正解（amount+1 防溢出+判无解）',
            lines: [
              'limit = amount + 1',
              'return dp[amount] if dp[amount] < limit else -1',
            ],
            note: 'C++ 用 0x3f3f3f3f 或 amount+1，+1 绝不溢出',
          },
        },
        narration: [
          '代码走通了，但初始化和收尾极易踩坑。拿 2 元硬币凑 3 元压测：dp[1] 不可达，若用整型上限加一会立刻溢出。',
          '统一用 amount 加 1 当安全哨兵，末尾再判断小于 limit 才返回，无解稳稳输出负 1。',
        ],
      },
      act5: {
        badge: '识别信号：无限硬币最少枚数 · 迁移 #279/#518',
        formula: 'dp[x] = min(dp[x], dp[x - c] + 1)',
        verdict: '时间 O(nA) · 空间 O(A)',
        narration: [
          '看到无限供应凑定额求最少件数，牢记「正序完全背包 + 安全哨兵 amount 加 1」。',
          '时间 O(nA)、空间 O(A)，求组合总数时外币内金额迁移到第 518 题。',
        ],
      },
    },
  },

  {
    id: 139,
    pitfall: '单词拼接讲究先后顺序，外层枚举字典词会判错 "applepenapple"，须外长度内字典；且布尔更新只能用 ||= 或条件置 true，切忌 dp[i+m] = dp[i] 把已达切点冲回 false！',
    videoOutro: '你在这题踩过两个经典坑：一次把字典放外层导致不能重复交叉用词，另一次直接赋值把已可达的切点冲回假。改回外层长度内层单词、只单调置真后四毫秒通过，时间 O(nM)，空间 O(n)。',
    personal: {
      stats: {
        total: 12,
        accepted: 10,
        failed: 2,
        breakdown: { 'Wrong Answer': 2 },
        langs: ['C++'],
        lastDate: '2024-09-09',
      },
      hasOwnComment: true,
      intuitionCue: '你的原注释：「背包问题？无限选，dp_i 表示 s 的前 i 个字符能否由 wordDict 表示」——因为字符串拼接讲先后顺序，这是“排列型”完全背包，必须外层扫前缀长度、内层扫字典！',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-09',
          runtime: '4 ms',
          memory: '10.2 MB',
          percentile: '击败 67% 时间',
          approach: '采用拉式 DP：外层枚举前缀长度 j = 1..s.size()，内层枚举字典词 tep，仅当 dp[j - tep.size()] 为真且子串匹配时才单调将 dp[j] 置为 true。',
          code: "class Solution {\npublic:\n    bool wordBreak(string s, vector<string>& wordDict) {\n        // 背包问题？\n        // 多重背包，无限选\n        // dp[i][j] 表示使用前 i 个单词，能否拼出前 j 个字符\n        // dpij = dp[i-1][j] || dp[i][j-w[i].size()]\n        bool dp[1100];\n        dp[0] = true;\n        for (int j = 1; j <= s.size(); j ++ ) {\n            for (int i = 0; i < wordDict.size(); i ++ ) {\n                string tep = wordDict[i];\n                if (j < tep.size()) continue;\n                if (dp[j - tep.size()] && s.substr(j - tep.size(), tep.size()) == tep) dp[j] = true;\n            }\n        }\n        return dp[s.size()];\n    }\n};",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2024-09-09',
          passed: '44 / 47',
          testcase: '输入: s="aaaaaaa", wordDict=["aaaa","aaa"] | 输出: false | 预期: true',
          whatWentWrong: '刷表写成 dp[i+m] = dp[i] 直接赋值：i=0 点亮 dp[4]=true 后，扫到不可达的 i=1（dp[1]=false）又匹配了 "aaa"，反手把 dp[4] 覆盖回 false！',
          howFixed: '布尔可达状态只能单调变真：改用 dp[i+m] = dp[i+m] || dp[i]（或先判 if (!dp[i]) continue），拉式 DP 中则仅在匹配时赋 dp[j] = true。',
          snippet: 'for (int i = 0; i < s.size(); i ++ ) {\n    for (int j = 0; j < n; j ++ ) {\n        if (s.substr(i, m) == s2) dp[i+m] = dp[i];\n    }\n}',
        },
        {
          status: 'Wrong Answer',
          date: '2024-03-17',
          passed: '34 / 46',
          testcase: '输入: s="applepenapple", wordDict=["apple","pen"] | 输出: false | 预期: true',
          whatWentWrong: '把 wordDict 放外层、前缀长度放内层，强制按字典顺序选词导致拼完 "apple"+"pen" 无法再回头用 "apple"；且 vector<bool> f(s.size(), 0) 少开一格有越界隐患。',
          howFixed: '把循环顺序翻转为“外层前缀长度 j = 1..n、内层遍历字典词”以支持任意顺序拼接，并将 dp 数组长度设为 n + 1。',
          snippet: 'vector<bool> f(s.size(), 0);\nfor (int i = 0; i < wordDict.size(); i ++ ) {\n    for (int j = 0; j <= s.size(); j ++ ) {',
        },
      ],
      comparison: {
        myStyle: '最新 C++ AC 改为外长度、内单词的拉式 DP，彻底修掉外层循环顺序和覆盖 true 的两处暗坑，4ms 击败 67%。',
        optimalDiff: '与简洁最优解同为 O(nM) 时间、O(n) 空间；Python 刷表先 if not dp[i]: continue 剪枝且 startswith 零拷贝，你的 s.substr 会拷贝子串且栈数组未显式清零。',
        recommendation: '复习死守两条铁律：外层长度内层单词、布尔状态只能 ||= 绝不直接覆盖；C++ 重刷建议改用 vector<bool> dp(n + 1, false) 替代未初始化局部数组。',
      },
    },
    filmScript: {
      act1: {
        badge: '前缀可达 DP · n ≤ 300',
        goal: '目标：用字典 ["cat", "cats", "dog"] 完整拼出 "catsdog"',
        visual: {
          type: 'array-tape',
          label: 's',
          cells: ['c', 'a', 't', 's', 'd', 'o', 'g'],
          tones: ['sky', 'sky', 'sky', 'mustard', 'sage', 'sage', 'sage'],
          spans: [
            { from: 0, to: 2, on: 'cell', dir: 'down', text: '贪心切 "cat"', tone: 'coral' },
            { from: 3, to: 6, on: 'cell', dir: 'down', text: '剩 "sdog" 死路 ✕', tone: 'coral' },
            { from: 0, to: 3, on: 'cell', dir: 'down', text: '改切 "cats" + "dog" 才能打通 ✓', tone: 'sage' },
          ],
        },
        bottleneck: [
          '同一起点既有短词 "cat" 又有长词 "cats"，贪心选错进死路',
          '直接回溯枚举所有切分点会在重复前缀上呈 O(2ⁿ) 爆炸！',
        ],
        brute: {
          title: '贪心失手 / 回溯暴搜',
          hint: 'dfs(i): any(dfs(i+len(w)) for w)',
          cost: 'O(2ⁿ) 重复后缀超时',
          caption: '不能早停锁死单一分支',
        },
        narration: [
          '第 139 题判断字符串能否由字典单词拼出。看 catsdog，若贪心先切短词 cat，剩下 sdog 直接走入死胡同。',
          '同一起点往往并存长短词分支，纯回溯穷举又会反复拆同一后缀，时间退化到 O(2ⁿ)。',
        ],
      },
      act2: {
        heading: '核心推导：前缀切口建图，可达点单调向右刷表',
        visual: {
          type: 'array-tape',
          cells: ['c', 'a', 't', 's', 'd', 'o', 'g'],
          tones: ['sky', 'sky', 'sky', 'sky', 'sage', 'sage', 'sage'],
          cuts: [
            { val: 'T', label: '0', active: true },
            { val: 'F', label: '1' },
            { val: 'F', label: '2' },
            { val: 'T', label: '3' },
            { val: 'T', label: '4', hit: true },
            { val: 'F', label: '5' },
            { val: 'F', label: '6' },
            { val: 'T', label: '7', hit: true },
          ],
          spans: [
            { from: 0, to: 3, on: 'cut', dir: 'up', text: 'cat 点亮 3（后无词）', tone: 'sand' },
            { from: 0, to: 4, on: 'cut', dir: 'down', text: 'cats 点亮 4', tone: 'sky' },
            { from: 4, to: 7, on: 'cut', dir: 'down', text: 'dog 点亮 7 ✓', tone: 'sage' },
          ],
        },
        sideCard: {
          title: '前缀图刷表',
          rows: [
            { text: 'dp[i]：前 i 字符能否拼出' },
            { text: 'dp[0] = True 空前缀起点', tone: 'sky' },
            { text: '跳过 False，不早停留全部词' },
            { text: '只点亮 True，绝不覆盖', tone: 'coral' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '外层扫前缀长度、内层扫字典：仅从 dp[i]=True 向右单调点亮 dp[i+len(word)]',
        },
        narration: [
          '把每个前缀切口看作图节点，匹配上的字典词就是一条向右的有向边，初始只点亮空前缀切口 0。',
          '从切口 0 同时保留短词 cat 的切口 3 和长词 cats 的切口 4，谁走不通都不影响另一条路。',
          '来到切口 4 接上 dog 立刻点亮终点 7，全程跳过不可达点，时间压到 O(nM)。',
        ],
      },
      act3Intro: '用 catsdog 和三个字典词对照右侧代码，一步步看刷表如何避开死路。',
      act4: {
        heading: '边界压测：为什么 L6-L10 只能单调置 True？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：s="aaaa", dict=["aaaa","aaa"] → True',
          miniVisual: {
            type: 'array-tape',
            cells: ['a', 'a', 'a', 'a'],
            tones: ['sage', 'coral', 'coral', 'coral'],
            cuts: [
              { val: 'T', label: '0' },
              { val: 'F', label: '1', active: true },
              { val: 'F', label: '2' },
              { val: 'T', label: '3' },
              { val: 'F!', label: '4', hit: true },
            ],
            spans: [
              { from: 1, to: 4, on: 'cut', dir: 'down', text: 'i=1(F) 匹配 "aaa" 把 dp[4] 冲回 F！', tone: 'coral' },
            ],
          },
          failMsg: 'i=0 点亮 dp[4]=T，i=1 直接赋值又把它抹回 F！',
          wrong: {
            tag: 'L6-10 漏剪枝+直接赋值（曾踩 WA）',
            lines: [
              'if s.startswith(word, i):',
              '    dp[i + len(word)] = dp[i]',
            ],
          },
          right: {
            tag: 'L6-10 正解（跳过 F + 单调置 True）',
            lines: [
              'if not dp[i]: continue',
              'if s.startswith(word, i):',
              '    dp[i + len(word)] = True',
            ],
            note: '勿贪心早停，也勿外层扫字典（交叉重复词会 WA）',
          },
        },
        narration: [
          '代码走通了，但刷表最容易漏掉第 6 行的跳过，再直接给 dp 赋值。拿四个 a 压测，字典里有四个 a 和三个 a。',
          '切口 0 先点亮了终点；走不到的切口 1 又匹配上三个 a，把终点改回假。走不到的切口要跳过，点亮的绝不改回。',
        ],
      },
      act5: {
        badge: '识别信号：字符串词典拼接 · 迁移 #140/#322',
        formula: 'if dp[i] and match(w): dp[i+|w|] = True',
        verdict: '时间 O(nM) · 空间 O(n)',
        narration: [
          '看到字典单词拼接字符串，立刻想「前缀切口图 + 单调刷表」，外层长度内层单词。',
          '时间 O(nM)、空间 O(n)，要求输出所有拆分方案可迁移到第 140 题。',
        ],
      },
    },
  },

  {
    id: 300,
    pitfall: '经典 DP 的 dp[i] 强制以 nums[i] 结尾，绝不能直接返回 dp[n-1]（必须维护全局 max）；写 O(n log n) 最小末尾表时严格递增要用左二分，且提交前别漏删循环内的调试 cout！',
    videoOutro: '你之前八月写经典 DP 错把末位当答案，其实四月就写过五毫秒的贪心二分，只因漏删循环内的调试打印才超时一次。记住最小末尾表配左二分，时间降到 O(n log n)，空间 O(n)。',
    personal: {
      stats: {
        total: 8,
        accepted: 4,
        failed: 4,
        breakdown: { 'Wrong Answer': 3, 'Time Limit Exceeded': 1 },
        langs: ['C++'],
        lastDate: '2024-09-09',
      },
      hasOwnComment: true,
      intuitionCue: '你的原注释：「法二，贪心+二分（看着像单调队列）」与「dpi：以第 i 个元素结尾的最长长度」——把视角反转为“长为 k 的最小末尾”，单调表配左二分就能从 87ms 提速到 5ms！',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-09',
          runtime: '87 ms',
          memory: '12.9 MB',
          percentile: '击败 37% 时间',
          approach: '经典 O(n²) DP：设 dp[i] 为以 nums[i] 结尾的 LIS 长度，初值全 1，内层回看所有 j < i 且 nums[i] > nums[j] 更新 dp[i]，同时用 ans 维护全表最大值。',
          code: "class Solution {\npublic:\n    int lengthOfLIS(vector<int>& nums) {\n        int n = nums.size();\n        vector<int> dp(n, 1);\n        // dpi：以第 i 个元素结尾的最长严格递增子序列的长度\n        int ans = -1;\n        for (int i = 0; i < n; i ++ ) {\n            for (int j = 0; j < i; j ++ ) {\n                if (nums[i] > nums[j]) dp[i] = max(dp[i], dp[j] + 1);\n            }\n            ans = max(ans, dp[i]);\n        }\n        return ans;\n    }\n};",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2024-08-05',
          passed: '35 / 55',
          testcase: '输入: [1,3,6,7,9,4,10,5,6] | 输出: 5 | 预期: 6',
          whatWentWrong: 'dp[i] 定义为以 nums[i] 结尾的最长递增子序列长度，但末尾直接 return dp[n-1]；该用例最长解 [1,3,6,7,9,10] 停在下标 6 的 10 处而非末尾的 6，导致错返 5（4 月也曾有 2 次 WA）。',
          howFixed: '引入全局最大值 ans，在每轮外层循环结束后执行 ans = max(ans, dp[i]) 并返回 ans，确保任意位置收尾的最长子序列都不会遗漏。',
          snippet: 'if (nums[j] < nums[i]) {\n    dp[i] = max(dp[j] + 1, dp[i]);\n}\n...\nreturn dp[n-1];',
        },
        {
          status: 'Time Limit Exceeded',
          date: '2024-04-04',
          passed: '22 / 55',
          testcase: '输入: [1,2,...,2500] 严格递增序列 | 预期: 2500',
          whatWentWrong: '你早在 4 月就写对了 O(n log n) 的贪心加左二分 d[] + bin()，但循环内忘删 for (j = 1..len) cout << d[j] << endl;，在 2500 递增数组上打印三百多万个数把对数算法硬生生拖超时。',
          howFixed: '删掉循环里的调试 cout 与 endl 后，1 分钟后的下一次提交立刻跑出 5ms 极速 AC；复刷时直接沿用这套 O(n log n) 骨架（或调用 lower_bound）即可。',
          snippet: 'for (int j = 1; j <= len; j ++ ) cout << d[j] << \' \';\ncout << endl;',
        },
      ],
      comparison: {
        myStyle: '你 2024-09 重刷写了稳健的 O(n²) 经典 DP（87ms），但其实 2024-04 就手写过 O(n log n) 贪心二分 d[] + bin() 并跑出过 5ms 极速 AC。',
        optimalDiff: '最新 AC 是 O(n²) 时间，而简洁最优解（以及你 4 月删掉 cout 的版本）是 O(n log n)；Python 用 bisect_left 8 行写完，等价于你手写的 d[mid] >= hh 左二分。',
        recommendation: '面试先报 O(n²) 保底（切记取 max(dp) 别返 dp[n-1]），追问优化时立刻亮出 4 月写过的 d[] 贪心二分（可用 lower_bound），交卷删净 cout！',
      },
    },
    filmScript: {
      act1: {
        badge: '贪心最小末尾 + 二分 · n ≤ 2500',
        goal: '目标：按原序挑严格递增子序列（可跳格），[4,2,3,1,5] 最长 3',
        visual: {
          type: 'bar-elevation',
          mode: 'line',
          values: [4, 2, 3, 1, 5],
          tones: ['sand', 'sage', 'sage', 'sand', 'sage'],
          pointers: { 1: '起2', 2: '升3', 4: '终5' },
        },
        bottleneck: [
          '经典 DP 设 dp[i] 为以 i 结尾的最长长度',
          '每个 i 都要线性回看全部 j < i，整体卡死 O(n²)！',
        ],
        brute: {
          title: '经典 O(n²) 回看 DP',
          hint: 'for j<i: if nums[j] < nums[i]:',
          cost: 'O(n²) ≈ 6×10⁶ 还能更快',
          caption: '每步线性扫前缀，能升维二分',
        },
        narration: [
          '第 300 题求最长严格递增子序列，元素可以跳格但不能乱序，在 4、2、3、1、5 里选 2、3、5 最长是 3。',
          '经典 DP 每个位置都要线性回看前面全部元素，时间卡在 O(n²)，能不能提速到对数级？',
        ],
      },
      act2: {
        heading: '核心推导：反存「长度的最小末尾」，单调表配左二分',
        visual: {
          type: 'array-tape',
          label: 'tails',
          cells: [1, 3, 5],
          tones: ['coral', 'sky', 'sage'],
          verdictTag: '长 = 3',
          spans: [
            { from: 0, to: 2, on: 'cell', dir: 'up', text: '读 1 替换 2 增潜力 · 读 5 追加延长', tone: 'coral' },
            { from: 0, to: 2, on: 'cell', dir: 'down', text: 'tails[k] = 长 k+1 的最小末尾（严格递增！）', tone: 'sky' },
            { from: 0, to: 0, on: 'cell', dir: 'down', text: '压低末尾增潜力', tone: 'coral' },
          ],
        },
        sideCard: {
          title: '潜力贪心 + 二分',
          rows: [
            { text: '同长度，末尾越小越易接新数' },
            { text: 'tails 必然严格递增', tone: 'sky' },
            { text: 'bisect_left 找首个 ≥ x', tone: 'coral', mono: true },
            { text: '表只保长度，非真实序列', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: 'tails 严格单调递增：新数大于表尾就追加延长，否则用 bisect_left 原地压低末尾',
        },
        narration: [
          '反转视角：同长度的递增子序列里，结尾越小后面越容易接上新数，所以我们改存每种长度的最小末尾 tails。',
          'tails 一定递增：长度 3 的序列去掉最后一个数，就是长度 2、结尾更小的序列。读入 1，就替换 2 压低门槛；读入 5，直接接在后面。',
          '每次查找只需 O(log n)，注意表内只保证最终长度准确，未必是原数组真实子序列。',
        ],
      },
      act3Intro: '用 4、2、3、1、5 对照右侧代码，看最小末尾表如何动态演化。',
      act4: {
        heading: '边界压测：为什么 L7 必须用 bisect_left？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：nums = [2, 2]（严格递增，应返回 1）',
          miniVisual: {
            type: 'array-tape',
            label: 'tails',
            cells: [2, 2],
            tones: ['sand', 'coral'],
            spans: [
              { from: 1, to: 1, on: 'cell', dir: 'up', text: '第 2 个 2 被误追加!', tone: 'coral' },
              { from: 0, to: 1, on: 'cell', dir: 'down', text: 'bisect_right 返 1，相等 2 接在后面！', tone: 'coral' },
            ],
          },
          failMsg: '相等元素被追加到表尾，[2,2] 错算成长度 2！',
          wrong: {
            tag: 'L7 误用右二分（允许相等）',
            lines: [
              'i = bisect_right(tails, x)',
              'if i == len(tails): tails.append(x)',
            ],
          },
          right: {
            tag: 'L7-11 正解（左二分覆盖相等值）',
            lines: [
              'i = bisect_left(tails, x)',
              'if i == len(tails): tails.append(x)',
              'else: tails[i] = x',
            ],
            note: '写 O(n²) DP 必取 max(dp) 勿返 dp[-1]（曾踩 WA）',
          },
        },
        narration: [
          '代码走通了，但第 7 行最容易把左右二分写混。拿重复数组 2、2 压测：用 bisect_right 会把第二个 2 追加到表尾，错返 2。',
          '严格递增必须用 bisect_left 原地覆盖相等值；写 O(n²) 保底版也要记得取全局最大。',
        ],
      },
      act5: {
        badge: '识别信号：最长严格递增序列 · 迁移 #354/#673',
        formula: 'i = bisect_left(tails, x); tails[i] = x',
        verdict: '时间 O(n log n) · 空间 O(n)',
        narration: [
          '看到最长递增子序列要 O(n log n)，立刻想「最小末尾数组 + 左二分替换」。',
          '允许相等就换右二分，二维俄罗斯套娃问题直接迁移到第 354 题。',
        ],
      },
    },
  },

  {
    id: 152,
    pitfall: '乘积遇负会翻转大小，切忌单状态 DP 或只回看两步（[2,-5,-2,-4,3] 错算 20）；须同步维护 maxi 与 mini，先备份 pre = maxi 防串值，且 ans 初值必取 nums[0]。',
    videoOutro: '你在这题踩过五次坑，曾想靠单状态回看两步省掉最小值，却在含三个负数的用例上错算成二十。最终改成先备份旧最大值、同步维护最大与最小两个状态就四毫秒稳过，时间 O(n)，空间 O(1)。',
    personal: {
      stats: {
        total: 8,
        accepted: 3,
        failed: 5,
        breakdown: { 'Wrong Answer': 4, 'Compile Error': 1 },
        langs: ['C++'],
        lastDate: '2024-09-10',
      },
      hasOwnComment: true,
      intuitionCue: '你的原注释：「以 nums[i] 作为乘积结尾的乘积最大值和最小值」——两负之间可能隔着任意多个正数，只回看两步必漏解；先备份 pre = maxi 再同步更新双极值，就能接住任意远处的翻盘。',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-10',
          runtime: '4 ms',
          memory: '16.2 MB',
          percentile: '击败 11% 时间',
          approach: '将双状态压成滚动标量 mini = maxi = ans = nums[0]，每轮先用 pre 备份旧 maxi，再从 nums[i]、mini*nums[i]、maxi*nums[i] 三候选中同步刷新 maxi 与 mini，并更新全局 ans。',
          code: "class Solution {\npublic:\n    int maxProduct(vector<int>& nums) {\n        int n = nums.size();\n        int mini, maxi, ans;\n        mini = maxi = ans = nums[0];\n        int pre;\n        for (int i = 1; i < n; i ++ ) {\n            pre = maxi;\n            maxi = max({nums[i], mini*nums[i], maxi*nums[i]});\n            mini = min({nums[i], mini*nums[i], pre*nums[i]});\n            ans = max(ans, maxi);\n        }\n        return ans;\n    }\n};",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2024-09-10',
          passed: '141 / 190',
          testcase: '输入: [2,-5,-2,-4,3] | 输出: 20 | 预期: 24',
          whatWentWrong: '前后 4 次 WA 的核心误区在于想绕开最小值：9 月这版只维护单状态 dp 并回看两步 dp[i-2]*nums[i-1]*nums[i]，但两个负数间距离不固定且丢掉了 -2 的负积火种，导致错失 (-2)*(-4)*3 = 24 只算出 20。',
          howFixed: '彻底放弃单状态，同步维护以当前位置结尾的最大积 maxi 与最小积 mini，每轮先用 pre = maxi 备份旧值，再从三候选中同时取极值。',
          snippet: 'for (int i = 2; i < n; i ++ ) {\n    dp[i] = max({dp[i], dp[i-1]*nums[i], dp[i-2]*nums[i-1]*nums[i]});\n    ans = max(ans, dp[i]);\n}',
        },
        {
          status: 'Compile Error',
          date: '2024-04-05',
          passed: '0 / 4',
          testcase: 'Line 10: error: expected unqualified-id (pii dp[20010], int ans = 0;)',
          whatWentWrong: '声明 pii dp[20010] 与 int ans = 0 之间误把分号写成逗号，且对 std::pair 误用了下标 [0]/[1]；此外初值设 ans = 0 在单负数数组 [-2] 上也会错返 0。',
          howFixed: '舍弃笨重的 pair 数组，直接改用 mini = maxi = ans = nums[0] 三个整型标量滚动，既消灭语法错误又顺带修复单负数边界。',
          snippet: 'typedef pair<int, int> pii;\npii dp[20010], int ans = 0;\ndp[0] = nums[0] > 0 ? {nums[0], 0}: {0, nums[0]};',
        },
      ],
      comparison: {
        myStyle: '踩过 4 次 WA 和 1 次 CE 后，最新 C++ AC 已进化成极简三变量滚动版：mini = maxi = ans = nums[0]，先备份 pre = maxi 防串值，4ms 通关全部 190 用例。',
        optimalDiff: '与简洁最优解在思路、时间 O(n)、空间 O(1) 上完全一致！区别只在 C++ 需手写 pre = maxi 暂存旧最大值，Python 用三候选元组同步解包天然防串值。',
        recommendation: '你 9 月 10 日定稿的 pre / maxi / mini 已经是 O(n)/O(1) 终版，复习直接背它；记住两点铁律：绝不再写单状态回看两步，且 ans 初值必须取 nums[0] 而非 0。',
      },
    },
    filmScript: {
      act1: {
        badge: '双极值滚动 DP · n ≤ 2×10⁴',
        goal: '目标：找连乘积最大的非空连续子数组（[-2, 3, -4] → 24）',
        visual: {
          type: 'array-tape',
          label: 'nums',
          cells: [-2, 3, -4],
          tones: ['coral', 'sand', 'coral'],
          verdictTag: '最大 = 24',
          spans: [
            { from: 0, to: 1, on: 'cell', dir: 'down', text: '中段乘积 −6 看起来最差…', tone: 'coral' },
            { from: 0, to: 2, on: 'cell', dir: 'down', text: '再乘 −4 负负得正冲上 +24！', tone: 'sage' },
          ],
        },
        bottleneck: [
          '单状态只留最大乘积会扔掉 −6，遇 −4 直接错失 +24',
          '枚举所有区间 (l, r) 连乘耗时 O(n²)，n = 2×10⁴ 超时！',
        ],
        brute: {
          title: '双层枚举 / 单状态失手',
          hint: 'for l..n: for r..n: prod *= a[r]',
          cost: 'O(n²) ≈ 2×10⁸ 次超时',
          caption: '乘法遇负翻盘 · 枚举超时',
        },
        narration: [
          '第 152 题求乘积最大的非空连续子数组。看负 2、3、负 4，前两项乘出负 6 看似最差，再乘负 4 却翻盘成 24。',
          '只像最大子数组和那样保留最大值会扔掉负 6 火种，双层枚举又会 O(n²) 超时。',
        ],
      },
      act2: {
        heading: '核心推导：同步留住最大 hi 与最小 lo，三候选翻盘',
        visual: {
          type: 'array-tape',
          label: 'x=-4',
          cells: [-4, -12, 24],
          tones: ['sand', 'coral', 'sage'],
          verdictTag: '新hi=24',
          spans: [
            { from: 0, to: 2, on: 'cell', dir: 'up', text: '旧 hi=3, lo=−6，读入负数 x=−4 生成三候选', tone: 'sky' },
            { from: 0, to: 1, on: 'cell', dir: 'down', text: '单启 −4 · 接 hi 得 −12', tone: 'coral' },
            { from: 2, to: 2, on: 'cell', dir: 'down', text: '接 lo 得 +24 ✓', tone: 'sage' },
          ],
        },
        sideCard: {
          title: '双极值三候选',
          rows: [
            { text: '区间 [lo, hi] 乘 x' },
            { text: '新极值必在两端或 x 自身', tone: 'sky' },
            { text: 'opts = (x, x*hi, x*lo)', tone: 'coral', mono: true },
            { text: 'x 自身自动在 0 后重启', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '同时维护结尾最大 hi 与最小 lo：先算齐三候选再同步更新，初值全设 nums[0]',
        },
        narration: [
          '乘法对任意固定因子都是单调的，正数保序、负数反序，所以新极值只可能来自三个候选。',
          '读入负 4 时，旧最小负 6 乘负 4 立刻翻盘成正 24，同时保留单元素 x 自动在零后重启。',
          '每步同步维护最大 hi 和最小 lo，再刷新全局 best，一趟扫描 O(1) 空间就搞定。',
        ],
      },
      act3Intro: '用负 2、3、负 4 对照右侧代码，看三候选如何接住翻盘。',
      act4: {
        heading: '边界压测：为什么 L6-L7 绝不能先改 hi 再算 lo？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：nums = [-1, -2, -2]（预期 4，错返 8！）',
          miniVisual: {
            type: 'array-tape',
            label: 'hi',
            cells: [-1, 2, 8],
            tones: ['sand', 'coral', 'coral'],
            spans: [
              { from: 1, to: 1, on: 'cell', dir: 'up', text: '新 hi=2 污染 lo=−4!', tone: 'coral' },
              { from: 1, to: 2, on: 'cell', dir: 'down', text: '再乘 −2 误得 8（正解 4）!', tone: 'coral' },
            ],
          },
          failMsg: '先覆盖 hi=2 再算 lo 得 −4，末位乘 −2 错返 8！',
          wrong: {
            tag: 'L6-7 原地串值（先改 hi 污染 lo）',
            lines: [
              'hi = max(x, x * hi, x * lo)',
              'lo = min(x, x * hi, x * lo) # 新hi',
            ],
          },
          right: {
            tag: 'L6-7 正解（先算齐三候选同步更新）',
            lines: [
              'options = (x, x * hi, x * lo)',
              'hi, lo = max(options), min(options)',
            ],
            note: 'C++ 先存 pre = hi；勿用单状态回看两步（曾踩 WA）',
          },
        },
        narration: [
          '代码走通了，但第 7 行若先改 hi 再算 lo，就会串值。拿负 1、负 2、负 2 压测，正确答案是 4。',
          '读到第一个负 2，hi 变成 2，lo 却用新 hi 算成负 4；再乘负 2 就错返 8。务必先算齐三个候选，再一起赋值。',
        ],
      },
      act5: {
        badge: '识别信号：含负数连乘极值 · 迁移 #53/#238',
        formula: 'hi, lo = max(options), min(options)',
        verdict: '时间 O(n) · 空间 O(1)',
        narration: [
          '看到含负数的连续子数组最大乘积，立刻把 Kadane 升级为「hi、lo 双极值同步滚动」。',
          '初值取首元素，先算齐三候选防串值，时间 O(n)、空间 O(1)。',
        ],
      },
    },
  },

  {
    id: 416,
    pitfall: '两大高频雷区：一是把 0-1 背包写成 dp[i][j-x] 或一维正序导致元素被无限复用（[1,2,5] 错判真）；二是按方案数加法统计，遇到大量相同数时 C(n, n/2) 立刻溢出，判定“能否”必须用布尔 || 转移！',
    videoOutro: '你在这题的注释复盘堪称教科书：先抓出元素被无限复用的完全背包错，再抓出计数方案数在全相等数组上溢出的坑，最终改用一维倒序布尔或转移四十五毫秒击败八成五，时间 O(nT)，空间 O(T)。',
    personal: {
      stats: {
        total: 5,
        accepted: 2,
        failed: 3,
        breakdown: { 'Runtime Error': 2, 'Wrong Answer': 1 },
        langs: ['C++'],
        lastDate: '2024-04-05',
      },
      hasOwnComment: true,
      intuitionCue: '你的原注释：「最坏情况方案数有 C_n^(n/2) 个会溢出，改成是否存在方案用或运算就行！」外加「01 背包第二项是 dp[i-1]，压一维必须倒序」——堪称满分自检清单。',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-04-05',
          runtime: '45 ms',
          memory: '11.7 MB',
          percentile: '击败 85% 时间',
          approach: '用 s & 1 排除奇数总和并折半得目标 s，设一维数组 dp[0] = 1，外层遍历元素、内层 j 从 s 倒序降到 nums[i-1] 用布尔或 dp[j] = dp[j] || dp[j - nums[i-1]] 转移，并在注释里完整记录了两次排错洞察。',
          code: "class Solution {\npublic:\n    int dp[10010];\n    bool canPartition(vector<int>& nums) {\n        // 可不可以先排序\n        // 子集的和是确定是，是 sum(nums)/2\n        // 转换成：能否找到一个子集，使得和为 sum(nums)/2\n        // 感觉是方案数问题。在所有元素中选，使得和为 xxx，这样的方案有多少个。\n        // 模仿背包问题：设 dp[i][j] 表示在前 i 个数中选，和为 j 的选法的方案数。\n        // 边界：dp[i][0] = 1;\n        // 转移：dp[i][j] = dp[i-1][j] + dp[i][j - nums[i]];\n        // !!!错啦！这里有一个限制，每个数只能选一次，上述做法认为每个数可以选无数次\n\n        // 01 背包问题的第二项应该是 dp[i-1]，因此正确的方程应该是：\n        // dp[i][j] = dp[i-1][j] + dp[i - 1][j - nums[i]];\n        \n        // 但是仍然存在问题，即定义上，我们求的是方案数，而这样的方案数你想过可能有多少吗？\n        // 最坏情况下，nums 的所有数都相等，假设有 n 个数，那么方案数就有 C_n^(n/2) 个，这在计算时就会导致溢出！\n        // 因此可以将定义修改为 在所有元素中选，是否存在这样的方案，使得和为 xxx；这样在状态转移时用或运算就可以啦！\n        \n        int s = 0;\n        for (auto i : nums) s += i;\n        if (s & 1) return false;\n        s >>= 1;\n        dp[0] = 1;\n        for (int i = 1; i <= nums.size(); i ++ ) {\n            for (int j = s; j >= nums[i - 1]; j -- ) {\n                dp[j] = dp[j] || dp[j - nums[i-1]];\n            }\n        }\n        return dp[s];\n    }\n};\n",
        },
      ],
      mistakes: [
        {
          status: 'Runtime Error',
          date: '2024-04-05',
          passed: '36 / 142',
          testcase: '输入: [100,100,...,100] (125个100) | signed integer overflow: 1166803110 + 1037158320',
          whatWentWrong: '修成 0-1 背包后仍按“方案数”用 += 累加，125 个相同元素 100 的组合方案数远超 32 位 int 上限导致溢出崩溃（前后共 2 次 RE，且二维栈数组 dp[210][20010] 与调试 cout 均开销过大）。',
          howFixed: '按你自己注释里的顿悟，把“求方案数”改为“判是否存在”，用布尔或 || 代替加法并删掉调试 cout，再压缩成一维倒序循环直接稳过。',
          snippet: 'dp[i][j] = dp[i-1][j];\nif (j >= nums[i-1]) dp[i][j] += dp[i-1][j - nums[i-1]];\ncout << dp[i][j] << \' \';',
        },
        {
          status: 'Wrong Answer',
          date: '2024-04-05',
          passed: '18 / 142',
          testcase: '输入: [1,2,5] | 输出: true | 预期: false',
          whatWentWrong: '转移写成 dp[i][j] += dp[i][j - nums[i-1]]，从同行 dp[i] 转移把 0-1 背包误写成完全背包，导致 [1,2,5] 凑 4 时重复选用 1 或 2 误判为 true（且二维列长 210 也装不下最大半和 10000）。',
          howFixed: '改为读取上一行 dp[i-1][j - nums[i-1]]，并在压成一维后令内层容量 j 从 s 倒序降到 nums[i-1]，严格锁死每个数最多选一次。',
          snippet: 'int dp[210][210];\n...\nif (j >= nums[i-1]) dp[i][j] += dp[i][j - nums[i-1]];',
        },
      ],
      comparison: {
        myStyle: 'C++ 终版完成了从二维计数到一维布尔逆序 0-1 背包的漂亮跃迁，s & 1 奇偶剪枝配 j = s 倒序与 || 转移，45ms 击败 85%。',
        optimalDiff: '与简洁最优解同为 O(nT) 时间、O(T) 空间；最优解额外在每轮末尾加了 if dp[target]: return True 提前退出，且用局部数组避免类成员数组多测例污染。',
        recommendation: '你自己写在 AC 里的三段自省注释就是最佳复盘笔记！复刷记住问“能否”别用加法计方案数防溢出，并把 dp 改成局部 vector<bool>(s + 1, false) 顺手加早停。',
      },
    },
    filmScript: {
      act1: {
        badge: '0-1 背包可行性 · n ≤ 200',
        goal: '目标：把 [1, 5, 11, 5] 拆成两个和相等的子集（限用 1 次）',
        visual: {
          type: 'array-tape',
          label: 'nums',
          cells: [1, 5, 11, 5],
          tones: ['sky', 'sky', 'sage', 'sky'],
          verdictTag: '总和=22',
          spans: [
            { from: 2, to: 2, on: 'cell', dir: 'down', text: '子集 A：{11} = 11', tone: 'sage' },
            { from: 0, to: 3, on: 'cell', dir: 'down', text: '子集 B：{1, 5, 5} = 11 ✓', tone: 'sky' },
          ],
        },
        bottleneck: [
          '总和为奇数直接无解；为偶数即求能否挑数凑出 target = 11',
          '每个数分左或右共 2ⁿ 种分法，n = 200 时 2²⁰⁰ 彻底超时！',
        ],
        brute: {
          title: '枚举全部子集分法',
          hint: 'dfs(i, sum): pick or skip nums[i]',
          cost: 'O(2ⁿ) n=200 必超时',
          caption: '重叠子集和极多 · 归约背包',
        },
        narration: [
          '第 416 题要把数组拆成和相等的两半。像 1、5、11、5 总和 22，折半只需挑数凑出目标 11。',
          '总和为奇数直接判假，偶数若暴力枚举每个数选或不选有 2ⁿ 种，200 个数彻底超时。',
        ],
      },
      act2: {
        heading: '核心推导：0-1 背包压一维，容量从大到小倒序刷',
        visual: {
          type: 'matrix-flow',
          grid: [
            ['T', 'T', '…', 'F', 'F', '…', 'F', 'F'],
            ['T', 'T', '…', 'T', 'T', '…', 'F', 'F'],
          ],
          axes: { rows: ['旧行', '新行'], cols: ['0', '1', '…', '5', '6', '…', '10', '11'] },
          tones: { '0,0': 'sky', '0,1': 'sky', '0,3': 'coral', '1,3': 'sage', '1,4': 'sage', '1,6': 'sky' },
          arrows: [
            { from: [0, 0], to: [1, 3], tone: 'sage' },
            { from: [0, 1], to: [1, 4], tone: 'sage' },
            { from: [0, 3], to: [1, 6], tone: 'coral' },
          ],
        },
        sideCard: {
          title: '为什么必须倒序？',
          rows: [
            { text: '二维：dp[i][j] 读上一行 i-1' },
            { text: '压一维：左存旧行，右写新行', tone: 'sky' },
            { text: 'j: target → x 倒序', tone: 'coral', mono: true },
            { text: '用布尔 or，绝不加法计数', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '外物品内倒序：读取 dp[j-x] 时左侧尚未被本轮改写，每个数严格限用一次',
        },
        narration: [
          '每个数最多选一次，这是标准 0-1 背包可行性问题，压成一维数组后必须从 target 倒序刷到 x。',
          '比如放入 5 时，先算 10 看左侧旧 dp[5] 还是假，就不会把 5 用两次，最后才用旧 1、0 点亮 6 和 5。',
          '另外只问能否凑出，转移用布尔或运算即可，千万别用加法算方案数。',
        ],
      },
      act3Intro: '用 1、5、11、5 凑目标 11，对照右侧代码走一遍倒序填表。',
      act4: {
        heading: '边界压测：为什么 L9 绝不能正序扫描 j？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：nums = [2, 2, 3, 5], target = 6 → False',
          miniVisual: {
            type: 'array-tape',
            label: 'dp',
            cells: ['T', 'F', 'T', 'F', 'T', 'F', 'T!'],
            tones: ['sage', 'sand', 'coral', 'sand', 'coral', 'sand', 'coral'],
            spans: [
              { from: 4, to: 6, on: 'cell', dir: 'up', text: '刚写 dp[4]=T，同轮立刻再推 dp[6]=T!', tone: 'coral' },
              { from: 0, to: 6, on: 'cell', dir: 'down', text: '正序同轮复用（2+2+2）错判 True', tone: 'coral' },
            ],
          },
          failMsg: '正序读到本轮刚改的 dp[j-x]，把 0-1 写成了完全背包！',
          wrong: {
            tag: 'L9 正序循环（曾踩元素复用 WA）',
            lines: [
              'for j in range(x, target + 1):',
              '    dp[j] = dp[j] or dp[j - x]',
            ],
          },
          right: {
            tag: 'L9-10 正解（从 target 倒序降到 x）',
            lines: [
              'for j in range(target, x - 1, -1):',
              '    dp[j] = dp[j] or dp[j - x]',
            ],
            note: '问能否用 or 别用 += 计方案数，大数组曾踩溢出 RE',
          },
        },
        narration: [
          '代码走通了，但第 9 行把倒序错写成正序会瞬间翻车。拿 2、2、3、5 凑目标 6 压测：正序第一轮就把同一个 2 复用三次，把无解错判成真。',
          '务必从 target 倒序降到 x 并用布尔或转移，避免复用和计数溢出。',
        ],
      },
      act5: {
        badge: '识别信号：元素限用一次凑半和 · 迁移 #494',
        formula: 'for j: target→x: dp[j] |= dp[j - x]',
        verdict: '时间 O(nT) · 空间 O(T)',
        narration: [
          '对比完全背包正序，零一背包压成一维，死记六个字：外物品、内倒序。',
          '时间 O(nT)、空间 O(T)，求目标和方案数直接迁移到第 494 题。',
        ],
      },
    },
  },

  {
    id: 32,
    pitfall: '遇左括号必须置 0 并立刻 continue（漏写会跌穿把 "()(()" 错判为 4）；绝不能跨未闭合左括号继承 dp[i-1]；右括号配对后别忘拼前置并列段 dp[i - dp[i]]。',
    videoOutro: '你在这道困难题上两次都被同一组用例卡住：一次试图跨过未闭合左括号计数继承，另一次给左括号置零却漏写 continue 直接跌穿。补上 continue 并用单行拼接前置并列段就四毫秒稳过，时间空间均为 O(n)。',
    personal: {
      stats: {
        total: 4,
        accepted: 2,
        failed: 2,
        breakdown: { 'Wrong Answer': 2 },
        langs: ['C++'],
        lastDate: '2024-09-10',
      },
      hasOwnComment: true,
      intuitionCue: '你的原注释：「f[i] 表示 s[i] 结尾代表的字符串集合中的有效子串最大长度」——左括号必置零并 continue，右括号跳过内层段找配对，最后一行 dp[i] += dp[i - dp[i]] 统一接上前置并列段。',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-10',
          runtime: '4 ms',
          memory: '8.8 MB',
          percentile: '击败 31% 时间',
          approach: '设 dp[i] 为以 s[i] 结尾的最长有效括号长度，遇 "(" 置 0 并立刻 continue；遇 ")" 分紧邻配对得 2 或越过 dp[i-1] 匹配 "(" 得 dp[i-1]+2，再用统一的一行 if (i >= dp[i]) dp[i] += dp[i - dp[i]] 接上前置并列段。',
          code: "class Solution {\npublic:\n    int longestValidParentheses(string s) {\n        // f[i] 表示s[i]结尾代表的字符串集合中的有效字串最大长度\n        int n = s.size(), ans = 0;\n        vector<int> dp(n);\n        for (int i = 1; i < n; i ++ ) {\n            if (s[i] == '(') {dp[i] = 0; continue;}\n            if (s[i-1]  == '(') dp[i] = 2;\n            else if (i-dp[i-1]-1 >= 0 && s[i-dp[i-1]-1] == '(') dp[i] = dp[i-1] + 2;\n            if (i >= dp[i]) dp[i] += dp[i - dp[i]];\n            ans = max(ans, dp[i]);\n        }\n        return ans;\n    }\n};",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2024-09-10',
          passed: '67 / 231',
          testcase: '输入: "()(()" | 输出: 4 | 预期: 2',
          whatWentWrong: '只写了 if (s[i] == \'(\') dp[i] = 0; 却漏掉 continue;，导致扫描到 "()(()" 中连续两个左括号的 i=3 时跌穿进入 if (s[i-1] == \'(\')，错把左括号位算成 dp[3] = 2 + dp[1] = 4。',
          howFixed: '把左括号分支改成 { dp[i] = 0; continue; }，确保只有右括号才会执行匹配与前置并列段拼接，立刻一次通过全部 231 组用例。',
          snippet: 'if (s[i] == \'(\') dp[i] = 0;\nif (s[i-1]  == \'(\') dp[i] = 2;',
        },
        {
          status: 'Wrong Answer',
          date: '2024-04-06',
          passed: '156 / 231',
          testcase: '输入: "()(()" | 输出: 4 | 预期: 2',
          whatWentWrong: '早期试图用左括号计数 cnt 配合 if (s[i] == \'(\') dp[i] = dp[i-1] 直接继承前值；遇到 "()(()" 下标 2 的未闭合左括号时没有截断，反把前后两段断开的 "()" 错黏成长为 4 的连续串。',
          howFixed: '改为严格以右括号结尾定义 dp[i]，左括号强制断档置 0，仅在右括号越过内层 dp[i-1] 真正配对成功后再拼接前置有效段 dp[i - dp[i]]。',
          snippet: 'if (s[i] == \'(\') dp[i] = dp[i-1], cnt ++;\nelse if (s[i] == \')\' && cnt > 0) dp[i] = dp[i-1] + 1, cnt --;',
        },
      ],
      comparison: {
        myStyle: 'C++ 终版非常精巧：严格只让右括号转移，且用 if (i >= dp[i]) dp[i] += dp[i - dp[i]] 一行统一了紧邻配对 () 与嵌套配对 (A) 的前置并列拼接。',
        optimalDiff: '与简洁最优解同为 O(n) 时间、O(n) 空间；最优解把紧邻与嵌套合进统一的 j = i - 1 - dp[i-1]（因 s[i-1]==\'(\' 时 dp[i-1]==0），少一个 if 分支。',
        recommendation: '你的 dp[i] += dp[i - dp[i]] 写法极顺手，复习直接用它，但务必盯死左括号后的 continue；面试也可同步备一手“栈底哨兵 -1”和 O(1) 双向计数法。',
      },
    },
    filmScript: {
      act1: {
        badge: '括号匹配 DP · n ≤ 3×10⁴',
        goal: '目标：找最长「连续」有效括号子串，()(()) 整段长 6',
        visual: {
          type: 'array-tape',
          label: 's',
          cells: ['(', ')', '(', '(', ')', ')'],
          tones: ['sky', 'sky', 'sage', 'mustard', 'mustard', 'sage'],
          verdictTag: '最长 = 6',
          spans: [
            { from: 0, to: 1, on: 'cell', dir: 'down', text: '并列段 ()', tone: 'sky' },
            { from: 2, to: 5, on: 'cell', dir: 'down', text: '嵌套段 (())', tone: 'sage' },
            { from: 0, to: 5, on: 'cell', dir: 'down', text: '并列 + 嵌套连成一体 = 6', tone: 'coral' },
          ],
        },
        bottleneck: [
          '合法括号同时混着「嵌套 (A)」与「并列 AB」两种结构',
          '枚举所有子串再逐个验证平衡性，复杂度高达 O(n³) 超时！',
        ],
        brute: {
          title: '枚举子串逐个验合法',
          hint: 'for l..n: for r..n: check(l, r)',
          cost: 'O(n³) n=3×10⁴ 必超时',
          caption: '嵌套与并列交织 · 暴力超时',
        },
        narration: [
          '第 32 题找最长连续有效括号子串。例子里先是一对并排的括号，后面跟着两层嵌套，连在一起总长 6。',
          '暴力枚举所有起止区间再验证平衡性，复杂度高达 O(n³)，3 万长度直接超时。',
        ],
      },
      act2: {
        heading: '核心推导：右括号一步越过内层，再接前置并列段',
        visual: {
          type: 'array-tape',
          label: 'dp',
          cells: [0, 2, 0, 0, 2, 6],
          tones: ['sand', 'sky', 'coral', 'mustard', 'mustard', 'sage'],
          spans: [
            { from: 0, to: 5, on: 'cell', dir: 'up', text: 's="()(())"：i=5 跳内层找 j=2，再接前置 dp[1]', tone: 'coral' },
            { from: 3, to: 4, on: 'cell', dir: 'down', text: '跳过内层 dp[4]=2', tone: 'mustard' },
            { from: 2, to: 5, on: 'cell', dir: 'down', text: 's[2]="(" 配 s[5]=")" → +2', tone: 'coral' },
            { from: 0, to: 1, on: 'cell', dir: 'down', text: '拼前置 dp[1]=2 → 共 6 ✓', tone: 'sky' },
          ],
        },
        sideCard: {
          title: '三段拼合公式',
          rows: [
            { text: '左括号结尾 dp[i] 恒为 0' },
            { text: 'j = i - 1 - dp[i-1]', tone: 'coral', mono: true },
            { text: '内层 dp[i-1] + 外对 2', tone: 'mustard' },
            { text: '+ 前置 before = dp[j-1]', tone: 'sky' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '遇右括号越过内层 dp[i-1] 找配对 s[j]=="("，命中后三段合体：内层 + 2 + 前置',
        },
        narration: [
          'dp[i] 记录以 s[i] 结尾的最长合法长度，左括号恒为 0。',
          '遇末位右括号，先越过内层 dp[4]=2 找到配对左括号 j=2。',
          '内外拿到 2 加 2 得 4 后，再接上前置段 dp[1]=2，三段合一得 6！',
        ],
      },
      act3Intro: '用 ()(()) 对照右侧代码，看三段拼合如何一步到位。',
      act4: {
        heading: '边界压测：为什么 L9-L10 绝不能漏拼 before？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：s = "()(())"（正确返回 6）',
          miniVisual: {
            type: 'array-tape',
            label: 'dp',
            cells: [0, 2, 0, 0, 2, 4],
            tones: ['sky', 'sky', 'sand', 'sand', 'sand', 'coral'],
            spans: [
              { from: 0, to: 1, on: 'cell', dir: 'up', text: '前置 ()=2 漏接!', tone: 'coral' },
              { from: 0, to: 5, on: 'cell', dir: 'down', text: '漏加 before = dp[j-1] = 2，只算出 4！', tone: 'coral' },
            ],
          },
          failMsg: '只算内层+2 得 4，丢掉 j=2 前面的并列段 ()！',
          wrong: {
            tag: 'L9-10 漏拼前置并列段',
            lines: [
              'if j >= 0 and s[j] == "(":',
              '    dp[i] = dp[i - 1] + 2  # 漏+before',
            ],
          },
          right: {
            tag: 'L9-10 正解（补接 before = dp[j-1]）',
            lines: [
              'before = dp[j - 1] if j else 0',
              'dp[i] = dp[i - 1] + 2 + before',
            ],
            note: '左括号必 L5-6 continue，漏写曾在 "()(()" 踩 WA',
          },
        },
        narration: [
          '代码走通了，但第 9、10 行最容易漏拼前置段。还是这个例子：只算内层加 2，会漏掉最前面那一对，错返 4。',
          '务必接上 dp[j-1]。另外遇到左括号要立刻跳过，它的 dp 恒为 0，不用往下找配对。',
        ],
      },
      act5: {
        badge: '识别信号：最长连续合法括号 · 迁移 #20/#84',
        formula: 'dp[i] = dp[i-1] + 2 + dp[j-1]',
        verdict: '时间 O(n) · 空间 O(n)',
        narration: [
          '遇到最长有效括号，牢记「左括号归零跳过，右括号越内层再拼前置段」。',
          '时间空间均为 O(n)，若追问 O(1) 空间可答正反双向计数法。',
        ],
      },
    },
  },
]
