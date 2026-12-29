// node tests/media.mjs [题号 ...]  默认查验全量 30fps 立体声平板手绘视频。
import assert from 'node:assert/strict'
import {execFile} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {promisify} from 'node:util'
import {choose} from '../scripts/data.mjs'
import {studioStamp,ACT_TITLES} from '../scripts/studio/render-film.mjs'

const exec = promisify(execFile)
const path = name => fileURLToPath(new URL('../' + name, import.meta.url))
const read = name => readFileSync(path(name))
const ids = process.argv.slice(2)
const lessons = choose(ids)
if (!ids.length) assert.equal(lessons.length, 100, '题目数量不对')
const sampleRate = 8000
const fps = 30
const stats = {films: 0, chapters: 0, frames: 0, bytes: 0, duration: 0, minDb: Infinity}

function checkAudio(pcm, {duration, chapters}) {
  assert(Math.abs(pcm.length / 2 / sampleRate - duration) < .15, '解码音频长度异常')
  for (const [i, ch] of chapters.entries()) {
    const start = Math.round((ch.at + .4) * sampleRate)
    const end = Math.round(((chapters[i + 1]?.at ?? duration) - .25) * sampleRate)
    if (end <= start + 100) continue
    let energy = 0
    for (let j = start; j < end; j++) energy += pcm.readInt16LE(2 * j) ** 2
    const db = 10 * Math.log10(Math.max(1e-12, energy / (end - start) / 32768 ** 2))
    assert(db > -45, ch.title + ' 旁白疑似静音 ' + db.toFixed(1) + ' dBFS')
    stats.minDb = Math.min(stats.minDb, db)
  }
}

async function checkFilm(q) {
  const movie = path('videos/' + q.id + '.mp4')
  const info = JSON.parse(read('videos/' + q.id + '.json'))
  assert.equal(info.source, studioStamp(q), '视频与当前题解或渲染器版本不一致')
  const {duration, chapters} = info
  assert(Number.isFinite(duration) && duration > 15, '时长无效')
  assert.deepEqual(chapters.map(c => c.title), [ACT_TITLES[0], ACT_TITLES[1], ...q.steps.map(s => s.title), ACT_TITLES[3], ACT_TITLES[4]])
  assert.equal(chapters[0].at, 0)
  for (const [i, ch] of chapters.entries()) {
    assert(Number.isFinite(ch.at) && (chapters[i + 1]?.at ?? duration) > ch.at + .5, '章节时间异常 ' + ch.title)
  }
  const result = await exec('ffprobe', ['-v', 'error', '-of', 'json', '-show_streams', '-show_format', movie])
  assert(!result.stderr, result.stderr)
  const {streams, format} = JSON.parse(result.stdout)
  const [v, a] = streams
  assert.equal(streams.length, 2)
  assert(format.format_name.split(',').includes('mp4'))
  assert.equal(format.tags.title, q.id + '. ' + q.title + ' · AlgoStep')
  assert.deepEqual([v.codec_name, v.width, v.height, v.pix_fmt, v.avg_frame_rate],
    ['h264', 1280, 720, 'yuv420p', fps + '/1'])
  assert.deepEqual([a.codec_name, a.channels, a.sample_rate], ['aac', 2, '44100'])
  for (const s of [v, a, format]) {
    assert(Math.abs(Number(s.start_time)) < .03, '音视频起始时间异常')
    assert(Math.abs(Number(s.duration) - duration) <= .25, '时长和章节记录不符')
  }

  // Full video decode + mono PCM audio verification
  const {stdout, stderr} = await exec('ffmpeg', [
    '-nostdin', '-v', 'error', '-xerror', '-err_detect', 'explode', '-threads', '2',
    '-filter_threads', '1', '-i', movie, '-progress', 'pipe:2', '-nostats',
    '-map', '0:v:0', '-f', 'null', '-', '-map', '0:a:0', '-ac', '1', '-ar', String(sampleRate), '-f', 's16le', 'pipe:1'
  ], {encoding: 'buffer', maxBuffer: 48 * 1024 * 1024, timeout: 120_000})
  const progress = stderr.toString()
  assert(progress.includes('progress=end'), '解码未完成')
  const frames = Number([...progress.matchAll(/^frame=\s*(\d+)/gm)].at(-1)?.[1])
  assert.equal(frames, Number(v.nb_frames), '未解码全部视频帧')
  checkAudio(stdout, info)

  stats.films++
  stats.frames += frames
  stats.bytes += Number(format.size)
  stats.duration += duration
  stats.chapters += chapters.length
}

const failures = []
const queue = [...lessons]
async function worker() {
  while (queue.length) {
    const q = queue.shift()
    try {
      await checkFilm(q)
    } catch (error) {
      failures.push(q.id)
      console.error(q.id, q.title, error.message)
    }
  }
}
await Promise.all([worker(), worker(), worker()])
console.log('完整解码通过', stats.films, '部，', stats.frames, '帧 (30fps)，', stats.chapters, '章，',
  stats.duration.toFixed(1), '秒，', (stats.bytes / 1024 / 1024).toFixed(1), 'MB，最弱章节均方根音量',
  stats.minDb.toFixed(1), 'dBFS')
if (failures.length) {
  console.error('视频校验失败的题号', failures.join(' '))
  process.exitCode = 1
}
