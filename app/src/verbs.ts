// Maps conjugated Italian forms back to their infinitive, so translate-to-Italian drills can
// show the root verb. Pure module (no app imports) so it can be tested from node.

export type FormMap = Map<string, string[]>

const IRREGULAR: Record<string, string[]> = {
  essere: ['sono', 'sei', 'è', 'siamo', 'siete', 'stato', 'stata', 'stati', 'state'],
  avere: ['ho', 'hai', 'ha', 'abbiamo', 'avete', 'hanno', 'avuto'],
  andare: ['vado', 'vai', 'va', 'andiamo', 'andate', 'vanno', 'andato', 'andata', 'andati', 'andate'],
  fare: ['faccio', 'fai', 'fa', 'facciamo', 'fate', 'fanno', 'fatto'],
  volere: ['voglio', 'vuoi', 'vuole', 'vogliamo', 'volete', 'vogliono', 'voluto'],
  potere: ['posso', 'puoi', 'può', 'possiamo', 'potete', 'possono', 'potuto'],
  dire: ['dico', 'dici', 'dice', 'diciamo', 'dite', 'dicono', 'detto'],
  venire: ['vengo', 'vieni', 'viene', 'veniamo', 'venite', 'vengono', 'venuto', 'venuta', 'venuti', 'venute'],
  uscire: ['esco', 'esci', 'esce', 'usciamo', 'uscite', 'escono', 'uscito', 'uscita', 'usciti'],
  bere: ['bevo', 'bevi', 'beve', 'beviamo', 'bevete', 'bevono', 'bevuto'],
  dare: ['do', 'dai', 'dà', 'diamo', 'date', 'danno', 'dato'],
  stare: ['sto', 'stai', 'sta', 'stiamo', 'state', 'stanno'],
  dovere: ['devo', 'devi', 'deve', 'dobbiamo', 'dovete', 'devono', 'dovuto'],
  sapere: ['so', 'sai', 'sa', 'sappiamo', 'sapete', 'sanno', 'saputo'],
  leggere: ['letto'],
  vedere: ['visto'],
  prendere: ['preso'],
  scrivere: ['scritto'],
  aprire: ['aperto'],
  mettere: ['messo'],
}

const add = (m: FormMap, form: string, inf: string) => {
  const f = form.toLowerCase()
  const cur = m.get(f)
  if (!cur) m.set(f, [inf])
  else if (!cur.includes(inf)) cur.push(inf)
}

function regular(inf: string): string[] {
  const type = inf.slice(-3)
  const stem = inf.slice(0, -3)
  const soft = /[cg]$/.test(stem) // giocare -> giochi, cercare -> cerchi
  const iStem = /i$/.test(stem) ? stem.slice(0, -1) : stem // mangiare -> mang(i)
  const hStem = soft ? stem + 'h' : stem
  if (type === 'are') {
    const iform = /[cg]$/.test(stem) ? hStem : iStem
    return [stem + 'o', iform + 'i', stem + 'a', iform + 'iamo', stem + 'ate', stem + 'ano', stem + 'ato', stem + 'ata', stem + 'ati', stem + 'ate']
  }
  if (type === 'ere') return [stem + 'o', stem + 'i', stem + 'e', stem + 'iamo', stem + 'ete', stem + 'ono', stem + 'uto', stem + 'uta', stem + 'uti', stem + 'ute']
  if (type === 'ire') {
    return [
      stem + 'o', stem + 'i', stem + 'e', stem + 'iamo', stem + 'ite', stem + 'ono',
      stem + 'isco', stem + 'isci', stem + 'isce', stem + 'iscono', // finire, capire, preferire...
      stem + 'ito', stem + 'ita', stem + 'iti', stem + 'ite',
    ]
  }
  return []
}

/** Build form -> infinitive(s) for the given infinitives (reflexive ones end in -si). */
export function buildFormMap(infinitives: string[]): FormMap {
  const m: FormMap = new Map()
  for (const raw of infinitives) {
    const inf = raw.toLowerCase()
    const reflexive = /(are|ere|ire)si$|(arsi|ersi|irsi)$/.test(inf) && inf.endsWith('si')
    const base = reflexive ? inf.slice(0, -2) + 'e' : inf
    const odd = IRREGULAR[base]
    // Verbs listed with only their participle (leggere -> letto) are regular everywhere else.
    for (const f of odd ? (odd.length <= 1 ? [...regular(base), ...odd] : odd) : regular(base)) add(m, f, inf)
    add(m, inf, inf)
  }
  for (const [inf, forms] of Object.entries(IRREGULAR)) {
    for (const f of forms) add(m, f, inf)
    if (forms.length <= 1) for (const f of regular(inf)) add(m, f, inf)
  }
  return m
}

const PRONOUNS = new Set(['mi', 'ti', 'si', 'ci', 'vi'])
// A form right after one of these is a noun or adjective, not a verb (la cena, il lavoro, al lavoro).
const NOT_VERB_AFTER = new Set([
  'il', 'lo', 'la', 'l', 'i', 'gli', 'le', 'un', 'uno', 'una', 'un\'', 'al', 'allo', 'alla', 'ai', 'agli', 'alle', 'del', 'dello', 'della', 'dei', 'degli', 'delle',
  'nel', 'nello', 'nella', 'nei', 'sul', 'sulla', 'dal', 'dalla', 'col', 'mio', 'mia', 'miei', 'mie', 'tuo', 'tua', 'tuoi', 'tue', 'suo', 'sua', 'suoi', 'sue',
  'nostro', 'nostra', 'nostri', 'nostre', 'vostro', 'vostra', 'vostri', 'vostre', 'questo', 'questa', 'questi', 'queste', 'quel', 'quella', 'molto', 'di', 'per', 'tra', 'fra',
])
const AUX = new Set(['essere', 'avere'])

/**
 * Infinitives of the conjugated verbs in an Italian sentence, in order of appearance.
 * `nouns` are words known to be nouns (so "il lavoro" is not read as "I work").
 */
export function infinitivesIn(sentence: string, forms: FormMap, nouns: Set<string> = new Set()): string[] {
  const toks = sentence.toLowerCase().replace(/[’‘]/g, "'").match(/[\p{L}]+'?/gu) ?? []
  const out: string[] = []
  toks.forEach((raw, i) => {
    const t = raw.replace(/'$/, '')
    const cands = forms.get(t)
    if (!cands || nouns.has(t)) return
    const prev = (toks[i - 1] ?? '').replace(/'$/, '')
    if (NOT_VERB_AFTER.has(prev)) return
    const refl = cands.find((c) => c.endsWith('si') && c !== t)
    const plain = cands.find((c) => !c.endsWith('si') || c === t)
    const pick = PRONOUNS.has(prev) ? (refl ?? plain) : (plain ?? refl)
    if (pick && !out.includes(pick)) out.push(pick)
  })
  // "ho mangiato", "sono andato": the participle's verb is the one being drilled, not the helper.
  const main = out.filter((x) => !AUX.has(x))
  return out.length > 1 && main.length ? main : out
}
