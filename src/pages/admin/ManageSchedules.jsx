import { useCallback, useEffect, useState } from 'react'
import { CalendarDays, Plus, Pencil, Ban, Loader2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import useLocalities from '../../lib/useLocalities'
import { WASTE_TYPES, fmtDate, fmtTime, today } from '../../lib/format'
import Badge from '../../components/Badge'
import Spinner from '../../components/Spinner'
import Alert from '../../components/Alert'
import EmptyState from '../../components/EmptyState'
import PageHeader from '../../components/PageHeader'
import Modal from '../../components/Modal'

function ScheduleForm({ schedule, localities, onClose, onSaved }) {
  const [form, setForm] = useState({
    locality_id: schedule?.locality_id ?? '', collection_date: schedule?.collection_date ?? '',
    collection_time: schedule?.collection_time?.slice(0, 5) ?? '', waste_type: schedule?.waste_type ?? '', instructions: schedule?.instructions ?? '',
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.locality_id || !form.collection_date || !form.collection_time || !form.waste_type) return setError('Locality, date, time and waste category are required.')
    if (!schedule && form.collection_date < today()) return setError('Collection date cannot be in the past.')
    setBusy(true)
    const payload = { ...form, instructions: form.instructions.trim() || null }
    const { error } = schedule
      ? await supabase.from('schedules').update(payload).eq('id', schedule.id)
      : await supabase.from('schedules').insert(payload)
    setBusy(false)
    if (error) return setError('Could not save: ' + error.message)
    onSaved(schedule ? 'Schedule updated. Citizens in the locality have been notified.' : 'Schedule published. Citizens in the locality have been notified.')
  }

  return (
    <Modal title={schedule ? 'Edit schedule' : 'Publish a collection schedule'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Alert>{error}</Alert>
        <div>
          <label className="label" htmlFor="loc">Locality</label>
          <select id="loc" className="input" value={form.locality_id} onChange={set('locality_id')}>
            <option value="">Select a locality</option>
            {localities.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label" htmlFor="date">Date</label><input id="date" type="date" min={schedule ? undefined : today()} className="input" value={form.collection_date} onChange={set('collection_date')} /></div>
          <div><label className="label" htmlFor="time">Time</label><input id="time" type="time" className="input" value={form.collection_time} onChange={set('collection_time')} /></div>
        </div>
        <div>
          <label className="label" htmlFor="type">Waste category</label>
          <select id="type" className="input" value={form.waste_type} onChange={set('waste_type')}>
            <option value="">Select a category</option>
            {Object.entries(WASTE_TYPES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="ins">Instructions <span className="font-normal text-gray-400">(optional)</span></label>
          <textarea id="ins" rows={3} maxLength={1000} className="input" value={form.instructions} onChange={set('instructions')} placeholder="e.g. Keep segregated bags at the roadside by 7 AM." />
        </div>
        <button className="btn-primary w-full" disabled={busy}>{busy && <Loader2 size={16} className="animate-spin" />} {schedule ? 'Save changes' : 'Publish schedule'}</button>
      </form>
    </Modal>
  )
}

export default function ManageSchedules() {
  const localities = useLocalities()
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showPast, setShowPast] = useState(false)
  const [editing, setEditing] = useState(null) // null | 'new' | schedule

  const load = useCallback(async () => {
    let q = supabase.from('schedules').select('*, localities(name)').order('collection_date', { ascending: !showPast }).order('collection_time')
    q = showPast ? q.lt('collection_date', today()) : q.gte('collection_date', today())
    const { data, error } = await q
    if (error) setError('Could not load schedules. Check your connection and refresh.')
    else setItems(data)
  }, [showPast])

  useEffect(() => { load() }, [load])

  const cancel = async (s) => {
    if (!window.confirm(`Cancel the ${WASTE_TYPES[s.waste_type].toLowerCase()} collection in ${s.localities?.name} on ${fmtDate(s.collection_date)}? Citizens will be notified.`)) return
    setError(''); setSuccess('')
    const { error } = await supabase.from('schedules').update({ status: 'cancelled' }).eq('id', s.id)
    if (error) return setError('Could not cancel: ' + error.message)
    setSuccess('Schedule cancelled. Citizens in the locality have been notified.')
    load()
  }

  return (
    <div>
      <PageHeader title="Collection schedules" subtitle="Publishing, editing or cancelling a schedule notifies citizens in that locality."
        action={<button className="btn-primary" onClick={() => setEditing('new')}><Plus size={16} /> New schedule</button>} />
      <div className="mb-4 flex gap-1 rounded-lg bg-gray-100 p-1 text-sm sm:w-fit">
        {[[false, 'Upcoming'], [true, 'Past']].map(([v, l]) => (
          <button key={l} onClick={() => { setItems(null); setShowPast(v) }} className={`flex-1 rounded-md px-4 py-1.5 font-medium ${showPast === v ? 'bg-white shadow-sm' : 'text-gray-600'}`}>{l}</button>
        ))}
      </div>
      <div className="mb-4 space-y-2"><Alert>{error}</Alert><Alert type="success">{success}</Alert></div>
      {!items && !error && <Spinner />}
      {items && (
        <div className="card overflow-hidden p-0">
          {items.length === 0 ? <EmptyState icon={CalendarDays} title={showPast ? 'No past schedules' : 'No upcoming schedules'} text={showPast ? '' : 'Publish a schedule so citizens know when waste will be collected.'} /> : (
            <ul className="divide-y divide-gray-100">
              {items.map((s) => (
                <li key={s.id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                      {fmtDate(s.collection_date)} · {fmtTime(s.collection_time)} <span className="font-normal text-gray-500">· {s.localities?.name}</span>
                      {s.status === 'cancelled' && <Badge tone="red">Cancelled</Badge>}
                    </p>
                    <p className="text-sm text-gray-600">{WASTE_TYPES[s.waste_type]}{s.instructions ? ` — ${s.instructions}` : ''}</p>
                  </div>
                  {!showPast && s.status !== 'cancelled' && (
                    <div className="flex gap-2">
                      <button className="btn-secondary px-3 py-1.5" onClick={() => setEditing(s)}><Pencil size={14} /> Edit</button>
                      <button className="btn-secondary px-3 py-1.5 text-red-700" onClick={() => cancel(s)}><Ban size={14} /> Cancel</button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {editing && (
        <ScheduleForm schedule={editing === 'new' ? null : editing} localities={localities} onClose={() => setEditing(null)}
          onSaved={(m) => { setEditing(null); setError(''); setSuccess(m); load() }} />
      )}
    </div>
  )
}
