import { useEffect, useMemo, useState } from "react"
import type { Exercise, Concept } from './types'
import { checkText } from './check'
import { rich, plain } from './rich'
import { ConceptCard } from './ConceptCard'
import { ItText, EnText, Translate } from "./ItText"
import { units, allExercises, type Located } from './units'
import { useSaved, usePopup } from './nav'

type Feedback = { ok: boolean; title: string; lines: string[]; answer?: string; answerIt?: boolean; italian?: string; translation?: string }
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5)

// Word bank for exercises that don't ship one: the answer's words plus a few distractors.
let pools: { it: string[]; en: string[] } | null = null
function makePools() {
  const it = new Set<string>(), en = new Set<string>()
  for (const u of units) for (const l of u.lessons) for (const e of l.exercises) {
    if (e.type !== 'translate') continue
    for (const a of e.answers) {
      if (e.dir === 'en-it') a.replace(/'\s*/g, "' ").split(' ').forEach((w) => it.add(w))
      else a.split(' ').forEach((w) => en.add(w))
    }
  }
  return { it: [...it], en: [...en] }
}
function makeBank(answer: string, toIt: boolean): string[] {
  pools ??= makePools()
  const words = (toIt ? answer.replace(/'\s*/g, "' ") : answer).split(' ')
  const have = new Set(words.map((w) => w.toLowerCase()))
  const extra = shuffle((toIt ? pools.it : pools.en).filter((w) => !have.has(w.toLowerCase()))).slice(0, 3)
  return [...words, ...extra]
}

function textFeedback(
  v: ReturnType<typeof checkText>,
  ex: { explanation?: string },
): Feedback {
  if (v.status === 'correct') return { ok: true, title: 'Correct', lines: [] }
  if (v.status === 'accent' || v.status === 'typo')
    return { ok: true, title: 'Correct', lines: [v.note!] }
  // The exercise's own explanation was written for its main teaching point, which may have
  // nothing to do with this slip. When we can name the exact difference, show only that.
  const lines = (v.kind === 'diff' ? [v.why] : [v.why, ex.explanation]).filter(Boolean) as string[]
  return { ok: false, title: 'Not quite', lines, answer: v.canonical }
}

type Props = { ex: Exercise; onDone: (f: Feedback) => void; locked: boolean }

function ExMC({ ex, onDone, locked }: Props & { ex: Extract<Exercise, { type: 'mc' }> }) {
  const [sel, setSel] = useState<number | null>(null)
  const opts = useMemo(() => shuffle(ex.options.map((o, i) => ({ o, i }))), [ex])
  return (
    <>
      <h2 className="prompt">{ex.prompt}</h2>
      <p className="question"><ItText text={ex.question} reveal={!!ex.showHint} /></p>
      <div className="options">
        {opts.map(({ o, i }) => (
          <button key={i} className={sel === i ? 'opt sel' : 'opt'} disabled={locked} onClick={() => setSel(i)}>
            {o}
          </button>
        ))}
      </div>
      {!locked && (
        <button className="primary" disabled={sel === null} onClick={() => {
          const ok = sel === ex.answer
          const lines = ok ? [] : ([ex.whyWrong?.[ex.options[sel!]], ex.explanation].filter(Boolean) as string[])
          onDone({ ok, title: ok ? 'Correct' : 'Not quite', lines, answer: ok ? undefined : ex.options[ex.answer] })
        }}>Check</button>
      )}
    </>
  )
}

function ExTranslate({ ex, onDone, locked }: Props & { ex: Extract<Exercise, { type: 'translate' }> }) {
  const [text, setText] = useState('')
  const [picked, setPicked] = useState<number[]>([])
  const [useBank, setUseBank] = useState(false) // typing is the default; the word bank is opt-in
  const toIt = ex.dir === 'en-it'
  const bank = useMemo(() => shuffle(ex.bank ?? makeBank(ex.answers[0], toIt)), [ex, toIt])
  const value = useBank ? picked.map((i) => bank[i]).join(' ') : text
  return (
    <>
      <h2 className="prompt">{toIt ? 'Translate to Italian' : 'Translate to English'}</h2>
      <p className="question">
        {toIt ? <EnText text={ex.source} prefer={ex.answers.flatMap((a) => a.toLowerCase().match(/[\p{L}]+'?/gu) ?? [])} /> : <ItText text={ex.source} />}
      </p>
      {useBank ? (
        <>
          <div className="answerline">
            {picked.map((i, k) => (
              <button key={k} className="chip" disabled={locked} onClick={() => setPicked(picked.filter((_, j) => j !== k))}>{bank[i]}</button>
            ))}
          </div>
          <div className="bank">
            {bank.map((w, i) => (
              <button key={i} className="chip" disabled={locked || picked.includes(i)} onClick={() => setPicked([...picked, i])}>{w}</button>
            ))}
          </div>
        </>
      ) : (
        <textarea
          value={text} disabled={locked} rows={2} autoCapitalize="off" autoCorrect="off" spellCheck={false} autoFocus
          placeholder={toIt ? 'Type in Italian' : 'Type in English'}
          onChange={(e) => setText(e.target.value)}
        />
      )}
      {!locked && (
        <button className="linkbtn small" onClick={() => setUseBank(!useBank)}>{useBank ? 'Type instead' : 'Use word bank'}</button>
      )}
      {!locked && (
        <button className="primary" disabled={!value.trim()} onClick={() => { const f = textFeedback(checkText(value, ex.answers, ex.mistakes), ex); f.answerIt = toIt; onDone(f) }}>Check</button>
      )}
    </>
  )
}

function ExMatch({ ex, onDone, locked }: Props & { ex: Extract<Exercise, { type: 'match' }> }) {
  const left = useMemo(() => shuffle(ex.pairs.map((p) => p.it)), [ex])
  const right = useMemo(() => shuffle(ex.pairs.map((p) => p.en)), [ex])
  const [a, setA] = useState<string | null>(null)
  const [b, setB] = useState<string | null>(null)
  const [done, setDone] = useState<string[]>([])
  const [misses, setMisses] = useState<string[]>([])
  const [bad, setBad] = useState<[string, string] | null>(null)

  function attempt(l: string, r: string) {
    const pair = ex.pairs.find((p) => p.it === l)!
    if (pair.en === r) {
      const nd = [...done, l]
      setDone(nd); setA(null); setB(null); setBad(null)
      if (nd.length === ex.pairs.length)
        onDone(misses.length
          ? { ok: false, title: 'Matched, with slips', lines: [`Mixed up: ${misses.join(', ')}`, ex.explanation].filter(Boolean) as string[] }
          : { ok: true, title: 'Correct', lines: [] })
    } else {
      setBad([l, r]); setMisses((m) => (m.includes(l) ? m : [...m, l]))
      setTimeout(() => { setA(null); setB(null); setBad(null) }, 500)
    }
  }
  const pickL = (l: string) => { setA(l); if (b) attempt(l, b) }
  const pickR = (r: string) => { setB(r); if (a) attempt(a, r) }
  const cls = (side: 'l' | 'r', v: string) => {
    const matched = side === 'l' ? done.includes(v) : done.some((d) => ex.pairs.find((p) => p.it === d)!.en === v)
    if (matched) return 'opt matched'
    if (bad && (bad[0] === v || bad[1] === v)) return 'opt bad'
    return (side === 'l' ? a : b) === v ? 'opt sel' : 'opt'
  }
  return (
    <>
      <h2 className="prompt">{ex.prompt}</h2>
      <div className="matchgrid">
        <div>{left.map((l) => <button key={l} className={cls('l', l)} disabled={locked || done.includes(l)} onClick={() => pickL(l)}>{l}</button>)}</div>
        <div>{right.map((r) => <button key={r} className={cls('r', r)} disabled={locked || cls('r', r) === 'opt matched'} onClick={() => pickR(r)}>{r}</button>)}</div>
      </div>
    </>
  )
}

export function Lesson(props: {
  path: string
  title: string
  items: Located[]
  concepts: Record<string, Concept>
  onGrade: (key: string, firstTryCorrect: boolean) => void
  onFinish: () => void
  onExit: () => void
}) {
  // Saved per page, so a refresh carries on from the same question.
  const [run, setRun] = useSaved(props.path, () => ({
    keys: props.items.map((x) => x.key),
    i: 0,
    fb: null as Feedback | null,
    graded: [] as string[],
    requeues: {} as Record<string, number>,
  }))
  const byKey = useMemo(() => new Map(allExercises().map((x) => [x.key, x])), [])
  const queue = run.keys.flatMap((k) => byKey.get(k) ?? [])
  const { i, fb, requeues } = run
  const [cardOpen, openCard, closeCard] = usePopup('card')
  const cur = queue[i]

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || e.repeat || e.shiftKey || cardOpen) return
      if ((e.target as HTMLElement).tagName === "BUTTON") return
      const btn = document.querySelector<HTMLButtonElement>(".fb .primary, .exbody .primary:not(:disabled), .screen.center .primary")
      if (btn) { e.preventDefault(); btn.click() }
    }
    window.addEventListener("keydown", h)
    return () => window.removeEventListener("keydown", h)
  })

  if (!cur) {
    return (
      <div className="screen center">
        <h1>Lesson complete</h1>
        <p className="muted">{props.title}</p>
        <button className="primary" onClick={props.onFinish}>Continue</button>
      </div>
    )
  }
  const ex = cur.ex
  const conceptId = ex.concept ?? cur.unit.concept.id
  const concept = props.concepts[conceptId]
  const progress = Math.min(100, Math.round((i / queue.length) * 100))

  function done(f: Feedback) {
    const first = !run.graded.includes(cur.key)
    const again = !f.ok && (requeues[cur.key] ?? 0) < 2
    setRun({
      ...run,
      fb: f,
      graded: first ? [...run.graded, cur.key] : run.graded,
      requeues: again ? { ...requeues, [cur.key]: (requeues[cur.key] ?? 0) + 1 } : requeues,
      keys: again ? [...run.keys, cur.key] : run.keys,
    })
    if (first) props.onGrade(cur.key, f.ok)
  }
  const next = () => setRun({ ...run, fb: null, i: i + 1 })
  const common = { onDone: done, locked: !!fb }

  return (
    <div className="screen lesson">
      <header className="lhead">
        <button className="icon" aria-label="Exit lesson" onClick={props.onExit}>✕</button>
        <div className="bar"><div style={{ width: `${progress}%` }} /></div>
        {concept && <button className="linkbtn" onClick={openCard}>Rule</button>}
      </header>
      <main key={`${i}`} className="exbody">
        {ex.type === 'mc' && <ExMC ex={ex} {...common} />}
        {ex.type === 'translate' && <ExTranslate ex={ex} {...common} />}
        {ex.type === 'match' && <ExMatch ex={ex} {...common} />}
      </main>
      {fb && (
        <footer className={fb.ok ? 'fb ok' : 'fb no'}>
          <strong>{fb.title}</strong>
          {fb.answer && <div className="ans">Answer: {fb.answerIt ? <ItText text={plain(fb.answer)} /> : plain(fb.answer)}</div>}
          {fb.italian && <div className="ans"><ItText text={fb.italian} /> {fb.translation && <Translate text={fb.translation} />}</div>}
          {fb.lines.map((l, k) => <p key={k}>{rich(l)}</p>)}
          <div className="fbrow">
            {!fb.ok && concept && <button className="linkbtn" onClick={openCard}>See the rule</button>}
            <button className="primary" onClick={next}>Continue</button>
          </div>
        </footer>
      )}
      {cardOpen && concept && (
        <div className="modal" onClick={closeCard}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <ConceptCard c={concept} />
            <button className="primary" onClick={closeCard}>Back to lesson</button>
          </div>
        </div>
      )}
    </div>
  )
}

