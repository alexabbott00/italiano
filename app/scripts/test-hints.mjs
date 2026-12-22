// node scripts/test-hints.mjs
// Fails if a "translate to Italian" hint offers a wrong or irrelevant word. Needs Node 22.18+ and no packages.
import { readdirSync, readFileSync } from 'node:fs'
import { makeGlossary } from '../src/hints.ts'
import { isWrong } from '../src/invert.ts'

const dir = new URL('../src/content/units/', import.meta.url)
const units = readdirSync(dir).filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8')))
  .sort((a, b) => a.order - b.order)
const { glossary, toItalian } = makeGlossary(units)
const words = (s) => s.toLowerCase().match(/[\p{L}]+'?/gu) ?? []

const failures = new Set()
let checked = 0

// 1. No hint in any exercise is empty or a deliberately wrong form.
for (const u of units) for (const l of u.lessons) for (const e of l.exercises) {
  if (e.type !== 'translate' || e.dir !== 'en-it') continue
  const prefer = e.answers.flatMap(words)
  for (const word of e.source.replace(/\([^)]*\)/g, ' ').match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g) ?? []) {
    checked++
    const hints = toItalian(word, prefer)
    if (!hints.length) failures.add(`${l.id}: no hint for "${word}" in "${e.source}"`)
    for (const h of hints)
      if (isWrong(glossary.get(h) ?? '')) failures.add(`${l.id}: wrong form "${h}" offered for "${word}"`)
  }
}

// 2. Mistakes that have happened before: [English word, Italian words that must not be offered].
const past = [
  ['leave', ['partisciamo', 'parta']],
  ['we', ['partisciamo', 'avere']],
  ['one', ['ventiuno', 'trentauno']],
  ['write', ['scrivate', 'scrivite']],
  ['i', ['avere', 'bevo / bevi']],
  ['is', ['bevo / bevi', 'arrivo']],
  ['are', ['come stai?']],
]
for (const [word, banned] of past)
  for (const h of toItalian(word, []))
    if (banned.includes(h)) failures.add(`"${h}" is offered for "${word}" again`)

// 3. A wrong form must be labelled, or nothing can tell it apart from a real word.
for (const w of ['partisciamo', 'finisciamo', 'preferono', 'ventiuno'])
  if (glossary.has(w) && !isWrong(glossary.get(w))) failures.add(`"${w}" has lost its "(wrong ...)" label`)

for (const f of failures) console.log('FAIL ' + f)
console.log(`${checked} hint lookups checked, ${failures.size} failure(s)`)
process.exit(failures.size ? 1 : 0)
