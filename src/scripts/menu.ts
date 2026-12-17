const desktop = window.matchMedia('(min-width: 768px)')
let listeners: AbortController | undefined

function setupMenu() {
  listeners?.abort()
  listeners = new AbortController()
  const { signal } = listeners

  const menu = document.getElementById('astro-header-drawer')
  const menuButton = document.getElementById('astro-header-drawer-button')
  if (!menu || !menuButton) return
  let isOpen = false

  const updateMenuState = (open: boolean) => {
    isOpen = open
    menu.classList.toggle('translate-x-full', !open)
    menu.classList.toggle('translate-x-0', open)
    menu.inert = !open && !desktop.matches
    menuButton.setAttribute('aria-expanded', open.toString())
  }

  updateMenuState(false)
  menuButton.addEventListener('click', () => updateMenuState(!isOpen), { signal })
  document.addEventListener(
    'click',
    (event) => {
      const target = event.target as Node
      if (isOpen && !menu.contains(target) && !menuButton.contains(target)) updateMenuState(false)
    },
    { signal }
  )
  document.addEventListener('keydown', (event) => event.key === 'Escape' && isOpen && updateMenuState(false), {
    signal
  })
  desktop.addEventListener('change', () => updateMenuState(false), { signal })
}

document.addEventListener('astro:page-load', setupMenu)
