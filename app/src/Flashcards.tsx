import { useEffect, useMemo, useState } from 'react'
import { schedule, nextLabel, newCard, type CardState, type Progress, type Rating } from './db'
import { learnedWords } from './introduced'
import type { VocabItem } from './types'
import { useSaved } from './nav'

type Card = { v: VocabItem; dir: 'it' | 'en' }
type Dir = 'it' | 'en' | 'mix'
const NEW_PER_SESSION = 10
const FOREVER = Number.MAX_SAFE_INTEGER
const DAY_MS = 86_400_000
const SUSPEND_OPTIONS: { label: string; ms: number }[] = [
  { label: "1 day", ms: DAY_MS },
  { label: "1 week", ms: 7 * DAY_MS },
  { label: "1 month", ms: 30 * DAY_MS },
  { label: "3 months", ms: 90 * DAY_MS },
  { label: "Until I restore it", ms: FOREVER },
]
const active = (p: Progress, word: string) => (p.cards[word]?.suspendedUntil ?? 0) <= Date.now()
const RATINGS: { r: Rating; label: string }[] = [
  { r: 'again', label: 'Again' }, { r: 'hard', label: 'Hard' }, { r: 'good', label: 'Good' }, { r: 'easy', label: 'Easy' },
]

export { learnedWords }

/** New / learning / due counts, Anki style. */
export function flashcardCounts(p: Progress) {
  const now = Date.now()
  const words = learnedWords(p)
  let fresh = 0, learning = 0, due = 0
  for (const v of words) {
    if (!active(p, v.it)) continue
    const c = p.cards[v.it]
    if (!c) fresh++
    else if (c.due <= now) (c.mode === 'review' ? due++ : learning++)
  }
  const newToday = Math.min(fresh, NEW_PER_SESSION)
  return { words: words.length, fresh, newToday, learning, due, total: due + learning + newToday }
}

export function Flashcards({ path, go, leave, p, update }: {
  path: string
  go: (to: string) => void
  leave: (to: string) => void
  p: Progress
  update: (p: Progress) => void
}) {
  const words = useMemo(() => learnedWords(p), [p.lessons]) // eslint-disable-line react-hooks/exhaustive-deps
  const counts = flashcardCounts(p)
  const [dir, setDir] = useState<Dir>('mix')
  // "cards" is the menu; "cards/study", "cards/cram" and "cards/removed" are the pages under it.
  const [session, setSession] = useSaved(path, () => ({ queue: null as Card[] | null, graded: true, i: 0 }))
  const { queue, graded, i } = session
  const studying = path === 'cards/study' || path === 'cards/cram'
  const [flipped, setFlipped] = useState(false)
  const [menu, setMenu] = useState(false)
  const front = () => (dir === 'mix' ? (Math.random() < 0.5 ? 'it' : 'en') : dir)
  const makeStudy = () => {
    const now = Date.now()
    const due = words.filter((v) => active(p, v.it) && p.cards[v.it] && p.cards[v.it].due <= now)
      .sort((a, b) => p.cards[a.it].due - p.cards[b.it].due)
    const fresh = words.filter((v) => active(p, v.it) && !p.cards[v.it]).sort(() => Math.random() - 0.5).slice(0, NEW_PER_SESSION)
    return [...due, ...fresh].map((v) => ({ v, dir: front() }))
  }
  const makeCram = () =>
    words.filter((v) => active(p, v.it)).sort(() => Math.random() - 0.5).map((v) => ({ v, dir: front() }))
  // Build the cards first and save them under the new page's name, which that page then reads.
  const start = (to: 'cards/study' | 'cards/cram') => {
    const next = { queue: to === 'cards/study' ? makeStudy() : makeCram(), graded: to === 'cards/study', i: 0 }
    go(to)
    try { sessionStorage.setItem(`italiano-page:${to}`, JSON.stringify(next)) } catch { /* storage unavailable */ }
  }

  const cur = queue?.[i]
  const state: CardState | undefined = cur ? p.cards[cur.v.it] : undefined

  const suspend = (ms: number) => {
    if (!cur || !queue) return
    const until = ms === FOREVER ? FOREVER : Date.now() + ms
    update({ ...p, cards: { ...p.cards, [cur.v.it]: { ...(state ?? newCard()), suspendedUntil: until } } })
    setSession({ ...session, queue: queue.filter((c, idx) => idx < i || c.v.it !== cur.v.it) })
    setMenu(false); setFlipped(false)
  }

  const rate = (r: Rating) => {
    if (!cur || !queue) return
    let next = queue
    if (graded) {
      const ns = schedule(state, r)
      update({ ...p, cards: { ...p.cards, [cur.v.it]: ns } })
      // learning / relearning cards come back later in this session
      if (ns.mode !== 'review') {
        const gap = r === 'again' ? 3 : r === 'hard' ? 5 : 8
        const at = Math.min(queue.length, i + 1 + gap)
        next = [...queue.slice(0, at), { v: cur.v, dir: cur.dir }, ...queue.slice(at)]
      }
    } else if (r === 'again') {
      next = [...queue, cur]
    }
    setSession({ ...session, queue: next, i: i + 1 }); setFlipped(false)
  }

  useEffect(() => {
    if (!queue || !cur) return
    const h = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey) return
      if (!flipped && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setFlipped(true); return }
      if (!flipped) return
      const map: Record<string, Rating> = { '1': 'again', '2': 'hard', '3': 'good', '4': 'easy' }
      if (map[e.key]) rate(map[e.key])
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); rate('good') }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  const removed = words.filter((v) => !active(p, v.it))
  const restore = (word: string) => {
    const c = p.cards[word]
    const cards = { ...p.cards }
    if (c.reps === 0) delete cards[word]
    else cards[word] = { ...c, suspendedUntil: undefined }
    update({ ...p, cards })
  }

  if (path === 'cards/removed') {
    return (
      <div className="screen">
        <button className="linkbtn back" onClick={() => leave('cards')}>← Flashcards</button>
        <h1>Removed words</h1>
        {!removed.length && <p className="muted">Nothing removed.</p>}
        <div className="list">
          {removed.map((v) => {
            const until = p.cards[v.it].suspendedUntil!
            const when = until === FOREVER ? 'Removed until you restore it' : 'Hidden until ' + new Date(until).toLocaleDateString()
            return (
              <div key={v.it} className="row static">
                <span><b>{v.it}</b> <span className="muted">{v.en}</span><small>{when}</small></span>
                <button className="linkbtn" onClick={() => restore(v.it)}>Restore</button>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  if (!studying || !queue) {
    return (
      <div className="screen">
        <button className="linkbtn back" onClick={() => leave('')}>← Back</button>
        <h1>Flashcards</h1>
        <p className="muted">
          Only words you have met in a rule card or a completed lesson. How often a word returns depends on how well you rate it.
        </p>
        <div className="stats">
          <div><b>{counts.newToday}</b><span>New{counts.fresh > counts.newToday ? ` (${counts.fresh} waiting)` : ''}</span></div>
          <div><b>{counts.learning}</b><span>Learning</span></div>
          <div><b>{counts.due}</b><span>To review</span></div>
        </div>
        <div className="tabs">
          {(['mix', 'it', 'en'] as Dir[]).map((d) => (
            <button key={d} className={dir === d ? 'on' : ''} onClick={() => setDir(d)}>
              {d === 'mix' ? 'Mixed' : d === 'it' ? 'Italian → English' : 'English → Italian'}
            </button>
          ))}
        </div>
        <button className="primary" disabled={!counts.total} onClick={() => start('cards/study')}>Study now ({counts.total})</button>
        <button className="primary alt" disabled={!words.length} onClick={() => start('cards/cram')}>Practise all without scheduling ({words.length})</button>
        {removed.length > 0 && <button className="linkbtn" onClick={() => go('cards/removed')}>Removed words ({removed.length})</button>}
        {!words.length && <p className="muted">Finish a lesson to unlock your first words.</p>}
      </div>
    )
  }

  if (!cur) {
    return (
      <div className="screen center">
        <h1>Session finished</h1>
        <p className="muted">Cards you struggled with will come back sooner.</p>
        <button className="primary" onClick={() => leave('cards')}>Done</button>
      </div>
    )
  }

  const { v } = cur
  const frontText = cur.dir === 'it' ? v.it : v.en
  const meta = [v.gender === 'm' ? 'masculine' : v.gender === 'f' ? 'feminine' : '', v.plural ? `plural: ${v.plural}` : ''].filter(Boolean).join(' · ')
  const kind = !state ? 'New' : state.mode === 'review' ? 'Review' : 'Learning'
  return (
    <div className="screen">
      <header className="lhead">
        <button className="icon" aria-label="Stop" onClick={() => leave('cards')}>✕</button>
        <div className="bar"><div style={{ width: `${Math.round((i / queue.length) * 100)}%` }} /></div>
        <span className="muted small">{kind}</span>
      </header>
      <button className="flashcard" onClick={() => setFlipped(true)} disabled={flipped}>
        <span className="fc-front">{frontText}</span>
        {flipped ? (
          <span className="fc-back">
            <b>{cur.dir === 'it' ? v.en : v.it}</b>
            {meta && <small>{meta}</small>}
          </span>
        ) : <span className="muted">Tap to reveal</span>}
      </button>
      <div className="removebar">
        <button className="linkbtn small" onClick={() => setMenu(!menu)}>Remove this word…</button>
        {menu && (
          <div className="menu">
            <span className="muted small">Hide it for:</span>
            {SUSPEND_OPTIONS.map((o) => (
              <button key={o.label} className="rate" onClick={() => suspend(o.ms)}>{o.label}</button>
            ))}
          </div>
        )}
      </div>
      {flipped ? (
        <div className="ratings">
          {RATINGS.map(({ r, label }) => (
            <button key={r} className={`rate ${r}`} onClick={() => rate(r)}>
              <span>{label}</span>
              {graded && <small>{nextLabel(state, r)}</small>}
            </button>
          ))}
        </div>
      ) : <p className="muted center-text">Space or Enter shows the answer</p>}
      {flipped && <p className="muted center-text">Keys: 1 Again · 2 Hard · 3 Good (or Enter) · 4 Easy</p>}
    </div>
  )
}
