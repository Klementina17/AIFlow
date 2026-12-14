// A pretend Supabase for tests. It never talks to the real database.
// Use it with:
//   vi.mock('../src/lib/supabaseClient.js', async () => {
//     const { fakeSupabase } = await import('./fakeSupabase.js')
//     return { supabase: fakeSupabase, isSupabaseConfigured: true }
//   })
import { vi } from 'vitest'

export const fakeDepartments = [
  { id: 'dep-finance', name: 'Finance' },
  { id: 'dep-hr', name: 'HR' },
  { id: 'dep-sales', name: 'Sales' },
]

const state = { session: null, profile: null, listeners: [] }

// Pretend someone is logged in (pass a profile), or nobody (pass null).
export function setFakeUser(profile) {
  state.profile = profile
  state.session = profile ? { user: { id: profile.id, email: 'test@example.com' } } : null
}

export const fakeEmployee = { id: 'user-1', full_name: 'Ana Employee', role: 'employee', department_id: 'dep-hr' }
export const fakeManager = { id: 'user-2', full_name: 'Boris Manager', role: 'manager', department_id: 'dep-sales' }

// A tiny query builder: .select().eq().order() return itself,
// .maybeSingle() gives one row, and `await` gives all rows.
function fakeQuery(rows) {
  const query = {
    select: () => query,
    eq: () => query,
    order: () => query,
    maybeSingle: () => Promise.resolve({ data: rows[0] ?? null, error: null }),
    then: (resolve, reject) => Promise.resolve({ data: rows, error: null }).then(resolve, reject),
  }
  return query
}

export const fakeSupabase = {
  auth: {
    onAuthStateChange: vi.fn((callback) => {
      state.listeners.push(callback)
      callback('INITIAL_SESSION', state.session)
      return {
        data: {
          subscription: {
            unsubscribe: () => {
              state.listeners = state.listeners.filter((cb) => cb !== callback)
            },
          },
        },
      }
    }),
    signInWithPassword: vi.fn(),
    signUp: vi.fn(),
    signOut: vi.fn(async () => {
      setFakeUser(null)
      state.listeners.forEach((cb) => cb('SIGNED_OUT', null))
      return { error: null }
    }),
  },
  from: (table) => {
    if (table === 'profiles') return fakeQuery(state.profile ? [state.profile] : [])
    if (table === 'departments') return fakeQuery(fakeDepartments)
    return fakeQuery([])
  },
}
