// Serves dist/ from an in-process HTTP server and fetches every asset the built
// site references, so a broken base path or a missing file fails loudly.
// Run after a build with: node scripts/check-dist.mjs
import { createServer } from 'node:http'
import { readFile, writeFile, stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIST = path.join(ROOT, 'dist')
const REPORT = path.join(process.env.TEMP ?? ROOT, 'check-dist.txt')

const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
}

const lines = []
const failures = []

function log(line) {
  lines.push(line)
}

async function serve() {
  const server = createServer(async (req, res) => {
    const urlPath = decodeURIComponent((req.url ?? '/').split('?')[0])
    const relative = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '')
    const filePath = path.join(DIST, relative)
    if (!filePath.startsWith(DIST)) {
      res.writeHead(403).end()
      return
    }
    try {
      const body = await readFile(filePath)
      res.writeHead(200, { 'content-type': TYPES[path.extname(filePath)] ?? 'application/octet-stream' })
      res.end(body)
    } catch {
      res.writeHead(404).end()
    }
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  return server
}

async function check(base, urlPath, label) {
  const response = await fetch(new URL(urlPath, base))
  const body = Buffer.from(await response.arrayBuffer())
  const ok = response.ok
  log(`${ok ? 'ok  ' : 'FAIL'}  ${String(response.status).padEnd(3)}  ${String(Math.round(body.length / 1024)).padStart(4)} KB  ${label}  ${urlPath}`)
  if (!ok) failures.push(`${label}: ${urlPath} -> ${response.status}`)
  return body.toString('utf8')
}

async function run() {
  try {
    await stat(path.join(DIST, 'index.html'))
  } catch {
    throw new Error('dist/index.html missing — run the build first')
  }

  const server = await serve()
  const base = `http://127.0.0.1:${server.address().port}/`

  try {
    const html = await check(base, '/index.html', 'document')

    const htmlRefs = [
      ...html.matchAll(/<(?:script|link)[^>]+(?:src|href)="([^"]+)"/g),
      ...html.matchAll(/<meta[^>]+(?:og:image|twitter:image)"[^>]+content="([^"]+)"/g),
    ].map((match) => match[1])
    for (const ref of new Set(htmlRefs)) {
      if (/^https?:/.test(ref)) continue
      await check(base, ref.replace(/^\.\//, '/'), 'html ref')
    }

    const cssPath = html.match(/href="([^"]+\.css)"/)?.[1]
    if (cssPath) {
      const css = await readFile(path.join(DIST, cssPath.replace(/^\.\//, '')), 'utf8')
      const urls = [...new Set([...css.matchAll(/url\((['"]?)([^'")]+)\1\)/g)].map((m) => m[2]))]
      for (const url of urls) {
        // Skip data URIs and in-document filter references such as url(#noise).
        if (url.startsWith('data:') || url.startsWith('#') || url.startsWith('%23')) continue
        await check(base, url.startsWith('.') ? `/assets/${url.replace(/^\.\//, '')}` : url, 'css asset')
      }
    }

    const jsPath = html.match(/src="([^"]+\.js)"/)?.[1]
    if (jsPath) {
      const js = await readFile(path.join(DIST, jsPath.replace(/^\.\//, '')), 'utf8')
      const urls = [...new Set([...js.matchAll(/new URL\("([^"]+)",\s*import\.meta\.url\)/g)].map((m) => m[1]))]
      for (const url of urls) {
        await check(base, `/assets/${url}`, 'js asset')
      }
    }
  } finally {
    server.close()
  }

  log('')
  log(failures.length === 0 ? 'RESULT: all referenced assets served' : `RESULT: ${failures.length} failure(s)`)
  for (const failure of failures) log(`  - ${failure}`)
  await writeFile(REPORT, lines.join('\n'), 'utf8')
  process.stdout.write(`${failures.length === 0 ? 'PASS' : 'FAIL'} — report: ${REPORT}\n`)
  if (failures.length > 0) process.exitCode = 1
}

run().catch((error) => {
  process.stdout.write(`ERROR: ${error.message}\n`)
  process.exitCode = 1
})
