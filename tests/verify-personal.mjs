// Standalone validator for lessons/pXX.mjs (personal forensics + 5-act filmScript).
// Usage: node tests/verify-personal.mjs lessons/p01.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve, basename } from 'node:path'
import { pathToFileURL } from 'node:url'
import catalog from '../lessons/catalog.mjs'

const fileArg = process.argv[2]
if (!fileArg) {
  console.error('Usage: node tests/verify-personal.mjs lessons/p01.mjs')
  process.exit(1)
}
const fullPath = resolve(fileArg)
const match = basename(fullPath).match(/^p(\d\d)\.mjs$/)
assert.ok(match, 'Filename must be pXX.mjs, got ' + basename(fullPath))
const batchNum = Number(match[1])
const expectedCatalog = catalog.slice((batchNum - 1) * 10, batchNum * 10)
const rawBatch = JSON.parse(readFileSync(resolve(`.work/batches/b${match[1]}.json`), 'utf8'))
const recById = new Map(rawBatch.map(x => [x.base.id, x.record]))

const mod = await import(pathToFileURL(fullPath).href)
const items = mod.default
assert.ok(Array.isArray(items), 'default export must be an array')
assert.equal(items.length, expectedCatalog.length, `Expected ${expectedCatalog.length} items, got ${items.length}`)
assert.deepEqual(items.map(x => x.id), expectedCatalog.map(x => x.id), 'IDs must match batch order exactly')

let totalAcSaved = 0, totalMistakes = 0

for (const item of items) {
  const rec = recById.get(item.id)
  const tag = `#${item.id}`
  assert.ok(item.pitfall?.trim() && item.pitfall.length >= 35, `${tag} pitfall 缺失或过短`)
  assert.ok(item.videoOutro?.trim() && item.videoOutro.length >= 40 && item.videoOutro.length <= 135, `${tag} videoOutro 长度需 40..135，实为 ${item.videoOutro?.length}`)
  const p = item.personal
  assert.ok(p?.stats, `${tag} 缺失 personal.stats`)
  assert.equal(p.stats.total, rec.totalSubmissions, `${tag} stats.total 不符`)
  assert.equal(p.stats.accepted, rec.acceptedCount, `${tag} stats.accepted 不符`)
  assert.equal(p.stats.failed, rec.failedCount, `${tag} stats.failed 不符`)
  assert.ok(p.intuitionCue?.trim() && p.intuitionCue.length >= 12, `${tag} personal.intuitionCue 缺失`)

  const realAcCodes = new Set(rec.submissions.filter(s => (s.status === 'Accepted' || s.status === 'AC') && s.code).map(s => s.code.trim()))
  if (realAcCodes.size > 0) {
    assert.ok(p.acSolutions?.length >= 1, `${tag} 真实数据有 AC 源码但 acSolutions 为空`)
    for (const ac of p.acSolutions) {
      assert.ok(ac.code?.trim(), `${tag} ac.code 为空`)
      assert.ok(realAcCodes.has(ac.code.trim()), `${tag} ac.code 与真实提交源码不完全一致（严禁改写用户原代码！）`)
      assert.ok(ac.lang && ac.langName && ac.approach?.trim(), `${tag} acSolution 缺元数据`)
      totalAcSaved++
    }
  } else {
    assert.ok(Array.isArray(p.acSolutions) && p.acSolutions.length === 0, `${tag} 无抓取到 AC 源码时 acSolutions 应为空数组`)
  }

  assert.ok(p.comparison?.myStyle?.trim() && p.comparison?.optimalDiff?.trim() && p.comparison?.recommendation?.trim(), `${tag} comparison 不完整`)

  if (rec.failedCount > 0) {
    assert.ok(p.mistakes?.length >= 1, `${tag} 有失败记录但 mistakes 为空`)
    for (const m of p.mistakes) {
      assert.ok(!m.onceAc, `${tag} 有失败记录不能标 onceAc`)
      assert.ok(m.status && m.whatWentWrong?.trim() && m.howFixed?.trim(), `${tag} mistake 字段不完整`)
      totalMistakes++
    }
  } else if (rec.acceptedCount > 0) {
    assert.ok(p.mistakes?.length === 1 && p.mistakes[0].onceAc === true, `${tag} 一次通过题需恰有 1 条 onceAc:true`)
    assert.ok(p.mistakes[0].whatWentWrong?.trim() && p.mistakes[0].howFixed?.trim(), `${tag} onceAc 字段不完整`)
  }

  // Validate Z-Flow v2 5-Act filmScript
  const fs = item.filmScript
  assert.ok(fs && fs.act1 && fs.act2 && fs.act3Intro && fs.act4 && fs.act5, `${tag} filmScript Z-Flow v2 5 幕结构不完整`)
  assert.ok(fs.act1.badge && fs.act1.visual?.type && fs.act1.brute?.title && fs.act1.brute?.cost && fs.act1.narration?.length >= 2, `${tag} filmScript.act1 不完整`)
  assert.ok(fs.act2.heading && fs.act2.visual?.type && fs.act2.ruleBanner?.text && fs.act2.narration?.length >= 2, `${tag} filmScript.act2 不完整`)
  assert.ok(fs.act4.heading && fs.act4.visual?.type === 'bug-diff' && fs.act4.visual?.wrong?.lines?.length >= 1 && fs.act4.visual?.right?.lines?.length >= 1 && fs.act4.narration?.length >= 2, `${tag} filmScript.act4 不完整`)
  assert.ok((fs.act5.badge || fs.act5.acBadge) && fs.act5.formula && fs.act5.verdict && fs.act5.narration?.length >= 1, `${tag} filmScript.act5 不完整`)
  for (const seg of [...fs.act1.narration, ...fs.act2.narration, fs.act3Intro, ...fs.act4.narration, ...fs.act5.narration]) {
    assert.ok(typeof seg === 'string' && seg.trim().length >= 8 && seg.trim().length <= 82, `${tag} 旁白单句长度需 8..82 字，实为 ${seg?.length}: ${seg}`)
  }
}

console.log(`✓ Personal + FilmScript p${match[1]} 通过校验：${items.length} 题，原汁原味 AC 源码 ${totalAcSaved} 份，踩坑复盘 ${totalMistakes} 条`)
