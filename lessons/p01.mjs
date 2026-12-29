export default [
  {
    id: 1,
    pitfall: '切勿用定长数组当哈希表（你曾因 target − nums[i] = −4 触发负下标越界 RE）；必须用哈希表且严格「先查补数、再写入当前值」，防止判反或自身配对，同时切记别把下标 i 和数值 x 搞混。',
    videoOutro: '你早期曾用定长数组当哈希表触发负下标越界，又因判存在条件写反导致自配。记住你自己的提醒「别把 i 和 x 搞混了」：哈希表存值到下标，严格先查后存，时间 O(n)，空间 O(n)。',
    personal: {
      stats: {
        total: 12,
        accepted: 9,
        failed: 3,
        breakdown: { 'Wrong Answer': 1, 'Runtime Error': 2 },
        langs: ['Python3', 'C++'],
        lastDate: '2025-12-25',
      },
      hasOwnComment: true,
      intuitionCue: '你在 2025-07-25 AC 提交留过一句自省注释：「别把 i 和 x 搞混了」——哈希表永远存「数值 x → 下标 i」，先拿 target − x 反查旧搭档，没命中再把当前 x 记入表。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-12-25',
          runtime: '3 ms',
          memory: '18.3 MB',
          percentile: '击败 45% 时间',
          approach: '用字典 H 边扫描边存「数值 → 下标」，每轮先查 H.get(target - x, None) 找左侧补数，未命中再写入 H[x] = idx，一遍线性完成。',
          code: "class Solution:\n    def twoSum(self, nums: List[int], target: int) -> List[int]:\n        H = dict()\n        for idx, x in enumerate(nums):\n            if H.get(target - x, None) is not None:\n                return [H[target - x], idx]\n            else:\n                H[x] = idx\n        return None",
        },
        {
          label: '我的最快 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-03-05',
          runtime: '3 ms',
          memory: '13.8 MB',
          percentile: '击败 65% 时间',
          approach: '用 unordered_map<int, int> map 做单遍扫描，先 map.find(target - nums[i]) 命中即返回 {iter->second, i}，否则写入 map[nums[i]] = i。',
          code: "class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n       unordered_map<int, int> map; \n       for (int i = 0; i < nums.size(); i ++ ) {\n           auto iter = map.find(target - nums[i]);\n           if (iter != map.end()) {\n               return {iter->second, i};\n           }\n           map[nums[i]] = i;\n       }\n       return {};\n    }\n};",
        },
      ],
      mistakes: [
        {
          status: 'Runtime Error',
          date: '2024-03-05',
          passed: '5 / 63',
          testcase: '输入: [0,4,3,0], target = 0 | 预期: [0,3] | index -4 out of bounds for type int[10010]',
          whatWentWrong: '连续两次尝试用 C++ 定长数组 int hash[10010] 当哈希表，但元素和差值可为负数或超大值；当 target=0、nums[i]=4 时，hash[target - nums[i]] 直接访问 hash[-4] 导致栈缓冲区下溢崩溃。',
          howFixed: '彻底放弃定长数组映射，改用 unordered_map<int, int>（后在 Python3 用 dict）存储任意整数键值。',
          snippet: 'for (int i = 0; i < nums.size(); i ++ ) {\n    if (hash[target-nums[i]] != -1 && i != hash[target-nums[i]]) {\n        ans[0] = i;',
        },
        {
          status: 'Wrong Answer',
          date: '2024-03-05',
          passed: '61 / 63',
          testcase: '输入: [1,3,4,2], target = 6 | 输出: [1,0] | 预期: [2,3]',
          whatWentWrong: '改用 unordered_map 两遍扫描时，把建表判断写反成 != hash.end()；3 首次出现误入 else 且 hash[3] 默认插 0 兼漏 return，二遍扫描错配成 [1, 0]。',
          howFixed: '先修正为 == hash.end() 并补上 return ans，随即进一步简化成「单遍先查 map.find(target - nums[i]) 再写入」，省去两遍和重复值特判。',
          snippet: 'if (hash.find(nums[i]) != hash.end()) hash[nums[i]] = i;\nelse{\n    if (nums[i]*2 == target) {\n        ans[0] = hash[nums[i]];',
        },
      ],
      comparison: {
        myStyle: '你已从早期定长数组和两遍哈希完全收敛到「单遍查补数」写法，Python3 用 H.get 判 None、C++ 用 map.find，逻辑严密且 2025 年多次 0ms 满分通过。',
        optimalDiff: '复杂度同为 O(n) / O(n)；最优解用 if need in seen: 替代 H.get(..., None) is not None，省去 else 与末尾 return None，更简练地道。',
        recommendation: '复习直接沿用你的单遍哈希骨架即可；面试手写 Python 建议改用 need in H 提速提洁净度，并牢记你自己的提醒「别把 i 和 x 搞混了」。',
      },
    },
    filmScript: {
      act1: {
        badge: '哈希反查 · n ≤ 10⁴（含负数）',
        goal: '目标：找出下标不同的两数，使和 = 9',
        visual: {
          type: 'array-tape',
          label: 'nums',
          cells: [2, 5, 7, 11],
          tones: ['sage', 'sand', 'sage', 'sand'],
          verdictTag: '[0, 2] ✓',
          spans: [
            { from: 0, to: 1, on: 'cell', dir: 'down', text: '2 + 5 = 7 ✕', tone: 'coral' },
            { from: 0, to: 2, on: 'cell', dir: 'down', text: '2 + 7 = 9 ✓', tone: 'sage' },
          ],
        },
        bottleneck: [
          '每固定一个右端数 x，内层都要回头线性扫一遍左侧',
          '只为回答：补数 target − x 在左边出现过吗？',
        ],
        brute: {
          title: '暴力双层枚举',
          hint: 'for i: for j in range(i+1,n):',
          cost: 'O(n²) ≈ 5×10⁷ 次偏慢',
          caption: '重复线性查找补数',
        },
        narration: [
          '第 1 题两数之和，要在数组里找两个下标不同、相加等于 9 的数，在 2、5、7、11 里就是下标 0 和 2。',
          '暴力两层循环会反复线性扫描左侧找搭档，时间飙到 O(n²)，必须把查补数降成 O(1)。',
        ],
      },
      act2: {
        heading: '核心推导：把「找两数」转为「查补数」',
        visual: {
          type: 'hash-complement',
          items: [2, 5, 7, 11],
          activeIdx: 2,
          buckets: [
            { key: '2', val: '0', hit: true },
            { key: '5', val: '1' },
          ],
          links: [
            { itemIdx: 2, bucketIdx: 0, label: '查 9−7=2 命中!', hit: true },
          ],
        },
        sideCard: {
          title: '单遍查表瞬间命中',
          rows: [
            { text: '当前扫描 x = 7 (i = 2)' },
            { text: 'need = 9 − 7 = 2', tone: 'coral', mono: true },
            { text: 'seen[2] = 0 命中！', tone: 'sage', mono: true },
            { text: '直接返回 [0, 2]', tone: 'sky' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '哈希表只存「数值 x → 下标 i」；严格先查 need，未命中再写 seen[x] = i',
        },
        narration: [
          '固定当前数 x 后，它需要的搭档唯一确定为 target 减 x。把左侧扫过的数按「值到下标」存进哈希表，查补数就从 O(n) 变成 O(1)。',
          '来到下标 2 的 7 时，直接查 9 减 7 等于 2，立刻命中左侧的下标 0；记住先查后存，绝不把下标 i 和数值 x 写反。',
        ],
      },
      act3Intro: '对照右侧八行代码，用 2、5、7、11 找 9 完整走一遍单遍查表。',
      act4: {
        heading: '边界压测：为什么 L6-L8 必须先查后存？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：nums = [3, 3], target = 6（返回 [0, 1]）',
          miniVisual: {
            type: 'array-tape',
            label: 'nums',
            cells: [3, 3],
            tones: ['coral', 'sand'],
            pointers: { 0: 'i=0 自配!' },
            spans: [
              { from: 0, to: 0, on: 'cell', dir: 'down', text: '自配错返 [0,0]!', tone: 'coral' },
            ],
          },
          failMsg: 'i=0 先写 seen[3]=0 再查 3，误返 [0, 0]！',
          wrong: {
            tag: 'L6-8 写反：先存后查（曾踩 WA）',
            lines: [
              'seen[x] = i',
              'if need in seen: return [seen[need], i]',
            ],
          },
          right: {
            tag: 'L6-8 正解：先查左侧再写入',
            lines: [
              'if need in seen: return [seen[need], i]',
              'seen[x] = i',
            ],
            note: '差值可为负，忌用定长数组代哈希（曾踩 RE）',
          },
        },
        narration: [
          '代码走通了，但默写第 6 到 8 行最怕先写再查。拿反例 [3, 3]、目标 6 压测：先存 3 对应 0 再查 3，就会自己配自己错返 [0, 0]。',
          '严格先查 need 再存 seen[x]，同时别用定长数组代哈希，负差值会直接越界。',
        ],
      },
      act5: {
        badge: '识别信号：内层只查固定补数 · 迁移 #560',
        formula: '查 need = target − x → 写入 seen[x] = i',
        verdict: '时间 O(n) · 空间 O(n)',
        narration: [
          '看到固定右端找左端补数，立刻用哈希表把历史存成「值到下标」，牢记先查后存。',
          '时间空间均为 O(n)，同样思路直接迁移到第 560 题和为 k 的子数组。',
        ],
      },
    },
  },

  {
    id: 49,
    pitfall: '切勿手写 ASCII 和、平方和或加权和充当分组键——你在 C++ 与 Python3 共踩 6 次 WA（如 "duh" 与 "ill" 碰撞）和 1 次 pow 溢出 RE！必须用保频次的无损规范键（排序串或 26 维元组）。',
    videoOutro: '你曾横跨两年尝试六种手写数值哈希，反复因字母和碰撞或幂次溢出踩坑八次。记住：按等价类分组必须用无损规范指纹，直接拿排序后字符串做键，时间 O(nk log k)，空间 O(nk)。',
    personal: {
      stats: {
        total: 15,
        accepted: 7,
        failed: 8,
        breakdown: { 'Wrong Answer': 6, 'Compile Error': 1, 'Runtime Error': 1 },
        langs: ['Python3', 'C++'],
        lastDate: '2025-12-26',
      },
      hasOwnComment: false,
      intuitionCue: '把每个单词想成一把散落的字母积木：异位词是用同一套积木拼出的不同造型，把积木按 a~z 排成一列拍张「证件照」当哈希键，同组词必出同款证件照，绝不撞脸。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-12-26',
          runtime: '11 ms',
          memory: '19.7 MB',
          percentile: '击败 96% 时间',
          approach: '用 defaultdict(list) 维护分桶，遍历每个词 x 生成排序键 s = "".join(sorted(x)) 直接追加原词，最后返回 list(C.values())，11ms 击败 96%。',
          code: "class Solution:\n    def groupAnagrams(self, strs: List[str]) -> List[List[str]]:\n        C = defaultdict(list)\n        ans = []\n        for idx, x in enumerate(strs):\n            s = ''.join(sorted(x))\n            C[s].append(x)\n        return list(C.values())",
        },
        {
          label: '我的排序键 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-04-11',
          runtime: '27 ms',
          memory: '24.3 MB',
          percentile: '击败 17% 时间',
          approach: '放弃复杂的多项式哈希后，对每个词拷贝 tep 并原地 sort，直接以排序后的字符串作 map<string, vector<string>> 的键完成归桶。',
          code: "class Solution {\npublic:\n    vector<vector<string>> groupAnagrams(vector<string>& strs) {\n        map<string, vector<string> > m;\n        vector<vector<string>> ans;\n\n        for (string i: strs) {\n            string tep = i;\n            sort(tep.begin(), tep.end());\n            m[tep].push_back(i);\n        }\n        for (auto i: m) {\n            ans.push_back(i.second);\n        }\n        return ans;\n    }\n};",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2025-04-14',
          passed: '55 / 126',
          testcase: '输入: ["cab","tin","pew","duh","may","ill",...] | 输出把 "duh" 与 "ill" 错并一组',
          whatWentWrong: '共 6 次 WA 同源（2024 C++ 5 次 + 2025 Python3 1 次）：试图压成整数键（字符和/平方和/加权和），致 "duh"/"ill"（同 321）、"ac"/"c"、"bd"/"aacc" 频繁碰撞。',
          howFixed: '彻底放弃有损整数求和，直接用排序后字符串 "".join(sorted(x))（C++ 用 sort(tep)）作为零碰撞规范键。',
          snippet: 'for i, s in enumerate(strs):\n    id = sum(ord(j) for j in s)\n    if dic.get(id, -1) == -1:',
        },
        {
          status: 'Runtime Error',
          date: '2024-04-11',
          passed: '23 / 126',
          testcase: '输入: ["aaa...(39个a)", "aaa...(34个a)"] | 3.25478e+09 超出 int 表示范围',
          whatWentWrong: '为避开平方和碰撞改写 id += c * pow(2, cnt++)，当单词长度达到 39 时 2^38 远超 32 位有符号 int 上限，浮点转整型触发 UndefinedBehaviorSanitizer 溢出崩溃。',
          howFixed: '彻底停止手工编码位权哈希，直接改用字符串排序键（或 26 维频次元组）作无损规范键，天然零溢出风险。',
          snippet: 'for (char c: s) {\n    id += c * pow(2, cnt ++);\n}',
        },
        {
          status: 'Compile Error',
          date: '2024-04-11',
          passed: '0 / 4',
          testcase: 'Compile time limit exceeded.',
          whatWentWrong: '改用 multiset<char> 配合 26 进制取模多项式哈希后模板实例化偏重，触发一次 OJ 编译超时；即便后续通过，耗时也高达 53ms、内存 34.1MB。',
          howFixed: '直接对 string 拷贝调用 sort 并作 map（更佳用 unordered_map）键，C++ 降至 27ms，Python3 进一步压到 11ms。',
          snippet: 'int gethash(const multiset<char>& s) {\n    int res = 0;\n    for (char c: s) {\n        res = ((long long)res*B + (c -\'a\' + 1)) % M;',
        },
      ],
      comparison: {
        myStyle: '最新 Python3 提交非常干净利落，defaultdict(list) 加 sorted(x) 仅 7 行就跑出 11ms（击败 96%），已经完全走出早期「自造整数哈希」的泥潭。',
        optimalDiff: '与最优解核心逻辑一模一样，仅多了一行未使用的 ans = [] 和不需要下标的 enumerate；C++ 版用 map 有额外 O(log n) 比较开销，改 unordered_map 更快。',
        recommendation: '背稳你 2025-12-26 的 6 行 Python3 骨架（删去无用 ans），面试被追问超长单词再补出「26 维频次 tuple 作键」去掉 log k。',
      },
    },
    filmScript: {
      act1: {
        badge: '规范键归桶 · n ≤ 10⁴, k ≤ 100',
        goal: '目标：把字母种类和次数完全相同的词分入同一组',
        visual: {
          type: 'array-tape',
          label: 'strs',
          cells: ['eat', 'tea', 'tan', 'ate', 'bat'],
          tones: ['sage', 'sage', 'sky', 'sage', 'mustard'],
          verdictTag: '分 3 组 ✓',
          spans: [
            { from: 0, to: 1, on: 'cell', dir: 'down', text: 'eat, tea 同组', tone: 'sage' },
            { from: 2, to: 3, on: 'cell', dir: 'down', text: 'tan 含 n 异组', tone: 'coral' },
          ],
        },
        bottleneck: [
          '每来一个新词，若和已有各组逐一比对字符频次',
          '组数接近 n 时，总比对次数直接飙到 O(n²k)！',
        ],
        brute: {
          title: '逐组两两比对',
          hint: 'for w in strs: for g in groups:',
          cost: 'O(n²k) 组多必超时',
          caption: '组间线性比对太慢',
        },
        narration: [
          '第 49 题要求把字母组成完全相同的单词归到同一组，像 eat、tea、ate 必须聚在一起。',
          '如果每个新词都和已有分组逐一核对频次，分组一多就会退化成 O(n²k) 超时。',
        ],
      },
      act2: {
        heading: '核心推导：给每组异位词造一张无损「身份证」',
        visual: {
          type: 'hash-complement',
          items: ['eat', 'tea', 'tan', 'ate', 'bat'],
          activeIdx: 3,
          buckets: [
            { key: 'aet', val: 'eat,tea', hit: true },
            { key: 'ant', val: 'tan' },
            { key: 'abt', val: 'bat' },
          ],
          links: [
            { itemIdx: 0, bucketIdx: 0, label: '', hit: false },
            { itemIdx: 3, bucketIdx: 0, label: '排序→aet 归桶!', hit: true },
            { itemIdx: 4, bucketIdx: 2, label: '', hit: false },
          ],
        },
        sideCard: {
          title: '规范键 = 零碰撞指纹',
          rows: [
            { text: 'eat / tea / ate' },
            { text: '按字母排序 → "aet"', tone: 'coral', mono: true },
            { text: '消去顺序 · 保住频次', tone: 'sage' },
            { text: '一次哈希 O(1) 归桶', tone: 'sky' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '等价类归桶：用 sorted 串作无损规范键，同组坍缩同桶、异组零碰撞',
        },
        narration: [
          '互为异位词当且仅当各字母频次完全一致。把单词按字母排序，恰好消掉排列顺序、完整保留频次，得到唯一规范键。',
          'eat、tea、ate 排序后全都坍缩成 aet，直接当哈希键就能一遍 O(1) 归入同一个桶，彻底省去组间比对。',
        ],
      },
      act3Intro: '用这五个词对照右侧九行代码，完整走一遍排序键归桶。',
      act4: {
        heading: '边界压测：为什么 L7 绝不能用字符和作键？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：strs = ["duh", "ill"]（应分 2 组）',
          miniVisual: {
            type: 'hash-complement',
            items: ['duh', 'ill'],
            activeIdx: 1,
            buckets: [
              { key: '321', val: 'duh,ill', hit: true },
            ],
            links: [
              { itemIdx: 0, bucketIdx: 0, label: '', hit: false },
              { itemIdx: 1, bucketIdx: 0, label: '和同为 321!', hit: true },
            ],
          },
          failMsg: 'ASCII 和同为 321 碰撞，错把两词合并成一组！',
          wrong: {
            tag: 'L7 误用有损字符和（曾踩 WA）',
            lines: [
              'key = sum(ord(c) for c in word)',
              'groups[key].append(word)',
            ],
          },
          right: {
            tag: 'L7 正解：无损排序字符串作键',
            lines: [
              "key = ''.join(sorted(word))",
              'groups[key].append(word)',
            ],
            note: 'sorted(word) 是 list 不可哈希，必拼 str 或 26 维 tuple',
          },
        },
        narration: [
          '代码走通了，但第 7 行千万别图省事用字符 ASCII 和当哈希键。拿 duh 和 ill 压测：两者求和都是 321，直接碰撞错并一组。',
          '必须用保频次的无损规范键，且 sorted 返回列表不可哈希，要拼成字符串或 26 维元组。',
        ],
      },
      act5: {
        badge: '识别信号：等价类分组找规范键 · 迁移 #438',
        formula: "key = ''.join(sorted(word)) → 归桶",
        verdict: '时间 O(nk log k) · 空间 O(nk)',
        narration: [
          '看到按等价关系分组，立刻找消去顺序、保留频次的无损规范键一遍归桶，绝不手写字符和。',
          '时间 O(nk log k)，空间 O(nk)，超长单词可换 26 维元组降到 O(nk)。',
        ],
      },
    },
  },

  {
    id: 128,
    pitfall: '外层循环务必直接遍历去重集合 set(nums) 而非原数组 nums！你曾因此触发 4 次 TLE（含 while 里改写 x 后再 S.add(x) 错存终点）；同时 ans 必须初始化为 0，不能设 -1 防空数组 WA。',
    videoOutro: '你在这题踩了四次超时和两次解答错误：外层遍历原数组重复展开起点，还曾把 ans 错设负一。记住：外层直接遍历 set(nums)，只从无前驱的龙头向右数，时间空间都是 O(n)。',
    personal: {
      stats: {
        total: 12,
        accepted: 6,
        failed: 6,
        breakdown: { 'Time Limit Exceeded': 4, 'Wrong Answer': 2 },
        langs: ['Python3', 'C++'],
        lastDate: '2025-07-30',
      },
      hasOwnComment: false,
      intuitionCue: '像在操场上给排成多条长龙的人报数：先把大家放进花名册去重，只找每条龙的「龙头」（x − 1 不在册中）往后一路点名，龙身和重复分身一律跳过，每人最多被点一次。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-07-30',
          runtime: '83 ms',
          memory: '36 MB',
          percentile: '击败 6% 时间',
          approach: '用 C = Counter(nums) 存元素、H 记录已展开过的起点，遍历 nums 时若 x - 1 in C 或 x in H 则跳过，另用 st = x 向右累加并写回 H[x] = tep。',
          code: "class Solution:\n    def longestConsecutive(self, nums: List[int]) -> int:\n        ans = 0\n        C = Counter(nums)\n        H = dict()\n        for x in nums:\n            if x - 1 in C or x in H:\n                continue\n            tep = 0\n            st = x\n            while C[st]:\n                tep += 1\n                st += 1\n            ans = max(ans, tep)\n            H[x] = tep\n        return ans",
        },
        {
          label: '我的 C++ AC',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-04-13',
          runtime: '923 ms',
          memory: '72.4 MB',
          percentile: '击败 5% 时间',
          approach: '用 unordered_set<int> S 存全部数字，跳过存在前驱 i - 1 的元素后向后枚举 j++ 计数；因外层仍遍历原数组 nums 导致重复起点反复展开、耗时偏高。',
          code: "class Solution {\npublic:\n    int longestConsecutive(vector<int>& nums) {\n        unordered_set<int> S;   // 存储元素\n        int ans = 0;\n        for (int i: nums) S.insert(i);\n        for (int i: nums) {\n            int cnt = 1, j = i + 1;\n            if (S.count(i - 1)) continue;\n            while (S.count(j)) {\n                cnt ++ ;\n                j ++ ;\n            }\n            ans = max(cnt, ans);\n        }\n        return ans;\n    }\n};",
        },
      ],
      mistakes: [
        {
          status: 'Time Limit Exceeded',
          date: '2025-07-30',
          passed: '78 / 81',
          testcase: '输入: [1,2,...,152,...]（含大量重复起点，预期 25001）',
          whatWentWrong: '4 次 TLE 均因外层遍历原数组 nums 导致重复起点反复重走长链；07-30 加集合 S 去重时在 while 中改写了 x，致 S.add(x) 错存段尾而非起点，依旧超时。',
          howFixed: '先改为保存副本 st = x 再记 H[x] = tep 通过；其实只需外层直接遍历 set(nums)（你在 2025-04-17 已写过且仅 59ms），彻底省掉 H 和副本。',
          snippet: 'while C[x]:\n    tep += 1\n    x += 1\nans = max(ans, tep)\nS.add(x)',
        },
        {
          status: 'Wrong Answer',
          date: '2025-07-30',
          passed: '80 / 81',
          testcase: '输入: [] | 输出: -1 | 预期: 0',
          whatWentWrong: '把最大长度初值写成 ans = -1，遇到空数组 nums = [] 时循环根本不执行，直接返回了非法长度 -1（81 个用例只挂这 1 个）。',
          howFixed: '最长长度题目的空数组下界固定为 0，将初值从 ans = -1 改为 ans = 0 即可覆盖空输入通过。',
          snippet: 'C = Counter(nums)\nH = dict()\nans = -1',
        },
        {
          status: 'Wrong Answer',
          date: '2025-04-17',
          passed: '13 / 81',
          testcase: '输入: [100,4,200,1,3,2] | 输出: 2 | 预期: 4',
          whatWentWrong: '尝试单遍顺序 DP：dic[x] = dic[x - 1] + 1，但数组未排序，4 和 3 出现在 1 和 2 之前时查不到前驱，后续 2 到来也没法反向更新 3 和 4 的长度。',
          howFixed: '先把全部数字一次性放入哈希集合抹平输入顺序，再统一只从不存在前驱 x − 1 的起点向右延伸计数。',
          snippet: 'for i, x in enumerate(nums):\n    if dic.get(x - 1, -1) == -1:\n        dic[x] = 1\n    else:\n        dic[x] = dic[x - 1] + 1',
        },
      ],
      comparison: {
        myStyle: '你的最新 AC 用 Counter + H 防重复起点保住了线性复杂度，思路正确；不过其实你在 2025-04-17 写过更简洁的 set(nums) 版本，当时只要 59ms（击败 25%）。',
        optimalDiff: '最优解直接 pool = set(nums) 且外层 for x in pool:，既省去 Counter 计频和额外字典 H，又彻底杜绝 C[st] 查缺失键的隐式开销，代码仅 10 行且更快。',
        recommendation: '下次复盘直接回归你 04-17 的「for x in set(nums)」最简骨架，牢记两条铁律：外层只扫 set、长度初值永远是 0。',
      },
    },
    filmScript: {
      act1: {
        badge: '哈希去重找起点 · 严卡 O(n)',
        goal: '目标：找出数值连续的最长段（下标不必相邻）',
        visual: {
          type: 'array-tape',
          label: 'nums',
          cells: [4, 2, 1, 3, 7, 2],
          tones: ['sage', 'sage', 'sage', 'sage', 'sand', 'coral'],
          verdictTag: '最长 4 ✓',
          spans: [
            { from: 0, to: 3, on: 'cell', dir: 'down', text: '乱序但凑齐 {1, 2, 3, 4}', tone: 'sage' },
            { from: 5, to: 5, on: 'cell', dir: 'down', text: '重复 2', tone: 'coral' },
          ],
        },
        bottleneck: [
          '直接排序虽然好写，但 O(n log n) 违反题目 O(n) 要求',
          '不排序若从每个数向右硬数，同一长段被重复扫成 O(n²)！',
        ],
        brute: {
          title: '排序或逐点硬扩',
          hint: 'nums.sort() 或每个 x 往后数',
          cost: 'O(n log n) / O(n²) 超标',
          caption: '违背 O(n) 线性约束',
        },
        narration: [
          '第 128 题要在乱序数组里找数值连续的最长段，下标可以不相邻，像这里 1、2、3、4 长度是 4。',
          '题目硬性卡死 O(n) 时间，排序会超标，对每个数都向右硬数又会重复扫描退化成 O(n²)。',
        ],
      },
      act2: {
        heading: '核心推导：只从「无前驱的龙头」向右延伸',
        visual: {
          type: 'hash-complement',
          items: [4, 2, 1, 3, 7],
          activeIdx: 2,
          buckets: [
            { key: '1', val: '龙头 ✓', hit: true },
            { key: '2,3,4', val: '跳过' },
            { key: '7', val: '长=1' },
          ],
          links: [
            { itemIdx: 2, bucketIdx: 0, label: '0∉pool 展开 1→2→3→4!', hit: true },
            { itemIdx: 4, bucketIdx: 2, label: '', hit: false },
          ],
        },
        sideCard: {
          title: '为何两层循环仍 O(n)？',
          rows: [
            { text: '先 pool = set(nums) 去重' },
            { text: 'x-1 in pool → 龙身跳过', tone: 'sky' },
            { text: '仅龙头 1 展开 1→2→3→4', tone: 'coral' },
            { text: '每数最多进 while 1 次', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '摊还线性铁律：外层遍历去重集合 pool，仅当 x−1 不在集合时才向右枚举 y',
        },
        narration: [
          '先把数组塞进哈希集合去重并降成 O(1) 查找。任何连续段都只有一个龙头，标志就是前驱 x 减 1 不在集合里。',
          '像 2、3、4 都有前驱一律跳过，只有龙头 1 一口气扫完 1 到 4。每个数至多被内层访问一次，两层循环依然严格 O(n)。',
        ],
      },
      act3Intro: '用 4、2、1、3、7、2 对照右侧代码，看如何只从龙头起跑。',
      act4: {
        heading: '边界压测：为什么 L5 不能遍历原数组？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例缩影：[1,1,1,2,3]（重复起点×长链才 TLE）',
          miniVisual: {
            type: 'array-tape',
            label: 'nums',
            cells: [1, 1, 1, 2, 3],
            tones: ['coral', 'coral', 'coral', 'sand', 'sand'],
            pointers: { 0: '×1', 1: '×2', 2: '×3' },
            spans: [
              { from: 0, to: 2, on: 'cell', dir: 'down', text: '三个 1 都无前驱，反复扫整段!', tone: 'coral' },
            ],
          },
          failMsg: '重复起点 1 每次都重走 1→2→3，退化 O(n²) TLE！',
          wrong: {
            tag: 'L5 误扫原数组（曾踩 TLE）',
            lines: [
              'for x in nums:',
              '    if x - 1 in pool: continue',
            ],
          },
          right: {
            tag: 'L5 正解：直接遍历去重集合 pool',
            lines: [
              'for x in pool:',
              '    if x - 1 in pool: continue',
            ],
            note: '缺 L6 也会 O(n²)；空数组 best 初值必为 0 非 -1',
          },
        },
        narration: [
          '代码走通了，但第 5 行极易顺手写成遍历原数组 nums。拿含大量重复 1 的反例压测：每个 1 都没有前驱 0，会反复展开整段直接超时。',
          '外层务必直接遍历去重集合 pool，同时别漏第 6 行判前驱，空数组初值设 0。',
        ],
      },
      act5: {
        badge: '识别信号：无序找最长连续段 · 迁移 #200',
        formula: 'for x in pool: 无 x−1 才扩 y',
        verdict: '时间 O(n) · 空间 O(n)',
        narration: [
          '两层循环不一定是平方级，用去重集合加「无前驱才是龙头」，每个元素只走一次。',
          '记住外层扫 pool、初值设为 0，时间与空间复杂度都是 O(n)。',
        ],
      },
    },
  },

  {
    id: 283,
    pitfall: '快慢指针触发移动的条件必须是 nums[fast] != 0，切勿像旧提交那样与去重题混写成 nums[r] != nums[l]（会把 [1,0] 反转成 [0,1]）；同时保持非零相对顺序且不要返回新数组。',
    videoOutro: '你只在 2024 年因把判零条件混写成两指针不等踩过一次坑，之后 C++ 交换版和 Python 覆写补零版都稳过。记住快指针只认非零数、慢指针守非零边界，时间 O(n)，空间 O(1)。',
    personal: {
      stats: {
        total: 4,
        accepted: 3,
        failed: 1,
        breakdown: { 'Wrong Answer': 1 },
        langs: ['Python3', 'C++'],
        lastDate: '2025-07-30',
      },
      hasOwnComment: false,
      intuitionCue: '把慢指针 slow 当成「非零收容区的闸门」，快指针 fast 往前探路：每抓到一个非零数就塞进闸门并右移一格，所有 0 自然被统一赶到队伍尾部。',
      acSolutions: [
        {
          label: '我的覆写补零 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-07-30',
          runtime: '3 ms',
          memory: '18.8 MB',
          percentile: '击败 83% 时间',
          approach: '用 slow、fast 同向双指针第一遍把非零元素依次覆写到前面，第二遍将 [slow, n) 全部置 0，3ms 击败 83%，写入次数极省。',
          code: "class Solution:\n    def moveZeroes(self, nums: List[int]) -> None:\n        \"\"\"\n        Do not return anything, modify nums in-place instead.\n        \"\"\"\n        slow, fast = 0, 0\n        n = len(nums)\n\n        while fast < n:\n            if nums[fast] != 0:\n                nums[slow] = nums[fast]\n                slow += 1\n                fast += 1\n            else:\n                fast += 1\n        \n        while slow < n:\n            nums[slow] = 0\n            slow += 1\n        \n        return nums",
        },
        {
          label: '我的单遍交换 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-17',
          runtime: '26 ms',
          memory: '21.4 MB',
          percentile: '击败 9% 时间',
          approach: '维护 l、r 同向指针，仅当 nums[r] != 0 时执行 swap(nums[l], nums[r]) 并推进 l，一遍扫描原地把零推向末尾。',
          code: "class Solution {\npublic:\n    void moveZeroes(vector<int>& nums) {\n        int l = 0, r = 0;\n        while (r < nums.size()) {\n            if (nums[r] != 0) {\n                swap(nums[l], nums[r]);\n                l ++ ;\n            }\n            r ++ ;\n        }\n    }\n};",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2024-09-17',
          passed: '22 / 74',
          testcase: '输入: [1,0] | 输出: [0,1] | 预期: [1,0]',
          whatWentWrong: '写单遍交换双指针时，把触发条件误写成 if (nums[r] != nums[l])（和「删除有序数组重复项」的模板串台了）；面对 [1, 0]，r=0 时相等跳过，r=1 时 0 != 1 反而把 0 换到了最前面变成 [0, 1]。',
          howFixed: '立刻把判定条件改回 if (nums[r] != 0)，明确只筛选非零元素送进左侧区间，当场 AC。',
          snippet: 'while (r < nums.size()) {\n    if (nums[r] != nums[l]) {\n        swap(nums[l], nums[r]);\n        l ++ ;\n    }',
        },
      ],
      comparison: {
        myStyle: '你已掌握「覆写+末尾补零」与「单遍 swap」两种 O(1) 空间主流写法；最新 Python3 覆写版跑出 3ms 击败 83%，在零较少时比无条件交换更省写操作。',
        optimalDiff: '复杂度同为 O(n) / O(1)；最优单遍交换版只需一个循环且不碰尾部，而你的覆写版末尾多了 return nums（题目要求原地修改不返回）且 if/else 重复写了 fast += 1。',
        recommendation: '两套写法都是面试高分答案：直接沿用你 3ms 的覆写版即可，记得删掉多余的 return nums，把 fast += 1 提到 if 外更清爽。',
      },
    },
    filmScript: {
      act1: {
        badge: '同向双指针 · 原地 O(1) 保序',
        goal: '目标：把所有 0 移至末尾，非零相对顺序不变',
        visual: {
          type: 'array-tape',
          label: 'nums',
          cells: [0, 1, 0, 3, 12],
          tones: ['coral', 'sage', 'coral', 'sage', 'sage'],
          verdictTag: '保序原地 ✓',
          spans: [
            { from: 1, to: 4, on: 'cell', dir: 'down', text: '非零 1 → 3 → 12 相对顺序不能乱', tone: 'sage' },
          ],
        },
        bottleneck: [
          '不能建辅助数组复制（要求空间 O(1) 原地修改）',
          '也不能从末尾拉数填空（会打乱非零元素的原顺序）',
        ],
        brute: {
          title: '遇零左移后缀',
          hint: '每删一个 0，后面元素全左移一格',
          cost: 'O(n²) 搬运次数过多',
          caption: '零越多挪动越慢',
        },
        narration: [
          '第 283 题要把数组里所有 0 原地挪到末尾，且非零数 1、3、12 的先后顺序丝毫不能乱。',
          '每遇一个 0 就把后缀整体左移会退化到 O(n²)，直接从末尾拉数填空又会破坏顺序。',
        ],
      },
      act2: {
        heading: '核心推导：写指针划出三段式循环不变量',
        visual: {
          type: 'array-tape',
          label: 'nums',
          cells: [1, 0, 0, 3, 12],
          tones: ['sage', 'coral', 'coral', 'sky', 'sand'],
          pointers: { 1: 'write', 3: 'read' },
          spans: [
            { from: 0, to: 0, on: 'cell', dir: 'down', text: '有序非零', tone: 'sage' },
            { from: 1, to: 2, on: 'cell', dir: 'down', text: '待推的 0 区', tone: 'coral' },
            { from: 3, to: 4, on: 'cell', dir: 'down', text: '未探区（3 换入 write）', tone: 'sky' },
          ],
        },
        sideCard: {
          title: '遇非零就换入闸门',
          rows: [
            { text: 'read 探到 x = 3 ≠ 0' },
            { text: '与 write=1 处的 0 互换', tone: 'coral' },
            { text: '[1, 3, 0, 0, 12]', tone: 'sage', mono: true },
            { text: 'write += 1 边界右移', tone: 'sky', mono: true },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '三段不变量：[0, write) 全是有序非零，[write, read) 全是 0，遇非零交换即保序',
        },
        narration: [
          '我们用慢指针 write 守住非零区的右边界：它左边全是有序非零数，write 和 read 之间全是被推着走的 0。',
          '快指针 read 扫到 3 时，只要把它和 write 处最左的 0 互换并右移 write，非零顺序一丝不乱，0 整体向右平移。',
        ],
      },
      act3Intro: '对照右侧七行代码，用 [0, 1, 0, 3, 12] 演示原地交换。',
      act4: {
        heading: '边界压测：为什么 L5 绝不能写两指针不等？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：nums = [1, 0]（应保持 [1, 0]）',
          miniVisual: {
            type: 'array-tape',
            label: 'nums',
            cells: [0, 1],
            tones: ['coral', 'sage'],
            pointers: { 0: 'write', 1: 'read' },
            spans: [
              { from: 0, to: 1, on: 'cell', dir: 'down', text: 'read=1 时 0 ≠ 1 反把 0 换到首位!', tone: 'coral' },
            ],
          },
          failMsg: '和去重模板串台，把 [1, 0] 反向换成了 [0, 1]！',
          wrong: {
            tag: 'L5 误写两指针不等（曾踩 WA）',
            lines: [
              'if nums[read] != nums[write]:',
              '    nums[write], nums[read] = x, nums[write]',
            ],
          },
          right: {
            tag: 'L5 正解：只认非零元素 x != 0',
            lines: [
              'if x != 0:',
              '    nums[write], nums[read] = x, nums[write]',
              '    write += 1',
            ],
            note: '也可用「非零覆写+末尾补 0」，零少时写次数更省',
          },
        },
        narration: [
          '主流程走通了，但第 5 行极易和去重模板串台，写成两指针值不等。拿 [1, 0] 压测：read 到 0 时因 0 不等于 1，反而把 0 换到了开头。',
          '筛选条件必须死盯 x 不等于 0，只在发现非零数时交换并推进写指针。',
        ],
      },
      act5: {
        badge: '识别信号：原地过滤且保序 · 迁移 #75',
        formula: 'x != 0 → 换入 write 并 write += 1',
        verdict: '时间 O(n) · 空间 O(1)',
        narration: [
          '看到原地过滤元素且保持相对顺序，立刻上同向快慢指针：慢针守边界，快针探目标。',
          '时间 O(n)、空间 O(1)，升级三色分区直接迁移到第 75 题颜色分类。',
        ],
      },
    },
  },

  {
    id: 11,
    pitfall: '宽度是下标差 j − i 而非垂线根数 j − i + 1；虽然你 4 次全 AC，但 2024-09-17 C++ 曾把 ans 设为 -1，面试务必坚持 ans = 0，并能用反证法讲清「为何只淘汰短板绝不漏解」。',
    videoOutro: '这题你跨两种语言四次提交百分百一次通过，从最初想写 DP 迅速切到相向双指针非常敏锐。复习记牢短板剪枝证明：留短板缩长板绝不变大，所以果断淘汰短板，时间 O(n)，空间 O(1)。',
    personal: {
      stats: {
        total: 4,
        accepted: 4,
        failed: 0,
        breakdown: {},
        langs: ['Python3', 'C++'],
        lastDate: '2025-07-30',
      },
      hasOwnComment: false,
      intuitionCue: '装水量由「宽度 × 短板」锁死：从最宽两端向里收，宽度注定越来越窄，只有狠心扔掉当前更矮的那块板，才有可能换到更高的短板翻盘。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-07-30',
          runtime: '115 ms',
          memory: '27.9 MB',
          percentile: '击败 5% 时间',
          approach: '用相向双指针 i = 0, j = n - 1 从最宽处收缩，每轮用 min(height[i], height[j]) * (j - i) 刷新 ans，并淘汰较矮侧指针。',
          code: "class Solution:\n    def maxArea(self, height: List[int]) -> int:\n        n = len(height)\n        i, j = 0, n - 1\n        ans = 0\n\n        while i < j:\n            ans = max(ans, min(height[i], height[j]) * (j - i))\n            if height[i] < height[j]:\n                i += 1\n            else:\n                j -= 1\n        \n        return ans",
        },
        {
          label: '我的最快 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-04-12',
          runtime: '61 ms',
          memory: '59.9 MB',
          percentile: '击败 6% 时间',
          approach: '首行注释还留着最初想写 DP 的念头，但迅速转成相向双指针 i、j 贪心淘汰短板，一遍 O(n) 空间 O(1) 一次通过。',
          code: "class Solution {\npublic:\n    int maxArea(vector<int>& height) {\n        // dp[i] 表示以第 i 条垂线结尾的容器能容纳最多的水\n        int i = 0, j = height.size()-1;\n        int ans = 0;\n        while (i < j) {\n            ans = max(ans, min(height[i], height[j])*(j - i));\n            if (height[i] < height[j]) i ++ ;\n            else j -- ;\n        }\n        return ans;\n    }\n};",
        },
      ],
      mistakes: [
        {
          onceAc: true,
          status: '一次通过',
          date: '2025-07-30',
          passed: '',
          testcase: '',
          whatWentWrong: '四次跨 C++ 与 Python3 提交全部一次通过！最早你在注释里试探过 DP 思路，却果断识破并切到相向双指针，每轮严格保留高板、淘汰矮板，核心直觉非常稳固。',
          howFixed: '长期复盘防两处退化：一是别把间距 j − i 误加 1，也别像 2024-09-17 C++ 那样把 ans 初始化为 -1；二是面试常追问「为何不会漏最优解」，需能口述短板剪枝反证法。',
        },
      ],
      comparison: {
        myStyle: '你的四版跨语言代码极其一致且干净，全部采用「最宽起步 + 每次淘汰短板」的标准相向双指针，零失误通过率 100%。',
        optimalDiff: '复杂度同为 O(n) / O(1)；若想摆脱 5% 耗时档，可在 if 分支内直接乘较矮侧省去每轮 min()，或用 while 跳过更矮柱子。',
        recommendation: '这套骨架闭眼就能写对，复习重点放在 30 秒口述「剪枝矩阵 / 反证法证明」，以及顺手省掉冗余 min() 提升 Python 常数速度。',
      },
    },
    filmScript: {
      act1: {
        badge: '相向双指针 · n ≤ 10⁵',
        goal: '目标：任选两条竖线，使 宽度 × 较短边 最大',
        visual: {
          type: 'bar-elevation',
          values: [1, 5, 2, 4, 3],
          tones: ['sand', 'sage', 'sand', 'sand', 'sage'],
          zone: { from: 1, to: 4, height: 3, style: 'water', label: '宽3 × 短板3 = 9' },
        },
        bottleneck: [
          '面积由「宽度」与「短板高度」共同制约',
          '固定一侧枚举另一侧需检查全部线对，十万柱必超时！',
        ],
        brute: {
          title: '暴力枚举线对',
          hint: 'for l: for r: min(h[l],h[r])*(r-l)',
          cost: 'O(n²) ≈ 5×10⁹ 次超时',
          caption: '未利用短板剪枝',
        },
        narration: [
          '第 11 题要从一排垂线里挑两条围出最大面积。这里选下标 1 和 4，高 5 配高 3，间距 3 乘短边 3，面积是 9。',
          '暴力枚举所有线对是 O(n²)，十万根柱子直接超时，必须找出能安全剪枝的规则。',
        ],
      },
      act2: {
        heading: '核心推导：留短板缩长板绝不变大，必弃短板',
        visual: {
          type: 'bar-elevation',
          values: [1, 5, 2, 4, 3],
          tones: ['coral', 'sand', 'sand', 'sand', 'sky'],
          pointers: { 0: 'L=1(弃)', 4: 'R=3(留)' },
          zone: { from: 0, to: 4, height: 1, style: 'water', label: '受 L=1 封顶: 面积 ≤ 4' },
        },
        sideCard: {
          title: '为何敢直接扔掉短板？',
          rows: [
            { text: '当前 L=0(高1), R=4(高3)' },
            { text: '若留 L 移 R：宽必缩', tone: 'coral' },
            { text: '且水面仍 ≤ h[L]=1', tone: 'coral' },
            { text: '剪掉整排 → 安全 l+=1', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '短板剪枝铁律：从最宽两端起步，每步只移动较矮一侧指针，n−1 步必扫过全局最优',
        },
        narration: [
          '从最宽的两端出发，此时左板高 1、右板高 3。如果留着短板 1 去向内移动高板 3，宽度只会变窄，水面却永远超不过 1，面积绝不可能变大。',
          '这就证明以左短板 1 为界的所有剩余组合全都是次优解，直接淘汰左指针就能安全剪枝。',
        ],
      },
      act3Intro: '用同一组 [1, 5, 2, 4, 3]，对照代码走一遍相向双指针。',
      act4: {
        heading: '边界压测：如果 L8 移反成淘汰高板会怎样？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：[1, 8, 2, 8, 3]（最优 8×2 = 16）',
          miniVisual: {
            type: 'bar-elevation',
            values: [1, 8, 2, 8, 3],
            tones: ['coral', 'sage', 'sand', 'sage', 'sky'],
            pointers: { 0: 'L卡死', 4: 'R左移' },
            zone: { from: 0, to: 4, height: 1, style: 'water', label: '锁死在 h=1 → 最大仅 4!' },
          },
          failMsg: 'L 始终钉死在矮板 1，错过中间 [1, 3] 的 16！',
          wrong: {
            tag: 'L8-11 判反：移动较高一侧',
            lines: [
              'if height[l] > height[r]: l += 1',
              'else: r -= 1',
            ],
          },
          right: {
            tag: 'L8-11 正解：始终淘汰较矮一侧',
            lines: [
              'if height[l] <= height[r]: l += 1',
              'else: r -= 1',
            ],
            note: '宽度是 r − l 而非 r − l + 1；best 初值必为 0',
          },
        },
        narration: [
          '代码很短，但第 8 行一旦判反成移动高板，拿 [1, 8, 2, 8, 3] 压测：左指针会一直卡死在 1，把最大 16 错算成 4。',
          '记住永远淘汰矮板，等高时移任意一侧都安全，同时注意宽度是 r 减 l 别多加 1。',
        ],
      },
      act5: {
        badge: '识别信号：宽度 × 短板最值 · 迁移 #42',
        formula: 'min(h[l], h[r]) × (r − l) · 移短板',
        verdict: '时间 O(n) · 空间 O(1)',
        narration: [
          '看到受宽度和短板共同制约的二元最值，立刻从最宽两端向内只淘汰矮板。',
          '时间 O(n)、空间 O(1)，同源短板思维直接迁移到第 42 题接雨水。',
        ],
      },
    },
  },

  {
    id: 15,
    pitfall: '外层与内层必须双层去重：你曾在 C++ 与 Python3 两次因内层命中后漏跳重而 WA，还因 while(nums[i+1]==a) 漏写越界判断触发堆溢出 RE！记住外层固定最小项且和前一项比、内层命中后跳过重复 l。',
    videoOutro: '你在这题踩过四次坑：固定中间数去重漏解、外层跳重越界崩溃，以及两年两次忘给内层指针去重。记住：排序固定最小首项，同层只和前一项比，命中后跳重，时间 O(n²)，空间 O(n)。',
    personal: {
      stats: {
        total: 9,
        accepted: 5,
        failed: 4,
        breakdown: { 'Wrong Answer': 3, 'Runtime Error': 1 },
        langs: ['Python3', 'C++'],
        lastDate: '2025-04-21',
      },
      hasOwnComment: false,
      intuitionCue: '先排序让相同数字排排站，固定最小的「大哥」后，剩下两数用左右指针夹逼；去重就像点名只认每批相同数字的「首位代表」，既保留组内重复数又杜绝重复组合。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-04-21',
          runtime: '768 ms',
          memory: '20.2 MB',
          percentile: '击败 20% 时间',
          approach: '排序后外层固定 nums[i] 并跳过重复首项，内层双指针把去重判断直接并入 if/elif 条件（若右侧或左侧与上一步同值即继续内缩），逻辑紧凑。',
          code: "class Solution:\n    def threeSum(self, nums: List[int]) -> List[List[int]]:\n        ans = []\n        nums.sort()\n\n        for i, x in enumerate(nums):\n            if i > 0 and nums[i] == nums[i - 1]:\n                continue\n\n            l, r = i + 1, len(nums) - 1\n            while l < r:\n                if nums[l] + nums[r] > -x or (r + 1 < len(nums) and nums[r] == nums[r + 1]):\n                    r -= 1\n                elif nums[l] + nums[r] < -x or (l - 1 > i and nums[l] == nums[l - 1]):\n                    l += 1\n                else:\n                    ans.append([nums[i], nums[l], nums[r]])\n                    l += 1\n                    r -= 1\n            \n        return ans",
        },
        {
          label: '我的最快 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-17',
          runtime: '55 ms',
          memory: '26.8 MB',
          percentile: '击败 52% 时间',
          approach: '排序后固定 k，加入 nums[k] > 0 提前剪枝与 k 去重，内层用 do...while 跳过所有相邻重复的 i 和 j，55ms 击败 52%。',
          code: "class Solution {\npublic:\n    vector<vector<int>> threeSum(vector<int>& nums) {\n        sort(nums.begin(), nums.end());\n        int n = nums.size();\n        vector<vector<int>> ans;\n        for (int k = 0; k < n - 2; k ++ ) {\n            int i = k + 1, j = n - 1;\n            if (nums[k] > 0) break;\n            if (k > 0 && nums[k] == nums[k - 1]) continue;\n\n            while (i < j) {\n                int sum = nums[k] + nums[i] + nums[j];\n                if (sum == 0) {\n                    ans.push_back({nums[k], nums[i], nums[j]});\n                    do i ++ ; while (i < j && nums[i] == nums[i - 1]);\n                    do j -- ; while (i < j && nums[j] == nums[j + 1]);\n                } else if (sum > 0) {\n                    do j -- ; while (i < j && nums[j] == nums[j + 1]);\n                } else {\n                    do i ++ ; while (i < j && nums[i] == nums[i - 1]);\n                }\n            }\n        }\n        return ans;\n    }\n};",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2025-03-17',
          passed: '132 / 314',
          testcase: '输入: [2,-3,0,-2,-5,-5,-4,1,2,-2,2,0,2,-4,5,5,-10] | 输出含重复 [0,5,-5]、[2,2,-4]',
          whatWentWrong: '2024 C++（[-2,0,0,2,2]）与 2025 Python3 两次同坑：外层去重了，但内层命中只写 l+=1, r-=1 忘了跳过连续相等值，致重复三元组被反复收集。',
          howFixed: '命中后立即追加 while l < r and nums[l] == nums[l - 1]: l += 1（或在进入下轮时过滤重复边界），彻底消除内层重解。',
          snippet: 'else:\n    ans.append([nums[l], nums[r]])\n    l += 1\n    r -= 1',
        },
        {
          status: 'Runtime Error',
          date: '2024-04-13',
          passed: '11 / 313',
          testcase: '输入: [0,0,0,0] | AddressSanitizer: heap-buffer-overflow',
          whatWentWrong: '在 C++ 外层循环末尾手写 while(nums[i + 1] == a) i++; 跳过重复首项，但漏掉 i + 1 < nums.size() 边界保护；遇到全零数组 [0,0,0,0] 时一路越界读到 nums[4] 引发堆溢出崩溃。',
          howFixed: '改用循环头部的安全前向去重 if (i > 0 && nums[i] == nums[i - 1]) continue;，绝不会访问 i + 1 越界。',
          snippet: '    while(nums[i + 1] == a) i ++ ;\n}',
        },
        {
          status: 'Wrong Answer',
          date: '2022-12-02',
          passed: '169 / 311',
          testcase: '输入: [-1,0,1,2,-1,-4,-2,-3,3,0,4] | 漏掉 [-1,-1,2]',
          whatWentWrong: '最早尝试固定三元组的「中间数」nums[i] 再向两侧扩张，并用 nums[i] == res.back()[1] 去重，结果收集 [-2,-1,3] 后把第二个 -1 误杀，直接漏掉了 [-1,-1,2]（且长度 <3 时错返 {{}}）。',
          howFixed: '统一改为固定有序三元组的「最左最小数」i，在右侧 [i+1, n-1] 做相向双指针，去重逻辑立刻清晰无死角。',
          snippet: 'for (int i = 1; i < nums.size() - 1; i ++ ) {\n    if (res.size() && nums[i] == res[res.size() - 1][1]) continue;\n    int j = i - 1, k = i + 1;',
        },
      ],
      comparison: {
        myStyle: '你的 C++ 版（55ms）带 nums[k] > 0 剪枝非常成熟；Python3 最新版把去重嵌进 if/elif 较短，但少了正数剪枝且每轮多做判重，耗时 768ms。',
        optimalDiff: '复杂度同为 O(n²) / O(n)；最优解仅在命中 else 处跳重 nums[l]（因为 l 严格变大后对应 r 必变小，不必再单独跳 r），且外层只枚举到 len(nums) - 2。',
        recommendation: '面试推荐把你 C++ 版的「if nums[i] > 0: break」剪枝搬进 Python3，并在命中分支里跳重 l，既清晰防错又能把运行时间砍半。',
      },
    },
    filmScript: {
      act1: {
        badge: '排序 + 双指针 · n ≤ 3000',
        goal: '目标：找出所有和为 0 且不重复的三元组',
        visual: {
          type: 'array-tape',
          label: 'nums',
          cells: [-1, 0, 1, 2, -1],
          tones: ['coral', 'sage', 'sage', 'sky', 'coral'],
          verdictTag: '共 2 组 ✓',
          spans: [
            { from: 0, to: 2, on: 'cell', dir: 'down', text: '[-1, 0, 1] = 0', tone: 'sage' },
            { from: 0, to: 4, on: 'cell', dir: 'down', text: '[-1, -1, 2] = 0（允许同值不同下标）', tone: 'sky' },
          ],
        },
        bottleneck: [
          '无序状态下三层枚举高达 O(n³)，n = 3000 达百亿级',
          '更棘手的是去重：同值不同下标允许，结果重复不行！',
        ],
        brute: {
          title: '三重循环 + 集合去重',
          hint: 'for i: for j: for k: sort 入 set',
          cost: 'O(n³) 必然超时',
          caption: '降维与去重双瓶颈',
        },
        narration: [
          '第 15 题要找出所有和为 0 且不重复的三元组，组内可以有相同数字，但答案组合不能重复。',
          '暴力三层枚举高达 O(n³)，还得拿排序元组塞集合去重，三千个数直接超时。',
        ],
      },
      act2: {
        heading: '核心推导：先排序，一箭双雕解降维与去重',
        visual: {
          type: 'array-tape',
          label: 'sorted',
          cells: [-1, -1, 0, 1, 2],
          tones: ['coral', 'sky', 'sand', 'sand', 'sage'],
          pointers: { 0: '固定 i', 1: 'l →', 4: '← r' },
          spans: [
            { from: 0, to: 1, on: 'cell', dir: 'down', text: '重复值紧邻', tone: 'coral' },
            { from: 1, to: 4, on: 'cell', dir: 'down', text: '右侧有序：双指针夹逼找 +1', tone: 'sage' },
          ],
        },
        sideCard: {
          title: '排序带来的两大红利',
          rows: [
            { text: '固定最小项 nums[i] = -1' },
            { text: 'total<0→l++ · >0→r--', tone: 'sky', mono: true },
            { text: '重复数聚堆：只认首位', tone: 'coral' },
            { text: '外层 O(n) × 内层 O(n)', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '降维去重铁律：先升序，固定 i 在右侧相向夹逼；外层比前项、内层命中后跳重复 l',
        },
        narration: [
          '先升序排成负 1、负 1、0、1、2，重复数就挨在一起了。固定最左的 i，右边用 l、r 从两头往中间找。',
          '和太小就右移 l：r 已经是右边最大的数，这个 l 配谁都不够，可以放心丢掉。和太大就左移 r，道理相同。相同的首项只算第一个。',
        ],
      },
      act3Intro: '对照右侧代码，用 [-1, 0, 1, 2, -1] 完整走一遍排序双指针。',
      act4: {
        heading: '边界压测：为什么 L6 只能比 i−1 不能比 i+1？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：sorted = [-1, -1, 0, 1, 2]（漏解！）',
          miniVisual: {
            type: 'array-tape',
            label: 'sorted',
            cells: [-1, -1, 0, 1, 2],
            tones: ['coral', 'coral', 'sand', 'sand', 'sage'],
            pointers: { 0: 'i=0 被跳!', 4: '配 +2' },
            spans: [
              { from: 0, to: 1, on: 'cell', dir: 'down', text: '误判 nums[0]==nums[1]，漏 [-1,-1,2]!', tone: 'coral' },
            ],
          },
          failMsg: 'i=0 直接被跳过，组内含两个 -1 的合法解被误杀！',
          wrong: {
            tag: 'L6 误向后判重（曾踩 WA/RE）',
            lines: [
              'if nums[i] == nums[i + 1]:',
              '    continue',
            ],
          },
          right: {
            tag: 'L6 正解：向前和前一项比较',
            lines: [
              'if i and nums[i] == nums[i - 1]:',
              '    continue',
            ],
            note: '内层命中后 L19 须 while 跳重复 nums[l]，防重解',
          },
        },
        narration: [
          '主流程走通了，但第 6 行极易误写成和后一项比。拿负 1、负 1、0、1、2 压测：下标 0 的负 1 被跳过，误杀负 1、负 1、2 这组解。',
          '外层只和前一项 i 减 1 比，且内层命中后务必跳掉重复的 l，防输出重复解。',
        ],
      },
      act5: {
        badge: '识别信号：无序多元组定和去重 · 迁移 #18',
        formula: 'sort → 固定 i 判前重 → 双指针命中跳重',
        verdict: '时间 O(n²) · 空间 O(n)',
        narration: [
          '看到多数组合求和还要去重，先排序再固定首项接双指针，牢记同层只和前一项比。',
          '时间 O(n²)，可加 nums[i] 大于 0 剪枝，直接推广到四数之和。',
        ],
      },
    },
  },

  {
    id: 42,
    pitfall: '切勿给前缀数组硬编码定长（你曾开 int maxl[220] 在 980 柱用例越界 RE），用栈/deque 取尾前务必判空；双指针法每步先更新两侧极值，确保水深非负且谁矮结算谁。',
    videoOutro: '你已经把单调栈「横着下水泥」、前后缀「竖着按列」和双指针 O(1) 空间全部打通，最新 Python 仅 3 毫秒击败 99%。记住木桶短板原理：谁矮结算谁，时间 O(n)，空间 O(1)。',
    personal: {
      stats: {
        total: 10,
        accepted: 8,
        failed: 2,
        breakdown: { 'Runtime Error': 2 },
        langs: ['Python3', 'C++'],
        lastDate: '2025-07-30',
      },
      hasOwnComment: true,
      intuitionCue: '你自己在代码里写过两条封神注释：「单调递减栈，横着看，假想在下水泥」与「竖着看，找向左向右最高的柱子，与较矮者的高度差就是能接的雨水」——双指针正是把「竖着看」压成 O(1) 空间。',
      acSolutions: [
        {
          label: '我的最快双指针 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-07-30',
          runtime: '3 ms',
          memory: '19 MB',
          percentile: '击败 99% 时间',
          approach: '用相向双指针 i、j 维护 leftmax 与 rightmax，比较 height[i] 与 height[j]，哪侧更矮立刻结算该列积水，仅 3ms 击败 99% 且空间 O(1)。',
          code: "class Solution:\n    def trap(self, height: List[int]) -> int:\n        n = len(height)\n        i, j = 0, n - 1\n        leftmax, rightmax = 0, 0\n        ans = 0\n\n        while i < j:\n            if height[i] < height[j]:\n                if height[i] < leftmax:\n                    ans += leftmax - height[i]\n                else:\n                    leftmax = height[i]\n                i += 1\n            else:\n                if height[j] < rightmax:\n                    ans += rightmax - height[j]\n                else:\n                    rightmax = height[j]\n                j -= 1\n        \n        return ans",
        },
        {
          label: '我的「横着下水泥」单调栈 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-13',
          runtime: '16 ms',
          memory: '25.1 MB',
          percentile: '击败 5% 时间',
          approach: '按行接水的单调递减栈实现：遇到更高右墙 height[i] 时弹出槽底 midH，用 width * (min(leftH, rightH) - midH) 逐层横向累加雨水。',
          code: "class Solution {\npublic:\n    int trap(vector<int>& height) {\n        // 单调递减栈，横着看，假想在下水泥，维护最近的比自己高的柱子\n        stack<int> S;\n        int n = height.size();\n        int ans = 0;\n        for (int i = 0; i < n; i ++ ) {\n            while (S.size() && height[i] > height[S.top()]) {\n                int rightH = height[i];\n                int midH = height[S.top()]; S.pop();\n                if (S.size() == 0) continue;\n                int leftH = height[S.top()];\n                int width = i - S.top() - 1;\n                int deltaH = min(rightH, leftH) - midH;\n                ans += width * deltaH;\n            }\n            S.push(i);\n        }\n        return ans;\n    }\n};",
        },
      ],
      mistakes: [
        {
          status: 'Runtime Error',
          date: '2024-04-18',
          passed: '20 / 322',
          testcase: '输入: [980,979,...,856]（980 根柱子）| index 979 out of bounds for type int[220]',
          whatWentWrong: '写前后缀最大值数组时，随手把 C++ 定长数组开成 int maxl[220], maxr[220]（且遗留了调试 printf），遇到长度 980 的递减柱列访问 maxr[979] 当场数组越界崩溃。',
          howFixed: '先把定长数组扩到 20010 过关，随后进化成 O(1) 空间相向双指针，彻底告别固定大小数组越界风险。',
          snippet: 'int maxl[220], maxr[220];\nmaxl[0] = 0, maxr[height.size()-1] = 0;\nfor (int i = 1; i < height.size(); i ++ ) maxl[i] = max(height[i-1], maxl[i-1]);',
        },
        {
          status: 'Runtime Error',
          date: '2024-04-18',
          passed: '0 / 322',
          testcase: '输入: [0,1,0,2,1,0,1,3,2,1,2,1] | reference binding to misaligned address (stl_deque.h)',
          whatWentWrong: '最早尝试用 deque<int> s1 从左扫到最高柱，但首轮循环 s1 为空且 height[0] != maxh，直接执行 height[i] > s1.back() 触发空容器解引用未定义行为。',
          howFixed: '容器访问 top()/back() 前必须先判空（如你单调栈版中的 while (S.size() && ...) 与 if (S.size() == 0) continue）。',
          snippet: 'if (height[i] == maxh) {\n    s1.push_back(i);\n    break;\n}\nif (height[i] > s1.back()) s1.push_back(i);',
        },
      ],
      comparison: {
        myStyle: '你完整走通了本题三大范式：单调栈「横着看」、前后缀数组「竖着看」以及双指针 O(1) 空间；最新 Python3 双指针版仅 3ms 击败 99%，堪称教科书级演进。',
        optimalDiff: '复杂度已达绝对最优 O(n) / O(1)；你比 height[i] < height[j] 与最优解比 left <= right 数学等价，最优解分支更少。',
        recommendation: '面试首选你 3ms 的双指针骨架，再顺手秀出「横着下水泥 vs 竖着按列」两种物理视角，面试官一定会眼前一亮。',
      },
    },
    filmScript: {
      act1: {
        badge: '双指针按列接水 · n ≤ 2×10⁴',
        goal: '目标：计算下雨后柱子凹槽一共能接住多少格水',
        visual: {
          type: 'bar-elevation',
          values: [2, 0, 3, 0, 1],
          tones: ['sand', 'sky', 'sand', 'sky', 'sand'],
          zone: { from: 0, to: 2, height: 2, style: 'water', label: '左槽 2 格 + 右槽 1 格 = 3' },
        },
        bottleneck: [
          '每列水深 = min(左最高, 右最高) − 自身高度',
          '逐列左右扫要 O(n²)，预存前后缀数组又要 O(n) 空间',
        ],
        brute: {
          title: '逐列左右扫挡板',
          hint: 'for i: min(max(h[:i+1]), max(h[i:]))',
          cost: 'O(n²) 重复扫描超时',
          caption: '前后缀表仍占 O(n) 空间',
        },
        narration: [
          '第 42 题接雨水，每列蓄水等于左右两侧最高挡板的较矮者减去自身高度，这里两洼地共接 3 格。',
          '逐列向左右扫描会 O(n²) 超时，开两个前后缀数组又多占 O(n) 空间。',
        ],
      },
      act2: {
        heading: '核心推导：短板锁死水位，「谁矮就结谁」',
        visual: {
          type: 'bar-elevation',
          values: [2, 0, 3, 0, 1],
          tones: ['sky', 'sage', 'mustard', 'coral', 'sand'],
          pointers: { 0: 'left=2', 1: '已结+2', 4: 'right=1' },
          zone: { from: 3, to: 3, height: 1, style: 'water', label: '短板锁死 +1' },
        },
        sideCard: {
          title: '为何不用看中间柱子？',
          rows: [
            { text: '已知 left=2, right=1' },
            { text: 'r 真实左高 ≥ left = 2', tone: 'sky' },
            { text: 'min(真左高, 1) ≡ 1', tone: 'coral', mono: true },
            { text: '短板已锁死 → 当场结算 r', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '双指针 O(1) 铁律：先更新 left/right，哪侧最高更矮就立刻结算哪侧并向内推进',
        },
        narration: [
          '省掉前后缀数组的秘诀在短板锁死：当右侧最高 1 小于左侧最高 2 时，中间不管藏多高的柱子，右侧列真正的左挡板只会大于等于 2。',
          '因此该列水位已被较矮的 right 唯一锁死，当场结算并左移右针，只用 O(1) 空间一遍算完。',
        ],
      },
      act3Intro: '用 [2, 0, 3, 0, 1] 对照右侧代码，看双指针如何谁矮结谁。',
      act4: {
        heading: '边界压测：为什么 L8 只能结算较矮一侧？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：height = [2, 0, 1]（正确接水 1）',
          miniVisual: {
            type: 'bar-elevation',
            values: [2, 0, 1],
            tones: ['coral', 'coral', 'sky'],
            pointers: { 0: 'left=2', 2: 'right=1' },
            zone: { from: 0, to: 2, height: 2, style: 'water', label: '按高墙 2 算水会漫出右壁!' },
          },
          failMsg: '结算高墙侧把水算到高 2，右侧仅高 1 早已漏水！',
          wrong: {
            tag: 'L8 判反：错结较高一侧',
            lines: [
              'if left >= right:',
              '    water += left - height[l]; l += 1',
            ],
          },
          right: {
            tag: 'L8 正解：谁矮结谁（且先更新极值）',
            lines: [
              'if left <= right:',
              '    water += left - height[l]; l += 1',
            ],
            note: '双指针 O(1) 空间，彻底杜绝定长数组越界（曾踩 RE）',
          },
        },
        narration: [
          '代码走通了，但第 8 行一旦写反成结算高墙侧，拿 [2, 0, 1] 压测：左高 2 会按水位 2 算水，可右墙只有 1 早就漏光了。',
          '务必先更新极值再谁矮结谁；双指针零数组，也彻底告别定长数组越界崩溃。',
        ],
      },
      act5: {
        badge: '识别信号：两侧挡板按列蓄水 · 迁移 #84',
        formula: 'left ≤ right → water += left − h[l]',
        verdict: '时间 O(n) · 空间 O(1)',
        narration: [
          '记住按列看水、谁矮结谁：矮侧已有对侧更高挡板兜底，当场结算不留遗憾。',
          '时间 O(n)、空间 O(1)，流式输入可切单调栈，迁移到第 84 题最大矩形。',
        ],
      },
    },
  },

  {
    id: 3,
    pitfall: '最大长度 ans 必须初始化为 0（你曾连过 987 格唯独因 ans = -1 挂在空串 ""）；切勿遇重整窗清空（错算 "dvdf"），若用直跳法务必套 max 防左界倒退。',
    videoOutro: '你最新滑窗写法已跑出 39 毫秒击败 100%，但曾因 ans 错设负一在 987 过 1 挂上丢分。记住空串初值必为 0，左边界只进不退绝不整窗清空，时间 O(n)，空间 O(|Σ|)。',
    personal: {
      stats: {
        total: 11,
        accepted: 7,
        failed: 4,
        breakdown: { 'Wrong Answer': 3, 'Compile Error': 1 },
        langs: ['Python3', 'C++'],
        lastDate: '2025-09-20',
      },
      hasOwnComment: false,
      intuitionCue: '把滑窗想成一节只收不重名乘客的车厢：右门新上重名乘客时，左门要么逐人请下车直到旧同名离开，要么看花名册一步跳到旧同名身后——但左门只往右挪绝不倒车。',
      acSolutions: [
        {
          label: '我的最新满分 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-09-20',
          runtime: '39 ms',
          memory: '17.6 MB',
          percentile: '击败 100% 时间',
          approach: '标准不定长滑动窗口：Counter 记录窗内字符频次，右移 r 加入 s[r]，若 C[s[r]] > 1 则用 while 收缩 l 直到消除重复，再更新 ans = max(ans, r - l + 1)，39ms 击败 100%。',
          code: "class Solution:\n    def lengthOfLongestSubstring(self, s: str) -> int:\n        C = Counter()\n        ans = 0\n        tep = 0\n\n        l, r = 0, 0\n\n        while r < len(s):\n            C[s[r]] += 1\n            while C[s[r]] > 1:\n                C[s[l]] -= 1\n                l += 1\n            ans = max(ans, r - l + 1)\n            r += 1\n\n        return ans",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2025-09-20',
          passed: '987 / 988',
          testcase: '输入: "" | 输出: -1 | 预期: 0',
          whatWentWrong: '滑窗主逻辑已完全正确、连过 987 格，却和 #128 一样把 ans 错设成 -1，导致空串 "" 不进循环返回 -1（另有 2 次早期 WA 发生在模板定型前）。',
          howFixed: '把 ans = -1 改为 ans = 0 并删去外层多余的 if C[s[r]] > 1 判断，1 分钟内即 39ms 满分通过。',
          snippet: 'C = Counter()\nans = -1\ntep = 0\n\nl, r = 0, 0',
        },
        {
          status: 'Compile Error',
          date: '2024-04-18',
          passed: '0 / 4',
          testcase: "error: redefinition of 's' with a different type: unordered_set<char> vs string",
          whatWentWrong: 'C++ 初刷时把集合也命名成 s 遮蔽了函数参数 string s 引发编译报错；更本质的是企图在遇重复时 s.clear() 整窗清空，这在 "dvdf" 上会误丢 v 导致少算。',
          howFixed: '重命名容器避免遮蔽参数 s，并放弃整窗清空，改用标准双指针滑窗只弹出冲突字符及其左侧部分。',
          snippet: 'int lengthOfLongestSubstring(string s) {\n    int f[50100];\n    unordered_set<char> s;\n    for (int i = 0; i < s.size(); i ++ ) {',
        },
      ],
      comparison: {
        myStyle: '你最新的「Counter + while 逐格收缩」滑窗模板非常扎实，39ms 直接击败 100%，且这套模板可直接无缝迁移到「最多 k 个不同字符」等面试变体（删去无用变量 tep 更整洁）。',
        optimalDiff: '复杂度同为 O(n) / O(|Σ|)；最优解改用 last 哈希表记最近下标，用 max(left, last[ch]+1) 一步直跳省掉内层 while，仅 7 行。',
        recommendation: '你的通用滑窗模板已是满分速度且迁移性更强，复习时同时记住「最近下标直跳 + max 防回退」，并彻底改掉「长度初值写 -1」的习惯。',
      },
    },
    filmScript: {
      act1: {
        badge: '滑动窗口 · n ≤ 5×10⁴（ASCII）',
        goal: '目标：找出不含重复字符的最长连续子串长度',
        visual: {
          type: 'array-tape',
          label: 's',
          cells: ['a', 'b', 'b', 'a'],
          tones: ['sage', 'sage', 'coral', 'sand'],
          verdictTag: '最长 2 ✓',
          spans: [
            { from: 0, to: 1, on: 'cell', dir: 'down', text: '"ab" 合法 (长 2)', tone: 'sage' },
            { from: 0, to: 2, on: 'cell', dir: 'down', text: '"abb" 遇重 b 失效!', tone: 'coral' },
          ],
        },
        bottleneck: [
          '每固定一个起点向右硬扩，遇无重复长串会扫描 O(n²) 次',
          '遇重复若整窗清空重来，又会像 "dvdf" 一样漏掉有效前缀！',
        ],
        brute: {
          title: '枚举起止点验重',
          hint: 'for l: for r: check s[l..r] 无重',
          cost: 'O(n²) 反复重查窗口',
          caption: '左边界只需单调右移',
        },
        narration: [
          '第 3 题要找不含重复字符的最长连续子串，像在 abba 里，最长无重片段长度为 2。',
          '暴力固定每个起点往右硬扩会退化到 O(n²)，遇重复整窗清空又会在 dvdf 上漏解。',
        ],
      },
      act2: {
        heading: '核心推导：左边界单调不退，直跳必套 max',
        visual: {
          type: 'array-tape',
          label: 's',
          cells: ['a', 'b', 'b', 'a'],
          tones: ['sand', 'coral', 'sage', 'sage'],
          pointers: { 0: '旧a(窗外)', 2: 'left', 3: 'right' },
          spans: [
            { from: 2, to: 3, on: 'cell', dir: 'down', text: '当前无重窗 "ba"（长 2）', tone: 'sage' },
            { from: 0, to: 1, on: 'cell', dir: 'down', text: 'last[a]+1 = 1 在 left 左侧!', tone: 'coral' },
          ],
        },
        sideCard: {
          title: '最近下标一步直跳',
          rows: [
            { text: '表记 last = {a:0, b:2}' },
            { text: '右端读入 a (right=3)', tone: 'sky' },
            { text: 'max(left=2, 0+1) = 2', tone: 'coral', mono: true },
            { text: '左界留在 2 · 绝不倒退', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '直跳滑窗铁律：last[ch] 记录最近下标，每次 left = max(left, last[ch] + 1) 只进不退',
        },
        narration: [
          '合法左边界随右端点单调不减。用哈希表记下每个字符上次出现的下标，撞车时左边界能一步跳到旧位置后面。',
          '关键在 abba 末尾的 a：它的旧下标 0 早已在当前窗口左侧之外，套上 max 才能保证 left 留在 2 绝不倒车。',
        ],
      },
      act3Intro: '用经典陷阱串 abba 对照右侧七行代码，走一遍最近下标直跳。',
      act4: {
        heading: '边界压测：为什么 L6 漏写 max 会倒车出错？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：s = "abba"（正确返回 2）',
          miniVisual: {
            type: 'array-tape',
            label: 's',
            cells: ['a', 'b', 'b', 'a'],
            tones: ['sand', 'coral', 'coral', 'sky'],
            pointers: { 1: 'left倒回1!', 3: 'right' },
            spans: [
              { from: 1, to: 3, on: 'cell', dir: 'down', text: '误把重复 "bba" 算成长度 3!', tone: 'coral' },
            ],
          },
          failMsg: '旧 a=0 拉回 left=1，把两个 b 重新圈进窗口错返 3！',
          wrong: {
            tag: 'L6 漏套 max：允许 left 倒退',
            lines: [
              'if ch in last:',
              '    left = last[ch] + 1',
            ],
          },
          right: {
            tag: 'L6 正解：套 max 保证只进不退',
            lines: [
              'left = max(left, last.get(ch, -1) + 1)',
              'last[ch] = right',
            ],
            note: '空串 "" 须返回 0，best 初值必为 0 非 -1（曾踩 WA）',
          },
        },
        narration: [
          '代码走通了，但第 6 行极易漏写 max。拿 abba 压测：末尾 a 若直接把 left 赋成 1，左界倒车会把 bba 错算成 3。',
          '务必套上 max 保证只进不退，同时记牢空串时 best 初值必为 0 不能写负一。',
        ],
      },
      act5: {
        badge: '识别信号：最长无重复连续子串 · 迁移 #76',
        formula: 'left = max(left, last[ch] + 1)',
        verdict: '时间 O(n) · 空间 O(|Σ|)',
        narration: [
          '看到最长无重复子串，用最近下标哈希表加 max 直跳左界；变体题可换频次计数逐格收缩。',
          '时间 O(n)、空间字符集大小，滑窗框架直接迁移到第 76 题最小覆盖子串。',
        ],
      },
    },
  },

  {
    id: 438,
    pitfall: '切勿在 s 比 p 短时强行预填窗口（你曾在 C++ 触发越界 RE），也别对窗口排序却忘了排 p；同时注意 Counter 逐轮判等 C == gt 常数偏高（319ms），改判窗长或 26 频次数组更稳更快。',
    videoOutro: '你曾踩过窗口排了序却忘排 p、以及 s 短于 p 预填越界两个坑，最新上限收缩滑窗思路很巧，但每步比对字典拖到 319 毫秒。改成判窗长等于 m 或 26 数组对比，时间 O(n + m)，空间 O(1)。',
    personal: {
      stats: {
        total: 9,
        accepted: 7,
        failed: 2,
        breakdown: { 'Wrong Answer': 1, 'Runtime Error': 1 },
        langs: ['Python3', 'C++'],
        lastDate: '2025-04-18',
      },
      hasOwnComment: false,
      intuitionCue: '拿一个宽度卡死为 len(p) 的透明相框在 s 上逐格右滑：每挪一格只进右端新字母、踢左端旧字母，相框里 26 个字母存货账单和 p 对上就记下起点。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-04-18',
          runtime: '319 ms',
          memory: '18.2 MB',
          percentile: '击败 15% 时间',
          approach: '巧妙改用「不定长上限收缩滑窗」：每步纳入 s[i] 并用 while C[s[i]] > gt[s[i]] 收缩 left，维持窗内所有字母频次均不超标，最后检验 C == gt 记录起点。',
          code: "class Solution:\n    def findAnagrams(self, s: str, p: str) -> List[int]:\n        left = 0\n        ans = []\n        C = Counter()\n        gt = Counter(p)\n\n        for i in range(len(s)):\n            C[s[i]] += 1\n            while C[s[i]] > gt[s[i]]:\n                C[s[left]] -= 1\n                left += 1\n            if C == gt:\n                ans.append(left)\n        \n        return ans",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2025-04-17',
          passed: '46 / 65',
          testcase: '输入: s = "eklpyq...eklpy" | 输出: [] | 预期: [4,30,56,...]',
          whatWentWrong: '先尝试暴力切窗排序，把窗口子串排了序 "".join(sorted(s[i:i+l])) 却直接和未排序的原串 p 比较！前 46 个用例恰好 p 本身有序而蒙混过关，遇到无序 p 立刻全空（且修完排序仍慢达 8122ms）。',
          howFixed: '彻底放弃逐窗切片排序，改用增量维护频次的滑动窗口，耗时从 8122ms 骤降至 319ms。',
          snippet: 'for i in range(len(s) - l + 1):\n    if \'\'.join(sorted(s[i: i + l])) == p:\n        ans.append(i)',
        },
        {
          status: 'Runtime Error',
          date: '2024-04-19',
          passed: '20 / 65',
          testcase: '输入: s = "aaaaaaaaaa", p = "aaaaaaaaaaaaa" | stl_vector.h unsigned offset overflow',
          whatWentWrong: '写 C++ 定长滑窗时先 while (right < p.size() - 1) 预填窗口，却漏判 s.size() < p.size()；遇 s 长 10、p 长 13 时读到 \'\\0\' 致负索引越界崩溃。',
          howFixed: '先特判 s.size() < p.size() 返回空（C++ 随即跑出 7ms），或在单循环里按 i >= len(p) 动态移除左端避免预填越界。',
          snippet: 'int left = 0, right = 0;\nwhile (right < p.size() - 1) S[(s[right ++ ] - \'a\')]++;',
        },
      ],
      comparison: {
        myStyle: '你最新的「上限收缩滑窗」思路其实非常高级：保证窗内任意字母不超标，自然免去了 s 比 p 短的越界风险，一套模板通吃多道滑窗题。',
        optimalDiff: '每步判 C == gt 依赖 Python 3.10+ 且耗 319ms；其实窗内已不超标，改成 i - left + 1 == len(p) 即可 O(1) 判定！最优解用 26 维数组定长滑窗。',
        recommendation: '保留你这套上限收缩骨架，只需把 C == gt 换成 i - left + 1 == len(p) 即可瞬间提速并兼容所有 Python 版本；也熟记 26 数组定长滑窗作备选。',
      },
    },
    filmScript: {
      act1: {
        badge: '定长滑动窗口 · n ≤ 3×10⁴',
        goal: '目标：找出 s 中所有 p="abc" 异位词的起始下标',
        visual: {
          type: 'array-tape',
          label: 's',
          cells: ['c', 'b', 'a', 'b', 'a', 'd'],
          tones: ['sage', 'sage', 'sage', 'sand', 'sand', 'sand'],
          verdictTag: '起点 [0]',
          spans: [
            { from: 0, to: 2, on: 'cell', dir: 'down', text: '起点 0: "cba" 是 "abc" 异位词 ✓', tone: 'sage' },
            { from: 1, to: 3, on: 'cell', dir: 'down', text: '起点 1: "bab" 缺 c ✕', tone: 'coral' },
          ],
        },
        bottleneck: [
          '相邻两个定长窗口共享 m−1 个字符，几乎完全重叠',
          '每窗都切片重排或重数频次，耗 O(n·m log m) 白干重复活！',
        ],
        brute: {
          title: '逐窗切片排序比对',
          hint: 'for i: sorted(s[i:i+m])==sorted(p)',
          cost: 'O(n·m log m) 龟速超时',
          caption: '重复处理中间 m−1 字符',
        },
        narration: [
          '第 438 题要在主串 s 里找所有和 p 互为异位词的子串起点，这里只有起点 0 的 cba 命中。',
          '如果每个窗口都重新切片排序，相邻窗口共享的字符全被白白重排，耗时直接飙升。',
        ],
      },
      act2: {
        heading: '核心推导：定长相框右滑，每步只动首尾两格',
        visual: {
          type: 'array-tape',
          label: 's',
          cells: ['c', 'b', 'a', 'b', 'a', 'd'],
          tones: ['coral', 'sky', 'sky', 'sage', 'sand', 'sand'],
          pointers: { 0: '出 -1', 3: '进 +1' },
          spans: [
            { from: 1, to: 2, on: 'cell', dir: 'down', text: '中间 "ba" 原地复用', tone: 'sky' },
            { from: 1, to: 3, on: 'cell', dir: 'down', text: '新窗口 [1..3] = "bab"（仅改 2 处计数）', tone: 'sage' },
          ],
        },
        sideCard: {
          title: '26 格频次增量更新',
          rows: [
            { text: '右端进 s[i]：win[b] += 1', tone: 'sage' },
            { text: 'i≥m 出 s[i-m]：win[c]-=1', tone: 'coral' },
            { text: '直接比 win == need', tone: 'sky', mono: true },
            { text: '仅 26 项 → O(1) 判定', tone: 'sand' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '定长滑窗三步曲：右端进窗 → i ≥ m 左端出窗 → 判 win == need 记起点 i − m + 1',
        },
        narration: [
          '异位词长度必定固定为 m，窗口右移一格时中间字符原封不动，只需给新进字符计数加一、滑出字符减一。',
          '比如窗口从 cba 滑到 bab，只多了一个 b、少了一个 c。',
          '只有 26 个小写字母，每步更新两处再比对频次数组只要常数时间，命中后仍只滑一格，绝不漏掉重叠解。',
        ],
      },
      act3Intro: '用 cbabad 和 abc 对照右侧代码，演示定长窗口计数。',
      act4: {
        heading: '边界压测：为什么 L12 起点是 i − m + 1？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：s = "cba", p = "abc"（m = 3，起点 0）',
          miniVisual: {
            type: 'array-tape',
            label: 's',
            cells: ['c', 'b', 'a'],
            tones: ['sage', 'sage', 'sage'],
            pointers: { 0: '起点=0', 2: 'i=2' },
            spans: [
              { from: 0, to: 2, on: 'cell', dir: 'down', text: '闭区间 [0..2] 长 m=3 → 起点 2−3+1 = 0', tone: 'sage' },
            ],
          },
          failMsg: '少加 1 写成 i − m = −1，且切忌 i ≥ m−1 触发 s[-1]！',
          wrong: {
            tag: 'L12 差一错误：漏写 + 1',
            lines: [
              'if win == need:',
              '    ans.append(i - m)',
            ],
          },
          right: {
            tag: 'L12 正解：闭区间起点 i - m + 1',
            lines: [
              'if win == need:',
              '    ans.append(i - m + 1)',
            ],
            note: '单循环按 i>=m 出窗，天然防 s 短于 p 越界（曾踩 RE）',
          },
        },
        narration: [
          '主流程走通了，但第 12 行算起点极易少加 1。拿 cba 配 abc 压测：i 为 2、窗长 3，漏加 1 会把起点 0 错存成负一。',
          '同时坚持 i 大于等于 m 才出窗，就算 s 比 p 短也天然不越界。',
        ],
      },
      act5: {
        badge: '识别信号：定长子串异位词匹配 · 迁移 #76',
        formula: '进 s[i] → i≥m 出 s[i−m] → win == need',
        verdict: '时间 O(n + m) · 空间 O(1)',
        narration: [
          '看到定长子串找异位词，立刻上 26 格定长滑窗，每步只改首尾两格并记起点 i 减 m 加 1。',
          '时间 O(n 加 m)、额外空间 O(1)，不定长变体直接迁移第 76 题。',
        ],
      },
    },
  },

  {
    id: 560,
    pitfall: '你在这题踩了 11 次坑（7 WA / 2 TLE / 2 RE）才炼成满分骨架：切记预置 {0: 1}、切勿先写当前前缀再查表（k=0 会把 [1] 误算成空区间 1），别写 O(n²) 双循环，也别开定长 pre[1100]。',
    videoOutro: '这道题是你本批复盘最多的一题，踩过定长数组越界、双循环超时和先写后查三大经典坑，最终炼成最简十行满分代码。记住：预置 0 出现 1 次、先查 pre_sum 减 k 再写入，时间空间 O(n)。',
    personal: {
      stats: {
        total: 21,
        accepted: 10,
        failed: 11,
        breakdown: { 'Wrong Answer': 7, 'Time Limit Exceeded': 2, 'Runtime Error': 2 },
        langs: ['Python3', 'C++'],
        lastDate: '2026-04-24',
      },
      hasOwnComment: true,
      intuitionCue: '你在代码注释里自己推过最核心的等价式：「sum([i: j]) = pre[j] - pre[i - 1] == k，即 pre[j] - k == pre[i - 1]」——固定右端在历史前缀表里查差值，直接把含负数子数组转化成「两数之和」。',
      acSolutions: [
        {
          label: '我的最新最优 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2026-04-24',
          runtime: '69 ms',
          memory: '21.6 MB',
          percentile: '击败 5% 时间',
          approach: '单变量滚动累加 pre_sum，预置 cnt[0] += 1，每步严格先累加 ans += cnt[pre_sum - k] 再写入 cnt[pre_sum] += 1，彻底省去前缀数组且防 k = 0 误算。',
          code: "class Solution:\n    def subarraySum(self, nums: List[int], k: int) -> int:\n        pre_sum = 0\n        cnt = Counter()\n        cnt[0] += 1\n        ans = 0\n\n        for i in range(len(nums)):\n            pre_sum += nums[i]\n            ans += cnt[pre_sum - k]\n            cnt[pre_sum] += 1\n\n        return ans",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2025-08-30',
          passed: '84 / 93',
          testcase: '输入: nums = [1], k = 0 | 输出: 1 | 预期: 0',
          whatWentWrong: '在多达 7 次 WA 中最典型的一次：把更新频次写在了查询答案前面（先 H[presum[-1]] += 1 再 ans += H[presum[-1] - k]）；当 k = 0 时，刚写入的当前前缀立刻和自己配对，把空子数组错计成答案 1。',
          howFixed: '严格调换两行顺序为「先查 ans += cnt[pre_sum - k]，再写 cnt[pre_sum] += 1」，保证只统计严格靠左的历史前缀。',
          snippet: 'for i, x in enumerate(nums):\n    presum.append(presum[-1] + x)\n    H[presum[-1]] += 1\n    ans += H[presum[-1] - k]',
        },
        {
          status: 'Time Limit Exceeded',
          date: '2025-04-18',
          passed: '83 / 93',
          testcase: '输入: 长数组 [41,467,334,...] | 预期: 54',
          whatWentWrong: '已经正确建出前缀和数组 presum 并写清了区间差注释，却仍用双层循环 for l ... for r 枚举所有起止对，时间复杂度 O(n²) 在 2×10⁴ 级大数据上超时（2024 C++ 亦超时一次）。',
          howFixed: '把内层找 presum[l] == presum[r] - k 的线性枚举替换成哈希频次表 O(1) 反查，总耗时压到线性 O(n)。',
          snippet: 'for l in range(len(nums)):\n    for r in range(l + 1, len(nums) + 1):\n        if presum[r] - presum[l] == k:\n            ans += 1',
        },
        {
          status: 'Runtime Error',
          date: '2024-04-19',
          passed: '61 / 93',
          testcase: '输入: 长数组 [217,-315,-999,...]（长度超 1100）| index 1100 out of bounds for type int[1100]',
          whatWentWrong: '写 C++ 前缀和+哈希时，和 #42 一样随手开了定长数组 int pre[1100]，而本题数组长度可达 20000，读到第 1100 项立刻触发数组越界崩溃。',
          howFixed: '根本不需要保存整个 pre 数组！改用单个滚动变量 pre_sum 边累加边查哈希表，既零越界又更省内存。',
          snippet: 'int pre[1100];\npre[0] = 0;\nunordered_map<int, int> H;',
        },
      ],
      comparison: {
        myStyle: '经过 21 次提交打磨，你 2026-04-24 的最新代码已经彻底臻于完美：滚动 pre_sum、cnt[0] = 1、先查后写，连多建一个数组都不需要。',
        optimalDiff: '算法与最优解完全一致，均为 O(n) / O(n)；细微差别是普通 dict（freq.get）通常比 Counter 常数更快，且 for x in nums 更简洁。',
        recommendation: '你最新的 10 行代码就是终极模板，直接背下来即可；把 Counter 换 defaultdict(int) 或 dict 还能提速，顺便直接迁移到 #437 路径总和 III。',
      },
    },
    filmScript: {
      act1: {
        badge: '前缀和 + 哈希 · n ≤ 2×10⁴（含负数）',
        goal: '目标：找出所有「连续子数组」，使总和 = 7',
        visual: {
          type: 'array-tape',
          label: 'nums',
          cells: [3, 4, -4, 7],
          tones: ['sand', 'sand', 'coral', 'sand'],
          verdictTag: '共 3 段 ✓',
          spans: [
            { from: 0, to: 1, on: 'cell', dir: 'down', text: '① [3, 4] = 7', tone: 'sage' },
            { from: 1, to: 3, on: 'cell', dir: 'down', text: '② [4, -4, 7] = 7', tone: 'sky' },
            { from: 3, to: 3, on: 'cell', dir: 'down', text: '③ [7] = 7', tone: 'coral' },
          ],
        },
        bottleneck: [
          '累加和 0 → 3 → 7 ↘ 3（遇 -4 回落）↗ 10',
          '窗口变长总和反跌 → 经典滑动窗口直接失效！',
        ],
        brute: {
          title: '暴力双层枚举 (l, r)',
          hint: 'for l in range(n): for r in range(l, n):',
          cost: 'O(n²) ≈ 2×10⁸ 次超时',
          caption: '有负数滑窗失效 · 枚举超时',
        },
        narration: [
          '第 560 题求连续子数组和等于 k 的个数。在 3、4、负 4、7 里找和为 7，一共有 3 段。',
          '因为混有负数，窗口变长总和反而会跌落，经典滑动窗口直接失效；双层枚举又会 O(n²) 超时。',
        ],
      },
      act2: {
        heading: '核心推导：整段前缀「砍掉左切口」= 子数组',
        visual: {
          type: 'array-tape',
          cells: [3, 4, -4, 7],
          tones: ['sky', 'sage', 'sage', 'sage'],
          cuts: [
            { val: 0, label: '切0' },
            { val: 3, label: '切1', hit: true },
            { val: 7, label: '切2' },
            { val: 3, label: '切3', hit: true },
            { val: 10, label: '切4', active: true },
          ],
          spans: [
            { from: 0, to: 4, on: 'cut', dir: 'up', text: '从头加到当前：整段前缀 pre = 10', tone: 'sand' },
            { from: 0, to: 1, on: 'cut', dir: 'down', text: '砍掉左前缀 = 3', tone: 'sky' },
            { from: 1, to: 4, on: 'cut', dir: 'down', text: '留下 [4,-4,7] = 7（切3留 [7]）', tone: 'sage' },
          ],
        },
        sideCard: {
          title: '一秒变「两数之和」',
          rows: [
            { text: '当前总和 total = 10' },
            { text: '目标子数组和 k = 7', tone: 'sage' },
            { text: '10 − 7 = 3', tone: 'coral', mono: true },
            { text: '命中 切1、切3 → +2 段！', tone: 'coral' },
          ],
          arrowTo: 3,
        },
        ruleBanner: {
          tone: 'mustard',
          text: '基准切口：预置 freq = {0: 1} 代表「切0 不砍左边」，从头凑够 k 的整段才不漏',
        },
        narration: [
          '前缀和，就是从头加到当前缝隙的累计总和，我们把它标在格子之间的切口上。',
          '站在末尾，总和是 10，想留下和为 7 的一段，就要砍掉和为 3 的前缀。回头一查，切口 1 和切口 3 都是 3，一次找到两段答案！',
          '再预置切口 0 对应 1 次代表左边不砍，整段从头出发的答案也就全覆盖了。',
        ],
      },
      act3Intro: '用同一组 3、4、负 4、7，对照右侧九行代码一步步走一遍。',
      act4: {
        heading: '边界压测：为什么 L7-L8 绝不能先写再查？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：nums = [1], k = 0（正确返回 0）',
          miniVisual: {
            type: 'array-tape',
            label: 'nums',
            cells: [1],
            tones: ['coral'],
            cuts: [
              { val: 0, label: '切0' },
              { val: 1, label: '切1(自己!)', hit: true },
            ],
            spans: [
              { from: 1, to: 1, on: 'cut', dir: 'down', text: '切1 配 切1 = 空区间 [] !', tone: 'coral' },
            ],
          },
          failMsg: '先写入 1→1 再查 1−0=1，误把空数组算成 1！',
          wrong: {
            tag: 'L7-8 写反（曾踩 WA）',
            lines: [
              'freq[total] = freq.get(total, 0) + 1',
              'ans += freq.get(total - k, 0)',
            ],
          },
          right: {
            tag: 'L7-8 正解（先查严格靠左切口）',
            lines: [
              'ans += freq.get(total - k, 0)',
              'freq[total] = freq.get(total, 0) + 1',
            ],
            note: 'C++ 用定长 pre[1100] 会越界，单变量 total 零越界',
          },
        },
        narration: [
          '主流程走通了，但第 7、8 行极易写反。拿反例 nums=[1]、k=0 压测：先写 total 再查表，切口 1 会自配把空数组错算成 1。',
          '务必严格先查 total 减 k，再把当前 total 记进 freq，保证只配严格靠左的历史切口。',
        ],
      },
      act5: {
        badge: '识别信号：含负数连续子数组定和 · 迁移 #437',
        formula: 'freq={0:1}；ans += freq[total−k] → freq[total]+=1',
        verdict: '时间 O(n) · 空间 O(n)',
        narration: [
          '看到含负数的连续子数组定和，立刻想「前缀和切口 + 哈希频次表」，牢记预置 0 对应 1、先查后写。',
          '时间空间均为 O(n)，同一套骨架直接迁移到第 437 题路径总和 III。',
        ],
      },
    },
  },
]
