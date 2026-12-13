import Logo from '../../components/Logo'
import { isSupabaseConfigured } from '../../lib/supabase'
import Alert from '../../components/Alert'

export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center"><Logo /></div>
        <div className="card p-6 sm:p-8">
          <h1 className="text-xl font-semibold">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}
          <div className="mt-6">
            {isSupabaseConfigured ? children : (
              <Alert>The app is not connected to Supabase. Add the values to <code>.env.local</code> and restart the dev server.</Alert>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
