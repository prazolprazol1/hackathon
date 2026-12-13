import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { Menu, X, LogOut } from 'lucide-react'
import Logo from './Logo'

// Shared shell for citizen and admin dashboards: compact sidebar on desktop, drawer on mobile.
export default function DashboardLayout({ nav, title, homePath, onLogout, userLabel }) {
  const [open, setOpen] = useState(false)

  const links = (
    <nav className="flex flex-1 flex-col gap-1">
      {nav.map(({ to, label, icon: Icon, end, badge }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={() => setOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              isActive ? 'bg-brand-50 text-brand-800' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`
          }
        >
          <Icon size={18} />
          <span className="flex-1">{label}</span>
          {badge > 0 && <span className="rounded-full bg-red-600 px-1.5 text-xs font-semibold text-white">{badge > 99 ? '99+' : badge}</span>}
        </NavLink>
      ))}
    </nav>
  )

  const footer = (
    <div className="border-t border-gray-200 pt-4">
      {userLabel && <p className="mb-2 truncate px-3 text-xs text-gray-500">{userLabel}</p>}
      <button onClick={onLogout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50">
        <LogOut size={18} /> Log out
      </button>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-gray-200 bg-white p-4 lg:flex">
        <div className="mb-1 px-1"><Logo to={homePath} /></div>
        <p className="mb-6 px-1 text-xs font-medium uppercase tracking-wider text-gray-400">{title}</p>
        {links}
        {footer}
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-[1001] flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 lg:hidden">
        <Logo to={homePath} />
        <button onClick={() => setOpen(true)} aria-label="Open menu" className="relative rounded-lg p-2 text-gray-600 hover:bg-gray-100">
          <Menu size={22} />
          {nav.some((n) => n.badge > 0) && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-600" />}
        </button>
      </header>

      {open && (
        <div className="fixed inset-0 z-[1100] lg:hidden">
          <div className="absolute inset-0 bg-black/30" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-64 flex-col bg-white p-4 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <Logo to={homePath} />
              <button onClick={() => setOpen(false)} aria-label="Close menu" className="rounded-lg p-2 text-gray-600 hover:bg-gray-100">
                <X size={20} />
              </button>
            </div>
            {links}
            {footer}
          </aside>
        </div>
      )}

      <main className="lg:pl-60">
        <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
