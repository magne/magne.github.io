import { buildToc } from '@utils/toc'
import { describe, expect, it } from 'vitest'

const heading = (depth: number, slug: string) => ({ depth, slug, text: slug })

describe('buildToc', () => {
  it('returns an empty list for no headings', () => {
    expect(buildToc([])).toEqual([])
  })

  it('nests deeper headings under the closest shallower one', () => {
    const toc = buildToc([heading(2, 'a'), heading(3, 'a1'), heading(4, 'a1x'), heading(3, 'a2'), heading(2, 'b')])

    expect(toc.map((entry) => entry.slug)).toEqual(['a', 'b'])
    expect(toc[0]?.subheadings.map((entry) => entry.slug)).toEqual(['a1', 'a2'])
    expect(toc[0]?.subheadings[0]?.subheadings.map((entry) => entry.slug)).toEqual(['a1x'])
  })

  it('keeps a heading with no shallower parent at the top level', () => {
    const toc = buildToc([heading(3, 'early'), heading(2, 'a')])

    expect(toc.map((entry) => entry.slug)).toEqual(['early', 'a'])
  })

  it('attaches a heading that skips a level to the nearest shallower heading', () => {
    const toc = buildToc([heading(2, 'a'), heading(4, 'deep')])

    expect(toc[0]?.subheadings.map((entry) => entry.slug)).toEqual(['deep'])
  })
})
