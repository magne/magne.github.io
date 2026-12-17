import type { CollectionEntry } from 'astro:content'
import {
  newestFirst,
  type Post,
  postsInCategory,
  postsWithTag,
  relatedPosts,
  uniqueCategories,
  uniqueTags,
  withReadTime
} from '@utils/post-queries'
import { describe, expect, it } from 'vitest'

type Fields = { tags?: string[]; category?: 'Series'; pubDate?: string }

const post = (id: string, { tags = [], category, pubDate = '2024-01-01' }: Fields = {}): Post =>
  ({ id, readTime: '1 min read', data: { tags, category, pubDate: new Date(pubDate) } }) as unknown as Post

const ids = (posts: Post[]) => posts.map((p) => p.id)

describe('withReadTime', () => {
  it('estimates read time from the body', () => {
    const body = 'word '.repeat(600)
    const entry = { id: 'a', body, data: {} } as unknown as CollectionEntry<'posts'>

    expect(withReadTime(entry).readTime).toBe('3 min read')
  })

  it('handles an entry without a body', () => {
    const entry = { id: 'a', data: {} } as unknown as CollectionEntry<'posts'>

    expect(withReadTime(entry).readTime).toBe('0 min read')
  })
})

describe('newestFirst', () => {
  it('sorts by publish date, newest first', () => {
    const posts = [post('old', { pubDate: '2020-01-01' }), post('new', { pubDate: '2025-01-01' })]

    expect(ids(posts.sort(newestFirst))).toEqual(['new', 'old'])
  })
})

describe('postsWithTag', () => {
  it('matches tags regardless of case and spacing', () => {
    const posts = [post('a', { tags: ['Web Dev'] }), post('b', { tags: ['other'] })]

    expect(ids(postsWithTag(posts, 'web-dev'))).toEqual(['a'])
    expect(ids(postsWithTag(posts, 'WEB DEV'))).toEqual(['a'])
  })
})

describe('postsInCategory', () => {
  it('keeps posts in the category and skips posts without one', () => {
    const posts = [post('a', { category: 'Series' }), post('b')]

    expect(ids(postsInCategory(posts, 'series'))).toEqual(['a'])
  })
})

describe('relatedPosts', () => {
  const current = post('current', { tags: ['Blog', 'astro'] })
  const posts = [
    current,
    post('shares-blog', { tags: ['blog'] }),
    post('unrelated', { tags: ['cooking'] }),
    post('shares-astro', { tags: ['Astro'] }),
    post('shares-both', { tags: ['blog', 'astro'] })
  ]

  it('lists other posts sharing a tag, in input order, without the post itself', () => {
    expect(ids(relatedPosts(current, posts, 10))).toEqual(['shares-blog', 'shares-astro', 'shares-both'])
  })

  it('stops at max', () => {
    expect(ids(relatedPosts(current, posts, 1))).toEqual(['shares-blog'])
  })

  it('returns nothing for a post without tags', () => {
    expect(relatedPosts(post('bare'), posts, 3)).toEqual([])
  })
})

describe('uniqueTags and uniqueCategories', () => {
  it('lists each tag once by slug, keeping the first spelling', () => {
    const posts = [post('a', { tags: ['Web Dev', 'blog'] }), post('b', { tags: ['web-dev', 'Blog'] })]

    expect(uniqueTags(posts)).toEqual(['Web Dev', 'blog'])
  })

  it('lists each category once and skips posts without one', () => {
    const posts = [post('a', { category: 'Series' }), post('b'), post('c', { category: 'Series' })]

    expect(uniqueCategories(posts)).toEqual(['Series'])
  })
})
