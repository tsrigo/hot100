import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { lessons } from './data.mjs'

const src = process.argv[2] || '.work/leetcode-hot100-submissions.json'
const patchPath = process.argv[3] || (existsSync('.work/leetcode-hot100-details.json') ? '.work/leetcode-hot100-details.json' : (existsSync('.work/leetcode-hot100-codes-patch.json') ? '.work/leetcode-hot100-codes-patch.json' : null))
if (!existsSync(src)) {
  console.error('找不到提交导出文件:', src)
  process.exit(1)
}

const raw = JSON.parse(readFileSync(src, 'utf8'))
const patch = patchPath && existsSync(patchPath) ? JSON.parse(readFileSync(patchPath, 'utf8')) : null
const byId = new Map((raw.problems || []).map(p => [Number(p.id), p]))

// Merge GraphQL submissionDetails (from leetcode-hot100-details.json) or REST patch if present
if (patch) {
  const directDetails = patch.details || patch.failDetails || {}
  for (const p of raw.problems || []) {
    for (const s of p.submissions || []) {
      const sid = String(s.id)
      const det = directDetails[sid]
      if (det && (!s.detail || !s.detail.code)) {
        s.detail = det
      }
    }
  }
  const restByPid = patch.byProblem || {}
  const failDetails = patch.failDetails || {}
  for (const [pidStr, rows] of Object.entries(restByPid)) {
    const p = byId.get(Number(pidStr))
    if (!p) continue
    const restBySid = new Map(rows.map(r => [String(r.id), r]))
    for (const s of p.submissions || []) {
      const sid = String(s.id)
      const r = restBySid.get(sid)
      const fd = failDetails[sid]
      if (!s.detail && (r?.code || fd)) {
        s.detail = {
          id: sid,
          code: fd?.code || r?.code || null,
          timestamp: s.timestamp,
          statusDisplay: fd?.statusDisplay || r?.status || s.statusDisplay,
          runtime: r?.runtime || s.runtime,
          memory: r?.memory || s.memory,
          lang: r?.lang || s.lang,
          langVerboseName: r?.langName || s.lang,
          passedTestCaseCnt: fd?.passedTestCaseCnt ?? null,
          totalTestCaseCnt: fd?.totalTestCaseCnt ?? null,
          outputDetail: fd?.outputDetail || null,
        }
      }
    }
  }
}

mkdirSync('.work/batches', { recursive: true })

let covered = 0, totalSubs = 0, totalAc = 0, totalFail = 0, probsWithAcCode = 0, subsWithCode = 0, subsWithOutputDetail = 0
const langs = new Map()
const hardest = []

for (const q of lessons) {
  const rec = byId.get(q.id) || { totalSubmissions: 0, acceptedCount: 0, failedCount: 0, submissions: [] }
  if (rec.totalSubmissions > 0) covered++
  totalSubs += rec.totalSubmissions || 0
  totalAc += rec.acceptedCount || 0
  totalFail += rec.failedCount || 0
  let hasAcCode = false
  for (const s of rec.submissions || []) {
    const l = s.detail?.langVerboseName || s.lang || 'unknown'
    langs.set(l, (langs.get(l) || 0) + 1)
    if (s.detail?.code) {
      subsWithCode++
      if (s.statusDisplay === 'Accepted' || s.status === 'AC') hasAcCode = true
    }
    if (s.detail?.outputDetail && Object.values(s.detail.outputDetail).some(Boolean)) subsWithOutputDetail++
  }
  if (hasAcCode) probsWithAcCode++
  if ((rec.failedCount || 0) > 0) {
    hardest.push({ id: q.id, title: q.title, ac: rec.acceptedCount, fail: rec.failedCount, total: rec.totalSubmissions })
  }
}

hardest.sort((a, b) => b.fail - a.fail)

for (let b = 0; b < 10; b++) {
  const slice = lessons.slice(b * 10, b * 10 + 10).map(q => {
    const rec = byId.get(q.id) || { totalSubmissions: 0, acceptedCount: 0, failedCount: 0, submissions: [] }
    const subs = (rec.submissions || []).map(s => {
      const d = s.detail
      const od = d?.outputDetail
      return {
        id: s.id,
        status: s.statusDisplay || s.status,
        lang: d?.lang || s.lang,
        langName: d?.langVerboseName || s.lang,
        runtime: d?.runtime || s.runtime,
        memory: d?.memory || s.memory,
        date: s.timestamp ? new Date(Number(s.timestamp) * 1000).toISOString().slice(0, 10) : '',
        timestamp: Number(s.timestamp || 0),
        passed: d?.passedTestCaseCnt != null && d?.totalTestCaseCnt != null ? `${d.passedTestCaseCnt} / ${d.totalTestCaseCnt}` : null,
        runtimePercentile: d?.runtimePercentile != null ? Number(d.runtimePercentile) : null,
        memoryPercentile: d?.memoryPercentile != null ? Number(d.memoryPercentile) : null,
        code: d?.code || null,
        comment: d?.submissionComment?.comment || s.submissionComment?.comment || null,
        outputDetail: od ? {
          lastTestcase: od.lastTestcase ? String(od.lastTestcase).slice(0, 500) : null,
          input: od.input ? String(od.input).slice(0, 500) : null,
          codeOutput: od.codeOutput ? String(od.codeOutput).slice(0, 400) : null,
          expectedOutput: od.expectedOutput ? String(od.expectedOutput).slice(0, 400) : null,
          compileError: od.compileError ? String(od.compileError).slice(0, 500) : null,
          runtimeError: od.runtimeError ? String(od.runtimeError).slice(0, 500) : null,
        } : null,
      }
    })
    return {
      base: q,
      record: {
        totalSubmissions: rec.totalSubmissions || 0,
        acceptedCount: rec.acceptedCount || 0,
        failedCount: rec.failedCount || 0,
        submissions: subs,
      }
    }
  })
  const tag = String(b + 1).padStart(2, '0')
  writeFileSync(`.work/batches/b${tag}.json`, JSON.stringify(slice, null, 2))
}

console.log(`导出用户: ${raw.username || '(unknown)'} | 覆盖题目: ${covered}/100 | 含 AC 源码题目: ${probsWithAcCode}/100`)
console.log(`总提交: ${totalSubs} (含源码 ${subsWithCode}, 含失败详情 ${subsWithOutputDetail}) | 通过: ${totalAc} | 未通过: ${totalFail}`)
console.log(`语言分布:`, Object.fromEntries([...langs.entries()].sort((a, b) => b[1] - a[1])))
console.log(`踩坑最多 Top 15:`, hardest.slice(0, 15).map(x => `#${x.id} ${x.title}(${x.fail}败/${x.ac}AC)`).join(', '))
console.log('已生成 10 份批次输入: .work/batches/b01.json .. b10.json')
