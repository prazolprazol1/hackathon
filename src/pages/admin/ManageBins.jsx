import { useCallback, useEffect, useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, Loader2, MapPin } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import useLocalities from '../../lib/useLocalities'
import { BIN_STATUSES } from '../../lib/format'
import BinMap from '../../components/BinMap'
import Badge, { BIN_TONE } from '../../components/Badge'
import Spinner from '../../components/Spinner'
import Alert from '../../components/Alert'
import EmptyState from '../../components/EmptyState'
import PageHeader from '../../components/PageHeader'
import Modal from '../../components/Modal'

function BinForm({ bin, localities, bins, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: bin?.name ?? '', locality_id: bin?.locality_id ?? '', latitude: bin?.latitude?.toString() ?? '', longitude: bin?.longitude?.toString() ?? '',
    operational_status: bin?.operational_status ?? 'operational', is_sample: bin?.is_sample ?? true,
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const otherBins = useMemo(() => bins.filter((b) => b.id !== bin?.id), [bins, bin])
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  const lat = Number(form.latitude), lng = Number(form.longitude)
  const validCoords = form.latitude !== '' && form.longitude !== '' && !isNaN(lat) && !isNaN(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.name.trim().length < 2) return setError('Enter a name (at least 2 characters).')
    if (!form.locality_id) return setError('Select a locality.')
    if (!validCoords) return setError('Enter valid coordinates, or click on the map to pick a location.')
    setBusy(true)
    const payload = { ...form, name: form.name.trim(), latitude: lat, longitude: lng }
    const { error } = bin ? await supabase.from('bins').update(payload).eq('id', bin.id) : await supabase.from('bins').insert(payload)
    setBusy(false)
    if (error) return setError('Could not save: ' + error.message)
    onSaved(bin ? 'Dustbin updated.' : 'Dustbin added. It is now visible on the citizen map.')
  }

  return (
    <Modal title={bin ? 'Edit dustbin' : 'Add a dustbin'} onClose={onClose} wide>
      <form onSubmit={submit} className="grid gap-5 md:grid-cols-2" noValidate>
        <div className="space-y-4">
          <Alert>{error}</Alert>
          <div><label className="label" htmlFor="name">Name</label><input id="name" maxLength={100} className="input" value={form.name} onChange={set('name')} placeholder="e.g. Near ward office gate" /></div>
          <div>
            <label className="label" htmlFor="loc">Locality</label>
            <select id="loc" className="input" value={form.locality_id} onChange={set('locality_id')}>
              <option value="">Select a locality</option>
              {localities.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label" htmlFor="lat">Latitude</label><input id="lat" inputMode="decimal" className="input" value={form.latitude} onChange={set('latitude')} /></div>
            <div><label className="label" htmlFor="lng">Longitude</label><input id="lng" inputMode="decimal" className="input" value={form.longitude} onChange={set('longitude')} /></div>
          </div>
          <div>
            <label className="label" htmlFor="st">Operational status</label>
            <select id="st" className="input" value={form.operational_status} onChange={set('operational_status')}>
              {Object.entries(BIN_STATUSES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" className="mt-0.5 h-4 w-4 accent-brand-700" checked={form.is_sample} onChange={set('is_sample')} />
            <span>Sample / demonstration data <span className="block text-xs text-gray-500">Untick only for a location you have verified on the ground.</span></span>
          </label>
          <button className="btn-primary w-full" disabled={busy}>{busy && <Loader2 size={16} className="animate-spin" />} {bin ? 'Save changes' : 'Add dustbin'}</button>
        </div>
        <div>
          <p className="mb-1 text-sm text-gray-600">Click the map to set the location.</p>
          <BinMap bins={otherBins} className="h-[320px] md:h-full md:min-h-[380px]"
            picked={validCoords ? { lat, lng } : null}
            onPick={({ lat, lng }) => setForm((f) => ({ ...f, latitude: lat.toFixed(6), longitude: lng.toFixed(6) }))} />
        </div>
      </form>
    </Modal>
  )
}

export default function ManageBins() {
  const localities = useLocalities()
  const [bins, setBins] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [editing, setEditing] = useState(null)

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('bins').select('*, localities(name)').order('name')
    if (error) setError('Could not load dustbins. Check your connection and refresh.')
    else setBins(data)
  }, [])
  useEffect(() => { load() }, [load])

  const remove = async (b) => {
    if (!window.confirm(`Remove "${b.name}"? It will disappear from the citizen map.`)) return
    setError(''); setSuccess('')
    const { error } = await supabase.from('bins').delete().eq('id', b.id)
    if (error) return setError('Could not remove: ' + error.message)
    setSuccess('Dustbin removed.')
    load()
  }

  return (
    <div>
      <PageHeader title="Manage dustbins" subtitle="Locations shown on the citizen Dustbin Locator."
        action={<button className="btn-primary" onClick={() => setEditing('new')}><Plus size={16} /> Add dustbin</button>} />
      <div className="mb-4 space-y-2"><Alert>{error}</Alert><Alert type="success">{success}</Alert></div>
      {!bins && !error && <Spinner />}
      {bins && (
        <div className="grid gap-4 lg:grid-cols-2">
          <BinMap bins={bins} className="h-[320px] lg:h-[480px]" />
          <div className="card max-h-[480px] overflow-y-auto p-0">
            {bins.length === 0 ? <EmptyState icon={MapPin} title="No dustbins yet" text="Add dustbin locations so citizens can find them on the map." /> : (
              <ul className="divide-y divide-gray-100">
                {bins.map((b) => (
                  <li key={b.id} className="flex items-center gap-3 px-4 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{b.name}</p>
                      <p className="text-xs text-gray-500">{b.localities?.name}{b.is_sample ? ' · Sample' : ' · Verified'}</p>
                    </div>
                    <Badge tone={BIN_TONE[b.operational_status]}>{BIN_STATUSES[b.operational_status]}</Badge>
                    <button className="rounded-lg p-2 text-gray-500 hover:bg-gray-100" onClick={() => setEditing(b)} aria-label={`Edit ${b.name}`}><Pencil size={16} /></button>
                    <button className="rounded-lg p-2 text-red-600 hover:bg-red-50" onClick={() => remove(b)} aria-label={`Remove ${b.name}`}><Trash2 size={16} /></button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
      {editing && (
        <BinForm bin={editing === 'new' ? null : editing} localities={localities} bins={bins ?? []} onClose={() => setEditing(null)}
          onSaved={(m) => { setEditing(null); setError(''); setSuccess(m); load() }} />
      )}
    </div>
  )
}
