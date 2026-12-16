

export type CardState = { ease: number; interval: number; due: number; step: number; reps: number; lapses: number; mode: "learn" | "review" | "relearn"; suspendedUntil?: number }
export type Srs = { box: number; due: number }
export type Progress = {
  lessons: Record<string, { done: number }> // lessonId -> completions
  concepts: Record<string, true> // concepts met
  vocab: Record<string, true> // vocab (it) met
  srs: Record<string, Srs> // exercise "lesson#index" -> schedule
  cards: Record<string, CardState> // flashcards keyed by Italian word
}
export const emptyProgress = (): Progress => ({ lessons: {}, concepts: {}, vocab: {}, srs: {}, cards: {} })


const KEY = "italiano-progress"
export async function loadProgress(): Promise<Progress> {
  try {
    const p = { ...emptyProgress(), ...JSON.parse(localStorage.getItem(KEY) ?? "{}") } as Progress
    p.cards = Object.fromEntries(Object.entries(p.cards ?? {}).filter(([, c]) => (c as { mode?: string }).mode))
    return p
  } catch {
    return emptyProgress()
  }
}
export async function saveProgress(p: Progress) {
  try { localStorage.setItem(KEY, JSON.stringify(p)) } catch { /* storage unavailable */ }
}

const DAY = 86_400_000
const INTERVALS = [0, 1, 3, 7, 16, 35]
export function grade(p: Progress, key: string, correct: boolean): Progress {
  const cur = p.srs[key] ?? { box: 0, due: 0 }
  const box = correct ? Math.min(cur.box + 1, INTERVALS.length - 1) : 0
  return { ...p, srs: { ...p.srs, [key]: { box, due: Date.now() + INTERVALS[box] * DAY } } }
}
export const dueKeys = (p: Progress) =>
  Object.entries(p.srs)
    .filter(([, s]) => s.due <= Date.now())
    .map(([k]) => k)

export function exportProgress(p: Progress) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(p)], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'italiano-progress.json'
  a.click()
  URL.revokeObjectURL(url)
}
export async function importProgress(file: File): Promise<Progress> {
  const p = { ...emptyProgress(), ...JSON.parse(await file.text()) } as Progress
  await saveProgress(p)
  return p
}

// ---- Anki-style flashcard scheduling ----
export type Rating = 'again' | 'hard' | 'good' | 'easy'
const MIN = 60_000
const LEARN_STEPS = [1, 10] // minutes
const RELEARN_STEP = 10 // minutes
export const newCard = (): CardState => ({ ease: 2.5, interval: 0, due: 0, step: 0, reps: 0, lapses: 0, mode: 'learn' })

export function schedule(prev: CardState | undefined, r: Rating, now = Date.now()): CardState {
  const c = { ...(prev ?? newCard()) }
  c.reps++
  const days = (d: number) => now + d * DAY
  const mins = (m: number) => now + m * MIN
  if (c.mode === 'learn') {
    if (r === 'again') { c.step = 0; c.due = mins(LEARN_STEPS[0]) }
    else if (r === 'hard') { c.due = mins(c.step === 0 ? (LEARN_STEPS[0] + LEARN_STEPS[1]) / 2 : LEARN_STEPS[c.step]) }
    else if (r === 'good') {
      c.step++
      if (c.step >= LEARN_STEPS.length) { c.mode = 'review'; c.interval = 1; c.due = days(1) }
      else c.due = mins(LEARN_STEPS[c.step])
    } else { c.mode = 'review'; c.interval = 4; c.due = days(4) }
  } else if (c.mode === 'relearn') {
    if (r === 'again' || r === 'hard') c.due = mins(RELEARN_STEP)
    else { c.mode = 'review'; c.interval = Math.max(1, c.interval) + (r === 'easy' ? 1 : 0); c.due = days(c.interval) }
  } else if (r === 'again') {
    c.lapses++; c.ease = Math.max(1.3, c.ease - 0.2); c.mode = 'relearn'
    c.interval = Math.max(1, Math.round(c.interval * 0.5)); c.step = 0; c.due = mins(RELEARN_STEP)
  } else if (r === 'hard') {
    c.ease = Math.max(1.3, c.ease - 0.15)
    c.interval = Math.max(c.interval + 1, Math.round(c.interval * 1.2)); c.due = days(c.interval)
  } else if (r === 'good') {
    c.interval = Math.max(c.interval + 1, Math.round(c.interval * c.ease)); c.due = days(c.interval)
  } else {
    c.ease += 0.15
    c.interval = Math.max(c.interval + 1, Math.round(c.interval * c.ease * 1.3)); c.due = days(c.interval)
  }
  return c
}
export function nextLabel(prev: CardState | undefined, r: Rating): string {
  const ms = schedule(prev, r).due - Date.now()
  if (ms < 60 * MIN) return `${Math.max(1, Math.round(ms / MIN))}m`
  if (ms < DAY) return `${Math.round(ms / 3_600_000)}h`
  const d = Math.round(ms / DAY)
  return d < 30 ? `${d}d` : d < 365 ? `${Math.round(d / 30)}mo` : `${(d / 365).toFixed(1)}y`
}
