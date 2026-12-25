import { defineConfig, type Plugin } from 'vite'

/** Only the app's own files may load. Not in `npm run dev`, which needs inline scripts. */
const policy = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'"
const csp: Plugin = {
  name: 'csp',
  apply: 'build',
  transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: policy }, injectTo: 'head-prepend' }],
}

export default defineConfig({ base: './', plugins: [csp], build: { assetsInlineLimit: 0 } })
