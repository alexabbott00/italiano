import { useEffect, useState } from 'react'

// The part of the address after "#/" says which page is showing, so the phone's Back button and a refresh both work.
const read = () => location.hash.replace(/^#\/?/, '')
const address = (path: string) => (path ? `#/${path}` : location.pathname + location.search)
const resumeKey = (path: string) => `italiano-page:${path}`

export function useRoute() {
  const [path, setPath] = useState(read)
  useEffect(() => {
    history.scrollRestoration = 'manual'
    const sync = () => setPath(read())
    window.addEventListener('popstate', sync)
    window.addEventListener('hashchange', sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('hashchange', sync)
    }
  }, [])
  useEffect(() => { window.scrollTo(0, 0) }, [path])

  /** Open a page. It starts fresh, and Back returns to where you were. */
  const go = (to: string) => {
    try { sessionStorage.removeItem(resumeKey(to)) } catch { /* storage unavailable */ }
    history.pushState({ from: path }, '', address(to))
    setPath(to)
  }
  /** Close this page (in-app Back, exit, finish) without leaving it behind for the phone's Back button. */
  const leave = (to: string) => {
    if (history.state?.from === to) history.back()
    else {
      history.replaceState(history.state, '', address(to))
      setPath(to)
    }
  }
  return { path, go, leave }
}

/** State that survives a refresh of the current page. */
export function useSaved<T>(path: string, initial: () => T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = sessionStorage.getItem(resumeKey(path))
      if (saved) return JSON.parse(saved) as T
    } catch { /* storage unavailable */ }
    return initial()
  })
  useEffect(() => {
    try { sessionStorage.setItem(resumeKey(path), JSON.stringify(value)) } catch { /* storage unavailable */ }
  }, [path, value])
  return [value, setValue] as const
}

/** A pop-up that the phone's Back button closes. */
export function usePopup(name: string) {
  const [open, setOpen] = useState<boolean>(() => !!history.state?.[name])
  useEffect(() => {
    const sync = () => setOpen(!!history.state?.[name])
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [name])
  const show = () => {
    history.pushState({ ...history.state, [name]: true }, '')
    setOpen(true)
  }
  return [open, show, () => history.back()] as const
}
