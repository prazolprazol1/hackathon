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
  const logout = async () => { await signOut(); navigate('/login', { replace: true }) }
  return (
    <ProtectedRoute role={role}>
      <DashboardLayout nav={nav} title={title} homePath={homePath} onLogout={logout}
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
        <Route index element={<Placeholder title="Overview" stage={4} />} />
        <Route path="map" element={<Placeholder title="Dustbin Locator" stage={4} />} />
        <Route path="schedules" element={<Placeholder title="Collection Schedules" stage={4} />} />
        <Route path="report" element={<Placeholder title="Report Waste Issue" stage={4} />} />
        <Route path="reports" element={<Placeholder title="My Reports" stage={4} />} />
        <Route path="notifications" element={<Placeholder title="Notifications" stage={4} />} />
        <Route path="assistant" element={<Placeholder title="CHAKACHAK AI" stage={6} />} />
      </Route>

      <Route path="/admin" element={<Shell role="admin" nav={adminNav} title="Administrator" homePath="/admin" />}>
        <Route index element={<Placeholder title="Overview" stage={5} />} />
        <Route path="reports" element={<Placeholder title="Manage Reports" stage={5} />} />
        <Route path="schedules" element={<Placeholder title="Collection Schedules" stage={5} />} />
        <Route path="bins" element={<Placeholder title="Manage Dustbins" stage={5} />} />
        <Route path="announcements" element={<Placeholder title="Announcements" stage={5} />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
