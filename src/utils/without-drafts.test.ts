import { withoutDrafts } from '@utils/without-drafts'
import type { Loader, LoaderContext } from 'astro/loaders'
import { describe, expect, it } from 'vitest'

type Entry = { id: string; data: Record<string, unknown> }

const fakeStore = (initial: Entry[] = []) => {
  const entries = new Map(initial.map((entry) => [entry.id, entry]))
  return {
    entries,
    store: {
      set: (entry: Entry) => {
        entries.set(entry.id, entry)
        return true
      },
      values: () => [...entries.values()],
      delete: (id: string) => entries.delete(id)
    } as unknown as LoaderContext['store']
  }
}

const loaderSetting = (entries: Entry[]): Loader => ({
  name: 'fake',
  load: async ({ store }) => {
    for (const entry of entries) store.set(entry)
  }
})

const run = async (loader: Loader, store: LoaderContext['store']) => loader.load({ store } as unknown as LoaderContext)

describe('withoutDrafts', () => {
  it('keeps published entries and drops drafts', async () => {
    const { entries, store } = fakeStore()
    const loader = loaderSetting([
      { id: 'published', data: { draft: false } },
      { id: 'no-flag', data: {} },
      { id: 'draft', data: { draft: true } }
    ])

    await run(withoutDrafts(loader), store)

    expect([...entries.keys()]).toEqual(['published', 'no-flag'])
  })

  it('removes drafts already cached in the store', async () => {
    const { entries, store } = fakeStore([
      { id: 'cached-draft', data: { draft: true } },
      { id: 'cached-post', data: {} }
    ])

    await run(withoutDrafts(loaderSetting([])), store)

    expect([...entries.keys()]).toEqual(['cached-post'])
  })

  it('keeps the wrapped loader name', () => {
    expect(withoutDrafts(loaderSetting([])).name).toBe('fake')
  })
})
