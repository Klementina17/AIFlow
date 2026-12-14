import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext.jsx'
import DarkBackground from './DarkBackground.jsx'

// Shown while we check if someone is logged in, so the login page does not "flash".
function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center text-sm text-zinc-400">
      <DarkBackground />
      <p className="relative">Loading…</p>
    </div>
  )
}

// A "gate" in front of pages that need a logged-in user.
// - Not logged in        -> go to /login (and remember the page they wanted).
// - managerOnly and not a manager -> go to /my-use-cases.
// This is only for a nice experience. The real security is RLS in the database.
export default function ProtectedRoute({ managerOnly = false }) {
  const { user, profile, loading } = useAuth()
  const location = useLocation()

  if (loading) return <LoadingScreen />
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  if (managerOnly && profile.role !== 'manager') return <Navigate to="/my-use-cases" replace />
  return <Outlet />
}

// The opposite gate, for Login and Sign up: a logged-in user does not need them.
export function GuestRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <LoadingScreen />
  if (user) return <Navigate to={location.state?.from?.pathname ?? '/my-use-cases'} replace />
  return <Outlet />
}
