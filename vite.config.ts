import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/postcss'
import vue from '@vitejs/plugin-vue'
import selectorParser from 'postcss-selector-parser'
import { defineConfig } from 'vite'

const require = createRequire(import.meta.url)
const patchedSliderEntry = require.resolve('reka-ui').replace(/\.cjs$/, '.js')
const external = /^(vue|reka-ui|vaul-vue|@vueuse\/core|@lucide\/vue|clsx|tailwind-merge)(\/|$)/
const scope = '[data-st-scope], [data-st-scope] *, .st-theme, .st-theme *, [class^="st-"], [class^="st-"] *, [class*=" st-"], [class*=" st-"] *'
const scopedUtilities = selectorParser(selectors => {
  selectors.each(selector => {
    const pseudoElement = selector.nodes.find(node => node.type === 'pseudo' && node.value.startsWith('::'))
    const restriction = selectorParser().astSync(`:where(${scope})`).first.first
    if (pseudoElement)
      selector.insertBefore(pseudoElement, restriction)
    else
      selector.append(restriction)
  })
})

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: [{ find: /^#patched-reka-slider$/, replacement: patchedSliderEntry }],
    dedupe: ['vue', 'reka-ui'],
  },
  css: {
    postcss: {
      plugins: [
        tailwindcss({ optimize: false }),
        {
          postcssPlugin: 'street-tech-utility-scope',
          OnceExit(root) {
            const utilityLayers = new Set(['street-tech-theme', 'street-tech-utilities', 'properties'])
            const themeVariables = new Set<string>()
            root.walkAtRules('layer', layer => {
              if (layer.params === 'street-tech-theme')
                layer.walkDecls(/^--/, declaration => { themeVariables.add(declaration.prop) })
            })
            if (!themeVariables.size)
              return

            // Keep generated selectors and their custom properties local to Street-Tech.
            root.walkRules(rule => {
              const parent = rule.parent
              if (parent?.type === 'atrule' && parent.name === 'layer') {
                if (parent.params === 'street-tech-utilities')
                  rule.selector = scopedUtilities.processSync(rule.selector)
                else if (parent.params === 'street-tech-theme' && rule.selector === ':root, :host')
                  rule.selector = `:where(${scope})`
              }
              else if (parent?.type === 'atrule' && parent.name === 'supports'
                && parent.parent?.type === 'atrule' && parent.parent.params === 'properties') {
                rule.selector = scopedUtilities.processSync(rule.selector)
              }
            })
            const localVariable = (name: string) =>
              name.startsWith('--tw-') || themeVariables.has(name)
                ? `--st-${name.slice(2)}`
                : name

            root.walkAtRules('layer', layer => {
              if (utilityLayers.has(layer.params)) {
                layer.walkDecls(declaration => {
                  declaration.prop = localVariable(declaration.prop)
                  declaration.value = declaration.value.replace(/--[\w-]+/g, localVariable)
                })
              }
            })
            root.walkAtRules('property', rule => { rule.params = localVariable(rule.params) })
          },
        },
      ],
    },
  },
  build: {
    lib: {
      entry: fileURLToPath(new URL('./src/package-entry.ts', import.meta.url)),
      formats: ['es'],
      fileName: 'index',
      cssFileName: 'style',
    },
    rollupOptions: { external },
  },
})
