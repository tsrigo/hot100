import {createServer} from 'node:http'
import {open} from 'node:fs/promises'
import {pipeline} from 'node:stream/promises'

const root = new URL('../', import.meta.url)
const port = Number(process.argv[2] ?? process.env.PORT ?? 4173)
const host = '127.0.0.1'

// A player requests a single byte interval, sometimes just the last few bytes.
function rangeFor(header, size) {
  const parts = /^bytes=(\d*)-(\d*)$/i.exec(header)
  if (!parts || !(parts[1] || parts[2])) return null
  const start = parts[1] ? Number(parts[1]) : Math.max(0, size - Number(parts[2]))
  const end = parts[1] && parts[2] ? Math.min(size - 1, Number(parts[2])) : size - 1
  return start <= end ? {start, end} : null
}

const server = createServer(async (req, res) => {
  if (!['GET', 'HEAD'].includes(req.method)) {
    return res.writeHead(405, {Allow: 'GET, HEAD'}).end()
  }
  const path = req.url.split('?')[0]
  const home = path === '/' || path === '/index.html'
  if (!home && !/^\/videos\/\d+\.(mp4|webp)$/.test(path)) return res.writeHead(404).end()

  let file
  try {
    file = await open(new URL(home ? 'index.html' : path.slice(1), root))
    const {size} = await file.stat()
    const range = req.headers.range
    const bytes = range ? rangeFor(range, size) : {start: 0, end: size - 1}
    res.setHeader('Accept-Ranges', 'bytes')
    if (!bytes) return res.writeHead(416, {'Content-Range': 'bytes */' + size}).end()
    const {start, end} = bytes
    if (range) res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`)
    res.writeHead(range ? 206 : 200, {
      'Content-Type': home ? 'text/html; charset=utf-8' : path.endsWith('.webp') ? 'image/webp' : 'video/mp4',
      'Content-Length': end - start + 1,
      'Cache-Control': 'no-cache',
    })
    if (req.method === 'HEAD' || !size) return res.end()
    await pipeline(file.createReadStream({start, end, autoClose: false}), res)
  } catch (error) {
    if (!res.headersSent) res.writeHead(error.code === 'ENOENT' ? 404 : 500).end()
    else res.destroy()
  } finally {
    await file?.close()
  }
})

server.listen(port, host, () => console.log(`AlgoStep  http://${host}:${server.address().port}/`))
