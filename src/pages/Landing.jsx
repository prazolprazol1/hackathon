import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Sparkles, MessageSquareWarning, MapPin, Flame, CalendarX2, ArrowRight, Loader2, Check, ShieldCheck,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { DEMO } from '../lib/demo'
import { useAuth } from '../context/AuthContext'
import { homeFor } from '../components/ProtectedRoute'

// Design tokens (Apple HIG-inspired): ink #1D1D1F, secondary #6E6E73, grouped surface #F5F5F7.
// Emerald is reserved for primary CTAs, status pills and impact figures. emerald-700 keeps white text AA-compliant.
const pillPrimary = 'inline-flex items-center justify-center gap-2 rounded-full bg-emerald-700 px-6 py-3 text-[15px] font-semibold text-white shadow-sm transition-all duration-200 ease-out hover:bg-emerald-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 disabled:opacity-60'
const pillSecondary = 'inline-flex items-center justify-center gap-2 rounded-full border border-black/10 bg-white px-6 py-3 text-[15px] font-semibold text-[#1D1D1F] transition-all duration-200 ease-out hover:border-black/20 hover:bg-[#F5F5F7] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 disabled:opacity-60'
const card = 'rounded-3xl border border-black/[0.06] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.04)]'
const eyebrow = 'text-xs font-semibold uppercase tracking-[0.12em] text-emerald-700'
const h2 = 'text-3xl font-semibold tracking-tight text-[#1D1D1F] sm:text-[40px] sm:leading-tight'
const CH4 = () => <>CH<sub className="text-[0.7em]">4</sub></>
const CO2 = () => <>CO<sub className="text-[0.7em]">2</sub></>

const pillars = [
  { icon: Sparkles, title: 'AI Waste Sorting Assistant', text: 'Ask CHAKACHAK AI, powered by Google Gemini, which bin an item belongs in and how to dispose of it safely, from vegetable peels to old batteries.' },
  { icon: MessageSquareWarning, title: 'Report & Track Issues', text: 'Report overflowing bins, illegal dumping or burning with a photo and location. Follow every status change live, with notes from your ward team.' },
  { icon: MapPin, title: 'Schedules & Dustbin Map', text: 'See collection days published for your locality and find public dustbins on an OpenStreetMap-based map.' },
]

const steps = [
  { n: '01', title: 'Snap & Report', text: 'Choose a category, add a photo and your location. You get a reference number instantly.' },
  { n: '02', title: 'Gemini Helps You Sort', text: 'Unsure where something goes? CHAKACHAK AI suggests the waste category, the right disposal method and why it matters.' },
  { n: '03', title: 'Ward Teams Respond', text: 'Administrators review reports, update their status and publish collection schedules. You are notified in the app.' },
]

function useDemoLogin() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const login = async (role) => {
    setError('')
    setBusy(role)
    try {
      await signIn(DEMO[role].email, DEMO[role].password)
      navigate(role === 'admin' ? '/admin' : '/app')
    } catch {
      setError('Demo login failed. Check the demo account details in .env.local.')
    } finally {
      setBusy('')
    }
  }
  return { login, busy, error }
}

function DemoButton({ role, demo, primary }) {
  const label = role === 'admin' ? 'Try Admin Demo' : 'Try Citizen Demo'
  return (
    <button onClick={() => demo.login(role)} disabled={!!demo.busy} className={primary ? pillPrimary : pillSecondary}>
      {demo.busy === role && <Loader2 size={16} className="animate-spin" />} {label}
    </button>
  )
}

function Stats() {
  const [stats, setStats] = useState(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    supabase?.rpc('public_stats').then(({ data, error }) => (error ? setFailed(true) : setStats(data)))
  }, [])
  const items = [
    { label: 'Reports resolved', value: stats?.reports_resolved, sub: stats ? `of ${stats.reports_total} submitted` : '' },
    { label: 'Dustbin locations mapped', value: stats?.bins, sub: 'Pilot data, labelled as sample' },
    { label: 'Kathmandu localities covered', value: stats?.localities, sub: 'Ward-level schedules' },
  ]
  return (
    <div className={`${card} grid divide-y divide-black/[0.06] bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0`}>
      {items.map((s) => (
        <div key={s.label} className="px-6 py-7 text-center sm:px-8">
          <p className="text-[44px] font-semibold leading-none tracking-tight text-emerald-700 tabular-nums">
            {failed ? '—' : s.value ?? <span className="inline-block h-10 w-14 animate-pulse rounded-lg bg-[#F5F5F7] align-middle" />}
          </p>
          <p className="mt-3 text-[15px] font-semibold text-[#1D1D1F]">{s.label}</p>
          <p className="mt-0.5 text-sm text-[#6E6E73] tabular-nums">{failed ? 'Unavailable right now' : s.sub}</p>
        </div>
      ))}
    </div>
  )
}

export default function Landing() {
  const { session, profile } = useAuth()
  const signedIn = session && profile
  const demo = useDemoLogin()
  const hasDemo = DEMO.citizen || DEMO.admin

  return (
    <div className="font-apple min-h-screen bg-white text-[#1D1D1F] antialiased">
      {/* Liquid Glass control layer: the only translucent surface on the page */}
      <header className="sticky top-0 z-50 border-b border-black/[0.08] bg-white/75 backdrop-blur-xl backdrop-saturate-150">
        <nav className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link to="/" className="text-[17px] font-bold tracking-tight">CHAKACHAK</Link>
            <span className="hidden rounded-full bg-[#F5F5F7] px-2.5 py-0.5 text-xs font-medium text-[#6E6E73] sm:inline">Kathmandu · AI for Climate</span>
          </div>
          <div className="hidden items-center gap-7 text-sm text-[#1D1D1F]/80 md:flex">
            <a href="#mission" className="transition-colors duration-200 hover:text-[#1D1D1F]">Mission</a>
            <a href="#how" className="transition-colors duration-200 hover:text-[#1D1D1F]">How AI Works</a>
            <a href="#impact" className="transition-colors duration-200 hover:text-[#1D1D1F]">Climate Impact</a>
          </div>
          <div className="flex items-center gap-4">
            {signedIn ? (
              <Link to={homeFor(profile)} className="rounded-full bg-emerald-700 px-4 py-1.5 text-sm font-semibold text-white transition-all duration-200 ease-out hover:bg-emerald-800">Open dashboard</Link>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium text-[#1D1D1F]/80 transition-colors duration-200 hover:text-[#1D1D1F]">Log In</Link>
                <Link to="/register" className="rounded-full bg-emerald-700 px-4 py-1.5 text-sm font-semibold text-white transition-all duration-200 ease-out hover:bg-emerald-800">Get Started</Link>
              </>
            )}
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="px-4 py-24 text-center sm:px-6 md:py-32">
        <div className="mx-auto max-w-4xl">
          <p className={eyebrow}>AI-powered waste intelligence for Kathmandu</p>
          <h1 className="mt-5 text-[40px] font-bold leading-[1.05] tracking-[-0.025em] sm:text-5xl md:text-[64px]">
            Making Kathmandu chakachak—and cutting landfill methane at the source.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-[17px] leading-[1.5] text-[#6E6E73]">
            CHAKACHAK connects Kathmandu’s citizens with their ward’s waste administrators to report dumping, follow
            collection schedules and find public dustbins. Its Gemini-powered sorting assistant helps every household
            separate organic waste, the waste that rots into methane (<CH4 />) in landfills or is burned in the open.
          </p>
          {!signedIn && (
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              {DEMO.citizen && <DemoButton role="citizen" demo={demo} primary />}
              {DEMO.admin && <DemoButton role="admin" demo={demo} />}
              <Link to={hasDemo ? '/login' : '/register'} className={hasDemo ? 'px-3 py-3 text-[15px] font-semibold text-emerald-700 transition-colors duration-200 hover:text-emerald-800' : pillPrimary}>
                {hasDemo ? 'Sign Up / Log In' : <>Get Started <ArrowRight size={16} /></>}
              </Link>
              {!hasDemo && <Link to="/login" className={pillSecondary}>Log In</Link>}
            </div>
          )}
          {signedIn && (
            <div className="mt-10"><Link to={homeFor(profile)} className={pillPrimary}>Go to my dashboard <ArrowRight size={16} /></Link></div>
          )}
          {demo.error && <p role="alert" className="mt-4 text-sm text-red-700">{demo.error}</p>}
        </div>
      </section>

      {/* Bento: problem vs. solution */}
      <section id="mission" className="scroll-mt-14 bg-[#F5F5F7] px-4 py-20 sm:px-6 md:py-28">
        <div className="mx-auto max-w-6xl">
          <p className={eyebrow}>Why CHAKACHAK?</p>
          <h2 className={`${h2} mt-3 max-w-3xl`}>Kathmandu’s waste problem is a climate problem.</h2>
          <div className="mt-12 grid gap-4 md:grid-cols-6">
            <div className={`${card} bg-white p-8 md:col-span-4`}>
              <Flame size={26} className="text-[#1D1D1F]" />
              <h3 className="mt-5 text-2xl font-semibold tracking-tight">Organic waste becomes methane.</h3>
              <p className="mt-3 max-w-xl text-[17px] leading-[1.5] text-[#6E6E73]">
                Most household waste in the valley is organic. Mixed and sent to the Sisdol–Banchare Danda landfill in
                Nuwakot, it decomposes without oxygen and releases methane, which traps over 80 times more heat than <CO2 /> over
                20 years. Waste left uncollected is often burned in the open, polluting the air we breathe.
              </p>
            </div>
            <div className={`${card} bg-white p-8 md:col-span-2`}>
              <CalendarX2 size={26} className="text-[#1D1D1F]" />
              <h3 className="mt-5 text-xl font-semibold tracking-tight">Nobody knows when the truck comes.</h3>
              <p className="mt-3 text-[15px] leading-[1.5] text-[#6E6E73]">
                Unclear schedules, hard-to-find dustbins and no organized way to report problems mean waste piles up in public spaces.
              </p>
            </div>
            {pillars.map(({ icon: Icon, title, text }, i) => (
              <div key={title} className={`${card} group bg-white p-8 transition-all duration-200 ease-out hover:-translate-y-0.5 md:col-span-2 ${i === 0 ? 'ring-1 ring-emerald-700/15' : ''}`}>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700"><Icon size={22} /></div>
                <h3 className="mt-5 text-lg font-semibold tracking-tight">{title}</h3>
                <p className="mt-2 text-[15px] leading-[1.5] text-[#6E6E73]">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="scroll-mt-14 px-4 py-20 sm:px-6 md:py-28">
        <div className="mx-auto max-w-6xl">
          <p className={eyebrow}>How it works</p>
          <h2 className={`${h2} mt-3`}>From street corner to solved, in three steps.</h2>
          <ol className="mt-12 grid border-t border-black/[0.08] md:grid-cols-3 md:divide-x md:divide-black/[0.08]">
            {steps.map((s) => (
              <li key={s.n} className="border-b border-black/[0.08] py-8 md:border-b-0 md:px-8 md:first:pl-0 md:last:pr-0">
                <span className="text-sm font-semibold text-emerald-700 tabular-nums">{s.n}</span>
                <h3 className="mt-3 text-xl font-semibold tracking-tight">{s.title}</h3>
                <p className="mt-2 text-[17px] leading-[1.5] text-[#6E6E73]">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Live figures + role cards */}
      <section id="impact" className="scroll-mt-14 bg-[#F5F5F7] px-4 py-20 sm:px-6 md:py-28">
        <div className="mx-auto max-w-6xl">
          <p className={eyebrow}>Climate impact</p>
          <h2 className={`${h2} mt-3`}>Live from the platform.</h2>
          <p className="mt-3 max-w-2xl text-[17px] leading-[1.5] text-[#6E6E73]">Real figures, straight from the CHAKACHAK database. No estimates, no placeholders.</p>
          <div className="mt-10"><Stats /></div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {[
              { title: 'For Citizens', items: ['Report waste issues with a photo and location', 'Track status updates and administrator notes live', 'See collection schedules and find dustbins', 'Ask CHAKACHAK AI how to sort any item'],
                primary: { to: '/register', label: 'Create free account' }, role: 'citizen' },
              { title: 'For Municipal Admins', items: ['Review, filter and update every report', 'Publish, edit or cancel collection schedules', 'Manage dustbin locations on the map', 'Send announcements to one or all localities'],
                primary: { to: '/login', label: 'Admin log in' }, role: 'admin', note: 'Admin accounts are set up by the platform team.' },
            ].map((r) => (
              <div key={r.title} className={`${card} flex flex-col bg-white p-8`}>
                <h3 className="text-2xl font-semibold tracking-tight">{r.title}</h3>
                <ul className="mt-5 flex-1 space-y-3">
                  {r.items.map((t) => (
                    <li key={t} className="flex gap-3 text-[15px] leading-[1.5] text-[#1D1D1F]">
                      <Check size={18} className="mt-0.5 shrink-0 text-emerald-700" /> {t}
                    </li>
                  ))}
                </ul>
                {r.note && <p className="mt-5 flex items-center gap-1.5 text-sm text-[#6E6E73]"><ShieldCheck size={15} /> {r.note}</p>}
                {!signedIn && (
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link to={r.primary.to} className={r.role === 'citizen' ? pillPrimary : pillSecondary}>{r.primary.label}</Link>
                    {DEMO[r.role] && <DemoButton role={r.role} demo={demo} />}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-black/[0.08] bg-white px-4 py-8 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 text-sm text-[#6E6E73] sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} CHAKACHAK · Kathmandu</span>
          <span>A coordination platform. CHAKACHAK does not collect waste or dispatch vehicles itself.</span>
        </div>
      </footer>
    </div>
  )
}
