import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages 주소(hyunho2378.github.io/jamkkan/)에 올리므로 base 를 저장소 이름으로 둔다
export default defineConfig({
  base: process.env.JAM_BASE || '/jamkkan/',
  plugins: [react()],
  server: { port: 5180 }
})
