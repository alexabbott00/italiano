import { useState } from 'react'
import type { Concept } from './types'
import { rich } from './rich'
import { ItText } from './ItText'

export function ConceptCard({ c }: { c: Concept }) {
  const [shown, setShown] = useState<Set<number>>(new Set())
  const toggle = (i: number) => {
    const n = new Set(shown)
    if (n.has(i)) n.delete(i); else n.add(i)
    setShown(n)
  }
  return (
    <article className="card">
      <h2>{c.title}</h2>
      <p>{rich(c.rule)}</p>
      <ul className="examples">
        {c.examples.map((e, i) => (
          <li key={i}>
            <div className="it">
              <ItText text={e.it} />
            </div>
            <div className="en">
              {shown.has(i)
                ? <>{e.en} <button className="linkbtn small" onClick={() => toggle(i)}>hide</button></>
                : <button className="linkbtn small" onClick={() => toggle(i)}>Translate</button>}
            </div>
          </li>
        ))}
      </ul>
      {c.table && (
        <div className="tablewrap">
          <table>
            <thead><tr>{c.table.headers.map((h) => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {c.table.rows.map((r, i) => (
                <tr key={i}>{r.map((cell, j) => <td key={j}>{rich(cell)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {c.compare && <p className="compare"><b>English vs Italian:</b> {rich(c.compare)}</p>}
    </article>
  )
}
