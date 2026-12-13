import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FileText, MessageSquare } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { CATEGORIES, STATUSES, fmtDate, fmtDateTime } from '../../lib/format'
import Badge, { STATUS_TONE } from '../../components/Badge'
import Spinner from '../../components/Spinner'
import Alert from '../../components/Alert'
import EmptyState from '../../components/EmptyState'
import PageHeader from '../../components/PageHeader'

export default function MyReports() {
  const { profile } = useAuth()
  const [reports, setReports] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('reports')
      .select('id, reference_number, category, description, status, admin_note, created_at, updated_at, localities(name)')
      .eq('user_id', profile.id).order('created_at', { ascending: false })
    if (error) setError('Could not load your reports. Check your connection and refresh.')
    else setReports(data)
  }, [profile.id])

  useEffect(() => {
    load()
    // Live updates when an administrator changes a report.
    const ch = supabase.channel('my-reports')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reports', filter: `user_id=eq.${profile.id}` }, load)
      .subscribe()
    return () => { supabase.removeChannel(ch) }
  }, [load, profile.id])

  return (
    <div>
      <PageHeader title="My reports" subtitle="Track the status of issues you have reported. Updates appear automatically."
        action={<Link to="/app/report" className="btn-primary">Report an issue</Link>} />
      <Alert>{error}</Alert>
      {!reports && !error && <Spinner />}
      {reports?.length === 0 && (
        <div className="card"><EmptyState icon={FileText} title="No reports yet" text="When you report a waste issue it will appear here with its status."
          action={<Link to="/app/report" className="btn-primary">Report an issue</Link>} /></div>
      )}
      <div className="space-y-3">
        {reports?.map((r) => (
          <div key={r.id} className="card">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-mono text-sm font-semibold text-brand-800">{r.reference_number}</p>
                <p className="mt-0.5 font-medium">{CATEGORIES[r.category]}</p>
                <p className="text-xs text-gray-500">{r.localities?.name} · Submitted {fmtDate(r.created_at)}</p>
              </div>
              <Badge tone={STATUS_TONE[r.status]}>{STATUSES[r.status]}</Badge>
            </div>
            <p className="mt-3 line-clamp-3 break-words text-sm text-gray-700">{r.description}</p>
            {r.admin_note && (
              <div className="mt-3 flex gap-2 rounded-lg bg-gray-50 p-3 text-sm">
                <MessageSquare size={16} className="mt-0.5 shrink-0 text-brand-600" />
                <div><p className="text-xs font-medium text-gray-500">Administrator note · {fmtDateTime(r.updated_at)}</p><p className="mt-0.5 text-gray-800">{r.admin_note}</p></div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
