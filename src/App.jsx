import { Routes, Route, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, MapPin, CalendarDays, MessageSquareWarning, FileText, Bell, Sparkles, Trash2, Megaphone,
} from 'lucide-react'
import DashboardLayout from './components/DashboardLayout'
import Placeholder from './components/Placeholder'
import Landing from './pages/Landing'
import NotFound from './pages/NotFound'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import ProtectedRoute from './components/ProtectedRoute'
import { useAuth } from './context/AuthContext'
import useUnreadCount from './lib/useUnreadCount'
import CitizenOverview from './pages/citizen/Overview'
import DustbinMap from './pages/citizen/DustbinMap'
import Schedules from './pages/citizen/Schedules'
import ReportIssue from './pages/citizen/ReportIssue'
import MyReports from './pages/citizen/MyReports'
import Notifications from './pages/citizen/Notifications'
import AdminOverview from './pages/admin/Overview'
import ManageReports from './pages/admin/ManageReports'
import ManageSchedules from './pages/admin/ManageSchedules'
import ManageBins from './pages/admin/ManageBins'
import Announcements from './pages/admin/Announcements'

const citizenNav = [
  { to: '/app', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/app/map', label: 'Dustbin Locator', icon: MapPin },
  { to: '/app/schedules', label: 'Collection Schedules', icon: CalendarDays },
  { to: '/app/report', label: 'Report Issue', icon: MessageSquareWarning },
  { to: '/app/reports', label: 'My Reports', icon: FileText },
  { to: '/app/notifications', label: 'Notifications', icon: Bell },
  { to: '/app/assistant', label: 'CHAKACHAK AI', icon: Sparkles },
]

const adminNav = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/reports', label: 'Manage Reports', icon: FileText },
  { to: '/admin/schedules', label: 'Collection Schedules', icon: CalendarDays },
  { to: '/admin/bins', label: 'Manage Dustbins', icon: Trash2 },
  { to: '/admin/announcements', label: 'Announcements', icon: Megaphone },
]

function Shell({ role, nav, title, homePath }) {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()
  const unread = useUnreadCount(profile?.id, role === 'citizen' && profile?.role === 'citizen')
  const navWithBadges = nav.map((n) => (n.to === '/app/notifications' ? { ...n, badge: unread } : n))
  const logout = async () => { await signOut(); navigate('/login', { replace: true }) }
  return (
    <ProtectedRoute role={role}>
      <DashboardLayout nav={navWithBadges} title={title} homePath={homePath} onLogout={logout}
        userLabel={profile ? `${profile.full_name || profile.email}${profile.locality_name ? ' · ' + profile.locality_name : ''}` : ''} />
    </ProtectedRoute>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/app" element={<Shell role="citizen" nav={citizenNav} title="Citizen" homePath="/app" />}>
        <Route index element={<CitizenOverview />} />
        <Route path="map" element={<DustbinMap />} />
        <Route path="schedules" element={<Schedules />} />
        <Route path="report" element={<ReportIssue />} />
        <Route path="reports" element={<MyReports />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="assistant" element={<Placeholder title="CHAKACHAK AI" stage={6} />} />
      </Route>

      <Route path="/admin" element={<Shell role="admin" nav={adminNav} title="Administrator" homePath="/admin" />}>
        <Route index element={<AdminOverview />} />
        <Route path="reports" element={<ManageReports />} />
        <Route path="schedules" element={<ManageSchedules />} />
        <Route path="bins" element={<ManageBins />} />
        <Route path="announcements" element={<Announcements />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
