import { useEffect, useState } from 'react'
import { supabase } from './supabase'

// Live count of the user's unread notifications (sidebar badge).
export default function useUnreadCount(userId, enabled = true) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!enabled || !userId) return
    const load = () => supabase.from('notifications').select('id', { count: 'exact', head: true }).eq('is_read', false)
      .then(({ count }) => setCount(count ?? 0))
    load()
    const ch = supabase.channel('unread-count')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` }, load)
      .subscribe()
    window.addEventListener('notifications-changed', load)
    return () => { supabase.removeChannel(ch); window.removeEventListener('notifications-changed', load) }
  }, [userId, enabled])
  return count
}
