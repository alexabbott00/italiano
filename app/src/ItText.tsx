import { useState } from 'react'
import { glossary, toItalian, singularOf } from "./glossary"

const singularNote = (s: string[]) => (s.length ? ` · singular: ${s.join(", ")}` : "")

type Seg = { t: string; bold?: boolean; skip?: boolean }

function segments(text: string): Seg[] {
  const out: Seg[] = []
  for (const part of text.split(/(\([^)]*\))/g)) {
    if (!part) continue
    if (part.startsWith("(")) { out.push({ t: part, skip: true }); continue }
    for (const p of part.split(/(\*\*[^*]+\*\*)/g)) {
      if (!p) continue
      if (p.startsWith('**')) out.push({ t: p.slice(2, -2), bold: true })
      else out.push({ t: p.replace(/\*/g, '') })
    }
  }
  return out
}

/** Italian text where each known word can be tapped to see its meaning. */
export function ItText({ text, reveal = false }: { text: string; reveal?: boolean }) {
  const [open, setOpen] = useState<string | null>(null)
  const nodes = segments(text).flatMap((s, si) => {
    if (s.skip) return [reveal || /^\(\w+(are|ere|ire|arre|orre|urre)\)$/i.test(s.t) ? <span key={si}>{s.t}</span> : <span key={si}> <Translate text={s.t.slice(1, -1)} /></span>]
    return s.t.split(/([\p{L}]+'?)/gu).map((tok, i) => {
      const g = glossary.get(tok.toLowerCase())
      const cls = 'gw' + (s.bold ? ' hl' : '')
      if (g && /[\p{L}]/u.test(tok))
        return <button key={`${si}-${i}`} className={cls} onClick={() => setOpen(open === tok ? null : tok)}>{tok}</button>
      return s.bold ? <b key={`${si}-${i}`} className="hl">{tok}</b> : <span key={`${si}-${i}`}>{tok}</span>
    })
  })
  return (
    <span className="ittext">
      {nodes}
      {open && <span className="gloss"><b>{open}</b>: {glossary.get(open.toLowerCase())}{singularNote(singularOf(open))}</span>}
    </span>
  )
}

/** Small "Translate" toggle that reveals an English line. */
export function Translate({ text }: { text: string }) {
  const [show, setShow] = useState(false)
  return show
    ? <span className="tr">{text} <button className="linkbtn small" onClick={() => setShow(false)}>hide</button></span>
    : <button className="linkbtn small" onClick={() => setShow(true)}>Translate</button>
}

/** English sentence where each word can be tapped to see the Italian word(s) for it. */
export function EnText({ text, prefer }: { text: string; prefer: string[] }) {
  const [open, setOpen] = useState<string | null>(null)
  const nodes = text.split(/(\([^)]*\))/g).flatMap((part, pi) => {
    if (part.startsWith('(')) return [<span key={pi}>{part}</span>]
    return part.split(/([A-Za-z]+(?:['’][A-Za-z]+)*)/g).map((tok, i) => {
      if (/^[A-Za-z]+(?:['’][A-Za-z]+)*$/.test(tok))
        return <button key={`${pi}-${i}`} className="gw" onClick={() => setOpen(open === tok ? null : tok)}>{tok}</button>
      return <span key={`${pi}-${i}`}>{tok}</span>
    })
  })
  return (
    <span className="ittext">
      {nodes}
      {open && <span className="gloss"><b>{open}</b>: {toItalian(open, prefer).join(", ") || "no entry yet"}{singularNote([...new Set(toItalian(open, prefer).flatMap(singularOf))])}</span>}
    </span>
  )
}

