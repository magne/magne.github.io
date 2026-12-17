import { slugify } from '@utils/slugify'
import { categoryUrl, postUrl, tagUrl } from '@utils/urls'
import { describe, expect, it } from 'vitest'

describe('slugify', () => {
  it.each([
    ['Series', 'series'],
    ['Series Two', 'series-two'],
    ['  padded   name ', 'padded-name'],
    ['', '']
  ])('turns %j into %j', (name, slug) => {
    expect(slugify(name)).toBe(slug)
  })
})

describe('urls', () => {
  it('builds post, tag and category paths with trailing slashes', () => {
    expect(postUrl('build-a-blog/start')).toBe('/posts/build-a-blog/start/')
    expect(tagUrl('Web Dev')).toBe('/tags/web-dev/')
    expect(categoryUrl('Series')).toBe('/categories/series/1/')
    expect(categoryUrl('Series', 3)).toBe('/categories/series/3/')
  })
})
