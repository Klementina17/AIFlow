import { Link } from 'react-router-dom'
import Button, { buttonClass } from './ui/Button.jsx'
import Input from './ui/Input.jsx'
import Select from './ui/Select.jsx'
import Textarea from './ui/Textarea.jsx'
import { AI_TOOLS, departments } from '../data/fakeData.js'

const required = <span className="text-rose-400">*</span>

// The create / edit form. In edit mode, `useCase` fills in the fields.
// Saving does nothing yet (no database in this feature).
export default function UseCaseForm({ useCase }) {
  function handleSubmit(event) {
    event.preventDefault()
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="space-y-6 p-6 sm:p-8">
        <Input
          id="title"
          label={<>Title {required}</>}
          type="text"
          required
          placeholder="e.g. Draft weekly sales reports"
          defaultValue={useCase?.title}
        />

        <Textarea
          id="problem"
          label={<>Problem it solves {required}</>}
          rows={5}
          required
          placeholder="What took a long time before? How does AI help?"
          defaultValue={useCase?.problem}
          hint="A few sentences are enough."
        />

        <div className="grid gap-6 sm:grid-cols-2">
          <Select id="ai_tool" label="AI tool" defaultValue={useCase?.ai_tool ?? AI_TOOLS[0]}>
            {AI_TOOLS.map((tool) => (
              <option key={tool} value={tool}>
                {tool}
              </option>
            ))}
          </Select>

          <Select
            id="department"
            label="Department"
            defaultValue={useCase?.department_id ?? departments[0].id}
          >
            {departments.map((dep) => (
              <option key={dep.id} value={dep.id}>
                {dep.name}
              </option>
            ))}
          </Select>
        </div>

        <Input
          id="hours"
          label="Hours saved per week"
          type="number"
          min="0"
          step="0.5"
          defaultValue={useCase?.hours_saved_per_week ?? 0}
          right={<span className="pr-2 text-sm text-zinc-500">hrs</span>}
          hint="Your best estimate. 0 is fine for new ideas."
          className="sm:w-1/2 sm:pr-3"
        />
      </div>

      <div className="flex flex-wrap justify-end gap-3 rounded-b-2xl border-t border-white/10 bg-white/[0.02] px-6 py-4 sm:px-8">
        <Link to="/my-use-cases" className={buttonClass('secondary')}>
          Cancel
        </Link>
        <Button type="submit">Save use case</Button>
      </div>
    </form>
  )
}
