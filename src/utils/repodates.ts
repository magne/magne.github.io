import type { CollectionEntry, CollectionKey } from 'astro:content'
import { execFileSync } from 'node:child_process'

const UNSET_DATE = 0

const gitLogDates = (args: string[], filePath: string): Date[] => {
  try {
    const stdout = execFileSync('git', ['log', '--format=%aI', ...args, '--', filePath], { encoding: 'utf8' })
    return stdout
      .split('\n')
      .filter((line) => line.length > 0)
      .map((line) => new Date(line))
  } catch (error) {
    throw new Error(`git log failed for ${filePath}. Is git installed and the checkout not shallow?`, {
      cause: error
    })
  }
}

/**
 * Reads when a file was added to git and when it was last changed.
 *
 * Args:
 *   filePath: Path to the file, relative to the repository root.
 *
 * Returns:
 *   `added` and `updated` dates, both undefined when the file is not committed yet.
 */
export const gitFileDates = (filePath: string): { added?: Date | undefined; updated?: Date | undefined } => ({
  added: gitLogDates(['--diff-filter=A', '--follow'], filePath).at(-1),
  updated: gitLogDates(['-1'], filePath)[0]
})

/**
 * Fills in publish and update dates of a content entry from git when frontmatter leaves them out.
 *
 * Frontmatter dates win. A post not committed yet gets the current time as publish date.
 * The update date is dropped unless it is later than the publish date.
 *
 * Args:
 *   entry: A content entry loaded by the `glob()` loader.
 *
 * Returns:
 *   A copy of the entry with resolved `pubDate` and `updatedDate`.
 */
export const repoDates = <C extends CollectionKey>(entry: CollectionEntry<C>): CollectionEntry<C> => {
  if (!entry.filePath) {
    throw new Error(`Entry ${entry.collection}/${entry.id} has no filePath; repoDates needs a glob() loader`)
  }
  const git = gitFileDates(entry.filePath)

  const pubDate = entry.data.pubDate.getTime() !== UNSET_DATE ? entry.data.pubDate : (git.added ?? new Date())
  const updatedDate = entry.data.updatedDate ?? git.updated
  const isUpdated = updatedDate !== undefined && updatedDate > pubDate

  return { ...entry, data: { ...entry.data, pubDate, updatedDate: isUpdated ? updatedDate : undefined } }
}
