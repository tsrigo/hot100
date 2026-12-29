// Universal 100-Problem Z-Flow 5-Act Tablet-Sketch Studio Film Renderer (v2)
// Cognitive Z-Flow across ONE continuous 2700×1600 warm cream textured whiteboard sheet:
//   Q1 Top-Left     Act 1: 题意直觉与暴力瓶颈   (Visual problem setup + why naive/greedy fails, zero spoiler)
//   Q2 Top-Right    Act 2: 核心推导与直观图解   (Declarative visual proof + deduction card + invariant banner)
//   Q3 Bottom-Left  Act 3: 实战推演与代码联动   (Live 30fps hand-sketched board + tilted sticky-note Python code)
//   Q4 Bottom-Right Act 4: 易错边界与反例压测   (Counterexample mini-visual + line-locked ❌ vs ✓ diff)
//   Center          Act 5: 全景记忆卡片         (Hold 0.92x for reading -> pull-back 0.415x + coral oval)
//
// Usage:
//   node scripts/studio/render-film.mjs --one 560
//   node scripts/studio/render-film.mjs --sample 560   (6 stills only, ~2s)
//   JOBS=5 node scripts/studio/render-film.mjs         (render all pending films in parallel)
import { createCanvas } from '@napi-rs/canvas'
import { execFileSync, spawn, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { once } from 'node:events'
import { existsSync, mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { choose } from '../data.mjs'
import { buildVoiceTimeline, FPS, PROVIDER, OPENAI_MODEL, VOICE } from './voice.mjs'
import {
  PALETTE, FONT_HAND, FONT_PEN, FONT_LATIN, FONT_MONO,
  clamp, lerp, easeOutCubic, easeInOutCubic, subProgress,
  createPaperTile, handLine, handRect, handCircle,
  highlighterSweep, sketchText, drawStylus, drawScreenOverlay
} from './sketch.mjs'
import { sketchBoard } from './sketch-board.mjs'
import { renderAct1Quad, renderAct2Quad, renderAct4Quad } from './visual-acts.mjs'

const W = 1280, H = 720
const sha = s => createHash('sha256').update(s).digest('hex')

export const ACT_TITLES = [
  '题意直觉与暴力瓶颈',
  '核心推导与直观图解',
  '实战推演与代码联动',
  '易错边界与反例压测',
  '全景记忆卡片',
]

const STUDIO_VERSION = [
  'scripts/studio/voice.mjs',
  'scripts/studio/audio_mix.py',
  'scripts/studio/sketch.mjs',
  'scripts/studio/sketch-board.mjs',
  'scripts/studio/visual-acts.mjs',
  'scripts/studio/render-film.mjs',
].map(p => sha(readFileSync(p))).join('')

export function studioPayload(q) {
  return {
    id: q.id, title: q.title, group: q.group, method: q.method,
    task: q.task, input: q.input, output: q.output, time: q.time, space: q.space,
    code: q.code, steps: q.steps, filmScript: q.filmScript || null,
    stats: q.personal?.stats || null,
  }
}

export const studioStamp = q => sha('tablet-sketch-v2-zflow|' + STUDIO_VERSION + JSON.stringify(studioPayload(q)))

const paperTile = createPaperTile(512)

// World-space bounding boxes for frustum culling (~65% faster rendering during zoomed Acts 1-4!)
const QUAD_BOUNDS = {
  q1: [110, 110, 1260, 620],
  q2: [1440, 110, 2600, 620],
  q3: [110, 880, 1290, 1450],
  q4: [1440, 880, 2600, 1420],
  center: [940, 630, 1760, 940],
}

function inView(cam, [x0, y0, x1, y1]) {
  const halfW = (W / cam.zoom) * 0.54
  const halfH = (H / cam.zoom) * 0.54
  return !(x1 < cam.cx - halfW || x0 > cam.cx + halfW || y1 < cam.cy - halfH || y0 > cam.cy + halfH)
}

function splitStepSentences(text) {
  const s = String(text || '').trim()
  if (s.length <= 44) return [s]
  const mid = Math.floor(s.length / 2)
  let best = -1, bestDist = 999
  for (let i = 10; i < s.length - 8; i++) {
    if ('。；！？'.includes(s[i])) {
      const d = Math.abs(i - mid)
      if (d < bestDist) { bestDist = d; best = i + 1 }
    }
  }
  if (best > 0) {
    const a = s.slice(0, best).trim(), b = s.slice(best).trim()
    if (a.length >= 8 && b.length >= 8) return [a, b]
  }
  return [s]
}

// Sliding window of up to 13 code lines centered on active [lo, hi]
function codeWindow(code, lineSpec) {
  const all = code.split('\n')
  const [lo, hi = lo] = [lineSpec].flat()
  const maxShow = 13
  if (all.length <= maxShow) {
    return { startNum: 1, lines: all, relRange: [lo, hi] }
  }
  const start = clamp(Math.floor((lo + hi) / 2 - maxShow / 2), 0, all.length - maxShow)
  return {
    startNum: start + 1,
    lines: all.slice(start, start + maxShow),
    relRange: [lo - start, hi - start],
  }
}

function drawWindowedCodeNote(ctx, x, y, w, h, title, code, lineSpec, pReveal, hlP) {
  const win = codeWindow(code, lineSpec)
  if (pReveal <= 0) return
  const ease = easeOutCubic(pReveal)
  ctx.save()
  ctx.translate(x + w / 2, y + h / 2 + (1 - ease) * 18)
  ctx.rotate(0.011)
  ctx.globalAlpha *= ease
  ctx.translate(-w / 2, -h / 2)

  ctx.fillStyle = 'rgba(60, 48, 36, 0.11)'
  ctx.beginPath(); ctx.roundRect(6, 9, w, h, 10); ctx.fill()

  ctx.fillStyle = PALETTE.notePaper
  ctx.strokeStyle = PALETTE.noteEdge
  ctx.lineWidth = 2
  ctx.beginPath(); ctx.roundRect(0, 0, w, h, 10); ctx.fill(); ctx.stroke()

  ctx.save()
  ctx.translate(w / 2, -3); ctx.rotate(-0.04)
  ctx.fillStyle = PALETTE.tape; ctx.fillRect(-46, -10, 92, 20)
  ctx.restore()

  ctx.font = `700 18px ${FONT_HAND}`
  ctx.fillStyle = PALETTE.graphite; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'
  ctx.fillText(title, 20, 25)
  ctx.strokeStyle = '#E5DCCD'; ctx.lineWidth = 1.4
  ctx.beginPath(); ctx.moveTo(16, 43); ctx.lineTo(w - 16, 43); ctx.stroke()

  const [lo, hi] = win.relRange
  const lineH = Math.min(28, (h - 60) / Math.max(1, win.lines.length))
  let fontSize = Math.min(15, lineH * 0.56)
  // Auto-fit font size cleanly to longest visible code line so monospace never squashes horizontally
  const maxCodeW = w - 60
  ctx.font = `650 ${fontSize}px ${FONT_MONO}`
  const widest = Math.max(1, ...win.lines.map(l => ctx.measureText(l).width))
  if (widest > maxCodeW) fontSize = Math.max(12.0, fontSize * (maxCodeW / widest))

  win.lines.forEach((raw, idx) => {
    const rel = idx + 1
    const actualLn = win.startNum + idx
    const ly = 58 + idx * lineH
    const active = lo > 0 && rel >= lo && rel <= hi
    if (active) {
      highlighterSweep(ctx, 14, ly - lineH * 0.44, w - 28, lineH * 0.88, hlP, 'rgba(242, 197, 84, 0.52)', actualLn * 7)
      ctx.fillStyle = PALETTE.coral
      ctx.fillRect(10, ly - lineH * 0.38, 3.5, lineH * 0.76)
    }
    ctx.font = `500 ${fontSize * 0.86}px ${FONT_MONO}`
    ctx.fillStyle = active ? PALETTE.coral : '#A4988B'
    ctx.textAlign = 'right'
    ctx.fillText(String(actualLn), 38, ly)

    ctx.font = `${active ? 650 : 450} ${fontSize}px ${FONT_MONO}`
    ctx.fillStyle = active ? '#221B16' : '#574C44'
    ctx.textAlign = 'left'
    ctx.fillText(raw, 48, ly, w - 60)
  })
  ctx.restore()
}

// Convert legacy or new filmScript cleanly into Z-flow v2 format (zero spoiler fallback if unmigrated)
export function normalizeScript(q) {
  const fs = q.filmScript
  if (fs && fs.act2?.visual && fs.act4?.visual) {
    return fs
  }
  // Safe fallback for any problem whose pXX hasn't been upgraded yet
  const d = q.deep || {}
  const rawView = q.steps?.[0]?.views?.[0]
  const fallbackCells = rawView?.type === 'row' || rawView?.type === 'list'
    ? (rawView.values || []).slice(0, 6)
    : [1, 2, 3, 4]
  const fallbackVisual = rawView?.type === 'grid'
    ? { type: 'matrix-flow', grid: (rawView.values || [[1, 2], [3, 4]]).slice(0, 4).map(r => r.slice(0, 5)) }
    : rawView?.type === 'tree'
      ? { type: 'tree-paths', nodes: (rawView.values || [1, 2, 3]).slice(0, 15) }
      : rawView?.type === 'list'
        ? { type: 'linked-nodes', lanes: [{ nodes: fallbackCells }] }
        : { type: 'array-tape', label: rawView?.label || 'nums', cells: fallbackCells }

  const edge = d.edgeCases?.[0] || { case: q.input, why: q.pitfall }
  return {
    act1: {
      badge: `${q.group} · ${q.method}`,
      goal: q.task.slice(0, 30),
      visual: fallbackVisual,
      brute: {
        title: fs?.act1?.bruteTitle || d.approaches?.[0]?.name?.slice(0, 14) || '暴力枚举',
        hint: (fs?.act1?.bruteLines?.[0] || d.evolution?.[0]?.text || '逐一枚举候选区间').slice(0, 28),
        cost: `${d.approaches?.[0]?.time || 'O(n²)'} 重复计算超时`,
        caption: (fs?.act1?.crossText || '存在大量重复扫描').slice(0, 18),
      },
      narration: fs?.act1?.narration || [
        `第 ${q.id} 题，${q.title}。${q.task.slice(0, 36)}`,
        '直接暴力枚举会有大量重复计算，数据规模一大就会超时。',
      ],
    },
    act2: {
      heading: (fs?.act3?.heading || `核心推导 · ${q.method}`).slice(0, 24),
      visual: fallbackVisual,
      sideCard: {
        title: '核心转化',
        rows: [
          { text: (fs?.act3?.premise || d.evolution?.[2]?.text || q.idea).slice(0, 20) },
          { text: (fs?.act3?.keyInsight || q.method).slice(0, 20), tone: 'sky' },
          { text: `目标复杂度 ${q.time}`, tone: 'sage' },
        ],
      },
      ruleBanner: {
        tone: 'mustard',
        text: (fs?.act3?.goldenRule || d.takeaway || q.idea).slice(0, 46),
      },
      narration: fs?.act3?.narration || [
        (d.evolution?.[2]?.text || q.idea).slice(0, 48),
        (d.takeaway || q.method).slice(0, 48),
      ],
    },
    act3Intro: fs?.act4Intro || '现在对照右侧代码，用这个例子一步步走一遍。',
    act4: {
      heading: '易错边界与反例压测',
      visual: {
        type: 'bug-diff',
        caseTitle: `反例：${edge.case}`.slice(0, 28),
        miniVisual: fallbackVisual,
        failMsg: edge.why.slice(0, 34),
        wrong: { tag: '常见误写', lines: [q.pitfall.slice(0, 36)] },
        right: { tag: '正确写法', lines: [(d.takeaway || q.method).slice(0, 36)] },
      },
      narration: [
        `写完代码后，拿边界反例 ${edge.case.slice(0, 18)} 压测一下最容易出错的细节。`,
        q.pitfall.slice(0, 48),
      ],
    },
    act5: {
      badge: `${q.method} · ${q.code.split('\n').length} 行核心骨架`,
      formula: (fs?.act5?.formula || d.takeaway || q.method).slice(0, 38),
      verdict: fs?.act5?.verdict || `时间 ${q.time} · 空间 ${q.space}`,
      narration: fs?.act5?.narration || [
        `复习直接记核心骨架：${(d.takeaway || q.method).slice(0, 32)}。`,
        `时间复杂度 ${q.time}，空间复杂度 ${q.space}。`,
      ],
    },
  }
}

// Build cue list from normalized Z-flow script (shared by real render AND <2s validator!)
export function buildScriptLines(q) {
  const fs = normalizeScript(q)
  const lines = []
  fs.act1.narration.forEach((text, i) => lines.push({
    id: `a1_${i}`, act: 'act1', text, pauseAfter: i === fs.act1.narration.length - 1 ? 0.50 : 0.26,
  }))
  fs.act2.narration.forEach((text, i) => lines.push({
    id: `a2_${i}`, act: 'act2', text, pauseAfter: i === fs.act2.narration.length - 1 ? 0.50 : 0.28,
  }))
  lines.push({ id: 'a3_intro', act: 'act3', stepIdx: -1, text: fs.act3Intro, pauseAfter: 0.26 })
  q.steps.forEach((step, idx) => {
    const parts = splitStepSentences(step.text)
    parts.forEach((part, j) => {
      lines.push({
        id: `a3_s${idx}_${j}`,
        act: 'act3',
        stepIdx: idx,
        text: part,
        pauseAfter: j === parts.length - 1 ? (idx === q.steps.length - 1 ? 0.48 : 0.30) : 0.16,
      })
    })
  })
  fs.act4.narration.forEach((text, i) => lines.push({
    id: `a4_${i}`, act: 'act4', text, pauseAfter: i === fs.act4.narration.length - 1 ? 0.50 : 0.28,
  }))
  fs.act5.narration.forEach((text, i) => lines.push({
    id: `a5_${i}`, act: 'act5', text, pauseAfter: i === fs.act5.narration.length - 1 ? 1.50 : 0.30,
  }))
  return { fs, lines }
}

// Build deterministic synthetic timeline (no TTS calls) for fast <2s geometry/layout validation
export function buildSyntheticTimeline(lines) {
  let cursor = 0.55
  const cues = []
  for (const item of lines) {
    const dur = Math.max(1.8, item.text.length * 0.185)
    const start = +cursor.toFixed(3)
    const end = +(start + dur).toFixed(3)
    const nextCursor = +(end + (item.pauseAfter ?? 0.28)).toFixed(3)
    cues.push({
      id: item.id, act: item.act, text: item.text,
      start, end, dur: +dur.toFixed(3),
      segmentStart: start, segmentEnd: nextCursor,
    })
    cursor = nextCursor
  }
  const duration = Math.ceil((cursor + 1.4) * FPS) / FPS
  return { cues, duration, fps: FPS }
}

// Core frame-renderer factory (shared by full render, --sample stills, and <2s verify-visuals!)
export function createFilmScene(q, fs, timeline, canvas) {
  const dur = timeline.duration
  const cues = timeline.cues
  const cuesByAct = act => cues.filter(c => c.act === act)
  const actStart = act => cuesByAct(act)[0].segmentStart
  const actEnd = act => cuesByAct(act).at(-1).segmentEnd

  const acts = [
    { id: 'act1', title: ACT_TITLES[0], start: 0, end: actEnd('act1'), mood: 'curious' },
    { id: 'act2', title: ACT_TITLES[1], start: actStart('act2'), end: actEnd('act2'), mood: 'bright' },
    { id: 'act3', title: ACT_TITLES[2], start: actStart('act3'), end: actEnd('act3'), mood: 'curious' },
    { id: 'act4', title: ACT_TITLES[3], start: actStart('act4'), end: actEnd('act4'), mood: 'tense' },
    { id: 'act5', title: ACT_TITLES[4], start: actStart('act5'), end: dur, mood: 'finale' },
  ]

  const stepWindows = q.steps.map((step, idx) => {
    const sc = cues.filter(c => c.id.startsWith(`a3_s${idx}_`))
    return {
      idx, step,
      start: sc[0].segmentStart,
      speechStart: sc[0].start,
      end: sc.at(-1).segmentEnd,
    }
  })

  const a1c = cuesByAct('act1'), a2c = cuesByAct('act2'), a4c = cuesByAct('act4'), a5c = cuesByAct('act5')
  const pullStart = Math.max(a5c[0].start + 2.0, a5c.at(-1).end + 0.15)

  // Z-Flow Camera Choreography across ONE continuous 2700×1600 whiteboard sheet:
  //   Q1 (680, 380) -> Q2 (2020, 380) -> Q3 (698, 1175) -> Q4 (2020, 1175) -> Center (1350, 785)
  const camKeys = [
    { t: 0,                   cx: 680,  cy: 380,  zoom: 1.00, rot: -0.003 },
    { t: acts[0].end - 0.10,  cx: 680,  cy: 380,  zoom: 0.99, rot: 0.002 },
    { t: acts[1].start + 0.58,cx: 2020, cy: 380,  zoom: 1.00, rot: -0.003 },
    { t: acts[1].end - 0.10,  cx: 2020, cy: 380,  zoom: 0.99, rot: 0.002 },
    { t: acts[2].start + 0.62,cx: 698,  cy: 1175, zoom: 0.99, rot: -0.002 },
    { t: acts[2].end - 0.10,  cx: 698,  cy: 1175, zoom: 0.99, rot: 0.002 },
    { t: acts[3].start + 0.58,cx: 2020, cy: 1175, zoom: 0.99, rot: -0.002 },
    { t: acts[3].end - 0.10,  cx: 2020, cy: 1175, zoom: 0.99, rot: 0.002 },
    { t: a5c[0].start + 0.60, cx: 1350, cy: 785,  zoom: 0.92, rot: -0.002 },
    { t: pullStart,           cx: 1350, cy: 785,  zoom: 0.92, rot: 0.001 },
    { t: Math.min(dur - 0.4, pullStart + 2.1), cx: 1350, cy: 785, zoom: 0.415, rot: 0.000 },
    { t: dur,                 cx: 1350, cy: 785,  zoom: 0.415, rot: 0.000 },
  ]

  function sampleCamera(t) {
    if (t <= camKeys[0].t) return camKeys[0]
    for (let i = 0; i < camKeys.length - 1; i++) {
      const a = camKeys[i], b = camKeys[i + 1]
      if (t >= a.t && t <= b.t) {
        const u = easeInOutCubic((t - a.t) / Math.max(0.001, b.t - a.t))
        return { cx: lerp(a.cx, b.cx, u), cy: lerp(a.cy, b.cy, u), zoom: lerp(a.zoom, b.zoom, u), rot: lerp(a.rot, b.rot, u) }
      }
    }
    return camKeys.at(-1)
  }

  const ctx = canvas.getContext('2d')
  const titleStr = `${q.id}. ${q.title}`
  ctx.font = `700 44px ${FONT_HAND}`
  const titleFontSize = Math.min(44, Math.max(28, Math.floor(44 * 520 / Math.max(1, ctx.measureText(titleStr).width))))

  function renderFrame(t, { skipPaper = false, skipOverlay = false, onlyQuad = null } = {}) {
    const cam = sampleCamera(t)
    ctx.save()
    ctx.fillStyle = PALETTE.paper
    ctx.fillRect(0, 0, W, H)

    ctx.translate(W / 2, 336)
    ctx.rotate(cam.rot)
    ctx.scale(cam.zoom, cam.zoom)
    ctx.translate(-cam.cx, -cam.cy)

    if (!skipPaper) {
      const viewW = (W / cam.zoom) * 1.38
      const viewH = (H / cam.zoom) * 1.38
      const tx0 = Math.floor((cam.cx - viewW / 2) / 512) * 512
      const ty0 = Math.floor((cam.cy - viewH / 2) / 512) * 512
      for (let x = tx0; x < cam.cx + viewW / 2; x += 512) {
        for (let y = ty0; y < cam.cy + viewH / 2; y += 512) {
          ctx.drawImage(paperTile, x, y)
        }
      }
    }

    // Light construction dividers between the 4 Z-flow quadrants
    handLine(ctx, 1350, 95, 1350, 1485, 1, { color: PALETTE.construction, width: 1.5, dashed: true, wobble: 0.5, seed: 501 })
    handLine(ctx, 95, 785, 2605, 785, 1, { color: PALETTE.construction, width: 1.5, dashed: true, wobble: 0.5, seed: 502 })

    let activeTip = null
    const track = tip => { if (tip?.active) activeTip = tip }

    // Q1 Top-Left: Act 1 — Problem Intuition & Brute Bottleneck
    if ((!onlyQuad || onlyQuad === 'q1') && inView(cam, QUAD_BOUNDS.q1)) {
      renderAct1Quad(ctx, q, fs, { t, a1c, titleStr, titleFontSize, track })
    }

    // Q2 Top-Right: Act 2 — Visual Derivation & Core Invariant
    if ((!onlyQuad || onlyQuad === 'q2') && t > a2c[0].start - 0.5 && inView(cam, QUAD_BOUNDS.q2)) {
      renderAct2Quad(ctx, q, fs, { t, a2c, track })
    }

    // Q3 Bottom-Left: Act 3 — 30fps Sketch Walkthrough + Synced Code Note
    const t3 = acts[2].start
    if ((!onlyQuad || onlyQuad === 'q3') && t > t3 - 0.5 && inView(cam, QUAD_BOUNDS.q3)) {
      let curSW = stepWindows[0]
      let prevStep = null
      let stepProg = 1
      let hlP = 1
      if (t < stepWindows[0].start) {
        curSW = stepWindows[0]
        hlP = subProgress(t, t3 + 0.3, 0.6)
      } else {
        for (let i = 0; i < stepWindows.length; i++) {
          if (t >= stepWindows[i].start) {
            curSW = stepWindows[i]
            prevStep = i > 0 ? stepWindows[i - 1].step : null
          }
        }
        stepProg = subProgress(t, curSW.start, 0.70)
        hlP = subProgress(t, curSW.start + 0.06, 0.55)
      }

      const stepBadge = `步骤 ${curSW.idx + 1} / ${q.steps.length} · ${curSW.step.title}`
      sketchText(ctx, stepBadge, 148, 944, subProgress(t, t3, 0.7), { size: 28, font: FONT_HAND, color: PALETTE.graphite, weight: 700, maxW: 605 })

      const pBoard = subProgress(t, t3, 0.85)
      ctx.save()
      ctx.translate(122, 976)
      ctx.scale(0.95, 0.95)
      const tip = sketchBoard(ctx, curSW.step, {
        id: q.id, progress: stepProg, reveal: pBoard, prev: prevStep, time: t,
      })
      if (tip?.active) activeTip = { x: 122 + tip.x * 0.95, y: 976 + tip.y * 0.95, active: true }
      ctx.restore()

      // Step progress dots + non-spoiler target/output label
      const dotX0 = 160, dotY = 1368
      q.steps.forEach((_, idx) => {
        const dx = dotX0 + idx * 24
        ctx.fillStyle = idx === curSW.idx ? PALETTE.coral : idx < curSW.idx ? PALETTE.sage : PALETTE.construction
        ctx.beginPath()
        ctx.roundRect(dx, dotY - 4, idx === curSW.idx ? 18 : 8, 8, 4)
        ctx.fill()
      })
      const isFinalStep = curSW.idx === q.steps.length - 1
      let statusTxt = (isFinalStep ? `最终返回：${q.output} ✓` : `输入：${q.input}`).replace(/,\s+/g, ',')
      const maxStatusW = 416
      ctx.font = `${isFinalStep ? 700 : 500} 15px ${FONT_MONO}`
      if (ctx.measureText(statusTxt).width > maxStatusW) {
        // Middle-elide so trailing parameters like ", k=7" or ", targetSum=5" are ALWAYS preserved!
        let head = Math.floor(statusTxt.length * 0.55), tail = Math.min(18, Math.floor(statusTxt.length * 0.35))
        while (head > 8 && ctx.measureText(statusTxt.slice(0, head) + '…' + statusTxt.slice(-tail)).width > maxStatusW) {
          head--
        }
        statusTxt = statusTxt.slice(0, head) + '…' + statusTxt.slice(-tail)
      }
      sketchText(ctx, statusTxt, dotX0 + q.steps.length * 24 + 14, dotY, pBoard, {
        size: 15, font: FONT_MONO, color: isFinalStep ? PALETTE.sage : PALETTE.graphiteSoft, weight: isFinalStep ? 700 : 500, maxW: maxStatusW,
      })

      // Right half of Q3: slightly tilted sticky-note Python 3 code card (wider for long lines!)
      drawWindowedCodeNote(
        ctx, 744, 946, 514, 434,
        `Python 3 · ${q.method}`,
        q.code, curSW.step.line,
        subProgress(t, t3 + 0.15, 0.75), hlP
      )
    }

    // Q4 Bottom-Right: Act 4 — Boundary Stress-Test & Line-Locked Bug Diff
    if ((!onlyQuad || onlyQuad === 'q4') && t > a4c[0].start - 0.5 && inView(cam, QUAD_BOUNDS.q4)) {
      renderAct4Quad(ctx, q, fs, { t, a4c, track })
    }

    // Center Medallion: Act 5 — Summary Card + Soft Paper Veil during 0.92x hold -> Pull-Back 0.415x
    const t5 = acts[4].start
    if (t > t5 - 0.1 && (!onlyQuad || onlyQuad === 'center') && inView(cam, QUAD_BOUNDS.center)) {
      const pCard = subProgress(t, t5, 0.85)
      // Soft cream veil fades background quadrants cleanly during 0.92x reading close-up, dissolving to 0 on pull-back!
      const veilAlpha = clamp((cam.zoom - 0.48) / 0.42) * 0.94 * easeOutCubic(pCard)
      if (!onlyQuad && veilAlpha > 0.02) {
        ctx.save()
        ctx.fillStyle = PALETTE.paper
        ctx.globalAlpha = veilAlpha
        ctx.fillRect(0, 0, 2700, 1600)
        ctx.restore()
      }
      const cx = 1350, cy = 785, cw = 760, ch = 244
      ctx.save()
      ctx.globalAlpha = easeOutCubic(pCard)
      ctx.fillStyle = 'rgba(60, 48, 36, 0.14)'
      ctx.beginPath(); ctx.roundRect(cx - cw / 2 + 8, cy - ch / 2 + 10, cw, ch, 14); ctx.fill()
      ctx.fillStyle = PALETTE.notePaper
      ctx.beginPath(); ctx.roundRect(cx - cw / 2, cy - ch / 2, cw, ch, 14); ctx.fill()
      ctx.restore()

      track(handRect(ctx, cx - cw / 2, cy - ch / 2, cw, ch, pCard, { color: PALETTE.graphite, width: 3.2, seed: 120 }))
      track(highlighterSweep(ctx, cx - 280, cy - 94, 560, 30, subProgress(t, t5 + 0.2, 0.6), PALETTE.mustardSoft, 121))
      sketchText(ctx, `${q.id}. ${q.title} · 终极记忆卡`, cx, cy - 78, pCard, {
        size: 27, font: FONT_HAND, color: PALETTE.graphite, weight: 700, align: 'center', maxW: 690,
      })
      sketchText(ctx, fs.act5.badge || fs.act5.acBadge || q.method, cx, cy - 30, subProgress(t, t5 + 0.3, 0.55), {
        size: 20, font: FONT_PEN, color: PALETTE.sage, weight: 700, align: 'center', maxW: 690,
      })
      const isCnFormula = /[^\x00-\xff]/.test(fs.act5.formula)
      const fFont = isCnFormula ? FONT_HAND : FONT_MONO
      const fMax = isCnFormula ? 29 : 30
      ctx.font = `700 ${fMax}px ${fFont}`
      const fNatW = Math.max(1, ctx.measureText(fs.act5.formula).width)
      const fSize = Math.max(20, Math.min(fMax, fMax * (656 / fNatW)))
      sketchText(ctx, fs.act5.formula, cx, cy + 22, subProgress(t, t5 + 0.45, 0.55), {
        size: fSize, font: fFont, color: PALETTE.graphite, weight: 700, align: 'center', maxW: 660,
      })
      sketchText(ctx, fs.act5.verdict, cx, cy + 80, subProgress(t, t5 + 0.68, 0.55), {
        size: 22, font: FONT_HAND, color: PALETTE.coral, weight: 700, align: 'center', maxW: 690,
      })

      // Coral oval completes right after the formula appears (never waits until pull-back shrink!)
      const pCircle = subProgress(t, t5 + 1.05, 0.80)
      if (pCircle > 0) {
        track(handCircle(ctx, cx, cy + 22, 348, 38, pCircle, { color: PALETTE.coral, width: 4.6, seed: 125 }))
      }
    }

    if (activeTip) drawStylus(ctx, activeTip, false)
    ctx.restore()

    if (!skipOverlay) {
      let curCue = null
      for (const c of cues) {
        if (t >= c.start - 0.08 && t <= c.end + 0.20) { curCue = c; break }
      }
      let curAct = acts[0]
      for (const a of acts) if (t >= a.start) curAct = a
      const subAlpha = curCue
        ? Math.min(clamp((t - (curCue.start - 0.08)) / 0.14), clamp(((curCue.end + 0.20) - t) / 0.16))
        : 0

      drawScreenOverlay(ctx, W, H, {
        problemTitle: titleStr,
        chapterLabel: curAct.title,
        subtitle: curCue?.text || '',
        subtitleAlpha: subAlpha,
        progress: t / dur,
        chapters: acts,
      })
    }
  }

  return { acts, stepWindows, a1c, a2c, a4c, a5c, pullStart, dur, renderFrame }
}

export async function renderStudioFilm(q, { sampleOnly = false } = {}) {
  const { fs, lines } = buildScriptLines(q)
  const tmpDir = `.work/studio/${q.id}`
  mkdirSync(tmpDir, { recursive: true })
  mkdirSync('videos', { recursive: true })

  const timeline = sampleOnly ? buildSyntheticTimeline(lines) : await buildVoiceTimeline(lines)
  const canvas = createCanvas(W, H)
  const scene = createFilmScene(q, fs, timeline, canvas)
  const { acts, stepWindows, a1c, a2c, a4c, a5c, pullStart, dur, renderFrame } = scene

  if (sampleOnly) {
    const samples = [
      ['01-act1', a1c.at(-1).start + 0.85],
      ['02-act2', a2c.at(-1).start + 0.95],
      ['03-act3', stepWindows[Math.min(2, stepWindows.length - 1)].start + 1.15],
      ['04-act4', a4c.at(-1).start + 0.95],
      ['05-act5-card', pullStart - 0.15],
      ['06-act5-wide', dur - 0.25],
    ]
    for (const [name, sec] of samples) {
      renderFrame(clamp(sec, 0, dur))
      writeFileSync(`${tmpDir}/${name}.png`, canvas.toBuffer('image/png'))
    }
    console.log(`Sample stills saved -> ${tmpDir}/01..06.png (${dur.toFixed(1)}s)`)
    return
  }

  const cues = timeline.cues
  const events = [
    { t: a1c[0].start + 0.05, type: 'draw', dur: 0.9, pan: 0.35 },
    { t: a1c[0].start + 0.50, type: 'highlight', dur: 0.45, pan: 0.45 },
    { t: a1c.at(-1).start + 0.20, type: 'scribble', dur: 0.60, pan: 0.65 },

    { t: acts[1].start - 0.15, type: 'pan', dur: 0.75, pan: 0.65 },
    { t: a2c[0].start + 0.15, type: 'draw', dur: 1.0, pan: 0.48 },
    { t: a2c.at(-1).start + 0.15, type: 'highlight', dur: 0.55, pan: 0.52 },
    { t: a2c.at(-1).start + 0.70, type: 'tap', pan: 0.55 },

    { t: acts[2].start - 0.15, type: 'pan', dur: 0.78, pan: 0.35 },
    { t: cues.find(c => c.id === 'a3_intro').start + 0.15, type: 'draw', dur: 0.9, pan: 0.45 },
    ...stepWindows.map(sw => ({
      t: sw.speechStart + 0.15,
      type: [11, 42].includes(q.id) && sw.idx > 0 ? 'water' : 'tap',
      dur: 0.45, pan: 0.42,
    })),

    { t: acts[3].start - 0.15, type: 'pan', dur: 0.75, pan: 0.65 },
    { t: a4c[0].start + 0.20, type: 'draw', dur: 0.90, pan: 0.45 },
    { t: a4c.at(-1).start + 0.15, type: 'highlight', dur: 0.55, pan: 0.58 },

    { t: acts[4].start - 0.12, type: 'pan', dur: 0.82, pan: 0.50 },
    { t: a5c[0].start + 0.20, type: 'highlight', dur: 0.55, pan: 0.50 },
    { t: acts[4].start + 1.05, type: 'circle', dur: 0.90, pan: 0.50 },
    { t: pullStart + 0.05, type: 'pan', dur: 0.95, pan: 0.50 },
  ]

  // Mix acoustic score + foley + neural voice
  const specPath = `${tmpDir}/audio_spec.json`
  const rawWav = `${tmpDir}/mix_raw.wav`
  writeFileSync(specPath, JSON.stringify({ duration: dur, cues, acts, events, keyIdx: q.id }))
  execFileSync('uv', ['run', '--with', 'numpy', '--with', 'scipy', 'python', 'scripts/studio/audio_mix.py', specPath, rawWav], { stdio: 'ignore' })

  // Crisp WebP poster from Act 1 visual hook
  renderFrame(clamp(a1c.at(-1).start + 0.85, 0, dur))
  writeFileSync(`${tmpDir}/poster.webp`, canvas.toBuffer('image/webp', 90))

  // Render 30fps continuous H.264 video stream
  const totalFrames = Math.round(dur * FPS)
  const silentMp4 = `${tmpDir}/video_only.mp4`
  const ff = spawn('ffmpeg', [
    '-y', '-nostdin', '-v', 'error',
    '-f', 'rawvideo', '-s', `${W}x${H}`, '-pixel_format', 'rgba',
    '-framerate', String(FPS), '-i', 'pipe:0',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'veryfast',
    '-g', '60', '-threads', '3',
    silentMp4
  ], { stdio: ['pipe', 'ignore', 'inherit'] })
  const done = once(ff, 'close')
  for (let f = 0; f < totalFrames; f++) {
    renderFrame(f / FPS)
    if (!ff.stdin.write(canvas.data())) await once(ff.stdin, 'drain')
  }
  ff.stdin.end()
  const [code] = await done
  if (code !== 0) throw Error(`视频编码失败 #${q.id} code=${code}`)

  // Two-pass loudnorm (-14 LUFS) + mux
  const pass1 = spawnSync('ffmpeg', [
    '-nostdin', '-i', rawWav,
    '-af', 'loudnorm=I=-14:TP=-1.0:LRA=11:print_format=json',
    '-f', 'null', '-'
  ], { encoding: 'utf8' })
  const m = (pass1.stderr || '').match(/\{[\s\S]*?"input_i"[\s\S]*?\}/)
  const stats = m ? JSON.parse(m[0]) : null
  const af = stats
    ? `loudnorm=I=-14:TP=-1.0:LRA=11:measured_I=${stats.input_i}:measured_TP=${stats.input_tp}:measured_LRA=${stats.input_lra}:measured_thresh=${stats.input_thresh}:offset=${stats.target_offset}:linear=true`
    : 'loudnorm=I=-14:TP=-1.0:LRA=11'

  const partialMp4 = `${tmpDir}/partial.mp4`
  execFileSync('ffmpeg', [
    '-y', '-nostdin', '-v', 'error',
    '-i', silentMp4, '-i', rawWav,
    '-c:v', 'copy',
    '-af', af, '-c:a', 'aac', '-b:a', '128k', '-ar', '44100', '-ac', '2',
    '-movflags', '+faststart',
    '-metadata', `title=${q.id}. ${q.title} · AlgoStep`,
    '-shortest',
    partialMp4
  ], { stdio: 'inherit' })

  const meta = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-of', 'json', '-show_streams', '-show_format', partialMp4]))
  const vStream = meta.streams.find(s => s.codec_name === 'h264')
  const aStream = meta.streams.find(s => s.codec_name === 'aac')
  if (!vStream || !aStream || Math.abs(Number(vStream.duration) - dur) > 0.2) {
    throw Error(`成片校验异常 #${q.id}: got ${vStream?.duration}, expected ${dur}`)
  }

  // Clickable chapters aligned with Z-flow 5 Acts (Act 1 -> Act 2 -> Act 3 steps -> Act 4 -> Act 5)
  const chapters = [
    { title: ACT_TITLES[0], at: 0, line: 0 },
    { title: ACT_TITLES[1], at: +acts[1].start.toFixed(3), line: 0 },
    ...stepWindows.map(sw => ({ title: sw.step.title, at: +sw.start.toFixed(3), line: sw.step.line })),
    { title: ACT_TITLES[3], at: +acts[3].start.toFixed(3), line: 0 },
    { title: ACT_TITLES[4], at: +acts[4].start.toFixed(3), line: 0 },
  ]

  writeFileSync(`${tmpDir}/meta.json`, JSON.stringify({
    source: studioStamp(q),
    style: 'tablet-sketch-30fps-zflow',
    voice: { provider: PROVIDER, model: PROVIDER === 'openai' ? OPENAI_MODEL : 'edge-tts', voice: VOICE },
    duration: +Number(vStream.duration).toFixed(3),
    chapters,
  }))
  renameSync(partialMp4, `videos/${q.id}.mp4`)
  renameSync(`${tmpDir}/poster.webp`, `videos/${q.id}.webp`)
  renameSync(`${tmpDir}/meta.json`, `videos/${q.id}.json`)
  unlinkSync(silentMp4)
  unlinkSync(rawWav)
  console.log(`${new Date().toLocaleTimeString()} ✓ #${q.id} ${q.title} (${Number(vStream.duration).toFixed(1)}s, 30fps, ${VOICE})`)
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [flag, ...args] = process.argv.slice(2)
  if (flag === '--one') {
    await renderStudioFilm(choose(args)[0])
  } else if (flag === '--sample') {
    await renderStudioFilm(choose(args)[0], { sampleOnly: true })
  } else {
    const force = process.argv.includes('--force')
    const ids = process.argv.slice(2).filter(a => !a.startsWith('--'))
    const pending = q => {
      if (force) return true
      const jp = `videos/${q.id}.json`
      if (!existsSync(jp) || !existsSync(`videos/${q.id}.mp4`) || !existsSync(`videos/${q.id}.webp`)) return true
      try { return JSON.parse(readFileSync(jp, 'utf8')).source !== studioStamp(q) } catch { return true }
    }
    const qs = choose(ids).filter(pending)
    console.log(`待渲染 Z-Flow 平板手绘 30fps 影片：${qs.length} 部 (并发 JOBS=${process.env.JOBS || 4}, 音色=${VOICE})`)
    const failed = []
    await Promise.all(Array.from({ length: Number(process.env.JOBS || 4) }, async () => {
      while (qs.length) {
        const q = qs.shift()
        const proc = spawn(process.execPath, [fileURLToPath(import.meta.url), '--one', String(q.id)], { stdio: 'inherit' })
        const [code] = await once(proc, 'close')
        if (code !== 0) {
          console.error(`❌ 渲染失败 #${q.id} ${q.title}`)
          failed.push(q.id)
        }
      }
    }))
    if (failed.length) {
      console.error('失败题号:', failed.join(' '))
      process.exit(1)
    }
    console.log('🎉 全部 Z-Flow 平板手绘 30fps 影片渲染完成！')
  }
}
