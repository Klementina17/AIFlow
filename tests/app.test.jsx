import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/App.jsx'
import { GITHUB_URL } from '../src/components/Footer.jsx'

// Show the app as if the browser was at `path`.
function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

describe('App', () => {
  it('starts and shows the GitHub footer link', () => {
    renderAt('/')
    const link = screen.getByRole('link', { name: 'View on GitHub' })
    expect(link).toHaveAttribute('href', GITHUB_URL)
    expect(GITHUB_URL).toBe('https://github.com/Klementina17/AIFlow')
  })

  const pages = [
    ['/login', 'Log in to AIFlow'],
    ['/signup', 'Sign up'],
    ['/my-use-cases', 'My use cases'],
    ['/use-cases/new', 'New use case'],
    ['/use-cases/uc-1/edit', 'Edit use case'],
    ['/review', 'Review use cases'],
    ['/dashboard', 'Dashboard'],
    ['/this-does-not-exist', 'Page not found'],
  ]

  it.each(pages)('%s shows the heading "%s" and the footer', (path, heading) => {
    renderAt(path)
    expect(screen.getByRole('heading', { level: 1, name: heading })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'View on GitHub' })).toBeInTheDocument()
  })

  it('Login page shows the demo manager box', () => {
    renderAt('/login')
    expect(screen.getByText('Demo manager account')).toBeInTheDocument()
  })

  it('Sign up page has no role field', () => {
    renderAt('/signup')
    expect(screen.queryByLabelText(/role/i)).not.toBeInTheDocument()
    expect(screen.getByLabelText('Full name')).toBeInTheDocument()
    expect(screen.getByLabelText('Department')).toBeInTheDocument()
  })

  it('AI tool dropdown has exactly the 5 allowed tools', () => {
    renderAt('/use-cases/new')
    const select = screen.getByLabelText('AI tool')
    const options = within(select).getAllByRole('option').map((o) => o.textContent)
    expect(options).toEqual(['ChatGPT', 'Claude', 'Copilot', 'Gemini', 'Other'])
  })

  it('Edit form is filled in with the use case', () => {
    renderAt('/use-cases/uc-1/edit')
    expect(screen.getByLabelText(/Title/)).toHaveValue('Write first drafts of social media posts')
  })
})
