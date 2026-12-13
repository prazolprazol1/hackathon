import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FileText, Clock, Loader, CheckCircle2, CalendarDays, ArrowRight } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { CATEGORIES, STATUSES, fmtDate, today } from '../../lib/format'
import Badge, { STATUS_TONE } from '../../components/Badge'
import Spinner from '../../components/Spinner'
import Alert from '../../components/Alert'
import PageHeader from '../../components/PageHeader'

const count = (q) => q.then(({ count, error }) => { if (error) throw error; return count ?? 0 })
const reports = () => supabase.from('reports').select('id', { count: 'exact', head: true })

export default function AdminOverview() {
  const [stats, setStats] = useState(null)
  const [recent, setRecent] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([
      count(reports()),
      count(reports().in('status', ['submitted', 'under_review'])),
      count(reports().eq('status', 'in_progress')),
      count(reports().eq('status', 'resolved')),
      count(supabase.from('schedules').select('id', { count: 'exact', head: true }).eq('status', 'scheduled').gte('collection_date', today())),
      supabase.from('reports').select('id, reference_number, category, status, created_at, localities(name)').order('created_at', { ascending: false }).limit(5),
    ]).then(([total, pending, progress, resolved, upcoming, rec]) => {
      setStats({ total, pending, progress, resolved, upcoming })
      setRecent(rec.data ?? [])
    }).catch(() => setError('Could not load statistics. Check your connection and refresh.'))
  }, [])

  const tiles = stats && [
    { label: 'Total reports', value: stats.total, icon: FileText },
    { label: 'Pending review', value: stats.pending, icon: Clock },
    { label: 'In progress', value: stats.progress, icon: Loader },
    { label: 'Resolved', value: stats.resolved, icon: CheckCircle2 },
    { label: 'Upcoming collections', value: stats.upcoming, icon: CalendarDays },
  ]

  return (
    <div className="space-y-6">
      <PageHeader title="Administrator overview" subtitle="Live figures from the CHAKACHAK database." />
      <Alert>{error}</Alert>
      {!stats && !error && <Spinner />}
      {stats && (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
            {tiles.map(({ label, value, icon: Icon }) => (
              <div key={label} className="card p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-gray-500"><Icon size={14} /> {label}</p>
                <p className="mt-1 text-2xl font-semibold">{value}</p>
              </div>
            ))}
          </div>
          <div className="card">
            <div className="mb-3 flex items-center justify-between">
              <p className="font-medium">Latest reports</p>
              <Link to="/admin/reports" className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:underline">Manage reports <ArrowRight size={14} /></Link>
            </div>
            {recent.length === 0 ? <p className="text-sm text-gray-500">No reports have been submitted yet.</p> : (
              <ul className="divide-y divide-gray-100">
                {recent.map((r) => (
                  <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                    <div className="min-w-0">
                      <p className="text-sm"><span className="font-mono font-semibold text-brand-800">{r.reference_number}</span> · {CATEGORIES[r.category]}</p>
                      <p className="text-xs text-gray-500">{r.localities?.name} · {fmtDate(r.created_at)}</p>
                    </div>
                    <Badge tone={STATUS_TONE[r.status]}>{STATUSES[r.status]}</Badge>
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
