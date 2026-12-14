import { Filter } from 'lucide-react'
import Avatar from '../components/Avatar.jsx'
import ToolChip from '../components/ToolChip.jsx'
import Badge from '../components/ui/Badge.jsx'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import Input from '../components/ui/Input.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import Select from '../components/ui/Select.jsx'
import { departments, profiles, STATUSES, useCases } from '../data/fakeData.js'
import { formatHours, getAuthorName, getDepartmentName } from '../lib/stats.js'

// Status dropdown, comment field and Save button. Visual only for now.
function ReviewControls({ useCase }) {
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Select small aria-label="Change status" defaultValue={useCase.status} className="flex-1">
          {STATUSES.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </Select>
        <Button type="button" className="px-3 py-2">
          Save
        </Button>
      </div>
      <Input
        small
        type="text"
        aria-label="Manager comment"
        placeholder="Add a short comment…"
        defaultValue={useCase.manager_comment}
      />
    </div>
  )
}

// Author name with initials and department underneath.
function Author({ useCase }) {
  const name = getAuthorName(useCase.user_id, profiles)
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
  const sorted = [...useCases].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))

  return (
    <div>
      <PageHeader
        title="Review use cases"
        description="Check what your team has logged, update the status and leave feedback."
      />

      {/* Filters: visual only, they do not filter yet */}
      <Card className="mb-6 flex flex-wrap items-center gap-3 p-4">
        <div className="flex items-center gap-2 pr-2 text-sm font-semibold text-zinc-300">
          <Filter className="h-4 w-4 text-violet-400" />
          Filters
        </div>
        <Select small aria-label="Filter by status" className="w-44">
          <option>All statuses</option>
          {STATUSES.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </Select>
        <Select small aria-label="Filter by department" className="w-48">
          <option>All departments</option>
          {departments.map((dep) => (
            <option key={dep.id}>{dep.name}</option>
          ))}
        </Select>
        <p className="ml-auto text-sm text-zinc-500">
          <span className="font-semibold text-zinc-100">{sorted.length}</span> use cases
        </p>
      </Card>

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
              {sorted.map((uc) => (
                <tr key={uc.id} className="align-top transition hover:bg-white/[0.02]">
                  <td className="max-w-xs px-5 py-4">
                    <p className="break-words font-semibold text-white">{uc.title}</p>
                    <p className="mt-1 line-clamp-2 break-words text-zinc-500">{uc.problem}</p>
                  </td>
                  <td className="px-5 py-4">
                    <Author useCase={uc} />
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
                  <td className="w-72 px-5 py-4">
                    <ReviewControls useCase={uc} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Phone: cards */}
      <div className="space-y-4 md:hidden">
        {sorted.map((uc) => (
          <Card key={uc.id} className="p-5">
            <div className="flex items-center justify-between gap-3">
              <ToolChip tool={uc.ai_tool} />
              <Badge status={uc.status} />
            </div>
            <h2 className="mt-3 break-words font-semibold text-white">{uc.title}</h2>
            <p className="mt-1 line-clamp-2 break-words text-sm text-zinc-400">{uc.problem}</p>
            <div className="mt-4 flex items-center justify-between gap-3">
              <Author useCase={uc} />
              <p className="text-sm text-zinc-500">
                <span className="font-semibold text-white">{formatHours(uc.hours_saved_per_week)}</span>{' '}
                hrs/week
              </p>
            </div>
            <div className="mt-4 border-t border-white/10 pt-4">
              <ReviewControls useCase={uc} />
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
