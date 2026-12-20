export type Verdict = {
  status: 'correct' | 'accent' | 'typo' | 'wrong'
  canonical: string
  note?: string
  why?: string
  /** 'mistake' = matched a documented mistake; 'diff' = generated from the difference to the answer. */
  kind?: 'mistake' | 'diff'
}

const stripAccents = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '')
const clean = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[.,!?;:"«»]/g, '')
    .replace(/'\s+/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
export const fold = (s: string) => stripAccents(clean(s))

function lev(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) dp[0][j] = j
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      )
  return dp[a.length][b.length]
}

/** True when two words differ only in their final letter (aspetta/aspetti, nuovo/nuova). */
const endingOnly = (x: string, y: string) =>
  x.slice(0, -1) === y.slice(0, -1) || x === y.slice(0, -1) || y === x.slice(0, -1)

/**
 * One-letter typo allowed only when the differing word is 5+ letters in both, and the
 * difference is not in the final letter: a changed ending is a grammar error (wrong
 * person, gender or number), not a slip of the finger.
 */
function oneLetterTypo(input: string, target: string): boolean {
  const a = input.split(' ')
  const b = target.split(' ')
  if (a.length !== b.length) return false
  let diffs = 0
  for (let i = 0; i < a.length; i++) {
    if (a[i] === b[i]) continue
    if (a[i].length < 5 || b[i].length < 5) return false
    if (lev(a[i], b[i]) !== 1) return false
    if (endingOnly(a[i], b[i])) return false
    diffs++
  }
  return diffs === 1
}

type Op = { kind: 'sub'; got: string; want: string } | { kind: 'miss'; want: string } | { kind: 'extra'; got: string }

/** Word-level alignment of what the learner typed against one accepted answer. */
function align(got: string[], want: string[]): { ops: Op[]; cost: number } {
  const n = got.length
  const m = want.length
  const dp = Array.from({ length: n + 1 }, (_, i) => [i, ...Array(m).fill(0)])
  for (let j = 1; j <= m; j++) dp[0][j] = j
  const same = (x: string, y: string) => fold(x) === fold(y)
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (same(got[i - 1], want[j - 1]) ? 0 : 1))
  const ops: Op[] = []
  let i = n
  let j = m
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + (same(got[i - 1], want[j - 1]) ? 0 : 1)) {
      if (!same(got[i - 1], want[j - 1])) ops.unshift({ kind: 'sub', got: got[i - 1], want: want[j - 1] })
      i--; j--
    } else if (i > 0 && dp[i][j] === dp[i - 1][j] + 1) {
      ops.unshift({ kind: 'extra', got: got[i - 1] })
      i--
    } else {
      ops.unshift({ kind: 'miss', want: want[j - 1] })
      j--
    }
  }
  return { ops, cost: dp[n][m] }
}

/**
 * Say exactly what is different between the learner's answer and the closest accepted answer,
 * e.g. "You wrote *un*, but it should be *una*". Returns undefined when the answers are too
 * different to point at one or two words.
 */
function describeDiff(input: string, answers: string[]): string | undefined {
  const got = clean(input).split(' ')
  let best: { ops: Op[]; cost: number } | undefined
  for (const a of answers) {
    const r = align(got, clean(a).split(' '))
    if (!best || r.cost < best.cost) best = r
  }
  if (!best || best.ops.length === 0 || best.ops.length > 2) return undefined
  return best.ops
    .map((op) => {
      if (op.kind === 'miss') return `You left out *${op.want}*.`
      if (op.kind === 'extra') return `*${op.got}* is not needed here.`
      const art = (w: string) => (w === 'a' || w === 'an' ? 'indefinite' : w === 'the' ? 'definite' : '')
      const [ga, wa] = [art(fold(op.got)), art(fold(op.want))]
      if (ga && wa && ga !== wa)
        return wa === 'definite'
          ? `You wrote *${op.got}*, but it should be *the*. The Italian has a definite article (*il, lo, la, l', i, gli, le*), which always means "the".`
          : `You wrote *${op.got}*, but it should be *${op.want}*. The Italian has an indefinite article (*un, uno, una, un'*), which means "a" or "an".`
      const close = lev(fold(op.got), fold(op.want)) <= 2 && (endingOnly(fold(op.got), fold(op.want)) || fold(op.got)[0] === fold(op.want)[0])
      return close
        ? `You wrote *${op.got}*, but it should be *${op.want}*. Check the ending: it has to match the gender, number or person.`
        : `You wrote *${op.got}*, but the sentence needs *${op.want}*.`
    })
    .join(' ')
}

const SUBJECT = new Set(['io', 'tu', 'lui', 'lei', 'noi', 'voi', 'loro'])
const LEAD = new Set(['e', 'ma', 'mentre', 'perche', 'perché', 'che', 'se', 'quando', 'e poi'])

/**
 * Italian normally drops subject pronouns. For every accepted answer, also accept
 * versions with a clause-initial subject pronoun removed ("noi siamo medici" ->
 * "siamo medici"). Not dropped: pronouns not starting a clause ("anche io"), or
 * followed by "e" ("io e te"), where the pronoun is not a plain subject.
 */
export function withDroppedSubjects(answer: string): string[] {
  const clauses = answer.split(',')
  let variants: string[][] = [[]]
  for (const clause of clauses) {
    const toks = clause.trim().split(/\s+/)
    const opts = [clause.trim()]
    let i = 0
    while (i < toks.length && LEAD.has(toks[i].toLowerCase())) i++
    const p = toks[i]?.toLowerCase()
    if (p && SUBJECT.has(p) && toks[i + 1] && toks[i + 1].toLowerCase() !== 'e')
      opts.push([...toks.slice(0, i), ...toks.slice(i + 1)].join(' '))
    variants = variants.flatMap((v) => opts.map((o) => [...v, o]))
  }
  return variants.map((v) => v.join(', '))
}

export function checkText(
  input: string,
  rawAnswers: string[],
  mistakes: { wrong: string; why: string }[] = [],
): Verdict {
  const canonical = rawAnswers[0]
  const answers = [...new Set(rawAnswers.flatMap(withDroppedSubjects))]
  const ci = clean(input)
  const fi = fold(input)
  if (!fi) return { status: 'wrong', canonical }

  for (const a of answers) if (clean(a) === ci) return { status: 'correct', canonical: a }
  for (const a of answers)
    if (fold(a) === fi)
      return { status: 'accent', canonical: a, note: `Watch the accent: ${a}` }
  for (const a of answers)
    if (oneLetterTypo(fi, fold(a)))
      return { status: 'typo', canonical: a, note: `Small typo. It's spelled: ${a}` }

  const m = mistakes.find((x) => fold(x.wrong) === fi)
  if (m) return { status: 'wrong', canonical, why: m.why, kind: 'mistake' }
  const diff = describeDiff(input, answers)
  return { status: 'wrong', canonical, why: diff, kind: diff ? 'diff' : undefined }
}
