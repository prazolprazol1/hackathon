import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2, LocateFixed, CheckCircle2, ImagePlus, X } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { CATEGORIES } from '../../lib/format'
import Alert from '../../components/Alert'
import PageHeader from '../../components/PageHeader'

const MAX_PHOTO = 5 * 1024 * 1024
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const blank = (localityId) => ({ category: '', localityId: localityId ?? '', description: '', latitude: '', longitude: '' })

export default function ReportIssue() {
  const { profile } = useAuth()
  const [localities, setLocalities] = useState([])
  const [form, setForm] = useState(blank(profile.locality_id))
  const [photo, setPhoto] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [locating, setLocating] = useState(false)
  const [done, setDone] = useState(null)
  const preview = useMemo(() => (photo ? URL.createObjectURL(photo) : null), [photo])
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview])

  useEffect(() => {
    supabase.from('localities').select('id, name').order('name').then(({ data }) => setLocalities(data ?? []))
  }, [])

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const pickPhoto = (e) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    if (!PHOTO_TYPES.includes(f.type)) return setError('Photo must be a JPG, PNG or WebP image.')
    if (f.size > MAX_PHOTO) return setError('Photo must be smaller than 5 MB.')
    setError('')
    setPhoto(f)
  }

  const locate = () => {
    if (!navigator.geolocation) return setError('Your browser does not support location access. Enter coordinates manually.')
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((f) => ({ ...f, latitude: pos.coords.latitude.toFixed(6), longitude: pos.coords.longitude.toFixed(6) }))
        setLocating(false)
      },
      () => { setError('Could not get your location. Allow location access or enter coordinates manually.'); setLocating(false) },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    const desc = form.description.trim()
    if (!form.category) return setError('Select an issue category.')
    if (!form.localityId) return setError('Select the locality.')
    if (desc.length < 10) return setError('Description must be at least 10 characters.')
    const hasLat = form.latitude !== '', hasLng = form.longitude !== ''
    if (hasLat !== hasLng) return setError('Enter both latitude and longitude, or leave both empty.')
    const lat = hasLat ? Number(form.latitude) : null, lng = hasLng ? Number(form.longitude) : null
    if (hasLat && (isNaN(lat) || lat < -90 || lat > 90 || isNaN(lng) || lng < -180 || lng > 180)) return setError('Coordinates are not valid.')

    setBusy(true)
    let imagePath = null
    try {
      if (photo) {
        const ext = photo.name.split('.').pop().toLowerCase()
        imagePath = `${profile.id}/${crypto.randomUUID()}.${ext}`
        const up = await supabase.storage.from('report-photos').upload(imagePath, photo, { contentType: photo.type })
        if (up.error) throw new Error('Photo upload failed: ' + up.error.message)
      }
      const { data, error } = await supabase.from('reports')
        .insert({ category: form.category, locality_id: form.localityId, description: desc, latitude: lat, longitude: lng, image_path: imagePath })
        .select('reference_number').single()
      if (error) {
        if (imagePath) await supabase.storage.from('report-photos').remove([imagePath])
        throw error
      }
      setDone(data.reference_number)
      setForm(blank(profile.locality_id))
      setPhoto(null)
    } catch (err) {
      setError(err.message || 'Could not submit the report. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  if (done) {
    return (
      <div className="card mx-auto max-w-lg text-center">
        <CheckCircle2 size={40} className="mx-auto text-brand-600" />
        <h1 className="mt-3 text-lg font-semibold">Report submitted</h1>
        <p className="mt-1 text-sm text-gray-600">Your reference number is</p>
        <p className="mt-2 font-mono text-xl font-semibold text-brand-800">{done}</p>
        <p className="mt-3 text-sm text-gray-500">You will be notified when an administrator updates its status.</p>
        <div className="mt-6 flex justify-center gap-2">
          <Link to="/app/reports" className="btn-primary">View my reports</Link>
          <button className="btn-secondary" onClick={() => setDone(null)}>Report another issue</button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl">
      <PageHeader title="Report a waste issue" subtitle="Tell local administrators about a waste problem in your area." />
      <form onSubmit={submit} className="card space-y-5" noValidate>
        <Alert>{error}</Alert>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="category">Issue category</label>
            <select id="category" className="input" value={form.category} onChange={set('category')}>
              <option value="">Select a category</option>
              {Object.entries(CATEGORIES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="locality">Locality</label>
            <select id="locality" className="input" value={form.localityId} onChange={set('localityId')}>
              <option value="">Select a locality</option>
              {localities.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="label" htmlFor="description">Description</label>
          <textarea id="description" rows={4} maxLength={2000} className="input" placeholder="What is the problem and where exactly is it? (e.g. near the bus stop)"
            value={form.description} onChange={set('description')} />
          <p className="mt-1 text-xs text-gray-500">{form.description.length}/2000 · at least 10 characters</p>
        </div>

        <div>
          <span className="label">Photo <span className="font-normal text-gray-400">(optional)</span></span>
          {photo ? (
            <div className="flex items-center gap-3 rounded-lg border border-gray-200 p-2">
              <img src={preview} alt="Selected" className="h-14 w-14 rounded object-cover" />
              <span className="min-w-0 flex-1 truncate text-sm">{photo.name}</span>
              <button type="button" onClick={() => setPhoto(null)} className="rounded p-1 text-gray-500 hover:bg-gray-100" aria-label="Remove photo"><X size={16} /></button>
            </div>
          ) : (
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-gray-300 px-3 py-3 text-sm text-gray-600 hover:bg-gray-50">
              <ImagePlus size={18} /> Choose a photo (JPG, PNG or WebP, max 5 MB)
              <input type="file" accept={PHOTO_TYPES.join(',')} className="hidden" onChange={pickPhoto} />
            </label>
          )}
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <span className="label mb-0">Coordinates <span className="font-normal text-gray-400">(optional)</span></span>
            <button type="button" onClick={locate} disabled={locating} className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:underline disabled:opacity-60">
              {locating ? <Loader2 size={14} className="animate-spin" /> : <LocateFixed size={14} />} Use my location
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input className="input" inputMode="decimal" placeholder="Latitude" aria-label="Latitude" value={form.latitude} onChange={set('latitude')} />
            <input className="input" inputMode="decimal" placeholder="Longitude" aria-label="Longitude" value={form.longitude} onChange={set('longitude')} />
          </div>
        </div>

        <button type="submit" disabled={busy} className="btn-primary w-full sm:w-auto">
          {busy && <Loader2 size={16} className="animate-spin" />} {busy ? 'Submitting…' : 'Submit report'}
        </button>
      </form>
    </div>
  )
}
