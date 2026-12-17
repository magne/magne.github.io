const ACTIVE = ['bg-indigo-600', 'dark:bg-indigo-700', 'text-white', 'font-bold', 'transition-colors', 'duration-200']
const INACTIVE = ['bg-slate-200', 'dark:bg-slate-800']

let observer: IntersectionObserver | undefined

const highlight = (entries: IntersectionObserverEntry[]) => {
  for (const entry of entries) {
    const link = document.querySelector(`aside a[href="#${entry.target.id}"]`)
    link?.classList.remove(...(entry.isIntersecting ? INACTIVE : ACTIVE))
    link?.classList.add(...(entry.isIntersecting ? ACTIVE : INACTIVE))
  }
}

const observeHeadings = () => {
  observer?.disconnect()
  observer = new IntersectionObserver(highlight, { rootMargin: '15% 0px 0% 0px', threshold: 1 })
  for (const heading of document.querySelectorAll('.prose :is(h1, h2, h3, h4, h5, h6)')) observer.observe(heading)
}

document.addEventListener('astro:page-load', observeHeadings)
