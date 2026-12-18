import { units } from './units'
import { buildInverse, toItalian as lookup } from './invert.ts'

export const glossary = new Map<string, string>()
for (const u of units) {
  for (const v of u.vocab) glossary.set(v.it.toLowerCase(), v.en + (v.gender ? ` (${v.gender}.)` : ''))
}
for (const u of units) for (const [k, v] of Object.entries(u.glossary ?? {})) glossary.set(k.toLowerCase(), v)

// English -> Italian lookup built from the glosses, for tapping words in "translate to Italian".
const inv = buildInverse(glossary)
export const toItalian = (word: string, prefer: string[]) => lookup(inv, word, prefer)
