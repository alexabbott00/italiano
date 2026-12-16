export type Verdict = {
  status: 'correct' | 'accent' | 'typo' | 'wrong'
  canonical: string
  note?: string
  why?: string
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

/** One-letter typo allowed only when the differing word is 5+ letters in both. */
function oneLetterTypo(input: string, target: string): boolean {
  const a = input.split(' ')
  const b = target.split(' ')
  if (a.length !== b.length) return false
  let diffs = 0
  for (let i = 0; i < a.length; i++) {
    if (a[i] === b[i]) continue
    if (a[i].length < 5 || b[i].length < 5) return false
    if (lev(a[i], b[i]) !== 1) return false
    diffs++
  }
  return diffs === 1
}

export function checkText(
  input: string,
  answers: string[],
  mistakes: { wrong: string; why: string }[] = [],
): Verdict {
  const canonical = answers[0]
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
  return { status: 'wrong', canonical, why: m?.why }
}
