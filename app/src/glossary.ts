import { units } from './units'
import { buildInverse, toItalian as lookup } from './invert.ts'
import { buildFormMap, infinitivesIn } from './verbs.ts'

export const glossary = new Map<string, string>()
for (const u of units) {
  for (const v of u.vocab) glossary.set(v.it.toLowerCase(), v.en + (v.gender ? ` (${v.gender}.)` : ''))
}
for (const u of units) for (const [k, v] of Object.entries(u.glossary ?? {})) glossary.set(k.toLowerCase(), v)

// Verb forms -> infinitive, for showing the root verb in translate-to-Italian drills.
const infinitives = [...glossary].filter(([k, v]) => /^to /.test(v) && /(are|ere|ire|rre|si)$/.test(k)).map(([k]) => k)
const forms = buildFormMap(infinitives)
const nouns = new Set(units.flatMap((u) => u.vocab.filter((v) => v.gender).map((v) => v.it.toLowerCase())))
export const verbsIn = (italian: string) => infinitivesIn(italian, forms, nouns)

// English -> Italian lookup built from the glosses, for tapping words in "translate to Italian".
const inv = buildInverse(glossary)
export const toItalian = (word: string, prefer: string[]) => lookup(inv, word, prefer)
