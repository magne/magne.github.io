import rss from '@astrojs/rss'
import { siteConfig } from '@site-config'
import { getPosts, postUrl } from '@utils'
import type { APIContext } from 'astro'

export async function GET(context: APIContext) {
  const posts = await getPosts()
  return rss({
    title: siteConfig.title,
    description: siteConfig.description,
    site: context.site ?? import.meta.env.SITE,
    items: posts.map((post) => ({
      title: post.data.title,
      link: postUrl(post.id),
      pubDate: post.data.pubDate,
      description: post.data.excerpt,
      categories: [...(post.data.category ? [post.data.category] : []), ...post.data.tags]
    }))
  })
}
