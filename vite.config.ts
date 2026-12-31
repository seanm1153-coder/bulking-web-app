import react from '@vitejs/plugin-react'
import { rmSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'

const OUT = 'dist-artifact'

// What the artifact copy's page needs in its head, and the files it doesn't:
// its data is in the artifact's own database, not in data/*.json.
const artifact = (): Plugin => ({
  name: 'surplus-artifact',
  transformIndexHtml: (html) =>
    html
      .replace(/\s*<meta name="description"[^>]*>/, '')
      .replace('</title>', `</title>
    <meta name="claude:search" content="Surplus is a food site for gaining weight on purpose. It has big, easy recipes with calories and macros, a clean-or-dirty slider, calorie boosters, a day planner that adds up to daily goals, and saved food links. It also writes new recipes on request, following a list of foods to love and foods to never use." />`)
      .replace(/\s*<link rel="icon"[^>]*>/, ''),
  closeBundle: () => rmSync(`${OUT}/data`, { recursive: true, force: true }),
})

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), ...(mode === 'artifact' ? [artifact()] : [])],
  // Relative asset paths, so the build works at any GitHub Pages URL
  // (https://<user>.github.io/<repo>/) without hard-coding the repo name.
  base: './',
  define: { IN_ARTIFACT: JSON.stringify(mode === 'artifact') },
  ...(mode === 'artifact' ? { build: { outDir: OUT } } : {}),
}))
