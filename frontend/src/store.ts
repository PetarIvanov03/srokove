import { addDays, addMonths, isDate, KINDS, today, type Deadline } from './deadlines'

/**
 * Test version: made-up data, kept only in this browser. The real one will keep it in a database that decides itself who
 * sees what. Then only this file changes.
 */
export const ME = 'maria'
const KEY = 'srokove-demo:v1'

function sample(now = today()): Deadline[] {
  const base = { remind: 14, isPrivate: false, owner: 'georgi', note: '' }
  return [
    { ...base, id: 's1', kind: 'vignette', what: 'Голфът', date: addDays(now, -3), remind: 7 },
    { ...base, id: 's2', kind: 'insurance', what: 'Голфът', date: addDays(now, 9), note: 'Полицата е в жабката.' },
    { ...base, id: 's3', kind: 'inspection', what: 'Голфът', date: addDays(now, 24), owner: ME },
    { ...base, id: 's4', kind: 'document', what: 'моята', date: addMonths(now, 4), remind: 60, isPrivate: true, owner: ME },
    { ...base, id: 's5', kind: 'warranty', what: 'Пералнята', date: addMonths(now, 11), remind: 30, owner: ME, note: 'Касовата бележка е снимана в телефона.' },
    { ...base, id: 's6', kind: 'other', what: 'Абонамент за басейна на Ники', date: addDays(now, 30), owner: 'niki' },
  ]
}

const isDeadline = (d: Partial<Deadline> | null): d is Deadline =>
  !!d && typeof d.id === 'string' && !!d.kind && Object.hasOwn(KINDS, d.kind) && typeof d.what === 'string' && isDate(d.date ?? '')

export function load(): Deadline[] {
  try {
    const kept: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (Array.isArray(kept)) return kept.filter(isDeadline)
  } catch { /* a private window or a broken value: start from the sample */ }
  return sample()
}
/** False when the browser keeps nothing, so that the screen can say it. */
export function save(list: Deadline[]) {
  try { localStorage.setItem(KEY, JSON.stringify(list)); return true } catch { return false }
}
export function reset() {
  try { localStorage.removeItem(KEY) } catch { /* nothing kept */ }
  return sample()
}
