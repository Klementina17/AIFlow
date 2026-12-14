import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Lock, Mail, User } from 'lucide-react'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import Input from '../components/ui/Input.jsx'
import Select from '../components/ui/Select.jsx'
import { supabase } from '../lib/supabaseClient.js'
import { friendlyAuthError } from '../lib/authErrors.js'

const alertClass = 'rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300'

// Sign up page (shown in the right panel of AuthLayout).
// There is deliberately NO role field: every new user becomes an employee.
// The database trigger creates the profile and always sets role = employee.
export default function Signup() {
  const navigate = useNavigate()
  const [fullName, setFullName] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [departments, setDepartments] = useState([])
  const [departmentsError, setDepartmentsError] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)

  // Load the departments for the dropdown from the database.
  useEffect(() => {
    let ignore = false
    async function loadDepartments() {
      const { data, error: loadError } = await supabase.from('departments').select('id, name').order('name')
      if (ignore) return
      if (loadError || !data || data.length === 0) {
        setDepartmentsError('Could not load the departments. Please refresh the page.')
      } else {
        setDepartments(data)
      }
    }
    loadDepartments()
    return () => {
      ignore = true
    }
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setInfo('')
    setBusy(true)
    // full_name and department_id go along as extra sign-up data.
    // The trigger reads them to create the profile. We never send a role.
    const { data, error: signupError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName.trim(), department_id: departmentId },
      },
    })
    setBusy(false)
    if (signupError) {
      setError(friendlyAuthError(signupError))
      return
    }
    // With email confirmation OFF, the user is logged in right away.
    if (data.session) {
      navigate('/my-use-cases', { replace: true })
    } else {
      setInfo('Account created. Please check your email to confirm it, then log in.')
    }
  }

  return (
    <div>
      <Card className="p-7 sm:p-10">
        <div className="text-center">
          <h1 className="text-2xl font-bold tracking-tight text-white">Sign up</h1>
          <p className="mt-2 text-sm text-zinc-400">Create your account to start logging AI use cases</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <Input
            id="full_name"
            label="Full name"
            type="text"
            icon={User}
            placeholder="Jane Doe"
            autoComplete="name"
            required
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
          />
          <Select
            id="department"
            label="Department"
            required
            value={departmentId}
            onChange={(event) => setDepartmentId(event.target.value)}
          >
            <option value="" disabled>
              Choose your department
            </option>
            {departments.map((dep) => (
              <option key={dep.id} value={dep.id}>
                {dep.name}
              </option>
            ))}
          </Select>
          {departmentsError && (
            <p role="alert" className={alertClass}>
              {departmentsError}
            </p>
          )}
          <Input
            id="email"
            label="Email"
            type="email"
            icon={Mail}
            autoComplete="email"
            placeholder="you@company.com"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <Input
            id="password"
            label="Password"
            type="password"
            icon={Lock}
            autoComplete="new-password"
            placeholder="At least 6 characters"
            required
            minLength={6}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          {error && (
            <p role="alert" className={alertClass}>
              {error}
            </p>
          )}
          {info && <p className="rounded-xl border border-violet-500/30 bg-violet-500/10 px-4 py-3 text-sm text-violet-200">{info}</p>}
          <Button type="submit" className="w-full py-3" disabled={busy || departments.length === 0}>
            {busy ? 'Creating account…' : 'Sign up'}
          </Button>
        </form>
      </Card>

      <p className="mt-6 text-center text-sm text-zinc-500">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-violet-400 transition hover:text-violet-300">
          Log in
        </Link>
      </p>
    </div>
  )
}
