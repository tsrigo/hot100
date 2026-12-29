export default [
  {
    id: 102,
    pitfall: '分层广搜切记进层先拍队列长度快照再弹出，否则会把下层孩子混入本层；写 C++ 二维数组时务必先建本层容器再写入，切忌对空 ans 直接下标 ans[cnt].push_back 触发空引用崩溃。',
    videoOutro: '你早期写 C++ 时曾对空二维数组直接下标写入触发运行报错，后来改成单队列快照长度加局部列表，零毫秒一次打通。记住进层先锁队列长度、出队再压孩子，时间 O(n)，空间 O(w)。',
    personal: {
      stats: {
        total: 5,
        accepted: 4,
        failed: 1,
        breakdown: { 'Runtime Error': 1 },
        langs: ['Python3', 'C++'],
        lastDate: '2025-07-07',
      },
      hasOwnComment: true,
      intuitionCue: '「使用单个队列，并在每一层开始时记录下当前层的节点数量」——每进一层先拍队列长度快照，把本层出队配额锁死，新来的孩子自动排到下一层。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-07-07',
          runtime: '0 ms',
          memory: '18.2 MB',
          percentile: '击败 100% 时间',
          approach: '特判空根后用单队列 deque([root]) 推进，每层先快照 level_size = len(queue) 锁定本层节点数，循环弹出并收集到 current_level_nodes，同时把非空左右孩子压入队尾。',
          code: "# Definition for a binary tree node.\n# class TreeNode:\n#     def __init__(self, val=0, left=None, right=None):\n#         self.val = val\n#         self.left = left\n#         self.right = right\nclass Solution:\n    def levelOrder(self, root: Optional[TreeNode]) -> List[List[int]]:\n        if not root:\n            return []\n        res = []\n        queue = deque([root])\n\n        while queue:\n            level_size = len(queue)\n            current_level_nodes = []\n            for _ in range(level_size):\n                node = queue.popleft()\n                if node.left:\n                    queue.append(node.left)\n                if node.right:\n                    queue.append(node.right)\n                current_level_nodes.append(node.val)\n            res.append(current_level_nodes)\n        \n        return res",
        },
      ],
      mistakes: [
        {
          status: 'Runtime Error',
          date: '2024-03-21',
          passed: '0 / 35',
          testcase: '输入: [3,9,20,null,null,15,7] | 报错: reference binding to null pointer of type std::vector<int>',
          whatWentWrong: '早期 C++ 用双队列 Q/todo 配合层号 cnt，却对空二维数组 ans 直接下标访问 ans[cnt].push_back(hh->val)，未先扩充该层容器导致空引用越界崩溃。',
          howFixed: '每层先建局部列表 current_level_nodes 收集完毕再 append 进结果，并在 2025 Python3 中精简为单队列配合 level_size 快照，直接 0 ms 通过。',
          snippet: "    while (Q.size() || todo.size()) {\n        while (Q.size()) {\n            TreeNode* hh = Q.front();\n            Q.pop();\n            ans[cnt].push_back(hh->val);",
        },
      ],
      comparison: {
        myStyle: '你 2025 的 Python3 解法用 level_size 锁层宽并局部收集 current_level_nodes，特判空根干净利落，已经跑出 0 ms 满分速度。',
        optimalDiff: '与简洁最优解同为 O(n) 时间、O(w) 空间的单队列分层 BFS；仅差在最优解用一行条件表达式初始化队列并省略临时变量 level_size。',
        recommendation: '你的单队列快照骨架就是面试标准最优写法，直接沿用即可；若改写 C++ 务必先建局部 vector 或 emplace_back 再写入，杜绝空下标越界。',
      },
    },
    filmScript: {
      act1: {
        badge: '分层广搜 · n ≤ 2000 节点',
        goal: '目标：按深度从上到下分组，输出 [[3],[9,20],[15,7]]',
        visual: {
          type: 'tree-paths',
          nodes: [3, 9, 20, null, null, 15, 7],
          tones: { 0: 'sky', 1: 'sage', 2: 'sage', 5: 'mustard', 6: 'mustard' },
          badges: { 0: '第 1 层', 1: '第 2 层', 5: '第 3 层' },
        },
        bottleneck: [
          '逐层从根重搜会反复走浅层；斜树退化到 O(n²)',
          '普通一维广搜不记录层界，无法把相邻层切开',
        ],
        brute: {
          title: '逐层从根重搜',
          hint: 'for d in range(h): dfs(root, d)',
          cost: 'O(n²) 斜树反复扫浅层',
          caption: '重复遍历 · 必须单遍分层',
        },
        narration: [
          '第 102 题要把二叉树按层从左到右分组，这棵树三层分别是 3、9 和 20、以及 15 和 7。',
          '若每层都从根重搜，斜树会退化到 O(n²)；普通广搜又分不清层与层的边界。',
        ],
      },
      act2: {
        heading: '核心推导：进层拍下 len(queue) 快照锁配额',
        visual: {
          type: 'tree-paths',
          nodes: [3, 9, 20, null, null, 15, 7],
          tones: { 0: 'sand', 1: 'coral', 2: 'coral', 5: 'sky', 6: 'sky' },
          paths: [
            { indices: [1, 2], tone: 'coral' },
            { indices: [5, 6], tone: 'sky' },
          ],
          badges: { 0: '已出队 ✓', 2: '本层快照=2', 6: '孩子排下层' },
        },
        sideCard: {
          title: '单队列分层三拍',
          rows: [
            { text: '进 while 时队里全是当前层' },
            { text: '快照 len(queue) 锁本层配额', tone: 'coral' },
            { text: '只弹配额个，孩子追加队尾', tone: 'sky' },
            { text: '下一轮自然对齐下一层 ✓', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '分层铁律：外层按层推进，内层 for _ in range(len(queue)) 只弹本层',
        },
        narration: [
          '其实单队列就能精准切层：每次进入外层循环，队列里恰好全是同一层节点。',
          '此时先拍下 len(queue) 快照锁定配额，只弹出这几个节点，把它们的孩子追加到队尾。',
          '比如队列里是 9 和 20，就只弹 2 个，15 和 7 留到下一层。本层收尾后，队里剩下的正好全是下一层，单遍线性扫完。',
        ],
      },
      act3Intro: '对照右侧代码，用 [3,9,20,null,null,15,7] 走一遍。',
      act4: {
        heading: '边界压测：为什么 L9 必须先锁 len(queue)？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：root = [3,9,20]（预期 [[3],[9,20]]）',
          miniVisual: {
            type: 'tree-paths',
            nodes: [3, 9, 20],
            tones: { 0: 'coral', 1: 'coral', 2: 'coral' },
            paths: [{ indices: [1, 0, 2], tone: 'coral' }],
            badges: { 0: 'L0 混层!', 1: 'L1', 2: 'L1' },
          },
          failMsg: 'while queue 边出边进，三节点全混进同一层！',
          wrong: {
            tag: 'L9 漏锁本层长度',
            lines: [
              'while queue:  # 未锁本层配额',
              '    node = queue.popleft()',
              '    row.append(node.val)',
            ],
          },
          right: {
            tag: 'L9 正解（快照锁配额 + 局部 row）',
            lines: [
              'for _ in range(len(queue)):',
              '    node = queue.popleft()',
              '    row.append(node.val)',
            ],
            note: 'C++ 先建局部层容器，忌对空 ans[cnt] 写入（曾踩 RE）',
          },
        },
        narration: [
          '代码跑通了，但第 9 行若偷懒不锁 len(queue)，拿 [3,9,20] 压测，新入队的 9 和 20 会被本轮一并弹空。',
          '务必先用 range(len(queue)) 锁死本层配额，写 C++ 也别对空数组直接下标写入。',
        ],
      },
      act5: {
        badge: '识别信号：按层分组 / 最短路步数 · 迁移 #199',
        formula: 'for _ in range(len(queue)): pop → push',
        verdict: '时间 O(n) · 空间 O(w)',
        narration: [
          '看到二叉树按层输出或求最短步数，立刻套用单队列分层广搜模板。',
          '空根先特判、进层锁长度，时间 O(n)，队列空间取决于最大层宽 O(w)。',
        ],
      },
    },
  },

  {
    id: 108,
    pitfall: '切忌在递归里直接传 nums[:mid] 切片，反复拷贝会把复杂度从 O(n) 拖到 O(n log n) 且内存暴涨；务必改传左闭右开下标 [lo, hi)，空区间判 lo >= hi，右子树从 mid + 1 起步。',
    videoOutro: '这道题你两次提交全部一次通过，4 行切片写法非常干脆！不过切片每层都在拷贝数组，耗时只击败了百分之十四。面试记得改传下标区间 [lo, hi)，立刻把时间压回 O(n)，栈空间 O(log n)。',
    personal: {
      stats: {
        total: 2,
        accepted: 2,
        failed: 0,
        breakdown: {},
        langs: ['Python3', 'C++'],
        lastDate: '2025-07-14',
      },
      hasOwnComment: false,
      intuitionCue: '把按身高排好队的同学从正中间拎起来当排头：左边全更矮、右边全更高，两侧人数最多差 1，递归拎中点就天然长成一棵平衡二叉搜索树。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-07-14',
          runtime: '4 ms',
          memory: '18.8 MB',
          percentile: '击败 14% 时间',
          approach: '极简 4 行切片递归：取 idx = len(nums) // 2 作当前根，当 len(nums) > 1 时对左切片 nums[:idx] 建左子树，当 idx + 1 < len(nums) 时对右切片 nums[idx+1:] 建右子树。',
          code: "# Definition for a binary tree node.\n# class TreeNode:\n#     def __init__(self, val=0, left=None, right=None):\n#         self.val = val\n#         self.left = left\n#         self.right = right\nclass Solution:\n    def sortedArrayToBST(self, nums: List[int]) -> Optional[TreeNode]:\n        idx = len(nums) // 2\n        left = self.sortedArrayToBST(nums[:idx]) if len(nums) > 1 else None\n        right = self.sortedArrayToBST(nums[idx+1:]) if idx + 1 < len(nums) else None\n        return TreeNode(nums[idx], left, right)",
        },
      ],
      mistakes: [
        {
          onceAc: true,
          status: '一次通过',
          date: '2025-07-14',
          passed: '',
          testcase: '',
          whatWentWrong: 'C++ 与 Python3 两次刷题全部一次通过，5 分钟就用 4 行递归写出中点建根，并用 len(nums) > 1 和 idx + 1 < len(nums) 守住了空切片边界。',
          howFixed: '复习重做切记改传下标区间 [lo, hi) 替代数组切片，既避免每层复制把时间拖成 O(n log n)，也能在 lo >= hi 时自然兼容空数组。',
        },
      ],
      comparison: {
        myStyle: '你的 4 行 Python3 切片递归极其精炼直观，仅用 5 分钟便一次 AC，用两个三元条件精准避开了空数组递归，可读性拉满。',
        optimalDiff: '切片 nums[:idx] 和 nums[idx+1:] 每层复制全数组，总时间退化为 O(n log n)、额外空间 O(n)；改用左闭右开下标 [lo, hi) 才是严格 O(n) / O(log n)。',
        recommendation: '面试白板写完直观思路后，主动把切片重构成 build(lo, hi) 传下标，用 lo >= hi 判空、右半传 mid + 1，瞬间拿下复杂度满分。',
      },
    },
    filmScript: {
      act1: {
        badge: '中点分治 · n ≤ 10⁴ 升序数组',
        goal: '目标：把严格升序数组建成高度差 ≤ 1 的平衡 BST',
        visual: {
          type: 'array-tape',
          label: 'nums',
          cells: [-8, -3, 0, 5, 9],
          tones: ['sand', 'sand', 'sand', 'sand', 'sand'],
          verdictTag: '转平衡树',
          spans: [
            { from: 0, to: 4, on: 'cell', dir: 'down', text: '严格升序：-8 < -3 < 0 < 5 < 9', tone: 'sky' },
          ],
        },
        bottleneck: [
          '按升序逐个插入 BST 会退化成单边斜链，完全失衡',
          '手写 AVL / 红黑树旋转太重，还浪费了输入已有序的条件',
        ],
        brute: {
          title: '按序插入 + 旋转',
          hint: 'for x in nums: avl_insert(x)',
          cost: 'O(n log n) 旋转繁琐易错',
          caption: '丢弃有序性 · 白做平衡旋转',
        },
        narration: [
          '第 108 题要把严格升序的数组，直接构造成一棵高度平衡的二叉搜索树。',
          '如果按顺序一个个插，树会直接歪成单链；手写红黑树旋转又繁琐，还会退化到 O(n log n)。',
        ],
      },
      act2: {
        heading: '核心推导：中点当根，左右等长天然平衡',
        visual: {
          type: 'tree-paths',
          nodes: [0, -3, 9, -8, null, 5],
          tones: { 0: 'coral', 1: 'sky', 2: 'sage', 3: 'sky', 5: 'sage' },
          edgeLabels: { 1: '[0,2)', 2: '[3,5)' },
          badges: { 0: 'mid=2', 1: '高=2', 2: '高=2' },
        },
        sideCard: {
          title: '升序数组 = BST 中序',
          rows: [
            { text: '区间 [lo, hi) 取中点 mid' },
            { text: '左 [lo, mid) 严格更小', tone: 'sky' },
            { text: '右 [mid+1, hi) 严格更大', tone: 'sage' },
            { text: '长度差 ≤ 1 → 天然平衡 ✓', tone: 'coral' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '零拷贝分治：只传左闭右开下标 [lo, hi)，绝不切数组 nums[:mid]',
        },
        narration: [
          '突破口在于：二叉搜索树的中序遍历本来就是升序数组。',
          '所以反过来，每次把区间正中间的 0 拎起来当根，左边全比它小、右边全比它大，而且两侧长度最多差 1。',
          '递归时只传左闭右开下标，避开数组切片拷贝，线性时间一步建好平衡树。',
        ],
      },
      act3Intro: '用 [-8,-3,0,5,9] 对照右侧 11 行代码走一遍下标分治。',
      act4: {
        heading: '边界压测：L9 漏加 1 为何会死循环爆栈？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：nums = [1]（区间 [0, 1)，mid = 0）',
          miniVisual: {
            type: 'array-tape',
            label: 'nums',
            cells: [1],
            tones: ['coral'],
            pointers: { 0: 'mid=0' },
            spans: [
              { from: 0, to: 0, on: 'cell', dir: 'down', text: '右递归又传 [0,1) 爆栈!', tone: 'coral' },
            ],
          },
          failMsg: 'mid 已当根却未跳过，右递归永远卡在 [0,1) 爆栈！',
          wrong: {
            tag: 'L9 复用 mid 导致无限递归',
            lines: [
              'node.left = build(lo, mid)',
              'node.right = build(mid, hi)  # 漏 +1!',
            ],
          },
          right: {
            tag: 'L8-9 正解（左闭右开严格剔除 mid）',
            lines: [
              'node.left = build(lo, mid)',
              'node.right = build(mid + 1, hi)',
            ],
            note: '切忌传 nums[:mid] 切片，会拖成 O(n log n)',
          },
        },
        narration: [
          '主流程跑通了，默写第 9 行最容易忘记给 mid 加 1。拿单元素 1 压测，区间是左闭右开 0 到 1，mid 就是 0。',
          '漏加 1，右边又传回同一个区间，无限递归爆栈。mid 已经当了根，右边必须从 mid 加 1 起步。',
        ],
      },
      act5: {
        badge: '识别信号：升序序列转平衡 BST · 迁移 #105',
        formula: 'mid=(lo+hi)//2 → [lo,mid) | [mid+1,hi)',
        verdict: '时间 O(n) · 空间 O(log n)',
        narration: [
          '看到升序数组转平衡搜索树，立刻用左闭右开下标取中点分治。',
          '左右跳过 mid 零拷贝建树，时间 O(n)，递归栈空间严格 O(log n)。',
        ],
      },
    },
  },

  {
    id: 98,
    pitfall: '你曾连踩两大经典坑：一是只比直接父子漏掉跨层祖先约束（如 [5,4,6,null,null,3,7]），二是用 0x3f3f3f3f 当哨兵被 2147483647 击穿；务必传开区间并用正负无穷起步。',
    videoOutro: '你之前先后踩过“只比直属父子”和“用 0x3f3f3f3f 被整型上限击穿”两个经典坑，换成正负无穷立刻过关。记住自顶向下下传开区间 (lo, hi)，向左压上界、向右抬下界，时间 O(n)，空间 O(h)。',
    personal: {
      stats: {
        total: 6,
        accepted: 2,
        failed: 4,
        breakdown: { 'Wrong Answer': 4 },
        langs: ['Python3', 'C++'],
        lastDate: '2025-07-14',
      },
      hasOwnComment: false,
      intuitionCue: '每个节点不是只向直属父节点汇报，而是被从根一路传下来的“祖先安检门”夹在开区间 (lo, hi) 里：左拐压天花板，右拐抬地板，一越界立刻短路。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-07-14',
          runtime: '11 ms',
          memory: '19.5 MB',
          percentile: '击败 3% 时间',
          approach: '自底向上后序递归 help(root)，每棵子树返回三元组 (是否合法, 子树最大值, 子树最小值)，空节点返回 (True, -inf, +inf)，父节点校验 lemax < root.val < rtmin 且左右子树均合法。',
          code: "# Definition for a binary tree node.\n# class TreeNode:\n#     def __init__(self, val=0, left=None, right=None):\n#         self.val = val\n#         self.left = left\n#         self.right = right\nclass Solution:\n    def isValidBST(self, root: Optional[TreeNode]) -> bool:\n        def help(root):\n            if root is None:\n                return True, -float('inf'), float('inf')\n            le, lemax, lemin = help(root.left)\n            rt, rtmax, rtmin = help(root.right)\n\n            return root.val > lemax and root.val < rtmin and le and rt, max(root.val, rtmax), min(root.val, lemin)\n\n        return help(root)[0]",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2025-07-14',
          passed: '77 / 86',
          testcase: '输入: [5,4,6,null,null,3,7] | 输出: true | 预期: false',
          whatWentWrong: '只拿 root.val 和直接左右孩子比较（a = root.val > root.left.val），漏掉了跨层祖先约束：节点 3 虽小于父节点 6，却违背了“必须大于祖先 5”的要求。',
          howFixed: '改用后序汇总整棵左子树最大值 lemax 与右子树最小值 rtmin（或前序下传祖先开区间 (lo, hi)），覆盖所有跨层约束（2024 C++ 也曾在此类边界连踩 2 次 WA）。',
          snippet: "        left = self.isValidBST(root.left)\n        right = self.isValidBST(root.right)\n        a = root.val > root.left.val if root.left else True\n        b = root.val < root.right.val if root.right else True\n        return left and right and a and b",
        },
        {
          status: 'Wrong Answer',
          date: '2025-07-14',
          passed: '78 / 86',
          testcase: '输入: [2147483647] | 输出: false | 预期: true',
          whatWentWrong: '把 C++ 竞赛常用的 0x3f3f3f3f（仅约 1.06×10⁹）带进 Python 当空节点哨兵，结果遇到 32 位整型上限 2147483647 时 root.val < rtmin 直接判假。',
          howFixed: "把哨兵常量 -0x3f3f3f3f / 0x3f3f3f3f 换成 Python 原生 -float('inf') 和 float('inf')，立刻全通过 86/86 用例。",
          snippet: "        def help(root):\n            if root is None:\n                return True, -0x3f3f3f3f, 0x3f3f3f3f",
        },
      ],
      comparison: {
        myStyle: '你用后序三元组 (ok, max, min) 自底向上检验“左最大 < 根 < 右最小”，思路严谨且易迁移到树形 DP，21 分钟内自己定位并修通了两个经典坑。',
        optimalDiff: '两者同为 O(n) / O(h)，但后序必须先扫完所有节点并频繁打包三元组（11 ms 击败 3%）；前序下传 (lo, hi) 一遇越界立刻 and 短路退出，常数轻得多。',
        recommendation: "面试首选前序传开区间 (lo, hi) 或中序判 prev < val，代码更短且能提前短路；务必用 float('inf') / LLONG_MAX，千万别写 0x3f3f3f3f！",
      },
    },
    filmScript: {
      act1: {
        badge: '祖先区间约束 · n ≤ 10⁴（含 2³¹ 极值）',
        goal: '目标：整棵左子树 < 根 < 整棵右子树，揪出跨层违规',
        visual: {
          type: 'tree-paths',
          nodes: [5, 1, 6, null, null, 3, 7],
          tones: { 0: 'sky', 1: 'sage', 2: 'sage', 5: 'coral', 6: 'sage' },
          paths: [{ indices: [0, 2, 5], tone: 'coral', label: '右子树全 >5' }],
          badges: { 5: '违规 3<5 ✕' },
        },
        bottleneck: [
          '节点 3 虽小于父节点 6，却违背了祖先 5 的全局右子树约束',
          '只比直接父子必错；对每点重扫整棵子树查极值又退化到 O(n²)',
        ],
        brute: {
          title: '逐点扫子树求极值',
          hint: 'max(left_sub) < val < min(right_sub)',
          cost: 'O(n²) 斜树反复扫子树',
          caption: '只比父子漏跨层 · 扫全树超时',
        },
        narration: [
          '第 98 题验证二叉搜索树，最大陷阱是只比直接父子。这棵树里 3 小于父节点 6，却偷偷违背了必须大于祖先 5 的规定。',
          '如果对每个节点都重扫整棵子树求极值，斜树会直接退化到 O(n²)。',
        ],
      },
      act2: {
        heading: '核心推导：把全部祖先约束压成开区间 (lo, hi)',
        visual: {
          type: 'tree-paths',
          nodes: [5, 1, 6, null, null, 3, 7],
          tones: { 0: 'sky', 1: 'sage', 2: 'sky', 5: 'coral', 6: 'sage' },
          edgeLabels: { 1: 'hi=5', 2: 'lo=5', 5: 'hi=6', 6: 'lo=6' },
          badges: { 0: '(-∞,+∞)', 1: '(-∞,5)', 2: '(5,+∞)', 5: '(5,6) ✕', 6: '(6,+∞)' },
        },
        sideCard: {
          title: '开区间继承规则',
          rows: [
            { text: '根节点以 (-∞, +∞) 起步' },
            { text: '向左拐：压上界 hi = val', tone: 'sky' },
            { text: '向右拐：抬下界 lo = val', tone: 'sage' },
            { text: '3 ∉ (5, 6) 立刻短路 ✕', tone: 'coral' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '开区间不变量：严格 lo < node.val < hi，越界立刻 and 短路判假',
        },
        narration: [
          '其实不管祖先链有多长，所有约束取交集，正好能压成一个开区间 lo 到 hi。',
          '根从负无穷到正无穷出发，向左拐压低上界，向右拐抬高下界。到达 3 时区间被夹成 5 到 6，3 越界立刻短路返回假！',
          '一遍前序下传，所有跨层违规无处遁形。',
        ],
      },
      act3Intro: '用 [5,1,6,null,null,3,7] 对照右侧 10 行代码走一遍。',
      act4: {
        heading: '边界压测：为什么不能只比直接左右孩子？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：[5,4,6,null,null,3,7]（预期 false）',
          miniVisual: {
            type: 'tree-paths',
            nodes: [5, 4, 6, null, null, 3, 7],
            tones: { 0: 'sky', 2: 'sage', 5: 'coral' },
            paths: [{ indices: [0, 2, 5], tone: 'coral' }],
            badges: { 0: '根 5', 2: '6>5 ✓', 5: '3<6 放行!' },
          },
          failMsg: '只比 3<6 放行，漏查祖先 5 误返 true！',
          wrong: {
            tag: '只查直属父子（曾踩 WA）',
            lines: [
              'if node.left and node.left.val >= node.val:',
              '    return False  # 漏掉祖先下界 lo!',
            ],
          },
          right: {
            tag: 'L6-9 正解（继承开区间 + 正负无穷）',
            lines: [
              'if not lo < node.val < hi: return False',
              'return (valid(node.left, lo, node.val) and',
              '        valid(node.right, node.val, hi))',
            ],
            note: '哨兵必用 float("inf")，0x3f3f3f3f 会被 2³¹-1 击穿',
          },
        },
        narration: [
          '拿反例 [5,4,6,null,null,3,7] 压测：若只比节点和直属孩子，3 小于 6 会直接误放行，漏掉祖先 5 的下界。',
          '务必传递开区间严格判小于，且哨兵用正负无穷，别用 0x3f3f3f3f 防整型极值踩坑。',
        ],
      },
      act5: {
        badge: '识别信号：跨层全局大小约束 · 迁移 #230',
        formula: 'valid(L,lo,val) and valid(R,val,hi)',
        verdict: '时间 O(n) · 空间 O(h)',
        narration: [
          '验证二叉搜索树，把所有祖先约束压成开区间下传，左压上界、右抬下界。',
          '严格不等配正负无穷哨兵，遇错立刻短路，时间 O(n)，栈空间 O(h)。',
        ],
      },
    },
  },

  {
    id: 230,
    pitfall: '若按子树大小分治找第 k 小，进右子树前务必把 k 减掉左子树大小加 1（你曾漏减直接传 k 导致 WA）；改用中序计数时切忌入栈即扣 k，必须在弹栈正式访问时才计数并刹车。',
    videoOutro: '你早期 C++ 按子树大小往右递归时忘了把 k 减去左树加一，结果漏掉了右子树里的答案；后来改用中序全局计数直接零毫秒通过。记住显式栈弹栈扣 k，归零即停，时间 O(h + k)，空间 O(h)。',
    personal: {
      stats: {
        total: 4,
        accepted: 3,
        failed: 1,
        breakdown: { 'Wrong Answer': 1 },
        langs: ['Python3', 'C++'],
        lastDate: '2025-07-22',
      },
      hasOwnComment: false,
      intuitionCue: 'BST 中序遍历就像给升序排队的节点依次发号牌：一路向左找到最小号开始叫号，叫到第 k 个立刻刹车交卷，后面更大的右子树一概跳过。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-07-22',
          runtime: '0 ms',
          memory: '20.6 MB',
          percentile: '击败 100% 时间',
          approach: '中序递归 help(root) 配合成员变量 self.cnt 与 self.ans = -1 剪枝，左子树归来后令 self.cnt += 1，命中 self.cnt == k 立刻记录 self.ans 并靠 self.ans != -1 跳过剩余分支。',
          code: "# Definition for a binary tree node.\n# class TreeNode:\n#     def __init__(self, val=0, left=None, right=None):\n#         self.val = val\n#         self.left = left\n#         self.right = right\nclass Solution:\n    def kthSmallest(self, root: Optional[TreeNode], k: int) -> int:\n        self.cnt = 0\n        self.ans = -1\n\n        def help(root):\n            if root is None or self.ans != -1:\n                return\n            a = help(root.left)\n            self.cnt += 1\n            if self.cnt == k:\n                self.ans = root.val\n                return\n            b = help(root.right)\n            return\n        help(root)\n        return self.ans",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2024-07-02',
          passed: '34 / 93',
          testcase: '输入: [1,null,2], k = 2 | 输出: -1 | 预期: 2',
          whatWentWrong: '早期 C++ 想边算子树大小 lc 边定位答案，用 lc == k - 1 判断当前根，却在进入右子树时仍把原封不动的 k 传了下去（help(root->right, k)），未扣除左子树与根已占用的 lc + 1 个名额。',
          howFixed: '右递归应传 k - lc - 1；而在 2025 Python3 中你改用全局中序计数器 self.cnt 顺序叫号并配 self.ans != -1 剪枝，直接 0 ms 满分通过。',
          snippet: "        if (root->left) lc = help(root->left, k);\n        if (lc == k - 1) {\n            ans = root->val;\n        }\n        if (root->right) rc = help(root->right, k);",
        },
      ],
      comparison: {
        myStyle: '你 2025 的 Python3 中序递归加 self.ans != -1 早停剪枝已经做到 O(h + k) 与 0 ms（100%），逻辑干脆直接。',
        optimalDiff: '两者同为 O(h + k) / O(h)；最优解改用显式栈迭代中序，弹栈扣减 k 到 0 直接 return，免去外层实例状态与逐层退栈开销，且不依赖节点值非负（-1 哨兵）。',
        recommendation: '单次查询背显式栈迭代中序最干脆；面试若追问“BST 频繁修改且反复查第 k 小”，就把你 2024 年想到的子树大小 lc 升级为节点维护 leftSize，查询降至 O(h)！',
      },
    },
    filmScript: {
      act1: {
        badge: '中序早停 · n ≤ 10⁴（BST 有序）',
        goal: '目标：在这棵 BST 中找出第 k = 3 小的节点值',
        visual: {
          type: 'tree-paths',
          nodes: [50, 20, 70, 10, 40],
          tones: { 0: 'sand', 1: 'sand', 2: 'sand', 3: 'sage', 4: 'coral' },
          badges: { 3: '最小 10', 4: '第 3 小 = 40' },
        },
        bottleneck: [
          '全树收集再排序浪费 BST 有序性，耗时 O(n log n)',
          '哪怕全量中序存数组，查极小 k 也要白扫整片大值右子树',
        ],
        brute: {
          title: '全树中序存数组',
          hint: 'dfs(root, arr); return arr[k-1]',
          cost: 'O(n) 全扫 + O(n) 数组',
          caption: 'k 很小时白扫整棵右子树',
        },
        narration: [
          '第 230 题在二叉搜索树里找第 k 小的元素，这棵树里按升序排第三的是 40。',
          '如果先把整棵树全扫进数组再取第 k 个，遇到大树查小 k 会白白遍历后面整片右子树。',
        ],
      },
      act2: {
        heading: '核心推导：显式栈中序叫号，命中即刹车',
        visual: {
          type: 'tree-paths',
          nodes: [50, 20, 70, 10, 40],
          tones: { 0: 'sand', 1: 'sage', 2: 'sand', 3: 'sage', 4: 'coral' },
          paths: [{ indices: [3, 1, 4], tone: 'sage' }],
          badges: { 3: '① 10', 1: '② 20', 4: '③ 40 停!', 2: '跳过 ✕' },
        },
        sideCard: {
          title: '弹栈即当前最小',
          rows: [
            { text: '一路向左压栈，栈顶左空' },
            { text: '每次 pop 必是未访最小值', tone: 'sage' },
            { text: '弹栈扣 k，归 0 立刻返回', tone: 'coral' },
            { text: '50 只压不弹，70 从不进栈 ✓', tone: 'sky' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '刹车节奏：向左压栈只是探路，stack.pop() 弹出瞬间才扣 k，归零即停',
        },
        narration: [
          '二叉搜索树的中序遍历天然升序。用显式栈一路向左压到底，栈顶的 10 就是全树最小。',
          '记住压栈只是探路，只有从栈顶弹出时才算正式叫号：依次弹出 10、20、40，k 归零立刻返回！',
          '后面的 50 不必弹出，整个右子树 70 压根不用碰，把耗时精确压到树高加 k。',
        ],
      },
      act3Intro: '用 [50,20,70,10,40] 找第 3 小，对照右侧 12 行代码走一遍。',
      act4: {
        heading: '边界压测：为什么 L9 绝不能在压栈时扣 k？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：[50,20,70,10,40], k=3（预期 40）',
          miniVisual: {
            type: 'stack-queue-machine',
            mode: 'stack',
            slots: [
              { val: '50', sub: 'k→2', tone: 'coral' },
              { val: '20', sub: 'k→1', tone: 'coral' },
              { val: '10', sub: 'k→0 错', tone: 'coral' },
            ],
            incoming: { val: '压栈', action: 'evict' },
          },
          failMsg: '沿左链压完 50、20、10 就耗光 k，错把最小 10 当第 3 小！',
          wrong: {
            tag: 'L6 压栈就扣 k（顺序错成前序）',
            lines: [
              'while root:',
              '    stack.append(root); k -= 1',
              '    if k == 0: return root.val',
            ],
          },
          right: {
            tag: 'L8-11 正解（弹栈才正式计数）',
            lines: [
              'root = stack.pop()',
              'k -= 1',
              'if k == 0: return root.val',
            ],
            note: '若改用子树大小分治，进右树必传 k-lc-1（曾踩 WA）',
          },
        },
        narration: [
          '代码走通了，但默写时最容易把 k 减 1 塞进压栈循环里。拿同一棵树压测，一路压入 50、20、10 就耗光了 k，错把最小 10 返回！',
          '务必只在 stack.pop() 出栈瞬间扣名次；若改子树大小法，进右树也要扣除左树加一。',
        ],
      },
      act5: {
        badge: '识别信号：BST 升序第 K 小 · 迁移 #98',
        formula: 'pop() → k -= 1 → if k == 0: return val',
        verdict: '时间 O(h+k) · 空间 O(h)',
        narration: [
          '看到二叉搜索树求第 k 小，用显式栈中序遍历，弹栈计数、归零即停。',
          '时间 O(h+k)、空间 O(h)；高频增删查询则在节点维护子树大小。',
        ],
      },
    },
  },

  {
    id: 199,
    pitfall: 'BFS 写右视图切忌把空指针也塞进队列，否则队尾空指针会顶掉 cnt == 0 吞掉整层（你曾在 [1,2] 踩坑）；若写根-右-左 DFS，同层已录也绝不能 return 截断更深左子树。',
    videoOutro: '你早期 C++ 曾把空孩子塞进队列，导致层尾刚好是空指针把整层吞掉；后来加了入队判空，零毫秒一次通过。再加上你亲笔总结的“先右后左首次遇深度即收录”，BFS 与 DFS 两手都稳拿，时间 O(n)，空间 O(h)。',
    personal: {
      stats: {
        total: 4,
        accepted: 3,
        failed: 1,
        breakdown: { 'Wrong Answer': 1 },
        langs: ['Python3', 'C++'],
        lastDate: '2025-07-23',
      },
      hasOwnComment: true,
      intuitionCue: '「递归，先遍历右子树，再遍历左子树，第一次遇到某个深度就是最右节点」——你 2024 年自己写下的这句注释，正是右视图最精炼的 DFS 核心！',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-07-23',
          runtime: '0 ms',
          memory: '17.4 MB',
          percentile: '击败 100% 时间',
          approach: '复用分层 BFS 模板：用 deque([root]) 逐层推进，每层锁定 node_num = len(Q)，边弹边减，在 node_num == 0 时收录该层最右节点，并仅将非空左右孩子入队。',
          code: "# Definition for a binary tree node.\n# class TreeNode:\n#     def __init__(self, val=0, left=None, right=None):\n#         self.val = val\n#         self.left = left\n#         self.right = right\nclass Solution:\n    def rightSideView(self, root: Optional[TreeNode]) -> List[int]:\n        if root is None:\n            return []\n        Q = deque([root])\n        ans = []\n        while len(Q):\n            node_num = len(Q)\n            while node_num:\n                node = Q.popleft()\n                node_num -= 1\n                if node_num == 0:\n                    ans.append(node.val)\n                if node.left:\n                    Q.append(node.left)\n                if node.right:\n                    Q.append(node.right)\n        return ans\n\n\n",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2024-08-19',
          passed: '37 / 216',
          testcase: '输入: [1,2] | 输出: [1] | 预期: [1,2]',
          whatWentWrong: 'C++ 层序 BFS 直接 Q.push(hh->left/right) 把空指针也塞进队列；在 [1,2] 第二层队尾是 nullptr，导致 cnt == 0 时命中 if (!hh) continue，把左孩子 2 整层漏掉。',
          howFixed: '入队前必须判空（if node.left / if node.right），确保每层最后一个出队的节点一定是真实最右节点；你的 2025 Python3 BFS 照此修通并跑出 0 ms。',
          snippet: "                if (!hh) continue;\n                if (cnt == 0) ans.push_back(hh->val);\n                Q.push(hh->left);\n                Q.push(hh->right);",
        },
      ],
      comparison: {
        myStyle: '你两套最经典解法都写过：2024 C++ 用你注释里的“先右后左 DFS”，2025 Python3 用判空分层 BFS 取层尾，0 ms 稳拿 100%。',
        optimalDiff: '两者时间均为 O(n)；你的 BFS 队列占最大层宽 O(w) 且无爆栈风险，而最优的根-右-左 DFS 仅占树高 O(h) 栈空间，代码少近一半且平衡树更省内存。',
        recommendation: 'BFS 取层尾和“先右后左 DFS”都是满分答卷，面试直接说出两套权衡（宽矮树选 DFS、深斜树选 BFS）；写 BFS 切记入队前先判空！',
      },
    },
    filmScript: {
      act1: {
        badge: '右侧优先深搜 · n ≤ 100 节点',
        goal: '目标：站在树的右侧向左看，返回每层最右节点 [1,3,5]',
        visual: {
          type: 'tree-paths',
          nodes: [1, 2, 3, null, 5],
          tones: { 0: 'coral', 1: 'sand', 2: 'coral', 4: 'coral' },
          badges: { 0: 'd=0 见 1', 1: '被 3 遮挡' },
          sightRays: true,
        },
        bottleneck: [
          '节点 5 藏在左子树深处，但右枝在 d=1 就断了，5 仍会被看到',
          '只顺着 root.right 往下走会直接漏掉左子树更深层的 5',
        ],
        brute: {
          title: '只沿 right 指针走',
          hint: 'while cur: ans.append(cur.val); cur=cur.right',
          cost: '错误！漏掉底层左枝节点',
          caption: '右枝比左枝矮时直接丢层',
        },
        narration: [
          '第 199 题求二叉树的右视图，站在右边往左看，每一层最靠右的节点依次是 1、3、5。',
          '千万别只顺着 right 指针一路向右走：右枝比左枝矮时，藏在左子树深处的 5 依然露在外面。',
        ],
      },
      act2: {
        heading: '核心推导：按「根→右→左」深搜，首次撞线即最右',
        visual: {
          type: 'tree-paths',
          nodes: [1, 2, 3, null, 5],
          tones: { 0: 'sage', 1: 'sand', 2: 'sage', 4: 'coral' },
          paths: [
            { indices: [0, 2], tone: 'sage' },
            { indices: [0, 1, 4], tone: 'sky' },
          ],
          edgeLabels: { 2: '①先右', 1: '②再左', 4: '③深探' },
          badges: { 0: '首到d0 ✓', 1: 'd1已录跳过' },
          sightRays: true,
        },
        sideCard: {
          title: '首次抵达即最右',
          rows: [
            { text: '顺序改为 根 → 右 → 左' },
            { text: '同层最右节点必最先到达', tone: 'sage' },
            { text: 'depth == len(ans) → 收录', tone: 'coral' },
            { text: '已录层不 return，继续下探', tone: 'sky' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '撞线条件：按根右左递归，depth == len(ans) 即首次到该层，绝不提前截断左子树',
        },
        narration: [
          '把前序遍历镜像成「根、右、左」后，每一层最靠右的节点一定抢先撞线。',
          '只要当前深度 depth 恰好等于答案长度 len(ans)，就说明首次抵达这一层，立刻收录。',
          '即便某层已被记录，也要跳过写入继续往下探，左子树更深的 5 就能被稳稳捞出来。',
        ],
      },
      act3Intro: '用 [1,2,3,null,5] 对照右侧 12 行代码走一遍根右左深搜。',
      act4: {
        heading: '边界压测：为什么已录层绝不能提前 return？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：[1,2,3,null,5]（预期 [1,3,5]）',
          miniVisual: {
            type: 'tree-paths',
            nodes: [1, 2, 3, null, 5],
            tones: { 0: 'sage', 1: 'coral', 2: 'sage', 4: 'coral' },
            badges: { 1: '若return丢5' },
            sightRays: true,
          },
          failMsg: '在节点 2 处因 depth<len(ans) 直接 return，丢掉 5！',
          wrong: {
            tag: 'L7-8 误加 else return 截断深层',
            lines: [
              'if depth == len(ans): ans.append(node.val)',
              'else: return  # 截断了 2 下方的 5!',
            ],
          },
          right: {
            tag: 'L7-10 正解（跳过写入，照常下探）',
            lines: [
              'if depth == len(ans): ans.append(node.val)',
              'visit(node.right, depth + 1)',
              'visit(node.left, depth + 1)',
            ],
            note: '改用 BFS 取层尾时，入队必先判空（曾踩 WA）',
          },
        },
        narration: [
          '拿 [1,2,3,null,5] 压测两个常见误写：只走右链，或者在第 7 行同层已录就 else return，都会把 2 下方的 5 截断丢掉。',
          '正确做法是跳过写入但照常递归左右子树；若改 BFS 取层尾，入队也务必先判空。',
        ],
      },
      act5: {
        badge: '识别信号：每层最右 / 最左极值 · 迁移 #102',
        formula: 'if depth == len(ans): ans.append(val)',
        verdict: '时间 O(n) · 空间 O(h)',
        narration: [
          '求二叉树右视图，用根右左深搜，depth 等于 len(ans) 就首次收录。',
          '已录层继续向下。时间 O(n)，栈空间 O(h)：树又矮又宽时比队列省，成链时反而更费。',
        ],
      },
    },
  },

  {
    id: 114,
    pitfall: '穿针引线三步接线铁序绝不能反：先找左子树最右端 pt 接住原 root.right，再把 root.left 移到右边，最后清空 root.left = None；先改 root.right 会瞬间弄丢整棵右子树。',
    videoOutro: '这道题你六次提交零失误全胜，同天打出反前序右左根和零毫秒穿针引线两套满分代码！记住口诀：先连左树最右端到原右树，再左树右移、清空左指针，均摊时间 O(n)，额外空间严格 O(1)。',
    personal: {
      stats: {
        total: 6,
        accepted: 6,
        failed: 0,
        breakdown: {},
        langs: ['Python3', 'C++'],
        lastDate: '2025-07-25',
      },
      hasOwnComment: true,
      intuitionCue: '「穿针引线，把右子树连到左子树的最右节点，再令右子树等于左节点」——你先用「反前序右左根」避开孩子消失，再升级到 O(1) 穿针引线，六战全胜！',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-07-25',
          runtime: '0 ms',
          memory: '17.5 MB',
          percentile: '击败 100% 时间',
          approach: '类 Morris 穿针引线法：循环推进 root，有左子树时用 pt 沿左子树右链找到最右前驱，将 root.right 挂到 pt.right，再把 root.left 移至 root.right 并清空 root.left，严格 O(1) 额外空间。',
          code: "# Definition for a binary tree node.\n# class TreeNode:\n#     def __init__(self, val=0, left=None, right=None):\n#         self.val = val\n#         self.left = left\n#         self.right = right\nclass Solution:\n    def flatten(self, root: Optional[TreeNode]) -> None:\n        \"\"\"\n        Do not return anything, modify root in-place instead.\n        \"\"\"\n        while root != None:\n            if root.left is None:\n                root = root.right\n                continue\n            pt = root.left\n            while pt.right:\n                pt = pt.right\n            pt.right = root.right\n            root.right = root.left\n            root.left = None\n            root = root.right\n        \n        \n            ",
        },
      ],
      mistakes: [
        {
          onceAc: true,
          status: '一次通过',
          date: '2025-07-25',
          passed: '',
          testcase: '',
          whatWentWrong: 'C++ 与 Python3 累计 6 次提交零失误全部一次通过，同日先后写出“反前序右左根”和“穿针引线”两套神解，准确守住了先接 pt.right = root.right 再右移左树的铁序。',
          howFixed: '隔月盲写穿针引线时，务必确认三步先后顺序绝不颠倒且记得把 root.left = None 清空，同时内层必须 while pt.right 走到底而非只走一步。',
        },
      ],
      comparison: {
        myStyle: '你 2025 的 0 ms Python3 穿针引线法与题解最优雅的 Morris 原地展开完全同构，仅用 pt 一个游标就在 O(1) 空间原地拉平，堪称代表作。',
        optimalDiff: '算法与复杂度（O(n) 时间、O(1) 空间）和简洁最优解 100% 一致；唯一细节是你用 if root.left is None: continue 早跳，最优解用 if cur.left 包裹。',
        recommendation: '直接记住你自己的“穿针引线”四行核心和“反前序右左根”备选：面试先提反前序防断链，再亮出 O(1) 原地穿针收尾，稳拿满分评价。',
      },
    },
    filmScript: {
      act1: {
        badge: '原地穿针引线 · 进阶要求 O(1) 空间',
        goal: '目标：原地按前序 1→2→3→4→5 串成纯右链，left 全置空',
        visual: {
          type: 'tree-paths',
          nodes: [1, 2, 5, 3, 4],
          tones: { 0: 'sky', 1: 'sage', 2: 'mustard', 3: 'sage', 4: 'sage' },
          badges: { 0: '根 ①', 1: '左树 ②③④', 2: '右树 ⑤' },
        },
        bottleneck: [
          '先收集前序节点再重连需要 O(n) 数组，不满足原地 O(1) 进阶',
          '直接正序改 cur.right = cur.left 会瞬间弄丢整棵右子树 5',
        ],
        brute: {
          title: '前序存数组再重连',
          hint: 'nodes=[]; preorder(root); link(nodes)',
          cost: 'O(n) 额外数组与栈空间',
          caption: '未达 O(1) 空间 · 进阶不通过',
        },
        narration: [
          '第 114 题要把二叉树按前序 1、2、3、4、5 原地拍平成一条纯右链，左指针全清空。',
          '先存数组再重连要占 O(n) 空间，达不到进阶的 O(1) 要求；直接覆盖右指针又会弄丢右子树 5。',
        ],
      },
      act2: {
        heading: '核心推导：把原右子树接到「左树最右端」',
        visual: {
          type: 'tree-paths',
          nodes: [1, 2, 5, 3, 4],
          tones: { 0: 'sky', 1: 'sage', 2: 'coral', 3: 'sand', 4: 'coral' },
          paths: [
            { indices: [1, 4], tone: 'sage' },
            { indices: [4, 2], tone: 'coral' },
          ],
          badges: { 0: '②左移右', 2: '①4.right→5', 4: '左最右tail' },
        },
        sideCard: {
          title: '三步接线铁序',
          rows: [
            { text: '找左树最右端 tail = 4' },
            { text: '① tail.right = cur.right', tone: 'coral', mono: true },
            { text: '② cur.right = cur.left', tone: 'sage', mono: true },
            { text: '③ cur.left = None', tone: 'sky', mono: true },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '前序保序：左树最右端的右空位最后才访问，5 接在这里，整树前序不变',
        },
        narration: [
          '突破口：前序走完整棵左子树，才轮到原右子树 5。从左孩子一路向右走到头是 4，它右边的空位，正是左子树最后访问的位置。',
          '所以先把 5 挂到 4 的右边，再把整棵左子树移到 1 的右边并清空左指针。',
          '顺着新右链推进，每条边至多走两次，O(1) 空间原地拉平！',
        ],
      },
      act3Intro: '拿 [1,2,5,3,4] 对照右侧 12 行代码走一遍穿针引线。',
      act4: {
        heading: '边界压测：L11 漏清 cur.left 会怎样？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：root = [1, 2, 5]（预期纯右链 1→2→5）',
          miniVisual: {
            type: 'tree-paths',
            nodes: [1, 2, 2, null, 5, null, 5],
            tones: { 0: 'sky', 1: 'coral', 2: 'sage', 4: 'coral', 6: 'sage' },
            badges: { 1: '残留左链✕', 2: '右链 ✓' },
          },
          failMsg: '1.left 仍指着 2，展开后残留分叉非法结构！',
          wrong: {
            tag: 'L11 漏置空 cur.left（或先改 right 丢右树）',
            lines: [
              'tail.right = cur.right',
              'cur.right = cur.left',
              '# 漏写 cur.left = None!',
            ],
          },
          right: {
            tag: 'L9-11 正解（保右→移左→清左三步铁序）',
            lines: [
              'tail.right = cur.right',
              'cur.right = cur.left',
              'cur.left = None',
            ],
            note: '内层须 while tail.right 走到底，绝不能只走一步',
          },
        },
        narration: [
          '默写第 9 到 11 行有两大忌：一是漏写 cur.left 等于 None，拿 [1,2,5] 压测，1 的左右指针会同时指着 2 残留分叉。',
          '二是顺序绝不能反，必须先挂好 tail.right 保住原右子树，再移左并清空左链。',
        ],
      },
      act5: {
        badge: '识别信号：原地树转链表 O(1) · 迁移 #94',
        formula: 'tail.R=cur.R; cur.R=cur.L; cur.L=None',
        verdict: '时间 O(n) · 空间 O(1)',
        narration: [
          '原地展开二叉树，就记穿针引线三步铁序：左最右接原右、左移右、清左链。',
          '每条树边最多经过两次，均摊时间 O(n)，额外空间严格 O(1)。',
        ],
      },
    },
  },

  {
    id: 105,
    pitfall: '切忌把 root_idx == 0 误当叶子直接返回（它只代表左子树为空，你因此丢过右孩子），也别漏空区间判断；同时用哈希表加下标区间代替 index() 与切片，才能避开 O(n²) 与爆内存。',
    videoOutro: '你 2025 年写切片版时先后踩了漏判空数组和把 root_idx 等于零当叶子返回两个坑，而且线性查找加切片让耗时飙到 111 毫秒。换成中序哈希表加前序迭代器，严格先左后右建树，时空立刻双压到 O(n)。',
    personal: {
      stats: {
        total: 8,
        accepted: 6,
        failed: 2,
        breakdown: { 'Wrong Answer': 1, 'Runtime Error': 1 },
        langs: ['Python3', 'C++', 'C'],
        lastDate: '2025-07-31',
      },
      hasOwnComment: true,
      intuitionCue: '「前序：根 左左左 右右 / 中序：左左左 根 右右」——你自己在代码里画的这组对齐草图，一眼锁死左子树长度，配中序哈希表就能 O(n) 零拷贝还原整棵树。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-07-31',
          runtime: '111 ms',
          memory: '87.2 MB',
          percentile: '击败 12% 时间',
          approach: '判空后取 preorder[0] 作根，用 inorder.index(root_val) 定位根下标 root_idx，按“根 左左左 右右”切片递归构造 left_tree 与 right_tree。',
          code: "# Definition for a binary tree node.\n# class TreeNode:\n#     def __init__(self, val=0, left=None, right=None):\n#         self.val = val\n#         self.left = left\n#         self.right = right\nclass Solution:\n    def buildTree(self, preorder: List[int], inorder: List[int]) -> Optional[TreeNode]:\n        # 根 左左左 右右\n        # 左左左 根 右右\n        if len(preorder) == 0:\n            return None\n        root_val = preorder[0]\n        root_idx = inorder.index(root_val)\n\n        left_tree = self.buildTree(preorder[1:root_idx+1], inorder[:root_idx])\n        right_tree = self.buildTree(preorder[root_idx+1:], inorder[root_idx+1:])\n\n        return TreeNode(root_val, left_tree, right_tree)\n",
        },
      ],
      mistakes: [
        {
          status: 'Runtime Error',
          date: '2025-07-31',
          passed: '2 / 203',
          testcase: '输入: preorder=[1,2], inorder=[2,1] | 报错: IndexError at preorder[0]',
          whatWentWrong: '递归入口漏写空数组终止条件 if len(preorder) == 0: return None；当 [1,2]/[2,1] 只有左孩子没有右孩子时，右递归拿到空切片，执行 preorder[0] 立刻触发 IndexError。',
          howFixed: '在函数最开头补上 if len(preorder) == 0: return None，任何空子树切片都能安全返回 None。',
          snippet: "        root_val = preorder[0]\n        root_idx = inorder.index(root_val)\n        if root_idx == 0:\n            return TreeNode(root_val)",
        },
        {
          status: 'Wrong Answer',
          date: '2025-07-31',
          passed: '40 / 203',
          testcase: '输入: preorder=[1,2], inorder=[1,2] | 输出: [1] | 预期: [1,null,2]',
          whatWentWrong: '误把 if root_idx == 0: return TreeNode(root_val) 当成了叶子节点剪枝；实际上 root_idx == 0 只说明左子树为空，右子树仍可能有节点，导致 [1,2]/[1,2] 直接丢掉右孩子 2。',
          howFixed: '彻底删掉 if root_idx == 0 这个错误特判，把空左子树与空右子树统一交给入口处的 len(preorder) == 0 处理即可全通过。',
          snippet: "        root_idx = inorder.index(root_val)\n        if root_idx == 0:\n            return TreeNode(root_val)",
        },
      ],
      comparison: {
        myStyle: '你用“根 左左左 右右”注释把切片下标推得一清二楚，代码仅 9 行；而且你从 2022 C 到 2024 C++ 再到 2025 Python3 已 6 次 AC 本题。',
        optimalDiff: 'inorder.index() 线性查找加四次切片拷贝把复杂度拖成 O(n²)（111 ms 仅击败 12%、占 87 MB）；最优解用哈希表存中序下标 + iter(preorder) 游标，时空双压至 O(n)。',
        recommendation: '面试务必在草图后补上 pos 哈希表与下标区间 [lo, hi)（或 iter(preorder)），同时牢记唯一递归出口是空区间，绝不加 root_idx == 0 之类画蛇添足的特判。',
      },
    },
    filmScript: {
      act1: {
        badge: '前中序分治 · n ≤ 3000 互异值',
        goal: '目标：由前序 [3,9,20,15,7] 与中序 [9,3,15,20,7] 还原二叉树',
        visual: {
          type: 'array-tape',
          label: '前序',
          cells: [3, 9, 20, 15, 7],
          tones: ['coral', 'sky', 'sage', 'sage', 'sage'],
          cutAfter: 1,
          label2: '中序',
          cells2: [9, 3, 15, 20, 7],
          tones2: ['sky', 'coral', 'sage', 'sage', 'sage'],
          cutAfter2: 1,
          crossNote: '前序首元素 3 定根 → 中序按 3 劈开左右',
        },
        bottleneck: [
          '每层用 inorder.index(root) 线性扫 + 切片拷贝新数组',
          '遇到单链斜树退化为 O(n²)，且反复切片爆占内存',
        ],
        brute: {
          title: '线性查找 + 切片',
          hint: 'i=in.index(pre[0]); build(pre[1:i+1])',
          cost: 'O(n²) 时间 + O(n²) 切片拷贝',
          caption: '查根慢 + 拷贝重 · 须零切片',
        },
        narration: [
          '第 105 题根据前序和中序序列唯一还原二叉树：前序首位 3 定根，中序里 3 刚好劈开左子树 9 和右子树。',
          '但如果每层都线性查找加数组切片拷贝，斜树会直接退化到 O(n²)。',
        ],
      },
      act2: {
        heading: '核心推导：中序建下标表 + 前序游标先左后右',
        visual: {
          type: 'tree-paths',
          nodes: [3, 9, 20, null, null, 15, 7],
          tones: { 0: 'coral', 1: 'sky', 2: 'sage', 5: 'sage', 6: 'sage' },
          edgeLabels: { 1: '[0,1)', 2: '[2,5)', 5: '[2,3)', 6: '[4,5)' },
          badges: { 0: 'pos[3]=1', 1: '游标→9', 2: 'pos[20]=3' },
        },
        sideCard: {
          title: 'O(1) 定位 + 零切片',
          rows: [
            { text: '预处理 pos[val] = 中序下标' },
            { text: 'roots = iter(preorder) 吐根', tone: 'coral' },
            { text: '严格先左 [lo,mid) 再右', tone: 'sky' },
            { text: '免算偏移，零拷贝 O(n) ✓', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '游标对齐铁律：先判 lo >= hi 返空，再 next(roots) 建根，严格先左后右',
        },
        narration: [
          '节点值互不相同，先把中序下标存进哈希表 pos，查根瞬间降到 O(1)。前序第一个 3 是根，它在中序的下标 1，左边只有 9，右边是 15、20、7。',
          '再用迭代器顺次吐出前序元素：因为前序里整棵左子树紧跟在根后，只要严格先建左区间再建右区间，游标就天然对齐！',
          '免切片、免算偏移，时空双压到 O(n)。',
        ],
      },
      act3Intro: '用同一组前中序序列，对照右侧 13 行代码走一遍零切片重建。',
      act4: {
        heading: '边界压测：为什么绝不能把 mid == lo 当叶子？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：前序[1,2] 中序[1,2]（预期 [1,null,2]）',
          miniVisual: {
            type: 'tree-paths',
            nodes: [1, null, 2],
            tones: { 0: 'sky', 2: 'coral' },
            badges: { 0: 'mid=lo=0', 2: '被误丢弃✕' },
          },
          failMsg: 'mid == lo 只表示左树为空，早退直接丢掉右孩子 2！',
          wrong: {
            tag: 'L9 乱加叶子特判（曾踩 WA）',
            lines: [
              'mid = pos[node.val]',
              'if mid == lo: return node  # 丢右子树!',
            ],
          },
          right: {
            tag: 'L6-11 正解（只留空区间出口 + 先左后右）',
            lines: [
              'if lo >= hi: return None',
              'node.left = build(lo, mid)',
              'node.right = build(mid + 1, hi)',
            ],
            note: '先判空再 next(roots)；左右顺序绝不可调换',
          },
        },
        narration: [
          '拿反例前序 [1,2]、中序 [1,2] 压测：如果错把 mid 等于 lo 当成叶子直接返回，左树虽空却把右孩子 2 一并丢掉了。',
          '只保留 lo 大于等于 hi 的空区间出口，且必须严格先建左再建右，游标才不错位。',
        ],
      },
      act5: {
        badge: '识别信号：双遍历唯一还原树 · 迁移 #108',
        formula: 'mid=pos[next(roots)] → 先L后R',
        verdict: '时间 O(n) · 空间 O(n)',
        narration: [
          '前序点根、中序切半：先建中序下标表，再用前序迭代器零切片分治。',
          '牢记先判空区间、严格先左后右，时间空间均为 O(n)。',
        ],
      },
    },
  },

  {
    id: 437,
    pitfall: '本题你共踩 9 坑，集齐全部三大雷区：必须预置 C[0]=1 且先查后存防 target=0 误算空路径；离开节点必回溯减一；写 C++ 时 pre 与 map 键必须同开 long long 防 2³² 截断撞 0！',
    videoOutro: '这道题是你全批最狠的硬骨头，15 次提交踩过 9 个坑：先存后查撞上目标 0，C++ 累加溢出甚至 map 键截断回绕撞 0。牢记你总结的“现在查过去”加退栈删键，时间 O(n)，空间 O(h)。',
    personal: {
      stats: {
        total: 15,
        accepted: 6,
        failed: 9,
        breakdown: { 'Wrong Answer': 6, 'Runtime Error': 3 },
        langs: ['Python3', 'C++'],
        lastDate: '2025-09-01',
      },
      hasOwnComment: true,
      intuitionCue: '「“现在”：节点 B 算出 current_sum；“过去”：只查到达 B 之前路径上已存在的所有祖先前缀和」——你修通第 9 坑后写下的这段顿悟，直击先查后存的本质！',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-09-01',
          runtime: '11 ms',
          memory: '18.2 MB',
          percentile: '击败 33% 时间',
          approach: '用 Counter 初始化 C[0] = 1，dfs 沿路径累加 current_sum，严格先查 C[current_sum - targetSum] 再登记 C[current_sum] += 1，递归左右子树后回溯执行 C[current_sum] -= 1。',
          code: "# Definition for a binary tree node.\n# class TreeNode:\n#     def __init__(self, val=0, left=None, right=None):\n#         self.val = val\n#         self.left = left\n#         self.right = right\nclass Solution:\n    def pathSum(self, root: Optional[TreeNode], targetSum: int) -> int:\n        if not root:\n            return 0\n        self.ans = 0\n        C = Counter()\n        C[0] = 1\n\n        def dfs(root, current_sum):\n            # root != None\n            current_sum += root.val\n            self.ans += C[current_sum - targetSum]\n            C[current_sum] += 1\n            if root.left:\n                dfs(root.left, current_sum)\n            if root.right:\n                dfs(root.right, current_sum)\n            C[current_sum] -= 1                \n            current_sum -= root.val\n        \n        dfs(root, 0)\n        return self.ans",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2025-09-01',
          passed: '120 / 130',
          testcase: '输入: root=[1], targetSum=0 | 输出: 1 | 预期: 0',
          whatWentWrong: '把 C[current_sum] += 1 写在了 self.ans += C[current_sum - targetSum] 前面；当 targetSum 为 0 时，当前节点查到了刚写入的自己（“现在”污染了“过去”），多算了空路径。',
          howFixed: '调换两行顺序，严格做到“先查过去的祖先表，再把现在入表”，立刻从 120/130 冲到全通过并写下“现在 vs 过去”注释。',
          snippet: "            current_sum += root.val\n            C[current_sum] += 1\n            self.ans += C[current_sum - targetSum]",
        },
        {
          status: 'Runtime Error',
          date: '2024-09-05',
          passed: '126 / 129',
          testcase: '输入: [1000000000,null,1000000000,...] | 报错: signed integer overflow: 2000000000 + 1000000000',
          whatWentWrong: '2024 C++ 版用 32 位 int 存前缀和 pre；节点值高达 10⁹ 且树高可达 1000，连加三个 10⁹ 就超过 INT_MAX 触发有符号整数溢出（共引爆 3 次 RE）。',
          howFixed: '把累加前缀和 pre 与哈希表键统一升级为 64 位 long long（或在 Python3 中天然利用大整数免溢出）。',
          snippet: "    int pre;\n    unordered_map<int, int> H;\n    int ans;",
        },
        {
          status: 'Wrong Answer',
          date: '2024-08-24',
          passed: '128 / 129',
          testcase: '输入: [1000000000,1000000000,null,294967296,null,1000000000,null,1000000000,null,1000000000], target=0 | 输出: 2 | 预期: 0',
          whatWentWrong: '极其隐蔽的半修复坑：把 pre 改成了 long long，却漏改 unordered_map<int, int> M！4×10⁹ + 294967296 恰等于 2³²，截断为 int 回绕成 0，撞上 M[0]=1 误报 2 条幽灵路径！',
          howFixed: '把哈希表也同步改为 unordered_map<long long, int> M，杜绝 64 位前缀和按 2³² 截断碰撞，立刻通过第 129 号防卡用例。',
          snippet: "    long long pre = 0;\n    unordered_map<int, int> M;",
        },
      ],
      comparison: {
        myStyle: '你在 15 次提交中趟平了本题全部雷区，最新 Python3 代码结构工整，“先查后存 + 回溯减一”与你总结的“现在 vs 过去”完全契合。',
        optimalDiff: '两者同为 O(n) 最优时间；最优解在 C[total] 归零时 del 删键把表空间严格锁在 O(h)，且省掉了 Python 传值 int 下多余的 current_sum -= root.val。',
        recommendation: '复习只需默念你的“现在查过去”与“预置 0、先查后存、退栈必删”四句铁律；若写 C++ 千万记得 pre 和 map 键必须同时开 long long！',
      },
    },
    filmScript: {
      act1: {
        badge: '树上前缀和 + 回溯 · n ≤ 1000（含负数）',
        goal: '目标：找出所有「向下延伸」且节点和 = 5 的路径（共 4 条）',
        visual: {
          type: 'tree-paths',
          nodes: [5, 3, 6, -3, 2, null, -1],
          tones: { 0: 'coral', 1: 'sky', 2: 'sage', 3: 'sky', 4: 'mustard', 6: 'sage' },
          paths: [
            { indices: [0, 1, 3], tone: 'sky' },
            { indices: [1, 4], tone: 'mustard' },
            { indices: [2, 6], tone: 'sage' },
          ],
          badges: { 0: '①[5]=5', 3: '②[5,3,-3]=5', 4: '③[3,2]=5', 6: '④[6,-1]=5' },
        },
        bottleneck: [
          '起点和终点都任意，且含负数无法提前剪枝，向下路径交错重叠',
          '外层枚举每个起点 + 内层向下重搜，斜树退化到 O(n²)',
        ],
        brute: {
          title: '双重 DFS 枚举起点',
          hint: 'for u in tree: dfs_down(u, 0)',
          cost: 'O(n²) 下方路径反复重算',
          caption: '每个祖先重复扫下方子段',
        },
        narration: [
          '第 437 题统计二叉树里所有向下延伸且和等于 5 的路径，这棵树共有 4 条。',
          '起点终点都不固定还混有负数，双重深搜枚举每个起点，在斜树里会退化到 O(n²)。',
        ],
      },
      act2: {
        heading: '核心推导：把 #560 前缀和搬上树 + 离开必回溯',
        visual: {
          type: 'tree-paths',
          nodes: [5, 3, 6, -3, 2, null, -1],
          tones: { 0: 'sky', 1: 'sage', 2: 'sage', 3: 'coral', 4: 'mustard', 6: 'mustard' },
          paths: [
            { indices: [1, 4], tone: 'sky', label: '[3,2]=5' },
            { indices: [2, 6], tone: 'sage', label: '[6,-1]=5' },
          ],
          badges: { 0: '祖先pre=5', 3: '退-1', 4: 'pre=10✓', 6: 'pre=10✓' },
        },
        sideCard: {
          title: '现在只查过去',
          rows: [
            { text: '预置 count = {0: 1}' },
            { text: '① 先查 count[total-t]', tone: 'sage', mono: true },
            { text: '② 再记 count[total]+=1', tone: 'sky', mono: true },
            { text: '③ 离开必 -1 防串枝!', tone: 'coral' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '树上前缀和三守则：预置 {0:1} → 先查过去再记现在 → 退栈必撤回',
        },
        narration: [
          '这题就是第 560 题搬到树上：每条向下路径的和，都等于当前前缀和减去某个祖先的前缀和。',
          '到节点 2 时前缀为 10，回头查 10 减 5 等于 5，立刻命中根前缀切出 [3,2]。',
          '唯一新增的关键动作是：离开左叶负 3 时必须把前缀 5 减一撤回，绝不能让左枝痕迹串味到兄弟分支！',
        ],
      },
      act3Intro: '用 [5,3,6,-3,2,null,-1] 找目标 5，对照右侧代码走一遍。',
      act4: {
        heading: '边界压测：L10-11 先写后查为何在 target=0 翻车？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：root = [1], targetSum = 0（预期 0）',
          miniVisual: {
            type: 'array-tape',
            label: '根路径',
            cells: [1],
            tones: ['coral'],
            cuts: [
              { val: 0, label: '空0' },
              { val: 1, label: '当前1', hit: true },
            ],
            spans: [
              { from: 1, to: 1, on: 'cut', dir: 'down', text: '空路径被错算成 1!', tone: 'coral' },
            ],
          },
          failMsg: '先记 count[1]=1 再查 1−0=1，把空路径错算成 1！',
          wrong: {
            tag: 'L10-11 先写后查（曾踩 WA）',
            lines: [
              'count[total] += 1  # 现在污染了过去!',
              'ans = count[total - targetSum]',
            ],
          },
          right: {
            tag: 'L10-14 正解（先查过去 + 退栈必减一）',
            lines: [
              'ans = count[total - targetSum]',
              'count[total] += 1',
              '...; count[total] -= 1  # 退栈撤回',
            ],
            note: 'C++ 须 total 与 map 键同开 long long 防 2³² 截断',
          },
        },
        narration: [
          '第 10、11 行最易写反。拿反例 root=[1]、targetSum=0 压测：先写再查会立刻查到刚入表的自己，把空路径错算成 1。',
          '务必先查过去、再写现在、离开减一撤回；C++ 还要让累加和与表键同开 64 位。',
        ],
      },
      act5: {
        badge: '识别信号：树上任意向下定和路径 · 迁移 #560',
        formula: '查 count[s-t] → 记+1 → dfs → 撤-1',
        verdict: '时间 O(n) · 空间 O(h)',
        narration: [
          '树上向下定和路径，直接复用前缀和哈希：预置 0 计 1、先查后存、退栈必撤。',
          '计数归零删键锁死空间，最终时间 O(n)，空间严格 O(h)。',
        ],
      },
    },
  },

  {
    id: 236,
    pitfall: '节点可以是自己的祖先：若存路径比对切忌写 i < dep 漏掉终点自身（你 2022 年在 p=5,q=4 踩过）；用后序递归遇目标即返天然涵盖该情形，但依赖两节点均在树中，Python 宜用 is 判引用。',
    videoOutro: '从 2022 年 C 语言双路径循环漏掉端点自身，到如今 8 行后序递归 7 连 AC 击败百分百，你的进化非常彻底！记住口诀：见空见目标直返，左右皆有我就是，只剩一边往上递，时间 O(n)，空间 O(h)。',
    personal: {
      stats: {
        total: 8,
        accepted: 7,
        failed: 1,
        breakdown: { 'Wrong Answer': 1 },
        langs: ['Python3', 'C++', 'C'],
        lastDate: '2025-09-01',
      },
      hasOwnComment: false,
      intuitionCue: '让每个节点当情报站向上汇报“子树里抓到目标了吗”：撞见 p 或 q 立刻上交；只有左右两路同时交差，当前节点就是两人的第一个汇合点。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-09-01',
          runtime: '71 ms',
          memory: '21.7 MB',
          percentile: '击败 100% 时间',
          approach: '经典 8 行后序递归：遇空或命中 p、q 直接返回 root；递归探查左右子树，若 left 和 right 均非空则返回当前汇合点 root，否则透传非空一侧。',
          code: "# Definition for a binary tree node.\n# class TreeNode:\n#     def __init__(self, x):\n#         self.val = x\n#         self.left = None\n#         self.right = None\n\nclass Solution:\n    def lowestCommonAncestor(self, root: 'TreeNode', p: 'TreeNode', q: 'TreeNode') -> 'TreeNode':\n        if root == None or root == p or root == q:\n            return root\n        \n        left = self.lowestCommonAncestor(root.left, p, q)\n        right = self.lowestCommonAncestor(root.right, p, q)\n\n        if left and right:\n            return root\n        \n        return left if left else right",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2022-11-26',
          passed: '9 / 31',
          testcase: '输入: [3,5,1,6,2,0,8,null,null,7,4], p=5, q=4 | 输出: 3 | 预期: 5',
          whatWentWrong: '2022 年最早用 C 语言存路径 pathP/pathQ，dfs 返回的是 0 下标深度 dep（p=5 在 pathP[1]），循环却写了严格小于 i < depP，把节点自身排除在外，导致 p 是 q 祖先时错返 3（且定长数组 [20] 深树会爆）。',
          howFixed: '路径比对必须循环到 <= depP（含节点自身）；此后你在 2024 C++ 与 2025 Python3 全面换用 8 行后序递归，连拿 7 次 AC 且时间击败 100%！',
          snippet: "    int depP = dfs(root, p, pathP, 0);\n    int depQ = dfs(root, q, pathQ, 0);\n\n    struct TreeNode* res = NULL;\n    for (int i = 0; i < depP; i ++ ) {",
        },
      ],
      comparison: {
        myStyle: '从 2022 C 语言 30 行双路径数组，进化到 2025 Python3 仅 8 行的后序递归（71 ms 击败 100%），7 连 AC 堪称质的飞跃。',
        optimalDiff: '你的最新 Python3 写法在算法、时空复杂度（O(n) / O(h)）和结构上已与简洁最优解完全等价，仅差在最优解用 is 判对象引用和 left or right 简写。',
        recommendation: '继续沿用你这套 8 行后序模板即可；面试被追问“若 p 或 q 可能不在树中（LC 1644）”时，记得强调此时不能遇目标就早退，须查全树确认两者都命中。',
      },
    },
    filmScript: {
      act1: {
        badge: '后序单遍汇总 · n ≤ 10⁵（p,q 均在树中）',
        goal: '目标：找出 p=6 与 q=2 深度最大的公共祖先（答案 5）',
        visual: {
          type: 'tree-paths',
          nodes: [3, 5, 1, 6, 2, 0, 8],
          tones: { 0: 'sand', 1: 'coral', 2: 'sand', 3: 'sky', 4: 'sage', 5: 'sand', 6: 'sand' },
          paths: [{ indices: [3, 1, 4], tone: 'coral', label: '汇合点 = 5' }],
          badges: { 3: 'p = 6', 4: 'q = 2' },
        },
        bottleneck: [
          '先存根到 p、q 两条路径再比对，要多扫两遍且额外开路径数组',
          '节点可以是自己的祖先，手写路径下标比对极易漏掉端点自身',
        ],
        brute: {
          title: '双路径存储再比对',
          hint: 'dfs(p,pathP); dfs(q,pathQ); scan',
          cost: '多遍历 + O(n) 路径 / 父表',
          caption: '啰嗦占空间 · 端点边界易错',
        },
        narration: [
          '第 236 题找二叉树里两个节点的最近公共祖先，这棵树里 6 和 2 往上走最先在 5 汇合。',
          '先存两条根路径再比对既啰嗦又多占空间，而且在「自己是自己祖先」的边界上极易写错。',
        ],
      },
      act2: {
        heading: '核心推导：后序上报信号，左右皆有即汇合点',
        visual: {
          type: 'tree-paths',
          nodes: [3, 5, 1, 6, 2, 0, 8],
          tones: { 0: 'sand', 1: 'coral', 2: 'sand', 3: 'sky', 4: 'sage', 5: 'sand', 6: 'sand' },
          edgeLabels: { 3: '↑6', 4: '↑2', 1: '↑5', 2: '↑None' },
          badges: { 0: '透传 5', 1: '左右非空→5!' },
        },
        sideCard: {
          title: '三态向上汇报',
          rows: [
            { text: '撞见空 / p / q 立刻直返' },
            { text: 'left 与 right 皆非空 → 我是 LCA', tone: 'coral' },
            { text: '仅一侧非空 → 原样向上透传', tone: 'sky' },
            { text: '两目标上下级也自动覆盖 ✓', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '递归双重语义：见空见目标直返；左右皆有返自己；否则 left or right 透传',
        },
        narration: [
          '用后序自底向上汇报，撞见 p 或 q 立刻返回自己。',
          '回到 5 时左边交 6、右边交 2，两侧非空说明 5 就是汇合点；根 3 收到左 5 右空，直接透传到顶！',
        ],
      },
      act3Intro: '用 [3,5,1,6,2,0,8] 找 6 和 2，对照右侧 11 行代码走一遍。',
      act4: {
        heading: '边界压测：p 是 q 祖先时 L4 为何不能省？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：[3,5,1,6,2], p=5, q=2（预期 5）',
          miniVisual: {
            type: 'tree-paths',
            nodes: [3, 5, 1, 6, 2],
            tones: { 0: 'sand', 1: 'coral', 2: 'sand', 3: 'sand', 4: 'sage' },
            paths: [{ indices: [1, 4], tone: 'coral' }],
            badges: { 1: 'p=5即LCA', 4: 'q=2在下方' },
          },
          failMsg: '漏掉 node is p 早返，会越过 5 继续下探错返 q=2！',
          wrong: {
            tag: 'L4 漏判 node is p（或路径循环漏端点）',
            lines: [
              'if not node or node is q: return node  # 漏判 p!',
              'left = find(node.left)',
              'right = find(node.right)',
            ],
          },
          right: {
            tag: 'L4-5 正解（遇目标即返，天然含自身）',
            lines: [
              'if not node or node is p or node is q:',
              '    return node',
            ],
            note: 'p 是 q 祖先时另一侧必空，p 一路透传即答案（曾踩 WA）',
          },
        },
        narration: [
          '最常被质疑的是第 4 行。拿 p 等于 5、q 等于 2 压测，5 本身就是 2 的祖先。如果漏判 p，递归会越过 5，把下方的 2 传上去。',
          '因题目保证 p、q 都在树中，遇 5 直返后另一侧必为空，5 恰好透传到根成为答案。',
        ],
      },
      act5: {
        badge: '识别信号：树上两点最近汇合点 · 迁移 #124',
        formula: 'return node if (L and R) else (L or R)',
        verdict: '时间 O(n) · 空间 O(h)',
        narration: [
          '求最近公共祖先，牢记三句后序口诀：见空见目标直返、左右皆有返自己、只剩一边往上递。',
          '全树单遍扫描，时间 O(n)，递归栈空间 O(h)。',
        ],
      },
    },
  },

  {
    id: 124,
    pitfall: '你曾在一分钟内连踩本题全部两大经典坑：一是 self.ans = 0 被全负数 [-3] 击穿，二是没截断负子树在 [1,-2,3] 被强加 -2 拖垮！务必负无穷起步、先 max(gain, 0) 再刷拐弯值。',
    videoOutro: '你 2025 年刚写这题时，一分钟内连撞“初始值设 0 错判 [-3]”和“没砍负枝错算 [1,-2,3]”两大经典坑，修完立刻过关！记住负无穷起步、负子树归零、拐弯左右全收、上报只选大单链，时间 O(n)，空间 O(h)。',
    personal: {
      stats: {
        total: 11,
        accepted: 7,
        failed: 4,
        breakdown: { 'Wrong Answer': 4 },
        langs: ['Python3', 'C++'],
        lastDate: '2025-09-02',
      },
      hasOwnComment: true,
      intuitionCue: '「最大路径和 ← 左儿子单向最大路径 + root.val + 右儿子单向最大路径」——你写在代码里的双口径注释，一针见血分清了“拐弯刷答案”与“向上只交单边”！',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-09-02',
          runtime: '12 ms',
          memory: '22.6 MB',
          percentile: '击败 23% 时间',
          approach: '初始化 self.ans = root.val，后序 help(root) 先算出向上单向最大贡献 tep_res = max(val, val+left, val+right)，再用 max(self.ans, left+right+val, tep_res) 覆盖单边/双边拐弯并刷新全局最优。',
          code: "# Definition for a binary tree node.\n# class TreeNode:\n#     def __init__(self, val=0, left=None, right=None):\n#         self.val = val\n#         self.left = left\n#         self.right = right\nclass Solution:\n    def maxPathSum(self, root: Optional[TreeNode]) -> int:\n        # 最大路径和 ← 经过左儿子的最大路径（单向） + root.val + 经过右儿子的最大路径\n        self.ans = root.val\n        def help(root):\n            # 经过 root 的最大单向路径和\n            left = right = 0\n            if root.left:\n                left = help(root.left)\n            if root.right:\n                right = help(root.right)\n            tep_res = max([root.val, root.val + left, root.val + right])\n            self.ans = max([self.ans, left + right + root.val, tep_res])\n            return tep_res\n        help(root)\n        return self.ans",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2025-09-02',
          passed: '67 / 96',
          testcase: '输入: [-3] | 输出: 0 | 预期: -3',
          whatWentWrong: '把全局最优初始化成 self.ans = 0；由于合法路径必须至少包含一个节点，遇到单节点负数 [-3]（或全负数树）时 max(0, -3) 始终卡死在 0，无法选出负数答案。',
          howFixed: "把初始值从 0 改为 self.ans = root.val（或 float('-inf')），立刻兼容任意全负数树。",
          snippet: "        # 最大路径和 ← 经过左儿子的最大路径（单向） + root.val + 经过右儿子的最大路径\n        self.ans = 0\n        def help(root):",
        },
        {
          status: 'Wrong Answer',
          date: '2025-09-02',
          passed: '78 / 96',
          testcase: '输入: [1,-2,3] | 输出: 3 | 预期: 4',
          whatWentWrong: '未把负子树贡献截断成 0，且全局答案只写了 max(self.ans, left + right + root.val) 强绑两边；在 [1,-2,3] 处被迫算成 -2 + 3 + 1 = 2，漏掉了甩开左负枝的 1 + 3 = 4！',
          howFixed: 'AC 版把 tep_res 一并纳入 self.ans 的 max 列表覆盖单边情况；更简洁的做法是拿到子树返回后立刻 max(gain, 0) 截断负贡献（2024 C++ 也曾在此类负数边界连踩 2 次 WA）。',
          snippet: "            if root.left:\n                left = help(root.left)\n            if root.right:\n                right = help(root.right)\n            self.ans = max(self.ans, left + right + root.val)",
        },
      ],
      comparison: {
        myStyle: '你的双口径思路清晰，7 次 AC 涵盖 C++ 与 Python3，并在代码顶部精准写下“拐弯全加 vs 单向返回”的核心公式，靠两次极速调试就打通了全部 96 题。',
        optimalDiff: '两者同为 O(n) / O(h)；你每次创建两个列表做 max([...]) 且未提前截断负子树（12 ms 击败 23%），最优解用 left = max(gain(L), 0) 截断后两行公式直接统揽 4 种组合。',
        recommendation: '保留你的双口径直觉，再把“接收贡献即 max(val, 0) 截断负枝”加进肌肉记忆，代码省去列表分配、更快且绝不会在 [1,-2,3] 这种半负半正树上翻车。',
      },
    },
    filmScript: {
      act1: {
        badge: '后序双口径 DP · n ≤ 3×10⁴（含负权）',
        goal: '目标：任选起终点找最大简单路径和（此树最优 15→20→7 = 42）',
        visual: {
          type: 'tree-paths',
          nodes: [-10, 9, 20, null, null, 15, 7],
          tones: { 0: 'coral', 1: 'sand', 2: 'sage', 5: 'sage', 6: 'sage' },
          paths: [{ indices: [5, 2, 6], tone: 'sage', label: '拐弯和 = 42' }],
          badges: { 0: '负根拉低总和' },
        },
        bottleneck: [
          '路径起终点不固定、可中途拐弯，且含负权不可贪心延展',
          '枚举任意两点求路径和高达 O(n²)，n=3×10⁴ 必定超时',
        ],
        brute: {
          title: '枚举任意点对路径',
          hint: 'for u in V: for v in V: path_sum(u,v)',
          cost: 'O(n²) ≈ 9×10⁸ 次超时',
          caption: '公共边反复重算 · 须按拐点汇总',
        },
        narration: [
          '第 124 题求二叉树任意非空路径最大和，这棵树最优 42 在 20 拐弯，不经负根。',
          '枚举每一对起点终点要 O(n²)。换个角度，每条路径都有一个最高拐点，按拐点来算，一遍后序就够。',
        ],
      },
      act2: {
        heading: '核心推导：分清「拐弯刷最优」与「向上交单链」',
        visual: {
          type: 'tree-paths',
          nodes: [-10, 9, 20, null, null, 15, 7],
          tones: { 0: 'sand', 1: 'sand', 2: 'coral', 5: 'sage', 6: 'sky' },
          paths: [
            { indices: [5, 2, 6], tone: 'coral' },
            { indices: [2, 0], tone: 'sage' },
          ],
          edgeLabels: { 2: '↑单链35' },
          badges: { 2: '拐弯=42', 5: '+15', 6: '+7' },
        },
        sideCard: {
          title: '后序双口径分工',
          rows: [
            { text: '负子树贡献先截断为 0' },
            { text: '拐弯刷 best: v + L + R', tone: 'coral', mono: true },
            { text: '上报父: v + max(L, R)', tone: 'sage', mono: true },
            { text: '防三叉分叉，单遍 O(n) ✓', tone: 'sky' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '双口径铁律：负枝先 max(..., 0) 截断；刷答案左右全收，向上只能交大单链',
        },
        narration: [
          '任何路径都有唯一最高拐点。在 20 处拐弯刷全局最优时，左右正贡献全收，15 加 20 加 7 得 42。',
          '但往上传给父节点不能分叉，只能挑大的一边交出 35；负贡献子树直接截断成 0 不拖后腿。',
        ],
      },
      act3Intro: '用 [-10,9,20,null,null,15,7] 对照右侧代码走一遍。',
      act4: {
        heading: '边界压测：L3 设 0 或 L8 漏砍负枝的双重坑',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：[1,-2,3]（预期 4）与 [-3]（预期 -3）',
          miniVisual: {
            type: 'tree-paths',
            nodes: [1, -2, 3],
            tones: { 0: 'sky', 1: 'coral', 2: 'sage' },
            paths: [{ indices: [0, 2], tone: 'sage' }],
            badges: { 1: '砍成0!', 2: '+3→和4' },
          },
          failMsg: '漏截断时根处被 -2 拖成 2，错返 3；best=0 遇 [-3] 错返 0！',
          wrong: {
            tag: 'L3/L8 两大经典坑（曾踩 WA）',
            lines: [
              'best = 0  # 全负树 [-3] 错返 0!',
              'left = gain(node.left)  # 漏 max(...,0)',
            ],
          },
          right: {
            tag: 'L3 & L8-10 正解（负无穷 + 负枝归零）',
            lines: [
              'best = float("-inf")',
              'left = max(gain(node.left), 0)',
              'right = max(gain(node.right), 0)',
            ],
            note: '先截断负枝，两行公式即涵盖单边/双边全部情况',
          },
        },
        narration: [
          '拿两个反例压测。第 3 行把 best 设成 0，单节点负 3 会错返 0。',
          '第 8 行不截断负枝，根 1 带着负 2 和 3，只能拼出 2，最后错返右孩子自己的 3，正确答案是 4。负贡献一律先归零。',
        ],
      },
      act5: {
        badge: '识别信号：树上任意拐弯最大和 · 迁移 #543',
        formula: 'L=max(g(l),0); best=max(best,v+L+R)',
        verdict: '时间 O(n) · 空间 O(h)',
        narration: [
          '看到树上任意拐弯最值，套后序双口径：负枝归零、拐弯全收、上报单链。',
          'best 从负无穷起步，只走一遍后序，时间 O(n)，栈空间 O(h)。',
        ],
      },
    },
  },
]
