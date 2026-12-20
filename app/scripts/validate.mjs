// node scripts/validate.mjs  -> checks every unit JSON
import { readdirSync, readFileSync } from 'node:fs'
import { buildInverse, toItalian } from '../src/invert.ts'
const dir = new URL('../src/content/units/', import.meta.url)
const fold = (s) => s.toLowerCase().replace(/[â€™â€˜`]/g, "'").replace(/[.,!?;:"Â«Â»]/g, '').replace(/'\s+/g, "'").replace(/\s+/g, ' ').trim()
const tokens = (s) => (s.toLowerCase().replace(/\*/g, '').match(/[\p{L}]+'?/gu) ?? [])
let errors = 0, warns = 0
const err = (u, m) => { errors++; console.log(`ERROR ${u}: ${m}`) }
const warn = (u, m) => { warns++; console.log(`warn  ${u}: ${m}`) }
const ids = new Set(), concepts = new Set()
const files = readdirSync(dir).filter((x) => x.endsWith('.json')).sort()
const all = files.map((f) => ({ f, u: JSON.parse(readFileSync(new URL(f, dir), 'utf8')) }))
const gloss = new Set(all.flatMap(({ u }) => [...Object.keys(u.glossary ?? {}), ...(u.vocab ?? []).map((v) => v.it)].map((k) => k.toLowerCase())))
// Same glossary the app builds (src/glossary.ts), inverted for English taps.
const fullGloss = new Map()
for (const { u } of all) for (const v of u.vocab ?? []) fullGloss.set(v.it.toLowerCase(), v.en + (v.gender ? ` (${v.gender}.)` : ''))
for (const { u } of all) for (const [k, v] of Object.entries(u.glossary ?? {})) fullGloss.set(k.toLowerCase(), v)
const inv = buildInverse(fullGloss)
for (const { f, u } of all) {
  const U = f
  for (const k of ['id', 'order', 'title', 'summary', 'concept', 'lessons', 'vocab', 'glossary']) if (!u[k]) err(U, `missing ${k}`)
  if (ids.has(u.id)) err(U, 'dup unit id'); ids.add(u.id)
  if (concepts.has(u.concept?.id)) err(U, 'dup concept id'); concepts.add(u.concept?.id)
  const c = u.concept ?? {}
  if (!c.rule || !c.examples?.length) err(U, 'concept needs rule + examples')
  for (const l of u.lessons ?? []) {
    if (!l.id?.startsWith(u.id)) err(U, `lesson id ${l.id} should start with ${u.id}`)
    if (l.exercises.length < 10) warn(U, `${l.id} has ${l.exercises.length} exercises (<10)`)
    const types = new Set(l.exercises.map((e) => e.type))
    for (const t of ['mc', 'translate', 'match']) if (!types.has(t)) warn(U, `${l.id} has no ${t}`)
    l.exercises.forEach((e, i) => {
      const w = `${l.id}#${i} (${e.type})`
      if (e.type === 'mc') {
        if (!(e.answer >= 0 && e.answer < e.options.length)) err(U, `${w} bad answer index`)
        if (new Set(e.options).size !== e.options.length) err(U, `${w} duplicate options`)
        for (const k of Object.keys(e.whyWrong ?? {})) if (!e.options.includes(k)) err(U, `${w} whyWrong key "${k}" not an option`)
        e.options.forEach((o, k) => { if (k !== e.answer && !e.whyWrong?.[o]) warn(U, `${w} no whyWrong for "${o}"`) })
      } else if (e.type === 'translate') {
        if (!e.answers?.length) err(U, `${w} no answers`)
        if (e.mode === 'bank') {
          const bank = e.bank ?? []
          for (const a of e.answers) {
            const need = [...bank]
            for (const word of a.replace(/'\s*/g, "' ").split(' ')) {
              const j = need.findIndex((b) => fold(b) === fold(word))
              if (j < 0) err(U, `${w} bank missing "${word}" for answer "${a}"`); else need.splice(j, 1)
            }
          }
          if (bank.length > 12) warn(U, `${w} bank very large`)
        }
        for (const m of e.mistakes ?? []) if (e.answers.some((a) => fold(a) === fold(m.wrong))) err(U, `${w} mistake equals a correct answer`)
        if (e.dir === 'it-en') { /* English answers: fine */ }
      } else if (e.type === 'listen') {
        if (!e.answers.some((a) => fold(a) === fold(e.text))) err(U, `${w} answers must include the spoken text`)
      } else if (e.type === 'match') {
        if (e.pairs.length < 4) warn(U, `${w} few pairs`)
        if (new Set(e.pairs.map((p) => p.en)).size !== e.pairs.length) err(U, `${w} duplicate English in pairs`)
      } else err(U, `${w} unknown type`)
      if (e.type === 'translate' && e.dir === 'en-it') {
        // Every English word the learner can tap must give an Italian definition.
        const prefer = e.answers.flatMap((a) => a.toLowerCase().match(/[\p{L}]+'?/gu) ?? [])
        for (const t of e.source.replace(/\([^)]*\)/g, ' ').match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g) ?? [])
          if (!toItalian(inv, t, prefer).length) err(U, `${w} no definition for English word "${t}"`)
      }
      if (e.type !== 'match' && e.type !== 'mc') {
        const it = e.type === 'listen' ? e.text : e.dir === 'it-en' ? e.source : e.answers[0]
        for (const t of tokens(it)) if (!gloss.has(t)) warn(U, `${w} no glossary entry for "${t}"`)
      }
    })
  }
}
console.log(`\n${files.length} unit(s): ${errors} error(s), ${warns} warning(s)`)
process.exit(errors ? 1 : 0)

