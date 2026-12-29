export default [
  {
    id: 394,
    pitfall:
      "重复倍数可能是多位数，必须用 cnt = cnt * 10 + (c - '0') 逐位累加，遇 [ 入栈后立刻将倍数与片段清零防串层；C++ 追加单字符应写 ans += c 而非 ans = ans + c，避免反复整串拷贝。",
    videoOutro:
      '你四次 C++ 提交全都一遍过，双栈存外层串和倍数非常稳，还用 reserve 预分配了空间。下次记得把单字符拼接改成原位追加省掉拷贝。遇左括号存档清零，遇右括号展开接回，线性扫描搞定嵌套。',
    personal: {
      stats: {
        total: 4,
        accepted: 4,
        failed: 0,
        breakdown: {},
        langs: ['C++'],
        lastDate: '2024-09-13',
      },
      hasOwnComment: false,
      intuitionCue:
        '像玩游戏存档读档：遇 [ 把外层草稿和倍数压栈存档并立刻清零，遇 ] 读档把当前内层连贴几遍接回外层。',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-13',
          runtime: '4 ms',
          memory: '7.9 MB',
          percentile: '击败 4% 时间 · 100% 内存',
          approach:
            '拆出 stringStack 与 coefStack 双栈分别保存外层串与倍数，并手写带 reserve 预分配的 repeat 辅助函数；遇 [ 压栈清零，遇 ] 弹栈拼接展开。',
          code: "class Solution {\npublic:\n    string repeat(string str, int coef) {\n        string ans;\n        ans.reserve(str.size() * coef);\n        while (coef -- ) ans += str;\n        return ans;\n    }\n    string decodeString(string s) {\n        stack<string> stringStack;\n        stack<int> coefStack;\n        int cnt = 0;\n        string ans;\n\n        for (char c: s) {\n            if (c >= '0' && c <= '9') {\n                cnt = cnt * 10 + (c - '0');\n            } else if (c == '[') {\n                coefStack.push(cnt);\n                stringStack.push(ans);\n                cnt = 0;\n                ans = \"\";\n            } else if (c == ']') {\n                string topStr = stringStack.top(); stringStack.pop();\n                int topCoef = coefStack.top(); coefStack.pop();\n                ans = topStr + repeat(ans, topCoef);\n            } else {\n                ans = ans + c;\n            }\n        }\n        return ans;\n    }\n};",
        },
      ],
      mistakes: [
        {
          onceAc: true,
          status: '一次通过',
          date: '2024-09-13',
          passed: '',
          testcase: '',
          whatWentWrong:
            '你用 stringStack 与 coefStack 清晰隔离外层字符串与倍数，repeat 中还主动调用 ans.reserve 预分配容量，遇 [ 立刻清零 cnt 和 ans，四次提交全部一次通过。',
          howFixed:
            '隔久重写 C++ 时记得把 ans = ans + c 改成 ans += c 或 push_back(c) 避免逐字符整串拷贝（可从 4 ms 回到 0 ms），同时牢记多位数必须十进制累加。',
        },
      ],
      comparison: {
        myStyle:
          '双栈 stringStack/coefStack 语义直观，repeat 提前 reserve 内存击败 100%；唯一小瑕是 ans = ans + c 会逐字符拷贝整串，改成原位追加即可消去常数拖累。',
        optimalDiff:
          '简洁 Python 3 版把 (part, k) 合成单栈元组，并用可变字符列表 extend + 末尾 join 避免不可变字符串反复新建，代码更紧凑。',
        recommendation:
          '你这套双栈骨架非常清晰，面试直接沿用即可；C++ 顺手把 ans = ans + c 改成 ans += c，若切 Python 记得用 list 收集字符最后 join。',
      },
    },
    filmScript: {
      act1: {
        badge: '嵌套解析 · 深度任意 · O(n+dL)',
        goal: '目标：按 k[str] 逐层展开 "2[a3[b]]" → "abbbabbb"',
        visual: {
          type: 'array-tape',
          label: 's',
          cells: ['2', '[', 'a', '3', '[', 'b', ']', ']'],
          tones: ['coral', 'sky', 'sand', 'coral', 'sage', 'sand', 'sage', 'sky'],
          verdictTag: '2 层嵌套',
          spans: [
            { from: 3, to: 6, on: 'cell', dir: 'down', text: '内层 3[b] → bbb', tone: 'sage' },
            { from: 0, to: 7, on: 'cell', dir: 'down', text: '外层 2[a + bbb] → abbbabbb', tone: 'sky' },
          ],
        },
        bottleneck: [
          '每展开一对内层括号，都要重新扫描整串找下一对',
          '字符串不可变，反复切片拼接产生 O(n·L) 冗余拷贝',
        ],
        brute: {
          title: '反复扫描替换最内层',
          hint: 'while "[" in s: 找最内 k[str] 重建',
          cost: 'O(n·L) 反复搬运整串',
          caption: '嵌套一深整串被反复拷贝',
        },
        narration: [
          '第 394 题要求把带倍数和嵌套方括号的编码串完整展开，比如 2[a3[b]] 展开成两遍 abbb。',
          '如果每轮都从头找最内层括号再替换，整串会被反复切片拷贝，时间退化到 O(n·L)。',
        ],
      },
      act2: {
        heading: '核心推导：左括号存档压栈，右括号读档回填',
        visual: {
          type: 'stack-queue-machine',
          mode: 'stack',
          slots: [
            { val: '[]', sub: '×2', tone: 'sky' },
            { val: "['a']", sub: '×3', tone: 'mustard' },
          ],
          incoming: { val: "']' 结算 b", action: 'evict' },
          popped: [{ val: "['a'],3", reason: '拼出 abbb' }],
        },
        sideCard: {
          title: '括号天然后进先出',
          rows: [
            { text: 'k = k * 10 + int(ch)', mono: true },
            { text: "遇 '['：存 (part, k) 清零", tone: 'sky' },
            { text: "遇 ']'：弹栈接回 outer", tone: 'sage' },
            { text: '每字符扫一次，零回头！', tone: 'coral' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '进 [ 必把外层 (part, k) 压栈并清零；出 ] 弹栈把 part * count 接回 outer',
        },
        narration: [
          '方括号由内向外闭合，天然符合后进先出，用辅助栈就能把反复重扫压成一趟线性扫描。',
          '每遇左括号就像存档：把外层 part 和倍数 k 压栈并清零。遇到第二个左括号，先存下 a 和 3，再进去收集 b。',
          '遇到右括号立刻读档弹出外层现场，把内层重复拼接回去，任意嵌套一气呵成。',
        ],
      },
      act3Intro: '用 2[a3[b]] 对照右侧代码，看单栈如何逐层展开。',
      act4: {
        heading: '边界压测：L6 多位数倍数为何必须乘 10 累加？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：s = "12[a]"（预期 12 个 a）',
          miniVisual: {
            type: 'array-tape',
            label: 's',
            cells: ['1', '2', '[', 'a', ']'],
            tones: ['coral', 'coral', 'sky', 'sage', 'sky'],
            spans: [
              { from: 0, to: 1, on: 'cell', dir: 'down', text: '直接覆盖：1 被 2 冲掉 → k=2!', tone: 'coral' },
            ],
          },
          failMsg: '直接写 k = int(ch) 会丢十位，误返回 "aa"！',
          wrong: {
            tag: 'L6 误写（覆盖前一位数字）',
            lines: [
              'if ch.isdigit():',
              '    k = int(ch)',
            ],
          },
          right: {
            tag: 'L6 正解（十进制累加 + L9 清零）',
            lines: [
              'if ch.isdigit():',
              '    k = k * 10 + int(ch)',
            ],
            note: '压栈后别忘 part, k = [], 0，防内层串层',
          },
        },
        narration: [
          '代码走通了，但默写第 6 行最容易忘了倍数可能是多位数。拿反例 12[a] 压测：若写成 k 等于 int(ch)，十位的 1 会被 2 覆盖，只展开两个 a。',
          '必须写成 k 乘 10 加新数字，且遇左括号压栈后立刻清零 part 和 k。',
        ],
      },
      act5: {
        badge: '识别信号：嵌套括号逐层展开 · 迁移 #20/#32',
        formula: '遇 [ 压 (part, k) 清零 → 遇 ] 弹栈拼接',
        verdict: '时间 O(n+dL) · 空间 O(n+L)',
        narration: [
          '看到嵌套结构需要由内向外结算，立刻用栈保存外层上下文：遇左括号存档清零，遇右括号读档回填。',
          '单遍线性扫描即可处理任意深度，同骨架可迁移到括号匹配题。',
        ],
      },
    },
  },

  {
    id: 739,
    pitfall:
      '题目要求等待严格更高气温，相等温度不算升温，弹栈条件必须是 > 而非 >=；且栈内必须存下标而非温度值，才能直接用 i - idx 算等待天数，残栈靠结果数组预填 0 自动兜底。',
    videoOutro:
      '这道题你五次 C++ 提交全部一次通过，栈存下标、预填零数组、严格大于弹栈三点全写对了。隔久再刷最容易把大于误写成大于等于。每个下标最多进出栈各一次，时空都是线性。',
    personal: {
      stats: {
        total: 5,
        accepted: 5,
        failed: 0,
        breakdown: {},
        langs: ['C++'],
        lastDate: '2024-09-13',
      },
      hasOwnComment: false,
      intuitionCue:
        '没等来升温的日子进栈排队，从底到顶温度只降不升；一旦高温进门，把前面比它凉的全部出队结算天数。',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-13',
          runtime: '134 ms',
          memory: '103.3 MB',
          percentile: '击败 5% 时间 · 82% 内存',
          approach:
            '预初始化全零结果数组 ans(n, 0)，用单调递减下标栈 S 暂存未升温日期，遇到严格更高气温循环弹栈回填 i - idx。',
          code: "class Solution {\npublic:\n    vector<int> dailyTemperatures(vector<int>& temperatures) {\n        int n = temperatures.size(); \n        vector<int> ans(n, 0);\n        stack<int> S;\n        for (int i = 0; i < n; i ++ ) {\n            while (S.size() && temperatures[i] > temperatures[S.top()]) {\n                int idx = S.top(); S.pop();\n                ans[idx] = i - idx;\n            }\n            S.push(i);\n        }\n        return ans;\n    }\n};",
        },
      ],
      mistakes: [
        {
          onceAc: true,
          status: '一次通过',
          date: '2024-09-13',
          passed: '',
          testcase: '',
          whatWentWrong:
            '你一把抓住单调栈三要素：栈 S 存下标而非温度、ans(n, 0) 预填零省掉清栈，且弹栈严守严格大于 > 不误弹等温日，五次提交全部稳过。',
          howFixed:
            '隔久重刷最易把 > 写成 >= 导致等温日误结算，或存温度值算不出天数；C++ 若追求更低常数可把 stack<int> 换成 vector<int> 模拟栈，省去底层 deque 分块开销。',
        },
      ],
      comparison: {
        myStyle:
          '你的 C++ 写法已是单调递减栈标准教科书范本，11 行一气呵成搞定预填零、存下标与严格大于弹栈，零冗余分支。',
        optimalDiff:
          '与简洁 Python 3 最优解在算法结构与 O(n)/O(n) 复杂度上完全同构，区别仅在 Python 列表直接充当栈，无 C++ std::stack 底层 deque 间接开销。',
        recommendation:
          '复习直接默写你这套 while (S.size() && temperatures[i] > temperatures[S.top()]) 骨架即可，并顺手和 #84 柱状图最大矩形联动记忆。',
      },
    },
    filmScript: {
      act1: {
        badge: '下一个更大元素 · n ≤ 10⁵',
        goal: '目标：求每天还要等几天才遇到严格更高气温',
        visual: {
          type: 'bar-elevation',
          mode: 'bars',
          values: [70, 72, 72, 69, 75],
          tones: ['sand', 'sky', 'sky', 'mustard', 'coral'],
          pointers: { 1: '等3天', 3: '等1天', 4: '终升温' },
        },
        bottleneck: [
          '第 1、2、3 天一路持平或降温，迟迟等不到更高气温',
          '若每天都向右硬扫，递减长坡会反复遍历同一段低温谷底',
        ],
        brute: {
          title: '每天向右逐日硬扫',
          hint: 'for i: for j in range(i+1, n):',
          cost: 'O(n²) ≈ 10¹⁰ 次必超时',
          caption: '降温长坡反复重扫谷底',
        },
        narration: [
          '第 739 题问每天还要等多久才迎来严格更高的气温。比如下标 1 那天 72 度，跳过同温 72 和降温 69，等到下标 4 的 75 度，答案是 3 天。',
          '如果每天都往右硬扫，遇到漫长降温坡就会退化到 O(n²) 超时。',
        ],
      },
      act2: {
        heading: '核心推导：单调不增栈暂存待升温日，遇高温连弹',
        visual: {
          type: 'stack-queue-machine',
          mode: 'stack',
          slots: [
            { val: 'i=1', sub: '72°', tone: 'sky' },
            { val: 'i=2', sub: '72°', tone: 'sky' },
            { val: 'i=3', sub: '69°', tone: 'mustard' },
          ],
          incoming: { val: 'i=4 (75°)', action: 'evict' },
          popped: [
            { val: 'i=3', reason: '4−3 = 1天' },
            { val: 'i=2', reason: '4−2 = 2天' },
            { val: 'i=1', reason: '4−1 = 3天' },
          ],
        },
        sideCard: {
          title: '单调不增栈三要素',
          rows: [
            { text: '栈只存下标 i，不存温度', tone: 'sky' },
            { text: '未升温日温度只降不升' },
            { text: 't > T[top] ⇒ 结算 i − j', tone: 'coral', mono: true },
            { text: '每下标至多进出栈各 1 次', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '未升温日入栈排成单调不增队；遇高温弹栈填 i − j，残栈靠初值 0 兜底',
        },
        narration: [
          '换个视角：没等来升温的日子全进栈排队，谁先变暖早出栈了，所以栈内温度从底到顶一定单调不增。',
          '下标 4 的 75 度一到，立刻从栈顶把 69、72、72 连续弹出，下标相减就是 1 天、2 天、3 天！',
          '每个下标最多进栈一次、出栈一次，总时间严格均摊 O(n)。',
        ],
      },
      act3Intro: '用 [70, 72, 72, 69, 75] 对照右侧代码走一遍，留心等温日。',
      act4: {
        heading: '边界压测：L6 把 > 误写成 >= 会发生什么？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：temperatures = [72, 72]（预期 [0, 0]）',
          miniVisual: {
            type: 'array-tape',
            label: 'T',
            cells: [72, 72],
            tones: ['coral', 'coral'],
            spans: [
              { from: 0, to: 1, on: 'cell', dir: 'down', text: '72 == 72 不是升温！误弹算成 1 天', tone: 'coral' },
            ],
          },
          failMsg: '用 >= 会把等温日 72 弹出，错返回 [1, 0]！',
          wrong: {
            tag: 'L6 误写（相等气温被误弹）',
            lines: [
              'while stack and t >= temperatures[stack[-1]]:',
              '    j = stack.pop()',
            ],
          },
          right: {
            tag: 'L6 正解（严守严格大于 >）',
            lines: [
              'while stack and t > temperatures[stack[-1]]:',
              '    j = stack.pop()',
            ],
            note: '栈存下标才能算 i - j，ans 预填 0 省清栈',
          },
        },
        narration: [
          '代码走通了，但默写第 6 行最容易把大于误写成大于等于。拿两天都是 72 度压测：下标 1 会把下标 0 误弹出来，错算成等 1 天。',
          '记住相等不算升温，弹栈严守严格大于，且栈存下标不存温度。',
        ],
      },
      act5: {
        badge: '识别信号：右侧首个更大元素 · 迁移 #84/#42',
        formula: 't > T[stack[-1]] ⇒ ans[j] = i − j',
        verdict: '时间 O(n) · 空间 O(n)',
        narration: [
          '看到找左右侧第一个更大或更小元素，直接上单调栈存下标：入栈等待，破序弹栈结算。',
          '时空均严格 O(n)，同骨架直接升级到第 84 题柱状图最大矩形。',
        ],
      },
    },
  },

  {
    id: 84,
    pitfall:
      '你 2024-09-13 曾把入栈写成 if-continue 分支，导致 while 弹栈后漏掉 S.push(i) 使矮柱丢失、宽度虚胖；统一写先 while 弹栈再无条件压栈，配栈底哨兵 -1 与末尾补 0，宽为右减左减一。',
    videoOutro:
      '你之前曾因 while 弹栈后漏写压栈当前下标，让 1 号矮柱丢掉、高度五的柱子面积算成二十导致解答错误。记住宽度是右减左再减一，先弹栈后无条件压栈，配首尾哨兵，时空都是线性。',
    personal: {
      stats: {
        total: 5,
        accepted: 4,
        failed: 1,
        breakdown: { 'Wrong Answer': 1 },
        langs: ['C++'],
        lastDate: '2024-09-13',
      },
      hasOwnComment: true,
      intuitionCue:
        '你代码里的原注释：「需要维护某个柱子左右两边最近的，比他低的元素（的下标）」——递增栈弹栈瞬间同时锁定左右更矮边界！',
      acSolutions: [],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2024-09-13',
          passed: '23 / 99',
          testcase: '输入: [2,1,5,6,2,3] | 输出: 20 | 预期: 10',
          whatWentWrong:
            '你用 if (...) { S.push(i); continue; } 分叉后，在 while 弹栈循环末尾漏掉了 S.push(i)！导致 i=1（高 1）弹完 i=0 后没入栈，结算高 5 柱子时左界错退成 -1，宽从 2 膨成 4、面积误算成 20。',
          howFixed:
            '去掉多余的 if-continue 分支并删去调试 cout，统一改成先 while 弹栈结算、循环外无条件执行 S.push(i)，1 分钟后重交立刻通过。',
          snippet:
            'while (S.size() && heights[i] <= heights[S.top()]) {\n    int right = i;\n    int midHeight = heights[S.top()]; S.pop();\n    int left = S.size()? S.top(): -1;\n    cout << left << " " << midHeight << " " << right << " " << (right - left - 1) << endl;\n    ans = max(ans, midHeight * (right - left - 1));\n}',
        },
      ],
      comparison: {
        myStyle:
          '本题 4 次 C++ AC 源码未抓全，但从调试版与注释可见你的成熟骨架：尾补 0 清残栈、递增栈弹栈算 midHeight * (right - left - 1)，已是 O(n) 正解。',
        optimalDiff:
          '简洁 Python 3 版在栈底预埋哨兵 -1，省去了 S.size() ? S.top() : -1 的空栈三目判断，且不写 if-continue 分支，末尾统一入栈从结构上根绝漏压栈风险。',
        recommendation:
          '以后写单调栈坚决不要用 if (...) { push; continue; } 拆两路——牢记统一模板「先 while 弹栈结算，循环外无条件 push(i)」，栈底加 -1、末尾补 0 最省心。',
      },
    },
    filmScript: {
      act1: {
        badge: '单调递增栈 · n ≤ 10⁵',
        goal: '目标：在柱状图 [2, 1, 5, 6, 2, 3] 中框出最大矩形',
        visual: {
          type: 'bar-elevation',
          mode: 'bars',
          values: [2, 1, 5, 6, 2, 3],
          tones: ['sand', 'sand', 'sage', 'sage', 'sand', 'sand'],
          zone: { from: 2, to: 3, height: 5, style: 'rect', label: '高5×宽2 = 10' },
        },
        bottleneck: [
          '以任意柱子为高，最大宽由左右首个更矮柱夹出',
          '若逐柱向左右硬扩找挡板，全递增时退化为 O(n²)',
        ],
        brute: {
          title: '逐柱向两侧暴力扩展',
          hint: 'for i: 左右扫描找首个 < heights[i]',
          cost: 'O(n²) ≈ 10¹⁰ 次必超时',
          caption: '递增或等高柱反复重扫',
        },
        narration: [
          '第 84 题求柱状图里的最大矩形。以高度 5 为高，跨下标 2、3 宽为 2，面积最大是 10。',
          '如果固定每根柱子再向两边找首个更矮挡板，全递增时会退化到 O(n²) 超时。',
        ],
      },
      act2: {
        heading: '核心推导：递增栈遇矮柱，弹栈瞬间定左右双界',
        visual: {
          type: 'bar-elevation',
          mode: 'bars',
          values: [2, 1, 5, 6, 2, 3, 0],
          tones: ['sand', 'sky', 'mustard', 'mustard', 'coral', 'sand', 'plum'],
          pointers: { 1: '左界', 4: '右界', 6: '补零' },
          zone: { from: 2, to: 3, height: 5, style: 'rect', label: '宽=4−1−1=2' },
        },
        sideCard: {
          title: '弹栈瞬间定双界',
          rows: [
            { text: '单调递增栈存下标' },
            { text: '右界 = 当前矮柱 i', tone: 'coral' },
            { text: '左界 = 弹后新 stack[-1]', tone: 'sky' },
            { text: '宽 = i − stack[-1] − 1', tone: 'sage', mono: true },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '栈底埋哨兵 -1 兜左界，末尾补 0 清残栈；宽 = 右界 − 左界 − 1',
        },
        narration: [
          '维护单调递增下标栈：一旦遇到更矮柱子 i，栈顶向右延伸就被截断，i 就是它的右界。',
          '弹出高 5 的柱子，新栈顶高 1 就是左界，因为夹在中间的更高柱早就弹走了。宽度是 4 减 1 再减 1，等于 2，面积正好 10。',
          '等高柱也不怕，最左边那根会量到完整宽度。栈底埋负一兜左界，末尾补零清残栈，一趟 O(n) 扫完。',
        ],
      },
      act3Intro: '拿 [2,1,5,6,2,3] 配首尾哨兵，对照代码走一遍。',
      act4: {
        heading: '边界压测：为什么弹栈后绝不能漏掉 L9 压栈？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：[2, 1, 5, 6, 2, 3]（预期 10，误算 20）',
          miniVisual: {
            type: 'array-tape',
            label: 'h',
            cells: [2, 1, 5, 6, 2, 3],
            tones: ['sand', 'coral', 'mustard', 'sand', 'sky', 'sand'],
            pointers: { 1: '漏入栈!' },
            spans: [
              { from: 0, to: 3, on: 'cell', dir: 'down', text: '左界错退到 -1 → 宽=4，面积误算 20!', tone: 'coral' },
            ],
          },
          failMsg: '矮柱 1 弹完 2 后漏入栈，柱 5 面积误膨成 20！',
          wrong: {
            tag: 'L5-9 分叉漏压栈（曾踩 WA）',
            lines: [
              'if heights[stack[-1]] <= h:',
              '    stack.append(i); continue',
              'while ...: best = ... # 漏 stack.append(i)',
            ],
          },
          right: {
            tag: 'L5-9 正解（弹栈后无条件压栈）',
            lines: [
              'while stack[-1] != -1 and heights[stack[-1]] > h:',
              '    height = heights[stack.pop()]',
              'stack.append(i)  # 循环外必入栈',
            ],
            note: '同时别忘 L4 尾补 [0]，防全递增数组漏清算',
          },
        },
        narration: [
          '代码走通了，但千万别用 if-continue 拆两路。拿原例压测：若弹栈后漏了第 9 行压栈，矮柱 1 会丢失，柱 5 左界退成负一，面积误算 20。',
          '一律先 while 弹栈，循环外无条件压栈，末尾再补零清残栈。',
        ],
      },
      act5: {
        badge: '识别信号：左右首个更矮柱夹宽 · 迁移 #85/#42',
        formula: 'area = height × (i − stack[-1] − 1)',
        verdict: '时间 O(n) · 空间 O(n)',
        narration: [
          '单调递增栈定双界，记住三条铁律：栈底负一、尾补零、宽为右减左再减一。',
          '时空严格 O(n)，逐行调用就能直接秒杀第 85 题最大矩形。',
        ],
      },
    },
  },

  {
    id: 215,
    pitfall:
      '你写值域计数曾连踩两坑：判 cnt == k 遇重复最大值 [99,99] 会跳过返回空，下界写死 0 会漏掉负数 [-1,-1]；通用且不受值域限制的解法是容量 k 的小顶堆，且绝不能对数组去重。',
    videoOutro:
      '你写值域计数时曾因等于 k 漏掉重复值、下界写死零漏掉负数踩过两次坑。如果数组值域扩大到十亿，值域扫描会超时；改用容量 k 的小顶堆守住门槛，时间 n log k，空间只需要 k。',
    personal: {
      stats: {
        total: 4,
        accepted: 2,
        failed: 2,
        breakdown: { 'Wrong Answer': 2 },
        langs: ['Python3', 'C++'],
        lastDate: '2025-04-21',
      },
      hasOwnComment: false,
      intuitionCue:
        '定长 k 个座位的小顶堆当 VIP 守门员：堆顶永远是门槛第 k 名，新人只有严格高于堆顶才踢掉旧守门员入围。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-04-21',
          runtime: '137 ms',
          memory: '28.1 MB',
          percentile: '击败 14% 时间 · 100% 内存',
          approach:
            '利用本题数值范围在 [-10^4, 10^4] 的特点，用 defaultdict(int) 统计各值频次并记录 maxx/minx，从 maxx 倒序累加计数，首次 cnt >= k 即返回该值。',
          code: "class Solution:\n    def findKthLargest(self, nums: List[int], k: int) -> int:\n        d = defaultdict(int)\n        maxx = 0\n        minx = 0x3f3f3f3f\n        for i, x in enumerate(nums):\n            d[x] += 1\n            maxx = max(maxx, x)\n            minx = min(minx, x)\n        \n        cnt = 0\n        for i in range(maxx, minx - 1, -1):\n            cnt += d[i]\n            if cnt >= k:\n                return i",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2025-04-21',
          passed: '25 / 42',
          testcase: '输入: [99,99], k=1 | 输出: null | 预期: 99',
          whatWentWrong:
            '倒序累加频次时写了 if cnt == k: return i，遇到重复最大值 [99, 99] 且 k=1 时，cnt 从 0 一步跳到 2 直接越过 1，条件永不触发导致函数默认返回 None。',
          howFixed:
            '把严格相等判断改成 if cnt >= k: return i，只要累加人数首次跨过第 k 名即命中目标值。',
          snippet:
            'for i in range(maxx, 0, -1):\n    cnt += d[i]\n    if cnt == k:\n        return i',
        },
        {
          status: 'Wrong Answer',
          date: '2025-04-21',
          passed: '34 / 42',
          testcase: '输入: [-1,-1], k=2 | 输出: null | 预期: -1',
          whatWentWrong:
            '改成 cnt >= k 后，倒序循环仍写死 range(maxx, 0, -1) 只扫正整数（连 0 都不包含），碰到全负数组 [-1, -1] 时 maxx 停在 0，空循环结束返回 None。',
          howFixed:
            '遍历时同步维护最小值 minx = min(minx, x)，并将扫描区间放宽为 range(maxx, minx - 1, -1) 完整覆盖 0 与负数。',
          snippet:
            'for i in range(maxx, 0, -1):\n    cnt += d[i]\n    if cnt >= k:\n        return i',
        },
      ],
      comparison: {
        myStyle:
          '你 2025 版 Python3 巧抓本题值域有限（±10⁴）写出哈希计数 + 逆序值域扫描，用 cnt >= k 稳健兼容重复值，写法轻巧直观。',
        optimalDiff:
          '值域倒扫耗时依赖值域跨度 maxx - minx，一旦面试把数值扩到 10⁹ 就会超时；简洁最优解用容量 k 的小顶堆，时间稳控 O(n log k)、空间 O(k) 且完全不挑值域。',
        recommendation:
          '值域计数适合数据范围明确很小的笔试奇招，但面试高频必考「定长小顶堆」与「随机三路快选」，建议补熟 heapq.heapreplace 8 行骨架以应对大值域与数据流追问。',
      },
    },
    filmScript: {
      act1: {
        badge: 'Top-K 选择 · n ≤ 10⁵（含重复）',
        goal: '目标：在 [3, 2, 1, 5, 6, 4] 中找第 k = 2 大元素 → 5',
        visual: {
          type: 'array-tape',
          label: 'nums',
          cells: [3, 2, 1, 5, 6, 4],
          tones: ['sand', 'sand', 'sand', 'sage', 'sky', 'sand'],
          verdictTag: '返回 5',
          spans: [
            { from: 3, to: 4, on: 'cell', dir: 'down', text: '前 2 大为 {5, 6} → 第 2 大 = 5', tone: 'sage' },
          ],
        },
        bottleneck: [
          '题目只问第 k 名的值，不关心前 k 名与后 n−k 名内部顺序',
          '全量排序做了大量无用比较，且无法直接处理在线数据流',
        ],
        brute: {
          title: '全局降序排序取 nums[k−1]',
          hint: 'sorted(nums, reverse=True)[k-1]',
          cost: 'O(n log n) 比较全员冗余',
          caption: '不关心全局有序，也不适配流式输入',
        },
        narration: [
          '第 215 题要在无序数组里找第 k 大，且重复值各自占名次。在 [3,2,1,5,6,4] 中第 2 大是 5。',
          '全量排序要花 O(n log n)，把大量比较浪费在了无关名次的顺序上。',
        ],
      },
      act2: {
        heading: '核心推导：容量 k 的小顶堆，堆顶就是第 k 名守门员',
        visual: {
          type: 'dual-heap-scale',
          mode: 'topk-gate',
          left: { title: '小顶堆 (容量 k=2)', top: '3', rest: ['5'], tone: 'sky' },
          right: { title: '新数 6 > 3', top: '踢 3 进 6!' },
          verdict: '淘汰 3 后堆为 {5, 6} → 堆顶 5 即第 2 大！',
        },
        sideCard: {
          title: '为什么反用小顶堆？',
          rows: [
            { text: '只留住迄今最大的 k 个数' },
            { text: '堆顶 = 前 k 名里的最小值', tone: 'sky' },
            { text: 'x > heap[0] ⇒ 踢顶换新', tone: 'coral', mono: true },
            { text: '空间 O(k)，值域十亿也稳', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '求第 k 大反用容量 k 的小顶堆：O(1) 判准入门槛，扫完堆顶 heap[0] 即答案',
        },
        narration: [
          '求第 k 大为什么反而用小顶堆？因为我们只需动态留住迄今最大的 k 个数，且要 O(1) 踢掉里面最弱的那个。',
          '容量 k 的小顶堆，堆顶正好是第 k 名守门员：新数 6 大于堆顶 3 就用 heapreplace 换掉它，门槛抬高到 5。',
          '不挑正负值域，还能直接应对在线数据流。',
        ],
      },
      act3Intro: '用 [3,2,1,5,6,4] 找第 2 大，对照右侧小顶堆代码推演一遍。',
      act4: {
        heading: '边界压测：L7 把 < k 写成 <= k 为何多塞错位？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：nums = [4, 4, 3], k = 2（预期 4）',
          miniVisual: {
            type: 'dual-heap-scale',
            mode: 'topk-gate',
            left: { title: '误塞 k+1=3 个', top: '3', rest: ['4', '4'], tone: 'coral' },
            verdict: '堆顶变成第 3 大 (3)，而非第 2 大 (4)!',
          },
          failMsg: '堆容涨到 k+1=3，heap[0] 错吐出第 3 大 3！',
          wrong: {
            tag: 'L7 误写 <= k（容量多出 1 位）',
            lines: [
              'if len(heap) <= k:',
              '    heapq.heappush(heap, x)',
            ],
          },
          right: {
            tag: 'L7-10 正解（严控容量 k + 不去重）',
            lines: [
              'if len(heap) < k:',
              '    heapq.heappush(heap, x)',
              'elif x > heap[0]: heapq.heapreplace(heap, x)',
            ],
            note: '曾踩值域计数重复/负数 WA；小顶堆天然免疫',
          },
        },
        narration: [
          '代码走通了，但默写第 7 行容易把小于 k 写成小于等于 k。拿含重复值的 [4, 4, 3] 找第 2 大压测：堆会塞进 3 个数，堆顶错变成第 3 大的 3。',
          '严守小于 k 才直接入堆，超过容量只做替换，同时绝不去重。',
        ],
      },
      act5: {
        badge: '识别信号：动态 Top-K 门槛 · 迁移 #347/#295',
        formula: 'x > heap[0] ⇒ heapreplace(heap, x)',
        verdict: '时间 O(n log k) · 空间 O(k)',
        narration: [
          '看到找第 k 大或动态 Top-K，记住反直觉口诀：求大用小顶堆守门槛，不挑值域不去重。',
          '时间 O(n log k)、空间 O(k)；题面要求 O(n)，再补随机三路快选。',
        ],
      },
    },
  },

  {
    id: 347,
    pitfall:
      '频次桶下标代表出现次数、桶里存原数字，切勿把键值装反；本题靠答案唯一整桶 extend 后判 len(ans) == k 可过，若面试去掉唯一性允许第 k 名并列，需改成逐个追加或按 ans[:k] 截断。',
    videoOutro:
      '这道题你七次提交全部一次通过，Python 用频次桶加追踪最大频次跑出三毫秒击败百分之八十六。记住桶键是出现次数不是原值，遇到同频并列截断记得切片取前 k 个，时空都是线性。',
    personal: {
      stats: {
        total: 7,
        accepted: 7,
        failed: 0,
        breakdown: {},
        langs: ['Python3', 'C++'],
        lastDate: '2025-04-21',
      },
      hasOwnComment: false,
      intuitionCue:
        '出现次数绝不会超过数组长度 n，把频次当成楼层号分桶装数字，从最高楼层 maxCnt 往下收满 k 个就能绕开排序。',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-04-21',
          runtime: '3 ms',
          memory: '20.7 MB',
          percentile: '击败 86% 时间 · 100% 内存',
          approach:
            '用 Counter(nums) 统计频次后按频次装入 defaultdict(list) 桶并记录最大频次 maxCnt，最后从 maxCnt 倒序 extend 收集满 k 个元素直接返回。',
          code: "class Solution:\n    def topKFrequent(self, nums: List[int], k: int) -> List[int]:\n        C = Counter(nums)\n        d = defaultdict(list)\n        maxCnt = 0\n        for key, v in C.items():\n            d[v].append(key)\n            maxCnt = max(maxCnt, v)\n        ans = []\n        for i in range(maxCnt, 0, -1):\n            ans.extend(d[i])\n            if len(ans) == k:\n                return ans",
        },
      ],
      mistakes: [
        {
          onceAc: true,
          status: '一次通过',
          date: '2025-04-21',
          passed: '',
          testcase: '',
          whatWentWrong:
            '你直接把频次当作桶键 d[v].append(key)，还顺手维护实际最高频 maxCnt 缩窄倒序扫描起点，避开高位空桶，跨 C++ 与 Python3 七次提交全部一次通过，跑出 3 ms 佳绩。',
          howFixed:
            '本题保证答案唯一，所以整桶 extend 后判 len(ans) == k 稳过；若面试追问去掉唯一性假设导致第 k 名同频并列，记得改成内层逐个追加或判断 >= k 后返回 ans[:k]。',
        },
      ],
      comparison: {
        myStyle:
          'Counter 计数配 defaultdict(list) 频次桶，并精准记录 maxCnt 跳过无用空桶，比盲开 n+1 数组更省扫描，Python3 跑出 3 ms 击败 86% 时间与 100% 内存。',
        optimalDiff:
          '两者同为严格 O(n) 频次桶最优解；标准版预开长度 n + 1 的二维列表并内层逐个收集，面对同频并列截断边界更防御性，而你的按需哈希桶更简洁轻盈。',
        recommendation:
          '你这套 Python 写法已经是极佳范本，复习直接保留即可；只需牢记两件事：桶键是频次而非原值，遇并列截断边界改成 >= k 配切片 ans[:k]。',
      },
    },
    filmScript: {
      act1: {
        badge: '频次桶排序 · 要求优于 O(n log n)',
        goal: '目标：在 [30,10,10,20,10,20] 中找频次最高的 k=2 个数',
        visual: {
          type: 'array-tape',
          label: 'nums',
          cells: [30, 10, 10, 20, 10, 20],
          tones: ['sand', 'sage', 'sage', 'sky', 'sage', 'sky'],
          verdictTag: '→ [10,20]',
          spans: [
            { from: 0, to: 5, on: 'cell', dir: 'down', text: '10 出现 3 次 · 20 出现 2 次 · 30 仅 1 次', tone: 'sage' },
          ],
        },
        bottleneck: [
          '元素原值可任意大甚至为负，不能直接拿原值当数组下标',
          '若统计后按频次全排序，最坏 O(n log n) 违背题设上限',
        ],
        brute: {
          title: '计数后全量按频排序',
          hint: 'sorted(count.items(), key=-freq)',
          cost: 'O(n log n) 超出题设上限',
          caption: '题目明确要求优于 O(n log n)',
        },
        narration: [
          '第 347 题找出现频率最高的 k 个数。在 [30,10,10,20,10,20] 里，10 出现 3 次、20 出现 2 次，前 2 名就是 10 和 20。',
          '统计后直接排序会落回 O(n log n)，超过题目要求的复杂度红线。',
        ],
      },
      act2: {
        heading: '核心推导：频次必落 [1..n]，按频分桶省掉排序',
        visual: {
          type: 'hash-complement',
          items: ['30×1', '20×2', '10×3'],
          activeIdx: 2,
          buckets: [
            { key: '桶1', val: '[30]' },
            { key: '桶2', val: '[20]', hit: true },
            { key: '桶3', val: '[10]', hit: true },
          ],
          links: [
            { itemIdx: 0, bucketIdx: 0, label: '入桶1', hit: false },
            { itemIdx: 1, bucketIdx: 1, label: '入桶2', hit: true },
            { itemIdx: 2, bucketIdx: 2, label: '入桶3', hit: true },
          ],
        },
        sideCard: {
          title: '突破排序下界',
          rows: [
            { text: '频次范围死锁在 1 .. n' },
            { text: '下标 = 频次，桶内 = 原数', tone: 'sky' },
            { text: '从高桶倒扫收满 k 个即停', tone: 'sage' },
            { text: '全程零比较，严格 O(n)！', tone: 'coral' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '桶下标存频次、桶里装原数；开 n + 1 个桶，从最高频倒序收满 k 个即停',
        },
        narration: [
          '要排的关键字不是数值本身而是出现次数，而任何数字的出现次数绝不会超过数组长度 n。',
          '直接建 n 加 1 个桶，用频次当下标把原数字装进去：30 进 1 号桶，20 进 2 号桶，10 进 3 号桶。',
          '最后从高频桶往回扫，收满 k 个立刻返回，一次比较排序都不用！',
        ],
      },
      act3Intro: '用 [30,10,10,20,10,20] 找前 2 高频，对照代码走一遍频次桶。',
      act4: {
        heading: '边界压测：L6 桶数组长度开成 n 为什么会越界？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：nums = [5, 5, 5, 5], k = 1（频次 = n = 4）',
          miniVisual: {
            type: 'array-tape',
            label: '桶',
            cells: ['[]', '[]', '[]', '[]'],
            tones: ['sand', 'sand', 'sand', 'sand'],
            verdictTag: '缺下标4!',
            spans: [
              { from: 0, to: 3, on: 'cell', dir: 'down', text: '仅下标 0..3，写入 buckets[4] 直接越界！', tone: 'coral' },
            ],
          },
          failMsg: '全等数组频次等于 n=4，buckets[4] 触发 IndexError！',
          wrong: {
            tag: 'L6 误写（少开 1 个最高频桶）',
            lines: [
              'buckets = [[] for _ in range(len(nums))]',
              'buckets[freq].append(x)  # freq=4 越界!',
            ],
          },
          right: {
            tag: 'L6-8 正解（桶长必开 n + 1）',
            lines: [
              'buckets = [[] for _ in range(len(nums) + 1)]',
              'for x, freq in count.items():',
              '    buckets[freq].append(x)',
            ],
            note: '下标是频次不是原值，数组含负数也零越界',
          },
        },
        narration: [
          '代码走通了，但第 6 行最容易把桶长少开一格。拿 [5,5,5,5] 压测：长度 n 为 4、频次也为 4，只开 4 个桶下标 0 到 3 会立刻越界。',
          '桶数组必须开到 n 加 1，且下标永远是频次不是原值。',
        ],
      },
      act5: {
        badge: '识别信号：排序键有界 [1..n] · 迁移 #215/#451',
        formula: 'buckets[freq].append(x) → 倒序收满 k 个',
        verdict: '时间 O(n) · 空间 O(n)',
        narration: [
          '只要排序键天然落在 1 到 n 之间，就能用频次分桶绕开比较排序，直接压到严格 O(n)。',
          '记住桶长开 n 加 1、倒序收满即停，数据流场景再换小顶堆。',
        ],
      },
    },
  },

  {
    id: 295,
    pitfall:
      '双堆必须同时守住「左全 <= 右」与「数量差 <= 1」两大不变量；C++ 比较两堆大小务必像你一样先转有符号 int 防 size_t 下溢，切到 Python 则牢记左堆存相反数模拟大顶堆，进出都不漏负号。',
    videoOutro:
      '困难题你一把就过，先分流再调平的 C++ 双堆非常老练，还专门转有符号整数避开无符号下溢，求均值也转了浮点。记住左大顶堆配右小顶堆守住有序和平衡，插入对数级、查询常数时间。',
    personal: {
      stats: {
        total: 1,
        accepted: 1,
        failed: 0,
        breakdown: {},
        langs: ['C++'],
        lastDate: '2024-09-08',
      },
      hasOwnComment: false,
      intuitionCue:
        '把数据流按大小拆成矮半边大顶堆和高半边小顶堆，两堆顶肩并肩卡在正中间，新数按大小分流后再调平人数。',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-08',
          runtime: '291 ms',
          memory: '119.1 MB',
          percentile: '击败 5% 时间 · 100% 内存',
          approach:
            '维护左大顶堆 bigq 与右小顶堆 smallq；addNum 先与 smallq.top() 比较分流再按有符号差值 |bs - ss| > 1 双向调平，findMedian 常数时间读取堆顶。',
          code: "class MedianFinder {\npublic:\n    priority_queue<int> bigq;\n    priority_queue<int, vector<int>, greater<> > smallq;\n\n    MedianFinder() {\n        \n    }\n    \n    void addNum(int num) {\n        if (smallq.size()==0 || num > smallq.top()) smallq.push(num);\n        else bigq.push(num);\n\n        int bs = bigq.size(), ss = smallq.size();\n        if (bs - ss > 1) {\n            smallq.push(bigq.top());\n            bigq.pop();\n        } else if (ss - bs > 1) {\n            bigq.push(smallq.top());\n            smallq.pop();\n        }\n\n    }\n    \n    double findMedian() {\n        int bs = bigq.size(), ss = smallq.size();\n        if (bigq.size() == smallq.size()) return ((double)bigq.top()+smallq.top())/2;\n        else if (bigq.size()>smallq.size()) return bigq.top();\n        else return smallq.top();\n    }\n};\n\n/**\n * Your MedianFinder object will be instantiated and called as such:\n * MedianFinder* obj = new MedianFinder();\n * obj->addNum(num);\n * double param_2 = obj->findMedian();\n */",
        },
      ],
      mistakes: [
        {
          onceAc: true,
          status: '一次通过',
          date: '2024-09-08',
          passed: '',
          testcase: '',
          whatWentWrong:
            '困难题一把过！你先按 num > smallq.top() 分流保住左小右大，还专门把 size() 转成有符号 int 再相减避开 size_t 无符号下溢，均值也先转 (double) 规避整除与整数溢出。',
          howFixed:
            '切到 Python 重写时要留意 heapq 只有小顶堆，左堆必须存 -num 模拟大顶堆，进出堆顶都不能漏负号；C++ 切忌手滑直接写 bigq.size() - smallq.size() > 1 引发无符号下溢。',
        },
      ],
      comparison: {
        myStyle:
          'C++ 对顶双堆 bigq/smallq 一次写就，按右堆顶分流加双向调平插入最多 2 次堆调整，主动转 int 与 double 规避无符号下溢与整除坑，工程细节拉满。',
        optimalDiff:
          '你的写法允许任一侧多 1 个元素，查询需判 3 分支；简洁 Python 版固定让左堆多 0 或 1 个，通过「先过左堆再转右堆、右超再回左」统一代码路径，查询精简为 2 分支。',
        recommendation:
          '你这套 C++ 双堆插入常数甚至略低于「穿透两堆」写法，复习直接沿用即可；面试若被追问所有数落在 [0, 100] 如何优化，立刻切换 101 格桶计数做到 O(1)。',
      },
    },
    filmScript: {
      act1: {
        badge: '在线流式查询 · 调用 ≤ 5×10⁴ 次',
        goal: '目标：边流入 5, 2, 7, 1，边实时返回当前中位数',
        visual: {
          type: 'array-tape',
          label: 'stream',
          cells: [5, 2, 7, 1],
          tones: ['sky', 'sage', 'sand', 'mustard'],
          verdictTag: '实时查询',
          spans: [
            { from: 0, to: 1, on: 'cell', dir: 'down', text: '进 5, 2 → 中位 3.5', tone: 'sky' },
            { from: 0, to: 3, on: 'cell', dir: 'down', text: '全进 [1,2,5,7] → 中位 (2+5)/2 = 3.5', tone: 'sage' },
          ],
        },
        bottleneck: [
          '每来一个新数都要随时查中位数，无法等全部到齐再排',
          '每次插入重排 O(n log n)，有序数组搬移也要 O(n)',
        ],
        brute: {
          title: '每次插入重排或搬移',
          hint: 'arr.append(x); arr.sort()  # 或 insort',
          cost: '5×10⁴ 次调用 O(n²) 超时',
          caption: '高频动态写入扛不住全有序',
        },
        narration: [
          '第 295 题要求一边源源不断插入整数，一边随时查中位数。比如依次流入 5、2、7、1，中位数依次是 5、3.5、5、3.5。',
          '每次插入都重排或搬移有序数组，高频调用下会直接超时。',
        ],
      },
      act2: {
        heading: '核心推导：对顶双堆卡正中，只看两堆顶',
        visual: {
          type: 'dual-heap-scale',
          mode: 'median-split',
          left: { title: '左大顶堆(小半)', top: '2', rest: ['1'], tone: 'sky' },
          right: { title: '右小顶堆(大半)', top: '5', rest: ['7'], tone: 'sage' },
          verdict: '偶数个取 (2 + 5) / 2 = 3.5 · 查询 O(1)!',
        },
        sideCard: {
          title: '两条核心不变量',
          rows: [
            { text: '① 有序：左堆全 ≤ 右堆', tone: 'sky' },
            { text: '② 平衡：0 ≤ |L| − |R| ≤ 1', tone: 'sage' },
            { text: '新数先穿左推最大给右' },
            { text: '右堆超员再拉最小回左', tone: 'coral' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '左大顶堆管小半、右小顶堆管大半；新数先过左转右保有序，失衡再回左保平衡',
        },
        narration: [
          '中位数其实只看最中间那一两个数，根本不用全局有序！把数据拆成左右两半：左大顶堆存较小一半，右小顶堆存较大一半。',
          '每来新数，先塞左堆再把左堆最大推给右堆，天然守住左全小于等于右；若右堆多出人手，再把右堆最小拉回左堆。',
          '加到 1 时，左堆顶 2、右堆顶 5，平均就是 3.5。两堆顶正好肩并肩卡在正中间，查询一步 O(1)。',
        ],
      },
      act3Intro: '依次流入 5、2、7、1，对照右侧代码看双堆如何穿插调平。',
      act4: {
        heading: '边界压测：L8-L15 左堆漏取负为何错返 2？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：依次流入 5, 2, 7（预期 5，误得 2）',
          miniVisual: {
            type: 'dual-heap-scale',
            mode: 'median-split',
            left: { title: '漏负变小顶堆', top: '2', rest: ['7'], tone: 'coral' },
            right: { title: '右小顶堆', top: '5', rest: [], tone: 'sand' },
            verdict: '7 卡在左堆、堆顶是 2 → 错返回 2！',
          },
          failMsg: 'Python heapq 是小顶堆，漏取负让左堆弹出最小值！',
          wrong: {
            tag: 'L8-15 全程漏取负（左堆变小顶堆）',
            lines: [
              'heappush(self.right, heappop(self.left))  # L8 同漏',
              'heappush(self.left, heappop(self.right))',
              'return self.left[0]  # 小顶堆吐出最小 2!',
            ],
          },
          right: {
            tag: 'L8-16 正解（左堆进出全取负）',
            lines: [
              'heappush(self.left, -num)',
              'heappush(self.right, -heappop(self.left))',
              'return (self.right[0] - self.left[0]) / 2',
            ],
            note: 'C++ 比较堆长记得转 int，防 size_t 无符号下溢',
          },
        },
        narration: [
          '代码走通了，但用 Python 写双堆最容易漏掉左堆负号。拿 5、2、7 压测：heapq 默认是小顶堆，漏取负会把最小数弹出送去右堆，最终左堆顶错返回 2。',
          '记住左堆进出和读取全部取负，偶数求均值写成右顶减左顶除以二。',
        ],
      },
      act5: {
        badge: '识别信号：动态中位数双边分界 · 迁移 #480',
        formula: '左顶 ≤ 右顶 · 0 ≤ len(left)−len(right) ≤ 1',
        verdict: '插 O(log n) · 查 O(1) · 空间 O(n)',
        narration: [
          '看到数据流动态维护中位数，立刻建对顶双堆：先穿左到右保有序，再拉回左保平衡。',
          '插入 O(log n)、查询 O(1)，两个堆共存下 n 个数，空间 O(n)。',
        ],
      },
    },
  },

  {
    id: 121,
    pitfall:
      '买入日必须早于卖出日，绝不能用全局最高减全局最低导致时间颠倒；全程下跌时选择不交易，利润保底为 0；此外 C++ 用 0x3f3f3f3f 当初值需留意值域上限，用 prices[0] 更泛化。',
    videoOutro:
      '这道题你五行 C++ 一次通过，滚动维护前缀最低价和最大利润，已经是时空双最优解法。记住只能先买后卖，下跌不交易保底为零，复习时顺手把它和股票状态机动态规划串起来。',
    personal: {
      stats: {
        total: 1,
        accepted: 1,
        failed: 0,
        breakdown: {},
        langs: ['C++'],
        lastDate: '2024-09-08',
      },
      hasOwnComment: false,
      intuitionCue:
        '站在今天回望过去，想赚最多只需在历史上最便宜那天抄底，所以一路只盯住历史最低价 minn 刷新差价。',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-08',
          runtime: '88 ms',
          memory: '94 MB',
          percentile: '击败 6% 时间 · 100% 内存',
          approach:
            '单趟扫描价格数组，滚动维护前缀最低买价 minn 与最大差值 ans，一趟遍历时空双优直接出解。',
          code: "class Solution {\npublic:\n    int maxProfit(vector<int>& prices) {\n        int minn = 0x3f3f3f3f, ans = 0;\n        for (int i: prices) {\n            minn = min(minn, i);\n            ans = max(ans, i - minn);\n        }\n        return ans;\n    }\n};",
        },
      ],
      mistakes: [
        {
          onceAc: true,
          status: '一次通过',
          date: '2024-09-08',
          passed: '',
          testcase: '',
          whatWentWrong:
            '你一上手就用 5 行写出时空双最优解法：minn 滚动维护前缀最低买价、ans 初始化为 0 保底不亏，一次提交零失误直接通过。',
          howFixed:
            '切勿和全局极差混淆导致买在卖后；另外用 0x3f3f3f3f 当初始哨兵时要确认价格上限不超过 10⁹，泛化写法用 prices[0] 或 INT_MAX 起手更稳妥。',
        },
      ],
      comparison: {
        myStyle:
          '你的 C++ 代码极其凝练，只维护 minn 与 ans 两个整型变量，先刷新历史最低价再更新当天卖出利润，一遍过无多余逻辑。',
        optimalDiff:
          '与简洁 Python 3 最优解在算法和 O(n)/O(1) 复杂度上完全一致，微差仅在 Python 版直接以 prices[0] 起手，不依赖 0x3f3f3f3f 哨兵上限假设。',
        recommendation:
          '本题你已彻底内化，复习只需 10 秒过一眼；建议把它当作股票状态机 DP 的起点，顺手串联复习多次交易、冷冻期与手续费变体。',
      },
    },
    filmScript: {
      act1: {
        badge: '前缀最值贪心 · n ≤ 10⁵',
        goal: '目标：在 [7, 1, 5, 3, 6, 4] 中选一次先买后卖，利润最大',
        visual: {
          type: 'bar-elevation',
          mode: 'line',
          values: [7, 1, 5, 3, 6, 4],
          tones: ['coral', 'sage', 'sand', 'sand', 'sage', 'sand'],
          pointers: { 0: '高7(太早)', 1: '买 1', 4: '卖 6' },
          zone: { from: 1, to: 4, height: 6, style: 'gain', label: '赚 +5' },
        },
        bottleneck: [
          '最高价 7 在第 0 天、最低价 1 在第 1 天，绝不能卖在买前',
          '暴力枚举所有先买后卖配对 (i < j)，数据规模大必超时',
        ],
        brute: {
          title: '双层枚举买卖两日',
          hint: 'for i: for j in range(i+1, n):',
          cost: 'O(n²) ≈ 10¹⁰ 次必超时',
          caption: '重复扫描左侧寻找最低买价',
        },
        narration: [
          '第 121 题只允许先买后卖交易一次。在 [7,1,5,3,6,4] 里，不能用第 0 天的 7 减第 1 天的 1，最佳是 1 买 6 卖赚 5。',
          '双重循环枚举所有买卖日配对，时间 O(n²) 会超时。',
        ],
      },
      act2: {
        heading: '核心推导：固定今天卖出，只需盯住历史最低价',
        visual: {
          type: 'bar-elevation',
          mode: 'bars',
          values: [7, 1, 5, 3, 6, 4],
          tones: ['sand', 'sky', 'sand', 'sand', 'coral', 'sand'],
          pointers: { 1: 'low=1', 4: '6−1=5' },
          zone: { from: 1, to: 5, height: 1, style: 'gain', label: '前缀最低 low = 1' },
        },
        sideCard: {
          title: 'O(1) 递推前缀最低',
          rows: [
            { text: '若第 i 天卖，最佳买点：' },
            { text: 'low = min(prices[0..i])', tone: 'sky', mono: true },
            { text: 'best = max(best, p−low)', tone: 'sage', mono: true },
            { text: '全程下跌保底 best = 0', tone: 'coral' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '边扫边维护前缀最低 low 与最大差价 best = max(best, price − low)',
        },
        narration: [
          '换个角度：如果固定今天卖出，能让利润最大的一定是它前面价格最低的那一天。',
          '而前缀最低价可以边走边 O(1) 滚动更新：第 1 天压低到 1 后，后面每天只需拿当天价格减 1 刷新 best。',
          '不回头重扫，一趟遍历时空双优。',
        ],
      },
      act3Intro: '用 [7,1,5,3,6,4] 对照右侧五行代码，看两个变量如何滚动。',
      act4: {
        heading: '边界压测：L3 把 low 误初始化为 0 为何全错？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：prices = [6, 5, 4]（全程跌，预期 0）',
          miniVisual: {
            type: 'array-tape',
            label: 'prices',
            cells: [6, 5, 4],
            tones: ['coral', 'sand', 'sand'],
            verdictTag: '预期 0',
            spans: [
              { from: 0, to: 2, on: 'cell', dir: 'down', text: 'low=0 永不更新 → 错算 6−0 = 6！', tone: 'coral' },
            ],
          },
          failMsg: '股价均非负，low=0 永远最小，全程下跌反赚 6！',
          wrong: {
            tag: 'L3 误写（初值 0 造出免费股票）',
            lines: [
              'low, best = 0, 0',
              'for price in prices:',
              '    low = min(low, price)',
            ],
          },
          right: {
            tag: 'L3 正解（首日价格起手）',
            lines: [
              'low, best = prices[0], 0',
              'for price in prices:',
              '    low = min(low, price)',
            ],
            note: '比 0x3f3f3f3f 更泛化，且 best=0 兜住下跌',
          },
        },
        narration: [
          '代码虽短，但第 3 行最容易顺手把 low 也初始化成 0。拿单调下跌反例 [6, 5, 4] 压测：股价非负，0 永远最小，程序会凭空算出赚 6 元。',
          '务必用首日 prices[0] 初始化 low，并让 best 初值为 0 保底不亏。',
        ],
      },
      act5: {
        badge: '识别信号：单次先买后卖极差 · 迁移 #53/#122',
        formula: 'best = max(best, price − low)',
        verdict: '时间 O(n) · 空间 O(1)',
        narration: [
          '单次股票买卖本质是固定右端找左侧最小值，一趟滚动维护前缀最低价与最大利润。',
          '时间 O(n)、空间 O(1)，也可直接升级到状态机 DP 股票全家桶。',
        ],
      },
    },
  },

  {
    id: 55,
    pitfall:
      '你 2024-09-08 连续两次 WA 栽在把末下标 n - 1 写成长度 n（先后卡在 [1] 和 [2,0,0]）；记住末下标是 n - 1，且每步必须先校验 i > far 再扩右界，防断层后偷跳。',
    videoOutro:
      '你之前做这题连续两次在终点下标上差一，先写大于长度卡在单元素，改成大于等于长度又卡在二零零，最后改成长度减一才通过。记住维护连续可达最远边界，遇断层立刻判假，线性时间常数空间。',
    personal: {
      stats: {
        total: 5,
        accepted: 2,
        failed: 3,
        breakdown: { 'Wrong Answer': 3 },
        langs: ['C++'],
        lastDate: '2024-09-08',
      },
      hasOwnComment: false,
      intuitionCue:
        '每格都能跳 0 到最大步长，可达区永远是一块从 0 铺开的连续地毯，只需盯着地毯右端 maxn 能不能盖到最后一格 n - 1。',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-08',
          runtime: '44 ms',
          memory: '49.9 MB',
          percentile: '击败 9% 时间 · 100% 内存',
          approach:
            '用 maxn 记录当前可达最远下标，循环条件 i <= maxn && maxn < nums.size()-1 同时完成断层拦截与达标早停，最终检查 maxn >= nums.size()-1。',
          code: "class Solution {\npublic:\n    bool canJump(vector<int>& nums) {\n        int maxn = nums[0];\n        for (int i = 1; i <= maxn && maxn < nums.size()-1; i ++ ) {\n            if (i + nums[i] > maxn) maxn = i + nums[i];\n        }\n        return maxn >= nums.size()-1;\n    }\n};",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2024-09-08',
          passed: '136 / 172',
          testcase: '输入: [1] | 输出: false | 预期: true',
          whatWentWrong:
            '把终点判定写成了 return maxn > nums.size()，不仅漏减 1 还用了严格大于，导致单元素 [1] 算出 maxn=1、size=1 时误判 1 > 1 为 false。',
          howFixed:
            '先意识到终点判定不该是严格大于，但第一次修改只把 > 改成了 >=，仍遗漏了末下标比长度小 1。',
          snippet:
            'for (int i = 1; i < nums.size() && i <= maxn; i ++ ) {\n    if (i + nums[i] > maxn) maxn = i + nums[i];\n}\nreturn maxn > nums.size();',
        },
        {
          status: 'Wrong Answer',
          date: '2024-09-08',
          passed: '152 / 172',
          testcase: '输入: [2,0,0] | 输出: false | 预期: true',
          whatWentWrong:
            '把终点判定改成 return maxn >= nums.size() 后依然存在差一错误：数组长 3 时最后一格下标是 2 而非 3，[2,0,0] 从起点正好跳到下标 2，却被 2 >= 3 判成 false。',
          howFixed:
            '统一改成 maxn >= nums.size() - 1，并顺手把循环加上 maxn < nums.size() - 1 提前终止，同时删掉多余的 maxn == 0 特判，一次修通。',
          snippet:
            'for (int i = 1; i < nums.size() && i <= maxn; i ++ ) {\n    if (i + nums[i] > maxn) maxn = i + nums[i];\n}\nreturn maxn >= nums.size();',
        },
      ],
      comparison: {
        myStyle:
          '你用 i <= maxn && maxn < nums.size()-1 一行兼顾断层拦截与达标早停，修对末下标后删去多余特判仅 6 行就优雅收官。',
        optimalDiff:
          '简洁 Python 3 版在循环内直接写 if i > far: return False，扫完即返回 True，全程不必再和数组末下标比较，天然规避 size() 与 size()-1 的差一陷阱。',
        recommendation:
          '你的早停写法实际运行更省，复习时只需在终点下标处条件反射核对「长度 n、末下标 n - 1」，或直接采用断层早退省去末下标比较。',
      },
    },
    filmScript: {
      act1: {
        badge: '可达前缀贪心 · n ≤ 10⁴',
        goal: '目标：从下标 0 能否跳到末格 4？nums = [3, 2, 1, 0, 4]',
        visual: {
          type: 'interval-timeline',
          domain: [0, 4],
          arcs: [
            { from: 0, to: 3, label: '0+3→3' },
            { from: 2, to: 3, label: '2+1→3' },
            { from: 3, to: 4, label: '卡死 0', dead: true },
          ],
        },
        bottleneck: [
          '下标 0、1、2 最多都只能跳到 3，而下标 3 跳力为 0',
          '若用 DP 逐格枚举所有前驱 j，最坏连出 O(n²) 条跳边',
        ],
        brute: {
          title: 'DP 逐格枚举前驱',
          hint: 'dp[i] = any(dp[j] and j+nums[j]>=i)',
          cost: 'O(n²) ≈ 10⁸ 次超时',
          caption: '忽视可达区连续性做无用枚举',
        },
        narration: [
          '第 55 题问从起点能否跳到最后一格。在 [3,2,1,0,4] 里，前面怎么跳最远都卡死在 0 跳力的下标 3，够不到终点 4。',
          '用动态规划逐格枚举前驱会连出 O(n²) 条边，其实完全没必要。',
        ],
      },
      act2: {
        heading: '核心推导：可达点连成连续前缀 [0, far]，遇断层立判',
        visual: {
          type: 'interval-timeline',
          domain: [0, 4],
          bars: [
            { start: 0, end: 3, row: 0, label: 'i=0 覆盖 [0, 3]', tone: 'sky' },
            { start: 1, end: 3, row: 1, label: 'i=1 覆盖 [1, 3]', tone: 'mustard' },
            { start: 2, end: 3, row: 2, label: 'i=2 覆盖 [2, 3]', tone: 'sand' },
          ],
          merged: [
            { start: 0, end: 3, label: '可达区 [0, far=3] · 4 越界' },
          ],
        },
        sideCard: {
          title: '单变量拓界法',
          rows: [
            { text: '每格可跳 0..step 任意长' },
            { text: '可达集必为连续 [0, far]', tone: 'sky' },
            { text: '先查 i > far 立即 False', tone: 'coral', mono: true },
            { text: '再扩 far = max(far, i+s)', tone: 'sage', mono: true },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '可达区无空洞：先验 i > far 拦截断层，再用 i + step 拉远 far',
        },
        narration: [
          '因为每格允许跳 0 到最大步长之间的任意距离，从起点能到的格子绝不会有空洞，必然连成一片连续区间 [0, far]。',
          '所以我们只需维护右端点 far：每到下标 i 先查有没有超过 far，再拿 i 加步长尝试拉远边界。',
          '这里 far 一直停在 3，走到下标 4 就断了。一趟扫描 O(n) 时间、O(1) 空间搞定。',
        ],
      },
      act3Intro: '用 [3,2,1,0,4] 对照右侧六行代码，看断层如何被精准拦下。',
      act4: {
        heading: '边界压测：L5-L7 先扩界再判可达会怎样？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：nums = [1, 0, 2]（下标 2 不可达，预期 False）',
          miniVisual: {
            type: 'interval-timeline',
            domain: [0, 4],
            bars: [
              { start: 0, end: 1, row: 0, label: '可达[0,1]', tone: 'sky' },
              { start: 2, end: 4, row: 1, label: '死格2偷扩→4!', tone: 'coral' },
            ],
          },
          failMsg: '下标 2 根本够不到，先扩 far=4 后误判 2 <= 4！',
          wrong: {
            tag: 'L5-7 写反（借断层后跳力）',
            lines: [
              'far = max(far, i + step)',
              'if i > far: return False',
            ],
          },
          right: {
            tag: 'L5-7 正解（先验可达再扩界）',
            lines: [
              'if i > far:',
              '    return False',
              'far = max(far, i + step)',
            ],
            note: '早退法省去末下标比较，避免曾踩的 n 与 n−1 差一 WA',
          },
        },
        narration: [
          '代码走通了，但第 5 到 7 行绝不能先扩界再查可达。拿 [1, 0, 2] 压测：下标 2 本够不到，先拿它扩成 far 等于 4 就会错判可达。',
          '先判 i 大于 far 早退，还顺便根绝了末下标 n 减 1 的差一坑。',
        ],
      },
      act5: {
        badge: '识别信号：连续可达边界扩张 · 迁移 #45/#763',
        formula: 'i > far 判假 → far = max(far, i + step)',
        verdict: '时间 O(n) · 空间 O(1)',
        narration: [
          '看到最大步长能跳任意长度，立刻想到连续可达前缀，先查断层再拉远边界。',
          '时间 O(n)、空间 O(1)，加上当前层右界就能直接升级跳跃游戏二。',
        ],
      },
    },
  },

  {
    id: 45,
    pitfall:
      '你 2025-05-08 曾因每刷新 maxjump 就加步数，把 [7,0,9,...] 的 2 跳错算成 4 跳；记住同层只扩最远界 maxjump，撞上当前层右界 jumpr 才计一跳，且止步 n - 2。',
    videoOutro:
      '你这题五次踩坑后写出神级顿悟：二重循环正交，合并成条件判断，从五千多毫秒飙到十一毫秒。记住同层只刷最远界、撞上当前右界才加步数，且止步倒数第二格，线性时间常数空间。',
    personal: {
      stats: {
        total: 10,
        accepted: 5,
        failed: 5,
        breakdown: { 'Wrong Answer': 5 },
        langs: ['Python3', 'C++'],
        lastDate: '2025-05-08',
      },
      hasOwnComment: true,
      intuitionCue:
        '你的原版顿悟注释：「二重循环，维护一个可达区间」→「由于二重循环是正交的，合并二重循环，将一个循环的改为条件判断」！',
      acSolutions: [
        {
          label: '我的最新 AC（Python3）',
          lang: 'python3',
          langName: 'Python3',
          date: '2025-05-08',
          runtime: '11 ms',
          memory: '18.2 MB',
          percentile: '击败 18% 时间 · 100% 内存',
          approach:
            '用 jumpr 锁住当前跳数的可达右边界、maxjump 探测下一跳最远可达点，遍历至倒数第二格，仅在 i == jumpr 走完当前层时才将 jumpr 切到 maxjump 并令 minstep += 1。',
          code: "class Solution:\n    def jump(self, nums: List[int]) -> int:\n        # 维护能跳到的最远距离以及每个位置的最少步数\n        minstep = 0\n        maxjump = 0\n\n        jumpr = 0\n\n        for i in range(len(nums) - 1):\n            maxjump = max(maxjump, i + nums[i])\n            if i == jumpr:\n                jumpr = maxjump\n                minstep += 1\n\n        return minstep",
        },
      ],
      mistakes: [
        {
          status: 'Wrong Answer',
          date: '2025-05-08',
          passed: '57 / 110',
          testcase: '输入: [1] | 输出: 1 | 预期: 0',
          whatWentWrong:
            '循环遍历整个 nums，且先执行 if i + x > maxjump: minstep += 1 再判 maxjump >= len(nums) - 1；单元素 [1] 本就在终点却仍先加了 1 步。',
          howFixed:
            '先尝试把到达判断提前到循环开头，最终改成 range(len(nums) - 1) 止步倒数第二格，单元素天然不进循环直接返回 0。',
          snippet:
            'for i, x in enumerate(nums):\n    if i + x > maxjump:\n        maxjump = i + x\n        minstep += 1\n    if maxjump >= len(nums) - 1:\n        return minstep',
        },
        {
          status: 'Wrong Answer',
          date: '2025-05-08',
          passed: '59 / 110',
          testcase: '输入: [7,0,9,6,9,6,1,7,9,0,1,2,9,0,3] | 输出: 4 | 预期: 2',
          whatWentWrong:
            '提前检查终点后暴露出核心错因：只要 i + x > maxjump 就令 minstep += 1。在样例第 1 跳范围 [1..7] 内，下标 2、4、7 连续推远 maxjump 被误算成 4 跳（实际 0→7→14 只需 2 跳）。',
          howFixed:
            '引入当前层右界 jumpr（即你注释的「正交二重循环改为条件判断」）：同层只刷新 maxjump，直到 i == jumpr 才计 1 跳并切界，耗时从 5513 ms 飙至 11 ms。',
          snippet:
            'if maxjump >= len(nums) - 1:\n    return minstep\n\nif i + x > maxjump:\n    maxjump = i + x\n    minstep += 1',
        },
      ],
      comparison: {
        myStyle:
          '你亲手走完从 5513 ms 到 11 ms 的完整进化链，还用「二重循环正交，将一个循环改为条件判断」精辟总结了隐式 BFS 分层的本质，最终版 9 行 Python3 无懈可击。',
        optimalDiff:
          '你最终提交的 Python3 与简洁最优解逐行等价（minstep/jumpr/maxjump 一一对应 jumps/end/far），连止步倒数第二格 len(nums) - 1 的关键细节都完全一致。',
        recommendation:
          '你自己的两条注释就是最好的复习钥匙：同层区间只扩 maxjump 绝不加步数，撞上当前右界 i == jumpr 才正式起跳，复习直接背自己这套终极版。',
      },
    },
    filmScript: {
      act1: {
        badge: '隐式 BFS 分层 · n ≤ 10⁴',
        goal: '目标：从 0 跳到末格 4 的最少跳数？nums = [2, 3, 1, 1, 4]',
        visual: {
          type: 'interval-timeline',
          domain: [0, 4],
          arcs: [
            { from: 0, to: 1, label: '第1跳' },
            { from: 1, to: 4, label: '第2跳 → 终点!' },
          ],
        },
        bottleneck: [
          '直觉贪心单看当前跳得最远，未必下一步落点最强',
          '用 DP 逐格松弛或建图 BFS，大跳力数组边数达 O(n²)',
        ],
        brute: {
          title: 'DP 逐格枚举后继',
          hint: 'dp[i+k] = min(dp[i+k], dp[i]+1)',
          cost: 'O(n²) 重叠松弛超时',
          caption: '同一段区间被反复更新',
        },
        narration: [
          '第 45 题保证终点可达，要求最少跳几次。在 [2,3,1,1,4] 里，先从 0 跳 1 步到 1，再从 1 跳 3 步直达终点，只需 2 跳。',
          '用动态规划逐格松弛，重叠落点会把时间拖到 O(n²)。',
        ],
      },
      act2: {
        heading: '核心推导：按跳数分层，扫完当前层 end 才起跳',
        visual: {
          type: 'interval-timeline',
          domain: [0, 4],
          bars: [
            { start: 0, end: 2, row: 0, label: '第 1 跳覆盖 [0..2]', tone: 'sky' },
            { start: 1, end: 4, row: 1, label: '第 1 层探出最远 far = 4', tone: 'sage' },
          ],
          merged: [
            { start: 0, end: 4, label: '撞上 end=2 切新界 → 2 跳抵达终点 4' },
          ],
        },
        sideCard: {
          title: '双边界模拟 BFS',
          rows: [
            { text: 'end = 当前跳数层右界', tone: 'sky' },
            { text: 'far = 下一层最远上限', tone: 'sage' },
            { text: '同层只刷 far，不加步数' },
            { text: '撞 i == end 才切界 +1', tone: 'coral', mono: true },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '正交双边界：层内只刷 far，走到 i == end 才加 1 跳并令 end = far',
        },
        narration: [
          '把第 k 跳能到达的范围看作广搜第 k 层，就省掉了整个队列：end 锁住当前层右界，far 探测下一层最远点。',
          '在第 1 跳层 [1, 2] 里，只默默把 far 推到 4 绝不加步数，直到脚步撞上边界 2 才确认第 2 跳。',
          '每格只扫一次，严格 O(n) 时间、O(1) 空间。',
        ],
      },
      act3Intro: '拿 [2,3,1,1,4] 对照右侧七行代码，看双边界如何跑出 2 跳。',
      act4: {
        heading: '边界压测：L4 循环扫到 len(nums) 为何多跳一次？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：nums = [2, 1, 1]（预期 1 跳，误得 2）',
          miniVisual: {
            type: 'array-tape',
            label: 'nums',
            cells: [2, 1, 1],
            tones: ['sage', 'sand', 'coral'],
            pointers: { 2: 'i==end=2!' },
            spans: [
              { from: 0, to: 2, on: 'cell', dir: 'down', text: '已在终点 2，若未止于 n−2 会凭空多跳 1 次！', tone: 'coral' },
            ],
          },
          failMsg: '终点 2 恰撞上 end=2，多计 1 次幽灵起跳！',
          wrong: {
            tag: 'L4 扫到终点 n（曾踩 WA）',
            lines: [
              'for i in range(len(nums)):',
              '    far = max(far, i + nums[i])',
              '    if i == end: jumps += 1; end = far',
            ],
          },
          right: {
            tag: 'L4-8 正解（range(n-1) 不进末格）',
            lines: [
              'for i in range(len(nums) - 1):',
              '    far = max(far, i + nums[i])',
              '    if i == end: jumps += 1; end = far',
            ],
            note: '单元素 [1] 零循环返 0；同层只刷 far 绝不提前加跳',
          },
        },
        narration: [
          '代码走通了，但第 4 行上界最容易少写减一。拿 [2, 1, 1] 压测：第 1 跳已经落到终点 2，若循环扫到下标 2 会再次撞上 end，凭空多算一跳。',
          '写 range(len(nums) - 1) 扫到倒数第二格 n 减 2 即停，同层只刷 far 不提前加跳。',
        ],
      },
      act5: {
        badge: '识别信号：最少步数连续分层 · 迁移 #55/#763',
        formula: 'i == end ⇒ jumps += 1; end = far',
        verdict: '时间 O(n) · 空间 O(1)',
        narration: [
          '最少跳数就是无队列 BFS 分层：同层只探测最远界 far，撞上当前右界 end 才起跳。',
          '切记 range(n - 1) 不扫终点格，时间 O(n)、空间 O(1)。',
        ],
      },
    },
  },

  {
    id: 763,
    pitfall:
      '闭区间片段长度必须写成 maxend - left + 1 而非 maxend - left，且每次切段后要立刻把下一段起点推进为 left = i + 1；字符集固定 26 小写字母可用定长数组，若换任意字符集则改哈希表。',
    videoOutro:
      '这道题你在刷完跳跃游戏的同一天直接三战全胜，把动态右界贪心无缝迁移过来，用二十六格定长数组零哈希跑出满分表现。记住闭区间长度要加一、切段立刻推进起点，线性时间常数空间。',
    personal: {
      stats: {
        total: 3,
        accepted: 3,
        failed: 0,
        breakdown: {},
        langs: ['C++'],
        lastDate: '2024-09-08',
      },
      hasOwnComment: false,
      intuitionCue:
        '和跳跃游戏同宗同源：每种字母最后一次露脸的位置划出当前段必达右界 maxend，一旦脚步 i 追上右界就地一刀切开。',
      acSolutions: [
        {
          label: '我的最新 AC（C++）',
          lang: 'cpp',
          langName: 'C++',
          date: '2024-09-08',
          runtime: '3 ms',
          memory: '8 MB',
          percentile: '击败 20% 时间 · 100% 内存',
          approach:
            '先用栈上定长数组 lastappear[26] 记录每个小写字母最后出现下标，再单趟扫描拉远当前段右界 maxend，每当 i >= maxend 立即切下闭区间并重置 left = i + 1。',
          code: "class Solution {\npublic:\n    vector<int> partitionLabels(string s) {\n        int lastappear[26] = {0};\n        for (int i = 0; i < s.size(); i ++ ) lastappear[s[i] - 'a'] = i;\n        vector<int> ans;\n        int maxend = 0, left = 0;\n        for (int i = 0; i < s.size(); i ++ ) {\n            maxend = max(maxend, lastappear[s[i] - 'a']);\n            if (i >= maxend) {\n                ans.push_back(maxend - left + 1);\n                left = i + 1;\n            }\n        }\n        return ans;\n    }\n};",
        },
      ],
      mistakes: [
        {
          onceAc: true,
          status: '一次通过',
          date: '2024-09-08',
          passed: '',
          testcase: '',
          whatWentWrong:
            '2024-09-08 刚打通跳跃游戏两题，你当天顺手把动态右界贪心迁移到本题：定长 lastappear[26] 零哈希记末次位置，边扫边扩 maxend，追平立切 maxend - left + 1，三次提交全部一次通过。',
          howFixed:
            '隔久再刷最容易在闭区间长度上少写 + 1，或切段后忘记把下一段起点重置为 i + 1；若面试把输入换成任意 Unicode 字符集，把 int[26] 换成哈希表即可。',
        },
      ],
      comparison: {
        myStyle:
          '用栈上 26 格定长数组 lastappear[26] 替代哈希表，零哈希计算且仅占 8 MB 内存击败 100%，maxend 与 left 闭区间切分干净利落。',
        optimalDiff:
          '与简洁 Python 3 最优解的核心算法与 O(n)/O(1) 复杂度完全等价；Python 字典推导写法更短，而你的 C++ 定长数组版常数更低。',
        recommendation:
          '你这套 C++ 写法已经是满分答卷，复习时把它和 #45 跳跃游戏 II 绑在一起记——两题骨架同出一辙，都是扫当前段拉远右界、下标追平右界立刻结算。',
      },
    },
    filmScript: {
      act1: {
        badge: '动态右界贪心 · n ≤ 500（26字母）',
        goal: '目标：切分 "abacbcdd" 成最多段，同字母不可跨段',
        visual: {
          type: 'array-tape',
          label: 's',
          cells: ['a', 'b', 'a', 'c', 'b', 'c', 'd', 'd'],
          tones: ['sky', 'sky', 'sky', 'sky', 'sky', 'sky', 'sage', 'sage'],
          verdictTag: '→ [6, 2]',
          spans: [
            { from: 0, to: 5, on: 'cell', dir: 'down', text: '段1: a,b,c 互锁(长6)', tone: 'sky' },
            { from: 6, to: 7, on: 'cell', dir: 'down', text: '段2: dd(长2)', tone: 'sage' },
          ],
        },
        bottleneck: [
          '前 6 格里 a、b、c 首尾交错锁在一起，中间任意处都不能切',
          '先抽每种字母起止区间再排序合并，逻辑啰嗦多花排序开销',
        ],
        brute: {
          title: '抽取区间排序再合并',
          hint: 'intervals = [[first[c], last[c]]]; sort',
          cost: 'O(n + Σ log Σ) 额外建表排序',
          caption: '其实扫描原串左端点本就有序',
        },
        narration: [
          '第 763 题要把字符串切成尽量多段，且同一种字母不能跨段。在 abacbcdd 中，a、b、c 互相缠绕必须占前 6 格，后两格 d 单独成段。',
          '如果先提区间再排序合并，逻辑啰嗦，其实按原串扫一遍就能搞定。',
        ],
      },
      act2: {
        heading: '核心推导：预处理末次下标，动态拉远右界追平立切',
        visual: {
          type: 'interval-timeline',
          domain: [0, 7],
          bars: [
            { start: 0, end: 2, row: 0, label: 'a [0..2]', tone: 'sky' },
            { start: 1, end: 4, row: 1, label: 'b [1..4]', tone: 'mustard' },
            { start: 3, end: 5, row: 2, label: 'c [3..5]', tone: 'coral' },
            { start: 6, end: 7, row: 0, label: 'd[6,7]', tone: 'sage' },
          ],
          merged: [
            { start: 0, end: 5, label: 'i==end=5 立切 (长6)' },
            { start: 6, end: 7, label: '长 2' },
          ],
        },
        sideCard: {
          title: '与 #45 同源骨架',
          rows: [
            { text: '先记每种字母末次下标 last' },
            { text: 'end = max(end, last[c])', tone: 'sky', mono: true },
            { text: 'i < end 绝不能提前下刀', tone: 'coral' },
            { text: 'i == end 立切保段数最多', tone: 'sage' },
          ],
        },
        ruleBanner: {
          tone: 'mustard',
          text: '预处理末次位置 last[c]；边扫边拉远 end，下标追平 i == end 就地切段',
        },
        narration: [
          '把每种字母的首尾出现位置看作一段不可拆散的区间，顺着字符串扫描时左端点天然有序。',
          '先记下每个字母最后出现的下标 last，扫描时不断用 last[c] 推远当前段右界 end。',
          'a 最后在下标 2，但 b 拖到 4，c 拖到 5，所以切在 5 后面。一旦下标 i 追上 end，说明段内字母往后永不再现，立即下刀切分，段数一定最多！',
        ],
      },
      act3Intro: '用 abacbcdd 对照右侧代码，看右界如何两刀精准分段。',
      act4: {
        heading: '边界压测：L7 漏写 max 直接赋值为何提前切坏？',
        visual: {
          type: 'bug-diff',
          caseTitle: '反例：s = "abab"（预期 [4]，错切 [3, 1]）',
          miniVisual: {
            type: 'array-tape',
            label: 's',
            cells: ['a', 'b', 'a', 'b'],
            tones: ['sky', 'coral', 'sky', 'coral'],
            pointers: { 2: 'end缩回2!' },
            spans: [
              { from: 0, to: 2, on: 'cell', dir: 'down', text: '误切 "aba" | "b"，把 b 拆进两段！', tone: 'coral' },
            ],
          },
          failMsg: '覆盖写 end=last[c] 让右界倒退，b 被硬拆两段！',
          wrong: {
            tag: 'L7 漏写 max（右界被短尾拉回）',
            lines: [
              'for i, c in enumerate(s):',
              '    end = last[c]  # 右界回缩!',
            ],
          },
          right: {
            tag: 'L7-10 正解（只扩不缩 + 闭区间 +1）',
            lines: [
              'for i, c in enumerate(s):',
              '    end = max(end, last[c])',
              '    if i == end: ans.append(i - start + 1)',
            ],
            note: '闭区间段长别漏 + 1，切段后立刻 start = i + 1',
          },
        },
        narration: [
          '代码走通了，但默写第 7 行容易把 max 漏掉直接赋值。拿反例 abab 压测：扫到第二个 a 时，右界会从 3 倒退回 2，把两个 b 硬生生拆进两段。',
          '右界只能用 max 往右推，切下闭区间别忘加 1 并推进 start。',
        ],
      },
      act5: {
        badge: '识别信号：同元素不跨段贪心切 · 迁移 #56/#45',
        formula: 'end = max(end, last[c]) · i==end 立切',
        verdict: '时间 O(n) · 空间 O(1)',
        narration: [
          '看到同字母不能跨段切最多份，先记末次位置再拉远右界，追平就地切分。',
          '和跳跃游戏二同源骨架，时间 O(n)，26 字母表空间 O(1)。',
        ],
      },
    },
  },
]
