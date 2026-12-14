import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/App.jsx'
import {
  fakeCalls,
  fakeEmployee,
  setFakeUseCases,
  setFakeUser,
  setUseCasesError,
} from './fakeSupabase.js'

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

// A use case row, like the database would return it.
function makeUseCase(changes) {
  return {
    id: 'uc-a',
    user_id: fakeEmployee.id,
    title: 'A use case',
    problem: 'Some problem',
    ai_tool: 'Claude',
    department_id: 'dep-hr',
    hours_saved_per_week: 1,
    status: 'Idea',
    manager_comment: null,
    created_at: '2026-11-01T09:00:00Z',
    ...changes,
  }
}

const olderInUse = makeUseCase({
  id: 'uc-old',
  title: 'Older use case',
  status: 'In use',
  hours_saved_per_week: 3,
  manager_comment: 'Great work!',
  created_at: '2026-10-01T09:00:00Z',
})
const newerIdea = makeUseCase({
  id: 'uc-new',
  title: 'Newer use case',
  hours_saved_per_week: 2,
  created_at: '2026-12-01T09:00:00Z',
})
const someoneElses = makeUseCase({ id: 'uc-other', user_id: 'someone-else', title: 'Not mine' })

beforeEach(() => {
  setFakeUser(fakeEmployee)
  setFakeUseCases([olderInUse, newerIdea, someoneElses])
})

// Fill in the form fields by their labels.
function fillForm({ title, problem, hours }) {
  if (title !== undefined) fireEvent.change(screen.getByLabelText(/Title/), { target: { value: title } })
  if (problem !== undefined) fireEvent.change(screen.getByLabelText(/Problem it solves/), { target: { value: problem } })
  if (hours !== undefined) fireEvent.change(screen.getByLabelText('Hours saved per week'), { target: { value: hours } })
}

describe('My use cases list', () => {
  it('shows only my own use cases, newest first, with status and manager comment', async () => {
    renderAt('/my-use-cases')
    const titles = await screen.findAllByRole('heading', { level: 2 })
    expect(titles.map((h) => h.textContent)).toEqual(['Newer use case', 'Older use case'])
    expect(screen.queryByText('Not mine')).not.toBeInTheDocument()
    expect(screen.getByText('Great work!')).toBeInTheDocument()
  })

  it('stat cards count my use cases and hours from "In use" only', async () => {
    renderAt('/my-use-cases')
    await screen.findByText('Newer use case')
    // The big number sits right after the label's row in each stat card.
    const statValue = (label) => screen.getByText(label, { selector: 'p' }).parentElement.nextElementSibling
    expect(statValue('My use cases')).toHaveTextContent('2')
    expect(statValue('In use')).toHaveTextContent('1')
    expect(statValue('Hours saved per week')).toHaveTextContent('3')
  })

  it('a new user sees the friendly empty message', async () => {
    setFakeUseCases([])
    renderAt('/my-use-cases')
    expect(await screen.findByText('No use cases yet')).toBeInTheDocument()
  })

  it('shows a friendly message when loading fails', async () => {
    setUseCasesError('boom')
    renderAt('/my-use-cases')
    expect(await screen.findByText('Could not load your use cases')).toBeInTheDocument()
  })
})

describe('Create a use case', () => {
  it('sends the form fields and my id, but never status or manager comment', async () => {
    renderAt('/use-cases/new')
    // Wait for the departments; my own department (HR) is chosen first.
    await waitFor(() => expect(screen.getByLabelText('Department')).toHaveValue('dep-hr'))
    fillForm({ title: '  Write job ads  ', problem: 'Took hours', hours: '2.5' })
    fireEvent.click(screen.getByRole('button', { name: 'Save use case' }))

    // Back on the list, the new use case is shown with status Idea.
    expect(await screen.findByText('Write job ads')).toBeInTheDocument()
    expect(fakeCalls.insert).toHaveLength(1)
    expect(fakeCalls.insert[0]).toEqual({
      title: 'Write job ads',
      problem: 'Took hours',
      ai_tool: 'ChatGPT',
      department_id: 'dep-hr',
      hours_saved_per_week: 2.5,
      user_id: fakeEmployee.id,
    })
  })

  it.each([
    [{ title: '   ', problem: 'Something' }, 'Please enter a title.'],
    [{ title: 'Title', problem: '' }, 'Please describe the problem it solves.'],
    [{ title: 'Title', problem: 'Something', hours: '-1' }, 'Hours saved per week must be a number, 0 or more.'],
  ])('does not save invalid input: %o', async (input, message) => {
    renderAt('/use-cases/new')
    await waitFor(() => expect(screen.getByLabelText('Department')).toHaveValue('dep-hr'))
    fillForm(input)
    fireEvent.click(screen.getByRole('button', { name: 'Save use case' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(message)
    expect(fakeCalls.insert).toHaveLength(0)
  })

  it('shows a friendly error when saving fails and keeps what was typed', async () => {
    renderAt('/use-cases/new')
    await waitFor(() => expect(screen.getByLabelText('Department')).toHaveValue('dep-hr'))
    fillForm({ title: 'My title', problem: 'My problem' })
    setUseCasesError('boom')
    fireEvent.click(screen.getByRole('button', { name: 'Save use case' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong. Please try again.')
    expect(screen.getByLabelText(/Title/)).toHaveValue('My title')
  })
})

describe('Edit a use case', () => {
  it('fills the form, shows status and comment read-only, and never sends them', async () => {
    renderAt('/use-cases/uc-old/edit')
    expect(await screen.findByLabelText(/Title/)).toHaveValue('Older use case')
    expect(screen.getByText('Great work!')).toBeInTheDocument()
    expect(screen.queryByLabelText(/status/i)).not.toBeInTheDocument()

    fillForm({ title: 'Changed title' })
    fireEvent.click(screen.getByRole('button', { name: 'Save use case' }))

    expect(await screen.findByText('Changed title')).toBeInTheDocument()
    const { changes } = fakeCalls.update[0]
    expect(changes.title).toBe('Changed title')
    expect(changes).not.toHaveProperty('status')
    expect(changes).not.toHaveProperty('manager_comment')
  })

  it('shows "not found" for someone else\'s use case', async () => {
    renderAt('/use-cases/uc-other/edit')
    expect(await screen.findByText('This use case was not found.')).toBeInTheDocument()
    expect(screen.queryByLabelText(/Title/)).not.toBeInTheDocument()
  })
})

describe('Delete a use case', () => {
  it('opens the confirm popup; Cancel keeps the card', async () => {
    renderAt('/my-use-cases')
    fireEvent.click(await screen.findByRole('button', { name: 'Delete Older use case' }))
    const dialog = screen.getByRole('dialog', { name: 'Delete this use case?' })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText('Older use case')).toBeInTheDocument()
    expect(fakeCalls.delete).toHaveLength(0)
  })

  it('confirming removes the card', async () => {
    renderAt('/my-use-cases')
    fireEvent.click(await screen.findByRole('button', { name: 'Delete Older use case' }))
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }))

    await waitFor(() => expect(screen.queryByText('Older use case')).not.toBeInTheDocument())
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(fakeCalls.delete[0].filters).toEqual([['id', 'uc-old']])
  })

  it('a failed delete shows a friendly error and keeps the card', async () => {
    renderAt('/my-use-cases')
    fireEvent.click(await screen.findByRole('button', { name: 'Delete Older use case' }))
    setUseCasesError('boom')
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }))

    expect(await within(screen.getByRole('dialog')).findByRole('alert')).toHaveTextContent('Something went wrong')
    expect(screen.getByText('Older use case')).toBeInTheDocument()
  })
})
