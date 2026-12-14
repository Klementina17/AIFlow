import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Lock, Mail, Sparkles } from 'lucide-react'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import Input from '../components/ui/Input.jsx'
import { demoManager } from '../data/demoAccount.js'
import { supabase } from '../lib/supabaseClient.js'
import { friendlyAuthError } from '../lib/authErrors.js'

// Login page (shown in the right panel of AuthLayout).
export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // Log in with Supabase. On success go to the page the user wanted, or My use cases.
  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    const { error: loginError } = await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (loginError) {
      setError(friendlyAuthError(loginError))
      return
    }
    navigate(location.state?.from?.pathname ?? '/my-use-cases', { replace: true })
  }

  const showPasswordButton = (
    <button
      type="button"
      onClick={() => setShowPassword(!showPassword)}
      aria-label={showPassword ? 'Hide password' : 'Show password'}
      className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-white/5 hover:text-zinc-200"
    >
      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
    </button>
  )

  return (
    <div>
      <Card className="p-7 sm:p-10">
        <div className="text-center">
          <h1 className="text-2xl font-bold tracking-tight text-white">Log in to AIFlow</h1>
          <p className="mt-2 text-sm text-zinc-400">Use your work email to continue</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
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
            type={showPassword ? 'text' : 'password'}
            icon={Lock}
            right={showPasswordButton}
            autoComplete="current-password"
            placeholder="••••••••"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          {error && (
            <p role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full py-3" disabled={busy}>
            {busy ? 'Logging in…' : 'Log in'}
          </Button>
        </form>
      </Card>

      {/* Demo manager account (required by the spec) */}
      <div className="mt-6 rounded-xl border border-dashed border-violet-500/30 bg-violet-500/[0.06] px-5 py-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-violet-400" />
          <p className="text-sm font-semibold text-violet-200">Demo manager account</p>
        </div>
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          <dt className="text-zinc-500">Email</dt>
          <dd className="break-all font-mono text-zinc-200">{demoManager.email}</dd>
          <dt className="text-zinc-500">Password</dt>
          <dd className="font-mono text-zinc-200">{demoManager.password}</dd>
        </dl>
      </div>

      <p className="mt-6 text-center text-sm text-zinc-500">
        No account yet?{' '}
        <Link to="/signup" className="font-semibold text-violet-400 transition hover:text-violet-300">
          Sign up
        </Link>
      </p>
    </div>
  )
}
