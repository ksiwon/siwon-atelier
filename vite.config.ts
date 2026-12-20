import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// Wrangler has a per-asset limit. Keep complete MP4s for Vite dev/preview and
// publish only the binary parts to the static binding, behind the same URLs.
const chunkSize = 8 * 1024 * 1024
export default defineConfig({
  plugins: [
    react(),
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
