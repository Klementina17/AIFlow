import { Link, NavLink, Outlet } from 'react-router-dom'
import { ClipboardCheck, LayoutDashboard, ListChecks, LogOut } from 'lucide-react'
import Footer from './Footer.jsx'
import Logo from './Logo.jsx'
import Avatar from './Avatar.jsx'
import { currentUser } from '../data/fakeData.js'

const links = [
  { to: '/my-use-cases', label: 'My use cases', icon: ListChecks },
  { to: '/review', label: 'Review', icon: ClipboardCheck },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
]

function navClass({ isActive }) {
  return `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
    isActive
      ? 'bg-blue-50 text-blue-700'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  }`
}

// The main layout: a sidebar on laptops, a top bar on phones,
// the page in the middle and the footer at the bottom.
export default function Layout() {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Sidebar (laptop and bigger) */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-slate-200/70 bg-white md:flex">
        <div className="px-6 py-6">
          <Link to="/my-use-cases">
            <Logo />
          </Link>
        </div>

        <nav className="flex-1 space-y-1 px-4">
          <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Menu
          </p>
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={navClass}>
              <Icon className="h-5 w-5" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="m-4 flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-slate-50 p-3">
          <Avatar name={currentUser.full_name} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900">{currentUser.full_name}</p>
            <p className="text-xs capitalize text-slate-500">{currentUser.role}</p>
          </div>
          {/* Visual only for now: just goes to the login page */}
          <Link
            to="/login"
            title="Log out"
            aria-label="Log out"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white hover:text-rose-600"
          >
            <LogOut className="h-4 w-4" />
          </Link>
        </div>
      </aside>

      {/* Top bar (phone) */}
      <header className="sticky top-0 z-10 border-b border-slate-200/70 bg-white/90 backdrop-blur md:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <Link to="/my-use-cases">
            <Logo />
          </Link>
          <div className="flex items-center gap-2">
            <Avatar name={currentUser.full_name} size="sm" />
            <Link
              to="/login"
              aria-label="Log out"
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-rose-600"
            >
              <LogOut className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={navClass}>
              <Icon className="h-4 w-4" />
              <span className="whitespace-nowrap">{label}</span>
            </NavLink>
          ))}
        </nav>
      </header>

      {/* Page content */}
      <div className="flex min-h-screen flex-col md:pl-64">
        <main className="flex-1 px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
        <Footer />
      </div>
    </div>
  )
}
