import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/App.jsx'
import { fakeCalls, fakeManager, setFakeUseCases, setFakeUser, setUseCasesError } from './fakeSupabase.js'

// Use the pretend Supabase instead of the real one.
vi.mock('../src/lib/supabaseClient.js', async () => {
  const { fakeSupabase } = await import('./fakeSupabase.js')
  return { supabase: fakeSupabase, isSupabaseConfigured: true }
})

function renderReview() {
  return render(
    <MemoryRouter initialEntries={['/review']}>
      <App />
    </MemoryRouter>,
  )
}

// A use case row, like the database returns it for a manager
// (with the author's name brought along from profiles).
function makeUseCase(changes) {
  return {
    id: 'uc-a',
    user_id: 'user-1',
    title: 'A use case',
    problem: 'Some problem',
    ai_tool: 'Claude',
    department_id: 'dep-hr',
    hours_saved_per_week: 1,
    status: 'Idea',
    manager_comment: null,
    created_at: '2026-11-01T09:00:00Z',
    profiles: { full_name: 'Ana Employee' },
    ...changes,
  }
}

const hrIdea = makeUseCase({ id: 'uc-1', title: 'HR idea', created_at: '2026-10-01T09:00:00Z' })
const salesTesting = makeUseCase({
  id: 'uc-2',
  title: 'Sales testing',
  department_id: 'dep-sales',
  status: 'Testing',
  created_at: '2026-12-01T09:00:00Z',
  profiles: { full_name: 'Sam Seller' },
})
const hrTesting = makeUseCase({
  id: 'uc-3',
  title: 'HR testing',
  status: 'Testing',
  manager_comment: 'Looks good',
  created_at: '2026-11-15T09:00:00Z',
  profiles: null,
})

beforeEach(() => {
  setFakeUser(fakeManager)
  setFakeUseCases([hrIdea, salesTesting, hrTesting])
})

// The phone cards show each title as a heading, in list order.
async function visibleTitles() {
  const cards = await screen.findByTestId('review-cards')
  return within(cards)
    .getAllByRole('heading', { level: 2 })
    .map((h) => h.textContent)
}

// The laptop table (the phone cards hold the same controls).
function table() {
  return screen.getByRole('table')
}

describe('Review list', () => {
  it('shows all use cases newest first, with author names and a fallback name', async () => {
    renderReview()
    expect(await visibleTitles()).toEqual(['Sales testing', 'HR testing', 'HR idea'])
    expect(within(table()).getByText('Sam Seller')).toBeInTheDocument()
    expect(within(table()).getByText('Ana Employee')).toBeInTheDocument()
    expect(within(table()).getByText('Unknown')).toBeInTheDocument()
    expect(screen.getByTestId('review-count')).toHaveTextContent('3 use cases')
  })

  it('shows an empty state when there are no use cases', async () => {
    setFakeUseCases([])
    renderReview()
    expect(await screen.findByText('No use cases yet')).toBeInTheDocument()
  })

  it('shows a friendly error when loading fails', async () => {
    setUseCasesError('Failed to fetch')
    renderReview()
    expect(await screen.findByText('Could not load the use cases')).toBeInTheDocument()
  })
})

describe('Review filters', () => {
  it('filters by status, by department, and by both together', async () => {
    renderReview()
    await visibleTitles()
    const status = screen.getByLabelText('Filter by status')
    const department = screen.getByLabelText('Filter by department')

    fireEvent.change(status, { target: { value: 'Testing' } })
    expect(await visibleTitles()).toEqual(['Sales testing', 'HR testing'])
    expect(screen.getByTestId('review-count')).toHaveTextContent('2 use cases')

    // Wait for the department options to load before choosing one.
    await within(department).findByRole('option', { name: 'HR' })
    fireEvent.change(department, { target: { value: 'dep-hr' } })
    expect(await visibleTitles()).toEqual(['HR testing'])
    expect(screen.getByTestId('review-count')).toHaveTextContent('1 use case')

    fireEvent.change(status, { target: { value: '' } })
    expect(await visibleTitles()).toEqual(['HR testing', 'HR idea'])
  })

  it('shows a message when nothing matches, and Clear filters shows everything again', async () => {
    renderReview()
    await visibleTitles()
    fireEvent.change(screen.getByLabelText('Filter by status'), { target: { value: 'Rejected' } })
    expect(await screen.findByText('No use cases match these filters')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(await visibleTitles()).toHaveLength(3)
  })
})

describe('Saving a review', () => {
  it('sends only status and trimmed comment for the right use case, and shows the new status', async () => {
    renderReview()
    await visibleTitles()
    const t = table()
    fireEvent.change(within(t).getByLabelText('Status for HR idea'), { target: { value: 'In use' } })
    fireEvent.change(within(t).getByLabelText('Comment for HR idea'), { target: { value: '  Great idea  ' } })
    fireEvent.click(within(t).getAllByRole('button', { name: 'Save' })[2])

    expect(await within(t).findByText('Saved')).toBeInTheDocument()
    expect(fakeCalls.update).toEqual([
      { filters: [['id', 'uc-1']], changes: { status: 'In use', manager_comment: 'Great idea' } },
    ])
    // The status badge in that row now says "In use".
    const row = within(t).getByText('HR idea').closest('tr')
    expect(within(row).getAllByText('In use').length).toBeGreaterThan(0)
  })

  it('clears the comment when it is empty or only spaces', async () => {
    renderReview()
    await visibleTitles()
    const t = table()
    fireEvent.change(within(t).getByLabelText('Comment for HR testing'), { target: { value: '   ' } })
    fireEvent.click(within(t).getAllByRole('button', { name: 'Save' })[1])
    await within(t).findByText('Saved')
    expect(fakeCalls.update[0].changes).toEqual({ status: 'Testing', manager_comment: null })
  })

  it('shows a friendly error and keeps the typed values when saving fails', async () => {
    renderReview()
    await visibleTitles()
    const t = table()
    setUseCasesError('Failed to fetch')
    fireEvent.change(within(t).getByLabelText('Comment for HR idea'), { target: { value: 'Try it' } })
    fireEvent.click(within(t).getAllByRole('button', { name: 'Save' })[2])

    expect(await within(t).findByRole('alert')).toHaveTextContent('Could not reach the server')
    expect(within(t).getByLabelText('Comment for HR idea')).toHaveValue('Try it')
  })

  it('disables the Save button while saving', async () => {
    renderReview()
    await visibleTitles()
    const t = table()
    const save = within(t).getAllByRole('button', { name: 'Save' })[0]
    fireEvent.click(save)
    expect(within(t).getByRole('button', { name: 'Saving…' })).toBeDisabled()
    await waitFor(() => expect(within(t).getByText('Saved')).toBeInTheDocument())
  })
})
