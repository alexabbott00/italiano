import { units } from './units'
import { makeGlossary } from './hints.ts'

export const { glossary, singularOf, toItalian } = makeGlossary(units)
