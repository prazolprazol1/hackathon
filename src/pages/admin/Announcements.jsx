import { useCallback, useEffect, useState } from 'react'
import { Megaphone, Trash2, Loader2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import useLocalities from '../../lib/useLocalities'
import { fmtDateTime } from '../../lib/format'
import Badge from '../../components/Badge'
import Spinner from '../../components/Spinner'
import Alert from '../../components/Alert'
import EmptyState from '../../components/EmptyState'
import PageHeader from '../../components/PageHeader'

export default function Announcements() {
  const localities = useLocalities()
  const [items, setItems] = useState(null)
  const [form, setForm] = useState({ title: '', message: '', locality_id: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('announcements').select('*, localities(name)').order('created_at', { ascending: false })
    if (error) setError('Could not load announcements. Check your connection and refresh.')
    else setItems(data)
  }, [])
  useEffect(() => { load() }, [load])

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const publish = async (e) => {
    e.preventDefault()
    setError(''); setSuccess('')
    if (form.title.trim().length < 3) return setError('Title must be at least 3 characters.')
    if (form.message.trim().length < 3) return setError('Message must be at least 3 characters.')
    setBusy(true)
    const { error } = await supabase.from('announcements').insert({ title: form.title.trim(), message: form.message.trim(), locality_id: form.locality_id || null })
    setBusy(false)
    if (error) return setError('Could not publish: ' + error.message)
    setForm({ title: '', message: '', locality_id: '' })
    setSuccess('Announcement published. Citizens have been notified.')
    load()
  }

  const remove = async (a) => {
    if (!window.confirm(`Delete "${a.title}"? It will also be removed from citizens' notifications.`)) return
    setError(''); setSuccess('')
    const { error } = await supabase.from('announcements').delete().eq('id', a.id)
    if (error) return setError('Could not delete: ' + error.message)
    setSuccess('Announcement deleted.')
    load()
  }

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="lg:col-span-2">
        <PageHeader title="Announcements" subtitle="Sent to citizens as in-app notifications." />
        <form onSubmit={publish} className="card space-y-4" noValidate>
          <Alert>{error}</Alert>
          <Alert type="success">{success}</Alert>
          <div><label className="label" htmlFor="t">Title</label><input id="t" maxLength={150} className="input" value={form.title} onChange={set('title')} /></div>
          <div><label className="label" htmlFor="m">Message</label><textarea id="m" rows={4} maxLength={2000} className="input" value={form.message} onChange={set('message')} /></div>
          <div>
            <label className="label" htmlFor="l">Audience</label>
            <select id="l" className="input" value={form.locality_id} onChange={set('locality_id')}>
              <option value="">All localities</option>
              {localities.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </div>
          <button className="btn-primary w-full" disabled={busy}>{busy && <Loader2 size={16} className="animate-spin" />} Publish announcement</button>
        </form>
      </div>
      <div className="lg:col-span-3 lg:pt-[68px]">
        {!items && !error && <Spinner />}
        {items && (
          <div className="card overflow-hidden p-0">
            {items.length === 0 ? <EmptyState icon={Megaphone} title="No announcements yet" /> : (
              <ul className="divide-y divide-gray-100">
                {items.map((a) => (
                  <li key={a.id} className="flex gap-3 px-4 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-2 text-sm font-medium">{a.title} <Badge tone={a.locality_id ? 'blue' : 'green'}>{a.localities?.name ?? 'All localities'}</Badge></p>
                      <p className="mt-0.5 whitespace-pre-wrap break-words text-sm text-gray-600">{a.message}</p>
                      <p className="mt-1 text-xs text-gray-400">{fmtDateTime(a.created_at)}</p>
                    </div>
                    <button className="self-start rounded-lg p-2 text-red-600 hover:bg-red-50" onClick={() => remove(a)} aria-label={`Delete ${a.title}`}><Trash2 size={16} /></button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
