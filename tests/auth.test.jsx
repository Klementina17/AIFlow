import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/App.jsx'
import { fakeEmployee, fakeManager, fakeSupabase, setFakeUser } from './fakeSupabase.js'

// Use the pretend Supabase instead of the real one.
vi.mock('../src/lib/supabaseClient.js', async () => {
  const { fakeSupabase } = await import('./fakeSupabase.js')
  return { supabase: fakeSupabase, isSupabaseConfigured: true }
})

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

beforeEach(() => {
  setFakeUser(null)
  vi.clearAllMocks()
})

describe('Pages behind login', () => {
  it.each(['/my-use-cases', '/use-cases/new', '/review', '/dashboard'])(
    'logged out: %s redirects to the login page',
    async (path) => {
      renderAt(path)
      expect(await screen.findByRole('heading', { level: 1, name: 'Log in to AIFlow' })).toBeInTheDocument()
    },
  )

  it('logged out: "/" goes to the login page', async () => {
    renderAt('/')
    expect(await screen.findByRole('heading', { level: 1, name: 'Log in to AIFlow' })).toBeInTheDocument()
  })

  it('logged in: the login page sends you to My use cases', async () => {
    setFakeUser(fakeEmployee)
    renderAt('/login')
    expect(await screen.findByRole('heading', { level: 1, name: 'My use cases' })).toBeInTheDocument()
  })
})

describe('Manager-only pages', () => {
  it.each(['/review', '/dashboard'])('employee: %s redirects to My use cases', async (path) => {
    setFakeUser(fakeEmployee)
    renderAt(path)
    expect(await screen.findByRole('heading', { level: 1, name: 'My use cases' })).toBeInTheDocument()
  })

  it('employee: the sidebar hides Review and Dashboard and shows the real name', async () => {
    setFakeUser(fakeEmployee)
    renderAt('/my-use-cases')
    await screen.findByRole('heading', { level: 1, name: 'My use cases' })
    expect(screen.queryByRole('link', { name: /Review/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Dashboard/ })).not.toBeInTheDocument()
    expect(screen.getAllByText('Ana Employee').length).toBeGreaterThan(0)
  })

  it('manager: can open Review and sees the manager links', async () => {
    setFakeUser(fakeManager)
    renderAt('/review')
    expect(await screen.findByRole('heading', { level: 1, name: 'Review use cases' })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: /Dashboard/ }).length).toBeGreaterThan(0)
  })
})

describe('Login', () => {
  it('shows a friendly error when the login fails', async () => {
    fakeSupabase.auth.signInWithPassword.mockResolvedValue({
      data: {},
      error: { message: 'Invalid login credentials' },
    })
    renderAt('/login')
    fireEvent.change(await screen.findByLabelText('Email'), { target: { value: 'a@b.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'wrong-password' } })
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Wrong email or password.')
  })
})

describe('Logout', () => {
  it('logs out and shows the login page', async () => {
    setFakeUser(fakeEmployee)
    renderAt('/my-use-cases')
    await screen.findByRole('heading', { level: 1, name: 'My use cases' })
    fireEvent.click(screen.getAllByRole('button', { name: 'Log out' })[0])
    expect(await screen.findByRole('heading', { level: 1, name: 'Log in to AIFlow' })).toBeInTheDocument()
    expect(fakeSupabase.auth.signOut).toHaveBeenCalled()
  })
})

describe('Sign up', () => {
  it('shows the departments loaded from the database', async () => {
    renderAt('/signup')
    const select = await screen.findByLabelText('Department')
    await within(select).findByRole('option', { name: 'Finance' })
    const names = within(select)
      .getAllByRole('option')
      .map((o) => o.textContent)
    expect(names).toEqual(['Choose your department', 'Finance', 'HR', 'Sales'])
  })

  it('sends full_name and department_id, and never a role', async () => {
    fakeSupabase.auth.signUp.mockResolvedValue({ data: { session: null }, error: null })
    renderAt('/signup')
    const select = await screen.findByLabelText('Department')
    await within(select).findByRole('option', { name: 'HR' })

    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'New Person' } })
    fireEvent.change(select, { target: { value: 'dep-hr' } })
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'new@company.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret123' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign up' }))

    await vi.waitFor(() => expect(fakeSupabase.auth.signUp).toHaveBeenCalled())
    const sent = fakeSupabase.auth.signUp.mock.calls[0][0]
    expect(sent.email).toBe('new@company.com')
    expect(sent.options.data).toEqual({ full_name: 'New Person', department_id: 'dep-hr' })
    expect(JSON.stringify(sent)).not.toMatch(/role/)
  })
})

describe('Keys', () => {
  // Look through every file in src/ for the forbidden key name.
  function allFiles(dir) {
    return readdirSync(dir).flatMap((name) => {
      const path = join(dir, name)
      return statSync(path).isDirectory() ? allFiles(path) : [path]
    })
  }

  it('no file in src/ uses the service_role key', () => {
    const offenders = allFiles('src').filter((file) => readFileSync(file, 'utf8').includes('service_role'))
    expect(offenders).toEqual([])
  })
})
