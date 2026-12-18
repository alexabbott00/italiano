import { useEffect, useMemo, useState } from 'react'
import { allExercises, units } from './units'
import { Lesson } from './Lesson'
import { ConceptCard } from "./ConceptCard"
import { Flashcards, flashcardCounts } from "./Flashcards"
import { learnedWords } from "./introduced"
import { Mascot } from "./Mascot"
import { Roadmap } from "./Roadmap"
import {
  dueKeys, emptyProgress, exportProgress, grade, importProgress, loadProgress, saveProgress,
  type Progress,
} from './db'
import type { Concept } from './types'

type View =
  | { k: 'home' }
  | { k: 'unit'; id: string }
  | { k: 'lesson'; unitId: string; lessonId: string }
  | { k: "review" }
  | { k: "general" }
  | { k: "recap"; unitId: string }
  | { k: "bank" }
  | { k: "cards" }
  | { k: 'settings' }

const conceptMap: Record<string, Concept> = Object.fromEntries(units.map((u) => [u.concept.id, u.concept]))

export default function App() {
  const [p, setP] = useState<Progress | null>(null)
  const [view, setView] = useState<View>({ k: 'home' })

  useEffect(() => { loadProgress().then(setP) }, [])

  // On the home screen, scroll the next lesson's node into view (after loading and after each lesson).
  const homeReady = view.k === 'home' && p !== null
  useEffect(() => {
    if (!homeReady) return
    const id = requestAnimationFrame(() =>
      document.querySelector('.node.next')?.scrollIntoView({ block: 'center' }))
    return () => cancelAnimationFrame(id)
  }, [homeReady])
  if (!p) return <div className="screen center">Loading…</div>

  const update = (np: Progress) => { setP(np); void saveProgress(np) }
  const exercises = allExercises()
  const due = dueKeys(p)
  const doneCount = Object.keys(p.lessons).length
  const nextLesson = units.flatMap((u) => u.lessons.map((l) => ({ u, l }))).find(({ l }) => !p.lessons[l.id])

  const Back = ({ to, label = 'Back' }: { to: View; label?: string }) => (
    <button className="linkbtn back" onClick={() => setView(to)}>← {label}</button>
  )

  if (view.k === 'lesson') {
    const u = units.find((x) => x.id === view.unitId)!
    const l = u.lessons.find((x) => x.id === view.lessonId)!
    const items = l.exercises.map((ex, i) => ({ key: `${l.id}#${i}`, ex, unit: u, lessonId: l.id }))
    let latest = p
    return (
      <Lesson
        title={`${u.title}: ${l.title}`} items={items} concepts={conceptMap}
        onGrade={(key, ok) => { latest = grade(latest, key, ok); update(latest) }}
        onFinish={() => {
          update({
            ...latest,
            concepts: { ...latest.concepts, [u.concept.id]: true },
            lessons: { ...latest.lessons, [l.id]: { done: (latest.lessons[l.id]?.done ?? 0) + 1 } },
          })
          setView({ k: 'unit', id: u.id })
        }}
        onExit={() => setView({ k: 'unit', id: u.id })}
      />
    )
  }

  if (view.k === "general") {
    const items = exercises
      .filter((e) => p.lessons[e.lessonId])
      .sort(() => Math.random() - 0.5)
      .slice(0, 20)
    let latest = p
    return (
      <Lesson
        title="General review" items={items} concepts={conceptMap}
        onGrade={(key, ok) => { latest = grade(latest, key, ok); update(latest) }}
        onFinish={() => setView({ k: "home" })} onExit={() => setView({ k: "home" })}
      />
    )
  }

  if (view.k === "recap") {
    const u = units.find((x) => x.id === view.unitId)!
    const items = u.lessons
      .flatMap((l) => l.exercises.map((ex, i) => ({ key: `${l.id}#${i}`, ex, unit: u, lessonId: l.id })))
      .sort(() => Math.random() - 0.5)
      .slice(0, 15)
    let latest = p
    return (
      <Lesson
        title={`Recap: ${u.title}`} items={items} concepts={conceptMap}
        onGrade={(key, ok) => { latest = grade(latest, key, ok); update(latest) }}
        onFinish={() => setView({ k: "home" })} onExit={() => setView({ k: "home" })}
      />
    )
  }

  if (view.k === 'review') {
    const set = new Set(due)
    const items = exercises.filter((e) => set.has(e.key)).sort(() => Math.random() - 0.5).slice(0, 15)
    let latest = p
    return (
      <Lesson
        title="Review" items={items} concepts={conceptMap}
        onGrade={(key, ok) => { latest = grade(latest, key, ok); update(latest) }}
        onFinish={() => setView({ k: 'home' })} onExit={() => setView({ k: 'home' })}
      />
    )
  }

  if (view.k === 'unit') {
    const u = units.find((x) => x.id === view.id)!
    return (
      <div className="screen">
        <Back to={{ k: 'home' }} />
        <h1>{u.title}</h1>
        <ConceptCard c={u.concept} />
        <h3>Lessons</h3>
        <div className="list">
          {u.lessons.map((l, i) => (
            <button key={l.id} className="row" onClick={() => setView({ k: 'lesson', unitId: u.id, lessonId: l.id })}>
              <span>{i + 1}. {l.title}</span>
              <span className="muted">{p.lessons[l.id] ? 'Done' : `${l.exercises.length} exercises`}</span>
            </button>
          ))}
        </div>
      </div>
    )
  }

  if (view.k === "cards") return <Flashcards p={p} update={update} back={() => setView({ k: "home" })} />

  if (view.k === 'bank') return <Bank p={p} back={() => setView({ k: 'home' })} />

  if (view.k === 'settings') {
    return (
      <div className="screen">
        <Back to={{ k: 'home' }} />
        <h1>Settings</h1>
        <p className="muted">Progress is saved on this device only. Export a copy to back it up or move it.</p>
        <button className="primary" onClick={() => exportProgress(p)}>Export progress</button>
        <label className="primary alt">
          Import progress
          <input type="file" accept="application/json" hidden onChange={async (e) => {
            const f = e.target.files?.[0]
            if (f) setP(await importProgress(f))
          }} />
        </label>
        <button className="danger" onClick={() => { if (confirm('Erase all progress on this device?')) update(emptyProgress()) }}>Erase progress</button>
      </div>
    )
  }

  return (
    <div className="screen">
      <header className="homehead">
        <Mascot size={110} />
        <h1>Italiano</h1>
      </header>
      <div className="list">
        <button className="row" disabled={!doneCount} onClick={() => setView({ k: "general" })}>
          <span>General review<small>Mixed practice from everything you have completed</small></span><span className="muted">{doneCount} lessons</span>
        </button>
        <button className="row" disabled={!due.length} onClick={() => setView({ k: 'review' })}>
          <span>Due for review</span><span className="muted">{due.length} due</span>
        </button>
        <button className="row" disabled={!learnedWords(p).length} onClick={() => setView({ k: "cards" })}>
          <span>Flashcards</span><span className="muted">{flashcardCounts(p).total} to study</span>
        </button>
        <button className="row" onClick={() => setView({ k: 'bank' })}><span>Knowledge bank</span><span className="muted">Concepts and vocabulary</span></button>
      </div>
      {units.map((u) => (
        <Roadmap key={u.id} unit={u} p={p} nextLessonId={nextLesson?.l.id}
          openRule={() => setView({ k: "unit", id: u.id })}
          openRecap={() => setView({ k: "recap", unitId: u.id })}
          openLesson={(lessonId) => setView({ k: "lesson", unitId: u.id, lessonId })} />
      ))}
      <button className="linkbtn" onClick={() => setView({ k: 'settings' })}>Settings</button>
    </div>
  )
}

function Bank({ p, back }: { p: Progress; back: () => void }) {
  const [tab, setTab] = useState<'c' | 'v'>('c')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<Concept | null>(null)
  const met = units.filter((u) => p.concepts[u.concept.id])
  const vocab = useMemo(
    () => learnedWords(p)
      .filter((v) => (v.it + v.en).toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => a.it.localeCompare(b.it)),
    [p, q],
  )
  if (open) return (
    <div className="screen"><button className="linkbtn back" onClick={() => setOpen(null)}>← Bank</button><ConceptCard c={open} /></div>
  )
  return (
    <div className="screen">
      <button className="linkbtn back" onClick={back}>← Back</button>
      <h1>Knowledge bank</h1>
      <div className="tabs">
        <button className={tab === 'c' ? 'on' : ''} onClick={() => setTab('c')}>Concepts</button>
        <button className={tab === 'v' ? 'on' : ''} onClick={() => setTab('v')}>Vocabulary</button>
      </div>
      <input className="search" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
      {tab === 'c' ? (
        <div className="list">
          {!met.length && <p className="muted">Concepts appear here once you start a lesson in their unit.</p>}
          {met.filter((u) => (u.concept.title + u.concept.rule).toLowerCase().includes(q.toLowerCase())).map((u) => (
            <button key={u.id} className="row" onClick={() => setOpen(u.concept)}><span>{u.concept.title}</span><span className="muted">Unit {u.order}</span></button>
          ))}
        </div>
      ) : (
        <div className="list">
          {!vocab.length && <p className="muted">Words appear here as you meet them in lessons.</p>}
          {vocab.map((v) => (
            <div key={v.it} className="row static">
              <span><b>{v.it}</b> <span className="muted">{v.gender ? `(${v.gender})` : ''}</span><small>{v.en}{v.plural ? ` · pl. ${v.plural}` : ''}</small></span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

