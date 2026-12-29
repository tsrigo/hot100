// Ultra-fast (<2s) Static + 7-Frame Canvas Geometry & Pedagogy Validator for Z-Flow Studio Films
// Usage:
//   node tests/verify-visuals.mjs                 (validate all 100 lessons; warns on unmigrated)
//   node tests/verify-visuals.mjs --strict        (require ALL 100 lessons migrated with zero issues)
//   node tests/verify-visuals.mjs 560 42 142      (validate specific problem IDs strictly)
import { createCanvas } from '@napi-rs/canvas'
import { choose } from '../scripts/data.mjs'
import { buildScriptLines, buildSyntheticTimeline, createFilmScene } from '../scripts/studio/render-film.mjs'

const args = process.argv.slice(2)
const strict = args.includes('--strict') || args.some(a => /^\d+$/.test(a))
const ids = args.filter(a => /^\d+$/.test(a))
const qs = choose(ids)

const BANNED_FLUFF = /战炼成|反复打磨|终极收敛|头号硬骨头|已成绝杀|一次通过|首遍\s*AC|提交最多|本批/
const PY_KW = new Set([
  'def', 'for', 'while', 'if', 'elif', 'else', 'return', 'and', 'or', 'not', 'in', 'is', 'None',
  'True', 'False', 'class', 'self', 'range', 'len', 'max', 'min', 'abs', 'sum', 'int', 'str',
  'float', 'list', 'dict', 'set', 'tuple', 'bool', 'inf', 'append', 'pop', 'get', 'add', 'del',
  'break', 'continue', 'pass', 'import', 'from', 'Counter', 'deque', 'heappush', 'heappop',
  'defaultdict', 'enumerate', 'zip', 'sorted', 'reversed', 'bisect', 'isqrt', 'popleft', 'keys',
  'values', 'items', 'update', 'remove', 'insert', 'index', 'count', 'join', 'split', 'strip',
])

const VALID_TYPES = new Set([
  'array-tape', 'bar-elevation', 'interval-timeline', 'hash-complement', 'linked-nodes',
  'tree-paths', 'decision-tree', 'matrix-flow', 'stack-queue-machine', 'dual-heap-scale', 'dag-schedule',
])

function probeFrames(q, fs) {
  const { lines } = buildScriptLines(q)
  const timeline = buildSyntheticTimeline(lines)
  const canvas = createCanvas(1280, 720)
  const ctx = canvas.getContext('2d')
  const scene = createFilmScene(q, fs, timeline, canvas)

  const issues = []
  let boxes = []
  let occlusions = []
  let lastArc = null
  const checkOpaqueKnockout = (kx0, ky0, kx1, ky1) => {
    if (String(ctx.fillStyle).toLowerCase() !== '#f5efe5' || ctx.globalAlpha < 0.8) return
    for (const b of boxes) {
      const ox = Math.min(kx1, b.x1) - Math.max(kx0, b.x0)
      const oy = Math.min(ky1, b.y1) - Math.max(ky0, b.y0)
      if (ox > 2.5 && oy > 2.5) {
        occlusions.push(`不透明纸底遮挡已有文字 "${b.text}" (${ox.toFixed(0)}×${oy.toFixed(0)}px)`)
      }
    }
  }
  const origFillRect = ctx.fillRect.bind(ctx)
  ctx.fillRect = (x, y, w, h) => {
    const tf = ctx.getTransform()
    const x0 = tf.a * x + tf.c * y + tf.e
    const y0 = tf.b * x + tf.d * y + tf.f
    const x1 = tf.a * (x + w) + tf.c * (y + h) + tf.e
    const y1 = tf.b * (x + w) + tf.d * (y + h) + tf.f
    // Ignore full-canvas warm-paper veil in Act 5 (w > 1100 && h > 600)
    if (Math.abs(x1 - x0) < 1000 || Math.abs(y1 - y0) < 550) {
      checkOpaqueKnockout(Math.min(x0, x1), Math.min(y0, y1), Math.max(x0, x1), Math.max(y0, y1))
    }
    return origFillRect(x, y, w, h)
  }
  const origBeginPath = ctx.beginPath.bind(ctx)
  ctx.beginPath = () => { lastArc = null; return origBeginPath() }
  const origArc = ctx.arc.bind(ctx)
  ctx.arc = (cx, cy, r, s, e, ccw) => { lastArc = { cx, cy, r }; return origArc(cx, cy, r, s, e, ccw) }
  const origFillPath = ctx.fill.bind(ctx)
  ctx.fill = (...a) => {
    if (lastArc) {
      const tf = ctx.getTransform()
      const scale = Math.hypot(tf.a, tf.b) || 1
      const sx = tf.a * lastArc.cx + tf.c * lastArc.cy + tf.e
      const sy = tf.b * lastArc.cx + tf.d * lastArc.cy + tf.f
      const sr = lastArc.r * scale
      checkOpaqueKnockout(sx - sr, sy - sr, sx + sr, sy + sr)
    }
    return origFillPath(...a)
  }
  const origFill = ctx.fillText.bind(ctx)
  ctx.fillText = (text, x, y, maxW) => {
    const str = String(text ?? '')
    if (str.trim()) {
      const m = ctx.measureText(str)
      const fMatch = ctx.font.match(/(\d+(?:\.\d+)?)px/)
      const fsPx = fMatch ? Number(fMatch[1]) : 16
      const tf = ctx.getTransform()
      const scale = Math.hypot(tf.a, tf.b) || 1
      const natW = m.width
      const drawW = maxW ? Math.min(natW, maxW) : natW
      const leftLocal = ctx.textAlign === 'center' ? x - drawW / 2 : ctx.textAlign === 'right' ? x - drawW : x
      const sx = tf.a * leftLocal + tf.c * y + tf.e
      const sy = tf.b * leftLocal + tf.d * y + tf.f
      const sw = drawW * scale
      const sh = fsPx * scale
      boxes.push({
        text: str.slice(0, 26),
        x0: sx, y0: sy - sh * 0.5, x1: sx + sw, y1: sy + sh * 0.5,
        screenSize: fsPx * scale,
        squeeze: maxW && natW > 0 ? maxW / natW : 1,
      })
    }
    return origFill(text, x, y, maxW)
  }

  const beats = [
    ['Act1', scene.a1c.at(-1).start + 0.85, false, 'q1'],
    ['Act2', scene.a2c.at(-1).start + 0.95, false, 'q2'],
    ['Act3-s0', scene.stepWindows[0].start + 1.0, false, 'q3'],
    ['Act3-last', scene.stepWindows.at(-1).start + 1.0, false, 'q3'],
    ['Act4', scene.a4c.at(-1).start + 0.95, false, 'q4'],
    ['Act5-card', scene.pullStart - 0.15, true, 'center'],
  ]

  for (const [label, sec, isCard, onlyQuad] of beats) {
    boxes = []
    occlusions = []
    scene.renderFrame(Math.min(scene.dur, Math.max(0, sec)), { skipPaper: true, skipOverlay: true, onlyQuad })
    for (const occ of occlusions.slice(0, 2)) issues.push(`${label} ${occ}`)

    for (const b of boxes) {
      if (b.x0 < 16 || b.x1 > 1264 || b.y0 < 52 || b.y1 > 586) {
        issues.push(`${label} 出界 "${b.text}" [${b.x0.toFixed(0)},${b.y0.toFixed(0)}..${b.x1.toFixed(0)},${b.y1.toFixed(0)}]`)
      }
      if (b.squeeze < 0.78) {
        issues.push(`${label} 挤压(${(b.squeeze * 100).toFixed(0)}%) "${b.text}"`)
      }
      const minPx = isCard ? 17.5 : 11.5
      if (b.screenSize < minPx && !/^\d+$/.test(b.text)) {
        issues.push(`${label} 字号偏小(${b.screenSize.toFixed(1)}px) "${b.text}"`)
      }
    }

    // Check pairwise text overlap inside this frame
    let overlapCount = 0
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i], b = boxes[j]
        const ox = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)
        const oy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0)
        if (ox > 3 && oy > 3) {
          overlapCount++
          if (overlapCount <= 2) {
            issues.push(`${label} 文本重叠 "${a.text}" × "${b.text}" (${ox.toFixed(0)}×${oy.toFixed(0)}px)`)
          }
        }
      }
    }
  }
  return { issues, estDur: timeline.duration }
}

const t0 = Date.now()
let migrated = 0, failed = 0
const allErrors = []

for (const q of qs) {
  const fs = q.filmScript
  const isV2 = Boolean(fs?.act1?.visual && fs?.act2?.visual && fs?.act4?.visual)
  if (!isV2) {
    if (strict) {
      failed++
      allErrors.push(`#${q.id} ${q.title}: 未升级到 Z-Flow v2 filmScript (缺 act1/act2/act4 visual)`)
    }
    continue
  }
  migrated++
  const errs = []

  // 1. Visual types check
  if (!VALID_TYPES.has(fs.act1.visual.type)) errs.push(`act1.visual.type 非法: ${fs.act1.visual.type}`)
  if (!VALID_TYPES.has(fs.act2.visual.type)) errs.push(`act2.visual.type 非法: ${fs.act2.visual.type}`)
  if (fs.act4.visual.type !== 'bug-diff') errs.push(`act4.visual.type 必须为 bug-diff`)
  if (fs.act4.visual.miniVisual && !VALID_TYPES.has(fs.act4.visual.miniVisual.type)) {
    errs.push(`act4.miniVisual.type 非法: ${fs.act4.visual.miniVisual.type}`)
  }

  // 2. Anti-fluff & anti-title-repetition lint
  const rawTxt = JSON.stringify(fs)
  const fluff = rawTxt.match(BANNED_FLUFF)
  if (fluff) errs.push(`禁用空洞话术: ${fluff[0]}`)
  if (fs.act1.badge?.includes(q.title)) errs.push(`act1.badge 重复了题名: ${fs.act1.badge}`)

  // 3. Spoken length & duration budget check
  const { lines } = buildScriptLines(q)
  const spokenChars = lines.reduce((a, x) => a + x.text.length, 0)
  if (spokenChars < 430 || spokenChars > 920) {
    errs.push(`口播总字数越界: ${spokenChars} 字 (建议 480..860)`)
  }

  // 4. Act 3 <-> Act 4 variable name consistency check (checks right.lines identifiers against q.code)
  const codeText = q.code
  const rightCode = (fs.act4.visual.right?.lines || []).join('\n').replace(/#.*$/gm, '')
  const rightIds = [...new Set((rightCode.match(/\b[a-zA-Z_][a-zA-Z0-9_]{2,}\b/g) || []).filter(w => !PY_KW.has(w)))]
  const missingIds = rightIds.filter(id => !new RegExp(`\\b${id}\\b`).test(codeText))
  if (missingIds.length > 0) {
    errs.push(`Act4 正解代码变量未出现在 Act3 q.code 中: ${missingIds.join(', ')}`)
  }

  // 4b. Act 4 Python indentation check (catch missing indent right after ':' line unless next line is a separate header/return!)
  for (const side of ['wrong', 'right']) {
    const ls = fs.act4.visual[side]?.lines || []
    for (let i = 0; i < ls.length - 1; i++) {
      const cur = ls[i].replace(/#.*$/, '').trimEnd()
      const nxt = ls[i + 1]
      const nxtTrim = nxt.trim()
      if (cur.endsWith(':') && nxtTrim && !nxtTrim.startsWith('#') && !/^(if|elif|else|for|while|def|return)\b/.test(nxtTrim)) {
        const curInd = ls[i].length - ls[i].trimStart().length
        const nxtInd = nxt.length - nxt.trimStart().length
        if (nxtInd <= curInd) {
          errs.push(`Act4 ${side} 代码缩进异常: "${ls[i].trim()}" 后 "${nxtTrim}" 缺少缩进`)
        }
      }
    }
  }

  // 5. Anti-boilerplate visual check (Act 1 and Act 2 visual must NOT be identical!)
  if (JSON.stringify(fs.act1.visual) === JSON.stringify(fs.act2.visual)) {
    errs.push(`Act1 与 Act2 的 visual 完全相同（疑似敷衍复用）`)
  }

  // 6. 6-frame actual canvas geometry & overlap probe
  const { issues, estDur } = probeFrames(q, fs)
  errs.push(...issues)

  if (errs.length) {
    failed++
    allErrors.push(`#${q.id} ${q.title} (~${estDur.toFixed(0)}s, ${spokenChars}字):\n  - ` + errs.join('\n  - '))
  }
}

const ms = Date.now() - t0
console.log(`Visual Validator: 扫描 ${qs.length} 题（已升级 v2: ${migrated}），失败 ${failed} 题，用时 ${ms}ms`)
if (allErrors.length) {
  console.error(allErrors.join('\n'))
  process.exit(1)
}
