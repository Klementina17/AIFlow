// Light checks on the SQL files.
// They do not talk to Supabase: they only read the SQL text, to catch
// mistakes like a table without RLS. The real security tests are the
// manual checks in supabase/README.md.
import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'

const root = resolve(process.cwd())
const read = (file) => readFileSync(join(root, file), 'utf8').toLowerCase()

const tables = read('supabase/migrations/001_tables.sql')
const triggers = read('supabase/migrations/002_functions_triggers.sql')
const rls = read('supabase/migrations/003_rls_policies.sql')
const seed = read('supabase/seed.sql')

describe('tables', () => {
  it('creates the 3 tables with the exact names', () => {
    expect(tables).toContain('create table public.departments')
    expect(tables).toContain('create table public.profiles')
    expect(tables).toContain('create table public.use_cases')
  })

  it('limits ai_tool and status to the allowed values, status starts as Idea', () => {
    expect(tables).toContain("check (ai_tool in ('chatgpt', 'claude', 'copilot', 'gemini', 'other'))")
    expect(tables).toContain("check (status in ('idea', 'testing', 'in use', 'rejected'))")
    expect(tables).toContain("default 'idea'")
    expect(tables).toContain('check (hours_saved_per_week >= 0)')
  })
})

describe('sign-up trigger', () => {
  it('always gives new profiles the role employee', () => {
    // The trigger hard-codes 'employee' and never reads a role from the form.
    const signUpFunction = triggers.split('create function public.handle_new_user()')[1].split('$$;')[0]
    expect(signUpFunction).toContain("'employee'")
    expect(signUpFunction).not.toContain("->> 'role'")
  })

  it('functions with extra rights have a fixed search_path', () => {
    // Count only code lines that say "security definer" (not comments).
    const definerCount = (triggers.match(/^security definer$/gm) || []).length
    const fixedPathCount = (triggers.match(/^security definer\r?\nset search_path = ''$/gm) || []).length
    expect(definerCount).toBeGreaterThan(0)
    expect(fixedPathCount).toBe(definerCount)
  })
})

describe('row level security', () => {
  it('turns RLS on for all 3 tables', () => {
    for (const table of ['departments', 'profiles', 'use_cases']) {
      expect(rls).toMatch(new RegExp(`alter table public\\.${table}\\s+enable row level security`))
    }
  })

  it('has no update policy on profiles, so nobody can change their role', () => {
    expect(rls).not.toMatch(/on public\.profiles\s+for (update|all)/)
  })
})

describe('seed data', () => {
  it('has at least 10 use cases in at least 3 departments', () => {
    const useCaseRows = seed.match(/^\s*\('[a-z]+@demo\.com', '/gm) || []
    expect(useCaseRows.length).toBeGreaterThanOrEqual(10)

    const departments = new Set(
      [...seed.matchAll(/'(chatgpt|claude|copilot|gemini|other)', '([a-z]+)'/g)].map((m) => m[2]),
    )
    expect(departments.size).toBeGreaterThanOrEqual(3)
  })
})

describe('secrets', () => {
  // Folders and files that hold app code or config (not docs that only mention the rule).
  const placesToCheck = ['src', 'supabase', 'public', 'index.html', 'vite.config.js', '.env.example']

  const listFiles = (path) => {
    if (!existsSync(path)) return []
    if (statSync(path).isFile()) return [path]
    return readdirSync(path).flatMap((name) => listFiles(join(path, name)))
  }

  it('no app code or config mentions the service_role key', () => {
    const files = placesToCheck.flatMap((place) => listFiles(join(root, place)))
    const offenders = files.filter((file) => readFileSync(file, 'utf8').includes('service_role'))
    expect(offenders).toEqual([])
  })
})
