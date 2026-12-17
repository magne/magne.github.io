import type { CollectionEntry } from 'astro:content'
import { tmpdir } from 'node:os'
import { gitFileDates, repoDates } from '@utils/repodates'
import { describe, expect, it } from 'vitest'

const FIRST_POST = 'src/content/posts/first-post.md'
const FIRST_POST_ADDED = new Date('2024-02-05T15:56:24+01:00')
const UNSET = new Date(0)

const entry = (data: { pubDate: Date; updatedDate?: Date }, filePath = FIRST_POST) =>
  ({
    id: 'first-post',
    collection: 'posts',
    filePath,
    data: { title: 'T', tags: [], ...data }
  }) as unknown as CollectionEntry<'posts'>

describe('gitFileDates', () => {
  it('reads the date a committed file was added', () => {
    expect(gitFileDates(FIRST_POST).added).toEqual(FIRST_POST_ADDED)
  })

  it('returns no dates for a file that is not committed', () => {
    expect(gitFileDates('src/content/posts/not-committed.md')).toEqual({ added: undefined, updated: undefined })
  })

  it('throws with the file path when git fails', () => {
    const cwd = process.cwd()
    process.chdir(tmpdir())
    try {
      expect(() => gitFileDates(FIRST_POST)).toThrow(/git log failed for src\/content\/posts\/first-post\.md/)
    } finally {
      process.chdir(cwd)
    }
  })
})

describe('repoDates', () => {
  it('uses the git added date when frontmatter has no pubDate', () => {
    expect(repoDates(entry({ pubDate: UNSET })).data.pubDate).toEqual(FIRST_POST_ADDED)
  })

  it('keeps a frontmatter pubDate', () => {
    const pubDate = new Date('2030-01-01')

    expect(repoDates(entry({ pubDate })).data.pubDate).toEqual(pubDate)
  })

  it('uses the current time for a post that is not committed yet', () => {
    const before = Date.now()
    const { pubDate } = repoDates(entry({ pubDate: UNSET }, 'src/content/posts/not-committed.md')).data

    expect(pubDate.getTime()).toBeGreaterThanOrEqual(before)
  })

  it('keeps an update date later than the publish date', () => {
    const updatedDate = new Date('2031-01-01')

    expect(repoDates(entry({ pubDate: new Date('2030-01-01'), updatedDate })).data.updatedDate).toEqual(updatedDate)
  })

  it('drops an update date that is not later than the publish date', () => {
    const pubDate = new Date('2030-01-01')

    expect(repoDates(entry({ pubDate, updatedDate: pubDate })).data.updatedDate).toBeUndefined()
  })

  it('does not change the entry it is given', () => {
    const original = entry({ pubDate: UNSET })
    repoDates(original)

    expect(original.data.pubDate).toBe(UNSET)
  })

  it('throws when the entry has no filePath', () => {
    const { filePath: _, ...withoutPath } = entry({ pubDate: UNSET })

    expect(() => repoDates(withoutPath)).toThrow(/has no filePath/)
  })
})
