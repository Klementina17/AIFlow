import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock,
  Inbox,
  Layers,
  Loader2,
  MessageSquare,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import Badge from '../components/ui/Badge.jsx'
import Button, { buttonClass } from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import StatCard from '../components/ui/StatCard.jsx'
import ToolChip from '../components/ToolChip.jsx'
import { useAuth } from '../lib/AuthContext.jsx'
import { formatDate, formatHours, totalHoursInUse } from '../lib/stats.js'
import { deleteUseCase, fetchMyUseCases, friendlyDbError } from '../lib/useCasesApi.js'

export default function MyUseCases() {
  const { user } = useAuth()
  const userId = user?.id

  // The list from the database (already newest first), and how loading went:
  // 'loading' -> 'ready' or 'error'.
  const [myUseCases, setMyUseCases] = useState([])
  const [loadState, setLoadState] = useState('loading')
  // Changing this number loads the list again ("Try again" button).
  const [reloadCount, setReloadCount] = useState(0)

  // The use case waiting in the "Are you sure?" popup (null = popup closed).
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  // Load my use cases from Supabase.
  useEffect(() => {
    if (!userId) return
    let ignore = false
    setLoadState('loading')
    fetchMyUseCases(userId)
      .then((rows) => {
        if (ignore) return
        setMyUseCases(rows)
        setLoadState('ready')
      })
      .catch(() => {
        if (!ignore) setLoadState('error')
      })
    return () => {
      ignore = true
    }
  }, [userId, reloadCount])

  function askToDelete(useCase) {
    setDeleteError('')
    setToDelete(useCase)
  }

  // useCallback keeps the same function between renders, so the popup's Esc listener stays put.
  const closeDeletePopup = useCallback(() => {
    setToDelete(null)
    setDeleteError('')
  }, [])

  async function confirmDelete() {
    setDeleting(true)
    setDeleteError('')
    try {
      await deleteUseCase(toDelete.id)
      // Remove the card from the list without loading everything again.
      setMyUseCases((list) => list.filter((uc) => uc.id !== toDelete.id))
      setToDelete(null)
    } catch (error) {
      setDeleteError(friendlyDbError(error))
    } finally {
      setDeleting(false)
    }
  }

  const inUseCount = myUseCases.filter((uc) => uc.status === 'In use').length

  const newButton = (
    <Link to="/use-cases/new" className={buttonClass('primary')}>
      <Plus className="h-4 w-4" />
      New use case
    </Link>
  )

  return (
    <div>
      <PageHeader
        title="My use cases"
        description="Everything you have logged, newest first."
        action={newButton}
      />

      {loadState === 'loading' && (
        <Card className="flex items-center justify-center gap-3 px-6 py-16 text-sm text-zinc-400">
          <Loader2 className="h-5 w-5 animate-spin text-violet-400" />
          Loading your use cases…
        </Card>
      )}

      {loadState === 'error' && (
        <EmptyState
          icon={AlertCircle}
          title="Could not load your use cases"
          text="Something went wrong while loading. Check your internet connection and try again."
          action={
            <Button variant="secondary" onClick={() => setReloadCount((n) => n + 1)}>
              Try again
            </Button>
          }
        />
      )}

      {loadState === 'ready' &&
        (myUseCases.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No use cases yet"
          text="Start by logging the first way you use AI at work. It only takes a minute."
          action={newButton}
        />
      ) : (
        <>
          <div className="mb-8 grid gap-4 sm:grid-cols-3">
            <StatCard icon={Layers} label="My use cases" value={myUseCases.length} color="zinc" />
            <StatCard icon={CheckCircle2} label="In use" value={inUseCount} color="emerald" />
            <StatCard
              icon={Clock}
              label="Hours saved per week"
              value={formatHours(totalHoursInUse(myUseCases))}
              hint='From use cases "In use"'
            />
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            {myUseCases.map((uc) => (
              <Card
                key={uc.id}
                className="flex flex-col p-6 transition duration-200 hover:-translate-y-0.5 hover:border-violet-500/30 hover:shadow-[0_0_40px_-12px_rgba(139,92,246,0.45)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <ToolChip tool={uc.ai_tool} />
                  <Badge status={uc.status} />
                </div>

                <h2 className="mt-4 break-words text-lg font-semibold leading-snug text-white">
                  {uc.title}
                </h2>
                <p className="mt-2 line-clamp-2 break-words text-sm leading-relaxed text-zinc-400">
                  {uc.problem}
                </p>

                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-zinc-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4" />
                    <span className="font-semibold text-zinc-100">
                      {formatHours(uc.hours_saved_per_week)}
                    </span>{' '}
                    hrs / week
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="h-4 w-4" />
                    {formatDate(uc.created_at)}
                  </span>
                </div>

                {uc.manager_comment && (
                  <div className="mt-4 flex gap-3 rounded-xl border border-violet-500/20 bg-violet-500/[0.06] p-3.5 text-sm">
                    <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
                    <div>
                      <p className="font-semibold text-violet-200">Manager comment</p>
                      <p className="mt-0.5 text-zinc-300">{uc.manager_comment}</p>
                    </div>
                  </div>
                )}

                <div className="mt-auto flex justify-end gap-1 pt-5">
                  <Link
                    to={`/use-cases/${uc.id}/edit`}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-zinc-400 transition hover:bg-white/5 hover:text-white"
                  >
                    <Pencil className="h-4 w-4" />
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => askToDelete(uc)}
                    aria-label={`Delete ${uc.title}`}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-zinc-400 transition hover:bg-rose-500/10 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </>
        ))}

      <ConfirmDialog
        open={toDelete !== null}
        title="Delete this use case?"
        text={toDelete ? `"${toDelete.title}" will be deleted. This cannot be undone.` : ''}
        confirmLabel="Delete"
        busy={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onCancel={closeDeletePopup}
      />
    </div>
  )
}
