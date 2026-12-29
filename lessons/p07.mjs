// Batch 07 个人复盘与 5 幕手绘视频脚本 (#131, #51, #35, #74, #34, #33, #153, #4, #20, #155)
export default [
  // =========================================================================
  // #131 分割回文串
  // =========================================================================
  {
    id: 131,
    pitfall: '用区间 DP 预处理回文表时，长度 len≥3 的转移切忌漏写，且内层循环必须锁死 i + len - 1 < n 防越界；边切边判则务必在串尾用 path.copy() 存快照，避免回溯 pop 把结果改空。',
    videoOutro: '你之前预处理回文表时曾漏掉长度三以上的转移，补循环又忘限右端触发越界崩溃。记住先按长度填满表并卡死右边界，或直接边切边判回文，最坏时间 O(n 乘 2 的 n 次方)，辅空间 O(n)。',
    personal: {
      stats: {
        total: 7,
        accepted: 3,
        failed: 4,
        breakdown: { 'Wrong Answer': 3, 'Runtime Error': 1 },
        langs: ['C++'],
        lastDate: '2024-09-04',
      },
      hasOwnComment: false,
      intuitionCue: '把字符串当木条切段：先用区间表标出哪些片段正反对称，深搜每步只沿对称切口落刀，非回文前缀当场免切。',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-04',
          runtime: '136 ms',
          memory: '81.6 MB',
          percentile: '击败 8% 时间',
          approach: '先用 bool dp[20][20] 按子串长度 1、2、3..n 做区间 DP 预处理回文表，再由 help(s, idx) 查表 O(1) 回溯切分并压入 path。',
          code: "class Solution {\npublic:\n    bool dp[20][20];\n    vector<string> path;\n    vector<vector<string>> ans;\n    void help(string s, int idx) {\n        int n = s.size();\n        if (idx == n) {ans.push_back(path); return;}\n        \n        for (int i = idx; i < n; i ++ ) {\n            if (dp[idx][i]) {\n                path.push_back(s.substr(idx, i - idx + 1));\n                help(s, i + 1);\n                path.pop_back();\n            }\n        }\n    }\n    vector<vector<string>> partition(string s) {\n        int n = s.size();\n        for (int i = 0; i < n; i ++ ) dp[i][i] = true;\n        for (int i = 0; i < n - 1; i ++ )\n            if (s[i] == s[i+1])\n                dp[i][i+1] = true;\n        for (int len = 3; len <= n; len ++ ) \n            for (int i = 0; i + len - 1 < n; i ++ ) \n                if (s[i] == s[i + len - 1]) \n                    dp[i][i+len-1] = dp[i+1][i+len-2];\n        help(s, 0);\n        return ans;\n    }\n};",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2024-09-04',
          passed: '9 / 32',
          testcase: '输入: "efe" | 输出: [["e","f","e"]] | 预期: [["e","f","e"],["efe"]]',
          whatWentWrong: 'partition 中只初始化了长度 1 的 dp[i][i] 与长度 2 的 dp[i][i+1] 就直接开搜，彻底漏写了长度 len≥3 的区间 DP 转移，导致 "efe" 等长回文段全被误判为 false（9 月 3 日另有 2 次早期 WA）。',
          howFixed: '在调用 help(s, 0) 前补齐 for (int len = 3; len <= n; len++) 枚举子串长度并由 dp[i+1][i+len-2] 向外递推。',
          snippet: 'for (int i = 0; i < n; i ++ ) dp[i][i] = true;\nfor (int i = 0; i < n - 1; i ++ )\n    if (s[i] == s[i+1]) dp[i][i+1] = true;\nhelp(s, 0); // 漏了 len >= 3 的 DP 转移！',
        },
        {
          status: 'Runtime Error',
          date: '2024-09-04',
          passed: '12 / 32',
          testcase: '输入: "ccaacabacb" | ASan: stack-buffer-overflow (s[i + len - 1])',
          whatWentWrong: '补上 len = 3..n 循环后，内层起点仍习惯性写成 i < n，未约束右端点 i + len - 1 < n，访问 s[i + len - 1] 与 dp[i][i+len-1] 直接越界触发栈溢出。',
          howFixed: '把内层循环条件改为 i + len - 1 < n，确保每次读写的右端点严格落在 [0, n-1] 内。',
          snippet: 'for (int len = 3; len <= n; len ++ ) \n    for (int i = 0; i < n; i ++ ) \n        if (s[i] == s[i + len - 1]) \n            dp[i][i+len-1] = dp[i+1][i+len-2];',
        },
      ],
      comparison: {
        myStyle: '用 bool dp[20][20] 先打区间回文表，再靠 help(s, idx) 查表 O(1) 剪枝，复用性强；但 help 按值传 string s 每次递归拷串，耗时拖到 136ms。',
        optimalDiff: '简洁 Python 解免去二维 DP 表，边切边用 part == part[::-1] 判回文，代码更短、辅空间 O(n) 且绝不踩区间下标越界坑。',
        recommendation: '面试先写“边切边判”保零失误，被追问再亮出你的区间 DP 优化；沿用 C++ 骨架务必给 help 改传 const string& s 且锁死 i + len - 1 < n。',
      },
    },
    filmScript: {
      act1: {
        badge: '回溯剪枝 · n ≤ 16（全方案）',
        goal: '目标：把 "aab" 切成连续子串，每段皆回文',
        visual: {
          type: 'array-tape',
          label: 's',
          cells: ['a', 'a', 'b'],
          tones: ['sage', 'sage', 'sky'],
          verdictTag: '2 组解 ✓',
          spans: [
            { from: 0, to: 1, on: 'cell', dir: 'down', text: '✓ "aa" + "b"', tone: 'sky' },
            { from: 1, to: 2, on: 'cell', dir: 'down', text: '✕ "ab" 非回文', tone: 'coral' },
          ],
        },
        bottleneck: [
          'n−1 个缝隙选切/不切，共 2ⁿ⁻¹ 种分法',
          '先全切再校验 → 非回文前缀下白展海量后缀！',
        ],
        brute: {
          title: '暴力枚举所有切缝',
          hint: '先切完 2^(n-1) 种，再逐段验回文',
          cost: '坏前缀无剪枝 · 指数级空转',
          caption: '非回文段应就地剪断',
        },
        narration: [
          '第 131 题要把字符串切成若干连续回文子串，比如 aab 有两种合法切法。',
          '若先把所有缝隙切完再逐段检验，一旦前面出现非回文段，仍会沿着坏前缀白白展开整棵子树。',
        ],
      },
      act2: {
        heading: '核心推导：起点 start 锁后缀，非回文就地剪枝',
        visual: {
          type: 'decision-tree',
          root: 's="aab"',
          nodes: [
            { id: 'a', parent: 'root', edge: '"a"', label: '剩"ab"', state: 'normal' },
            { id: 'aa', parent: 'root', edge: '"aa"', label: '剩"b"', state: 'normal' },
            { id: 'aab', parent: 'root', edge: '"aab"', label: '非回文', state: 'pruned' },
            { id: 'a_a', parent: 'a', edge: '"a"→"b"', label: 'a|a|b', state: 'hit' },
            { id: 'a_ab', parent: 'a', edge: '"ab"', label: '剪枝', state: 'pruned' },
            { id: 'aa_b', parent: 'aa', edge: '"b"', label: 'aa|b', state: 'hit' },
          ],
        },
        sideCard: {
          title: '边切边判三步走',
          rows: [
            { text: 'start 锁定未切后缀' },
            { text: '只沿回文段 s[start:end] 下探', tone: 'sage' },
            { text: '非回文前缀当场剪死', tone: 'coral' },
            { text: 'start == len(s) 拷贝快照', tone: 'sky' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '不变量：进入 dfs(start) 时 path 必已是前缀 s[0:start] 的全回文切分',
        },
        narration: [
          '把整串拆成多阶段决策：用 start 锁定还没切开的后缀，依次试切当前回文段。',
          '如图，首段切 a 或 aa 都是回文继续下探，而切出 ab 或整串 aab 不对称立刻剪死，根本不展开后续分支。',
          '只要 start 抵达串尾，path 就是一组完整解。',
        ],
      },
      act3Intro: '用同一组 s 等于 aab，对照右侧代码走一遍回溯树。',
      act4: {
        heading: '边界压测：为什么 L6 绝不能直接 append(path)？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：s = "aab"（收完方案后回溯 pop）',
          miniVisual: {
            type: 'array-tape',
            label: 'ans',
            cells: ['a', 'a', 'b'],
            tones: ['coral', 'coral', 'coral'],
            verdictTag: '→ [] !',
            spans: [
              { from: 0, to: 2, on: 'cell', dir: 'down', text: '存同一引用，pop 后全变空！', tone: 'coral' },
            ],
          },
          failMsg: '只存引用不拷贝，回溯 pop 把 ans 全清空！',
          wrong: {
            tag: 'L6 漏拷贝 / L8 漏 +1',
            lines: [
              'ans.append(path) # 存引用，随后被 pop 空',
              'for end in range(start + 1, len(s)):',
            ],
          },
          right: {
            tag: 'L6 & L8 正解（拷快照 + 包含串尾）',
            lines: [
              'ans.append(path.copy())',
              'for end in range(start + 1, len(s) + 1):',
            ],
            note: '若改区间 DP 预处理（曾踩 RE），须锁 i+len-1 < n',
          },
        },
        narration: [
          '代码走通了，但默写第 6 行和第 8 行最容易翻车：直接 append path 只存了引用，回溯 pop 会把答案全改空。',
          '终点 range 也必须到 len(s) 加 1 才能切到串尾；若改写区间表预处理，同样要锁死右端防越界。',
        ],
      },
      act5: {
        badge: '识别信号：切分字符串求全方案 · 迁移 #132',
        formula: 's[start:end] 回文 → dfs(end) → pop',
        verdict: '时间 O(n·2ⁿ) · 空间 O(n)',
        narration: [
          '看到切分字符串求全部回文方案，立刻想起点锁后缀的回溯剪枝，到底务必拷贝 path。',
          '最坏时间 O(n 乘 2 的 n 次方)，辅助栈空间 O(n)。',
        ],
      },
    },
  },

  // =========================================================================
  // #51 N 皇后
  // =========================================================================
  {
    id: 51,
    pitfall: '主对角线满足 row-c 恒定、副对角线满足 row+c 恒定；若从哈希表换定长 bool 数组提速，row-c 可能为负必须加偏移 n-1，且回溯退栈务必把列与双斜线三把锁全部对称撤销。',
    videoOutro: '这道经典困难题你一次提交就直接 AC，靠的就是列号、行减列、行加列三表 O(1) 判冲突和严格对称回溯。复习记得改数组时给行减列加偏移防负下标，时间 O(n 乘 n 阶乘)，辅空间 O(n)。',
    personal: {
      stats: {
        total: 1,
        accepted: 1,
        failed: 0,
        breakdown: {},
        langs: ['C++'],
        lastDate: '2024-09-03',
      },
      hasOwnComment: false,
      intuitionCue: '逐行摆皇后天然免同行冲突，再给每格挂三张通行证：列号 i、主斜线 row-i、副斜线 row+i，三证全空才落子。',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-03',
          runtime: '8 ms',
          memory: '11.2 MB',
          percentile: '击败 23% 时间',
          approach: '逐行递归 help(n, row)，用三个 unordered_map<int,bool> 分别登记列号 col[i]、主斜线 pos[row-i] 与副斜线 neg[row+i]，借助预建模板串 tep 填 Q 并在返回时对称清除标记。',
          code: "class Solution {\npublic:\n    vector<string> path;\n    vector<vector<string>> ans;\n    unordered_map<int, bool> pos, neg, col;\n    string tep;\n\n    void help(int n, int row) {\n        if (row == n) {ans.push_back(path); return; }\n        for (int i = 0; i < n; i ++ ) {\n            int a = row - i, b = row + i;\n            if (col[i]==false && pos[a]==false && neg[b]==false) {\n                string hh = tep;\n                hh[i] = 'Q';\n                path.push_back(hh);\n                col[i] = pos[a] = neg[b] = true;\n                help(n, row + 1);\n                path.pop_back();\n                col[i] = pos[a] = neg[b] = false;\n            }\n        }\n    }\n    vector<vector<string>> solveNQueens(int n) {\n        string s(n, '.');\n        tep = s;\n        help(n, 0);\n        return ans;\n    }\n};",
        },
      ],
      mistakes: [
        {
          onceAc: true,
          status: '一次通过',
          date: '2024-09-03',
          passed: '',
          testcase: '',
          whatWentWrong: '一遍通关靠两招稳手：用 unordered_map 直接把负数 row-i 当键省掉偏移计算，实现 O(1) 三线判冲；且落子与撤销四行严格镜像，预造模板串 tep 避免内层重拼点号。',
          howFixed: '隔月重刷严防两坑：若换成定长 bool 数组冲 0ms，row-i 最小为 -(n-1) 必须统一加偏移 n-1；另注意回溯漏撤任何一条斜线锁都会误杀后续正解。',
        },
      ],
      comparison: {
        myStyle: 'C++ 一次过，col/pos/neg 三映射天然消化负数斜线键、四步撤销零污染，逻辑非常稳；仅因每层拷贝整行字符串 hh 和哈希常数耗时 8ms。',
        optimalDiff: '最优 Python 解同为三集合 O(1) 剪枝，差别在于中间过程 path 只存列号整数，等摆满 row == n 才一次性拼棋盘，省掉死分支上的字符串分配。',
        recommendation: '你这套三线映射骨架已非常顺手；复习想从 8ms 压到 0ms，把 path 改成 vector<int> 延迟拼串，并用 bool 数组加 +n 偏移替代 unordered_map。',
      },
    },
    filmScript: {
      act1: {
        badge: '逐行回溯 + 三线锁 · n ≤ 9',
        goal: '目标：4×4 棋盘摆 4 皇后，不同行、列、斜线',
        visual: {
          type: 'matrix-flow',
          grid: [
            ['·', 'Q', '·', '·'],
            ['·', '·', '·', 'Q'],
            ['Q', '·', '·', '·'],
            ['·', '·', 'Q', '·'],
          ],
          tones: { '0,1': 'sage', '1,3': 'sage', '2,0': 'sage', '3,2': 'sage' },
          axes: { rows: ['r0', 'r1', 'r2', 'r3'], cols: ['c0', 'c1', 'c2', 'c3'] },
        },
        bottleneck: [
          'n² 格任选 n 格：n=8 时 C(64, 8) 超 44 亿',
          '摆满再扫整盘判斜线 → 死分支呈阶乘级爆炸！',
        ],
        brute: {
          title: '暴力选格摆满再查',
          hint: 'C(n², n) 种摆法逐对检行列斜',
          cost: 'n=8 达 4.4×10⁹ 次必超时',
          caption: '必须逐行落子就地剪枝',
        },
        narration: [
          '第 51 题在 n 乘 n 的棋盘上摆 n 个皇后，谁也不能攻击谁；n 等于 4 时只有 2 种解。',
          '8 皇后若在 64 格里任选 8 格，就有 44 亿种摆法。所以每行只放一个，放之前先查有没有冲突。',
        ],
      },
      act2: {
        heading: '核心推导：逐行消同行，三把代数锁 O(1) 拦冲突',
        visual: {
          type: 'matrix-flow',
          grid: [
            ['Q', '·', '·', '·'],
            ['×', '×', 'Q', '·'],
            ['×', '×', '×', '×'],
            ['×', '·', '×', '×'],
          ],
          tones: {
            '0,0': 'mustard', '1,2': 'mustard',
            '1,0': 'sky', '2,0': 'sky', '3,0': 'sky', '3,2': 'sky',
            '1,1': 'coral', '2,2': 'coral', '3,3': 'coral', '2,3': 'coral',
            '2,1': 'sage',
          },
          axes: { rows: ['r0', 'r1', 'r2', 'r3'], cols: ['c0', 'c1', 'c2', 'c3'] },
        },
        sideCard: {
          title: 'O(1) 三线通行证',
          rows: [
            { text: '同列 cols = {0, 2}', tone: 'sky', mono: true },
            { text: '主斜 diff = {0, −1}', tone: 'coral', mono: true },
            { text: '副斜 sums = {0, 3}', tone: 'sage', mono: true },
            { text: 'r2 四格全锁 → 剪枝！', tone: 'mustard' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '三集合 cols / diff / sums 全空闲才落子，退出递归四步镜像撤销',
        },
        narration: [
          '逐行放皇后天然避开同行；同一主斜线上行减列 row 减 c 恒定，副斜线上行加列 row 加 c 恒定。',
          '用 cols、diff、sums 三个集合就能 O(1) 判冲突。',
          '看图中 r2 这一行，四格全被锁死：比如 c1 格，2 加 1 等于 3，和皇后的 1 加 2 撞上。',
        ],
      },
      act3Intro: '用 n 等于 4 演示逐行落子与回溯，对照右侧代码。',
      act4: {
        heading: '边界压测：回溯漏删斜线集合会怎样？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：n = 4（撤掉死分支后再搜正解）',
          miniVisual: {
            type: 'matrix-flow',
            grid: [
              ['·', '×', '·', '·'],
              ['·', '·', '残', '·'],
              ['·', '·', '·', '·'],
              ['·', '·', '·', '·'],
            ],
            tones: { '0,1': 'coral', '1,2': 'mustard' },
            arrows: [{ from: [1, 2], to: [0, 1], tone: 'coral' }],
          },
          failMsg: '死分支 (1,2) 残留斜线 −1，正解首子 (0,1) 被误杀返空！',
          wrong: {
            tag: 'L17-20 漏删集合（状态污染）',
            lines: [
              'dfs(row+1)',
              'path.pop() # 漏删 cols/diff/sums！',
            ],
          },
          right: {
            tag: 'L17-20 正解（四步严格镜像撤销）',
            lines: [
              'sums.remove(row+c); diff.remove(row-c)',
              'cols.remove(c); path.pop()',
            ],
            note: '若改定长 bool 数组，row-c 须加偏移 n-1',
          },
        },
        narration: [
          '第 17 到 20 行退栈漏删任一集合都会污染后续分支：死分支 (1, 2) 留下的斜线负 1 没删，正解首子 (0, 1) 第一步就被误杀返空。',
          '加锁与解锁四步严格镜像对称，退出递归立刻清空列和两条斜线。',
        ],
      },
      act5: {
        badge: '识别信号：棋盘互斥摆放 · 迁移 #52',
        formula: 'c∉cols & row-c∉diff & row+c∉sums',
        verdict: '时间 O(n·n!) · 空间 O(n)',
        narration: [
          '看到棋盘互斥摆放，立刻逐行递归加列号、行减列、行加列三把锁，退栈镜像解锁。',
          '搜索时间上界 O(n 乘 n 阶乘)，辅助空间 O(n)。',
        ],
      },
    },
  },

  // =========================================================================
  // #35 搜索插入位置
  // =========================================================================
  {
    id: 35,
    pitfall: '用左闭右开 [0, len(nums)) 找首个 ≥ target 的下界就能零特判兼容头插 0 和尾插 n；切勿改用右偏模板再手补 if 边界，尤其别把 target > nums[-1] 错返成 len(nums)-1。',
    videoOutro: '你 2024 年的 C++ 用右界等于数组长度一次兜住了头尾边界，但 2025 年换 Python 改写右偏模板反而连撞头插和尾插两次坑。记住左闭右开下界二分，零特判、时间 O(log n)、空间 O(1)。',
    personal: {
      stats: {
        total: 9,
        accepted: 6,
        failed: 3,
        breakdown: { 'Wrong Answer': 3 },
        langs: ['Python3', 'C++'],
        lastDate: '2025-12-26',
      },
      hasOwnComment: true,
      intuitionCue: '原版注释："要找到第一个使得 target <= nums[i] 的位置 i"——把右界设成数组长度 n，找首个 ≥ target 的下界就能自然兜住尾插。',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-04',
          runtime: '4 ms',
          memory: '12.1 MB',
          percentile: '击败 0.1% 时间',
          approach: '严格按自写注释找第一个满足 target <= nums[i] 的下标：置 r = nums.size() 覆盖尾插，配合 l + r >> 1 左偏收缩，循环结束直接返回 l。',
          code: "class Solution {\npublic:\n    int searchInsert(vector<int>& nums, int target) {\n        int l = 0, r = nums.size();\n        // 要找到第一个使得 target <= nums[i] 的位置 i\n        // if (target <= nums[mid]) 划分为 [l, mid-1] [mid, r]\n        while (l < r) {\n            int mid = l + r >> 1;\n            if (target <= nums[mid]) r = mid;\n            else l = mid + 1;\n        }\n        return l;\n    }\n};",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2025-12-26',
          passed: '53 / 66',
          testcase: '输入: [1,3,5,6], target=0 | 输出: 1 | 预期: 0',
          whatWentWrong: '2025 年换 Python 改用右偏模板（找末个 ≤ target）并返 l if nums[l]==target else l+1；target 小于首元时收敛到 l=0，误走 l+1 返回 1 而非头插位 0。',
          howFixed: '切回你 2024 年的左闭右开下界模板（lo, hi = 0, len(nums)），让 target < nums[0] 自然一路收紧 hi 收敛到 0。',
          snippet: 'while l < r:\n    mid = l + r + 1 >> 1\n    if (nums[mid] > target): r = mid - 1\n    else: l = mid\nreturn l if nums[l] == target else l + 1',
        },
        {
          status: 'Wrong Answer',
          date: '2025-12-26',
          passed: '55 / 66',
          testcase: '输入: [1,3,5,6], target=7 | 输出: 3 | 预期: 4',
          whatWentWrong: '给右偏模板打头尾特判补丁时，把尾端判断写成 if nums[-1] <= target: return len(nums) - 1，混淆了“等于末元素（返 n-1）”与“大于末元素（应尾插返 n）”，导致 7 错返回 3。',
          howFixed: '尾插仅在 target > nums[-1] 时返回 len(nums)；更治本是删掉全部特判，直接用 hi = len(nums) 的 lower_bound 模板。',
          snippet: 'if nums[0] >= target:\n    return 0\nif nums[-1] <= target:\n    return len(nums) - 1',
        },
      ],
      comparison: {
        myStyle: '2024 年 C++ AC 仅 9 行，自带“找首个 target <= nums[i]”注释并用 r = nums.size() 零特判拿下全边界，是教科书级下界模板。',
        optimalDiff: '你的 2024 C++ AC 与简洁最优 Python 解在区间不变量与 O(log n)/O(1) 复杂度上完全一致；反倒是 2025 年 Python 重刷改套右偏模板平添了两处头尾特判坑。',
        recommendation: '直接把你 2024 年这套 [0, n) 下界模板固定为肌肉记忆，换 Python 只需照搬 lo, hi = 0, len(nums)，绝不走右偏打补丁弯路。',
      },
    },
    filmScript: {
      act1: {
        badge: '二分下界模板 · n ≤ 10⁴（O(log n)）',
        goal: '目标：在 [1, 3, 5, 6] 中找 target = 2 的插入位',
        visual: {
          type: 'array-tape',
          label: 'nums',
          cells: [1, 3, 5, 6],
          tones: ['sand', 'sage', 'sage', 'sage'],
          verdictTag: '返回 1 ✓',
          spans: [
            { from: 0, to: 0, on: 'cell', dir: 'down', text: '< 2', tone: 'sand' },
            { from: 1, to: 3, on: 'cell', dir: 'down', text: '≥ 2（首个即下标 1）', tone: 'sage' },
          ],
        },
        bottleneck: [
          '从左到右逐个比较，最坏扫完全数组 O(n)',
          '浪费「严格升序」的全局单调性，无法达 O(log n)！',
        ],
        brute: {
          title: '顺序线性扫描',
          hint: 'for i, x in enumerate(nums): if x >= t',
          cost: 'O(n) 不符合对数要求',
          caption: '未利用有序数组的单调性',
        },
        narration: [
          '第 35 题在升序数组里找 target 或它的有序插入位，比如在 1、3、5、6 里找 2 应插在下标 1。',
          '从头线性扫一遍虽直观，但浪费了全局单调性，O(n) 达不到题目要求的对数时间。',
        ],
      },
      act2: {
        heading: '核心推导：单调阶梯上二分首个 ≥ target 的分界点',
        visual: {
          type: 'bar-elevation',
          mode: 'line',
          values: [1, 3, 5, 6],
          tones: ['sand', 'sage', 'sage', 'sage'],
          pointers: { 0: '< 2', 1: '首个 ≥ 2' },
          zone: { from: 1, to: 3, height: 2, style: 'gain', label: '≥ target(2) 区间' },
        },
        sideCard: {
          title: '灰绿区间不变量',
          rows: [
            { text: '候选区间 [lo, hi) = [0, n)' },
            { text: '[0, lo) 严格 < target', tone: 'sand' },
            { text: '[hi, n) 全部 ≥ target', tone: 'sage' },
            { text: '小推 mid+1，否则保 mid', tone: 'coral' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '左闭右开 [0, n) 找下界：hi 从 n 起步，天然兜住头插 0、命中与尾插 n',
        },
        narration: [
          '无论目标存在与否，答案都等价于找第一个大于等于 target 的位置。在递增折线上，以 2 为界天然分成左小右大两段。',
          '待查的下标是左闭右开的 0 到 n，但答案可以停在 hi 上，所以尾插 n 也算数。',
          '中点偏小，lo 推到 mid 加 1；否则中点可能就是答案，hi 收到 mid。',
        ],
      },
      act3Intro: '用同一组 1、3、5、6 找 2，对照右侧代码走一遍。',
      act4: {
        heading: '边界压测：为什么 L3 右界必须设 len(nums)？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：nums = [1,3,5,6], target = 7（应返 4）',
          miniVisual: {
            type: 'array-tape',
            label: 'nums',
            cells: [1, 3, 5, 6],
            tones: ['sand', 'sand', 'sand', 'coral'],
            verdictTag: '缺位 4 !',
            spans: [
              { from: 0, to: 3, on: 'cell', dir: 'down', text: 'hi=n-1 锁死在 [0,3]，到不了 4', tone: 'coral' },
            ],
          },
          failMsg: 'target=7 大于末位 6，hi=n-1 错返下标 3！',
          wrong: {
            tag: 'L3 右界写 n−1（曾踩尾插 WA）',
            lines: [
              'lo, hi = 0, len(nums) - 1',
              '# 最高只到 3，target=7 误返 3',
            ],
          },
          right: {
            tag: 'L3 正解（左闭右开覆盖尾插 n）',
            lines: [
              'lo, hi = 0, len(nums)',
              '# 候选含下标 n，头尾零特判',
            ],
            note: '别绕道右偏模板手补特判，易把尾插写成 n-1',
          },
        },
        narration: [
          '代码走通了，但第 3 行最容易顺手把右界写成 len 减 1。拿 target 等于 7 压测，区间被锁死在 0 到 3，最终错返回下标 3。',
          '把 hi 初值设为 len(nums)，尾插下标 n 就自动进入候选，头插和尾插全部零特判。',
        ],
      },
      act5: {
        badge: '识别信号：有序数组找首个 ≥ target · 迁移 #34',
        formula: 'lo, hi = 0, n → < 推 mid+1 否则 hi=mid',
        verdict: '时间 O(log n) · 空间 O(1)',
        narration: [
          '看到有序数组找插入点或首个大于等于目标的位置，直接默写 0 到 n 的左闭右开下界模板。',
          '时间 O(log n)，空间 O(1)，零特判且绝不死循环。',
        ],
      },
    },
  },

  // =========================================================================
  // #74 搜索二维矩阵
  // =========================================================================
  {
    id: 74,
    pitfall: '把 n×m 矩阵拉直做一维二分时，行号和列号必须一律拿列数 m（每行宽）做整除与取余；你曾在 6 月和 9 月两次误写成 mid / n 或 l / n，在单行矩阵 [[1,3]] 上直接越界或错判。',
    videoOutro: '你 6 月和 9 月两次把行号错除以行数 n，在单行矩阵上直接越界崩溃或误返假，改成除以列数 m 后立刻 0 毫秒击败百分百。牢记一行有 m 格、换算全除列数，时间 O(log(mn))，空间 O(1)。',
    personal: {
      stats: {
        total: 7,
        accepted: 3,
        failed: 4,
        breakdown: { 'Runtime Error': 3, 'Wrong Answer': 1 },
        langs: ['C++'],
        lastDate: '2024-09-04',
      },
      hasOwnComment: false,
      intuitionCue: '把二维矩阵按行拉成一条长绳，每 m 格折成一行——反算行号和列号都得除以行宽 m，千万别顺手除以行数 n！',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-04',
          runtime: '0 ms',
          memory: '12.1 MB',
          percentile: '击败 100% 时间',
          approach: '令 n 为行数、m 为列数，在虚拟一维闭区间 [0, n*m-1] 上做左偏下界二分，全程用 mid / m 与 mid % m 映射原矩阵，收尾校验 matrix[l/m][l%m] == target。',
          code: "class Solution {\npublic:\n    bool searchMatrix(vector<vector<int>>& matrix, int target) {\n        int n = matrix.size(), m = matrix[0].size();\n        int l = 0, r = n * m - 1;\n        while (l < r) {\n            int mid = l + r >> 1;\n            int i = mid / m, j = mid % m;\n            if (target > matrix[i][j]) l = mid + 1;\n            else r = mid;\n        }\n        return matrix[l / m][l % m] == target;\n    }\n};",
        },
      ],
      mistakes: [
        {
          status: 'Runtime Error',
          date: '2024-09-04',
          passed: '7 / 133',
          testcase: '输入: [[1,1]], target=2 | ASan: heap-buffer-overflow (Line 12)',
          whatWentWrong: '定义 n 为行数、m 为列数后，循环内与收尾却写成 mid / n 与 l / n；遇到 1×2 矩阵 [[1,1]]（n=1, m=2）且 l=1 时，l / n 算出第 1 行直接越界崩溃。',
          howFixed: '把两处 / n 全部改为除以列数 / m，立刻从 7/133 RE 跃升至 0ms 击败 100%。',
          snippet: 'int n = matrix.size(), m = matrix[0].size();\nint i = mid / n, j = mid % m;\n...\nreturn matrix[l / n][l % m] == target;',
        },
        {
          status: 'Wrong Answer',
          date: '2024-06-30',
          passed: '113 / 133',
          testcase: '输入: [[1,3]], target=3 | 输出: false | 预期: true',
          whatWentWrong: '6 月首次做时循环里写对了 mid / m，但跳出循环收尾又手滑写成 a = l / n；配合 a < n 保护后在 [[1,3]] 上没有崩溃，而是把命中的 3 静默判成了 false（同日此前还有 2 次越界 RE）。',
          howFixed: '统一把坐标换算改成除以列数 cols，或改变量名为 rows、cols 彻底避免 n/m 字母混淆。',
          snippet: 'int a = (mid / m), b = mid % m; // 循环内正确\n...\nint a = l / n, b = l % m;       // 收尾又误除行数 n\nif (a >= 0 && a < n && b >= 0 && b < m && matrix[a][b] == target)',
        },
      ],
      comparison: {
        myStyle: 'C++ 用虚拟下标 [0, n*m-1] 一次下界二分直达目标，代码仅 11 行、零额外内存，修掉除数笔误后 0ms 击败 100%。',
        optimalDiff: '与最优 Python 解同为 O(log(mn))/O(1) 虚拟展平法；最优解用 lo <= hi 命中即返，少了一次循环外坐标换算，也减少了收尾再写错除数的机会。',
        recommendation: '你的 0ms 模板极精炼，以后写二维映射一定用 rows、cols 命名（写 idx / cols, idx % cols）根治 n/m 混淆；面试再备好与 LC 240 的条件对比。',
      },
    },
    filmScript: {
      act1: {
        badge: '虚拟一维二分 · m,n ≤ 100（O(log mn)）',
        goal: '目标：在行间严格衔接的 2×3 矩阵中查找 9',
        visual: {
          type: 'matrix-flow',
          grid: [
            [1, 3, 5],
            [7, 9, 11],
          ],
          tones: { '0,2': 'sky', '1,0': 'sky', '1,1': 'sage' },
          arrows: [
            { from: [0, 0], to: [0, 1], tone: 'sand' },
            { from: [0, 1], to: [0, 2], tone: 'sand' },
            { from: [0, 2], to: [1, 0], tone: 'coral' },
            { from: [1, 0], to: [1, 1], tone: 'sage' },
          ],
          axes: { rows: ['r0', 'r1'], cols: ['c0', 'c1', 'c2'] },
        },
        bottleneck: [
          '逐格扫描或拷贝展平数组，时间空间掉到 O(m×n)',
          '若只做单行线性定位，也没用满全局有序单调性！',
        ],
        brute: {
          title: '拷贝展平或双循环',
          hint: 'flat = [x for row in matrix for x in row]',
          cost: 'O(mn) 时间与额外空间',
          caption: '无需真拷贝，坐标可直算',
        },
        narration: [
          '第 74 题要在矩阵里对数时间找目标值，关键条件是下一行首严格大于上一行尾，像 7 大于 5。',
          '如果逐格扫描或真的拷贝拼成一维数组，都会退化到 O(mn)，浪费了全局升序特性。',
        ],
      },
      act2: {
        heading: '核心推导：虚拟下标 0..mn−1 与二维坐标一一双射',
        visual: {
          type: 'array-tape',
          label: '虚拟',
          cells: [1, 3, 5, 7, 9, 11],
          tones: ['sky', 'sky', 'sky', 'sage', 'coral', 'sage'],
          pointers: { 4: 'mid=4 → (1,1)' },
          spans: [
            { from: 0, to: 2, on: 'cell', dir: 'down', text: '第 0 行：idx // 3 = 0', tone: 'sky' },
            { from: 3, to: 5, on: 'cell', dir: 'down', text: '第 1 行：idx // 3 = 1', tone: 'sage' },
          ],
        },
        sideCard: {
          title: '零拷贝坐标换算',
          rows: [
            { text: '每行宽度 = 列数 n = 3' },
            { text: '行号 = mid // n', tone: 'sky', mono: true },
            { text: '列号 = mid % n', tone: 'sage', mono: true },
            { text: 'mid=4 → (4//3, 4%3) = (1,1)', tone: 'coral' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '每满 n 列换行进 1：在 [0, m×n−1] 一次二分，行列换算一律除以列数 n',
        },
        narration: [
          '把矩阵按行想象成一条 0 到 mn 减 1 的虚拟长链，不需要真的开辟数组。',
          '每行宽 n 列，所以每凑满 n 格就换一行：用 mid 整除列数 n 得到行号，对列数 n 取余得到列号。',
          '就像下标 4 除以 3 商 1 余 1，零拷贝直达 9。',
        ],
      },
      act3Intro: '用这个 2 乘 3 矩阵找 9，对照右侧代码逐步映射。',
      act4: {
        heading: '边界压测：L7 把除数写成行数 m 会直接越界！',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：matrix = [[1, 3]], target = 3',
          miniVisual: {
            type: 'matrix-flow',
            grid: [
              [1, 3],
              ['越界!', '越界!'],
            ],
            tones: { '0,0': 'sand', '0,1': 'sage', '1,0': 'coral', '1,1': 'coral' },
            axes: { rows: ['r0', 'r1✕'], cols: ['c0', 'c1'] },
            arrows: [{ from: [0, 1], to: [1, 1], tone: 'coral' }],
          },
          failMsg: 'm=1,n=2 时 mid=1 算得 1//1=1，行下标越界！',
          wrong: {
            tag: 'L7 误除以行数 m（曾踩 RE/WA）',
            lines: [
              'x = matrix[mid // m][mid % n]',
              '# m=1, mid=1 → matrix[1][1] 越界!',
            ],
          },
          right: {
            tag: 'L7 正解（商和余数一律除列数 n）',
            lines: [
              'x = matrix[mid // n][mid % n]',
              '# 1//2=0, 1%2=1 → matrix[0][1]=3',
            ],
            note: '工程建议命名 rows, cols 根治 m/n 混淆',
          },
        },
        narration: [
          '主流程很短，但第 7 行最容易手滑把行号除以行数 m。拿单行矩阵 1、3 找 3 压测：m 等于 1 时，1 整除 1 算出第 1 行直接越界崩溃。',
          '牢记一行宽 n 格，商和余数必须一律除以列数 n。',
        ],
      },
      act5: {
        badge: '识别信号：行间衔接有序矩阵 · 对比 #240',
        formula: 'x = matrix[mid // n][mid % n]',
        verdict: '时间 O(log(mn)) · 空间 O(1)',
        narration: [
          '看到下一行首大于上一行尾的矩阵查找，直接用虚拟一维二分，商余一律除以列数 n。',
          '时间 O(log mn)，空间 O(1)；若去掉行间衔接则改用 240 题 Z 字查找。',
        ],
      },
    },
  },

  // =========================================================================
  // #34 在排序数组中查找元素的第一个和最后一个位置
  // =========================================================================
  {
    id: 34,
    pitfall: '左右双模板找首尾时，右界含 l = mid 须配向上取整 l + r + 1 >> 1 防死循环；空数组下 r = size()-1 必先转 int 并在末尾验 l >= n || nums[l] != target。',
    videoOutro: '这道边界二分高频题你一次提交就 0 毫秒满分通过，左偏下取整配右偏上取整的肌肉记忆非常稳。复习牢记右偏必加一防死循环，以及空数组末尾校验，时间严格 O(log n)，空间 O(1)。',
    personal: {
      stats: {
        total: 1,
        accepted: 1,
        failed: 0,
        breakdown: {},
        langs: ['C++'],
        lastDate: '2024-06-30',
      },
      hasOwnComment: false,
      intuitionCue: '左偏模板往左挤卡出首个目标，右偏模板加 1 上取整往右挤卡出末个目标——两次二分各压一边，最后验一次目标存在即可。',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-06-30',
          runtime: '0 ms',
          memory: '15.7 MB',
          percentile: '击败 100% 时间',
          approach: '连续执行两次闭区间二分：第一遍下取整找首个 ≥ target 下标，第二遍上取整 l+r+1>>1 找末个 ≤ target 下标，末尾用越界与值校验拦截空数组和目标缺失。',
          code: "class Solution {\npublic:\n    vector<int> searchRange(vector<int>& nums, int target) {\n        int l = 0, r = nums.size() - 1;\n        vector<int> ans;\n        while (l < r) {\n            int mid = l + r >> 1;\n            if (target > nums[mid] ) l = mid + 1;\n            else r = mid; \n        }\n        ans.push_back(l);\n\n        l = 0, r = nums.size() - 1;\n        while (l < r) {\n            int mid = l + r + 1 >> 1;\n            if (target < nums[mid]) r = mid - 1;\n            else l = mid;\n        }\n        ans.push_back(l);\n        if(l < 0 || l >= nums.size() || nums[l] != target) return {-1, -1};\n        return ans;\n    }\n};",
        },
      ],
      mistakes: [
        {
          onceAc: true,
          status: '一次通过',
          date: '2024-06-30',
          passed: '',
          testcase: '',
          whatWentWrong: '一遍 0ms 满分靠精准配对：找左界用 l+r>>1 配 r=mid，找右界用 l+r+1>>1 配 l=mid 零死循环，且把 nums.size()-1 赋给 int r 并在末尾补齐 l >= nums.size() 完美兜住空数组。',
          howFixed: '冷复习严防两坑：右界循环但凡漏写 + 1，遇两元素区间必死循环；此外若不转 int 直接用无符号 size_t 做 size()-1 会下溢成极大正数越界崩溃。',
        },
      ],
      comparison: {
        myStyle: 'C++ 一遍过且 0ms 击败 100%，左偏下取整与右偏上取整两套模板切换如丝，直接夹出闭区间首尾下标，结尾一行防空防缺失。',
        optimalDiff: '最优 Python 解把两次查询合一为左闭右开 bound(upper) 函数，借 left < right 省掉上取整切换与空数组判断；两者严格同为 O(log n)/O(1)。',
        recommendation: '你自己的左右配对模板已形成 0ms 肌肉记忆，复习守住“r=mid 不加 1，l=mid 必加 1”即可；面试若被追问出现次数直接答 right - left + 1。',
      },
    },
    filmScript: {
      act1: {
        badge: '上下界二分 · O(log n) 含重复',
        goal: '目标：找 target = 8 的首尾下标 → [3, 4]',
        visual: {
          type: 'array-tape',
          label: 'nums',
          cells: [5, 7, 7, 8, 8, 10],
          tones: ['sand', 'sand', 'sand', 'sage', 'sage', 'sand'],
          verdictTag: '[3, 4] ✓',
          spans: [
            { from: 3, to: 4, on: 'cell', dir: 'down', text: '重复区间：首 3 ~ 尾 4', tone: 'sage' },
          ],
        },
        bottleneck: [
          '普通二分命中任一 8 后向左右线性扩散',
          '全相同数组 [8, 8, …, 8] 会直接退化回 O(n)！',
        ],
        brute: {
          title: '二分命中 + 双向扩',
          hint: 'while l>0 and nums[l-1]==t: l-=1',
          cost: '全重复最坏退化 O(n)',
          caption: '首尾都必须用二分锁定',
        },
        narration: [
          '第 34 题在含重复元素的有序数组里找目标的首尾下标，比如找 8 返回 3 和 4。',
          '若二分命中一个 8 再向两边线性扩散，遇到全 8 数组会退化成 O(n)。',
        ],
      },
      act2: {
        heading: '核心推导：统一左闭右开模板，夹出 [left, right)',
        visual: {
          type: 'array-tape',
          cells: [5, 7, 7, 8, 8, 10],
          tones: ['sand', 'sand', 'sand', 'sage', 'sage', 'sky'],
          cuts: [
            { val: 0 },
            { val: 1 },
            { val: 2 },
            { val: 3, label: 'left(≥8)', hit: true },
            { val: 4 },
            { val: 5, label: 'right(>8)', active: true },
            { val: 6 },
          ],
          spans: [
            { from: 3, to: 5, on: 'cut', dir: 'up', text: '左闭右开 [left, right) = [3, 5)', tone: 'sage' },
            { from: 0, to: 3, on: 'cut', dir: 'down', text: '< 8', tone: 'sand' },
            { from: 3, to: 5, on: 'cut', dir: 'down', text: '全为 8 → [3, 4]', tone: 'coral' },
          ],
        },
        sideCard: {
          title: '一函数两遍二分',
          rows: [
            { text: 'bound(False)：首个 ≥ t', tone: 'coral' },
            { text: 'bound(True)：首个 > t', tone: 'sky' },
            { text: '唯一差别：x == t 向哪走' },
            { text: 'left < right 即存在', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '遇相等：求左界收 hi=mid，求右界推 lo=mid+1；区间 [left, right) 夹出全目标',
        },
        narration: [
          '把找首尾统一成同一套左闭右开二分：先找首个大于等于 8 的切口 left，再找首个严格大于 8 的切口 right。',
          '两遍只在相等时方向不同。左闭右开的 3 到 5，正好夹出下标 3 和 4 这两个 8，所以末尾下标是 right 减 1，也就是 4。',
        ],
      },
      act3Intro: '用 5、7、7、8、8、10 查 8，对照右侧代码走两遍。',
      act4: {
        heading: '边界压测：为什么 L15 必须校验 left < right？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：nums = [5, 7, 10], target = 8',
          miniVisual: {
            type: 'array-tape',
            label: 'nums',
            cells: [5, 7, 10],
            tones: ['sand', 'sand', 'sky'],
            cuts: [
              { val: 0 },
              { val: 1 },
              { val: 2, label: 'l=r=2', hit: true },
              { val: 3 },
            ],
            spans: [
              { from: 2, to: 2, on: 'cut', dir: 'down', text: '空区间 → 错返 [2,1]', tone: 'coral' },
            ],
          },
          failMsg: '8 不在数组里，两界重合在 2，直接减一错返 [2, 1]！',
          wrong: {
            tag: 'L15 漏校验直接返回（返回倒挂下标）',
            lines: [
              'return [left, right - 1]',
              '# 缺失或空数组错返 [2, 1] 或 [0, -1]',
            ],
          },
          right: {
            tag: 'L15 正解（判左闭右开非空防缺失与空数组）',
            lines: [
              'if left < right: return [left, right - 1]',
              'return [-1, -1] # 兼防空数组与缺失',
            ],
            note: '出现次数可直接算 right - left，零分类讨论',
          },
        },
        narration: [
          '第 15 行最容易忘验目标存在。拿 5、7、10 找 8 压测：两界都停在下标 2，直接减一会错返 2 和 1。',
          '加上 left 小于 right 判断，目标缺失和空数组就能一并拦住。',
        ],
      },
      act5: {
        badge: '识别信号：有序数组重复区间 · 迁移 #35',
        formula: '[left, right - 1]  if left < right',
        verdict: '时间 O(log n) · 空间 O(1)',
        narration: [
          '看到有序数组查首尾位置，复用左闭右开模板求大于等于和严格大于两界，再验左小于右。',
          '时间严格 O(log n)，空间 O(1)。',
        ],
      },
    },
  },

  // =========================================================================
  // #33 搜索旋转排序数组
  // =========================================================================
  {
    id: 33,
    pitfall: '先找断点 div 再选段二分时，务必先特判未旋转（nums[0] < nums.back()），切段写 l = 0, r = div 忌手滑成 r = l；若写单次二分须守住 nums[lo] <= nums[mid] 等号。',
    videoOutro: '你之前两次未通过，一次是忘了特判未旋转数组，一次是在逗号赋值里把 r 等于 div 误写成 r 等于 l 导致整段坍缩。记住先锁有序半段再凭值域斩半，或双步法写清断点，时间 O(log n)，空间 O(1)。',
    personal: {
      stats: {
        total: 3,
        accepted: 1,
        failed: 2,
        breakdown: { 'Wrong Answer': 2 },
        langs: ['C++'],
        lastDate: '2024-07-01',
      },
      hasOwnComment: true,
      intuitionCue: '原版注释："左边：>nums[0] && >nums[n-1]，右边：<nums[0] && <nums[n-1]"——先二分劈出两座斜坡的断崖 div，再判目标落在哪座斜坡上做标准二分。',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-07-01',
          runtime: '3 ms',
          memory: '13.3 MB',
          percentile: '击败 2% 时间',
          approach: '两段式二分：先用右偏二分找到左高段末位断点 div，再依未旋转或 target >= nums[0] 锁定目标所在有序半段 [l, r]，最后做标准二分并校验命中。',
          code: "class Solution {\npublic:\n    int search(vector<int>& nums, int target) {\n        int l = 0, r = nums.size()-1;\n        while (l < r) {\n            int mid = l + r + 1 >> 1;\n            // 左边：>nums[0] && >nums[nums.size()-1]\n            // 右边：<nums[0] && <nums[nums.size()-1]\n            if (nums[mid] > nums[0] && nums[mid] > nums[nums.size()-1]) l = mid;\n            else r = mid - 1;\n        }\n        int div = l;\n        if (nums[0] < nums[nums.size() - 1]) l = 0, r = nums.size() - 1;\n        else if (target >= nums[0]) l = 0, r = div;\n        else l = div + 1, r = nums.size() - 1;\n        cout << l << \" \" << r << endl;\n        while (l < r) {\n            int mid = l + r + 1 >> 1;\n            if (target < nums[mid]) r = mid - 1;\n            else l = mid;\n        }\n        if (l < 0 || l >= nums.size() || nums[l] != target) return -1;\n        return l;\n    }\n};",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2024-07-01',
          passed: '144 / 195',
          testcase: '输入: [1,3], target=3 | 输出: -1 | 预期: 1',
          whatWentWrong: '没有特判“完全未旋转”的升序数组：在 [1,3] 上没有任何元素大于末位 3，断点 div 收敛到 0，导致 target=3 被圈死在 [0,0] 内漏查；同时叠加了 l = 0, r = l 赋值笔误。',
          howFixed: '最前面加上 if (nums[0] < nums[nums.size() - 1]) l = 0, r = nums.size() - 1; 放开整段搜索。',
          snippet: 'int div = l;\nif (target >= nums[0]) l = 0, r = l; // 未判未旋转且 r 被覆盖为 0\nelse l = div + 1, r = nums.size() - 1;',
        },
        {
          status: 'Wrong Answer',
          date: '2024-07-01',
          passed: '155 / 195',
          testcase: '输入: [3,5,1], target=5 | 输出: -1 | 预期: 1',
          whatWentWrong: '补完未旋转特判后，else if 分支仍残留逗号表达式 l = 0, r = l；C++ 从左到右先执行 l = 0 再执行 r = l，把整个左高段 [0, div] 瞬间坍缩成 [0, 0] 丢掉了下标 1 的 5。',
          howFixed: '把 r = l 修正为 r = div，用提前存好的断点变量定右界，195/195 全部通过。',
          snippet: 'int div = l;\nif (nums[0] < nums[nums.size() - 1]) l = 0, r = nums.size() - 1;\nelse if (target >= nums[0]) l = 0, r = l; // l 先变 0 导致 r=0！',
        },
      ],
      comparison: {
        myStyle: '思路很直观：先二分切出断点 div 再选有序半段搜目标，两行注释把高低斜坡刻画得很清楚；仅 AC 残留了一行调试 cout 拖到 3ms。',
        optimalDiff: '最优 Python 解用单次二分一次搞定：直接靠 nums[lo] <= nums[mid] 锁定有序半段再查值域，天然兼容未旋转数组，也少了一段逗号切区间的出错面。',
        recommendation: '面试两法都是 O(log n)/O(1) 满分：用你的双步法牢记未旋转特判、删 cout 且别混写 l/div；想代码更短就记单次有序半段二分并守住 <= 等号。',
      },
    },
    filmScript: {
      act1: {
        badge: '旋转二分 · n ≤ 5000（O(log n)）',
        goal: '目标：在旋转数组 [4,5,6,7,0,1,2] 中查 target = 0',
        visual: {
          type: 'bar-elevation',
          mode: 'cliff',
          values: [4, 5, 6, 7, 0, 1, 2],
          tones: ['sky', 'sky', 'sky', 'sky', 'coral', 'sage', 'sage'],
          pointers: { 3: '断崖', 4: 'target=0' },
        },
        bottleneck: [
          '旋转后中点 7 处出现断崖，整体不再单调递增',
          '只比 nums[mid] 与 target 无法判方向；线性扫 O(n) 超标！',
        ],
        brute: {
          title: '顺序线性遍历',
          hint: 'for i, x in enumerate(nums): if x == target',
          cost: 'O(n) 不满足对数要求',
          caption: '须利用局部有序半段斩半',
        },
        narration: [
          '第 33 题要在旋转一次的升序数组里对数时间找目标，比如在 4、5、6、7、0、1、2 里找 0。',
          '因为中间多了一处断崖，整体不再单调，普通二分会迷路，而线性扫描 O(n) 又达不到要求。',
        ],
      },
      act2: {
        heading: '核心推导：中点一刀切开，左右必有一半完全升序',
        visual: {
          type: 'bar-elevation',
          mode: 'cliff',
          values: [4, 5, 6, 7, 0, 1, 2],
          tones: ['sage', 'sage', 'sage', 'mustard', 'coral', 'sand', 'sand'],
          pointers: { 0: 'lo=4', 3: 'mid=7', 6: 'hi=2' },
          zone: { from: 0, to: 3, height: 4, style: 'gain', label: '左半 [4..7] 严格有序' },
        },
        sideCard: {
          title: '两步锁定去向',
          rows: [
            { text: '① 看 nums[lo] ≤ nums[mid]', tone: 'sky' },
            { text: '成立 → 左半 [lo,mid] 有序', tone: 'sage' },
            { text: '② target ∈ [4, 7) 否？', tone: 'coral' },
            { text: '0 不在内 → 整段丢弃去右！', tone: 'coral' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '全数组至多一处断崖：先用 nums[lo] ≤ nums[mid] 认出有序半段，再按值域斩半',
        },
        narration: [
          '整条数组最多只有一处下降断崖，所以从中点 mid 一刀切开，左右两半至少有一半不含断崖、完全升序。',
          '只要 nums[lo] 小于等于 nums[mid]，左半段 4 到 7 必然有序；目标 0 不在 4 到 7 之间，直接整段淘汰去右半找。',
        ],
      },
      act3Intro: '用同一组 4、5、6、7、0、1、2 搜 0，对照右侧代码走一遍。',
      act4: {
        heading: '边界压测：为什么 L8 绝不能漏掉等号 <= ？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：nums = [3, 1], target = 1（应返 1）',
          miniVisual: {
            type: 'bar-elevation',
            mode: 'cliff',
            values: [3, 1],
            tones: ['coral', 'sage'],
            pointers: { 0: 'lo=mid=0', 1: 'hi=1(目标)' },
          },
          failMsg: '3<3 为假误入右分支，把答案 1 错删返 -1！',
          wrong: {
            tag: 'L8 漏写等号（两元素区间翻车）',
            lines: [
              'if nums[lo] < nums[mid]:',
              '# lo==mid 时为假，[3,1] 找 1 误返 -1',
            ],
          },
          right: {
            tag: 'L8 正解（单元素左段本身有序）',
            lines: [
              'if nums[lo] <= nums[mid]:',
              '# lo==mid 走左分支，安全切到右半',
            ],
            note: '若改双步找断点（曾踩 WA），须特判未旋转且别混 l/div',
          },
        },
        narration: [
          '代码走通了，但第 8 行最容易手滑漏掉等号。拿两元素反例 3、1 找 1 压测：此时 lo 和 mid 都是 0，写小于会判假并误入右分支。',
          '结果把答案 1 错删返回负 1。单元素左段天然有序，必须写小于等于。',
        ],
      },
      act5: {
        badge: '识别信号：单断点旋转数组查找 · 迁移 #153',
        formula: 'nums[lo] <= nums[mid]  →  检有序段值域',
        verdict: '时间 O(log n) · 空间 O(1)',
        narration: [
          '看到旋转排序数组查目标，牢记中点一刀必有一半有序，先用小于等于认段再查值域。',
          '单次循环免特判未旋转，时间 O(log n)，空间 O(1)。',
        ],
      },
    },
  },

  // =========================================================================
  // #153 寻找旋转排序数组中的最小值
  // =========================================================================
  {
    id: 153,
    pitfall: '以 nums[0] 为标尺时形态是 [= > > < <]，下标 0 属左段，判断必须写 nums[mid] < nums[0]（不能写 > 把等号漏给右段）；若遇 LC 154 含重复元素须改锚定动态右端 nums[hi]。',
    videoOutro: '你之前写大于 nums[0] 推左界，结果在 [2, 1] 上把等于首元素的 0 号位误归右段返回了 2；改成小于 nums[0] 缩右界并写下 [= > > < <] 口诀后立刻 0 毫秒满分。时间 O(log n)，空间 O(1)。',
    personal: {
      stats: {
        total: 4,
        accepted: 3,
        failed: 1,
        breakdown: { 'Wrong Answer': 1 },
        langs: ['C++'],
        lastDate: '2024-09-13',
      },
      hasOwnComment: true,
      intuitionCue: '原版注释："[= > > < <]，二分第一处 < nums[0] 的位置"——把首元素单独标成 = 号，一下点穿它必须和 > 同属左段，不能被误划到右段！',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-13',
          runtime: '0 ms',
          memory: '12.7 MB',
          percentile: '击败 100% 时间',
          approach: '以 nums[0] 为基准在左闭右开 [0, n) 上找第一个严格小于 nums[0] 的下标：满足 < nums[0] 缩 r = mid，否则（涵盖 = 与 >）推 l = mid + 1；未旋转收敛到 n 时返回 nums[0]。',
          code: "class Solution {\npublic:\n    int findMin(vector<int>& nums) {\n        int l = 0, r = nums.size();\n        // [= > > < <]，二分第一处 < nums[0] 的位置\n        while (l < r) {\n            int mid = l + r >> 1;\n            if (nums[mid] < nums[0]) r = mid;\n            else l = mid + 1;\n        }\n        if (l == nums.size()) return nums[0];\n        return nums[l];\n    }\n};",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2024-09-05',
          passed: '131 / 150',
          testcase: '输入: [2,1] | 输出: 2 | 预期: 1',
          whatWentWrong: '想找首个小于 tep = nums[0] 的位置，分支却写成 nums[mid] > tep 才推 l；当 mid = 0 时 nums[0] == tep 落进 else，把首元误划进右段，[2,1] 收敛到 0 错返 2。',
          howFixed: '反过来把判据写成 if (nums[mid] < nums[0]) r = mid; else l = mid + 1;（让 >= nums[0] 全部归左段），配合 [= > > < <] 注释 0ms 满分通过。',
          snippet: 'int tep = nums[0];\nwhile (l < r) {\n    int mid = l + r >> 1;\n    if (nums[mid] > tep) l = mid + 1; // mid=0 时 == tep 误走 else！\n    else r = mid;\n}',
        },
      ],
      comparison: {
        myStyle: 'C++ 0ms 击败 100%，用左闭右开 [0, n) 搜第一处 < nums[0]，一句“[= > > < <]”注释精准锁定等号归属，未旋转由 l == n 兜底返回 nums[0]。',
        optimalDiff: '最优 Python 解锚定动态右端 nums[hi]（> 则推左界），省掉未旋转特判且能无缝升级含重复元素的 LC 154；两者同为 O(log n)/O(1)。',
        recommendation: '你的 [= > > < <] 口诀辨识度极高且已 0ms 封神，无重复题直接沿用；面试若追问含重复元素（LC 154），顺手切到动态右端 nums[hi] 即可。',
      },
    },
    filmScript: {
      act1: {
        badge: '右端锚定二分 · O(log n) 找谷底',
        goal: '目标：在 [4, 5, 6, 7, 0, 1, 2] 中找最小值 0',
        visual: {
          type: 'bar-elevation',
          mode: 'cliff',
          values: [4, 5, 6, 7, 0, 1, 2],
          tones: ['sky', 'sky', 'sky', 'sky', 'coral', 'sage', 'sage'],
          pointers: { 4: '谷底=0' },
        },
        bottleneck: [
          '线性扫下降点需 O(n)；若拿 mid 与左端 nums[lo] 比',
          '遇到已升序子段会迷失方向，无法统一判定左右！',
        ],
        brute: {
          title: '顺序遍历找下降点',
          hint: 'for i in range(1, n): if nums[i] < nums[i-1]',
          cost: 'O(n) 不达对数要求',
          caption: '需要跨旋转态的统一标尺',
        },
        narration: [
          '第 153 题求旋转排序数组的最小值，也就是断崖后面的谷底元素 0。',
          '线性扫下降点要 O(n)；如果拿中点跟左端比，遇到已经升序的子区间又会判反方向。',
        ],
      },
      act2: {
        heading: '核心推导：锚定当前右端 nums[hi]，两段界限一刀分明',
        visual: {
          type: 'bar-elevation',
          mode: 'cliff',
          values: [4, 5, 6, 7, 0, 1, 2],
          tones: ['coral', 'coral', 'coral', 'coral', 'sage', 'sage', 'sky'],
          pointers: { 3: 'mid=7(>2)', 6: '右标尺=2' },
          zone: { from: 0, to: 3, height: 2, style: 'water', label: '高段全 > nums[hi](2)' },
        },
        sideCard: {
          title: '右端标尺二段性',
          rows: [
            { text: '右端 nums[hi] 作动态标尺', tone: 'sky' },
            { text: 'nums[mid] > nums[hi]', tone: 'coral', mono: true },
            { text: '→ 必在高段，lo = mid + 1', tone: 'coral' },
            { text: '否则保中点，hi = mid', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '拿中点比当前右端 nums[hi]：大于右端抛中点往右，否则保中点往左，兼容未旋转',
        },
        narration: [
          '改拿当前右端 nums[hi] 当标尺，整个数组瞬间分成干净的两段：断崖左边全严格大于右端，右边全小于等于右端。',
          '第一刀中点是 7，比右端 2 大，最小值一定在它右边。',
          '所以中点比右端大就抛掉中点推 lo；否则中点本身可能就是谷底，保住它收 hi。',
        ],
      },
      act3Intro: '用同一组 4、5、6、7、0、1、2，对照右侧八行代码走一遍。',
      act4: {
        heading: '边界压测：为什么 L9 必须保中点写 hi = mid？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：nums = [3, 1, 2]（正确返回 1）',
          miniVisual: {
            type: 'bar-elevation',
            mode: 'cliff',
            values: [3, 1, 2],
            tones: ['sand', 'coral', 'sky'],
            pointers: { 1: 'mid=1(谷底!)', 2: 'hi=2' },
          },
          failMsg: '1 ≤ 2 时 mid 正是谷底，hi=mid−1 把 1 踢出错返 3！',
          wrong: {
            tag: 'L9 误删中点（曾踩边界 WA）',
            lines: [
              'else:',
              '    hi = mid - 1  # 把谷底 mid=1 踢掉！',
            ],
          },
          right: {
            tag: 'L9 正解（保留中点，因 mid < hi 不死循环）',
            lines: [
              'else:',
              '    hi = mid      # 留住潜在谷底，收敛于 1',
            ],
            note: '若改比 nums[0]，[2,1] 须判 < 避免等号归错段',
          },
        },
        narration: [
          '代码仅八行，但第 9 行最容易顺手写成 hi 等于 mid 减 1。拿 3、1、2 压测：中点 1 恰好就是谷底，减 1 会直接把答案踢出区间错返 3。',
          '务必保住中点写 hi 等于 mid；因向下取整 mid 恒小于 hi，绝不会死循环。',
        ],
      },
      act5: {
        badge: '识别信号：旋转数组找极值 · 迁移 #154',
        formula: 'nums[mid] > nums[hi] ? lo=mid+1 : hi=mid',
        verdict: '时间 O(log n) · 空间 O(1)',
        narration: [
          '旋转数组找最小值永远拿中点比动态右端 nums[hi]，大于抛中点往右，否则保中点往左。',
          '时间 O(log n)，空间 O(1)，含重复还可直接扩到 154 题。',
        ],
      },
    },
  },

  // =========================================================================
  // #4 寻找两个正序数组的中位数 (8 FAILS — DEEP FORENSICS!)
  // =========================================================================
  {
    id: 4,
    pitfall: '短数组二分切口三雷区：未判空直接读 nums1[0] 空指针、判据 nums1[mid-1] <= nums2[j] 写反成 >= 把大数放左半、及 n + m % 2 优先级坑；改用 ±∞ 哨兵可一次根除。',
    videoOutro: '这题你历时八次踩坑，先后排掉了空数组越界、草稿符号优先级和二分不等号写反成大于等于等硬骨头。以后把三支边界升级成正负无穷哨兵，只管交叉不逆序，时间做到 O(log(min(m,n)))，空间 O(1)。',
    personal: {
      stats: {
        total: 12,
        accepted: 4,
        failed: 8,
        breakdown: { 'Wrong Answer': 4, 'Compile Error': 2, 'Runtime Error': 2 },
        langs: ['C++'],
        lastDate: '2024-09-10',
      },
      hasOwnComment: true,
      intuitionCue: '原版注释："把元素少的放 nums1，划分线左边凑够 cnt 个元素，左侧最大值 ≤ 右侧最小值"——你从手画 7 组样例猜出 0+i 到 i+0 组合切法，一步步推到了短数组二分切口。',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-10',
          runtime: '38 ms',
          memory: '92.6 MB',
          percentile: '击败 6% 时间',
          approach: '交换保证 n <= m 并特判 n == 0 后，在 [0, n] 上用右偏 mid = l+r+1>>1 二分最大合法切口（满足 nums1[mid-1] <= nums2[j]），再分 i==0、i==n 与普遍情况求 leftmax 与 rightmin。',
          code: "class Solution {\npublic:\n    double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {\n        int n = nums1.size(), m = nums2.size();\n        if (n > m) {\n            swap(nums1, nums2);\n            swap(n, m);\n        }\n        int ss = n + m + 1 >> 1;\n        bool flag = (n + m) % 2;\n        if (n == 0) {\n            if (flag) return nums2[ss - 1];\n            return ((double)nums2[ss - 1] + nums2[ss])/2;\n        }\n        int l = 0, r = n;\n        while (l < r) {\n            int mid = l + r + 1 >> 1, j = ss - mid;\n            cout << l << \" \" << mid << \" \" << r << endl;\n            if (nums1[mid-1] <= nums2[j]) l = mid;\n            else r = mid - 1;\n        }\n        cout << l << endl;\n        int leftmax, rightmin, i = l, j = ss - i;\n        if (i == 0) {\n            // 特殊情况 1\n            leftmax = nums2[j-1];\n            rightmin = j != m? min(nums1[i], nums2[j]): nums1[i];\n        }\n        else if (i == n) {\n            // 特殊情况 2\n            leftmax = j != 0? max(nums1[i-1], nums2[j-1]): nums1[i-1];\n            rightmin = nums2[j];\n        }\n        else {\n            // 普遍情况\n            leftmax = max(nums1[i-1], nums2[j-1]);\n            rightmin = min(nums1[i], nums2[j]);\n        }\n        if (flag) return leftmax;\n        else return ((double)leftmax+rightmin)/2;\n        return 0;\n    }\n};\n",
        },
      ],
      mistakes: [
        {
          status: 'Runtime Error',
          date: '2024-09-05',
          passed: '3 / 2095',
          testcase: '输入: [], [1] | UBSan: reference binding to null pointer (stl_vector.h)',
          whatWentWrong: '最早用 for (i = 0..n) 线性验证“0+i 到 i+0 组合切法”时，漏判空数组 n == 0，在 i == 0 分支直接读取空 vector 的 nums1[0] 触发空指针解引用（同日另有 1 次 RE 与 3 次边界 WA）。',
          howFixed: '在循环前加上 if (n == 0) 直接由 nums2 算出中位数，并为 i==0、i==n 补齐 j != m 与 j != 0 保护，随后升级为二分切口。',
          snippet: 'for (int i = 0; i <= n; i ++ ) {\n    int j = ss - i;\n    if (i == 0) {\n        if (nums2[j - 1] > nums1[i]) continue; // n=0 时 nums1[0] 越界！',
        },
        {
          status: 'Compile Error',
          date: '2024-09-10',
          passed: '0 / 4',
          testcase: 'Line 4: error: expected \';\' after expression (nums1[mid] > nums2[idx + 1])',
          whatWentWrong: '9 月 10 日重写二分版时半成品提交：check 漏参漏分号，同时草稿里还暗藏 l+r>>1 配 l=mid 必死循环、未防 nums1[l+1] 越界、以及 n + m % 2 运算符优先级（% 高于 +）三重隐患。',
          howFixed: '删掉多余 check 内联条件，改用右偏 l+r+1>>1 匹配 l=mid，并把奇偶判断加括号写成 (n + m) % 2。',
          snippet: 'bool check(vector<int>& nums1, vector<int>& nums2) {\n    nums1[mid] > nums2[idx + 1]\n}\n...\nif (n + m % 2 == 1) return left; // % 优先级高于 +！',
        },
        {
          status: 'Wrong Answer',
          date: '2024-09-10',
          passed: '415 / 2096',
          testcase: '输入: [1,3], [2] | 输出: 3.00000 | 预期: 2.00000',
          whatWentWrong: '临门一脚仅错一个符号：想二分满足 nums1[mid-1] <= nums2[j] 的最大切口，却把 <= 写反成 >=，导致 nums1 左侧偏大时反而继续右推 l，[1,3] 与 [2] 把 3 错划进左半区返 3.0。',
          howFixed: '把判断符 >= 翻回 <=（nums1[mid-1] <= nums2[j]），瞬间从 415/2096 全通 2096/2096。',
          snippet: 'while (l < r) {\n    int mid = l + r + 1 >> 1, j = ss - mid;\n    if (nums1[mid-1] >= nums2[j]) l = mid; // 写反了！应为 <=\n    else r = mid - 1;\n}',
        },
      ],
      comparison: {
        myStyle: '从手画 7 组草稿线性试切一路啃到短数组右偏二分，巧用 l+r+1>>1 保证循环内 mid-1≥0 且 j<m 绝不越界；仅因调试 cout 耗时 38ms、收尾分了 3 支特判。',
        optimalDiff: '最优 Python 解同达 O(log(min(m,n)))/O(1)，核心升级是用 ±∞ 哨兵补齐切口空侧，把 n==0、i==0、i==n 全部抹平为统一四变量比较，代码砍半且极不易写错符号。',
        recommendation: '你已经靠硬推吃透了“短数组二分切口”的底层本质；下次面试把 3 支特判升级成 INT_MIN/INT_MAX 哨兵并删掉 cout，15 行写出零边界 0ms 神作。',
      },
    },
    filmScript: {
      act1: {
        badge: '二分划分切口 · O(log min(m,n))',
        goal: '目标：不合并，求 [1,3,8] 与 [2,7,9] 的中位数 5.0',
        visual: {
          type: 'array-tape',
          label: 'nums1',
          cells: [1, 3, 8],
          tones: ['sky', 'sky', 'sage'],
          cutAfter: 2,
          label2: 'nums2',
          cells2: [2, 7, 9],
          tones2: ['sky', 'sage', 'sage'],
          cutAfter2: 1,
          crossNote: '左半 3 数 {1,2,3} ≤ 右半 3 数 {7,8,9}',
        },
        bottleneck: [
          '双指针归并走一半，每步仅排掉 1 个数，需 O(m+n)',
          '无法二分单个值，必须改二分「左右两半的切口」！',
        ],
        brute: {
          title: '双指针归并至中位',
          hint: '走 (m+n)//2 步逐个比大小',
          cost: 'O(m + n) 不达对数要求',
          caption: '把求值转化为找划分切口',
        },
        narration: [
          '第 4 题要在对数时间求两个正序数组的中位数，比如 1、3、8 和 2、7、9 合并后中位数是 5.0。',
          '双指针归并走到一半虽然直觉，但时间是 O(m 加 n)，想提速到对数级，就得改二分划分切口。',
        ],
      },
      act2: {
        heading: '核心推导：只在短数组切一刀 i，交叉不逆序即刻出答案',
        visual: {
          type: 'array-tape',
          label: 'a',
          cells: [1, 3, 8],
          tones: ['sand', 'sky', 'sage'],
          cutAfter: 2,
          label2: 'b',
          cells2: [2, 7, 9],
          tones2: ['sky', 'sage', 'sand'],
          cutAfter2: 1,
          crossNote: 'al(3) ≤ br(7) 且 bl(2) ≤ ar(8) ✓',
        },
        sideCard: {
          title: '切口四邻与联动',
          rows: [
            { text: '左半总数 half = (m+n+1)//2' },
            { text: '定 i → 自动联动 j = half−i', tone: 'sky' },
            { text: 'al > br 缩 hi；bl > ar 推 lo', tone: 'coral' },
            { text: '(max(3,2)+min(8,7))/2 = 5.0', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '先换短数组确保 m ≤ n，空侧补 ±∞ 哨兵，交叉不逆序直接算中位数',
        },
        narration: [
          '总长 6，左半边要恰好 3 个数。短数组 a 切 i 个，b 就只能切 half 减 i 个。先试 i 等于 1：左边有 7，右边却有 3，切错了。',
          '说明 a 切少了。i 越大，a 的左边越大，b 的左边越小，所以能二分。i 等于 2 时，左边最大 3，右边最小 7，中位数 5.0。',
        ],
      },
      act3Intro: '用同一组 1、3、8 和 2、7、9，对照右侧代码逐步试切。',
      act4: {
        heading: '边界压测：为什么 L4-5 必须先交换短数组？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：a=[1,2,3,4,5], b=[9]（half=3）',
          miniVisual: {
            type: 'array-tape',
            label: 'a(长)',
            cells: [1, 2, 3, 4, 5],
            tones: ['sky', 'sky', 'sky', 'coral', 'sand'],
            cutAfter: 4,
            label2: 'b(短)',
            cells2: [9],
            tones2: ['coral'],
            cutAfter2: 0,
            crossNote: 'i=4 → j = 3−4 = −1 负下标越界！',
          },
          failMsg: '不换短数组致 i=4、j=−1，读 b[−2] 直接崩溃！',
          wrong: {
            tag: 'L4-5 漏交换（曾踩越界 RE）',
            lines: [
              'a, b = nums1, nums2',
              '# 漏判 len(a)>len(b)，j=half-i 变负!',
            ],
          },
          right: {
            tag: 'L4-5 正解（先保 m ≤ n，锁定 0 ≤ j ≤ n）',
            lines: [
              'if len(a) > len(b):',
              '    a, b = b, a',
            ],
            note: '另防空侧补 ±inf 哨兵，且判据 al > br 别写反',
          },
        },
        narration: [
          '代码走通了，但第 4、5 行千万别漏掉交换短数组。拿 1 到 5 和 9 压测：不交换时二分会试到 i 等于 4，算出 j 等于负 1 直接越界崩溃。',
          '先保证 a 更短，再给空侧补正负无穷哨兵，所有边界和空数组一次兜底。',
        ],
      },
      act5: {
        badge: '识别信号：双有序数组求中位/第K小 · 迁移 #295',
        formula: 'al <= br and bl <= ar  →  O(1) 出中位',
        verdict: '时间 O(log m) · 空间 O(1)',
        narration: [
          '看到两个正序数组求中位数，牢记三步：先换短数组、联动定 j、空侧补正负无穷验证交叉有序。',
          '时间 O(log min(m,n))，空间 O(1)。',
        ],
      },
    },
  },

  // =========================================================================
  // #20 有效的括号
  // =========================================================================
  {
    id: 20,
    pitfall: '括号栈必设前后两道空栈闸门：遇右括号读 S.top() 前必先判 S.empty() 防段错误（如 "]"），结尾绝不能直接 return true，须返 S.empty() 拦住多余左括号（如 "["）。',
    videoOutro: '你之前两轮踩坑刚好集齐了括号栈的两大经典雷区：一次结尾直接返回真漏拦了孤立左括号，半年后又忘在取栈顶前判空被单右括号炸崩。牢记遇右先判空、结束再判空，时间空间均为 O(n)。',
    personal: {
      stats: {
        total: 7,
        accepted: 4,
        failed: 3,
        breakdown: { 'Runtime Error': 2, 'Wrong Answer': 1 },
        langs: ['C++', 'C'],
        lastDate: '2024-09-13',
      },
      hasOwnComment: false,
      intuitionCue: '左括号像打开一层套娃压进栈，右括号必须跟最里层套娃配对——开盖前先摸袋子空不空，扫完还要确认袋子彻底清空！',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-13',
          runtime: '0 ms',
          memory: '7.7 MB',
          percentile: '击败 100% 时间',
          approach: '用局部 stack<char> S 存未闭合左括号；遇右括号先检查 S.size() == 0 防止空栈崩溃，再逐类比对栈顶并弹栈，末尾返回 S.size() == 0 验空。',
          code: "class Solution {\npublic:\n    bool isValid(string s) {\n        stack<char> S;\n        for (auto c: s) {\n            if (c == '(' || c == '{' || c == '[') {\n                S.push(c);\n                continue;\n            }\n            if (S.size() == 0) return false;\n            if (c == ')' && S.top() == '(') S.pop();\n            else if (c == '}' && S.top() == '{') S.pop();\n            else if (c == ']' && S.top() == '[') S.pop();\n            else return false;\n        }\n        return S.size() == 0;\n    }\n};",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2024-03-05',
          passed: '5 / 97',
          testcase: '输入: "[" | 输出: true | 预期: false',
          whatWentWrong: '循环结束后直接写死 return true，未检查栈里是否还滞留着未闭合的左括号；遇到单个 "[" 扫完全程无失配便误判有效（同日还因未判栈空触发 1 次 RE）。',
          howFixed: '把结尾改为 return S.size() == 0;，并把类成员 stack<char> S 移进函数局部变量避免多用例状态串台。',
          snippet: 'for (char c: s){\n    if (c == \'{\' || c == \'(\' || c == \'[\') S.push(c);\n    else { ... }\n}\nreturn true; // 忘了检查栈是否清空！',
        },
        {
          status: 'Runtime Error',
          date: '2024-09-05',
          passed: '7 / 99',
          testcase: '输入: "]" | ASan: SEGV on unknown address (Line 9: S.top())',
          whatWentWrong: '半年后重刷记住了结尾 return S.size()==0，却忘了在遇右括号读 S.top() 前先判空；输入单个 "]" 时对空 std::stack 调用 top() 直接触发段错误崩溃。',
          howFixed: '在左括号 continue 之后、所有 S.top() 之前补上 if (S.size() == 0) return false;，达成 0ms 击败 100%。',
          snippet: 'else {\n    if (c == \')\' && S.top() == \'(\') {S.pop(); continue;}\n    if (c == \']\' && S.top() == \'[\') {S.pop(); continue;}',
        },
      ],
      comparison: {
        myStyle: '最新 9 月 C++ AC 仅 14 行且 0ms 击败 100%，continue 剥离左括号后先判空再比栈顶，结尾再验栈空，两处历史踩坑已彻底封死。',
        optimalDiff: '最优 Python 解同为 O(n)/O(n)，借助 pairs 右到左字典把三条 if/else if 合成一行 not stack or stack.pop() != pairs[ch]，结构更精炼易扩展。',
        recommendation: '你的 0ms C++ 骨架已经很干净；复习把“遇右先判空、扫完再判空”两道闸门绑定记忆，顺手加个奇数长度 s.size() % 2 提前剪枝更老道。',
      },
    },
    filmScript: {
      act1: {
        badge: '栈匹配模型 · n ≤ 10⁴（O(n)）',
        goal: '目标：判断 "([])" 是否类型对应且正确嵌套',
        visual: {
          type: 'array-tape',
          label: 's',
          cells: ['(', '[', ']', ')'],
          tones: ['sky', 'sage', 'sage', 'sky'],
          verdictTag: '有效 ✓',
          spans: [
            { from: 1, to: 2, on: 'cell', dir: 'down', text: '内层 [] 先闭合', tone: 'sage' },
            { from: 0, to: 3, on: 'cell', dir: 'down', text: '外层 () 后闭合', tone: 'sky' },
          ],
        },
        bottleneck: [
          '只用计数器统计左右数量 → 拦不住 "([)]" 交叉错配',
          '反复查找删除相邻括号对 → 深层嵌套退化成 O(n²)！',
        ],
        brute: {
          title: '反复替换相邻括号',
          hint: 'while "()" in s or "[]" in s: replace',
          cost: 'O(n²) 反复建新串超时',
          caption: '后开必先闭，需记录嵌套序',
        },
        narration: [
          '第 20 题判断括号串是否有效，比如圆括号套方括号，必须内层先闭合、外层后闭合。',
          '单靠计数器防不住交叉错配，反复替换删除相邻括号对又会退化到 O(n²)。',
        ],
      },
      act2: {
        heading: '核心推导：后开先闭即栈，右括号只配当前栈顶',
        visual: {
          type: 'stack-queue-machine',
          mode: 'stack',
          slots: [
            { val: '(', sub: '外层', tone: 'sky' },
            { val: '[', sub: '栈顶', tone: 'mustard' },
          ],
          incoming: { val: ']', action: 'match' },
          popped: [
            { val: '[', reason: '与 ] 匹配抵消 ✓' },
          ],
        },
        sideCard: {
          title: '左入右消三步走',
          rows: [
            { text: '建映射 pairs：右 → 左', tone: 'sky' },
            { text: '遇左括号：直接入栈等待' },
            { text: '遇右括号：验栈顶并弹出', tone: 'sage' },
            { text: '扫完必须栈空才为 True', tone: 'coral' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '不变量：栈内自底向上全是尚未闭合的左括号，右括号唯一可配对象即栈顶',
        },
        narration: [
          '合法括号遵循后打开必须先闭合的顺序，这正是栈的后进先出特性。',
          '遍历时遇左括号压栈等待，遇右括号查映射表比对栈顶：像右方括号一来，立刻与栈顶左方括号抵消弹出，露出外层圆括号。',
          '扫完若栈彻底清空才合法。',
        ],
      },
      act3Intro: '用同一组嵌套串 ([])，对照右侧九行代码走一遍。',
      act4: {
        heading: '边界压测：L7 和 L11 两道空栈闸门缺一不可！',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：s = "]" 与 s = "["（均应返 False）',
          miniVisual: {
            type: 'stack-queue-machine',
            mode: 'stack',
            slots: [
              { val: '空栈', tone: 'coral' },
            ],
            incoming: { val: ']', action: 'evict' },
            popped: [
              { val: '顶', reason: '空栈 RE!' },
            ],
          },
          failMsg: '"]" 空栈 pop 崩溃，"[" 扫完未判空误返 True！',
          wrong: {
            tag: 'L7/L11 漏空栈闸门（曾踩 RE & WA）',
            lines: [
              'if stack.pop() != pairs[ch]: # "]" 崩',
              'return True # "[" 滞留栈内误判有效',
            ],
          },
          right: {
            tag: 'L7 & L11 正解（遇右先判空 + 结束再判空）',
            lines: [
              'if not stack or stack.pop() != pairs[ch]:',
              'return not stack',
            ],
            note: '奇数长度 len(s) % 2 可直接提前剪枝返 False',
          },
        },
        narration: [
          '代码走通了，但第 7 行和第 11 行的两道空栈闸门最容易各漏一个：遇到单右括号直接弹栈会崩溃。',
          '遇到单左括号如果结尾写死返回 True 又会放跑残留。务必遇右先判空、结束再判 not stack。',
        ],
      },
      act5: {
        badge: '识别信号：嵌套配对消除 · 迁移 #32 / #394',
        formula: 'not stack or stack.pop() != pairs[ch]',
        verdict: '时间 O(n) · 空间 O(n)',
        narration: [
          '看到嵌套配对消除，立刻用栈加右到左映射表，死守遇右先判空、扫完再判空两道闸门。',
          '每字符至多进出一次，时间空间均为 O(n)。',
        ],
      },
    },
  },

  // =========================================================================
  // #155 最小栈
  // =========================================================================
  {
    id: 155,
    pitfall: '忌用 multiset 维最小：不仅 push/pop 退化 O(log n)，栈空后执行 *M.begin() 会解引用 M.end() 读出垃圾值 0；改压缩辅助栈须用 val <= mm.top() 保住重复最小值。',
    videoOutro: '你之前用 multiset 不仅把复杂度拖成了 O(log n)，还在栈弹空后解引用 M.begin 读出垃圾值零导致出错；果断换双栈并写上小于等于后立刻击败百分百。记住前缀最小快照思想，全操作严格 O(1)，空间 O(n)。',
    personal: {
      stats: {
        total: 4,
        accepted: 3,
        failed: 1,
        breakdown: { 'Wrong Answer': 1 },
        langs: ['C++', 'C'],
        lastDate: '2024-09-05',
      },
      hasOwnComment: false,
      intuitionCue: '主栈装所有数，辅助栈只记“刷新或追平历史最低纪录”的入栈者——出栈撞上纪录保持者就同步下岗，O(1) 随时亮出当前最低。',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-05',
          runtime: '25 ms',
          memory: '22 MB',
          percentile: '击败 99.99% 时间',
          approach: '维护主栈 data 与压缩单调辅助栈 mm：push 时仅当 mm 空或 val <= mm.top() 同步入辅助栈，pop 时若两栈顶相等则同步弹出，四操作全达严格 O(1)。',
          code: "class MinStack {\npublic:\n    stack<int> data;\n    stack<int> mm;\n    MinStack() {\n\n    }\n    \n    void push(int val) {\n        data.push(val);\n        if (mm.size()==0 || val <= mm.top()) mm.push(val);\n    }\n    \n    void pop() {\n        if (data.top()==mm.top()) {\n            data.pop();\n            mm.pop();\n        }\n        else data.pop();\n    }\n    \n    int top() {\n        return data.top();\n    }\n    \n    int getMin() {\n        return mm.top();\n    }\n};\n\n/**\n * Your MinStack object will be instantiated and called as such:\n * MinStack* obj = new MinStack();\n * obj->push(val);\n * obj->pop();\n * int param_3 = obj->top();\n * int param_4 = obj->getMin();\n */",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2024-09-05',
          passed: '28 / 31',
          testcase: '输入: 压入 2147483646×2, 2147483647 并弹空后再压 2147483647 查最小 | 输出: 0 | 预期: 2147483647',
          whatWentWrong: '用 multiset 既让增删掉到 O(log n)，更隐蔽的是第 3 次 pop 弹空后，minelem = *M.begin() 解引用空容器 M.end() 读出垃圾值 0，致后续 min(0, 2147483647) 错返 0！',
          howFixed: '彻底抛弃 multiset 与独立变量 minelem，改用双栈 data + mm（push 判 val <= mm.top()，pop 相等同弹），瞬间实现真 O(1) 且击败 99.99%。',
          snippet: 'void pop() {\n    M.erase(M.find(S.top()));\n    S.pop();\n    minelem = *M.begin(); // 栈空时解引用 M.end() 读出 0！\n}',
        },
      ],
      comparison: {
        myStyle: '果断从 O(log n) 的 multiset 转向主栈配压缩单调栈 mm，精准写出 val <= mm.top() 保护重复最小值，递增序列更省空间且跑出击败 99.99% 的真 O(1)。',
        optimalDiff: '最优 Python 解把 (val, curMin) 打包成单栈元组，每层自带前缀最小值快照，连等号判断都省掉、天然防误删重复最小；两者同为 O(1) 时间、最坏 O(n) 空间。',
        recommendation: '你的双栈压缩版已达 O(1) 满分；面试写这套时主动点出 <= 等号防重复最小误删，若被追问 O(1) 额外空间再亮出 64 位差值编码栈。',
      },
    },
    filmScript: {
      act1: {
        badge: '前缀快照栈 · 全操作严格 O(1)',
        goal: '目标：push(3,1,2) 后连弹两次，随时 O(1) 查最小',
        visual: {
          type: 'array-tape',
          label: '操作序',
          cells: ['+3', '+1', '+2', 'min?', 'pop', 'pop', 'min?'],
          tones: ['sand', 'sage', 'sand', 'mustard', 'coral', 'coral', 'mustard'],
          spans: [
            { from: 0, to: 2, on: 'cell', dir: 'down', text: '此时最小 = 1', tone: 'sage' },
            { from: 4, to: 6, on: 'cell', dir: 'down', text: '弹走 2、1 后恢复 3 !', tone: 'coral' },
          ],
        },
        bottleneck: [
          '只用一个变量 minVal → 弹出 1 后找不回历史次小 3',
          '遍历重扫 O(n)，挂平衡树/堆增删也要 O(log n)！',
        ],
        brute: {
          title: '单变量或平衡树',
          hint: 'pop 最小后 O(n) 重扫或 O(log n) 删树',
          cost: '无法做到四操作全 O(1)',
          caption: '需要随弹栈自动回滚最小',
        },
        narration: [
          '第 155 题要求入栈、出栈、取顶和查最小全是 O(1)。像依次压入 3、1、2，弹出 1 后最小值要立刻恢复成 3。',
          '单变量弹完就丢了次小，重扫要 O(n)，挂平衡树也要 O(log n)。',
        ],
      },
      act2: {
        heading: '核心推导：栈底前缀静止不变，每层打包历史最小',
        visual: {
          type: 'stack-queue-machine',
          mode: 'min-stack',
          slots: [
            { val: '3', sub: '3', tone: 'sand' },
            { val: '1', sub: '1', tone: 'sage' },
            { val: '2', sub: '1', tone: 'mustard' },
          ],
          incoming: { val: '2', action: 'push' },
          popped: [
            { val: '(2,1)', reason: '下层仍存 1' },
            { val: '(1,1)', reason: '露回底层的 3' },
          ],
        },
        sideCard: {
          title: '前缀快照不变量',
          rows: [
            { text: '栈只从顶增删，下层永不变' },
            { text: '每层存 (val, low) 二元组', tone: 'sky' },
            { text: 'low = min(val, prevMin)', tone: 'sage', mono: true },
            { text: 'pop 自动露出上层历史最小', tone: 'coral' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '不变量：第 k 层快照 low_k = min(val_0..val_k)，出栈即零成本历史回滚',
        },
        narration: [
          '秘密在于栈只从顶部增删，任意元素压在栈里时，它下方的元素集合永不改变。',
          '所以每层都能在入栈瞬间把数值和截至本层的前缀最小值打包存一起：压入 3、1、2 对应最小 3、1、1。',
          '弹出顶层，下一层的历史最小自动露回栈顶。',
        ],
      },
      act3Intro: '用同一组操作序列，对照右侧十六行代码走一遍。',
      act4: {
        heading: '边界压测：重复最小值与弹空栈如何防脱节？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：push(2), push(1), push(1), pop()',
          miniVisual: {
            type: 'stack-queue-machine',
            mode: 'min-stack',
            slots: [
              { val: '2', sub: '2', tone: 'sand' },
              { val: '1', sub: '1', tone: 'sage' },
              { val: '1', sub: '漏记!', tone: 'coral' },
            ],
            popped: [
              { val: '1', reason: '误删最小!' },
            ],
          },
          failMsg: '重复 1 漏同步记录，弹走一个 1 后错返最小 2！',
          wrong: {
            tag: '压缩同步漏等号（重复最小脱节）',
            lines: [
              'if val < self.getMin(): # 漏等号 <= !',
              '# 第二个 1 未同步记录，pop 后丢最小',
            ],
          },
          right: {
            tag: 'L6-7 正解（每层同步元组，重复与弹空免坑）',
            lines: [
              'low = min(val, self.getMin()) if self.stack else val',
              'self.stack.append((val, low))',
            ],
            note: '另防弹空：曾踩 multiset 空容器解引用 WA',
          },
        },
        narration: [
          '代码走通了，但写辅助最小栈最容易在重复最小值上翻车。拿连续压入 2、1、1 再弹一次压测：若只在严格小于时记录最小，弹走一个 1 会把最小值误删。',
          '第 6、7 行逐层同步存元组，既保住重复最小，也借判空兜住栈弹空后再入栈。',
        ],
      },
      act5: {
        badge: '识别信号：栈操作配 O(1) 极值 · 迁移 #239',
        formula: 'stack.append((val, min(val, low)))',
        verdict: '全操作 O(1) · 空间 O(n)',
        narration: [
          '看到栈操作要求常数时间查极值，立刻想前缀快照思想：每层把原值和前缀最小打包入栈。',
          '出栈自动回滚，四项操作全部 O(1)，空间 O(n)。',
        ],
      },
    },
  },
]
