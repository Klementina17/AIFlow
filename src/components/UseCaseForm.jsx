import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button, { buttonClass } from './ui/Button.jsx'
import Input from './ui/Input.jsx'
import Select from './ui/Select.jsx'
import Textarea from './ui/Textarea.jsx'
import { AI_TOOLS } from '../data/options.js'
import { useAuth } from '../lib/AuthContext.jsx'
import {
  createUseCase,
  fetchDepartments,
  friendlyDbError,
  updateUseCase,
  validateUseCase,
} from '../lib/useCasesApi.js'

const required = <span className="text-rose-400">*</span>
const alertClass = 'rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300'

// The create / edit form. In edit mode, `useCase` fills in the fields.
// It saves only title, problem, AI tool, department and hours.
// It has no status or manager comment fields: only a manager may change those.
export default function UseCaseForm({ useCase }) {
  const isEdit = Boolean(useCase)
  const { user, profile } = useAuth()
  const navigate = useNavigate()

  const [values, setValues] = useState({
    title: useCase?.title ?? '',
    problem: useCase?.problem ?? '',
    ai_tool: useCase?.ai_tool ?? AI_TOOLS[0],
    department_id: useCase?.department_id ?? '',
    hours_saved_per_week: String(useCase?.hours_saved_per_week ?? 0),
  })
  const [departments, setDepartments] = useState([])
  const [departmentsError, setDepartmentsError] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // Load the departments for the dropdown from the database.
  // For a new use case, pre-select the user's own department.
  const ownDepartmentId = profile?.department_id
  useEffect(() => {
    let ignore = false
    fetchDepartments()
      .then((rows) => {
        if (ignore) return
        if (rows.length === 0) {
          setDepartmentsError('Could not load the departments. Please refresh the page.')
          return
        }
        setDepartments(rows)
        setValues((current) => {
          if (current.department_id) return current
          const own = rows.find((dep) => dep.id === ownDepartmentId)
          return { ...current, department_id: own ? own.id : rows[0].id }
        })
      })
      .catch(() => {
        if (!ignore) setDepartmentsError('Could not load the departments. Please refresh the page.')
      })
    return () => {
      ignore = true
    }
  }, [ownDepartmentId])

  // Update one field when the user types or picks something.
  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const checkError = validateUseCase(values)
    if (checkError) {
      setError(checkError)
      return
    }
    setError('')
    setBusy(true)
    try {
      if (isEdit) {
        await updateUseCase(useCase.id, values)
      } else {
        await createUseCase(values, user.id)
      }
      navigate('/my-use-cases')
    } catch (saveError) {
      // Keep the typed values in the form and show what went wrong.
      setError(friendlyDbError(saveError))
      setBusy(false)
    }
  }

  return (
    // noValidate: we do our own checks so the messages are friendly and the same in every browser.
    <form onSubmit={handleSubmit} noValidate>
      <div className="space-y-6 p-6 sm:p-8">
        <Input
          id="title"
          name="title"
          label={<>Title {required}</>}
          type="text"
          required
          maxLength={200}
          placeholder="e.g. Draft weekly sales reports"
          value={values.title}
          onChange={handleChange}
        />

        <Textarea
          id="problem"
          name="problem"
          label={<>Problem it solves {required}</>}
          rows={5}
          required
          placeholder="What took a long time before? How does AI help?"
          value={values.problem}
          onChange={handleChange}
          hint="A few sentences are enough."
        />

        <div className="grid gap-6 sm:grid-cols-2">
          <Select id="ai_tool" name="ai_tool" label="AI tool" value={values.ai_tool} onChange={handleChange}>
            {AI_TOOLS.map((tool) => (
              <option key={tool} value={tool}>
                {tool}
              </option>
            ))}
          </Select>

          <Select
            id="department"
            name="department_id"
            label="Department"
            value={values.department_id}
            onChange={handleChange}
          >
            {departments.length === 0 && <option value="">Loading…</option>}
            {departments.map((dep) => (
              <option key={dep.id} value={dep.id}>
                {dep.name}
              </option>
            ))}
          </Select>
        </div>
        {departmentsError && (
          <p role="alert" className={alertClass}>
            {departmentsError}
          </p>
        )}

        <Input
          id="hours"
          name="hours_saved_per_week"
          label="Hours saved per week"
          type="number"
          min="0"
          step="0.5"
          value={values.hours_saved_per_week}
          onChange={handleChange}
          right={<span className="pr-2 text-sm text-zinc-500">hrs</span>}
          hint="Your best estimate. 0 is fine for new ideas."
          className="sm:w-1/2 sm:pr-3"
        />

        {error && (
          <p role="alert" className={alertClass}>
            {error}
          </p>
        )}
      </div>

      <div className="flex flex-wrap justify-end gap-3 rounded-b-2xl border-t border-white/10 bg-white/[0.02] px-6 py-4 sm:px-8">
        <Link to="/my-use-cases" className={buttonClass('secondary')}>
          Cancel
        </Link>
        <Button type="submit" disabled={busy || departments.length === 0}>
          {busy ? 'Saving…' : 'Save use case'}
        </Button>
      </div>
    </form>
  )
}
