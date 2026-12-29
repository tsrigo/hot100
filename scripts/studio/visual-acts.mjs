// Declarative 12-Primitive Tablet-Sketch Visual Engine for AlgoStep (Hot 100)
// Renders overflow-proof, hand-sketched algorithmic diagrams inside ANY bounded rect { x, y, w, h }:
//   1. array-tape          (1D/2D dual arrays, fencepost cuts, matched brackets, #4 cross-partition)
//   2. bar-elevation       (histograms, water pools, mountain/stock polylines, rotated sorted cliffs)
//   3. interval-timeline   (axis intervals, merged result spans, jump envelopes)
//   4. hash-complement     (input tiles -> hash buckets with curved lookup arrows)
//   5. linked-nodes        (1-2 lanes, Y-merge, cycle loop, cut/rewire arcs, optional HashMap->Node strip)
//   6. tree-paths          (binary tree / Trie with edge labels, path tubes, node badges, sight rays)
//   7. decision-tree       (backtracking / DP choice & pruning tree with ✓ hit / ✕ pruned branches)
//   8. matrix-flow         (2D grid, DP arrows, spiral/BFS flow, row/col/diag elimination lines)
//   9. stack-queue-machine (stack bucket, monotonic deque pipe, paired min-stack)
//  10. dual-heap-scale     (median split hourglass or top-k min-heap gatekeeper)
//  11. dag-schedule        (4x2 coarse-grid directed graph, cycle loop, topological peel)
//  12. bug-diff            (Act 4: left counterexample mini-visual + right line-locked ❌ vs ✓ code diff)
import {
  PALETTE, FONT_HAND, FONT_PEN, FONT_LATIN, FONT_MONO,
  hash1, clamp, lerp, easeOutCubic, subProgress,
  handLine, handPolyline, handRect, handCircle, handArrow,
  markerWash, highlighterSweep, sketchText
} from './sketch.mjs'

export const TONE_STYLE = {
  sand:    { wash: PALETTE.sandWash,    stroke: PALETTE.graphite, text: PALETTE.graphite },
  sky:     { wash: PALETTE.skyWash,     stroke: PALETTE.skyDeep,  text: PALETTE.skyDeep },
  sage:    { wash: PALETTE.sageSoft,    stroke: PALETTE.sage,     text: PALETTE.sage },
  coral:   { wash: PALETTE.coralSoft,   stroke: PALETTE.coral,    text: PALETTE.coral },
  mustard: { wash: PALETTE.mustardSoft, stroke: PALETTE.graphite, text: PALETTE.graphite },
  plum:    { wash: PALETTE.plumSoft,    stroke: PALETTE.plum,     text: PALETTE.plum },
}

const toneOf = t => TONE_STYLE[t] || TONE_STYLE.sand

export function handBracket(ctx, x1, x2, y, depth, dir, progress, { color = PALETTE.graphite, width = 2.4, seed = 1 } = {}) {
  const p = clamp(progress)
  if (p <= 0) return null
  const mid = (x1 + x2) / 2
  const s = dir === 'up' ? -1 : 1
  const pts = [
    [x1, y],
    [x1, y + s * depth * 0.65],
    [mid - 7, y + s * depth * 0.65],
    [mid, y + s * depth],
    [mid + 7, y + s * depth * 0.65],
    [x2, y + s * depth * 0.65],
    [x2, y],
  ]
  return handPolyline(ctx, pts, p, { color, width, wobble: 0.65, seed })
}

// Draw a soft warm-paper backdrop behind small labels so dashed/grid lines never slice through text
export function pillText(ctx, text, x, y, p, opts = {}) {
  if (p <= 0 || !text) return null
  const size = opts.size ?? 15
  const font = opts.font ?? FONT_HAND
  const weight = opts.weight ?? 700
  const align = opts.align ?? 'center'
  const maxW = opts.maxW ?? 320
  ctx.save()
  ctx.font = `${weight} ${size}px ${font}`
  const tw = Math.min(maxW, ctx.measureText(String(text)).width)
  const padX = 6, padY = 2
  const left = align === 'center' ? x - tw / 2 : align === 'right' ? x - tw : x
  ctx.fillStyle = opts.bg || 'rgba(245, 239, 229, 0.90)'
  ctx.beginPath()
  ctx.roundRect(left - padX, y - size * 0.58 - padY, tw + padX * 2, size * 1.16 + padY * 2, 5)
  ctx.fill()
  ctx.restore()
  return sketchText(ctx, String(text), x, y, p, { ...opts, size, font, weight, align, maxW })
}

function circleWash(ctx, cx, cy, rad, p, { color = PALETTE.sandWash, offsetX = 2.5, offsetY = 2.5, seed = 1 } = {}) {
  if (p <= 0 || rad <= 0) return
  const rr = rad * 0.96 * easeOutCubic(p)
  ctx.save()
  ctx.globalCompositeOperation = 'multiply'
  ctx.fillStyle = color
  ctx.beginPath()
  const segs = 18
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2
    const j = 1 + (hash1(seed * 37 + i) - 0.5) * 0.08
    const px = cx + offsetX + Math.cos(a) * rr * j
    const py = cy + offsetY + Math.sin(a) * rr * j
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

function paperCircleKnockout(ctx, cx, cy, rad) {
  ctx.save()
  ctx.fillStyle = PALETTE.paper
  ctx.beginPath()
  ctx.arc(cx, cy, Math.max(1, rad - 0.8), 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function drawCurvedArrow(ctx, x0, y0, x1, y1, bend, p, { color = PALETTE.coral, width = 2.4, dashed = false, headLen = 10, seed = 1 } = {}) {
  if (p <= 0) return null
  const dx = x1 - x0, dy = y1 - y0
  const len = Math.hypot(dx, dy) || 1
  // Curve along perpendicular unit normal so vertical/steep-diagonal edges separate cleanly!
  const nx = -dy / len, ny = dx / len
  const mx = (x0 + x1) / 2 + nx * bend
  const my = (y0 + y1) / 2 + ny * bend
  const pts = []
  const segs = 10
  for (let i = 0; i <= segs; i++) {
    const u = i / segs
    const inv = 1 - u
    pts.push([
      inv * inv * x0 + 2 * inv * u * mx + u * u * x1,
      inv * inv * y0 + 2 * inv * u * my + u * u * y1,
    ])
  }
  const shaftP = clamp(p / 0.82)
  let tip = handPolyline(ctx, pts, shaftP, { color, width, dashed, wobble: 0.6, seed })
  if (p > 0.72) {
    const [px, py] = pts[pts.length - 2]
    const headP = clamp((p - 0.72) / 0.28)
    const ang = Math.atan2(y1 - py, x1 - px)
    const lx = x1 - Math.cos(ang - 0.46) * headLen
    const ly = y1 - Math.sin(ang - 0.46) * headLen
    const rx = x1 - Math.cos(ang + 0.46) * headLen
    const ry = y1 - Math.sin(ang + 0.46) * headLen
    tip = handPolyline(ctx, [[lx, ly], [x1, y1], [rx, ry]], headP, { color, width, wobble: 0.4, seed: seed + 41 })
  }
  return tip
}

function drawSmallX(ctx, cx, cy, r, p, color = PALETTE.coral, seed = 7) {
  if (p <= 0) return
  handLine(ctx, cx - r, cy - r, cx + r, cy + r, clamp(p * 2), { color, width: 3.0, wobble: 0.4, seed })
  handLine(ctx, cx + r, cy - r, cx - r, cy + r, clamp(p * 2 - 1), { color, width: 3.0, wobble: 0.4, seed: seed + 1 })
}

// =============================================================================
// 1. array-tape — 1D array, optional fencepost cuts, stacked brackets, OR #4 dual-array partition
// =============================================================================
function renderArrayTape(ctx, spec, rect, p, { track, compact = false } = {}) {
  const cells = spec.cells || []
  const n = Math.max(1, cells.length)
  const hasCuts = Array.isArray(spec.cuts) && spec.cuts.length === n + 1
  const hasSecond = Array.isArray(spec.cells2) && spec.cells2.length > 0
  const spans = spec.spans || []
  const upSpans = spans.filter(s => s.dir === 'up')
  const downSpans = spans.filter(s => s.dir !== 'up')
  const hasPointers = spec.pointers && Object.keys(spec.pointers).length > 0
  const labelW = spec.label ? (compact ? 54 : 74) : 12

  // Dual-array partition layout (e.g., #4 Median of Two Sorted Arrays)
  if (hasSecond) {
    const rows = [
      { label: spec.label || 'A', cells, cutAfter: spec.cutAfter ?? Math.ceil(n / 2), tones: spec.tones },
      { label: spec.label2 || 'B', cells: spec.cells2, cutAfter: spec.cutAfter2 ?? Math.floor(spec.cells2.length / 2), tones: spec.tones2 },
    ]
    const maxLen = Math.max(cells.length, spec.cells2.length)
    const availW = rect.w - labelW - 28
    const gap = compact ? 8 : 12
    const cellW = Math.min(compact ? 64 : 84, (availW - gap * (maxLen - 1)) / maxLen)
    const cellH = compact ? 38 : 48
    const rowY = [rect.y + rect.h * 0.30, rect.y + rect.h * 0.68]
    const anchors = []

    rows.forEach((row, ri) => {
      const totalW = row.cells.length * cellW + (row.cells.length - 1) * gap
      const x0 = rect.x + labelW + (availW - totalW) / 2
      const cy = rowY[ri]
      sketchText(ctx, row.label, x0 - 14, cy, p, { size: compact ? 14 : 16, font: FONT_MONO, color: PALETTE.graphiteSoft, weight: 700, align: 'right' })
      row.cells.forEach((val, i) => {
        const cx = x0 + i * (cellW + gap) + cellW / 2
        const tone = toneOf(row.tones?.[i] || (i < row.cutAfter ? 'sky' : 'sage'))
        markerWash(ctx, cx - cellW / 2, cy - cellH / 2, cellW, cellH, p, { color: tone.wash, offsetX: 3, offsetY: 3, seed: 100 + ri * 20 + i })
        track?.(handRect(ctx, cx - cellW / 2, cy - cellH / 2, cellW, cellH, p, { color: tone.stroke, width: 2.3, seed: 120 + ri * 20 + i }))
        sketchText(ctx, String(val), cx, cy + 1, p, { size: compact ? 17 : 21, font: FONT_MONO, color: PALETTE.graphite, weight: 700, align: 'center', maxW: cellW - 8 })
      })
      // Partition cut vertical coral line
      const cutX = x0 + row.cutAfter * (cellW + gap) - gap / 2
      handLine(ctx, cutX, cy - cellH / 2 - 14, cutX, cy + cellH / 2 + 14, p, { color: PALETTE.coral, width: 3.0, dashed: true, seed: 150 + ri })
      anchors.push({ x0, cutX, cy, cellW, gap })
    })
    if (spec.crossNote) {
      pillText(ctx, spec.crossNote, rect.x + rect.w * 0.54, (rowY[0] + rowY[1]) / 2, p, {
        size: compact ? 13.5 : 16, font: FONT_HAND, color: PALETTE.coral, weight: 700, maxW: rect.w - 40,
      })
    }
    return { anchors }
  }

  // Standard 1D array-tape layout
  const availW = rect.w - labelW - (spec.verdictTag ? 98 : 24)
  const gap = hasCuts ? 0 : (compact ? 8 : 12)
  const cellW = Math.min(compact ? 74 : (hasCuts ? 148 : 94), (availW - gap * (n - 1)) / n)
  const cellH = compact ? 42 : 52
  const totalW = n * cellW + (n - 1) * gap
  const left = rect.x + labelW + Math.max(0, (availW - totalW) / 2)

  // Compute clean vertical y so top braces / pointers / cuts / bottom braces NEVER collide
  const topNeed = (upSpans.length ? (compact ? 42 : 54) : 0) + (hasPointers ? (compact ? 44 : 36) : 20)
  const ty = rect.y + topNeed + cellH / 2

  if (spec.label) {
    sketchText(ctx, spec.label, left - 14, ty, p, {
      size: compact ? 14.5 : 16.5, font: FONT_MONO, color: PALETTE.graphiteSoft, weight: 700, align: 'right', maxW: labelW - 10,
    })
  }

  const cellCenters = []
  cells.forEach((val, i) => {
    const cx = left + i * (cellW + gap) + cellW / 2
    cellCenters.push(cx)
    const defaultTone = typeof val === 'number' && val < 0 ? 'coral' : 'sand'
    const tone = toneOf(spec.tones?.[i] || defaultTone)
    markerWash(ctx, cx - cellW / 2, ty - cellH / 2, cellW, cellH, p, { color: tone.wash, offsetX: 3, offsetY: 3, seed: 200 + i })
    track?.(handRect(ctx, cx - cellW / 2, ty - cellH / 2, cellW, cellH, p, { color: tone.stroke, width: 2.5, seed: 220 + i }))
    sketchText(ctx, String(val), cx, ty + 1, p, {
      size: compact ? 18 : Math.min(24, cellW * 0.42),
      font: /[^\x00-\xff]/.test(String(val)) ? FONT_HAND : FONT_MONO,
      color: typeof val === 'number' && val < 0 ? PALETTE.coral : PALETTE.graphite,
      weight: 700,
      align: 'center',
      maxW: cellW - 8,
    })
    if (!hasCuts && !upSpans.length) {
      if (hasPointers && !downSpans.length) {
        sketchText(ctx, String(i), cx, ty + cellH / 2 + 14, p, {
          size: compact ? 12.5 : 14.5, font: FONT_MONO, color: PALETTE.graphiteSoft, weight: 600, align: 'center',
        })
      } else if (!spec.pointers?.[i]) {
        sketchText(ctx, String(i), cx, ty - cellH / 2 - 14, p, {
          size: compact ? 12.5 : 14.5, font: FONT_MONO, color: PALETTE.graphiteSoft, weight: 600, align: 'center',
        })
      }
    }
    if (spec.pointers?.[i]) {
      const pyTop = ty - cellH / 2 - (compact ? 18 : 22)
      sketchText(ctx, spec.pointers[i], cx, pyTop - 13, p, { size: compact ? 13.5 : 15.5, font: FONT_HAND, color: PALETTE.coral, weight: 700, align: 'center' })
      handArrow(ctx, cx, pyTop - 2, cx, ty - cellH / 2 - 3, p, { color: PALETTE.coral, width: 2.2, headLen: 7, seed: 240 + i })
    }
  })

  if (spec.verdictTag) {
    sketchText(ctx, spec.verdictTag, left + totalW + 16, ty, p, {
      size: compact ? 16 : 20, font: FONT_HAND, color: PALETTE.sage, weight: 700, align: 'left', maxW: 92,
    })
  }

  // Upward spans (e.g., whole prefix brace)
  upSpans.forEach((sp, si) => {
    const x1 = sp.on === 'cut' ? left + sp.from * cellW : left + sp.from * (cellW + gap) + 4
    const x2 = sp.on === 'cut' ? left + sp.to * cellW : left + sp.to * (cellW + gap) + cellW - 4
    const by = ty - cellH / 2 - 10 - si * 34
    const tone = toneOf(sp.tone || 'sand')
    track?.(handBracket(ctx, x1, x2, by, 16, 'up', p, { color: tone.stroke, width: 2.5, seed: 250 + si }))
    pillText(ctx, sp.text, (x1 + x2) / 2, by - 26, p, {
      size: compact ? 14 : 18, font: FONT_HAND, color: tone.text, weight: 700, maxW: Math.max(120, x2 - x1 + 60),
    })
  })

  // Fencepost cuts right on tile boundaries (len = n + 1)
  const cutAnchors = []
  let belowY = ty + cellH / 2 + 12
  if (hasCuts) {
    const pillY = ty + cellH / 2 + (compact ? 40 : 52)
    const pW = compact ? 44 : 56
    const pH = compact ? 28 : 34
    spec.cuts.forEach((cut, idx) => {
      const cx = left + idx * cellW
      cutAnchors.push({ x: cx, y: pillY })
      const isHit = Boolean(cut.hit)
      const isAct = Boolean(cut.active)
      handLine(ctx, cx, ty + cellH / 2 + 2, cx, pillY - pH / 2 - 3, p, {
        color: isHit ? PALETTE.coral : isAct ? PALETTE.skyDeep : PALETTE.graphiteSoft,
        width: isHit || isAct ? 2.4 : 1.6,
        dashed: true,
        seed: 260 + idx,
      })
      markerWash(ctx, cx - pW / 2, pillY - pH / 2, pW, pH, p, {
        color: isHit ? PALETTE.coralSoft : isAct ? PALETTE.skyWash : PALETTE.sandWash,
        offsetX: 2, offsetY: 2, seed: 270 + idx,
      })
      if (isHit) {
        track?.(handCircle(ctx, cx, pillY, pW * 0.58, pH * 0.62, p, { color: PALETTE.coral, width: 2.9, seed: 280 + idx }))
      } else {
        handRect(ctx, cx - pW / 2, pillY - pH / 2, pW, pH, p, {
          color: isAct ? PALETTE.skyDeep : PALETTE.graphiteSoft, width: isAct ? 2.4 : 1.8, seed: 280 + idx,
        })
      }
      sketchText(ctx, String(cut.val), cx, pillY + 1, p, {
        size: compact ? 15 : 18, font: FONT_MONO,
        color: isHit ? PALETTE.coral : isAct ? PALETTE.skyDeep : PALETTE.graphite,
        weight: 700, align: 'center', maxW: pW - 6,
      })
      if (cut.label) {
        sketchText(ctx, cut.label, cx, pillY + pH / 2 + (compact ? 14 : 18), p, {
          size: compact ? 12.5 : 14.5, font: FONT_HAND,
          color: isHit ? PALETTE.coral : PALETTE.graphiteSoft,
          weight: 700, align: 'center', maxW: cellW - 4,
        })
      }
    })
    belowY = pillY + pH / 2 + (compact ? 26 : 34)
  }

  // Downward spans (greedy interval lane packing — non-overlapping spans share the same row cleanly!)
  const rowStep = compact ? 36 : 44
  const laneSpans = []
  downSpans.forEach((sp, si) => {
    const x1 = sp.on === 'cut' ? left + sp.from * cellW : left + sp.from * (cellW + gap) + 4
    const x2 = sp.on === 'cut' ? left + sp.to * cellW : left + sp.to * (cellW + gap) + cellW - 4
    const cx = (x1 + x2) / 2
    ctx.font = `700 ${compact ? 14 : 17.5}px ${FONT_HAND}`
    const txtW = Math.min(Math.max(130, x2 - x1 + 60), ctx.measureText(sp.text || '').width + 16)
    const boxL = Math.min(x1, cx - txtW / 2), boxR = Math.max(x2, cx + txtW / 2)
    let lane = laneSpans.findIndex(list => list.every(o =>
      (o.x2 <= x1 + 1 || x2 <= o.x1 + 1) && (o.boxR + 6 <= boxL || boxR + 6 <= o.boxL)
    ))
    if (lane < 0) { lane = laneSpans.length; laneSpans.push([]) }
    laneSpans[lane].push({ x1, x2, boxL, boxR })
    const by = belowY + lane * rowStep
    const tone = toneOf(sp.tone || 'sage')
    track?.(handBracket(ctx, x1, x2, by, compact ? 12 : 15, 'down', p, { color: tone.stroke, width: 2.5, seed: 290 + si }))
    pillText(ctx, sp.text, cx, by + (compact ? 22 : 28), p, {
      size: compact ? 14 : 17.5, font: FONT_HAND, color: tone.text, weight: 700, maxW: Math.max(130, x2 - x1 + 60),
    })
  })

  return { cellCenters, cutAnchors }
}

// =============================================================================
// 2. bar-elevation — Histogram / Water Container / Stock Polyline / Rotated Cliff
// =============================================================================
function renderBarElevation(ctx, spec, rect, p, { track, compact = false } = {}) {
  const vals = spec.values || [2, 1, 5, 3]
  const n = vals.length
  const mode = spec.mode || 'bars'
  const padX = compact ? 36 : 54
  const floor = rect.y + rect.h - (compact ? 30 : 40)
  const topY = rect.y + (compact ? 34 : 46)
  const minV = Math.min(0, ...vals)
  const maxV = Math.max(1, ...vals)
  const spanV = Math.max(1, maxV - minV)
  const usableW = rect.w - padX * 2
  const pitch = usableW / Math.max(1, n)
  const xOf = i => rect.x + padX + (i + 0.5) * pitch
  const baseLineY = mode === 'bars' ? floor : floor - (compact ? 17 : 21)
  const yOf = v => baseLineY - ((v - minV) / spanV) * (baseLineY - topY)

  // Baseline axis
  handLine(ctx, rect.x + padX - 10, floor, rect.x + rect.w - padX + 10, floor, p, { color: PALETTE.graphite, width: 2.5, seed: 301 })

  // Background highlight zone wash (non-rect stays behind solid stone pillars!)
  const z = spec.zone
  const zGeom = z ? {
    x1: xOf(z.from) - (mode === 'bars' ? pitch * 0.36 : 0),
    x2: xOf(z.to) + (mode === 'bars' ? pitch * 0.36 : 0),
    zy: yOf(z.height),
    wash: z.style === 'water' ? PALETTE.skyWash : z.style === 'gain' ? PALETTE.sageSoft : PALETTE.mustardSoft,
    edge: z.style === 'water' ? PALETTE.skyDeep : z.style === 'gain' ? PALETTE.sage : PALETTE.coral,
  } : null
  if (z && z.style !== 'rect') {
    markerWash(ctx, zGeom.x1, zGeom.zy, zGeom.x2 - zGeom.x1, floor - zGeom.zy, p, {
      color: zGeom.wash, offsetX: 2, offsetY: 2, seed: 305,
    })
  }

  if (mode === 'bars') {
    const barW = Math.min(compact ? 42 : 58, pitch * 0.68)
    vals.forEach((v, i) => {
      const cx = xOf(i)
      const y = yOf(v)
      const h = Math.max(4, floor - y)
      const tone = toneOf(spec.tones?.[i] || 'sand')
      // Opaque paper knock-out inside bars so water washes sit cleanly behind/between solid pillars
      ctx.save()
      ctx.fillStyle = PALETTE.paper
      ctx.fillRect(cx - barW / 2 + 1, y + 1, barW - 2, Math.max(2, h - 2))
      ctx.restore()
      markerWash(ctx, cx - barW / 2, y, barW, h, p, { color: tone.wash, offsetX: 3, offsetY: -2, seed: 310 + i })
      track?.(handRect(ctx, cx - barW / 2, y, barW, h, p, { color: tone.stroke, width: 2.4, seed: 320 + i }))
      sketchText(ctx, String(v), cx, y - 14, p, { size: compact ? 14 : 16.5, font: FONT_MONO, color: tone.text, weight: 700, align: 'center' })
      sketchText(ctx, String(i), cx, floor + 16, p, { size: compact ? 12.5 : 14, font: FONT_MONO, color: PALETTE.graphiteSoft, align: 'center' })
      if (spec.pointers?.[i]) {
        sketchText(ctx, spec.pointers[i], cx, y - 34, p, { size: compact ? 13 : 15.5, font: FONT_HAND, color: PALETTE.coral, weight: 700, align: 'center' })
      }
    })
  } else {
    // Line / rotated cliff mode
    const pts = vals.map((v, i) => [xOf(i), yOf(v)])
    if (mode === 'cliff') {
      // Split polyline wherever values drop sharply (rotated sorted array cliff!)
      let seg = [pts[0]]
      for (let i = 1; i < pts.length; i++) {
        if (vals[i] < vals[i - 1]) {
          track?.(handPolyline(ctx, seg, p, { color: PALETTE.skyDeep, width: 3.2, seed: 330 + i }))
          // Draw vertical dashed cliff drop
          handLine(ctx, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], p, { color: PALETTE.coral, width: 2.2, dashed: true, seed: 340 + i })
          seg = [pts[i]]
        } else {
          seg.push(pts[i])
        }
      }
      if (seg.length >= 2) track?.(handPolyline(ctx, seg, p, { color: PALETTE.sage, width: 3.2, seed: 345 }))
    } else {
      track?.(handPolyline(ctx, pts, p, { color: PALETTE.skyDeep, width: 3.0, seed: 335 }))
    }
    vals.forEach((v, i) => {
      const [cx, cy] = pts[i]
      const tone = toneOf(spec.tones?.[i] || 'sand')
      paperCircleKnockout(ctx, cx, cy, 14)
      circleWash(ctx, cx, cy, 14, p, { color: tone.wash, offsetX: 1.5, offsetY: 1.5, seed: 350 + i })
      handCircle(ctx, cx, cy, 14, 14, p, { color: tone.stroke, width: 2.4, seed: 360 + i })
      sketchText(ctx, String(v), cx, cy + 1, p, { size: compact ? 13 : 15, font: FONT_MONO, color: PALETTE.graphite, weight: 700, align: 'center' })
      sketchText(ctx, String(i), cx, floor + 16, p, { size: compact ? 12 : 14, font: FONT_MONO, color: PALETTE.graphiteSoft, align: 'center' })
      if (spec.pointers?.[i]) {
        pillText(ctx, spec.pointers[i], cx, cy - 26, p, { size: compact ? 13 : 15, font: FONT_HAND, color: PALETTE.coral, weight: 700 })
      }
    })
  }

  // Foreground zone boundary & label drawn AFTER bars/circles so opaque knock-outs NEVER erase z.label!
  if (z && zGeom) {
    const { x1, x2, zy, wash, edge } = zGeom
    if (z.style === 'rect') {
      ctx.save()
      ctx.globalCompositeOperation = 'multiply'
      markerWash(ctx, x1, zy, x2 - x1, floor - zy, p, { color: wash, offsetX: 2, offsetY: 2, seed: 305 })
      ctx.restore()
      handPolyline(ctx, [[x1, floor], [x1, zy], [x2, zy], [x2, floor]], p, { color: edge, width: 2.6, dashed: true, seed: 306 })
    } else {
      handLine(ctx, x1, zy, x2, zy, p, { color: edge, width: 2.5, dashed: true, seed: 306 })
    }
    if (z.label) {
      pillText(ctx, z.label, (x1 + x2) / 2, Math.max(topY + 12, (zy + floor) / 2), p, {
        size: compact ? 14 : 17, font: FONT_HAND, color: edge, weight: 700, maxW: Math.max(130, x2 - x1 + 40),
      })
    }
  }
  return {}
}

// =============================================================================
// 3. interval-timeline — Intervals, merged bars, and jump reachability arcs
// =============================================================================
function renderIntervalTimeline(ctx, spec, rect, p, { track, compact = false } = {}) {
  const [lo, hi] = spec.domain || [0, 10]
  const span = Math.max(1, hi - lo)
  const padX = compact ? 28 : 42
  const xOf = v => rect.x + padX + ((v - lo) / span) * (rect.w - padX * 2)
  const hasMerged = (spec.merged || []).length > 0
  const hasArcs = (spec.arcs || []).length > 0
  const axisY = rect.y + (hasArcs ? rect.h * 0.56 : hasMerged ? rect.h * 0.62 : rect.h * 0.78)

  // Horizontal number axis
  handArrow(ctx, rect.x + padX - 8, axisY, rect.x + rect.w - padX + 12, axisY, p, { color: PALETTE.graphite, width: 2.4, headLen: 9, seed: 401 })
  const tickStep = span <= 8 ? 1 : span <= 16 ? 2 : 3
  for (let v = lo; v <= hi; v += tickStep) {
    const x = xOf(v)
    handLine(ctx, x, axisY - 5, x, axisY + 5, p, { color: PALETTE.graphiteSoft, width: 1.8, seed: 405 + v })
    sketchText(ctx, String(v), x, axisY + 18, p, { size: compact ? 12.5 : 14, font: FONT_MONO, color: PALETTE.graphiteSoft, align: 'center' })
  }

  // Stacked interval bars above axis
  const rowH = compact ? 30 : 38
  const barH = compact ? 22 : 28
  ;(spec.bars || []).forEach((b, i) => {
    const row = b.row ?? (i % 3)
    const x1 = xOf(b.start)
    const x2 = Math.max(x1 + 24, xOf(b.end))
    const by = axisY - 24 - row * rowH - barH / 2
    const tone = toneOf(b.tone || (i % 2 === 0 ? 'sky' : 'mustard'))
    markerWash(ctx, x1, by, x2 - x1, barH, p, { color: tone.wash, offsetX: 2.5, offsetY: 2.5, seed: 420 + i })
    track?.(handRect(ctx, x1, by, x2 - x1, barH, p, { color: tone.stroke, width: 2.3, seed: 430 + i }))
    if (b.label) {
      sketchText(ctx, b.label, (x1 + x2) / 2, by + barH / 2 + 1, p, {
        size: compact ? 13 : 15, font: FONT_MONO, color: PALETTE.graphite, weight: 700, align: 'center', maxW: x2 - x1 - 8,
      })
    }
  })

  // Jump arcs above axis
  ;(spec.arcs || []).forEach((a, i) => {
    const x1 = xOf(a.from), x2 = xOf(a.to)
    const col = a.dead ? PALETTE.coral : (i % 2 === 0 ? PALETTE.sage : PALETTE.skyDeep)
    const bend = -(compact ? 42 : 66) - i * (compact ? 18 : 26)
    track?.(drawCurvedArrow(ctx, x1, axisY - 8, x2, axisY - 8, bend, p, { color: col, width: 2.6, dashed: Boolean(a.dead), seed: 450 + i }))
    if (a.label) {
      pillText(ctx, a.label, (x1 + x2) / 2, axisY - 8 + bend * 0.56, p, { size: compact ? 13 : 15.5, font: FONT_HAND, color: col, weight: 700 })
    }
    if (a.dead) drawSmallX(ctx, x2, axisY - 12, 9, p, PALETTE.coral, 460 + i)
  })

  // Bottom merged result spans
  ;(spec.merged || []).forEach((m, i) => {
    const x1 = xOf(m.start), x2 = Math.max(x1 + 28, xOf(m.end))
    const by = axisY + 34
    markerWash(ctx, x1, by, x2 - x1, barH, p, { color: PALETTE.sageSoft, offsetX: 2.5, offsetY: 2.5, seed: 470 + i })
    track?.(handRect(ctx, x1, by, x2 - x1, barH, p, { color: PALETTE.sage, width: 2.6, seed: 480 + i }))
    if (m.label) {
      sketchText(ctx, m.label, (x1 + x2) / 2, by + barH / 2 + 1, p, {
        size: compact ? 13 : 15, font: FONT_MONO, color: PALETTE.sage, weight: 700, align: 'center', maxW: x2 - x1 - 8,
      })
    }
  })
  return {}
}

// =============================================================================
// 4. hash-complement — Input items -> Hash buckets with curved lookup arrows
// =============================================================================
function renderHashComplement(ctx, spec, rect, p, { track, compact = false } = {}) {
  const items = spec.items || []
  const buckets = spec.buckets || []
  const topY = rect.y + rect.h * 0.24
  const botY = rect.y + rect.h * 0.76
  const itemW = Math.min(compact ? 64 : 82, (rect.w - 40 - (items.length - 1) * 12) / Math.max(1, items.length))
  const itemH = compact ? 38 : 48
  const itemTotal = items.length * itemW + (items.length - 1) * 12
  const itemX0 = rect.x + (rect.w - itemTotal) / 2

  const itemCoords = items.map((val, i) => {
    const cx = itemX0 + i * (itemW + 12) + itemW / 2
    const active = spec.activeIdx === i
    const tone = toneOf(active ? 'coral' : 'sand')
    markerWash(ctx, cx - itemW / 2, topY - itemH / 2, itemW, itemH, p, { color: tone.wash, offsetX: 3, offsetY: 3, seed: 500 + i })
    track?.(handRect(ctx, cx - itemW / 2, topY - itemH / 2, itemW, itemH, p, { color: tone.stroke, width: active ? 2.8 : 2.3, seed: 510 + i }))
    sketchText(ctx, String(val), cx, topY + 1, p, { size: compact ? 16 : 20, font: FONT_MONO, color: active ? PALETTE.coral : PALETTE.graphite, weight: 700, align: 'center', maxW: itemW - 8 })
    return [cx, topY + itemH / 2]
  })

  const bGap = 12
  const bW = Math.min(compact ? 112 : 138, (rect.w - 30 - (buckets.length - 1) * bGap) / Math.max(1, buckets.length))
  const bH = compact ? 42 : 52
  const bTotal = buckets.length * bW + (buckets.length - 1) * bGap
  const bX0 = rect.x + (rect.w - bTotal) / 2

  const bCoords = buckets.map((b, i) => {
    const cx = bX0 + i * (bW + bGap) + bW / 2
    const tone = toneOf(b.hit ? 'mustard' : 'sky')
    markerWash(ctx, cx - bW / 2, botY - bH / 2, bW, bH, p, { color: tone.wash, offsetX: 3, offsetY: 3, seed: 520 + i })
    track?.(handRect(ctx, cx - bW / 2, botY - bH / 2, bW, bH, p, { color: b.hit ? PALETTE.coral : tone.stroke, width: b.hit ? 2.9 : 2.2, seed: 530 + i }))
    sketchText(ctx, `${b.key} → ${b.val}`, cx, botY + 1, p, {
      size: compact ? 14 : 16.5, font: FONT_MONO, color: b.hit ? PALETTE.coral : PALETTE.graphite, weight: 700, align: 'center', maxW: bW - 10,
    })
    return [cx, botY - bH / 2]
  })

  ;(spec.links || []).forEach((lk, i) => {
    const src = itemCoords[lk.itemIdx], dst = bCoords[lk.bucketIdx]
    if (!src || !dst) return
    const col = lk.hit ? PALETTE.coral : PALETTE.skyDeep
    track?.(drawCurvedArrow(ctx, src[0], src[1] + 4, dst[0], dst[1] - 4, (i % 2 === 0 ? -18 : 18), p, { color: col, width: 2.5, dashed: !lk.hit, seed: 540 + i }))
    if (lk.label) {
      pillText(ctx, lk.label, (src[0] + dst[0]) / 2, (src[1] + dst[1]) / 2, p, { size: compact ? 13.5 : 16, font: FONT_HAND, color: col, weight: 700 })
    }
  })
  return {}
}

// =============================================================================
// 5. linked-nodes — 1-2 node chains, Y-merge, cycle loop, rewire/cut/random, optional mapBox (#146)
// =============================================================================
function renderLinkedNodes(ctx, spec, rect, p, { track, compact = false } = {}) {
  const lanes = spec.lanes || []
  const hasMap = Array.isArray(spec.mapBox) && spec.mapBox.length > 0
  const maxNodes = Math.max(1, ...lanes.map(l => (l.offset || 0) + (l.nodes?.length || 0)))
  const labelW = lanes.some(l => l.label) ? (compact ? 48 : 66) : 16
  const availW = rect.w - labelW - 24
  const pitch = Math.min(compact ? 78 : 104, availW / maxNodes)
  const rad = lanes.length >= 3
    ? Math.min(compact ? 15 : 19, pitch * 0.28)
    : Math.min(compact ? 19 : 24, pitch * 0.32)
  const x0 = rect.x + labelW + (availW - pitch * (maxNodes - 1)) / 2

  const mapAreaH = hasMap ? (compact ? 54 : 68) : 0
  const laneSpanH = rect.h - mapAreaH
  const laneYs = lanes.length === 1
    ? [rect.y + mapAreaH + laneSpanH * 0.50]
    : lanes.length === 2
      ? [rect.y + mapAreaH + laneSpanH * 0.30, rect.y + mapAreaH + laneSpanH * 0.72]
      : [rect.y + mapAreaH + laneSpanH * 0.18, rect.y + mapAreaH + laneSpanH * 0.50, rect.y + mapAreaH + laneSpanH * 0.82]

  const coords = new Map() // "lane,idx" -> [cx, cy]
  const cutEdges = new Set((spec.edges || []).filter(e => e.kind === 'cut').map(e => `${e.from[0]},${e.from[1]}->${e.to[0]},${e.to[1]}`))

  lanes.forEach((lane, li) => {
    const cy = laneYs[li]
    const off = lane.offset || 0
    if (lane.label) {
      sketchText(ctx, lane.label, x0 + off * pitch - rad - 12, cy, p, {
        size: compact ? 14 : 16, font: FONT_HAND, color: PALETTE.graphiteSoft, weight: 700, align: 'right', maxW: labelW,
      })
    }
    ;(lane.nodes || []).forEach((val, ni) => {
      const cx = x0 + (off + ni) * pitch
      coords.set(`${li},${ni}`, [cx, cy])
      if (ni > 0) {
        const [px, py] = coords.get(`${li},${ni - 1}`)
        const isCut = cutEdges.has(`${li},${ni - 1}->${li},${ni}`)
        handArrow(ctx, px + rad + 3, py, cx - rad - 4, cy, p, {
          color: PALETTE.graphiteSoft,
          width: 2.2, headLen: 8, dashed: isCut, seed: 600 + li * 20 + ni,
        })
        if (isCut) drawSmallX(ctx, (px + cx) / 2, cy, 8, p, PALETTE.coral, 615 + ni)
      }
      const tone = toneOf(lane.tones?.[ni] || 'sand')
      paperCircleKnockout(ctx, cx, cy, rad)
      circleWash(ctx, cx, cy, rad, p, { color: tone.wash, offsetX: 2.5, offsetY: 2.5, seed: 620 + li * 20 + ni })
      track?.(handCircle(ctx, cx, cy, rad, rad, p, { color: tone.stroke, width: 2.5, seed: 640 + li * 20 + ni }))
      sketchText(ctx, String(val), cx, cy + 1, p, {
        size: compact ? 15 : 18, font: FONT_MONO, color: PALETTE.graphite, weight: 700, align: 'center', maxW: rad * 1.75,
      })
    })
  })

  // Special edges (rewire / cycle / random)
  ;(spec.edges || []).forEach((e, i) => {
    if (e.kind === 'cut') return
    const a = coords.get(`${e.from[0]},${e.from[1]}`)
    const b = coords.get(`${e.to[0]},${e.to[1]}`)
    if (!a || !b) return
    if (e.kind === 'cycle') {
      const dirSign = a[0] > b[0] ? -1 : 1
      const bend = dirSign * (compact ? 54 : 78)
      track?.(drawCurvedArrow(ctx, a[0], a[1] + rad + 2, b[0], b[1] + rad + 4, bend, p, { color: PALETTE.coral, width: 2.7, seed: 660 + i }))
      if (e.label) pillText(ctx, e.label, (a[0] + b[0]) / 2, a[1] + rad + Math.abs(bend) * 0.62, p, { size: compact ? 13.5 : 16, font: FONT_HAND, color: PALETTE.coral, weight: 700 })
    } else if (e.kind === 'rewire') {
      const dirSign = a[0] > b[0] ? 1 : -1
      const bend = dirSign * (compact ? 40 : 54)
      track?.(drawCurvedArrow(ctx, a[0], a[1] - rad - 2, b[0], b[1] - rad - 4, bend, p, { color: PALETTE.coral, width: 2.7, seed: 670 + i }))
      if (e.label) pillText(ctx, e.label, (a[0] + b[0]) / 2, a[1] - rad - Math.abs(bend) * 0.58, p, { size: compact ? 13.5 : 15.5, font: FONT_HAND, color: PALETTE.coral, weight: 700 })
    } else if (e.kind === 'random') {
      const dirSign = a[0] > b[0] ? 1 : -1
      const bend = dirSign * (compact ? 38 : 52)
      drawCurvedArrow(ctx, a[0], a[1] - rad - 2, b[0], b[1] - rad - 4, bend, p, { color: PALETTE.plum, width: 2.2, dashed: true, seed: 680 + i })
      if (e.label) pillText(ctx, e.label, (a[0] + b[0]) / 2, a[1] - rad - Math.abs(bend) * 0.56, p, { size: compact ? 13 : 14.5, font: FONT_HAND, color: PALETTE.plum, weight: 700 })
    }
  })

  // Optional HashMap strip above linked list (#146 LRU / #138 Copy Random List)
  if (hasMap) {
    const mW = Math.min(compact ? 82 : 100, (rect.w - 50) / spec.mapBox.length - 10)
    const mH = compact ? 30 : 34
    const my = rect.y + mH / 2 + 6
    const mTotal = spec.mapBox.length * mW + (spec.mapBox.length - 1) * 10
    const mx0 = rect.x + (rect.w - mTotal) / 2
    spec.mapBox.forEach((m, i) => {
      const cx = mx0 + i * (mW + 10) + mW / 2
      markerWash(ctx, cx - mW / 2, my - mH / 2, mW, mH, p, { color: PALETTE.mustardSoft, offsetX: 2, offsetY: 2, seed: 690 + i })
      handRect(ctx, cx - mW / 2, my - mH / 2, mW, mH, p, { color: PALETTE.graphite, width: 2.0, seed: 695 + i })
      sketchText(ctx, m.k, cx, my + 1, p, { size: compact ? 13.5 : 15, font: FONT_MONO, color: PALETTE.graphite, weight: 700, align: 'center', maxW: mW - 8 })
      const dst = coords.get(`${m.to[0]},${m.to[1]}`)
      if (dst) handArrow(ctx, cx, my + mH / 2 + 2, dst[0], dst[1] - rad - 3, p, { color: PALETTE.skyDeep, width: 1.9, dashed: true, headLen: 7, seed: 700 + i })
    })
  }

  // Named pointers
  ;(spec.pointers || []).forEach((pt, i) => {
    const c = coords.get(`${pt.at[0]},${pt.at[1]}`)
    if (!c) return
    const above = pt.at[0] === 0 && !hasMap
    const py = above ? c[1] - rad - 24 : c[1] + rad + 24
    pillText(ctx, pt.tag, c[0], py, p, { size: compact ? 13.5 : 15.5, font: FONT_HAND, color: PALETTE.coral, weight: 700 })
    handArrow(ctx, c[0], above ? py + 11 : py - 11, c[0], above ? c[1] - rad - 2 : c[1] + rad + 2, p, { color: PALETTE.coral, width: 2.1, headLen: 7, seed: 710 + i })
  })

  if (spec.brace) {
    const a = coords.get(`${spec.brace.from[0]},${spec.brace.from[1]}`)
    const b = coords.get(`${spec.brace.to[0]},${spec.brace.to[1]}`)
    if (a && b) {
      const by = Math.max(a[1], b[1]) + rad + (compact ? 14 : 20)
      handBracket(ctx, a[0], b[0], by, 13, 'down', p, { color: PALETTE.skyDeep, width: 2.3, seed: 720 })
      pillText(ctx, spec.brace.label, (a[0] + b[0]) / 2, by + 24, p, { size: compact ? 13.5 : 16, font: FONT_HAND, color: PALETTE.skyDeep, weight: 700 })
    }
  }
  return {}
}

// =============================================================================
// 6. tree-paths — Binary tree / Trie with edge labels, highlight path tubes, node badges, sight rays
// =============================================================================
function renderTreePaths(ctx, spec, rect, p, { track, compact = false } = {}) {
  const nodes = spec.nodes || []
  const maxIdx = nodes.reduce((m, v, i) => (v != null ? i : m), 0)
  const levels = Math.min(4, Math.floor(Math.log2(maxIdx + 1)) + 1)
  const gapY = (rect.h - 46) / Math.max(1, levels - 1 + 0.5)
  const rad = Math.min(compact ? 17 : 22, gapY * 0.36)
  const topY = rect.y + rad + 16
  const spread = Math.min(rect.w * 0.44, (compact ? 170 : 250))

  const coord = i => {
    const lv = Math.floor(Math.log2(i + 1))
    const pos = i - (2 ** lv - 1)
    const count = 2 ** lv
    const span = spread * 2
    const x = rect.x + rect.w / 2 + ((pos + 0.5) / count - 0.5) * span
    const y = topY + lv * gapY
    return [x, y]
  }

  // Highlight path tubes underneath nodes (great for #124, #437, #543, #236!)
  const deferredLabels = []
  ;(spec.paths || []).forEach((pa, pi) => {
    const pts = (pa.indices || []).filter(i => nodes[i] != null).map(coord)
    if (pts.length >= 2) {
      const tone = toneOf(pa.tone || 'sage')
      ctx.save()
      ctx.globalCompositeOperation = 'multiply'
      handPolyline(ctx, pts, p, { color: tone.wash, width: rad * 1.35, wobble: 0.5, seed: 730 + pi })
      ctx.restore()
      track?.(handPolyline(ctx, pts, p, { color: tone.stroke, width: 3.0, wobble: 0.6, seed: 735 + pi }))
      if (pa.label) {
        const s0 = pts[0], s1 = pts[1]
        const mx = (s0[0] + s1[0]) / 2, my = (s0[1] + s1[1]) / 2
        const dx = s1[0] - s0[0], dy = s1[1] - s0[1]
        const dl = Math.hypot(dx, dy) || 1
        // Offset cleanly along edge normal (outward from tree center) so label never sits on edge
        const side = mx >= rect.x + rect.w / 2 ? 1 : -1
        const nx = (-dy / dl) * side, ny = (dx / dl) * side
        const lx = clamp(mx + nx * 24, rect.x + 56, rect.x + rect.w - 56)
        const ly = clamp(my + ny * 18 - 6, rect.y + 14, rect.y + rect.h - 14)
        deferredLabels.push({ text: pa.label, x: lx, y: ly, size: compact ? 13 : 15, font: FONT_HAND, color: tone.text })
      }
    }
  })

  // Edges (+ optional Trie edge labels deferred after node knock-outs)
  nodes.forEach((val, i) => {
    if (i === 0 || val == null || nodes[(i - 1) >> 1] == null) return
    const [x, y] = coord(i), [px, py] = coord((i - 1) >> 1)
    const ang = Math.atan2(y - py, x - px)
    handLine(ctx, px + Math.cos(ang) * rad, py + Math.sin(ang) * rad, x - Math.cos(ang) * rad, y - Math.sin(ang) * rad, p, {
      color: PALETTE.graphiteSoft, width: 2.1, seed: 740 + i,
    })
    if (spec.edgeLabels?.[i]) {
      deferredLabels.push({ text: spec.edgeLabels[i], x: (x + px) / 2, y: (y + py) / 2, size: compact ? 13 : 15, font: FONT_MONO, color: PALETTE.skyDeep })
    }
  })

  // Nodes + badges
  nodes.forEach((val, i) => {
    if (val == null) return
    const [cx, cy] = coord(i)
    const tone = toneOf(spec.tones?.[i] || 'sand')
    paperCircleKnockout(ctx, cx, cy, rad)
    circleWash(ctx, cx, cy, rad, p, { color: tone.wash, offsetX: 2.5, offsetY: 2.5, seed: 760 + i })
    track?.(handCircle(ctx, cx, cy, rad, rad, p, { color: tone.stroke, width: 2.5, seed: 780 + i }))
    sketchText(ctx, String(val), cx, cy + 1, p, {
      size: compact ? 14 : 17, font: FONT_MONO, color: PALETTE.graphite, weight: 700, align: 'center', maxW: rad * 1.7,
    })
    if (spec.badges?.[i]) {
      const isRight = i > 0 && i % 2 === 0
      pillText(ctx, spec.badges[i], cx + (isRight ? rad + 12 : -rad - 12), cy, p, {
        size: compact ? 12.5 : 14.5, font: FONT_HAND, color: tone.stroke === PALETTE.graphite ? PALETTE.coral : tone.text,
        weight: 700, align: isRight ? 'left' : 'right', maxW: 120,
      })
    }
  })

  // Path & Trie edge labels drawn AFTER node knock-outs so circles never slice them
  for (const lb of deferredLabels) {
    pillText(ctx, lb.text, lb.x, lb.y, p, { size: lb.size, font: lb.font, color: lb.color, weight: 700 })
  }

  // Right-side sight rays (#199 Right Side View)
  if (spec.sightRays) {
    for (let lv = 0; lv < levels; lv++) {
      let rightmost = -1
      const s = 2 ** lv - 1, e = Math.min(nodes.length - 1, 2 ** (lv + 1) - 2)
      for (let i = s; i <= e; i++) if (nodes[i] != null) rightmost = i
      if (rightmost >= 0) {
        const [tx, ty] = coord(rightmost)
        handArrow(ctx, rect.x + rect.w - 14, ty, tx + rad + 8, ty, p, { color: PALETTE.coral, width: 2.5, headLen: 9, seed: 795 + lv })
      }
    }
  }
  return {}
}

// =============================================================================
// 7. decision-tree — Backtracking / DP choice & pruning tree (max depth 2 below root)
// =============================================================================
function renderDecisionTree(ctx, spec, rect, p, { track, compact = false } = {}) {
  const childrenOf = id => (spec.nodes || []).filter(n => n.parent === id)
  const lv1 = childrenOf('root')
  const rootPos = [rect.x + rect.w / 2, rect.y + (compact ? 28 : 34)]
  const hasLv2 = lv1.some(n => childrenOf(n.id).length > 0)
  const y1 = rect.y + (hasLv2 ? rect.h * 0.46 : rect.h * 0.72)
  const y2 = rect.y + rect.h * 0.84
  const boxW = compact ? 74 : 92
  const boxH = compact ? 30 : 36

  // Draw root
  markerWash(ctx, rootPos[0] - boxW * 0.6, rootPos[1] - boxH / 2, boxW * 1.2, boxH, p, { color: PALETTE.skyWash, offsetX: 2.5, offsetY: 2.5, seed: 801 })
  track?.(handRect(ctx, rootPos[0] - boxW * 0.6, rootPos[1] - boxH / 2, boxW * 1.2, boxH, p, { color: PALETTE.skyDeep, width: 2.5, seed: 802 }))
  sketchText(ctx, spec.root || '[]', rootPos[0], rootPos[1] + 1, p, { size: compact ? 14 : 16.5, font: FONT_MONO, color: PALETTE.graphite, weight: 700, align: 'center', maxW: boxW * 1.1 })

  // Allocate horizontal slots proportionally to leaf counts
  const leafCount = n => Math.max(1, childrenOf(n.id).length)
  const totalLeaves = Math.max(1, lv1.reduce((s, n) => s + leafCount(n), 0))
  const padX = 24
  const slotW = (rect.w - padX * 2) / totalLeaves
  let curSlot = 0

  lv1.forEach((n1, i) => {
    const cnt = leafCount(n1)
    const x1 = rect.x + padX + (curSlot + cnt / 2) * slotW
    const st1 = n1.state || 'normal'
    const col1 = st1 === 'hit' ? PALETTE.sage : st1 === 'pruned' ? PALETTE.coral : PALETTE.graphiteSoft
    handLine(ctx, rootPos[0], rootPos[1] + boxH / 2, x1, y1 - boxH / 2, p, { color: col1, width: 2.1, dashed: st1 === 'pruned', seed: 810 + i })
    if (n1.edge) {
      const ex = lerp(rootPos[0], x1, st1 === 'pruned' ? 0.38 : 0.5)
      const ey = lerp(rootPos[1] + boxH / 2, y1 - boxH / 2, st1 === 'pruned' ? 0.38 : 0.5)
      pillText(ctx, n1.edge, ex, ey, p, { size: compact ? 12.5 : 14, font: FONT_HAND, color: col1, weight: 700 })
    }
    if (st1 === 'pruned') {
      const xx = lerp(rootPos[0], x1, 0.78), xy = lerp(rootPos[1] + boxH / 2, y1 - boxH / 2, 0.78)
      drawSmallX(ctx, xx, xy, 7, p, PALETTE.coral, 815 + i)
    }

    const t1 = toneOf(st1 === 'hit' ? 'sage' : st1 === 'pruned' ? 'coral' : 'sand')
    const w1 = Math.min(boxW, Math.max(54, slotW * cnt - 10))
    markerWash(ctx, x1 - w1 / 2, y1 - boxH / 2, w1, boxH, p, { color: t1.wash, offsetX: 2, offsetY: 2, seed: 820 + i })
    track?.(handRect(ctx, x1 - w1 / 2, y1 - boxH / 2, w1, boxH, p, { color: t1.stroke, width: 2.3, seed: 825 + i }))
    sketchText(ctx, n1.label, x1, y1 + 1, p, { size: compact ? 13.5 : 15.5, font: FONT_MONO, color: t1.text, weight: 700, align: 'center', maxW: w1 - 8 })

    const kids = childrenOf(n1.id)
    kids.forEach((n2, j) => {
      const x2 = rect.x + padX + (curSlot + j + 0.5) * slotW
      const st2 = n2.state || 'normal'
      const col2 = st2 === 'hit' ? PALETTE.sage : st2 === 'pruned' ? PALETTE.coral : PALETTE.graphiteSoft
      handLine(ctx, x1, y1 + boxH / 2, x2, y2 - boxH / 2, p, { color: col2, width: 2.0, dashed: st2 === 'pruned', seed: 830 + i * 10 + j })
      if (n2.edge) pillText(ctx, n2.edge, (x1 + x2) / 2, (y1 + y2) / 2, p, { size: compact ? 12 : 13.5, font: FONT_HAND, color: col2, weight: 700 })
      const t2 = toneOf(st2 === 'hit' ? 'sage' : st2 === 'pruned' ? 'coral' : 'sand')
      const w2 = Math.min(boxW, Math.max(52, slotW - 8))
      markerWash(ctx, x2 - w2 / 2, y2 - boxH / 2, w2, boxH, p, { color: t2.wash, offsetX: 2, offsetY: 2, seed: 840 + i * 10 + j })
      handRect(ctx, x2 - w2 / 2, y2 - boxH / 2, w2, boxH, p, { color: t2.stroke, width: 2.2, seed: 850 + i * 10 + j })
      sketchText(ctx, n2.label + (st2 === 'hit' ? ' ✓' : st2 === 'pruned' ? ' ✕' : ''), x2, y2 + 1, p, {
        size: compact ? 13 : 14.5, font: FONT_MONO, color: t2.text, weight: 700, align: 'center', maxW: w2 - 6,
      })
    })
    curSlot += cnt
  })
  return {}
}

// =============================================================================
// 8. matrix-flow — 2D Grid + DP dependency stencil / spiral arrows / row-col-diag elimination
// =============================================================================
function renderMatrixFlow(ctx, spec, rect, p, { track, compact = false } = {}) {
  const grid = spec.grid || [[1, 2], [3, 4]]
  const nr = grid.length, nc = Math.max(1, ...grid.map(r => r.length))
  const hasAxes = Boolean(spec.axes?.rows || spec.axes?.cols)
  const padL = hasAxes ? 36 : 16
  const padT = hasAxes ? 32 : 14
  const padB = (spec.crossed || []).some(c => c.kind === 'col') ? 28 : 18
  const cell = Math.min(compact ? 48 : 62, (rect.w - padL - 20) / nc, (rect.h - padT - padB) / nr)
  const x0 = rect.x + padL + (rect.w - padL - 20 - cell * nc) / 2
  const y0 = rect.y + padT + (rect.h - padT - padB - cell * nr) / 2
  const center = (r, c) => [x0 + (c + 0.5) * cell, y0 + (r + 0.5) * cell]

  if (spec.axes?.cols) {
    spec.axes.cols.slice(0, nc).forEach((lbl, c) => {
      sketchText(ctx, String(lbl), x0 + (c + 0.5) * cell, y0 - 16, p, { size: compact ? 13.5 : 15.5, font: FONT_MONO, color: PALETTE.skyDeep, weight: 700, align: 'center' })
    })
  }
  if (spec.axes?.rows) {
    spec.axes.rows.slice(0, nr).forEach((lbl, r) => {
      sketchText(ctx, String(lbl), x0 - 16, y0 + (r + 0.5) * cell, p, { size: compact ? 13.5 : 15.5, font: FONT_MONO, color: PALETTE.skyDeep, weight: 700, align: 'right' })
    })
  }

  grid.forEach((row, r) => row.forEach((val, c) => {
    const [cx, cy] = center(r, c)
    const tone = toneOf(spec.tones?.[`${r},${c}`] || 'sand')
    const s = cell - 6
    markerWash(ctx, cx - s / 2, cy - s / 2, s, s, p, { color: tone.wash, offsetX: 2.5, offsetY: 2.5, seed: 900 + r * 10 + c })
    track?.(handRect(ctx, cx - s / 2, cy - s / 2, s, s, p, { color: tone.stroke, width: 2.2, seed: 920 + r * 10 + c }))
    sketchText(ctx, String(val), cx, cy + 1, p, { size: compact ? 15 : 18.5, font: FONT_MONO, color: PALETTE.graphite, weight: 700, align: 'center', maxW: s - 6 })
  }))

  // Crossed rows / cols / diagonals (#240, #73, #51) — soft offset band + margin ✕ so digits & arrows stay clear!
  const hasCrossed = (spec.crossed || []).length > 0
  ;(spec.crossed || []).forEach((cr, i) => {
    if (cr.kind === 'row' && cr.index >= 0 && cr.index < nr) {
      const y = y0 + (cr.index + 0.5) * cell + cell * 0.22
      markerWash(ctx, x0, y0 + cr.index * cell + 3, nc * cell, cell - 6, p, { color: 'rgba(216, 90, 66, 0.14)', offsetX: 0, offsetY: 0, seed: 938 + i })
      handLine(ctx, x0 - 4, y, x0 + nc * cell + 4, y, p, { color: PALETTE.coral, width: 2.2, dashed: true, alpha: 0.78, seed: 940 + i })
      drawSmallX(ctx, x0 + nc * cell + 14, y0 + (cr.index + 0.5) * cell, 6.5, p, PALETTE.coral, 942 + i)
    } else if (cr.kind === 'col' && cr.index >= 0 && cr.index < nc) {
      const x = x0 + (cr.index + 0.5) * cell + cell * 0.22
      markerWash(ctx, x0 + cr.index * cell + 3, y0, cell - 6, nr * cell, p, { color: 'rgba(216, 90, 66, 0.14)', offsetX: 0, offsetY: 0, seed: 943 + i })
      handLine(ctx, x, y0 - 4, x, y0 + nr * cell + 4, p, { color: PALETTE.coral, width: 2.2, dashed: true, alpha: 0.78, seed: 945 + i })
      drawSmallX(ctx, x0 + (cr.index + 0.5) * cell, y0 + nr * cell + 14, 6.5, p, PALETTE.coral, 947 + i)
    } else if (cr.kind === 'diag') {
      handLine(ctx, x0, y0, x0 + Math.min(nr, nc) * cell, y0 + Math.min(nr, nc) * cell, p, { color: PALETTE.coral, width: 2.6, dashed: true, alpha: 0.68, seed: 950 + i })
    }
  })

  // Dependency / flow arrows
  ;(spec.arrows || []).forEach((a, i) => {
    const [x1, y1] = center(a.from[0], a.from[1])
    const [x2, y2] = center(a.to[0], a.to[1])
    const ang = Math.atan2(y2 - y1, x2 - x1)
    const trim = cell * 0.34
    const tone = toneOf(a.tone || 'coral')
    const sx = x1 + Math.cos(ang) * trim, sy = y1 + Math.sin(ang) * trim
    const ex = x2 - Math.cos(ang) * trim, ey = y2 - Math.sin(ang) * trim
    if (hasCrossed && (a.from[0] === a.to[0] || a.from[1] === a.to[1])) {
      track?.(drawCurvedArrow(ctx, sx, sy, ex, ey, -11, p, { color: tone.stroke, width: 2.5, headLen: 9, seed: 960 + i }))
    } else {
      track?.(handArrow(ctx, sx, sy, ex, ey, p, { color: tone.stroke, width: 2.6, headLen: 9, seed: 960 + i }))
    }
  })
  return {}
}

// =============================================================================
// 9. stack-queue-machine — Open stack bucket, monotonic deque pipe, or paired min-stack
// =============================================================================
function renderStackQueueMachine(ctx, spec, rect, p, { track, compact = false } = {}) {
  const mode = spec.mode || 'stack'
  const slots = spec.slots || []

  if (mode === 'deque') {
    // Horizontal open-ended pipe (front on left, back on right)
    const pipeY = rect.y + rect.h * 0.50
    const pipeH = compact ? 52 : 66
    const pipeW = Math.min(rect.w - 84, 440)
    const px = rect.x + (rect.w - pipeW) / 2
    handLine(ctx, px, pipeY - pipeH / 2, px + pipeW, pipeY - pipeH / 2, p, { color: PALETTE.graphite, width: 2.8, seed: 1001 })
    handLine(ctx, px, pipeY + pipeH / 2, px + pipeW, pipeY + pipeH / 2, p, { color: PALETTE.graphite, width: 2.8, seed: 1002 })
    sketchText(ctx, '← 队头最大值', px, pipeY - pipeH / 2 - 18, p, { size: compact ? 13 : 15, font: FONT_HAND, color: PALETTE.sage, weight: 700, align: 'left' })
    sketchText(ctx, '队尾入队/淘汰 →', px + pipeW, pipeY - pipeH / 2 - 18, p, { size: compact ? 13 : 15, font: FONT_HAND, color: PALETTE.coral, weight: 700, align: 'right' })

    const sW = Math.min(compact ? 72 : 90, (pipeW - 24) / Math.max(1, slots.length) - 8)
    slots.forEach((sl, i) => {
      const cx = px + 18 + i * (sW + 8) + sW / 2
      const tone = toneOf(sl.tone || (i === 0 ? 'sage' : 'sand'))
      markerWash(ctx, cx - sW / 2, pipeY - pipeH / 2 + 7, sW, pipeH - 14, p, { color: tone.wash, offsetX: 2, offsetY: 2, seed: 1010 + i })
      track?.(handRect(ctx, cx - sW / 2, pipeY - pipeH / 2 + 7, sW, pipeH - 14, p, { color: tone.stroke, width: 2.3, seed: 1015 + i }))
      sketchText(ctx, sl.val, cx, pipeY + (sl.sub ? -5 : 1), p, { size: compact ? 15 : 18, font: FONT_MONO, color: PALETTE.graphite, weight: 700, align: 'center', maxW: sW - 6 })
      if (sl.sub) sketchText(ctx, sl.sub, cx, pipeY + 14, p, { size: compact ? 11.5 : 13, font: FONT_MONO, color: PALETTE.graphiteSoft, align: 'center', maxW: sW - 6 })
    })
  } else {
    // Vertical open-top U-shaped stack bucket (supports paired min-stack columns too!)
    const isMin = mode === 'min-stack'
    const buckW = isMin ? (compact ? 176 : 220) : (compact ? 124 : 154)
    const buckH = Math.min(rect.h - 40, compact ? 162 : 210)
    const bx = rect.x + rect.w * 0.36 - buckW / 2
    const by = rect.y + rect.h - buckH - 14
    track?.(handPolyline(ctx, [[bx, by], [bx, by + buckH], [bx + buckW, by + buckH], [bx + buckW, by]], p, { color: PALETTE.graphite, width: 3.0, seed: 1020 }))
    if (isMin) {
      handLine(ctx, bx + buckW / 2, by + 6, bx + buckW / 2, by + buckH, p, { color: PALETTE.construction, width: 1.8, dashed: true, seed: 1021 })
      sketchText(ctx, '主栈值', bx + buckW * 0.25, by - 14, p, { size: compact ? 13 : 15, font: FONT_HAND, color: PALETTE.graphiteSoft, weight: 700, align: 'center' })
      sketchText(ctx, '同步最小', bx + buckW * 0.75, by - 14, p, { size: compact ? 13 : 15, font: FONT_HAND, color: PALETTE.skyDeep, weight: 700, align: 'center' })
    }
    const slotH = Math.min(compact ? 32 : 40, (buckH - 16) / Math.max(1, slots.length) - 5)
    slots.forEach((sl, i) => {
      const sy = by + buckH - 10 - (i + 1) * (slotH + 5) + 5
      const tone = toneOf(sl.tone || (i === slots.length - 1 ? 'mustard' : 'sand'))
      markerWash(ctx, bx + 8, sy, buckW - 16, slotH, p, { color: tone.wash, offsetX: 2, offsetY: 2, seed: 1025 + i })
      handRect(ctx, bx + 8, sy, buckW - 16, slotH, p, { color: tone.stroke, width: 2.2, seed: 1030 + i })
      if (isMin) {
        sketchText(ctx, sl.val, bx + buckW * 0.25, sy + slotH / 2 + 1, p, { size: compact ? 14.5 : 17, font: FONT_MONO, color: PALETTE.graphite, weight: 700, align: 'center' })
        sketchText(ctx, sl.sub || '', bx + buckW * 0.75, sy + slotH / 2 + 1, p, { size: compact ? 14.5 : 17, font: FONT_MONO, color: PALETTE.skyDeep, weight: 700, align: 'center' })
      } else {
        sketchText(ctx, sl.sub ? `${sl.val} (${sl.sub})` : sl.val, bx + buckW / 2, sy + slotH / 2 + 1, p, {
          size: compact ? 14 : 17, font: FONT_MONO, color: PALETTE.graphite, weight: 700, align: 'center', maxW: buckW - 22,
        })
      }
    })
    // Incoming & popped callouts on right side of bucket
    const rx = bx + buckW + 26
    if (spec.incoming) {
      const col = spec.incoming.action === 'evict' ? PALETTE.coral : PALETTE.sage
      pillText(ctx, `入: ${spec.incoming.val}`, rx + 54, by + 26, p, { size: compact ? 14 : 17, font: FONT_HAND, color: col, weight: 700 })
      drawCurvedArrow(ctx, rx + 30, by + 36, bx + buckW * 0.65, by + 18, -24, p, { color: col, width: 2.4, seed: 1040 })
    }
    ;(spec.popped || []).forEach((pop, pi) => {
      const py = by + (compact ? 86 : 112) + pi * 42
      pillText(ctx, `✕ 弹出 ${pop.val}：${pop.reason}`, rx, py, p, { size: compact ? 13 : 15.5, font: FONT_HAND, color: PALETTE.coral, weight: 700, align: 'left', maxW: rect.x + rect.w - rx - 8 })
    })
  }
  return {}
}

// =============================================================================
// 10. dual-heap-scale — Median balance pyramids OR Top-K min-heap gatekeeper
// =============================================================================
function renderDualHeapScale(ctx, spec, rect, p, { track, compact = false } = {}) {
  const drawPyramid = (cx, topY, w, h, info, seed) => {
    const tone = toneOf(info.tone || 'sky')
    const pts = [[cx, topY], [cx + w / 2, topY + h], [cx - w / 2, topY + h], [cx, topY]]
    ctx.save()
    ctx.globalCompositeOperation = 'multiply'
    ctx.fillStyle = tone.wash
    ctx.beginPath()
    ctx.moveTo(cx + 3, topY + 3)
    ctx.lineTo(cx + w / 2 + 3, topY + h + 3)
    ctx.lineTo(cx - w / 2 + 3, topY + h + 3)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
    track?.(handPolyline(ctx, pts, p, { color: tone.stroke, width: 2.7, seed }))
    sketchText(ctx, info.title, cx, topY - 16, p, { size: compact ? 14 : 16.5, font: FONT_HAND, color: tone.text, weight: 700, align: 'center' })
    const topCY = topY + h * 0.34
    if (info.rest?.length) {
      const items = info.rest.slice(0, 3)
      const childY = topY + h * 0.78
      const allShort = items.every(rv => String(rv).length <= 3)
      const span = Math.min(w * 0.66, items.length * (compact ? 42 : 52))
      items.forEach((rv, ri) => {
        const s = String(rv)
        const rx = items.length === 1 ? cx : cx + ((ri / (items.length - 1)) - 0.5) * span
        handLine(ctx, cx, topCY + 14, rx, childY - 13, p, { color: tone.stroke, width: 1.8, alpha: 0.65, seed: seed * 10 + ri })
        if (allShort) {
          const cr = compact ? 13 : 15
          paperCircleKnockout(ctx, rx, childY, cr)
          handCircle(ctx, rx, childY, cr, cr, p, { color: tone.stroke, width: 1.9, seed: seed * 15 + ri })
          sketchText(ctx, s, rx, childY + 1, p, { size: compact ? 13 : 14.5, font: FONT_MONO, color: PALETTE.graphite, weight: 700, align: 'center', maxW: cr * 1.8 })
        } else {
          pillText(ctx, s, rx, childY, p, { size: compact ? 12.5 : 14, font: FONT_HAND, color: PALETTE.graphite, weight: 700, maxW: Math.max(66, w * 0.44) })
        }
      })
    }
    pillText(ctx, info.top, cx, topCY, p, { size: compact ? 16 : 20, font: FONT_MONO, color: PALETTE.coral, weight: 700 })
  }

  const pyH = Math.min(compact ? 112 : 148, rect.h - 76)
  const pyW = Math.min(compact ? 148 : 196, rect.w * 0.36)
  const topY = rect.y + 34

  if (spec.mode === 'median-split' && spec.right) {
    const lx = rect.x + rect.w * 0.28
    const rx = rect.x + rect.w * 0.72
    drawPyramid(lx, topY, pyW, pyH, spec.left, 1101)
    drawPyramid(rx, topY, pyW, pyH, spec.right, 1102)
    handArrow(ctx, lx + pyW * 0.26, topY + pyH * 0.36, rx - pyW * 0.26, topY + pyH * 0.36, p, { color: PALETTE.coral, width: 2.4, dashed: true, seed: 1103 })
    pillText(ctx, '≤ 堆顶平分 ≤', (lx + rx) / 2, topY + pyH * 0.36 - 18, p, { size: compact ? 13 : 15, font: FONT_HAND, color: PALETTE.coral, weight: 700 })
  } else {
    const cx = rect.x + rect.w * 0.42
    drawPyramid(cx, topY, pyW * 1.1, pyH, spec.left, 1105)
    if (spec.right) {
      const rx = rect.x + rect.w * 0.78
      pillText(ctx, spec.right.title, rx, topY + 20, p, { size: compact ? 13.5 : 16, font: FONT_HAND, color: PALETTE.coral, weight: 700 })
      const topFs = compact ? 15 : 18
      sketchText(ctx, spec.right.top, rx, topY + 56, p, { size: topFs, font: FONT_MONO, color: PALETTE.graphite, weight: 700, align: 'center' })
      ctx.font = `700 ${topFs}px ${FONT_MONO}`
      const incW = ctx.measureText(String(spec.right.top ?? '')).width
      const arrowStartX = Math.min(rx - 26, rx - incW / 2 - 10)
      drawCurvedArrow(ctx, arrowStartX, topY + 56, cx + pyW * 0.32, topY + pyH * 0.36, -18, p, { color: PALETTE.coral, width: 2.4, seed: 1106 })
    }
  }

  if (spec.verdict) {
    pillText(ctx, spec.verdict, rect.x + rect.w / 2, rect.y + rect.h - 18, p, {
      size: compact ? 14 : 17, font: FONT_HAND, color: PALETTE.graphite, weight: 700, maxW: rect.w - 24,
    })
  }
  return {}
}

// =============================================================================
// 11. dag-schedule — 4x2 coarse-grid directed graph, cycle loop, topological peel
// =============================================================================
function renderDagSchedule(ctx, spec, rect, p, { track, compact = false } = {}) {
  const nodes = spec.nodes || []
  const maxCol = Math.max(1, ...nodes.map(n => n.col ?? 0))
  const maxRow = Math.max(0, ...nodes.map(n => n.row ?? 0))
  const padX = compact ? 42 : 58
  const padY = compact ? 36 : 46
  const xStep = (rect.w - padX * 2) / Math.max(1, maxCol)
  const yStep = maxRow === 0 ? 0 : (rect.h - padY * 2) / maxRow
  const rad = compact ? 19 : 25

  const pos = new Map()
  nodes.forEach(n => {
    const cx = rect.x + padX + (n.col ?? 0) * xStep
    const cy = maxRow === 0 ? rect.y + rect.h / 2 : rect.y + padY + (n.row ?? 0) * yStep
    pos.set(n.id, [cx, cy])
  })

  ;(spec.edges || []).forEach((e, i) => {
    const a = pos.get(e.from), b = pos.get(e.to)
    if (!a || !b) return
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0])
    const col = e.cycle ? PALETTE.coral : e.cut ? PALETTE.sage : PALETTE.graphiteSoft
    const x1 = a[0] + Math.cos(ang) * (rad + 3), y1 = a[1] + Math.sin(ang) * (rad + 3)
    const x2 = b[0] - Math.cos(ang) * (rad + 4), y2 = b[1] - Math.sin(ang) * (rad + 4)
    if (e.cycle) {
      track?.(drawCurvedArrow(ctx, x1, y1, x2, y2, 34, p, { color: col, width: 2.8, seed: 1150 + i }))
    } else {
      track?.(handArrow(ctx, x1, y1, x2, y2, p, { color: col, width: 2.3, dashed: Boolean(e.cut), headLen: 9, seed: 1150 + i }))
    }
  })

  nodes.forEach((n, i) => {
    const [cx, cy] = pos.get(n.id)
    const tone = toneOf(n.tone || 'sand')
    paperCircleKnockout(ctx, cx, cy, rad)
    circleWash(ctx, cx, cy, rad, p, { color: tone.wash, offsetX: 2.5, offsetY: 2.5, seed: 1170 + i })
    track?.(handCircle(ctx, cx, cy, rad, rad, p, { color: tone.stroke, width: 2.5, seed: 1180 + i }))
    sketchText(ctx, n.label, cx, cy + 1, p, { size: compact ? 14 : 17, font: FONT_MONO, color: PALETTE.graphite, weight: 700, align: 'center', maxW: rad * 1.7 })
    if (n.badge) {
      pillText(ctx, n.badge, cx, cy + rad + (compact ? 14 : 18), p, { size: compact ? 12.5 : 14, font: FONT_HAND, color: tone.text, weight: 700 })
    }
  })
  return {}
}

// =============================================================================
// Universal Dispatcher for Primitives #1..#11
// =============================================================================
export function renderStageVisual(ctx, spec, rect, p, opts = {}) {
  if (!spec || p <= 0) return null
  switch (spec.type) {
    case 'array-tape':          return renderArrayTape(ctx, spec, rect, p, opts)
    case 'bar-elevation':       return renderBarElevation(ctx, spec, rect, p, opts)
    case 'interval-timeline':   return renderIntervalTimeline(ctx, spec, rect, p, opts)
    case 'hash-complement':     return renderHashComplement(ctx, spec, rect, p, opts)
    case 'linked-nodes':        return renderLinkedNodes(ctx, spec, rect, p, opts)
    case 'tree-paths':          return renderTreePaths(ctx, spec, rect, p, opts)
    case 'decision-tree':       return renderDecisionTree(ctx, spec, rect, p, opts)
    case 'matrix-flow':         return renderMatrixFlow(ctx, spec, rect, p, opts)
    case 'stack-queue-machine': return renderStackQueueMachine(ctx, spec, rect, p, opts)
    case 'dual-heap-scale':     return renderDualHeapScale(ctx, spec, rect, p, opts)
    case 'dag-schedule':        return renderDagSchedule(ctx, spec, rect, p, opts)
    default:                    return null
  }
}

// =============================================================================
// Quadrant Composed Renderers (Z-Flow: Act 1 Q1, Act 2 Q2, Act 4 Q4)
// =============================================================================

/**
 * Q1 (Top-Left, world [140, 140]..[1220, 585]) — Act 1: Problem Intuition & Brute Bottleneck
 */
export function renderAct1Quad(ctx, q, fs, { t, a1c, titleStr, titleFontSize, track }) {
  const tA = a1c[0].start
  const tB = (a1c[1] || a1c[0]).start
  const tC = a1c.at(-1).start

  const pTitle = subProgress(t, tA, 0.85)
  const pHL = subProgress(t, tA + 0.35, 0.55)
  ctx.font = `700 ${titleFontSize}px ${FONT_HAND}`
  const titleW = Math.min(540, ctx.measureText(titleStr).width)
  track(highlighterSweep(ctx, 152, 152, titleW + 22, 32, pHL, PALETTE.mustardSoft, 11))
  track(sketchText(ctx, titleStr, 160, 166, pTitle, { size: titleFontSize, font: FONT_HAND, color: PALETTE.graphite, weight: 700, maxW: 540 }))
  track(handLine(ctx, 158, 196, 158 + titleW, 196, subProgress(t, tA + 0.55, 0.5), { color: PALETTE.coral, width: 3.6, seed: 12 }))
  // Badge strictly shows algorithm family + constraint scale (never repeats title!)
  sketchText(ctx, fs.act1.badge, 182 + titleW, 170, subProgress(t, tA + 0.7, 0.55), {
    size: 19, font: FONT_PEN, color: PALETTE.graphiteSoft, maxW: Math.max(180, 1020 - titleW),
  })

  // Left Stage: Goal line + Visual Problem Diagram + Optional Bottleneck Strip
  const pVis = subProgress(t, tA + 0.35, 1.0)
  const hasBottleneck = Array.isArray(fs.act1.bottleneck) && fs.act1.bottleneck.length > 0
  if (fs.act1.goal && pVis > 0) {
    sketchText(ctx, fs.act1.goal, 158, 228, pVis, { size: 19, font: FONT_HAND, color: PALETTE.graphiteSoft, weight: 700, maxW: 615 })
  }
  const stageRect = {
    x: 152,
    y: fs.act1.goal ? 246 : 224,
    w: 626,
    h: hasBottleneck ? 256 : 334,
  }
  if (fs.act1.visual && pVis > 0) {
    renderStageVisual(ctx, fs.act1.visual, stageRect, pVis, { track, compact: false })
  }
  if (hasBottleneck) {
    const pWarn = subProgress(t, tB + 0.1, 0.85)
    if (pWarn > 0) {
      markerWash(ctx, 156, 508, 616, 68, pWarn, { color: PALETTE.coralSoft, offsetX: 3.5, offsetY: 3.5, seed: 21 })
      handRect(ctx, 156, 508, 616, 68, pWarn, { color: PALETTE.coral, width: 2.3, seed: 22 })
      sketchText(ctx, fs.act1.bottleneck[0], 174, fs.act1.bottleneck[1] ? 530 : 542, pWarn, {
        size: 17.5, font: FONT_HAND, color: PALETTE.graphite, weight: 700, maxW: 580,
      })
      if (fs.act1.bottleneck[1]) {
        sketchText(ctx, fs.act1.bottleneck[1], 174, 557, pWarn, {
          size: 17, font: FONT_PEN, color: PALETTE.coral, weight: 700, maxW: 580,
        })
      }
    }
  }

  // Right Card: Brute-Force Approach (cross out the BAD METHOD, keep complexity cost 100% legible!)
  const brute = fs.act1.brute
  const pBrute = subProgress(t, tA + 0.55, 0.85)
  if (brute && pBrute > 0) {
    const bx = 804, by = 238, bw = 406, bh = 258
    markerWash(ctx, bx, by, bw, bh, pBrute, { color: PALETTE.sandWash, offsetX: 4, offsetY: 4, seed: 24 })
    track(handRect(ctx, bx, by, bw, bh, pBrute, { color: PALETTE.graphite, width: 2.6, seed: 25 }))
    sketchText(ctx, brute.title, bx + 24, by + 40, pBrute, { size: 24, font: FONT_HAND, color: PALETTE.graphite, weight: 700, maxW: bw - 108 })
    sketchText(ctx, brute.hint, bx + 24, by + 102, subProgress(t, tA + 0.85, 0.6), {
      size: 16, font: FONT_MONO, color: PALETTE.graphiteSoft, maxW: bw - 48,
    })
    // Complexity cost stays clean & prominent!
    markerWash(ctx, bx + 20, by + 150, bw - 40, 52, pBrute, { color: PALETTE.coralSoft, offsetX: 2.5, offsetY: 2.5, seed: 26 })
    handRect(ctx, bx + 20, by + 150, bw - 40, 52, pBrute, { color: PALETTE.coral, width: 2.1, seed: 27 })
    sketchText(ctx, brute.cost, bx + bw / 2, by + 176, pBrute, {
      size: 21, font: FONT_HAND, color: PALETTE.coral, weight: 700, align: 'center', maxW: bw - 56,
    })

    // Cross out the brute-force title cleanly on the final Act 1 beat (NEVER over cost!)
    const pCross = subProgress(t, tC + 0.15, 0.7)
    if (pCross > 0) {
      const costStr = String(brute.cost || '')
      const fullStr = `${costStr} ${brute.title || ''} ${brute.caption || ''}`
      const stamp = brute.tag
        || (/误判|错误|必错|漏掉/.test(costStr) ? '✕ WA'
          : /溢出|爆栈/.test(costStr) ? '✕ RE'
          : /超时|爆炸|指数|阶乘|10⁹|10¹⁰|10⁸|O\(n²\)|O\(n³\)|O\(2ⁿ\)|O\(n!\)|O\(\(mn\)²\)|O\(m²n²\)/.test(costStr) ? '✕ TLE'
          : /空间|原地|违禁|违规|禁用/.test(costStr) ? '✕ 空间'
          : /空间|原地|违禁|违规|禁用/.test(fullStr) && !/超时/.test(fullStr) ? '✕ 空间'
          : '✕ 次优')
      track(handLine(ctx, bx + 20, by + 42, bx + bw - 34, by + 38, pCross, { color: PALETTE.coral, width: 3.6, alpha: 0.75, seed: 28 }))
      pillText(ctx, stamp, bx + bw - 48, by + 26, pCross, { size: 17, font: FONT_MONO, color: PALETTE.coral, weight: 700 })
      if (brute.caption) {
        sketchText(ctx, brute.caption, bx + bw / 2, by + bh + 34, subProgress(t, tC + 0.45, 0.55), {
          size: 21, font: FONT_HAND, color: PALETTE.coral, weight: 700, align: 'center', maxW: bw,
        })
      }
    }
  }
}

/**
 * Q2 (Top-Right, world [1480, 140]..[2560, 585]) — Act 2: Visual Derivation & Core Invariant
 */
export function renderAct2Quad(ctx, q, fs, { t, a2c, track }) {
  const t2 = a2c[0].start
  const tMid = (a2c[1] || a2c[0]).start
  const tRule = a2c.at(-1).start

  ctx.font = `700 32px ${FONT_HAND}`
  const hW = Math.min(920, ctx.measureText(fs.act2.heading).width + 24)
  track(highlighterSweep(ctx, 1492, 144, hW, 30, subProgress(t, t2 + 0.1, 0.55), PALETTE.mustardSoft, 61))
  track(sketchText(ctx, fs.act2.heading, 1500, 158, subProgress(t, t2, 0.75), {
    size: 32, font: FONT_HAND, color: PALETTE.graphite, weight: 700, maxW: 1030,
  }))

  const hasSide = Boolean(fs.act2.sideCard)
  const stageRect = { x: 1492, y: 196, w: hasSide ? 688 : 1052, h: 286 }
  const pVis = subProgress(t, t2 + 0.2, 0.95)
  const info = renderStageVisual(ctx, fs.act2.visual, stageRect, pVis, { track, compact: false })

  if (hasSide) {
    const sc = fs.act2.sideCard
    const pSide = subProgress(t, tMid - 0.15, 0.9)
    if (pSide > 0) {
      const sx = 2202, sy = 204, sw = 344, sh = 266
      markerWash(ctx, sx, sy, sw, sh, pSide, { color: PALETTE.skyWash, offsetX: 4.5, offsetY: 4.5, seed: 69 })
      track(handRect(ctx, sx, sy, sw, sh, pSide, { color: PALETTE.skyDeep, width: 2.8, seed: 70 }))
      sketchText(ctx, sc.title, sx + sw / 2, sy + 32, pSide, {
        size: 22, font: FONT_HAND, color: PALETTE.skyDeep, weight: 700, align: 'center', maxW: sw - 24,
      })
      const rows = (sc.rows || []).slice(0, 4)
      const stepY = Math.min(48, (sh - 68) / Math.max(1, rows.length))
      rows.forEach((row, ri) => {
        const obj = typeof row === 'string' ? { text: row } : row
        const tone = toneOf(obj.tone || 'sand')
        sketchText(ctx, obj.text, sx + sw / 2, sy + 76 + ri * stepY, subProgress(t, tMid + ri * 0.18, 0.55), {
          size: obj.mono ? 19 : 18.5,
          font: obj.mono ? FONT_MONO : FONT_HAND,
          color: obj.tone ? tone.text : PALETTE.graphite,
          weight: 700,
          align: 'center',
          maxW: sw - 26,
        })
      })
      // Optional arrow from sideCard cleanly arching BELOW cut 4 to a cut anchor in stage
      if (sc.arrowTo != null && info?.cutAnchors?.[sc.arrowTo]) {
        const dst = info.cutAnchors[sc.arrowTo]
        drawCurvedArrow(ctx, sx - 4, sy + sh - 56, dst.x + 32, dst.y + 12, -34, subProgress(t, tMid + 0.45, 0.65), {
          color: PALETTE.coral, width: 2.6, seed: 72,
        })
      }
    }
  }

  // Bottom positive-invariant rule banner (strictly above world y=578 -> screen y <= 534!)
  const rb = fs.act2.ruleBanner
  const pRule = subProgress(t, tRule - 0.1, 0.85)
  if (rb && pRule > 0) {
    const tone = toneOf(rb.tone || 'mustard')
    markerWash(ctx, 1492, 496, 1054, 78, pRule, { color: tone.wash, offsetX: 4, offsetY: 4, seed: 73 })
    track(handRect(ctx, 1492, 496, 1054, 78, pRule, { color: tone.stroke, width: 2.8, seed: 74 }))
    sketchText(ctx, rb.text, 2019, 535, pRule, {
      size: 22.5, font: FONT_HAND, color: PALETTE.graphite, weight: 700, align: 'center', maxW: 1010,
    })
  }
}

/**
 * Q4 (Bottom-Right, world [1480, 920]..[2560, 1365]) — Act 4: Boundary Stress-Test & Line-Locked Bug Diff
 */
export function renderAct4Quad(ctx, q, fs, { t, a4c, track }) {
  const t4 = a4c[0].start
  const tFix = (a4c[1] || a4c[0]).start
  const bd = fs.act4.visual
  if (!bd) return

  ctx.font = `700 32px ${FONT_HAND}`
  const hW = Math.min(820, ctx.measureText(fs.act4.heading).width + 24)
  track(highlighterSweep(ctx, 1492, 924, hW, 30, subProgress(t, t4 + 0.1, 0.55), PALETTE.coralSoft, 91))
  track(sketchText(ctx, fs.act4.heading, 1500, 938, subProgress(t, t4, 0.75), {
    size: 32, font: FONT_HAND, color: PALETTE.graphite, weight: 700, maxW: 860,
  }))
  // Subtle factual tag in top-right corner (never boastful!)
  const tagTxt = q.personal?.stats?.failed > 0 ? '易错反例压测 · 曾踩坑复盘' : '边界反例压测'
  pillText(ctx, tagTxt, 2544, 938, subProgress(t, t4 + 0.2, 0.5), {
    size: 15.5, font: FONT_HAND, color: PALETTE.graphiteSoft, weight: 600, align: 'right',
  })

  // Left Panel (516 x 374): Counterexample Mini-Visual + Coral ✕ Fail Callout
  const pLeft = subProgress(t, t4 + 0.2, 0.9)
  if (pLeft > 0) {
    const lx = 1492, ly = 978, lw = 518, lh = 374
    markerWash(ctx, lx, ly, lw, lh, pLeft, { color: PALETTE.sandWash, offsetX: 4, offsetY: 4, seed: 92 })
    track(handRect(ctx, lx, ly, lw, lh, pLeft, { color: PALETTE.graphite, width: 2.6, seed: 93 }))
    sketchText(ctx, bd.caseTitle, lx + 20, ly + 30, pLeft, {
      size: 19, font: FONT_HAND, color: PALETTE.graphite, weight: 700, maxW: lw - 40,
    })
    handLine(ctx, lx + 16, ly + 52, lx + lw - 16, ly + 52, pLeft, { color: PALETTE.construction, width: 1.5, seed: 94 })

    if (bd.miniVisual) {
      renderStageVisual(ctx, bd.miniVisual, { x: lx + 14, y: ly + 60, w: lw - 28, h: 226 }, pLeft, { track, compact: true })
    }

    // Bottom coral ✕ failure callout bar
    markerWash(ctx, lx + 16, ly + 296, lw - 32, 62, pLeft, { color: PALETTE.coralSoft, offsetX: 2.5, offsetY: 2.5, seed: 95 })
    handRect(ctx, lx + 16, ly + 296, lw - 32, 62, pLeft, { color: PALETTE.coral, width: 2.2, seed: 96 })
    sketchText(ctx, `✕ ${bd.failMsg}`, lx + lw / 2, ly + 327, pLeft, {
      size: 17.5, font: FONT_HAND, color: PALETTE.coral, weight: 700, align: 'center', maxW: lw - 52,
    })
  }

  // Right Panel (512 x 374): Stacked ❌ Wrong vs ✓ Right Code Diff (100% legible, NO destructive scribble!)
  const rx = 2034, rw = 512
  const pWrong = subProgress(t, t4 + 0.5, 0.85)
  if (bd.wrong && pWrong > 0) {
    const wy = 978, wh = 166
    markerWash(ctx, rx, wy, rw, wh, pWrong, { color: PALETTE.coralSoft, offsetX: 4, offsetY: 4, seed: 97 })
    track(handRect(ctx, rx, wy, rw, wh, pWrong, { color: PALETTE.coral, width: 2.7, seed: 98 }))
    sketchText(ctx, `✕ ${bd.wrong.tag}`, rx + 20, wy + 30, pWrong, { size: 20, font: FONT_HAND, color: PALETTE.coral, weight: 700, maxW: rw - 40 })
    const wLines = (bd.wrong.lines || []).slice(0, 3)
    const lh = Math.min(34, (wh - 58) / Math.max(1, wLines.length))
    ctx.font = `600 16.5px ${FONT_MONO}`
    const maxWLine = Math.max(1, ...wLines.map(l => ctx.measureText(l).width))
    const wFont = maxWLine > rw - 46 ? Math.max(12.2, 16.5 * ((rw - 46) / maxWLine)) : 16.5
    wLines.forEach((ln, i) => {
      const ly = wy + 68 + i * lh
      const isCommentOnly = ln.trimStart().startsWith('#')
      sketchText(ctx, ln, rx + 22, ly, pWrong, {
        size: wFont, font: FONT_MONO, color: isCommentOnly ? PALETTE.graphiteSoft : PALETTE.graphite, weight: isCommentOnly ? 500 : 600, maxW: rw - 44,
      })
      // Subtle translucent strikethrough ONLY on actual buggy code (NEVER strike out # diagnosis comments!)
      if (!isCommentOnly) {
        const codePart = ln.split('#')[0].trimEnd()
        if (codePart) {
          ctx.font = `600 ${wFont}px ${FONT_MONO}`
          const tw = Math.min(rw - 48, ctx.measureText(codePart).width)
          handLine(ctx, rx + 20, ly, rx + 22 + tw, ly, subProgress(t, t4 + 1.0, 0.5), { color: PALETTE.coral, width: 2.0, alpha: 0.36, seed: 100 + i })
        }
      }
    })
  }

  // Reveal ✓ Right card early (right after ✕ Wrong finishes striking) so bottom-right is never a 7-9s empty hole;
  // yellow highlighter sweep & note still sync cleanly to sentence 2 (tFix)!
  const pRight = subProgress(t, Math.min(tFix - 0.1, t4 + 1.15), 0.85)
  if (bd.right && pRight > 0) {
    const ry = 1166, rh = 186
    markerWash(ctx, rx, ry, rw, rh, pRight, { color: PALETTE.sageSoft, offsetX: 4, offsetY: 4, seed: 105 })
    track(handRect(ctx, rx, ry, rw, rh, pRight, { color: PALETTE.sage, width: 2.8, seed: 106 }))
    sketchText(ctx, `✓ ${bd.right.tag}`, rx + 20, ry + 30, pRight, { size: 20, font: FONT_HAND, color: PALETTE.sage, weight: 700, maxW: rw - 40 })
    const rLines = (bd.right.lines || []).slice(0, 3)
    const lh = Math.min(32, (rh - (bd.right.note ? 96 : 58)) / Math.max(1, rLines.length))
    ctx.font = `650 16.5px ${FONT_MONO}`
    const maxRLine = Math.max(1, ...rLines.map(l => ctx.measureText(l).width))
    const rFont = maxRLine > rw - 46 ? Math.max(12.2, 16.5 * ((rw - 46) / maxRLine)) : 16.5
    rLines.forEach((ln, i) => {
      const ly = ry + 66 + i * lh
      ctx.font = `650 ${rFont}px ${FONT_MONO}`
      const hlW = Math.min(rw - 32, Math.max(150, ctx.measureText(ln).width + 26))
      highlighterSweep(ctx, rx + 16, ly - 13, hlW, 26, subProgress(t, tFix + 0.15 + i * 0.15, 0.5), 'rgba(242, 197, 84, 0.38)', 110 + i)
      sketchText(ctx, ln, rx + 22, ly, pRight, { size: rFont, font: FONT_MONO, color: '#221B16', weight: 650, maxW: rw - 44 })
    })
    if (bd.right.note) {
      sketchText(ctx, `注：${bd.right.note}`, rx + 20, ry + rh - 24, subProgress(t, tFix + 0.35, 0.55), {
        size: 16, font: FONT_PEN, color: PALETTE.graphiteSoft, weight: 700, maxW: rw - 40,
      })
    }
  }
}
