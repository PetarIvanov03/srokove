import { defineConfig, loadEnv, type Plugin } from 'vite'

/** Only the app's own files may load. Not in `npm run dev`, which needs inline scripts. */
const policy = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'"
const csp: Plugin = {
  name: 'csp',
  apply: 'build',
  transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: policy }, injectTo: 'head-prepend' }],
}

// The number of the release, from .github/version.mjs. Everywhere else it is "dev".
const version = JSON.stringify(loadEnv('', '.', 'VERSION').VERSION || 'dev')

export default defineConfig({ base: './', define: { __VERSION__: version }, plugins: [csp], build: { assetsInlineLimit: 0 } })
