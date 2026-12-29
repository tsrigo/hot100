// Authentic Tablet-Sketch / Whiteboard Explainer primitives inspired by lemo-opuscar
// (ipad-sketch + whiteboard + marker-paper):
//   - Warm cream world-space textured paper (pans & zooms with camera, never screen-space static!)
//   - Seeded hand-drawn graphite lines with zero frame-to-frame boil + progressive stroke drawing
//   - Off-register multiply watercolour/marker colour washes & fluorescent highlighter sweeps
//   - Clean Apple Pencil stylus riding the active drawing tip and lifting between marks
//   - Slightly angled handwritten sticky-note code card + cinematic subtitle plate
import { createCanvas, GlobalFonts } from '@napi-rs/canvas'
import { existsSync } from 'node:fs'

function tryFont(path, family) {
  if (existsSync(path) && !GlobalFonts.families.some(f => f.family === family)) {
    GlobalFonts.registerFromPath(path, family)
  }
}

// Register genuine macOS Chinese hand-lettering, Kai editorial, Latin sketch, and crisp mono fonts
tryFont('/System/Library/AssetsV2/com_apple_MobileAsset_Font8/00bfc46ccb002b730e29def5116e0a571fb617d1.asset/AssetData/Hannotate.ttc', 'SketchCN')
tryFont('/System/Library/AssetsV2/com_apple_MobileAsset_Font8/a3c69464b629577766c23bcdb12ffbfe3759b923.asset/AssetData/Hanzipen.ttc', 'PenCN')
tryFont('/System/Library/AssetsV2/com_apple_MobileAsset_Font8/88d6cc32a907955efa1d014207889413890573be.asset/AssetData/Kaiti.ttc', 'KaiCN')
tryFont('/System/Library/AssetsV2/com_apple_MobileAsset_Font8/86ba2c91f017a3749571a82f2c6d890ac7ffb2fb.asset/AssetData/PingFang.ttc', 'PingFangCN')
tryFont('/System/Library/Fonts/Hiragino Sans GB.ttc', 'HiraginoCN')
tryFont('/System/Library/Fonts/Supplemental/Bradley Hand Bold.ttf', 'SketchLatin')
tryFont('/System/Library/Fonts/Menlo.ttc', 'CodeMono')

export const FONT_HAND = '"SketchCN", "PenCN", "HiraginoCN", sans-serif'
export const FONT_PEN = '"PenCN", "SketchCN", "HiraginoCN", sans-serif'
export const FONT_LATIN = '"SketchLatin", "SketchCN", cursive, sans-serif'
export const FONT_SUB = '"PingFangCN", "KaiCN", "HiraginoCN", sans-serif'
export const FONT_MONO = '"CodeMono", "PingFangCN", "HiraginoCN", monospace'

export const PALETTE = {
  paper: '#F5EFE5',
  paperWarm: '#EFE6D7',
  gridDot: 'rgba(138, 124, 108, 0.22)',
  graphite: '#362D27',
  graphiteSoft: '#6E6258',
  construction: 'rgba(128, 114, 100, 0.42)',
  mustard: '#F2C554',
  mustardSoft: 'rgba(242, 197, 84, 0.48)',
  coral: '#D85A42',
  coralSoft: 'rgba(216, 90, 66, 0.22)',
  sky: '#569FD6',
  skyWash: 'rgba(86, 159, 214, 0.25)',
  skyDeep: '#2F76AF',
  sage: '#4C9B7C',
  sageSoft: 'rgba(76, 155, 124, 0.28)',
  sand: '#D9BC96',
  sandWash: 'rgba(217, 188, 150, 0.48)',
  plum: '#8162A6',
  plumSoft: 'rgba(129, 98, 166, 0.22)',
  notePaper: '#FBF8F1',
  noteEdge: '#D8CCBC',
  tape: 'rgba(232, 216, 178, 0.72)',
}

// Deterministic hash PRNG (ensures finished lines NEVER flicker/boil between frames!)
export function hash1(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123
  return x - Math.floor(x)
}

export const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v))
export const lerp = (a, b, t) => a + (b - a) * t
export const easeOutCubic = t => 1 - (1 - clamp(t)) ** 3
export const easeInOutCubic = t => {
  const x = clamp(t)
  return x < 0.5 ? 4 * x * x * x : 1 - ((-2 * x + 2) ** 3) / 2
}
export const easeOutBack = t => {
  const x = clamp(t) - 1
  return 1 + 2.2 * x * x * x + 1.2 * x * x
}
export const subProgress = (t, start, dur) => clamp((t - start) / Math.max(0.001, dur))

/**
 * Create a tileable warm cream textured paper buffer (anchored in world space!).
 */
export function createPaperTile(size = 512) {
  const c = createCanvas(size, size)
  const ctx = c.getContext('2d')
  ctx.fillStyle = PALETTE.paper
  ctx.fillRect(0, 0, size, size)

  // Subtle organic paper mottle
  for (let i = 0; i < 42; i++) {
    const x = hash1(i * 11.3) * size
    const y = hash1(i * 23.7) * size
    const r = 45 + hash1(i * 37.1) * 95
    const grad = ctx.createRadialGradient(x, y, 2, x, y, r)
    const warm = i % 2 === 0 ? 'rgba(222, 206, 184, 0.14)' : 'rgba(255, 251, 244, 0.16)'
    grad.addColorStop(0, warm)
    grad.addColorStop(1, 'rgba(245, 239, 229, 0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, size, size)
  }

  // Fine tactile paper grain specks
  for (let i = 0; i < 3600; i++) {
    const x = hash1(i * 19.7 + 1) * size
    const y = hash1(i * 41.3 + 2) * size
    const dark = hash1(i * 7.9) > 0.45
    ctx.fillStyle = dark ? 'rgba(98, 82, 66, 0.045)' : 'rgba(255, 255, 255, 0.08)'
    ctx.fillRect(x, y, 1.4, 1.4)
  }

  // Subtle tablet dot-grid anchored to the sheet (32px pitch)
  ctx.fillStyle = PALETTE.gridDot
  for (let x = 16; x < size; x += 32) {
    for (let y = 16; y < size; y += 32) {
      ctx.beginPath()
      ctx.arc(x, y, 1.15, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  return c
}

const POLY_CACHE = new Map()
const POLY_CACHE_MAX = 6000

/**
 * Draw a progressive hand-wobbled polyline and return the current pen tip {x, y, active}.
 */
export function handPolyline(ctx, pts, p = 1, {
  color = PALETTE.graphite,
  width = 3.2,
  wobble = 1.4,
  seed = 1,
  dashed = false,
  alpha = 1,
} = {}) {
  if (p <= 0 || pts.length < 2) return null
  // Deterministic geometry cache (huge speedup across 400k 30fps frames!)
  let key = `${seed}|${wobble}|`
  for (let i = 0; i < pts.length; i++) key += `${Math.round(pts[i][0] * 4)},${Math.round(pts[i][1] * 4)};`
  let cached = POLY_CACHE.get(key)
  if (!cached) {
    const dense = []
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]
      const dist = Math.hypot(x1 - x0, y1 - y0)
      const steps = Math.max(3, Math.ceil(dist / 14))
      const nx = dist ? -(y1 - y0) / dist : 0
      const ny = dist ? (x1 - x0) / dist : 0
      for (let j = 0; j < steps; j++) {
        const u = j / steps
        const jitter = (hash1(seed * 97 + i * 31 + j * 13) - 0.5) * 2 * wobble * Math.sin(Math.PI * u)
        dense.push([lerp(x0, x1, u) + nx * jitter, lerp(y0, y1, u) + ny * jitter])
      }
    }
    dense.push(pts[pts.length - 1])
    const lens = [0]
    for (let i = 1; i < dense.length; i++) {
      lens.push(lens[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]))
    }
    cached = { dense, lens, total: lens[lens.length - 1] || 1 }
    if (POLY_CACHE.size >= POLY_CACHE_MAX) POLY_CACHE.clear()
    POLY_CACHE.set(key, cached)
  }
  const { dense, lens, total } = cached
  const target = total * clamp(p)

  ctx.save()
  ctx.globalAlpha *= alpha
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  if (dashed) ctx.setLineDash([9, 7])

  ctx.beginPath()
  ctx.moveTo(dense[0][0], dense[0][1])
  let tip = { x: dense[0][0], y: dense[0][1] }
  for (let i = 1; i < dense.length; i++) {
    if (lens[i] <= target) {
      ctx.lineTo(dense[i][0], dense[i][1])
      tip = { x: dense[i][0], y: dense[i][1] }
    } else {
      const segLen = lens[i] - lens[i - 1] || 1
      const frac = (target - lens[i - 1]) / segLen
      const tx = lerp(dense[i - 1][0], dense[i][0], frac)
      const ty = lerp(dense[i - 1][1], dense[i][1], frac)
      ctx.lineTo(tx, ty)
      tip = { x: tx, y: ty }
      break
    }
  }
  ctx.stroke()

  // Subtle double-pass graphite texture on solid bold lines
  if (!dashed && width >= 2.6) {
    ctx.globalAlpha *= 0.28
    ctx.lineWidth = width * 0.58
    ctx.translate(0.7, 0.7)
    ctx.stroke()
  }
  ctx.restore()
  return { ...tip, active: p > 0.01 && p < 0.99 }
}

export function handLine(ctx, x0, y0, x1, y1, p = 1, opts = {}) {
  return handPolyline(ctx, [[x0, y0], [x1, y1]], p, opts)
}

export function handRect(ctx, x, y, w, h, p = 1, opts = {}) {
  const seed = opts.seed ?? 1
  const o = 2.5
  const pts = [
    [x, y],
    [x + w + (hash1(seed + 1) - 0.5) * o, y + (hash1(seed + 2) - 0.5) * o],
    [x + w + (hash1(seed + 3) - 0.5) * o, y + h + (hash1(seed + 4) - 0.5) * o],
    [x + (hash1(seed + 5) - 0.5) * o, y + h + (hash1(seed + 6) - 0.5) * o],
    [x + (hash1(seed + 7) - 0.5) * o, y + 1],
  ]
  return handPolyline(ctx, pts, p, opts)
}

export function handCircle(ctx, cx, cy, rx, ry, p = 1, opts = {}) {
  const seed = opts.seed ?? 7
  const pts = []
  const steps = 42
  // Overshoot slightly by 18 degrees like a real hand-drawn circle!
  for (let i = 0; i <= steps; i++) {
    const a = -Math.PI * 0.65 + (i / steps) * (Math.PI * 2.12)
    const rj = 1 + (hash1(seed * 31 + i) - 0.5) * 0.045
    pts.push([cx + Math.cos(a) * rx * rj, cy + Math.sin(a) * ry * rj])
  }
  return handPolyline(ctx, pts, p, { wobble: 0.9, ...opts })
}

export function handArrow(ctx, x0, y0, x1, y1, p = 1, opts = {}) {
  const shaftP = clamp(p / 0.78)
  const headP = clamp((p - 0.72) / 0.28)
  let tip = handPolyline(ctx, [[x0, y0], [x1, y1]], shaftP, opts)
  if (headP > 0) {
    const ang = Math.atan2(y1 - y0, x1 - x0)
    const len = opts.headLen ?? 14
    const lx = x1 - Math.cos(ang - 0.48) * len
    const ly = y1 - Math.sin(ang - 0.48) * len
    const rx = x1 - Math.cos(ang + 0.48) * len
    const ry = y1 - Math.sin(ang + 0.48) * len
    tip = handPolyline(ctx, [[lx, ly], [x1, y1], [rx, ry]], headP, { ...opts, wobble: 0.6, seed: (opts.seed ?? 1) + 55 })
  }
  return tip
}

/**
 * Off-register watercolour/marker colour wash block (ipad-sketch signature look!).
 * Sits under graphite lines, shifted slightly (+offsetX, +offsetY) with organic ragged edge.
 */
export function markerWash(ctx, x, y, w, h, p = 1, {
  color = PALETTE.sandWash,
  offsetX = 5,
  offsetY = 5,
  seed = 1,
  direction = 'vertical', // 'vertical' (bottom-to-top, great for bars/water!) or 'horizontal'
} = {}) {
  if (p <= 0 || w <= 0 || h <= 0) return
  const frac = easeOutCubic(p)
  ctx.save()
  ctx.globalCompositeOperation = 'multiply'
  ctx.fillStyle = color
  const rx = x + offsetX
  const ry = direction === 'vertical' ? y + h * (1 - frac) + offsetY : y + offsetY
  const rw = direction === 'horizontal' ? w * frac : w
  const rh = direction === 'vertical' ? h * frac : h

  // Slightly ragged hand-coloured polygon
  const pts = []
  const segs = 7
  for (let i = 0; i <= segs; i++) pts.push([rx + (rw * i) / segs, ry + (hash1(seed * 13 + i) - 0.5) * 3.5])
  for (let i = 1; i <= segs; i++) pts.push([rx + rw + (hash1(seed * 29 + i) - 0.5) * 3.5, ry + (rh * i) / segs])
  for (let i = 1; i <= segs; i++) pts.push([rx + rw - (rw * i) / segs, ry + rh + (hash1(seed * 43 + i) - 0.5) * 3.5])
  for (let i = 1; i < segs; i++) pts.push([rx + (hash1(seed * 61 + i) - 0.5) * 3.5, ry + rh - (rh * i) / segs])

  ctx.beginPath()
  ctx.moveTo(pts[0][0], pts[0][1])
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1])
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

/**
 * Fluorescent chisel-tip highlighter sweep behind a headline or code line.
 */
export function highlighterSweep(ctx, x, y, w, h, p = 1, color = PALETTE.mustardSoft, seed = 3) {
  if (p <= 0) return null
  const frac = easeOutCubic(p)
  const curW = w * frac
  ctx.save()
  ctx.globalCompositeOperation = 'multiply'
  ctx.fillStyle = color
  const slant = 6
  ctx.beginPath()
  ctx.moveTo(x + slant, y + (hash1(seed) - 0.5) * 2)
  ctx.lineTo(x + curW + slant, y + (hash1(seed + 1) - 0.5) * 2)
  ctx.lineTo(x + curW - slant, y + h + (hash1(seed + 2) - 0.5) * 2)
  ctx.lineTo(x - slant, y + h + (hash1(seed + 3) - 0.5) * 2)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
  return { x: x + curW, y: y + h * 0.5, active: p > 0.01 && p < 0.99 }
}

/**
 * Native lemo-opuscar "Scribble it out" move! Back-and-forth hand-drawn zig-zag cross-out.
 */
export function handScribble(ctx, x, y, w, h, p = 1, color = PALETTE.coral, seed = 99) {
  if (p <= 0) return null
  const pts = []
  const loops = 6
  for (let i = 0; i <= loops; i++) {
    const u = i / loops
    const px = x + w * (u + (hash1(seed + i * 3) - 0.5) * 0.06)
    const py = i % 2 === 0 ? y + h * (0.1 + hash1(seed + i) * 0.2) : y + h * (0.75 + hash1(seed + i + 7) * 0.2)
    pts.push([px, py])
  }
  return handPolyline(ctx, pts, p, { color, width: 4.0, wobble: 1.6, seed })
}

/**
 * Handwritten text with progressive clip-reveal (reads like being written left-to-right!).
 */
export function sketchText(ctx, text, x, y, p = 1, {
  size = 32,
  color = PALETTE.graphite,
  font = FONT_HAND,
  weight = 600,
  align = 'left',
  maxW = 900,
} = {}) {
  if (p <= 0) return null
  const frac = easeOutCubic(p)
  ctx.save()
  ctx.font = `${weight} ${size}px ${font}`
  ctx.textBaseline = 'middle'
  ctx.textAlign = align
  const tw = Math.min(maxW, ctx.measureText(text).width)
  const left = align === 'center' ? x - tw / 2 : align === 'right' ? x - tw : x
  if (frac < 0.999) {
    ctx.beginPath()
    ctx.rect(left - 6, y - size * 0.85, (tw + 14) * frac, size * 1.7)
    ctx.clip()
  }
  ctx.fillStyle = color
  ctx.fillText(text, x, y, maxW)
  ctx.restore()
  return { x: left + tw * frac, y: y + size * 0.12, active: p > 0.01 && p < 0.99 }
}

/**
 * Draw a clean minimal Apple Pencil / Stylus riding the active drawing tip (no hand!).
 */
export function drawStylus(ctx, tip, lifted = false) {
  if (!tip) return
  const { x, y } = tip
  const liftOffset = lifted ? 14 : 0
  ctx.save()
  ctx.translate(x + liftOffset * 0.5, y - liftOffset)
  // Soft contact shadow on paper
  ctx.save()
  ctx.translate(6 + liftOffset * 0.4, 8 + liftOffset * 0.8)
  ctx.rotate(-0.62)
  ctx.fillStyle = lifted ? 'rgba(54, 45, 39, 0.08)' : 'rgba(54, 45, 39, 0.16)'
  ctx.beginPath()
  ctx.roundRect(14, -4, 145, 11, 5)
  ctx.fill()
  ctx.restore()

  // Pencil body angled ~35 deg up-right
  ctx.rotate(-0.62)
  // Graphite / nib cone
  ctx.fillStyle = '#3A322D'
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(13, -4.5)
  ctx.lineTo(13, 4.5)
  ctx.closePath()
  ctx.fill()

  // Tapered matte-white tip collar
  ctx.fillStyle = '#EFECE6'
  ctx.beginPath()
  ctx.moveTo(12, -4.5)
  ctx.lineTo(28, -7)
  ctx.lineTo(28, 7)
  ctx.lineTo(12, 4.5)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = '#BDB4A7'
  ctx.lineWidth = 1.2
  ctx.stroke()

  // Main barrel (sleek matte white with warm side shading)
  const bodyGrad = ctx.createLinearGradient(0, -7, 0, 7)
  bodyGrad.addColorStop(0, '#FFFFFF')
  bodyGrad.addColorStop(0.55, '#F4F1EB')
  bodyGrad.addColorStop(1, '#D7D0C4')
  ctx.fillStyle = bodyGrad
  ctx.beginPath()
  ctx.roundRect(27, -7, 155, 14, [0, 6, 6, 0])
  ctx.fill()
  ctx.strokeStyle = '#B8AFA2'
  ctx.lineWidth = 1.1
  ctx.stroke()

  // Subtle metallic band near cap
  ctx.fillStyle = '#C9C1B5'
  ctx.fillRect(160, -7, 5, 14)
  ctx.restore()
}

/**
 * Draw a tactile pinned sticky-note code card on the whiteboard with live highlighter sweep.
 */
export function drawCodeNote(ctx, x, y, w, h, title, codeLines, activeRange, pReveal = 1, hlProgress = 1, tilt = 0.012) {
  if (pReveal <= 0) return
  const ease = easeOutCubic(pReveal)
  ctx.save()
  ctx.translate(x + w / 2, y + h / 2 + (1 - ease) * 24)
  ctx.rotate(tilt)
  ctx.globalAlpha *= ease
  ctx.translate(-w / 2, -h / 2)

  // Soft paper drop shadow
  ctx.fillStyle = 'rgba(60, 48, 36, 0.11)'
  ctx.beginPath()
  ctx.roundRect(6, 9, w, h, 10)
  ctx.fill()

  // Warm ivory card paper
  ctx.fillStyle = PALETTE.notePaper
  ctx.strokeStyle = PALETTE.noteEdge
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.roundRect(0, 0, w, h, 10)
  ctx.fill()
  ctx.stroke()

  // Washi masking tape strip at top center
  ctx.save()
  ctx.translate(w / 2, -3)
  ctx.rotate(-0.04)
  ctx.fillStyle = PALETTE.tape
  ctx.fillRect(-46, -10, 92, 20)
  ctx.restore()

  // Header
  ctx.font = `700 18px ${FONT_HAND}`
  ctx.fillStyle = PALETTE.graphite
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  ctx.fillText(title, 20, 26)
  ctx.strokeStyle = '#E5DCCD'
  ctx.lineWidth = 1.4
  ctx.beginPath()
  ctx.moveTo(16, 44)
  ctx.lineTo(w - 16, 44)
  ctx.stroke()

  const [lo, hi] = Array.isArray(activeRange) ? activeRange : [activeRange, activeRange]
  const lineH = Math.min(28, (h - 62) / Math.max(1, codeLines.length))
  const fontSize = Math.min(15.5, lineH * 0.56)

  codeLines.forEach((raw, idx) => {
    const ln = idx + 1
    const ly = 60 + idx * lineH
    const active = lo > 0 && ln >= lo && ln <= hi
    if (active) {
      highlighterSweep(ctx, 14, ly - lineH * 0.44, w - 28, lineH * 0.88, hlProgress, 'rgba(242, 197, 84, 0.52)', ln * 7)
      // Coral tick on left margin
      ctx.fillStyle = PALETTE.coral
      ctx.fillRect(10, ly - lineH * 0.38, 3.5, lineH * 0.76)
    }
    ctx.font = `500 ${fontSize * 0.85}px ${FONT_MONO}`
    ctx.fillStyle = active ? PALETTE.coral : '#A4988B'
    ctx.textAlign = 'right'
    ctx.fillText(String(ln), 38, ly)

    ctx.font = `${active ? 650 : 450} ${fontSize}px ${FONT_MONO}`
    ctx.fillStyle = active ? '#221B16' : '#574C44'
    ctx.textAlign = 'left'
    ctx.fillText(raw, 48, ly, w - 62)
  })
  ctx.restore()
}

/**
 * Draw screen-space cinematic subtitle plate + subtle top-left watermark + chapter progress bar.
 */
export function drawScreenOverlay(ctx, W, H, {
  problemTitle,
  chapterLabel,
  subtitle,
  subtitleAlpha = 1,
  progress = 0,
  chapters = [],
}) {
  ctx.save()
  // Soft corner vignette (very subtle warm paper edge depth)
  const vig = ctx.createRadialGradient(W / 2, H / 2, W * 0.36, W / 2, H / 2, W * 0.72)
  vig.addColorStop(0, 'rgba(54,45,39,0)')
  vig.addColorStop(1, 'rgba(54,45,39,0.10)')
  ctx.fillStyle = vig
  ctx.fillRect(0, 0, W, H)

  // Minimal unobtrusive top-left chapter tag (warm paper pill)
  ctx.fillStyle = 'rgba(245, 239, 229, 0.86)'
  ctx.strokeStyle = 'rgba(138, 124, 108, 0.32)'
  ctx.lineWidth = 1.2
  ctx.font = `600 15px ${FONT_SUB}`
  const tagText = `${problemTitle}   ·   ${chapterLabel}`
  const tw = ctx.measureText(tagText).width + 26
  ctx.beginPath()
  ctx.roundRect(22, 18, tw, 32, 16)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = PALETTE.graphiteSoft
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  ctx.fillText(tagText, 35, 34)

  // Clean cinematic subtitle pill at bottom safe area
  if (subtitle && subtitleAlpha > 0.02) {
    ctx.save()
    ctx.globalAlpha = clamp(subtitleAlpha)
    ctx.font = `500 24px ${FONT_SUB}`
    const maxLineW = 1040
    let lines = [subtitle]
    if (ctx.measureText(subtitle).width > maxLineW) {
      // Split gracefully near middle punctuation or midpoint
      const mid = Math.floor(subtitle.length / 2)
      let split = -1
      for (let d = 0; d < 12; d++) {
        for (const p of [mid + d, mid - d]) {
          if (p > 4 && p < subtitle.length - 4 && /[，。；、：！？]/.test(subtitle[p])) {
            split = p + 1
            break
          }
        }
        if (split > 0) break
      }
      if (split < 0) split = mid
      lines = [subtitle.slice(0, split).trim(), subtitle.slice(split).trim()].filter(Boolean)
    }
    const lineH = 33
    const padX = 28, padY = 12
    const boxW = Math.min(1120, Math.max(...lines.map(l => ctx.measureText(l).width)) + padX * 2)
    const boxH = lines.length * lineH + padY * 2 - 4
    const bx = (W - boxW) / 2
    const by = H - 38 - boxH

    ctx.fillStyle = 'rgba(34, 28, 24, 0.84)'
    ctx.beginPath()
    ctx.roundRect(bx, by, boxW, boxH, 12)
    ctx.fill()

    ctx.fillStyle = '#FCF9F4'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    lines.forEach((l, i) => {
      ctx.fillText(l, W / 2, by + padY + lineH * (i + 0.5) - 2, maxLineW)
    })
    ctx.restore()
  }

  // Ultra-subtle chapter progress bar at very bottom edge
  const barY = H - 6
  ctx.fillStyle = 'rgba(54, 45, 39, 0.14)'
  ctx.fillRect(0, barY, W, 6)
  ctx.fillStyle = PALETTE.coral
  ctx.fillRect(0, barY, W * clamp(progress), 6)
  ctx.restore()
}
