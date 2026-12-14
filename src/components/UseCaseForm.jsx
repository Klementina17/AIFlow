import { Link } from 'react-router-dom'
import { AI_TOOLS, departments } from '../data/fakeData.js'
import { inputClass, labelClass, primaryButton, secondaryButton } from './ui.js'

const hintClass = 'mt-1.5 text-xs text-slate-400'

// The create / edit form. In edit mode, `useCase` fills in the fields.
// Saving does nothing yet (no database in this feature).
export default function UseCaseForm({ useCase }) {
  function handleSubmit(event) {
    event.preventDefault()
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="space-y-6 p-6 sm:p-8">
        <div>
          <label htmlFor="title" className={labelClass}>
            Title <span className="text-rose-500">*</span>
          </label>
          <input
            id="title"
            type="text"
            required
            placeholder="e.g. Draft weekly sales reports"
            defaultValue={useCase?.title}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="problem" className={labelClass}>
            Problem it solves <span className="text-rose-500">*</span>
          </label>
          <textarea
            id="problem"
            rows={5}
            required
            placeholder="What took a long time before? How does AI help?"
            defaultValue={useCase?.problem}
            className={`${inputClass} resize-y`}
          />
          <p className={hintClass}>A few sentences are enough.</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="ai_tool" className={labelClass}>
              AI tool
            </label>
            <select id="ai_tool" defaultValue={useCase?.ai_tool ?? AI_TOOLS[0]} className={inputClass}>
              {AI_TOOLS.map((tool) => (
                <option key={tool} value={tool}>
                  {tool}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="department" className={labelClass}>
              Department
            </label>
            <select
              id="department"
              defaultValue={useCase?.department_id ?? departments[0].id}
              className={inputClass}
            >
              {departments.map((dep) => (
                <option key={dep.id} value={dep.id}>
                  {dep.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="sm:w-1/2 sm:pr-3">
          <label htmlFor="hours" className={labelClass}>
            Hours saved per week
          </label>
          <div className="relative">
            <input
              id="hours"
              type="number"
              min="0"
              step="0.5"
              defaultValue={useCase?.hours_saved_per_week ?? 0}
              className={`${inputClass} pr-14`}
            />
            <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm text-slate-400">
              hrs
            </span>
          </div>
          <p className={hintClass}>Your best estimate. 0 is fine for new ideas.</p>
        </div>
      </div>

      <div className="flex flex-wrap justify-end gap-3 rounded-b-2xl border-t border-slate-100 bg-slate-50/70 px-6 py-4 sm:px-8">
        <Link to="/my-use-cases" className={secondaryButton}>
          Cancel
        </Link>
        <button type="submit" className={primaryButton}>
          Save use case
        </button>
      </div>
    </form>
  )
}
