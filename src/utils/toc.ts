import type { MarkdownHeading } from 'astro'

export type TocEntry = MarkdownHeading & { subheadings: TocEntry[] }

/**
 * Nests a flat heading list into a table of contents.
 *
 * Each heading goes under the closest earlier heading with a smaller depth. Headings with no
 * such parent, such as an h3 before any h2, become top-level entries.
 *
 * Args:
 *   headings: Headings in document order, as returned by Astro's `render()`.
 *
 * Returns:
 *   The top-level entries, each holding its nested subheadings.
 */
export const buildToc = (headings: MarkdownHeading[]): TocEntry[] => {
  const toc: TocEntry[] = []
  const openParents: TocEntry[] = []

  for (const heading of headings) {
    const entry: TocEntry = { ...heading, subheadings: [] }
    while (openParents.length > 0 && (openParents.at(-1)?.depth ?? 0) >= entry.depth) openParents.pop()

    const parent = openParents.at(-1)
    if (parent) parent.subheadings.push(entry)
    else toc.push(entry)
    openParents.push(entry)
  }
  return toc
}
