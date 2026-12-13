import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Spinner from './Spinner'

export const homeFor = (profile) => (profile?.role === 'admin' ? '/admin' : '/app')

// UI guard only. Real protection is enforced by Row Level Security in the database.
export default function ProtectedRoute({ role, children }) {
  const { session, profile, profileError, loading, signOut, refreshProfile } = useAuth()
  if (session && profileError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="text-sm text-red-700">{profileError}</p>
        <div className="flex gap-2">
          <button className="btn-primary" onClick={refreshProfile}>Try again</button>
          <button className="btn-secondary" onClick={signOut}>Log out</button>
        </div>
      </div>
    )
  }
  if (loading || (session && !profile)) return <Spinner full />
  if (!session) return <Navigate to="/login" replace />
  if (role && profile.role !== role) return <Navigate to={homeFor(profile)} replace />
  return children
}
