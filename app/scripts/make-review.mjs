// Generates a readable Markdown review file per unit: node scripts/make-review.mjs
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'

const dir = new URL('../src/content/units/', import.meta.url)
const out = new URL('../../review/', import.meta.url)
mkdirSync(out, { recursive: true })

for (const f of readdirSync(dir).filter((x) => x.endsWith('.json'))) {
  const u = JSON.parse(readFileSync(new URL(f, dir), 'utf8'))
  const L = []
  L.push(`# Unit ${u.order}: ${u.title}`, '', `_${u.summary}_`, '')
  const c = u.concept
  L.push('## Concept card', '', `**${c.title}**`, '', c.rule, '', '**Examples**')
  c.examples.forEach((e) => L.push(`- ${e.it} — ${e.en}`))
  if (c.compare) L.push('', `**English vs Italian:** ${c.compare}`)
  if (c.table) {
    L.push('', `| ${c.table.headers.join(' | ')} |`, `|${c.table.headers.map(() => '---').join('|')}|`)
    c.table.rows.forEach((r) => L.push(`| ${r.join(' | ')} |`))
  }
  for (const l of u.lessons) {
    L.push('', `## Lesson: ${l.title}`)
    l.exercises.forEach((e, i) => {
      L.push('', `### ${i + 1}. ${e.type}`)
      if (e.type === 'mc') {
        L.push(`Prompt: ${e.prompt}`, `Question: ${e.question}`)
        e.options.forEach((o, k) => {
          const w = e.whyWrong?.[o]
          L.push(`- ${k === e.answer ? '✅' : '❌'} ${o}${w ? ` — ${w}` : ''}`)
        })
      } else if (e.type === 'translate') {
        L.push(`Direction: ${e.dir} (${e.mode})`, `Source: ${e.source}`, `Accepted: ${e.answers.join(' | ')}`)
        if (e.bank) L.push(`Word bank: ${e.bank.join(', ')}`)
        e.mistakes?.forEach((m) => L.push(`- ❌ "${m.wrong}" — ${m.why}`))
      } else if (e.type === 'match') {
        L.push(`Prompt: ${e.prompt}`)
        e.pairs.forEach((p) => L.push(`- ${p.it} = ${p.en}`))
      }
      if (e.explanation) L.push(`Note: ${e.explanation}`)
    })
  }
  L.push('', '## Vocabulary', '', '| Italian | English | Gender | Plural |', '|---|---|---|---|')
  u.vocab.forEach((v) => L.push(`| ${v.it} | ${v.en} | ${v.gender ?? ''} | ${v.plural ?? ''} |`))
  writeFileSync(new URL(f.replace('.json', '.md'), out), L.join('\n') + '\n')
  console.log('wrote review/' + f.replace('.json', '.md'))
}
