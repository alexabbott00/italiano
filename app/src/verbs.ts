// Maps conjugated Italian forms back to their infinitive, so translate-to-Italian drills can
// show the root verb. Pure module (no app imports) so it can be tested from node.

export type FormMap = Map<string, string[]>

const fut = (s: string) => ['ò', 'ai', 'à', 'emo', 'ete', 'anno'].map((e) => s + e) // sarò, sarai, ...

/** Imperfect of verbs whose imperfect is regular on a stem ending in the theme vowel: impf('ave') -> avevo, avevi, ... */
const impf = (s: string) => ['vo', 'vi', 'va', 'vamo', 'vate', 'vano'].map((e) => s + e)

const IRREGULAR: Record<string, string[]> = {
  essere: ['sono', 'sei', 'è', 'siamo', 'siete', 'stato', 'stata', 'stati', 'state', ...fut('sar'), 'ero', 'eri', 'era', 'eravamo', 'eravate', 'erano', 'sii', 'sia'],
  avere: ['ho', 'hai', 'ha', 'abbiamo', 'avete', 'hanno', 'avuto', ...fut('avr'), 'abbi', ...impf('ave')],
  andare: ['vado', 'vai', 'va', 'andiamo', 'andate', 'vanno', 'andato', 'andata', 'andati', 'andate', ...fut('andr'), 'vada', ...impf('anda')],
  fare: ['faccio', 'fai', 'fa', 'facciamo', 'fate', 'fanno', 'fatto', ...fut('far'), 'facevo', 'facevi', 'faceva', 'facevamo', 'facevate', 'facevano', 'faccia'],
  volere: ['voglio', 'vuoi', 'vuole', 'vogliamo', 'volete', 'vogliono', 'voluto', ...fut('vorr'), 'vorrei', 'vorresti', 'vorrebbe', 'vorremmo', 'vorreste', 'vorrebbero', ...impf('vole')],
  potere: ['posso', 'puoi', 'può', 'possiamo', 'potete', 'possono', 'potuto', ...fut('potr'), ...impf('pote')],
  dire: ['dico', 'dici', 'dice', 'diciamo', 'dite', 'dicono', 'detto', 'dicevo', 'dicevi', 'diceva', 'dicevamo', 'dicevate', 'dicevano', 'di\'', 'dica'],
  venire: ['vengo', 'vieni', 'viene', 'veniamo', 'venite', 'vengono', 'venuto', 'venuta', 'venuti', 'venute', ...fut('verr'), 'venga', ...impf('veni')],
  uscire: ['esco', 'esci', 'esce', 'usciamo', 'uscite', 'escono', 'uscito', 'uscita', 'usciti', 'esca', ...impf('usci')],
  bere: ['bevo', 'bevi', 'beve', 'beviamo', 'bevete', 'bevono', 'bevuto', ...fut('berr'), 'bevevo', 'bevevi', 'beveva', 'bevevamo', 'bevevate', 'bevevano', 'beva'],
  piacere: ['piaccio', 'piaci', 'piace', 'piacciamo', 'piacete', 'piacciono', 'piaciuto', 'piaciuta', ...fut('piacer'), 'piaceva', 'piacevano'],
  conoscere: ['conosco', 'conosci', 'conosce', 'conosciamo', 'conoscete', 'conoscono', 'conosciuto', ...fut('conoscer'), 'conoscevo'],
  dare: ['do', 'dai', 'dà', 'diamo', 'date', 'danno', 'dato', ...fut('dar'), 'dia', ...impf('da')],
  stare: ['sto', 'stai', 'sta', 'stiamo', 'state', 'stanno', ...fut('star'), 'stia', ...impf('sta')],
  dovere: ['devo', 'devi', 'deve', 'dobbiamo', 'dovete', 'devono', 'dovuto', ...fut('dovr'), ...impf('dove')],
  sapere: ['so', 'sai', 'sa', 'sappiamo', 'sapete', 'sanno', 'saputo', ...fut('sapr'), 'sappi', 'sappia', ...impf('sape')],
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
  const imp = (v: string) => ['o', 'i', 'a', 'amo', 'ate', 'ano'].map((e) => stem + v + e) // parlavo, parlavi, ...
  if (type === 'are') {
    const iform = /[cg]$/.test(stem) ? hStem : iStem
    return [
      stem + 'o', iform + 'i', stem + 'a', iform + 'iamo', stem + 'ate', stem + 'ano', stem + 'ato', stem + 'ata', stem + 'ati', stem + 'ate',
      ...fut(iform + 'er'), ...imp('av'), iform + 'ino', // parlerò, mangerò, cercherò; parlavo; parlino (formal imperative)
    ]
  }
  if (type === 'ere')
    return [
      stem + 'o', stem + 'i', stem + 'e', stem + 'iamo', stem + 'ete', stem + 'ono', stem + 'uto', stem + 'uta', stem + 'uti', stem + 'ute',
      ...fut(stem + 'er'), ...imp('ev'), stem + 'a', stem + 'ano', // venderò; vendevo; legga, leggano
    ]
  if (type === 'ire') {
    return [
      stem + 'o', stem + 'i', stem + 'e', stem + 'iamo', stem + 'ite', stem + 'ono',
      stem + 'isco', stem + 'isci', stem + 'isce', stem + 'iscono', // finire, capire, preferire...
      stem + 'ito', stem + 'ita', stem + 'iti', stem + 'ite',
      ...fut(stem + 'ir'), ...imp('iv'), stem + 'a', stem + 'ano', stem + 'isca', stem + 'iscano', // partirò; dormivo; dorma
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
    const objPronoun = ['lo', 'la', 'li', 'le', 'l'].includes(prev) // lo compro, la mangio
    if (NOT_VERB_AFTER.has(prev) && !objPronoun) return
    const refl = cands.find((c) => c.endsWith('si') && c !== t)
    const plain = cands.find((c) => !c.endsWith('si') || c === t)
    const pick = PRONOUNS.has(prev) ? (refl ?? plain) : (plain ?? refl)
    if (pick && !out.includes(pick)) out.push(pick)
  })
  // "ho mangiato", "sono andato": the participle's verb is the one being drilled, not the helper.
  const main = out.filter((x) => !AUX.has(x))
  return out.length > 1 && main.length ? main : out
}
