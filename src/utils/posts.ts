import { getCollection } from 'astro:content'
import {
  newestFirst,
  type Post,
  postsInCategory,
  postsWithTag,
  uniqueCategories,
  uniqueTags,
  withReadTime
} from '@utils/post-queries'
import { repoDates } from '@utils/repodates'

const loadPosts = async (): Promise<Post[]> =>
  (await getCollection('posts')).map(repoDates).map(withReadTime).sort(newestFirst)

let cachedPosts: Promise<Post[]> | undefined

/**
 * Loads all posts with git-based dates and read time, newest first.
 *
 * Drafts are left out of production builds by the content loader (see `withoutDrafts`).
 * The result is cached for the build; in dev every call reloads, so edits to posts show up.
 *
 * Args:
 *   max: The most posts to return; all when left out.
 */
export const getPosts = async (max?: number): Promise<Post[]> => {
  if (import.meta.env.DEV) return (await loadPosts()).slice(0, max)
  if (!cachedPosts) cachedPosts = loadPosts()
  return (await cachedPosts).slice(0, max)
}

export const getTags = async (): Promise<string[]> => uniqueTags(await getPosts())

export const getCategories = async (): Promise<string[]> => uniqueCategories(await getPosts())

export const getPostsByTag = async (tag: string): Promise<Post[]> => postsWithTag(await getPosts(), tag)

export const getPostsByCategory = async (category: string): Promise<Post[]> =>
  postsInCategory(await getPosts(), category)
