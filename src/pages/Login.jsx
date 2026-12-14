import { Link, useNavigate } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import { demoManager } from '../data/fakeData.js'
import { inputClass, labelClass, primaryButton } from '../components/ui.js'

export default function Login() {
  const navigate = useNavigate()

  // Visual only: no real login yet, just go to the app.
  function handleSubmit(event) {
    event.preventDefault()
    navigate('/my-use-cases')
  }

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">Log in</h1>
      <p className="mt-2 text-sm text-slate-500">Welcome back! Please enter your details.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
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
          <input id="password" type="password" placeholder="••••••••" className={inputClass} />
        </div>
        <button type="submit" className={`${primaryButton} w-full py-3`}>
          Log in
        </button>
      </form>

      <div className="mt-8 rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-50 p-5">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-blue-600" />
          <p className="text-sm font-semibold text-blue-900">Demo manager account</p>
        </div>
        <dl className="mt-3 space-y-2 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-slate-500">Email</dt>
            <dd className="rounded-md bg-white px-2 py-0.5 font-mono text-slate-800 ring-1 ring-blue-100">
              {demoManager.email}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-slate-500">Password</dt>
            <dd className="rounded-md bg-white px-2 py-0.5 font-mono text-slate-800 ring-1 ring-blue-100">
              {demoManager.password}
            </dd>
          </div>
        </dl>
      </div>

      <p className="mt-8 text-center text-sm text-slate-500">
        No account yet?{' '}
        <Link to="/signup" className="font-semibold text-blue-600 hover:text-blue-700">
          Sign up
        </Link>
      </p>
    </div>
  )
}
