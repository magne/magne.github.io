import { unified } from '@astrojs/markdown-remark'
import mdx from '@astrojs/mdx'
import sitemap from '@astrojs/sitemap'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, fontProviders } from 'astro/config'
import rehypeMathjax from 'rehype-mathjax'
import rehypePrettyCode, { type Options } from 'rehype-pretty-code'
import remarkMath from 'remark-math'

const prettyCodeOptions: Options = {
  theme: 'catppuccin-mocha',
  onVisitLine: (node) => {
    if (node.children.length === 0) {
      node.children = [{ type: 'text', value: ' ' }]
    }
  },
  onVisitHighlightedLine(node) {
    if (node.properties.className) {
      node.properties.className.push('highlighted')
    } else {
      node.properties.className = ['highlighted']
    }
  },
  tokensMap: {}
}

// https://astro.build/config
export default defineConfig({
  site: import.meta.env.DEV ? 'https://localhost:4321' : 'https://blog.codehive.org',
  integrations: [mdx(), sitemap()],

  // Weights used by Tailwind classes (300-700) and the typography plugin (up to 800)
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Manrope',
      cssVariable: '--font-manrope',
      fallbacks: ['sans-serif'],
      options: {
        variants: [
          { weight: 300, style: 'normal', src: ['./src/assets/fonts/Manrope-Light.woff2'] },
          { weight: 400, style: 'normal', src: ['./src/assets/fonts/Manrope-Regular.woff2'] },
          { weight: 500, style: 'normal', src: ['./src/assets/fonts/Manrope-Medium.woff2'] },
          { weight: 600, style: 'normal', src: ['./src/assets/fonts/Manrope-SemiBold.woff2'] },
          { weight: 700, style: 'normal', src: ['./src/assets/fonts/Manrope-Bold.woff2'] },
          { weight: 800, style: 'normal', src: ['./src/assets/fonts/Manrope-ExtraBold.woff2'] }
        ]
      }
    }
  ],

  markdown: {
    syntaxHighlight: false,
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeMathjax, [rehypePrettyCode, prettyCodeOptions]]
    })
  },

  vite: {
    plugins: [tailwindcss()]
  }
})
