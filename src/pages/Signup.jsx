import { Link } from 'react-router-dom'
import { departments } from '../data/fakeData.js'
import { inputClass, labelClass, primaryButton } from '../components/ui.js'

// There is deliberately NO role field: every new user becomes an employee.
export default function Signup() {
  function handleSubmit(event) {
    event.preventDefault()
  }

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">Sign up</h1>
      <p className="mt-2 text-sm text-slate-500">Create your account to start logging AI use cases.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div>
          <label htmlFor="full_name" className={labelClass}>
            Full name
          </label>
          <input id="full_name" type="text" placeholder="Jane Doe" className={inputClass} />
        </div>
        <div>
          <label htmlFor="department" className={labelClass}>
            Department
          </label>
          <select id="department" className={inputClass}>
            {departments.map((dep) => (
              <option key={dep.id} value={dep.id}>
                {dep.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>
            Email
          </label>
          <input id="email" type="email" placeholder="you@company.com" className={inputClass} />
        </div>
        <div>
          <label htmlFor="password" className={labelClass}>
            Password
          </label>
          <input id="password" type="password" placeholder="At least 6 characters" className={inputClass} />
        </div>
        <button type="submit" className={`${primaryButton} w-full py-3`}>
          Sign up
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-blue-600 hover:text-blue-700">
          Log in
        </Link>
      </p>
    </div>
  )
}
