import { Link } from 'react-router-dom'
import { MapPin, CalendarDays, MessageSquareWarning, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react'
import Logo from '../components/Logo'
import { useAuth } from '../context/AuthContext'
import { homeFor } from '../components/ProtectedRoute'

const features = [
  { icon: MapPin, title: 'Find dustbins', text: 'See public dustbin locations and their status on an interactive map.' },
  { icon: CalendarDays, title: 'Know collection days', text: 'View waste collection schedules published for your locality.' },
  { icon: MessageSquareWarning, title: 'Report waste issues', text: 'Report overflowing bins or illegal dumping and track the response.' },
  { icon: Sparkles, title: 'AI sorting help', text: 'Ask CHAKACHAK AI how to sort and dispose of household waste.' },
]

const steps = [
  { n: 1, title: 'Citizen reports', text: 'Submit an issue with category, locality, description and an optional photo.' },
  { n: 2, title: 'Administrator reviews', text: 'Local administrators review the report, update its status and add a note.' },
  { n: 3, title: 'Citizen is informed', text: 'You see the updated status and receive an in-app notification.' },
]

export default function Landing() {
  const { session, profile } = useAuth()
  const signedIn = session && profile
  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-gray-100">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Logo />
          <div className="flex items-center gap-2">
            {signedIn ? (
              <Link to={homeFor(profile)} className="btn-primary">Open dashboard</Link>
            ) : (
              <>
                <Link to="/login" className="btn-secondary">Log in</Link>
                <Link to="/register" className="btn-primary hidden sm:inline-flex">Register</Link>
              </>
            )}
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
            Community waste coordination for Nepal
          </span>
          <h1 className="mt-5 text-3xl font-bold leading-tight text-gray-900 sm:text-4xl">
            Cleaner Streets. <span className="text-brand-700">Smarter Communities.</span>
          </h1>
          <p className="mt-4 text-base leading-relaxed text-gray-600 sm:text-lg">
            CHAKACHAK connects citizens and local administrators. Find dustbins, check collection
            schedules, report waste problems and follow their progress — all in one place.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {signedIn ? (
              <Link to={homeFor(profile)} className="btn-primary px-5 py-2.5">Go to my dashboard <ArrowRight size={16} /></Link>
            ) : (
              <>
                <Link to="/register" className="btn-primary px-5 py-2.5">Get started <ArrowRight size={16} /></Link>
                <Link to="/login" className="btn-secondary px-5 py-2.5">I already have an account</Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="border-y border-gray-100 bg-gray-50">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title}>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-100 text-brand-700"><Icon size={20} /></div>
              <h3 className="mt-3 font-semibold text-gray-900">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-gray-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-2xl font-semibold text-gray-900">How it works</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="card">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-700 text-sm font-semibold text-white">{s.n}</span>
              <h3 className="mt-3 font-semibold">{s.title}</h3>
              <p className="mt-1 text-sm text-gray-600">{s.text}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 flex items-start gap-2 text-sm text-gray-500">
          <ShieldCheck size={18} className="mt-0.5 shrink-0 text-brand-600" />
          CHAKACHAK is a coordination platform. It does not collect waste or dispatch vehicles itself.
        </p>
      </section>

      <footer className="border-t border-gray-100">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-gray-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>© {new Date().getFullYear()} CHAKACHAK</span>
          <span>Built for the AI for Climate Change hackathon</span>
        </div>
      </footer>
    </div>
  )
}
