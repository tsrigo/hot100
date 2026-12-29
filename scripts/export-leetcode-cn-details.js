// AlgoStep · 温和补齐剩余 204 条提交详情（93 条最新 AC + 111 条核心踩坑记录）
// 只走已验证可用的 GraphQL submissionDetail，1.15s/次温和限速 + 断点续传 + 自动退避重试。
// 随时可输入 downloadHot100Details() 导出当前已抓到的全部数据。
(async () => {
  if (!location.hostname.endsWith('leetcode.cn')) {
    console.error('请在已登录的 https://leetcode.cn/ 页面控制台运行本脚本！');
    return;
  }

  const QUEUE = [{"pid":3,"title":"无重复字符的最长子串","sid":"664394382","kind":"AC","status":"Accepted"},{"pid":438,"title":"找到字符串中所有字母异位词","sid":"623343851","kind":"AC","status":"Accepted"},{"pid":560,"title":"和为 K 的子数组","sid":"720784238","kind":"AC","status":"Accepted"},{"pid":239,"title":"滑动窗口最大值","sid":"623839564","kind":"AC","status":"Accepted"},{"pid":76,"title":"最小覆盖子串","sid":"720781520","kind":"AC","status":"Accepted"},{"pid":53,"title":"最大子数组和","sid":"623991367","kind":"AC","status":"Accepted"},{"pid":56,"title":"合并区间","sid":"623993641","kind":"AC","status":"Accepted"},{"pid":189,"title":"轮转数组","sid":"624193484","kind":"AC","status":"Accepted"},{"pid":238,"title":"除了自身以外数组的乘积","sid":"631739500","kind":"AC","status":"Accepted"},{"pid":41,"title":"缺失的第一个正数","sid":"631750455","kind":"AC","status":"Accepted"},{"pid":73,"title":"矩阵置零","sid":"632400214","kind":"AC","status":"Accepted"},{"pid":54,"title":"螺旋矩阵","sid":"632402246","kind":"AC","status":"Accepted"},{"pid":48,"title":"旋转图像","sid":"634399173","kind":"AC","status":"Accepted"},{"pid":240,"title":"搜索二维矩阵 II","sid":"579342081","kind":"AC","status":"Accepted"},{"pid":160,"title":"相交链表","sid":"640432236","kind":"AC","status":"Accepted"},{"pid":206,"title":"反转链表","sid":"664597459","kind":"AC","status":"Accepted"},{"pid":234,"title":"回文链表","sid":"760518140","kind":"AC","status":"Accepted"},{"pid":141,"title":"环形链表","sid":"640860576","kind":"AC","status":"Accepted"},{"pid":142,"title":"环形链表 II","sid":"640868419","kind":"AC","status":"Accepted"},{"pid":21,"title":"合并两个有序链表","sid":"565080544","kind":"AC","status":"Accepted"},{"pid":2,"title":"两数相加","sid":"641119583","kind":"AC","status":"Accepted"},{"pid":19,"title":"删除链表的倒数第 N 个结点","sid":"641554722","kind":"AC","status":"Accepted"},{"pid":24,"title":"两两交换链表中的节点","sid":"641556134","kind":"AC","status":"Accepted"},{"pid":25,"title":"K 个一组翻转链表","sid":"641723923","kind":"AC","status":"Accepted"},{"pid":138,"title":"随机链表的复制","sid":"564671620","kind":"AC","status":"Accepted"},{"pid":148,"title":"排序链表","sid":"641951099","kind":"AC","status":"Accepted"},{"pid":23,"title":"合并 K 个升序链表","sid":"641996141","kind":"AC","status":"Accepted"},{"pid":146,"title":"LRU 缓存","sid":"565173116","kind":"AC","status":"Accepted"},{"pid":94,"title":"二叉树的中序遍历","sid":"641998588","kind":"AC","status":"Accepted"},{"pid":104,"title":"二叉树的最大深度","sid":"642487211","kind":"AC","status":"Accepted"},{"pid":226,"title":"翻转二叉树","sid":"642488469","kind":"AC","status":"Accepted"},{"pid":101,"title":"对称二叉树","sid":"642490765","kind":"AC","status":"Accepted"},{"pid":543,"title":"二叉树的直径","sid":"642495079","kind":"AC","status":"Accepted"},{"pid":102,"title":"二叉树的层序遍历","sid":"642001724","kind":"AC","status":"Accepted"},{"pid":108,"title":"将有序数组转换为二叉搜索树","sid":"643796060","kind":"AC","status":"Accepted"},{"pid":98,"title":"验证二叉搜索树","sid":"643812127","kind":"AC","status":"Accepted"},{"pid":230,"title":"二叉搜索树中第 K 小的元素","sid":"646206477","kind":"AC","status":"Accepted"},{"pid":199,"title":"二叉树的右视图","sid":"646456391","kind":"AC","status":"Accepted"},{"pid":114,"title":"二叉树展开为链表","sid":"646970449","kind":"AC","status":"Accepted"},{"pid":105,"title":"从前序与中序遍历序列构造二叉树","sid":"648796969","kind":"AC","status":"Accepted"},{"pid":437,"title":"路径总和 III","sid":"658592669","kind":"AC","status":"Accepted"},{"pid":236,"title":"二叉树的最近公共祖先","sid":"658614199","kind":"AC","status":"Accepted"},{"pid":124,"title":"二叉树中的最大路径和","sid":"658969728","kind":"AC","status":"Accepted"},{"pid":200,"title":"岛屿数量","sid":"658971434","kind":"AC","status":"Accepted"},{"pid":994,"title":"腐烂的橘子","sid":"659436015","kind":"AC","status":"Accepted"},{"pid":207,"title":"课程表","sid":"624000929","kind":"AC","status":"Accepted"},{"pid":208,"title":"实现 Trie (前缀树)","sid":"663533850","kind":"AC","status":"Accepted"},{"pid":46,"title":"全排列","sid":"663855390","kind":"AC","status":"Accepted"},{"pid":78,"title":"子集","sid":"663900263","kind":"AC","status":"Accepted"},{"pid":17,"title":"电话号码的字母组合","sid":"665581666","kind":"AC","status":"Accepted"},{"pid":39,"title":"组合总和","sid":"560701750","kind":"AC","status":"Accepted"},{"pid":22,"title":"括号生成","sid":"568164743","kind":"AC","status":"Accepted"},{"pid":79,"title":"单词搜索","sid":"560979879","kind":"AC","status":"Accepted"},{"pid":131,"title":"分割回文串","sid":"561398654","kind":"AC","status":"Accepted"},{"pid":51,"title":"N 皇后","sid":"561301472","kind":"AC","status":"Accepted"},{"pid":35,"title":"搜索插入位置","sid":"561407151","kind":"AC","status":"Accepted"},{"pid":74,"title":"搜索二维矩阵","sid":"561411531","kind":"AC","status":"Accepted"},{"pid":34,"title":"在排序数组中查找元素的第一个和最后一个位置","sid":"542965641","kind":"AC","status":"Accepted"},{"pid":33,"title":"搜索旋转排序数组","sid":"543195826","kind":"AC","status":"Accepted"},{"pid":153,"title":"寻找旋转排序数组中的最小值","sid":"564476550","kind":"AC","status":"Accepted"},{"pid":4,"title":"寻找两个正序数组的中位数","sid":"563558170","kind":"AC","status":"Accepted"},{"pid":20,"title":"有效的括号","sid":"564414313","kind":"AC","status":"Accepted"},{"pid":155,"title":"最小栈","sid":"561846129","kind":"AC","status":"Accepted"},{"pid":394,"title":"字符串解码","sid":"564399071","kind":"AC","status":"Accepted"},{"pid":739,"title":"每日温度","sid":"564410735","kind":"AC","status":"Accepted"},{"pid":84,"title":"柱状图中最大的矩形","sid":"564406340","kind":"AC","status":"Accepted"},{"pid":215,"title":"数组中的第K个最大元素","sid":"624215722","kind":"AC","status":"Accepted"},{"pid":347,"title":"前 K 个高频元素","sid":"624213990","kind":"AC","status":"Accepted"},{"pid":295,"title":"数据流的中位数","sid":"562731613","kind":"AC","status":"Accepted"},{"pid":121,"title":"买卖股票的最佳时机","sid":"562756405","kind":"AC","status":"Accepted"},{"pid":55,"title":"跳跃游戏","sid":"562759512","kind":"AC","status":"Accepted"},{"pid":45,"title":"跳跃游戏 II","sid":"628458899","kind":"AC","status":"Accepted"},{"pid":763,"title":"划分字母区间","sid":"562842093","kind":"AC","status":"Accepted"},{"pid":70,"title":"爬楼梯","sid":"562926721","kind":"AC","status":"Accepted"},{"pid":118,"title":"杨辉三角","sid":"562934090","kind":"AC","status":"Accepted"},{"pid":198,"title":"打家劫舍","sid":"605841612","kind":"AC","status":"Accepted"},{"pid":279,"title":"完全平方数","sid":"565589248","kind":"AC","status":"Accepted"},{"pid":322,"title":"零钱兑换","sid":"565738022","kind":"AC","status":"Accepted"},{"pid":139,"title":"单词拆分","sid":"563201932","kind":"AC","status":"Accepted"},{"pid":300,"title":"最长递增子序列","sid":"563202250","kind":"AC","status":"Accepted"},{"pid":152,"title":"乘积最大子数组","sid":"563375828","kind":"AC","status":"Accepted"},{"pid":416,"title":"分割等和子集","sid":"520292197","kind":"AC","status":"Accepted"},{"pid":32,"title":"最长有效括号","sid":"563458322","kind":"AC","status":"Accepted"},{"pid":62,"title":"不同路径","sid":"563465142","kind":"AC","status":"Accepted"},{"pid":64,"title":"最小路径和","sid":"563467285","kind":"AC","status":"Accepted"},{"pid":5,"title":"最长回文子串","sid":"564276762","kind":"AC","status":"Accepted"},{"pid":1143,"title":"最长公共子序列","sid":"564293470","kind":"AC","status":"Accepted"},{"pid":72,"title":"编辑距离","sid":"564304744","kind":"AC","status":"Accepted"},{"pid":136,"title":"只出现一次的数字","sid":"687176744","kind":"AC","status":"Accepted"},{"pid":169,"title":"多数元素","sid":"687177635","kind":"AC","status":"Accepted"},{"pid":75,"title":"颜色分类","sid":"687183338","kind":"AC","status":"Accepted"},{"pid":31,"title":"下一个排列","sid":"564379753","kind":"AC","status":"Accepted"},{"pid":287,"title":"寻找重复数","sid":"564387207","kind":"AC","status":"Accepted"},{"pid":42,"title":"接雨水","sid":"524764699","kind":"FAIL","status":"Runtime Error"},{"pid":3,"title":"无重复字符的最长子串","sid":"664393958","kind":"FAIL","status":"Wrong Answer"},{"pid":3,"title":"无重复字符的最长子串","sid":"524835943","kind":"FAIL","status":"Compile Error"},{"pid":438,"title":"找到字符串中所有字母异位词","sid":"623266128","kind":"FAIL","status":"Wrong Answer"},{"pid":438,"title":"找到字符串中所有字母异位词","sid":"525048469","kind":"FAIL","status":"Runtime Error"},{"pid":560,"title":"和为 K 的子数组","sid":"657934853","kind":"FAIL","status":"Wrong Answer"},{"pid":560,"title":"和为 K 的子数组","sid":"623352128","kind":"FAIL","status":"Time Limit Exceeded"},{"pid":560,"title":"和为 K 的子数组","sid":"525277687","kind":"FAIL","status":"Runtime Error"},{"pid":239,"title":"滑动窗口最大值","sid":"623839455","kind":"FAIL","status":"Wrong Answer"},{"pid":239,"title":"滑动窗口最大值","sid":"623837916","kind":"FAIL","status":"Wrong Answer"},{"pid":76,"title":"最小覆盖子串","sid":"623983745","kind":"FAIL","status":"Wrong Answer"},{"pid":76,"title":"最小覆盖子串","sid":"525787890","kind":"FAIL","status":"Time Limit Exceeded"},{"pid":76,"title":"最小覆盖子串","sid":"525815328","kind":"FAIL","status":"Wrong Answer"},{"pid":53,"title":"最大子数组和","sid":"606700409","kind":"FAIL","status":"Wrong Answer"},{"pid":53,"title":"最大子数组和","sid":"525820593","kind":"FAIL","status":"Wrong Answer"},{"pid":189,"title":"轮转数组","sid":"624193309","kind":"FAIL","status":"Runtime Error"},{"pid":189,"title":"轮转数组","sid":"526459341","kind":"FAIL","status":"Compile Error"},{"pid":41,"title":"缺失的第一个正数","sid":"631747805","kind":"FAIL","status":"Wrong Answer"},{"pid":41,"title":"缺失的第一个正数","sid":"542852074","kind":"FAIL","status":"Time Limit Exceeded"},{"pid":54,"title":"螺旋矩阵","sid":"542872902","kind":"FAIL","status":"Runtime Error"},{"pid":160,"title":"相交链表","sid":"380536584","kind":"FAIL","status":"Runtime Error"},{"pid":160,"title":"相交链表","sid":"380536583","kind":"FAIL","status":"Time Limit Exceeded"},{"pid":206,"title":"反转链表","sid":"380536579","kind":"FAIL","status":"Wrong Answer"},{"pid":234,"title":"回文链表","sid":"640457667","kind":"FAIL","status":"Time Limit Exceeded"},{"pid":234,"title":"回文链表","sid":"563826531","kind":"FAIL","status":"Runtime Error"},{"pid":141,"title":"环形链表","sid":"640860411","kind":"FAIL","status":"Wrong Answer"},{"pid":141,"title":"环形链表","sid":"563994600","kind":"FAIL","status":"Runtime Error"},{"pid":142,"title":"环形链表 II","sid":"640867584","kind":"FAIL","status":"Runtime Error"},{"pid":21,"title":"合并两个有序链表","sid":"507787204","kind":"FAIL","status":"Wrong Answer"},{"pid":2,"title":"两数相加","sid":"552250642","kind":"FAIL","status":"Wrong Answer"},{"pid":2,"title":"两数相加","sid":"380536566","kind":"FAIL","status":"Wrong Answer"},{"pid":19,"title":"删除链表的倒数第 N 个结点","sid":"508218667","kind":"FAIL","status":"Wrong Answer"},{"pid":24,"title":"两两交换链表中的节点","sid":"380536562","kind":"FAIL","status":"Wrong Answer"},{"pid":25,"title":"K 个一组翻转链表","sid":"564575380","kind":"FAIL","status":"Time Limit Exceeded"},{"pid":146,"title":"LRU 缓存","sid":"555968726","kind":"FAIL","status":"Wrong Answer"},{"pid":146,"title":"LRU 缓存","sid":"555968181","kind":"FAIL","status":"Wrong Answer"},{"pid":94,"title":"二叉树的中序遍历","sid":"641996433","kind":"FAIL","status":"Runtime Error"},{"pid":94,"title":"二叉树的中序遍历","sid":"514505059","kind":"FAIL","status":"Runtime Error"},{"pid":104,"title":"二叉树的最大深度","sid":"384762105","kind":"FAIL","status":"Wrong Answer"},{"pid":104,"title":"二叉树的最大深度","sid":"384761986","kind":"FAIL","status":"Runtime Error"},{"pid":101,"title":"对称二叉树","sid":"556236696","kind":"FAIL","status":"Wrong Answer"},{"pid":543,"title":"二叉树的直径","sid":"642494932","kind":"FAIL","status":"Wrong Answer"},{"pid":102,"title":"二叉树的层序遍历","sid":"515031936","kind":"FAIL","status":"Runtime Error"},{"pid":98,"title":"验证二叉搜索树","sid":"643811405","kind":"FAIL","status":"Wrong Answer"},{"pid":98,"title":"验证二叉搜索树","sid":"643797739","kind":"FAIL","status":"Wrong Answer"},{"pid":230,"title":"二叉搜索树中第 K 小的元素","sid":"543381004","kind":"FAIL","status":"Wrong Answer"},{"pid":199,"title":"二叉树的右视图","sid":"556798270","kind":"FAIL","status":"Wrong Answer"},{"pid":105,"title":"从前序与中序遍历序列构造二叉树","sid":"648796342","kind":"FAIL","status":"Wrong Answer"},{"pid":105,"title":"从前序与中序遍历序列构造二叉树","sid":"648796185","kind":"FAIL","status":"Runtime Error"},{"pid":437,"title":"路径总和 III","sid":"658591333","kind":"FAIL","status":"Wrong Answer"},{"pid":437,"title":"路径总和 III","sid":"561904143","kind":"FAIL","status":"Runtime Error"},{"pid":437,"title":"路径总和 III","sid":"558266376","kind":"FAIL","status":"Wrong Answer"},{"pid":236,"title":"二叉树的最近公共祖先","sid":"384985193","kind":"FAIL","status":"Wrong Answer"},{"pid":124,"title":"二叉树中的最大路径和","sid":"658969503","kind":"FAIL","status":"Wrong Answer"},{"pid":124,"title":"二叉树中的最大路径和","sid":"658969445","kind":"FAIL","status":"Wrong Answer"},{"pid":994,"title":"腐烂的橘子","sid":"659435143","kind":"FAIL","status":"Runtime Error"},{"pid":994,"title":"腐烂的橘子","sid":"659434848","kind":"FAIL","status":"Wrong Answer"},{"pid":207,"title":"课程表","sid":"623999758","kind":"FAIL","status":"Wrong Answer"},{"pid":207,"title":"课程表","sid":"557952426","kind":"FAIL","status":"Wrong Answer"},{"pid":208,"title":"实现 Trie (前缀树)","sid":"663527715","kind":"FAIL","status":"Wrong Answer"},{"pid":78,"title":"子集","sid":"663891817","kind":"FAIL","status":"Wrong Answer"},{"pid":17,"title":"电话号码的字母组合","sid":"665581618","kind":"FAIL","status":"Wrong Answer"},{"pid":79,"title":"单词搜索","sid":"560979339","kind":"FAIL","status":"Time Limit Exceeded"},{"pid":79,"title":"单词搜索","sid":"560976907","kind":"FAIL","status":"Wrong Answer"},{"pid":131,"title":"分割回文串","sid":"561398552","kind":"FAIL","status":"Runtime Error"},{"pid":131,"title":"分割回文串","sid":"561398357","kind":"FAIL","status":"Wrong Answer"},{"pid":35,"title":"搜索插入位置","sid":"687386989","kind":"FAIL","status":"Wrong Answer"},{"pid":35,"title":"搜索插入位置","sid":"687386074","kind":"FAIL","status":"Wrong Answer"},{"pid":74,"title":"搜索二维矩阵","sid":"561410212","kind":"FAIL","status":"Runtime Error"},{"pid":74,"title":"搜索二维矩阵","sid":"542947657","kind":"FAIL","status":"Wrong Answer"},{"pid":33,"title":"搜索旋转排序数组","sid":"543195160","kind":"FAIL","status":"Wrong Answer"},{"pid":33,"title":"搜索旋转排序数组","sid":"543193986","kind":"FAIL","status":"Wrong Answer"},{"pid":153,"title":"寻找旋转排序数组中的最小值","sid":"561701681","kind":"FAIL","status":"Wrong Answer"},{"pid":4,"title":"寻找两个正序数组的中位数","sid":"563558082","kind":"FAIL","status":"Wrong Answer"},{"pid":4,"title":"寻找两个正序数组的中位数","sid":"563557210","kind":"FAIL","status":"Compile Error"},{"pid":4,"title":"寻找两个正序数组的中位数","sid":"561722876","kind":"FAIL","status":"Runtime Error"},{"pid":20,"title":"有效的括号","sid":"561821723","kind":"FAIL","status":"Runtime Error"},{"pid":20,"title":"有效的括号","sid":"507777536","kind":"FAIL","status":"Wrong Answer"},{"pid":155,"title":"最小栈","sid":"561833440","kind":"FAIL","status":"Wrong Answer"},{"pid":84,"title":"柱状图中最大的矩形","sid":"564406068","kind":"FAIL","status":"Wrong Answer"},{"pid":215,"title":"数组中的第K个最大元素","sid":"624215519","kind":"FAIL","status":"Wrong Answer"},{"pid":215,"title":"数组中的第K个最大元素","sid":"624215432","kind":"FAIL","status":"Wrong Answer"},{"pid":55,"title":"跳跃游戏","sid":"562759083","kind":"FAIL","status":"Wrong Answer"},{"pid":55,"title":"跳跃游戏","sid":"562758954","kind":"FAIL","status":"Wrong Answer"},{"pid":45,"title":"跳跃游戏 II","sid":"628455203","kind":"FAIL","status":"Wrong Answer"},{"pid":45,"title":"跳跃游戏 II","sid":"628455056","kind":"FAIL","status":"Wrong Answer"},{"pid":70,"title":"爬楼梯","sid":"562925726","kind":"FAIL","status":"Runtime Error"},{"pid":70,"title":"爬楼梯","sid":"511170701","kind":"FAIL","status":"Time Limit Exceeded"},{"pid":198,"title":"打家劫舍","sid":"605837777","kind":"FAIL","status":"Wrong Answer"},{"pid":198,"title":"打家劫舍","sid":"605837298","kind":"FAIL","status":"Runtime Error"},{"pid":279,"title":"完全平方数","sid":"511235071","kind":"FAIL","status":"Time Limit Exceeded"},{"pid":322,"title":"零钱兑换","sid":"513056329","kind":"FAIL","status":"Runtime Error"},{"pid":139,"title":"单词拆分","sid":"563199710","kind":"FAIL","status":"Wrong Answer"},{"pid":139,"title":"单词拆分","sid":"513177958","kind":"FAIL","status":"Wrong Answer"},{"pid":300,"title":"最长递增子序列","sid":"552822657","kind":"FAIL","status":"Wrong Answer"},{"pid":300,"title":"最长递增子序列","sid":"520188436","kind":"FAIL","status":"Time Limit Exceeded"},{"pid":152,"title":"乘积最大子数组","sid":"563348054","kind":"FAIL","status":"Wrong Answer"},{"pid":152,"title":"乘积最大子数组","sid":"520233290","kind":"FAIL","status":"Compile Error"},{"pid":416,"title":"分割等和子集","sid":"520284484","kind":"FAIL","status":"Runtime Error"},{"pid":416,"title":"分割等和子集","sid":"520282769","kind":"FAIL","status":"Wrong Answer"},{"pid":32,"title":"最长有效括号","sid":"563457854","kind":"FAIL","status":"Wrong Answer"},{"pid":32,"title":"最长有效括号","sid":"520669991","kind":"FAIL","status":"Wrong Answer"},{"pid":64,"title":"最小路径和","sid":"522784785","kind":"FAIL","status":"Runtime Error"},{"pid":64,"title":"最小路径和","sid":"522784662","kind":"FAIL","status":"Runtime Error"},{"pid":5,"title":"最长回文子串","sid":"564266438","kind":"FAIL","status":"Runtime Error"},{"pid":5,"title":"最长回文子串","sid":"525570487","kind":"FAIL","status":"Wrong Answer"},{"pid":5,"title":"最长回文子串","sid":"519867890","kind":"FAIL","status":"Compile Error"},{"pid":75,"title":"颜色分类","sid":"687182558","kind":"FAIL","status":"Runtime Error"},{"pid":75,"title":"颜色分类","sid":"563483970","kind":"FAIL","status":"Wrong Answer"},{"pid":31,"title":"下一个排列","sid":"564379562","kind":"FAIL","status":"Wrong Answer"},{"pid":31,"title":"下一个排列","sid":"564377898","kind":"FAIL","status":"Wrong Answer"}];
  const STORE_KEY = 'algostep_hot100_details_v1';
  const csrf = (document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/) || [])[1] || '';
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); } catch {}
  const saveLocal = () => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(saved)); } catch {}
  };

  window.downloadHot100Details = () => {
    const payload = {
      source: 'leetcode.cn-details-patch',
      exportedAt: new Date().toISOString(),
      totalRequested: QUEUE.length,
      totalFetched: Object.keys(saved).length,
      details: saved,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'leetcode-hot100-details.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    console.log(`💾 已导出 ${Object.keys(saved).length}/${QUEUE.length} 条详情到 leetcode-hot100-details.json`);
  };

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

  async function fetchOne(sid, attempt = 0) {
    const res = await fetch('https://leetcode.cn/graphql/', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'content-type': 'application/json',
        ...(csrf ? { 'x-csrftoken': csrf } : {}),
      },
      body: JSON.stringify({ query: Q_DETAIL, variables: { submissionId: String(sid) } }),
    });
    if (res.status === 429 || res.status >= 500) {
      if (attempt >= 5) throw new Error(`HTTP ${res.status} 重试耗尽`);
      const wait = [25, 45, 65, 90, 120][attempt] * 1000;
      console.warn(`⏳ HTTP ${res.status} 限流，暂停 ${wait/1000}s 后继续（已保存 ${Object.keys(saved).length} 条）...`);
      await sleep(wait);
      return fetchOne(sid, attempt + 1);
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const det = json?.data?.submissionDetail;
    if (det && det.code) return det;
    // 如果返回 null（静默窗口限流），自动等待窗口恢复后重试
    if (attempt < 4) {
      const errMsg = json?.errors ? json.errors.map(e => e.message).join('; ') : '返回 null（窗口限流）';
      const wait = [30, 60, 90, 120][attempt] * 1000;
      console.warn(`⏳ submissionId=${sid} ${errMsg}，等待 ${wait/1000}s 后重试第 ${attempt+1} 次（已保存 ${Object.keys(saved).length} 条）...`);
      await sleep(wait);
      return fetchOne(sid, attempt + 1);
    }
    throw new Error(json?.errors ? json.errors.map(e => e.message).join('; ') : '多次重试仍返回 null');
  }

  const remaining = QUEUE.filter((item) => !saved[item.sid]);
  console.log(`🚀 开始抓取提交详情：共 ${QUEUE.length} 条（先抓全部 ${93} 题 AC，再抓 ${111} 条核心踩坑），已完成 ${QUEUE.length - remaining.length} 条，待抓 ${remaining.length} 条（约 ${(remaining.length * 1.15 / 60).toFixed(1)} 分钟）...`);

  let failed = 0;
  for (let i = 0; i < remaining.length; i++) {
    const item = remaining[i];
    try {
      const det = await fetchOne(item.sid);
      saved[item.sid] = det;
      if ((i + 1) % 5 === 0 || i === remaining.length - 1) saveLocal();
      if ((i + 1) % 10 === 0 || i === remaining.length - 1) {
        const done = Object.keys(saved).length;
        console.log(`[${done}/${QUEUE.length}] #${item.pid} ${item.title} (${item.kind}/${item.status}) ✅`);
      }
    } catch (err) {
      failed++;
      console.error(`❌ #${item.pid} ${item.title} (${item.sid}) 失败:`, err.message);
      if (failed >= 5) {
        console.error('连续失败较多，先自动导出已拿到的结果！可稍后重新粘贴脚本断点续传。');
        saveLocal();
        window.downloadHot100Details();
        return;
      }
    }
    await sleep(1150);
  }

  saveLocal();
  window.downloadHot100Details();
  console.log('🎉 全部提交详情导出完成！文件名：leetcode-hot100-details.json');
})();
