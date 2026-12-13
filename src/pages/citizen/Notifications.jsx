import { useCallback, useEffect, useState } from 'react'
import { Bell, FileText, CalendarDays, Megaphone, Check } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { fmtDateTime } from '../../lib/format'
import Spinner from '../../components/Spinner'
import Alert from '../../components/Alert'
import EmptyState from '../../components/EmptyState'
import PageHeader from '../../components/PageHeader'

const ICONS = { report: FileText, schedule: CalendarDays, announcement: Megaphone, general: Bell }

export default function Notifications() {
  const { profile } = useAuth()
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('notifications').select('id, type, title, message, is_read, created_at')
      .order('created_at', { ascending: false }).limit(100)
    if (error) setError('Could not load notifications. Check your connection and refresh.')
    else setItems(data)
  }, [])

  useEffect(() => {
    load()
    const ch = supabase.channel('notifications-page')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${profile.id}` }, load)
      .subscribe()
    return () => { supabase.removeChannel(ch) }
  }, [load, profile.id])

  const markRead = async (ids) => {
    setError('')
    const { error } = await supabase.from('notifications').update({ is_read: true }).in('id', ids)
    if (error) return setError('Could not update notifications. Try again.')
    setItems((list) => list.map((n) => (ids.includes(n.id) ? { ...n, is_read: true } : n)))
    window.dispatchEvent(new Event('notifications-changed'))
  }

  const unread = items?.filter((n) => !n.is_read) ?? []

  return (
    <div className="max-w-3xl">
      <PageHeader title="Notifications" subtitle="Report updates, collection schedules and announcements."
        action={unread.length > 0 && <button className="btn-secondary" onClick={() => markRead(unread.map((n) => n.id))}><Check size={16} /> Mark all as read</button>} />
      <Alert>{error}</Alert>
      {!items && !error && <Spinner />}
      {items?.length === 0 && <div className="card"><EmptyState icon={Bell} title="No notifications" text="You will be notified here when your reports are updated or schedules and announcements are published." /></div>}
      {items?.length > 0 && (
        <div className="card divide-y divide-gray-100 p-0">
          {items.map((n) => {
            const Icon = ICONS[n.type] ?? Bell
            return (
              <div key={n.id} className={`flex gap-3 p-4 ${n.is_read ? '' : 'bg-brand-50/50'}`}>
                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${n.type === 'announcement' ? 'bg-amber-50 text-amber-700' : 'bg-brand-100 text-brand-700'}`}><Icon size={17} /></div>
                <div className="min-w-0 flex-1">
                  <p className={`text-sm ${n.is_read ? 'text-gray-800' : 'font-semibold text-gray-900'}`}>{n.title}</p>
                  <p className="mt-0.5 break-words text-sm text-gray-600">{n.message}</p>
                  <p className="mt-1 text-xs text-gray-400">{fmtDateTime(n.created_at)}</p>
                </div>
                {!n.is_read && (
                  <button onClick={() => markRead([n.id])} className="self-start whitespace-nowrap rounded-lg px-2 py-1 text-xs font-medium text-brand-700 hover:bg-brand-50">Mark read</button>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
