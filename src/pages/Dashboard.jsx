import { CheckCircle2, Clock, FlaskConical, Layers } from 'lucide-react'
import Card from '../components/Card.jsx'
import PageHeader from '../components/PageHeader.jsx'
import StatCard from '../components/StatCard.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { departments, useCases } from '../data/fakeData.js'
import {
  aiToolUsage,
  countByStatus,
  formatHours,
  hoursByDepartment,
  totalHoursInUse,
} from '../lib/stats.js'

// A simple horizontal bar made with plain CSS. `percent` is 0 to 100.
function Bar({ percent, color = 'bg-blue-500' }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
      <div className={`h-full rounded-full ${color}`} style={{ width: `${percent}%` }} />
    </div>
  )
}

function percentOf(value, max) {
  return max === 0 ? 0 : (value / max) * 100
}

export default function Dashboard() {
  const total = totalHoursInUse(useCases)
  const statusCounts = countByStatus(useCases)
  const departmentHours = hoursByDepartment(useCases, departments)
  const toolUsage = aiToolUsage(useCases)

  const countFor = (status) => statusCounts.find((row) => row.status === status).count
  const maxDepartmentHours = Math.max(...departmentHours.map((row) => row.hours))
  const maxToolCount = Math.max(...toolUsage.map((row) => row.count))

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="How much time AI saves the company, by status, department and tool."
      />

      {/* Top row: key numbers */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-blue-600 to-indigo-700 p-5 text-white shadow-lg shadow-blue-600/20">
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
          <div className="relative flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
              <Clock className="h-5 w-5" />
            </div>
            <h2 className="text-sm font-medium text-blue-100">Total hours saved per week</h2>
          </div>
          <p className="relative mt-4 text-4xl font-bold tracking-tight">{formatHours(total)}</p>
          <p className="relative mt-1 text-xs text-blue-100">Counting only use cases with status "In use"</p>
        </Card>
        <StatCard icon={CheckCircle2} label="In use" value={countFor('In use')} color="emerald" />
        <StatCard icon={FlaskConical} label="Testing" value={countFor('Testing')} color="amber" />
        <StatCard icon={Layers} label="Total use cases" value={useCases.length} color="slate" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Use cases per status */}
        <Card className="p-6">
          <h2 className="font-semibold text-slate-900">Use cases per status</h2>
          <p className="mt-1 text-sm text-slate-500">Where every idea stands today</p>
          <ul className="mt-6 space-y-4">
            {statusCounts.map((row) => (
              <li key={row.status} className="flex items-center justify-between">
                <StatusBadge status={row.status} />
                <span className="text-lg font-bold tabular-nums text-slate-900">{row.count}</span>
              </li>
            ))}
          </ul>
        </Card>

        {/* Hours by department */}
        <Card className="p-6">
          <h2 className="font-semibold text-slate-900">Hours saved by department</h2>
          <p className="mt-1 text-sm text-slate-500">Per week, "In use" only</p>
          <ul className="mt-6 space-y-4">
            {departmentHours.map((row) => (
              <li key={row.department}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">{row.department}</span>
                  <span className="font-semibold tabular-nums text-slate-900">
                    {formatHours(row.hours)} h
                  </span>
                </div>
                <Bar percent={percentOf(row.hours, maxDepartmentHours)} />
              </li>
            ))}
          </ul>
        </Card>

        {/* Most used AI tools */}
        <Card className="p-6">
          <h2 className="font-semibold text-slate-900">Most used AI tools</h2>
          <p className="mt-1 text-sm text-slate-500">Number of use cases per tool</p>
          <ol className="mt-6 space-y-4">
            {toolUsage.map((row, index) => (
              <li key={row.tool}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">
                    <span className="mr-2 text-slate-400">{index + 1}</span>
                    {row.tool}
                  </span>
                  <span className="font-semibold tabular-nums text-slate-900">{row.count}</span>
                </div>
                <Bar percent={percentOf(row.count, maxToolCount)} color="bg-indigo-500" />
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </div>
  )
}
