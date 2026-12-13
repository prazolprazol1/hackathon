import { useCallback, useEffect, useMemo, useState } from 'react'
import { Search, FileText, MapPin, Loader2, ImageOff, ExternalLink } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import useLocalities from '../../lib/useLocalities'
import { CATEGORIES, STATUSES, fmtDateTime } from '../../lib/format'
import Badge, { STATUS_TONE } from '../../components/Badge'
import Spinner from '../../components/Spinner'
import Alert from '../../components/Alert'
import EmptyState from '../../components/EmptyState'
import PageHeader from '../../components/PageHeader'
import Modal from '../../components/Modal'

function ReportDetail({ report, onClose, onSaved }) {
  const [status, setStatus] = useState(report.status)
  const [note, setNote] = useState(report.admin_note ?? '')
  const [photoUrl, setPhotoUrl] = useState(null)
  const [photoError, setPhotoError] = useState(false)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState({ type: '', text: '' })

  useEffect(() => {
    if (!report.image_path) return
    supabase.storage.from('report-photos').createSignedUrl(report.image_path, 3600)
      .then(({ data, error }) => (error ? setPhotoError(true) : setPhotoUrl(data.signedUrl)))
  }, [report.image_path])

  const save = async () => {
    setBusy(true)
    setMsg({})
    const { error } = await supabase.from('reports').update({ status, admin_note: note.trim() || null }).eq('id', report.id)
    setBusy(false)
    if (error) return setMsg({ type: 'error', text: 'Could not save: ' + error.message })
    setMsg({ type: 'success', text: 'Saved. The citizen has been notified.' })
    onSaved()
  }

  const unchanged = status === report.status && (note.trim() || null) === (report.admin_note ?? null)

  return (
    <Modal title={report.reference_number} onClose={onClose} wide>
      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-3 text-sm">
          <div className="flex flex-wrap gap-2"><Badge tone={STATUS_TONE[report.status]}>{STATUSES[report.status]}</Badge><Badge>{CATEGORIES[report.category]}</Badge></div>
          <dl className="space-y-2">
            <div><dt className="text-xs text-gray-500">Locality</dt><dd>{report.localities?.name}</dd></div>
            <div><dt className="text-xs text-gray-500">Reported by</dt><dd>{report.profiles?.full_name || 'Citizen'}</dd></div>
            <div><dt className="text-xs text-gray-500">Submitted</dt><dd>{fmtDateTime(report.created_at)}</dd></div>
            <div><dt className="text-xs text-gray-500">Description</dt><dd className="whitespace-pre-wrap break-words">{report.description}</dd></div>
            <div>
              <dt className="text-xs text-gray-500">Coordinates</dt>
              <dd>{report.latitude != null ? (
                <a className="inline-flex items-center gap-1 text-brand-700 hover:underline" target="_blank" rel="noreferrer"
                  href={`https://www.openstreetmap.org/?mlat=${report.latitude}&mlon=${report.longitude}#map=18/${report.latitude}/${report.longitude}`}>
                  <MapPin size={14} /> {report.latitude.toFixed(5)}, {report.longitude.toFixed(5)} <ExternalLink size={12} />
                </a>) : <span className="text-gray-400">Not provided</span>}</dd>
            </div>
          </dl>
          {report.image_path && (
            <div>
              <p className="mb-1 text-xs text-gray-500">Photo</p>
              {photoUrl ? <a href={photoUrl} target="_blank" rel="noreferrer"><img src={photoUrl} alt="Report" className="max-h-64 w-full rounded-lg border border-gray-200 object-cover" /></a>
                : photoError ? <p className="flex items-center gap-1 text-gray-500"><ImageOff size={14} /> Photo could not be loaded.</p>
                : <Spinner label="Loading photo…" />}
            </div>
          )}
        </div>
        <div className="space-y-4">
          <Alert type={msg.type}>{msg.text}</Alert>
          <div>
            <label className="label" htmlFor="status">Status</label>
            <select id="status" className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
              {Object.entries(STATUSES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="note">Note to citizen <span className="font-normal text-gray-400">(optional)</span></label>
            <textarea id="note" rows={5} maxLength={1000} className="input" value={note} onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Collection team informed; expected to be cleared by Friday." />
          </div>
          <button className="btn-primary w-full" onClick={save} disabled={busy || unchanged}>
            {busy && <Loader2 size={16} className="animate-spin" />} {busy ? 'Saving…' : 'Save and notify citizen'}
          </button>
        </div>
      </div>
    </Modal>
  )
}

export default function ManageReports() {
  const localities = useLocalities()
  const [reports, setReports] = useState(null)
  const [error, setError] = useState('')
  const [f, setF] = useState({ q: '', category: '', locality: '', status: '' })
  const [openId, setOpenId] = useState(null)

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('reports')
      .select('id, reference_number, category, description, status, admin_note, latitude, longitude, image_path, created_at, updated_at, locality_id, localities(name), profiles(full_name)')
      .order('created_at', { ascending: false })
    if (error) setError('Could not load reports. Check your connection and refresh.')
    else setReports(data)
  }, [])

  useEffect(() => {
    load()
    const ch = supabase.channel('admin-reports')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reports' }, load)
      .subscribe()
    return () => { supabase.removeChannel(ch) }
  }, [load])

  const shown = useMemo(() => {
    const q = f.q.trim().toLowerCase()
    return (reports ?? []).filter((r) =>
      (!f.category || r.category === f.category) && (!f.locality || r.locality_id === f.locality) && (!f.status || r.status === f.status) &&
      (!q || r.reference_number.toLowerCase().includes(q) || r.description.toLowerCase().includes(q)))
  }, [reports, f])

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const open = reports?.find((r) => r.id === openId)

  return (
    <div>
      <PageHeader title="Manage reports" subtitle="Review citizen reports, update their status and add notes. New reports appear automatically." />
      <div className="card mb-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input pl-9" placeholder="Search reference or text" value={f.q} onChange={set('q')} aria-label="Search reports" />
        </div>
        <select className="input" value={f.category} onChange={set('category')} aria-label="Filter by category">
          <option value="">All categories</option>
          {Object.entries(CATEGORIES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select className="input" value={f.locality} onChange={set('locality')} aria-label="Filter by locality">
          <option value="">All localities</option>
          {localities.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
        <select className="input" value={f.status} onChange={set('status')} aria-label="Filter by status">
          <option value="">All statuses</option>
          {Object.entries(STATUSES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>
      <Alert>{error}</Alert>
      {!reports && !error && <Spinner />}
      {reports && (
        <div className="card overflow-hidden p-0">
          {shown.length === 0 ? (
            <EmptyState icon={FileText} title={reports.length ? 'No reports match these filters' : 'No reports yet'} text={reports.length ? 'Try clearing a filter.' : 'Citizen reports will appear here.'} />
          ) : (
            <ul className="divide-y divide-gray-100">
              {shown.map((r) => (
                <li key={r.id}>
                  <button onClick={() => setOpenId(r.id)} className="flex w-full flex-col gap-1 px-4 py-3 text-left hover:bg-gray-50 sm:flex-row sm:items-center sm:gap-4">
                    <span className="w-36 shrink-0 font-mono text-sm font-semibold text-brand-800">{r.reference_number}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">{CATEGORIES[r.category]} · <span className="font-normal text-gray-500">{r.localities?.name}</span></span>
                      <span className="block truncate text-sm text-gray-500">{r.description}</span>
                    </span>
                    <span className="flex items-center gap-3">
                      <span className="text-xs text-gray-400">{fmtDateTime(r.created_at)}</span>
                      <Badge tone={STATUS_TONE[r.status]}>{STATUSES[r.status]}</Badge>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {open && <ReportDetail key={open.id} report={open} onClose={() => setOpenId(null)} onSaved={load} />}
    </div>
  )
}
