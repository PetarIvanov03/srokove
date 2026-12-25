import { describe, expect, it } from 'vitest'
import { addMonths, calendarFile, daysBetween, googleLink, groupOf, inWords, isDate, leaf, nextDate, reminderDay, today, type Deadline } from './deadlines'

const golf: Deadline = { id: 'a1', kind: 'insurance', what: 'Голфът', date: '2027-03-31', remind: 14, isPrivate: false, owner: 'maria', note: '' }

describe('days', () => {
  it('counts whole days, also over the change of the clock', () => {
    expect(daysBetween('2027-03-27', '2027-03-29')).toBe(2)
    expect(daysBetween('2027-01-10', '2027-01-09')).toBe(-1)
    expect(today(new Date(2027, 0, 5, 23, 59))).toBe('2027-01-05')
  })
  it('keeps the end of the month', () => {
    expect(addMonths('2027-01-31', 1)).toBe('2027-02-28')
    expect(addMonths('2028-02-29', 12)).toBe('2029-02-28')
    expect(addMonths('2026-12-25', 12)).toBe('2027-12-25')
  })
  it('knows a real date', () => { expect([isDate('2027-02-28'), isDate('2027-02-30'), isDate('')]).toEqual([true, false, false]) })
})

describe('words', () => {
  it.each([[0, 'изтича днес'], [1, 'изтича утре'], [5, 'след 5 дни'], [-1, 'изтече вчера'], [-3, 'изтече преди 3 дни'], [70, 'след 2 месеца'], [800, 'след 2 години']])('%i', (days, words) => {
    expect(inWords(days)).toBe(words)
  })
  it('writes the month on the leaf', () => { expect([leaf('2027-01-05'), leaf('2027-12-31').month]).toEqual([{ month: 'яну', day: '5', year: '2027' }, 'дек']) })
  it('groups', () => { expect([-1, 0, 30, 31].map(groupOf)).toEqual(['past', 'soon', 'soon', 'later']) })
})

describe('renewing', () => {
  it('goes on from the old date, or from today when the old one is long past', () => {
    expect(nextDate(golf, '2027-03-20')).toBe('2028-03-31')
    expect(nextDate({ ...golf, date: '2024-01-01' }, '2027-03-20')).toBe('2028-03-20')
    expect(nextDate({ ...golf, kind: 'document' }, '2027-03-20')).toBe('')
  })
})

describe('calendar', () => {
  it('reminds before the date, and never in the past', () => {
    expect(reminderDay(golf, '2027-01-01')).toBe('2027-03-17')
    expect(reminderDay(golf, '2027-03-20')).toBe('2027-03-21')
  })
  it('makes a file that calendars read', () => {
    const file = calendarFile({ ...golf, note: 'Полица; виж\nпапката, синята' }, '2027-01-01', new Date('2027-01-01T08:00:00Z'))
    expect(file).toContain('DTSTART:20270317T090000\r\n')
    expect(file).toContain('DTSTAMP:20270101T080000Z\r\n')
    expect(file.replaceAll('\r\n ', '')).toContain('DESCRIPTION:Полица\\; виж\\nпапката\\, синята')
    expect(file.split('\r\n').every((line) => new TextEncoder().encode(line).length <= 75)).toBe(true)
  })
  it('fills in Google Calendar', () => {
    const url = new URL(googleLink(golf, '2027-01-01'))
    expect(url.searchParams.get('dates')).toBe('20270317T090000/20270317T091500')
    expect(url.searchParams.get('text')).toContain('Гражданска: Голфът')
  })
})
