// Studio Neural TTS engine supporting OpenAI `gpt-4o-mini-tts` (when OPENAI_API_KEY is set)
// with Microsoft Edge Neural (`uvx edge-tts`) as zero-key fallback.
// Produces cached 44.1kHz mono Int16 WAV clips (trimming ONLY leading/trailing silence,
// never mid-sentence commas!) and exact frame-aligned cue timings.
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs'

const exec = promisify(execFile)

export const PROVIDER = process.env.TTS_PROVIDER || (process.env.OPENAI_API_KEY ? 'openai' : 'edge')
export const OPENAI_MODEL = process.env.TTS_MODEL || 'gpt-4o-mini-tts'
export const OPENAI_SPEED = Number(process.env.TTS_SPEED || 1.15)
export const VOICE = process.env.TTS_VOICE || (PROVIDER === 'openai' ? 'cedar' : 'zh-CN-YunyangNeural')
export const RATE = process.env.TTS_RATE || '+3%'
export const SR = 44100
export const FPS = 30

const OPENAI_INSTRUCTIONS = [
  '你是一位表达清晰、节奏明快的中文算法教练，用自然标准的中国大陆普通话讲解力扣算法题。',
  '语气亲切笃定，像在白板前面对面给朋友讲懂一道题，重点逻辑自然重读，句间停顿自然，不要播音腔或机械感。',
  '请准确按计算机专业术语整体连读，切勿拆断专有名词：前缀和、子数组、哈希表、双指针、滑动窗口、单调栈、动态规划、二叉树、时间复杂度、空间复杂度。',
  '特别注意：「前缀和」是一个完整的三字名词（prefix sum），其中的「和」指总和，切勿停顿或读成连词「前缀 + 和」。',
  '英文字母、变量名和复杂度表达（如 k、n、i、j、pre、total、ans、O n 平方）自然清晰发音。',
].join('')

const sha = s => createHash('sha256').update(s).digest('hex')

export function cleanSpoken(str) {
  return String(str)
    // Hyphenated CS terms MUST be rewritten BEFORE the generic a-b -> "a 减 b" rule!
    .replace(/0\s*[-−]\s*1\s*背包/g, '零一背包')
    .replace(/\bTop-K\b/gi, 'Top K')
    .replace(/\bif-continue\b/gi, 'if continue')
    .replace(/\b([01])-based\b/gi, '下标从 $1 开始的')
    .replace(/\{0:\s*1\}/g, '0 对应 1')
    .replace(/返回\s*\[\]/g, '返回空列表')
    .replace(/空路径\s*\[\]/g, '空路径')
    .replace(/O\(([^()]+(?:\([^()]*\)[^()]*)*)\)/g, (_, inner) =>
      'O ' + inner
        .replace(/^1$/, '一')
        .replace(/²/g, ' 平方')
        .replace(/³/g, ' 立方')
        .replace(/(\d)ⁿ/g, '$1 的 n 次方')
        .replace(/3ᴸ/g, '3 的 L 次方')
        .replace(/Cₙ/g, '卡特兰数 C n')
        .replace(/√([0-9A-Za-z]+)/g, ' 根号 $1 ')
        .replace(/([A-Z])′/g, '$1 撇')
        .replace(/\[(\d+)\.\.(\d+)\]/g, '$1 到 $2')
        .replace(/\*/g, ' 乘 ')
        .replace(/\+/g, ' 加 ')
    )
    .replace(/(\d)ⁿ/g, '$1 的 n 次方')
    .replace(/3ᴸ/g, '3 的 L 次方')
    .replace(/Cₙ/g, '卡特兰数 C n')
    .replace(/√([0-9A-Za-z]+)/g, ' 根号 $1 ')
    .replace(/#(\d+)/g, '第 $1 题')
    .replace(/([A-Z])′/g, '$1 撇')
    .replace(/\[(\d+)\.\.(\d+)\]/g, '$1 到 $2')
    // Guard CS compound nouns ending in 和 so TTS never parses 和 as a conjunction
    .replace(/前缀和(?=[如就再后来可把这那也只会能才是并但却若时])/g, '前缀和，')
    .replace(/子数组和(?=[如就再后来可把这那也只会能才是并但却若时])/g, '子数组和，')
    .replace(/(记\s*\d+)\s*→\s*(\d+)/g, '$1 对应 $2')
    .replace(/↩/g, ' 回到 ')
    .replace(/pre_sum/g, 'pre sum')
    .replace(/([0-9A-Za-z])\s*[−-]\s*(?=[0-9A-Za-z])/g, '$1 减 ')
    .replace(/[−-](?=\d)/g, '负')
    .replace(/≤|<=/g, ' 小于等于 ')
    .replace(/≥|>=/g, ' 大于等于 ')
    .replace(/≠|!=/g, ' 不等于 ')
    .replace(/==/g, ' 等于 ')
    .replace(/→|->/g, ' 到 ')
    .replace(/\b(\d+|[a-zA-Z])!(?!\s*=)/g, '$1 阶乘')
    .replace(/(?<![<>!=+\-*/])=(?![=>])/g, ' 等于 ')
    .replace(/(?<![<>!=])<(?![=])/g, ' 小于 ')
    .replace(/(?<![<>!=\-])>(?![=])/g, ' 大于 ')
    .replace(/×/g, ' 乘 ')
    .replace(/[「」『』“”`]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function clipStem(text, { provider = PROVIDER, voice = VOICE, rate = RATE, model = OPENAI_MODEL, speed = OPENAI_SPEED } = {}) {
  const spoken = cleanSpoken(text)
  if (provider === 'openai') {
    return '.work/neural-voice/oai_' + sha([model, voice, speed, OPENAI_INSTRUCTIONS, spoken].join('|')).slice(0, 24)
  }
  return '.work/neural-voice/v2_' + sha(voice + '|' + rate + '|' + spoken).slice(0, 24)
}

function trimWavEnds(inPath, outPath) {
  const b = readFileSync(inPath)
  let off = 12
  while (off + 8 < b.length && b.toString('utf8', off, off + 4) !== 'data') {
    const sz = b.readUInt32LE(off + 4)
    off += 8 + sz + (sz % 2)
  }
  const dataBytes = b.readUInt32LE(off + 4)
  const pcm = new Int16Array(b.buffer, b.byteOffset + off + 8, Math.floor(dataBytes / 2))
  let lo = 0, hi = pcm.length
  const thresh = 140
  while (lo < hi && Math.abs(pcm[lo]) < thresh) lo++
  while (hi > lo && Math.abs(pcm[hi - 1]) < thresh) hi--
  // Keep gentle natural breath padding at start (40ms) and end (70ms)
  lo = Math.max(0, lo - Math.round(SR * 0.04))
  hi = Math.min(pcm.length, hi + Math.round(SR * 0.07))
  const trimmed = pcm.slice(lo, hi)
  const out = Buffer.alloc(44 + trimmed.byteLength)
  out.write('RIFF', 0)
  out.writeUInt32LE(36 + trimmed.byteLength, 4)
  out.write('WAVE', 8)
  out.write('fmt ', 12)
  out.writeUInt32LE(16, 16)
  out.writeUInt16LE(1, 20)
  out.writeUInt16LE(1, 22)
  out.writeUInt32LE(SR, 24)
  out.writeUInt32LE(SR * 2, 28)
  out.writeUInt16LE(2, 32)
  out.writeUInt16LE(16, 34)
  out.write('data', 36)
  out.writeUInt32LE(trimmed.byteLength, 40)
  Buffer.from(trimmed.buffer, trimmed.byteOffset, trimmed.byteLength).copy(out, 44)
  writeFileSync(outPath, out)
}

async function synthesizeOpenAI(spoken, outPath, { voice = VOICE, model = OPENAI_MODEL, speed = OPENAI_SPEED } = {}) {
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) throw new Error('OPENAI_API_KEY is required when TTS_PROVIDER=openai')
  const payload = {
    model,
    voice,
    input: spoken,
    response_format: 'wav',
  }
  if (model.startsWith('gpt-4o')) payload.instructions = OPENAI_INSTRUCTIONS
  if (Number.isFinite(speed) && speed !== 1) payload.speed = speed

  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 60000)
  try {
    const res = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: ctrl.signal,
    })
    if (!res.ok) {
      const body = await res.text().catch(() => '')
      throw new Error(`OpenAI TTS HTTP ${res.status}: ${body.slice(0, 240)}`)
    }
    const buf = Buffer.from(await res.arrayBuffer())
    if (buf.length < 1000) throw new Error(`OpenAI TTS returned tiny buffer (${buf.length} bytes)`)
    writeFileSync(outPath, buf)
  } finally {
    clearTimeout(timer)
  }
}

async function ensureClip(text, opts = {}) {
  const provider = opts.provider || PROVIDER
  const voice = opts.voice || VOICE
  const rate = opts.rate || RATE
  const model = opts.model || OPENAI_MODEL
  const speed = opts.speed ?? OPENAI_SPEED

  mkdirSync('.work/neural-voice', { recursive: true })
  const stem = clipStem(text, { provider, voice, rate, model, speed })
  const wav = stem + '.wav'
  if (existsSync(wav)) return wav

  const srcAudio = stem + '.' + process.pid + (provider === 'openai' ? '.src.wav' : '.mp3')
  const rawWav = stem + '.' + process.pid + '.raw.wav'
  const tmpWav = stem + '.' + process.pid + '.wav'
  const spoken = cleanSpoken(text)

  let lastErr
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      if (provider === 'openai') {
        await synthesizeOpenAI(spoken, srcAudio, { voice, model, speed })
      } else {
        await exec('uvx', [
          'edge-tts',
          '--voice', voice,
          '--rate', rate,
          '--text', spoken,
          '--write-media', srcAudio
        ], { timeout: 60000 })
      }
      lastErr = null
      break
    } catch (err) {
      lastErr = err
      const waitMs = (provider === 'openai' ? 1800 : 1200) * (attempt + 1) + Math.random() * 800
      await new Promise(r => setTimeout(r, waitMs))
    }
  }
  if (lastErr) throw lastErr

  await exec('ffmpeg', [
    '-y', '-nostdin', '-v', 'error',
    '-i', srcAudio,
    '-ac', '1', '-ar', String(SR),
    '-c:a', 'pcm_s16le',
    rawWav
  ], { timeout: 30000 })
  trimWavEnds(rawWav, tmpWav)
  unlinkSync(srcAudio)
  unlinkSync(rawWav)
  renameSync(tmpWav, wav)
  return wav
}

function wavDuration(path) {
  const b = readFileSync(path)
  let off = 12
  while (off + 8 < b.length && b.toString('utf8', off, off + 4) !== 'data') {
    const sz = b.readUInt32LE(off + 4)
    off += 8 + sz + (sz % 2)
  }
  const bytes = b.readUInt32LE(off + 4)
  return bytes / 2 / SR
}

export async function buildVoiceTimeline(lines, {
  provider = PROVIDER,
  voice = VOICE,
  rate = RATE,
  model = OPENAI_MODEL,
  speed = OPENAI_SPEED,
  concurrency = 3,
} = {}) {
  const queue = [...lines]
  const files = new Map()
  await Promise.all(Array.from({ length: Math.min(concurrency, queue.length) }, async () => {
    while (queue.length) {
      const item = queue.shift()
      const wav = await ensureClip(item.spoken || item.text, { provider, voice, rate, model, speed })
      files.set(item.id, wav)
    }
  }))

  let cursor = 0.55
  const cues = []
  for (const item of lines) {
    const wav = files.get(item.id)
    const dur = wavDuration(wav)
    const lead = item.leadIn ?? 0
    const start = +(cursor + lead).toFixed(3)
    const end = +(start + dur).toFixed(3)
    const pause = item.pauseAfter ?? 0.34
    const nextCursor = +(end + pause).toFixed(3)
    cues.push({
      id: item.id,
      act: item.act,
      text: item.text,
      wav,
      start,
      end,
      dur: +dur.toFixed(3),
      segmentStart: +cursor.toFixed(3),
      segmentEnd: nextCursor,
    })
    cursor = nextCursor
  }

  const totalDur = Math.ceil((cursor + 1.4) * FPS) / FPS
  return { cues, duration: totalDur, fps: FPS }
}
