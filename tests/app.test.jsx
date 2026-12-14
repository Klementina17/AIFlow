import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/App.jsx'
import { GITHUB_URL } from '../src/components/Footer.jsx'
import { fakeManager, setFakeUseCases, setFakeUser } from './fakeSupabase.js'

// Use the pretend Supabase instead of the real one.
vi.mock('../src/lib/supabaseClient.js', async () => {
  const { fakeSupabase } = await import('./fakeSupabase.js')
  return { supabase: fakeSupabase, isSupabaseConfigured: true }
})

// Show the app as if the browser was at `path`.
function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

describe('App', () => {
  // Most pages need a logged-in user; a manager can open every page.
  beforeEach(() => setFakeUser(fakeManager))

  it('starts and shows the GitHub footer link', async () => {
    setFakeUser(null)
    renderAt('/')
    const link = await screen.findByRole('link', { name: 'View on GitHub' })
    expect(link).toHaveAttribute('href', GITHUB_URL)
    expect(GITHUB_URL).toBe('https://github.com/Klementina17/AIFlow')
  })

  const guestPages = [
    ['/login', 'Log in to AIFlow'],
    ['/signup', 'Sign up'],
  ]

  it.each(guestPages)('%s (logged out) shows the heading "%s" and the footer', async (path, heading) => {
    setFakeUser(null)
    renderAt(path)
    expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'View on GitHub' })).toBeInTheDocument()
  })

  const pages = [
    ['/my-use-cases', 'My use cases'],
    ['/use-cases/new', 'New use case'],
    ['/use-cases/uc-1/edit', 'Edit use case'],
    ['/review', 'Review use cases'],
    ['/dashboard', 'Dashboard'],
    ['/this-does-not-exist', 'Page not found'],
  ]

  it.each(pages)('%s shows the heading "%s" and the footer', async (path, heading) => {
    renderAt(path)
    expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'View on GitHub' })).toBeInTheDocument()
  })

  it('Login page shows the demo manager box', async () => {
    setFakeUser(null)
    renderAt('/login')
    expect(await screen.findByText('Demo manager account')).toBeInTheDocument()
    expect(screen.getByText('manager@demo.com')).toBeInTheDocument()
    expect(screen.getByText('demo-password')).toBeInTheDocument()
  })

  it('Sign up page has no role field', async () => {
    setFakeUser(null)
    renderAt('/signup')
    expect(await screen.findByLabelText('Full name')).toBeInTheDocument()
    expect(screen.queryByLabelText(/role/i)).not.toBeInTheDocument()
    expect(screen.getByLabelText('Full name')).toBeInTheDocument()
    expect(screen.getByLabelText('Department')).toBeInTheDocument()
  })

  it('AI tool dropdown has exactly the 5 allowed tools', async () => {
    renderAt('/use-cases/new')
    const select = await screen.findByLabelText('AI tool')
    const options = within(select).getAllByRole('option').map((o) => o.textContent)
    expect(options).toEqual(['ChatGPT', 'Claude', 'Copilot', 'Gemini', 'Other'])
  })

  it('Edit form is filled in with the use case', async () => {
    setFakeUseCases([
      {
        id: 'uc-1',
        user_id: fakeManager.id,
        title: 'Write first drafts of social media posts',
        problem: 'Writing weekly posts took most of Monday morning.',
        ai_tool: 'ChatGPT',
        department_id: 'dep-sales',
        hours_saved_per_week: 3,
        status: 'In use',
        manager_comment: null,
        created_at: '2026-11-02T09:00:00Z',
      },
    ])
    renderAt('/use-cases/uc-1/edit')
    expect(await screen.findByLabelText(/Title/)).toHaveValue('Write first drafts of social media posts')
  })
})
