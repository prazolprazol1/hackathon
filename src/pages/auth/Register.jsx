import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { homeFor } from '../../components/ProtectedRoute'
import Alert from '../../components/Alert'
import AuthShell from './AuthShell'

export default function Register() {
  const { session, profile, signUp } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ fullName: '', email: '', password: '', localityId: '' })
  const [localities, setLocalities] = useState([])
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    supabase?.from('localities').select('id, name, ward_number').order('name')
      .then(({ data, error }) => (error ? setError('Could not load localities. Check your connection.') : setLocalities(data)))
  }, [])

  if (session && profile) return <Navigate to={homeFor(profile)} replace />

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.fullName.trim().length < 2) return setError('Enter your full name.')
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Enter a valid email address.')
    if (form.password.length < 8) return setError('Password must be at least 8 characters.')
    if (!form.localityId) return setError('Select your locality.')
    setBusy(true)
    try {
      const data = await signUp({ ...form, fullName: form.fullName.trim(), email: form.email.trim() })
      if (data.session) navigate('/app', { replace: true })
      else setInfo('Account created. Check your email to confirm your address, then log in.')
    } catch (err) {
      setError(/already registered/i.test(err.message) ? 'An account with this email already exists. Try logging in.' : err.message || 'Registration failed. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Create your account" subtitle="Register as a citizen to report issues and follow collection schedules.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Alert>{error}</Alert>
        <Alert type="success">{info}</Alert>
        <div>
          <label className="label" htmlFor="fullName">Full name</label>
          <input id="fullName" autoComplete="name" className="input" value={form.fullName} onChange={set('fullName')} />
        </div>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" className="input" value={form.email} onChange={set('email')} />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="new-password" className="input" value={form.password} onChange={set('password')} />
          <p className="mt-1 text-xs text-gray-500">At least 8 characters.</p>
        </div>
        <div>
          <label className="label" htmlFor="locality">Locality</label>
          <select id="locality" className="input" value={form.localityId} onChange={set('localityId')}>
            <option value="">Select your locality</option>
            {localities.map((l) => (
              <option key={l.id} value={l.id}>{l.name}{l.ward_number ? ` (Ward ${l.ward_number})` : ''}</option>
            ))}
          </select>
        </div>
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy && <Loader2 size={16} className="animate-spin" />} {busy ? 'Creating account…' : 'Create account'}
        </button>
        <p className="text-center text-sm text-gray-600">
          Already registered? <Link to="/login" className="font-medium text-brand-700 hover:underline">Log in</Link>
        </p>
      </form>
    </AuthShell>
  )
}
