// Shared helpers for the unit authoring scripts (author-units-13-16.mjs etc.).
// Each script defines units with these helpers, then calls writeUnits().
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'

let n = 0
export const mc = (question, correct, wrongs, explanation, showHint = false) => {
  const opts = wrongs.map((w) => w[0])
  const idx = n++ % 4
  opts.splice(idx, 0, correct)
  const e = {
    type: 'mc',
    prompt: 'Choose the correct form',
    question,
    options: opts,
    answer: idx,
    whyWrong: Object.fromEntries(wrongs.map(([o, why]) => [o, why])),
  }
  if (showHint) e.showHint = true
  if (explanation) e.explanation = explanation
  return e
}
// Words as the validator and the app split them: an apostrophe ends a word ("l'ho" -> "l'", "ho").
const words = (s) => s.replace(/[.,!?;:]/g, '').replace(/'\s*/g, "' ").split(/\s+/).filter(Boolean)
const bankFor = (answers, extra) => {
  const set = []
  const has = (w) => set.some((x) => x.toLowerCase() === w.toLowerCase())
  const need = new Map() // highest number of times each word is used in any single answer
  for (const a of answers) {
    const c = new Map()
    for (const w of words(a)) c.set(w.toLowerCase(), (c.get(w.toLowerCase()) ?? 0) + 1)
    for (const [w, n] of c) need.set(w, Math.max(need.get(w) ?? 0, n))
  }
  for (const [w, n] of need) for (let i = 0; i < n; i++) set.push(w)
  for (const x of extra) if (!has(x)) set.push(x.toLowerCase())
  return set.map((w, i) => [w, (i * 7 + 3) % set.length]).sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0])).map((x) => x[0])
}
export const tb = (source, answers, extra, mistakes, dir = 'en-it', explanation) => {
  answers = [].concat(answers)
  const e = { type: 'translate', dir, mode: 'bank', source, answers, bank: bankFor(answers, extra) }
  if (mistakes?.length) e.mistakes = mistakes.map(([wrong, why]) => ({ wrong, why }))
  if (explanation) e.explanation = explanation
  return e
}
export const tt = (source, answers, mistakes, dir = 'en-it', explanation) => {
  const e = { type: 'translate', dir, mode: 'type', source, answers: [].concat(answers) }
  if (mistakes?.length) e.mistakes = mistakes.map(([wrong, why]) => ({ wrong, why }))
  if (explanation) e.explanation = explanation
  return e
}
export const match = (...pairs) => ({ type: 'match', prompt: 'Match the pairs', pairs: pairs.map(([it, en]) => ({ it, en })) })

const tokenize = (s) => s.toLowerCase().replace(/\*/g, '').match(/[\p{L}]+'?/gu) ?? []

/**
 * Write each unit to src/content/units/<file>. The unit glossary is built automatically:
 * every Italian word used in an answer, example or vocab entry that no other unit already
 * glosses is taken from `dict` (lowercase Italian -> English). `force` entries replace an
 * earlier gloss (use sparingly: the last unit to define a word wins in the app).
 */
export function writeUnits(files, dict, force = {}) {
  const dir = new URL('../src/content/units/', import.meta.url)
  const batch = new Set(files.map(([f]) => f))
  const existing = new Set()
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.json') && !batch.has(x))) {
    const u = JSON.parse(readFileSync(new URL(f, dir), 'utf8'))
    for (const k of Object.keys(u.glossary ?? {})) existing.add(k.toLowerCase())
    for (const v of u.vocab ?? []) existing.add(v.it.toLowerCase())
  }
  const missing = new Set()
  for (const [file, u] of files) {
    const need = new Set()
    const add = (s) => tokenize(s).forEach((t) => need.add(t))
    for (const l of u.lessons)
      for (const e of l.exercises) {
        if (e.type === 'mc') add(e.question.replace(/\([^)]*\)/g, ' '))
        else if (e.type === 'translate') { if (e.dir === 'it-en') add(e.source); else e.answers.forEach(add) }
        else e.pairs.forEach((p) => add(p.it))
      }
    for (const ex of u.concept.examples) add(ex.it)
    for (const v of u.vocab) add(v.it)
    u.glossary = {}
    for (const t of [...need].sort()) {
      if (force[t]) u.glossary[t] = force[t]
      else if (existing.has(t)) continue
      else if (dict[t]) u.glossary[t] = dict[t]
      else if (u.vocab.some((v) => v.it.toLowerCase() === t)) u.glossary[t] = u.vocab.find((v) => v.it.toLowerCase() === t).en
      else missing.add(`${u.id}:${t}`)
    }
    for (const k of Object.keys(u.glossary)) existing.add(k)
    for (const v of u.vocab) existing.add(v.it.toLowerCase())
    writeFileSync(new URL(file, dir), JSON.stringify(u, null, 2) + '\n')
  }
  if (missing.size) console.log('Missing glossary entries:', [...missing].join(' '))
  console.log('written', files.map((f) => f[0]).join(', '))
}
