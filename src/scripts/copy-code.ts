const CONFIRMATION_MS = 2000

const showCopied = (button: Element, check: Element | null) => {
  check?.classList.remove('opacity-0')
  button.classList.add('opacity-0')
  setTimeout(() => {
    check?.classList.add('opacity-0')
    button.classList.remove('opacity-0')
  }, CONFIRMATION_MS)
}

const bindCopyButtons = () => {
  for (const block of document.querySelectorAll('pre')) {
    const button = block.querySelector('.copy-button')
    if (!button) continue
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(block.textContent?.trim() ?? '')
        showCopied(button, block.querySelector('.check-span'))
      } catch (error) {
        console.error('Copying the code block to the clipboard failed', error)
      }
    })
  }
}

document.addEventListener('astro:page-load', bindCopyButtons)
