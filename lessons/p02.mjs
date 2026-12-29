// Batch 02 Personal Forensics + 5-Act Tablet-Sketch Film Scripts
// Problems: #239, #76, #53, #56, #189, #238, #41, #73, #54, #48
export default [
  {
    id: 239,
    pitfall: '队列存数值时，左端滑出必须用 popleft() 而非 pop()（你曾误弹队尾致过期最大值滞留 WA），且队尾须用严格大于以保留重复极大值；改存下标则直接按 q[0] <= i - k 判过期更防呆。',
    videoOutro: '你之前提交踩过两个经典坑：先是漏写队首滑出淘汰，补上后又手误写成 pop 弹错了队尾。记住队首用 popleft 踢过期、队尾用 pop 踢弱者，每个元素至多进出一次，时间 O(n)，空间 O(k)。',
    personal: {
      stats: {
        total: 6,
        accepted: 4,
        failed: 2,
        breakdown: { 'Wrong Answer': 2 },
        langs: ['Python3', 'C++'],
        lastDate: '2025-04-20',
      },
      hasOwnComment: false,
      intuitionCue: '像打擂台排座次：新来更壮的直接把队尾弱者挤下台，队首老大一旦超龄（滑出窗口）立刻从左边清退，台头永远是当前最强。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-04-20',
          runtime: '185 ms',
          memory: '31.2 MB',
          percentile: '击败 58% 时间',
          approach: '用双端队列 d 直接存元素值并保持非严格递减（队尾用严格 x > d[-1] 保留重复最大值）；当窗口左界滑出 nums[i - k] == d[0] 时用 d.popleft() 淘汰队首，每步记录 d[0] 最后切片 ans[k-1:] 返回。',
          code: "class Solution:\n    def maxSlidingWindow(self, nums: List[int], k: int) -> List[int]:\n        ans = []\n        d = collections.deque()\n        for i, x in enumerate(nums):\n            if i - k >= 0 and nums[i - k] == d[0]:\n                d.popleft()\n            while len(d) and x > d[-1]:\n                d.pop()\n            d.append(x)\n            # print(d)\n            ans.append(d[0])\n        return ans[k-1:]",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2025-04-20',
          passed: '20 / 51',
          testcase: '输入: [1,-1], k=1 | 输出: [1,1] | 预期: [1,-1]',
          whatWentWrong: '直接写了 for i in nums 只做队尾单调弹出，完全没有跟踪下标和清理滑出窗口左界的旧元素，导致过期的 1 一直赖在队首 d[0] 里。',
          howFixed: '改为 enumerate(nums) 遍历，并在队尾淘汰前先判断 i - k >= 0 且 nums[i - k] == d[0] 时弹出队首过期值。',
          snippet: 'for i in nums:\n    while len(d) and i > d[-1]:\n        d.pop()\n    d.append(i)\n    ans.append(d[0])',
        },
        {
          status: 'Wrong Answer',
          date: '2025-04-20',
          passed: '22 / 51',
          testcase: '输入: [7,2,4], k=2 | 输出: [7,7] | 预期: [7,4]',
          whatWentWrong: '补上了左界滑出条件 nums[i - k] == d[0]，但手误把队首弹出写成了 d.pop()（弹了队尾的 2！），过期的 7 依然留在队首导致第 2 个窗口错输出 7。',
          howFixed: '仅用 40 秒把该行 d.pop() 改成 d.popleft() 从队列左侧清退过期最大值，立刻 51/51 全部通过。',
          snippet: 'if i - k >= 0 and nums[i - k] == d[0]:\n    d.pop()\nwhile len(d) and x > d[-1]:\n    d.pop()',
        },
      ],
      comparison: {
        myStyle: '队列 d 直接存数值而非下标，并用严格大于保留重复极大值来保证按值 popleft 不误删，最后 ans[k-1:] 切片省去循环内 if 判断，写法很简洁。',
        optimalDiff: '标准最优解队列 q 存下标而非数值：直接靠 q[0] <= i - k 判过期，队尾用 <= 淘汰相等旧值，避免重复元素堆积且免去末尾整表切片拷贝。',
        recommendation: '你的存值法复杂度已达 O(n)/O(k)，但务必牢记“存值配严格 >、队首必用 popleft()”；若面试担心重复值绕弯，优先切到存下标模板更防呆。',
      },
    },
    filmScript: {
      act1: {
        badge: '单调队列 · n ≤ 10⁵（动态极值）',
        goal: '目标：窗口长 k = 3 逐格右滑，求每窗最大值',
        visual: {
          type: 'array-tape',
          label: 'nums',
          cells: [1, 3, -1, -3, 5],
          tones: ['sand', 'sage', 'sand', 'sand', 'coral'],
          verdictTag: '[3,3,5]',
          spans: [
            { from: 0, to: 2, on: 'cell', dir: 'down', text: '窗1 [1,3,-1] → max = 3', tone: 'sage' },
            { from: 1, to: 3, on: 'cell', dir: 'down', text: '窗2 [3,-1,-3] → max = 3', tone: 'sky' },
            { from: 2, to: 4, on: 'cell', dir: 'down', text: '窗3 [-1,-3,5] → max = 5', tone: 'coral' },
          ],
        },
        bottleneck: [
          '相邻两窗共享 k−1 个数，每窗重扫 k 格极度浪费',
          '只记单个最大值不行：3 滑出左界后无法 O(1) 找接班人',
        ],
        brute: {
          title: '每窗重扫 k 个数',
          hint: 'max(nums[i:i+k]) for i in range(n-k+1)',
          cost: 'O(nk) ≈ 10¹⁰ 次超时',
          caption: '重复扫描 · 无法 O(1) 接班',
        },
        narration: [
          '第 239 题求长为 k 的窗口每右滑一格的最大值。例子里三段窗口依次输出 3、3、5。',
          '相邻窗口共享 k 减 1 个数，每窗重扫耗时 O(nk) 必超时；只记一个最大值，它滑出窗口后也无法立刻找接班人。',
        ],
      },
      act2: {
        heading: '核心推导：双端队列「踢过期 + 踢弱者」',
        visual: {
          type: 'stack-queue-machine',
          mode: 'deque',
          slots: [
            { val: '3', sub: 'i=1 过期出左', tone: 'sky' },
            { val: '-1', sub: 'i=2 被5挤出', tone: 'coral' },
            { val: '-3', sub: 'i=3 被5挤出', tone: 'coral' },
          ],
        },
        sideCard: {
          title: '为何能永久淘汰旧弱者',
          rows: [
            { text: '若 j < i 且 nums[j] ≤ nums[i]' },
            { text: '新值既更大、又更晚过期', tone: 'sky' },
            { text: '旧弱者永无翻身机会', tone: 'coral' },
            { text: '队首 q[0] 恒为当前最大', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '单调队列存下标、对应值严格递减：队尾踢小值，队头踢出窗，每元素仅进出一次',
        },
        narration: [
          '如果旧元素既比新来的小、又比它更早离开窗口，就永远赢不了，直接从队尾永久淘汰。',
          '当下标 4 的 5 进窗时，队首下标 1 刚好过期从左边弹出，队尾的负 3 和负 1 全被 5 挤走，5 立刻登顶。',
          '每个下标至多进出队列各一次，均摊直接降到 O(n)。',
        ],
      },
      act3Intro: '拿同一组 1、3、负 1、负 3、5，对照右侧单调队列代码走一遍。',
      act4: {
        heading: '边界压测：L8 把 popleft() 写成 pop() 会怎样？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：nums = [7, 2, 4], k = 2（预期 [7, 4]）',
          miniVisual: {
            type: 'array-tape',
            label: 'nums',
            cells: [7, 2, 4],
            tones: ['coral', 'sand', 'sage'],
            pointers: { 0: '过期7', 2: 'i=2' },
            spans: [
              { from: 1, to: 2, on: 'cell', dir: 'down', text: '窗 [2, 4] 错读过期队首 7 !', tone: 'coral' },
            ],
          },
          failMsg: 'pop() 错弹队尾 2，过期 7 赖在队首错输出 [7, 7]！',
          wrong: {
            tag: 'L7-8 弹错端（曾踩 WA）',
            lines: [
              'if q and q[0] <= i - k:',
              '    q.pop()      # 弹掉队尾!',
            ],
          },
          right: {
            tag: 'L7-8 正解（队首清过期）',
            lines: [
              'if q and q[0] <= i - k:',
              '    q.popleft()  # 踢队首',
            ],
            note: '队列存下标用 i−k 判过期，比存值更防重复值误删',
          },
        },
        narration: [
          '代码走通了，但第 8 行常把 popleft 错写成 pop。拿 7、2、4 且 k 为 2 压测：pop 会弹走队尾 2，过期 7 赖在队首错返 7、7。',
          '务必牢记左端 popleft 踢过期、右端 pop 踢弱者。',
        ],
      },
      act5: {
        badge: '识别信号：滑动窗口动态极值 · 迁移 #739',
        formula: 'q[0]<=i−k 弹左 · nums[q[-1]]<=x 弹右',
        verdict: '时间 O(n) · 空间 O(k)',
        narration: [
          '看到滑动窗口动态极值，立刻想单调双端队列：队首踢过期、队尾踢弱者。',
          '每下标只进出一次，时间 O(n)、空间 O(k)，同源迁移第 739 题。',
        ],
      },
    },
  },

  {
    id: 76,
    pitfall: '你在这题踩过 8 次坑，核心就是三个雷区：别用 multiset 整表判等致 TLE、更新最短窗必须放进 while 收缩循环内而非伸完才记、且只能按“全部覆盖”驱动左缩而非按单字符超量盲缩。',
    videoOutro: '这道题你前后提交十五次、踩过八次坑：从 multiset 整表比较超时，到伸完就更新漏掉收缩后的更短解，再到按单字符超量盲缩误删必需字母。2026 年的 diff 加 cnt_s 写法已经彻底收敛，时间 O(m+n)，空间 O(1)。',
    personal: {
      stats: {
        total: 15,
        accepted: 7,
        failed: 8,
        breakdown: { 'Wrong Answer': 6, 'Time Limit Exceeded': 2 },
        langs: ['Python3', 'C++'],
        lastDate: '2026-04-24',
      },
      hasOwnComment: true,
      intuitionCue: '你 2024 年的注释直指本质：「伸？一直伸，直到含有 t 的所有元素；缩？缩到失去至少一个 t 中的元素」——只需把“更新答案”从伸完后挪进缩的过程中，就能次次精准夹出最短窗。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2026-04-24',
          runtime: '163 ms',
          memory: '19.6 MB',
          percentile: '击败 39% 时间',
          approach: '用 diff = Counter(t) 记录各字符净缺口，用标量 cnt_s 统计已达标字符种类数（目标 cnt_t = len(diff.keys())）。右移扩窗当 diff 降到 0 时 cnt_s += 1；一旦 cnt_s == cnt_t 就进入 while 边刷新 min_len/ans 边左缩，直到某字符 diff 回正使 cnt_s -= 1。',
          code: "class Solution:\n    def minWindow(self, s: str, t: str) -> str:\n        left = right = 0\n        diff = Counter(t)\n\n        cnt_s = 0\n        cnt_t = len(diff.keys())\n\n        min_len = 0x3f3f3f3f\n        ans = \"\"\n\n        while right < len(s):\n            diff[s[right]] -= 1\n            if diff[s[right]] == 0:\n                cnt_s += 1\n            while cnt_s == cnt_t:\n                if right - left + 1 < min_len:\n                    min_len = right - left + 1\n                    ans = s[left: left + min_len]\n                diff[s[left]] += 1\n                if diff[s[left]] > 0:\n                    cnt_s -= 1\n                left += 1\n            right += 1\n        \n        return ans\n",
        },
      ],
      mistakes: [
        {
          status: 'Time Limit Exceeded',
          date: '2024-04-21',
          passed: '265 / 268',
          testcase: '输入: 第 266/268 组超长字符串 s 与 t | 结果: 超时',
          whatWentWrong: '用三张 unordered_multiset<char> 存频次，在 while (S != T) 中每扫一字符就做整表判等与反复 count/insert/erase，长串下复杂度和哈希开销爆炸。',
          howFixed: '先用定长 vector<int>(130) 替代 multiset，最终在 2026 年改用 Counter diff 加单个标量 cnt_s == cnt_t 实现 O(1) 判覆盖。',
          snippet: 'unordered_multiset<char> S, T, todo;\nwhile (r < s.size() && S != T) {\n    if (S.count(hh) == T.count(hh)) todo.insert(hh);\n    else S.insert(hh);\n}',
        },
        {
          status: 'Wrong Answer',
          date: '2024-04-21',
          passed: '136 / 268',
          testcase: '输入: s = "ab", t = "b" | 输出: "ab" | 预期: "b"',
          whatWentWrong: '按自己注释“在伸完之后更新”，把 minlen 更新放到了 while (l < r && S == T) 收缩循环外面；结果 "ab" 伸完记了长度 2，随后左缩到 "b" 时压根没再次更新答案。',
          howFixed: '把最短窗口长度与起点更新挪进 while 收缩循环内部，每次合法左移前都实时刷新最优区间。',
          snippet: 'if (r - l < minlen && S == T) minlen = r - l, idx = l;\nwhile (l < r && S == T) {\n    char hh = s[l ++ ];\n    if (!T[hh]) continue;\n}',
        },
        {
          status: 'Wrong Answer',
          date: '2025-04-20',
          passed: '194 / 268',
          testcase: '输入: s = "aaaaaaaaaaaabbbbbcdd", t = "abcdd" | 输出: "" | 预期: "abbbbbcdd"',
          whatWentWrong: '用 while C[c] > ref[c] or s[left] not in ref 盲目左缩：当多余的 b 触发超量时，左指针一口气把前面唯一的必需字母 a 也踢出了窗口，导致最终全串覆盖失败返回空串。',
          howFixed: '2026 年改为标准“全覆盖驱动左缩”框架 while cnt_s == cnt_t:，只在仍完整覆盖 t 时才尝试右移 left，彻底杜绝误删必需字符。',
          snippet: 'while C[c] > ref[c] or s[left] not in ref.keys():\n    C[s[left]] -= 1\n    left += 1\nif all(ref[x] <= C[x] for x in ref.keys()) and (i - left + 1) < anslen:',
        },
      ],
      comparison: {
        myStyle: '2026 年版本已从早年三张表/整表比较蜕变为单张 diff 表加种类达标计数 cnt_s == cnt_t，结构干净直白，一举跨过前两年所有坑。',
        optimalDiff: '标准解用总缺口字符数 missing（初值 len(t)）替代种类计数，且循环内只记 (start, best) 直到最后切片一次，避免循环中重复构造子串 ans。',
        recommendation: '你 2026 年的 diff + cnt_s 骨架已经完全达标最优复杂度，复习直接背它；只需顺手把 ans = s[left:...] 改成只存起点和长度、末尾切片一次即可提速。',
      },
    },
    filmScript: {
      act1: {
        badge: '伸缩滑窗 · m, n ≤ 10⁵（频次覆盖）',
        goal: '目标：在 s="ABAAC" 中找含 t="AC" 的最短子串',
        visual: {
          type: 'array-tape',
          label: 's',
          cells: ['A', 'B', 'A', 'A', 'C'],
          tones: ['sand', 'sand', 'sand', 'sage', 'sage'],
          verdictTag: '最短 "AC"',
          spans: [
            { from: 0, to: 4, on: 'cell', dir: 'down', text: '全段 "ABAAC" 覆盖但长 5', tone: 'sky' },
            { from: 3, to: 4, on: 'cell', dir: 'down', text: '最优 "AC" 长 2 ✓', tone: 'sage' },
          ],
        },
        bottleneck: [
          '枚举所有 [l, r] 重算频次对比 t → 大量重复统计',
          '若每步扫整张字符表判覆盖，超长串直接超时',
        ],
        brute: {
          title: '暴力枚举子串 + 比表',
          hint: 'for l: for r: Counter(s[l:r+1]) >= t',
          cost: 'O(m²·|Σ|) 严重超时',
          caption: '区段重扫 · 整表比对太慢',
        },
        narration: [
          '第 76 题在 s 里找含 t 全部字符的最短子串。例子 ABAAC 覆盖 AC 的最短段是末尾 AC。',
          '暴力枚举起止点再比对频次高达 O(m²)；滑窗若每步都扫一遍整张字母表，也要白白多花几十倍时间。',
        ],
      },
      act2: {
        heading: '核心推导：右扩归零缺口 → 左缩榨干富余',
        visual: {
          type: 'array-tape',
          label: '窗口',
          cells: ['A', 'B', 'A', 'A', 'C'],
          tones: ['coral', 'coral', 'coral', 'sage', 'sage'],
          pointers: { 3: 'left', 4: 'right' },
          spans: [
            { from: 0, to: 2, on: 'cell', dir: 'down', text: 'left 连续踢富余', tone: 'coral' },
            { from: 3, to: 4, on: 'cell', dir: 'down', text: 'missing=0 紧锁', tone: 'sage' },
          ],
        },
        sideCard: {
          title: '单标量 O(1) 判覆盖',
          rows: [
            { text: 'need[c] > 0 还缺 · < 0 富余' },
            { text: '有效命中 → missing -= 1', tone: 'sky' },
            { text: 'missing == 0 → while 左缩', tone: 'sage' },
            { text: 'need 回正 → 破覆盖停缩', tone: 'coral' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '口诀：右扩直到 missing == 0，再在 while 内边记最短边左缩',
        },
        narration: [
          '用 need 记各字符净缺口，负数表示富余，配总缺口标量 missing 就能 O(1) 判覆盖。',
          'right 扩到 C 使 missing 归零后，循环右移 left 踢掉前面多余的 A 和 B，刚破覆盖即停，双指针线性扫完。',
        ],
      },
      act3Intro: '拿 ABAAC 和 AC，对照右侧代码走一遍右扩左缩。',
      act4: {
        heading: '边界压测：为什么更新 best 必须放在 L14 循环内？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：s = "ab", t = "b"（预期 "b"）',
          miniVisual: {
            type: 'array-tape',
            label: 's',
            cells: ['a', 'b'],
            tones: ['coral', 'sage'],
            pointers: { 0: 'L=0', 1: 'R=1' },
            spans: [
              { from: 0, to: 1, on: 'cell', dir: 'down', text: '伸完记 "ab" 长 2', tone: 'coral' },
              { from: 1, to: 1, on: 'cell', dir: 'down', text: '缩成 "b" 却未更新!', tone: 'sage' },
            ],
          },
          failMsg: '只在伸完记一次 "ab"，左缩后的 "b" 被漏掉！',
          wrong: {
            tag: 'L14-17 放在循环外（曾踩 WA）',
            lines: [
              'if missing == 0 and right - left + 1 < best:',
              '    start, best = left, right - left + 1',
              'while missing == 0: ...  # 只缩窗，漏刷 best!',
            ],
          },
          right: {
            tag: 'L14-17 正解（缩前每次刷新）',
            lines: [
              'while missing == 0:',
              '    size = right - left + 1',
              '    if size < best: start, best = left, size',
            ],
            note: '且只按全覆盖触发左缩，末尾再一次性切片防拷贝',
          },
        },
        narration: [
          '代码走通了，但第 14 到 17 行常把更新答案写在收缩外。拿 ab 找 b 压测，伸完只记 ab，左缩成 b 却漏刷新。',
          '务必把更新 start 和 best 锁进 while 内部，每次踢左端前先记录最短窗。',
        ],
      },
      act5: {
        badge: '识别信号：含重复字符最短覆盖 · 迁移 #438',
        formula: 'missing==0 → while 内更新 best → 左缩',
        verdict: '时间 O(m+n) · 空间 O(1)',
        narration: [
          '看到含重复字符的最短覆盖子串，用净缺口表配总缺口标量，在 while 内边记最短边左缩。',
          '时间 O(m 加 n)、空间 O(1)，同源模板迁移第 438 题。',
        ],
      },
    },
  },

  {
    id: 53,
    pitfall: '你踩过的两个 WA 正是本题最经典的两大雷区：一是在状态转移里多写了个 0 允许空子数组，导致全负数 [-1] 错返 0；二是 ans 错设成正无穷或忘了返回 ans 而误返末项 f[n-1]。',
    videoOutro: '你之前两次 WA 踩得很有代表性：一次是忘了返回全局最优而错返末项 f[n-1]，另一次是在 max 里多塞了个 0 导致全负数 [-1] 错返 0。去掉 dp 数组改用单变量滚动，就是时间 O(n)、空间 O(1) 的标准 Kadane。',
    personal: {
      stats: {
        total: 7,
        accepted: 5,
        failed: 2,
        breakdown: { 'Wrong Answer': 2 },
        langs: ['Python3', 'C++'],
        lastDate: '2025-04-20',
      },
      hasOwnComment: true,
      intuitionCue: '你的原版 DP 状态定义注释非常精准：「以 nums[i] 结尾的子数组的，和的最大值」——咬死“必须选 nums[i] 且非空”，既不会错加 0 兜底，也不会误把末项当全局最优。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-04-20',
          runtime: '131 ms',
          memory: '32 MB',
          percentile: '击败 5% 时间',
          approach: '开长度 n+1 的 DP 数组 f，设 f[i+1] 表示以 nums[i] 结尾的最大子数组和，递推 f[i+1] = max(f[i] + x, x)，同步用负无穷初始化的 ans 追踪全局最大值并返回。',
          code: "class Solution:\n    def maxSubArray(self, nums: List[int]) -> int:\n        # 以 nums[i] 结尾的子数组的，和的最大值\n        f = [0] * (len(nums) + 1)\n        ans = -0x3f3f3f3f\n        for i, x in enumerate(nums):\n            f[i + 1] = max(f[i] + x, x)\n            ans = max(ans, f[i + 1])\n        return ans\n        ",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2024-04-21',
          passed: '94 / 210',
          testcase: '输入: [-2,1,-3,4,-1,2,1,-5,4] | 输出: 5 | 预期: 6',
          whatWentWrong: '同时踩了两处低级失误：一是把 ans 误初始化成正无穷 0x3f3f3f3f 而非负数，二是末尾居然 return f[nums.size()-1]（只返回了以末元素结尾的和 5）而没返回全局最大值 6。',
          howFixed: '将 ans 改为负初值（或 nums[0]）并在循环结束后正确返回 ans，覆盖全部结尾位置中的最大值。',
          snippet: 'int f[100010], ans = 0x3f3f3f3f;\nf[0] = nums[0];\nfor (int i = 1; i < nums.size(); i ++ ) f[i] = max(nums[i], nums[i] + f[i-1]), ans = max(ans, f[i]);\nreturn f[nums.size()-1];',
        },
        {
          status: 'Wrong Answer',
          date: '2025-03-05',
          passed: '195 / 210',
          testcase: '输入: [-1] | 输出: 0 | 预期: -1',
          whatWentWrong: '状态转移误写成 f[i + 1] = max(f[i]+nums[i], nums[i], 0)，多放进去一个 0 等价于允许选“空子数组”，遇到全负数 [-1] 时 f[1] 被拉成 0 直接答错。',
          howFixed: '删去多余的 , 0，严格写 f[i + 1] = max(f[i] + x, x) 确保每个状态都非空且以当前元素结尾。',
          snippet: 'for i, x in enumerate(nums):\n    f[i + 1] = max(f[i]+nums[i], nums[i], 0)\n    ans = max(ans, f[i + 1])',
        },
      ],
      comparison: {
        myStyle: '严格按照自己注释的状态定义写显式数组 f[i+1] = max(f[i] + x, x)，逻辑清晰可读，f[0] = 0 恰好令首项 max(0 + x, x) = x 正确起步。',
        optimalDiff: '最优 Kadane 把整个长度为 n+1 的 f 数组压成单个滚动变量 end，且用 nums[0] 初始化 best 防极端负值，省下 O(n) 内存并显著提速（你当前仅击败 5% 时间）。',
        recommendation: '先按你注释里的 f[i] 状态写出递推，面试时顺手把 f[i+1] 和 f[i] 压成一个变量 end 并把初值改为 nums[0]，立省 O(n) 空间与大量列表读写耗时。',
      },
    },
    filmScript: {
      act1: {
        badge: 'Kadane DP · n ≤ 10⁵（非空连续和）',
        goal: '目标：找出和最大的「非空连续子数组」',
        visual: {
          type: 'array-tape',
          label: 'nums',
          cells: [-2, 1, -3, 4, -1, 2],
          tones: ['coral', 'sand', 'coral', 'sage', 'coral', 'sage'],
          verdictTag: '最大和 = 5',
          spans: [
            { from: 3, to: 5, on: 'cell', dir: 'down', text: '最优段 [4, -1, 2] = 5 ✓', tone: 'sage' },
            { from: 3, to: 4, on: 'cell', dir: 'down', text: '见 -1 就断只得 4', tone: 'coral' },
          ],
        },
        bottleneck: [
          '中间混有 -1：不能见负数就停（4−1+2 = 5 更大）',
          '无法用经典滑窗，枚举所有区间 [l, r] 耗时 O(n²)',
        ],
        brute: {
          title: '暴力枚举起点与终点',
          hint: 'for l in range(n): for r in range(l, n):',
          cost: 'O(n²) ≈ 10¹⁰ 次超时',
          caption: '重算公共前缀 · 负段反复拖累',
        },
        narration: [
          '第 53 题求含负数数组里最大的非空连续子数组和。例子里答案是 4、负 1、2，总和等于 5。',
          '遇到负 1 不能立刻断开，否则会错过后面的 2；但双重循环枚举全部区间会 O(n²) 超时。',
        ],
      },
      act2: {
        heading: '核心推导：按结尾分状态，负前段果断重启',
        visual: {
          type: 'array-tape',
          label: 'end',
          cells: [-2, 1, -2, 4, 3, 5],
          tones: ['coral', 'sky', 'coral', 'sage', 'sage', 'sage'],
          pointers: { 3: '重启!', 5: '峰值5' },
          spans: [
            { from: 0, to: 2, on: 'cell', dir: 'down', text: '前段 < 0 甩掉', tone: 'coral' },
            { from: 3, to: 5, on: 'cell', dir: 'down', text: '正余额 3 接 2 得 5', tone: 'sage' },
          ],
        },
        sideCard: {
          title: '走到 x 只有二选一',
          rows: [
            { text: '状态：必以 x 结尾的最大和' },
            { text: 'end < 0 → 甩包袱重启 x', tone: 'coral' },
            { text: 'end > 0 → 续命 end + x', tone: 'sage' },
            { text: 'end = max(x, end + x)', tone: 'sky', mono: true },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '前段为负立刻抛弃，从当前 nums[i] 单独重启（切勿强行置 0）',
        },
        narration: [
          '把子问题定义成必须以当前元素结尾的最大和 end，走到新数 x 只有接上前段或自己重启两种选择。',
          '走到 4 时前段累计为负 2 只会拖后腿，果断甩掉以 4 重启；走到负 1 余额仍剩正 3，留住它才能接上末尾 2 拿到峰值 5。',
        ],
      },
      act3Intro: '拿同一组数组，对照右侧八行 Kadane 代码逐步追踪。',
      act4: {
        heading: '边界压测：为什么 L3/L6 绝不能用 0 兜底？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：nums = [-8, -2, -3]（预期 -2）',
          miniVisual: {
            type: 'array-tape',
            label: 'nums',
            cells: [-8, -2, -3],
            tones: ['coral', 'sage', 'coral'],
            pointers: { 1: '应返 -2' },
            spans: [
              { from: 0, to: 2, on: 'cell', dir: 'down', text: '全负数非空最优是 [-2]，绝非 0 !', tone: 'coral' },
            ],
          },
          failMsg: '初值设 0 或 max 塞入 0 放行空段，错返回 0！',
          wrong: {
            tag: 'L3/L6 混入 0（曾踩 WA）',
            lines: [
              'end = best = 0',
              'end = max(x, end + x, 0)',
            ],
          },
          right: {
            tag: 'L3/L6 正解（首项起步非空）',
            lines: [
              'end = best = nums[0]',
              'end = max(x, end + x)',
            ],
            note: '末尾须返回全局峰值 best，绝不能错返末项 end',
          },
        },
        narration: [
          '代码走通了，但第 3 行和第 6 行最容易混入 0。拿全负数负 8、负 2、负 3 压测：初值设 0 或在 max 里多塞 0，都会放行空子数组错返 0。',
          '务必用 nums[0] 初始化并只比 x 与 end 加 x，末尾返回全局 best。',
        ],
      },
      act5: {
        badge: '识别信号：非空连续子数组最大和 · 迁移 #152',
        formula: 'end=max(x,end+x) · best=max(best,end)',
        verdict: '时间 O(n) · 空间 O(1)',
        narration: [
          '看到连续子数组最大和，立刻想 Kadane 滚动 DP：首项初始化、负前段重启、全程记峰值。',
          '时间 O(n)、空间 O(1)，变体迁移第 152 题乘积最大子数组。',
        ],
      },
    },
  },

  {
    id: 56,
    pitfall: '你本题两刷全部一次通过，复习重点防两处手滑：一是维护临时 (l, r) 游标时别在循环结束后漏掉最后一次 ans.append([l, r])，二是大区间包小区间时右端必须取 max 而非直接覆盖。',
    videoOutro: '这道题你 C++ 和 Python 两遍全部一次通关！你用游标 l、r 配合排序贪心和循环后补收尾写得很稳；若想更防漏掉末段，也可以直接操作结果末尾 ans[-1]。记住端点相接也算重叠，时间 O(n log n)，空间 O(n)。',
    personal: {
      stats: {
        total: 2,
        accepted: 2,
        failed: 0,
        breakdown: {},
        langs: ['Python3', 'C++'],
        lastDate: '2025-04-20',
      },
      hasOwnComment: false,
      intuitionCue: '把区间想象成桌上一根根散落的木棍：先按左端从左往右排好队，后一根的左头只要沾着前一根就粘成更长的木棍，隔出空隙就封存旧棍另起一根。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-04-20',
          runtime: '9 ms',
          memory: '21.3 MB',
          percentile: '击败 26% 时间',
          approach: '先 intervals.sort() 按左端点升序排列，用游标 (l, r) 追踪当前合并段；遍历每个区间，若 x[0] > r 就把 [l, r] 写入 ans 并重开新段，否则用 r = max(r, x[1]) 延伸右端，循环结束后补录最后一段 [l, r]。',
          code: "class Solution:\n    def merge(self, intervals: List[List[int]]) -> List[List[int]]:\n        intervals.sort()\n        ans = []\n\n        l, r = intervals[0][0], intervals[0][1]\n        for i, x in enumerate(intervals):\n            if x[0] > r:\n                ans.append([l, r])\n                l = x[0]\n                r = x[1]\n            else:\n                r = max(r, x[1])\n        ans.append([l, r])\n        return ans\n        ",
        },
      ],
      mistakes: [
        {
          onceAc: true,
          status: '一次通过',
          date: '2025-04-20',
          passed: '',
          testcase: '',
          whatWentWrong: 'C++ 与 Python 两刷全部零失误通过！你先 intervals.sort() 按左端排序，再用游标 (l, r) 维护当前合并段、遇重叠取 r = max(r, x[1]) 并循环后补收尾段，所有关键边界一次写齐。',
          howFixed: '隔久复写时最容易忘的是两处：一是循环结束后漏掉最后一段 ans.append([l, r])，二是完全包含如 [[1,10],[2,3]] 时错把 r = max(r, x[1]) 写成直接赋值 r = x[1]。',
        },
      ],
      comparison: {
        myStyle: '先初始化当前活动区间 (l, r)，断开时落袋旧段、循环末统一补录最后一段，变量语义一目了然且零多余嵌套。',
        optimalDiff: '标准写法省去了单独的 (l, r) 变量和末行补录，直接比较 start > ans[-1][1] 并原地改写 ans[-1][1] = max(...)，少 3 行且不依赖循环后收尾。',
        recommendation: '你的两刷一次过写法已是最优 O(n log n) 复杂度；若想面试少记一条“别忘末尾补 append”，也可切到直接更新 ans[-1][1] 的栈顶写法。',
      },
    },
    filmScript: {
      act1: {
        badge: '区间排序贪心 · n ≤ 10⁴（闭区间）',
        goal: '目标：将乱序重叠或相接的闭区间全部连成一片',
        visual: {
          type: 'interval-timeline',
          domain: [0, 13],
          bars: [
            { start: 8, end: 10, row: 0, label: '① 8-10', tone: 'sky' },
            { start: 1, end: 3, row: 1, label: '② 1-3', tone: 'mustard' },
            { start: 10, end: 12, row: 1, label: '③ 10-12', tone: 'sky' },
            { start: 2, end: 6, row: 2, label: '④ 2-6', tone: 'coral' },
          ],
        },
        bottleneck: [
          '输入乱序：第 ④ 段 [2,6] 隔着两段才回头跟 ② [1,3] 重叠',
          '任意已扫片段都无法提前封存，只能两两反复判交',
        ],
        brute: {
          title: '暴力两两判交建图',
          hint: 'for i: for j: if overlap(i, j): merge',
          cost: 'O(n²) ≈ 10⁸ 次超时',
          caption: '顺序散乱 · 无法提前封存',
        },
        narration: [
          '第 56 题要合并所有重叠或端点相接的闭区间。看原输入顺序，第 4 段 2 到 6，隔着一段才回头跟 1 到 3 重叠。',
          '乱序下随时会有后面的区间杀回来吞并前面，暴力两两判交不仅逻辑混乱，还会退化到 O(n²) 超时。',
        ],
      },
      act2: {
        heading: '核心推导：按左端点升序，重叠段必然紧邻',
        visual: {
          type: 'interval-timeline',
          domain: [0, 13],
          bars: [
            { start: 1, end: 3, row: 0, label: '1-3', tone: 'sky' },
            { start: 2, end: 6, row: 1, label: '2-6', tone: 'sky' },
            { start: 8, end: 10, row: 0, label: '8-10', tone: 'mustard' },
            { start: 10, end: 12, row: 1, label: '10-12', tone: 'mustard' },
          ],
          merged: [
            { start: 1, end: 6, label: '[1, 6]' },
            { start: 8, end: 12, label: '[8, 12]' },
          ],
        },
        sideCard: {
          title: '左端有序的封存性质',
          rows: [
            { text: '先 intervals.sort() 按左端排' },
            { text: 'start > 右界 → 前段永封存', tone: 'sky' },
            { text: 'start ≤ 右界 → 重叠或相接', tone: 'sage' },
            { text: '右端取 max(右界, end)', tone: 'coral' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '铁律：按左端排序后，新起点大过末尾右界就新开，否则右端取 max',
        },
        narration: [
          '先按左端点升序排好队，所有能合并的区间必然紧挨在一起。当 8 严格大于前段右界 6 时，后续起点只会更大，1 到 6 永久封存。',
          '而 10 等于 10 属于闭区间端点相接，同样合并并把右端拉长到 12，单遍扫完。',
        ],
      },
      act3Intro: '拿同一组四个区间，对照右侧十行代码走一遍排序合并。',
      act4: {
        heading: '边界压测：为什么 L9 必须取 max 不能直接赋值？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：[[1, 6], [2, 4]]（预期 [[1, 6]]）',
          miniVisual: {
            type: 'interval-timeline',
            domain: [0, 7],
            bars: [
              { start: 1, end: 6, row: 0, label: '[1, 6]', tone: 'sage' },
              { start: 2, end: 4, row: 1, label: '[2, 4]', tone: 'coral' },
            ],
            merged: [
              { start: 1, end: 4, label: '错缩成 [1,4]!' },
            ],
          },
          failMsg: '直接赋 end=4，大区间 [1, 6] 被硬生生砍短！',
          wrong: {
            tag: 'L9 直接覆盖右端（包含关系翻车）',
            lines: [
              'else:',
              '    ans[-1][1] = end',
            ],
          },
          right: {
            tag: 'L9 正解（保留更远右界）',
            lines: [
              'else:',
              '    ans[-1][1] = max(ans[-1][1], end)',
            ],
            note: '端点相接如 [1,4] 与 [4,5] 须用严格 > 判断开',
          },
        },
        narration: [
          '代码走通了，但第 9 行合并时极易直接把右端赋成 end。拿完全包含反例 1 到 6 和 2 到 4 压测，直接覆盖会把大区间错砍成 1 到 4。',
          '务必用 max 保留更远右界，且第 6 行用严格大于判断开，保证端点相接也正确合并。',
        ],
      },
      act5: {
        badge: '识别信号：乱序区间重叠合并 · 迁移 #435',
        formula: 'sort → start>R 新开 · 否则 max(R, end)',
        verdict: '时间 O(n log n) · 空间 O(n)',
        narration: [
          '看到重叠区间合并，先按左端点排序，新起点大过末尾右界就封存新开，否则右端取较大值。',
          '排序主导时间 O(n log n)，同源区间贪心迁移第 435 题。',
        ],
      },
    },
  },

  {
    id: 189,
    pitfall: '写三次翻转法第一行务必先写 k %= len(nums)！你 2025 年就因漏写取余，在 nums = [-1], k = 2 上直接触发 IndexError 越界崩溃；另外原地修改题无需 return 新数组。',
    videoOutro: '你 2025 年写三次翻转其实只差一行取余：漏了 k 模 n 遇到单元素数组和 k 等于 2 直接 IndexError 越界，补上一行立刻 3 毫秒击败 99.99% 通过。牢记先取余再全翻、前翻、后翻，时间 O(n)，空间 O(1)。',
    personal: {
      stats: {
        total: 5,
        accepted: 3,
        failed: 2,
        breakdown: { 'Runtime Error': 1, 'Compile Error': 1 },
        langs: ['Python3', 'C++'],
        lastDate: '2025-04-21',
      },
      hasOwnComment: false,
      intuitionCue: '把一排书分成前段 A 和末尾 k 本 B：先把整架书左右倒转变成反 B 接反 A，再把前 k 本和后段各自倒回来，负负得正原地完成搬家。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-04-21',
          runtime: '3 ms',
          memory: '25.3 MB',
          percentile: '击败 100% 时间',
          approach: '先用 k = k % len(nums) 归一化步数，定义双指针闭区间原地翻转函数 rev(nums, l, r)，依次翻转 [0, n-1]、[0, k-1] 与 [k, n-1]，在 O(n) 时间与 O(1) 额外空间内原地完成轮转。',
          code: "class Solution:\n    def rotate(self, nums: List[int], k: int) -> None:\n        \"\"\"\n        Do not return anything, modify nums in-place instead.\n        \"\"\"\n        k = k % len(nums)\n        def rev(nums, l, r):\n            while l < r:\n                nums[l], nums[r] = nums[r], nums[l]\n                l += 1\n                r -= 1\n            \n        rev(nums, 0, len(nums) - 1)\n        rev(nums, 0, k - 1)\n        rev(nums, k, len(nums) - 1)\n        return nums",
        },
      ],
      mistakes: [
        {
          status: 'Compile Error',
          date: '2024-04-23',
          passed: '0 / 4',
          testcase: '编译错误: Line 12: expected \';\' after expression',
          whatWentWrong: '在 C++ 尝试把 O(n) 辅助数组改成环状替换（way 2）时，swap 语句末尾漏写分号；且单循环直接 swap(nums[i], nums[(i+k)%n]) 未按 gcd(n, k) 切分多环，逻辑本身也易覆盖错位。',
          howFixed: '补上分号并彻底舍弃多环边界易错的环状替换，改用对称、几乎零出错的三次原地翻转骨架原地解决。',
          snippet: 'for (int count = 0; count < nums.size(); count ++ ) {\n    swap(nums[i], nums[(i + k) % nums.size()])\n    i = (i + k) % nums.size();\n}',
        },
        {
          status: 'Runtime Error',
          date: '2025-04-21',
          passed: '4 / 38',
          testcase: '输入: nums = [-1], k = 2 | 报错: IndexError (rev(nums, 0, k - 1))',
          whatWentWrong: '三次翻转函数写得非常干净，唯独忘了在开头写 k = k % len(nums)；当 k > n（如 n=1, k=2）时 rev(nums, 0, 1) 直接访问越界下标 nums[1] 崩溃。',
          howFixed: '在 rotate 首行补上 k = k % len(nums)，立刻 38/38 通过且以 3 ms 击败 99.99% 时间。',
          snippet: 'rev(nums, 0, len(nums) - 1)\nrev(nums, 0, k - 1)\nrev(nums, k, len(nums) - 1)',
        },
      ],
      comparison: {
        myStyle: '2025 年的三次原地翻转实现极度利落，3 ms 击败近 100% 提交，闭区间双指针写法零多余分支。',
        optimalDiff: '与标准最优解几乎逐行一致，唯一微小区别是标准解靠闭包免传 nums、缓存 n = len(nums) 且按题目要求省略多余的 return nums。',
        recommendation: '你这套三次翻转骨架已是面试满分答案，复习只需死锁第一行 k %= len(nums) 和三段闭区间 [0,n-1]、[0,k-1]、[k,n-1]。',
      },
    },
    filmScript: {
      act1: {
        badge: '原地块翻转 · n ≤ 10⁵（O(1) 空间）',
        goal: '目标：把末尾 k = 2 项原地整体搬到数组最前面',
        visual: {
          type: 'array-tape',
          label: 'nums',
          cells: [10, 20, 30, 40, 50],
          tones: ['sky', 'sky', 'sky', 'coral', 'coral'],
          verdictTag: 'k = 2',
          spans: [
            { from: 0, to: 2, on: 'cell', dir: 'down', text: '前段 A 右移', tone: 'sky' },
            { from: 3, to: 4, on: 'cell', dir: 'down', text: '尾段 B 搬开头', tone: 'coral' },
          ],
        },
        bottleneck: [
          '开新数组按 (i+k)%n 拷贝很简单，但占 O(n) 额外空间',
          '若每次只右移 1 格重复 k 轮，O(nk) 直接超时',
        ],
        brute: {
          title: '逐格右移 / 开辅助数组',
          hint: 'for _ in range(k): shift_right_1(nums)',
          cost: 'O(nk) 超时 / O(n) 空间',
          caption: '无法同时满足 O(n) 与原地',
        },
        narration: [
          '第 189 题要求把数组末尾 k 个元素原地搬到开头。例子里 10 到 50 右移 2 位，要把 40、50 整块挪到前面。',
          '开新数组拷贝会占 O(n) 空间，逐格右移又要 O(nk) 超时，怎样原地 O(1) 一步到位？',
        ],
      },
      act2: {
        heading: '核心推导：逆序代数 (AB)ᴿ = BᴿAᴿ → 再各翻回 BA',
        visual: {
          type: 'array-tape',
          label: '原 AB',
          cells: [10, 20, 30, 40, 50],
          cutAfter: 3,
          tones: ['sky', 'sky', 'sky', 'coral', 'coral'],
          label2: '全翻',
          cells2: [50, 40, 30, 20, 10],
          cutAfter2: 2,
          tones2: ['coral', 'coral', 'sky', 'sky', 'sky'],
          crossNote: '两块已换位！再把左 k 项与右段各自翻回',
        },
        sideCard: {
          title: '三次闭区间翻转',
          rows: [
            { text: '① 全翻 [0, n-1] 得 BᴿAᴿ', tone: 'coral' },
            { text: '② 翻前 [0, k-1] 复原 B', tone: 'sage' },
            { text: '③ 翻后 [k, n-1] 复原 A', tone: 'sky' },
            { text: '负负得正 · 严格 O(1) 空间' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '口诀：先 k %= n 消整圈，再依次全翻、翻前 k 项、翻后 n−k 项',
        },
        narration: [
          '把数组看成前段 A 和末尾 k 项 B。先整体翻转一次，40、50 瞬间原地换到数组最前面，只是两块内部都变成了倒序。',
          '接着分别把前 k 项和后段各自再翻一次，两次翻转负负得正，零额外空间精准变成 40、50、10、20、30。',
        ],
      },
      act3Intro: '拿 10、20、30、40、50 配 k 等于 2，对照代码走一遍三翻。',
      act4: {
        heading: '边界压测：为什么 L4 漏写 k %= n 会直接崩溃？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：nums = [-1], k = 2（预期 [-1]）',
          miniVisual: {
            type: 'array-tape',
            label: 'nums',
            cells: [-1],
            tones: ['coral'],
            pointers: { 0: 'n=1' },
            spans: [
              { from: 0, to: 0, on: 'cell', dir: 'down', text: 'r=1 ≥ n 越界!', tone: 'coral' },
            ],
          },
          failMsg: 'k=2 > n=1 时 reverse(0, 1) 访问 nums[1] 触发 RE！',
          wrong: {
            tag: '漏写 L4 取余（曾踩 RE）',
            lines: [
              'n = len(nums)',
              'reverse(0, k - 1)  # k > n 越界!',
            ],
          },
          right: {
            tag: 'L3-4 正解（先归一化步数）',
            lines: [
              'n = len(nums)',
              'k %= n',
              'reverse(0, n - 1); reverse(0, k - 1)',
            ],
            note: 'k=0 或整倍数时 k%=n 得 0，首尾两翻自动抵消',
          },
        },
        narration: [
          '代码走通了，但进函数最容易漏写第 4 行的 k 取余 n。拿单元素负 1 配 k 等于 2 压测：reverse 0 到 1 会直接访问不存在的下标 1 崩溃。',
          '务必拿到 n 后立刻写 k 取余 n 消掉绕整圈步数，再按三段闭区间翻转。',
        ],
      },
      act5: {
        badge: '识别信号：O(1) 原地搬块轮转 · 迁移 #48',
        formula: 'k%=n → rev(0,n-1), (0,k-1), (k,n-1)',
        verdict: '时间 O(n) · 空间 O(1)',
        narration: [
          '看到原地轮转数组，第一行先对长度取余，再背全翻、翻前 k 项、翻后段三步口诀。',
          '时间 O(n)、空间 O(1)，同类原地翻转思维迁移第 48 题。',
        ],
      },
    },
  },

  {
    id: 238,
    pitfall: '你本题四连一次通过非常稳，复写时牢记两条细节：务必先写入 res[i] 再把 nums[i] 乘进累乘器以防把自己算进去；若借 res 预存后缀积，须先 copy() 保护原 nums 不被覆盖。',
    videoOutro: '这道题你四次提交全部一次通关，2025 年在输出数组末尾补哨兵 1 存后缀积、再正扫乘前缀积的技巧非常漂亮。复写只需记牢先更新答案再累乘当前元素，无需除法且天然兼容零，时间 O(n)，额外空间 O(1)。',
    personal: {
      stats: {
        total: 4,
        accepted: 4,
        failed: 0,
        breakdown: {},
        langs: ['Python3', 'C++'],
        lastDate: '2025-05-22',
      },
      hasOwnComment: false,
      intuitionCue: '把“除自己外所有数相乘”想象成左右两队接力：先让右边所有人把成绩传到你右手边，再从左往右边报左边累乘边和右手边相乘，不用除法连 0 都能丝滑通过。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-05-22',
          runtime: '27 ms',
          memory: '23.4 MB',
          percentile: '击败 59% 时间',
          approach: '巧妙构造 res = nums.copy() + [1]（末尾哨兵 1），先从右往左在 res[1..n-1] 就地算出后缀乘积，再从左往右用 pre_prod * res[i + 1] 写入答案并更新 pre_prod *= nums[i]，最后 pop() 去掉哨兵。',
          code: "class Solution:\n    def productExceptSelf(self, nums: List[int]) -> List[int]:\n        res = nums.copy() + [1]\n        pre_prod = 1\n\n        for i in range(len(nums) - 2, 0, -1):\n            res[i] *= res[i + 1]\n\n        for i in range(len(nums)):\n            res[i] = pre_prod * res[i + 1]\n            pre_prod *= nums[i]\n        \n        res.pop()\n        return res",
        },
      ],
      mistakes: [
        {
          onceAc: true,
          status: '一次通过',
          date: '2025-05-22',
          passed: '',
          testcase: '',
          whatWentWrong: 'C++ 与 Python 四次提交零失误！你巧妙在 res 末尾拼哨兵 [1]，先倒扫在 res[1..n-1] 存后缀积，再正扫用 pre_prod * res[i+1] 就地覆写答案并 pop 掉哨兵，O(1) 额外空间一步到位。',
          howFixed: '复写时盯紧两个顺序：第二遍必须先算 res[i] = pre_prod * res[i+1] 再乘入 pre_prod *= nums[i]，且用 nums.copy() 保护原数组避免后续累乘失真。',
        },
      ],
      comparison: {
        myStyle: '反向存后缀进 res 配合末尾哨兵 [1] 极其巧妙，第二遍直接 res[i] = pre_prod * res[i+1] 零分支，读右写左天然不冲突。',
        optimalDiff: '标准解方向正好镜像：首遍把严格前缀积写进定长 ans，次遍倒扫用标量 right 乘入 ans[i]，省去了 nums.copy() 与末尾拼接/pop。',
        recommendation: '两种写法都是严格的 O(n) 时间与 O(1) 额外空间；你自己的后缀哨兵法顺手且极简，若面试要求不额外拼接列表，用“先存前缀再倒乘 right”也很易记。',
      },
    },
    filmScript: {
      act1: {
        badge: '前后缀乘积 · n ≤ 10⁵（禁除法）',
        goal: '目标：不准用除法，算每个位置其余元素之积',
        visual: {
          type: 'array-tape',
          label: 'nums',
          cells: [2, 3, 4, 5],
          tones: ['sand', 'sand', 'coral', 'sand'],
          verdictTag: 'ans[2]=30',
          spans: [
            { from: 2, to: 2, on: 'cell', dir: 'down', text: '挖掉 4', tone: 'coral' },
            { from: 0, to: 3, on: 'cell', dir: 'down', text: '其余乘积 2 × 3 × 5 = 30', tone: 'sage' },
          ],
        },
        bottleneck: [
          '求全积再除以 nums[i]：题目明令禁用，且遇 0 直接除零崩溃',
          '对每个位置重乘其余 n−1 个数 → O(n²) 必然超时',
        ],
        brute: {
          title: '总积除自身 / 双层重乘',
          hint: 'prod(nums) // nums[i]  # 禁除且怕0',
          cost: 'O(n²) 超时 / 违禁除零',
          caption: '禁除法 · 含 0 崩溃 · 枚举超时',
        },
        narration: [
          '第 238 题求除自身外所有元素的乘积。例子里 2、3、4、5 挖掉下标 2 的 4，其余相乘得 30。',
          '题目严禁除法，遇 0 也会直接除零崩溃；暴力对每个位置重乘其余元素又会 O(n²) 超时。',
        ],
      },
      act2: {
        heading: '核心推导：挖掉 i = 严格左积 × 严格右积',
        visual: {
          type: 'array-tape',
          label: 'nums',
          cells: [2, 3, 4, 5],
          tones: ['sky', 'sky', 'coral', 'sage'],
          spans: [
            { from: 0, to: 3, on: 'cell', dir: 'up', text: 'ans[2] = 左积 6 × 右积 5 = 30', tone: 'coral' },
            { from: 0, to: 1, on: 'cell', dir: 'down', text: '左积 left = 6', tone: 'sky' },
            { from: 3, to: 3, on: 'cell', dir: 'down', text: '右积 right = 5', tone: 'sage' },
          ],
        },
        sideCard: {
          title: '复用 ans 省到 O(1)',
          rows: [
            { text: '① 正扫：ans[i] 存严格左积', tone: 'sky' },
            { text: '② 倒扫：标量 right 累乘', tone: 'sage' },
            { text: '先更新 ans[i]，再乘 nums[i]', tone: 'coral' },
            { text: '无除法，天然免疫任意个 0' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '铁律：两遍扫描均须「先用旧累乘更新 ans[i]，再把当前数乘入累乘器」',
        },
        narration: [
          '挖掉下标 i，剩下的数恰好断成严格在左和严格在右两半。以 4 为例，左积 6 乘右积 5 直接得 30，根本不用除法。',
          '先正扫把左积写进输出数组 ans，再倒扫用单个变量 right 累乘进 ans，额外空间压到 O(1)。',
        ],
      },
      act3Intro: '拿同一组 2、3、4、5，对照右侧代码走一遍正反两遍扫。',
      act4: {
        heading: '边界压测：含零输入为何绝不能用总积做除法？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：nums = [1, 0, 3, 4]（预期 [0,12,0,0]）',
          miniVisual: {
            type: 'array-tape',
            label: 'nums',
            cells: [1, 0, 3, 4],
            tones: ['sky', 'coral', 'sage', 'sage'],
            pointers: { 1: '遇 0 !' },
            spans: [
              { from: 0, to: 0, on: 'cell', dir: 'down', text: '左=1', tone: 'sky' },
              { from: 2, to: 3, on: 'cell', dir: 'down', text: '右=12 → 12 ✓', tone: 'sage' },
            ],
          },
          failMsg: '总积为 0 且 0 // 0 触发 ZeroDivisionError 崩溃！',
          wrong: {
            tag: '总积除以自身（违禁且除零 RE）',
            lines: [
              'total = math.prod(nums)   # 0',
              'ans[i] = total // nums[i] # 除零!',
            ],
          },
          right: {
            tag: 'L6-11 正解（先写后乘天然免疫 0）',
            lines: [
              'ans[i] = left; left *= x',
              'ans[i] *= right; right *= nums[i]',
            ],
            note: '务必先更新 ans[i] 再乘当前数，否则误乘自身',
          },
        },
        narration: [
          '代码走通了，拿含零反例 1、0、3、4 压测：若求总积再除以自身，下标 1 遇到 0 直接除零崩溃。',
          '而前后缀两遍扫无需除法，0 的左积 1 乘右积 12 自动得 12，其余位自动归零，记牢先写答案再乘自身。',
        ],
      },
      act5: {
        badge: '识别信号：除自身外结合运算 · 迁移 #42',
        formula: 'ans[i] = 左积(0..i-1) × 右积(i+1..n-1)',
        verdict: '时间 O(n) · 空间 O(1)',
        narration: [
          '看到除自身以外的结合运算，一律拆成严格左积与严格右积两遍扫，先更新答案再累乘自身。',
          '时间 O(n)、额外空间 O(1)，前后缀拆解思路迁移第 42 题。',
        ],
      },
    },
  },

  {
    id: 41,
    pitfall: '你踩过的两坑堪称教科书：判重须查目标槽 nums[x-1]==x 而非 x!=i+1，否则 [1,1] 死循环 TLE；且须按 f(x)=x-1 映射 1..n，改 f(x)=x 会丢掉 n（[2,1] 错返 2）。',
    videoOutro: '这题你踩过五次坑，集中在两处：2024 年只判当前错位没判目标重复，遇到 [1,1] 死循环超时；2025 年改成按 x 映射丢了数字 n，在 [2,1] 答错。牢记 x 减 1 归位加目标判重，时间 O(n)，空间 O(1)。',
    personal: {
      stats: {
        total: 9,
        accepted: 4,
        failed: 5,
        breakdown: { 'Wrong Answer': 4, 'Time Limit Exceeded': 1 },
        langs: ['Python3', 'C++'],
        lastDate: '2025-05-22',
      },
      hasOwnComment: true,
      intuitionCue: '你 2024 年的注释一针见血：「常数级别额外空间，其实是要利用好已有的空间；因为数字 ≥ 1，可以设计哈希函数 f(x) = x - 1，使得每个数字都在它应该在的位置上。」',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-05-22',
          runtime: '67 ms',
          memory: '28.5 MB',
          percentile: '击败 39% 时间',
          approach: '用单层 while i < len(nums) 做原地哈希置换：若 x 越出 [1, n] 或目标位已就位 nums[x-1] == x 就递增 i，否则原地交换把 x 送到下标 x-1；最后扫出首个 i != x-1 返回 i+1，全满则兜底返回 i+2。',
          code: "class Solution:\n    def firstMissingPositive(self, nums: List[int]) -> int:\n        i = 0\n        while i < len(nums):\n            x = nums[i]\n            if x <= 0 or x > len(nums) or nums[x-1] == x:\n                i += 1\n                continue\n\n            nums[nums[i]-1], nums[i] = nums[i], nums[nums[i]-1]\n        \n        for i, x in enumerate(nums):\n            if i != x-1:\n                return i+1 \n        \n        return i+2",
        },
      ],
      mistakes: [
        {
          status: 'Time Limit Exceeded',
          date: '2024-06-29',
          passed: '12 / 177',
          testcase: '输入: [1,1] | 预期: 2 | 结果: 超时（死循环）',
          whatWentWrong: '在 C++ 中只判断了当前位错位 now != idx + 1，未检查目标位是否已经放着相同值 nums[now - 1] != now；遇到 [1,1] 时 idx=1 的 1 与 idx=0 的 1 无限互换并 continue，直接死循环 TLE。',
          howFixed: '把跳过条件改为判断目标槽是否已就位 nums[x - 1] == x（同时隐含了 x == i + 1），遇到重复正数立刻跳过防死循环。',
          snippet: 'int now = nums[idx];\nif (now != idx + 1 && now >= 1 && now <= n) {\n    swap(nums[idx], nums[now - 1]);\n    continue;\n}',
        },
        {
          status: 'Wrong Answer',
          date: '2025-05-22',
          passed: '168 / 178',
          testcase: '输入: [2,1] | 输出: 2 | 预期: 3（当日连踩 4 次 WA）',
          whatWentWrong: '2025 年重写时改用 f(x) = x 直接把数放进下标 x 并过滤 x >= len(nums)，白白浪费了下标 0 槽位且把等于 n 的合法正数（如 [2,1] 中的 2）当越界丢弃，导致错返 2。',
          howFixed: '回归你 2024 年注释里的 f(x) = x - 1 映射（有效范围 1 <= x <= n 放进下标 x - 1），全满兜底返回 n + 1，立刻 178/178 通过。',
          snippet: 'if x < 0 or x >= len(nums) or nums[x] == x:\n    i += 1\n    continue\nnums[x], nums[i] = x, nums[x]',
        },
      ],
      comparison: {
        myStyle: '用单层 while 配合 continue 原地归位非常干净，且巧把 nums[nums[i]-1] 写在解包赋值左侧避开了 Python 链式赋值的先改下标雷区。',
        optimalDiff: '标准解显式引入临时下标 j = nums[i] - 1 做交换，彻底消除左右书写顺序隐患；并且兜底写 return n + 1 而非依赖循环残留变量 i + 2，可读性与鲁棒性更高。',
        recommendation: '死守你自己的“f(x) = x - 1 + 目标槽判重”铁律，但强烈建议把交换改成先算 j = x - 1 再 swap，避免哪天写反 nums[i], nums[nums[i]-1] 触发隐蔽死循环。',
      },
    },
    filmScript: {
      act1: {
        badge: '原地哈希置换 · O(n) 且 O(1) 空间',
        goal: '目标：找出未出现的最小正整数（长 n=4，答案必在 1..5）',
        visual: {
          type: 'array-tape',
          label: 'nums',
          cells: [3, 4, -1, 1],
          tones: ['sand', 'sand', 'coral', 'sand'],
          verdictTag: '缺 2 ✓',
          spans: [
            { from: 0, to: 3, on: 'cell', dir: 'down', text: '出现 1、3、4（-1 无效）→ 最小缺失正数 = 2', tone: 'sage' },
          ],
        },
        bottleneck: [
          '排序找缺口耗时 O(n log n) → 超出线性时间限制',
          '额外开哈希集合 set 占 O(n) → 违背 O(1) 空间限制',
        ],
        brute: {
          title: '排序 / 额外开 set',
          hint: 'sorted(nums) or set(nums)',
          cost: 'O(n log n) 或 O(n) 空间',
          caption: '时间与空间约束双重封死',
        },
        narration: [
          '第 41 题找未出现的最小正整数。例子 3、4、负 1、1 里最小缺口是 2。',
          '题目锁死 O(n) 时间加 O(1) 空间，排序和额外哈希表全被封死，只能把原数组自己当桶。',
        ],
      },
      act2: {
        heading: '核心推导：鸽巢锁范围 1..n，原地换回槽位 v−1',
        visual: {
          type: 'array-tape',
          label: '归位后',
          cells: [1, -1, 3, 4],
          tones: ['sage', 'coral', 'sage', 'sage'],
          pointers: { 0: '1✓', 1: '≠2!', 2: '3✓', 3: '4✓' },
          spans: [
            { from: 1, to: 1, on: 'cell', dir: 'down', text: '首错位 → 缺 2', tone: 'coral' },
            { from: 0, to: 3, on: 'cell', dir: 'down', text: '有效数 v ∈ [1, n] 原地换到下标 v−1', tone: 'sage' },
          ],
        },
        sideCard: {
          title: '为何嵌套 while 仍是 O(n)',
          rows: [
            { text: '鸽巢原理：答案必在 [1, n+1]' },
            { text: '有效数 v 换到目标槽 j = v−1', tone: 'sky' },
            { text: '每次交换至少永久固定 1 格', tone: 'sage' },
            { text: '全过程至多交换 n 次 → O(n)', tone: 'coral' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '铁律：把 1 ≤ v ≤ n 循环换回下标 v−1，首个 nums[i] ≠ i+1 即答案',
        },
        narration: [
          '长为 n 的数组答案必在 1 到 n 加 1 之间，把每个有效数 v 原地换回下标 v 减 1。',
          '每交换一次至少永久固定一格，总交换不超 n 次；全归位后从头扫，下标 1 放着负 1 不等于 2，立刻锁定答案。',
        ],
      },
      act3Intro: '拿 3、4、负 1、1 对照代码，看正数如何原地归位。',
      act4: {
        heading: '边界压测：为什么 L7 漏判目标槽相等会死循环？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：nums = [1, 1]（预期 2）',
          miniVisual: {
            type: 'array-tape',
            label: 'nums',
            cells: [1, 1],
            tones: ['coral', 'coral'],
            pointers: { 0: 'j=0', 1: 'i=1' },
            spans: [
              { from: 0, to: 1, on: 'cell', dir: 'down', text: '1 ↔ 1 无限互换死循环 TLE !', tone: 'coral' },
            ],
          },
          failMsg: '只判 nums[i]!=i+1 不判目标槽，[1, 1] 死循环超时！',
          wrong: {
            tag: 'L7 漏判目标槽重复（曾踩 TLE）',
            lines: [
              'while 1 <= nums[i] <= n and nums[i] != i+1:',
              '    j = nums[i] - 1',
              '    nums[i], nums[j] = nums[j], nums[i]',
            ],
          },
          right: {
            tag: 'L6-9 正解（目标已就位立刻 break）',
            lines: [
              'j = nums[i] - 1',
              'if nums[j] == nums[i]: break',
              'nums[i], nums[j] = nums[j], nums[i]',
            ],
            note: '先算 j 防解包错位，映射必用 v−1 防 [2,1] 丢掉 n',
          },
        },
        narration: [
          '代码走通了，但第 7 行若只判当前位错位、不判目标槽已相等，遇到 1、1 时两个 1 会无限互换死循环超时。',
          '务必先算临时下标 j，发现 nums[j] 等于 nums[i] 就立刻 break。',
        ],
      },
      act5: {
        badge: '识别信号：O(1) 空间找缺失正数 · 迁移 #287',
        formula: '1<=v<=n 且 nums[v-1]!=v → 交换归位',
        verdict: '时间 O(n) · 空间 O(1)',
        narration: [
          '看到 O(1) 空间找最小缺失正数，立刻想下标 v 减 1 原地置换，并判目标槽防死循环。',
          '时间 O(n)、空间 O(1)，同源思维迁移第 287 题。',
        ],
      },
    },
  },

  {
    id: 73,
    pitfall: '你本题两刷全部一次写出 O(1) 最优解，复习只需守死四步执行顺序：备份首行首列开关 → 内部投影记账 → 内部按标清零 → 最后按开关清边界；切忌边扫边清或提前覆盖第 0 行列标记。',
    videoOutro: '这道题你 C++ 和 Python 两刷全部一次通过，直接就写出了最标准的双开关加首行首列标记法，4 毫秒击败 79%。记住先备份、再记账、清内部、后收边界的四步铁律，时间 O(mn)，额外空间严格 O(1)。',
    personal: {
      stats: {
        total: 2,
        accepted: 2,
        failed: 0,
        breakdown: {},
        langs: ['Python3', 'C++'],
        lastDate: '2025-05-25',
      },
      hasOwnComment: false,
      intuitionCue: '把矩阵第 0 行和第 0 列借来当“账本封面”：动笔前先用两个开关记好封面原本有没有零，再把内部零记到封面上，清完内页最后才擦封面。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-05-25',
          runtime: '4 ms',
          memory: '18.4 MB',
          percentile: '击败 79% 时间',
          approach: '标准四步 O(1) 原地标记法：先用 col_flag、row_flag 备份第 0 列与第 0 行是否原本含零；再遍历内部 (1..m-1, 1..n-1) 将原零投影至 matrix[i][0] 和 matrix[0][j]；第三遍依据行首列首清内部；最后按两开关清首列首行。',
          code: "class Solution:\n    def setZeroes(self, matrix: List[List[int]]) -> None:\n        \"\"\"\n        Do not return anything, modify matrix in-place instead.\n        \"\"\"\n        m, n = len(matrix), len(matrix[0])\n\n        col_flag, row_flag = False, False\n        for i in range(m):\n            if matrix[i][0] == 0:\n                col_flag = True\n        \n        for j in range(n):\n            if matrix[0][j] == 0:\n                row_flag = True\n\n        for i in range(1, m):\n            for j in range(1, n):\n                if matrix[i][j] == 0:\n                    matrix[i][0] = 0\n                    matrix[0][j] = 0\n        \n        for i in range(1, m):\n            for j in range(1, n):\n                if matrix[i][0] == 0 or matrix[0][j] == 0:\n                    matrix[i][j] = 0\n\n        if col_flag:\n            for i in range(m):\n                matrix[i][0] = 0\n            \n        if row_flag:\n            for j in range(n):\n                matrix[0][j] = 0",
        },
      ],
      mistakes: [
        {
          onceAc: true,
          status: '一次通过',
          date: '2025-05-25',
          passed: '',
          testcase: '',
          whatWentWrong: 'C++ 与 Python 两刷全部一次通过，且直接写出教科书级 O(1) 空间方案！你严格执行四步流水线：先备份 col_flag/row_flag → 扫内部投影零 → 扫内部按标清零 → 最后处理首行首列，次序零差错。',
          howFixed: '复习保底记住两点：内部两轮扫描都必须从 range(1, m) 与 range(1, n) 起步避免过早改坏第 0 行列标记，且绝不能用特殊哨兵数代替标记（矩阵值域覆盖整个 32 位整型）。',
        },
      ],
      comparison: {
        myStyle: '双布尔开关加四段分明循环，结构对称极易查错，4 ms 击败 79% 提交，一步直达 O(1) 空间进阶要求。',
        optimalDiff: '与标准最优解在算法与复杂度上完全一致，仅标准解用 row0 = 0 in matrix[0] 与 any(...) 替代两段显式扫描（遇零即短路），代码短 6 行。',
        recommendation: '你自己的四步写法已经无懈可击，面试直接默写即可；顺手用 0 in matrix[0] 或在扫描循环里加 break，写法会更精干。',
      },
    },
    filmScript: {
      act1: {
        badge: '原地矩阵标记 · m, n ≤ 200（O(1)）',
        goal: '目标：若某格为 0，将其整行整列原地清零',
        visual: {
          type: 'matrix-flow',
          grid: [[1, 2, 3], [4, 0, 6], [7, 8, 9]],
          tones: { '1,1': 'coral', '0,1': 'sky', '2,1': 'sky', '1,0': 'sky', '1,2': 'sky' },
          crossed: [{ kind: 'row', index: 1 }, { kind: 'col', index: 1 }],
        },
        bottleneck: [
          '边找零边原地清零 → 新写的 0 被当成原零，连锁清光全阵！',
          '另开行列标记集合虽不污染，但消耗 O(m + n) 额外空间',
        ],
        brute: {
          title: '复制矩阵 / 开行列集合',
          hint: 'zero_rows, zero_cols = set(), set()',
          cost: 'O(m+n) 或 O(mn) 空间',
          caption: '不满足原地 O(1) 进阶要求',
        },
        narration: [
          '第 73 题要求把矩阵中每个 0 所在的整行整列原地清零。中心的 0 只清它自己所在的中间一行和中间一列。',
          '不能边扫边清，否则新清出来的 0 会引发连锁污染；开行列集合记录又会多占 O(m 加 n) 空间。',
        ],
      },
      act2: {
        heading: '核心推导：借第 0 行列当账本，先备开关后清边界',
        visual: {
          type: 'matrix-flow',
          grid: [[1, 0, 3], [0, 0, 6], [7, 8, 9]],
          axes: { rows: ['r0', 'r1', 'r2'], cols: ['c0', 'c1', 'c2'] },
          tones: { '0,0': 'mustard', '0,1': 'coral', '0,2': 'mustard', '1,0': 'coral', '2,0': 'mustard', '1,1': 'sky' },
          arrows: [
            { from: [1, 1], to: [0, 1], tone: 'coral' },
            { from: [1, 1], to: [1, 0], tone: 'coral' },
          ],
        },
        sideCard: {
          title: '零污染四步流水线',
          rows: [
            { text: '① 备份首行首列 row0 / col0', tone: 'mustard' },
            { text: '② 扫内部：投影零到第 0 行列', tone: 'coral' },
            { text: '③ 扫内部：按第 0 行列清零', tone: 'sky' },
            { text: '④ 最后按 row0 / col0 收边界', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '铁律：先备开关 → 内部投影 → 清内部 → 收边界，全程绝不提前污染第 0 行列',
        },
        narration: [
          '矩阵自带的第 0 行和第 0 列就是现成账本。动笔前先用两个布尔开关 row0 和 col0 备份它们原本有没有 0。',
          '随后只扫内部把原零投影到行首和列首：中心的 0 会把顶上的 2 和左边的 4 改成 0，当作记号。',
          '再按这两个标记清完内部，最后才依开关处理首行首列。',
        ],
      },
      act3Intro: '拿 3×3 矩阵对照右侧代码，走一遍零污染四步流水线。',
      act4: {
        heading: '边界压测：为什么 L4-5 必须在写入标记前备份？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：中心含 0 的 3×3（首行应留 [1,0,3]）',
          miniVisual: {
            type: 'matrix-flow',
            grid: [[0, 0, 0], [0, 0, 0], [0, 0, 9]],
            tones: { '0,0': 'coral', '0,1': 'coral', '0,2': 'coral', '1,0': 'coral', '2,0': 'coral', '1,1': 'sky', '2,2': 'sage' },
            crossed: [{ kind: 'row', index: 0 }, { kind: 'col', index: 0 }],
          },
          failMsg: '先写标记再查 row0/col0，误判为真清空整条首行首列！',
          wrong: {
            tag: '先投影再查 row0/col0（边界误清）',
            lines: [
              'matrix[i][0] = matrix[0][j] = 0',
              'row0 = 0 in matrix[0]  # 已被污染!',
            ],
          },
          right: {
            tag: 'L4-9 正解（动笔前先备份原状）',
            lines: [
              'row0 = 0 in matrix[0]',
              'col0 = any(row[0] == 0 for row in matrix)',
              '# 再扫内部写标记并清零',
            ],
            note: '矩阵含全体 32 位整型，绝不能用特殊哨兵数作标记',
          },
        },
        narration: [
          '代码走通了，但第 4、5 行若拖到写入标记后再备份，拿 3×3 例子压测：中心 0 投影到首行首列后，row0 和 col0 被误判为真，整条边界全误清。',
          '务必先存 row0 和 col0，清完内部最后才收边界。',
        ],
      },
      act5: {
        badge: '识别信号：O(1) 矩阵原地清零 · 迁移 #54',
        formula: '备 row0/col0 → 内部投影 → 清内部 → 收边界',
        verdict: '时间 O(mn) · 空间 O(1)',
        narration: [
          '看到原地矩阵置零，立刻借首行首列作账本，守死先备份、再投影、清内部、后收边界四步顺序。',
          '时间 O(mn)、空间 O(1)，矩阵遍历技巧迁移第 54 题。',
        ],
      },
    },
  },

  {
    id: 54,
    pitfall: '你 2024 年写 DFS+vis 曾因先读 vis[idx][idy] 再判越界在 [[1]] 上触发堆越界 RE；改用四边界收缩后，务必靠 len(ans) < m*n 或半圈后中段 break 防止单行/单列矩阵倒车重读。',
    videoOutro: '你 2024 年写递归加 vis 曾因先读 vis[idx][idy] 再判越界，在 [[1]] 上直接越界崩溃。2025 年甩掉 vis 改四边界收缩后 0 毫秒满分通过！牢记逐边内缩加终止守卫，时间 O(mn)，额外空间 O(1)。',
    personal: {
      stats: {
        total: 3,
        accepted: 2,
        failed: 1,
        breakdown: { 'Runtime Error': 1 },
        langs: ['Python3', 'C++'],
        lastDate: '2025-05-25',
      },
      hasOwnComment: false,
      intuitionCue: '像一圈圈削苹果皮或剥洋葱：用上下左右四根尺子框住还没读的矩形，每剥完一条直边尺子立刻往里推一格，压根不用记哪些格子走过。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-05-25',
          runtime: '0 ms',
          memory: '17.5 MB',
          percentile: '击败 100% 时间',
          approach: '彻底抛弃 vis 矩阵与递归，维护四条边界 down/up/left/right 与四方向数组 dire，在 while len(ans) < m * n 内逐格推进；试探下一步撞界时收缩刚走完的对应边界并 idx += 1 右转 90°。',
          code: "class Solution:\n    def spiralOrder(self, matrix: List[List[int]]) -> List[int]:\n        m, n = len(matrix), len(matrix[0])\n        down, up, left, right = 0, m - 1, 0, n - 1\n        dire = [(0, 1), (1, 0), (0, -1), (-1, 0)]\n\n        x, y = 0, 0\n        idx = 0\n\n        ans = []\n\n        while len(ans) < m * n:\n            ans.append(matrix[x][y])\n            d = dire[idx % 4]\n            if x + d[0] >= down and x + d[0] <= up and y + d[1] >= left and y + d[1] <= right:\n                x += d[0]\n                y += d[1]\n            else:\n                if idx % 4 == 0:\n                    down += 1\n                elif idx % 4 == 1:\n                    right -= 1\n                elif idx % 4 == 2:\n                    up -= 1\n                else:\n                    left += 1\n\n                idx += 1\n                d = dire[idx % 4]\n                x += d[0]\n                y += d[1]\n\n        \n        return ans",
        },
      ],
      mistakes: [
        {
          status: 'Runtime Error',
          date: '2024-06-29',
          passed: '2 / 25',
          testcase: '输入: [[1]] | 报错: Line 10 heap-buffer-overflow (vis[idx][idy])',
          whatWentWrong: '用递归 dfs + vis 矩阵模拟行走，刚进函数更新 idx、idy 后没先校验下标是否在合法区间内，就直接读取 vis[idx][idy]；遇到 [[1]] 第一次拐弯向下 idx=1 立刻触发堆越界崩溃。',
          howFixed: '先在 C++ 中补齐越界前置判断，2025 年 Python 更是彻底重构为无 vis、无递归的四边界收缩迭代，0 ms 击败 100%。',
          snippet: 'void dfs(vector<vector<int>>& matrix, int dire, vector<vector<bool>>& vis) {\n    idx += dx[dire], idy += dy[dire];\n    if (vis[idx][idy]) return;\n    while (idx >= 0 && idx < n && idy >= 0 && idy < m && !vis[idx][idy]) {',
        },
      ],
      comparison: {
        myStyle: '从 2024 年的 O(mn) 空间递归成功升级为 2025 年 O(1) 额外空间的四边界迭代，用 len(ans) < m * n 兜底控停非常稳，0 ms 满分通过。',
        optimalDiff: '标准解用四段整边 for 循环一次扫完一整条边（省掉单步碰撞判断与 dire 方向数组），且用 top/bottom 命名避免你代码中 down=0、up=m-1 上下反写的心理负担。',
        recommendation: '四边界 O(1) 空间已是终极方向；下次复习推荐改成四条整边 for 循环 + 半圈后 if top > bottom or left > right: break，代码减半且边界命名更直觉。',
      },
    },
    filmScript: {
      act1: {
        badge: '四边界模拟 · m, n ≤ 10（零辅助表）',
        goal: '目标：从左上角顺时针由外向内收集全部元素',
        visual: {
          type: 'matrix-flow',
          grid: [[1, 2, 3], [4, 5, 6], [7, 8, 9]],
          tones: {
            '0,0': 'sky', '0,1': 'sky', '0,2': 'sky',
            '1,2': 'sky', '2,2': 'sky', '2,1': 'sky',
            '2,0': 'sky', '1,0': 'sky', '1,1': 'coral',
          },
        },
        bottleneck: [
          '开 visited 矩阵配方向数组逐格试探 → 多占 O(mn) 空间',
          '拐弯与越界分支繁杂，先读 vis 再判越界极易触发 RE',
        ],
        brute: {
          title: '方向数组 + visited 表',
          hint: 'if vis[nx][ny]: d = (d + 1) % 4',
          cost: 'O(mn) 空间且易越界',
          caption: '多开访问表 · 拐弯判断易错',
        },
        narration: [
          '第 54 题要求按顺时针螺旋顺序读出二维矩阵全部元素。3×3 例子先剥最外一圈，最后落到中心 5。',
          '如果开 visited 矩阵配方向数组模拟撞墙，既多占 O(mn) 空间，先读标记再判越界还极易崩溃。',
        ],
      },
      act2: {
        heading: '核心推导：四条闭边界围住未读矩形，扫一边缩一格',
        visual: {
          type: 'matrix-flow',
          grid: [[1, 2, 3], [4, 5, 6], [7, 8, 9]],
          axes: { rows: ['T=0', '1', 'B=2'], cols: ['L=0', '1', 'R=2'] },
          tones: {
            '0,0': 'sage', '0,1': 'sage', '0,2': 'sage',
            '1,2': 'sky', '2,2': 'sky',
            '2,1': 'mustard', '2,0': 'mustard',
            '1,0': 'coral', '1,1': 'sand',
          },
          arrows: [
            { from: [0, 0], to: [0, 2], tone: 'sage' },
            { from: [1, 2], to: [2, 2], tone: 'sky' },
            { from: [2, 1], to: [2, 0], tone: 'mustard' },
            { from: [1, 0], to: [1, 1], tone: 'coral' },
          ],
          crossed: [{ kind: 'row', index: 0 }],
        },
        sideCard: {
          title: '四边顺序收缩不重不漏',
          rows: [
            { text: '① 上边右扫 → top += 1', tone: 'sage' },
            { text: '② 右边下扫 → right -= 1', tone: 'sky' },
            { text: '★ 查 top>bottom 或 left>right', tone: 'coral' },
            { text: '③ 下边左扫 → ④ 左边上扫', tone: 'mustard' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '铁律：每扫完一条闭边立刻内缩 1 格，走完上右半圈必查边界是否交错',
        },
        narration: [
          '每读完一条完整边界，剩下未读区域依然是规整矩形，只需上下左右四条闭边界框住，压根不用 visited 表。',
          '沿上边读完立刻 top 加一，拐角 3 自然不重读；扫完上、右两边后检查边界交错，即可防长方形倒车。',
        ],
      },
      act3Intro: '拿 3×3 矩阵对照右侧代码，走一遍四边界逐层收缩。',
      act4: {
        heading: '边界压测：为什么 L13-14 半圈守卫绝对不能省？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：1×3 矩阵 [[1, 2, 3]]（预期 [1,2,3]）',
          miniVisual: {
            type: 'array-tape',
            label: '1×3',
            cells: [1, 2, 3],
            tones: ['coral', 'coral', 'sand'],
            spans: [
              { from: 0, to: 2, on: 'cell', dir: 'up', text: '上边扫完 top=1 > bottom=0', tone: 'sage' },
              { from: 0, to: 1, on: 'cell', dir: 'down', text: '漏 break：下边倒车重读 2、1 !', tone: 'coral' },
            ],
          },
          failMsg: '漏中段 break，下边循环倒车把 2、1 重读一遍！',
          wrong: {
            tag: '删掉 L13-14 守卫（单行倒车重读）',
            lines: [
              'right -= 1',
              'for j in range(right, left - 1, -1):',
              '    ans.append(matrix[bottom][j])',
            ],
          },
          right: {
            tag: 'L13-14 正解（半圈查边界交错）',
            lines: [
              'right -= 1',
              'if top > bottom or left > right:',
              '    break',
            ],
            note: '四边界省掉 vis 矩阵，也彻底杜绝 [[1]] 越界 RE',
          },
        },
        narration: [
          '代码走通了，但第 13、14 行守卫极易漏写。拿单行 1、2、3 压测：扫完上边，top 变成 1，已经超过 bottom。',
          '这时漏掉 break，下边循环会倒着再读一遍 2、1，多出两个数。走完上、右两边，必须先判交错，再往下走。',
        ],
      },
      act5: {
        badge: '识别信号：二维矩阵顺时针螺旋 · 迁移 #59',
        formula: '右(T++) → 下(R--) → 查交错 → 左 → 上',
        verdict: '时间 O(mn) · 空间 O(1)',
        narration: [
          '看到螺旋遍历矩阵，用上下左右四条闭边界逐边收缩，半圈后必加交错退出守卫。',
          '时间 O(mn)、额外空间 O(1)，同套骨架秒杀第 59 题螺旋矩阵 II。',
        ],
      },
    },
  },

  {
    id: 48,
    pitfall: '你本题四连一次通过、仅用 2 分 42 秒 0ms 满分；复习记紧两点：转置只扫半三角防换两次还原，以及用 row.reverse() 替代 [::-1] 切片避免额外 O(n) 行拷贝。',
    videoOutro: '这道题你四次提交全部一次通关，甚至只花两分四十二秒就 0 毫秒击败百分百，注释“先转置再逐行 reverse”就是最经典的解法。只需把切片倒序换成原地 reverse()，时间 O(n²)，额外空间严格 O(1)。',
    personal: {
      stats: {
        total: 4,
        accepted: 4,
        failed: 0,
        breakdown: {},
        langs: ['Python3', 'C++'],
        lastDate: '2025-06-04',
      },
      hasOwnComment: true,
      intuitionCue: '你的原版六字心法已经极简到极致：「先转置，再逐行 reverse」——把 90° 旋转拆成两次镜面反射，再也不用死推四个角复杂的轮换下标。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-06-04',
          runtime: '0 ms',
          memory: '17.4 MB',
          percentile: '击败 100% 时间',
          approach: '践行自己注释的“先转置，再逐行 reverse”：外层遍历行 i、内层用 for j in range(i) 只扫下三角原地转置防重复交换，随后逐行倒序翻转完成顺时针 90° 旋转。',
          code: "class Solution:\n    def rotate(self, matrix: List[List[int]]) -> None:\n        \"\"\"\n        Do not return anything, modify matrix in-place instead.\n        \"\"\"\n        # 先转置，再逐行 reverse\n        n = len(matrix)\n        for i in range(n):\n            for j in range(i):\n                matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]\n        for i in range(n):\n            matrix[i] = matrix[i][::-1]\n        return matrix\n        \n        \n        ",
        },
      ],
      mistakes: [
        {
          onceAc: true,
          status: '一次通过',
          date: '2025-06-04',
          passed: '',
          testcase: '',
          whatWentWrong: 'C++ 与 Python 四次全一次通过，2025 年更仅用 2 分 42 秒以 0ms 击败 100%！你的注释“先转置，再逐行 reverse”配下三角 for j in range(i) 精准避开重复交换，思路极度清晰。',
          howFixed: '保底优化两点：把 matrix[i] = matrix[i][::-1] 改为就地 matrix[i].reverse() 省掉 O(n) 临时行内存，满足严格 O(1) 原地要求；若追问逆时针旋转只需把两步顺序对调。',
        },
      ],
      comparison: {
        myStyle: '用 for j in range(i) 扫下三角转置比 range(i+1, n) 更短更顺手，四连 0 ms 一次过展现极高熟练度。',
        optimalDiff: '标准解对每行调用原地 row.reverse() 且不返回矩阵，严格做到 O(1) 额外空间；而 matrix[i][::-1] 切片每次会额外分配 O(n) 临时列表再重绑行引用。',
        recommendation: '保留你最顺手的下三角转置 + 六字心法，只把 matrix[i][::-1] 顺手改成 matrix[i].reverse() 并去掉 return matrix，就是无懈可击的满分答卷。',
      },
    },
    filmScript: {
      act1: {
        badge: '原地对称变换 · n ≤ 20（禁新矩阵）',
        goal: '目标：原地将 n×n 方阵顺时针旋转 90°',
        visual: {
          type: 'matrix-flow',
          grid: [[1, 2, 3], [4, 5, 6], [7, 8, 9]],
          tones: { '0,0': 'coral', '0,2': 'sky', '2,2': 'sage', '2,0': 'mustard', '1,1': 'sand' },
          arrows: [
            { from: [0, 0], to: [0, 2], tone: 'coral' },
            { from: [0, 2], to: [2, 2], tone: 'sky' },
            { from: [2, 2], to: [2, 0], tone: 'sage' },
            { from: [2, 0], to: [0, 0], tone: 'mustard' },
          ],
        },
        bottleneck: [
          '新开矩阵按 new[j][n−1−i] = old[i][j] 拷贝 → 违反原地要求',
          '直接原地做四角循环置换 → 4 组坐标与奇偶边界极易写偏',
        ],
        brute: {
          title: '开新矩阵 / 四角硬换',
          hint: 'res[j][n - 1 - i] = matrix[i][j]',
          cost: 'O(n²) 违禁 / 下标易错',
          caption: '禁额外矩阵 · 四角轮换易写偏',
        },
        narration: [
          '第 48 题要求把 n 阶方阵原地顺时针旋转 90 度，禁止新开二维数组。四角 1、3、9、7 要依次顺时针接力换位。',
          '新开矩阵违反原地约束，直接推四个角的原地轮换下标又极易在奇偶阶边界写偏一格。',
        ],
      },
      act2: {
        heading: '核心推导：90° 旋转 = 主对角线转置 + 每行翻转',
        visual: {
          type: 'matrix-flow',
          grid: [[1, 4, 7], [2, 5, 8], [3, 6, 9]],
          tones: {
            '0,0': 'mustard', '1,1': 'mustard', '2,2': 'mustard',
            '0,1': 'sky', '0,2': 'sky', '1,2': 'sky',
            '1,0': 'sage', '2,0': 'sage', '2,1': 'sage',
          },
          crossed: [{ kind: 'diag' }],
          arrows: [
            { from: [0, 0], to: [0, 2], tone: 'coral' },
            { from: [2, 0], to: [2, 2], tone: 'coral' },
          ],
        },
        sideCard: {
          title: '两次对称反射复合',
          rows: [
            { text: '目标：(i, j) → (j, n−1−i)' },
            { text: '① 上三角转置 → (j, i)', tone: 'sky' },
            { text: '② 逐行翻转 → (j, n−1−i)', tone: 'coral' },
            { text: '逆时针只需把两步对调', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '口诀：顺时针 = 先沿主对角线转置（只扫上三角），再逐行原地 reverse',
        },
        narration: [
          '顺时针转 90 度要把坐标 i、j 送到 j、n 减 1 减 i，正好拆成两次对称反射复合。',
          '先沿主对角线只扫上三角交换行列，把第一列变成第一行 1、4、7；再把每行原地左右翻转成 7、4、1，六行代码零下标负担。',
        ],
      },
      act3Intro: '拿 3×3 方阵对照右侧八行代码，演示转置加行翻转。',
      act4: {
        heading: '边界压测：为什么 L5 内层绝不能从 0 扫到 n？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：2×2 [[1,2],[3,4]]（转置应得 [[1,3],[2,4]]）',
          miniVisual: {
            type: 'matrix-flow',
            grid: [[1, 2], [3, 4]],
            tones: { '0,0': 'mustard', '1,1': 'mustard', '0,1': 'coral', '1,0': 'coral' },
            crossed: [{ kind: 'diag' }],
            arrows: [
              { from: [0, 1], to: [1, 0], tone: 'coral' },
              { from: [1, 0], to: [0, 1], tone: 'coral' },
            ],
          },
          failMsg: '(0,1) 与 (1,0) 互换两次又变回原样，转置彻底失效！',
          wrong: {
            tag: 'L5 扫全阵（每对换两次还原 WA）',
            lines: [
              'for i in range(n):',
              '    for j in range(n):  # 换两次还原!',
            ],
          },
          right: {
            tag: 'L4-8 正解（只扫上三角 + 原地翻转）',
            lines: [
              'for i in range(n):',
              '    for j in range(i + 1, n):',
              'for row in matrix: row.reverse()',
            ],
            note: '用 row.reverse() 原地翻转，别用 [::-1] 多占 O(n) 拷贝',
          },
        },
        narration: [
          '代码走通了，但第 5 行转置最容易把内层写成从 0 到 n。拿 2×2 矩阵压测：2 和 3 在 0、1 换一次，到 1、0 又换回来，矩阵原封不动。',
          '必须让 j 从 i 加 1 开始只扫上三角，并配合原地 row.reverse 守死 O(1) 空间。',
        ],
      },
      act5: {
        badge: '识别信号：方阵原地旋转 90° · 迁移 #189',
        formula: '上三角转置 (j, i) → 逐行翻转 (j, n−1−i)',
        verdict: '时间 O(n²) · 空间 O(1)',
        narration: [
          '看到方阵原地旋转 90 度，立刻拆成主对角线转置加逐行原地翻转，逆时针只需两步对调。',
          '时间 O(n²)、空间 O(1)，同源原地翻转迁移第 189 题。',
        ],
      },
    },
  },
]
