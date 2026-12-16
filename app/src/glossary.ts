import { units } from './units'

export const glossary = new Map<string, string>()
for (const u of units) {
  for (const v of u.vocab) glossary.set(v.it.toLowerCase(), v.en + (v.gender ? ` (${v.gender}.)` : ''))
}
for (const u of units) for (const [k, v] of Object.entries(u.glossary ?? {})) glossary.set(k.toLowerCase(), v)

// English -> Italian lookup built from the glosses, for tapping words in "translate to Italian".
const inv = new Map<string, Set<string>>()
for (const [it, en] of glossary) {
  const words = en.toLowerCase().replace(/\([^)]*\)/g, ' ').match(/[a-z]+/g) ?? []
  for (const w of words) {
    if (!inv.has(w)) inv.set(w, new Set())
    inv.get(w)!.add(it)
  }
}
export function toItalian(word: string, prefer: string[]): string[] {
  const w = word.toLowerCase()
  const forms = [w, w.replace(/ies$/, 'y'), w.replace(/es$/, ''), w.replace(/s$/, '')]
  const found = new Set<string>()
  for (const f of forms) inv.get(f)?.forEach((x) => found.add(x))
  if (!found.size && w.length >= 4) {
    // loose match on shared stem, e.g. hungry ~ hunger
    for (const [k, set] of inv) {
      let n = 0
      while (n < k.length && n < w.length && k[n] === w[n]) n++
      if (n >= 4 && n >= 0.6 * Math.max(k.length, w.length)) set.forEach((x) => found.add(x))
    }
  }
  const all = [...found]
  const pref = all.filter((x) => prefer.includes(x))
  return (pref.length ? pref : all).slice(0, 6)
}
