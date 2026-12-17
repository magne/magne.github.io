const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))

class SiteSearch extends HTMLElement {
  #pagefind: Promise<void> | undefined

  constructor() {
    super()
    const openButton = this.querySelector<HTMLButtonElement>('button[data-open-modal]')
    const closeButton = this.querySelector<HTMLButtonElement>('button[data-close-modal]')
    const dialog = this.querySelector('dialog')
    const dialogFrame = this.querySelector('.dialog-frame')
    if (!openButton || !closeButton || !dialog || !dialogFrame) return

    const onWindowClick = (event: MouseEvent) => {
      const target = event.target as Node
      if (document.body.contains(target) && !dialogFrame.contains(target)) closeModal()
    }

    const openModal = async (event?: MouseEvent) => {
      event?.stopPropagation()
      dialog.showModal()
      document.body.classList.add('overflow-hidden')
      window.addEventListener('click', onWindowClick)
      await this.#loadPagefind()
      this.querySelector('input')?.focus()
    }

    const closeModal = () => {
      dialog.close()
      document.body.classList.remove('overflow-hidden')
      window.removeEventListener('click', onWindowClick)
    }

    openButton.addEventListener('click', openModal)
    openButton.disabled = false
    closeButton.addEventListener('click', closeModal)
    document.addEventListener('astro:after-swap', closeModal)
    window.addEventListener('keydown', (event) => {
      if (event.key === '/' && !dialog.open && !isTyping(event.target)) {
        event.preventDefault()
        openModal()
      }
    })
  }

  #loadPagefind(): Promise<void> {
    if (import.meta.env.DEV) return Promise.resolve()
    this.#pagefind ??= (async () => {
      // @ts-expect-error -- @pagefind/default-ui ships no type declarations
      const { PagefindUI } = await import('@pagefind/default-ui')
      new PagefindUI({
        element: '#pagefind__search',
        baseUrl: import.meta.env.BASE_URL,
        bundlePath: `${import.meta.env.BASE_URL.replace(/\/$/, '')}/pagefind/`,
        showImages: false
      })
    })()
    return this.#pagefind
  }
}

customElements.define('site-search', SiteSearch)
