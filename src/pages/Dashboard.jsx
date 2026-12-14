import { useEffect, useState } from 'react'
import { AlertCircle, CheckCircle2, Clock, FlaskConical, Inbox, Layers, Loader2 } from 'lucide-react'
import Badge from '../components/ui/Badge.jsx'
import Card from '../components/ui/Card.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import StatCard from '../components/ui/StatCard.jsx'
import {
  aiToolUsage,
  countByStatus,
  formatHours,
  hoursByDepartment,
  totalHoursInUse,
} from '../lib/stats.js'
import { fetchAllUseCases, fetchDepartments, friendlyDbError } from '../lib/useCasesApi.js'

// A simple horizontal bar made with plain CSS. `percent` is 0 to 100.
function Bar({ percent, color = 'from-violet-600 to-violet-400' }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-white/5">
      <div
        className={`h-full rounded-full bg-gradient-to-r shadow-[0_0_12px_rgba(139,92,246,0.5)] ${color}`}
        style={{ width: `${percent}%` }}
      />
    </div>
  )
}

// How full a bar is, compared to the biggest value. Never divides by 0.
function percentOf(value, max) {
  return max > 0 ? (value / max) * 100 : 0
}

// The biggest number in a list, or 0 when the list is empty.
function biggest(numbers) {
  return Math.max(0, ...numbers)
}

const PAGE_TITLE = 'Dashboard'
const PAGE_DESCRIPTION = 'How much time AI saves the company, by status, department and tool.'

export default function Dashboard() {
  // All use cases and departments from the database, and how loading went:
  // 'loading' -> 'ready' or 'error'. The page loads fresh data every time it opens.
  // RLS gives a manager every use case (an employee would only get their own,
  // but employees cannot open this page anyway).
  const [useCases, setUseCases] = useState([])
  const [departments, setDepartments] = useState([])
  const [loadState, setLoadState] = useState('loading')
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    let ignore = false
    fetchAllUseCases()
      .then((rows) => {
        if (ignore) return
        setUseCases(rows)
        setLoadState('ready')
      })
      .catch((error) => {
        if (ignore) return
        setErrorMessage(friendlyDbError(error))
        setLoadState('error')
      })
    // If departments fail to load, the other cards still work
    // (the department card just has no rows).
    fetchDepartments()
      .then((rows) => {
        if (!ignore) setDepartments(rows)
      })
      .catch(() => {})
    return () => {
      ignore = true
    }
  }, [])

  if (loadState === 'loading') {
    return (
      <div>
        <PageHeader title={PAGE_TITLE} description={PAGE_DESCRIPTION} />
        <Card className="flex items-center justify-center gap-2 p-10 text-zinc-400">
          <Loader2 className="h-5 w-5 animate-spin" />
          Loading dashboard…
        </Card>
      </div>
    )
  }

  if (loadState === 'error') {
    return (
      <div>
        <PageHeader title={PAGE_TITLE} description={PAGE_DESCRIPTION} />
        <Card className="p-6">
          <p role="alert" className="flex items-center gap-3 text-rose-300">
            <AlertCircle className="h-5 w-5 shrink-0" />
            {errorMessage}
          </p>
        </Card>
      </div>
    )
  }

  // The 4 numbers, worked out by the helpers in src/lib/stats.js.
  const total = totalHoursInUse(useCases)
  const statusCounts = countByStatus(useCases)
  const departmentHours = hoursByDepartment(useCases, departments)
  const toolUsage = aiToolUsage(useCases)

  const countFor = (status) => statusCounts.find((row) => row.status === status).count
  const maxDepartmentHours = biggest(departmentHours.map((row) => row.hours))
  const maxToolCount = biggest(toolUsage.map((row) => row.count))

  return (
    <div>
      <PageHeader title={PAGE_TITLE} description={PAGE_DESCRIPTION} />

      {useCases.length === 0 && (
        <Card className="mb-6 flex items-center gap-3 p-4 text-sm text-zinc-400">
          <Inbox className="h-5 w-5 shrink-0 text-violet-300" />
          No use cases yet. The numbers will appear here once employees log their first use cases.
        </Card>
      )}

      {/* Top row: key numbers */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-600 to-purple-800 p-5 text-white shadow-[0_0_40px_-8px_rgba(139,92,246,0.7)] ring-1 ring-inset ring-white/20">
          <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/15 blur-2xl" />
          <div className="relative flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
              <Clock className="h-5 w-5" />
            </div>
            <h2 className="text-sm font-medium text-violet-100">Total hours saved per week</h2>
          </div>
          <p className="relative mt-4 text-4xl font-bold tracking-tight">{formatHours(total)}</p>
          <p className="relative mt-1 text-xs text-violet-200">Counting only use cases with status "In use"</p>
        </div>
        <StatCard icon={CheckCircle2} label="In use" value={countFor('In use')} color="emerald" />
        <StatCard icon={FlaskConical} label="Testing" value={countFor('Testing')} color="amber" />
        <StatCard icon={Layers} label="Total use cases" value={useCases.length} color="zinc" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Use cases per status */}
        <Card className="p-6">
          <h2 className="font-semibold text-white">Use cases per status</h2>
          <p className="mt-1 text-sm text-zinc-500">Where every idea stands today</p>
          <ul className="mt-6 space-y-4">
            {statusCounts.map((row) => (
              <li key={row.status} className="flex items-center justify-between">
                <Badge status={row.status} />
                <span className="text-lg font-bold tabular-nums text-white">{row.count}</span>
              </li>
            ))}
          </ul>
        </Card>

        {/* Hours by department */}
        <Card className="p-6">
          <h2 className="font-semibold text-white">Hours saved by department</h2>
          <p className="mt-1 text-sm text-zinc-500">Per week, "In use" only</p>
          <ul className="mt-6 space-y-4">
            {departmentHours.map((row) => (
              <li key={row.department}>
                <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                  <span className="min-w-0 truncate font-medium text-zinc-300">{row.department}</span>
                  <span className="shrink-0 font-semibold tabular-nums text-white">{formatHours(row.hours)} h</span>
                </div>
                <Bar percent={percentOf(row.hours, maxDepartmentHours)} />
              </li>
            ))}
          </ul>
        </Card>

        {/* Most used AI tools */}
        <Card className="p-6">
          <h2 className="font-semibold text-white">Most used AI tools</h2>
          <p className="mt-1 text-sm text-zinc-500">Number of use cases per tool (all statuses)</p>
          <ol className="mt-6 space-y-4">
            {toolUsage.map((row, index) => (
              <li key={row.tool}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="font-medium text-zinc-300">
                    <span className="mr-2 text-zinc-600">{index + 1}</span>
                    {row.tool}
                  </span>
                  <span className="font-semibold tabular-nums text-white">{row.count}</span>
                </div>
                <Bar percent={percentOf(row.count, maxToolCount)} color="from-fuchsia-600 to-purple-400" />
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </div>
  )
}
