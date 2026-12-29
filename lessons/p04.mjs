export default [
  {
    id: 25,
    pitfall: '动手前务必锁存组尾后继 after 作为反转停界并收口新尾连接；你 2024 年 C++ 曾因指针断链或未推进前驱触发 TLE，无论先设 prev=after 还是循环后补 last.next=r，都绝不能留回指环。',
    videoOutro: '你 2024 年写 C++ 曾遇到一次超时，24 秒后就立刻修通；2025 年 Python3 更是零毫秒满分通过，还精准写下了 l 新头、r 下组起点的状态注释。记住探路 k 步再反转并焊牢新尾，时间 O(n)，空间 O(1)。',
    personal: {
      stats: {
        total: 11,
        accepted: 10,
        failed: 1,
        breakdown: { 'Time Limit Exceeded': 1 },
        langs: ['Python3', 'C++', 'C'],
        lastDate: '2025-07-06',
      },
      hasOwnComment: true,
      intuitionCue: '你的原版注释：“last 是翻转之后的最后一个节点；最终状态，l 是翻转之后的头节点，r 是下一个要翻转的起始节点。”三指针落位后一接一移稳如钟表。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-07-06',
          runtime: '0 ms',
          memory: '18.2 MB',
          percentile: '击败 100% 时间',
          approach: '挂哨兵 sent 并维护组前驱 pre，每轮先用 test 探路 k 步确认长度；接着记下旧组头 last，以 l, r = pre, pre.next 原地翻转恰好 k 次，最后靠 last.next = r、pre.next = l 与 pre = last 缝合推进。',
          code: "# Definition for singly-linked list.\n# class ListNode:\n#     def __init__(self, val=0, next=None):\n#         self.val = val\n#         self.next = next\nclass Solution:\n    def reverseKGroup(self, head: Optional[ListNode], k: int) -> Optional[ListNode]:\n        pre = sent = ListNode(next = head)\n\n        while True:\n            test = pre\n            for _ in range(k):\n                test = test.next\n                if test == None:\n                    return sent.next\n            \n            last = pre.next\n            l, r = pre, pre.next\n            for _ in range(k):\n                tep = r.next\n                r.next = l\n                l = r\n                r = tep\n            # last 是翻转之后的最后一个节点\n            # 最终状态，l 是翻转之后的头节点，r 是下一个要翻转的起始节点\n            last.next = r\n            pre.next = l\n            pre = last\n        \n        return sent.next",
        },
      ],
      mistakes: [
        {
          status: 'Time Limit Exceeded',
          date: '2024-09-14',
          passed: '',
          testcase: '',
          whatWentWrong: '该次 C++ 提交触发了超时，但仅隔 24 秒后的下一次提交便以 11 ms 通过（原失败源码未存档）。在这类原地改链题里，这类秒修型 TLE 几乎都源于组内反转后漏改旧组头 next 指向下组起点，或漏推进组前驱导致链表成环死循环。',
          howFixed: '24 秒后即修通 C++ 版，并在 2025 年 Python3 0ms 满分版显式注记“last 新尾、l 新头、r 下组起点”，用 last.next = r 与 pre = last 杜绝成环。',
        },
      ],
      comparison: {
        myStyle: '三语言共 AC 10 次功底极稳，2025 年 Python3 版 0 ms 击败 100%；靠“先探 k 步 + 固定循环 k 次反转 + 末态三连缝合”实现严格 O(1) 空间，且注释直接写明了循环不变式。',
        optimalDiff: '你的反转以 l = pre 起步，首步短暂产生 last→pre 回指，靠循环外补 last.next = r 抹平；最优解先锁 after = end.next 并置 prev = after，首步即焊牢后链。',
        recommendation: '你的 0 ms Python3 写法已是时间 O(n)、空间 O(1) 的最优解，面试完全可以直接默写这套骨架；只需复述清楚为什么必须补上 last.next = r 避免成环。',
      },
    },
    filmScript: {
      act1: {
        badge: '链表原地反转 · 进阶空间 O(1)',
        goal: '目标：每 k=3 个一组翻转，尾段不足 3 个保持原序',
        visual: {
          type: 'linked-nodes',
          lanes: [
            { label: '原链', nodes: [1, 2, 3, 4, 5], tones: ['sky', 'sky', 'sky', 'sand', 'sand'] },
            { label: '目标', nodes: [3, 2, 1, 4, 5], tones: ['sage', 'sage', 'sage', 'sand', 'sand'] },
          ],
          pointers: [
            { at: [0, 3], tag: '尾段不足 k' },
          ],
        },
        bottleneck: [
          '边走边翻若末尾不足 k 个，还得二次翻回',
          '压栈缓冲需 O(k) 空间，违背 O(1) 原地要求',
        ],
        brute: {
          title: '栈缓冲分组反转',
          hint: 'push k nodes -> pop & relink',
          cost: 'O(k) 额外空间超限',
          caption: '非原地且回滚繁琐',
        },
        narration: [
          '第 25 题每 k 个一组原地翻转链表，末尾不足 k 个保持原序。k 等于 3 时，1 到 5 变成 3、2、1、4、5。',
          '先压栈再弹出要多占 O(k) 空间；边走边翻更麻烦，翻到尾段才发现不够 k 个，还得再翻回来。',
        ],
      },
      act2: {
        heading: '核心推导：先探 k 步，再把 after 当初始前驱',
        visual: {
          type: 'linked-nodes',
          lanes: [
            { label: '翻前', nodes: ['哨', 1, 2, 3, 4, 5], tones: ['sand', 'coral', 'sky', 'sage', 'mustard', 'sand'] },
            { label: '翻后', nodes: ['哨', 3, 2, 1, 4, 5], tones: ['sand', 'sage', 'sky', 'coral', 'mustard', 'sand'] },
          ],
          edges: [
            { from: [1, 0], to: [1, 1], kind: 'rewire', label: 'before→新头3' },
            { from: [1, 3], to: [1, 4], kind: 'cycle', label: '旧头1→after(4)' },
          ],
          pointers: [
            { at: [0, 1], tag: 'first' },
            { at: [0, 3], tag: 'end' },
            { at: [0, 4], tag: 'after' },
          ],
        },
        sideCard: {
          title: '四步原地缝合',
          rows: [
            { text: '① end 先空探 k 步' },
            { text: '② 锁 after = end.next', tone: 'sky' },
            { text: '③ prev = after 翻至停界', tone: 'coral' },
            { text: '④ 接新头推 before', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '不变量：先探 k 步防误翻尾段，prev 预置 after 让旧组头首步焊牢后链',
        },
        narration: [
          '每轮先让 end 往前探 3 步，停在节点 3，确认够一组才动手；它后面的 4 记作 after。',
          '翻转时让 prev 从 after 起步，所以节点 1 第一步就指向 4，后链一开始就接好了。',
          '翻完后，before 接上新头 3；旧头 1 变成这组的尾巴，before 移到它身上，准备翻下一组。',
        ],
      },
      act3Intro: '用 1 到 5、k 等于 3，对照代码走一遍。',
      act4: {
        heading: '边界压测：L6-9 为什么必须先探满 k 步？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：1→2→3→4→5，k = 3（尾段 4→5 不动）',
          miniVisual: {
            type: 'linked-nodes',
            lanes: [
              { label: '尾段', nodes: [1, 4, 5], tones: ['sand', 'coral', 'coral'] },
            ],
            edges: [
              { from: [0, 1], to: [0, 2], kind: 'cut' },
              { from: [0, 2], to: [0, 1], kind: 'rewire', label: '误翻 5→4!' },
            ],
            pointers: [
              { at: [0, 0], tag: 'before' },
            ],
          },
          failMsg: '遇空只 break 未返回，尾段先错翻成 5→4，随后空指针崩溃！',
          wrong: {
            tag: 'L6-9 遇空仅 break 继续反转',
            lines: [
              'for _ in range(k):',
              '    if not end.next: break',
              '    end = end.next',
            ],
          },
          right: {
            tag: 'L6-9 正解（凑不满 k 立刻返回）',
            lines: [
              'for _ in range(k):',
              '    end = end.next',
              '    if not end: return dummy.next',
            ],
            note: '另防 TLE：先锁 after 置 prev，勿漏推 before',
          },
        },
        narration: [
          '压测尾段 4、5 不足 k 等于 3：第 8 行遇空若只 break 不返回，尾段先错翻成 5 接 4，随后 before 变空直接崩溃。',
          '凑不满 k 个必须立刻返回，尾段才能原样留下。反转前还要锁死 after，防止改链成环。',
        ],
      },
      act5: {
        badge: '识别信号：链表按组原地翻转 · 迁移 #24/#206',
        formula: '探 k 步锁 after → prev = after 翻组 → 一接一移',
        verdict: '时间 O(n) · 空间 O(1)',
        narration: [
          '看到链表分组原地翻转，立刻想哨兵配先探 k 步、prev 预置 after。',
          '时间 O(n)、空间 O(1)，无缝迁移第 24 和 206 题。',
        ],
      },
    },
  },

  {
    id: 138,
    pitfall: '哈希表必须用旧节点指针地址作键而非可能重复的 val；你用 C++ 时 unordered_map[nullptr] 默认返回空省了判空，但切到 Python 必须先预置 {None: None}，否则立刻报 KeyError。',
    videoOutro: '这道题你四次 C++ 提交全部一次通过，用 old2new 两趟扫描非常干脆。切回 Python 时别忘先写 copies 等于 None 映射 None 防报错，再备好交织拆分 O(1) 追问。时间 O(n)，空间 O(n)。',
    personal: {
      stats: {
        total: 4,
        accepted: 4,
        failed: 0,
        breakdown: {},
        langs: ['C++'],
        lastDate: '2024-09-14',
      },
      hasOwnComment: false,
      intuitionCue: '先把旧楼每个房间按门牌地址建好一比一新房，第二趟再按花名册 old2new 把走廊 next 和暗门 random 统一接上。',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-14',
          runtime: '11 ms',
          memory: '14.9 MB',
          percentile: '击败 14% 时间',
          approach: '用 unordered_map<Node*, Node*> old2new 建立旧指针到新节点的地址双射：第一趟 iter 遍历只 new 新节点，第二趟统一按 old2new[iter->next] 与 old2new[iter->random] 补齐全部边。',
          code: "/*\n// Definition for a Node.\nclass Node {\npublic:\n    int val;\n    Node* next;\n    Node* random;\n    \n    Node(int _val) {\n        val = _val;\n        next = NULL;\n        random = NULL;\n    }\n};\n*/\n\nclass Solution {\npublic:\n    Node* copyRandomList(Node* head) {\n        unordered_map<Node*, Node*> old2new;\n        Node* iter = head;\n        while (iter) {\n            old2new[iter] = new Node(iter->val);\n            iter = iter->next;\n        }\n        iter = head;\n        while (iter) {\n            old2new[iter]->next = old2new[iter->next];\n            old2new[iter]->random = old2new[iter->random];\n            iter = iter->next;\n        }\n        return old2new[head];\n    }\n};",
        },
      ],
      mistakes: [
        {
          onceAc: true,
          status: '一次通过',
          date: '2024-09-14',
          passed: '',
          testcase: '',
          whatWentWrong: '直接跳过“边走边建”的指针乱麻，用 unordered_map<Node*, Node*> old2new 按节点地址拆成“先建齐点、再统一连边”两趟扫描，并利用 C++ 下标访问 nullptr 默认得 nullptr 的特性零分支通过，4 次提交全胜。',
          howFixed: '切用 Python3 时绝不能照搬空字典，必须先设 copies = {None: None}，否则查空指针必抛 KeyError；另需熟记面试追问——三遍交织拆分法压到 O(1) 空间。',
        },
      ],
      comparison: {
        myStyle: '4 次 C++ 全绿无失误，old2new 命名直白清晰，两趟 while(iter) 结构完全对称，借 C++ map 默认零值免掉了所有空指针特判。',
        optimalDiff: '思路与时空复杂度和最优 Python3 解法完全一致，仅差语言细节：Python 字典不会自动补 None 键，需显式预置 {None: None}；且显式初始化可避免无意插入 nullptr 键项。',
        recommendation: '你这套两遍哈希映射骨架已经是最通用、最稳妥的面试首选解；复习只需额外多背三遍原地交织拆分法的步骤，用来接住 O(1) 空间追问。',
      },
    },
    filmScript: {
      act1: {
        badge: '带随机指针深拷贝 · n ≤ 1000',
        goal: '目标：深拷贝节点与 next、random 双边（零共享旧点）',
        visual: {
          type: 'linked-nodes',
          lanes: [
            { label: '原链', nodes: ['A', 'B', 'C'], tones: ['sky', 'sand', 'coral'] },
          ],
          edges: [
            { from: [0, 0], to: [0, 2], kind: 'random', label: 'A.random→C(未建!)' },
            { from: [0, 2], to: [0, 0], kind: 'cycle', label: 'C.random→A(回指环)' },
          ],
        },
        bottleneck: [
          'A.random 指向尚未遍历到的 C，边走边建无处可接',
          '按值查找会撞重值；每次从头数下标退化至 O(n²)',
        ],
        brute: {
          title: '从头数下标定位',
          hint: 'for node: scan idx(node.random)',
          cost: 'O(n²) 反复线性扫描',
          caption: '边走边连目标未建',
        },
        narration: [
          '第 138 题要深拷贝带随机指针的链表，节点 A 的 random 直接指向还没走到的 C。',
          '边走边建连不上未来节点，每次从头数下标又会慢到 O(n²)，按值查还会撞重值。',
        ],
      },
      act2: {
        heading: '核心推导：地址双射表，两遍拆解造点与连边',
        visual: {
          type: 'linked-nodes',
          mapBox: [
            { k: 'A→A′', to: [0, 0] },
            { k: 'B→B′', to: [0, 1] },
            { k: 'C→C′', to: [0, 2] },
          ],
          lanes: [
            { label: '副本', nodes: ['A′', 'B′', 'C′'], tones: ['sage', 'sage', 'sage'] },
          ],
          edges: [
            { from: [0, 2], to: [0, 0], kind: 'cycle', label: '次遍查表统一翻译 random' },
          ],
        },
        sideCard: {
          title: '图同构两遍翻译',
          rows: [
            { text: 'copies = {None: None}', mono: true, tone: 'mustard' },
            { text: '① 只造新点存对象地址' },
            { text: '② 查表翻译 next/random', tone: 'sky' },
            { text: '零共享 · 免疫重复值', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '核心双射：以旧节点地址作键，copies[cur].ptr = copies[cur.ptr] 零分支',
        },
        narration: [
          '深拷贝的本质是建一张旧地址到新地址的一一映射表 copies。',
          '第一遍只创建 A′、B′、C′ 登记入表；第二遍再查表翻译每条 next 和 random，彻底避开未建和成环问题。',
          '顺手预置 None 映射 None，连空指针分支都一并省掉。',
        ],
      },
      act3Intro: '看 A、B、C 带回指随机边，两遍扫描如何干净拷贝。',
      act4: {
        heading: '边界压测：L3 漏预置空映射或直连旧节点',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：B.random = None 或空链 head = None',
          miniVisual: {
            type: 'linked-nodes',
            mapBox: [
              { k: 'A→A′', to: [0, 0] },
              { k: 'B→B′', to: [0, 1] },
              { k: 'C→C′', to: [0, 2] },
            ],
            lanes: [
              { label: '副本', nodes: ['A′', 'B′', 'C′'], tones: ['sage', 'coral', 'sage'] },
            ],
            pointers: [
              { at: [0, 1], tag: 'B.random=None 缺键!' },
            ],
          },
          failMsg: 'copies[None] 抛 KeyError，或直连旧链破坏深拷贝！',
          wrong: {
            tag: 'L3/L12 漏空映射或连回旧节点',
            lines: [
              'copies = {}  # 缺 None 映射必报 KeyError',
              'node.random = cur.random  # 错连旧节点!',
            ],
          },
          right: {
            tag: 'L3/L12 正解（预置空映射 + 查表）',
            lines: [
              'copies = {None: None}',
              'node.random = copies[cur.random]',
            ],
            note: '面试追问 O(1) 空间：三遍原地交织拆分',
          },
        },
        narration: [
          '写第 3 和 12 行有两个高频坑：空字典漏掉 None 映射，查 B 的空随机边或空表头会直接抛 KeyError。',
          '更绝不能直接赋成 cur.random 串回原链，必须先预置 None 再全程查 copies。',
        ],
      },
      act5: {
        badge: '识别信号：带任意边结构深拷贝 · 迁移 #133',
        formula: 'copies[cur].ptr = copies[cur.ptr]',
        verdict: '时间 O(n) · 空间 O(n)',
        narration: [
          '看到带任意指针或环的深拷贝，立刻想对象地址哈希双射：先造全点，再统一连边。',
          '时间空间均为 O(n)，同一模板直接迁移第 133 题克隆图。',
        ],
      },
    },
  },

  {
    id: 148,
    pitfall: '链表归并切半必须让 fast 先迈一步（slow=head, fast=head.next）找上中点再断 slow.next=None；若同从 head 出发，2 节点链表会切不出短子链而无限递归爆栈。',
    videoOutro: '排序链表你四次提交跨 C++ 和 Python3 全胜通过，快慢错步找上中点拿捏极稳。复习把内部 merge 移到外层并改用小于等于保稳定，再了解自底向上 O(1) 空间思路，时间 O(n log n)，栈 O(log n)。',
    personal: {
      stats: {
        total: 4,
        accepted: 4,
        failed: 0,
        breakdown: {},
        langs: ['Python3', 'C++'],
        lastDate: '2025-07-07',
      },
      hasOwnComment: false,
      intuitionCue: '快慢错步让 fast 先迈一格，一刀剪断 slow.next 把长链掰成两半，各自排好再像拉链一样合拢。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-07-07',
          runtime: '195 ms',
          memory: '32.2 MB',
          percentile: '击败 40% 时间',
          approach: '先用 slow, fast = head, head.next 错位找到上中点，递归排好右半 list2 后令 slow.next = None 断链再排左半 list1，最后调用哑节点辅助函数 merge 线性合并两条有序链。',
          code: "# Definition for singly-linked list.\n# class ListNode:\n#     def __init__(self, val=0, next=None):\n#         self.val = val\n#         self.next = next\nclass Solution:\n    def sortList(self, head: Optional[ListNode]) -> Optional[ListNode]:\n        if head == None or head.next == None:\n            return head\n        def merge(list1, list2):\n            tail = dummy = ListNode()\n            while list1 and list2:\n                if list1.val < list2.val:\n                    tail.next = list1\n                    list1 = list1.next\n                else:\n                    tail.next = list2\n                    list2 = list2.next\n                tail = tail.next\n            if list1:\n                tail.next = list1\n            elif list2:\n                tail.next = list2\n            return dummy.next\n        \n        slow, fast = head, head.next\n        while fast and fast.next:\n            fast = fast.next.next\n            slow = slow.next\n        list2 = self.sortList(slow.next)\n        slow.next = None\n        list1 = self.sortList(head)\n        \n        return merge(list1, list2)\n",
        },
      ],
      mistakes: [
        {
          onceAc: true,
          status: '一次通过',
          date: '2025-07-07',
          passed: '',
          testcase: '',
          whatWentWrong: '关键一步直接写对了 slow, fast = head, head.next 找上中点，并先递归右半再物理切断 slow.next = None，完美避开了 2 节点链表切不断导致无限递归的头号杀手，4 次提交零失误。',
          howFixed: '隔几个月复写最容易把 fast 错写成 head 导致栈溢出；另外把 merge 提到外层或内联、把 < 改为 <= 兼顾稳定排序，再顺手掌握自底向上迭代版以应对 O(1) 空间追问。',
        },
      ],
      comparison: {
        myStyle: 'C++ 与 Python3 累计 4 次全绿通过，11 分钟手写递归归并逻辑清晰完整，先算右半再断链的顺序同样安全不丢节点。',
        optimalDiff: '你的 merge 定义在 sortList 内部，每层递归都会重复创建函数对象，且用严格 < 略失排序稳定性；最优解直接内联双指针合并、用 <= 保稳定并用 tail.next = a or b 收尾更利落。',
        recommendation: '你的递归归并框架已经是面试主讲首选；复习只需把 merge 移出递归体并改成 <=，再补记自底向上倍增切链的 O(1) 空间思路。',
      },
    },
    filmScript: {
      act1: {
        badge: '链表分治排序 · 要求 O(n log n)',
        goal: '目标：把无序单链表升序重排（仅调整节点指针）',
        visual: {
          type: 'linked-nodes',
          lanes: [
            { label: '无序', nodes: [4, 2, 1, 3], tones: ['coral', 'sand', 'sage', 'sand'] },
            { label: '目标', nodes: [1, 2, 3, 4], tones: ['sage', 'sage', 'sage', 'sage'] },
          ],
          pointers: [
            { at: [0, 0], tag: '无随机下标' },
          ],
        },
        bottleneck: [
          '单链表无 O(1) 下标访问，快排难取枢轴易退化',
          '插入排序最坏 O(n²)；转数组多占 O(n) 空间',
        ],
        brute: {
          title: '原地插入排序',
          hint: 'for node: scan sorted prefix',
          cost: 'O(n²) 最坏约 2.5×10⁹',
          caption: '链表缺随机访问',
        },
        narration: [
          '第 148 题要在 O(n log n) 内升序重排单链表，例如 4、2、1、3。',
          '链表缺随机访问，插排会慢到 O(n²)，转数组又占 O(n) 空间。',
        ],
      },
      act2: {
        heading: '核心推导：对半物理断链，再原地拉链归并',
        visual: {
          type: 'decision-tree',
          root: '4→2→1→3',
          nodes: [
            { id: 'L', parent: 'root', edge: '切左半', label: '4→2' },
            { id: 'R', parent: 'root', edge: '切右半', label: '1→3' },
            { id: 'L1', parent: 'L', label: '4', state: 'hit' },
            { id: 'L2', parent: 'L', label: '2', state: 'hit' },
            { id: 'R1', parent: 'R', label: '1', state: 'hit' },
            { id: 'R2', parent: 'R', label: '3', state: 'hit' },
          ],
        },
        sideCard: {
          title: '分治 + 原地合并',
          rows: [
            { text: '① 快慢错步找上中点' },
            { text: '② slow.next = None 断链', mono: true, tone: 'coral' },
            { text: '③ 递归排好 a、b 两半', tone: 'sky' },
            { text: '④ 哑节点 O(1) 合并', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '核心不变量：每层 O(n) 切半与原地合并，树高 log n 且无需数组缓冲',
        },
        narration: [
          '链表最适合归并排序：快慢指针停在上中点 2，切断 slow.next，4、2 和 1、3 就分成两半。',
          '切到只剩单个节点，天然有序；往回合并时每次只比两个表头，2、4 和 1、3 就接成 1、2、3、4。',
          '一共切 log n 层，每层合并 O(n)，不需要临时数组。',
        ],
      },
      act3Intro: '用 4、2、1、3 对照代码看分治归并。',
      act4: {
        heading: '边界压测：L5 为什么 fast 必须从 head.next 起步？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：2 节点链表 [4, 2]（必拆为 [4] 与 [2]）',
          miniVisual: {
            type: 'linked-nodes',
            lanes: [
              { label: '2节点', nodes: [4, 2, '∅'], tones: ['sand', 'coral', 'sand'] },
            ],
            edges: [
              { from: [0, 1], to: [0, 2], kind: 'cut' },
            ],
            pointers: [
              { at: [0, 1], tag: 'slow停尾!' },
            ],
          },
          failMsg: '切出 [4,2] 与 ∅，左半没变短直接无限递归爆栈！',
          wrong: {
            tag: 'L5 同起点（2 节点死循环 RE）',
            lines: [
              'slow, fast = head, head',
              '# 2节点时 slow 停尾，head 仍是 [4,2]!',
            ],
          },
          right: {
            tag: 'L5 正解（fast 先走一步取上中点）',
            lines: [
              'slow, fast = head, head.next',
              'mid = slow.next; slow.next = None',
            ],
            note: '进阶 O(1) 空间：改用自底向上倍增切并',
          },
        },
        narration: [
          '压测 2 节点 4 接 2：第 5 行若同设 head，slow 停在尾 2，左半仍是 4 接 2 无限递归爆栈。',
          '让 fast 从 head.next 起步取上中点即可根治。',
        ],
      },
      act5: {
        badge: '识别信号：单链表 O(n log n) 排序 · 迁移 #21/#23',
        formula: 'slow, fast = head, head.next → 断链归并',
        verdict: '时间 O(n log n) · 空间 O(log n)',
        narration: [
          '单链表排序首选归并：快慢错步找上中点断链，再双指针合并。',
          '时间 O(n log n)、栈 O(log n)，进阶可自底向上做到 O(1)。',
        ],
      },
    },
  },

  {
    id: 23,
    pitfall: 'Python 的 heapq 在比较相同节点值时会直接比对 ListNode 对象触发 TypeError；你用给 ListNode.__lt__ 打补丁巧解，但面试若禁改原类，必须用三元组 (p.val, i, p) 打破平局。',
    videoOutro: '合并 K 个升序链表你连续七次全胜通过，Python3 版直接改写 ListNode 小于号让堆比较非常巧妙。复习时也把三元组防平局和 heapify 线性建堆备在手里，应对禁改原类的面试场景。时间 O(N log k)，空间 O(k)。',
    personal: {
      stats: {
        total: 7,
        accepted: 7,
        failed: 0,
        breakdown: {},
        langs: ['Python3', 'C++'],
        lastDate: '2025-07-07',
      },
      hasOwnComment: true,
      intuitionCue: '你的原版注释：“ListNode.__lt__ = lambda a, b: a.val < b.val # 让堆可以比较节点大小”——每条链只派当前表头进小顶堆打擂台。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-07-07',
          runtime: '15 ms',
          memory: '19.8 MB',
          percentile: '击败 31% 时间',
          approach: '先为 ListNode 动态挂载 __lt__ 比较器，再过滤空链将所有非空表头压入最小堆 pq；循环弹出最小节点接到 dummy 尾链并把同链后继 ne 压回堆中，全程复用原节点。',
          code: "# Definition for singly-linked list.\n# class ListNode:\n#     def __init__(self, val=0, next=None):\n#         self.val = val\n#         self.next = next\nListNode.__lt__ = lambda a, b: a.val < b.val  # 让堆可以比较节点大小\n\nclass Solution:\n    def mergeKLists(self, lists: List[Optional[ListNode]]) -> Optional[ListNode]:\n        pq = []\n        for l in lists:\n            if not l:\n                continue\n            heapq.heappush(pq, l)\n        tail = dummy = ListNode()\n        while pq:\n            node = heapq.heappop(pq)\n            tail.next = node\n            tail = tail.next\n            ne = node.next\n            if ne:\n                heapq.heappush(pq, ne)\n        return dummy.next\n                ",
        },
      ],
      mistakes: [
        {
          onceAc: true,
          status: '一次通过',
          date: '2025-07-07',
          passed: '',
          testcase: '',
          whatWentWrong: '一眼洞察 Python heapq 不能直接比较 ListNode 的陷阱，果断写下 ListNode.__lt__ 补丁，并精准过滤空链表，让每条链最多仅留一个表头在 pq 中，C++ 与 Python3 累计 7 次提交零失误。',
          howFixed: '面试白板或多人协作代码里常禁止全局猴子补丁 ListNode.__lt__；务必双修“(p.val, i, p) 三元组 + heapify O(k) 建堆”写法，同时留心 lists 为空或全为 None 的输入。',
        },
      ],
      comparison: {
        myStyle: '跨 C++ 与 Python3 拿下 7 连胜全绿，猴子补丁 __lt__ 让主循环零元组拆包、代码极度清爽，15 ms 稳定 AC。',
        optimalDiff: '你的写法逐个 heappush 建堆耗时 O(k log k) 且全局修改了 ListNode 类；最优解用 (p.val, i, p) 三元组无侵入防平局，并用 heapify 将建堆压至 O(k)。',
        recommendation: '刷题竞赛用你的 __lt__ 补丁又快又顺手；正式面试建议优先写 (p.val, i, p) 三元组版，主动点明“无侵入且靠链号 i 打破平局”会非常加分。',
      },
    },
    filmScript: {
      act1: {
        badge: '多路有序归并 · k ≤ 10⁴',
        goal: '目标：把 k 条升序链（1→4、2→5、3）合成 1→2→3→4→5',
        visual: {
          type: 'linked-nodes',
          lanes: [
            { label: '链0', nodes: [1, 4], tones: ['coral', 'sand'] },
            { label: '链1', nodes: [2, 5], tones: ['coral', 'sand'] },
            { label: '链2', nodes: [3], tones: ['coral'] },
          ],
          pointers: [
            { at: [0, 0], tag: '表头' },
          ],
        },
        bottleneck: [
          '每挑 1 个节点都线性扫 k 个表头，总计 O(kN)',
          '顺序两两合并反复重扫前排节点，k 大必超时',
        ],
        brute: {
          title: '顺序逐条合并',
          hint: 'for l in lists: ans = merge(ans, l)',
          cost: 'O(kN) 重复扫表超时',
          caption: '每步比 k 个太慢',
        },
        narration: [
          '第 23 题要把 k 条升序链表合成一条，比如 1 接 4、2 接 5 和单节点 3。',
          '如果每次挑最小都扫一遍 k 个表头，或顺次两两合并，时间会飙到 O(kN) 超时。',
        ],
      },
      act2: {
        heading: '核心推导：小顶堆只收各链排头兵，弹一补一',
        visual: {
          type: 'dual-heap-scale',
          mode: 'topk-gate',
          left: {
            title: '最小堆 (规模 ≤ k)',
            top: '1 (链0)',
            rest: ['2(链1)', '3(链2)'],
            tone: 'sage',
          },
          right: {
            title: '弹1补链0后继',
            top: '4',
            tone: 'coral',
          },
          verdict: '全局最小必在 k 个表头中 · 弹补均 O(log k)',
        },
        sideCard: {
          title: '堆内三元组设计',
          rows: [
            { text: '(p.val, i, p)', mono: true, tone: 'coral' },
            { text: '① 按节点值 val 排最小' },
            { text: '② 链号 i 天然唯一', tone: 'sky' },
            { text: '③ 永不比较 ListNode', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '不变量：每条非空链始终仅派 1 个当前表头入堆，堆大小恒 ≤ k',
        },
        narration: [
          '因为每条链内部本就有序，全局最小一定藏在这 k 个当前表头之中。',
          '我们把 1、2、3 放进小顶堆打擂台：每次 O(log k) 弹出堆顶 1 接到结果尾，再顺手补入链 0 的后继 4。',
          '堆里每条链始终只占一个名额，因此链号 i 天然唯一。',
        ],
      },
      act3Intro: '用 1→4、2→5、3 三条链，对照代码走一遍堆归并。',
      act4: {
        heading: '边界压测：L5/L14 漏掉链号 i 为何立刻报错？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：lists = [1→4, 1→5]（两链首值同为 1）',
          miniVisual: {
            type: 'dual-heap-scale',
            mode: 'topk-gate',
            left: {
              title: '同值平局冲突',
              top: '1 == 1',
              rest: ['p0 < p1 崩!'],
              tone: 'coral',
            },
            verdict: 'TypeError: ListNode 不支持 < 比较',
          },
          failMsg: 'val 相同会继续比较 p，直接抛 TypeError 崩溃！',
          wrong: {
            tag: 'L5/L14 二元组缺防平局键（RE）',
            lines: [
              'heap = [(p.val, p) for p in lists if p]',
              'heappush(heap, (p.val, p))',
            ],
          },
          right: {
            tag: 'L5/L14 正解（插入链号 i 打破平局）',
            lines: [
              'heap = [(p.val, i, p)',
              '        for i, p in enumerate(lists) if p]',
              'heappush(heap, (p.val, i, p))',
            ],
            note: '每链最多 1 人在堆，i 天然唯一不冲突',
          },
        },
        narration: [
          '拿两条链首值都是 1 来压测：若第 5 行只塞二元组 (p.val, p)，遇平局就会直接拿 ListNode 比大小，当场抛 TypeError。',
          '在中间插一个链表下标 i，同链最多一人在堆，彻底杜绝平局。',
        ],
      },
      act5: {
        badge: '识别信号：k 路有序流合并 · 迁移 #21/#378',
        formula: 'heap 存 (p.val, i, p) → 弹顶再补 next',
        verdict: '时间 O(N log k) · 空间 O(k)',
        narration: [
          '看到 k 路有序合并，立刻想小顶堆维护 k 个排头兵，记得加下标 i 防同值比对象。',
          '总时间 O(N log k)、堆空间 O(k)，直接迁移有序矩阵第 K 小。',
        ],
      },
    },
  },

  {
    id: 146,
    pitfall: '你 2024 年写队列懒删除连踩两坑：一是 C++ 用 M[key] 判存在会自动插入默认值 0 误判命中，二是 put 更新已有键时忘了刷新时序；用哈希表加双向链表且节点存 key 才能一步根治。',
    videoOutro: '回顾你 2024 年的踩坑史：队列懒删除因为 C++ 方括号误插零和更新旧键漏刷顺序连错两次，后来你果断重构为哈希表配双哨兵双向链表一次修通。记住读写命中都要提前，节点必存 key 方便淘汰反删，操作均摊 O(1)。',
    personal: {
      stats: {
        total: 4,
        accepted: 2,
        failed: 2,
        breakdown: { 'Wrong Answer': 2 },
        langs: ['C++'],
        lastDate: '2024-09-16',
      },
      hasOwnComment: false,
      intuitionCue: '队列懒删除总会漏刷顺序，不如“哈希表按号点名 + 双哨兵双向链表插队到表头”，读写命中一律摘下移头，满容直接砍掉尾哨前那张旧牌。',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-16',
          runtime: '352 ms',
          memory: '165.9 MB',
          percentile: '击败 5% 时间',
          approach: '用 unordered_map<int, Node*> H 配合带 head/tail 双哨兵的双向链表（最新在 head->next，最旧在 tail->prev），封装 removeNode 和 addNode，读写命中统一摘除重插表头，满容淘汰 tail->prev 并同步 H.erase(todel->key)。',
          code: "struct Node {\n    int key, val;\n    Node *prev, *next;\n    Node(): key(0), val(0), prev(nullptr), next(nullptr){}\n    Node(int k, int v): key(k), val(v), prev(nullptr), next(nullptr){}\n};\nclass LRUCache {\npublic:\n    Node* head, *tail;\n    unordered_map<int, Node*> H;\n    int capacity, size;\n\n    LRUCache(int capacity): capacity(capacity), size(0) {\n        head = new Node(), tail = new Node();\n        head->next = tail;\n        tail->prev = head;\n    }\n\n    void removeNode(Node* node) {\n        node->prev->next = node->next;\n        node->next->prev = node->prev;\n    }\n\n    void addNode(Node* node) {\n        node->prev = head;\n        node->next = head->next;\n        head->next->prev = node;\n        head->next = node;\n    }\n    \n    int get(int key) {\n        if (!H.count(key)) return -1;\n        Node* node = H[key];\n        removeNode(node);\n        addNode(node);\n        return node->val;\n    }\n    \n    void put(int key, int value) {\n        if (!H.count(key)) {\n            if (size == capacity) {\n                Node* todel = tail->prev;\n                H.erase(todel->key);\n                removeNode(todel);\n                size -- ;\n            }\n            Node* node = new Node(key, value);\n            addNode(node);\n            H[key] = node;\n            size ++ ;\n        } else {\n            Node* node = H[key];\n            node->val = value;\n            removeNode(node);\n            addNode(node);\n        }\n    }\n};\n\n/**\n * Your LRUCache object will be instantiated and called as such:\n * LRUCache* obj = new LRUCache(capacity);\n * int param_1 = obj->get(key);\n * obj->put(key,value);\n */",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2024-08-16',
          passed: '9 / 23',
          testcase: '输入: ["LRUCache","get"] [[1],[0]] | 输出: [null,0] | 预期: [null,-1]',
          whatWentWrong: '初版用 queue Q + map M 懒删除，get 中直接写 if(M[key] != -1)。C++ 访问不存在的 M[0] 会自动插入 {0: 0}，因 0 != -1，空缓存查键 0 被误判命中返回 0。',
          howFixed: '立刻在 get 加上 M.count(key) 先行判定存在性；最终在 9 月重构为双向链表版时，统一在 get/put 入口严格写 !H.count(key) 杜绝隐式插值。',
          snippet: 'int get(int key) {\n    if(M[key] != -1) {\n        Q.push(key);\n        used[key] ++ ;\n        return M[key];',
        },
        {
          status: 'Wrong Answer',
          date: '2024-08-16',
          passed: '15 / 23',
          testcase: '输入: put(2,1),put(1,1),put(2,3),put(4,1),get(1),get(2) | 输出: 1,-1 | 预期: -1,3',
          whatWentWrong: '修好 get 后，put 命中已有键只写了 M[key] = value，漏了 Q.push(key) 和 used[key]++ 刷新活跃度！导致 put(2,3) 没刷新键 2，超容插入键 4 时反把键 2 错淘汰掉。',
          howFixed: '彻底放弃易漏刷状态的队列懒删除，重构为“哈希表 + 双哨兵双向链表”，在 put 的更新分支和 get 命中分支同样执行 removeNode(node) 与 addNode(node)。',
          snippet: 'void put(int key, int value) {\n    if(M.count(key) && M[key] != -1) M[key] = value;\n    else {\n        M[key] = value;\n        Q.push(key);',
        },
      ],
      comparison: {
        myStyle: '9 月重构后的 C++ 双哨兵双向链表写法非常地道：结构清晰、抽离了 removeNode/addNode，且更新已有键直接原地改 node->val 复用旧节点避免多余分配。',
        optimalDiff: '思路与最优 Python3 版完全对偶（你头新尾旧、最优版右新左旧），均为 O(1) 均摊；唯一小改进点是 C++ 淘汰 todel 后可补一句 delete todel 释放堆内存，把 165.9 MB 内存降下来。',
        recommendation: '你的双哨兵双向链表版就是面试满分解骨架；复习记住三点：查存在用 count/find 别用 []、put 改旧值也要挪到最新端、C++ 淘汰记得 delete 防泄漏。',
      },
    },
    filmScript: {
      act1: {
        badge: '数据结构设计 · get/put 均 O(1)',
        goal: '目标：cap=2，读写刷新活跃度，满容淘汰最久未用键',
        visual: {
          type: 'linked-nodes',
          lanes: [
            { label: '读1前', nodes: [1, 2], tones: ['coral', 'sage'] },
            { label: '写3时', nodes: [2, 1, 3], tones: ['coral', 'sage', 'sky'] },
          ],
          edges: [
            { from: [1, 0], to: [1, 1], kind: 'cut' },
          ],
          pointers: [
            { at: [0, 0], tag: '最旧' },
            { at: [1, 0], tag: '超容淘汰2!' },
          ],
        },
        bottleneck: [
          '单靠哈希表无法 O(1) 定位最久未使用的键',
          '数组挪动或单链表删中间节点找前驱均需 O(C)',
        ],
        brute: {
          title: '哈希表 + 数组/单链',
          hint: 'find prev or shift list on hit',
          cost: 'O(C) 调序超时',
          caption: '查表与调序难兼顾',
        },
        narration: [
          '第 146 题设计 LRU 缓存，要求读写均摊 O(1)，容量满时淘汰最久没碰过的键。',
          '只用哈希表排不出先后，数组挪动或单链删节点找前驱都要 O(C)，必须组合结构。',
        ],
      },
      act2: {
        heading: '核心推导：哈希表 O(1) 定位 + 双哨兵双向链调序',
        visual: {
          type: 'linked-nodes',
          mapBox: [
            { k: 'nodes[1]', to: [0, 1] },
            { k: 'nodes[2]', to: [0, 2] },
          ],
          lanes: [
            { label: '旧→新', nodes: ['左', 1, 2, '右'], tones: ['sand', 'coral', 'sky', 'sand'] },
          ],
          edges: [
            { from: [0, 1], to: [0, 3], kind: 'rewire', label: '读1：摘下插右哨前' },
          ],
        },
        sideCard: {
          title: '双结构各司其职',
          rows: [
            { text: '① nodes[k] 直达节点' },
            { text: '② 双向链 O(1) 摘链尾插', tone: 'sky' },
            { text: '③ 双哨兵消全部判空', tone: 'sage' },
            { text: '④ 节点存 key 反删表', tone: 'coral' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '双端同步不变量：读写命中皆摘插右哨前；超容删左哨后并同步删 nodes',
        },
        narration: [
          '让两种结构分工：哈希表 nodes 按键直达节点，双向链表记新旧。读 1 时，把 1 摘下插到最右端，最旧的就变成了 2。',
          '再写入 3 超出容量，删掉最左边的 2；节点里存了 key 才能顺手删表。左右各放哨兵，头尾不用判空。',
        ],
      },
      act3Intro: '用容量 2 的读写序列，看代码如何双端同步。',
      act4: {
        heading: '边界压测：L30-33 更新已有键漏调序会错删谁？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例（容量 2）：put(2,1)→put(1,1)→put(2,3)→put(4,1)',
          miniVisual: {
            type: 'linked-nodes',
            lanes: [
              { label: '漏刷', nodes: ['左', 2, 1, 4, '右'], tones: ['sand', 'coral', 'sage', 'sky', 'sand'] },
            ],
            edges: [
              { from: [0, 0], to: [0, 1], kind: 'cut' },
            ],
            pointers: [
              { at: [0, 1], tag: '刚更新却被删!' },
            ],
          },
          failMsg: 'put(2,3) 未移到最新端，超容反把键 2 错淘汰！',
          wrong: {
            tag: 'L30-31 仅改值漏刷序（曾踩 WA）',
            lines: [
              'if key in self.nodes:',
              '    self.nodes[key].value = value',
              '    return  # 漏摘链移到右端!',
            ],
          },
          right: {
            tag: 'L30-33 正解（摘旧并插最新端）',
            lines: [
              'if key in self.nodes: self._remove(self.nodes[key])',
              'p = self.nodes[key] = Entry(key, value)',
              'self._append(p)',
            ],
            note: '超容淘汰亦必同步 del self.nodes[old.key]',
          },
        },
        narration: [
          '容量是 2，依次写 2、写 1、改 2，再写 4 压测。更新键 2 时若忘了移到最右端，它就还停在最旧的位置。',
          '这时写入 4 超出容量，刚更新过的 2 反而被淘汰。记住读写都要移到最右端，淘汰时连 nodes 里的键一起删。',
        ],
      },
      act5: {
        badge: '识别信号：O(1) 定位 + 时序淘汰 · 迁移 #460',
        formula: 'nodes[k] 定位 + 双向链 _remove/_append',
        verdict: '时间 O(1) 均摊 · 空间 O(C)',
        narration: [
          '看到 O(1) 定位加淘汰最久未用，立刻想哈希表配双哨兵双向链表。',
          '读写命中皆移右端，节点存 key 方便反删，操作均摊 O(1)。',
        ],
      },
    },
  },

  {
    id: 94,
    pitfall: '你曾踩过两大运行错：C++ 递归漏写 if(!root) return 遇空树崩溃，Python 漏加 self. 且将 ans 放成类属性；显式左链栈则务必写 while root or stack 防丢右子树。',
    videoOutro: '你之前在 C++ 漏判空根崩溃过，转 Python 又因漏写 self 触发 NameError，后来你写出零毫秒的颜色标记栈，还精准写下右根左逆序入栈的注释。复习也熟记左链栈模板，一招通吃 BST 题组，时间 O(n)，空间 O(h)。',
    personal: {
      stats: {
        total: 13,
        accepted: 11,
        failed: 2,
        breakdown: { 'Runtime Error': 2 },
        langs: ['Python3', 'C++', 'C'],
        lastDate: '2025-07-07',
      },
      hasOwnComment: true,
      intuitionCue: '你的原版注释：“中序遍历：左→根→右；由于栈是后进先出，所以入栈顺序为：右→根→左”（白点拆子树，灰点直接收答案）。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-07-07',
          runtime: '0 ms',
          memory: '17.4 MB',
          percentile: '击败 100% 时间',
          approach: '采用经典颜色标记迭代法（white=0 待展开、gray=1 待输出）：弹栈遇白节点时按中序逆序压入 (white, right)、(gray, node)、(white, left)，遇灰节点直接写入 res，一套骨架可秒切前中后序。',
          code: "# Definition for a binary tree node.\n# class TreeNode:\n#     def __init__(self, val=0, left=None, right=None):\n#         self.val = val\n#         self.left = left\n#         self.right = right\nclass Solution:\n    def inorderTraversal(self, root: Optional[TreeNode]) -> List[int]:\n        white, gray = 0, 1\n        res = []\n        stack = [(white, root)]\n\n        while stack:\n            color, node = stack.pop()\n            if not node:\n                continue\n\n            if color == white:\n                # 中序遍历：左→根→右\n                # 由于栈是后进先出，所以入栈顺序为：右→根→左\n                stack.append((white, node.right))\n                stack.append((gray, node))\n                stack.append((white, node.left))\n            else:\n                res.append(node.val)\n        \n        return res\n",
        },
      ],
      mistakes: [
        {
          status: 'Runtime Error',
          date: '2024-03-20',
          passed: '1 / 70',
          testcase: '输入: [] | 报错: member access within null pointer of type TreeNode',
          whatWentWrong: 'C++ 递归函数 help 只在递归前判了 root->left 与 root->right，却漏了入口 if(!root) return;。遇到空树 [] 时 root 本身为空，直接访问 root->left 触发空指针崩溃。',
          howFixed: '在 help 首行补上 if(!root) return; 统一拦截空节点，从此无需在左右递归调用前各自重复判空。',
          snippet: 'void help(TreeNode* root, vector<int> &ans) {\n    if (root->left) help(root->left, ans);\n    ans.push_back(root->val);\n    if (root->right) help(root->right, ans);\n}',
        },
        {
          status: 'Runtime Error',
          date: '2025-07-07',
          passed: '0 / 71',
          testcase: '输入: [1,null,2,3] | 报错: NameError: name inorderTraversal is not defined',
          whatWentWrong: '从 C++ 切到 Python3 写类方法递归时踩了语言习惯三连坑：直接调用 inorderTraversal 漏了 self. 导致 NameError；把 ans = [] 定义成类属性会跨用例串数据；且主函数末尾漏了 return ans。',
          howFixed: '随后立刻修成干净的局部闭包递归与 0 ms 颜色标记迭代栈，用局部变量 res = [] 彻底避免类属性共享与 self. 遗漏。',
          snippet: 'if not root:\n    return []\ninorderTraversal(root.left)\nans.append(root.val)\ninorderTraversal(root.right)',
        },
      ],
      comparison: {
        myStyle: '三语言累计 11 次 AC，最新 Python3 颜色标记栈 0 ms 击败 100% 且注释极清，调换三行入栈顺序即可统一前/中/后序遍历。',
        optimalDiff: '你的颜色标记法每个节点需进出栈两次（白拆、灰出）且空孩子也会短暂入栈；最优左链栈每节点只压栈一次、深度严控 O(h)，且更容易直接改造成 BST 迭代器与第 K 小早停模板。',
        recommendation: '面试手写三种迭代遍历用你的颜色标记法最不易忘；遇到 LC 98 验证 BST 或 LC 230 第 K 小，推荐配合记住左链栈的 while root or stack 骨架。',
      },
    },
    filmScript: {
      act1: {
        badge: '二叉树遍历 · 进阶迭代写法',
        goal: '目标：按「左子树 → 根 → 右子树」返回 [1, 2, 3, 4, 6]',
        visual: {
          type: 'tree-paths',
          nodes: [4, 2, 6, 1, 3],
          tones: { 0: 'mustard', 1: 'sky', 2: 'sage', 3: 'sky', 4: 'sky' },
          badges: { 0: '根', 1: '左子树', 2: '右子树' },
        },
        bottleneck: [
          '四行递归虽短，极深退化链树会触发系统栈溢出',
          '遇到 BST 迭代器或第 K 小早停，递归无法按步暂停',
        ],
        brute: {
          title: '纯系统调用栈递归',
          hint: 'dfs(L); ans.append(v); dfs(R)',
          cost: '深度 O(n) 易爆栈',
          caption: '难暂停且受栈深限制',
        },
        narration: [
          '第 94 题要求按左、根、右顺序输出中序序列，这棵树的结果是 1、2、3、4、6。',
          '递归虽只有四行，但遇极深偏斜树会爆栈，也无法按步暂停做 BST 迭代器。',
        ],
      },
      act2: {
        heading: '核心推导：左链一路压栈，触底弹栈再转右',
        visual: {
          type: 'tree-paths',
          nodes: [4, 2, 6, 1, 3],
          tones: { 0: 'coral', 1: 'coral', 3: 'coral', 4: 'sky', 2: 'sage' },
          paths: [
            { indices: [0, 1, 3], tone: 'coral', label: '沿左链压栈' },
          ],
          badges: { 3: '①弹1', 1: '②弹2', 4: '③弹3', 0: '④弹4', 2: '⑤弹6' },
        },
        sideCard: {
          title: '模拟系统调用栈',
          rows: [
            { text: '① 沿 left 一路压栈', tone: 'coral' },
            { text: '② 触空弹栈记 val', tone: 'sky' },
            { text: '③ 切入 root.right', tone: 'sage' },
            { text: 'while root or stack', mono: true },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '栈不变量：栈中存未输出的左斜祖先链，触空即左子树访完，弹栈恰好合序',
        },
        narration: [
          '递归调用栈里，本质上只压着一条还没输出完的左斜祖先链。',
          '我们用显式栈模拟：从 4 一路向左把 4、2、1 压栈，触空说明左子树访完，立刻弹栈记录 1，再转向右子树。',
          '外层靠 while root or stack 驱动，栈空时只要右子树非空就能继续。',
        ],
      },
      act3Intro: '看 [4,2,6,1,3]，对照显式栈代码逐步模拟。',
      act4: {
        heading: '边界压测：L6 压栈时就记录为何会变前序？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：[4, 2, 6, 1, 3]（中序应为 [1,2,3,4,6]）',
          miniVisual: {
            type: 'tree-paths',
            nodes: [4, 2, 6, 1, 3],
            tones: { 0: 'coral', 1: 'coral', 3: 'coral', 4: 'sand', 2: 'sand' },
            paths: [{ indices: [0, 1, 3], tone: 'coral' }],
            badges: { 0: '①误记4', 1: '②误记2', 3: '③误记1' },
          },
          failMsg: '压栈顺手记值输出 [4,2,1,3,6]，变成前序遍历！',
          wrong: {
            tag: 'L6 压栈时记值（误输出前序）',
            lines: [
              'while root:',
              '    ans.append(root.val)  # 过早记录!',
              '    stack.append(root); root = root.left',
            ],
          },
          right: {
            tag: 'L8-9 正解（触底弹栈再记录）',
            lines: [
              'root = stack.pop()',
              'ans.append(root.val)',
              'root = root.right',
            ],
            note: '空树 [] 零次循环返 []；外层勿漏 or stack',
          },
        },
        narration: [
          '写显式栈最容易把记录时机放错：若第 6 行压栈时就追加 root.val，还没访左子树就记了根，结果变成前序 4、2、1、3、6。',
          '必须等触空弹栈后再写入 ans，同时确保外层 while root or stack 兜住空树和右支。',
        ],
      },
      act5: {
        badge: '识别信号：树中序迭代 / BST · 迁移 #98/#230',
        formula: 'while root or stack: 压左 → 弹记 → 转右',
        verdict: '时间 O(n) · 空间 O(h)',
        narration: [
          '看到二叉树中序迭代或 BST 单调性题，立刻默写左链栈：压左、弹记、转右。',
          '每点进出栈一次，时间 O(n)、空间 O(h)，直接秒杀第 98 和 230 题。',
        ],
      },
    },
  },

  {
    id: 104,
    pitfall: '你 2022 年用 C 写本题连踩两个底层经典坑：入口漏判 if(!root) return 0 遇空树崩溃；局部变量 int l, r 未初始化为 0，单边缺孩子时直接拿栈里垃圾值 128 当最大深度返回！',
    videoOutro: '回看你 2022 年写 C 时的两场事故：漏判空根直接崩溃，没把 l 和 r 初始化为零更是返回出诡异的 128；2025 年你的 Python 显式栈已经零毫秒通关。记住空树返零、单叶返一，时间 O(n)，空间 O(h)。',
    personal: {
      stats: {
        total: 7,
        accepted: 5,
        failed: 2,
        breakdown: { 'Wrong Answer': 1, 'Runtime Error': 1 },
        langs: ['Python3', 'C++', 'C'],
        lastDate: '2025-07-09',
      },
      hasOwnComment: false,
      intuitionCue: '求树高就像从树底往上接力报身高：空分支一律报 0，非空节点取左右更高那支加 1；千万别留未初始化的野变量！',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-07-09',
          runtime: '0 ms',
          memory: '18.8 MB',
          percentile: '击败 100% 时间',
          approach: '先拦截空树返回 0，再用显式栈存 (node, depth) 做自顶向下迭代 DFS：每次弹栈，遇叶子时用 depth 刷新全局 ans，否则将非空左右孩子带着 depth + 1 压栈，零递归爆栈风险。',
          code: "# Definition for a binary tree node.\n# class TreeNode:\n#     def __init__(self, val=0, left=None, right=None):\n#         self.val = val\n#         self.left = left\n#         self.right = right\nclass Solution:\n    def maxDepth(self, root: Optional[TreeNode]) -> int:\n        if not root:\n            return 0\n        stack = [(root, 1)]\n\n        ans = 0\n        while stack:\n            node, depth = stack[-1]\n            stack.pop()\n            if node.left == None and node.right == None:\n                ans = max(ans, depth)\n                continue\n            if node.left:\n                stack.append((node.left,  depth+1))\n            if node.right:\n                stack.append((node.right, depth+1))\n        return ans\n        ",
        },
      ],
      mistakes: [
        {
          status: 'Runtime Error',
          date: '2022-11-25',
          passed: '2 / 39',
          testcase: '输入: [] | 报错: member access within null pointer of type struct TreeNode',
          whatWentWrong: 'C 语言递归函数开头直接写 if (!root->left && !root->right) return 1;，漏掉了最核心的空树基例 if (!root) return 0;。当输入为空树 [] 时立刻解引用空指针触发段错误。',
          howFixed: '立刻在函数首行补上 if (!root) return 0; 兜底空树输入，此后空树和空孩子都能安全收口。',
          snippet: 'int maxDepth(struct TreeNode* root){\n    if (!root->left && !root->right) return 1;\n    int l, r;',
        },
        {
          status: 'Wrong Answer',
          date: '2022-11-25',
          passed: '9 / 39',
          testcase: '输入: [1,2] | 输出: 128 | 预期: 2',
          whatWentWrong: '补上空树判断后，在函数里声明了未初始化的局部变量 int l, r;，且只在对应孩子非空时才赋值。遇到只有左孩子的 [1,2] 时，r 从未被写入而保留了栈上垃圾值 128，导致 (l > r) ? l : r 离奇输出 128！',
          howFixed: 'C/C++ 局部变量必须显式初始化 int l = 0, r = 0;，更优做法是删掉多余的叶子特判，直接递归左右后返回 1 + max(l, r) 让空节点统一返 0。',
          snippet: 'int l, r;\nif (root->left) l = maxDepth(root->left) + 1;\nif (root->right) r = maxDepth(root->right) + 1;\n\nreturn (l > r) ? l : r;',
        },
      ],
      comparison: {
        myStyle: '2025 年 Python3 显式栈迭代 DFS 拿下 0 ms 击败 100%，入口先判空且主动携带 depth，完全免疫极深偏斜树的递归栈溢出。',
        optimalDiff: '你的显式栈是自顶向下传参视角，代码 16 行且需要单独判断叶子；简洁最优解用 5 行后序递归 1 + max(left, right)，纯函数无状态，更是后续直径与最大路径和等树形 DP 的地基。',
        recommendation: '工业防爆栈用你的显式栈很棒；但刷树形 DP（如 #543 直径、#110 平衡树）必须把 5 行后序递归练成肌肉记忆，两套视角相得益彰。',
      },
    },
    filmScript: {
      act1: {
        badge: '二叉树深度 · 树形 DP 地基',
        goal: '目标：求从根到最远叶子的节点数（本题 = 3）',
        visual: {
          type: 'tree-paths',
          nodes: [3, 9, 20, null, null, 15, 7],
          tones: { 0: 'sage', 1: 'sand', 2: 'sage', 5: 'sage', 6: 'sand' },
          paths: [
            { indices: [0, 2, 5], tone: 'sage', label: '最长 3 个节点' },
          ],
        },
        bottleneck: [
          '显式收集所有根叶路径再数长度，徒增拷贝开销',
          '父节点根本不关心路径长相，只关心左右有多深',
        ],
        brute: {
          title: '收集全部根叶路径',
          hint: 'paths = all_root_to_leaf(root)',
          cost: 'O(n·h) 路径拷贝冗余',
          caption: '存整条路径没必要',
        },
        narration: [
          '第 104 题求二叉树最大深度，即从根 3 到最远叶子 15 经过的节点数，这里一共 3 层。',
          '把所有根叶路径都拷贝下来再数长度纯属浪费，其实父节点只关心左右子树各有多深。',
        ],
      },
      act2: {
        heading: '核心推导：自底向上后序汇总 1 + max(left, right)',
        visual: {
          type: 'tree-paths',
          nodes: [3, 9, 20, null, null, 15, 7],
          tones: { 0: 'coral', 1: 'sky', 2: 'mustard', 5: 'sage', 6: 'sage' },
          badges: { 1: 'd=1', 5: 'd=1', 6: 'd=1', 2: '1+1=2', 0: '1+max(1,2)=3' },
        },
        sideCard: {
          title: '最优子结构递推',
          rows: [
            { text: '空节点 → 返回 0', tone: 'sky' },
            { text: '叶子 → 1+max(0,0)=1', tone: 'sage' },
            { text: '节点 20 → 1+1 = 2', tone: 'mustard' },
            { text: '根 3 → 1+max(1,2)=3', tone: 'coral' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '极简基例：空树统一返 0，叶子自然算得 1，彻底免去额外叶子特判',
        },
        narration: [
          '最大深度满足天然的树形最优子结构：每棵子树的高度等于左右较高一侧再加自己这一层。',
          '最巧妙的收敛是把空节点统一定义为 0，叶子 9、15、7 就会自然算出 1，不用写任何叶子特判。',
          '自底向上接力，20 汇总得 2，根 3 取较大值加一直接得 3。',
        ],
      },
      act3Intro: '看 [3,9,20,null,null,15,7]，对照五行后序代码走一遍。',
      act4: {
        heading: '边界压测：L3 漏写空根基例只判叶子必崩溃',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：空树 [] 或单边树 [1, 2]（右空）',
          miniVisual: {
            type: 'tree-paths',
            nodes: [1, 2, '∅'],
            tones: { 0: 'sand', 1: 'sage', 2: 'coral' },
            badges: { 2: '访问.left崩!' },
          },
          failMsg: '空节点直接访问 root.left 抛空指针 RE！',
          wrong: {
            tag: 'L3 只判叶子漏空根（曾踩 RE）',
            lines: [
              'if not root.left and not root.right:',
              '    return 1  # 空树/空右孩必崩!',
            ],
          },
          right: {
            tag: 'L3-7 正解（空返 0，叶子自然得 1）',
            lines: [
              'if not root: return 0',
              '# 无需判叶: 左右空皆返0',
              'return 1 + max(left, right)',
            ],
            note: '空节点返 0 亦杜绝未初始化变量野值',
          },
        },
        narration: [
          '写基例最容易踩坑：若第 3 行只判叶子返回 1 而漏了 if not root，遇空树或单边树 [1, 2] 的空右孩，访问 root.left 当场崩溃。',
          '只守住空节点返回 0，叶子自然算出 1 加 0 等于 1，最简也最稳。',
        ],
      },
      act5: {
        badge: '识别信号：树高/子树最值汇聚 · 迁移 #110/#543',
        formula: '0 if not root else 1 + max(left, right)',
        verdict: '时间 O(n) · 空间 O(h)',
        narration: [
          '看到求树高或子树信息自底向上汇总，立刻写空返 0、非空返 1 加左右较大值。',
          '时间 O(n)、栈空间 O(h)，是判断平衡树和求直径的共同地基。',
        ],
      },
    },
  },

  {
    id: 226,
    pitfall: 'Python 元组并行赋值可一行安全交换，但换回 C++/Java 务必先暂存旧左指针防顺序赋值覆盖；此外绝不能套中序遍历“先翻左→再交换→再翻新右”，否则同一子树会被翻两遍还原。',
    videoOutro: '翻转二叉树你跨 C、C++ 和 Python3 四次提交全部一次通过，还写下“递归交换左右子树”的精炼备注，用并行赋值零毫秒过关。复习牢记避开中序翻重坑、C++ 换指针记得暂存，时间 O(n)，空间 O(h)。',
    personal: {
      stats: {
        total: 4,
        accepted: 4,
        failed: 0,
        breakdown: {},
        langs: ['Python3', 'C++', 'C'],
        lastDate: '2025-07-09',
      },
      hasOwnComment: true,
      intuitionCue: '你的原版备注：“递归交换左右子树”——一句并行赋值把翻好的右子树挂到左边、翻好的左子树挂到右边，后序收拢零临时变量。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-07-09',
          runtime: '0 ms',
          memory: '17.4 MB',
          percentile: '击败 100% 时间',
          approach: '先短路空节点与叶子节点直接返回，再借助 Python 并行赋值一句完成“递归翻转右子树赋给左指针、递归翻转左子树赋给右指针”的后序原地交换，0 ms 满分过关。',
          code: "# Definition for a binary tree node.\n# class TreeNode:\n#     def __init__(self, val=0, left=None, right=None):\n#         self.val = val\n#         self.left = left\n#         self.right = right\nclass Solution:\n    def invertTree(self, root: Optional[TreeNode]) -> Optional[TreeNode]:\n        if root == None or (root.left == None and root.right == None):\n            return root\n        \n        root.left, root.right = self.invertTree(root.right), self.invertTree(root.left)\n\n        return root",
        },
      ],
      mistakes: [
        {
          onceAc: true,
          status: '一次通过',
          date: '2025-07-09',
          passed: '',
          testcase: '',
          whatWentWrong: '巧用 Python 并行赋值一句完成左右子树反转与互换，既杜绝顺序赋值覆盖旧指针又顺手剪枝叶子节点，跨 C/C++/Python3 四次提交全胜。',
          howFixed: '切回 C++/Java 时没有元组并行赋值，务必先保存 tmp = root->left 或调用 std::swap；同时切忌误用中序遍历顺序交换，会把原左子树换到右侧后再翻一遍还原。',
        },
      ],
      comparison: {
        myStyle: '跨 C/C++/Python3 四连胜且 2025 版 0 ms 击败 100%，后序并行赋值配合叶子剪枝极其干净利落。',
        optimalDiff: '你是后序先翻子树再交叉挂回，简洁最优解是前序先交换指针再递归左右，两者时空复杂度完全相同（O(n) / O(h)）；最优解省去了叶子双空判断，分支更精简。',
        recommendation: '你的后序一行并行赋值已经堪称教科书级别，直接沿用即可；面试时若被追问“为什么中序不行”或“如何迭代不爆栈”，顺手答出 BFS 队列版就满分。',
      },
    },
    filmScript: {
      act1: {
        badge: '二叉树镜像 · 原地指针交换',
        goal: '目标：沿中轴左右镜像 → [4, 7, 2, 9, 6, 3, 1]',
        visual: {
          type: 'tree-paths',
          nodes: [4, 2, 7, 1, 3, 6, 9],
          tones: { 0: 'mustard', 1: 'sky', 3: 'sky', 4: 'sky', 2: 'coral', 5: 'coral', 6: 'coral' },
          badges: { 1: '左子树', 2: '右子树' },
        },
        bottleneck: [
          '按层展开成数组再反转重建，白白多耗 O(n) 节点空间',
          '其实左右孩子指针本身就牵着整棵子树，无需搬值',
        ],
        brute: {
          title: '层序展开重建新树',
          hint: 'level_order -> reverse -> rebuild',
          cost: 'O(n) 重建节点冗余',
          caption: '原地改指针更轻',
        },
        narration: [
          '第 226 题要把二叉树沿中轴彻底左右镜像，把 4、2、7 这棵树翻成 4、7、2。',
          '层序展开到数组再重建新树既占空间又繁琐，其实根本不需要搬运任何节点值。',
        ],
      },
      act2: {
        heading: '核心推导：每个节点互换左右指针，子树整体搬家',
        visual: {
          type: 'tree-paths',
          nodes: [4, 7, 2, 9, 6, 3, 1],
          tones: { 0: 'mustard', 1: 'coral', 3: 'coral', 4: 'coral', 2: 'sky', 5: 'sky', 6: 'sky' },
          badges: { 0: '①7↔2', 1: '②9↔6', 2: '③3↔1' },
        },
        sideCard: {
          title: '为什么不能用中序？',
          rows: [
            { text: '前序：先换再翻左、右 ✓', tone: 'sage' },
            { text: '后序：先翻左、右再换 ✓', tone: 'sage' },
            { text: '中序：翻左→换→翻新右 ✕', tone: 'coral' },
            { text: '旧左被翻两次还原！', tone: 'coral' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '核心不变量：整树镜像 ⇔ 每个节点的左右指针恰互换一次（前序/后序皆可）',
        },
        narration: [
          '因为孩子指针连着整棵子树，交换根 4 的左右指针，整棵红子树和蓝子树就瞬间对调。',
          '再递归去把 7 下方的 6 和 9、2 下方的 1 和 3 各自互换，一趟遍历就原地镜像。',
          '前序和后序都能保证每点只换一次，唯独中序会把换到右边的旧左子树再翻回原样。',
        ],
      },
      act3Intro: '看 [4,2,7,1,3,6,9]，对照前序递归代码逐点交换。',
      act4: {
        heading: '边界压测：L5 写成两行顺序赋值会丢掉左子树！',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：[4, 2, 7]（翻转后应为 [4, 7, 2]）',
          miniVisual: {
            type: 'tree-paths',
            nodes: [4, 7, 7],
            tones: { 0: 'mustard', 1: 'coral', 2: 'coral' },
            badges: { 1: '覆盖掉2!', 2: '变成双7!' },
          },
          failMsg: '先赋 left=right 覆盖掉 2，整棵树变成双 7！',
          wrong: {
            tag: 'L5 两行顺序赋值（丢左子树 WA）',
            lines: [
              'root.left = root.right  # 节点2被覆盖!',
              'root.right = root.left  # 右也变成7!',
            ],
          },
          right: {
            tag: 'L5 正解（并行元组赋值防覆盖）',
            lines: [
              'root.left, root.right = root.right, root.left',
            ],
            note: 'C++/Java 无并行赋值需暂存 tmp；切忌用中序',
          },
        },
        narration: [
          '拿最小三节点树 [4, 2, 7] 压测第 5 行：若写成两行顺序赋值，第一行就把原左孩子 2 覆盖没了，第二行只会让左右双双指向 7。',
          'Python 务必用一行并行赋值，换 C++ 或 Java 记得用临时变量暂存，同时避开中序。',
        ],
      },
      act5: {
        badge: '识别信号：二叉树左右镜像 · 迁移 #101/#951',
        formula: 'root.left, root.right = root.right, root.left',
        verdict: '时间 O(n) · 空间 O(h)',
        narration: [
          '看到二叉树镜像翻转，立刻想前序或后序原地并行互换左右指针。',
          '时间 O(n)、栈空间 O(h)，防极深爆栈可改 BFS 队列，迁移第 101 题。',
        ],
      },
    },
  },

  {
    id: 101,
    pitfall: '镜像递归必须同时比对外侧与内侧两对孩子；你 2024 年 C++ 就因复制粘贴连写了两次 (left, right) 漏检内侧导致 149/199 WA，且遇空务必用 left is right 判齐结构。',
    videoOutro: '你 2024 年写 C++ 曾因复制粘贴连写了两次外侧递归，把内侧配对直接漏掉，在 149 个用例后翻车；2025 年 Python3 用 left is right 零毫秒满分通关。记住外配外、内配内，时间 O(n)，空间 O(h)。',
    personal: {
      stats: {
        total: 7,
        accepted: 6,
        failed: 1,
        breakdown: { 'Wrong Answer': 1 },
        langs: ['Python3', 'C++', 'C'],
        lastDate: '2025-07-09',
      },
      hasOwnComment: false,
      intuitionCue: '沿中轴对折后，外侧配外侧 (left.left, right.right)、内侧配内侧 (left.right, right.left)，复制递归行时务必一眼核对两组交叉下标！',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-07-09',
          runtime: '0 ms',
          memory: '17.5 MB',
          percentile: '击败 100% 时间',
          approach: '先判空根返回 True，再定义镜像双指针递归 help(left, right)：遇空用 left is right 一步收口双空真单空假，再逻辑与短路核验根值相等、外侧对与内侧对，0 ms 满分过关。',
          code: "# Definition for a binary tree node.\n# class TreeNode:\n#     def __init__(self, val=0, left=None, right=None):\n#         self.val = val\n#         self.left = left\n#         self.right = right\nclass Solution:\n    def isSymmetric(self, root: Optional[TreeNode]) -> bool:\n        if not root:\n            return True\n\n        def help(left, right):\n            if left is None or right is None:\n                return left is right\n            return left.val == right.val and help(left.left, right.right) and help(left.right, right.left)\n            \n        return help(root.left, root.right)",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2024-08-17',
          passed: '149 / 199',
          testcase: '输入: [2,3,3,4,5,null,4] | 输出: true | 预期: false',
          whatWentWrong: 'C++ 返回行因复制粘贴写成了两次 help(root1->left, root2->right)，彻底漏掉了内侧配对 (root1->right, root2->left)！导致 [2,3,3,4,5,null,4] 只验了外侧两个 4 就误判为 true。',
          howFixed: '立刻把后半段改为 help(root1->right, root2->left) 补齐内侧交叉核验；2025 年 Python3 版更精炼成一行 left is right 判空加外内双交叉，0 ms 满分。',
          snippet: 'if (root1->val != root2->val) return false;\nreturn help(root1->left, root2->right) && help(root1->left, root2->right);',
        },
      ],
      comparison: {
        myStyle: '2025 年 Python3 AC 用 left is right 一步收口双空与单空，逻辑与三项合取短路剪枝，0 ms 击败 100%，代码审美和简洁最优解几乎一字不差。',
        optimalDiff: '你的最新版与最优解完全等价（仅多了顶部两行 if not root: return True，最优解压成 return not root or mirror(...) 一行），均达 O(n) 时间与 O(h) 空间。',
        recommendation: '你的 Python3 版已经是满分解法，直接留作标准模板；写交叉递归行时养成默念“外左配右、内右配左”的复核习惯，永不再犯复制粘贴笔误。',
      },
    },
    filmScript: {
      act1: {
        badge: '二叉树轴对称 · 结构与值双校验',
        goal: '目标：判断整棵树沿中轴对折后是否完全重合',
        visual: {
          type: 'tree-paths',
          nodes: [1, 2, 2, 3, 4, 4, 3],
          tones: { 0: 'mustard', 1: 'sky', 3: 'sky', 4: 'sky', 2: 'sage', 5: 'sage', 6: 'sage' },
          badges: { 0: '中轴根', 1: '左半', 2: '右半' },
        },
        bottleneck: [
          '中序判回文在重复值 [1,2,2,2,∅,2] 会直接误判',
          '先深拷贝翻转右子树再比对又多耗 O(n) 建树开销',
        ],
        brute: {
          title: '中序数组判回文',
          hint: 'arr = inorder(root); arr == arr[::-1]',
          cost: '丢空位结构 必误判',
          caption: '重复值下直接击穿',
        },
        narration: [
          '第 101 题判断二叉树是否沿中轴对称，要求对折后结构和数值完全重合。',
          '用中序数组判回文在重复值下会丢失空位结构而误判，拷树翻转又白花 O(n) 空间。',
        ],
      },
      act2: {
        heading: '核心推导：双指针反方向同步，外配外、内配内',
        visual: {
          type: 'tree-paths',
          nodes: [1, 2, 2, 3, 4, 4, 3],
          tones: { 0: 'sand', 1: 'sky', 2: 'sky', 3: 'coral', 6: 'coral', 4: 'sage', 5: 'sage' },
          paths: [
            { indices: [3, 1, 0, 2, 6], tone: 'coral', label: '外侧 a.left ↔ b.right' },
            { indices: [4, 1, 0, 2, 5], tone: 'sage' },
          ],
          badges: { 1: 'a', 2: 'b', 3: '外3', 6: '外3' },
        },
        sideCard: {
          title: 'mirror(a, b) 四步',
          rows: [
            { text: '① 判空：a is b', mono: true, tone: 'mustard' },
            { text: '② 根值：a.val == b.val', mono: true },
            { text: '③ 外侧 (a.left, b.right)', tone: 'coral' },
            { text: '④ 内侧 (a.right, b.left)', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '对称不变量：一空一非空用 a is b 立刻判假，非空则交叉递归外侧与内侧',
        },
        narration: [
          '对称不是单棵树的性质，而是左右两棵子树互为镜像，用双指针 a、b 反方向同步走即可。',
          '遇空先用 a is b 一步收口双空为真、单空为假，值相等后再交叉核验外侧两个 3 和内侧两个 4。',
          '既不改树也不建副本，遇不匹配立刻短路剪枝。',
        ],
      },
      act3Intro: '看 [1,2,2,3,4,4,3]，双指针如何交叉核验外侧与内侧。',
      act4: {
        heading: '边界压测：L7-8 同向配对会把同构树误判成对称！',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：[1, 2, 2, null, 3, null, 3]（应返 False）',
          miniVisual: {
            type: 'tree-paths',
            nodes: [1, 2, 2, null, 3, null, 3],
            tones: { 0: 'sand', 1: 'sky', 2: 'sky', 4: 'coral', 6: 'coral' },
            badges: { 1: 'a', 2: 'b', 4: '右3', 6: '右3' },
          },
          failMsg: '两棵子树都右挂 3，同向比 (a.R, b.R) 误判 True！',
          wrong: {
            tag: 'L7-8 误写同向配对（混淆 #100）',
            lines: [
              'mirror(a.left, b.left) and',
              'mirror(a.right, b.right)  # 判成相同树!',
            ],
          },
          right: {
            tag: 'L7-8 正解（外配外、内配内交叉）',
            lines: [
              'mirror(a.left, b.right) and',
              'mirror(a.right, b.left)',
            ],
            note: '亦防复制连写两次外侧漏检内侧（曾踩 WA）',
          },
        },
        narration: [
          '拿左右两个 2 都只在右侧挂 3 的反例压测：若第 7、8 行误写成同向比 left 配 left、right 配 right，会当成相同树误判为真。',
          '务必交叉写外侧左配右、内侧右配左，也防复制粘贴漏掉内侧分支。',
        ],
      },
      act5: {
        badge: '识别信号：双子树镜像/同构对比 · 迁移 #100/#572',
        formula: 'a is b · (a.L, b.R) and (a.R, b.L)',
        verdict: '时间 O(n) · 空间 O(h)',
        narration: [
          '看到二叉树对称或双树对比，立刻用双指针函数：先 a is b 判空，再外配外、内配内。',
          '时间 O(n)、栈空间 O(h)，改同向即可秒切第 100 题相同树。',
        ],
      },
    },
  },

  {
    id: 543,
    pitfall: '切忌既设 ans=-1 又提前 return 叶子节点——你 2025 年就因此跳过单节点树 [1] 的更新输出 -1（104/106 WA）；另外更新答案用左右之和 l+r，向上返回只能交单边 max(l,r)+1。',
    videoOutro: '你 2025 年写的注释特别准：“直径一定是经过某个节点左右最长路组成的”，唯一一次错是把 ans 设成负一又加了叶子早退，单节点树直接输出负一。改回 ans 等于零并去掉早退就全通，时间 O(n)，空间 O(h)。',
    personal: {
      stats: {
        total: 4,
        accepted: 3,
        failed: 1,
        breakdown: { 'Wrong Answer': 1 },
        langs: ['Python3', 'C++'],
        lastDate: '2025-07-09',
      },
      hasOwnComment: true,
      intuitionCue: '你的原版注释：“直径一定是经过某个节点的左边的最长路和右边的最长路组成的”——拐弯算 l + r 刷全局，向上只交单边 max(l, r) + 1。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-07-09',
          runtime: '7 ms',
          memory: '20.4 MB',
          percentile: '击败 21% 时间',
          approach: '用 nonlocal ans = 0 记录全局最大边数，后序辅助函数 help(root) 递归算出左右深度 l、r 后，顺手以 l + r 刷新 ans，向上仅返回单侧最长深度 max(l, r) + 1。',
          code: "# Definition for a binary tree node.\n# class TreeNode:\n#     def __init__(self, val=0, left=None, right=None):\n#         self.val = val\n#         self.left = left\n#         self.right = right\nclass Solution:\n    def diameterOfBinaryTree(self, root: Optional[TreeNode]) -> int:\n        # 直径一定是经过某个节点的左边的最长路和右边的最长路组成的\n        ans = 0\n\n        def help(root):\n            nonlocal ans\n            # 返回经过root的最长路\n            if root is None:\n                return 0\n            l, r = help(root.left), help(root.right)\n            ans = max(ans, l + r)\n            return max(l, r) + 1\n        \n        help(root)\n\n        return ans\n        \n",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2025-07-09',
          passed: '104 / 106',
          testcase: '输入: [1] | 输出: -1 | 预期: 0',
          whatWentWrong: '把 ans 设为 -1，又在 help 里加了叶子早退分支 return 1；遇单节点树 [1] 时根节点直接早退，根本没走到 ans = max(ans, l + r)，结果返回了初值 -1！',
          howFixed: '把 ans 初值改为合法最小直径 0，并删除多余的叶子早退分支，让所有非空节点统一经过 ans = max(ans, l + r) 更新，立刻 106/106 全过。',
          snippet: 'if root is None:\n    return 0\nif root.left is None and root.right is None:\n    return 1\nl, r = help(root.left), help(root.right)',
        },
      ],
      comparison: {
        myStyle: '代码顶部的思路注释直击树形 DP 拐点本质，修掉单节点边界后结构极度干净，与最优解逐行同构，仅 12 行核心代码搞定。',
        optimalDiff: '你的最终 AC 与简洁最优解逐行同构（同样 O(n) 时间与 O(h) 栈空间）；唯一可微调处是把内部注释“经过 root 的最长路”改成“从 root 向下的单侧最大高度”，概念更精准。',
        recommendation: '这套“拐弯更新全局 + 向上返回单链”骨架就是 LC 124 二叉树最大路径和的直系母版，牢记初值取 0、别多加叶子早退跳过更新即可。',
      },
    },
    filmScript: {
      act1: {
        badge: '树形路径 DP · 任意两点最长边数',
        goal: '目标：找任意两点间最长路径边数（可不经根节点）',
        visual: {
          type: 'tree-paths',
          nodes: [1, 2, 3, 4, 5],
          tones: { 0: 'sage', 1: 'sage', 2: 'sage', 3: 'sage', 4: 'mustard' },
          paths: [
            { indices: [2, 0, 1, 3], tone: 'sage', label: '3 条边' },
          ],
          badges: { 4: '经节点 2 也可 3 边' },
        },
        bottleneck: [
          '每把一个节点当拐点就重算子树高度，重复访问',
          '遇退化偏斜树直接飙到 O(n²)；且不能只看根节点',
        ],
        brute: {
          title: '枚举拐点重算树高',
          hint: 'for u: maxDepth(u.L)+maxDepth(u.R)',
          cost: 'O(n²) 重复求高超时',
          caption: '每点重扫子树太慢',
        },
        narration: [
          '第 543 题求二叉树任意两点间的最长边数，像这棵树 4 经 2、1 到 3 一共 3 条边，且路径未必经过根。',
          '对每个节点都重算一遍左右树高会重复扫描，偏斜树直接退化到 O(n²)。',
        ],
      },
      act2: {
        heading: '核心推导：拐点左右相加刷全局，向上只交单臂',
        visual: {
          type: 'tree-paths',
          nodes: [1, 2, 3, 4, 5],
          tones: { 0: 'sky', 1: 'coral', 2: 'sand', 3: 'coral', 4: 'coral' },
          paths: [
            { indices: [3, 1, 4], tone: 'coral', label: '拐点2: L+R=2' },
          ],
          badges: { 3: 'h=1', 4: 'h=1', 1: '传单臂 h=2', 2: 'h=1', 0: 'L+R=3 ✓' },
        },
        sideCard: {
          title: '拐弯与上传严格分离',
          rows: [
            { text: '拐弯刷直径：left + right', tone: 'coral' },
            { text: '向上返单臂：1+max(L,R)', tone: 'sky' },
            { text: '若上传 L+R 路径会分叉！', tone: 'mustard' },
            { text: '一次后序同时算出', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '树形路径 DP 心法：在每个节点处用 left + right 刷 best，向上仅返回单侧高度',
        },
        narration: [
          '任意路径必有唯一最高拐点，经过它的最长边数正好等于左右子树高度之和。',
          '于是在一次后序求高度里顺手用 left 加 right 刷新全局 best：例如在节点 2 拐弯拼出 2 条边。',
          '但返回给父节点时只能挑更长单臂加 1，传两边和路径就会分叉。',
        ],
      },
      act3Intro: '看 [1,2,3,4,5]，后序归程如何在节点 2 和根 1 刷新直径。',
      act4: {
        heading: '边界压测：L10 只算根处 left + right 为何会错？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：左子树宽深、右子树为空（直径不经根！）',
          miniVisual: {
            type: 'tree-paths',
            nodes: [1, 2, null, 4, 5, null, null, 6, null, null, 7],
            tones: { 0: 'sand', 1: 'coral', 3: 'coral', 4: 'coral', 7: 'coral', 10: 'coral' },
            paths: [{ indices: [7, 3, 1, 4, 10], tone: 'coral' }],
            badges: { 0: '根仅3边', 1: '拐点2有4边!' },
          },
          failMsg: '只算根的 L+R 得 3，漏掉子树内部拐点 2 的 4 条边！',
          wrong: {
            tag: '只算根处左右高（漏子树最长路）',
            lines: [
              '# 误以为直径必经根节点:',
              'return height(root.left) + height(root.right)',
            ],
          },
          right: {
            tag: 'L10-11 正解（每点刷 best + 返单臂）',
            lines: [
              'best = max(best, left + right)',
              'return 1 + max(left, right)',
            ],
            note: '另防 WA：best 初始取 0，勿加叶子早退跳过更新',
          },
        },
        narration: [
          '拿右子树为空、左子树又深又宽的反例压测：最长路 6 经 4、2、5 到 7 有 4 条边，根本不经过根 1，只算根处左右高只会错得 3。',
          '必须每个节点都更新 best，同时把 best 初值设成 0 且不加叶子早退，单节点树才不会漏更。',
        ],
      },
      act5: {
        badge: '识别信号：树中任意两点最值路径 · 迁移 #124',
        formula: 'best=max(best, L+R) · 返 1+max(L,R)',
        verdict: '时间 O(n) · 空间 O(h)',
        narration: [
          '看到二叉树任意两点最长路，立刻套后序拐点模板：全局刷左右相加，向上只交单臂。',
          '时间 O(n)、栈空间 O(h)，把边权换成点权直接迁移第 124 题。',
        ],
      },
    },
  },
]
