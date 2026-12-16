import { units } from './units'
import type { Exercise, Unit, VocabItem } from './types'
import type { Progress } from './db'

/** Only the Italian text of an exercise (never English explanations), lowercased. */
function italianOf(ex: Exercise): string[] {
  if (ex.type === 'mc') return [ex.question, ...ex.options]
  if (ex.type === 'translate') return [...ex.answers.filter(() => ex.dir === 'en-it'), ...(ex.bank ?? []), ...(ex.dir === 'it-en' ? [ex.source] : [])]
  return ex.pairs.map((p) => p.it)
}
const norm = (s: string) => s.toLowerCase().replace(/\*/g, '').replace(/[’‘`]/g, "'")
const tokens = (s: string) => norm(s).match(/[\p{L}]+'?/gu) ?? []

function corpus(p: Progress, u: Unit): { toks: Set<string>; text: string } | null {
  const done = u.lessons.filter((l) => p.lessons[l.id])
  if (!done.length) return null
  const parts = [
    ...u.concept.examples.map((e) => e.it),
    ...(u.concept.table?.rows.flat() ?? []),
    ...done.flatMap((l) => l.exercises.flatMap(italianOf)),
  ]
  const text = ' ' + parts.map(norm).join(' | ') + ' '
  return { toks: new Set(parts.flatMap(tokens)), text }
}

function seen(v: VocabItem, c: { toks: Set<string>; text: string }): boolean {
  const forms = [v.it, ...(v.plural ? [v.plural] : [])].map(norm)
  return forms.some((f) => (f.includes(' ') ? c.text.includes(f) : c.toks.has(f)))
}

/** Words that have actually appeared in a unit's rule card or a lesson you have completed. */
export function learnedWords(p: Progress): VocabItem[] {
  const out: VocabItem[] = []
  const have = new Set<string>()
  for (const u of units) {
    const c = corpus(p, u)
    if (!c) continue
    for (const v of u.vocab) if (!have.has(v.it) && seen(v, c)) { have.add(v.it); out.push(v) }
  }
  return out
}
