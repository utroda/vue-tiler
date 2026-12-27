import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// `vite` / `vite build --mode demo` serve and build the demo app (index.html).
// `vite build` builds the library from src/lib into dist/.
export default defineConfig(({ mode }) => ({
  // The demo is served from GitHub Pages at https://utroda.github.io/vue-tiler/
  base: mode === 'demo' ? '/vue-tiler/' : '/',
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: mode === 'demo'
    ? { outDir: 'dist-demo' }
    : {
        lib: {
          entry: fileURLToPath(new URL('./src/lib/index.ts', import.meta.url)),
          name: 'VueTiler',
          fileName: 'vue-tiler',
        },
        rollupOptions: {
          external: ['vue'],
          output: {
            globals: { vue: 'Vue' },
            exports: 'named',
          },
        },
        copyPublicDir: false,
      },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.ts'],
  },
}))
