import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    rolldownOptions: {
      input: { home: resolve('index.html'), projects: resolve('projects/index.html') }
    }
  },
  plugins: [{
    name: 'portfolio-layout',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html.replace(/<!-- (header|footer) -->/g, (_, name) =>
          readFileSync(resolve('src', name + '.html'), 'utf8'))
      }
    }
  }]
})
