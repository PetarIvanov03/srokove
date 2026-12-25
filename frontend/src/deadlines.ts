/** What the app knows about deadlines, without any screen. Dates are plain days, "2027-01-15", with no hour and no zone. */

/** `months`: the usual time until the next one. 0: it differs, so the person chooses the new date. */
export const KINDS = {
  insurance: { name: 'Гражданска', months: 12, remind: 14 },
  vignette: { name: 'Винетка', months: 12, remind: 7 },
  inspection: { name: 'Преглед на кола', months: 12, remind: 14 },
  document: { name: 'Лична карта', months: 0, remind: 60 },
  warranty: { name: 'Гаранция', months: 0, remind: 30 },
  other: { name: 'Друго', months: 0, remind: 14 },
} as const
export type Kind = keyof typeof KINDS
export const REMIND = [3, 7, 14, 30, 60] as const

export interface Deadline {
  id: string
  kind: Kind
  /** The car, the person or the thing: „Голфът“, „Ники“, „Пералнята“. */
  what: string
  date: string
  /** Days before `date` for the reminder in the calendar. */
  remind: number
  /** Only its owner sees a private one. */
  isPrivate: boolean
  owner: string
  note: string
}

const DAY = 86_400_000
const toUtc = (date: string) => Date.parse(`${date}T00:00:00Z`)
const fromUtc = (time: number) => new Date(time).toISOString().slice(0, 10)

/** Today where the phone is. */
export const today = (now = new Date()) => fromUtc(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))
export const isDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(toUtc(value)) && fromUtc(toUtc(value)) === value
export const daysBetween = (from: string, to: string) => Math.round((toUtc(to) - toUtc(from)) / DAY)
export const addDays = (date: string, days: number) => fromUtc(toUtc(date) + days * DAY)

/** 31 January and one month is 28 or 29 February, not a day in March. */
export function addMonths(date: string, months: number) {
  const day = new Date(toUtc(date))
  const first = new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth() + months, 1))
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate()
  return fromUtc(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), Math.min(day.getUTCDate(), last)))
}

/** The date in the form after "Подновено": from the old date, or from today when the old one is long past. */
export function nextDate({ kind, date }: Deadline, now: string) {
  const { months } = KINDS[kind]
  return months ? addMonths(date < addMonths(now, -months) ? now : date, months) : ''
}

export type Group = 'past' | 'soon' | 'later'
export const groupOf = (days: number): Group => (days < 0 ? 'past' : days <= 30 ? 'soon' : 'later')
export const byDate = (a: Deadline, b: Deadline) => a.date.localeCompare(b.date) || a.what.localeCompare(b.what, 'bg')

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`
export function length(days: number) {
  if (days < 60) return count(days, 'ден', 'дни')
  if (days < 730) return count(Math.floor(days / 30.44), 'месец', 'месеца')
  return count(Math.floor(days / 365.25), 'година', 'години')
}
export function inWords(days: number) {
  if (days === 0) return 'изтича днес'
  if (days === 1) return 'изтича утре'
  if (days === -1) return 'изтече вчера'
  return days > 0 ? `след ${length(days)}` : `изтече преди ${length(-days)}`
}

const long = new Intl.DateTimeFormat('bg-BG', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
// Browsers write the short Bulgarian month as a number.
const MONTHS = ['яну', 'фев', 'март', 'апр', 'май', 'юни', 'юли', 'авг', 'септ', 'окт', 'ноем', 'дек']
export const longDate = (date: string) => long.format(toUtc(date))
export const leaf = (date: string) => ({ month: MONTHS[Number(date.slice(5, 7)) - 1] ?? '', day: String(Number(date.slice(8))), year: date.slice(0, 4) })
export const titleOf = (d: Pick<Deadline, 'kind' | 'what'>) => (d.kind === 'other' ? d.what : `${KINDS[d.kind].name}: ${d.what}`)

/** The day for the reminder: `remind` days before, but never in the past. */
export function reminderDay(d: Deadline, now: string) {
  const planned = addDays(d.date, -d.remind), tomorrow = addDays(now, 1)
  return planned > now ? planned : tomorrow
}
const calendarText = (d: Deadline) => ({ title: `${titleOf(d)} (до ${longDate(d.date)})`, details: d.note })

/** Opens Google Calendar with everything filled in. Nothing is saved there until the person does it. */
export function googleLink(d: Deadline, now: string) {
  const day = reminderDay(d, now).replaceAll('-', ''), { title, details } = calendarText(d)
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: 'TEMPLATE', text: title, dates: `${day}T090000/${day}T091500`, details })}`
}

const escape = (text: string) => text.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n')
/** Lines of a calendar file are at most 75 bytes, and a Bulgarian letter is two. */
function fold(line: string) {
  const out: string[] = []
  let part = '', size = 0
  for (const sign of line) {
    const bytes = new TextEncoder().encode(sign).length
    if (size + bytes > 73) { out.push(part); part = ''; size = 0 }
    part += sign; size += bytes
  }
  return [...out, part].join('\r\n ')
}
/** For every other calendar: one event at 9 in the morning, with a sound. The same id, so a second import replaces it. */
export function calendarFile(d: Deadline, now: string, stamp = new Date()) {
  const day = reminderDay(d, now).replaceAll('-', ''), { title, details } = calendarText(d)
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//srokove//BG', 'BEGIN:VEVENT', `UID:${d.id}@srokove`,
    `DTSTAMP:${stamp.toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${day}T090000`, `DTEND:${day}T091500`,
    `SUMMARY:${escape(title)}`, ...(details ? [`DESCRIPTION:${escape(details)}`] : []),
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escape(title)}`, 'TRIGGER:PT0S', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', '',
  ].map(fold).join('\r\n')
}
