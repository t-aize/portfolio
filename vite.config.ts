import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import { devtools } from '@tanstack/devtools-vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact, { reactCompilerPreset } from '@vitejs/plugin-react'
import { visualizer } from 'rollup-plugin-visualizer'
import { defineConfig, type PluginOption } from 'vite'

import { sitePages } from './src/content/pages.ts'
import { site } from './src/content/site.ts'

export default defineConfig(({ mode }) => {
  const analyze = mode === 'analyze'

  return {
    resolve: {
      // Resolves the `#/*` alias from tsconfig.json.
      tsconfigPaths: true,
    },

    plugins: [
      // TanStack devtools (dev only: stripped from production builds).
      devtools(),
      tailwindcss(),
      tanstackStart({
        // No backend: every page is rendered to static HTML at build time.
        prerender: {
          enabled: true,
          // Links are not crawled. The crawler would add in-page anchors ("/#catalogue") to
          // the page list, and therefore to the sitemap, as if they were pages. The list
          // below is complete by construction, and a test checks it against the routes.
          crawlLinks: false,
          autoSubfolderIndex: true,
          failOnError: true,
        },
        // Every page, in both languages, from src/content/pages.ts. Listing them here also
        // lets the sitemap carry the hreflang alternates of each one.
        pages: [
          ...sitePages().map((page) => ({
            path: page.path,
            sitemap: { alternateRefs: [...page.alternates] },
          })),
          // Rendered to /404.html, the file a static host serves for unknown URLs.
          { path: '/404', prerender: { outputPath: '/404.html' }, sitemap: { exclude: true } },
        ],
        sitemap: { enabled: true, host: site.url },
      }),
      viteReact(),
      // React Compiler: automatic memoization of components and hooks.
      babel({ presets: [reactCompilerPreset()] }),
      // `bun run analyze` writes an interactive bundle treemap to dist/stats.html.
      analyze &&
        (visualizer({
          filename: 'dist/stats.html',
          template: 'treemap',
          gzipSize: true,
          brotliSize: true,
        }) as PluginOption),
    ],

    server: {
      port: 3000,
      strictPort: false,
    },

    preview: {
      port: 3000,
      strictPort: false,
    },

    dev: {
      sourcemap: { css: true },
    },

    build: {
      // Output syntax: Vite default `baseline-widely-available` (TypeScript checks against ES2025,
      // but the shipped code stays compatible with every browser of the last ~2.5 years).
      target: 'baseline-widely-available',
      // No source maps in production. The Content Security Policy allows no connection at all
      // (`connect-src 'none'`, scripts/csp.ts), so the browser's developer tools could not
      // fetch them anyway and would print one blocked request per file. The code is public on
      // GitHub, which is where to read it. Development keeps its maps.
      sourcemap: false,
      reportCompressedSize: true,
      chunkSizeWarningLimit: 500,
    },
  }
})
