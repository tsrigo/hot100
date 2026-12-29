// AlgoStep · 力扣中国 (leetcode.cn) Hot 100 个人做题记录导出脚本
// 用法：在已登录的 https://leetcode.cn/ 页面按 Cmd+Option+J 打开 Console，粘贴整段回车即可。
// 只读取当前账号的 Hot 100 提交列表与详情，不包含 Cookie/Token，完成后自动下载 JSON 文件。
(async () => {
  if (!location.hostname.endsWith('leetcode.cn')) {
    console.error('请在已登录的 https://leetcode.cn/ 页面控制台运行本脚本！');
    return;
  }

  const PROBLEMS = [{"id":1,"title":"两数之和","slug":"two-sum","group":"哈希","level":0},{"id":49,"title":"字母异位词分组","slug":"group-anagrams","group":"哈希","level":1},{"id":128,"title":"最长连续序列","slug":"longest-consecutive-sequence","group":"哈希","level":1},{"id":283,"title":"移动零","slug":"move-zeroes","group":"双指针","level":0},{"id":11,"title":"盛最多水的容器","slug":"container-with-most-water","group":"双指针","level":1},{"id":15,"title":"三数之和","slug":"3sum","group":"双指针","level":1},{"id":42,"title":"接雨水","slug":"trapping-rain-water","group":"双指针","level":2},{"id":3,"title":"无重复字符的最长子串","slug":"longest-substring-without-repeating-characters","group":"滑动窗口","level":1},{"id":438,"title":"找到字符串中所有字母异位词","slug":"find-all-anagrams-in-a-string","group":"滑动窗口","level":1},{"id":560,"title":"和为 K 的子数组","slug":"subarray-sum-equals-k","group":"子串","level":1},{"id":239,"title":"滑动窗口最大值","slug":"sliding-window-maximum","group":"子串","level":2},{"id":76,"title":"最小覆盖子串","slug":"minimum-window-substring","group":"子串","level":2},{"id":53,"title":"最大子数组和","slug":"maximum-subarray","group":"普通数组","level":1},{"id":56,"title":"合并区间","slug":"merge-intervals","group":"普通数组","level":1},{"id":189,"title":"轮转数组","slug":"rotate-array","group":"普通数组","level":1},{"id":238,"title":"除了自身以外数组的乘积","slug":"product-of-array-except-self","group":"普通数组","level":1},{"id":41,"title":"缺失的第一个正数","slug":"first-missing-positive","group":"普通数组","level":2},{"id":73,"title":"矩阵置零","slug":"set-matrix-zeroes","group":"矩阵","level":1},{"id":54,"title":"螺旋矩阵","slug":"spiral-matrix","group":"矩阵","level":1},{"id":48,"title":"旋转图像","slug":"rotate-image","group":"矩阵","level":1},{"id":240,"title":"搜索二维矩阵 II","slug":"search-a-2d-matrix-ii","group":"矩阵","level":1},{"id":160,"title":"相交链表","slug":"intersection-of-two-linked-lists","group":"链表","level":0},{"id":206,"title":"反转链表","slug":"reverse-linked-list","group":"链表","level":0},{"id":234,"title":"回文链表","slug":"palindrome-linked-list","group":"链表","level":0},{"id":141,"title":"环形链表","slug":"linked-list-cycle","group":"链表","level":0},{"id":142,"title":"环形链表 II","slug":"linked-list-cycle-ii","group":"链表","level":1},{"id":21,"title":"合并两个有序链表","slug":"merge-two-sorted-lists","group":"链表","level":0},{"id":2,"title":"两数相加","slug":"add-two-numbers","group":"链表","level":1},{"id":19,"title":"删除链表的倒数第 N 个结点","slug":"remove-nth-node-from-end-of-list","group":"链表","level":1},{"id":24,"title":"两两交换链表中的节点","slug":"swap-nodes-in-pairs","group":"链表","level":1},{"id":25,"title":"K 个一组翻转链表","slug":"reverse-nodes-in-k-group","group":"链表","level":2},{"id":138,"title":"随机链表的复制","slug":"copy-list-with-random-pointer","group":"链表","level":1},{"id":148,"title":"排序链表","slug":"sort-list","group":"链表","level":1},{"id":23,"title":"合并 K 个升序链表","slug":"merge-k-sorted-lists","group":"链表","level":2},{"id":146,"title":"LRU 缓存","slug":"lru-cache","group":"链表","level":1},{"id":94,"title":"二叉树的中序遍历","slug":"binary-tree-inorder-traversal","group":"二叉树","level":0},{"id":104,"title":"二叉树的最大深度","slug":"maximum-depth-of-binary-tree","group":"二叉树","level":0},{"id":226,"title":"翻转二叉树","slug":"invert-binary-tree","group":"二叉树","level":0},{"id":101,"title":"对称二叉树","slug":"symmetric-tree","group":"二叉树","level":0},{"id":543,"title":"二叉树的直径","slug":"diameter-of-binary-tree","group":"二叉树","level":0},{"id":102,"title":"二叉树的层序遍历","slug":"binary-tree-level-order-traversal","group":"二叉树","level":1},{"id":108,"title":"将有序数组转换为二叉搜索树","slug":"convert-sorted-array-to-binary-search-tree","group":"二叉树","level":0},{"id":98,"title":"验证二叉搜索树","slug":"validate-binary-search-tree","group":"二叉树","level":1},{"id":230,"title":"二叉搜索树中第 K 小的元素","slug":"kth-smallest-element-in-a-bst","group":"二叉树","level":1},{"id":199,"title":"二叉树的右视图","slug":"binary-tree-right-side-view","group":"二叉树","level":1},{"id":114,"title":"二叉树展开为链表","slug":"flatten-binary-tree-to-linked-list","group":"二叉树","level":1},{"id":105,"title":"从前序与中序遍历序列构造二叉树","slug":"construct-binary-tree-from-preorder-and-inorder-traversal","group":"二叉树","level":1},{"id":437,"title":"路径总和 III","slug":"path-sum-iii","group":"二叉树","level":1},{"id":236,"title":"二叉树的最近公共祖先","slug":"lowest-common-ancestor-of-a-binary-tree","group":"二叉树","level":1},{"id":124,"title":"二叉树中的最大路径和","slug":"binary-tree-maximum-path-sum","group":"二叉树","level":2},{"id":200,"title":"岛屿数量","slug":"number-of-islands","group":"图论","level":1},{"id":994,"title":"腐烂的橘子","slug":"rotting-oranges","group":"图论","level":1},{"id":207,"title":"课程表","slug":"course-schedule","group":"图论","level":1},{"id":208,"title":"实现 Trie (前缀树)","slug":"implement-trie-prefix-tree","group":"图论","level":1},{"id":46,"title":"全排列","slug":"permutations","group":"回溯","level":1},{"id":78,"title":"子集","slug":"subsets","group":"回溯","level":1},{"id":17,"title":"电话号码的字母组合","slug":"letter-combinations-of-a-phone-number","group":"回溯","level":1},{"id":39,"title":"组合总和","slug":"combination-sum","group":"回溯","level":1},{"id":22,"title":"括号生成","slug":"generate-parentheses","group":"回溯","level":1},{"id":79,"title":"单词搜索","slug":"word-search","group":"回溯","level":1},{"id":131,"title":"分割回文串","slug":"palindrome-partitioning","group":"回溯","level":1},{"id":51,"title":"N 皇后","slug":"n-queens","group":"回溯","level":2},{"id":35,"title":"搜索插入位置","slug":"search-insert-position","group":"二分查找","level":0},{"id":74,"title":"搜索二维矩阵","slug":"search-a-2d-matrix","group":"二分查找","level":1},{"id":34,"title":"在排序数组中查找元素的第一个和最后一个位置","slug":"find-first-and-last-position-of-element-in-sorted-array","group":"二分查找","level":1},{"id":33,"title":"搜索旋转排序数组","slug":"search-in-rotated-sorted-array","group":"二分查找","level":1},{"id":153,"title":"寻找旋转排序数组中的最小值","slug":"find-minimum-in-rotated-sorted-array","group":"二分查找","level":1},{"id":4,"title":"寻找两个正序数组的中位数","slug":"median-of-two-sorted-arrays","group":"二分查找","level":2},{"id":20,"title":"有效的括号","slug":"valid-parentheses","group":"栈","level":0},{"id":155,"title":"最小栈","slug":"min-stack","group":"栈","level":1},{"id":394,"title":"字符串解码","slug":"decode-string","group":"栈","level":1},{"id":739,"title":"每日温度","slug":"daily-temperatures","group":"栈","level":1},{"id":84,"title":"柱状图中最大的矩形","slug":"largest-rectangle-in-histogram","group":"栈","level":2},{"id":215,"title":"数组中的第K个最大元素","slug":"kth-largest-element-in-an-array","group":"堆","level":1},{"id":347,"title":"前 K 个高频元素","slug":"top-k-frequent-elements","group":"堆","level":1},{"id":295,"title":"数据流的中位数","slug":"find-median-from-data-stream","group":"堆","level":2},{"id":121,"title":"买卖股票的最佳时机","slug":"best-time-to-buy-and-sell-stock","group":"贪心算法","level":0},{"id":55,"title":"跳跃游戏","slug":"jump-game","group":"贪心算法","level":1},{"id":45,"title":"跳跃游戏 II","slug":"jump-game-ii","group":"贪心算法","level":1},{"id":763,"title":"划分字母区间","slug":"partition-labels","group":"贪心算法","level":1},{"id":70,"title":"爬楼梯","slug":"climbing-stairs","group":"动态规划","level":0},{"id":118,"title":"杨辉三角","slug":"pascals-triangle","group":"动态规划","level":0},{"id":198,"title":"打家劫舍","slug":"house-robber","group":"动态规划","level":1},{"id":279,"title":"完全平方数","slug":"perfect-squares","group":"动态规划","level":1},{"id":322,"title":"零钱兑换","slug":"coin-change","group":"动态规划","level":1},{"id":139,"title":"单词拆分","slug":"word-break","group":"动态规划","level":1},{"id":300,"title":"最长递增子序列","slug":"longest-increasing-subsequence","group":"动态规划","level":1},{"id":152,"title":"乘积最大子数组","slug":"maximum-product-subarray","group":"动态规划","level":1},{"id":416,"title":"分割等和子集","slug":"partition-equal-subset-sum","group":"动态规划","level":1},{"id":32,"title":"最长有效括号","slug":"longest-valid-parentheses","group":"动态规划","level":2},{"id":62,"title":"不同路径","slug":"unique-paths","group":"多维动态规划","level":1},{"id":64,"title":"最小路径和","slug":"minimum-path-sum","group":"多维动态规划","level":1},{"id":5,"title":"最长回文子串","slug":"longest-palindromic-substring","group":"多维动态规划","level":1},{"id":1143,"title":"最长公共子序列","slug":"longest-common-subsequence","group":"多维动态规划","level":1},{"id":72,"title":"编辑距离","slug":"edit-distance","group":"多维动态规划","level":1},{"id":136,"title":"只出现一次的数字","slug":"single-number","group":"技巧","level":0},{"id":169,"title":"多数元素","slug":"majority-element","group":"技巧","level":0},{"id":75,"title":"颜色分类","slug":"sort-colors","group":"技巧","level":1},{"id":31,"title":"下一个排列","slug":"next-permutation","group":"技巧","level":1},{"id":287,"title":"寻找重复数","slug":"find-the-duplicate-number","group":"技巧","level":1}];

  const csrf = (document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/) || [])[1] || '';
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  async function gql(query, variables = {}, attempt = 0) {
    const res = await fetch('https://leetcode.cn/graphql/', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'content-type': 'application/json',
        ...(csrf ? { 'x-csrftoken': csrf } : {}),
      },
      body: JSON.stringify({ query, variables }),
    });
    if ((res.status === 429 || res.status >= 500) && attempt < 5) {
      const wait = 1200 * Math.pow(2, attempt) + Math.random() * 400;
      console.warn(`触发限流/服务抖动 (HTTP ${res.status})，${Math.round(wait)}ms 后重试...`);
      await sleep(wait);
      return gql(query, variables, attempt + 1);
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
    const json = await res.json();
    if (json.errors && !json.data) {
      throw new Error(json.errors.map((e) => e.message).join('; '));
    }
    return json.data;
  }

  const Q_USER = `query { userStatus { isSignedIn username realName } }`;
  const Q_LIST = `
    query submissionList($offset: Int!, $limit: Int!, $lastKey: String, $questionSlug: String!) {
      submissionList(offset: $offset, limit: $limit, lastKey: $lastKey, questionSlug: $questionSlug) {
        lastKey
        hasNext
        submissions {
          id
          title
          status
          statusDisplay
          lang
          runtime
          timestamp
          url
          isPending
          memory
          submissionComment { comment flagType }
        }
      }
    }`;
  const Q_DETAIL = `
    query submissionDetail($submissionId: ID!) {
      submissionDetail(submissionId: $submissionId) {
        id
        code
        timestamp
        statusDisplay
        runtime
        memory
        rawMemory
        lang
        langVerboseName
        passedTestCaseCnt
        totalTestCaseCnt
        stdOutput
        runtimePercentile
        memoryPercentile
        submissionComment { comment flagType }
        ... on GeneralSubmissionNode {
          outputDetail {
            codeOutput
            expectedOutput
            input
            compileError
            runtimeError
            lastTestcase
          }
        }
      }
    }`;

  const userData = await gql(Q_USER);
  const user = userData?.userStatus;
  if (!user?.isSignedIn) {
    console.error('当前页面未登录力扣中国，请先登录后再运行！');
    return;
  }
  console.log(`✅ 已识别登录账号：${user.username} (${user.realName || ''})，开始导出 100 题提交记录...`);

  function pickDetailIds(subs) {
    // 最多抓 12 条完整详情（确保包含最新/最早/不同语言 AC + 各类失败提交，避免单题几十条刷爆限流）
    if (subs.length <= 12) return subs.map((s) => s.id);
    const chosen = new Set();
    const acs = subs.filter((s) => s.statusDisplay === 'Accepted' || s.status === 'AC');
    const fails = subs.filter((s) => !(s.statusDisplay === 'Accepted' || s.status === 'AC'));
    // 最新 AC、最早 AC、以及不同语言的最新 AC
    if (acs.length) {
      chosen.add(acs[0].id);
      chosen.add(acs[acs.length - 1].id);
      const seenLang = new Set([acs[0].lang]);
      for (const s of acs) {
        if (!seenLang.has(s.lang) && chosen.size < 4) {
          seenLang.add(s.lang);
          chosen.add(s.id);
        }
      }
    }
    // 按错误类型多样性优先挑选失败提交（WA/TLE/RE/MLE/CE），再按时间从近到远补足至最多 12 条
    const seenErr = new Set();
    for (const s of fails) {
      if (!seenErr.has(s.statusDisplay) && chosen.size < 12) {
        seenErr.add(s.statusDisplay);
        chosen.add(s.id);
      }
    }
    for (const s of fails) {
      if (chosen.size >= 12) break;
      chosen.add(s.id);
    }
    for (const s of acs) {
      if (chosen.size >= 12) break;
      chosen.add(s.id);
    }
    return [...chosen];
  }

  const results = [];
  let totalSubs = 0;
  let totalDetails = 0;
  let problemsWithSubs = 0;

  for (let idx = 0; idx < PROBLEMS.length; idx++) {
    const p = PROBLEMS[idx];
    const allSubs = [];
    const details = {};
    let problemError = null;
    try {
      let offset = 0;
      let lastKey = null;
      let hasNext = true;
      let pages = 0;
      while (hasNext && pages < 5) {
        const data = await gql(Q_LIST, { offset, limit: 20, lastKey, questionSlug: p.slug });
        const block = data?.submissionList;
        const batch = block?.submissions || [];
        allSubs.push(...batch);
        hasNext = Boolean(block?.hasNext && batch.length === 20);
        lastKey = block?.lastKey || null;
        offset += 20;
        pages++;
        if (hasNext) await sleep(140);
      }

      const detailIds = pickDetailIds(allSubs);
      for (const sid of detailIds) {
        try {
          const d = await gql(Q_DETAIL, { submissionId: String(sid) });
          if (d?.submissionDetail) {
            details[sid] = d.submissionDetail;
            totalDetails++;
          }
        } catch (err) {
          console.warn(`  [!${p.id}] 提交 ${sid} 详情获取失败:`, err.message);
        }
        await sleep(140);
      }
    } catch (err) {
      problemError = err.message;
      console.warn(`  [!${p.id}] ${p.title} 列表获取失败:`, err.message);
    }

    const acCnt = allSubs.filter((s) => s.statusDisplay === 'Accepted' || s.status === 'AC').length;
    const failCnt = allSubs.length - acCnt;
    if (allSubs.length > 0) problemsWithSubs++;
    totalSubs += allSubs.length;

    results.push({
      id: p.id,
      title: p.title,
      slug: p.slug,
      group: p.group,
      level: p.level,
      error: problemError,
      totalSubmissions: allSubs.length,
      acceptedCount: acCnt,
      failedCount: failCnt,
      submissions: allSubs.map((s) => ({
        ...s,
        detail: details[s.id] || null,
      })),
    });

    if ((idx + 1) % 5 === 0 || idx === PROBLEMS.length - 1) {
      console.log(`[${idx + 1}/100] #${p.id} ${p.title} — ${allSubs.length} 条记录 (AC:${acCnt}, 失败:${failCnt}) | 累计 ${totalSubs} 条`);
    }
    await sleep(120);
  }

  const payload = {
    source: 'leetcode.cn',
    exportedAt: new Date().toISOString(),
    username: user.username,
    summary: {
      totalProblems: PROBLEMS.length,
      problemsWithSubmissions: problemsWithSubs,
      totalSubmissions: totalSubs,
      totalDetailsFetched: totalDetails,
    },
    problems: results,
  };

  window.__HOT100_EXPORT__ = payload;
  window.downloadHot100 = () => {
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'leetcode-hot100-submissions.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  window.downloadHot100();
  console.log(`🎉 导出完成！共覆盖 ${problemsWithSubs}/100 题，${totalSubs} 条提交（含 ${totalDetails} 条完整代码与报错详情）。文件已自动下载为 leetcode-hot100-submissions.json（如未弹出下载可输入 downloadHot100() 重试）。`);
})();
