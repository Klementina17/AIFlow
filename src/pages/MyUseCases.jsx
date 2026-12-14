import { Link } from 'react-router-dom'
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  Inbox,
  Layers,
  MessageSquare,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import Badge from '../components/ui/Badge.jsx'
import { buttonClass } from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import StatCard from '../components/ui/StatCard.jsx'
import ToolChip from '../components/ToolChip.jsx'
import { currentUser, useCases } from '../data/fakeData.js'
import { formatDate, formatHours, totalHoursInUse } from '../lib/stats.js'

export default function MyUseCases() {
  // Only the current user's use cases, newest first.
  const myUseCases = useCases
    .filter((uc) => uc.user_id === currentUser.id)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))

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

      {myUseCases.length === 0 ? (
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
      )}
    </div>
  )
}
