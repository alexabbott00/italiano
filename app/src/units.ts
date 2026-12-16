import type { Exercise, Unit } from './types'

const mods = import.meta.glob('./content/units/*.json', { eager: true, import: 'default' })
export const units = (Object.values(mods) as Unit[]).sort((a, b) => a.order - b.order)

export type Located = { key: string; ex: Exercise; unit: Unit; lessonId: string }
export function allExercises(): Located[] {
  return units.flatMap((u) =>
    u.lessons.flatMap((l) => l.exercises.map((ex, i) => ({ key: `${l.id}#${i}`, ex, unit: u, lessonId: l.id }))),
  )
}
