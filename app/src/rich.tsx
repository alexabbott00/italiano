import type { ReactNode } from 'react'

/** **bold** = highlight, *italic* = Italian word inside explanation */
export function rich(text: string): ReactNode {
  return text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((p, i) =>
    p.startsWith('**') ? <b key={i} className="hl">{p.slice(2, -2)}</b>
    : p.startsWith('*') ? <em key={i}>{p.slice(1, -1)}</em>
    : <span key={i}>{p}</span>,
  )
}
export const plain = (t: string) => t.replace(/\*/g, '')
