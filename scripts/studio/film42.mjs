// Flagship Prototype Film: #42 接雨水 (Tablet-Sketch / Whiteboard Explainer Style)
// 5 Acts on ONE continuous 2700×1520 warm cream textured whiteboard sheet, 1280×720 @ 30fps continuous motion,
// Microsoft Neural Voice (zh-CN-YunyangNeural) + Acoustic Score + Procedural Pen/Water Foley + Two-Pass -14 LUFS Mix.
import { createCanvas } from '@napi-rs/canvas'
import { execFileSync, spawn, spawnSync } from 'node:child_process'
import { once } from 'node:events'
import { mkdirSync, renameSync, writeFileSync } from 'node:fs'
import { buildVoiceTimeline, FPS } from './voice.mjs'
import {
  PALETTE, FONT_HAND, FONT_PEN, FONT_LATIN, FONT_MONO,
  clamp, lerp, easeOutCubic, easeInOutCubic, easeOutBack, subProgress,
  createPaperTile, handLine, handPolyline, handRect, handCircle, handArrow,
  handScribble, markerWash, highlighterSweep, sketchText, drawStylus,
  drawCodeNote, drawScreenOverlay
} from './sketch.mjs'

const W = 1280, H = 720

const CODE_LINES = [
  'def trap(self, height):',
  '    l, r = 0, len(height) - 1',
  '    left = right = water = 0',
  '    while l <= r:',
  '        left = max(left, height[l])',
  '        right = max(right, height[r])',
  '        if left <= right:',
  '            water += left - height[l]',
  '            l += 1',
  '        else:',
  '            water += right - height[r]',
  '            r -= 1',
  '    return water',
]

// Short, natural spoken lines (each 12-28 chars so subtitles stay ultra-clean and choreography hits every beat!)
const SCRIPT = [
  // Act 1: Hook & Brute Force Bottleneck (Region A)
  { id: 'a1_title', act: 'act1', text: '今天我们彻底吃透力扣 42 题，接雨水。', pauseAfter: 0.35 },
  { id: 'a1_bars',  act: 'act1', text: '给出一排宽为 1 的柱子，下雨后低洼处一共能留住多少水？', pauseAfter: 0.35 },
  { id: 'a1_brute', act: 'act1', text: '最直觉的做法，是对每根柱子都向左右扫一遍，找两侧最高挡板。', pauseAfter: 0.25 },
  { id: 'a1_cross', act: 'act1', text: '但这样重复扫描是 O(n²) 的，数据一长就会直接超时。', pauseAfter: 0.55 },

  // Act 2: Two Perspectives & User's Real History (Region B)
  { id: 'a2_intro', act: 'act2', text: '翻看你自己的提交记录，其实已经走过一条非常漂亮的演进路线。', pauseAfter: 0.30 },
  { id: 'a2_stack', act: 'act2', text: '你 2024 年写过单调栈，形象地叫它横着看、一层层往下灌水泥。', pauseAfter: 0.30 },
  { id: 'a2_pre',   act: 'act2', text: '后来又写了前后缀极值数组，改成竖着按列计算每格的水深。', pauseAfter: 0.30 },
  { id: 'a2_bug',   act: 'act2', text: '不过早期写 C++ 时，曾把定长数组开成 220，遇到 980 根柱子直接越界崩溃。', pauseAfter: 0.30 },
  { id: 'a2_ask',   act: 'act2', text: '那能不能干脆省掉整张数组，把额外空间压到 O(1) 呢？', pauseAfter: 0.60 },

  // Act 3: Core Invariant / Aha Moment (Region C)
  { id: 'a3_setup', act: 'act3', text: '秘诀就在木桶短板原理。想象左端最高是 2，右端最高是 1。', pauseAfter: 0.30 },
  { id: 'a3_cloud', act: 'act3', text: '中间哪怕隔着迷雾、藏着再高的柱子，右侧这一格的水位也绝不会超过 1。', pauseAfter: 0.35 },
  { id: 'a3_rule',  act: 'act3', text: '因为左边已经有更高的 2 兜底！所以哪边最高值更矮，就立刻结算哪边。', pauseAfter: 0.60 },

  // Act 4: Continuous 30fps Live Walkthrough + Sticky-Note Code Sync (Region D)
  { id: 'a4_init',  act: 'act4', text: '我们用 2、0、3、0、1 跑一遍双指针，同步看右侧这段 13 行代码。', pauseAfter: 0.30 },
  { id: 'a4_s1',    act: 'act4', text: '初始左高为 2、右高为 1。右边更矮，先结算右端，柱顶刚好齐平，积水 0。', pauseAfter: 0.28 },
  { id: 'a4_s2',    act: 'act4', text: '右指针左移到洼地 0。右高仍是 1 且左边更高，这一格立刻稳稳存下 1 格水。', pauseAfter: 0.32 },
  { id: 'a4_s3',    act: 'act4', text: '接着右指针遇到高度 3，右高刷新为 3。现在变成左边更矮，改结算左端 2。', pauseAfter: 0.30 },
  { id: 'a4_s4',    act: 'act4', text: '左指针右移到洼地 0。两侧挡板分别是 2 和 3，水位取 2，再存 2 格，累计 3 格。', pauseAfter: 0.32 },
  { id: 'a4_s5',    act: 'act4', text: '最后两指针在最高柱 3 相遇，柱顶无水，遍历结束，直接返回总积水 3。', pauseAfter: 0.55 },

  // Act 5: Personal Evolution & Wide Poster Pull-Back + Last Red Circle
  { id: 'a5_me',    act: 'act5', text: '你 2025 年的 3 毫秒 Python 通过代码已经达到这个最优复杂度，非常简洁。', pauseAfter: 0.32 },
  { id: 'a5_close', act: 'act5', text: '复习就记这一句：谁矮结算谁，一步到位的 O(n) 时间、O(1) 空间。', pauseAfter: 1.50 },
]

const ACT_LABELS = {
  act1: '第一幕 · 题意与瓶颈',
  act2: '第二幕 · 两种视角与你的踩坑',
  act3: '第三幕 · 核心不变量证明',
  act4: '第四幕 · 双指针实战与代码联动',
  act5: '第五幕 · 个人复盘与总结',
}

async function main() {
  mkdirSync('.work/proto42', { recursive: true })
  mkdirSync('videos', { recursive: true })

  console.log('1/4 合成微软神经语音 (zh-CN-YunyangNeural)...')
  const timeline = await buildVoiceTimeline(SCRIPT)
  const byId = Object.fromEntries(timeline.cues.map(c => [c.id, c]))
  const dur = timeline.duration
  console.log(`   共 ${timeline.cues.length} 句旁白，总时长 ${dur.toFixed(2)}s (${Math.round(dur * FPS)} 帧 @ 30fps)`)

  // Act time ranges for audio mood & video chapters
  const actStart = act => timeline.cues.find(c => c.act === act).segmentStart
  const actEnd = act => [...timeline.cues].reverse().find(c => c.act === act).segmentEnd
  const acts = [
    { id: 'act1', title: '题意与暴力瓶颈', start: 0, end: actEnd('act1'), mood: 'curious' },
    { id: 'act2', title: '两种视角与你的踩坑', start: actStart('act2'), end: actEnd('act2'), mood: 'tense' },
    { id: 'act3', title: '核心不变量证明', start: actStart('act3'), end: actEnd('act3'), mood: 'bright' },
    { id: 'act4', title: '双指针实战与代码联动', start: actStart('act4'), end: actEnd('act4'), mood: 'curious' },
    { id: 'act5', title: '个人复盘与全景总结', start: actStart('act5'), end: dur, mood: 'finale' },
  ]

  // Sound / foley events aligned strictly to visual animations
  const events = [
    { t: byId.a1_title.start + 0.05, type: 'draw', dur: 0.9, pan: 0.35 },
    { t: byId.a1_title.start + 0.65, type: 'highlight', dur: 0.45, pan: 0.45 },
    { t: byId.a1_bars.start + 0.10, type: 'draw', dur: 1.2, pan: 0.5 },
    { t: byId.a1_bars.start + 1.45, type: 'water', dur: 0.85, pan: 0.5 },
    { t: byId.a1_brute.start + 0.25, type: 'draw', dur: 0.85, pan: 0.55 },
    { t: byId.a1_cross.start + 0.20, type: 'scribble', dur: 0.65, pan: 0.5 },

    { t: acts[1].start - 0.15, type: 'pan', dur: 0.75, pan: 0.65 },
    { t: byId.a2_stack.start + 0.15, type: 'draw', dur: 0.9, pan: 0.35 },
    { t: byId.a2_pre.start + 0.15, type: 'draw', dur: 0.9, pan: 0.65 },
    { t: byId.a2_bug.start + 0.20, type: 'scribble', dur: 0.65, pan: 0.5 },
    { t: byId.a2_ask.start + 0.20, type: 'highlight', dur: 0.5, pan: 0.5 },

    { t: acts[2].start - 0.15, type: 'pan', dur: 0.80, pan: 0.35 },
    { t: byId.a3_setup.start + 0.20, type: 'draw', dur: 1.1, pan: 0.45 },
    { t: byId.a3_cloud.start + 0.20, type: 'draw', dur: 0.9, pan: 0.55 },
    { t: byId.a3_rule.start + 0.15, type: 'highlight', dur: 0.55, pan: 0.55 },
    { t: byId.a3_rule.start + 0.85, type: 'tap', pan: 0.65 },

    { t: acts[3].start - 0.15, type: 'pan', dur: 0.80, pan: 0.65 },
    { t: byId.a4_init.start + 0.15, type: 'draw', dur: 0.9, pan: 0.45 },
    { t: byId.a4_s1.start + 0.25, type: 'tap', pan: 0.45 },
    { t: byId.a4_s2.start + 0.20, type: 'tap', pan: 0.40 },
    { t: byId.a4_s2.start + 0.85, type: 'water', dur: 0.75, pan: 0.40 },
    { t: byId.a4_s3.start + 0.25, type: 'tap', pan: 0.35 },
    { t: byId.a4_s4.start + 0.20, type: 'tap', pan: 0.30 },
    { t: byId.a4_s4.start + 0.85, type: 'water', dur: 0.85, pan: 0.30 },
    { t: byId.a4_s5.start + 0.30, type: 'tap', pan: 0.45 },

    { t: acts[4].start - 0.10, type: 'pan', dur: 0.90, pan: 0.5 },
    { t: byId.a5_me.start + 0.25, type: 'highlight', dur: 0.55, pan: 0.5 },
    { t: byId.a5_close.start + 0.45, type: 'pan', dur: 0.95, pan: 0.5 },
    { t: byId.a5_close.end - 0.45, type: 'circle', dur: 1.2, pan: 0.5 },
  ]

  // Write audio mix spec and invoke Python acoustic mixer
  console.log('2/4 合成氛围原声配乐 + 手绘音效 + 人声自动闪避混音...')
  const specPath = '.work/proto42/audio_spec.json'
  const rawWav = '.work/proto42/mix_raw.wav'
  writeFileSync(specPath, JSON.stringify({ duration: dur, cues: timeline.cues, acts, events }, null, 2))
  execFileSync('uv', ['run', '--with', 'numpy', '--with', 'scipy', 'python', 'scripts/studio/audio_mix.py', specPath, rawWav], { stdio: 'inherit' })

  // Camera keyframes across ONE continuous 2700×1600 warm cream whiteboard sheet
  const camKeys = [
    { t: 0,                        cx: 680,  cy: 380,  zoom: 1.02, rot: -0.004 },
    { t: byId.a1_cross.end + 0.15, cx: 680,  cy: 380,  zoom: 0.99, rot: 0.003 },
    { t: acts[1].start + 0.65,     cx: 2020, cy: 385,  zoom: 0.98, rot: -0.003 },
    { t: byId.a2_bug.start + 0.40, cx: 2020, cy: 405,  zoom: 1.01, rot: 0.003 },
    { t: byId.a2_ask.end + 0.15,   cx: 2020, cy: 405,  zoom: 1.00, rot: 0.002 },
    { t: acts[2].start + 0.65,     cx: 680,  cy: 1185, zoom: 1.02, rot: -0.004 },
    { t: byId.a3_rule.start + 0.6, cx: 680,  cy: 1195, zoom: 1.06, rot: 0.003 },
    { t: byId.a3_rule.end + 0.15,  cx: 680,  cy: 1195, zoom: 1.03, rot: 0.002 },
    { t: acts[3].start + 0.65,     cx: 2020, cy: 1185, zoom: 0.99, rot: -0.002 },
    { t: byId.a4_s5.end + 0.15,    cx: 2020, cy: 1185, zoom: 0.99, rot: 0.002 },
    { t: byId.a5_me.start + 0.70,  cx: 1350, cy: 785,  zoom: 0.96, rot: -0.004 }, // Center comparison card
    { t: byId.a5_me.end + 0.15,    cx: 1350, cy: 785,  zoom: 0.94, rot: 0.002 },
    { t: byId.a5_close.start + 1.1,cx: 1350, cy: 785,  zoom: 0.425,rot: 0.000 }, // Whole whiteboard pull-back!
    { t: dur,                      cx: 1350, cy: 785,  zoom: 0.415,rot: 0.000 },
  ]

  function sampleCamera(t) {
    if (t <= camKeys[0].t) return camKeys[0]
    for (let i = 0; i < camKeys.length - 1; i++) {
      const a = camKeys[i], b = camKeys[i + 1]
      if (t >= a.t && t <= b.t) {
        const u = easeInOutCubic((t - a.t) / Math.max(0.001, b.t - a.t))
        return {
          cx: lerp(a.cx, b.cx, u),
          cy: lerp(a.cy, b.cy, u),
          zoom: lerp(a.zoom, b.zoom, u),
          rot: lerp(a.rot, b.rot, u),
        }
      }
    }
    return camKeys.at(-1)
  }

  // World paper tile (baked once, drawn tiled in world coordinates!)
  const paperTile = createPaperTile(512)
  const canvas = createCanvas(W, H)
  const ctx = canvas.getContext('2d')

  // Helper to draw a terrain bar chart on the whiteboard
  function drawBars(ox, oy, bars, pOutline, pFill, {
    pitch = 94, barW = 74, unitH = 56, waterLevels = [], waterProgress = [],
    settled = [], activeIdx = [], t = 0, seedBase = 10,
  } = {}) {
    let lastTip = null
    const baseY = oy
    // Ground baseline
    const gTip = handLine(ctx, ox - 36, baseY, ox + bars.length * pitch - (pitch - barW) + 36, baseY, clamp(pOutline * 1.4), {
      color: PALETTE.graphite, width: 3.2, seed: seedBase,
    })
    if (gTip?.active) lastTip = gTip

    bars.forEach((h, i) => {
      const x = ox + i * pitch
      const bh = h * unitH
      const pThis = clamp(pOutline * bars.length - i * 0.55)
      const pFillThis = clamp(pFill * bars.length - i * 0.45)

      // Water wash first (behind graphite lines!)
      const wl = waterLevels[i] || 0
      const wp = waterProgress[i] ?? 0
      if (wl > 0 && wp > 0) {
        const wh = wl * unitH * easeOutCubic(wp)
        const wy = baseY - bh - wh
        // Watercolour fill with animated liquid surface sine wave
        ctx.save()
        ctx.globalCompositeOperation = 'multiply'
        ctx.fillStyle = PALETTE.skyWash
        ctx.beginPath()
        ctx.moveTo(x - (pitch - barW) / 2 + 2, baseY - bh)
        for (let k = 0; k <= 12; k++) {
          const ux = k / 12
          const px = x - (pitch - barW) / 2 + 2 + ux * (pitch - 4)
          const wave = Math.sin(t * 4.5 + i * 2.1 + ux * Math.PI * 2) * 2.4
          ctx.lineTo(px, wy + wave)
        }
        ctx.lineTo(x + barW + (pitch - barW) / 2 - 2, baseY - bh)
        ctx.closePath()
        ctx.fill()
        ctx.restore()

        // Crisp water meniscus stroke
        handLine(ctx, x - 4, wy, x + barW + 4, wy, clamp(wp * 1.4), {
          color: PALETTE.skyDeep, width: 2.4, wobble: 1.0, seed: seedBase + 100 + i,
        })
        if (wp > 0.6) {
          sketchText(ctx, `+${wl}`, x + barW / 2, wy + wh / 2, clamp((wp - 0.6) / 0.4), {
            size: 24, color: PALETTE.skyDeep, font: FONT_LATIN, weight: 700, align: 'center',
          })
        }
      }

      // Bar off-register sand/coral/sage wash
      if (h > 0) {
        const isAct = activeIdx.includes(i)
        const isDone = settled.includes(i)
        const washColor = isAct ? PALETTE.coralSoft : isDone ? PALETTE.sageSoft : PALETTE.sandWash
        markerWash(ctx, x, baseY - bh, barW, bh, pFillThis, {
          color: washColor, offsetX: 5, offsetY: -4, seed: seedBase + 20 + i,
        })
        const tip = handRect(ctx, x, baseY - bh, barW, bh, pThis, {
          color: isAct ? PALETTE.coral : PALETTE.graphite,
          width: isAct ? 3.8 : 3.0,
          seed: seedBase + 40 + i,
        })
        if (tip?.active) lastTip = tip
      } else {
        // Zero-height valley marker tick
        handLine(ctx, x + 8, baseY - 2, x + barW - 8, baseY - 2, pThis, {
          color: PALETTE.graphiteSoft, width: 2.2, seed: seedBase + 40 + i,
        })
      }

      // Height number & index
      if (pThis > 0.4) {
        sketchText(ctx, String(h), x + barW / 2, baseY - bh - (wl > 0 && wp > 0.3 ? wl * unitH + 20 : 18), clamp((pThis - 0.4) / 0.5), {
          size: 22, color: activeIdx.includes(i) ? PALETTE.coral : PALETTE.graphite, font: FONT_LATIN, weight: 700, align: 'center',
        })
        sketchText(ctx, `i=${i}`, x + barW / 2, baseY + 24, clamp((pThis - 0.4) / 0.5), {
          size: 16, color: PALETTE.graphiteSoft, font: FONT_MONO, weight: 500, align: 'center',
        })
      }

      // Sage-mint checkmark on settled columns
      if (settled.includes(i)) {
        sketchText(ctx, '✓', x + barW / 2, baseY + 48, 1, {
          size: 20, color: PALETTE.sage, font: FONT_HAND, weight: 700, align: 'center',
        })
      }
    })
    return lastTip
  }

  function renderFrame(t) {
    const cam = sampleCamera(t)
    ctx.save()
    ctx.fillStyle = PALETTE.paper
    ctx.fillRect(0, 0, W, H)

    // Apply world-space camera transform (centered cleanly in safe viewport y=342!)
    ctx.translate(W / 2, 342)
    ctx.rotate(cam.rot)
    ctx.scale(cam.zoom, cam.zoom)
    ctx.translate(-cam.cx, -cam.cy)

    // Paint anchored world-space paper tiles covering visible region
    const viewW = (W / cam.zoom) * 1.35
    const viewH = (H / cam.zoom) * 1.35
    const tx0 = Math.floor((cam.cx - viewW / 2) / 512) * 512
    const ty0 = Math.floor((cam.cy - viewH / 2) / 512) * 512
    const tx1 = cam.cx + viewW / 2
    const ty1 = cam.cy + viewH / 2
    for (let x = tx0; x < tx1; x += 512) {
      for (let y = ty0; y < ty1; y += 512) {
        ctx.drawImage(paperTile, x, y)
      }
    }

    // Light construction dividers between the 4 quadrants on the big whiteboard sheet
    handLine(ctx, 1350, 95, 1350, 1485, 1, { color: PALETTE.construction, width: 1.6, dashed: true, wobble: 0.6, seed: 501 })
    handLine(ctx, 95, 785, 2605, 785, 1, { color: PALETTE.construction, width: 1.6, dashed: true, wobble: 0.6, seed: 502 })

    let activeTip = null
    const track = tip => { if (tip?.active) activeTip = tip }

    // =========================================================================
    // REGION A (top-left, center 680, 380): Act 1 — Hook & O(n²) Brute Force
    // =========================================================================
    const tA1 = byId.a1_title.start
    const pTitle = subProgress(t, tA1, 0.9)
    const pHL = subProgress(t, tA1 + 0.55, 0.6)
    const pSub = subProgress(t, tA1 + 0.85, 0.7)
    track(highlighterSweep(ctx, 165, 164, 345, 34, pHL, PALETTE.mustardSoft, 11))
    track(sketchText(ctx, '42. 接雨水', 175, 178, pTitle, { size: 54, font: FONT_HAND, color: PALETTE.graphite, weight: 700 }))
    track(handLine(ctx, 172, 208, 495, 208, subProgress(t, tA1 + 0.75, 0.55), { color: PALETTE.coral, width: 4.0, seed: 12 }))
    sketchText(ctx, 'HOT 100 · 双指针经典困难题', 530, 182, pSub, { size: 22, font: FONT_PEN, color: PALETTE.graphiteSoft })

    // Terrain bars [2, 0, 3, 0, 1] + falling rain streaks
    const pBars = subProgress(t, byId.a1_bars.start, 1.35)
    const pBarsFill = subProgress(t, byId.a1_bars.start + 0.45, 1.0)
    const pRainWater = subProgress(t, byId.a1_bars.start + 1.35, 1.1)
    track(drawBars(195, 525, [2, 0, 3, 0, 1], pBars, pBarsFill, {
      pitch: 112, barW: 84, unitH: 68,
      waterLevels: [0, 2, 0, 1, 0],
      waterProgress: [0, pRainWater, 0, pRainWater, 0],
      t, seedBase: 10,
    }))

    // Delicate animated rain streaks during Act 1
    if (pBars > 0.7 && t < acts[1].start + 1.5) {
      const rainAlpha = clamp(subProgress(t, byId.a1_bars.start + 0.9, 0.6)) * (1 - subProgress(t, byId.a1_cross.start, 0.8))
      if (rainAlpha > 0.02) {
        ctx.save()
        ctx.globalAlpha = rainAlpha * 0.45
        ctx.strokeStyle = PALETTE.sky
        ctx.lineWidth = 2
        ctx.lineCap = 'round'
        for (let i = 0; i < 16; i++) {
          const rx = 205 + (i * 33) % 520
          const fall = ((t * 170 + i * 47) % 190)
          const ry = 235 + fall
          ctx.beginPath()
          ctx.moveTo(rx, ry)
          ctx.lineTo(rx - 5, ry + 16)
          ctx.stroke()
        }
        ctx.restore()
      }
    }

    // Brute force box on right side of Region A + Scribble It Out!
    const pBrute = subProgress(t, byId.a1_brute.start, 1.1)
    if (pBrute > 0) {
      track(handRect(ctx, 790, 255, 400, 250, pBrute, { color: PALETTE.graphite, width: 2.6, seed: 25 }))
      sketchText(ctx, '直觉暴力法', 820, 294, subProgress(t, byId.a1_brute.start + 0.15, 0.5), { size: 28, font: FONT_HAND, color: PALETTE.graphite })
      sketchText(ctx, '每格都向左右扫描找最高墙', 820, 344, subProgress(t, byId.a1_brute.start + 0.35, 0.6), { size: 21, font: FONT_PEN, color: PALETTE.graphiteSoft })
      // Bidirectional red dashed arrows cleanly above the tallest bar (bar 3 top = 321, numeral = 303)
      track(handArrow(ctx, 350, 262, 235, 262, subProgress(t, byId.a1_brute.start + 0.5, 0.6), { color: PALETTE.coral, width: 2.6, dashed: true, seed: 28 }))
      track(handArrow(ctx, 350, 262, 695, 262, subProgress(t, byId.a1_brute.start + 0.7, 0.6), { color: PALETTE.coral, width: 2.6, dashed: true, seed: 29 }))
      sketchText(ctx, '时间复杂度：O(n²)', 820, 405, subProgress(t, byId.a1_brute.start + 0.9, 0.6), { size: 28, font: FONT_LATIN, color: PALETTE.coral, weight: 700 })
      sketchText(ctx, 'n = 2×10⁴ → 4 亿次重复扫描！', 820, 456, subProgress(t, byId.a1_brute.start + 1.2, 0.6), { size: 20, font: FONT_PEN, color: PALETTE.graphiteSoft })
    }
    const pCross = subProgress(t, byId.a1_cross.start + 0.15, 0.75)
    if (pCross > 0) {
      track(handScribble(ctx, 808, 378, 285, 58, pCross, PALETTE.coral, 77))
      sketchText(ctx, '✕ 重复扫太多，必超时！', 820, 540, subProgress(t, byId.a1_cross.start + 0.6, 0.5), { size: 25, font: FONT_HAND, color: PALETTE.coral, weight: 700 })
    }

    // =========================================================================
    // REGION B (top-right, center 2020, 380): Act 2 — Two Views & User's Real History
    // =========================================================================
    const tB = byId.a2_intro.start
    if (t > tB - 0.5) {
      track(highlighterSweep(ctx, 1495, 152, 470, 30, subProgress(t, tB + 0.1, 0.6), PALETTE.mustardSoft, 31))
      track(sketchText(ctx, '你的解题演进 · 两条经典思路', 1505, 166, subProgress(t, tB, 0.8), { size: 38, font: FONT_HAND, color: PALETTE.graphite, weight: 700 }))

      // Card 1: Horizontal Monotonic Stack ("横着看 · 下水泥")
      const pSt = subProgress(t, byId.a2_stack.start, 1.0)
      if (pSt > 0) {
        markerWash(ctx, 1495, 212, 495, 218, subProgress(t, byId.a2_stack.start + 0.2, 0.8), { color: PALETTE.skyWash, offsetX: 6, offsetY: 6, seed: 33 })
        track(handRect(ctx, 1495, 212, 495, 218, pSt, { color: PALETTE.graphite, width: 2.8, seed: 34 }))
        sketchText(ctx, '① 横着看：单调栈「下水泥」', 1518, 248, subProgress(t, byId.a2_stack.start + 0.1, 0.5), { size: 24, font: FONT_HAND, color: PALETTE.skyDeep, weight: 700 })
        sketchText(ctx, '你的 2024 C++ 注释：维护最近更高柱子', 1518, 284, subProgress(t, byId.a2_stack.start + 0.3, 0.6), { size: 17.5, font: FONT_PEN, color: PALETTE.graphiteSoft })
        // Mini horizontal cement-layer illustration
        const lx = 1530, ly = 396
        ;[2, 0, 3, 0, 1].forEach((v, k) => {
          const bh = v * 25
          if (v > 0) handRect(ctx, lx + k * 52, ly - bh, 38, bh, clamp(pSt * 1.4), { color: PALETTE.graphite, width: 2.2, seed: 35 + k })
        })
        const pLay = subProgress(t, byId.a2_stack.start + 0.6, 0.9)
        markerWash(ctx, lx + 40, ly - 25, 62, 23, pLay, { color: 'rgba(86,159,214,0.55)', offsetX: 0, offsetY: 0, direction: 'horizontal', seed: 38 })
        markerWash(ctx, lx + 40, ly - 50, 62, 23, clamp((pLay - 0.35) / 0.65), { color: 'rgba(86,159,214,0.35)', offsetX: 0, offsetY: 0, direction: 'horizontal', seed: 39 })
        sketchText(ctx, 'O(n) / O(n) 栈', 1805, 368, pLay, { size: 19, font: FONT_LATIN, color: PALETTE.graphite, weight: 700 })
      }

      // Card 2: Vertical Prefix/Suffix Max ("竖着看 · 前后缀极值")
      const pPr = subProgress(t, byId.a2_pre.start, 1.0)
      if (pPr > 0) {
        markerWash(ctx, 2030, 212, 515, 218, subProgress(t, byId.a2_pre.start + 0.2, 0.8), { color: PALETTE.sageSoft, offsetX: 6, offsetY: 6, seed: 41 })
        track(handRect(ctx, 2030, 212, 515, 218, pPr, { color: PALETTE.graphite, width: 2.8, seed: 42 }))
        sketchText(ctx, '② 竖着看：前后缀极值数组', 2052, 248, subProgress(t, byId.a2_pre.start + 0.1, 0.5), { size: 24, font: FONT_HAND, color: PALETTE.sage, weight: 700 })
        sketchText(ctx, '你的 2025 Python 注释：每列 min(L,R) − h', 2052, 284, subProgress(t, byId.a2_pre.start + 0.3, 0.6), { size: 17.5, font: FONT_PEN, color: PALETTE.graphiteSoft })
        const pCol = subProgress(t, byId.a2_pre.start + 0.5, 0.9)
        const vx = 2058, vy = 396
        ;[2, 0, 3, 0, 1].forEach((v, k) => {
          const bh = v * 25
          if (v > 0) handRect(ctx, vx + k * 52, vy - bh, 38, bh, clamp(pPr * 1.4), { color: PALETTE.graphite, width: 2.2, seed: 43 + k })
        })
        markerWash(ctx, vx + 52, vy - 50, 38, 50, pCol, { color: PALETTE.skyWash, offsetX: 0, offsetY: 0, direction: 'vertical', seed: 48 })
        markerWash(ctx, vx + 156, vy - 25, 38, 25, pCol, { color: PALETTE.skyWash, offsetX: 0, offsetY: 0, direction: 'vertical', seed: 49 })
        sketchText(ctx, 'O(n) / O(n) 数组', 2342, 368, pCol, { size: 19, font: FONT_LATIN, color: PALETTE.graphite, weight: 700 })
      }

      // Real Personal Bug Replay Box: int maxl[220] Runtime Error (2024-04-18)
      const pBug = subProgress(t, byId.a2_bug.start, 1.0)
      if (pBug > 0) {
        markerWash(ctx, 1495, 460, 1050, 166, subProgress(t, byId.a2_bug.start + 0.15, 0.7), { color: PALETTE.coralSoft, offsetX: 5, offsetY: 5, seed: 51 })
        track(handRect(ctx, 1495, 460, 1050, 166, pBug, { color: PALETTE.coral, width: 3.0, seed: 52 }))
        sketchText(ctx, '【踩坑回放】 2024-04-18 · C++ Runtime Error (通过 20 / 322)', 1522, 496, subProgress(t, byId.a2_bug.start + 0.1, 0.5), { size: 23, font: FONT_HAND, color: PALETTE.coral, weight: 700 })
        sketchText(ctx, 'int maxl[220], maxr[220];   // 遇到长度 980 的递减用例 → index 979 越界！', 1522, 540, subProgress(t, byId.a2_bug.start + 0.25, 0.7), { size: 19.5, font: FONT_MONO, color: PALETTE.graphite })
        track(handScribble(ctx, 1518, 524, 285, 34, subProgress(t, byId.a2_bug.start + 0.9, 0.65), PALETTE.coral, 53))
        const pAsk = subProgress(t, byId.a2_ask.start, 0.85)
        if (pAsk > 0) {
          track(highlighterSweep(ctx, 1520, 574, 710, 34, pAsk, PALETTE.mustardSoft, 54))
          sketchText(ctx, '→ 彻底消灭辅助数组：能用两个变量把空间降到 O(1) 吗？', 1528, 591, pAsk, { size: 23.5, font: FONT_HAND, color: PALETTE.graphite, weight: 700 })
        }
      }
    }

    // =========================================================================
    // REGION C (bottom-left, center 680, 1185): Act 3 — Core Invariant Proof
    // =========================================================================
    const tC = byId.a3_setup.start
    if (t > tC - 0.5) {
      track(highlighterSweep(ctx, 165, 935, 430, 32, subProgress(t, tC + 0.1, 0.6), PALETTE.mustardSoft, 61))
      track(sketchText(ctx, '核心不变量 · 为什么只看较矮一侧？', 175, 950, subProgress(t, tC, 0.8), { size: 37, font: FONT_HAND, color: PALETTE.graphite, weight: 700 }))

      const pWall = subProgress(t, tC + 0.2, 1.1)
      const gY = 1285
      // Ground line
      track(handLine(ctx, 180, gY, 1180, gY, clamp(pWall * 1.3), { color: PALETTE.graphite, width: 3.2, seed: 62 }))
      // Left wall (height 2 => 146px)
      markerWash(ctx, 225, gY - 146, 84, 146, pWall, { color: PALETTE.sandWash, offsetX: 5, offsetY: -4, seed: 63 })
      track(handRect(ctx, 225, gY - 146, 84, 146, pWall, { color: PALETTE.graphite, width: 3.2, seed: 64 }))
      sketchText(ctx, 'leftMax = 2', 267, gY - 174, pWall, { size: 23, font: FONT_LATIN, color: PALETTE.graphite, weight: 700, align: 'center' })
      // Faint horizontal height reference from leftMax
      handLine(ctx, 210, gY - 146, 1140, gY - 146, subProgress(t, tC + 0.7, 0.7), { color: PALETTE.construction, width: 1.8, dashed: true, seed: 65 })

      // Right shorter wall (height 1 => 76px)
      markerWash(ctx, 1045, gY - 76, 84, 76, pWall, { color: PALETTE.coralSoft, offsetX: 5, offsetY: -4, seed: 66 })
      track(handRect(ctx, 1045, gY - 76, 84, 76, pWall, { color: PALETTE.coral, width: 3.5, seed: 67 }))
      sketchText(ctx, 'rightMax = 1', 1088, gY - 104, pWall, { size: 22, font: FONT_LATIN, color: PALETTE.coral, weight: 700, align: 'center' })

      // Valley cell at right pointer `r` + mystery cloud cleanly separated!
      const pCloud = subProgress(t, byId.a3_cloud.start, 1.1)
      if (pCloud > 0) {
        const cCx = 595, cCy = 1175
        track(handCircle(ctx, cCx, cCy, 185, 68, pCloud, { color: PALETTE.graphiteSoft, width: 2.5, dashed: true, seed: 68 }))
        markerWash(ctx, cCx - 160, cCy - 48, 320, 96, pCloud, { color: PALETTE.plumSoft, offsetX: 4, offsetY: 4, seed: 69 })
        sketchText(ctx, '未知区间 ???', cCx, cCy - 14, pCloud, { size: 28, font: FONT_HAND, color: PALETTE.plum, weight: 700, align: 'center' })
        sketchText(ctx, '不管藏着 5 还是 100 高的柱子', cCx, cCy + 24, clamp((pCloud - 0.3) / 0.7), { size: 18, font: FONT_PEN, color: PALETTE.graphiteSoft, align: 'center' })

        // Right valley water locked strictly at rightMax = 1 (positioned clearly left of rightMax label!)
        markerWash(ctx, 905, gY - 76, 94, 76, subProgress(t, byId.a3_cloud.start + 0.5, 0.8), { color: PALETTE.skyWash, offsetX: 0, offsetY: 0, seed: 70 })
        track(handLine(ctx, 880, gY - 76, 1145, gY - 76, subProgress(t, byId.a3_cloud.start + 0.6, 0.7), { color: PALETTE.coral, width: 3.0, dashed: true, seed: 71 }))
        sketchText(ctx, 'R 处水位必为 1', 935, gY - 165, subProgress(t, byId.a3_cloud.start + 0.75, 0.5), { size: 21, font: FONT_HAND, color: PALETTE.skyDeep, weight: 700, align: 'center' })
        handArrow(ctx, 942, gY - 144, 948, gY - 84, subProgress(t, byId.a3_cloud.start + 0.9, 0.45), { color: PALETTE.skyDeep, width: 2.4, headLen: 10, seed: 79 })
      }

      // Clean arched deduction arrow OVER the top of the mystery cloud + golden rule banner
      const pRule = subProgress(t, byId.a3_rule.start, 1.0)
      if (pRule > 0) {
        const arcPts = [[290, gY - 196], [470, gY - 245], [700, gY - 245], [885, gY - 190]]
        track(handPolyline(ctx, arcPts, subProgress(t, byId.a3_rule.start, 0.7), { color: PALETTE.coral, width: 3.0, seed: 72 }))
        handArrow(ctx, 855, gY - 201, 892, gY - 186, subProgress(t, byId.a3_rule.start + 0.55, 0.25), { color: PALETTE.coral, width: 3.0, headLen: 12, seed: 75 })
        sketchText(ctx, '左侧更高墙 2 早已兜底！', 595, gY - 268, subProgress(t, byId.a3_rule.start + 0.2, 0.5), { size: 22, font: FONT_HAND, color: PALETTE.coral, weight: 700, align: 'center' })

        markerWash(ctx, 195, 1326, 970, 92, subProgress(t, byId.a3_rule.start + 0.3, 0.65), { color: PALETTE.mustardSoft, offsetX: 5, offsetY: 5, seed: 73 })
        track(handRect(ctx, 195, 1326, 970, 92, subProgress(t, byId.a3_rule.start + 0.25, 0.75), { color: PALETTE.graphite, width: 3.0, seed: 74 }))
        sketchText(ctx, '黄金法则：leftMax ≤ rightMax ⇒ 结算 L 并右移；否则结算 R 并左移！', 680, 1372, subProgress(t, byId.a3_rule.start + 0.4, 0.6), {
          size: 25, font: FONT_HAND, color: PALETTE.graphite, weight: 700, align: 'center',
        })
      }
    }

    // =========================================================================
    // REGION D (bottom-right, center 2020, 1185): Act 4 — 30fps Live Run + Code Note
    // =========================================================================
    const tD = byId.a4_init.start
    if (t > tD - 0.5) {
      sketchText(ctx, '双指针实战推演 · [2, 0, 3, 0, 1]', 1485, 948, subProgress(t, tD, 0.7), { size: 34, font: FONT_HAND, color: PALETTE.graphite, weight: 700 })

      // Determine continuous animated state across the 5 walkthrough beats
      // Keyframe timeline for L, R, leftMax, rightMax, water[1], water[3], settled, activeCodeRange
      const tS1 = byId.a4_s1.start
      const tS2 = byId.a4_s2.start
      const tS3 = byId.a4_s3.start
      const tS4 = byId.a4_s4.start
      const tS5 = byId.a4_s5.start

      let lPos = 0, rPos = 4
      let leftMax = 0, rightMax = 0, waterTotal = 0
      let w1 = 0, w3 = 0
      let settled = [], activeBars = []
      let codeRange = [2, 3], hlP = 1
      let stepCaption = '初始化 l = 0, r = 4'

      if (t < tS1) {
        lPos = 0; rPos = 4; leftMax = 0; rightMax = 0; waterTotal = 0
        codeRange = [2, 3]; hlP = subProgress(t, tD + 0.3, 0.6)
        stepCaption = '初始化双指针与边界极值'
      } else if (t < tS2) {
        lPos = 0; rPos = 4; leftMax = 2; rightMax = 1; waterTotal = 0
        activeBars = [4]; settled = subProgress(t, tS1 + 1.5, 0.3) > 0.5 ? [4] : []
        codeRange = [10, 12]; hlP = subProgress(t, tS1 + 0.1, 0.55)
        stepCaption = '右高 1 < 左高 2 → 结算右端 i=4 (+0)'
      } else if (t < tS3) {
        const move = easeOutBack(subProgress(t, tS2, 0.55))
        lPos = 0; rPos = lerp(4, 3, clamp(move, 0, 1.05))
        leftMax = 2; rightMax = 1
        w3 = subProgress(t, tS2 + 0.75, 0.9)
        waterTotal = w3 > 0.5 ? 1 : 0
        activeBars = [3]; settled = [4]
        codeRange = [11, 12]; hlP = subProgress(t, tS2 + 0.15, 0.5)
        stepCaption = 'R 走到洼地 i=3 → 存水 1 − 0 = +1'
      } else if (t < tS4) {
        const move = easeOutBack(subProgress(t, tS3, 0.55))
        lPos = 0; rPos = lerp(3, 2, clamp(move, 0, 1.05))
        leftMax = 2; rightMax = 3; w3 = 1; waterTotal = 1
        activeBars = [0]; settled = [3, 4]
        codeRange = [6, 9]; hlP = subProgress(t, tS3 + 0.2, 0.55)
        stepCaption = '右高升至 3 → 左高 2 更矮，结算 i=0 (+0)'
      } else if (t < tS5) {
        const move = easeOutBack(subProgress(t, tS4, 0.55))
        lPos = lerp(0, 1, clamp(move, 0, 1.05)); rPos = 2
        leftMax = 2; rightMax = 3; w3 = 1
        w1 = subProgress(t, tS4 + 0.75, 0.9)
        waterTotal = w1 > 0.5 ? 3 : 1
        activeBars = [1]; settled = [0, 3, 4]
        codeRange = [7, 9]; hlP = subProgress(t, tS4 + 0.15, 0.55)
        stepCaption = 'L 走到洼地 i=1 → 存水 2 − 0 = +2，累计 3！'
      } else {
        const move = easeOutBack(subProgress(t, tS5, 0.55))
        lPos = lerp(1, 2, clamp(move, 0, 1.05)); rPos = 2
        leftMax = 3; rightMax = 3; w3 = 1; w1 = 1; waterTotal = 3
        activeBars = [2]; settled = [0, 1, 3, 4]
        codeRange = [13, 13]; hlP = subProgress(t, tS5 + 0.3, 0.55)
        stepCaption = 'L 与 R 在最高柱相遇 → 返回总积水 3'
      }

      const ox = 1505, oy = 1285, pitch = 104, barW = 76, unitH = 66
      const pLiveBars = subProgress(t, tD, 0.9)
      track(drawBars(ox, oy, [2, 0, 3, 0, 1], pLiveBars, subProgress(t, tD + 0.2, 0.7), {
        pitch, barW, unitH,
        waterLevels: [0, 2, 0, 1, 0],
        waterProgress: [0, w1, 0, w3, 0],
        settled, activeIdx: activeBars, t, seedBase: 80,
      }))

      // Dynamic dashed horizontal leftMax & rightMax level indicators
      if (leftMax > 0) {
        const ly = oy - leftMax * unitH
        handLine(ctx, ox - 20, ly, ox + lPos * pitch + barW + 20, ly, 1, { color: PALETTE.coral, width: 2.2, dashed: true, wobble: 0.7, seed: 91 })
      }
      if (rightMax > 0) {
        const ry = oy - rightMax * unitH
        handLine(ctx, ox + rPos * pitch - 20, ry, ox + 4 * pitch + barW + 20, ry, 1, { color: PALETTE.skyDeep, width: 2.2, dashed: true, wobble: 0.7, seed: 92 })
      }

      // Smooth damped-spring L & R pointers floating cleanly above bars
      const barsArr = [2, 0, 3, 0, 1]
      const lx = ox + lPos * pitch + barW / 2
      const rx = ox + rPos * pitch + barW / 2
      const sameSlot = Math.abs(lPos - rPos) < 0.25
      const lTopY = oy - Math.max(barsArr[Math.round(clamp(lPos, 0, 4))], Math.round(lPos) === 1 ? 2 : 0) * unitH - 64
      const rTopY = oy - Math.max(barsArr[Math.round(clamp(rPos, 0, 4))], Math.round(rPos) === 3 ? 1 : 0) * unitH - 64

      if (pLiveBars > 0.5) {
        if (sameSlot) {
          sketchText(ctx, 'L · R', lx, lTopY - 12, 1, { size: 22, font: FONT_LATIN, color: PALETTE.coral, weight: 700, align: 'center' })
          handArrow(ctx, lx, lTopY + 4, lx, lTopY + 34, 1, { color: PALETTE.coral, width: 2.8, headLen: 10, seed: 95 })
        } else {
          sketchText(ctx, 'L', lx, lTopY - 12, 1, { size: 24, font: FONT_LATIN, color: PALETTE.coral, weight: 700, align: 'center' })
          handArrow(ctx, lx, lTopY + 4, lx, lTopY + 34, 1, { color: PALETTE.coral, width: 2.8, headLen: 10, seed: 96 })
          sketchText(ctx, 'R', rx, rTopY - 12, 1, { size: 24, font: FONT_LATIN, color: PALETTE.skyDeep, weight: 700, align: 'center' })
          handArrow(ctx, rx, rTopY + 4, rx, rTopY + 34, 1, { color: PALETTE.skyDeep, width: 2.8, headLen: 10, seed: 97 })
        }
      }

      // Live hand-drawn variable pills below the bars
      const vars = [
        { txt: `leftMax = ${leftMax}`, col: PALETTE.coral, bg: PALETTE.coralSoft },
        { txt: `rightMax = ${rightMax}`, col: PALETTE.skyDeep, bg: PALETTE.skyWash },
        { txt: `water = ${waterTotal}`, col: PALETTE.sage, bg: PALETTE.sageSoft },
      ]
      vars.forEach((v, idx) => {
        const vx = 1495 + idx * 182
        markerWash(ctx, vx, 1358, 166, 40, pLiveBars, { color: v.bg, offsetX: 3, offsetY: 3, seed: 101 + idx })
        handRect(ctx, vx, 1358, 166, 40, pLiveBars, { color: v.col, width: 2.0, seed: 105 + idx })
        sketchText(ctx, v.txt, vx + 83, 1378, pLiveBars, { size: 17, font: FONT_MONO, color: PALETTE.graphite, weight: 650, align: 'center' })
      })
      sketchText(ctx, stepCaption, 1495, 1424, pLiveBars, { size: 20, font: FONT_HAND, color: PALETTE.graphiteSoft })

      // Right side of Region D: slightly angled sticky-note code card synced live!
      drawCodeNote(ctx, 2075, 960, 475, 455, 'Python 3 · 双指针最优解', CODE_LINES, codeRange, subProgress(t, tD + 0.15, 0.8), hlP, 0.014)
    }

    // =========================================================================
    // ACT 5 CENTER MEDALLION (center 1350, 785): Personal AC Comparison + LAST RED CIRCLE!
    // =========================================================================
    const tE = byId.a5_me.start
    if (t > tE - 0.1) {
      const pCard = subProgress(t, tE, 0.85)
      const cx = 1350, cy = 785, cw = 680, ch = 228
      ctx.save()
      ctx.globalAlpha = easeOutCubic(pCard)
      ctx.fillStyle = 'rgba(60, 48, 36, 0.14)'
      ctx.beginPath()
      ctx.roundRect(cx - cw / 2 + 8, cy - ch / 2 + 10, cw, ch, 14)
      ctx.fill()
      ctx.fillStyle = PALETTE.notePaper
      ctx.beginPath()
      ctx.roundRect(cx - cw / 2, cy - ch / 2, cw, ch, 14)
      ctx.fill()
      ctx.restore()

      track(handRect(ctx, cx - cw / 2, cy - ch / 2, cw, ch, pCard, { color: PALETTE.graphite, width: 3.2, seed: 120 }))
      track(highlighterSweep(ctx, cx - 265, cy - 88, 530, 32, subProgress(t, tE + 0.25, 0.65), PALETTE.mustardSoft, 121))
      sketchText(ctx, '42. 接雨水 · 终极记忆卡片', cx, cy - 72, pCard, { size: 32, font: FONT_HAND, color: PALETTE.graphite, weight: 700, align: 'center' })
      sketchText(ctx, '你的 2025 Python3 (3ms) 与简洁最优解完全等价 ✓', cx, cy - 22, subProgress(t, tE + 0.35, 0.6), { size: 21, font: FONT_PEN, color: PALETTE.sage, weight: 700, align: 'center' })
      sketchText(ctx, 'water += min(leftMax, rightMax) − height[i]', cx, cy + 26, subProgress(t, tE + 0.55, 0.6), { size: 22, font: FONT_MONO, color: PALETTE.graphite, weight: 700, align: 'center' })
      sketchText(ctx, '谁矮结算谁   ·   时间 O(n)   /   空间 O(1)', cx, cy + 74, subProgress(t, tE + 0.75, 0.6), { size: 25, font: FONT_HAND, color: PALETTE.coral, weight: 700, align: 'center' })

      // Signature Lemo-Opuscar ending: THE LAST RED CIRCLE drawn confidently after camera pulls back!
      const pCircle = subProgress(t, byId.a5_close.end - 0.65, 0.90)
      if (pCircle > 0) {
        track(handCircle(ctx, cx, cy + 50, 308, 52, pCircle, { color: PALETTE.coral, width: 5.2, seed: 125 }))
      }
    }

    // Draw Apple Pencil Stylus riding the active drawing tip (or gently lifting off between strokes)
    if (activeTip) {
      drawStylus(ctx, activeTip, false)
    }

    ctx.restore()

    // Determine active spoken subtitle & act label in screen space
    let curCue = null
    for (const c of timeline.cues) {
      if (t >= c.start - 0.08 && t <= c.end + 0.22) {
        curCue = c
        break
      }
    }
    let curAct = acts[0]
    for (const a of acts) {
      if (t >= a.start) curAct = a
    }
    const subAlpha = curCue
      ? Math.min(clamp((t - (curCue.start - 0.08)) / 0.14), clamp(((curCue.end + 0.22) - t) / 0.16))
      : 0

    drawScreenOverlay(ctx, W, H, {
      problemTitle: '42. 接雨水',
      chapterLabel: ACT_LABELS[curAct.id],
      subtitle: curCue?.text || '',
      subtitleAlpha: subAlpha,
      progress: t / dur,
      chapters: acts,
    })
  }

  // Render 6 diagnostic stills first (1 from each act + final wide pull-back!) for visual inspection
  const totalFrames = Math.round(dur * FPS)
  const stillTimes = [
    ['01-act1-hook', byId.a1_cross.start + 0.85],
    ['02-act2-history', byId.a2_ask.start + 0.75],
    ['03-act3-invariant', byId.a3_rule.start + 1.15],
    ['04-act4-live', byId.a4_s4.start + 1.55],
    ['05-act5-card', byId.a5_me.start + 1.40],
    ['06-act5-wide-circle', dur - 0.30],
  ]
  for (const [name, sec] of stillTimes) {
    renderFrame(clamp(sec, 0, dur))
    writeFileSync(`.work/proto42/${name}.png`, canvas.toBuffer('image/png'))
  }
  // Also save poster WebP from Act 1 hook
  renderFrame(byId.a1_bars.start + 2.3)
  writeFileSync('.work/proto42/42.webp', canvas.toBuffer('image/webp', 90))

  // Render full 30fps continuous raw video piped directly into FFmpeg + two-pass -14 LUFS loudnorm!
  console.log(`3/4 渲染 30fps 连续物理动画 (${totalFrames} 帧)...`)
  const silentMp4 = '.work/proto42/video_only.mp4'
  const ff = spawn('ffmpeg', [
    '-y', '-nostdin', '-v', 'error',
    '-f', 'rawvideo', '-s', `${W}x${H}`, '-pixel_format', 'rgba',
    '-framerate', String(FPS), '-i', 'pipe:0',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'veryfast',
    '-g', '60', '-threads', '6',
    silentMp4
  ], { stdio: ['pipe', 'ignore', 'inherit'] })
  const done = once(ff, 'close')
  const t0 = Date.now()
  for (let f = 0; f < totalFrames; f++) {
    renderFrame(f / FPS)
    if (!ff.stdin.write(canvas.data())) await once(ff.stdin, 'drain')
    if (f > 0 && f % 450 === 0) {
      console.log(`   已渲染 ${f}/${totalFrames} 帧 (${((Date.now() - t0) / 1000).toFixed(1)}s)...`)
    }
  }
  ff.stdin.end()
  const [code] = await done
  if (code !== 0) throw Error('视频编码失败 code=' + code)

  // Two-pass loudnorm (-14 LUFS, TP -1 dB) + mux final MP4
  console.log('4/4 两遍响度标准化 (-14 LUFS) 并封装最终成片...')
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

  const outMp4 = '.work/proto42/42-prototype.mp4'
  execFileSync('ffmpeg', [
    '-y', '-nostdin', '-v', 'error',
    '-i', silentMp4,
    '-i', rawWav,
    '-c:v', 'copy',
    '-af', af, '-c:a', 'aac', '-b:a', '160k', '-ar', '44100', '-ac', '2',
    '-movflags', '+faststart',
    '-metadata', 'title=42. 接雨水 · AlgoStep 手绘讲解',
    '-shortest',
    outMp4
  ], { stdio: 'inherit' })

  const chapters = acts.map(a => ({ title: a.title, at: +a.start.toFixed(3) }))
  writeFileSync('.work/proto42/42.json', JSON.stringify({ duration: +dur.toFixed(3), chapters, style: 'tablet-sketch-v1' }, null, 2))
  console.log(`✅ 样片渲染完成：${outMp4} (${dur.toFixed(1)}s, 30fps, 立体声 -14 LUFS, 总耗时 ${((Date.now() - t0) / 1000).toFixed(1)}s)`)
}

main().catch(err => { console.error(err); process.exit(1) })
