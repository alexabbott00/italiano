import type { Progress } from './db'
import type { Unit } from './types'

const STEP = 104
const OFFSETS = [0, 54, 74, 54, 0, -54, -74, -54]

type Props = {
  unit: Unit
  p: Progress
  nextLessonId?: string
  openRule: () => void
  openRecap: () => void
  openLesson: (lessonId: string) => void
}

export function Roadmap({ unit, p, nextLessonId, openRule, openRecap, openLesson }: Props) {
  const nodes = [
    { id: 'rule', label: 'Rule', short: 'i', done: !!p.concepts[unit.concept.id], go: openRule },
    ...unit.lessons.map((l, i) => ({
      id: l.id, label: l.title, short: String(i + 1), done: !!p.lessons[l.id], go: () => openLesson(l.id),
    })),
  ]
  const W = 300, cx = W / 2
  const pos = nodes.map((_, i) => ({ x: cx + OFFSETS[i % OFFSETS.length], y: 40 + i * STEP }))
  const path = pos.map((q, i) => {
    if (!i) return `M${q.x} ${q.y}`
    const a = pos[i - 1]
    const my = (a.y + q.y) / 2
    return `C${a.x} ${my} ${q.x} ${my} ${q.x} ${q.y}`
  }).join(' ')
  const H = 40 + (nodes.length - 1) * STEP + 150

  return (
    <section className="unit">
      <div className="unitbanner">
        <div><small>Unit {unit.order}</small><h2>{unit.title}</h2></div>
        <div className="bannerbtns">
          <button className="linkbtn" onClick={openRule}>Rule</button>
          <button className="linkbtn" onClick={openRecap}>Recap</button>
        </div>
      </div>
      <div className="road" style={{ width: W, height: H }}>
        <svg width={W} height={H} className="roadline" aria-hidden="true">
          <path d={path} fill="none" stroke="var(--line)" strokeWidth="8" strokeLinecap="round" strokeDasharray="2 16" />
        </svg>
        {nodes.map((n, i) => (
          <div key={n.id} className="nodewrap" style={{ left: pos[i].x, top: pos[i].y }}>
            <button
              className={`node${n.done ? ' done' : ''}${n.id === nextLessonId ? ' next' : ''}${n.id === 'rule' ? ' rule' : ''}`}
              onClick={n.go} aria-label={`${n.label}${n.done ? ' (done)' : ''}`}
            >
              {n.done ? '✓' : n.short}
            </button>
            <span className="nodelabel">{n.label}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
