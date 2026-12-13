import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, FileText, Bell, MapPin, MessageSquareWarning, ArrowRight } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { CATEGORIES, STATUSES, WASTE_TYPES, fmtDate, fmtTime, fmtDateTime, today } from '../../lib/format'
import Badge, { STATUS_TONE } from '../../components/Badge'
import Spinner from '../../components/Spinner'
import Alert from '../../components/Alert'

export default function Overview() {
  const { profile } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([
      supabase.from('schedules').select('collection_date, collection_time, waste_type').eq('status', 'scheduled')
        .gte('collection_date', today()).order('collection_date').order('collection_time').limit(1).maybeSingle(),
      supabase.from('reports').select('id', { count: 'exact', head: true }).eq('user_id', profile.id),
      supabase.from('reports').select('reference_number, category, status, created_at').eq('user_id', profile.id)
        .order('created_at', { ascending: false }).limit(1).maybeSingle(),
      supabase.from('notifications').select('id, title, message, created_at').eq('is_read', false)
        .order('created_at', { ascending: false }).limit(3),
    ]).then(([next, count, latest, notes]) => {
      if ([next, count, latest, notes].some((r) => r.error)) return setError('Some information could not be loaded. Check your connection and refresh.')
      setData({ next: next.data, count: count.count ?? 0, latest: latest.data, notes: notes.data })
    })
  }, [profile.id])

  const firstName = (profile.full_name || '').split(' ')[0]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Namaste{firstName ? `, ${firstName}` : ''}</h1>
        <p className="mt-1 flex items-center gap-1 text-sm text-gray-500"><MapPin size={14} /> {profile.locality_name ?? 'No locality set'}</p>
      </div>
      <Alert>{error}</Alert>
      {!data && !error && <Spinner />}
      {data && (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="card">
              <p className="flex items-center gap-2 text-sm font-medium text-gray-500"><CalendarDays size={16} /> Next collection</p>
              {data.next ? (
                <>
                  <p className="mt-2 text-lg font-semibold">{fmtDate(data.next.collection_date)}</p>
                  <p className="text-sm text-gray-600">{fmtTime(data.next.collection_time)} · {WASTE_TYPES[data.next.waste_type]}</p>
                </>
              ) : <p className="mt-2 text-sm text-gray-500">No upcoming collection published.</p>}
              <Link to="/app/schedules" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:underline">All schedules <ArrowRight size={14} /></Link>
            </div>
            <div className="card">
              <p className="flex items-center gap-2 text-sm font-medium text-gray-500"><FileText size={16} /> Reports submitted</p>
              <p className="mt-2 text-2xl font-semibold">{data.count}</p>
              <Link to="/app/reports" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:underline">My reports <ArrowRight size={14} /></Link>
            </div>
            <div className="card">
              <p className="flex items-center gap-2 text-sm font-medium text-gray-500"><MessageSquareWarning size={16} /> Latest report</p>
              {data.latest ? (
                <>
                  <p className="mt-2 font-mono text-sm font-semibold text-brand-800">{data.latest.reference_number}</p>
                  <p className="text-sm text-gray-600">{CATEGORIES[data.latest.category]}</p>
                  <div className="mt-2"><Badge tone={STATUS_TONE[data.latest.status]}>{STATUSES[data.latest.status]}</Badge></div>
                </>
              ) : (
                <Link to="/app/report" className="btn-primary mt-3">Report an issue</Link>
              )}
            </div>
          </div>

          <div className="card">
            <div className="mb-3 flex items-center justify-between">
              <p className="flex items-center gap-2 font-medium"><Bell size={16} /> Unread notifications</p>
              <Link to="/app/notifications" className="text-sm font-medium text-brand-700 hover:underline">View all</Link>
            </div>
            {data.notes.length === 0 ? <p className="text-sm text-gray-500">You're all caught up.</p> : (
              <ul className="divide-y divide-gray-100">
                {data.notes.map((n) => (
                  <li key={n.id} className="py-2">
                    <p className="text-sm font-medium">{n.title}</p>
                    <p className="line-clamp-2 text-sm text-gray-600">{n.message}</p>
                    <p className="text-xs text-gray-400">{fmtDateTime(n.created_at)}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  )
}
