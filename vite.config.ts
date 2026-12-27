import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react-swc'
import { gamesHead, gamesNoscript, homeHead, homeNoscript, missingHead, siteFiles } from './src/static/site.ts'

// Wrangler has a per-asset limit. Keep complete MP4s for Vite dev/preview and
// publish only the binary parts to the static binding, behind the same URLs.
const chunkSize = 8 * 1024 * 1024

// Pages that need no script (src/static/, text in src/data/intros.ts), plus the tags and the
// no-script text of the two app screens. `/games` and unknown addresses get their own copy of
// index.html, so that each carries the right title and canonical and a wrong address is a 404.
const HEAD = /<!--seo:head[^>]*-->/
const NOSCRIPT = '<!--seo:noscript-->'
const TYPES: Record<string, string> = { html: 'text/html', xml: 'application/xml', txt: 'text/plain' }
const staticPages = (): Plugin => {
  const fill = (html: string, head: string, noscript: string) => html.replace(HEAD, () => head).replace(NOSCRIPT, () => noscript)
  const games = (html: string) => fill(html, gamesHead(), gamesNoscript())
  return {
    name: 'static-pages',
    configureServer(server) {
      const files = siteFiles()
      server.middlewares.use((req, res, next) => {
        const path = (req.url ?? '').split('?')[0].slice(1)
        const name = [path, path + '.html'].find((f) => f in files)
        if (!name) return next()
        res.setHeader('Content-Type', TYPES[name.split('.').pop()!] + '; charset=utf-8')
        res.end(files[name])
      })
    },
    transformIndexHtml(html, ctx) {
      if (!ctx.server) return html
      return /^\/games\/?(\?|$)/.test(ctx.originalUrl ?? '') ? games(html) : fill(html, homeHead(), homeNoscript())
    },
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const index = bundle['index.html']
        if (index?.type !== 'asset') throw new Error('index.html is missing from the bundle')
        const shell = String(index.source)
        if (!HEAD.test(shell) || !shell.includes(NOSCRIPT)) throw new Error('index.html has lost its seo markers')
        index.source = fill(shell, homeHead(), homeNoscript())
        const wanted = Object.values(siteFiles()).flatMap((page) => page.match(/\/game-(?:art|og)\/[^"<)]+/g) ?? [])
        const lost = [...new Set(wanted)].filter((f) => !existsSync(new URL('./public' + f, import.meta.url)))
        if (lost.length) throw new Error('pictures named by the game pages are missing: ' + lost.join(', '))
        const pages = { 'games.html': games(shell), '404.html': fill(shell, missingHead(), homeNoscript()), ...siteFiles() }
        for (const [fileName, source] of Object.entries(pages)) this.emitFile({ type: 'asset', fileName, source })
      },
    },
  }
}

export default defineConfig({
  plugins: [
    react(),
    staticPages(),
    {
      name: 'trailer-parts',
      apply: 'build',
      generateBundle() {
        const videos: Record<string, { size: number; hash: string }> = {}
        for (const file of readdirSync('public/game-video').filter(f => f.endsWith('.mp4'))) {
          const bytes = readFileSync('public/game-video/' + file)
          const hash = createHash('sha256').update(bytes).digest('hex')
          videos['/game-video/' + file] = { size: bytes.length, hash }
          for (let offset = 0; offset < bytes.length; offset += chunkSize) {
            this.emitFile({
              type: 'asset',
              fileName: 'game-video/parts/' + hash + '-' + offset / chunkSize + '.bin',
              source: bytes.subarray(offset, offset + chunkSize),
            })
          }
        }
        this.emitFile({
          type: 'asset', fileName: 'game-video/sizes.json',
          source: JSON.stringify({ chunkSize, videos }),
        })
        this.emitFile({ type: 'asset', fileName: '.assetsignore', source: '/game-video/*.mp4\n' })
      },
    },
  ],
  resolve: {
    alias: {
      '@': '/src',
    },
  },
})
