export type Example = { it: string; en: string }

export type Concept = {
  id: string
  title: string
  rule: string // 2-3 sentences: the rule AND the reason it works
  examples: Example[] // use **bold** to highlight the pattern
  compare?: string // English vs Italian line
  table?: { headers: string[]; rows: string[][] }
}

export type Mistake = { wrong: string; why: string }

type Base = { concept?: string; explanation?: string }

export type MC = Base & {
  type: 'mc'
  prompt: string
  showHint?: boolean // show the English clue by default (only when the answer depends on meaning)
  question: string
  options: string[]
  answer: number
  whyWrong?: Record<string, string> // option text -> reason
}
export type Translate = Base & {
  type: 'translate'
  dir: 'en-it' | 'it-en'
  mode: 'bank' | 'type'
  source: string
  answers: string[]
  bank?: string[] // words incl. distractors (mode bank)
  mistakes?: Mistake[]
}
export type Match = Base & {
  type: 'match'
  prompt: string
  pairs: { it: string; en: string }[]
}
export type Exercise = MC | Translate | Match

export type Lesson = { id: string; title: string; exercises: Exercise[] }
export type VocabItem = { it: string; en: string; gender?: 'm' | 'f'; plural?: string }
export type Unit = {
  id: string
  order: number
  title: string
  summary: string
  concept: Concept
  lessons: Lesson[]
  vocab: VocabItem[]
  glossary?: Record<string, string> // italian word (lowercase, elision keeps apostrophe e.g. "l'") -> English gloss
}

