import { useEffect, useRef, useState, type ReactNode } from 'react'
import { byDate, calendarFile, daysBetween, googleLink, groupOf, inWords, isDate, KINDS, leaf, length, longDate, nextDate, REMIND, titleOf, today, type Deadline, type Group, type Kind } from './deadlines'
import { load, ME, reset, save } from './store'

const GROUPS: [Group, string][] = [['past', 'Изтекли'], ['soon', 'Следващите 30 дни'], ['later', 'По-късно']]
type Filter = 'all' | 'shared' | 'private'
const FILTERS: [Filter, string][] = [['all', 'Всички'], ['shared', 'Общи'], ['private', 'Лични']]
type Draft = Omit<Deadline, 'id'> & { id: string | null }
declare const __VERSION__: string
const REPORT = `https://petarivanov03.github.io/portfolio/report/?${new URLSearchParams({ app: 'srokove', v: __VERSION__ })}`
const empty = (): Draft => ({ id: null, kind: 'insurance', what: '', date: '', remind: KINDS.insurance.remind, isPrivate: false, owner: ME, note: '' })

export function App() {
  const [list, setList] = useState(load)
  const [now, setNow] = useState(today)
  const [filter, setFilter] = useState<Filter>('all')
  const [openId, setOpenId] = useState<string | null>(null)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [unsaved, setUnsaved] = useState<Draft>(empty) // what was typed in "Нов срок" and closed by mistake
  const [message, setMessage] = useState<{ text: string; undo?: Deadline[] | undefined } | null>(null)

  useEffect(() => { // the app stays open for days on a phone
    const refresh = () => setNow(today())
    document.addEventListener('visibilitychange', refresh)
    return () => document.removeEventListener('visibilitychange', refresh)
  }, [])

  const change = (next: Deadline[], text: string, undo?: Deadline[]) => {
    setList(next)
    setMessage({ text: save(next) ? text : `${text} Този браузър не пази данни: ще изчезне, като затвориш.`, undo })
  }
  const visible = list.filter((d) => filter === 'all' || d.isPrivate === (filter === 'private')).sort(byDate)
  const next = visible.find((d) => d.date >= now)
  const open = list.find((d) => d.id === openId)

  function submit(d: Draft) {
    const { id, ...rest } = d
    if (id) change(list.map((x) => (x.id === id ? { ...rest, id } : x)), 'Записано.')
    else { change([...list, { ...rest, id: crypto.randomUUID() }], 'Добавено.'); setUnsaved(empty()) }
    setDraft(null)
  }
  const closeForm = (d: Draft) => { if (!d.id) setUnsaved(d); setDraft(null) }

  return (
    <>
      <p className="demo">Тестова версия: измислени данни, пазят се само в този браузър.</p>
      <main>
        <header>
          <h1>Срокове</h1>
          <button className="primary" onClick={() => setDraft(unsaved)}>Добави</button>
        </header>

        {next && (
          <button className="next" onClick={() => setOpenId(next.id)}>
            <span>Следващо</span>
            <strong>{daysBetween(now, next.date) === 0 ? 'днес' : length(daysBetween(now, next.date))}</strong>
            <span>{titleOf(next)}, {longDate(next.date)}</span>
          </button>
        )}

        <div className="segments" role="group" aria-label="Кои срокове">
          {FILTERS.map(([value, name]) => <button key={value} aria-pressed={filter === value} onClick={() => setFilter(value)}>{name}</button>)}
        </div>

        {GROUPS.map(([group, name]) => {
          const rows = visible.filter((d) => groupOf(daysBetween(now, d.date)) === group)
          return rows.length > 0 && (
            <section key={group} className={group}>
              <h2>{name}</h2>
              <ul>{rows.map((d) => <li key={d.id}><Row d={d} now={now} onOpen={() => setOpenId(d.id)} /></li>)}</ul>
            </section>
          )
        })}
        {visible.length === 0 && (
          <div className="nothing">
            <p>{list.length ? 'Няма такива срокове.' : 'Още няма срокове. Започни с гражданската на колата.'}</p>
            <button onClick={() => { setFilter('all'); setDraft(unsaved) }}>Добави срок</button>
          </div>
        )}
        <button className="quiet" onClick={() => { const before = list; setList(reset()); setMessage({ text: 'Примерните данни са върнати.', undo: before }) }}>Върни примерните данни</button>
        <footer>Версия {__VERSION__} <a href={REPORT} target="_blank" rel="noopener">Докладвай проблем</a></footer>
      </main>

      {message && (
        <div className="message" role="status">
          <span>{message.text}</span>
          {message.undo && <button onClick={() => change(message.undo!, 'Върнато.')}>Върни</button>}
          <button aria-label="Затвори съобщението" onClick={() => setMessage(null)}>✕</button>
        </div>
      )}

      {open && !draft && (
        <Dialog title={titleOf(open)} onClose={() => setOpenId(null)}>
          <p className={`when ${groupOf(daysBetween(now, open.date))}`}><strong>{inWords(daysBetween(now, open.date))}</strong> {longDate(open.date)}</p>
          {open.note && <p>{open.note}</p>}
          <p className="hint">{open.isPrivate ? 'Личен: виждаш го само ти.' : `Общ: вижда го цялото семейство. Добавен от ${open.owner}.`}</p>
          <div className="actions">
            <button className="primary" onClick={() => { setDraft({ ...open, date: nextDate(open, now) }); setOpenId(null) }}>Подновено</button>
            <a className="button" href={googleLink(open, now)} target="_blank" rel="noopener">Напомни ми в Google Календар</a>
            <button onClick={() => download(open, now)}>Файл за друг календар</button>
            <button onClick={() => { setDraft(open); setOpenId(null) }}>Промени</button>
            <button className="danger" onClick={() => { change(list.filter((d) => d.id !== open.id), 'Изтрито.', list); setOpenId(null) }}>Изтрий</button>
          </div>
        </Dialog>
      )}
      {draft && <Form start={draft} onSave={submit} onClose={closeForm} />}
    </>
  )
}

function download(d: Deadline, now: string) {
  const url = URL.createObjectURL(new Blob([calendarFile(d, now)], { type: 'text/calendar;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url; a.download = 'srok.ics'; a.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

function Row({ d, now, onOpen }: { d: Deadline; now: string; onOpen: () => void }) {
  const { month, day, year } = leaf(d.date)
  return (
    <button className="row" onClick={onOpen}>
      <span className="leaf" aria-hidden="true"><span>{month}</span><b>{day}</b></span>
      <span className="text">
        <b>{d.what}</b>
        <span>{d.kind === 'other' ? '' : `${KINDS[d.kind].name}, `}{inWords(daysBetween(now, d.date))}{year === now.slice(0, 4) ? '' : `, ${year} г.`}</span>
      </span>
      {d.isPrivate && <span className="badge">личен</span>}
    </button>
  )
}

function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const dialog = ref.current!; if (!dialog.open) dialog.showModal() }, [])
  return (
    <dialog ref={ref} aria-label={title} onCancel={(e) => { e.preventDefault(); onClose() }} onClick={(e) => { if (e.target === ref.current) onClose() }}>
      <div className="sheet">
        <div className="top"><h2>{title}</h2><button className="close" aria-label="Затвори" onClick={onClose}>✕</button></div>
        {children}
      </div>
    </dialog>
  )
}

function Form({ start, onSave, onClose }: { start: Draft; onSave: (d: Draft) => void; onClose: (d: Draft) => void }) {
  const [d, setDraft] = useState(start)
  const [tried, setTried] = useState(false)
  const set = (part: Partial<Draft>) => setDraft((old) => ({ ...old, ...part }))
  const noWhat = !d.what.trim(), noDate = !isDate(d.date)
  return (
    <Dialog title={d.id ? 'Промяна' : 'Нов срок'} onClose={() => onClose(d)}>
      <form noValidate onSubmit={(e) => {
        e.preventDefault(); setTried(true)
        if (noWhat || noDate) document.getElementById(noWhat ? 'what' : 'date')?.focus()
        else onSave({ ...d, what: d.what.trim(), note: d.note.trim() })
      }}>
        <fieldset>
          <legend>Какъв е</legend>
          <div className="chips">
            {(Object.keys(KINDS) as Kind[]).map((kind) => (
              <label key={kind}><input type="radio" name="kind" checked={d.kind === kind} onChange={() => set({ kind, remind: KINDS[kind].remind })} />{KINDS[kind].name}</label>
            ))}
          </div>
        </fieldset>
        <label htmlFor="what">За какво или за кого</label>
        <input id="what" value={d.what} maxLength={60} autoComplete="off" onChange={(e) => set({ what: e.target.value })} aria-invalid={tried && noWhat} aria-describedby="what-error" />
        <p className="error" id="what-error">{tried && noWhat && 'Напиши например „Голфът“ или „Ники“.'}</p>
        <label htmlFor="date">Изтича на</label>
        <input id="date" type="date" value={d.date} min="2000-01-01" max="2099-12-31" onChange={(e) => set({ date: e.target.value })} aria-invalid={tried && noDate} aria-describedby="date-error" />
        <p className="error" id="date-error">{tried && noDate && 'Избери дата.'}</p>
        <label htmlFor="remind">Напомняне</label>
        <select id="remind" value={d.remind} onChange={(e) => set({ remind: Number(e.target.value) })}>
          {REMIND.map((n) => <option key={n} value={n}>{length(n)} преди това</option>)}
        </select>
        <fieldset>
          <legend>Кой го вижда</legend>
          <div className="chips">
            <label><input type="radio" name="who" checked={!d.isPrivate} onChange={() => set({ isPrivate: false })} />Цялото семейство</label>
            <label><input type="radio" name="who" checked={d.isPrivate} onChange={() => set({ isPrivate: true })} />Само аз</label>
          </div>
        </fieldset>
        <label htmlFor="note">Бележка</label>
        <textarea id="note" rows={2} maxLength={500} value={d.note} onChange={(e) => set({ note: e.target.value })} />
        <button className="primary wide" type="submit">Запиши</button>
      </form>
    </Dialog>
  )
}
