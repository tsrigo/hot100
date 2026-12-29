// 批次 03（矩阵收尾 + 链表专题：#240, #160, #206, #234, #141, #142, #21, #2, #19, #24）
// 个人提交复盘档案（100% 忠于真实提交源码与报错）+ 五幕平板手绘分镜脚本
export default [
  // =========================================================================
  // #240 搜索二维矩阵 II
  // =========================================================================
  {
    id: 240,
    pitfall: '切忌与第 74 题混淆而拉平做一维二分（本题行首未必大于上一行尾），也别从双向递增的左上角起步；只有右上角和左下角一增一减能稳定剪枝，每次淘汰一整行或一整列。',
    videoOutro: '你这题 C++ 和 Python 两次提交全部一次通过，右上角阶梯搜索已经是最优骨架。复习牢记别和 74 题混为一维二分，每步消行或消列，时间 O(m + n)，空间 O(1)。',
    personal: {
      stats: {
        total: 2,
        accepted: 2,
        failed: 0,
        breakdown: {},
        langs: ['Python3', 'C++'],
        lastDate: '2024-11-09',
      },
      hasOwnComment: false,
      intuitionCue: '把右上角当成歪着长的二叉搜索树树根：往左一路变小、往下必然变大，每比一次直接砍掉一整行或一整列。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2024-11-09',
          runtime: '142 ms',
          memory: '22.7 MB',
          percentile: '击败 91% 时间',
          approach: '提前解包行列数 n, m，从右上角 (0, m - 1) 出发做阶梯淘汰：target < matrix[i][j] 时左移 j -= 1 砍掉整列，否则下移 i += 1 砍掉整行。',
          code: "class Solution:\n    def searchMatrix(self, matrix: List[List[int]], target: int) -> bool:\n        n, m = len(matrix), len(matrix[0])\n        i, j = 0, m - 1\n        while i < n and j >= 0:\n            if matrix[i][j] == target:\n                return True\n            if target < matrix[i][j]:\n                j -= 1\n            else:\n                i += 1\n        return False",
        },
      ],
      mistakes: [
        {
          onceAc: true,
          status: '一次通过',
          date: '2024-11-09',
          passed: '',
          testcase: '',
          whatWentWrong: '2024-07-31 的 C++ 与 2024-11-09 的 Python3 两刷全部零失误通过，直接抓准右上角 (0, m - 1) 鞍点并用 i < n and j >= 0 严密护住边界。',
          howFixed: '隔月重刷唯一要防的是与第 74 题串戏：本题不保证行首大于上一行尾，严禁拉平一维二分，也别从双向递增的左上角出发。',
        },
      ],
      comparison: {
        myStyle: '提前用 n, m = len(matrix), len(matrix[0]) 缓存维度，避免在 while 条件里重复调用 len(matrix)，结构清晰、击败 91% 时间与 100% 内存。',
        optimalDiff: '与简洁最优解同为 O(m + n) 时间与 O(1) 空间；唯一微小差别是最优解每轮用局部变量 x 缓存 matrix[i][j] 少做一次二次索引。',
        recommendation: '你这套右上角阶梯写法已经直达最优下界，复习时直接默写自己这套骨架即可，面试追问时顺带讲清它与 74 题及极扁矩阵的差异。',
      },
    },
    filmScript: {
      act1: {
        badge: '双有序矩阵 · m, n ≤ 300',
        goal: '目标：在行列各自升序的矩阵中找 target = 6',
        visual: {
          type: 'matrix-flow',
          grid: [[1, 4, 7], [2, 5, 8], [3, 6, 9]],
          tones: { '0,0': 'coral', '2,1': 'sage' },
          axes: { rows: ['r0', 'r1', 'r2'], cols: ['c0', 'c1', 'c2'] },
          arrows: [
            { from: [0, 0], to: [0, 1], tone: 'coral' },
            { from: [0, 0], to: [1, 0], tone: 'coral' },
          ],
        },
        bottleneck: [
          '每行递增且每列递增，但行尾 7 > 下一行首 2',
          '整体无序不能拉平二分，左上角向右向下都变大！',
        ],
        brute: {
          title: '全图扫描 / 逐行二分',
          hint: 'for row in matrix: bisect(row)',
          cost: 'O(mn) 或 O(m log n)',
          caption: '割裂列有序 · 没用足双单调',
        },
        narration: [
          '第 240 题要在行列各自升序的矩阵里找目标 6。注意行尾 7 大于下行首 2，整体无序不能拉平做一维二分。',
          '从左上角起步向右向下都变大没法剪枝；逐行二分又割裂了列有序性，还要 m 乘 log n。',
        ],
      },
      act2: {
        heading: '核心推导：右上角当类 BST 根，每步砍整行或整列',
        visual: {
          type: 'matrix-flow',
          grid: [[1, 4, 7], [2, 5, 8], [3, 6, 9]],
          tones: { '0,2': 'coral', '0,1': 'mustard', '1,1': 'sky', '2,1': 'sage' },
          crossed: [
            { kind: 'col', index: 2 },
            { kind: 'row', index: 0 },
          ],
          arrows: [
            { from: [0, 2], to: [0, 1], tone: 'coral' },
            { from: [0, 1], to: [1, 1], tone: 'sky' },
          ],
          axes: { rows: ['r0', 'r1', 'r2'], cols: ['c0', 'c1', 'c2'] },
        },
        sideCard: {
          title: '右上角鞍点分界',
          rows: [
            { text: '往左严格变小 · 往下变大' },
            { text: '7 > 6 → 砍整列 j -= 1', tone: 'coral', mono: true },
            { text: '4 < 6 → 砍整行 i += 1', tone: 'sky', mono: true },
            { text: '至多 m + n 步出结果', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '不变量：若 target 存在必在左下子矩阵 [i..m-1]×[0..j]，每步严格消一行或一列',
        },
        narration: [
          '换个角度盯住右上角 7：它往左一路变小、往下必然变大，就像一棵歪着长的二叉搜索树根节点。',
          '当前 7 大于 6，列递增保证它下面只会更大，直接砍掉整列左移；4 小于 6，左侧全更小，砍掉整行下移。',
          '每次比较严格淘汰一整行或一整列，最多走 m 加 n 步必出结果。',
        ],
      },
      act3Intro: '用这组 3×3 矩阵找 6，对照右侧代码看指针怎么阶梯消除。',
      act4: {
        heading: '边界压测：为什么 L3 绝不能从左上角起步？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：[[1,4],[2,5]], target = 2',
          miniVisual: {
            type: 'matrix-flow',
            grid: [[1, 4], [2, 5]],
            tones: { '0,0': 'coral', '0,1': 'mustard', '1,0': 'sage' },
            arrows: [
              { from: [0, 0], to: [0, 1], tone: 'coral' },
              { from: [0, 0], to: [1, 0], tone: 'coral' },
            ],
          },
          failMsg: '1 < 2 但右 4 下 2 都更大，往右走直接错失 2！',
          wrong: {
            tag: 'L3 左上角起步（双向递增）',
            lines: [
              'i, j = 0, 0  # 向右向下都增大',
              'if x < target: j += 1  # 走右丢下方!',
            ],
          },
          right: {
            tag: 'L3,L8-11 锚定右上角（一增一减）',
            lines: [
              'i, j = 0, len(matrix[0]) - 1',
              'if x > target: j -= 1',
              'else: i += 1',
            ],
            note: '勿与 #74 混做一维二分；单行单列由 L4 双边界兜底',
          },
        },
        narration: [
          '代码走通了，但默写第 3 行千万别错起在左上角，也别和 74 题混为一维二分。',
          '拿 2×2 矩阵找 2 压测：左上角 1 小于 2，但右 4 下 2 都变大，往右走直接漏解；唯独右上或左下角一增一减才能稳剪枝。',
        ],
      },
      act5: {
        badge: '识别信号：行列双递增矩阵查找 · 迁移 #74',
        formula: 'x > target → j -= 1  |  x < target → i += 1',
        verdict: '时间 O(m+n) · 空间 O(1)',
        narration: [
          '看到行列各自递增的矩阵查找，立刻锚定右上角或左下角，大则左移消列、小则下移消行。',
          '时间 O(m + n)、空间 O(1)，面试注意区分第 74 题全局有序一维二分。',
        ],
      },
    },
  },

  // =========================================================================
  // #160 相交链表
  // =========================================================================
  {
    id: 160,
    pitfall: '必须走到当前指针为空（if pa）再换到对方表头，切忌像早期 C 提交那样判断 headA->next == NULL 提前换头，否则不相交且长度不等时会跳过空尾直接死循环或空指针解引用。',
    videoOutro: '你早期 C 语言曾因判断 next 为空提前换头，先后撞上超时和空指针崩溃；后来自己在注释里点破要等当前指针走空再换头，最终 Python 击败 98%。时间 O(m + n)，空间 O(1)。',
    personal: {
      stats: {
        total: 10,
        accepted: 8,
        failed: 2,
        breakdown: { 'Runtime Error': 1, 'Time Limit Exceeded': 1 },
        langs: ['Python3', 'C++', 'C'],
        lastDate: '2025-07-01',
      },
      hasOwnComment: true,
      intuitionCue: '「错误做法：在更新节点的时候不应该用下一个节点来做空判断，否则无法正确处理不相交的情况（会导致死循环）」——让两指针亲自踩过 None 再换头。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-07-01',
          runtime: '109 ms',
          memory: '27.1 MB',
          percentile: '击败 98% 时间',
          approach: '用 pa, pb 从 headA, headB 同步出发，只要 pa != pb 就继续：走完己链踏上 None 后再切到对方表头，相交则汇于首交点，不相交则同落 None 退出。',
          code: "# Definition for singly-linked list.\n# class ListNode:\n#     def __init__(self, x):\n#         self.val = x\n#         self.next = None\n\nclass Solution:\n    def getIntersectionNode(self, headA: ListNode, headB: ListNode) -> Optional[ListNode]:\n        pa, pb = headA, headB\n        while pa != pb:\n            pa = pa.next if pa else headB\n            pb = pb.next if pb else headA\n        return pa",
        },
      ],
      mistakes: [
        {
          status: 'Time Limit Exceeded',
          date: '2022-10-21',
          passed: '2 / 39',
          testcase: '',
          whatWentWrong: '用 headA->next == NULL 提前换头，导致两指针永远跳过 NULL 节点；当两条不等长链表不相交时，指针在 A、B 间无限来回切换无法同落 NULL，直接死循环超时。',
          howFixed: '改为判断当前指针本身是否为空（pa = pa.next if pa else headB），让两指针走完己链先踩一次 None，不相交时自然同时落空退出。',
          snippet: 'if (headA->next == NULL) headA = cpB;\nif (headB->next == NULL) headB = cpA;',
        },
        {
          status: 'Runtime Error',
          date: '2022-10-21',
          passed: '4 / 39',
          testcase: "Line 16: member access within null pointer of type 'struct ListNode'",
          whatWentWrong: '改成 while (true) 后，先执行了 headA = headA->next; headB = headB->next;，紧接着立刻访问 headA->next == NULL；遇到单节点链时 headA 刚变 NULL 就被解引用崩溃。',
          howFixed: '把循环判断放回入口 while pa != pb，并用三元表达式先判 pa 非空再取 pa.next，彻底杜绝空指针成员访问。',
          snippet: 'headA = headA->next;\nheadB = headB->next;\nif (headA->next == NULL && headB->next == NULL) return NULL;',
        },
      ],
      comparison: {
        myStyle: '从 2022 年 C 语言踩坑进化到 2025 年 5 行 Python3，三元换头写法极其精炼（109 ms 击败 98%），还在 6-30 注释里亲手总结了「不能用 next 判空」的铁律。',
        optimalDiff: '逻辑与复杂度（O(m + n) 时间、O(1) 空间）与最优解完全一致；唯一细微处是你写了 pa != pb，最优解写 p is not q 以显式强调节点引用同一性。',
        recommendation: '你的 5 行骨架已经炉火纯青，复习直接背自己这套即可；Python 面试时顺手把 != 换成 is not，更能体现「比地址不比值」的严谨意识。',
      },
    },
    filmScript: {
      act1: {
        badge: '双链表找交点 · 要求 O(1) 空间',
        goal: '目标：找出两链共享的首个节点 C（按对象引用）',
        visual: {
          type: 'linked-nodes',
          lanes: [
            { label: '链A', nodes: ['A', 'C', 'D'], offset: 1, tones: ['sky', 'sage', 'sage'] },
            { label: '链B', nodes: ['B', 'E', 'C', 'D'], offset: 0, tones: ['mustard', 'mustard', 'sage', 'sage'] },
          ],
          pointers: [
            { at: [0, 0], tag: 'headA' },
            { at: [1, 0], tag: 'headB' },
          ],
          brace: { from: [1, 2], to: [1, 3], label: '共享尾部 C→D' },
        },
        bottleneck: [
          '独有前缀长度不等（链A=1、链B=2），同步走会错开',
          '用哈希表存链 A 虽能线性求解，却要 O(m) 额外空间！',
        ],
        brute: {
          title: '嵌套比对 / 哈希存链',
          hint: 'seen = set(A); scan B',
          cost: 'O(mn) 或 O(m) 空间',
          caption: '不满足 O(1) 空间进阶要求',
        },
        narration: [
          '第 160 题找两条无环单链表的首个公共节点，比如链 A 和链 B 共享尾部 C 到 D。',
          '两链独有段长短不一，直接同步走必然错开；用哈希集合存一条链又要多花 O(m) 空间。',
        ],
      },
      act2: {
        heading: '核心推导：走完己链换对方表头，总路程自动对齐',
        visual: {
          type: 'linked-nodes',
          lanes: [
            { label: 'p路', nodes: ['A', 'CD', '∅', 'B', 'E', 'C'], tones: ['sky', 'sage', 'sand', 'mustard', 'mustard', 'coral'] },
            { label: 'q路', nodes: ['B', 'E', 'CD', '∅', 'A', 'C'], tones: ['mustard', 'mustard', 'sage', 'sand', 'sky', 'coral'] },
          ],
          pointers: [
            { at: [0, 5], tag: 'p 撞C!' },
            { at: [1, 5], tag: 'q 撞C!' },
          ],
          brace: { from: [1, 0], to: [1, 4], label: '同走 a+c+1+b 步' },
        },
        sideCard: {
          title: '路程恒等消差',
          rows: [
            { text: 'p: a + c + 1 + b', mono: true },
            { text: 'q: b + c + 1 + a', mono: true },
            { text: '两式严格相等！', tone: 'coral' },
            { text: '无交点(c=0)同落 ∅', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '不变量：走完己链先踩 None 再换对方表头，有交点汇首交点，无交点同落空退出',
        },
        narration: [
          '把两条路径首尾拼起来：p 走完 A 加公共段、踩一次空再走 B；q 走完 B 加公共段、踩空再走 A。',
          '无论前缀差多少，两人的总步数都是 a 加 b 加 c 加 1，长度差被完美抵消，必然同步撞上 C。',
          '就算两条链根本不相交，c 等于 0 时也会同时踩中空节点退出，绝不死循环。',
        ],
      },
      act3Intro: '用这组不等长相交链，对照右侧 5 行代码一步步跟踪换头。',
      act4: {
        heading: '边界压测：为什么 L5-L6 绝不能判 next 提前换头？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：不相交 [1] 与 [2→3]（应返 None）',
          miniVisual: {
            type: 'linked-nodes',
            lanes: [
              { label: '链A', nodes: ['1', '∅'], tones: ['coral', 'mustard'] },
              { label: '链B', nodes: ['2', '3', '∅'], tones: ['sky', 'sky', 'mustard'] },
            ],
            edges: [
              { from: [0, 0], to: [0, 1], kind: 'cut' },
              { from: [1, 1], to: [1, 2], kind: 'cut' },
            ],
            pointers: [
              { at: [0, 0], tag: 'p跳过∅' },
              { at: [1, 1], tag: 'q跳过∅' },
            ],
          },
          failMsg: '跳过 None 永不同时为空，两链间无限死循环！',
          wrong: {
            tag: 'L5-6 判 next 提前换头（曾踩 TLE/RE）',
            lines: [
              'p = p.next if p.next else headB',
              'q = q.next if q.next else headA',
            ],
          },
          right: {
            tag: 'L4-6 踩过 None 再换头 + is 判地址',
            lines: [
              'while p is not q:',
              '    p = p.next if p else headB',
              '    q = q.next if q else headA',
            ],
            note: '无交点时双双落 None 退出；用 is 比地址不比 val',
          },
        },
        narration: [
          '代码很短，但第 5、6 行极易错判 p.next 提前换头。拿不相交的 1 和 2、3 压测：跳过空节点后两指针会在两链间无限打转超时。',
          '务必等指针本身踩到 None 再切换，并且用 is 比较节点身份而非数值。',
        ],
      },
      act5: {
        badge: '识别信号：双无环链找交点 · 迁移 #236',
        formula: 'p = p.next if p else headB',
        verdict: '时间 O(m+n) · 空间 O(1)',
        narration: [
          '看到双链表找首个交点且限 O(1) 空间，立刻想踩空换头，用路程恒等自动消长度差。',
          '时间 O(m + n)、空间 O(1)，带父指针二叉树求 LCA 也能直接迁移。',
        ],
      },
    },
  },

  // =========================================================================
  // #206 反转链表
  // =========================================================================
  {
    id: 206,
    pitfall: '初始化必设 pre = None, ne = head，首轮自动把原表头置空防成环；切忌像早期 C 语言那样将单节点边界误写成 return NULL，导致单节点链错返空链 []。',
    videoOutro: '你早期 C 语言曾把单节点特判误写成返回 NULL 导致 27/28 失分，后来在注释里提醒自己留意头节点空指针，最终改成 pre 初始为空、Python 0 毫秒击败 100%。时间 O(n)，空间 O(1)。',
    personal: {
      stats: {
        total: 16,
        accepted: 15,
        failed: 1,
        breakdown: { 'Wrong Answer': 1 },
        langs: ['Python3', 'C++', 'C'],
        lastDate: '2025-09-20',
      },
      hasOwnComment: true,
      intuitionCue: '「记得处理头节点的空指针！！」——把 pre 初始设为 None、ne 设为 head，首轮反转就会自动把原表头 next 置空，一举免掉手动断环与单节点特判。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-09-20',
          runtime: '0 ms',
          memory: '18.5 MB',
          percentile: '击败 100% 时间',
          approach: '用 pre = None, ne = head 划清已反转与待处理两段，循环内先用 tep = ne.next 护住后继，再掉头 ne.next = pre 并同步右移，最终返回新表头 pre。',
          code: "# Definition for singly-linked list.\n# class ListNode:\n#     def __init__(self, val=0, next=None):\n#         self.val = val\n#         self.next = next\nclass Solution:\n    def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:\n        if head == None:\n            return head\n        \n        pre, ne = None, head\n\n        while ne:\n            tep = ne.next\n            ne.next = pre\n            pre = ne\n            ne = tep\n    \n        return pre",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2022-10-20',
          passed: '27 / 28',
          testcase: '输出: []（单节点链表未返回 head 而返回了 NULL）',
          whatWentWrong: '早期 C 写法从 prev = head, curr = head->next 起步，前置边界把 head == NULL 和 head->next == NULL 合并写成了 return NULL，导致单节点链表输出空链表 []，倒在第 28 个用例。',
          howFixed: '将特判改回返回 head，且在 2025 年 Python3 彻底改用 pre, ne = None, head 起步，无需手动补写 head->next = NULL 也天然兼容单节点与空链。',
          snippet: 'if (head == NULL || head->next == NULL) return NULL;\nstruct ListNode *prev = head, *curr = head->next;',
        },
      ],
      comparison: {
        myStyle: '刷过 16 次横跨 C / C++ / Python3，2025-09-20 的三指针迭代（pre / ne / tep）0 ms 击败 100%，还在笔记里专门警醒自己别忘头节点置空。',
        optimalDiff: '复杂度同为最优 O(n) 时间、O(1) 空间；你的开头多了一行 if head == None: return head，其实 pre = None 时空链跳过 while 直接返回 None，完全可省去。',
        recommendation: '这套迭代模板已成肌肉记忆，直接沿用即可；注意它是后续 #234 回文链表与 #25 K 组翻转的基础积木，确保闭眼 30 秒零错写出。',
      },
    },
    filmScript: {
      act1: {
        badge: '原地指针反转 · 要求 O(1) 空间',
        goal: '目标：把 1 → 2 → 3 原地调头成 3 → 2 → 1',
        visual: {
          type: 'linked-nodes',
          lanes: [
            { label: '原链', nodes: ['1', '2', '3', '∅'], tones: ['sky', 'sand', 'sand', 'sand'] },
            { label: '目标', nodes: ['3', '2', '1', '∅'], tones: ['sage', 'sage', 'sage', 'sand'] },
          ],
          pointers: [
            { at: [0, 0], tag: 'head' },
            { at: [1, 0], tag: '新表头' },
          ],
        },
        bottleneck: [
          '单链表只有单向 next，节点无法直接回溯前驱',
          '直接改 1.next 会当场切断通往 2 → 3 的唯一入口！',
        ],
        brute: {
          title: '辅助栈 / 递归重构',
          hint: 'stack = []; pop & relink',
          cost: '额外消耗 O(n) 空间',
          caption: '原节点自带 next，无需建栈',
        },
        narration: [
          '第 206 题要把单链表 1、2、3 原地掉头成 3、2、1。用辅助栈或递归虽然直观，却额外占用了 O(n) 空间。',
          '单链表只有单向 next，直接改指向会立刻断链丢掉后半段，怎么原地安全翻过去？',
        ],
      },
      act2: {
        heading: '核心推导：先护后继 nxt，再把 cur 倒接回 prev',
        visual: {
          type: 'linked-nodes',
          lanes: [
            { label: '已反转', nodes: ['1', '∅'], tones: ['sage', 'sand'] },
            { label: '待处理', nodes: ['2', '3', '∅'], offset: 1, tones: ['coral', 'sky', 'sand'] },
          ],
          edges: [
            { from: [1, 0], to: [1, 1], kind: 'cut' },
            { from: [1, 0], to: [0, 0], kind: 'rewire' },
          ],
          pointers: [
            { at: [0, 0], tag: 'prev' },
            { at: [1, 0], tag: 'cur' },
            { at: [1, 1], tag: 'nxt(护尾)' },
          ],
        },
        sideCard: {
          title: '三步原地倒车',
          rows: [
            { text: '① nxt = cur.next', tone: 'sky', mono: true },
            { text: '② cur.next = prev', tone: 'coral', mono: true },
            { text: '③ prev,cur = cur,nxt', tone: 'sage', mono: true },
            { text: '每轮待处理严格减 1' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '不变量：prev 领衔已反转前缀，cur 守住待处理后缀，先存 nxt 再掉头绝不断链',
        },
        narration: [
          '把链表逻辑切两段：prev 领着已经翻好的前缀，cur 领着剩下的待处理后缀。',
          '翻节点 2 之前，必须先用 nxt 死死攥住后继 3，再放心地把 2.next 改指回 prev 也就是 1。',
          '最后 prev 和 cur 同步右移，原表头 1 在第一轮就自动指向空，彻底杜绝成环。',
        ],
      },
      act3Intro: '用 1 → 2 → 3 完整跑一遍三步倒车，对照右侧 6 行代码。',
      act4: {
        heading: '边界压测：为什么 L3 起步必设 prev = None？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：单点 [1] 与双点 [1→2]',
          miniVisual: {
            type: 'linked-nodes',
            lanes: [
              { label: '错连', nodes: ['1', '2'], tones: ['coral', 'coral'] },
            ],
            edges: [
              { from: [0, 1], to: [0, 0], kind: 'cycle', label: '1↔2 双向死环!' },
            ],
            pointers: [
              { at: [0, 0], tag: '原头未置空' },
            ],
          },
          failMsg: '单点误返 None；双点起手未置空还会 1↔2 成环！',
          wrong: {
            tag: 'L3 特判+起点写错（曾踩 WA）',
            lines: [
              'if not head or not head.next: return None',
              'prev, cur = head, head.next  # 漏置空!',
            ],
          },
          right: {
            tag: 'L3,L5-6 统一从 None 起步 + 先存 nxt',
            lines: [
              'prev, cur = None, head',
              'nxt = cur.next  # 先存后继防断链',
              'cur.next = prev',
            ],
            note: '首轮自动把 1.next 置空，单点与空链零特判',
          },
        },
        narration: [
          '拿单点 1 和双点 1、2 压测第 3 行：若从 head 起步且单点误返 None，单点会错返空，双点漏置空还会 1、2 互相死环。',
          '坚持从 prev 为空起步，每轮先存 nxt 再改 cur.next，零特判通吃所有边界。',
        ],
      },
      act5: {
        badge: '识别信号：单链表原地反转 · 迁移 #234 #25',
        formula: 'nxt = cur.next → cur.next = prev → 双右移',
        verdict: '时间 O(n) · 空间 O(1)',
        narration: [
          '单链表反转牢记三连击：prev 初始为空，先存 nxt 护尾，再倒指 prev，最后齐步右移。',
          '时间 O(n)、空间 O(1)，它是回文链表与 K 组翻转的基础积木。',
        ],
      },
    },
  },

  // =========================================================================
  // #234 回文链表
  // =========================================================================
  {
    id: 234,
    pitfall: '快慢找中点加反转后半段时，切记删净调试 print(slow, fast)（大链表打印会直接 TLE），且比对必须按右链判空收尾；写 C++ 滚动哈希务必强转 (ll)coef 防 int 溢出。',
    videoOutro: '这题你踩过 5 次坑：2024 年 C++ 滚动哈希忘强转 coef 触发整型溢出，2025 年 Python 忘删调试 print 导致超时。最终双指针反转稳稳过关，面试记得补上复原后半段。时间 O(n)，空间 O(1)。',
    personal: {
      stats: {
        total: 12,
        accepted: 7,
        failed: 5,
        breakdown: { 'Time Limit Exceeded': 2, 'Runtime Error': 1, 'Wrong Answer': 2 },
        langs: ['Python3', 'C++'],
        lastDate: '2026-11-17',
      },
      hasOwnComment: true,
      intuitionCue: '「不应该同时遍历左边和右边，因为在拆分的时候左边没有断干净，只用反转后的右链进行判断即可」——按后半段长度收尾，奇偶长度都能自然对齐。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2026-11-17',
          runtime: '60 ms',
          memory: '41.8 MB',
          percentile: '击败 14% 时间',
          approach: '用 slow/fast 快慢指针找到中点 slow，原地三指针反转从 slow 开始的后半段得到 prev，再用 a, b 从两端逐一比对节点值直至任一指针走空。',
          code: "# Definition for singly-linked list.\n# class ListNode:\n#     def __init__(self, val=0, next=None):\n#         self.val = val\n#         self.next = next\nclass Solution:\n    def isPalindrome(self, head: Optional[ListNode]) -> bool:\n        slow, fast = head, head\n        while fast and fast.next:\n            slow = slow.next\n            fast = fast.next.next\n        \n        cur, prev = slow, None\n        while cur:\n            nxt = cur.next\n            cur.next = prev\n            prev = cur\n            cur = nxt\n        \n        a, b = head, prev\n        while a and b:\n            if a.val != b.val:\n                return False\n            a = a.next\n            b = b.next\n            \n        return True",
        },
      ],
      mistakes: [
        {
          status: 'Time Limit Exceeded',
          date: '2025-07-01',
          passed: '75 / 93',
          testcase: '输入: 超长非回文链表 [3,8,9,3,2,8,...] | 预期: false（当日连续 2 次 TLE）',
          whatWentWrong: '提交时残留了调试语句 print(slow, fast)，Python 打印 ListNode 会递归序列化整条数万节点的后缀链表导致严重超时；同时你也在注释里指出左半段尾指针未断开，必须以反转后的右链结束比对。',
          howFixed: '移除调试 print(slow, fast) 并改为以反转后的后半段 b 为基准同步比对，在后续 AC 中干脆去掉多余打印并清晰拆成三段循环。',
          snippet: 'while fast and fast.next:\n    slow = slow.next\n    fast = fast.next.next\nprint(slow, fast)\nnewhead = rev(slow)',
        },
        {
          status: 'Runtime Error',
          date: '2024-09-11',
          passed: '17 / 93',
          testcase: '输入: [1,3,2,4,3,2,1] | signed integer overflow: 947295507 * 3 (Line 22)',
          whatWentWrong: '你巧妙尝试了单遍 O(1) 空间的多项式滚动哈希（B=233），但 revRes 那行只强转了 revRes，coef * head->val 仍按 32 位 int 相乘触发有符号溢出崩溃。',
          howFixed: '给 coef * head->val 补上 (ll)coef * head->val（或直接声明 coef 为 long long），59 秒后该滚动哈希版本即顺利 AC。',
          snippet: 'int seqRes = 0, revRes = 0, coef = 1;\nwhile (head) {\n    seqRes = ((ll)seqRes * B + head->val) % M;\n    revRes = ((ll)revRes + coef * head->val) % M;',
        },
      ],
      comparison: {
        myStyle: '既敢于在 C++ 里写出不改原链表的单遍多项式哈希，也能在 Python3 里熟练串联快慢找中点 + 原地反转后半段，双线实战经验非常丰富。',
        optimalDiff: '复杂度同为 O(n) 时间与 O(1) 空间；最优解用 fast.next and fast.next.next 让 slow 停在前半段尾，并在返回前二次反转还原输入链表，不破坏原结构。',
        recommendation: '面试中你的快慢+反转骨架最稳妥（哈希法虽妙但可能被追问碰撞概率）；记得加一句返回前恢复后半段，且交卷前一定清空所有 print 调试代码！',
      },
    },
    filmScript: {
      act1: {
        badge: '回文判定 · 进阶 O(1) 空间',
        goal: '目标：O(1) 空间判断 1 → 2 → 2 → 1 是否首尾对称',
        visual: {
          type: 'linked-nodes',
          lanes: [
            { label: '链表', nodes: ['1', '2', '2', '1', '∅'], tones: ['sage', 'sky', 'sky', 'sage', 'sand'] },
          ],
          edges: [
            { from: [0, 3], to: [0, 2], kind: 'cycle', label: '无 prev 难左退' },
          ],
          pointers: [
            { at: [0, 0], tag: '头能右走' },
            { at: [0, 3], tag: '尾难回退!' },
          ],
        },
        bottleneck: [
          '数组可首尾双指针夹逼，但单链表没有反向 prev 指针',
          '把值抄进列表或递归逆序虽简单，却多花 O(n) 空间！',
        ],
        brute: {
          title: '转数组 / 递归逆序',
          hint: 'vals == vals[::-1]',
          cost: '额外消耗 O(n) 空间',
          caption: '达不到 O(1) 空间要求',
        },
        narration: [
          '第 234 题判断 1、2、2、1 是否回文。数组直接首尾夹逼，但单链表尾巴没法往左退。',
          '抄进列表或递归逆序都会占 O(n) 空间，怎么原地 O(1) 空间做对称比对？',
        ],
      },
      act2: {
        heading: '核心推导：快慢切中点，原地翻后半变同向比对',
        visual: {
          type: 'linked-nodes',
          lanes: [
            { label: '前半', nodes: ['1', '2'], tones: ['sage', 'sky'] },
            { label: '翻后半', nodes: ['1', '2', '∅'], tones: ['sage', 'sky', 'sand'] },
          ],
          pointers: [
            { at: [0, 0], tag: 'p →' },
            { at: [0, 1], tag: 'slow(前半尾)' },
            { at: [1, 0], tag: 'q(原尾) →' },
          ],
        },
        sideCard: {
          title: '三段 O(1) 骨架',
          rows: [
            { text: '① 快慢停前半尾 slow' },
            { text: '② reverse(slow.next)', tone: 'sky', mono: true },
            { text: '③ p 与 q 同步比对', tone: 'sage' },
            { text: '④ 返回前翻回复原', tone: 'coral' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '不变量：fast.next 与 fast.next.next 判空令 slow 恒停前半尾，比完再翻回不毁原链',
        },
        narration: [
          '既然右半边走不回来，就先用快慢指针定位前半段尾 slow，原地把 slow.next 后的半段翻过来。',
          '这里 slow 停在第一个 2，后半段 2、1 翻成 1、2，再和前面的 1、2 逐个比。',
          '于是 p 从原表头、q 从原表尾同向推进，返回前再翻回接上，零空间且不破坏原链表。',
        ],
      },
      act3Intro: '用 1 → 2 → 2 → 1 完整串联找中点、反转、比对与复原。',
      act4: {
        heading: '边界压测：奇数链 [1,2,1] 为什么必须按 q 收尾？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：奇数链 1→2→1（预期 True）',
          miniVisual: {
            type: 'linked-nodes',
            lanes: [
              { label: '前半', nodes: ['1', '2'], tones: ['sage', 'coral'] },
              { label: '翻后半', nodes: ['1', '∅'], tones: ['sage', 'coral'] },
            ],
            pointers: [
              { at: [0, 1], tag: 'p=2' },
              { at: [1, 1], tag: 'q=∅!' },
            ],
          },
          failMsg: '左半含中心 2 且未断尾，按 p 判空立刻撞 None！',
          wrong: {
            tag: 'L21 按左链判空（曾踩 WA/TLE）',
            lines: [
              'while p:  # 左半长 2、右半长 1!',
              '    if p.val != q.val: ok = False',
            ],
          },
          right: {
            tag: 'L21 按较短右链 q 收尾 + 复原',
            lines: [
              'while q:  # 奇数自动跳过中心 2',
              '    if p.val != q.val: ok = False',
              'slow.next = reverse(second)',
            ],
            note: '交卷前删净调试 print 防 TLE，中途 break 也须复原',
          },
        },
        narration: [
          '拿奇数链 1、2、1 压测第 21 行：前半段多出正中 2 且左尾没断开，若按 p 判空，q 走空后再读 q.val 立刻报错。',
          '务必只用较短右链 q 判空收尾，交卷删净调试打印并在返回前复原后半段。',
        ],
      },
      act5: {
        badge: '识别信号：链表 O(1) 首尾对称 · 迁移 #143',
        formula: '找前半尾 → reverse(slow.next) → 比对 → 复原',
        verdict: '时间 O(n) · 空间 O(1)',
        narration: [
          '链表 O(1) 判回文记住四连步：快慢停前半尾、翻后半、按 q 比对、最后翻回复原。',
          '时间 O(n)、空间 O(1)，重排链表 143 题直接复用同一骨架。',
        ],
      },
    },
  },

  // =========================================================================
  // #141 环形链表
  // =========================================================================
  {
    id: 141,
    pitfall: '同起点起步必先移动一步再判 fast == slow（你 2025-07-02 曾因先判后移在 [1,2] 无环用例误报 true）；写循环守卫必须先判 fast 非空再访 fast.next 防崩溃。',
    videoOutro: '你在这题踩过两处教科书级坑点：C++ 漏判 fast 非空触发空指针崩溃，Python 把判重合写在移动前面导致无环误判。记住先走一步再判重、守卫写全 fast and fast.next。时间 O(n)，空间 O(1)。',
    personal: {
      stats: {
        total: 8,
        accepted: 5,
        failed: 3,
        breakdown: { 'Wrong Answer': 2, 'Runtime Error': 1 },
        langs: ['Python3', 'C++', 'C'],
        lastDate: '2025-07-02',
      },
      hasOwnComment: false,
      intuitionCue: '操场套圈赛跑：兔走两步龟走一步，起步并排不算套圈，必须先迈出第一步再看撞没撞面；防摔跤得先确认兔子和兔子下一步都没踩空。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-07-02',
          runtime: '47 ms',
          memory: '19.5 MB',
          percentile: '击败 98% 时间',
          approach: 'slow 与 fast 同从 head 起步，循环守卫 while fast and fast.next 严防空指针，每轮先推进 fast 两步、slow 一步，随后再判断是否相遇。',
          code: "# Definition for singly-linked list.\n# class ListNode:\n#     def __init__(self, x):\n#         self.val = x\n#         self.next = None\n\nclass Solution:\n    def hasCycle(self, head: Optional[ListNode]) -> bool:\n        slow, fast = head, head\n        while fast and fast.next:\n            fast = fast.next.next\n            slow = slow.next\n            if fast == slow:\n                return True\n        return False",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2025-07-02',
          passed: '15 / 29',
          testcase: '输入: [1,2], pos=-1 | 输出: true | 预期: false',
          whatWentWrong: '把 if fast == slow: return True 写在了指针移动之前；由于初始 slow, fast = head, head 本就重合，任何长度 ≥ 2 的无环链表都会在首轮瞬间误返回 True。',
          howFixed: '调换循环体顺序，先执行 fast = fast.next.next 与 slow = slow.next，再判断 if fast == slow，40 秒后立即 AC 并击败 98%。',
          snippet: 'while fast and fast.next:\n    if fast == slow:\n        return True\n    fast = fast.next.next',
        },
        {
          status: 'Runtime Error',
          date: '2024-09-12',
          passed: '14 / 29',
          testcase: "无环长链表 | Line 14: member access within null pointer of type 'ListNode'",
          whatWentWrong: 'C++ 用 fast = head->next 起步时，while 条件写成 fast != slow && slow && fast->next，漏判 fast != NULL；fast 走两步落空后直接访 fast->next 触发空指针崩溃。',
          howFixed: '统一改用同起点加 while (fast && fast->next) 守卫，短路求值保证先确认 fast 非空再读取 fast->next。',
          snippet: 'while (fast != slow && slow && fast->next) {\n    slow = slow->next;\n    fast = fast->next->next;\n}',
        },
      ],
      comparison: {
        myStyle: '2025 年 Python3 终版仅 7 行，用时 1 分 18 秒即调通，47 ms 击败 98% 时间与 100% 内存，完美告别了早期错位起步的冗余特判。',
        optimalDiff: '与最优解结构、复杂度（O(n) 时间、O(1) 空间）完全一致；仅最优解用 slow is fast 替代 fast == slow，在语义上更显式强调比较对象身份。',
        recommendation: '你最新这版 7 行代码就是标准范本，复习时盯紧两条铁律：同起点必「先移后判」、循环必写「fast and fast.next」，再也不会犯这两类低级错。',
      },
    },
    filmScript: {
      act1: {
        badge: '链表判环 · 进阶 O(1) 空间',
        goal: '目标：O(1) 空间判断 1 → 2 → 3 → 4↩2 是否有环',
        visual: {
          type: 'linked-nodes',
          lanes: [
            { label: '链表', nodes: ['1', '2', '3', '4'], tones: ['sand', 'coral', 'sky', 'sky'] },
          ],
          edges: [
            { from: [0, 3], to: [0, 1], kind: 'cycle', label: '回边 4→2 成环' },
          ],
          pointers: [
            { at: [0, 0], tag: 'head' },
            { at: [0, 1], tag: '入环点' },
          ],
        },
        bottleneck: [
          '顺着 next 一直走遇环会无限打转，永远碰不到 None',
          '用哈希集合记访问过的节点虽直观，却要 O(n) 空间！',
        ],
        brute: {
          title: '哈希集合判重',
          hint: 'if cur in seen: return True',
          cost: '额外消耗 O(n) 空间',
          caption: '不满足 O(1) 空间进阶要求',
        },
        narration: [
          '第 141 题判断单链表里有没有环，比如 4 指回 2 就永远走不到空尾。',
          '用哈希集合记访问过的节点虽能判重，却要 O(n) 额外空间，怎么压到 O(1)？',
        ],
      },
      act2: {
        heading: '核心推导：快二慢一相对速为 1，环内追及必归零',
        visual: {
          type: 'linked-nodes',
          lanes: [
            { label: '追及', nodes: ['1', '2', '3', '4'], tones: ['sand', 'mustard', 'sky', 'sage'] },
          ],
          edges: [
            { from: [0, 3], to: [0, 1], kind: 'cycle', label: '环内距 d → d-1 → 0' },
          ],
          pointers: [
            { at: [0, 1], tag: 'fast +2' },
            { at: [0, 2], tag: 'slow +1' },
            { at: [0, 3], tag: '下步汇合' },
          ],
        },
        sideCard: {
          title: '为何绝不跳过？',
          rows: [
            { text: 'slow 每轮走 +1 格', tone: 'sky' },
            { text: 'fast 每轮走 +2 格', tone: 'coral' },
            { text: '相对速度 = 2 − 1 = 1', tone: 'coral', mono: true },
            { text: '距 d→d−1→…→0 必撞', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '不变量：无环时 fast 先触 None；有环时相对速为 1，追及距逐轮减 1 必然精准重合',
        },
        narration: [
          '派慢指针每次走 1 步、快指针每次走 2 步。无环时快指针必先触空退出。',
          '有环时两者先后入环，因为快二慢一相对速度正好是 1，环内追及距离每轮严格减 1，从 2 缩到 1 再归 0，绝不会跨过去。',
        ],
      },
      act3Intro: '用带环链表 1→2→3→4↩2 走一遍套圈过程，同步看右侧代码。',
      act4: {
        heading: '边界压测：无环双点如何引爆 L4 与 L7 两处坑？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：无环 1→2→∅（应返 False）',
          miniVisual: {
            type: 'linked-nodes',
            lanes: [
              { label: '无环', nodes: ['1', '2', '∅'], tones: ['sky', 'sand', 'coral'] },
            ],
            pointers: [
              { at: [0, 0], tag: '起点重合' },
              { at: [0, 2], tag: 'fast落∅!' },
            ],
          },
          failMsg: '先判重误报 True；漏判 fast 非空访 fast.next 直接 RE！',
          wrong: {
            tag: 'L4 漏守卫 / 先判后移（曾踩 WA/RE）',
            lines: [
              'while fast.next:  # fast 变 None 时崩!',
              '    if slow is fast: return True',
            ],
          },
          right: {
            tag: 'L4-7 判全守卫 + 先移后判',
            lines: [
              'while fast and fast.next:',
              '    slow, fast = slow.next, fast.next.next',
              '    if slow is fast: return True',
            ],
            note: '短路求值防 None.next，且用 is 比对象身份不比 val',
          },
        },
        narration: [
          '拿无环 1、2 压测第 4 行和第 7 行：同起点先判重合会首轮误报有环；漏判 fast 非空，落空后访 fast.next 直接崩溃。',
          '务必写全 while fast and fast.next，每轮严格先移动再判对象同一性。',
        ],
      },
      act5: {
        badge: '识别信号：O(1) 空间判环 · 迁移 #142 #287',
        formula: 'while fast and fast.next: 移步 → slow is fast',
        verdict: '时间 O(n) · 空间 O(1)',
        narration: [
          '看到 O(1) 空间判环，立刻写 Floyd 快二慢一，相对速度为 1 保证有环必撞。',
          '守卫判全 fast 和 fast.next、先移后判，时间 O(n)、空间 O(1)。',
        ],
      },
    },
  },

  // =========================================================================
  // #142 环形链表 II
  // =========================================================================
  {
    id: 142,
    pitfall: '若把二阶段写在循环外，出循环必写全 if not fast or not fast.next（你 2025-07-02 曾漏判 fast.next 导致奇数无环链 RE）；更推荐把二阶段直接塞进 if slow is fast。',
    videoOutro: '你 2025 年曾因退出快慢循环后只判了 fast == None、漏判 fast.next == None，在奇数长无环链表触发空指针报错。更稳的写法是直接把二阶段塞进相遇分支里。时间 O(n)，空间 O(1)。',
    personal: {
      stats: {
        total: 6,
        accepted: 5,
        failed: 1,
        breakdown: { 'Runtime Error': 1 },
        langs: ['Python3', 'C++', 'C'],
        lastDate: '2025-07-02',
      },
      hasOwnComment: false,
      intuitionCue: '首次套圈后方程锁死「表头到入口 = 相遇点再绕回入口」：一阶段一旦 break 出来，判无环必须与 while 条件对称写全 fast 和 fast.next，最好干脆把二阶段直接塞进相遇分支。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-07-02',
          runtime: '45 ms',
          memory: '19.4 MB',
          percentile: '击败 99% 时间',
          approach: '一阶段快慢指针在环内首次相遇后 break；用 fast == None or fast.next == None 过滤无环情况，随后把 slow 放回 head 与 fast 同速单步前进，二次相遇即环入口。',
          code: "# Definition for singly-linked list.\n# class ListNode:\n#     def __init__(self, x):\n#         self.val = x\n#         self.next = None\n\nclass Solution:\n    def detectCycle(self, head: Optional[ListNode]) -> Optional[ListNode]:\n        if head == None or head.next == None:\n            return None\n\n        slow, fast = head, head\n        while fast and fast.next:\n            fast = fast.next.next\n            slow = slow.next\n            if fast == slow:\n                break\n\n        if fast == None or fast.next == None:\n            return None\n\n        slow = head\n        while fast != slow:\n            fast = fast.next\n            slow = slow.next\n        return slow",
        },
      ],
      mistakes: [
        {
          status: 'Runtime Error',
          date: '2025-07-02',
          passed: '14 / 18',
          testcase: "无环长链表 | 预期: no cycle | AttributeError: 'NoneType' object has no attribute 'next' (Line 24)",
          whatWentWrong: 'while fast and fast.next 遇奇数长无环链会因 fast.next == None 退出（fast 非空），而循环外只写了 if fast == None，放行进二阶段后 fast.next 空指针崩溃。',
          howFixed: '把循环后的无环守卫补全为 if fast == None or fast.next == None: return None，与 while 退出条件严格对偶，3 分钟后 AC 击败 99%。',
          snippet: '    if fast == slow:\n        break\n\nif fast == None:\n    return None',
        },
      ],
      comparison: {
        myStyle: '复用 slow 重置回 head 省了一个新指针变量，两阶段分层直观，45 ms 击败 99% 时间与 100% 内存；唯一隐患是 break 后必须手写一遍对偶的判空守卫。',
        optimalDiff: '复杂度同为 O(n) 时间、O(1) 空间；最优解把二阶段直接嵌进 if slow is fast: 内并返回 p，循环自然结束返 None，根除漏判无环风险也省掉开头特判。',
        recommendation: '推荐采纳「相遇分支内嵌二阶段」的结构改造你现有的习惯：少写两处判空守卫，既防奇数无环链漏判，又天然兼容空链与单节点！',
      },
    },
    filmScript: {
      act1: {
        badge: '找环入口 · 进阶 O(1) 空间',
        goal: '目标：O(1) 空间精准定位入环第一点（节点 2）',
        visual: {
          type: 'linked-nodes',
          lanes: [
            { label: '带环链', nodes: ['1', '2', '3', '4'], tones: ['sand', 'sage', 'sky', 'coral'] },
          ],
          edges: [
            { from: [0, 3], to: [0, 1], kind: 'cycle', label: '回边 4→2' },
          ],
          pointers: [
            { at: [0, 1], tag: '入口=2?' },
            { at: [0, 3], tag: '首次相遇4' },
          ],
        },
        bottleneck: [
          '141 题快慢首次相遇落在 4，并不是真正的入环口 2',
          '哈希集合找首个重复节点虽零推导，却占 O(n) 空间！',
        ],
        brute: {
          title: '哈希集合找首重',
          hint: 'if cur in seen: return cur',
          cost: '额外消耗 O(n) 空间',
          caption: '不满足 O(1) 空间进阶要求',
        },
        narration: [
          '第 142 题不仅要判环，还要找出入环口 2。快慢指针首次相遇落在 4，并不是入口。',
          '哈希集合找首重又要 O(n) 空间，怎么只靠指针算出入口位置？',
        ],
      },
      act2: {
        heading: '核心推导：路程方程定出 a = c + (k−1)L，同速必撞入口',
        visual: {
          type: 'linked-nodes',
          lanes: [
            { label: '表头', nodes: ['1', '2', '3', '4'], tones: ['sky', 'sage', 'sand', 'coral'] },
          ],
          edges: [
            { from: [0, 1], to: [0, 3], kind: 'rewire', label: '入环弧 b=2' },
            { from: [0, 3], to: [0, 1], kind: 'cycle', label: '余弧 c=1' },
          ],
          pointers: [
            { at: [0, 0], tag: 'p(+1)' },
            { at: [0, 1], tag: '入口 2' },
            { at: [0, 3], tag: 'slow(+1)' },
          ],
          brace: { from: [0, 0], to: [0, 1], label: '直道 a=1' },
        },
        sideCard: {
          title: '首次相遇路程方程',
          rows: [
            { text: '慢 = a+b · 快 = 2(a+b)' },
            { text: '快−慢 = a+b = kL', mono: true },
            { text: 'a = c + (k−1)L', tone: 'coral', mono: true },
            { text: 'p 与 slow 同速必汇入口', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '不变量：a = c + (k−1)(b+c)，从表头派 p 与 slow 同速单步齐走，必在入口重合',
        },
        narration: [
          '设入环直道长 a、环内相遇弧 b、余弧 c、环长 L。快指针比慢指针多绕 k 圈，得出 a 加 b 等于 k 乘 L。',
          '两边消去 b，立刻得到 a 等于余弧 c 加 k 减 1 圈！从表头派 p 与 slow 同速每次走 1 步，必在入口 2 撞面。',
        ],
      },
      act3Intro: '沿用 1→2→3→4↩2，对照代码看两阶段如何锁出入口 2。',
      act4: {
        heading: '边界压测：break 后漏判 fast.next 为何会崩？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：奇数无环 1→2→3→∅（应返 None）',
          miniVisual: {
            type: 'linked-nodes',
            lanes: [
              { label: '无环', nodes: ['1', '2', '3', '∅'], tones: ['sand', 'sand', 'coral', 'mustard'] },
            ],
            pointers: [
              { at: [0, 1], tag: 'slow' },
              { at: [0, 2], tag: 'fast未空!' },
            ],
          },
          failMsg: 'fast 停尾节点 3 而非 None，漏判 fast.next 误入二阶段 RE！',
          wrong: {
            tag: 'break 后漏判 fast.next（曾踩 RE）',
            lines: [
              'if slow is fast: break',
              'if fast is None: return None  # 漏 fast.next!',
            ],
          },
          right: {
            tag: 'L7-13 二阶段直接内嵌相遇分支',
            lines: [
              'if slow is fast:',
              '    p = head',
              '    while p is not slow: p, slow = p.next, slow.next',
            ],
            note: '自然出循环返 None 零漏判，先判后移兼容全链成环(a=0)',
          },
        },
        narration: [
          '拿奇数无环链 1、2、3 压测：fast 停在尾节点 3 退出循环时并不为空，若 break 后只判 fast 为空就会误入二阶段崩掉。',
          '直接把二阶段嵌进 if slow is fast 内，无环自然返空，先判后移还兼容全链成环。',
        ],
      },
      act5: {
        badge: '识别信号：O(1) 找环入口 · 迁移 #287',
        formula: 'a = c + (k−1)L  ⇒  p=head 与 slow 同速走',
        verdict: '时间 O(n) · 空间 O(1)',
        narration: [
          '背牢等式 a 等于 c 加整圈，相遇分支内嵌二阶段同速单步，既省判空又稳撞入口。',
          '时间 O(n)、空间 O(1)，数组找重复数 287 题直接套用。',
        ],
      },
    },
  },

  // =========================================================================
  // #21 合并两个有序链表
  // =========================================================================
  {
    id: 21,
    pitfall: '递归合并每次只能推进较小表头的一条链，切忌像 2024-03-05 那样同时递归 list1->next 与 list2->next 把两头硬绑成一对（[5] 与 [1,2,4] 会错拼成 [1,5,2,4]）；哨兵迭代更稳。',
    videoOutro: '你早期写递归时曾同时推进两条链的 next，把较大的头节点硬插到对方前面导致解答错误；后来改用哨兵节点迭代归并，C++ 零毫秒击败 100%。时间 O(m + n)，空间 O(1)。',
    personal: {
      stats: {
        total: 6,
        accepted: 5,
        failed: 1,
        breakdown: { 'Wrong Answer': 1 },
        langs: ['C++'],
        lastDate: '2024-09-16',
      },
      hasOwnComment: false,
      intuitionCue: '拉链归并每次只能吃掉更小的那一个表头：大的那个头节点必须留在原地，继续和对方后面的节点比大小，绝不能把两链首节点硬捆成一对。',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-16',
          runtime: '0 ms',
          memory: '19.3 MB',
          percentile: '击败 100% 时间',
          approach: '建哨兵节点 sent 与尾指针 curr，循环比较 p 与 q 节点值，将较小者挂到 curr->next 并推进对应指针；一链耗尽后 O(1) 整段挂接另一条余链，返回 sent->next。',
          code: "/**\n * Definition for singly-linked list.\n * struct ListNode {\n *     int val;\n *     ListNode *next;\n *     ListNode() : val(0), next(nullptr) {}\n *     ListNode(int x) : val(x), next(nullptr) {}\n *     ListNode(int x, ListNode *next) : val(x), next(next) {}\n * };\n */\nclass Solution {\npublic:\n    ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {\n        ListNode* sent = new ListNode(), *curr = sent;\n        ListNode *p = list1, *q = list2;\n        while (p && q) {\n            if (p->val < q->val) curr->next = p, curr = curr->next, p = p->next;\n            else curr = curr->next = q, q = q->next;\n        }\n        if (p) curr->next = p;\n        if (q) curr->next = q;\n        \n        return sent->next;\n    }\n};",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2024-03-05',
          passed: '45 / 208',
          testcase: '输入: [5], [1,2,4] | 输出: [1,5,2,4] | 预期: [1,2,4,5]',
          whatWentWrong: '首次尝试递归合并时，直接调用 mergeTwoLists(list1->next, list2->next) 同时消耗了两个表头，并把较大的头节点强行紧接在较小头节点之后；当 [5] 遇上 [1,2,4] 时，5 被错误插到 2、4 前面。',
          howFixed: '递归应只前进较小者（list2->next = mergeTwoLists(list1, list2->next)）；随后你彻底切换为哨兵节点 sent 迭代归并，零栈开销且 0 ms 满分通过。',
          snippet: 'ListNode* tep = mergeTwoLists(list1->next, list2->next);\nif (list1->val < list2->val) {\n    list1->next = list2;\n    list2->next = tep;',
        },
      ],
      comparison: {
        myStyle: '你偏爱简洁的 C++ 逗号表达式与哨兵命名 sent（0 ms 击败 100%），else 分支的 curr = curr->next = q 写得非常利落，循环外整段挂余链同样精准。',
        optimalDiff: '算法与复杂度（O(m + n) 时间、O(1) 空间）和 Python 最优解完全对等；细节上 C++ 可把哨兵改为栈对象 ListNode sent; 避免堆内存泄漏，且用 <= 保持归并稳定性。',
        recommendation: '你的哨兵迭代模板已经是归并链表（包括后续 #23 合并 K 个链表与 #148 链表排序）的最佳地基，面试用栈上哨兵 + 清晰换行即可满分。',
      },
    },
    filmScript: {
      act1: {
        badge: '双有序链归并 · 要求 O(1) 空间',
        goal: '目标：复用原节点把 1→3 与 2→4 合成升序链',
        visual: {
          type: 'linked-nodes',
          lanes: [
            { label: 'list1', nodes: ['1', '3', '∅'], tones: ['sky', 'sky', 'sand'] },
            { label: 'list2', nodes: ['2', '4', '∅'], tones: ['mustard', 'mustard', 'sand'] },
          ],
          pointers: [
            { at: [0, 0], tag: '头=1' },
            { at: [1, 0], tag: '头=2' },
          ],
        },
        bottleneck: [
          '无哨兵时首个最小表头不定，空链与首节点分支极易写乱',
          '把节点全收进数组重排序会丢弃原有序性且浪费空间！',
        ],
        brute: {
          title: '转数组整体排序',
          hint: 'sorted(vals1 + vals2)',
          cost: 'O((m+n)log(m+n))',
          caption: '浪费原链有序性 + 额外空间',
        },
        narration: [
          '第 21 题合并 1、3 和 2、4 两条有序链表。收进数组重排序既浪费原有序性，又多花空间。',
          '直接原地改指针时，首节点归属和空链边界又很啰嗦，怎么像拉拉链一样一次拼好？',
        ],
      },
      act2: {
        heading: '核心推导：哨兵 dummy 统一尾插，择小拉链 + 余链直挂',
        visual: {
          type: 'linked-nodes',
          lanes: [
            { label: '归并', nodes: ['哨', '1', '2', '3'], tones: ['mustard', 'sky', 'sage', 'sky'] },
            { label: '余链', nodes: ['4', '∅'], offset: 4, tones: ['coral', 'sand'] },
          ],
          edges: [
            { from: [0, 3], to: [1, 0], kind: 'rewire' },
          ],
          pointers: [
            { at: [0, 0], tag: 'dummy' },
            { at: [0, 3], tag: 'tail' },
            { at: [1, 0], tag: 'list2(直挂)' },
          ],
        },
        sideCard: {
          title: '拉链归并三要点',
          rows: [
            { text: 'dummy 免空表头特判' },
            { text: '每轮择较小表头接尾', tone: 'sky' },
            { text: '只推进被选中的那条链', tone: 'coral' },
            { text: '一链空则 O(1) 直挂余链', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '不变量：dummy..tail 恒升序且 ≤ 两链剩余所有节点，一链耗尽直挂 list1 or list2',
        },
        narration: [
          '在开头放虚拟哨兵 dummy 和尾指针 tail，首个节点和后续节点就走完全相同的尾插逻辑。',
          '每轮比较两链当前表头，较小者必是全局最小，挂到 tail.next 并只推进那条链。',
          '这里先比 1 和 2，接上 1；再比 3 和 2，接上 2。任一链见底后，另一条有序余链一步直挂。',
        ],
      },
      act3Intro: '用 1 → 3 和 2 → 4 完整走一遍拉链归并，对照右侧代码。',
      act4: {
        heading: '边界压测：为什么每轮只能推进较小的一条链？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：[5] 与 [1→2→4]（应得 1→2→4→5）',
          miniVisual: {
            type: 'linked-nodes',
            lanes: [
              { label: 'list1', nodes: ['5'], tones: ['coral'] },
              { label: 'list2', nodes: ['1', '2', '4'], tones: ['sage', 'sky', 'sky'] },
            ],
            pointers: [
              { at: [0, 0], tag: '较大留原地!' },
              { at: [1, 0], tag: '只吃 1' },
            ],
          },
          failMsg: '同时吃掉两头会把 5 错插在 2 前面，得到 [1,5,2,4]！',
          wrong: {
            tag: 'L5-11 同时推进两链（曾踩 WA）',
            lines: [
              'tail.next, list2 = list2, list2.next',
              'tail.next.next = list1  # 把 5 硬捆上!',
              'tail, list1 = list1, list1.next',
            ],
          },
          right: {
            tag: 'L5-12 每轮只吃较小表头 + 直挂余链',
            lines: [
              'if list1.val <= list2.val:',
              '    tail.next, list1 = list1, list1.next',
              'tail.next = list1 or list2',
            ],
            note: '一链空后勿忘 L12 挂余链，最终返回 dummy.next',
          },
        },
        narration: [
          '拿 [5] 和 [1, 2, 4] 压测归并逻辑：如果一轮把两个头同时吃掉硬捆在一起，5 会被错插到 2 前面。',
          '每轮只能推进较小表头、大的留在原地继续比，出循环别忘第 12 行把剩余链整段挂尾。',
        ],
      },
      act5: {
        badge: '识别信号：有序链表归并 · 迁移 #23 #148',
        formula: '择小接 tail.next → 终局 tail.next = l1 or l2',
        verdict: '时间 O(m+n) · 空间 O(1)',
        narration: [
          '看到合并有序链表，直接请出哨兵 dummy，每轮只吃较小头，末段一行直挂余链。',
          '时间 O(m + n)、空间 O(1)，合并 K 链与链表归并排序全靠这个地基。',
        ],
      },
    },
  },

  // =========================================================================
  // #2 两数相加
  // =========================================================================
  {
    id: 2,
    pitfall: '切忌拆三段循环处理进位：你早期 C++ 曾漏把旧 carry 算入取模导致输出 10，早期 C 曾先覆写 c 再算当前位导致丢进位；用单循环先算 tsum = a + b + carry 最防错。',
    videoOutro: '你在这题踩过两次非常典型的进位坑：C 语言先改 c 再算当前位把进位吃掉了，C++ 拆三段循环又忘了把旧进位放进取模。后来你统一单循环先求 tsum，Python 零毫秒满分。时间 O(max(m,n))，空间 O(1)。',
    personal: {
      stats: {
        total: 8,
        accepted: 5,
        failed: 3,
        breakdown: { 'Wrong Answer': 3 },
        langs: ['Python3', 'C++', 'C'],
        lastDate: '2025-07-03',
      },
      hasOwnComment: false,
      intuitionCue: '别把余链拆成三段循环各自算进位：把短链缺位当成补零，每轮先把总和 tsum = a + b + carry 算定，再一次性拆出个位余数与新进位。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-07-03',
          runtime: '0 ms',
          memory: '17.5 MB',
          percentile: '击败 100% 时间',
          approach: '用哨兵 sent 和尾指针 pt 在单循环 while l1 or l2 内统一对空链补 0，先求 tsum = a + b + carry 再分别更新 carry 与新节点，循环结束后若 carry 非零再补尾节点。',
          code: "# Definition for singly-linked list.\n# class ListNode:\n#     def __init__(self, val=0, next=None):\n#         self.val = val\n#         self.next = next\nclass Solution:\n    def addTwoNumbers(self, l1: Optional[ListNode], l2: Optional[ListNode]) -> Optional[ListNode]:\n        sent = ListNode()\n        pt = sent\n        carry = 0\n\n        while l1 or l2:\n            a, b = l1.val if l1 else 0, l2.val if l2 else 0\n\n            tsum = a + b + carry\n            carry = tsum // 10\n\n            pt.next = ListNode(tsum % 10)\n            pt = pt.next\n\n            l1, l2 = l1.next if l1 else None, l2.next if l2 else None\n        \n        if carry:\n            pt.next = ListNode(carry)\n\n        return sent.next",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2024-08-03',
          passed: '917 / 1569',
          testcase: '输入: [9,9,9,9,9,9,9], [9,9,9,9] | 输出: [8,9,9,9,10,9,9] | 预期: [8,9,9,9,0,0,0,1]',
          whatWentWrong: '拆成三段 while 后犯了三连进位错：主循环先算 v = (a+b)%10 再塞入 v+carry（可能得 10）且 carry 没算旧进位；余链循环直接写入 v+carry 后把 carry 清零，还漏了最高位进位节点。',
          howFixed: '合并为单一 while l1 or l2 循环对空位补 0，每轮统一先求 tsum = a + b + carry 再取商和余，并在循环末补 if carry 节点。',
          snippet: 'int a = help1->val, b = help2->val, v = (a+b)%10;\n\nListNode *tep = new ListNode(v+carry);\nhelp3->next = tep;',
        },
        {
          status: 'Wrong Answer',
          date: '2022-10-18',
          passed: '1154 / 1568',
          testcase: '输出: [0,0,1]（余链进位传播循环先覆写了 c 导致后续位丢失进位）',
          whatWentWrong: '余链传播进位时先执行 c = (lastNode->val + c) / 10 覆写了旧进位 c，紧接着下一行又用已被改写的新 c 去算 lastNode->val = (lastNode->val + c) % 10，导致不触发二次进位时旧进位凭空蒸发。',
          howFixed: '必须先用临时变量 tsum 保存本位总和再分别算新值与新进位；后续单循环版本彻底告别了原地修改余链的易错写法。',
          snippet: 'while (c!= 0 && lastNode->next != NULL) {\n    lastNode = lastNode->next;\n    c = (lastNode->val + c) / 10;\n    lastNode->val = (lastNode->val + c) % 10;\n}',
        },
      ],
      comparison: {
        myStyle: '2025-07-03 两分钟重写出的 Python3 终版清爽无比（0 ms 击败 100%）：短链三元补 0 + tsum 暂存总和 + 尾端 if carry，彻底根除了早期拆三段循环的所有进位事故。',
        optimalDiff: '复杂度同为 O(max(m, n)) 时间、O(1) 空间；最优解用 while l1 or l2 or carry 配 divmod(total, 10)，连末尾 if carry 也能并入同一循环。',
        recommendation: '你的 tsum 单循环骨架已经极易默写且零 bug，只需多记住 while l1 or l2 or carry 这个进阶写法，以后碰到类似大数加法能再省一个尾端分支。',
      },
    },
    filmScript: {
      act1: {
        badge: '高精度链表加法 · 链长 ≤ 100',
        goal: '目标：逆序链 2→4→3(342) + 5→6→4(465) 求和',
        visual: {
          type: 'linked-nodes',
          lanes: [
            { label: 'l1', nodes: ['2', '4', '3'], tones: ['sky', 'sky', 'sky'] },
            { label: 'l2', nodes: ['5', '6', '4'], tones: ['mustard', 'mustard', 'mustard'] },
          ],
          pointers: [
            { at: [0, 0], tag: '个位在表头!' },
            { at: [1, 2], tag: '百位在表尾' },
          ],
        },
        bottleneck: [
          '数字最长 100 位，先转普通整型相加在 C++/Java 直接溢出',
          '两链不等长且会连环进位，拆多段循环极易漏算进位！',
        ],
        brute: {
          title: '拼回整数相加再拆',
          hint: 'int(l1) + int(l2)  # 100位!',
          cost: '64 位整型直接溢出',
          caption: '必须按位流式相加',
        },
        narration: [
          '第 2 题两数相加把 342 和 465 倒着存在链表里。数字最长 100 位，先拼成普通整数在 C++ 里会直接溢出。',
          '两链还可能不等长并触发连环进位，硬拆三段循环处理余链又极易算错进位。',
        ],
      },
      act2: {
        heading: '核心推导：低位在头天然对齐竖式，进位向右流式传递',
        visual: {
          type: 'linked-nodes',
          lanes: [
            { label: '本位和', nodes: ['2+5', '4+6', '7+1'], tones: ['sand', 'coral', 'sky'] },
            { label: '结果链', nodes: ['7', '0', '8'], tones: ['sage', 'coral', 'sage'] },
          ],
          edges: [
            { from: [0, 1], to: [0, 2], kind: 'rewire', label: 'carry = 1' },
          ],
          pointers: [
            { at: [1, 0], tag: '余7' },
            { at: [1, 1], tag: '留0进1' },
            { at: [1, 2], tag: '吃1→8' },
          ],
        },
        sideCard: {
          title: '单循环统一公式',
          rows: [
            { text: '短链走空自动按 0 算' },
            { text: 'total = a + b + carry', mono: true },
            { text: 'c, d = divmod(total,10)', tone: 'coral', mono: true },
            { text: 'or carry 兜住最高位', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '不变量：while l1 or l2 or carry 一行守卫统一兜住两链对齐、短链补零与末位进位',
        },
        narration: [
          '其实个位就在表头，顺着竖式从低位往高位推进，每轮先算清本位总和 total 再拆商余。比如第二位 4 加 6 等于 10，写 0 进 1。',
          '短链提前走空就自然补 0，更妙的是把 carry 也塞进 while 条件，连最高位的额外进位都能在同一个循环里收尾。',
        ],
      },
      act3Intro: '用 342 加 465 完整走一遍竖式建链，同步看右侧代码。',
      act4: {
        heading: '边界压测：为什么 L5 漏掉 or carry 会丢最高位？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：[9] + [1]（应得 0→1，即 10）',
          miniVisual: {
            type: 'linked-nodes',
            lanes: [
              { label: '输入', nodes: ['9', '∅'], tones: ['sky', 'sand'] },
              { label: '结果', nodes: ['0', '1?'], tones: ['sage', 'coral'] },
            ],
            pointers: [
              { at: [0, 0], tag: '9+1=10' },
              { at: [1, 1], tag: '漏掉 carry=1!' },
            ],
          },
          failMsg: '两链走空循环提前停，最高位进位 1 直接蒸发！',
          wrong: {
            tag: 'L5 漏守 or carry（曾踩 WA）',
            lines: [
              'while l1 or l2:  # 走完 9 和 1 就退出!',
              '    # 末轮拆出 carry=1，再没机会落地!',
            ],
          },
          right: {
            tag: 'L5,L13 三条件合一 + 一次拆商余',
            lines: [
              'while l1 or l2 or carry:',
              '    carry, digit = divmod(total, 10)',
              '    tail.next = ListNode(digit)',
            ],
            note: 'or carry 自动补末位 1；先算定 total 再拆商余零串味',
          },
        },
        narration: [
          '拿反例 9 加 1 压测第 5 行：两链走空后 carry 仍为 1，漏写 or carry 会丢最高位；若不先存 total 就覆写 carry，取模还会串位。',
          '牢记三条件合一守卫，每轮先算定 total 再用 divmod 一次拆出商和余。',
        ],
      },
      act5: {
        badge: '识别信号：逆序链表大数加法 · 迁移 #445',
        formula: 'while l1 or l2 or carry: divmod(total, 10)',
        verdict: '时间 O(max(m,n)) · 空间 O(1)',
        narration: [
          '逆序链表相加记住三条件合一：短链补 0、先求 total 拆商余、or carry 兜最高位。',
          '时间 O(max(m, n))、空间 O(1)，正序相加 445 题可反转或双栈迁移。',
        ],
      },
    },
  },

  // =========================================================================
  // #19 删除链表的倒数第 N 个结点
  // =========================================================================
  {
    id: 19,
    pitfall: '表头前务必挂哨兵 sent 统一删头（2024-03-06 无哨兵曾把 if (!p1) 误返 nullptr，删 [1,2] 表头错返 []）；快先走 n 步配 while fast.next 才稳停前驱。',
    videoOutro: '你早期没加哨兵时，删除原表头分支误返回了空指针导致解答错误；2025 年你在注释里亲手写下「添加哨兵」，一举重构出与最优解逐行等价的 0 毫秒代码。时间 O(n)，空间 O(1)。',
    personal: {
      stats: {
        total: 9,
        accepted: 8,
        failed: 1,
        breakdown: { 'Wrong Answer': 1 },
        langs: ['Python3', 'C++', 'C'],
        lastDate: '2025-07-05',
      },
      hasOwnComment: true,
      intuitionCue: '「添加哨兵」——从先手写「特殊处理删除第一个的情况」进化到表头前挂 sent，让原表头也有前驱，快先走 n 步配 while fast.next 一次通吃所有删点场景。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-07-05',
          runtime: '0 ms',
          memory: '17.7 MB',
          percentile: '击败 100% 时间',
          approach: '用一行连等 slow = fast = sent = ListNode(next = head) 挂好哨兵，fast 先走 n 步拉开定长尺距，再同步推进至 fast.next 为空，slow 恰停前驱直接跳过并返 sent.next。',
          code: "# Definition for singly-linked list.\n# class ListNode:\n#     def __init__(self, val=0, next=None):\n#         self.val = val\n#         self.next = next\nclass Solution:\n    def removeNthFromEnd(self, head: Optional[ListNode], n: int) -> Optional[ListNode]:\n        slow = fast = sent = ListNode(next = head)\n        for _ in range(n):\n            fast = fast.next\n        while fast.next:\n            slow = slow.next\n            fast = fast.next\n        slow.next = slow.next.next\n        return sent.next",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2024-03-06',
          passed: '187 / 208',
          testcase: '输入: [1,2], n=2 | 输出: [] | 预期: [2]',
          whatWentWrong: '无哨兵写法中，当 n 等于链表总长（即删除原表头）时 p1 先走 n 步恰落到 nullptr；你虽捕获了 if (!p1)，却误写成了 return nullptr 而非 return head->next，把 [1,2] 删成空链 []。',
          howFixed: '先修正为返回 head->next；到 2025-07-05 更进一步在 2 分钟内主动重构并备注「添加哨兵」，让删表头彻底融入统一逻辑且零分支特判。',
          snippet: 'for (int i = 0; i < n; i ++ ) p1 = p1->next;\nif (!p1) return nullptr;\nwhile (p1->next != nullptr) p1 = p1->next, p2 = p2->next;',
        },
      ],
      comparison: {
        myStyle: '从「无哨兵误返空」到「手写删头特判」再到主动二次提交「添加哨兵」，演进路径堪称教科书；2025 终版一行连等初始化，0 ms 击败 100%。',
        optimalDiff: '与简洁最优解几乎逐字完全一致（仅变量名 sent 对应 dummy），复杂度严格达到最优一趟扫描 O(n) 时间与 O(1) 空间。',
        recommendation: '你这套 8 行代码已经无可挑剔，直接当成标准模板复用；唯一额外加分项是面试被问「若不保证 n 合法怎么办」时，在 for 循环里加一句 if not fast 守卫。',
      },
    },
    filmScript: {
      act1: {
        badge: '一趟删倒数节点 · O(1) 空间',
        goal: '目标：只扫一趟删掉 1→2→3→4→5 的倒数第 2 个节点 4',
        visual: {
          type: 'linked-nodes',
          lanes: [
            { label: '链表', nodes: ['1', '2', '3', '4', '5'], tones: ['sand', 'sand', 'sky', 'coral', 'sand'] },
          ],
          pointers: [
            { at: [0, 2], tag: '需停前驱3' },
            { at: [0, 3], tag: '待删 4' },
          ],
          brace: { from: [0, 3], to: [0, 4], label: '倒数第 n = 2 个' },
        },
        bottleneck: [
          '单链表只知头不知总长 L，删节点 4 必须先停在前驱 3',
          '先扫一遍算长度再走第二遍，达不到一趟扫描的进阶要求！',
        ],
        brute: {
          title: '两次扫描 / 辅助栈',
          hint: 'L = len(list); walk L - n',
          cost: '两趟遍历 或 O(L) 栈',
          caption: '删表头还易漏特判',
        },
        narration: [
          '第 19 题要只扫一趟删掉 1 到 5 的倒数第 2 个节点 4。单链表不知总长，想删 4 又必须停在它的前驱 3。',
          '先扫一遍测长度再走第二遍不够干脆，用栈又要占 O(L) 空间，怎么一趟就精准停在前驱？',
        ],
      },
      act2: {
        heading: '核心推导：哨兵 + 定长尺距 n，快触尾则慢停前驱',
        visual: {
          type: 'linked-nodes',
          lanes: [
            { label: '尺子', nodes: ['哨', '1', '2', '3', '4', '5'], tones: ['mustard', 'sand', 'sand', 'sage', 'coral', 'sky'] },
          ],
          edges: [
            { from: [0, 3], to: [0, 4], kind: 'cut' },
            { from: [0, 3], to: [0, 5], kind: 'rewire' },
          ],
          pointers: [
            { at: [0, 0], tag: 'dummy' },
            { at: [0, 3], tag: 'slow(前驱)' },
            { at: [0, 5], tag: 'fast(尾)' },
          ],
          brace: { from: [0, 3], to: [0, 5], label: '固定尺距 = n = 2' },
        },
        sideCard: {
          title: '定距尺子防错位',
          rows: [
            { text: 'dummy 编号 0，原链 1..L' },
            { text: 'fast 先走 n 步拉尺距', tone: 'sky' },
            { text: '停 fast.next=∅ 即 L', tone: 'coral' },
            { text: 'slow 恰停 L−n 前驱', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '不变量：fast 恒领先 slow 恰 n 条边，fast 停尾节点时 slow 必停待删前驱',
        },
        narration: [
          '表头前先挂哨兵 dummy，让删表头也存在前驱。再让 fast 先走 n 步，拉出一把长度恒为 n 条边的双指针尺子。',
          '随后快慢同步滑向链尾，当 fast 停在尾节点 5、fast.next 为空时，slow 恰好停在倒数第 2 个节点的前驱 3 上，直接跳过 4。',
        ],
      },
      act3Intro: '用 1 到 5 删倒数第 2 个节点演示定长尺滑动，同步看代码。',
      act4: {
        heading: '边界压测：删除表头 n = L 为什么必须挂哨兵？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：[1→2], n = 2 删表头（应返 [2]）',
          miniVisual: {
            type: 'linked-nodes',
            lanes: [
              { label: '加哨兵', nodes: ['哨', '1', '2', '∅'], tones: ['sage', 'coral', 'sky', 'sand'] },
            ],
            edges: [
              { from: [0, 0], to: [0, 1], kind: 'cut' },
              { from: [0, 0], to: [0, 2], kind: 'rewire' },
            ],
            pointers: [
              { at: [0, 0], tag: 'slow' },
              { at: [0, 2], tag: 'fast' },
            ],
          },
          failMsg: '无哨兵 fast 走 2 步变空，特判误返 None 把 [1,2] 删成 []！',
          wrong: {
            tag: 'L3 省哨兵误判删头（曾踩 WA）',
            lines: [
              'slow = fast = head  # 删表头无前驱!',
              'if not fast: return None  # 应返 head.next',
            ],
          },
          right: {
            tag: 'L3-4,L10-11 挂哨兵零特判',
            lines: [
              'dummy = ListNode(0, head)',
              'slow = fast = dummy  # 表头也有前驱',
              'return dummy.next',
            ],
            note: '先走 n 步配 while fast.next，先走 n+1 步才配 while fast',
          },
        },
        narration: [
          '拿反例 1、2 删倒数第 2 个即删表头压测：不挂哨兵时 fast 走两步就变空，手写特判极易误返空链把 2 也弄丢。',
          '挂上 dummy 后 slow 稳停哨兵，删表头与删中间完全同一套代码，记住先走 n 步必配 while fast.next。',
        ],
      },
      act5: {
        badge: '识别信号：一趟删倒数第 K 点 · 迁移 #2095',
        formula: 'fast 先走 n 步 → while fast.next → slow 跳过',
        verdict: '时间 O(L) · 空间 O(1)',
        narration: [
          '单链表删除必找前驱：挂哨兵兜底删表头，fast 先走 n 步配 while fast.next 绝不错位。',
          '链长记作 L，一趟扫描时间 O(L)、空间 O(1)。',
        ],
      },
    },
  },

  // =========================================================================
  // #24 两两交换链表中的节点
  // =========================================================================
  {
    id: 24,
    pitfall: '表头前挂哨兵 sent 并用 while pre.next and pre.next.next 守卫成对节点，切忌像早期 C 那样把单节点误写成 return NULL 导致 [1] 错返空链 []；重接时先保远端防断链。',
    videoOutro: '你 2022 年用 C 语言曾把单节点边界误写成返回 NULL，和两天后反转链表的坑如出一辙；2025 年你加上哨兵 sent 用 left、right 三步重接，0 毫秒满分且彻底免特判。时间 O(n)，空间 O(1)。',
    personal: {
      stats: {
        total: 5,
        accepted: 4,
        failed: 1,
        breakdown: { 'Wrong Answer': 1 },
        langs: ['Python3', 'C++', 'C'],
        lastDate: '2025-07-05',
      },
      hasOwnComment: false,
      intuitionCue: '表头前先挂哨兵 sent 当「上一对的尾巴」：只要后面凑够 left、right 两个节点就原地三步重接，再把 pre 移到新尾巴 left，空链和单节点全都不必特判。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-07-05',
          runtime: '0 ms',
          memory: '17.7 MB',
          percentile: '击败 100% 时间',
          approach: '挂哨兵 pre = sent = ListNode(next=head)，每轮锁定成对节点 left、right 后依次重接 pre.next = right、left.next = right.next、right.next = left，并推进 pre = left。',
          code: "# Definition for singly-linked list.\n# class ListNode:\n#     def __init__(self, val=0, next=None):\n#         self.val = val\n#         self.next = next\nclass Solution:\n    def swapPairs(self, head: Optional[ListNode]) -> Optional[ListNode]:\n        pre = sent = ListNode(next=head)\n        \n        while pre and pre.next and pre.next.next:\n            left, right = pre.next, pre.next.next\n            pre.next = right\n            left.next = right.next\n            right.next = left\n            pre = left\n\n        return sent.next",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2022-10-18',
          passed: '53 / 55',
          testcase: '输出: []（单节点链表误触发 if (head->next == NULL) return NULL）',
          whatWentWrong: '无哨兵 C 写法在入口将单节点特判误写成 if (head->next == NULL) return NULL，导致单节点链 [1] 输出 []（与两天后 #206 如出一辙）；同时无哨兵还被迫写了易错的下一对前瞻拼接。',
          howFixed: '先将单节点改回 return head；在 2025-07-05 Python3 中彻底引入哨兵 sent 与前驱 pre，一举免去单节点特判与前瞻分支，0 ms 满分通过。',
          snippet: 'if (head == NULL) return NULL;\nif (head->next == NULL) return NULL;\nstruct ListNode *res = head->next;',
        },
      ],
      comparison: {
        myStyle: '2025 年用 left, right 命名成对节点可读性极高（0 ms 击败 100%），先同时抓稳 left 与 right 再三步重接，逻辑顺序干净利落、零断链风险。',
        optimalDiff: '与最优解完全同构（O(n) 时间、O(1) 空间）；唯一微小差异是 while 里 pre 恒非空（初始为 sent、每轮设为非空 left），pre and 可省略，更显紧凑。',
        recommendation: '你这套哨兵 + left/right 三步重接骨架已达最优标准，复习直接记自己这版即可；注意它就是 #25 K 个一组翻转链表在 k=2 时的特例。',
      },
    },
    filmScript: {
      act1: {
        badge: '逐对重接指针 · 要求 O(1) 空间',
        goal: '目标：真改指针将 1→2→3→4→5 翻为 2→1→4→3→5',
        visual: {
          type: 'linked-nodes',
          lanes: [
            { label: '原链', nodes: ['1', '2', '3', '4', '5'], tones: ['sky', 'sky', 'mustard', 'mustard', 'sand'] },
          ],
          pointers: [
            { at: [0, 0], tag: '首对换头' },
            { at: [0, 4], tag: '落单保留' },
          ],
          brace: { from: [0, 0], to: [0, 1], label: '成对互换' },
        },
        bottleneck: [
          '题目严禁只换节点 val，必须实际重接指针连接',
          '无哨兵时首对要改表头，且上一对新尾要跨对前瞻拼接！',
        ],
        brute: {
          title: '无哨兵前瞻 / 递归',
          hint: 'head.next = swap(nxt.next)',
          cost: '递归 O(n) 栈 / 易断链',
          caption: '边界繁琐 · 空间可压 O(1)',
        },
        narration: [
          '第 24 题要两两真改指针交换相邻节点，落单末节点 5 原样保留。',
          '递归会多占 O(n) 栈空间；无哨兵迭代又要特判表头和跨对前瞻，极易写断链。',
        ],
      },
      act2: {
        heading: '核心推导：哨兵站上一对尾巴，三步重接后 prev = a',
        visual: {
          type: 'linked-nodes',
          lanes: [
            { label: '重接', nodes: ['哨', '1', '2', '3', '4'], tones: ['mustard', 'sky', 'coral', 'sage', 'sand'] },
          ],
          edges: [
            { from: [0, 1], to: [0, 2], kind: 'cut' },
            { from: [0, 2], to: [0, 3], kind: 'cut' },
            { from: [0, 1], to: [0, 3], kind: 'rewire' },
            { from: [0, 2], to: [0, 1], kind: 'cycle', label: '② b→a' },
          ],
          pointers: [
            { at: [0, 0], tag: 'prev' },
            { at: [0, 1], tag: 'a(变新尾)' },
            { at: [0, 3], tag: '下一对' },
          ],
        },
        sideCard: {
          title: '局部三步安全重接',
          rows: [
            { text: '① a.next = b.next', tone: 'sky', mono: true },
            { text: '② b.next = a', tone: 'coral', mono: true },
            { text: '③ prev.next = b', tone: 'sage', mono: true },
            { text: '④ prev = a 对准下对', tone: 'mustard' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '不变量：先连远端防断链再反接，原首 a 成新尾，令 prev = a 恰好对准下一对',
        },
        narration: [
          '表头前挂哨兵当上一对尾巴 prev，凑够 a、b 才动手：先让 1 接远端 3 护住后链，再把 2 指回 1，最后前驱接 2。',
          '妙在交换后原首节点 a 恰好变成新尾巴，令 prev 等于 a 就稳稳对准下一对，全程无需前瞻。',
        ],
      },
      act3Intro: '用奇数链 1→2→3→4→5 逐对演示三步重接，同步看代码。',
      act4: {
        heading: '边界压测：为什么 L3-L4 必挂哨兵且守双后继？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：单点 [1] 与奇数链 [1→2→3]',
          miniVisual: {
            type: 'linked-nodes',
            lanes: [
              { label: '哨兵', nodes: ['哨', '1', '∅'], tones: ['sage', 'coral', 'sand'] },
            ],
            pointers: [
              { at: [0, 0], tag: 'prev' },
              { at: [0, 1], tag: '不够一对停!' },
            ],
          },
          failMsg: '无哨兵易把 [1] 误返 None；漏判双后继会在奇数尾崩！',
          wrong: {
            tag: 'L3-4 省哨兵误判单点（曾踩 WA）',
            lines: [
              'if not head or not head.next: return None',
              'while prev.next:  # 奇数尾 b=None 崩溃!',
            ],
          },
          right: {
            tag: 'L3-4,L7-9 哨兵 + 双后继 + 先连远端',
            lines: [
              'dummy = prev = ListNode(0, head)',
              'while prev.next and prev.next.next:',
              '    a.next = b.next; b.next = a; prev.next = b',
            ],
            note: '先连 a.next=b.next 防断链自环，最后 prev=a',
          },
        },
        narration: [
          '拿 1、2、3 压测：换完前两个，只剩 3。若没判 prev.next.next，b 就是空，取 b.next 当场报错。',
          '改指针先远后近：a 先接住后链，b 再指回 a。顺序反了，a 取到的 b.next 就是它自己，原地成环。',
        ],
      },
      act5: {
        badge: '识别信号：链表成对翻转 · 迁移 #25',
        formula: 'a→b.next · b→a · prev→b · prev=a',
        verdict: '时间 O(n) · 空间 O(1)',
        narration: [
          '两两交换记住哨兵站队尾、凑满两个再三步重接、prev 移到新尾 a。',
          '时间 O(n)、空间 O(1)，泛化就是第 25 题 K 个一组翻转链表。',
        ],
      },
    },
  },
]
