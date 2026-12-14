import { createContext, useContext, useEffect, useState } from 'react'
import { isSupabaseConfigured, supabase } from './supabaseClient.js'

// A "context" is a shared box of data that every page can read.
// This one holds: who is logged in (user), their profile (name, role, department),
// whether we are still checking (loading), and a signOut action.
const AuthContext = createContext(null)

// Wait `ms` milliseconds.
function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// Reads the user's row from `profiles`.
// Right after sign-up the trigger may need a moment, so we try one more time.
async function fetchProfile(user) {
  for (let attempt = 1; attempt <= 2; attempt++) {
    const { data } = await supabase
      .from('profiles')
      .select('id, full_name, role, department_id')
      .eq('id', user.id)
      .maybeSingle()
    if (data) return data
    if (attempt === 1) await wait(1000)
  }
  // Still not found: carry on with a safe fallback (never a manager).
  return { id: user.id, full_name: user.email, role: 'employee', department_id: null }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [sessionChecked, setSessionChecked] = useState(false)
  // We remember WHICH user the profile belongs to, so we never show an old profile.
  const [profileState, setProfileState] = useState({ userId: null, profile: null })

  // 1. Listen for log in / log out (also from other browser tabs).
  //    Supabase calls this once right away with the saved session (or null).
  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
      setSessionChecked(true)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  // 2. When the logged-in user changes, load their profile.
  const user = session?.user ?? null
  const userId = user?.id ?? null
  useEffect(() => {
    if (!user) return
    let ignore = false
    fetchProfile(user).then((profile) => {
      if (!ignore) setProfileState({ userId: user.id, profile })
    })
    return () => {
      ignore = true
    }
    // We only reload when the user id changes, not on every session refresh.
  }, [userId])

  const profile = user && profileState.userId === user.id ? profileState.profile : null
  // Still loading while we check the session, or while a logged-in user's profile loads.
  const loading = !sessionChecked || Boolean(user && !profile)

  async function signOut() {
    await supabase.auth.signOut()
  }

  if (!isSupabaseConfigured) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 p-6 text-center text-zinc-200">
        <p>
          The app is not connected to Supabase. Set <code>VITE_SUPABASE_URL</code> and{' '}
          <code>VITE_SUPABASE_ANON_KEY</code> in <code>.env</code> (or in the Netlify site settings).
        </p>
      </div>
    )
  }

  return <AuthContext.Provider value={{ user, profile, loading, signOut }}>{children}</AuthContext.Provider>
}

// Use this in any page: const { user, profile, loading, signOut } = useAuth()
export function useAuth() {
  return useContext(AuthContext)
}
