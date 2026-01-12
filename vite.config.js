import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  build: {
    assetsInlineLimit: 100000,
    outDir: 'dist',
    rollupOptions: {
      input: {
        main: 'main.js'
      },
      output: {
        format: 'es',
      }
    }
  },
  test: {
    testFiles: '**/*.spec.js',
    environment: "happy-dom"
  }
})
