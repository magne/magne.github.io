import type { Loader, LoaderContext } from 'astro/loaders'

type Store = LoaderContext['store']

const isDraft = (data: Record<string, unknown> | undefined) => data?.draft === true

const draftSkippingStore = (store: Store): Store =>
  new Proxy(store, {
    get(target, property) {
      if (property === 'set') {
        return (entry: Parameters<Store['set']>[0]) => (isDraft(entry.data) ? false : target.set(entry))
      }
      const value = Reflect.get(target, property, target)
      return typeof value === 'function' ? value.bind(target) : value
    }
  })

/**
 * Wraps a content loader so draft entries (`draft: true` in the data) never enter the content store.
 *
 * Entries kept out of the store also keep their images out of the build, which filtering
 * `getCollection` results cannot do.
 *
 * Args:
 *   loader: The loader to wrap, usually `glob()`.
 *
 * Returns:
 *   A loader with the same name that drops drafts, including drafts cached by an earlier dev run.
 */
export const withoutDrafts = (loader: Loader): Loader => ({
  ...loader,
  load: async (context) => {
    for (const entry of context.store.values()) {
      if (isDraft(entry.data)) context.store.delete(entry.id)
    }
    await loader.load({ ...context, store: draftSkippingStore(context.store) })
  }
})
