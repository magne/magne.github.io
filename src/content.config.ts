import { defineCollection } from 'astro:content'
import { CATEGORIES } from '@data/categories'
import { withoutDrafts } from '@utils/without-drafts'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const postsLoader = glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/posts' })

const postsCollection = defineCollection({
  loader: import.meta.env.DEV ? postsLoader : withoutDrafts(postsLoader),
  schema: ({ image }) =>
    z.object({
      title: z.string().max(80),
      excerpt: z.string(),
      pubDate: z
        .date()
        .or(z.string())
        .transform((val) => new Date(val))
        .default(new Date(0)),
      updatedDate: z
        .date()
        .or(z.string())
        .transform((val) => new Date(val))
        .optional(),
      heroImage: image(),
      heroImageAlt: z.string().optional(),
      heroImageCredit: z.string().optional(),
      category: z.enum(CATEGORIES).optional(),
      tags: z.array(z.string()),
      draft: z.boolean().default(false)
    })
})

export const collections = { posts: postsCollection }
