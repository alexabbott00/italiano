import type { Unit } from './types.ts'
import { buildInverse, isWrong, toItalian as lookup } from './invert.ts'
import { buildFormMap } from './verbs.ts'

/** Builds every lookup the hints use. No bundler features here, so scripts/test-hints.mjs can run it in Node. */
export function makeGlossary(units: Unit[]) {
  const glossary = new Map<string, string>()
  for (const u of units) {
    for (const v of u.vocab) glossary.set(v.it.toLowerCase(), v.en + (v.gender ? ` (${v.gender}.)` : ''))
  }
  for (const u of units) for (const [k, v] of Object.entries(u.glossary ?? {})) glossary.set(k.toLowerCase(), v)

  // Verb forms -> infinitive, for showing the root verb in translate-to-Italian drills.
  const infinitives = [...glossary].filter(([k, v]) => /^to /.test(v) && /(are|ere|ire|rre|si)$/.test(k)).map(([k]) => k)
  const forms = buildFormMap(infinitives)
  const nouns = new Set(units.flatMap((u) => u.vocab.filter((v) => v.gender).map((v) => v.it.toLowerCase())))
  /** Verb forms are shown as their infinitive (studio -> studiare), so the learner still has to conjugate. */
  const toInfinitive = (word: string) => {
    const c = nouns.has(word) ? undefined : forms.get(word)
    return c?.find((x) => !x.endsWith('si') || x === word) ?? c?.[0] ?? word
  }

  // English -> Italian lookup built from the glosses, for tapping words in "translate to Italian".
  const inv = buildInverse(glossary)
  // Function words whose Italian form depends on the noun: show every form, not just the one this sentence needs.
  const GENERIC: Record<string, string[]> = {
    a: ['un', 'uno', 'una', "un'"],
    an: ['un', 'uno', 'una', "un'"],
    the: ['il', 'lo', "l'", 'la', 'i', 'gli', 'le'],
  }

  // Glosses with the gender/number markers removed: "red (f.)" and "red" both become "red".
  const base = (en: string) => en.toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim()
  const isPlural = (en: string) => /\([^)]*pl/.test(en)
  const byBase = new Map<string, string[]>()
  for (const [it, en] of glossary) {
    const b = base(en)
    if (b && !isWrong(en)) byBase.set(b, [...(byBase.get(b) ?? []), it])
  }

  /** The relevant Italian word(s) plus their gender siblings: rossa -> rosso, rossa; amica -> amico, amica. */
  function withSiblings(words: string[]): string[] {
    const out = new Set(words)
    for (const w of words) {
      const en = glossary.get(w)
      if (!en) continue
      for (const sib of byBase.get(base(en)) ?? []) if (isPlural(en) || !isPlural(glossary.get(sib)!)) out.add(sib)
    }
    return [...out]
  }

  // Plural -> singular, from the vocab lists (amici -> amico) plus the plural articles.
  const singularFromVocab = new Map<string, string>()
  for (const u of units)
    for (const v of u.vocab)
      if (v.plural && v.plural.toLowerCase() !== v.it.toLowerCase()) singularFromVocab.set(v.plural.toLowerCase(), v.it.toLowerCase())
  const ARTICLE_SINGULAR: Record<string, string[]> = { i: ['il'], gli: ['lo', "l'"], le: ['la', "l'"] }

  /** Singular form(s) of an Italian plural word, or [] when the word is not a known plural. */
  function singularOf(word: string): string[] {
    const w = word.toLowerCase()
    if (ARTICLE_SINGULAR[w]) return ARTICLE_SINGULAR[w]
    const v = singularFromVocab.get(w)
    if (v) return [v]
    const en = glossary.get(w)
    if (!en || !isPlural(en) || /^(you|they|we)\b/.test(en)) return []
    // plural adjectives and possessives: nuovi -> nuovo, nuove -> nuova, miei -> mio
    const fem = /\(f\./.test(en)
    return (byBase.get(base(en)) ?? []).filter((s) => {
      const g = glossary.get(s)!
      return s !== w && !isPlural(g) && /\(f\./.test(g) === fem
    })
  }

  // Order masculine before feminine so pairs read "rosso, rossa".
  const rank = (w: string) => (/\(f\./.test(glossary.get(w) ?? '') ? 1 : 0)
  const toItalian = (word: string, prefer: string[]) => {
    const g = GENERIC[word.toLowerCase()]
    if (g) return g
    const found = withSiblings(lookup(inv, word, prefer)).sort((a, b) => rank(a) - rank(b))
    return [...new Set(found.map(toInfinitive))].slice(0, 6)
  }

  return { glossary, singularOf, toItalian }
}
