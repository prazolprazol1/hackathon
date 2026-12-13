import { useEffect, useState } from 'react'
import { CalendarDays, Clock } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { WASTE_TYPES, fmtDate, fmtTime, today } from '../../lib/format'
import Badge from '../../components/Badge'
import Spinner from '../../components/Spinner'
import Alert from '../../components/Alert'
import EmptyState from '../../components/EmptyState'
import PageHeader from '../../components/PageHeader'

export default function Schedules() {
  const { profile } = useAuth()
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    // RLS only returns schedules for the citizen's own locality.
    supabase.from('schedules').select('id, collection_date, collection_time, waste_type, instructions, status, updated_at')
      .gte('collection_date', today()).order('collection_date').order('collection_time')
      .then(({ data, error }) => (error ? setError('Could not load schedules. Check your connection and refresh.') : setItems(data)))
  }, [])

  return (
    <div className="max-w-3xl">
      <PageHeader title="Collection schedules" subtitle={`Upcoming waste collection in ${profile.locality_name ?? 'your locality'}, as published by local administrators.`} />
      <Alert>{error}</Alert>
      {!items && !error && <Spinner />}
      {!profile.locality_id && <Alert>Your profile has no locality, so no schedules can be shown.</Alert>}
      {items?.length === 0 && profile.locality_id && (
        <div className="card"><EmptyState icon={CalendarDays} title="No upcoming collections" text="No collection has been scheduled for your locality yet. You will be notified when one is published." /></div>
      )}
      <div className="space-y-3">
        {items?.map((s) => {
          const cancelled = s.status === 'cancelled'
          return (
            <div key={s.id} className={`card flex gap-4 ${cancelled ? 'opacity-70' : ''}`}>
              <div className="flex w-14 shrink-0 flex-col items-center justify-center rounded-lg bg-brand-50 py-2 text-brand-800">
                <span className="text-xs font-medium uppercase">{new Date(s.collection_date + 'T00:00:00').toLocaleDateString('en-GB', { month: 'short' })}</span>
                <span className="text-xl font-bold leading-none">{new Date(s.collection_date + 'T00:00:00').getDate()}</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className={`font-medium ${cancelled ? 'line-through' : ''}`}>{WASTE_TYPES[s.waste_type]}</p>
                  {cancelled && <Badge tone="red">Cancelled</Badge>}
                </div>
                <p className="mt-0.5 flex items-center gap-1 text-sm text-gray-500"><Clock size={14} /> {fmtDate(s.collection_date)} at {fmtTime(s.collection_time)}</p>
                {s.instructions && <p className="mt-2 break-words text-sm text-gray-700">{s.instructions}</p>}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
