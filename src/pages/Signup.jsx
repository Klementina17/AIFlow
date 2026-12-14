import { Link } from 'react-router-dom'
import { Lock, Mail, User } from 'lucide-react'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import Input from '../components/ui/Input.jsx'
import Select from '../components/ui/Select.jsx'
import { departments } from '../data/fakeData.js'

// Sign up page (shown in the right panel of AuthLayout).
// There is deliberately NO role field: every new user becomes an employee.
export default function Signup() {
  function handleSubmit(event) {
    event.preventDefault()
  }

  return (
    <div>
      <Card className="p-7 sm:p-10">
        <div className="text-center">
          <h1 className="text-2xl font-bold tracking-tight text-white">Sign up</h1>
          <p className="mt-2 text-sm text-zinc-400">Create your account to start logging AI use cases</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <Input id="full_name" label="Full name" type="text" icon={User} placeholder="Jane Doe" />
          <Select id="department" label="Department">
            {departments.map((dep) => (
              <option key={dep.id} value={dep.id}>
                {dep.name}
              </option>
            ))}
          </Select>
          <Input
            id="email"
            label="Email"
            type="email"
            icon={Mail}
            autoComplete="email"
            placeholder="you@company.com"
          />
          <Input
            id="password"
            label="Password"
            type="password"
            icon={Lock}
            autoComplete="new-password"
            placeholder="At least 6 characters"
          />
          <Button type="submit" className="w-full py-3">
            Sign up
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
