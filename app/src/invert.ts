// Pure English -> Italian lookup, shared by the app (glossary.ts) and scripts/validate.mjs.
export type Inverse = Map<string, Set<string>>

/** Build an English-word -> Italian-words index from Italian -> English glosses. */
export function buildInverse(glossary: Map<string, string>): Inverse {
  const inv: Inverse = new Map()
  for (const [it, en] of glossary) {
    // Deliberately wrong forms stay tappable in Italian but are never offered as a translation.
    if (/\((wrong|incorrect)\b|\(-[a-z/-]+ ending\)/i.test(en)) continue
    const words = en.toLowerCase().replace(/\([^)]*\)/g, ' ').match(/[a-z]+(?:'[a-z]+)*/g) ?? []
    for (const w of words) {
      if (!inv.has(w)) inv.set(w, new Set())
      inv.get(w)!.add(it)
    }
  }
  return inv
}

export function toItalian(inv: Inverse, word: string, prefer: string[]): string[] {
  const w = word.toLowerCase().replace(/[’‘]/g, "'")
  const ing = w.replace(/ing$/, '')
  const forms = [
    w,
    w.replace(/['’]s$/, ''), // possessive: boy's -> boy
    w.replace(/ies$/, 'y'),
    w.replace(/es$/, ''),
    w.replace(/s$/, ''),
    // -ing forms: waiting -> wait, having -> have, running -> run
    ...(ing !== w && ing.length >= 2 ? [ing, ing + 'e', ing.replace(/(.)\1$/, '$1')] : []),
  ]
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
