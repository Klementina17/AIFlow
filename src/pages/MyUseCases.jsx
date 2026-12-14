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
import Card from '../components/Card.jsx'
import PageHeader from '../components/PageHeader.jsx'
import StatCard from '../components/StatCard.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import ToolChip from '../components/ToolChip.jsx'
import { primaryButton } from '../components/ui.js'
import { currentUser, useCases } from '../data/fakeData.js'
import { formatDate, formatHours, totalHoursInUse } from '../lib/stats.js'

export default function MyUseCases() {
  // Only the current user's use cases, newest first.
  const myUseCases = useCases
    .filter((uc) => uc.user_id === currentUser.id)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))

  const inUseCount = myUseCases.filter((uc) => uc.status === 'In use').length

  const newButton = (
    <Link to="/use-cases/new" className={primaryButton}>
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
        <Card className="px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50">
            <Inbox className="h-7 w-7 text-blue-600" />
          </div>
          <p className="mt-4 text-lg font-semibold text-slate-900">No use cases yet</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
            Start by logging the first way you use AI at work. It only takes a minute.
          </p>
          <div className="mt-6">{newButton}</div>
        </Card>
      ) : (
        <>
          <div className="mb-8 grid gap-4 sm:grid-cols-3">
            <StatCard icon={Layers} label="My use cases" value={myUseCases.length} color="slate" />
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
                className="flex flex-col p-6 transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-center justify-between gap-3">
                  <ToolChip tool={uc.ai_tool} />
                  <StatusBadge status={uc.status} />
                </div>

                <h2 className="mt-4 break-words text-lg font-semibold leading-snug text-slate-900">
                  {uc.title}
                </h2>
                <p className="mt-2 line-clamp-2 break-words text-sm leading-relaxed text-slate-500">
                  {uc.problem}
                </p>

                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-slate-400" />
                    <span className="font-semibold text-slate-800">
                      {formatHours(uc.hours_saved_per_week)}
                    </span>{' '}
                    hrs / week
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="h-4 w-4 text-slate-400" />
                    {formatDate(uc.created_at)}
                  </span>
                </div>

                {uc.manager_comment && (
                  <div className="mt-4 flex gap-3 rounded-xl bg-slate-50 p-3.5 text-sm">
                    <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                    <div>
                      <p className="font-semibold text-slate-800">Manager comment</p>
                      <p className="mt-0.5 text-slate-600">{uc.manager_comment}</p>
                    </div>
                  </div>
                )}

                <div className="mt-auto flex justify-end gap-1 pt-5">
                  <Link
                    to={`/use-cases/${uc.id}/edit`}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                  >
                    <Pencil className="h-4 w-4" />
                    Edit
                  </Link>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-rose-50 hover:text-rose-600"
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
