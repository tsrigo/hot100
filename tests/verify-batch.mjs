// Standalone validator for a single lessons/bXX.mjs batch (safe to run concurrently across 10 subagents).
// Usage: node tests/verify-batch.mjs lessons/b01.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { resolve, basename } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createCanvas } from '@napi-rs/canvas'
import catalog from '../lessons/catalog.mjs'
import { board } from '../src/diagram.mjs'
import { filmmaker } from '../scripts/draw-film.mjs'
import { fps, scenes } from '../scripts/speech.mjs'

const fileArg = process.argv[2]
const algoOnly = process.argv.includes('--algo-only')
if (!fileArg) {
  console.error('Usage: node tests/verify-batch.mjs lessons/b01.mjs [--algo-only]')
  process.exit(1)
}
const fullPath = resolve(fileArg)
const match = basename(fullPath).match(/^b(\d\d)\.mjs$/)
assert.ok(match, 'Batch filename must be bXX.mjs, got ' + basename(fullPath))
const batchNum = Number(match[1])
const expectedCatalog = catalog.slice((batchNum - 1) * 10, batchNum * 10)
const catalogIds = new Set(catalog.map(c => c.id))
const catalogById = new Map(catalog.map(c => [c.id, c]))

const rawBatch = JSON.parse(readFileSync(resolve(`.work/batches/b${match[1]}.json`), 'utf8'))
const recById = new Map(rawBatch.map(x => [x.base.id, x.record]))

const mod = await import(pathToFileURL(fullPath).href)
const items = mod.default
assert.ok(Array.isArray(items), 'default export must be an array')
assert.equal(items.length, expectedCatalog.length, `Expected ${expectedCatalog.length} items, got ${items.length}`)
assert.deepEqual(items.map(x => x.id), expectedCatalog.map(x => x.id), 'IDs must match batch order exactly')

const merged = items.map(x => ({ ...catalogById.get(x.id), ...x }))
const noSpaces = s => s.replace(/\s+/g, '')

function overlaps(a, b) {
  return Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
    Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1
}

function observe(canvas) {
  const ctx = canvas.getContext('2d')
  const { fillText, roundRect } = ctx
  const labels = []
  let where, measureOnly

  function check(box) {
    const { left, top, right, bottom, name } = box
    if (!(left >= 0 && top >= 0 && right <= canvas.width && bottom <= canvas.height &&
      left <= right && top <= bottom)) assert.fail(where + ' 越界或尺寸异常 ' + JSON.stringify(box))
    for (const prev of labels) {
      if (overlaps(box, prev)) assert.fail(where + ' 遮挡 ' + prev.name + ' / ' + name)
    }
  }

  ctx.fillText = function (name, x, y, max = Infinity) {
    const { a, d, e, f } = ctx.getTransform()
    const size = Number(ctx.font.match(/([.\d]+)px/)[1])
    const natural = ctx.measureText(name).width
    const width = Math.min(max, natural) * a
    const offset = ctx.textAlign === 'right' ? width : ctx.textAlign === 'center' ? width / 2 : 0
    const left = x * a + e - offset, mid = y * d + f, dy = size * d * .46
    if (size < 12 || max < natural * .85) assert.fail(where + ' 字号太小或文字被压扁 ' + name)
    const box = { name, left, right: left + width, top: mid - dy, bottom: mid + dy, mid, size, bold: parseInt(ctx.font, 10) >= 600 }
    check(box)
    labels.push(box)
    if (!measureOnly) fillText.apply(ctx, arguments)
  }
  ctx.roundRect = function (x, y, w, h) {
    const { a, d, e, f } = ctx.getTransform()
    check({ name: '矩形', left: x * a + e, top: y * d + f, right: (x + w) * a + e, bottom: (y + h) * d + f })
    if (!measureOnly) return roundRect.apply(ctx, arguments)
    return ctx
  }

  return function inspect(location, render, motion = false) {
    where = location
    measureOnly = motion
    labels.length = 0
    render(ctx)
    assert.ok(labels.length, where + ' 空画面')
    return labels
  }
}

function checkCode(where, labels, cut, source) {
  const rows = labels.filter(t => t.left >= 750 && t.mid > 166 && t.mid < 577)
  assert.ok(rows.length >= 2 && rows.length <= 20 && rows.length % 2 === 0, where + ' 代码行数异常')
  const [lo, hi = lo] = [cut.line].flat()
  const lines = new Map()
  let num
  for (let i = 0; i < rows.length; i += 2) {
    const marker = rows[i], body = rows[i + 1]
    assert.ok(marker.mid === body.mid && body.bottom <= 539, where + ' 代码行错位或越界')
    if (marker.name === '↳') {
      assert.ok(num && body.name.trim().length >= 5, where + ' 续行过短或缺少起始行')
    } else {
      const next = Number(marker.name)
      assert.ok(source[next - 1] !== undefined && (!num || next === num + 1), where + ' 缺失代码行')
      num = next
    }
    assert.equal(body.bold, num >= lo && num <= hi, where + ' 高亮行不符 L' + num)
    lines.set(num, (lines.get(num) ?? '') + body.name)
  }
  for (let n = lo; n <= hi; n++) assert.ok(lines.has(n), where + ' 未展示 L' + n)
  for (const [n, line] of lines) {
    assert.equal(noSpaces(line), noSpaces(source[n - 1]), where + ' 代码内容不符 L' + n)
  }
}

const inspectBoard = observe(createCanvas(640, 340))
let totalSteps = 0, totalFrames = 0

for (const q of merged) {
  const tag = `#${q.id} ${q.title}`
  for (const k of ['task', 'input', 'output', 'method', 'idea', 'pitfall', 'videoIntro', 'videoOutro', 'time', 'space', 'code']) {
    assert.ok(typeof q[k] === 'string' && q[k].trim().length > 0, `${tag} 缺失 ${k}`)
  }
  assert.ok(q.idea.length >= 70, `${tag} idea 过短 (${q.idea.length})`)
  assert.ok(q.videoIntro.length <= 135, `${tag} videoIntro 过长 (${q.videoIntro.length})`)
  assert.ok(q.videoOutro.length <= 135, `${tag} videoOutro 过长 (${q.videoOutro.length})`)
  assert.ok(q.steps.length >= 5, `${tag} 步骤过少 (${q.steps.length})`)

  // Deep checks
  assert.ok(q.deep, `${tag} 缺失 deep`)
  assert.ok(q.deep.evolution?.length >= 4, `${tag} deep.evolution 需 4 阶段`)
  assert.ok(q.deep.invariant?.length >= 60, `${tag} deep.invariant 过短`)
  assert.ok(q.deep.complexityDetail?.length >= 50, `${tag} deep.complexityDetail 过短`)
  assert.ok(q.deep.approaches?.length >= 2, `${tag} deep.approaches 至少 2 种`)
  assert.equal(q.deep.approaches.filter(a => a.optimal).length, 1, `${tag} deep.approaches 需恰有 1 个 optimal:true`)
  assert.ok(q.deep.edgeCases?.length >= 3, `${tag} deep.edgeCases 至少 3 个`)
  assert.ok(q.deep.followUps?.length >= 2, `${tag} deep.followUps 至少 2 个`)
  assert.ok(q.deep.takeaway?.length >= 20, `${tag} deep.takeaway 过短`)
  for (const rid of q.deep.related || []) {
    assert.ok(catalogIds.has(rid) && rid !== q.id, `${tag} 非法关联题号 ${rid}`)
  }

  // Personal checks against real exported submission record (skipped in --algo-only mode)
  if (!algoOnly) {
    const rec = recById.get(q.id)
    assert.ok(q.personal?.stats, `${tag} 缺失 personal.stats`)
    assert.equal(q.personal.stats.total, rec.totalSubmissions, `${tag} stats.total 与真实导出不符`)
    assert.equal(q.personal.stats.accepted, rec.acceptedCount, `${tag} stats.accepted 与真实导出不符`)
    assert.equal(q.personal.stats.failed, rec.failedCount, `${tag} stats.failed 与真实导出不符`)
    if (rec.acceptedCount > 0) {
      assert.ok(q.personal.acSolutions?.length >= 1, `${tag} 有 AC 记录但缺失 acSolutions`)
      const realCodes = new Set(rec.submissions.filter(s => s.code).map(s => s.code.trim()))
      for (const ac of q.personal.acSolutions) {
        assert.ok(ac.code?.trim(), `${tag} acSolutions.code 为空`)
        if (realCodes.size) {
          assert.ok(realCodes.has(ac.code.trim()), `${tag} acSolutions.code 必须严格来自真实提交源码`)
        }
      }
    }
    assert.ok(q.personal.comparison?.myStyle && q.personal.comparison?.optimalDiff && q.personal.comparison?.recommendation, `${tag} personal.comparison 不完整`)
    if (rec.failedCount > 0) {
      assert.ok(q.personal.mistakes?.length >= 1 && q.personal.mistakes.every(m => !m.onceAc), `${tag} 有失败记录但 mistakes 缺失或错标 onceAc`)
    } else if (rec.acceptedCount > 0) {
      assert.ok(q.personal.mistakes?.length === 1 && q.personal.mistakes[0].onceAc === true, `${tag} 一次通过题需含 1 条 onceAc:true 记录`)
    }
  }

  // Code syntax check in Python
  execFileSync('python3', ['-c', 'import sys; compile(sys.stdin.read(), "sol.py", "exec")'], { input: q.code })

  // Step line & board visual checks
  const codeLines = q.code.split('\n')
  const duration = .66
  for (const [i, step] of q.steps.entries()) {
    const where = `${tag} 步骤 ${i + 1}`
    assert.ok(step.title && step.text && step.views.length, where)
    assert.ok(step.text.length <= 125, `${where} 解说超过 125 字 (${step.text.length})`)
    const [lo, hi = lo] = [step.line].flat()
    assert.ok(lo >= 1 && hi <= codeLines.length && lo <= hi && codeLines[lo - 1].trim(), `${where} 行号异常 ${step.line}`)
    const labels = inspectBoard(where, ctx => board(ctx, step, { id: q.id }))
    const pointers = step.views.flatMap(v => Object.values(v.pointers))
    for (const p of pointers) assert.ok(labels.some(l => l.name === p), `${where} 缺少指针 ${p}`)
    for (const v of step.views) {
      const vals = v.values.flat()
      for (const k of [...v.focus, ...v.done, ...Object.keys(v.pointers).map(Number)]) {
        assert.ok(Number.isInteger(k) && k >= 0 && k < vals.length && vals[k] !== undefined, `${where} 下标无效 ${v.label}[${k}]`)
      }
      assert.ok(!v.focus.some(k => v.done.includes(k)), `${where} 同一位置既高亮又完成`)
    }
    totalSteps++
    const origins = new Set([i - 1])
    if (pointers.length) for (let j = 0; j < q.steps.length; j++) if (j !== i) origins.add(j)
    for (const j of origins) {
      for (let frame = 0; frame < fps * duration; frame++) {
        const time = frame / fps
        inspectBoard(`${where} 来自步骤 ${j + 1} 帧 ${frame}`, ctx => {
          board(ctx, step, { id: q.id, prev: q.steps[j], night: true, time, progress: time / duration })
        }, true)
        totalFrames++
      }
    }
  }

  // Video scene visual checks
  const n = 5 * fps
  const cuts = scenes(q).map((c, i) => ({ ...c, offset: i * n, n }))
  const draw = filmmaker(q, { cuts, length: cuts.length * n })
  const inspectFilm = observe(draw(cuts[0], 0))
  for (const [i, cut] of cuts.entries()) {
    const where = `${tag} 视频镜头 ${i + 1}`
    const labels = inspectFilm(where, () => draw(cut, 2 * fps))
    const subtitle = labels.filter(t => t.mid > 577).map(t => t.name).join('')
    assert.equal(noSpaces(subtitle), noSpaces(cut.text), `${where} 字幕不符`)
    if (cut.kind === 'step') checkCode(where, labels, cut, codeLines)
    if (cut.kind === 'intro') {
      const title = labels.filter(t => t.size >= 37).map(t => t.name).join('')
      assert.equal(title, q.title, `${where} 题名不完整`)
    }
  }
}

console.log(`✓ Batch b${match[1]} 通过全量校验：${merged.length} 题，${totalSteps} 步，${totalFrames} 帧动画 + 全部视频镜头与真实提交核对通过！`)
