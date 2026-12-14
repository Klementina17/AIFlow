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

const state = {
  session: null,
  profile: null,
  listeners: [],
  useCases: [],
  useCasesError: null,
  departmentsError: null,
}

// What the app sent to the use_cases table, so tests can check it.
// Example: fakeCalls.insert[0] is the first row the app tried to create.
export const fakeCalls = { insert: [], update: [], delete: [] }

// Put pretend rows in the use_cases table (and forget earlier calls).
export function setFakeUseCases(rows) {
  state.useCases = rows.map((row) => ({ ...row }))
  state.useCasesError = null
  state.departmentsError = null
  fakeCalls.insert = []
  fakeCalls.update = []
  fakeCalls.delete = []
}

// Make every use_cases request fail with this message (pass null to stop).
export function setUseCasesError(message) {
  state.useCasesError = message ? { message } : null
}

// Make every departments request fail with this message (pass null to stop).
export function setDepartmentsError(message) {
  state.departmentsError = message ? { message } : null
}

// Pretend someone is logged in (pass a profile), or nobody (pass null).
export function setFakeUser(profile) {
  state.profile = profile
  state.session = profile ? { user: { id: profile.id, email: 'test@example.com' } } : null
}

export const fakeEmployee = { id: 'user-1', full_name: 'Ana Employee', role: 'employee', department_id: 'dep-hr' }
export const fakeManager = { id: 'user-2', full_name: 'Boris Manager', role: 'manager', department_id: 'dep-sales' }

// A tiny query builder: .select().eq().order() return itself,
// .maybeSingle() gives one row, and `await` gives all rows.
function fakeQuery(rows, error = null) {
  const query = {
    select: () => query,
    eq: () => query,
    order: () => query,
    maybeSingle: () => Promise.resolve({ data: error ? null : (rows[0] ?? null), error }),
    then: (resolve, reject) => Promise.resolve({ data: error ? null : rows, error }).then(resolve, reject),
  }
  return query
}

// A small pretend "use_cases" table. It understands what the app uses:
// select, eq (filter), order, maybeSingle, insert, update and delete.
// Like the real database, a new row gets status "Idea".
function useCasesQuery() {
  const filters = []
  let action = 'select'
  let payload = null
  let sortColumn = null
  let ascending = true

  function matches(row) {
    return filters.every(([column, value]) => row[column] === value)
  }

  function run() {
    if (state.useCasesError) return Promise.resolve({ data: null, error: state.useCasesError })
    if (action === 'insert') {
      fakeCalls.insert.push(payload)
      const row = {
        id: `uc-new-${state.useCases.length + 1}`,
        status: 'Idea',
        manager_comment: null,
        created_at: new Date().toISOString(),
        ...payload,
      }
      state.useCases.push(row)
      return Promise.resolve({ data: [row], error: null })
    }
    const found = state.useCases.filter(matches)
    if (action === 'update') {
      fakeCalls.update.push({ filters: [...filters], changes: payload })
      found.forEach((row) => Object.assign(row, payload))
    }
    if (action === 'delete') {
      fakeCalls.delete.push({ filters: [...filters] })
      state.useCases = state.useCases.filter((row) => !matches(row))
    }
    let rows = [...found]
    if (sortColumn) {
      rows.sort((a, b) => (a[sortColumn] < b[sortColumn] ? -1 : 1) * (ascending ? 1 : -1))
    }
    return Promise.resolve({ data: rows, error: null })
  }

  const query = {
    select: () => query,
    eq: (column, value) => {
      filters.push([column, value])
      return query
    },
    order: (column, options = {}) => {
      sortColumn = column
      ascending = options.ascending ?? true
      return query
    },
    insert: (row) => {
      action = 'insert'
      payload = row
      return query
    },
    update: (changes) => {
      action = 'update'
      payload = changes
      return query
    },
    delete: () => {
      action = 'delete'
      return query
    },
    maybeSingle: () => run().then(({ data, error }) => ({ data: data?.[0] ?? null, error })),
    then: (resolve, reject) => run().then(resolve, reject),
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
    if (table === 'departments') return fakeQuery(fakeDepartments, state.departmentsError)
    if (table === 'use_cases') return useCasesQuery()
    return fakeQuery([])
  },
}
