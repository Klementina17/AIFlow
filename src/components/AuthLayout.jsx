import { Outlet } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import Footer from './Footer.jsx'
import Logo from './Logo.jsx'
import { useCases } from '../data/fakeData.js'
import { formatHours, totalHoursInUse } from '../lib/stats.js'

const points = [
  'Log every way your team uses AI',
  'Managers review and approve ideas',
  'See the hours saved by tool and department',
]

// Split screen for Login and Sign up: a blue panel on the left (laptop only),
// the form on the right.
export default function AuthLayout() {
  return (
    <div className="flex min-h-screen bg-white">
      {/* Left: blue panel */}
      <div className="relative hidden w-1/2 overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 p-12 lg:flex lg:flex-col lg:justify-between">
        {/* Soft decorative circles */}
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-indigo-400/20 blur-3xl" />

        <div className="relative">
          <Logo light />
        </div>

        <div className="relative max-w-md">
          <p className="text-4xl font-bold leading-tight tracking-tight text-white">
            Turn AI ideas into hours saved.
          </p>
          <p className="mt-4 text-lg text-blue-100">
            One place to track how your company uses AI, and what it gives back.
          </p>
          <ul className="mt-8 space-y-3">
            {points.map((point) => (
              <li key={point} className="flex items-center gap-3 text-blue-50">
                <CheckCircle2 className="h-5 w-5 text-blue-200" />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative grid grid-cols-2 gap-4">
          <div className="rounded-2xl bg-white/10 p-5 ring-1 ring-white/15 backdrop-blur">
            <p className="text-3xl font-bold text-white">{formatHours(totalHoursInUse(useCases))}h</p>
            <p className="mt-1 text-sm text-blue-100">saved every week</p>
          </div>
          <div className="rounded-2xl bg-white/10 p-5 ring-1 ring-white/15 backdrop-blur">
            <p className="text-3xl font-bold text-white">{useCases.length}</p>
            <p className="mt-1 text-sm text-blue-100">use cases tracked</p>
          </div>
        </div>
      </div>

      {/* Right: the form */}
      <div className="flex flex-1 flex-col">
        <main className="flex flex-1 items-center justify-center px-6 py-12">
          <div className="w-full max-w-sm">
            <div className="mb-10 lg:hidden">
              <Logo />
            </div>
            <Outlet />
          </div>
        </main>
        <Footer />
      </div>
    </div>
  )
}
