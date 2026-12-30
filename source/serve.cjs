// Local preview only. Production hosts can serve the contents of dist/ directly.
const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const { root, publicFiles } = require('./stage.cjs')
const files = new Set(publicFiles)
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.glb': 'model/gltf-binary', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2'
}

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return res.writeHead(405, { Allow: 'GET, HEAD' }).end()
  }
  const file = req.url.split('?')[0].slice(1) || 'index.html'
  if (!files.has(file)) return res.writeHead(404).end('Not found')
  const stream = fs.createReadStream(path.join(root, file))
  stream.on('error', () => res.writeHead(404).end('Not found'))
  stream.on('open', () => {
    res.writeHead(200, {
      'Content-Type': types[path.extname(file)],
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff'
    })
    stream.pipe(res)
  })
  res.on('close', () => stream.destroy())
})
const port = Number(process.env.PORT || 8627)
server.listen(port, '127.0.0.1', () => {
  console.log('Hominin Atlas is running at http://127.0.0.1:' + server.address().port + '/')
})
