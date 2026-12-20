// node scripts/show-verbs.mjs  -> lists the infinitive hint shown for every translate-to-Italian exercise
// (audit aid: look for wrong or missing hints). Mirrors the logic in src/glossary.ts.
import { readdirSync, readFileSync } from 'node:fs'
import { buildFormMap, infinitivesIn } from '../src/verbs.ts'

const dir = new URL('../src/content/units/', import.meta.url)
const units = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8')))
const gloss = new Map()
for (const u of units) for (const v of u.vocab ?? []) gloss.set(v.it.toLowerCase(), v.en)
for (const u of units) for (const [k, v] of Object.entries(u.glossary ?? {})) gloss.set(k.toLowerCase(), v)
const infs = [...gloss].filter(([k, v]) => /^to /.test(v) && /(are|ere|ire|rre|si)$/.test(k)).map(([k]) => k)
const forms = buildFormMap(infs)
const nouns = new Set(units.flatMap((u) => u.vocab.filter((v) => v.gender).map((v) => v.it.toLowerCase())))
const only = process.argv[2]
for (const u of units) for (const l of u.lessons) for (const e of l.exercises) {
  if (e.type !== 'translate' || e.dir !== 'en-it') continue
  if (only && !l.id.startsWith(only)) continue
  const v = infinitivesIn(e.answers[0], forms, nouns)
  console.log(`${l.id}  ${e.answers[0].padEnd(48)} -> ${v.join(', ') || '-'}`)
}
