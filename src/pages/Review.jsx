import { useEffect, useState } from 'react'
import { AlertCircle, Check, Filter, Inbox, Loader2, SearchX } from 'lucide-react'
import Avatar from '../components/Avatar.jsx'
import ToolChip from '../components/ToolChip.jsx'
import Badge from '../components/ui/Badge.jsx'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import Input from '../components/ui/Input.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import Select from '../components/ui/Select.jsx'
import { STATUSES } from '../data/options.js'
import { formatHours, getDepartmentName } from '../lib/stats.js'
import { fetchAllUseCases, fetchDepartments, friendlyDbError, saveReview } from '../lib/useCasesApi.js'

const COMMENT_MAX_LENGTH = 500

// The author's name comes along with each use case (see fetchAllUseCases).
function authorName(useCase) {
  return useCase.profiles?.full_name || 'Unknown'
}

// Status dropdown, comment field and Save button for one use case.
// The typed values live in the Review page (see `drafts` there), so the table
// (laptop) and the cards (phone) always show the same thing.
function ReviewControls({ useCase, draft, onChange, onSave }) {
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Select
          small
          aria-label={`Status for ${useCase.title}`}
          value={draft.status}
          onChange={(e) => onChange({ status: e.target.value })}
          className="flex-1"
        >
          {STATUSES.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </Select>
        <Button type="button" className="px-3 py-2" onClick={onSave} disabled={draft.saving}>
          {draft.saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {draft.saving ? 'Saving…' : 'Save'}
        </Button>
      </div>
      <Input
        small
        type="text"
        aria-label={`Comment for ${useCase.title}`}
        placeholder="Add a short comment…"
        maxLength={COMMENT_MAX_LENGTH}
        value={draft.comment}
        onChange={(e) => onChange({ comment: e.target.value })}
      />
      {draft.saved && (
        <p className="flex items-center gap-1 text-xs text-emerald-400">
          <Check className="h-3.5 w-3.5" />
          Saved
        </p>
      )}
      {draft.error && (
        <p role="alert" className="text-xs text-rose-400">
          {draft.error}
        </p>
      )}
    </div>
  )
}

// Author name with initials and the use case's department underneath.
function Author({ useCase, departments }) {
  const name = authorName(useCase)
  return (
    <div className="flex items-center gap-3">
      <Avatar name={name} size="sm" />
      <div className="min-w-0">
        <p className="truncate font-medium text-zinc-100">{name}</p>
        <p className="text-xs text-zinc-500">{getDepartmentName(useCase.department_id, departments)}</p>
      </div>
    </div>
  )
}

export default function Review() {
  // All use cases from the database (already newest first), and how loading went:
  // 'loading' -> 'ready' or 'error'.
  const [useCases, setUseCases] = useState([])
  const [departments, setDepartments] = useState([])
  const [loadState, setLoadState] = useState('loading')
  const [reloadCount, setReloadCount] = useState(0)

  // The chosen filters ('' = all).
  const [statusFilter, setStatusFilter] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('')

  // What the manager typed per use case, before or while saving:
  // { [useCaseId]: { status, comment, saving, saved, error } }
  const [drafts, setDrafts] = useState({})

  // Load all use cases and the departments.
  useEffect(() => {
    let ignore = false
    setLoadState('loading')
    fetchAllUseCases()
      .then((rows) => {
        if (ignore) return
        setUseCases(rows)
        setDrafts({})
        setLoadState('ready')
      })
      .catch(() => {
        if (!ignore) setLoadState('error')
      })
    // If departments fail to load, the list still works (names show "Unknown").
    fetchDepartments()
      .then((rows) => {
        if (!ignore) setDepartments(rows)
      })
      .catch(() => {})
    return () => {
      ignore = true
    }
  }, [reloadCount])

  // The draft for one use case: what the manager typed, or else the saved values.
  function getDraft(useCase) {
    return {
      status: useCase.status,
      comment: useCase.manager_comment ?? '',
      saving: false,
      saved: false,
      error: '',
      ...drafts[useCase.id],
    }
  }

  function updateDraft(id, changes) {
    setDrafts((all) => ({ ...all, [id]: { ...all[id], ...changes } }))
  }

  // The manager changes the dropdown or comment: hide the old "Saved" / error message.
  function handleChange(id, changes) {
    updateDraft(id, { ...changes, saved: false, error: '' })
  }

  async function handleSave(useCase) {
    const draft = getDraft(useCase)
    if (draft.saving) return
    updateDraft(useCase.id, { saving: true, saved: false, error: '' })
    try {
      const saved = await saveReview(useCase.id, draft.status, draft.comment)
      // Show the new status and comment without loading everything again.
      setUseCases((list) => list.map((uc) => (uc.id === useCase.id ? { ...uc, ...saved } : uc)))
      updateDraft(useCase.id, { saving: false, saved: true, comment: saved.manager_comment ?? '' })
    } catch (error) {
      // Keep what the manager typed, and show why it failed.
      updateDraft(useCase.id, { saving: false, error: friendlyDbError(error) })
    }
  }

  function clearFilters() {
    setStatusFilter('')
    setDepartmentFilter('')
  }

  // Both filters work together.
  const visible = useCases.filter(
    (uc) =>
      (statusFilter === '' || uc.status === statusFilter) &&
      (departmentFilter === '' || uc.department_id === departmentFilter),
  )

  function controlsFor(uc) {
    return (
      <ReviewControls
        useCase={uc}
        draft={getDraft(uc)}
        onChange={(changes) => handleChange(uc.id, changes)}
        onSave={() => handleSave(uc)}
      />
    )
  }

  return (
    <div>
      <PageHeader
        title="Review use cases"
        description="Check what your team has logged, update the status and leave feedback."
      />

      {loadState === 'loading' && (
        <Card className="flex items-center justify-center gap-3 px-6 py-16 text-sm text-zinc-400">
          <Loader2 className="h-5 w-5 animate-spin text-violet-400" />
          Loading use cases…
        </Card>
      )}

      {loadState === 'error' && (
        <EmptyState
          icon={AlertCircle}
          title="Could not load the use cases"
          text="Something went wrong while loading. Check your internet connection and try again."
          action={
            <Button variant="secondary" onClick={() => setReloadCount((n) => n + 1)}>
              Try again
            </Button>
          }
        />
      )}

      {loadState === 'ready' && useCases.length === 0 && (
        <EmptyState
          icon={Inbox}
          title="No use cases yet"
          text="When employees log the ways they use AI, they show up here for review."
        />
      )}

      {loadState === 'ready' && useCases.length > 0 && (
        <>
          <Card className="mb-6 flex flex-wrap items-center gap-3 p-4">
            <div className="flex items-center gap-2 pr-2 text-sm font-semibold text-zinc-300">
              <Filter className="h-4 w-4 text-violet-400" />
              Filters
            </div>
            <Select
              small
              aria-label="Filter by status"
              className="w-44"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All statuses</option>
              {STATUSES.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </Select>
            <Select
              small
              aria-label="Filter by department"
              className="w-48"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
            >
              <option value="">All departments</option>
              {departments.map((dep) => (
                <option key={dep.id} value={dep.id}>
                  {dep.name}
                </option>
              ))}
            </Select>
            <p className="ml-auto text-sm text-zinc-500" data-testid="review-count">
              <span className="font-semibold text-zinc-100">{visible.length}</span>{' '}
              {visible.length === 1 ? 'use case' : 'use cases'}
            </p>
          </Card>

          {visible.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No use cases match these filters"
              text="Try another status or department."
              action={
                <Button variant="secondary" onClick={clearFilters}>
                  Clear filters
                </Button>
              }
            />
          ) : (
            <>
              {/* Laptop and bigger: a table */}
              <Card className="hidden overflow-hidden md:block">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-white/10 bg-white/[0.02] text-xs uppercase tracking-wider text-zinc-500">
                      <tr>
                        <th className="px-5 py-3.5 font-semibold">Use case</th>
                        <th className="px-5 py-3.5 font-semibold">Author</th>
                        <th className="px-5 py-3.5 font-semibold">Tool</th>
                        <th className="px-5 py-3.5 text-right font-semibold">Hrs/week</th>
                        <th className="px-5 py-3.5 font-semibold">Status</th>
                        <th className="px-5 py-3.5 font-semibold">Review</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {visible.map((uc) => (
                        <tr key={uc.id} className="align-top transition hover:bg-white/[0.02]">
                          <td className="max-w-xs px-5 py-4">
                            <p className="break-words font-semibold text-white">{uc.title}</p>
                            <p className="mt-1 line-clamp-2 break-words text-zinc-500">{uc.problem}</p>
                          </td>
                          <td className="px-5 py-4">
                            <Author useCase={uc} departments={departments} />
                          </td>
                          <td className="px-5 py-4">
                            <ToolChip tool={uc.ai_tool} />
                          </td>
                          <td className="px-5 py-4 text-right font-semibold tabular-nums text-white">
                            {formatHours(uc.hours_saved_per_week)}
                          </td>
                          <td className="px-5 py-4">
                            <Badge status={uc.status} />
                          </td>
                          <td className="w-72 px-5 py-4">{controlsFor(uc)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>

              {/* Phone: cards */}
              <div className="space-y-4 md:hidden" data-testid="review-cards">
                {visible.map((uc) => (
                  <Card key={uc.id} className="p-5">
                    <div className="flex items-center justify-between gap-3">
                      <ToolChip tool={uc.ai_tool} />
                      <Badge status={uc.status} />
                    </div>
                    <h2 className="mt-3 break-words font-semibold text-white">{uc.title}</h2>
                    <p className="mt-1 line-clamp-2 break-words text-sm text-zinc-400">{uc.problem}</p>
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <Author useCase={uc} departments={departments} />
                      <p className="text-sm text-zinc-500">
                        <span className="font-semibold text-white">{formatHours(uc.hours_saved_per_week)}</span>{' '}
                        hrs/week
                      </p>
                    </div>
                    <div className="mt-4 border-t border-white/10 pt-4">{controlsFor(uc)}</div>
                  </Card>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}
