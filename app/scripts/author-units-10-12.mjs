// node scripts/author-units-10-12.mjs
// One-off authoring script: builds units 10-12 JSON from compact definitions.
// After running, edit the generated JSON directly (this script will overwrite it).
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'

let n = 0
const mc = (question, correct, wrongs, explanation, showHint = false) => {
  const opts = wrongs.map((w) => w[0])
  const idx = n++ % 4
  opts.splice(idx, 0, correct)
  const whyWrong = Object.fromEntries(wrongs.map(([o, why]) => [o, why]))
  const e = { type: 'mc', prompt: 'Choose the correct form', question, options: opts, answer: idx, whyWrong }
  if (showHint) e.showHint = true
  if (explanation) e.explanation = explanation
  return e
}
const words = (s) => s.replace(/[.,!?;:]/g, '').split(/\s+/).filter(Boolean)
const bankFor = (answers, extra) => {
  const set = []
  for (const a of answers) for (const w of words(a)) if (!set.some((x) => x.toLowerCase() === w.toLowerCase())) set.push(w.toLowerCase())
  for (const x of extra) if (!set.some((s) => s === x.toLowerCase())) set.push(x.toLowerCase())
  // deterministic shuffle
  return set.map((w, i) => [w, (i * 7 + 3) % set.length]).sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0])).map((x) => x[0])
}
const tb = (source, answers, extra, mistakes, dir = 'en-it', explanation) => {
  answers = [].concat(answers)
  const e = { type: 'translate', dir, mode: 'bank', source, answers, bank: bankFor(answers, extra) }
  if (mistakes?.length) e.mistakes = mistakes.map(([wrong, why]) => ({ wrong, why }))
  if (explanation) e.explanation = explanation
  return e
}
const tt = (source, answers, mistakes, dir = 'en-it', explanation) => {
  const e = { type: 'translate', dir, mode: 'type', source, answers: [].concat(answers) }
  if (mistakes?.length) e.mistakes = mistakes.map(([wrong, why]) => ({ wrong, why }))
  if (explanation) e.explanation = explanation
  return e
}
const match = (...pairs) => ({ type: 'match', prompt: 'Match the pairs', pairs: pairs.map(([it, en]) => ({ it, en })) })

// ---------------------------------------------------------------- Unit 10
const u10 = {
  id: 'u10',
  order: 10,
  title: 'Possessives: my, your, his, her',
  summary: 'il mio, la mia, i miei, le mie; family words without the article',
  concept: {
    id: 'possessives',
    title: 'Possessives: my, your, his, her',
    rule:
      'A possessive agrees in gender and number with the **thing owned**, not with the owner: *il mio libro* (my book, masculine), *la mia casa* (my house, feminine), *i miei libri*, *le mie case*. It normally comes with the article, because the possessive is an adjective and the article is what marks the noun. So *his* and *her* are the same word, **suo/sua**: *il suo libro* is his book or her book, and the context tells you whose. The exception is singular family members with no extra adjective: *mia madre*, *tuo fratello* (no article), but *i miei genitori*, and *loro* always keeps the article: *il loro padre*.',
    examples: [
      { it: 'Questo è **il mio** libro.', en: 'This is my book.' },
      { it: '**La mia** casa è piccola.', en: 'My house is small.' },
      { it: '**I miei** amici sono qui.', en: 'My friends are here.' },
      { it: '**Mia** sorella ha un gatto.', en: 'My sister has a cat. (no article: one family member)' },
      { it: '**Il suo** cane è bello.', en: 'His dog / her dog is nice.' },
    ],
    compare:
      'English chooses by the owner (his car, her car). Italian chooses by the thing owned: *la sua macchina* is his car or her car, because *macchina* is feminine. Italian also keeps the article (*il mio libro*, literally "the my book"), where English drops it.',
    table: {
      headers: ['', 'm. sing.', 'f. sing.', 'm. plur.', 'f. plur.'],
      rows: [
        ['my', '**il mio**', '**la mia**', '**i miei**', '**le mie**'],
        ['your (tu)', 'il tuo', 'la tua', 'i tuoi', 'le tue'],
        ['his / her', 'il suo', 'la sua', 'i suoi', 'le sue'],
        ['our', 'il nostro', 'la nostra', 'i nostri', 'le nostre'],
        ['your (voi)', 'il vostro', 'la vostra', 'i vostri', 'le vostre'],
        ['their', 'il loro', 'la loro', 'i loro', 'le loro'],
      ],
    },
  },
  lessons: [
    {
      id: 'u10l1',
      title: 'My: mio, mia, miei, mie',
      exercises: [
        mc('___ libro è qui. (My book is here.)', 'Il mio', [['La mia', '*libro* is masculine, so the possessive is masculine too: *il mio*.'], ['I miei', '*I miei* is plural. One book is singular: *il mio*.'], ['Le mie', '*Le mie* is feminine plural. *Libro* is masculine and singular: *il mio*.']], 'The possessive copies the gender and number of the thing owned (*libro*), not of the owner (you).'),
        mc('___ casa è grande. (My house is big.)', 'La mia', [['Il mio', '*casa* is feminine, so you need *la mia*.'], ['Le mie', '*Le mie* is plural. One house is singular: *la mia*.'], ['I miei', '*I miei* is masculine plural. *Casa* is feminine singular: *la mia*.']]),
        mc('___ amici sono italiani. (My friends are Italian.)', 'I miei', [['Il mio', '*amici* is plural, so singular *il mio* does not fit.'], ['Le mie', '*Le mie* is for feminine plurals (*le mie amiche*). *Amici* is masculine plural: *i miei*.'], ['La mia', '*La mia* is feminine singular. *Amici* is masculine plural: *i miei*.']]),
        mc('___ sorelle abitano a Roma. (My sisters live in Rome.)', 'Le mie', [['I miei', '*Sorelle* is feminine, so *i miei* (masculine) does not fit.'], ['La mia', '*La mia* is singular. *Sorelle* is plural: *le mie*.'], ['Il mio', '*Il mio* is masculine singular. *Sorelle* is feminine plural: *le mie*.']]),
        tb('My car is red', 'La mia macchina è rossa', ['il', 'mio', 'rosso', 'le', 'mie'], [['Il mio macchina è rossa', '*macchina* is feminine: *la mia macchina*, not *il mio*.'], ['La mia macchina è rosso', 'The adjective also agrees with the feminine noun: *rossa*.']]),
        tt('My friends are here (male or mixed)', ['I miei amici sono qui'], [['Le mie amici sono qui', '*Amici* is masculine plural, so the possessive is *i miei*. *Le mie* needs a feminine noun.'], ['Il mio amici sono qui', '*Amici* is plural. Plural masculine is *i miei*.']]),
        tt('Il mio telefono è nuovo', ['My phone is new', 'My telephone is new'], [], 'it-en'),
        match(['il mio libro', 'my book'], ['la mia borsa', 'my bag'], ['i miei libri', 'my books'], ['le mie borse', 'my bags'], ['il mio cane', 'my dog']),
        mc('Ho ___ chiavi. (I have my keys.)', 'le mie', [['i miei', '*Chiavi* is feminine plural, so the possessive is feminine: *le mie*.'], ['la mia', '*La mia* is singular. *Chiavi* is plural: *le mie*.'], ['il mio', '*Il mio* is masculine singular. *Chiavi* is feminine plural: *le mie*.']]),
        tb('La mia borsa è nuova', 'My bag is new', ['is', 'old', 'your', 'the', 'she'], [], 'it-en'),
        mc('___ gatto è nero. (My cat is black.)', 'Il mio', [['La mia', '*gatto* ends in -o and is masculine: *il mio gatto*.'], ['I miei', 'One cat is singular: *il mio*.'], ['Le mie', 'One male cat is masculine singular: *il mio*.']]),
        tt('My bags are new', ['Le mie borse sono nuove'], [['I miei borse sono nuove', '*Borse* is feminine plural: *le mie borse*.'], ['La mia borse sono nuove', '*Borse* is plural, so *le mie*.']]),
      ],
    },
    {
      id: 'u10l2',
      title: 'Your: tuo, tua, tuoi, tue',
      exercises: [
        mc('___ libro è sul tavolo. (Your book is on the table.)', 'Il tuo', [['La tua', '*libro* is masculine: *il tuo*.'], ['I tuoi', '*I tuoi* is plural. One book is singular: *il tuo*.'], ['Le tue', '*Le tue* is feminine plural. *Libro* is masculine singular: *il tuo*.']], 'Same pattern as *mio*: only the ending changes with the thing owned. *Tuo* is for one person you call *tu*.'),
        mc('___ macchina è nuova? (Is your car new?)', 'La tua', [['Il tuo', '*macchina* is feminine: *la tua*.'], ['Le tue', '*Le tue* is plural. One car is singular: *la tua*.'], ['I tuoi', '*I tuoi* is masculine plural. *Macchina* is feminine singular: *la tua*.']]),
        mc('___ figli sono grandi. (Your children are big.)', 'I tuoi', [['Il tuo', '*figli* is plural, so you need a plural possessive.'], ['Le tue', '*Figli* (children, or sons) is masculine plural: *i tuoi*.'], ['La tua', '*La tua* is feminine singular. *Figli* is masculine plural: *i tuoi*.']]),
        mc('___ amiche sono qui. (Your friends are here, all women.)', 'Le tue', [['I tuoi', '*Amiche* is feminine, so *le tue*.'], ['La tua', '*La tua* is singular. *Amiche* is plural: *le tue*.'], ['Il tuo', '*Il tuo* is masculine singular. *Amiche* is feminine plural: *le tue*.']]),
        tb('Your house is big', 'La tua casa è grande', ['il', 'tuo', 'mia', 'le', 'tue'], [['Il tuo casa è grande', '*casa* is feminine: *la tua casa*.'], ['La mia casa è grande', '*mia* means my. For your it is *tua*.']]),
        tt('Your keys are here', ['Le tue chiavi sono qui'], [['I tuoi chiavi sono qui', '*Chiavi* is feminine plural, so *le tue*, not *i tuoi*.'], ['Le tuoi chiavi sono qui', 'The article and possessive both need the feminine plural: *le tue*.']]),
        tt('La tua amica è italiana', ['Your friend is Italian'], [], 'it-en'),
        mc('___ cane è bello. (His dog is nice.)', 'Il suo', [['La sua', '*cane* is masculine: *il suo*. The gender comes from the dog, not from the owner.'], ['Il tuo', '*Tuo* means your. His (or her) is *suo*.'], ['I suoi', '*I suoi* is plural. One dog is singular: *il suo*.']], '*Suo* means his or her. The gender of *suo/sua* follows the thing owned, not whether the owner is a man or a woman.', true),
        mc('Maria ama ___ casa. (Maria loves her house.)', 'la sua', [['il suo', '*casa* is feminine, so *la sua*. It does not matter that Maria is a woman: the word copies *casa*.'], ['la tua', '*Tua* means your. For her house it is *sua*.'], ['le sue', '*Le sue* is plural. One house is singular: *la sua*.']], null, true),
        match(['il tuo libro', 'your book'], ['la tua borsa', 'your bag'], ['i tuoi amici', 'your friends'], ['le tue chiavi', 'your keys'], ['il suo gatto', 'his/her cat']),
        tb('Her sister is Italian', ['Sua sorella è italiana'], ['la', 'sorella', 'tua', 'italiano'], [['La sua sorella è italiana', 'A single family member with no adjective drops the article: *sua sorella*.']]),
        tt('His books are new', ['I suoi libri sono nuovi'], [['Le sue libri sono nuovi', '*Libri* is masculine plural: *i suoi*, not *le sue*.'], ['Il suo libri sono nuovi', '*Libri* is plural: *i suoi libri*.']]),
      ],
    },
    {
      id: 'u10l3',
      title: 'Our, your (plural), their: nostro, vostro, loro',
      exercises: [
        mc('___ casa è in centro. (Our house is in the centre.)', 'La nostra', [['Il nostro', '*casa* is feminine: *la nostra*.'], ['Le nostre', '*Le nostre* is plural. One house is singular: *la nostra*.'], ['I nostri', '*I nostri* is masculine plural. *Casa* is feminine singular: *la nostra*.']], '*Nostro* has four forms like an ordinary adjective ending in -o: nostro, nostra, nostri, nostre.'),
        mc('___ amici abitano a Milano. (Our friends live in Milan.)', 'I nostri', [['Le nostre', '*Amici* is masculine plural: *i nostri*.'], ['Il nostro', '*Il nostro* is singular. *Amici* is plural.'], ['La nostra', '*La nostra* is feminine singular. *Amici* is masculine plural: *i nostri*.']]),
        mc('___ figlio è a scuola. (Your son is at school, you are talking to several people.)', 'Il vostro', [['Il tuo', '*Tuo* is for one person. For several people you need *vostro*.'], ['La vostra', '*figlio* is masculine: *il vostro*.'], ['I vostri', '*I vostri* is plural. One son is singular: *il vostro*.']], '*Vostro* is the possessive of *voi*, like *tuo* is for *tu*.'),
        mc('Loro vendono ___ casa. (They sell their house.)', 'la loro', [['la sua', '*Suo* is for one owner. Several owners take *loro*.'], ['il loro', '*casa* is feminine: *la loro*.'], ['le loro', '*Le loro* is plural. One house is singular: *la loro*.']], '*Loro* never changes: *il loro, la loro, i loro, le loro*. Only the article changes.'),
        tb('Our car is new', 'La nostra macchina è nuova', ['il', 'nostro', 'vostra', 'le'], [['Il nostro macchina è nuova', '*macchina* is feminine: *la nostra*.']]),
        tt('Their friends are Italian', ['I loro amici sono italiani'], [['I suoi amici sono italiani', '*Suoi* means his or her. For several owners (they) you use *loro*.'], ['Le loro amici sono italiani', '*Amici* is masculine plural: *i loro*, not *le loro*.']]),
        tt('Il vostro cane è nero', ['Your dog is black'], [], 'it-en'),
        match(['il nostro libro', 'our book'], ['la vostra casa', 'your house (voi)'], ['i loro amici', 'their friends'], ['le nostre borse', 'our bags'], ['la loro macchina', 'their car']),
        mc('___ genitori sono simpatici. (Their parents are nice.)', 'I loro', [['Le loro', '*Genitori* is masculine plural: *i loro*.'], ['I suoi', 'There are several owners (they), so *loro*, not *suoi*.'], ['Il loro', '*Genitori* is plural: *i loro*.']], null, true),
        tt('Our bags are new', ['Le nostre borse sono nuove'], [['I nostri borse sono nuove', '*Borse* is feminine plural: *le nostre*.'], ['Le nostra borse sono nuove', 'The possessive must also be plural: *nostre*.']]),
        tb('Your children are here (you all)', 'I vostri figli sono qui', ['le', 'vostre', 'tuoi', 'nostri'], [['Le vostre figli sono qui', '*Figli* is masculine plural: *i vostri*.']]),
        mc('Noi parliamo con ___ amici. (We speak with our friends.)', 'i nostri', [['le nostre', 'Male or mixed friends are masculine plural: *i nostri*.'], ['il nostro', 'One friend would be *il nostro amico*. Here *amici* is plural.'], ['i miei', '*Miei* is my. We (noi) speak with *our* friends: *i nostri*.']]),
      ],
    },
    {
      id: 'u10l4',
      title: 'Family: no article for one relative',
      exercises: [
        mc('___ madre è italiana. (My mother is Italian.)', 'Mia', [['La mia', 'With one singular family member and no other adjective, Italian drops the article: *mia madre*.'], ['Il mio', '*madre* is feminine: *mia*, and no article is needed.'], ['Mio', '*Madre* is feminine, so *mia*, not *mio*.']], 'The article is dropped only for a singular relative with no extra adjective: *mia madre*, but *la mia mamma* (affectionate form) and *la mia sorella maggiore* (with an adjective).', true),
        mc('___ fratello abita a Napoli. (My brother lives in Naples.)', 'Mio', [['Il mio', 'A singular relative takes no article: *mio fratello*.'], ['Mia', '*Fratello* is masculine: *mio*.'], ['I miei', 'One brother is singular: *mio fratello*.']], null, true),
        mc('___ fratelli abitano a Napoli. (My brothers live in Naples.)', 'I miei', [['Miei', 'With plural relatives the article comes back: *i miei fratelli*.'], ['Mio', 'Plural relatives need a plural possessive and the article: *i miei*.'], ['Le mie', '*Fratelli* is masculine plural: *i miei*.']], 'In the plural the article returns: *i miei genitori, le mie sorelle*.', true),
        mc('___ sorella piccola ha dieci anni. (My little sister is ten.)', 'La mia', [['Mia', 'When there is an extra adjective (*piccola*), the article stays: *la mia sorella piccola*.'], ['Il mio', '*Sorella* is feminine: *la mia*.'], ['Le mie', 'One sister is singular: *la mia*.']], null, true),
        mc('___ padre è medico. (Their father is a doctor.)', 'Il loro', [['Loro', '*Loro* is the exception: it keeps the article even with one relative: *il loro padre*.'], ['Suo', '*Suo* means his or her. For several owners you need *loro*.'], ['I loro', 'One father is singular: *il loro padre*.']], '*Loro* always keeps the article, even with a single relative: *il loro padre*.', true),
        tb('My sister is a doctor', 'Mia sorella è medico', ['la', 'mio', 'sua', 'medica'], [['La mia sorella è medico', 'One relative, no extra adjective: drop the article. *Mia sorella*.']]),
        tt('My parents are Italian', ['I miei genitori sono italiani'], [['Miei genitori sono italiani', 'With plural relatives, keep the article: *i miei genitori*.'], ['Mio genitori sono italiani', '*Genitori* is plural: *i miei genitori*.']]),
        tt('Your brother is nice (tu)', ['Tuo fratello è simpatico'], [['Il tuo fratello è simpatico', 'One brother, no adjective before the noun: no article. *Tuo fratello*.']]),
        tt('Mia madre è simpatica', ['My mother is nice'], [], 'it-en'),
        match(['mia madre', 'my mother'], ['mio padre', 'my father'], ['i miei genitori', 'my parents'], ['le mie sorelle', 'my sisters'], ['tuo fratello', 'your brother']),
        tb('Our parents live in Rome', 'I nostri genitori abitano a Roma', ['nostro', 'le', 'a', 'in', 'loro'], [['Nostri genitori abitano a Roma', 'Plural relatives keep the article: *i nostri genitori*.']]),
        mc('Maria ama ___ famiglia. (Maria loves her family.)', 'la sua', [['sua', '*Famiglia* is one word for the whole family, not a single relative, so it keeps the article: *la sua famiglia*.'], ['il suo', '*famiglia* is feminine: *la sua*.'], ['la loro', 'Maria is one owner, so *sua*, not *loro*.']], null, true),
      ],
    },
    {
      id: 'u10l5',
      title: 'Mixed practice: whose is it?',
      exercises: [
        mc('Questa è ___ borsa. (This is my bag.)', 'la mia', [['il mio', '*borsa* is feminine: *la mia*.'], ['le mie', '*Le mie* is plural. One bag is singular: *la mia*.'], ['mia', 'Only a singular relative drops the article. *Borsa* is an object, so *la mia*.']]),
        mc('Quella è ___ macchina. (That is her car.)', 'la sua', [['il suo', '*Macchina* is feminine: *la sua*. The gender follows the car, not the woman.'], ['la tua', '*Tua* means your. For her car it is *sua*.'], ['la loro', '*Loro* is for several owners. One woman takes *sua*.']], null, true),
        mc('Questi sono ___ libri. (These are our books.)', 'i nostri', [['le nostre', '*Libri* is masculine plural: *i nostri*.'], ['il nostro', '*Libri* is plural.'], ['i loro', '*Loro* means their. We (noi) own them: *nostri*.']], null, true),
        mc('Dove sono ___ chiavi? (Where are your keys? You speak to one person.)', 'le tue', [['i tuoi', '*Chiavi* is feminine plural: *le tue*.'], ['le vostre', '*Vostre* is for several people. One person takes *tue*.'], ['la tua', '*La tua* is singular. *Chiavi* is plural: *le tue*.']], null, true),
        tb('My brother has a dog', 'Mio fratello ha un cane', ['il', 'mia', 'una', 'cani'], [['Il mio fratello ha un cane', 'One relative, no adjective: no article. *Mio fratello*.']]),
        tt('Their house is big', ['La loro casa è grande'], [['La sua casa è grande', '*Sua* is for one owner. Several owners (they) take *loro*.'], ['Loro casa è grande', '*Loro* is the exception: it keeps the article. *La loro casa*.']]),
        tt('Our parents have a house in Milan', ['I nostri genitori hanno una casa a Milano'], [['Nostri genitori hanno una casa a Milano', 'Plural relatives keep the article: *i nostri genitori*.'], ['I nostri genitori hanno una casa in Milano', 'Cities take *a*: *a Milano*.']]),
        tt('La loro macchina è nuova', ['Their car is new'], [], 'it-en'),
        match(['i miei amici', 'my friends'], ['la sua casa', 'his/her house'], ['le nostre borse', 'our bags'], ['il vostro cane', 'your dog (voi)'], ['mia madre', 'my mother']),
        tb('I speak with my friends', 'Parlo con i miei amici', ['le', 'mie', 'tuoi', 'mangio'], [['Parlo con miei amici', 'The article is still needed with plural people: *i miei amici*.']]),
        mc('Marco e Anna vendono ___ casa. (Marco and Anna sell their house.)', 'la loro', [['la sua', 'Two owners, so *loro*, not *sua*.'], ['il loro', '*casa* is feminine: *la loro*.'], ['le loro', 'One house is singular: *la loro*.']], null, true),
        tt('My friend (male) is here and her friend (female) is here', ['Il mio amico è qui e la sua amica è qui'], [['Il mio amica è qui e la sua amica è qui', '*Amico* is a man, so *il mio amico*. *Amica* is the feminine form.'], ['Il mio amico è qui e il suo amica è qui', '*Amica* is feminine: *la sua amica*. The possessive copies the friend, not the owner.']]),
      ],
    },
  ],
  vocab: [
    { it: 'mio', en: 'my (m.)' }, { it: 'mia', en: 'my (f.)' }, { it: 'miei', en: 'my (m. pl.)' }, { it: 'mie', en: 'my (f. pl.)' },
    { it: 'tuo', en: 'your (m.)' }, { it: 'tua', en: 'your (f.)' }, { it: 'tuoi', en: 'your (m. pl.)' }, { it: 'tue', en: 'your (f. pl.)' },
    { it: 'suo', en: 'his/her (m.)' }, { it: 'sua', en: 'his/her (f.)' }, { it: 'suoi', en: 'his/her (m. pl.)' }, { it: 'sue', en: 'his/her (f. pl.)' },
    { it: 'nostro', en: 'our' }, { it: 'vostro', en: 'your (voi)' }, { it: 'loro', en: 'their' },
    { it: 'padre', en: 'father', gender: 'm', plural: 'padri' }, { it: 'madre', en: 'mother', gender: 'f', plural: 'madri' },
    { it: 'genitori', en: 'parents', gender: 'm' }, { it: 'famiglia', en: 'family', gender: 'f', plural: 'famiglie' },
    { it: 'figlio', en: 'son', gender: 'm', plural: 'figli' }, { it: 'borsa', en: 'bag', gender: 'f', plural: 'borse' },
    { it: 'chiave', en: 'key', gender: 'f', plural: 'chiavi' }, { it: 'telefono', en: 'phone', gender: 'm', plural: 'telefoni' },
    { it: 'cane', en: 'dog', gender: 'm', plural: 'cani' }, { it: 'gatto', en: 'cat', gender: 'm', plural: 'gatti' },
    { it: 'macchina', en: 'car', gender: 'f', plural: 'macchine' },
  ],
  glossary: {},
}

// ---------------------------------------------------------------- Unit 11
const refl = {
  mc: (q, c, w, e, h) => mc(q, c, w, e, h),
}
const u11 = {
  id: 'u11',
  order: 11,
  title: 'Reflexive verbs: my daily routine',
  summary: 'mi chiamo, mi alzo, ti vesti; the little word before the verb',
  concept: {
    id: 'reflexive-verbs',
    title: 'Reflexive verbs: my daily routine',
    rule:
      'A reflexive verb is one where the action comes back to the person doing it. In Italian you can spot it by the infinitive ending in **-si** (*alzarsi*, *lavarsi*) and by a small word before the verb that matches the subject: **mi, ti, si, ci, vi, si**. Italian treats getting up, washing and dressing as things you do *to yourself*, so it says *mi alzo* (I raise myself) where English just says "I get up". The endings are the normal -are/-ere/-ire ones; the only new thing is that little word, and it comes right before the verb.',
    examples: [
      { it: '**Mi chiamo** Anna.', en: 'My name is Anna. (literally: I call myself Anna)' },
      { it: '**Ti svegli** presto.', en: 'You wake up early.' },
      { it: 'Marco **si alza** alle sette.', en: 'Marco gets up at seven.' },
      { it: '**Ci vestiamo** e andiamo al lavoro.', en: 'We get dressed and go to work.' },
      { it: 'Loro **si divertono**.', en: 'They have fun.' },
    ],
    compare:
      'English hides the "myself": I get up, I wash, I get dressed. Italian says it out loud: *mi alzo, mi lavo, mi vesto*. And where English says "my name is", Italian says "I call myself": *mi chiamo*.',
    table: {
      headers: ['', 'alzarsi (get up)', 'vestirsi (get dressed)'],
      rows: [
        ['io', '**mi** alzo', '**mi** vesto'],
        ['tu', '**ti** alzi', '**ti** vesti'],
        ['lui/lei', '**si** alza', '**si** veste'],
        ['noi', '**ci** alziamo', '**ci** vestiamo'],
        ['voi', '**vi** alzate', '**vi** vestite'],
        ['loro', '**si** alzano', '**si** vestono'],
      ],
    },
  },
  lessons: [
    {
      id: 'u11l1',
      title: 'Mi chiamo: chiamarsi',
      exercises: [
        mc('Io ___ Marco. (My name is Marco.)', 'mi chiamo', [['chiamo', 'The reflexive verb needs *mi*: *mi chiamo*. Without it you would be calling someone else.'], ['ti chiami', '*ti chiami* goes with *tu* (your name is). With *io* it is *mi chiamo*.'], ['si chiama', '*si chiama* goes with lui/lei. With *io* it is *mi chiamo*.']], '*Chiamarsi* literally means "to call oneself": *mi chiamo Marco* = "I call myself Marco".'),
        mc('Tu ___ Anna? (Is your name Anna?)', 'ti chiami', [['mi chiami', '*mi* goes with *io*. With *tu* the little word is *ti*.'], ['si chiama', '*si chiama* is lui/lei. With *tu* it is *ti chiami*.'], ['ti chiama', '*Chiama* is the lui/lei ending. With *tu* it is *ti chiami*.']]),
        mc('Lei ___ Giulia. (Her name is Giulia.)', 'si chiama', [['ti chiama', '*ti* goes with *tu*. For lui/lei it is *si*.'], ['si chiami', 'The ending *-i* is for *tu*. For lei it is *-a*: *si chiama*.'], ['mi chiama', '*mi* goes with *io*. For lei it is *si chiama*.']]),
        mc('Noi ___ Rossi. (Our surname is Rossi.)', 'ci chiamiamo', [['si chiamano', '*si chiamano* is for *loro*. With *noi* it is *ci chiamiamo*.'], ['ci chiamate', '*chiamate* is the *voi* ending. With *noi* it is *chiamiamo*.'], ['mi chiamiamo', '*mi* goes with *io*. With *noi* it is *ci*.']]),
        tb('My name is Luca', 'Mi chiamo Luca', ['ti', 'chiami', 'chiamo', 'si'], [['Chiamo Luca', 'You need *mi*: *mi chiamo*. Without it the verb means "I call Luca".'], ['Mi chiami Luca', '*chiami* is the *tu* ending. With *io* it is *chiamo*.']]),
        tt('What is your name? (tu)', ['Come ti chiami'], [['Come chiami', 'You need *ti*: *come ti chiami*.'], ['Come si chiami', '*si* is for lui/lei. With *tu* use *ti*.']], 'en-it', 'The question word is *come* ("how"): "How do you call yourself?"'),
        tt('Come ti chiami', ['What is your name', "What's your name"], [], 'it-en'),
        tt('His name is Paolo', ['Si chiama Paolo', 'Lui si chiama Paolo'], [['Ti chiama Paolo', '*ti* is for *tu*. For lui it is *si chiama*.']]),
        match(['mi chiamo', 'my name is'], ['ti chiami', 'your name is'], ['si chiama', 'his/her name is'], ['ci chiamiamo', 'our names are'], ['si chiamano', 'their names are']),
        mc('Loro ___ Bianchi. (Their surname is Bianchi.)', 'si chiamano', [['si chiama', '*si chiama* is one person. *Loro* is several: *si chiamano*.'], ['ci chiamano', '*ci* goes with *noi*. With *loro* it is *si*.'], ['vi chiamate', '*vi chiamate* is for *voi*.']]),
        tb('Their names are Anna and Marco', 'Si chiamano Anna e Marco', ['si', 'chiama', 'ci', 'chiamiamo'], [['Si chiama Anna e Marco', 'Two people, so the verb is plural: *si chiamano*.']]),
        mc('Voi ___ Maria e Luca? (Are your names Maria and Luca?)', 'vi chiamate', [['ti chiamate', '*ti* is for one person. With *voi* it is *vi*.'], ['si chiamano', 'That is *loro*. With *voi* it is *vi chiamate*.'], ['vi chiamiamo', '*chiamiamo* is the *noi* ending. For *voi* it is *chiamate*.']]),
      ],
    },
    {
      id: 'u11l2',
      title: 'Svegliarsi and alzarsi',
      exercises: [
        mc('Io ___ alle sette. (I wake up at seven.)', 'mi sveglio', [['sveglio', 'Without *mi* the verb would mean "I wake someone else up". You need the reflexive word: *mi sveglio*.'], ['ti svegli', '*ti svegli* is the *tu* form. With *io* it is *mi sveglio*.'], ['si sveglia', '*si sveglia* is lui/lei. With *io* it is *mi sveglio*.']], 'Plain *svegliare* means to wake someone up. *Svegliarsi* means to wake up yourself.'),
        mc('Tu ___ presto. (You get up early.)', 'ti alzi', [['mi alzo', '*mi alzo* is for *io*. With *tu*: *ti alzi*.'], ['si alza', '*si alza* is lui/lei. With *tu*: *ti alzi*.'], ['ti alza', 'The ending is wrong: *tu* takes *-i*, so *ti alzi*.']]),
        mc('Marco ___ tardi. (Marco wakes up late.)', 'si sveglia', [['ti svegli', '*ti svegli* is for *tu*. Marco is *lui*: *si sveglia*.'], ['si svegliano', '*si svegliano* is for several people. Marco is one person: *si sveglia*.'], ['mi sveglia', '*mi* is for *io*. Marco takes *si*.']]),
        mc('Noi ___ alle otto. (We get up at eight.)', 'ci alziamo', [['si alzano', 'That is *loro*. With *noi* it is *ci alziamo*.'], ['vi alzate', 'That is *voi*. With *noi* it is *ci alziamo*.'], ['mi alziamo', '*mi* is for *io*. For *noi* it is *ci*.']]),
        tb('I wake up early', 'Mi sveglio presto', ['ti', 'sveglia', 'tardi', 'alzo'], [['Sveglio presto', 'The reflexive *mi* is missing: *mi sveglio presto*.'], ['Mi sveglia presto', '*sveglia* is the lui/lei ending. With *io* it is *sveglio*.']]),
        tt('She gets up at seven', ['Si alza alle sette', 'Lei si alza alle sette'], [['Si alzi alle sette', 'For lei the ending is *-a*: *si alza*.'], ['Alza alle sette', 'You need the reflexive word *si*: *si alza*.']]),
        tt('Ti alzi presto?', ['Do you get up early', 'Are you getting up early', 'Do you get up early?'], [], 'it-en'),
        match(['mi sveglio', 'I wake up'], ['ti alzi', 'you get up'], ['si sveglia', 'he/she wakes up'], ['ci alziamo', 'we get up'], ['si alzano', 'they get up']),
        mc('Voi ___ alle sei? (Do you all wake up at six?)', 'vi svegliate', [['ti svegli', 'That is for one person (*tu*). With *voi* it is *vi svegliate*.'], ['si svegliano', 'That is *loro*. With *voi*: *vi svegliate*.'], ['ci svegliamo', 'That is *noi*. With *voi*: *vi svegliate*.']]),
        tb('We get up late', 'Ci alziamo tardi', ['mi', 'alzano', 'presto', 'si'], [['Alziamo tardi', 'You need *ci*: *ci alziamo tardi*.']]),
        mc('Loro ___ alle sette e mezza. (They get up at half past seven.)', 'si alzano', [['si alza', 'That is one person. *Loro* is several: *si alzano*.'], ['ci alzano', '*ci* is for *noi*. With *loro* it is *si*.'], ['vi alzano', '*vi* is for *voi*. With *loro* it is *si*.']]),
        tt('They wake up early', ['Si svegliano presto', 'Loro si svegliano presto'], [['Si sveglia presto', '*Loro* is plural: *si svegliano*.']]),
      ],
    },
    {
      id: 'u11l3',
      title: 'Lavarsi and vestirsi',
      exercises: [
        mc('Io ___ la mattina. (I wash in the morning.)', 'mi lavo', [['lavo', 'Without *mi* it means washing something else. For yourself: *mi lavo*.'], ['ti lavi', 'That is the *tu* form: *ti lavi*. With *io* it is *mi lavo*.'], ['si lava', 'That is lui/lei. With *io* it is *mi lavo*.']], '*Lavare* is to wash something (*lavo la macchina*). *Lavarsi* is to wash yourself.'),
        mc('Tu ___ in fretta. (You get dressed in a hurry.)', 'ti vesti', [['mi vesto', '*mi vesto* is for *io*. With *tu*: *ti vesti*.'], ['si veste', '*si veste* is lui/lei. With *tu*: *ti vesti*.'], ['ti vesto', 'The ending is for *io*. With *tu*: *-i*, so *ti vesti*.']], '*Vestirsi* is an -ire verb, so *tu* ends in *-i* and *lui/lei* in *-e*: ti vesti, si veste.'),
        mc('Lei ___ prima di uscire. (She gets dressed before going out.)', 'si veste', [['si vesta', '*Vestirsi* is an -ire verb. The lui/lei ending is *-e*: *si veste*.'], ['ti veste', '*ti* is for *tu*. For lei it is *si*.'], ['si vestono', '*si vestono* is for several people.']]),
        mc('Noi ___ la sera. (We wash in the evening.)', 'ci laviamo', [['si lavano', 'That is for *loro*. With *noi*: *ci laviamo*.'], ['vi lavate', 'That is for *voi*. With *noi*: *ci laviamo*.'], ['mi laviamo', '*mi* is for *io*. For *noi* it is *ci*.']]),
        tb('I get dressed quickly', 'Mi vesto in fretta', ['ti', 'veste', 'lavo', 'presto'], [['Vesto in fretta', 'You need *mi*: *mi vesto*.'], ['Mi veste in fretta', '*veste* is the lui/lei form. With *io*: *vesto*.']]),
        tt('He washes before dinner', ['Si lava prima di cena', 'Lui si lava prima di cena'], [['Ti lava prima di cena', '*ti* is for *tu*. For lui it is *si lava*.']]),
        tt('Ci vestiamo e andiamo al lavoro', ['We get dressed and go to work', 'We get dressed and we go to work'], [], 'it-en'),
        match(['mi lavo', 'I wash'], ['ti vesti', 'you get dressed'], ['si lava', 'he/she washes'], ['ci vestiamo', 'we get dressed'], ['si vestono', 'they get dressed']),
        mc('Voi ___ prima di cena? (Do you all wash before dinner?)', 'vi lavate', [['ti lavi', 'That is for one person. With *voi*: *vi lavate*.'], ['ci laviamo', 'That is for *noi*. With *voi*: *vi lavate*.'], ['si lavano', 'That is for *loro*. With *voi*: *vi lavate*.']]),
        tb('They get dressed in the morning', 'Si vestono la mattina', ['si', 'veste', 'vestite', 'sera'], [['Si veste la mattina', '*Loro* is plural: *si vestono*.']]),
        tt('You get dressed late (voi)', ['Vi vestite tardi', 'Voi vi vestite tardi'], [['Ti vesti tardi', '*ti vesti* is for one person. With *voi*: *vi vestite*.']]),
        mc('Maria ___ e poi esce. (Maria gets dressed and then goes out.)', 'si veste', [['si lava', '*lavarsi* is to wash. To get dressed, *vestirsi*: *si veste*.'], ['mi vesto', '*mi* is for *io*. Maria is she: *si veste*.'], ['ti vesti', '*ti* is for *tu*. Maria is she: *si veste*.']], null, true),
      ],
    },
    {
      id: 'u11l4',
      title: 'My day: times and how often',
      exercises: [
        mc('Mi alzo ___ le sette. (I get up at seven.)', 'alle', [['a', 'Clock times need the articulated form *alle*: *alle sette*. *A* alone is not used with hours.'], ['dalle', '*Dalle* means "from the". For "at seven" it is *alle sette*.'], ['nelle', '*Nelle* means "in the". For "at seven" it is *alle sette*.']], 'Hours take *a + le*: *alle sette*. Only one o\'clock is singular: *all\'una*.'),
        mc('Di solito mi sveglio ___. (I usually wake up early.)', 'presto', [['tardi', '*Tardi* means late. The English says early: *presto*.'], ['sempre', '*Sempre* means always. The English says early: *presto*.'], ['mai', '*Mai* means never. The English says early: *presto*.']], null, true),
        mc('Mi vesto ___ in fretta. (I always get dressed in a hurry.)', 'sempre', [['mai', '*Mai* means never.'], ['presto', '*Presto* means early or soon, not always.'], ['tardi', '*Tardi* means late, not always.']], '*Sempre* usually goes straight after the verb or before it: *mi vesto sempre in fretta*.', true),
        mc('Io ___ mai prima delle otto. (I never get up before eight.)', 'non mi alzo', [['mi alzo non', 'In Italian *non* goes before the verb, and the reflexive word stays attached: *non mi alzo*.'], ['mi non alzo', '*Non* comes first, before *mi*: *non mi alzo*.'], ['non alzo', 'The reflexive *mi* is still needed after *non*: *non mi alzo*.']], 'Negative with a reflexive verb: *non* goes first, then the little word, then the verb: *non mi alzo mai*.'),
        tb('I get up at seven', 'Mi alzo alle sette', ['a', 'sette', 'sveglio', 'dalle'], [['Mi alzo a sette', 'For clock times use *alle*: *alle sette*.']]),
        tt('What time do you get up? (tu)', ['A che ora ti alzi'], [['Che ora ti alzi', 'You need *a*: *a che ora*. It means "at what time".'], ['A che ora alzi', 'You need the reflexive word: *ti alzi*.']]),
        tt('A che ora si sveglia Marco?', ['What time does Marco wake up', 'At what time does Marco wake up', 'What time does Marco wake up?'], [], 'it-en'),
        match(['presto', 'early'], ['tardi', 'late'], ['sempre', 'always'], ['mai', 'never'], ['di solito', 'usually']),
        mc('La sera mi addormento ___. (In the evening I fall asleep late.)', 'tardi', [['presto', 'The English says late: *tardi*.'], ['sempre', 'That would say "always". The English says late.'], ['alle', '*Alle* needs a time after it, like *alle dieci*.']], null, true),
        tb('We usually get up at eight', 'Di solito ci alziamo alle otto', ['mi', 'alzo', 'a', 'sette'], [['Di solito alziamo alle otto', 'You need *ci*: *ci alziamo*.']]),
        tt('She never gets up early', ['Non si alza mai presto', 'Lei non si alza mai presto'], [['Si non alza mai presto', '*Non* comes first: *non si alza*.'], ['Non alza mai presto', 'You need *si*: *non si alza*.']]),
        mc('Quando ___ la mattina? (When do you wake up in the morning?)', 'ti svegli', [['mi sveglio', '*Mi sveglio* is "I wake up". For "you" it is *ti svegli*.'], ['si sveglia', '*si sveglia* is he/she. With *tu*: *ti svegli*.'], ['ti sveglia', 'The ending is *-i* for *tu*: *ti svegli*.']]),
      ],
    },
    {
      id: 'u11l5',
      title: 'Mixed: divertirsi, sentirsi, riposarsi',
      exercises: [
        mc('Io ___ bene oggi. (I feel well today.)', 'mi sento', [['sento', 'Without *mi* it means "I hear". To say how you feel you need *mi sento*.'], ['ti senti', '*ti senti* is for *tu*. With *io*: *mi sento*.'], ['si sente', '*si sente* is lui/lei. With *io*: *mi sento*.']], '*Sentire* means to hear; *sentirsi* means to feel (inside): *mi sento stanco*, "I feel tired".'),
        mc('Noi ___ molto alla festa. (We have a lot of fun at the party.)', 'ci divertiamo', [['si divertono', 'That is *loro*. With *noi*: *ci divertiamo*.'], ['vi divertite', 'That is *voi*. With *noi*: *ci divertiamo*.'], ['mi diverto', 'That is *io*. With *noi*: *ci divertiamo*.']], '*Divertirsi* literally means to amuse yourself, so "to have fun".'),
        mc('Lui ___ dopo il lavoro. (He rests after work.)', 'si riposa', [['ti riposi', '*ti* is for *tu*. For lui: *si riposa*.'], ['si riposano', 'That is for several people. *Lui* is one: *si riposa*.'], ['mi riposo', '*mi* is for *io*. For lui: *si riposa*.']]),
        mc('Tu ___ stanco? (Do you feel tired?)', 'ti senti', [['mi sento', '*mi sento* is "I feel". For *tu*: *ti senti*.'], ['si sente', 'That is lui/lei. For *tu*: *ti senti*.'], ['ti sente', 'The *tu* ending is *-i*: *ti senti*.']]),
        tb('I have fun with my friends', 'Mi diverto con i miei amici', ['ti', 'diverti', 'le', 'mie'], [['Diverto con i miei amici', 'You need *mi*: *mi diverto*.']]),
        tt('We rest on Sunday', ['Ci riposiamo la domenica', 'Ci riposiamo domenica'], [['Riposiamo la domenica', 'You need *ci*: *ci riposiamo*.']]),
        tt('Si divertono molto', ['They have a lot of fun', 'They have lots of fun', 'They have a lot of fun.'], [], 'it-en'),
        match(['mi sento bene', 'I feel well'], ['ti diverti', 'you have fun'], ['si riposa', 'he/she rests'], ['ci addormentiamo', 'we fall asleep'], ['si sentono stanchi', 'they feel tired']),
        mc('Voi ___ a casa? (Do you rest at home?)', 'vi riposate', [['ti riposi', 'That is for one person. With *voi*: *vi riposate*.'], ['ci riposiamo', 'That is *noi*. With *voi*: *vi riposate*.'], ['si riposano', 'That is *loro*. With *voi*: *vi riposate*.']]),
        tb('She falls asleep late', 'Si addormenta tardi', ['mi', 'addormento', 'presto', 'sveglia'], [['Addormenta tardi', 'You need *si*: *si addormenta*.']]),
        tt('I do not feel well', ['Non mi sento bene', 'Io non mi sento bene'], [['Mi non sento bene', '*Non* comes first: *non mi sento*.'], ['Non sento bene', 'Without *mi*, *sento* means "I hear". You need *non mi sento bene*.']]),
        mc('Marco e Anna ___ sempre alle dieci. (Marco and Anna always fall asleep at ten.)', 'si addormentano', [['si addormenta', 'Two people: *si addormentano*.'], ['ci addormentano', '*ci* goes with *noi*. With *loro* it is *si*.'], ['vi addormentate', 'That is *voi*. For two other people: *si addormentano*.']]),
      ],
    },
  ],
  vocab: [
    { it: 'chiamarsi', en: 'to be called' }, { it: 'svegliarsi', en: 'to wake up' }, { it: 'alzarsi', en: 'to get up' },
    { it: 'lavarsi', en: 'to wash (oneself)' }, { it: 'vestirsi', en: 'to get dressed' }, { it: 'divertirsi', en: 'to have fun' },
    { it: 'sentirsi', en: 'to feel' }, { it: 'riposarsi', en: 'to rest' }, { it: 'addormentarsi', en: 'to fall asleep' },
    { it: 'presto', en: 'early / soon' }, { it: 'tardi', en: 'late' }, { it: 'sempre', en: 'always' }, { it: 'mai', en: 'never' },
    { it: 'di solito', en: 'usually' }, { it: 'mattina', en: 'morning', gender: 'f', plural: 'mattine' }, { it: 'sera', en: 'evening', gender: 'f', plural: 'sere' },
    { it: 'in fretta', en: 'in a hurry' }, { it: 'festa', en: 'party', gender: 'f', plural: 'feste' }, { it: 'stanco', en: 'tired' },
  ],
  glossary: {},
}

// ---------------------------------------------------------------- Unit 12
const u12 = {
  id: 'u12',
  order: 12,
  title: 'Passato prossimo: what I did',
  summary: 'ho mangiato, hai capito, abbiamo finito; fatto, letto, visto',
  concept: {
    id: 'passato-prossimo',
    title: 'Passato prossimo: what I did',
    rule:
      'The passato prossimo talks about things that happened and are finished. It is built from two pieces: the present of **avere** (*ho, hai, ha, abbiamo, avete, hanno*) plus a **past participle**. The participle replaces the infinitive ending: **-are → -ato** (parlare → parlato), **-ere → -uto** (vendere → venduto), **-ire → -ito** (dormire → dormito). With *avere* the participle never changes, so all the information about who did it is carried by *avere*. A few verbs of movement and state (andare, arrivare, uscire, essere) use *essere* instead, and then the participle agrees with the subject; those come in the last lesson.',
    examples: [
      { it: '**Ho mangiato** una pizza.', en: 'I ate a pizza. / I have eaten a pizza.' },
      { it: '**Hai parlato** con Marco?', en: 'Did you speak to Marco?' },
      { it: 'Marco **ha venduto** la macchina.', en: 'Marco sold the car.' },
      { it: '**Abbiamo dormito** bene.', en: 'We slept well.' },
      { it: 'Loro **hanno capito**.', en: 'They understood.' },
    ],
    compare:
      'English has two past forms: "I ate" and "I have eaten". The passato prossimo covers both: *ho mangiato* is "I ate" and "I have eaten". Italian builds it from "have" + participle, just like the English "I have eaten", but uses it for completed past actions in general.',
    table: {
      headers: ['', 'parlare', 'vendere', 'dormire'],
      rows: [
        ['io', '**ho** parlato', '**ho** venduto', '**ho** dormito'],
        ['tu', '**hai** parlato', '**hai** venduto', '**hai** dormito'],
        ['lui/lei', '**ha** parlato', '**ha** venduto', '**ha** dormito'],
        ['noi', '**abbiamo** parlato', '**abbiamo** venduto', '**abbiamo** dormito'],
        ['voi', '**avete** parlato', '**avete** venduto', '**avete** dormito'],
        ['loro', '**hanno** parlato', '**hanno** venduto', '**hanno** dormito'],
      ],
    },
  },
  lessons: [
    {
      id: 'u12l1',
      title: '-are verbs: ho parlato, hai mangiato',
      exercises: [
        mc('Io ___ una pizza. (I ate a pizza.)', 'ho mangiato', [['mangio', '*mangio* is the present ("I eat"). For a finished action use *ho mangiato*.'], ['ha mangiato', '*ha* goes with lui/lei. With *io* it is *ho*.'], ['ho mangiare', 'After *ho* you need the participle, not the infinitive: *mangiato*.']], 'The participle of an -are verb ends in *-ato*: mangiare → mangiato.'),
        mc('Tu ___ con Marco? (Did you speak to Marco?)', 'hai parlato', [['ha parlato', '*ha* is for lui/lei. With *tu* it is *hai*.'], ['hai parlare', 'After *hai* you need the participle: *parlato*.'], ['hai parlati', 'The participle does not change with *avere*: *parlato*.']]),
        mc('Marco ___ tutto il giorno. (Marco worked all day.)', 'ha lavorato', [['hai lavorato', '*hai* is for *tu*. Marco is lui: *ha*.'], ['hanno lavorato', '*hanno* is for several people. Marco is one: *ha*.'], ['ha lavorata', 'With *avere* the participle never changes: *lavorato*.']]),
        mc('Noi ___ la musica. (We listened to the music.)', 'abbiamo ascoltato', [['hanno ascoltato', '*hanno* is for *loro*. With *noi*: *abbiamo*.'], ['avete ascoltato', '*avete* is for *voi*. With *noi*: *abbiamo*.'], ['abbiamo ascoltare', 'You need the participle: *ascoltato*.']]),
        tb('I bought a book', 'Ho comprato un libro', ['hai', 'compro', 'una', 'comprare'], [['Compro un libro', '*compro* is present. For a finished action: *ho comprato*.'], ['Ho comprare un libro', 'After *ho* use the participle: *comprato*.']]),
        tt('You listened to the music (tu)', ['Hai ascoltato la musica', 'Tu hai ascoltato la musica'], [['Ha ascoltato la musica', '*ha* is lui/lei. With *tu*: *hai*.'], ['Hai ascoltare la musica', 'Use the participle: *ascoltato*.']]),
        tt('Ho aspettato un\'ora', ['I waited an hour', 'I waited for an hour', 'I have waited an hour'], [], 'it-en'),
        match(['ho parlato', 'I spoke'], ['hai mangiato', 'you ate'], ['ha lavorato', 'he/she worked'], ['abbiamo comprato', 'we bought'], ['hanno cantato', 'they sang']),
        mc('Loro ___ la cena. (They prepared dinner.)', 'hanno preparato', [['ha preparato', 'That is one person. *Loro* is several: *hanno*.'], ['hanno preparare', 'Use the participle: *preparato*.'], ['avete preparato', '*avete* is for *voi*. With *loro*: *hanno*.']]),
        tb('We watched a film', 'Abbiamo guardato un film', ['hanno', 'guardare', 'avete', 'guardo'], [['Guardiamo un film', '*guardiamo* is present. For a finished action: *abbiamo guardato*.']]),
        tt('They worked yesterday', ['Hanno lavorato ieri', 'Loro hanno lavorato ieri'], [['Ha lavorato ieri', '*Loro* is plural: *hanno lavorato*.']]),
        tt('You all ate pasta (voi)', ['Avete mangiato la pasta', 'Voi avete mangiato la pasta', 'Avete mangiato pasta'], [['Avete mangiate la pasta', 'The participle never changes with *avere*: *mangiato*.']]),
      ],
    },
    {
      id: 'u12l2',
      title: '-ere and -ire verbs: venduto, capito',
      exercises: [
        mc('Marco ___ la macchina. (Marco sold the car.)', 'ha venduto', [['ha vendato', '*Vendere* is an -ere verb, so the participle ends in *-uto*, not *-ato*: *venduto*.'], ['ha vendito', '*-ito* is for -ire verbs. *Vendere* is -ere: *venduto*.'], ['hanno venduto', '*hanno* is plural. Marco is one person: *ha*.']], 'Regular -ere → *-uto*, regular -ire → *-ito*.'),
        mc('Io ___ la lezione. (I understood the lesson.)', 'ho capito', [['ho capuo', '*Capire* is -ire, so the participle ends in *-ito*: *capito*.'], ['ho capato', '*Capire* is -ire, so *-ito*: *capito*.'], ['ha capito', '*ha* is lui/lei. With *io*: *ho*.']]),
        mc('Tu ___ bene? (Did you sleep well?)', 'hai dormito', [['hai dormuto', '*Dormire* is -ire: *-ito*, so *dormito*.'], ['ha dormito', '*ha* is for lui/lei. With *tu*: *hai*.'], ['hai dormire', 'Use the participle: *dormito*.']]),
        mc('Noi ___ il lavoro alle sei. (We finished work at six.)', 'abbiamo finito', [['abbiamo finuto', '*Finire* is -ire: *-ito*, so *finito*.'], ['abbiamo finato', '*Finire* is -ire: *-ito*, so *finito*.'], ['hanno finito', '*hanno* is for *loro*. With *noi*: *abbiamo*.']]),
        tb('I received a message', 'Ho ricevuto un messaggio', ['ricevito', 'hai', 'ricevo', 'ricevere'], [['Ho ricevito un messaggio', '*Ricevere* is -ere, so *-uto*: *ricevuto*.']]),
        tt('She understood everything', ['Ha capito tutto', 'Lei ha capito tutto'], [['Ha capuo tutto', '*Capire* is -ire: *capito*.'], ['Hai capito tutto', '*hai* is *tu*. She is lei: *ha*.']]),
        tt('Ho dormito otto ore', ['I slept eight hours', 'I slept for eight hours'], [], 'it-en'),
        match(['ho venduto', 'I sold'], ['hai capito', 'you understood'], ['ha dormito', 'he/she slept'], ['abbiamo finito', 'we finished'], ['hanno ricevuto', 'they received']),
        mc('Loro ___ la casa. (They sold the house.)', 'hanno venduto', [['hanno vendato', '*Vendere* is -ere: *-uto*.'], ['ha venduto', 'That is one person. *Loro* is several.'], ['avete venduto', '*avete* is for *voi*. With *loro*: *hanno*.']]),
        tb('You understood (voi)', 'Avete capito', ['hai', 'capiti', 'capuo', 'hanno'], [['Avete capiti', 'With *avere* the participle never changes: *capito*.']]),
        tt('We slept well', ['Abbiamo dormito bene', 'Noi abbiamo dormito bene'], [['Abbiamo dormuto bene', '*Dormire* is -ire: *dormito*.']]),
        tt('I had a car', ['Ho avuto una macchina', 'Io ho avuto una macchina'], [['Ho avito una macchina', '*Avere* is -ere, so the participle is *avuto*.']]),
      ],
    },
    {
      id: 'u12l3',
      title: 'Irregular participles: fatto, letto, visto',
      exercises: [
        mc('Io ___ i compiti. (I did my homework.)', 'ho fatto', [['ho fato', '*Fatto* has a double *t*. The irregular participle of *fare* is *fatto*.'], ['ho fare', 'You need the participle: *fatto*.'], ['ho facciuto', '*Fare* is irregular. The participle is *fatto*, not a regular form.']], 'Some very common verbs have irregular participles you just have to learn: fare → fatto, leggere → letto, vedere → visto, prendere → preso, scrivere → scritto, dire → detto.'),
        mc('Tu ___ un libro? (Did you read a book?)', 'hai letto', [['hai leggiuto', '*Leggere* is irregular. The participle is *letto*.'], ['hai leggere', 'You need the participle: *letto*.'], ['ha letto', '*ha* is lui/lei. With *tu*: *hai*.']]),
        mc('Marco ___ un film. (Marco saw a film.)', 'ha visto', [['ha vedeto', '*Vedere* is irregular. The participle is *visto*.'], ['ha vedutto', 'The irregular participle of *vedere* is *visto*.'], ['hai visto', '*hai* is *tu*. Marco is lui: *ha*.']]),
        mc('Noi ___ il treno. (We took the train.)', 'abbiamo preso', [['abbiamo prendato', '*Prendere* is irregular. The participle is *preso*.'], ['abbiamo prenduto', 'The participle of *prendere* is *preso*.'], ['hanno preso', '*hanno* is for *loro*. With *noi*: *abbiamo*.']]),
        tb('I wrote a letter', 'Ho scritto una lettera', ['scrivuto', 'letto', 'scrivo', 'hai'], [['Ho scrivuto una lettera', '*Scrivere* is irregular. The participle is *scritto*.']]),
        tt('She said no', ['Ha detto no', 'Lei ha detto no'], [['Ha dicuto no', '*Dire* is irregular. The participle is *detto*.']]),
        tt('Ho visto Anna ieri', ['I saw Anna yesterday', 'I have seen Anna yesterday'], [], 'it-en'),
        match(['ho fatto', 'I did/made'], ['hai letto', 'you read'], ['ha visto', 'he/she saw'], ['abbiamo preso', 'we took'], ['hanno scritto', 'they wrote']),
        mc('Loro ___ una domanda. (They asked a question: literally "made".)', 'hanno fatto', [['ha fatto', '*Loro* is plural: *hanno*.'], ['hanno fato', 'Double *t*: *fatto*.'], ['hanno fare', 'Use the participle: *fatto*.']], 'Italian says *fare una domanda* ("make a question") where English says "ask a question".', true),
        tb('We read the newspaper', 'Abbiamo letto il giornale', ['hanno', 'leggiuto', 'leggo', 'la'], [['Abbiamo leggiuto il giornale', '*Leggere* is irregular: *letto*.']]),
        tt('You took the bus (tu)', ['Hai preso l\'autobus', 'Tu hai preso l\'autobus'], [['Hai prenduto l\'autobus', 'The participle of *prendere* is *preso*.']]),
        tt('What did you do? (tu)', ['Che cosa hai fatto', 'Cosa hai fatto'], [['Che cosa fai', '*fai* is present ("what do you do"). For the past: *hai fatto*.']]),
      ],
    },
    {
      id: 'u12l4',
      title: 'Yesterday, already, not yet',
      exercises: [
        mc('___ ho mangiato una pizza. (Yesterday I ate a pizza.)', 'Ieri', [['Domani', '*Domani* means tomorrow. The English says yesterday: *ieri*.'], ['Oggi', '*Oggi* means today. The English says yesterday: *ieri*.'], ['Sempre', '*Sempre* means always.']], null, true),
        mc('Ho ___ finito il lavoro. (I have already finished work.)', 'già', [['mai', '*Mai* means never. The English says already: *già*.'], ['ancora', '*Ancora* means still or yet. For "already": *già*.'], ['presto', '*Presto* means early.']], '*Già* goes between *avere* and the participle: *ho già finito*.', true),
        mc('Non ho ___ mangiato. (I have not eaten yet.)', 'ancora', [['già', '*Già* means already. For "not yet": *non... ancora*.'], ['mai', '*Non... mai* means never. For "not yet": *non... ancora*.'], ['sempre', '*Sempre* means always.']], null, true),
        mc('Io ___ mangiato. (I did not eat.)', 'non ho', [['ho non', '*Non* goes in front of the whole verb: *non ho mangiato*.'], ['non sono', 'The helper verb is *avere*: *non ho mangiato*.'], ['non mangio', 'That is present ("I do not eat"). For the past: *non ho mangiato*.']], 'In the passato prossimo, *non* goes before *ho/hai/ha...*: *non ho mangiato*.'),
        tb('I have already eaten', 'Ho già mangiato', ['ancora', 'non', 'mangio', 'mai'], [['Già ho mangiato', '*Già* comes after *ho*, before the participle: *ho già mangiato*.']]),
        tt('I have not eaten yet', ['Non ho ancora mangiato'], [['Ho non ancora mangiato', '*Non* comes first: *non ho ancora mangiato*.'], ['Non ho già mangiato', '*Già* means already. For "yet": *ancora*.']]),
        tt('Ieri sera ho letto un libro', ['Yesterday evening I read a book', 'Last night I read a book', 'Yesterday evening I have read a book'], [], 'it-en'),
        match(['ieri', 'yesterday'], ['ieri sera', 'last night'], ['stamattina', 'this morning'], ['già', 'already'], ['non ancora', 'not yet']),
        mc('Stamattina ___ presto. (This morning I got up early.)', 'mi sono alzato', [['ho alzato', '*Alzarsi* is reflexive and uses *essere* in the past: *mi sono alzato*.'], ['mi alzo', 'That is present. This morning is over, so the past: *mi sono alzato*.'], ['mi ho alzato', 'Reflexive verbs use *essere*, not *avere*: *mi sono alzato*.']], 'Reflexive verbs always take *essere* in the passato prossimo. Learn them as set phrases for now.', true),
        tb('We did not sleep', 'Non abbiamo dormito', ['ho', 'dormiamo', 'hanno', 'dormuto'], [['Abbiamo non dormito', '*Non* comes first: *non abbiamo dormito*.']]),
        tt('You did not understand (tu)', ['Non hai capito', 'Tu non hai capito'], [['Hai non capito', '*Non* goes before *hai*: *non hai capito*.']]),
        tt('She has already seen it', ['Ha già visto', 'Lei ha già visto'], [['Già ha visto', '*Già* sits between *ha* and the participle: *ha già visto*.']]),
      ],
    },
    {
      id: 'u12l5',
      title: 'Movement verbs with essere: sono andato',
      exercises: [
        mc('Io ___ a Roma. (I went to Rome, a man speaking.)', 'sono andato', [['ho andato', '*Andare* uses *essere* in the past: *sono andato*.'], ['sono andata', '*Andata* is the feminine ending. A man says *andato*.'], ['sono andati', '*Andati* is plural. One man: *andato*.']], 'With *essere* the participle agrees with the subject, like an adjective: sono andato (man), sono andata (woman).', true),
        mc('Anna ___ a Roma. (Anna went to Rome.)', 'è andata', [['ha andata', '*Andare* uses *essere*: *è andata*.'], ['è andato', 'Anna is a woman, so the participle ends in *-a*: *andata*.'], ['sono andata', '*sono* is for *io*. Anna is she: *è*.']]),
        mc('Marco e Luca ___ a casa. (Marco and Luca arrived home.)', 'sono arrivati', [['sono arrivato', 'Two people: the participle is plural, *arrivati*.'], ['sono arrivate', '*Arrivate* is feminine plural. Marco and Luca are men: *arrivati*.'], ['hanno arrivati', '*Arrivare* uses *essere*: *sono arrivati*.']]),
        mc('Noi (due donne) ___ al cinema. (We, two women, went out to the cinema: literally "exited".)', 'siamo uscite', [['siamo usciti', '*Usciti* is masculine or mixed plural. Two women: *uscite*.'], ['abbiamo uscito', '*Uscire* uses *essere*: *siamo uscite*.'], ['siamo uscita', 'We are two, so plural: *uscite*.']], null, true),
        tb('I went to Italy (woman speaking)', 'Sono andata in Italia', ['andato', 'ho', 'a', 'sono'], [['Sono andato in Italia', 'A woman uses the feminine participle: *andata*.'], ['Ho andata in Italia', '*Andare* uses *essere*: *sono andata*.']]),
        tt('He arrived late', ['È arrivato tardi', 'Lui è arrivato tardi'], [['Ha arrivato tardi', '*Arrivare* uses *essere*: *è arrivato*.'], ['È arrivata tardi', '*Arrivata* is feminine. He is a man: *arrivato*.']]),
        tt('Siamo andati al mare', ['We went to the sea', 'We went to the beach', 'We went to the seaside'], [], 'it-en'),
        match(['sono andato', 'I went (m.)'], ['sono andata', 'I went (f.)'], ['è arrivato', 'he arrived'], ['è arrivata', 'she arrived'], ['siamo usciti', 'we went out (m.)']),
        mc('Ieri sera ___ a casa presto. (Last night I got home early, woman speaking.)', 'sono tornata', [['sono tornato', 'A woman: *tornata*.'], ['ho tornata', '*Tornare* uses *essere*: *sono tornata*.'], ['sono tornate', '*Tornate* is plural. One woman: *tornata*.']], null, true),
        tb('They went to the cinema (men)', 'Sono andati al cinema', ['andate', 'hanno', 'andato', 'sono'], [['Sono andate al cinema', '*Andate* is feminine. For men: *andati*.']]),
        tt('She went out yesterday', ['È uscita ieri', 'Lei è uscita ieri'], [['Ha uscito ieri', '*Uscire* uses *essere*: *è uscita*.'], ['È uscito ieri', 'She is a woman: *uscita*.']]),
        mc('Lei ___ stanca. (She was tired.)', 'è stata', [['ha stata', '*Essere* uses *essere* itself: *è stata*.'], ['è stato', 'She is a woman: *stata*.'], ['è essuta', 'The participle of *essere* is irregular: *stato / stata*.']], 'The participle of *essere* is *stato*: ieri sono stato a casa ("yesterday I was at home").'),
      ],
    },
  ],
  vocab: [
    { it: 'ieri', en: 'yesterday' }, { it: 'già', en: 'already' }, { it: 'ancora', en: 'still / yet' },
    { it: 'stamattina', en: 'this morning' }, { it: 'ieri sera', en: 'last night' },
    { it: 'compiti', en: 'homework', gender: 'm' }, { it: 'lettera', en: 'letter', gender: 'f', plural: 'lettere' },
    { it: 'giornale', en: 'newspaper', gender: 'm', plural: 'giornali' }, { it: 'treno', en: 'train', gender: 'm', plural: 'treni' },
    { it: 'messaggio', en: 'message', gender: 'm', plural: 'messaggi' }, { it: 'film', en: 'film', gender: 'm' },
    { it: 'cena', en: 'dinner', gender: 'f', plural: 'cene' }, { it: 'musica', en: 'music', gender: 'f' },
  ],
  glossary: {},
}

// ---------------------------------------------------------------- glossary
const DICT = {
  // possessives / nouns
  mio: 'my (m.)', mia: 'my (f.)', miei: 'my (m. pl.)', mie: 'my (f. pl.)', tuo: 'your (m.)', tua: 'your (f.)', tuoi: 'your (m. pl.)', tue: 'your (f. pl.)',
  suo: 'his/her (m.)', sua: 'his/her (f.)', suoi: 'his/her (m. pl.)', sue: 'his/her (f. pl.)', nostro: 'our (m.)', nostra: 'our (f.)', nostri: 'our (m. pl.)', nostre: 'our (f. pl.)',
  vostro: 'your (voi, m.)', vostra: 'your (voi, f.)', vostri: 'your (voi, m. pl.)', vostre: 'your (voi, f. pl.)', loro: 'they / their',
  libro: 'book', libri: 'books', borsa: 'bag', borse: 'bags', casa: 'house, home', case: 'houses', amico: 'friend (m.)', amici: 'friends (m.)', amica: 'friend (f.)', amiche: 'friends (f.)',
  sorella: 'sister', sorelle: 'sisters', fratello: 'brother', fratelli: 'brothers', madre: 'mother', padre: 'father', genitori: 'parents', figlio: 'son', figli: 'children, sons',
  chiave: 'key', famiglia: 'family', macchina: 'car', chiavi: 'keys', telefono: 'phone', cane: 'dog', gatto: 'cat', nome: 'name', qui: 'here', rossa: 'red (f.)', rosso: 'red (m.)',
  nuovo: 'new (m.)', nuova: 'new (f.)', nuovi: 'new (m. pl.)', nuove: 'new (f. pl.)', grande: 'big', piccola: 'small (f.)', piccolo: 'small (m.)', nero: 'black', simpatico: 'nice (m.)', simpatica: 'nice (f.)', simpatici: 'nice (m. pl.)',
  italiano: 'Italian (m.)', italiana: 'Italian (f.)', italiani: 'Italian (m. pl.)', medico: 'doctor', medica: 'doctor (f.)', tavolo: 'table', dieci: 'ten', anni: 'years', ama: 'loves', vendono: 'they sell',
  abitano: 'they live', parliamo: 'we speak', parlo: 'I speak', con: 'with', sul: 'on the', questa: 'this (f.)', questi: 'these', quella: 'that (f.)', dove: 'where', sono: 'I am / they are',
  centro: 'centre', scuola: 'school', questo: 'this (m.)', bello: 'nice, beautiful', milano: 'Milan', roma: 'Rome', napoli: 'Naples',
  // reflexives
  chiamo: 'I call', chiami: 'you call', chiama: 'calls', chiamiamo: 'we call', chiamate: 'you all call', chiamano: 'they call',
  sveglio: 'I wake', svegli: 'you wake', sveglia: 'wakes', svegliamo: 'we wake', svegliate: 'you all wake', svegliano: 'they wake',
  alzo: 'I get up', alzi: 'you get up', alza: 'gets up', alziamo: 'we get up', alzate: 'you all get up', alzano: 'they get up',
  lavo: 'I wash', lavi: 'you wash', lava: 'washes', laviamo: 'we wash', lavate: 'you all wash', lavano: 'they wash',
  vesto: 'I dress', vesti: 'you dress', veste: 'dresses', vestiamo: 'we dress', vestite: 'you all dress', vestono: 'they dress',
  diverto: 'I have fun', diverti: 'you have fun', diverte: 'has fun', divertiamo: 'we have fun', divertite: 'you all have fun', divertono: 'they have fun',
  sento: 'I feel / hear', senti: 'you feel / hear', sente: 'feels / hears', sentono: 'they feel / hear', riposo: 'I rest', riposi: 'you rest', riposa: 'rests', riposiamo: 'we rest', riposate: 'you all rest', riposano: 'they rest',
  addormenta: 'falls asleep', addormento: 'I fall asleep', addormentiamo: 'we fall asleep', addormentano: 'they fall asleep', addormentate: 'you all fall asleep',
  mi: 'myself', ti: 'yourself', si: 'himself / herself / themselves', ci: 'ourselves', vi: 'yourselves',
  chiamarsi: 'to be called', svegliarsi: 'to wake up', alzarsi: 'to get up', lavarsi: 'to wash (oneself)', vestirsi: 'to get dressed', divertirsi: 'to have fun', sentirsi: 'to feel', riposarsi: 'to rest', addormentarsi: 'to fall asleep',
  presto: 'early / soon', tardi: 'late', sempre: 'always', mai: 'never', solito: 'usual', fretta: 'hurry', mattina: 'morning', sera: 'evening', stanco: 'tired', stanca: 'tired (f.)', stanchi: 'tired (pl.)', festa: 'party',
  bene: 'well', molto: 'a lot', alle: 'at the', dalle: 'from the', nelle: 'in the', prima: 'before', dopo: 'after', cena: 'dinner', lavoro: 'work, job', oggi: 'today', domenica: 'Sunday', quando: 'when',
  come: 'how, like', che: 'what, that', cosa: 'thing', ora: 'hour / time', otto: 'eight', sette: 'seven', sei: 'you are / six', dieci_: 'ten', mezza: 'half', uscire: 'to go out', uscire_: '',
  rossi: 'Rossi (surname)', bianchi: 'Bianchi (surname)', marco: 'Marco', anna: 'Anna', luca: 'Luca', giulia: 'Giulia', paolo: 'Paolo', maria: 'Maria', e: 'and', poi: 'then', esce: 'goes out',
  // passato prossimo
  ho: 'I have', hai: 'you have', ha: 'has', abbiamo: 'we have', avete: 'you all have', hanno: 'they have',
  mangiato: 'eaten', parlato: 'spoken', lavorato: 'worked', comprato: 'bought', ascoltato: 'listened to', aspettato: 'waited', preparato: 'prepared', guardato: 'watched', cantato: 'sung',
  venduto: 'sold', capito: 'understood', dormito: 'slept', finito: 'finished', ricevuto: 'received', avuto: 'had', fatto: 'done, made', letto: 'read', visto: 'seen', preso: 'taken', scritto: 'written', detto: 'said',
  andato: 'gone (m.)', andata: 'gone (f.)', andati: 'gone (m. pl.)', andate: 'gone (f. pl.)', arrivato: 'arrived (m.)', arrivata: 'arrived (f.)', arrivati: 'arrived (m. pl.)', arrivate: 'arrived (f. pl.)',
  usciti: 'gone out (m. pl.)', uscite: 'gone out (f. pl.)', uscita: 'gone out (f.)', uscito: 'gone out (m.)', tornata: 'returned (f.)', tornato: 'returned (m.)', stato: 'been (m.)', stata: 'been (f.)', alzato: 'got up (m.)',
  sono_: '', siamo: 'we are', è: 'is',
  ieri: 'yesterday', già: 'already', ancora: 'still, yet', stamattina: 'this morning', compiti: 'homework', lettera: 'letter', giornale: 'newspaper', treno: 'train', messaggio: 'message', film: 'film', musica: 'music', pasta: 'pasta',
  pizza: 'pizza', lezione: 'lesson', tutto: 'everything', ore: 'hours', ora_: '', una: 'a (f.)', un: 'a (m.)', il: 'the (m.)', la: 'the (f.)', le: 'the (f. pl.)', i: 'the (m. pl.)', al: 'to the', cinema: 'cinema', mare: 'sea', no: 'no', musica_: '', autobus: 'bus', domanda: 'question',
  ieri_: '', giorno: 'day', domani: 'tomorrow', tre: 'three', in: 'in', a: 'to, at', di: 'of', per: 'for', non: 'not', del: 'of the', l: 'the', prima_: '', cosa_: '',
}

// Entries that deliberately replace an earlier gloss to add English words learners tap (their, name, quickly, did...).
const FORCE = { loro: 'they, their', nome: 'name, surname', fretta: 'hurry, quickly', mangiato: 'eaten, ate', scritto: 'written, wrote', preso: 'taken, took', fatto: 'done, made, did', andato: 'gone, went (m.)', andata: 'gone, went (f.)', andati: 'gone, went (m. pl.)', andate: 'gone, went (f. pl.)', chiamano: 'they call', parlato: 'spoken, spoke', lavorato: 'worked', visto: 'seen, saw', letto: 'read', detto: 'said' }

// ---------------------------------------------------------------- write
const dir = new URL('../src/content/units/', import.meta.url)
const existing = new Set()
for (const f of readdirSync(dir).filter((x) => x.endsWith('.json') && !/^1[0-2]-/.test(x))) {
  const u = JSON.parse(readFileSync(new URL(f, dir), 'utf8'))
  for (const k of Object.keys(u.glossary ?? {})) existing.add(k.toLowerCase())
}
const tokenize = (s) => (s.toLowerCase().replace(/\*/g, '').match(/[\p{L}]+'?/gu) ?? [])
const files = [['10-possessives.json', u10], ['11-reflexive-verbs.json', u11], ['12-passato-prossimo.json', u12]]
const missing = new Set()
for (const [file, u] of files) {
  const need = new Set()
  const add = (s) => tokenize(s).forEach((t) => need.add(t))
  for (const l of u.lessons) for (const e of l.exercises) {
    if (e.type === 'mc') { add(e.question.replace(/\([^)]*\)/g, ' ')) }
    else if (e.type === 'translate') { if (e.dir === 'it-en') add(e.source); else e.answers.forEach(add) }
    else e.pairs.forEach((p) => add(p.it))
  }
  for (const ex of u.concept.examples) add(ex.it)
  for (const v of u.vocab) add(v.it)
  u.glossary = {}
  for (const t of [...need].sort()) {
    if (existing.has(t) && !FORCE[t]) continue
    if (FORCE[t]) u.glossary[t] = FORCE[t]
    else if (DICT[t]) u.glossary[t] = DICT[t]
    else missing.add(`${u.id}:${t}`)
  }
  if (u.id === 'u11') u.glossary.nome = FORCE.nome // tapped as English 'name' in unit 11
  for (const k of Object.keys(u.glossary)) existing.add(k)
  writeFileSync(new URL(file, dir), JSON.stringify(u, null, 2) + '\n')
}
if (missing.size) console.log('Missing glossary entries:', [...missing].join(' '))
console.log('written', files.map((f) => f[0]).join(', '))
