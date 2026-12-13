import { useEffect, useMemo, useState } from 'react'
import { MapPin, Info } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { BIN_STATUSES } from '../../lib/format'
import BinMap, { BIN_COLORS } from '../../components/BinMap'
import Badge, { BIN_TONE } from '../../components/Badge'
import Spinner from '../../components/Spinner'
import Alert from '../../components/Alert'
import EmptyState from '../../components/EmptyState'
import PageHeader from '../../components/PageHeader'

export default function DustbinMap() {
  const { profile } = useAuth()
  const [bins, setBins] = useState(null)
  const [error, setError] = useState('')
  const [onlyMine, setOnlyMine] = useState(false)
  const [focus, setFocus] = useState(null)

  useEffect(() => {
    supabase.from('bins').select('id, name, latitude, longitude, operational_status, is_sample, locality_id, localities(name)').order('name')
      .then(({ data, error }) => (error ? setError('Could not load dustbin locations. Check your connection and refresh.') : setBins(data)))
  }, [])

  const shown = useMemo(() => (bins ?? []).filter((b) => !onlyMine || b.locality_id === profile.locality_id), [bins, onlyMine, profile.locality_id])
  const hasSample = shown.some((b) => b.is_sample)

  return (
    <div>
      <PageHeader title="Dustbin locator" subtitle="Public dustbins added by local administrators. Tap a marker for details."
        action={profile.locality_id && (
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input type="checkbox" className="h-4 w-4 accent-brand-700" checked={onlyMine} onChange={(e) => setOnlyMine(e.target.checked)} />
            Only {profile.locality_name}
          </label>
        )} />
      <Alert>{error}</Alert>
      {hasSample && (
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          <Info size={16} className="mt-0.5 shrink-0" /> Some locations are sample data for demonstration and are not verified public infrastructure.
        </div>
      )}
      {!bins && !error && <Spinner />}
      {bins && (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <BinMap bins={shown} focus={focus} className="h-[360px] sm:h-[480px]" />
            <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-600">
              {Object.entries(BIN_STATUSES).map(([k, l]) => (
                <span key={k} className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full" style={{ background: BIN_COLORS[k] }} />{l}</span>
              ))}
            </div>
          </div>
          <div className="card max-h-[480px] overflow-y-auto p-0">
            <p className="border-b border-gray-100 px-4 py-3 text-sm font-medium">{shown.length} dustbin{shown.length === 1 ? '' : 's'}</p>
            {shown.length === 0 ? (
              <EmptyState icon={MapPin} title="No dustbins listed" text={onlyMine ? 'No dustbins have been added for your locality yet.' : 'Administrators have not added any dustbin locations yet.'} />
            ) : (
              <ul className="divide-y divide-gray-100">
                {shown.map((b) => (
                  <li key={b.id}>
                    <button onClick={() => setFocus({ ...b })} className="flex w-full items-start justify-between gap-2 px-4 py-3 text-left hover:bg-gray-50">
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">{b.name}</span>
                        <span className="block text-xs text-gray-500">{b.localities?.name}{b.is_sample ? ' · Sample' : ''}</span>
                      </span>
                      <Badge tone={BIN_TONE[b.operational_status]}>{BIN_STATUSES[b.operational_status]}</Badge>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
