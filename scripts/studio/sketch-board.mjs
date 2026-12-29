// Hand-sketched Tablet/Whiteboard renderer for ALL Hot 100 data-structure views
// (row, list, tree, grid, plus bespoke physical metaphors for #1, #11, #42, #84).
// Renders cleanly inside a 640 × 350 local canvas coordinate box using warm off-register
// watercolour washes, seeded graphite strokes, smooth damped-spring pointers, and stylus tip tracking.
import {
  PALETTE, FONT_HAND, FONT_PEN, FONT_LATIN, FONT_MONO,
  clamp, lerp, easeOutCubic, easeOutBack,
  handLine, handPolyline, handRect, handCircle, handArrow,
  markerWash, sketchText
} from './sketch.mjs'
import { pillText } from './visual-acts.mjs'

function pointerOrigins(view, old) {
  const origins = {}
  if (!old || old.values.length !== view.values.length) return origins
  let last = -1
  for (const [slot, tag] of Object.entries(view.pointers || {})) {
    const from = Number(Object.keys(old.pointers || {}).find(k => old.pointers[k] === tag) ?? slot)
    if (from <= last) return {}
    origins[slot] = from
    last = from
  }
  return origins
}

export function sketchBoard(ctx, step, {
  id = 0,
  progress = 1,
  reveal = 1,
  prev = null,
  time = 0,
} = {}) {
  const p = easeOutCubic(clamp(progress))
  const pSpring = clamp(easeOutBack(clamp(progress)), 0, 1.06)
  const r = clamp(reveal)
  const views = step.views || []
  const vars = step.vars || []
  let activeTip = null
  const track = tip => { if (tip?.active) activeTip = tip }

  const stateOf = (v, i) => (v.focus?.includes(i) ? 2 : v.done?.includes(i) ? 1 : 0)

  function drawTile(v, i, val, cx, cy, w, h, isCircle, size, old, seed) {
    const st = stateOf(v, i)
    const active = st === 2
    const done = st === 1
    const oldVal = old?.values?.flat()?.[i]
    const changed = (active && !old?.focus?.includes(i)) || val !== oldVal
    const pop = changed ? 1 + Math.sin(p * Math.PI) * 0.065 : 1

    ctx.save()
    ctx.translate(cx, cy)
    ctx.scale(pop, pop)
    ctx.translate(-cx, -cy)

    const wash = active ? PALETTE.coralSoft : done ? PALETTE.sageSoft : PALETTE.sandWash
    const stroke = active ? PALETTE.coral : done ? PALETTE.sage : PALETTE.graphite
    const lw = active ? 3.2 : 2.3

    if (isCircle) {
      const rad = Math.min(w, h) / 2
      if (r > 0.15) {
        ctx.save()
        ctx.globalCompositeOperation = 'multiply'
        ctx.fillStyle = wash
        ctx.beginPath()
        ctx.arc(cx + 3, cy + 3, rad * 0.94 * easeOutCubic(r), 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
      track(handCircle(ctx, cx, cy, rad, rad, r, { color: stroke, width: lw, seed }))
    } else {
      markerWash(ctx, cx - w / 2, cy - h / 2, w, h, r, { color: wash, offsetX: 3.5, offsetY: 3.5, seed })
      track(handRect(ctx, cx - w / 2, cy - h / 2, w, h, r, { color: stroke, width: lw, seed }))
    }

    const txt = val == null ? '∅' : String(val)
    const fsize = Math.min(size, h * 0.56, w * 0.62)
    if (r > 0.3) {
      sketchText(ctx, txt, cx, cy + 1, clamp((r - 0.3) / 0.5), {
        size: Math.max(12, fsize),
        color: active ? PALETTE.coral : done ? PALETTE.sage : PALETTE.graphite,
        font: /[^\x00-\xff]/.test(txt) ? FONT_HAND : FONT_MONO,
        weight: active ? 700 : 600,
        align: 'center',
        maxW: w - 8,
      })
    }
    ctx.restore()
  }

  function drawPointer(x, y, tag, maxW, seed) {
    ctx.save()
    ctx.globalAlpha *= 0.4 + 0.6 * p
    sketchText(ctx, tag, x, y - 22, 1, {
      size: 16, color: PALETTE.coral, font: FONT_LATIN, weight: 700, align: 'center', maxW,
    })
    handArrow(ctx, x, y - 12, x, y - 1, 1, { color: PALETTE.coral, width: 2.3, headLen: 7, wobble: 0.4, seed })
    ctx.restore()
  }

  function drawRow(v, old, cy, band, idx) {
    const ary = v.values || []
    const n = ary.length
    const origins = pointerOrigins(v, old)
    const isList = v.type === 'list'
    const wmax = Math.max(0, ...ary.map(val =>
      Array.from(String(val ?? '')).reduce((acc, ch) => acc + (/[^\x00-\xff]/.test(ch) ? 1.65 : 1), 0)
    ))
    const keyW = Math.max(76, Math.min(122, String(v.label || '').length * 15 + 16))
    const room = 602 - keyW
    const gap = isList ? 26 : 11
    const w = Math.min((room + gap) / Math.max(n, 1) - gap, Math.max(isList ? 52 : 58, Math.min(280, 24 + wmax * 11.5)))
    const showIndex = !isList && idx === 0 && band > 98 && n >= 2
    const hasTags = Object.keys(v.pointers || {}).length > 0
    const h = Math.min(isList ? Math.min(w, 54) : 52, band - (hasTags ? 38 : 14) - (showIndex ? 22 : 0))
    const cx = 320 + keyW / 2 - 10
    const left = cx - (w + gap) * (n - 1) / 2
    const y = cy + (hasTags ? 12 : 0) - (showIndex ? 5 : 0)

    sketchText(ctx, v.label, n ? left - w / 2 - 16 : cx - 50, y, r, {
      size: 16, color: PALETTE.graphiteSoft, font: FONT_HAND, weight: 600, align: 'right', maxW: keyW - 10,
    })
    if (!n) {
      sketchText(ctx, '∅', cx, y, r, { size: 22, color: PALETTE.graphiteSoft, font: FONT_MONO, align: 'center' })
      return
    }
    ary.forEach((val, i) => {
      const x = left + (w + gap) * i
      if (isList && i > 0) {
        const end = x - w / 2 - 4
        handArrow(ctx, end - gap + 8, y, end, y, r, { color: PALETTE.graphiteSoft, width: 2.1, headLen: 7, wobble: 0.7, seed: idx * 91 + i })
      }
      drawTile(v, i, val, x, y, w, h, isList, Math.min(22, w * 0.52), old, idx * 131 + i * 7 + 3)
      if (showIndex) {
        sketchText(ctx, String(i), x, y + h / 2 + 17, r, {
          size: 13.5, color: PALETTE.graphiteSoft, font: FONT_MONO, align: 'center', maxW: w,
        })
      }
      if (v.pointers?.[i]) {
        const start = left + (w + gap) * (origins[i] ?? i)
        drawPointer(lerp(start, x, pSpring), y - h / 2 - 3, v.pointers[i], w + gap + 6, idx * 53 + i)
      }
    })
  }

  function drawStructure(v, old, cy, band) {
    const a = v.values || []
    if (v.type === 'grid') {
      const nr = a.length
      const nc = Math.max(1, ...a.map(row => row.length))
      const size = Math.min(58, (band - 8) / nr, 420 / nc)
      const x0 = 350 - size * (nc - 1) / 2
      sketchText(ctx, v.label, x0 - size / 2 - 16, cy, r, {
        size: 16, color: PALETTE.graphiteSoft, font: FONT_HAND, weight: 600, align: 'right', maxW: 126,
      })
      a.forEach((row, i) => row.forEach((val, j) => {
        const num = i * nc + j
        const yy = cy + size * (i - (nr - 1) / 2)
        const xx = x0 + j * size
        drawTile(v, num, val, xx, yy, size - 6, size - 6, false, 20, old, num * 17 + 19)
        if (v.pointers?.[num]) {
          sketchText(ctx, v.pointers[num], xx, yy - size * 0.34, 1, {
            size: 11.5, color: PALETTE.coral, font: FONT_LATIN, weight: 700, align: 'center', maxW: size - 4,
          })
        }
      }))
    } else {
      // Binary Tree with organic hand-drawn branches
      const levels = Math.floor(Math.log2(Math.max(1, a.length))) + 1
      const gap = Math.min(82, (band - 12) / levels)
      const d = Math.min(gap - 10, 44)
      const coord = i => {
        const level = Math.floor(Math.log2(i + 1))
        const dx = Math.min(470, 96 * 2 ** (levels - 1))
        return [325 + dx * ((i + 1.5) / 2 ** level - 1.5), cy + gap * (level - (levels - 1) / 2)]
      }
      sketchText(ctx, v.label, 18, cy - band / 2 + 20, r, {
        size: 16, color: PALETTE.graphiteSoft, font: FONT_HAND, weight: 600, align: 'left', maxW: 150,
      })
      a.forEach((val, i) => {
        if (i === 0 || val == null || a[(i - 1) >> 1] == null) return
        const [x, y] = coord(i), [tx, ty] = coord((i - 1) >> 1)
        const ang = Math.atan2(y - ty, x - tx)
        const st = stateOf(v, i)
        handLine(
          ctx,
          tx + Math.cos(ang) * (d / 2),
          ty + Math.sin(ang) * (d / 2),
          x - Math.cos(ang) * (d / 2),
          y - Math.sin(ang) * (d / 2),
          r,
          { color: st === 2 ? PALETTE.coral : st === 1 ? PALETTE.sage : PALETTE.graphiteSoft, width: st ? 2.6 : 2.0, wobble: 1.0, seed: 200 + i }
        )
      })
      a.forEach((val, i) => {
        if (val == null) return
        const [x, y] = coord(i)
        drawTile(v, i, val, x, y, d, d, true, 18, old, 300 + i)
        if (v.pointers?.[i]) {
          sketchText(ctx, v.pointers[i], x + d / 2 + 16, y, 1, {
            size: 14, color: PALETTE.coral, font: FONT_LATIN, weight: 700, align: 'left', maxW: 60,
          })
        }
      })
    }
  }

  function drawHistogram() {
    const a = views[0]
    const vals = a.values || []
    const n = vals.length
    const pitch = id === 84 ? 62 : 84
    const width = id === 11 ? 14 : pitch - 10
    const xOf = i => 320 + pitch * (i - (n - 1) / 2)
    const floor = id === 84 ? 184 : 234
    const maxV = Math.max(1, ...vals)
    const scale = (floor - 66) / maxV

    // Ground axis line
    handLine(ctx, xOf(0) - pitch / 2, floor, xOf(n - 1) + pitch / 2, floor, r, { color: PALETTE.graphite, width: 2.8, seed: 401 })

    // #11 Container With Most Water animated water pool
    if (id === 11 && a.focus?.length >= 2) {
      const [l, ri] = a.focus
      const start = prev?.views?.[0]?.focus?.length >= 2 ? prev.views[0].focus : [l, ri]
      const xx = lerp(xOf(start[0]), xOf(l), p)
      const x2 = lerp(xOf(start[1]), xOf(ri), p)
      const hh = lerp(scale * Math.min(vals[start[0]], vals[start[1]]), scale * Math.min(vals[l], vals[ri]), p)
      ctx.save()
      ctx.globalCompositeOperation = 'multiply'
      ctx.fillStyle = PALETTE.skyWash
      ctx.beginPath()
      ctx.moveTo(xx, floor)
      for (let k = 0; k <= 14; k++) {
        const ux = k / 14
        ctx.lineTo(lerp(xx, x2, ux), floor - hh + Math.sin(time * 4.5 + ux * Math.PI * 3) * 2.2)
      }
      ctx.lineTo(x2, floor)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
      handLine(ctx, xx, floor - hh, x2, floor - hh, 1, { color: PALETTE.skyDeep, width: 2.4, seed: 405 })
    }

    vals.forEach((h, i) => {
      const active = a.focus?.includes(i)
      const done = a.done?.includes(i)
      const bh = h * scale
      const y = floor - bh
      let waterH = 0

      // #42 Trapping Rain Water animated water fills
      if (id === 42 && !h && (active || done)) {
        const depth = Math.min(Math.max(0, ...vals.slice(0, i)), Math.max(0, ...vals.slice(i)))
        const rise = depth * scale * (prev?.views?.[0]?.focus?.includes(i) || done ? 1 : p)
        if (rise > 1) {
          ctx.save()
          ctx.globalCompositeOperation = 'multiply'
          ctx.fillStyle = PALETTE.skyWash
          ctx.beginPath()
          ctx.moveTo(xOf(i) - pitch / 2 + 2, floor)
          for (let k = 0; k <= 10; k++) {
            const ux = k / 10
            ctx.lineTo(xOf(i) - pitch / 2 + 2 + ux * (pitch - 4), floor - rise + Math.sin(time * 4.5 + i + ux * 6) * 2.0)
          }
          ctx.lineTo(xOf(i) + pitch / 2 - 2, floor)
          ctx.closePath()
          ctx.fill()
          ctx.restore()
          handLine(ctx, xOf(i) - pitch / 2 + 3, floor - rise, xOf(i) + pitch / 2 - 3, floor - rise, 1, { color: PALETTE.skyDeep, width: 2.2, seed: 420 + i })
          waterH = depth * scale
          sketchText(ctx, '+' + depth, xOf(i), floor - waterH / 2, 1, { size: 18, color: PALETTE.skyDeep, font: FONT_LATIN, weight: 700, align: 'center' })
        }
      }

      if (h > 0) {
        const wash = active ? PALETTE.coralSoft : done ? PALETTE.sageSoft : PALETTE.sandWash
        markerWash(ctx, xOf(i) - width / 2, y, width, bh, r, { color: wash, offsetX: 3.5, offsetY: -3, seed: 440 + i })
        track(handRect(ctx, xOf(i) - width / 2, y, width, bh, r, { color: active ? PALETTE.coral : PALETTE.graphite, width: active ? 3.2 : 2.4, seed: 460 + i }))
      }
      sketchText(ctx, String(h), xOf(i), (waterH ? floor - waterH : y) - 16, r, {
        size: 17, color: active ? PALETTE.coral : PALETTE.graphite, font: FONT_LATIN, weight: 700, align: 'center',
      })
      if (a.pointers?.[i]) {
        drawPointer(xOf(i), (waterH ? floor - waterH : y) - 32, a.pointers[i], 68, 480 + i)
      }
      sketchText(ctx, String(i), xOf(i), floor + 18, r, { size: 13.5, color: PALETTE.graphiteSoft, font: FONT_MONO, align: 'center' })
    })
    if (id === 84 && views[1]) drawRow(views[1], prev?.views?.[1], 248, 62, 1)
  }

  function drawTwoSum() {
    const [a, b] = views
    const xOf = i => 204 + 86 * i
    const origins = pointerOrigins(a, prev?.views?.[0])
    const y = 86
    sketchText(ctx, 'nums', xOf(0) - 52, y, r, { size: 17, color: PALETTE.graphiteSoft, font: FONT_MONO, align: 'right' })
    a.values.forEach((val, i) => {
      drawTile(a, i, val, xOf(i), y, 64, 58, false, 24, prev?.views?.[0], 600 + i)
      sketchText(ctx, String(i), xOf(i), y + 44, r, { size: 14, color: PALETTE.graphiteSoft, font: FONT_MONO, align: 'center' })
      if (a.pointers?.[i]) {
        const from = origins[i] ?? i
        drawPointer(lerp(xOf(from), xOf(i), pSpring), y - 34, a.pointers[i], 70, 620 + i)
      }
    })
    const by = 216
    sketchText(ctx, b.label, xOf(0) - 52, by, r, { size: 16, color: PALETTE.graphiteSoft, font: FONT_HAND, align: 'right' })
    if (b.label === '哈希表') {
      const focus = a.focus?.[0]
      if (focus != null && b.focus?.length) {
        const j = b.focus[0]
        const targetX = xOf(0) - 18 + 134 * j
        const pts = [[xOf(focus) - 16, y + 36], [xOf(focus) - 42, (y + by) / 2], [targetX, by - 28]]
        handPolyline(ctx, pts, p, { color: PALETTE.coral, width: 2.3, dashed: true, seed: 640 })
        sketchText(ctx, focus === 2 ? '命中!' : '存入', Math.min(xOf(focus), targetX) - 46, (y + by) / 2, p, {
          size: 15, color: PALETTE.coral, font: FONT_HAND, weight: 700, align: 'center',
        })
      }
      const x0 = xOf(0) - 32
      for (let i = 0; i < 2; i++) {
        const x = x0 + i * 134
        if (i < b.values.length) {
          const tinted = b.focus?.includes(i)
          markerWash(ctx, x, by - 23, 120, 46, r, { color: tinted ? PALETTE.mustardSoft : PALETTE.sandWash, offsetX: 3, offsetY: 3, seed: 650 + i })
          handRect(ctx, x, by - 23, 120, 46, r, { color: tinted ? PALETTE.coral : PALETTE.graphite, width: tinted ? 2.8 : 2.1, seed: 660 + i })
          sketchText(ctx, String(b.values[i]), x + 60, by + 1, r, { size: 18, color: PALETTE.graphite, font: FONT_MONO, weight: 650, align: 'center', maxW: 110 })
        } else {
          handRect(ctx, x, by - 23, 120, 46, r, { color: PALETTE.construction, width: 1.8, dashed: true, seed: 670 + i })
        }
      }
    } else {
      b.values.forEach((v, i) => drawTile(b, i, v, xOf(i), by, 64, 48, false, 22, prev?.views?.[1], 680 + i))
    }
  }

  function drawPrefixSum560() {
    const [numsV, preV, freqV] = views
    const nums = numsV.values || []
    const pres = preV?.values || []
    const freqs = freqV?.values || []
    const origins = pointerOrigins(numsV, prev?.views?.[0])

    // 1. Top row: nums = [3, 4, -4, 7]
    const left = 136, pitch = 106, tileW = 82, tileH = 46, ny = 68
    sketchText(ctx, 'nums', left - 34, ny, r, { size: 15.5, font: FONT_MONO, color: PALETTE.graphiteSoft, align: 'right' })
    nums.forEach((val, i) => {
      const cx = left + (i + 0.5) * pitch
      drawTile(numsV, i, val, cx, ny, tileW, tileH, false, 22, prev?.views?.[0], 940 + i)
      sketchText(ctx, String(i), cx, ny - tileH / 2 - 12, r, { size: 12.5, font: FONT_MONO, color: PALETTE.graphiteSoft, align: 'center' })
      if (numsV.pointers?.[i]) {
        const from = origins[i] ?? i
        drawPointer(lerp(left + (from + 0.5) * pitch, cx, pSpring), ny - tileH / 2 - 22, numsV.pointers[i], 60, 950 + i)
      }
    })

    // Visual green matched-subarray brackets directly below nums when hits occur!
    const preHitCount = preV?.focus?.length || 0
    if (preHitCount > 0 && (numsV.done?.length || 0) >= 1 && (numsV.focus?.length || 0) >= 1) {
      const hitIndices = preV.focus
      const endCut = pres.length - 1
      hitIndices.forEach((startCut, k) => {
        const x1 = left + startCut * pitch + 8
        const x2 = left + endCut * pitch - 8
        const by = 99 + k * 24
        const subArr = nums.slice(startCut, endCut)
        const col = k === 0 ? PALETTE.sage : PALETTE.skyDeep
        handPolyline(ctx, [[x1, by - 4], [x1, by + 4], [x2, by + 4], [x2, by - 4]], p, { color: col, width: 2.5, seed: 955 + k })
        pillText(ctx, `[${subArr.join(', ')}] = 7`, (x1 + x2) / 2, by + 14, p, {
          size: 14.5, font: FONT_HAND, color: col, weight: 700, align: 'center',
        })
      })
    }

    // 2. Middle row: Fencepost prefix-sum cuts positioned RIGHT on boundaries between tiles!
    const py = 186
    sketchText(ctx, '前缀和', left - 36, py, r, { size: 15.5, font: FONT_HAND, color: PALETTE.graphiteSoft, weight: 600, align: 'right' })
    for (let idx = 0; idx < 5; idx++) {
      const cx = left + idx * pitch
      const hasVal = idx < pres.length
      if (hasVal) {
        const isHit = preV?.focus?.includes(idx)
        const isCur = idx === pres.length - 1 && !isHit
        handLine(ctx, cx, ny + tileH / 2 + 4, cx, py - 22, r, {
          color: isHit ? PALETTE.coral : isCur ? PALETTE.skyDeep : PALETTE.construction,
          width: isHit || isCur ? 2.1 : 1.4,
          dashed: true,
          seed: 960 + idx,
        })
        const wash = isHit ? PALETTE.coralSoft : isCur ? PALETTE.skyWash : PALETTE.sandWash
        const edge = isHit ? PALETTE.coral : isCur ? PALETTE.skyDeep : PALETTE.graphiteSoft
        markerWash(ctx, cx - 25, py - 17, 50, 34, r, { color: wash, offsetX: 2.5, offsetY: 2.5, seed: 966 + idx })
        if (isHit) {
          track(handCircle(ctx, cx, py, 27, 19, p, { color: PALETTE.coral, width: 3.0, seed: 972 + idx }))
        } else {
          handRect(ctx, cx - 25, py - 17, 50, 34, r, { color: edge, width: isCur ? 2.6 : 1.9, seed: 972 + idx })
        }
        sketchText(ctx, String(pres[idx]), cx, py + 1, r, {
          size: 18, font: FONT_MONO, color: isHit ? PALETTE.coral : isCur ? PALETTE.skyDeep : PALETTE.graphite, weight: 700, align: 'center',
        })
        sketchText(ctx, `切${idx}`, cx, py + 31, r, {
          size: 12.5, font: FONT_HAND, color: isHit ? PALETTE.coral : PALETTE.graphiteSoft, weight: 700, align: 'center',
        })
      } else {
        handRect(ctx, cx - 22, py - 15, 44, 30, r, { color: PALETTE.construction, width: 1.4, dashed: true, seed: 980 + idx })
      }
    }

    // 3. Lower row: Frequency table cards (和 → 次数)
    const fy = 258
    sketchText(ctx, '频次表', left - 36, fy, r, { size: 15.5, font: FONT_HAND, color: PALETTE.graphiteSoft, weight: 600, align: 'right' })
    const cardW = 100, gap = 11
    const fStart = left - 18
    freqs.forEach((entry, i) => {
      const fx = fStart + i * (cardW + gap)
      const isFocus = freqV?.focus?.includes(i)
      const isDone = freqV?.done?.includes(i)
      const wash = isFocus ? PALETTE.mustardSoft : isDone ? PALETTE.sageSoft : PALETTE.sandWash
      const edge = isFocus ? PALETTE.coral : isDone ? PALETTE.sage : PALETTE.graphite
      markerWash(ctx, fx, fy - 20, cardW, 40, r, { color: wash, offsetX: 3, offsetY: 3, seed: 986 + i })
      handRect(ctx, fx, fy - 20, cardW, 40, r, { color: edge, width: isFocus ? 2.9 : 2.1, seed: 992 + i })
      sketchText(ctx, String(entry), fx + cardW / 2, fy + 1, r, {
        size: 17, font: FONT_MONO, color: isFocus ? PALETTE.coral : PALETTE.graphite, weight: 700, align: 'center', maxW: cardW - 10,
      })
    })
  }

  const available = vars.length ? 276 : 330
  if (id === 1 && views.length === 2) drawTwoSum()
  else if (id === 560 && views.length === 3) drawPrefixSum560()
  else if ([11, 42, 84].includes(id) && views.length >= 1) drawHistogram()
  else {
    const weights = views.map(v => (['grid', 'tree'].includes(v.type) ? 2.85 : 1))
    const totalW = weights.reduce((acc, w) => acc + w, 0) || 1
    const unit = available / totalW
    let top = 8
    views.forEach((v, i) => {
      const h = weights[i] * unit
      const old = prev?.views?.[i]
      if (weights[i] === 1) drawRow(v, old, top + h / 2, h, i)
      else drawStructure(v, old, top + h / 2, h)
      top += h
    })
  }

  // Hand-drawn variable status pills at bottom of board
  if (vars.length) {
    ctx.font = `600 15.5px ${FONT_MONO}`
    const widths = vars.map(s => Math.max(84, ctx.measureText(s).width + 26))
    const total = widths.reduce((a, b) => a + b, 0) + 12 * (widths.length - 1)
    const k = Math.min(1, 608 / total)
    let x = (640 - total * k) / 2
    const pillPalette = [
      [PALETTE.coralSoft, PALETTE.coral],
      [PALETTE.skyWash, PALETTE.skyDeep],
      [PALETTE.sageSoft, PALETTE.sage],
    ]
    vars.forEach((val, i) => {
      const width = widths[i] * k
      const [bg, edge] = pillPalette[i % pillPalette.length]
      markerWash(ctx, x, 294, width, 34, r, { color: bg, offsetX: 2.5, offsetY: 2.5, seed: 700 + i })
      handRect(ctx, x, 294, width, 34, r, { color: edge, width: 1.9, seed: 720 + i })
      sketchText(ctx, val, x + width / 2, 311, r, { size: 15, color: PALETTE.graphite, font: FONT_MONO, weight: 650, align: 'center', maxW: width - 12 })
      x += width + 12 * k
    })
  }

  return activeTip
}
