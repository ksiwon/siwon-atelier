import { statSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'pangea-video-size',
      generateBundle() {
        const size = statSync('public/game-video/pangea.mp4').size
        this.emitFile({ type: 'asset', fileName: 'game-video/pangea.json', source: JSON.stringify({ size }) })
      },
    },
  ],
  resolve: {
    alias: {
      '@': '/src',
    },
  },
})
