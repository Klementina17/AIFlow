import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/App.jsx'
import {
  fakeManager,
  setDepartmentsError,
  setFakeUseCases,
  setFakeUser,
  setUseCasesError,
} from './fakeSupabase.js'

// Use the pretend Supabase instead of the real one.
vi.mock('../src/lib/supabaseClient.js', async () => {
  const { fakeSupabase } = await import('./fakeSupabase.js')
  return { supabase: fakeSupabase, isSupabaseConfigured: true }
})

function renderDashboard() {
  return render(
    <MemoryRouter initialEntries={['/dashboard']}>
      <App />
    </MemoryRouter>,
  )
}

// A use case row, like the database returns it for a manager.
// Hours come as text on purpose: the real database can send numeric values that way.
function makeUseCase(changes) {
  return {
    id: 'uc-a',
    user_id: 'user-1',
    title: 'A use case',
    problem: 'Some problem',
    ai_tool: 'Claude',
    department_id: 'dep-hr',
    hours_saved_per_week: '1',
    status: 'Idea',
    manager_comment: null,
    created_at: '2026-11-01T09:00:00Z',
    profiles: { full_name: 'Ana Employee' },
    ...changes,
  }
}

const sampleUseCases = [
  makeUseCase({ id: 'uc-1', status: 'In use', hours_saved_per_week: '2.5', department_id: 'dep-sales' }),
  makeUseCase({ id: 'uc-2', status: 'In use', hours_saved_per_week: '3', department_id: 'dep-sales' }),
  makeUseCase({ id: 'uc-3', status: 'In use', hours_saved_per_week: '1', department_id: 'dep-finance', ai_tool: 'ChatGPT' }),
  makeUseCase({ id: 'uc-4', status: 'Testing', hours_saved_per_week: '20', ai_tool: 'ChatGPT' }),
  makeUseCase({ id: 'uc-5', status: 'Idea', hours_saved_per_week: '4' }),
  makeUseCase({ id: 'uc-6', status: 'Rejected', hours_saved_per_week: '9', ai_tool: 'Gemini' }),
]

// The card with this heading.
function card(heading) {
  return screen.getByRole('heading', { name: heading }).closest('div')
}

describe('Dashboard with real data', () => {
  beforeEach(() => {
    setFakeUser(fakeManager)
    setFakeUseCases(sampleUseCases)
  })

  it('shows a loading state first', async () => {
    renderDashboard()
    expect(await screen.findByText('Loading dashboard…')).toBeInTheDocument()
    expect(await screen.findByText('Total hours saved per week')).toBeInTheDocument()
  })

  it('shows the 4 numbers from the database', async () => {
    renderDashboard()
    await screen.findByText('Total hours saved per week')

    // 1. Total: only "In use" -> 2.5 + 3 + 1 = 6.5 (the 20 Testing hours are ignored)
    expect(screen.getByText('6.5')).toBeInTheDocument()

    // 2. Per status
    const statuses = within(card('Use cases per status')).getAllByRole('listitem')
    expect(statuses.map((li) => li.textContent)).toEqual(['Idea1', 'Testing1', 'In use3', 'Rejected1'])

    // 3. By department: most hours first, HR has no "In use" so 0
    const departments = within(card('Hours saved by department')).getAllByRole('listitem')
    expect(departments.map((li) => li.textContent)).toEqual(['Sales5.5 h', 'Finance1 h', 'HR0 h'])

    // 4. Tools (all statuses): Claude 3, ChatGPT 2, Gemini 1, highest first
    const tools = within(card('Most used AI tools')).getAllByRole('listitem')
    expect(tools.slice(0, 3).map((li) => li.textContent)).toEqual(['1Claude3', '2ChatGPT2', '3Gemini1'])
  })

  it('shows a friendly error when loading fails', async () => {
    setUseCasesError('Failed to fetch')
    renderDashboard()
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not reach the server')
    expect(screen.queryByText('Total hours saved per week')).not.toBeInTheDocument()
  })

  it('shows zeros and a "no data yet" note with no use cases', async () => {
    setFakeUseCases([])
    renderDashboard()
    expect(await screen.findByText(/No use cases yet/)).toBeInTheDocument()
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument()
    const statuses = within(card('Use cases per status')).getAllByRole('listitem')
    expect(statuses.map((li) => li.textContent)).toEqual(['Idea0', 'Testing0', 'In use0', 'Rejected0'])
  })

  it('does not crash on a use case with a missing department', async () => {
    setFakeUseCases([makeUseCase({ status: 'In use', hours_saved_per_week: '7', department_id: null })])
    renderDashboard()
    expect(await screen.findByText('Total hours saved per week')).toBeInTheDocument()
    expect(screen.getByText('7')).toBeInTheDocument()
  })

  it('still shows the other cards when departments fail to load', async () => {
    setDepartmentsError('Failed to fetch')
    renderDashboard()
    expect(await screen.findByText('6.5')).toBeInTheDocument()
    expect(within(card('Hours saved by department')).queryAllByRole('listitem')).toHaveLength(0)
  })
})
