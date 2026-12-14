import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { ClipboardCheck, LayoutDashboard, ListChecks, LogOut } from 'lucide-react'
import Avatar from './Avatar.jsx'
import DarkBackground from './DarkBackground.jsx'
import Footer from './Footer.jsx'
import Logo from './Logo.jsx'
import { useAuth } from '../lib/AuthContext.jsx'

// managerOnly links are hidden for employees (the pages are also protected).
const allLinks = [
  { to: '/my-use-cases', label: 'My use cases', icon: ListChecks },
  { to: '/review', label: 'Review', icon: ClipboardCheck, managerOnly: true },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, managerOnly: true },
]

// The current page's link glows purple, the others are grey.
function navClass({ isActive }) {
  return `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
    isActive
      ? 'bg-violet-500/10 text-white ring-1 ring-inset ring-violet-500/30 shadow-[0_0_20px_-6px_rgba(139,92,246,0.6)]'
      : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'
  }`
}

function iconClass({ isActive }) {
  return isActive ? 'text-violet-400' : ''
}

// The main layout: a sidebar on laptops, a top bar on phones,
// the page in the middle and the footer at the bottom.
export default function Layout() {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()
  const isManager = profile.role === 'manager'
  const links = allLinks.filter((link) => isManager || !link.managerOnly)

  async function handleLogout() {
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen text-zinc-100">
      <DarkBackground />

      {/* Page content */}
      <div className="relative flex min-h-screen flex-col md:pl-64">
        {/* Top bar (phone) */}
        <header className="sticky top-0 z-20 border-b border-white/10 bg-zinc-950/80 backdrop-blur-xl md:hidden">
          <div className="flex items-center justify-between px-4 py-3">
            <Link to="/my-use-cases">
              <Logo />
            </Link>
            <div className="flex items-center gap-2">
              <Avatar name={profile.full_name} size="sm" />
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Log out"
                className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/5 hover:text-rose-400"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
          <nav className="flex gap-1 overflow-x-auto px-3 pb-3">
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className={navClass}>
                {({ isActive }) => (
                  <>
                    <Icon className={`h-4 w-4 ${iconClass({ isActive })}`} />
                    <span className="whitespace-nowrap">{label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </header>

        <main className="flex-1 px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
        <Footer />
      </div>

      {/* Sidebar (laptop and bigger) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-white/10 bg-zinc-950/80 backdrop-blur-xl md:flex">
        <div className="px-6 py-6">
          <Link to="/my-use-cases">
            <Logo />
          </Link>
        </div>

        <nav className="flex-1 space-y-1 px-4">
          <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-zinc-600">Menu</p>
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={navClass}>
              {({ isActive }) => (
                <>
                  <Icon className={`h-5 w-5 ${iconClass({ isActive })}`} />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="m-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3">
          <Avatar name={profile.full_name} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{profile.full_name}</p>
            <p className="text-xs capitalize text-zinc-500">{profile.role}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Log out"
            aria-label="Log out"
            className="rounded-lg p-2 text-zinc-500 transition hover:bg-white/5 hover:text-rose-400"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </aside>
    </div>
  )
}
