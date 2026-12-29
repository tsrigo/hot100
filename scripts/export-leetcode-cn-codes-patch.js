// AlgoStep · 补齐剩余 95 题源码脚本（走 REST 批量接口，绕开 GraphQL 60次/窗口限流）
// 用法：在已登录的 https://leetcode.cn/ 页面 Console 粘贴回车，约 30-50 秒完成并自动下载补丁 JSON。
(async () => {
  if (!location.hostname.endsWith('leetcode.cn')) {
    console.error('请在已登录的 https://leetcode.cn/ 页面控制台运行本脚本！');
    return;
  }

  const MISSING = [{"id":49,"title":"字母异位词分组","slug":"group-anagrams","total":15,"failed":8},{"id":42,"title":"接雨水","slug":"trapping-rain-water","total":10,"failed":2},{"id":3,"title":"无重复字符的最长子串","slug":"longest-substring-without-repeating-characters","total":11,"failed":4},{"id":438,"title":"找到字符串中所有字母异位词","slug":"find-all-anagrams-in-a-string","total":9,"failed":2},{"id":560,"title":"和为 K 的子数组","slug":"subarray-sum-equals-k","total":21,"failed":11},{"id":239,"title":"滑动窗口最大值","slug":"sliding-window-maximum","total":6,"failed":2},{"id":76,"title":"最小覆盖子串","slug":"minimum-window-substring","total":15,"failed":8},{"id":53,"title":"最大子数组和","slug":"maximum-subarray","total":7,"failed":2},{"id":56,"title":"合并区间","slug":"merge-intervals","total":2,"failed":0},{"id":189,"title":"轮转数组","slug":"rotate-array","total":5,"failed":2},{"id":238,"title":"除了自身以外数组的乘积","slug":"product-of-array-except-self","total":4,"failed":0},{"id":41,"title":"缺失的第一个正数","slug":"first-missing-positive","total":9,"failed":5},{"id":73,"title":"矩阵置零","slug":"set-matrix-zeroes","total":2,"failed":0},{"id":54,"title":"螺旋矩阵","slug":"spiral-matrix","total":3,"failed":1},{"id":48,"title":"旋转图像","slug":"rotate-image","total":4,"failed":0},{"id":240,"title":"搜索二维矩阵 II","slug":"search-a-2d-matrix-ii","total":2,"failed":0},{"id":160,"title":"相交链表","slug":"intersection-of-two-linked-lists","total":10,"failed":2},{"id":206,"title":"反转链表","slug":"reverse-linked-list","total":16,"failed":1},{"id":234,"title":"回文链表","slug":"palindrome-linked-list","total":12,"failed":5},{"id":141,"title":"环形链表","slug":"linked-list-cycle","total":8,"failed":3},{"id":142,"title":"环形链表 II","slug":"linked-list-cycle-ii","total":6,"failed":1},{"id":21,"title":"合并两个有序链表","slug":"merge-two-sorted-lists","total":6,"failed":1},{"id":2,"title":"两数相加","slug":"add-two-numbers","total":8,"failed":3},{"id":19,"title":"删除链表的倒数第 N 个结点","slug":"remove-nth-node-from-end-of-list","total":9,"failed":1},{"id":24,"title":"两两交换链表中的节点","slug":"swap-nodes-in-pairs","total":5,"failed":1},{"id":25,"title":"K 个一组翻转链表","slug":"reverse-nodes-in-k-group","total":11,"failed":1},{"id":138,"title":"随机链表的复制","slug":"copy-list-with-random-pointer","total":4,"failed":0},{"id":148,"title":"排序链表","slug":"sort-list","total":4,"failed":0},{"id":23,"title":"合并 K 个升序链表","slug":"merge-k-sorted-lists","total":7,"failed":0},{"id":146,"title":"LRU 缓存","slug":"lru-cache","total":4,"failed":2},{"id":94,"title":"二叉树的中序遍历","slug":"binary-tree-inorder-traversal","total":13,"failed":2},{"id":104,"title":"二叉树的最大深度","slug":"maximum-depth-of-binary-tree","total":7,"failed":2},{"id":226,"title":"翻转二叉树","slug":"invert-binary-tree","total":4,"failed":0},{"id":101,"title":"对称二叉树","slug":"symmetric-tree","total":7,"failed":1},{"id":543,"title":"二叉树的直径","slug":"diameter-of-binary-tree","total":4,"failed":1},{"id":102,"title":"二叉树的层序遍历","slug":"binary-tree-level-order-traversal","total":5,"failed":1},{"id":108,"title":"将有序数组转换为二叉搜索树","slug":"convert-sorted-array-to-binary-search-tree","total":2,"failed":0},{"id":98,"title":"验证二叉搜索树","slug":"validate-binary-search-tree","total":6,"failed":4},{"id":230,"title":"二叉搜索树中第 K 小的元素","slug":"kth-smallest-element-in-a-bst","total":4,"failed":1},{"id":199,"title":"二叉树的右视图","slug":"binary-tree-right-side-view","total":4,"failed":1},{"id":114,"title":"二叉树展开为链表","slug":"flatten-binary-tree-to-linked-list","total":6,"failed":0},{"id":105,"title":"从前序与中序遍历序列构造二叉树","slug":"construct-binary-tree-from-preorder-and-inorder-traversal","total":8,"failed":2},{"id":437,"title":"路径总和 III","slug":"path-sum-iii","total":15,"failed":9},{"id":236,"title":"二叉树的最近公共祖先","slug":"lowest-common-ancestor-of-a-binary-tree","total":8,"failed":1},{"id":124,"title":"二叉树中的最大路径和","slug":"binary-tree-maximum-path-sum","total":11,"failed":4},{"id":200,"title":"岛屿数量","slug":"number-of-islands","total":4,"failed":0},{"id":994,"title":"腐烂的橘子","slug":"rotting-oranges","total":11,"failed":5},{"id":207,"title":"课程表","slug":"course-schedule","total":10,"failed":4},{"id":208,"title":"实现 Trie (前缀树)","slug":"implement-trie-prefix-tree","total":5,"failed":1},{"id":46,"title":"全排列","slug":"permutations","total":5,"failed":0},{"id":78,"title":"子集","slug":"subsets","total":4,"failed":1},{"id":17,"title":"电话号码的字母组合","slug":"letter-combinations-of-a-phone-number","total":6,"failed":1},{"id":39,"title":"组合总和","slug":"combination-sum","total":3,"failed":0},{"id":22,"title":"括号生成","slug":"generate-parentheses","total":2,"failed":0},{"id":79,"title":"单词搜索","slug":"word-search","total":3,"failed":2},{"id":131,"title":"分割回文串","slug":"palindrome-partitioning","total":7,"failed":4},{"id":51,"title":"N 皇后","slug":"n-queens","total":1,"failed":0},{"id":35,"title":"搜索插入位置","slug":"search-insert-position","total":9,"failed":3},{"id":74,"title":"搜索二维矩阵","slug":"search-a-2d-matrix","total":7,"failed":4},{"id":34,"title":"在排序数组中查找元素的第一个和最后一个位置","slug":"find-first-and-last-position-of-element-in-sorted-array","total":1,"failed":0},{"id":33,"title":"搜索旋转排序数组","slug":"search-in-rotated-sorted-array","total":3,"failed":2},{"id":153,"title":"寻找旋转排序数组中的最小值","slug":"find-minimum-in-rotated-sorted-array","total":4,"failed":1},{"id":4,"title":"寻找两个正序数组的中位数","slug":"median-of-two-sorted-arrays","total":12,"failed":8},{"id":20,"title":"有效的括号","slug":"valid-parentheses","total":7,"failed":3},{"id":155,"title":"最小栈","slug":"min-stack","total":4,"failed":1},{"id":394,"title":"字符串解码","slug":"decode-string","total":4,"failed":0},{"id":739,"title":"每日温度","slug":"daily-temperatures","total":5,"failed":0},{"id":84,"title":"柱状图中最大的矩形","slug":"largest-rectangle-in-histogram","total":5,"failed":1},{"id":215,"title":"数组中的第K个最大元素","slug":"kth-largest-element-in-an-array","total":4,"failed":2},{"id":347,"title":"前 K 个高频元素","slug":"top-k-frequent-elements","total":7,"failed":0},{"id":295,"title":"数据流的中位数","slug":"find-median-from-data-stream","total":1,"failed":0},{"id":121,"title":"买卖股票的最佳时机","slug":"best-time-to-buy-and-sell-stock","total":1,"failed":0},{"id":55,"title":"跳跃游戏","slug":"jump-game","total":5,"failed":3},{"id":45,"title":"跳跃游戏 II","slug":"jump-game-ii","total":10,"failed":5},{"id":763,"title":"划分字母区间","slug":"partition-labels","total":3,"failed":0},{"id":70,"title":"爬楼梯","slug":"climbing-stairs","total":6,"failed":2},{"id":118,"title":"杨辉三角","slug":"pascals-triangle","total":3,"failed":0},{"id":198,"title":"打家劫舍","slug":"house-robber","total":9,"failed":4},{"id":279,"title":"完全平方数","slug":"perfect-squares","total":7,"failed":1},{"id":322,"title":"零钱兑换","slug":"coin-change","total":6,"failed":1},{"id":139,"title":"单词拆分","slug":"word-break","total":12,"failed":2},{"id":300,"title":"最长递增子序列","slug":"longest-increasing-subsequence","total":8,"failed":4},{"id":152,"title":"乘积最大子数组","slug":"maximum-product-subarray","total":8,"failed":5},{"id":416,"title":"分割等和子集","slug":"partition-equal-subset-sum","total":5,"failed":3},{"id":32,"title":"最长有效括号","slug":"longest-valid-parentheses","total":4,"failed":2},{"id":62,"title":"不同路径","slug":"unique-paths","total":2,"failed":0},{"id":64,"title":"最小路径和","slug":"minimum-path-sum","total":5,"failed":2},{"id":5,"title":"最长回文子串","slug":"longest-palindromic-substring","total":12,"failed":9},{"id":1143,"title":"最长公共子序列","slug":"longest-common-subsequence","total":2,"failed":0},{"id":72,"title":"编辑距离","slug":"edit-distance","total":3,"failed":0},{"id":136,"title":"只出现一次的数字","slug":"single-number","total":6,"failed":0},{"id":169,"title":"多数元素","slug":"majority-element","total":4,"failed":0},{"id":75,"title":"颜色分类","slug":"sort-colors","total":9,"failed":5},{"id":31,"title":"下一个排列","slug":"next-permutation","total":4,"failed":2},{"id":287,"title":"寻找重复数","slug":"find-the-duplicate-number","total":1,"failed":0}];
  const TOP_FAIL_DETAILS = [{"pid":560,"sid":"657934853"},{"pid":560,"sid":"623352128"},{"pid":437,"sid":"658591333"},{"pid":437,"sid":"561904143"},{"pid":5,"sid":"564266438"},{"pid":5,"sid":"525570487"},{"pid":76,"sid":"623983745"},{"pid":76,"sid":"525787890"},{"pid":4,"sid":"563558082"},{"pid":4,"sid":"563557210"},{"pid":41,"sid":"631747805"},{"pid":41,"sid":"542852074"},{"pid":234,"sid":"640457667"},{"pid":234,"sid":"563826531"},{"pid":994,"sid":"659435143"},{"pid":994,"sid":"659434848"},{"pid":45,"sid":"628455203"},{"pid":45,"sid":"628455056"},{"pid":152,"sid":"563348054"},{"pid":152,"sid":"520233290"},{"pid":75,"sid":"687182558"},{"pid":75,"sid":"563483970"},{"pid":3,"sid":"664393958"},{"pid":98,"sid":"643811405"},{"pid":124,"sid":"658969503"},{"pid":207,"sid":"623999758"},{"pid":131,"sid":"561398552"},{"pid":74,"sid":"561410212"},{"pid":198,"sid":"605837777"},{"pid":300,"sid":"552822657"},{"pid":141,"sid":"640860411"},{"pid":2,"sid":"552250642"},{"pid":35,"sid":"687386989"},{"pid":20,"sid":"561821723"},{"pid":55,"sid":"562759083"},{"pid":416,"sid":"520284484"},{"pid":42,"sid":"524764699"},{"pid":438,"sid":"623266128"},{"pid":239,"sid":"623839455"},{"pid":53,"sid":"606700409"},{"pid":189,"sid":"624193309"},{"pid":160,"sid":"380536584"},{"pid":146,"sid":"555968726"},{"pid":94,"sid":"641996433"},{"pid":104,"sid":"384762105"},{"pid":105,"sid":"648796342"},{"pid":79,"sid":"560979339"},{"pid":33,"sid":"543195160"},{"pid":215,"sid":"624215519"},{"pid":70,"sid":"562925726"},{"pid":139,"sid":"563199710"},{"pid":32,"sid":"563457854"},{"pid":64,"sid":"522784785"},{"pid":31,"sid":"564379562"},{"pid":54,"sid":"542872902"}];
  const csrf = (document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/) || [])[1] || '';
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  async function fetchJson(url, opts = {}, attempt = 0) {
    const res = await fetch(url, { credentials: 'include', ...opts });
    if ((res.status === 429 || res.status >= 500) && attempt < 6) {
      const wait = 3000 * Math.pow(1.8, attempt) + Math.random() * 800;
      console.warn(`限流/抖动 (HTTP ${res.status})，等待 ${(wait/1000).toFixed(1)}s 后重试...`);
      await sleep(wait);
      return fetchJson(url, opts, attempt + 1);
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  console.log(`🚀 第一阶段：通过 REST 接口批量拉取剩余 ${MISSING.length} 题的全部 AC 与失败源码...`);
  const byProblem = {};
  let totalRows = 0;
  let withCode = 0;

  for (let i = 0; i < MISSING.length; i++) {
    const p = MISSING[i];
    const rows = [];
    let offset = 0;
    let hasNext = true;
    let pages = 0;
    try {
      while (hasNext && pages < 4) {
        const data = await fetchJson(`https://leetcode.cn/api/submissions/${p.slug}/?offset=${offset}&limit=20`);
        const list = data?.submissions_dump || data?.submissions || [];
        if (i === 0 && pages === 0) {
          console.log('首题 REST 返回字段:', Object.keys(data || {}), '首条字段:', list[0] ? Object.keys(list[0]) : '(empty)');
        }
        rows.push(...list);
        hasNext = Boolean((data?.has_next ?? data?.hasNext) && list.length === 20);
        offset += 20;
        pages++;
        if (hasNext) await sleep(260);
      }
    } catch (err) {
      console.warn(`  [!${p.id} ${p.title}] REST 获取失败:`, err.message);
    }
    byProblem[p.id] = rows.map((r) => ({
      id: String(r.id),
      status: r.status_display,
      lang: r.lang,
      langName: r.lang_name || r.lang,
      runtime: r.runtime,
      memory: r.memory,
      timestamp: r.timestamp,
      code: r.code || null,
      url: r.url || null,
    }));
    totalRows += rows.length;
    withCode += rows.filter((r) => r.code).length;
    if ((i + 1) % 10 === 0 || i === MISSING.length - 1) {
      console.log(`[源码 ${i + 1}/${MISSING.length}] #${p.id} ${p.title} — 累计 ${withCode}/${totalRows} 条含源码`);
    }
    await sleep(240);
  }

  console.log(`✅ 第一阶段完成！拿到 ${withCode} 条完整源码。开始第二阶段：补充高频踩坑题的失败用例详情（最多 ${TOP_FAIL_DETAILS.length} 条）...`);
  const Q_DETAIL = `
    query submissionDetail($submissionId: ID!) {
      submissionDetail(submissionId: $submissionId) {
        id
        code
        statusDisplay
        passedTestCaseCnt
        totalTestCaseCnt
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

  const failDetails = {};
  let fetchedDetails = 0;
  let consecutiveNull = 0;
  for (let i = 0; i < TOP_FAIL_DETAILS.length; i++) {
    const { pid, sid } = TOP_FAIL_DETAILS[i];
    try {
      const json = await fetchJson('https://leetcode.cn/graphql/', {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...(csrf ? { 'x-csrftoken': csrf } : {}) },
        body: JSON.stringify({ query: Q_DETAIL, variables: { submissionId: sid } }),
      });
      const det = json?.data?.submissionDetail;
      if (det) {
        failDetails[sid] = det;
        fetchedDetails++;
        consecutiveNull = 0;
      } else {
        consecutiveNull++;
        if (consecutiveNull >= 3) {
          console.warn('submissionDetail 触发窗口配额，保留已拿到的全部源码与失败详情，直接导出！');
          break;
        }
      }
    } catch (err) {
      console.warn(`  [!详情 ${pid}/${sid}]`, err.message);
      consecutiveNull++;
      if (consecutiveNull >= 3) break;
    }
    if ((i + 1) % 15 === 0) console.log(`[失败样例 ${i + 1}/${TOP_FAIL_DETAILS.length}] 已拿 ${fetchedDetails} 条`);
    await sleep(320);
  }

  const patch = {
    source: 'leetcode.cn-codes-patch',
    exportedAt: new Date().toISOString(),
    summary: { missingProblems: MISSING.length, totalRows, withCode, fetchedDetails },
    byProblem,
    failDetails,
  };
  window.__HOT100_PATCH__ = patch;
  window.downloadHot100Patch = () => {
    const blob = new Blob([JSON.stringify(patch, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'leetcode-hot100-codes-patch.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  window.downloadHot100Patch();
  console.log(`🎉 补丁导出完成！${withCode} 条源码 + ${fetchedDetails} 条高频失败用例详情已下载为 leetcode-hot100-codes-patch.json（如未弹出下载可输入 downloadHot100Patch()）。`);
})();
