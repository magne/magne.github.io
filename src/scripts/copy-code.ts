const CONFIRMATION_MS = 2000

const showCopied = (button: Element, check: Element | null) => {
  check?.classList.remove('opacity-0')
  button.classList.add('opacity-0')
  setTimeout(() => {
    check?.classList.add('opacity-0')
    button.classList.remove('opacity-0')
  }, CONFIRMATION_MS)
}

const addCopyButton = (block: HTMLPreElement, template: HTMLTemplateElement) => {
  block.classList.add('relative')
  block.prepend(template.content.cloneNode(true))
  const button = block.querySelector('.copy-button')
  button?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(block.querySelector('code')?.textContent ?? '')
      showCopied(button, block.querySelector('.check-span'))
    } catch (error) {
      console.error('Copying the code block to the clipboard failed', error)
    }
  })
}

const addCopyButtons = () => {
  const template = document.querySelector<HTMLTemplateElement>('#copy-code-template')
  if (!template) return
  for (const block of document.querySelectorAll<HTMLPreElement>('.prose pre')) addCopyButton(block, template)
}

document.addEventListener('astro:page-load', addCopyButtons)
