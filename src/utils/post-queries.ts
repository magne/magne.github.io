import type { CollectionEntry } from 'astro:content'
import { slugify } from '@utils/slugify'
import getReadingTime from 'reading-time'

export type Post = CollectionEntry<'posts'> & { readTime: string }

/**
 * Adds the estimated reading time of the post body, such as `"3 min read"`.
 */
export const withReadTime = (entry: CollectionEntry<'posts'>): Post => ({
  ...entry,
  readTime: getReadingTime(entry.body ?? '').text
})

export const newestFirst = (a: Post, b: Post): number => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()

const hasTagSlug = (post: Post, tagSlug: string) => post.data.tags.some((tag) => slugify(tag) === tagSlug)

export const postsWithTag = (posts: Post[], tag: string): Post[] =>
  posts.filter((post) => hasTagSlug(post, slugify(tag)))

export const postsInCategory = (posts: Post[], category: string): Post[] =>
  posts.filter((post) => post.data.category !== undefined && slugify(post.data.category) === slugify(category))

/**
 * Lists other posts that share at least one tag with the given post, in the order of `posts`.
 *
 * Args:
 *   post: The post to find related posts for.
 *   posts: All posts to search.
 *   max: The most posts to return.
 */
export const relatedPosts = (post: Post, posts: Post[], max: number): Post[] => {
  const tagSlugs = post.data.tags.map(slugify)
  return posts.filter((other) => other.id !== post.id && tagSlugs.some((slug) => hasTagSlug(other, slug))).slice(0, max)
}

/**
 * Lists distinct tags, first spelling wins, compared by slug.
 */
export const uniqueTags = (posts: Post[]): string[] => uniqueBySlug(posts.flatMap((post) => post.data.tags))

/**
 * Lists distinct categories, first spelling wins, compared by slug.
 */
export const uniqueCategories = (posts: Post[]): string[] =>
  uniqueBySlug(posts.flatMap((post) => (post.data.category ? [post.data.category] : [])))

const uniqueBySlug = (names: string[]): string[] => {
  const bySlug = new Map<string, string>()
  for (const name of names) if (!bySlug.has(slugify(name))) bySlug.set(slugify(name), name)
  return [...bySlug.values()]
}
